/* Port of 404 offline harbour: the 404 page still shows up with no network. */
const CACHE = "port404-v4";
const CORE = ["/", "/404.html", "/assets/seance.css", "/assets/seance.js", "/assets/port.css", "/assets/i18n.js", "/assets/lantern.svg"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  if (r.mode === "navigate") {
    // Network first so status codes stay honest; offline falls back to the cached 404 page.
    e.respondWith(fetch(r).catch(() => caches.match(r).then((m) => m || caches.match("/404.html").then((p) =>
      p ? new Response(p.body, { status: 404, headers: p.headers }) : Response.error()))));
    return;
  }
  // Network first, cache as the offline fallback, so updates always show.
  e.respondWith(fetch(r).then((res) => { const copy = res.clone(); if (res.ok) caches.open(CACHE).then((c) => c.put(r, copy)); return res; }).catch(() => caches.match(r)));
});
