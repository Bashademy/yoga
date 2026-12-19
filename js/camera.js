/* Camera and pose tracking. The model files sit in vendor/mediapipe and run in the
   browser: no frame of video is stored or sent anywhere. */
(() => {
  const VERSION = "0.5.1675469404";
  const local = new URL("vendor/mediapipe/", document.baseURI).href;
  const base = location.protocol === "file:" ? `https://cdn.jsdelivr.net/npm/@mediapipe/pose@${VERSION}/` : local;
  let pose, loading, stream, running = 0, result = null;

  const blocked = () => {
    const policy = document.permissionsPolicy || document.featurePolicy;
    if (!navigator.mediaDevices?.getUserMedia) return window.isSecureContext ? "This browser has no camera support." : "The camera needs a secure (https) address.";
    if (policy?.allowsFeature && !policy.allowsFeature("camera")) return "This preview window can't use a camera. Open the app from its own web address for live guidance.";
    return "";
  };
  const script = src => new Promise((ok, no) => {
    const s = Object.assign(document.createElement("script"), { src, crossOrigin: "anonymous", onload: ok, onerror: () => no(new Error("Could not load the pose tracker.")) });
    document.head.append(s);
  });
  async function load() {
    if (pose) return pose;
    loading ||= (async () => {
      if (!window.Pose) await script(base + "pose.js");
      const p = new window.Pose({ locateFile: f => base + f });
      const small = (navigator.hardwareConcurrency || 4) <= 4 || /Android|iPhone|iPad/.test(navigator.userAgent);
      p.setOptions({ modelComplexity: small ? 0 : 1, smoothLandmarks: true, minDetectionConfidence: .5, minTrackingConfidence: .5 });
      p.onResults(r => result = r.poseLandmarks || null);
      await p.initialize();
      return pose = p;
    })().catch(e => { loading = null; throw e; });
    return loading;
  }
  /* Sends each frame to the tracker and passes on only bodies that make sense. If it stays stuck on
     a nonsense one, a blank picture makes it let go and look afresh, far faster than a restart.
     (Turning the picture for upside-down people was tried: once settled, the tracker copes alone.) */
  function finder(p, video) {
    const blank = document.createElement("canvas"); blank.width = blank.height = 64;
    let poor = 0;
    return async () => {
      result = null; await p.send({ image: video });
      const lm = result, quality = Yoga.believable(lm, video.videoWidth / video.videoHeight);
      poor = lm && quality < .45 ? poor + 1 : 0;
      if (poor > 15) { poor = 0; await p.send({ image: blank }); }
      return quality >= .45 ? lm : null;
    };
  }
  /* Calls onFrame(landmarks or null) for each frame until stop(). */
  async function start(video, onFrame) {
    const why = blocked(); if (why) throw new Error(why);
    const run = ++running;
    let media;
    try { media = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } } }); }
    catch (e) {
      throw new Error(e.name === "NotAllowedError" && self !== top ? "This preview window can't use a camera. Open the app from its own web address for live guidance." : e.name === "NotAllowedError" ? "Camera access is off. Allow it in your browser's address bar, then try again."
        : e.name === "NotFoundError" ? "No camera was found on this device." : "The camera is busy or could not start. Close other apps that use it.");
    }
    if (run !== running) { media.getTracks().forEach(t => t.stop()); return; }
    stream = media; video.srcObject = media; await video.play().catch(() => {});
    const p = await load();
    if (run !== running) return;
    const look = finder(p, video); p.reset();
    let last = 0;
    const loop = async now => {
      if (run !== running) return;
      if (now - last > 60 && video.readyState >= 2 && !document.hidden) { last = now; try { const seen = await look(); if (run === running) onFrame(seen); } catch (e) { console.error(e); } }
      if (run === running) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  function stop(video) {
    running++;
    stream?.getTracks().forEach(t => t.stop()); stream = null;
    if (video) video.srcObject = null;
  }
  Yoga.camera = { start, stop, blocked };
})();
