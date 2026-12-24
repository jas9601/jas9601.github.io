// Markt- & Saisonverkauf – Offline-Zwischenspeicher
// Bei jedem Update die Versionsnummer hochzählen, damit das Handy die neue Fassung holt.
const V = 19;
const CACHE = 'saisonverkauf-v' + V;
const FILES = ['./', './index.html', './manifest.json', './app.css?v=' + V, './widths.js?v=' + V, './data.js?v=' + V, './pdf.js?v=' + V, './core.js?v=' + V, './numpad.js?v=' + V, './kasse.js?v=' + V, './qr.js?v=' + V, './views.js?v=' + V, './lists.js?v=' + V, './help.js?v=' + V, './kampagne.js?v=' + V, './missionen.js?v=' + V, './lib/qrcode.js?v=' + V, './lib/jsQR.js?v=' + V, './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k.startsWith('saisonverkauf-')).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Funkloch-fest: Die gespeicherte App kommt sofort, ohne aufs Netz zu warten. Die neue Fassung wird im Hintergrund geholt.
  if (e.request.mode === 'navigate') {
    e.respondWith((async () => {
      const cached = await caches.match('./index.html');
      const net = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(async r => {
        if (r.ok && !r.redirected && (r.headers.get('content-type') || '').includes('text/html')) { const c = await caches.open(CACHE); await c.put('./index.html', r.clone()); }
        return r;
      });
      if (!cached) return net.catch(() => new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:sans-serif;padding:24px;background:#F3EEE2;color:#3B2E1E"><h2>Gerade kein Netz</h2><p>Öffne die App einmal mit Internet, danach geht sie auch offline.</p><button onclick="location.reload()" style="font-size:18px;padding:10px 16px">Nochmal versuchen</button></body>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
      e.waitUntil(net.catch(() => {}));
      return cached;
    })());
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  })));
});
