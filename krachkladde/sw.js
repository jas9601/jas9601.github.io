// Krachkladde – Offline-Zwischenspeicher
// Bei jedem Update die Versionsnummer hochzählen, damit das Handy die neue Fassung holt.
const V = 'krachkladde-v1';
const SND = 'krachkladde-snd-v1';
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './js/util.js?v=1', './js/theory.js?v=1', './js/words.js?v=1', './js/audio.js?v=1', './js/mic.js?v=1', './js/ki.js?v=1', './js/export.js?v=1', './js/texten.js?v=1', './js/musik.js?v=1', './js/ideen.js?v=1', './js/lernen.js?v=1', './js/app.js?v=1', './data/de.txt', './data/en.txt'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('krachkladde-') && x !== V && x !== SND).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  // Klänge und Bibliotheken ändern sich nie: erst aus dem Speicher
  if (u.origin === location.origin && /\/(snd|lib)\//.test(u.pathname)) {
    e.respondWith(caches.open(SND).then(c => c.match(r).then(m => m || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }))));
    return;
  }
  // Schriften von Google: einmal holen, dann offline
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(SND).then(c => c.match(r).then(m => m || fetch(r).then(res => { c.put(r, res.clone()); return res; }).catch(() => m))));
    return;
  }
  if (u.origin !== location.origin) return;
  // App selbst: Netz zuerst (damit Updates kommen), sonst gespeicherte Version
  e.respondWith(fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
    if (res.ok && !res.redirected) { const copy = res.clone(); caches.open(V).then(c => c.put(r, copy)); return res; }
    return caches.match(r).then(m => m || res);
  }).catch(() => caches.match(r).then(m => m || (r.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
