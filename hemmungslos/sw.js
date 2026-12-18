// Hemmungslos – Offline-Zwischenspeicher
// Bei jedem Update die Versionsnummer hochzählen.
const CACHE = 'hemmungslos-v15';
const FILES = ['./', './index.html', './manifest.json', './icon-192-v2.png', './icon-512-v2.png', './icon-maskable-512-v2.png'];

async function appShell() {
  const own = await caches.open(CACHE);
  let r = await own.match('./index.html') || await own.match('./');
  if (r) return r;
  for (const k of await caches.keys()) { if (!k.startsWith('hemmungslos-')) continue; const c = await caches.open(k); r = await c.match('./index.html') || await c.match('./'); if (r) return r; }
  return null;
}
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.match('./index.html')).then(ok => ok ? caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k.startsWith('hemmungslos-')).map(k => caches.delete(k)))) : null).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // KI-Helfer: immer online
  if (e.request.mode === 'navigate' && /\/hemmungslos\/(index\.html)?$/.test(url.pathname)) {
    // Gespeicherte App sofort zeigen, neue Fassung im Hintergrund holen. Mit ?u=… zuerst online schauen.
    e.respondWith((async () => {
      const cached = await appShell();
      const net = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(async r => {
        if (r.ok && !r.redirected && (r.headers.get('content-type') || '').includes('text/html')) { const copy = r.clone(); const c = await caches.open(CACHE); await c.put('./index.html', copy); return r; }
        if (cached) return cached; return r;
      });
      if (!cached) return net.catch(() => new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:sans-serif;padding:24px"><h2>📶 Gerade kein Netz</h2><p>Hemmungslos ist auf diesem Gerät noch nicht offline gespeichert. Öffne es einmal mit Internet, danach geht es auch ohne.</p><button onclick="location.reload()" style="font-size:18px;padding:10px 16px">Nochmal versuchen</button></body>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
      if (!new URL(e.request.url).searchParams.has('u')) { e.waitUntil(net.catch(() => {})); return cached; }
      return Promise.race([net.catch(() => cached), new Promise(res => setTimeout(() => res(cached), 4000))]);
    })());
    return;
  }
  if (url.searchParams.has('v')) return; // Update-Prüfung immer online
  if (url.pathname.includes('/lib/')) { // PDF-Leser: beim ersten Mal laden, danach offline
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
