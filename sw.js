/* Keeps the app working offline. The pose tracker never changes, so it is kept through updates and
   served from the cache. Everything else asks the network first and falls back to the cache. */
const APP = "yoga-app-4", VENDOR = "yoga-vendor-1";
const SHELL = ["./", "css/style.css", "icon.svg", "manifest.webmanifest", ...["config", "poses", "figure", "align", "recognise", "sequences", "camera", "player", "app"].map(f => `js/${f}.js`)];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "no-cache" }))))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== APP && n !== VENDOR).map(n => caches.delete(n)))).then(() => clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const vendor = u.pathname.includes("/vendor/"), home = e.request.mode === "navigate";
  const fresh = () => fetch(e.request, vendor || home ? undefined : { cache: "no-cache" }).then(r => {
    if (r.status === 200) { const copy = r.clone(); e.waitUntil(caches.open(vendor ? VENDOR : APP).then(c => c.put(home ? "./" : e.request, copy)).catch(() => {})); }
    return r;
  });
  e.respondWith(vendor ? caches.match(e.request).then(r => r || fresh())
    : fresh().catch(() => caches.match(home ? "./" : e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
