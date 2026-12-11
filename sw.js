/* Mémo Pédia : fonctionnement hors ligne (v3).
   La page est prise sur le réseau quand il y en a (mises à jour immédiates), sinon dans le cache.
   Les documents (docs/*.bin, chiffrés) sont gardés hors ligne dès qu'on les a ouverts une fois.
   Ce fichier ne contient aucune donnée médicale ni aucun code. */
const CACHE = "memopedia-v3";
const DOCS = "memopedia-docs";
const FILES = ["./", "index.html", "manifest.webmanifest", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== DOCS).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put("index.html", c)); return r; }).catch(() => caches.match("index.html")));
    return;
  }
  if (url.pathname.indexOf("/docs/") >= 0) {
    /* réseau d'abord (document mis à jour), sinon la copie hors ligne */
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(DOCS).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { cacheName: DOCS }).then(r => r || new Response("", { status: 404 }))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
