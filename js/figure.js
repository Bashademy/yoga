/* Turns a figure string into joints, and joints into an SVG drawing. */
(() => {
  const LEN = { low: 18, up: 18, neck: 12, arm: 17, fore: 16, hand: 5, thigh: 26, shin: 25, foot: 9 };
  const rad = a => a * Math.PI / 180;
  const step = (p, a, l) => ({ x: p.x + Math.cos(rad(a)) * l, y: p.y + Math.sin(rad(a)) * l });
  const num = s => { const [a, k] = s.split("*"); return { a: +a, k: k === undefined ? 1 : +k }; };
  const limb = s => s.split(",").map(num);
  const mirror = l => l.map(v => ({ a: 180 - v.a, k: v.k }));

  function parse(str) {
    const [view, T, H, A, B, L, R, opt = ""] = str.split("/");
    const a = limb(A), l = limb(L), torso = limb(T);
    const other = (s, o) => s === "=" ? o : s === "~" ? mirror(o) : limb(s);
    const o = opt.split(" ").filter(Boolean);
    return { view, torso: [torso[0], torso[1] || torso[0]], head: num(H), arms: [a, other(B, a)], legs: [l, other(R, l)],
      noCamera: o.includes("x"), twist: o.includes("t"), rare: o.includes("r"), freeHands: o.includes("a"), alsoArms: o.filter(v => v === "H" || v === "U"),
      level: (o.find(v => v.startsWith("g:")) || "").slice(2).split(",").filter(Boolean),
      prop: o.find(v => /^(chairR?|wall|block)$/.test(v)) };
  }

  /* Joint positions, y up, floor at 0. A = near / picture-left limb, B = the other. */
  function joints(f) {
    const front = f.view === "f", j = { hip: { x: 0, y: 0 } };
    j.waist = step(j.hip, f.torso[0].a, LEN.low * f.torso[0].k);
    j.neck = step(j.waist, f.torso[1].a, LEN.up * f.torso[1].k);
    j.head = step(j.neck, f.head.a, LEN.neck * f.head.k);
    ["A", "B"].forEach((s, i) => {
      const side = front ? (i ? -90 : 90) : 0, sh = front ? 7.5 : 0, hp = front ? 4.5 : 0;
      const [u, w, h] = f.arms[i], [t, n, ft] = f.legs[i];
      j["sh" + s] = step(j.neck, f.torso[1].a + side, sh);
      j["el" + s] = step(j["sh" + s], u.a, LEN.arm * u.k);
      j["wr" + s] = step(j["el" + s], w.a, LEN.fore * w.k);
      j["ha" + s] = step(j["wr" + s], (h || w).a, LEN.hand * w.k);
      j["hp" + s] = step(j.hip, f.torso[0].a + side, hp);
      j["kn" + s] = step(j["hp" + s], t.a, LEN.thigh * t.k);
      j["an" + s] = step(j["kn" + s], n.a, LEN.shin * n.k);
      const foot = ft ? ft.a : front ? (i ? -35 : 215) : 0;
      j["to" + s] = step(j["an" + s], foot, front ? LEN.foot * .6 : LEN.foot);
    });
    if (f.level.length) {
      const key = { hand: "haA", handB: "haB", foot: "toA", footB: "toB", elbow: "elA" };
      const p = j[key[f.level[0]]], q = j[key[f.level[1]]];
      const [l, r] = p.x < q.x ? [p, q] : [q, p];
      const t = -Math.atan2(r.y - l.y, r.x - l.x);
      for (const k in j) { const { x, y } = j[k]; j[k] = { x: x * Math.cos(t) - y * Math.sin(t), y: x * Math.sin(t) + y * Math.cos(t) }; }
    }
    const R = k => k === "hip" ? 6.5 : k === "waist" || k === "neck" ? 5.5 : k === "head" ? 7 : k.startsWith("kn") ? 4 : k.startsWith("hp") ? 5 : k.startsWith("to") || k.startsWith("ha") ? 1.8 : 2.8;
    const low = Math.min(...Object.keys(j).map(k => j[k].y - R(k)));
    for (const k in j) j[k] = { x: j[k].x, y: j[k].y - low };
    return j;
  }

  const n = v => Math.round(v * 10) / 10;
  /* A limb segment with a different radius at each end. */
  function cap(p, q, r1, r2) {
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    if (d <= Math.abs(r1 - r2) + .01) { const b = r1 > r2 ? p : q, r = Math.max(r1, r2); return `M${n(b.x - r)} ${n(b.y)}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`; }
    const a = Math.atan2(q.y - p.y, q.x - p.x), o = Math.acos((r1 - r2) / d);
    const at = (c, r, t) => `${n(c.x + Math.cos(t) * r)} ${n(c.y + Math.sin(t) * r)}`;
    return `M${at(p, r1, a + o)}A${r1} ${r1} 0 ${o < Math.PI / 2 ? 1 : 0} 1 ${at(p, r1, a - o)}L${at(q, r2, a - o)}A${r2} ${r2} 0 ${o > Math.PI / 2 ? 1 : 0} 1 ${at(q, r2, a + o)}Z`;
  }

  function body(f, j, hot) {
    const front = f.view === "f";
    const g = (cls, d) => `<path class="${cls}" d="${d.join("")}"/>`;
    const arm = s => g(`limb ${s === "B" && !front ? "far" : "near"}${hot?.includes("arm" + s) ? " hot" : ""}`, [cap(j["sh" + s], j["el" + s], 3.4, 2.7), cap(j["el" + s], j["wr" + s], 2.7, 2.1), cap(j["wr" + s], j["ha" + s], 2.2, 1.7)]);
    const leg = s => g(`limb ${s === "B" && !front ? "far" : "near"}${hot?.includes("leg" + s) ? " hot" : ""}`, [cap(j["hp" + s], j["kn" + s], 5.4, 3.8), cap(j["kn" + s], j["an" + s], 3.8, 2.4), cap(j["an" + s], j["to" + s], 2.5, 1.7)]);
    const h = f.head.a, bun = step(j.head, front ? h : h + 52, 8);
    const face = g("near", [cap(j.neck, j.head, 2.8, 2.8), cap(j.head, j.head, 6.4, 6.4), cap(bun, bun, 2.9, 2.9)]);
    const top = front
      ? g("top", [cap(j.shA, j.hpA, 3.6, 4.6), cap(j.shB, j.hpB, 3.6, 4.6), cap(j.neck, j.hip, 5.5, 5.5)])
      : g("top", [cap(j.hip, j.waist, 6, 5.2), cap(j.waist, j.neck, 5.2, 4.9)]);
    const hips = front ? "" : g("near", [cap(j.hip, j.hip, 5.8, 5.8)]);
    return front ? leg("A") + leg("B") + face + top + arm("A") + arm("B")
      : arm("B") + leg("B") + face + top + hips + leg("A") + arm("A");
  }

  function props(f, j) {
    const line = d => `<path class="prop" d="${d}"/>`, p = f.prop;
    if (p === "chair") { const y = j.hip.y - 6.5, x = j.hip.x; return f.view === "f" ? line(`M${x - 13} ${y}H${x + 13}M${x - 12} ${y}V0M${x + 12} ${y}V0M${x - 12} ${y}V${y + 30}H${x + 12}V${y}`) : line(`M${x - 11} ${y}H${x + 13}M${x - 10} 0V${y + 32}M${x + 12} ${y}V0`); }
    if (p === "chairR") { const x = j.haA.x - 1, y = j.haA.y - 2; return line(`M${x} 0V${y}M${x} 21H${x + 23}V0`); }
    if (p === "wall") return line(`M${j.hip.x + 9} 0V72`);
    if (p === "block") { const h = j.haB.y > 2 ? j.haB : j.haA, y = Math.max(3, h.y - 2); return `<path class="blockp" d="M${n(h.x - 5)} 0h10v${n(y)}h-10Z"/>`; }
    return "";
  }

  /* opts: flip, hot (limbs to highlight), mat (draw the mat), box / cx (fixed frame size and centre),
           crop (no empty space above low poses) */
  function svg(str, opts = {}) {
    const f = typeof str === "string" ? parse(str) : str, j = opts.joints || joints(f);
    const xs = Object.values(j).map(p => p.x), ys = Object.values(j).map(p => p.y);
    let x0 = Math.min(Math.min(...xs) - 5, j.head.x - 13), x1 = Math.max(Math.max(...xs) + 5, j.head.x + 13), y1 = Math.max(Math.max(...ys) + 4, j.head.y + 14);
    if (f.prop === "chairR") x1 += 24;
    if (f.prop === "wall") y1 = Math.max(y1, 74);
    const cx = opts.cx ?? (x0 + x1) / 2, S = opts.box ? Math.max(opts.box, opts.cx === undefined ? x1 - x0 : 0, y1) : Math.max(x1 - x0, y1, 84), w = S, H = opts.crop ? Math.max(y1, 24) : S;
    const mat = opts.mat === false ? "" : `<rect class="mat" x="${n(cx - w / 2)}" y="-3" width="${n(w)}" height="3" rx="1.5"/>`;
    return `<svg class="fig" viewBox="${n(cx - w / 2)} ${n(-H)} ${n(w)} ${n(H + 4)}" aria-hidden="true" focusable="false"><g transform="${opts.flip ? `translate(${n(2 * cx)} 0) scale(-1 -1)` : "scale(1 -1)"}">${mat}${props(f, j)}${body(f, j, opts.hot)}</g></svg>`;
  }
  Object.assign(Yoga, { parse, joints, svg });
})();
