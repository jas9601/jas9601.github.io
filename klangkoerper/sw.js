// Klangkörper – Offline-Zwischenspeicher
// Bei jedem Update die Versionsnummer hochzählen, damit das Handy die neue Fassung holt.
const CACHE = 'klangkoerper-v8';
const FILES = ['./', './index.html', './manifest.json', './data.js?v=7', './core.js?v=7', './anim.js?v=7', './ear.js?v=7', './plan.js?v=7', './player.js?v=7', './karaoke.js?v=7', './app.js?v=7', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('klangkoerper-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Seite selbst, funkloch-fest: Online-Version nur, wenn sie schnell kommt. Sonst die gespeicherte App, im Hintergrund wird aktualisiert.
  if (e.request.mode === 'navigate') {
    e.respondWith((async () => {
      const cached = await caches.match('./index.html');
      const net = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => {
        if (r.ok && !r.redirected) { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return r; }
        if (cached) return cached; return r;
      });
      if (!cached) return net;
      e.waitUntil(net.catch(() => {}));
      return Promise.race([net.catch(() => cached), new Promise(res => setTimeout(() => res(cached), 2500))]);
    })());
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })));
});
