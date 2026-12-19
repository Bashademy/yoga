/* The practice screen: timer, voice, camera guidance. */
(() => {
  const $ = id => document.getElementById(id);
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem("sama." + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem("sama." + k, JSON.stringify(v)); } catch {} } };
  Yoga.store = store;
  const prefs = Object.assign({ camera: true, voice: true, precise: false }, store.get("prefs", {}));
  /* Phones show the camera edge to edge with everything else laid over it. */
  const phone = matchMedia("(max-width:720px),(max-height:520px)"), wide = matchMedia("(max-height:520px)");
  const SIDE = { r: "First side", l: "Other side", "": "" };
  let program, steps, i, left, phase, paused, timer, then, match, spoken, waited, camOn, shown, pending, wake, audio, returnTo;
  let log = [], held = null, reco = null, free = null, holdSecs = 0;

  /* ---- voice and sound ---- */
  function say(text, cut = true) {
    if (!prefs.voice || !window.speechSynthesis) return;
    if (cut) speechSynthesis.cancel(); else if (speechSynthesis.speaking) return;
    const u = new SpeechSynthesisUtterance(text); u.rate = .9; u.lang = "en";
    const v = speechSynthesis.getVoices().filter(v => v.lang.startsWith("en"));
    u.voice = v.find(v => /natural|samantha|google uk english female|serena|aria/i.test(v.name)) || v[0] || null;
    speechSynthesis.speak(u);
  }
  function bell(f = 528) {
    if (!audio) return;
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + 1.8);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 1.9);
  }
  const mins = s => s < 90 ? `${s} seconds` : `${Math.round(s / 60)} minutes`;

  /* ---- the sheet shown before you start ---- */
  function setup(p) {
    program = p; steps = p.free ? [] : Yoga.steps(p); returnTo = document.activeElement;
    $("su-go").disabled = false; $("su-cam").closest("label").hidden = !!p.free;
    if (p.free) {
      const why = Yoga.camera.blocked();
      $("su-title").textContent = p.name; $("su-meta").textContent = why || "Move at your own pace. When you settle into a pose, the app names it, times it and helps you adjust. Press the cross when you have finished.";
      $("su-cam").checked = !why; $("su-go").disabled = !!why; $("su-voice").checked = prefs.voice; $("su-precise").checked = prefs.precise;
      tips(); return $("setup").showModal();
    }
    const tracked = new Set(steps.filter(s => Yoga.target(s.pose).tracked).map(s => s.pose.id)).size, total = new Set(steps.map(s => s.pose.id)).size;
    const why = Yoga.camera.blocked();
    $("su-title").textContent = p.name;
    $("su-meta").textContent = `${mins(Yoga.seconds(p))}. ${total === 1 ? "One pose" : total + " poses"}.`;
    $("su-cam").checked = prefs.camera && !why && tracked > 0; $("su-cam").disabled = !!why || !tracked;
    $("su-camnote").textContent = why || (!tracked ? "This pose is guided by voice and timer only." :
      (tracked < total ? `Checks your alignment in ${tracked} of the ${total} poses; voice guides the rest. ` : "Checks your alignment as you move. ") + "The video stays on this device.");
    $("su-voice").checked = prefs.voice; $("su-precise").checked = prefs.precise;
    tips(); $("setup").showModal();
  }
  const tips = () => $("su-tips").hidden = !$("su-cam").checked;

  async function begin() {
    Object.assign(prefs, { voice: $("su-voice").checked, precise: $("su-precise").checked });
    if (!program.free && !$("su-cam").disabled) prefs.camera = $("su-cam").checked;
    store.set("prefs", prefs);
    camOn = $("su-cam").checked;
    $("setup").close();
    if (matchMedia("(pointer:coarse)").matches && self === top) document.documentElement.requestFullscreen?.({ navigationUI: "hide" })?.catch(() => {});
    try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {}
    $("player").hidden = false; $("done").hidden = true; document.body.classList.add("busy");
    $("pl-pause").focus();
    navigator.wakeLock?.request("screen").then(w => wake = w, () => {});
    $("player").classList.toggle("cam", camOn);
    view = null; place();
    i = -1; paused = false; then = performance.now(); log = []; held = null;
    $("player").classList.toggle("free", !!program.free);
    if (camOn) {
      status("Starting the camera"); $("pl-name").textContent = program.name; $("pl-fig").innerHTML = program.free ? "" : Yoga.svg(steps[0].pose.fig);
      if (program.free) { i = 0; startFree(); }
      const mine = program;
      const go = async () => {
        await Yoga.camera.start($("pl-video"), frame);
      };
      try { await go(); } catch (e) { if ($("player").hidden || program !== mine) return; noCamera(e.message); }
      if ($("player").hidden || program !== mine) return;
    }
    clearInterval(timer); then = performance.now();
    if (!program.free) next(); else say("Free practice. Move into any pose and hold it.");
    timer = setInterval(tick, 100);
  }
  function noCamera(msg) {
    if (program.free) { const p = program; close(); setup(p); $("su-meta").textContent = msg; return; }
    camOn = false; Yoga.camera.stop($("pl-video")); $("player").classList.remove("cam");
    $("pl-notice").textContent = msg + " Carrying on with voice and timer."; $("pl-notice").hidden = false;
    setTimeout(() => $("pl-notice").hidden = true, 8000);
  }

  /* ---- moving through the steps ---- */
  function next(d = 1) {
    if (program.free) return;
    keep();
    i = Math.max(0, i + d);
    if (i >= steps.length) return finish();
    const s = steps[i], after = steps[i + 1];
    match = null; spoken = { at: 0, text: "", good: false }; waited = 0; shown = null; pending = null;
    phase = s.prep ? "prep" : "hold"; left = s.prep || s.hold; holdSecs = s.hold;
    const breath = { i: "Breathe in", o: "Breathe out" }[s.breath];
    $("pl-part").textContent = [s.part, s.round && `round ${s.round[0]} of ${s.round[1]}`].filter(Boolean).join(", ");
    $("pl-name").textContent = s.pose.name;
    $("pl-side").textContent = SIDE[s.side]; 
    $("pl-fig").innerHTML = Yoga.svg(s.pose.fig, { flip: s.side === "l" });
    $("pl-steps").innerHTML = s.pose.steps.map(t => `<li>${t}</li>`).join("");
    $("pl-next").textContent = after ? `Next: ${after.pose.name}${after.side === "l" ? ", other side" : ""}` : "Last pose";
    $("pl-bar").style.width = i / steps.length * 100 + "%";
    cue(guided() ? "" : breath || s.pose.steps[0]);
    bell(s.side === "l" ? 440 : 528);
    if (s.talk) say(`${s.pose.name}. ${s.side ? "First side. " : ""}${s.pose.steps.join(" ")}`);
    else say([breath, s.side === "l" && s.prep ? "Other side" : s.pose.name].filter(Boolean).join(". "));
    draw(); paint();
  }
  const guided = () => camOn && Yoga.target(steps[i].pose).tracked;

  function tick() {
    const now = performance.now(), dt = (now - then) / 1000; then = now;
    if (paused || document.hidden) return;
    if (program.free) return paintFree();
    left -= dt;
    if (left <= 0) {
      if (phase === "prep") {
        /* With the camera on, give people up to ten more seconds to arrive before the hold starts. */
        if (guided() && !(match?.seen && match.score > .6) && waited < 10) { waited += dt; left = 0; return paint(); }
        phase = "hold"; left = steps[i].hold; bell(660);
      } else return next();
    }
    paint();
  }
  function paint() {
    if (program.free) return paintFree();
    const s = steps[i], all = phase === "prep" ? s.prep : s.hold;
    $("player").classList.toggle("prep", phase === "prep");
    $("pl-time").textContent = Math.max(0, Math.ceil(left));
    $("pl-phase").textContent = paused ? "Paused" : phase === "prep" ? "Get ready" : breathWord(s, all - left);
    $("pl-ring").style.strokeDashoffset = phase === "prep" ? 100 : 100 * Math.max(0, left) / all;
    $("pl-pause").lastChild.textContent = paused ? "Resume" : "Pause"; $("pl-pause").classList.toggle("stopped", paused);
    document.querySelector(".clock").classList.toggle("in", !paused && /in$/.test($("pl-phase").textContent));
  }
  const breathWord = (s, t) => s.breath ? (s.breath === "i" ? "Breathe in" : "Breathe out") : s.pose.id === "corpse" ? "Rest" : t % 8 < 4 ? "Breathe in" : "Breathe out";

  /* ---- camera guidance ---- */
  function frame(lm) {
    const v = $("pl-video"), s = steps[i];
    if (!v.videoWidth || (!s && !program?.free)) return;
    follow(lm, v);
    if (program.free) return freeFrame(lm, v.videoWidth / v.videoHeight);
    if (!guided()) { draw(lm); status("Voice guidance for this pose"); return; }
    const m = lm ? Yoga.align(lm, s.pose, { aspect: v.videoWidth / v.videoHeight, tolerance: prefs.precise ? 13 : 20, last: match }) : { seen: false, score: 0, faults: [], cue: "Step into view" };
    if (match?.score && m.seen) m.score = match.score * .7 + m.score * .3;
    match = m; draw(lm, m);
    if (phase === "hold" && !paused && m.seen && m.score > .6) (held ||= { pose: s.pose, side: s.side, meter: Yoga.hold() }).meter.add(lm, v.videoWidth / v.videoHeight, performance.now(), m.checks);
    status(!m.seen ? "Looking for you" : m.good ? "Steady" : m.score > .7 ? "Nearly there" : "Finding the shape");
    $("pl-match").style.width = Math.round(m.score * 100) + "%";
    if (!paused) coach(m);
  }
  /* Files away the hold that has just ended, if it was long enough to mean anything. */
  function keep() {
    if (!held) return;
    const r = held.meter.result(); if (r.seconds >= 5) log.push({ pose: held.pose, side: held.side, ...r });
    held = null;
  }

  /* ---- free practice: the app works out which pose you are in ---- */
  function startFree() {
    reco = Yoga.recogniser(); free = { pose: null, flip: false, since: 0, gone: 0, start: performance.now() }; match = null; shown = null; pending = null; holdSecs = 99;
    spoken = { at: 0, text: "", good: false };
    for (const k of ["pl-steps", "pl-next", "pl-side"]) $(k).textContent = "";
    $("pl-part").textContent = "Free practice"; $("pl-name").textContent = "Move into any pose"; $("pl-bar").style.width = "0"; $("player").classList.remove("prep");
    cue(""); paintFree();
  }
  function settle(pose, flip) {
    keep(); const last = log.at(-1);
    $("pl-next").textContent = last ? `Last: ${last.pose.name}, ${last.seconds} seconds` : "";
    free.pose = pose; free.flip = flip; free.since = performance.now(); match = null; shown = null; pending = null; spoken = { at: performance.now() - 3500, text: "", good: false };
    $("pl-name").textContent = pose ? pose.name : "Move into any pose";
    $("pl-fig").innerHTML = pose ? Yoga.svg(pose.fig, { flip }) : "";
    if (pose) { held = { pose, side: flip ? "l" : "r", meter: Yoga.hold() }; bell(660); say(pose.name); } else cue("");
  }
  function freeFrame(lm, aspect) {
    const now = performance.now();
    if (paused) return draw(lm);
    if (!lm) {
      draw(); status("Looking for you"); $("pl-match").style.width = "0"; free.gone ||= now;
      if (now - free.gone > 2500) { reco.forget(); if (free.pose) settle(null); cue("Step back until I can see all of you"); }
      return;
    }
    if (free.gone) { if (now - free.gone > 2500) cue(""); free.gone = 0; }
    const r = reco.push(lm, aspect, now);
    if (r.pose !== free.pose) settle(r.pose, r.flip);
    if (!r.pose) {
      draw(lm); $("pl-match").style.width = "0"; status(r.still ? "Working out the pose" : "Moving");
      const [a, b] = r.guesses; cue(!r.still ? "" : a.score > .75 ? `This could be ${a.pose.name} or ${b.pose.name}` : "Not sure which pose this is yet");
      return;
    }
    const m = Yoga.align(lm, r.pose, { aspect, tolerance: prefs.precise ? 13 : 20, last: match });
    if (match?.score && m.seen) m.score = match.score * .7 + m.score * .3;
    match = m; draw(lm, m); if (m.seen) held?.meter.add(lm, aspect, now, m.checks);
    status(m.good ? "Steady" : m.score > .7 ? "Nearly there" : "Finding the shape"); $("pl-match").style.width = Math.round(m.score * 100) + "%";
    if (m.seen) coach(m);
  }
  function paintFree() {
    if (!free) return;
    const t = free.pose ? Math.floor((performance.now() - free.since) / 1000) : 0;
    $("pl-time").textContent = t; $("pl-phase").textContent = paused ? "Paused" : free.pose ? "Holding" : "Ready";
    $("pl-ring").style.strokeDashoffset = 100 - t % 60 / .6;
    $("pl-pause").lastChild.textContent = paused ? "Resume" : "Pause"; $("pl-pause").classList.toggle("stopped", paused);
  }

  /* Full-screen framing. The picture fills the screen when you fit in it, and eases out
     when you reach wider than the screen, so hands and feet are never cropped away. */
  let view = null;
  function follow(lm, v) {
    if (!phone.matches) { if (view) { view = null; place(); } return; }
    $("pl-glow").getContext("2d").drawImage(v, 0, 0, 24, 32);
    view ||= { x0: .3, x1: .7, y0: .1, y1: .9, seen: false };
    const pts = lm ? lm.filter(p => p.visibility > .5) : [];
    if (pts.length > 8) {
      const xs = pts.map(p => 1 - p.x), ys = pts.map(p => p.y), hold = q => Math.max(0, Math.min(1, q));
      const now = { x0: hold(Math.min(...xs) - .05), x1: hold(Math.max(...xs) + .05), y0: hold(Math.min(...ys) - .09), y1: hold(Math.max(...ys) + .04) };
      for (const k in now) { const out = k.endsWith("0") ? now[k] < view[k] : now[k] > view[k]; view[k] += (now[k] - view[k]) * (view.seen ? out ? .5 : .03 : 1); }
      view.seen = true;
    }
    place();
  }
  function place() {
    const e = $("pl-view"), v = $("pl-video"), W = $("pl-stage").clientWidth, H = $("pl-stage").clientHeight, vw = v.videoWidth, vh = v.videoHeight;
    if (!phone.matches || !vw) { e.style.cssText = ""; return; }
    const top = wide.matches ? 0 : 72, floor = wide.matches ? H : H - panel, room = floor - top, b = view || { x0: .3, x1: .7, y0: .1, y1: .9 };
    const contain = Math.min(W / vw, H / vh), cover = Math.max(W / vw, H / vh);
    const s = view?.seen ? Math.max(contain, Math.min(cover, W / ((b.x1 - b.x0) * vw), room / ((b.y1 - b.y0) * vh))) : cover;
    const w = vw * s, h = vh * s, mid = (q, lo, hi) => Math.max(lo, Math.min(hi, q));
    const x = w >= W ? mid(W / 2 - (b.x0 + b.x1) / 2 * w, W - w, 0) : (W - w) / 2;
    const y = h >= floor ? mid(top + room / 2 - (b.y0 + b.y1) / 2 * h, floor - h, 0) : (floor - h) / 2;
    const l = view?.last; if (l && Math.abs(l.s / s - 1) < .03 && Math.hypot(l.x - x, l.y - y) < 12) return;
    if (view) view.last = { s, x, y };
    e.style.cssText = `inset:auto;left:0;top:0;width:${vw}px;height:${vh}px;transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
  }
  let panel = 250;
  const measure = () => { if ($("player").hidden) return; panel = $("player").clientHeight - $("pl-words").offsetTop; $("player").style.setProperty("--panel", panel + "px"); if (view) view.last = null; place(); };
  const sized = new ResizeObserver(measure); sized.observe($("pl-words")); sized.observe($("player"));

  /* A cue has to hold true for a moment before it is shown, and speech is kept sparse. */
  function coach(m) {
    const now = performance.now(), text = m.good ? "Lovely. Stay here and breathe." : m.cue || "Almost. Keep breathing.";
    if (pending?.text !== text) pending = { text, at: now };
    if (now - pending.at < (shown ? 900 : 300)) return;
    if (shown !== text) { shown = text; cue(text, m.good); }
    if (m.good) { if (!spoken.good && holdSecs > 10) { spoken.good = true; spoken.at = now; say(text, false); } return; }
    const gap = text === spoken.text ? 14000 : 6500;
    if (now - spoken.at > gap && holdSecs > 10 && !window.speechSynthesis?.speaking) { spoken.at = now; spoken.text = text; say(text, false); }
  }
  const cue = (t, good) => { $("pl-cue").textContent = t; $("pl-cue").classList.toggle("good", !!good); };
  const status = t => { if ($("pl-status").textContent !== t) $("pl-status").textContent = t; };

  const BONES = [[11, 12], [23, 24], [11, 23], [12, 24], [11, 13], [13, 15], [12, 14], [14, 16], [23, 25], [25, 27], [24, 26], [26, 28]];
  function draw(lm, m) {
    const c = $("pl-canvas"), v = $("pl-video"), x = c.getContext("2d");
    if (!v.videoWidth) return x.clearRect(0, 0, c.width, c.height);
    if (c.width !== v.videoWidth) { c.width = v.videoWidth; c.height = v.videoHeight; }
    x.clearRect(0, 0, c.width, c.height);
    if (!lm) return;
    const W = c.width, H = c.height, u = Math.min(W, H) / 100, at = k => ({ x: lm[k].x * W, y: lm[k].y * H });
    const top = m?.seen && !m.turn ? m.faults[0] : null, off = top?.who === "left" ? 0 : 1;
    const hot = !top ? [] : top.part === "torso" ? [[11, 23], [12, 24]] : top.part === "arm" ? [[11 + off, 13 + off], [13 + off, 15 + off]] : [[23 + off, 25 + off], [25 + off, 27 + off]];
    const line = (p, q, col, w, dash = []) => { x.strokeStyle = col; x.lineWidth = w * u; x.setLineDash(dash.map(d => d * u)); x.lineCap = "round"; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.stroke(); };
    for (const [a, b] of BONES) if (Math.min(lm[a].visibility, lm[b].visibility) > .5)
      line(at(a), at(b), hot.some(h => h[0] === a && h[1] === b) ? "#ffab00" : m?.good ? "#ffffff" : "#cdbcf0", m?.good ? 2 : 1.5);
    if (!top) return;
    /* Dashed line: where that part of the body is heading. */
    const go = (p, a, l) => ({ x: p.x + Math.cos(a * Math.PI / 180) * l, y: p.y - Math.sin(a * Math.PI / 180) * l }), len = (a, b) => Math.hypot(at(a).x - at(b).x, at(a).y - at(b).y);
    if (top.part === "torso") { const h = { x: (at(23).x + at(24).x) / 2, y: (at(23).y + at(24).y) / 2 }; line(h, go(h, top.want, len(11 + off, 23 + off)), "#fff", 1.2, [2, 3]); }
    else { const k = (top.part === "arm" ? 11 : 23) + off + (top.at === "joint" ? 2 : 0); line(at(k), go(at(k), top.want, len(k, k + 2)), "#fff", 1.2, [2, 3]); }
  }

  /* ---- ending ---- */
  function stop() {
    clearInterval(timer); Yoga.camera.stop($("pl-video")); window.speechSynthesis?.cancel(); wake?.release?.().catch(() => {}); wake = null;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  function finish() {
    keep(); const took = free && program.free ? Math.round((performance.now() - free.start) / 1000) : Yoga.seconds(program);
    stop(); bell(396); say("Your practice is complete. Thank you for practising.");
    $("pl-bar").style.width = "100%"; $("player").hidden = true; $("done").hidden = false;
    $("done-text").textContent = `${program.name}, ${mins(took)}.`; summary(); $("done-close").focus();
  }
  /* What the camera measured: longest holds, how steady they were, and whether the sides match. */
  function summary() {
    const rows = log.filter(h => program.free || h.seconds >= 10), pairs = [], seen = new Set();
    for (const h of rows) if (h.side && h.pose.sides === 2 && !seen.has(h.pose.id)) {
      const a = rows.find(q => q.pose === h.pose && q.side === "r"), b = rows.find(q => q.pose === h.pose && q.side === "l");
      if (a && b) { seen.add(h.pose.id); const d = Yoga.sides(a, b); if (d) pairs.push(`<li>${h.pose.name}: ${d.joint} about ${d.first}° on one side and ${d.other}° on the other</li>`); }
    }
    const list = program.free ? rows : [...rows].sort((a, b) => b.seconds - a.seconds).slice(0, 6);
    $("done-list").innerHTML = (list.length ? `<h3>${program.free ? "Poses you held" : "Your longest holds"}</h3><ul>${list.map(h => `<li><b>${h.pose.name}</b><span>${h.seconds} sec</span><span>${Yoga.steady(h.sway)}</span></li>`).join("")}</ul>` : program.free ? "<p>No pose was held long enough to record. Try holding each one for five seconds or more.</p>" : "")
      + (pairs.length ? `<h3>Your two sides</h3><ul class="plain">${pairs.slice(0, 4).join("")}</ul><p>Some difference between sides is normal. These are camera estimates.</p>` : "");
    $("done-save").hidden = !(program.free && rows.length); $("done-save").textContent = "Add to my sequence"; $("done-save").disabled = false;
  }

  function close() { stop(); program = null; free = null; held = null; $("su-cam").closest("label").hidden = false; $("player").hidden = true; $("done").hidden = true; document.body.classList.remove("busy"); returnTo?.focus?.(); }
  const pause = () => { if (i < 0) return; paused = !paused; if (paused && program.free) { keep(); reco.forget(); free.pose = null; } if (paused) window.speechSynthesis?.cancel(); paint(); };
  const skip = d => { if (i >= 0) { next(d); } };

  $("su-cam").onchange = tips; $("su-go").onclick = begin; $("su-close").onclick = () => $("setup").close();
  $("pl-pause").onclick = pause; $("pl-prev").onclick = () => skip(-1); $("pl-skip").onclick = () => skip(1); $("pl-exit").onclick = () => program?.free && free && (log.length || held) ? finish() : close();
  $("done-save").onclick = () => {
    const steps_ = log.filter((h, k) => h.pose !== log[k - 1]?.pose).map(h => ({ id: h.pose.id, s: [5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 300].reduce((a, b) => Math.abs(b - h.seconds) < Math.abs(a - h.seconds) ? b : a) }));
    store.set("mine", [...store.get("mine", []), ...steps_]); $("done-save").textContent = "Added"; $("done-save").disabled = true;
  };
  $("pl-voice").onclick = () => { prefs.voice = !prefs.voice; store.set("prefs", prefs); if (!prefs.voice) window.speechSynthesis?.cancel(); voiceLabel(); };
  const voiceLabel = () => { $("pl-voice").lastChild.textContent = prefs.voice ? "Voice on" : "Voice off"; $("pl-voice").classList.toggle("off", !prefs.voice); }; voiceLabel();
  $("done-close").onclick = close; $("done-again").onclick = () => { const p = program; close(); setup(p); };
  addEventListener("keydown", e => {
    if ($("player").hidden) return;
    if (e.key === " " && e.target.tagName !== "BUTTON") { e.preventDefault(); pause(); }
    else if (e.key === "ArrowRight") skip(1); else if (e.key === "ArrowLeft") skip(-1); else if (e.key === "Escape") $("pl-exit").click();
  });
  document.addEventListener("visibilitychange", () => { then = performance.now(); if (!document.hidden && !$("player").hidden) navigator.wakeLock?.request("screen").then(w => wake = w, () => {}); });
  Yoga.player = { setup, close, get state() { return { i, phase, left, match, camOn, steps, log, free }; } };
})();
