/* Names the pose a person is in, without being told, and measures how they hold it.
   Pure maths, no browser needed: tested by tests/run.mjs. See "How well it works" in the README. */
(() => {
  const deg = (a, b) => Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
  const diff = (a, b) => ((a - b) % 360 + 540) % 360 - 180;
  const JOINTS = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
  const IDX = { arm: { left: [11, 13, 15], right: [12, 14, 16] }, leg: { left: [23, 25, 27], right: [24, 26, 28] } };
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

  /* How believable a set of landmarks is, 0 to 1. A lost tracker draws bodies with impossible
     proportions, so a low number means "look again", not "correct this person". */
  function believable(lm, aspect = 1) {
    if (!lm) return 0;
    const P = lm.map(p => ({ x: p.x * aspect, y: p.y })), d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const sh = mid(P[11], P[12]), hp = mid(P[23], P[24]), torso = d(sh, hp);
    if (torso < .04) return 0;
    const L = (a, b) => d(P[a], P[b]) / torso, legs = [L(23, 25), L(24, 26), L(25, 27), L(26, 28)], arms = [L(11, 13), L(12, 14), L(13, 15), L(14, 16)];
    const neck = d(P[0], sh) / torso;
    let odd = legs.filter(l => l > 1.5).length + arms.filter(l => l > 1.1).length;
    if (L(11, 12) > 1.2) odd++;
    if (L(23, 24) > .9) odd++;
    if (neck > 1 || neck < .12) odd++;
    if (Math.max(...legs) < .35) odd += 2;
    return Math.max(0, JOINTS.reduce((n, i) => n + (lm[i].visibility ?? 1), 0) / JOINTS.length - odd * .2);
  }

  /* Tuning values. Change them only against tests on photos, and keep a separate set for scoring. */
  const K = { spread: 38, torso: 2, leg: 1.5, arm: 1, missing: .1, view: .04, twist: .03 };

  /* Every tracked pose with a closeness score, best first. */
  let pool = null;
  function identify(lm, aspect = 1) {
    pool ||= Yoga.poses.filter(p => Yoga.target(p).tracked && !Yoga.target(p).rare).map(p => ({ p, t: Yoga.target(p) }));
    const P = lm.map(p => ({ x: p.x * aspect, y: -p.y, v: p.visibility ?? 1 }));
    const sh = mid(P[11], P[12]), hp = mid(P[23], P[24]), torso = deg(hp, sh), len = Math.hypot(sh.x - hp.x, sh.y - hp.y) || 1e-6;
    const wide = Math.max(Math.abs(P[11].x - P[12].x), Math.abs(P[23].x - P[24].x) * 1.5) / len;
    const out = pool.map(({ p, t }) => {
      let best = { score: -1 };
      for (const limbs of t.styles) for (const flip of [false, true]) for (const swap of [false, true]) {
        const A = a => flip ? 180 - a : a;
        let w = 0, s = 0;
        const add = (err, k) => { w += k; s += k * Math.exp(-((err / K.spread) ** 2)); };
        if (t.torso !== null) add(diff(A(t.torso), torso), K.torso);
        for (const l of limbs) {
          const [a, b, c] = IDX[l.part][(l.s === "A") !== swap ? "right" : "left"], k = K[l.part];
          if (l.okUpper) add(diff(A(l.upper), deg(P[a], P[b])), k * (Math.min(P[a].v, P[b].v) > .3 ? 1 : .4));
          if (l.okLower) add(diff(A(l.lower), deg(P[b], P[c])), k * (Math.min(P[b].v, P[c].v) > .3 ? 1 : .4));
        }
        let score = s / w - K.missing * Math.max(0, 1 - w / 12);
        if (t.front ? wide < .2 : wide > .7) score -= K.view;
        if (t.twist) score -= K.twist;               // one camera can't see a twist, so prefer the plain shape
        if (score > best.score) best = { score, flip, swap };
      }
      return { pose: p, ...best };
    });
    return out.sort((a, b) => b.score - a.score);
  }

  /* Feed it landmarks over time. It waits for you to settle before it names anything. */
  function recogniser() {
    let prev = null, speed = 9, calm = 0, held = null, heldFor = 0, rivalFor = 0;
    const avg = new Map();
    return {
      push(lm, aspect, now) {
        const dt = prev ? Math.min(.5, Math.max(.001, (now - prev.now) / 1000)) : .1;
        const sh = mid(lm[11], lm[12]), hp = mid(lm[23], lm[24]), len = Math.hypot((sh.x - hp.x) * aspect, sh.y - hp.y) || 1e-6;
        if (prev) {
          const v = JOINTS.filter(i => (lm[i].visibility ?? 1) > .5).map(i => Math.hypot((lm[i].x - prev.lm[i].x) * aspect, lm[i].y - prev.lm[i].y) / len / dt).sort((a, b) => a - b);
          const now_ = v.length ? v[v.length >> 1] : 9;     // the middle joint, so one jumpy wrist doesn't count as moving
          speed += (now_ - speed) * (1 - Math.exp(-dt / .35));
        }
        prev = { lm, now };
        const k = 1 - Math.exp(-dt / .4), list = identify(lm, aspect);
        for (const r of list) avg.set(r.pose.id, (avg.get(r.pose.id) ?? r.score) * (1 - k) + r.score * k);
        const rank = list.map(r => ({ ...r, score: avg.get(r.pose.id) })).sort((a, b) => b.score - a.score);
        const still = speed < .45; calm = still ? calm + dt : 0;
        const [top, second] = rank, mine = held && rank.find(r => r.pose === held);
        if (held) {
          heldFor += dt;
          const lead = top.pose !== held && top.score > mine.score + .06;
          rivalFor = lead || mine.score < .55 ? rivalFor + dt : 0;
          if (rivalFor > .7) { held = null; heldFor = 0; rivalFor = 0; calm = Math.min(calm, .3); }
        }
        if (!held && calm > .8 && top.score > .68 && top.score - second.score > .012) { held = top.pose; heldFor = 0; }
        const r = held ? rank.find(r => r.pose === held) : null;
        return { pose: held, flip: r?.flip ?? false, swap: r?.swap ?? false, seconds: heldFor, still, speed, guesses: rank.slice(0, 3) };
      },
      forget() { prev = null; calm = 0; held = null; heldFor = 0; rivalFor = 0; speed = 9; avg.clear(); },
    };
  }

  /* Collects one hold: how much the body swayed, and the average angle of each joint. */
  function hold() {
    const path = [], angles = {};
    return {
      add(lm, aspect, now, checks = []) {
        const sh = mid(lm[11], lm[12]), hp = mid(lm[23], lm[24]);
        path.push({ now, x: (sh.x + hp.x) / 2 * aspect, y: (sh.y + hp.y) / 2, len: Math.hypot((sh.x - hp.x) * aspect, sh.y - hp.y) });
        for (const c of checks) if (c.at === "joint") { const a = angles[c.part + c.s] ||= { n: 0, sum: 0 }; a.n++; a.sum += c.have; }
      },
      /* Sway: how far the middle of the body strays from its own two-second average, as a share of torso length. */
      result() {
        const t0 = path[0]?.now ?? 0, end = path.at(-1)?.now ?? 0, pts = path.filter(p => p.now - t0 > 1500 && end - p.now > 1200); // leave out settling in and stepping out
        if (pts.length < 15) return { seconds: 0, sway: null, angles: {} };
        let sum = 0, n = 0, a = 0, b = 0, sx = 0, sy = 0;     // a..b is a sliding two-second window
        for (const p of pts) {
          while (b < pts.length && pts[b].now - p.now <= 1000) { sx += pts[b].x; sy += pts[b].y; b++; }
          while (p.now - pts[a].now > 1000) { sx -= pts[a].x; sy -= pts[a].y; a++; }
          sum += ((p.x - sx / (b - a)) ** 2 + (p.y - sy / (b - a)) ** 2) / p.len ** 2; n++;
        }
        const out = {}; for (const k in angles) if (angles[k].n > 10) out[k] = Math.round(angles[k].sum / angles[k].n);
        return { seconds: Math.round((end - t0) / 1000), sway: Math.sqrt(sum / n), angles: out };
      },
    };
  }
  const steady = s => s === null ? "" : s < .012 ? "Very steady" : s < .03 ? "Steady" : "Some wobble";

  /* Compares the two sides of a pose. Returns the biggest joint difference, if it is worth saying. */
  function sides(a, b) {
    let best = null;
    for (const k in a.angles) if (k in b.angles) {
      const gap = Math.abs(a.angles[k] - b.angles[k]);
      if (gap >= 12 && (!best || gap > best.gap)) best = { joint: k.startsWith("leg") ? "knee" : "elbow", gap, first: a.angles[k], other: b.angles[k] };
    }
    return best;
  }
  Object.assign(Yoga, { believable, identify, recogniser, hold, steady, sides });
})();
