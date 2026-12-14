// Krachkladde – Offline-Zwischenspeicher, funkloch-fest
// Bei jedem Update die Versionsnummer hochzählen, damit das Handy die neue Fassung holt.
const V = 'krachkladde-v10';
const SND = 'krachkladde-snd-v1';
const JS = ['util', 'theory', 'theory2', 'words', 'audio', 'arranger', 'mic', 'ki', 'export', 'texten', 'musik', 'ideen', 'ramones', 'lernen', 'help', 'app'].map(n => './js/' + n + '.js?v=10');
const SHELL = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-96.png', ...JS, './data/de.txt', './data/en.txt'];
const WAIT = 2500; // so lange wartet die App höchstens aufs Netz, dann nimmt sie die gespeicherte Version
const timed = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]); // hängende Anfragen (Funkloch) abbrechen
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('krachkladde-') && x !== V && x !== SND).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  // Klänge und Bibliotheken ändern sich nie: immer erst aus dem Speicher
  if (u.origin === location.origin && /\/(snd|lib)\//.test(u.pathname)) {
    e.respondWith(caches.open(SND).then(c => c.match(r).then(m => m || timed(fetch(r), 10000).then(res => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => Response.error()))));
    return;
  }
  // Schriften: einmal holen, dann offline
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(SND).then(c => c.match(r).then(m => m || timed(fetch(r), 6000).then(res => { c.put(r, res.clone()); return res; }).catch(() => Response.error()))));
    return;
  }
  if (u.origin !== location.origin) return;
  // App selbst: Netz nur, wenn es schnell antwortet. Sonst sofort die gespeicherte Version, im Hintergrund wird aktualisiert.
  const key = r.mode === 'navigate' ? './index.html' : r;
  e.respondWith((async () => {
    const cached = await caches.match(key, { ignoreSearch: r.mode === 'navigate' });
    const net = fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
      if (res.ok && !res.redirected) { const copy = res.clone(); caches.open(V).then(c => c.put(key, copy)); return res; }
      return cached || res;
    });
    // Skripte & Daten mit Versionsnummer: sofort aus dem Speicher, im Hintergrund auffrischen
    if (cached && r.mode !== 'navigate') { e.waitUntil(net.catch(() => { })); return cached; }
    if (!cached) return timed(net, 15000).catch(() => r.mode === 'navigate' ? caches.match('./index.html') : Response.error());
    e.waitUntil(net.catch(() => { }));
    return Promise.race([net.catch(() => cached), new Promise(res => setTimeout(() => res(cached), WAIT))]);
  })());
});
