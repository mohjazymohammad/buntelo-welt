/* Buntelo: always try the newest files first, use the saved copy only without internet */
const C = "buntelo-v1";
/* films stream with range requests: never through the cache */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin || r.url.includes("/videos/")) return;
  e.respondWith(fetch(r).then(res => { if (res.ok && !r.url.includes("version.json")) { const c = res.clone(); caches.open(C).then(k => k.put(r, c)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: true })));
});
