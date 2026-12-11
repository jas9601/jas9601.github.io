// Hirnfutter – Offline-Zwischenspeicher
// Bei jedem Update die Versionsnummer hochzählen, damit das Handy die neue Fassung holt.
const CACHE = 'hirnfutter-v11';
const FILES = ['./', './index.html', './manifest.json', './core.js?v=11', './wissen.js?v=11', './games.js?v=11', './games2.js?v=11', './games3.js?v=11', './zen.js?v=11', './zen2.js?v=11', './kreuz.js?v=11', './durak.js?v=11', './app.js?v=11', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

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
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Wikipedia & Wikidata: immer online, die App hat einen Vorrat
  // Seite selbst, funkloch-fest: Online-Version nur, wenn sie schnell kommt. Sonst sofort die gespeicherte App, im Hintergrund wird aktualisiert.
  if (e.request.mode === 'navigate') {
    e.respondWith((async () => {
      const cached = await caches.match('./index.html');
      const net = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => {
        if (r.ok && !r.redirected) { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return r; }
        if (cached) return cached; return r; // z. B. WLAN-Anmeldeseite
      });
      if (!cached) return net;
      e.waitUntil(net.catch(() => {}));
      return Promise.race([net.catch(() => cached), new Promise(res => setTimeout(() => res(cached), 2500))]);
    })());
    return;
  }
  // Skripte & Bilder: aus dem Speicher, neue Dateien beim ersten Laden mitspeichern
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })));
});
