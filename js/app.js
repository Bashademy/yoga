/* Pages and navigation. Each page is a #name in the address. */
(() => {
  const S = Yoga, C = S.config, main = document.getElementById("main"), $ = id => document.getElementById(id);
  const LEVEL = ["", "Beginner", "Intermediate", "Advanced"];
  const FREE = { id: "free", free: true, name: "Free practice" };
  const tracked = p => S.target(p).tracked, count = S.poses.filter(tracked).length;
  const time = p => { const m = Math.round(S.seconds(p) / 60); return m < 1 ? "1 min" : m + " min"; };
  const uniq = p => [...new Set(S.steps(p).map(s => s.pose))];
  const link = (p) => `<a href="#flow-${p.id}" class="prog"><span class="ptext"><b>${p.name}</b><span>${p.about}</span></span><span class="pmeta"><b>${time(p)}</b><span>${LEVEL[p.level]}</span></span><span class="strip" aria-hidden="true">${uniq(p).slice(0, 14).map(q => S.svg(q.fig, { mat: false, box: 108 })).join("")}</span></a>`;
  const tile = p => `<a href="#pose-${p.id}" class="tile">${S.svg(p.fig, { box: 108, crop: true })}<b>${p.name}</b><span>${p.sanskrit}</span></a>`;
  const solo = p => { const usual = p.group === "Resting" ? 180 : p.level === 3 ? 20 : 40, lengths = p.group === "Resting" ? [60, 180, 300, 600] : [20, 40, 60, 120];
    const make = s => ({ id: "pose-" + p.id, name: p.name, lengths, usual, make, secs: lengths.includes(s) ? s : usual, parts: [["Practice", `${p.id}:${lengths.includes(s) ? s : usual}${p.sides === 2 ? "x2" : ""}`]] }); return make(usual); };
  const mine = () => S.store.get("mine", []).filter(x => S.pose[x.id]);
  const program = (list, name) => ({ id: "mine", name, parts: [[name, list.map(x => `${x.id}:${x.s}${S.pose[x.id].sides === 2 ? "x2" : ""}`).join(" ")]] });
  const mineProgram = () => program(mine(), "My sequence");
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

  /* ---- practice diary, kept in this browser ---- */
  const diary = () => S.store.get("diary", []);
  function week() {
    const now = new Date(), mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7);
    const days = [0, 1, 2, 3, 4, 5, 6].map(k => new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + k)), all = diary().filter(x => x.t >= +mon);
    const sum = days.map((d, k) => all.filter(x => x.t >= +d && (k === 6 || x.t < +days[k + 1])).reduce((n, x) => n + x.s, 0)), total = Math.round(sum.reduce((a, b) => a + b, 0) / 60), today = (now.getDay() + 6) % 7;
    return `<div class="week"><p class="total"><b>${total}</b> ${total === 1 ? "minute" : "minutes"} this week</p><ol>${days.map((d, k) => { const m = Math.ceil(sum[k] / 60), name = d.toLocaleDateString("en", { weekday: "long" });
      return `<li class="${k === today ? "today" : ""}"><i style="--m:${Math.min(1, m / 45).toFixed(2)}" class="${m ? "on" : ""}"></i><span aria-hidden="true">${name[0]}</span><span class="sr">${name}: ${m} minutes</span></li>`; }).join("")}</ol></div>`;
  }
  /* What to offer next: something short that suits the time of day. */
  const suggest = () => { const h = new Date().getHours(), id = !diary().length ? "first-class" : h < 11 ? "morning" : h < 17 ? "desk" : "evening"; return S.programs.find(p => p.id === id); };

  /* ---- home ---- */
  const DEMO = t => { /* t 0..1 through a ten second loop: arm lifts, then the knee bends, then hold */
    const ease = (a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
    const back = ease(.93, 1), arm = -40 * (1 - ease(.22, .36)) * (1 - back) - 40 * back, k = ease(.5, .68) * (1 - back);
    const a = -40 + 30 * k, b = -84 - 6 * k, sin = d => Math.sin(d * Math.PI / 180);
    const c = 180 + Math.asin(-(26 * sin(a) + 25 * sin(b)) / 51) * 180 / Math.PI; /* keeps the back foot on the mat */
    return `f/90/90/180,180/${arm},${arm}/${c + 1},${c - 1}/${a},${b}/2`;
  };
  let demoRun = 0;
  function demo() {
    const run = ++demoRun, box = $("demo"), say = $("demo-cue"), still = matchMedia("(prefers-reduced-motion:reduce)").matches, t0 = performance.now();
    let last = null;
    const draw = t => {
      const fig = S.parse(DEMO(t)), j = S.joints(fig), r = S.align(S.landmarksFrom(j), S.pose.warrior2, { last, tolerance: 12 }); last = r;
      const f = r.faults[0], hot = f && f.part !== "torso" ? [f.part + f.s] : [];
      box.innerHTML = S.svg(fig, { joints: j, hot, mat: false, box: 102, cx: 2 });
      const text = r.good ? "Lovely. Stay here and breathe." : r.cue || "Almost. Keep breathing.";
      if (say.textContent !== text) say.textContent = text;
    };
    if (still) return draw(.1);
    let prev = 0;
    let seen = true; const watch = new IntersectionObserver(e => { seen = e[0].isIntersecting; }); watch.observe(box);
    const loop = now => { if (run !== demoRun || !box.isConnected) return watch.disconnect(); if (seen && !document.body.classList.contains("busy") && now - prev > 33) { prev = now; draw(((now - t0) / 10000) % 1); } requestAnimationFrame(loop); };
    draw(0); requestAnimationFrame(loop);
  }
  function home() {
    const pick = id => link(S.programs.find(p => p.id === id));
    const next = suggest(), been = diary().length;
    main.innerHTML = `
    <section class="hero"><div class="band heroin">
      <div class="htext"><h1>Yoga for everyone, free</h1>
        <p>Follow a guided session and let your camera check your alignment. No account, no ads, and your video never leaves your device.</p>
        <div class="row"><button class="btn main" data-flow="${next.id}">${been ? `Start ${next.name}, ${time(next)}` : "Start your first class"}</button><button class="btn" data-free>Free practice</button></div></div>
      <div id="demo" aria-hidden="true"></div></div>
      <div class="matband"><div class="band"><p id="demo-cue"></p><small>An example of what the camera guide says as you move into Warrior II</small></div></div></section>
    ${been ? `<section class="band weekband"><h2>Your week</h2>${week()}</section>` : ""}
    <section class="band"><h2>Guided sessions</h2><div class="progs">${["morning", "desk", "evening", "hips", "full"].map(pick).join("")}</div><p><a href="#sessions">All sessions and sequences</a></p></section>
    <section class="band free"><div><h2>Free practice</h2><p>Do your own yoga, in any order. The app recognises the pose you are in, times it, and offers one adjustment at a time. At the end it shows how long and how steadily you held each pose.</p><button class="btn main" data-free>Start free practice</button></div>
      <div class="strip" aria-hidden="true">${["mountain", "chair", "warrior2", "triangle", "downdog", "tree"].map(id => S.svg(S.pose[id].fig, { mat: false, box: 108 })).join("")}</div></section>
    <section class="tint"><div class="band how"><h2>How the camera helps</h2>
      <div><h3>Set your device down</h3><p>Prop it two or three metres away, so your whole body is in view.</p></div>
      <div><h3>Move into the pose</h3><p>One thing to adjust at a time, shown on screen and spoken aloud.</p></div>
      <div><h3>Stay and breathe</h3><p>The hold starts once you arrive. There is no score and nothing to beat.</p></div></div></section>`;
    demo();
  }

  /* ---- pose library ---- */
  const filter = { q: "", group: "", level: "", cam: false };
  function poses() {
    main.innerHTML = `<section class="band"><h1>Poses</h1>
      <div class="filters"><input id="q" type="search" placeholder="Search by name, Sanskrit or body area" aria-label="Search poses" value="${filter.q.replace(/["&<]/g, "")}">
      <select id="lv" aria-label="Level"><option value="">All levels</option>${[1, 2, 3].map(l => `<option value="${l}">${LEVEL[l]}</option>`).join("")}</select>
      <label class="check"><input id="cm" type="checkbox"> Camera guided</label></div>
      <div class="chips" role="group" aria-label="Type of pose">${["", ...S.groups.map(g => g[0])].map(g => `<button data-group="${g}" aria-pressed="${filter.group === g}">${g || "All"}</button>`).join("")}</div>
      <p class="found"><span id="count" role="status"></span> <button class="aslink" id="clear" hidden>Clear filters</button></p><div id="grid" class="grid"></div></section>`;
    $("lv").value = filter.level; $("cm").checked = filter.cam;
    const show = () => {
      const words = filter.q.toLowerCase().split(/\s+/).filter(Boolean);
      const list = S.poses.filter(p => (!filter.group || p.group === filter.group) && (!filter.level || p.level === +filter.level) && (!filter.cam || tracked(p)) &&
        words.every(w => `${p.name} ${p.sanskrit} ${p.areas} ${p.group}`.toLowerCase().includes(w)));
      $("count").textContent = list.length ? `${list.length} ${list.length === 1 ? "pose" : "poses"}` : "No poses match.";
      $("clear").hidden = !(filter.q || filter.group || filter.level || filter.cam);
      $("grid").innerHTML = list.map(tile).join("");
    };
    $("q").oninput = e => { filter.q = e.target.value; show(); };
    $("lv").onchange = e => { filter.level = e.target.value; show(); };
    $("cm").onchange = e => { filter.cam = e.target.checked; show(); };
    main.querySelector(".chips").onclick = e => { const b = e.target.closest("button"); if (!b) return; filter.group = b.dataset.group; main.querySelectorAll(".chips button").forEach(x => x.setAttribute("aria-pressed", x === b)); show(); };
    $("clear").onclick = () => { Object.assign(filter, { q: "", group: "", level: "", cam: false }); poses(); $("q").focus(); };
    show();
  }
  function pose(p) {
    const n = S.poses.length, by = k => S.poses[(S.poses.indexOf(p) + k + n) % n];
    const used = S.programs.filter(q => uniq(q).includes(p)), near = S.poses.filter(q => q.group === p.group && q !== p), at = S.poses.indexOf(p);
    const more = near.sort((a, b) => Math.abs(S.poses.indexOf(a) - at) - Math.abs(S.poses.indexOf(b) - at)).slice(0, 4);
    main.innerHTML = `<section class="tint"><div class="band detail"><div class="big">${S.svg(p.fig, { box: 112 })}</div>
      <div><a href="#poses" class="back">All poses</a><h1>${p.name}</h1><p class="sans">${p.sanskrit}</p>
      <p>${LEVEL[p.level]}. Works on ${p.areas}. ${tracked(p) ? (S.target(p).front ? "Face the camera for guidance." : "Turn side-on to the camera for guidance.") : "Guided by voice and timer, without the camera check."}</p>
      <div class="row"><button class="btn main" id="solo">Practise this pose</button><button class="btn" id="add">Add to my sequence</button></div><p id="added" role="status"></p></div></div></section>
      <section class="band two"><div><h2>How to do it</h2><ol class="steps">${p.steps.map(s => `<li>${s}</li>`).join("")}</ol></div>
      <div><h2>Take care</h2><ul class="care">${p.care.map(c => `<li>${c}</li>`).join("")}<li>Ease off if anything feels sharp, numb or breathless.</li></ul></div></section>
      ${used.length ? `<section class="band"><h2>Practise it in</h2><div class="progs">${used.slice(0, 3).map(link).join("")}</div></section>` : ""}
      <section class="band"><h2>More ${p.group === "With a chair" ? "chair" : p.group.toLowerCase()} poses</h2><div class="grid">${more.map(tile).join("")}</div><p class="turn"><a href="#pose-${by(-1).id}">Previous: ${by(-1).name}</a><a href="#pose-${by(1).id}">Next: ${by(1).name}</a></p></section>`;
    $("solo").onclick = () => S.player.setup(solo(p));
    $("add").onclick = () => { S.store.set("mine", [...mine(), { id: p.id, s: 30 }]); $("added").innerHTML = `Added. <a href="#my-sequence">Open my sequence</a>`; };
  }

  /* ---- sessions and sequences ---- */
  let len = "";
  const LENGTHS = { "": ["Any length", () => true], short: ["Under 10 min", m => m < 10], mid: ["10 to 20 min", m => m >= 10 && m <= 20], long: ["Over 20 min", m => m > 20] };
  const list = k => S.programs.filter(p => p.kind === k && (k !== "session" || LENGTHS[len][1](Math.round(S.seconds(p) / 60)))).sort((a, b) => a.level - b.level || S.seconds(a) - S.seconds(b)).map(link).join("");
  function sessions() { main.innerHTML = `<section class="band"><h1>Sessions</h1><p>Complete guided classes, from a short chair break to a full practice. Or <button class="aslink" data-free>start free practice</button> and let the app follow you.</p>
      <div class="chips" role="group" aria-label="Length">${Object.entries(LENGTHS).map(([k, v]) => `<button data-len="${k}" aria-pressed="${k === len}">${v[0]}</button>`).join("")}</div><div class="progs" id="sess">${list("session")}</div></section>
    <section class="band"><h2>Sequences</h2><p>Shorter flows to practise alone or repeat.</p><div class="progs">${list("sequence")}</div></section>
    <section class="tint"><div class="band"><h2>Make your own</h2><p>Choose poses, set how long to hold each one, and practise with the same voice and camera guide.</p><a class="btn" href="#my-sequence">Open my sequence</a></div></section>`;
    main.querySelector(".chips").onclick = e => { const b = e.target.closest("button"); if (!b) return; len = b.dataset.len; main.querySelectorAll(".chips button").forEach(x => x.setAttribute("aria-pressed", x === b)); $("sess").innerHTML = list("session"); };
  }
  function flow(p) {
    main.innerHTML = `<section class="tint"><div class="band"><a href="#sessions" class="back">All sessions</a><h1>${p.name}</h1><p>${p.about} ${LEVEL[p.level]}, ${time(p)}.</p><button class="btn main" data-flow="${p.id}">Start practice</button></div></section>
      <section class="band">${p.parts.map(([name, items, r = 1]) => `<div class="part"><h2>${name}${r > 1 ? ` <small>repeat ${r} times</small>` : ""}</h2><div class="line">${items.split(/\s+/).map(it => {
        const [, id, s, , side] = it.match(/^(\w+?):(\d+)([io])?(x2|r|l)?$/); const q = S.pose[id];
        return `<a href="#pose-${id}" class="stop">${S.svg(q.fig, { box: 108, crop: true, flip: side === "l" })}<b>${q.name}</b><span>${s} sec${side === "x2" ? " each side" : ""}</span></a>`; }).join("")}</div></div>`).join("")}</section>`;
  }
  function my() {
    const L = mine(), save = (l, focus) => { undo = null; S.store.set("mine", l); my(); if (focus) (main.querySelector(focus[0]) || main.querySelector(focus[1]))?.focus(); };
    main.innerHTML = `${diary().length ? `<section class="band weekband"><h1>My yoga</h1>${week()}${recent()}</section>` : ""}<section class="band"><${diary().length ? "h2" : "h1"}>My sequence</${diary().length ? "h2" : "h1"}>
      ${L.length ? `<p>${time(mineProgram())} in total. Two-sided poses run once on each side. Saved in this browser.</p>` : `<p>Nothing here yet. Add your first pose below, or from any pose page.</p>`}
      <ul class="mine">${L.map((x, k) => `<li>${S.svg(S.pose[x.id].fig, { box: 108 })}<a href="#pose-${x.id}">${S.pose[x.id].name}</a>
        <select id="m-s${k}" data-k="${k}" aria-label="Hold time for ${S.pose[x.id].name}">${[5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 300].map(v => `<option value="${v}"${v === x.s ? " selected" : ""}>${v < 60 ? v + " sec" : v / 60 + " min"}</option>`).join("")}</select>
        <span class="acts">${[["up", "Move up", "m6 14 6-6 6 6", k], ["down", "Move down", "m6 10 6 6 6-6", k < L.length - 1], ["del", "Remove", "M7 7l10 10M17 7 7 17", 1]].map(([a, t, d, on]) => `<button data-a="${a}" data-k="${k}" aria-label="${t} ${S.pose[x.id].name}" title="${t}" ${on ? "" : "disabled"}>${icon(d)}</button>`).join("")}</span></li>`).join("")}</ul>
      ${undo ? `<p role="status" class="found">${undo.name} removed. <button class="aslink" id="m-undo">Undo</button></p>` : ""}
      <div class="row"><select id="m-add" aria-label="Pose to add">${S.groups.map(([g]) => `<optgroup label="${g}">${S.poses.filter(p => p.group === g).map(p => `<option value="${p.id}">${p.name}</option>`).join("")}</optgroup>`).join("")}</select><button class="btn" id="m-go">Add pose</button></div>
      ${L.length ? `<div class="row"><button class="btn main" id="m-start">Start practice</button><button class="btn" id="m-share">Copy link to share</button></div><p id="m-link" role="status"></p>` : ""}</section>`;
    $("m-go").onclick = () => { const v = $("m-add").value; save([...L, { id: v, s: 30 }]); $("m-add").value = v; $("m-add").focus(); };
    if (undo) $("m-undo").onclick = () => { const l = undo.list; undo = null; save(l); };
    if (L.length) {
      $("m-start").onclick = () => S.player.setup(mineProgram());
      $("m-share").onclick = async () => {
        const url = location.href.split("#")[0] + "#try-" + L.map(x => `${x.id}.${x.s}`).join("_");
        try { await navigator.clipboard.writeText(url); $("m-link").textContent = "Link copied. Anyone who opens it can practise this sequence."; }
        catch { $("m-link").innerHTML = `<input type="search" readonly aria-label="Link to this sequence" value="${url}">`; $("m-link").firstChild.select(); }
      };
    }
    main.querySelector(".mine").onchange = e => { L[e.target.dataset.k].s = +e.target.value; save(L); };
    main.querySelector(".mine").onclick = e => { const b = e.target.closest("button"); if (!b) return; const k = +b.dataset.k, a = b.dataset.a, old = [...L], [x] = L.splice(k, 1);
      if (a === "del") { save(L); undo = { list: old, name: S.pose[x.id].name }; my(); return $("m-undo").focus(); }
      const to = k + (a === "up" ? -1 : 1); L.splice(to, 0, x); save(L, [`[data-a=${a}][data-k="${to}"]:enabled`, `.acts [data-k="${to}"]:enabled`]); };
  }
  let undo = null;
  const recent = () => `<details class="recent"><summary>Recent practices</summary><ul>${diary().slice(-12).reverse().map(x => { const f = S.programs.find(p => p.id === x.id), name = f ? `<a href="#flow-${f.id}">${f.name}</a>` : S.pose[String(x.id).slice(5)] ? `<a href="#${x.id}">${S.pose[x.id.slice(5)].name}</a>` : x.id === "free" ? "Free practice" : "My sequence";
    return `<li><span>${name}</span><span>${Math.max(1, Math.round(x.s / 60))} min</span><span>${new Date(x.t).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span></li>`; }).join("")}</ul></details>`;

  /* ---- a sequence someone shared as a link ---- */
  const readShared = text => text.split("_").slice(0, 60).map(t => t.split(".")).filter(([id, s]) => Object.hasOwn(S.pose, id) && +s >= 5 && +s <= 600).map(([id, s]) => ({ id, s: Math.round(+s) }));
  function shared(L) {
    const p = program(L, "Shared sequence");
    main.innerHTML = `<section class="tint"><div class="band"><h1>Shared sequence</h1><p>Someone sent you this practice: ${L.length} ${L.length === 1 ? "pose" : "poses"}, ${time(p)}.</p><div class="row"><button class="btn main" id="sh-go">Start practice</button><button class="btn" id="sh-save">Add to my sequence</button></div><p id="sh-done" role="status"></p></div></section>
      <section class="band"><div class="line">${L.map(x => `<a href="#pose-${x.id}" class="stop">${S.svg(S.pose[x.id].fig, { box: 108, crop: true })}<b>${S.pose[x.id].name}</b><span>${x.s} sec${S.pose[x.id].sides === 2 ? " each side" : ""}</span></a>`).join("")}</div></section>`;
    $("sh-go").onclick = () => S.player.setup(p);
    $("sh-save").onclick = e => { S.store.set("mine", [...mine(), ...L]); e.target.disabled = true; $("sh-done").innerHTML = `Added. <a href="#my-sequence">Open my sequence</a>`; };
  }
  function about() { main.innerHTML = `<section class="band prose"><h1>About ${C.name}</h1>
    <p>Yoga should be free and open to everyone. ${C.name} has no accounts, no adverts and no paid tier, and its code is open source under the MIT licence.</p>
    <h2>Your camera and your privacy</h2><p>Pose tracking runs inside your browser. Video is never recorded or uploaded. Your settings, your own sequence and your practice diary are kept in this browser only, and nobody else can see them.</p>
    <p><button class="btn" id="wipe">Delete my saved data</button> <span id="wiped" role="status"></span></p>
    <h2>What the camera can and can't see</h2><p>It compares the angles of your arms, legs and torso with the pose, for ${count} of the ${S.poses.length} poses. It can't see your breath, your effort, a twist in your spine or pain, and it can misread loose clothing, dim light or a body that is partly hidden. If the guide and your body disagree, trust your body.</p>
    <h2>Free practice</h2><p>In free practice the app chooses the closest match from those ${count} poses. It is an estimate: similar shapes, such as an easy seat and a seated twist, can be mistaken for each other. Steadiness and joint angles are rough guides from one camera, not measurements for medical or research use.</p>
    <p>Headstands and other inversions are never camera checked, because turning your head to look at a screen can hurt your neck.</p>
    <h2>Practise safely</h2><p>${C.name} is not medical advice. If you are pregnant, injured, recovering from surgery or living with a health condition, check with your doctor first. Work slowly, skip anything that hurts, and learn advanced poses with a teacher.</p></section>`;
    let sure = false;
    $("wipe").onclick = e => { if (!sure) { sure = true; e.target.textContent = "Yes, delete it"; $("wiped").textContent = "This removes your diary, sequence and settings from this browser. It can't be undone."; return; }
      for (const k of ["diary", "mine", "prefs", "solo"]) S.store.drop(k); e.target.hidden = true; $("wiped").textContent = "Deleted."; };
  }

  /* ---- navigation ---- */
  /* Going back returns to where you were on the page; following a link starts at the top. */
  history.scrollRestoration = "manual";
  const spots = {}; let here = location.hash, followed = false;
  addEventListener("scroll", () => { if (here === location.hash && !document.body.classList.contains("busy")) spots[here] = scrollY; }, { passive: true });
  document.addEventListener("click", e => { followed = !!e.target.closest('a[href^="#"]'); }, true);
  function route() {
    const h = location.hash.slice(1), [k, ...r] = h.split("-"), id = r.join("-"), p = Object.hasOwn(S.pose, id) && S.pose[id], try_ = k === "try" ? readShared(id) : [], f = S.programs.find(x => x.id === id);
    demoRun++; undo = null;
    let nav = h || "home", title = "";
    if (k === "pose" && p) { pose(p); nav = "poses"; title = p.name; }
    else if (k === "flow" && f) { flow(f); nav = "sessions"; title = f.name; }
    else if (try_.length) { shared(try_); nav = ""; title = "Shared sequence"; }
    else { const page = { poses, sessions, "my-sequence": my, about }[h]; (page || home)(); if (!page) nav = "home"; else title = main.querySelector("h1").textContent; }
    document.title = title ? `${title} | ${C.name}` : C.name;
    document.querySelectorAll("nav a").forEach(a => a.getAttribute("href") === "#" + nav ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  }
  addEventListener("hashchange", () => {
    S.player.close(true); route(); here = location.hash;
    scrollTo(0, followed ? 0 : spots[here] || 0); followed = false; main.focus({ preventScroll: true });
  });
  document.addEventListener("click", e => { if (e.target.closest("[data-free]")) return S.player.setup(FREE); const b = e.target.closest("[data-flow]"); if (b) S.player.setup(S.programs.find(p => p.id === b.dataset.flow)); });
  document.querySelectorAll("[data-name]").forEach(e => e.textContent = C.name);
  document.querySelectorAll(".coffee").forEach(e => { e.hidden = !C.supportUrl; e.querySelector("a").href = C.supportUrl; });
  $("source").hidden = !C.sourceUrl; if (C.sourceUrl) $("source").href = C.sourceUrl;
  route();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http") && self === top) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
