// Hirnfutter – Offline-Zwischenspeicher
// Bei jedem Update die Versionsnummer hochzählen, damit das Handy die neue Fassung holt.
const CACHE = 'hirnfutter-v6';
const FILES = ['./', './index.html', './manifest.json', './core.js?v=6', './wissen.js?v=6', './games.js?v=6', './games2.js?v=6', './zen.js?v=6', './app.js?v=6', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Seite selbst: erst online versuchen (für Updates), sonst aus dem Speicher
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })
        .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return r; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
