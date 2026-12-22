/* Compares a person (33 MediaPipe landmarks) with a pose figure.
   Pure maths, no browser needed, so it can be tested with `node tests/run.mjs`. */
(() => {
  const deg = (a, b) => Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
  const diff = (a, b) => ((a - b) % 360 + 540) % 360 - 180;             // signed, -180..180
  const up = a => Math.asin(Math.sin(a * Math.PI / 180)) * 180 / Math.PI; // -90 down .. 90 up
  const flipA = a => 180 - a;
  const bend = (a, b, c) => Math.abs(diff(deg(b, a), deg(b, c)));        // inner angle at b
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

  const cache = {};
  function target(pose) {
    if (cache[pose.id]) return cache[pose.id];
    const f = Yoga.parse(pose.fig), j = Yoga.joints(f);
    const t = { styles: [], front: f.view === "f", twist: f.twist, rare: f.rare, hands: f.freeHands, torso: f.torso.every(v => v.k === 1) ? deg(j.hip, j.neck) : null, limbs: [] };
    if (!f.noCamera) for (const s of ["A", "B"]) {
      const arm = f.arms[s === "A" ? 0 : 1], leg = f.legs[s === "A" ? 0 : 1];
      t.limbs.push({ part: "arm", s, upper: deg(j["sh" + s], j["el" + s]), lower: deg(j["el" + s], j["wr" + s]), inner: bend(j["sh" + s], j["el" + s], j["wr" + s]),
        okUpper: arm[0].k === 1 && !f.freeHands, okLower: arm[1].k === 1 && arm[0].k === 1 && !f.freeHands, planted: j["wr" + s].y < 8 });
      t.limbs.push({ part: "leg", s, upper: deg(j["hp" + s], j["kn" + s]), lower: deg(j["kn" + s], j["an" + s]), inner: bend(j["hp" + s], j["kn" + s], j["an" + s]),
        okUpper: leg[0].k === 1, okLower: leg[1].k === 1 && leg[0].k === 1, planted: j["an" + s].y < 14 && j.hip.y > 20 });
    }
    /* Arms people commonly use instead of the ones drawn: hands at the heart, or overhead. */
    t.styles = [t.limbs];
    const other = { H: t.front ? { A: [240, 12], B: [300, 168] } : { A: [290, 60], B: [290, 60] }, U: t.front ? { A: [100, 80], B: [80, 100] } : { A: [88, 90], B: [88, 90] } };
    if (!f.noCamera) for (const k of f.alsoArms) t.styles.push(t.limbs.map(l => {
      if (l.part === "leg") return l;
      const [upper, lower] = other[k][l.s];
      return { ...l, upper, lower, inner: Math.abs(diff(upper + 180, lower)), planted: false };
    }));
    t.tracked = !f.noCamera && t.limbs.filter(l => l.okUpper).length >= 2;
    return cache[pose.id] = t;
  }

  const IDX = { arm: { left: [11, 13, 15], right: [12, 14, 16] }, leg: { left: [23, 25, 27], right: [24, 26, 28] } };
  const SEEN = 0.5;

  /* opts: aspect (width / height), tolerance in degrees, last (previous result, keeps the match steady) */
  function align(lm, pose, opts = {}) {
    const t = target(pose), asp = opts.aspect || 1, tol = opts.tolerance || 18;
    const P = lm.map(p => ({ x: p.x * asp, y: -p.y, v: p.visibility ?? 1 }));
    const inside = i => P[i].v >= SEEN && lm[i].x > -.02 && lm[i].x < 1.02 && lm[i].y > -.02 && lm[i].y < 1.02;
    const torsoSeen = (inside(11) || inside(12)) && (inside(23) || inside(24));
    const legsSeen = ["left", "right"].some(s => inside(IDX.leg[s][1]) && inside(IDX.leg[s][2]));
    if (!torsoSeen || !legsSeen) return { seen: false, score: 0, faults: [], cue: "Step back until I can see all of you" };

    const pick = (a, b) => inside(a) && inside(b) ? mid(P[a], P[b]) : inside(a) ? P[a] : P[b];
    const sh = pick(11, 12), hp = pick(23, 24), torsoLen = Math.hypot(sh.x - hp.x, sh.y - hp.y) || 1e-6;
    const wide = Math.max(Math.abs(P[11].x - P[12].x), Math.abs(P[23].x - P[24].x) * 1.5) / torsoLen;
    /* A lost tracker draws impossible bodies. Say so instead of giving advice from one. */
    const size = (a, b) => inside(a) && inside(b) ? Math.hypot(P[a].x - P[b].x, P[a].y - P[b].y) / torsoLen : 0;
    const legs = [size(23, 25), size(24, 26), size(25, 27), size(26, 28)], arms = [size(11, 13), size(12, 14), size(13, 15), size(14, 16)];
    const foreshort = Yoga.target(pose).torso === null;
    if (!foreshort && (Math.max(...legs) > 1.7 || Math.max(...arms) > 1.25 || Math.max(...legs) < .3 || (P[0].v > .5 && Math.hypot(P[0].x - sh.x, P[0].y - sh.y) / torsoLen > 1.1)))
      return { seen: false, lost: true, score: 0, faults: [], cue: "I've lost sight of you. Come back to standing when you're ready" };
    const close = e => Math.max(0, Math.min(1, 1 - (Math.abs(e) - tol) / 40));

    let best = null;
    for (const limbs of t.styles) for (const flip of [false, true]) for (const swap of [false, true]) {
      const A = a => flip ? flipA(a) : a, checks = [];
      if (t.torso !== null) checks.push({ part: "torso", err: diff(A(t.torso), deg(hp, sh)), want: A(t.torso), have: deg(hp, sh), w: 1.5 });
      for (const l of limbs) {
        const who = (l.s === "A") !== swap ? "right" : "left", [a, b, c] = IDX[l.part][who];
        const base = { part: l.part, who, s: l.s, planted: l.planted, inner: l.inner };
        if (l.okUpper && inside(a) && inside(b)) checks.push({ ...base, at: "upper", want: A(l.upper), have: deg(P[a], P[b]), err: diff(A(l.upper), deg(P[a], P[b])), w: 1 });
        if (l.okLower && inside(a) && inside(b) && inside(c)) {
          const have = bend(P[a], P[b], P[c]);
          checks.push({ ...base, at: "joint", want: A(l.lower), wantInner: l.inner, have, err: l.inner - have, w: 1 });
        }
      }
      const W = checks.reduce((n, c) => n + c.w, 0);
      let score = W ? checks.reduce((n, c) => n + close(c.err) * c.w, 0) / W : 0;
      const bonus = opts.last && opts.last.flip === flip && opts.last.swap === swap && opts.last.limbs === limbs ? .05 : 0;
      if (!best || score + bonus > best.rank) best = { rank: score + bonus, score, flip, swap, limbs, checks };
    }
    const limbChecks = best.checks.filter(c => c.part !== "torso").length;
    const faults = best.checks.filter(c => Math.abs(c.err) > tol).sort((x, y) => Math.abs(y.err) * y.w - Math.abs(x.err) * x.w);
    let cue = null, turn = false;
    /* Seen from the side the far leg is hidden. Where hands may rest anywhere, one clear leg is enough. */
    if (limbChecks < (t.hands ? 2 : 3)) return { seen: false, score: 0, faults: [], cue: "Step back until I can see all of you" };
    if (best.score < .7 && !t.twist && Math.abs(up(t.torso ?? 0)) > 45) {
      if (!t.front && wide > .62) { cue = "Turn side-on to the camera"; turn = true; }
      if (t.front && wide < .22) { cue = "Turn to face the camera"; turn = true; }
    }
    if (!cue && faults.length) cue = words(faults[0], t);
    return { seen: true, turn, checks: best.checks, score: best.score, flip: best.flip, swap: best.swap, limbs: best.limbs, faults, cue, good: best.score >= .88 && !faults.some(f => Math.abs(f.err) > tol + 15) };
  }

  function words(c, t) {
    if (c.part === "torso") {
      const d = up(c.want) - up(c.have);
      if (up(c.want) > 70) return "Grow taller through your spine";
      if (Math.abs(d) < 8) return "Follow the line with your upper body";
      if (d < -35) return t.front ? "Tip over to the side from your hip" : "Fold forward from your hips";
      return d > 0 ? "Lift your chest a little" : "Lower your chest a little";
    }
    const { who, part } = c;
    if (c.at === "joint") {
      const more = c.err > 0;
      if (part === "leg" && c.inner < 45 && Math.abs(up(c.want)) < 8 && !more) return "Let your hips sink towards your heels";
      if (part === "leg") return more ? `Straighten your ${who} leg a little` : `Bend your ${who} knee a little more`;
      return more ? `Lengthen your ${who} arm` : `Bend your ${who} elbow a little more`;
    }
    const d = up(c.want) - up(c.have);
    if (part === "arm") {
      if (c.planted) return `Move your ${who} hand until your arm meets the line`;
      if (Math.abs(d) < 8) return `Bring your ${who} arm to the line`;
      return d > 0 ? `Lift your ${who} arm a little` : `Lower your ${who} arm a little`;
    }
    if (c.planted) {
      if (c.inner < 150) return d > 0 ? "Sink your hips a little lower" : "Rise a little through your legs";
      return d > 0 ? "Step your feet a little wider" : "Bring your feet a little closer";
    }
    if (Math.abs(d) < 8) return `Bring your ${who} leg to the line`;
    const thing = c.inner < 150 ? "knee" : "leg";
    return d > 0 ? `Lift your ${who} ${thing} a little` : `Lower your ${who} ${thing} a little`;
  }

  /* Builds landmarks from a figure: used by the demo on the home page and by the tests. */
  function landmarksFrom(j, { mirror = false } = {}) {
    const lm = Array.from({ length: 33 }, () => ({ x: .5, y: .5, visibility: 0 }));
    const put = (i, p) => lm[i] = { x: .5 + (mirror ? -1 : 1) * p.x / 400, y: .8 - p.y / 400, visibility: 1 };
    const [R, L] = ["A", "B"];
    put(0, j.head);
    for (const [s, o] of [[R, 1], [L, 0]]) [["sh", 11], ["el", 13], ["wr", 15], ["hp", 23], ["kn", 25], ["an", 27]].forEach(([k, i]) => put(i + o, j[k + s]));
    return lm;
  }
  Object.assign(Yoga, { target, align, landmarksFrom });
})();
