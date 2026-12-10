/* Keeps a copy of the page on the device so it opens with no internet, for example on the plane. */
const V = "explorers-6ed7b8e979a8";
const FILES = ["./", "manifest.webmanifest", "icon-180.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(V);
    const cached = (await cache.match(e.request, { ignoreSearch: true })) || (e.request.mode === "navigate" ? await cache.match("./") : undefined);
    const net = fetch(e.request, { cache: "no-store" }).then(r => { if (r && r.ok) cache.put(e.request, r.clone()); return r; });
    if (!cached) return net;
    e.waitUntil(net.catch(() => {}));
    const first = await Promise.race([net.catch(() => null), new Promise(res => setTimeout(() => res(null), 3500))]);
    return first && first.ok ? first : cached;
  })());
});
