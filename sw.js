// Suma+ offline support: the app shell and its files are cached so it opens without a connection.
// Data lives in IndexedDB on the device, not here.
const CACHE = 'suma-cb2b8bf744';
const FILES = ["./","./assets/index-DNFRklus.js","./assets/claude-gu_YS6TY.js","./assets/node.browser-DsiPzPpk.js","./assets/node.browser-cP97u96K.js","./assets/pdfText-uQeVINAf.js","./assets/index-tf6N7iNS.css","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // Network first so updates show up; fall back to the cached app when offline.
    e.respondWith(fetch(req).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./', copy)); return res; }).catch(() => caches.match('./', { ignoreVary: true })));
    return;
  }
  // Built files have hashed names, so cache first is safe.
  e.respondWith(caches.match(req, { ignoreVary: true, ignoreSearch: false }).then((hit) => hit || fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; })));
});
