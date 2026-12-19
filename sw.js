/* Keeps the app working offline. Vendor files never change, so they come from the cache first;
   everything else asks the network first and falls back to the cache. */
const CACHE = "yoga-3";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const fresh = () => fetch(e.request).then(r => { if (r.status === 200) { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); } return r; });
  e.respondWith(u.pathname.includes("/vendor/") ? caches.match(e.request).then(r => r || fresh()) : fresh().catch(() => caches.match(e.request, { ignoreSearch: true })));
});
