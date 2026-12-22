/* The practice screen: timer, voice, camera guidance. */
(() => {
  const $ = id => document.getElementById(id);
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem("sama." + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem("sama." + k, JSON.stringify(v)); } catch {} }, drop(k) { try { localStorage.removeItem("sama." + k); } catch {} } };
  Yoga.store = store;
  const prefs = Object.assign({ camera: true, voice: true, precise: false }, store.get("prefs", {}));
  /* Phones show the camera edge to edge with everything else laid over it. */
  const phone = matchMedia("(max-width:720px),(max-height:520px)"), wide = matchMedia("(max-height:520px)");
  const SIDE = { r: "First side", l: "Other side", "": "" };
  let program, steps, i, left, phase, paused, timer, then, match, spoken, waited, camOn, shown, pending, wake, audio, returnTo;
  let log = [], held = null, reco = null, free = null, holdSecs = 0;
  let run = 0, active = 0, placing = null, lead = "", arrived = 0, pushed = false, facing = {}, votes = null;

  /* ---- voice and sound ---- */
  /* Speaks one sentence at a time: some browsers cut long speech off after fifteen seconds. */
  let lines = [];
  window.speechSynthesis?.getVoices();                       // asks the browser to load its voices early
  function say(text, cut = true) {
    if (!prefs.voice || !window.speechSynthesis) return;
    if (cut) speechSynthesis.cancel(); else if (speechSynthesis.speaking || speechSynthesis.pending) return;
    const v = speechSynthesis.getVoices().filter(v => v.lang.startsWith("en"));
    const voice = v.find(v => /natural|samantha|google uk english female|serena|aria/i.test(v.name)) || v[0] || null;
    lines = (text.match(/[^.!?]+[.!?]*/g) || []).map(t => t.trim()).filter(Boolean).map(t => Object.assign(new SpeechSynthesisUtterance(t), { rate: .9, lang: voice?.lang || "en", voice }));
    lines.forEach(u => speechSynthesis.speak(u));
  }
  /* iPhones only allow speech that first starts from a tap, so say nothing, quietly, right away. */
  function wakeVoice() { if (prefs.voice && window.speechSynthesis) speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(" "), { volume: 0 })); }
  function bell(f = 528) {
    if (!audio || !prefs.voice) return;
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + 1.8);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 1.9);
  }
  const mins = s => { s = Math.round(s); return s < 90 ? `${s} ${s === 1 ? "second" : "seconds"}` : `${Math.round(s / 60)} minutes`; };

  /* ---- the sheet shown before you start ---- */
  function setup(p) {
    if (p.lengths) p = p.make(store.get("solo", p.usual));
    program = p; steps = p.free ? [] : Yoga.steps(p); returnTo = document.activeElement;
    $("su-len").hidden = !p.lengths; $("su-len").innerHTML = (p.lengths || []).map(v => `<button type="button" data-s="${v}" aria-pressed="${v === p.secs}">${v < 60 ? v + " sec" : v / 60 + " min"}</button>`).join("");
    $("su-go").disabled = false; $("su-cam").closest("label").hidden = !!p.free;
    if (p.free) {
      const why = Yoga.camera.blocked();
      $("su-title").textContent = p.name; $("su-meta").textContent = why || "Move at your own pace. When you settle into a pose, the app names it, times it and helps you adjust. Press the cross when you have finished.";
      $("su-cam").checked = !why; $("su-go").disabled = !!why; $("su-voice").checked = prefs.voice; $("su-precise").checked = prefs.precise;
      tips(); return open_();
    }
    const tracked = new Set(steps.filter(s => Yoga.target(s.pose).tracked).map(s => s.pose.id)).size, total = new Set(steps.map(s => s.pose.id)).size;
    const why = Yoga.camera.blocked(), shown = steps.some(s => s.pose.group !== "Upside down");
    $("su-title").textContent = p.name;
    $("su-meta").textContent = `${mins(Yoga.seconds(p))}. ${total === 1 ? "One pose" : total + " poses"}.`;
    $("su-cam").checked = prefs.camera && !why && shown; $("su-cam").disabled = !!why || !shown;
    $("su-camnote").textContent = why || (!shown ? "Off for this pose, so you never turn your head to look at a screen. Voice and timer guide you." : !tracked ? "Shows your body lines. This pose has no corrections yet, so voice guides you. The video stays on this device." :
      (tracked < total ? `Checks your alignment in ${tracked} of the ${total} poses; voice guides the rest. ` : "Checks your alignment as you move. ") + "The video stays on this device.");
    $("su-voice").checked = prefs.voice; $("su-precise").checked = prefs.precise;
    tips(); open_();
  }
  const open_ = () => { if (!$("setup").open) $("setup").showModal(); $("setup").scrollTop = 0; };
  const tips = () => $("su-tips").hidden = !$("su-cam").checked;

  /* Everything behind the practice screen is switched off while it is open. */
  const behind = off => document.querySelectorAll("body > header, body > main, body > footer, body > nav, .skip").forEach(e => e.inert = off);

  async function begin() {
    const mine = ++run, here = () => run === mine && !$("player").hidden;
    Object.assign(prefs, { voice: $("su-voice").checked, precise: $("su-precise").checked });
    if (!program.free && !$("su-cam").disabled) prefs.camera = $("su-cam").checked;
    store.set("prefs", prefs);
    camOn = $("su-cam").checked;
    $("setup").close(); wakeVoice();
    if (matchMedia("(pointer:coarse)").matches && self === top) document.documentElement.requestFullscreen?.({ navigationUI: "hide" })?.catch(() => {});
    try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {}
    $("player").hidden = false; $("done").hidden = true; document.body.classList.add("busy"); behind(true);
    $("pl-pause").focus(); awake(); clearInterval(timer);
    $("pl-cue").setAttribute("aria-live", prefs.voice ? "off" : "polite");
    if (self === top && !pushed) try { history.pushState({ practice: 1 }, ""); pushed = true; } catch {}
    $("player").classList.toggle("cam", camOn);
    view = null; place();
    i = -1; paused = false; then = performance.now(); log = []; held = null; active = 0; placing = null; lead = ""; facing = {}; votes = null; free = null;
    for (const k of ["pl-part", "pl-side", "pl-steps", "pl-next", "pl-time", "pl-phase"]) $(k).textContent = "";
    cue(""); $("pl-bar").style.width = "0"; $("pl-match").style.width = "0"; $("pl-ring").style.strokeDashoffset = 100; $("pl-notice").hidden = true; playing();
    $("player").classList.toggle("free", !!program.free);
    if (camOn) {
      status("Starting the camera"); $("pl-name").textContent = program.name; $("pl-fig").innerHTML = program.free ? "" : Yoga.svg(steps[0].pose.fig, { crop: true });
      if (program.free) { i = 0; startFree(); }
      loading("Allow the camera when your browser asks", 0);
      try {
        await Yoga.camera.start($("pl-video"), lm => { if (run === mine) { loading(); frame(lm); } }, {
          progress: f => run === mine && loading(`Getting the camera guide ready, ${Math.round(f * 100)}%`, f),
          idle: () => !program?.free && !placing && i >= 0 && !guided() && upside(),
          lost: () => run === mine && noCamera("The camera stopped."),
        });
        if (here()) loading("Almost ready", 1);
      } catch (e) { if (!here()) return; noCamera(e.message); if (program?.free || !here()) return; }
      if (!here()) return;
    }
    clearInterval(timer); then = performance.now();
    if (program.free) { free.start = then; say("Free practice. Move into any pose and hold it."); }
    else if (camOn) find(); else next();
    timer = setInterval(tick, 100);
  }
  function loading(text, f) {
    $("pl-load").hidden = !text; $("player").classList.toggle("loading", !!text); if (!text) return;
    $("pl-load").firstElementChild.textContent = text; $("pl-loadbar").style.width = f * 100 + "%";
  }
  const awake = () => { const mine = run; navigator.wakeLock?.request("screen").then(w => { if (run === mine && !$("player").hidden) wake = w; else w.release(); }, () => {}); };

  /* ---- before the first pose: wait until the whole body is in the picture ---- */
  function find() {
    placing = { ok: 0, last: 0, since: performance.now() };
    $("pl-part").textContent = program.name; $("pl-name").textContent = "Step into view"; $("pl-next").textContent = "Press skip to start straight away";
    $("player").classList.add("prep"); status("Looking for you"); cue("Step back until I can see all of you"); say("Step back until I can see all of you."); paintFind();
  }
  function findFrame(lm) {
    const now = performance.now(), dt = Math.min(.3, (now - (placing.last || now)) / 1000); placing.last = now;
    const on = k => lm && lm[k].visibility > .5 && lm[k].x > .01 && lm[k].x < .99 && lm[k].y > .005 && lm[k].y < .995;
    const head = on(0) || on(7) || on(8), feet = on(27) || on(28), trunk = (on(11) || on(12)) && (on(23) || on(24)), all = head && feet && trunk;
    placing.ok = all ? placing.ok + dt : Math.max(0, placing.ok - dt * 2);
    draw(lm, all ? { good: true } : null); status(all ? "There you are" : "Looking for you"); $("pl-match").style.width = Math.min(100, placing.ok / 1.5 * 100) + "%";
    const text = all ? "I can see you. Stay there a moment" : !trunk ? "Step back until I can see all of you" : !feet ? "Step back until I can see your feet" : "I can't see your head. Tilt the screen up a little";
    if (pending?.text !== text) pending = { text, at: now }; else if (now - pending.at > 350 && $("pl-cue").textContent !== text) cue(text, all);
    if (placing.ok >= 1.5 && !paused) found("I can see you. Let's begin. ");
  }
  function found(words = "") { placing = null; lead = words; then = performance.now(); next(); }
  function paintFind() {
    $("pl-time").textContent = ""; $("pl-phase").textContent = paused ? "Paused" : "Finding you"; $("pl-ring").style.strokeDashoffset = 100 - Math.min(100, placing.ok / 1.5 * 100); playing();
  }
  const playing = () => { $("pl-pause").lastChild.textContent = paused ? "Resume" : "Pause"; $("pl-pause").classList.toggle("stopped", paused); $("player").classList.toggle("paused", paused); };

  function noCamera(msg) {
    loading();
    if (program.free) { const p = program; close(); setup(p); $("su-meta").textContent = msg; return; }
    camOn = false; Yoga.camera.stop($("pl-video")); $("player").classList.remove("cam"); draw();
    if (placing) found();
    $("pl-notice").textContent = msg + " Carrying on with voice and timer."; $("pl-notice").hidden = false;
    setTimeout(() => $("pl-notice").hidden = true, 8000);
  }

  /* ---- moving through the steps ---- */
  function next(d = 1) {
    if (program.free) return;
    keep(); side();
    i = Math.max(0, i + d);
    if (i >= steps.length) { i = steps.length - 1; return finish(); }
    const s = steps[i], after = steps[i + 1];
    match = null; spoken = { at: 0, text: "", good: false }; waited = 0; shown = null; pending = null; arrived = 0; votes = { true: 0, false: 0 };
    phase = s.prep ? "prep" : "hold"; left = s.prep || s.hold; holdSecs = s.hold;
    const breath = { i: "Breathe in", o: "Breathe out" }[s.breath];
    $("pl-part").textContent = [s.part, s.round && `round ${s.round[0]} of ${s.round[1]}`].filter(Boolean).join(", ");
    $("pl-name").textContent = s.pose.name;
    $("pl-side").textContent = SIDE[s.side]; 
    $("pl-fig").innerHTML = Yoga.svg(s.pose.fig, { flip: s.side === "l", crop: true });
    $("pl-steps").innerHTML = s.pose.steps.map(t => `<li>${t}</li>`).join("");
    $("pl-next").textContent = after ? `Next: ${after.pose.name}${after.side === "l" ? ", other side" : ""}` : "Last pose";
    $("pl-bar").style.width = i / steps.length * 100 + "%";
    cue(breath || s.pose.steps[0]);
    bell(s.side === "l" ? 440 : 528);
    const opening = lead; lead = "";
    if (s.talk) say(`${opening}${s.pose.name}. ${s.side ? "First side. " : ""}${s.pose.steps.join(" ")}`);
    else say(opening + [breath, s.side === "l" && s.prep ? `Other side. ${s.pose.name}` : s.pose.name].filter(Boolean).join(". "));
    draw(); paint();
  }
  /* In a flow of single breaths there is no time to act on corrections, so it only counts the breath. */
  const quick = s => s.breath && s.hold <= 8;
  /* Without a correction to give, the words on screen walk through how to do the pose. */
  function teach(s) {
    if (s.breath || (guided() && !(phase === "prep" && left > 0))) return;
    const n = s.pose.steps.length, t = (phase === "prep" ? s.prep : s.hold) - left;
    const k = phase === "prep" ? Math.floor(t / s.prep * n) : s.hold > 60 ? n - 1 : Math.floor(t / 10) % n;
    const text = s.pose.steps[Math.max(0, Math.min(n - 1, k))]; if ($("pl-cue").textContent !== text) cue(text);
  }
  /* Remembers which way round the first side was, to notice if the second side repeats it. */
  function side() {
    const s = steps[i]; if (!s || s.side !== "r" || !votes) return;
    const { true: a, false: b } = votes; if (Math.max(a, b) > 12) facing[s.pose.id] = a > b;
  }
  /* Nobody should turn their head to a screen while upside down, so nothing is drawn there. */
  const upside = () => steps[i].pose.group === "Upside down";
  const guided = () => camOn && Yoga.target(steps[i].pose).tracked;

  function tick() {
    const now = performance.now(), dt = (now - then) / 1000; then = now;
    if (placing) { if (paused || document.hidden) { placing.since += dt * 1000; return paintFind(); } if (now - placing.since > 45000) return found("Let's begin. "); return paintFind(); }
    if (paused || document.hidden) return;
    if (!program.free || free?.pose) active += Math.min(dt, 1);
    if (program.free) return paintFree();
    left -= dt;
    if (left <= 0) {
      if (phase === "prep") {
        /* With the camera on, give people up to ten more seconds to arrive before the hold starts. */
        if (guided() && !(match?.seen && match.score > .6) && waited < 10) { waited += dt; left = 0; return paint(); }
        phase = "hold"; left = steps[i].hold; bell(660);
      } else return next();
    }
    teach(steps[i]); paint();
  }
  function paint() {
    if (program.free) return paintFree();
    if (placing) return paintFind();
    const s = steps[i], all = phase === "prep" ? s.prep : s.hold;
    $("player").classList.toggle("prep", phase === "prep");
    $("pl-time").textContent = Math.max(0, Math.ceil(left));
    $("pl-phase").textContent = paused ? "Paused" : phase === "prep" ? "Get ready" : breathWord(s, all - left);
    $("pl-ring").style.strokeDashoffset = phase === "prep" ? 100 : 100 * Math.max(0, left) / all;
    playing();
    document.querySelector(".clock").classList.toggle("in", !paused && /in$/.test($("pl-phase").textContent));
  }
  const breathWord = (s, t) => s.breath ? (s.breath === "i" ? "Breathe in" : "Breathe out") : s.pose.id === "corpse" ? "Rest" : t % 8 < 4 ? "Breathe in" : "Breathe out";

  /* ---- camera guidance ---- */
  function frame(lm) {
    const v = $("pl-video"), s = steps[i];
    if (!v.videoWidth || (!s && !program?.free && !placing)) return;
    follow(lm, v);
    if (program.free) return freeFrame(lm, v.videoWidth / v.videoHeight);
    if (placing) return findFrame(lm);
    if (!guided()) { draw(upside() ? null : lm); status(lm && !upside() ? "Follow the voice" : "Voice guides this pose"); $("pl-match").style.width = "0"; return; }
    const m = lm ? Yoga.align(lm, s.pose, { aspect: v.videoWidth / v.videoHeight, tolerance: prefs.precise ? 13 : 20, last: match }) : { seen: false, score: 0, faults: [], cue: "Step into view" };
    if (match?.score && m.seen) m.score = match.score * .7 + m.score * .3;
    /* Same way round as the first side? Say so, rather than correcting a pose that is fine. */
    if (s.side && s.pose.fig[0] === "f" && !Yoga.target(s.pose).twist && phase === "hold" && m.seen && m.score > .75) {
      votes[m.flip]++;
      if (s.side === "l" && facing[s.pose.id] === m.flip && votes[m.flip] > 20 && votes[m.flip] > votes[!m.flip] * 4) { m.good = false; m.cue = "Switch to your other side"; m.turn = true; }
    }
    match = m; draw(lm, m);
    if (phase === "hold" && !paused && m.seen && m.score > .6) (held ||= { pose: s.pose, side: s.side, meter: Yoga.hold() }).meter.add(lm, v.videoWidth / v.videoHeight, performance.now(), m.checks);
    status(!m.seen ? "Looking for you" : m.good ? "Steady" : m.score > .7 ? "Nearly there" : "Finding the shape");
    $("pl-match").style.width = Math.round(m.score * 100) + "%";
    if (paused || quick(s)) return;
    if (phase === "prep" && left > 0) {                     // settled early: no need to wait for the countdown
      const now = performance.now(); if (m.score > .8 && m.seen) arrived ||= now; else arrived = 0;
      const talking = prefs.voice && window.speechSynthesis?.speaking;
      if (arrived && now - arrived > 1500 && (!s.talk || (!talking && s.prep - left > 5))) left = 0;
      return;
    }
    coach(m);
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
  function settle(pose, flip, swap) {
    keep(); const last = log.at(-1);
    $("pl-next").textContent = last ? `Last: ${last.pose.name}, ${last.seconds} seconds` : "";
    free.pose = pose; free.flip = flip; free.since = performance.now(); match = null; shown = null; pending = null; spoken = { at: performance.now() - 3500, text: "", good: false };
    $("pl-name").textContent = pose ? pose.name : "Move into any pose";
    $("pl-fig").innerHTML = pose ? Yoga.svg(pose.fig, { flip, crop: true }) : "";
    if (pose) { held = { pose, side: (pose.fig[0] === "f" ? flip : swap) ? "l" : "r", meter: Yoga.hold() }; bell(660); say(pose.name); } else cue("");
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
    if (r.pose !== free.pose) settle(r.pose, r.flip, r.swap);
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
    playing();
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
    if (c.width !== v.videoWidth || c.height !== v.videoHeight) { c.width = v.videoWidth; c.height = v.videoHeight; }
    x.clearRect(0, 0, c.width, c.height);
    if (!lm) return;
    const W = c.width, H = c.height, u = Math.min(W, H) / 100, at = k => ({ x: lm[k].x * W, y: lm[k].y * H });
    const top = m?.seen && !m.turn && !(phase === "prep" && left > 0 && !program?.free) ? m.faults[0] : null, off = top?.who === "left" ? 0 : 1;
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
    clearInterval(timer); Yoga.camera.stop($("pl-video")); window.speechSynthesis?.cancel(); wake?.release?.().catch(() => {}); wake = null; loading(); run++;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  function finish(early) {
    keep(); const took = Math.round(program.free && free ? Math.max(active, (then - free.start) / 1000) : active);
    stop(); bell(396); say(early ? "Thank you for practising." : "Your practice is complete. Thank you for practising.");
    $("done-h").textContent = early ? "Practice ended" : "Practice complete";
    if (took >= 30) { const d = store.get("diary", []); d.push({ t: Date.now(), s: took, n: program.name, id: program.id }); store.set("diary", d.slice(-500)); }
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

  /* Leaving part way through asks first, so a stray tap never throws a session away. */
  let was = false;
  function leave() {
    if (!program || $("player").hidden) return;
    if (program.free) return free && (log.length || held) ? finish() : close();
    if (active < 15) return close();
    was = paused; if (!paused) pause();
    $("lv-text").textContent = `You have practised for ${mins(active)}.`; if (!$("leave").open) $("leave").showModal();
  }
  $("lv-stay").onclick = () => $("leave").close(); $("lv-end").onclick = () => { was = true; $("leave").close(); finish(true); };
  $("leave").addEventListener("close", () => { if (!was && paused && !$("player").hidden) pause(); });
  /* The phone's Back button leaves the practice, not the page underneath it. */
  addEventListener("popstate", () => {
    if (!pushed) return; pushed = false;
    if (!$("done").hidden || $("leave").open) { was = true; $("leave").close(); return close(); }
    if ($("player").hidden) return;
    leave(); if ($("leave").open) try { history.pushState({ practice: 1 }, ""); pushed = true; } catch {}
  });

  function close(stay) {
    if ($("player").hidden && $("done").hidden) return;
    stop(); behind(false); if (pushed) { pushed = false; if (stay !== true) history.back(); }
    program = null; placing = null; free = null; held = null; $("su-cam").closest("label").hidden = false; $("player").hidden = true; $("done").hidden = true; document.body.classList.remove("busy"); returnTo?.focus?.(); }
  const pause = () => { if (i < 0 && !placing) return; paused = !paused; if (paused && program.free) { keep(); reco.forget(); free.pose = null; } if (paused) window.speechSynthesis?.cancel(); paint(); };
  const skip = d => { if (placing) { if (d > 0) found(); } else if (i >= 0) next(d); };

  $("su-cam").onchange = tips; $("su-go").onclick = begin; $("su-close").onclick = () => $("setup").close();
  $("pl-pause").onclick = pause; $("pl-prev").onclick = () => skip(-1); $("pl-skip").onclick = () => skip(1); $("pl-exit").onclick = leave;
  $("su-len").onclick = e => { const b = e.target.closest("button"); if (b) { store.set("solo", +b.dataset.s); const back = returnTo; setup(program); returnTo = back; $("su-len").querySelector("[aria-pressed=true]")?.focus(); } };
  $("done-save").onclick = () => {
    const steps_ = log.filter((h, k) => h.pose !== log[k - 1]?.pose).map(h => ({ id: h.pose.id, s: [5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 300].reduce((a, b) => Math.abs(b - h.seconds) < Math.abs(a - h.seconds) ? b : a) }));
    store.set("mine", [...store.get("mine", []), ...steps_]); $("done-save").textContent = "Added"; $("done-save").disabled = true;
  };
  $("pl-voice").onclick = () => { prefs.voice = !prefs.voice; store.set("prefs", prefs); if (!prefs.voice) window.speechSynthesis?.cancel(); voiceLabel(); };
  const voiceLabel = () => { $("pl-voice").lastChild.textContent = prefs.voice ? "Sound on" : "Sound off"; $("pl-voice").classList.toggle("off", !prefs.voice); }; voiceLabel();
  $("done-close").onclick = () => close(); $("done-again").onclick = () => { const p = program; close(); setup(p); };
  addEventListener("keydown", e => {
    if ($("player").hidden || $("leave").open) return;
    if (e.key === " " && e.target.tagName !== "BUTTON") { e.preventDefault(); pause(); }
    else if (e.key === "ArrowRight") skip(1); else if (e.key === "ArrowLeft") skip(-1); else if (e.key === "Escape") $("pl-exit").click();
  });
  document.addEventListener("visibilitychange", () => { then = performance.now(); if (!document.hidden && !$("player").hidden) { awake(); audio?.resume?.(); } });
  Yoga.player = { setup, close, get state() { return { i, phase, left, match, camOn, steps, log, free, placing, active, facing, votes }; } };
})();
