// Vorratskammer – Offline-Zwischenspeicher
// Bei jedem Update die Versionsnummer hochzählen, damit das Handy die neue Fassung holt.
const CACHE = 'vorratskammer-v106';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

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
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Link-Helfer, Produktdatenbank, Schriften: immer online
  // Seite selbst: erst online versuchen, sonst aus dem Speicher (auch beim Teilen mit ?text=…)
  if (e.request.mode === 'navigate') {
    // Funkloch-fest: Online-Version nur, wenn sie schnell kommt. Sonst sofort die gespeicherte App, im Hintergrund wird aktualisiert.
    e.respondWith((async () => {
      const cached = await caches.match('./index.html');
      const net = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => {
        if (r.ok && !r.redirected) { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return r; }
        if (cached) return cached; return r; // z. B. WLAN-Anmeldeseite im Laden
      });
      if (!cached) return net;
      e.waitUntil(net.catch(() => {}));
      return Promise.race([net.catch(() => cached), new Promise(res => setTimeout(() => res(cached), 2500))]);
    })());
    return;
  }
  if (url.pathname.includes('/lib/')) { // PDF-Leser: beim ersten Mal laden, danach offline
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});

// Timer-Benachrichtigung antippen: App öffnen bzw. nach vorne holen
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if ('focus' in c) return c.focus();
    return self.clients.openWindow('./');
  }));
});
