// Hirnfutter – Offline-Zwischenspeicher (räumt nur eigene alte Speicher auf, die anderen Apps auf derselben Seite bleiben unberührt)
// Bei jedem Update die Versionsnummer hochzählen, damit das Handy die neue Fassung holt.
const CACHE = 'hirnfutter-v14';
const FILES = ['./', './index.html', './manifest.json', './core.js?v=13', './wissen.js?v=13', './games.js?v=13', './games2.js?v=13', './games3.js?v=13', './zen.js?v=13', './zen2.js?v=13', './kreuz.js?v=13', './schweden.js?v=14', './durak.js?v=13', './app.js?v=13', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('hirnfutter-') && k !== CACHE).map(k => caches.delete(k))))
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
