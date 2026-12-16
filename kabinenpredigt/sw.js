// Kabinenpredigt – Offline-Zwischenspeicher
// Bei jedem Update die Versionsnummer hochzählen, damit das Handy die neue Fassung holt.
// Offline-fest: Die App startet immer sofort aus dem Speicher, ohne aufs Netz zu warten.
// Neue Versionen kommen über ein neues sw.js, das alle Dateien zusammen im Hintergrund lädt.
const CACHE = 'kabinenpredigt-v90';
const V = '?v=90';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  ...['data', 'engine', 'economy', 'youth', 'umfeld', 'medien', 'vorstand', 'cups', 'erlebnis', 'tiefe', 'tactics', 'movement', 'brain', 'match', 'sim', 'ticker', 'tkplus', 'konf', 'vorsaison', 'bericht', 'kader', 'verhandlung', 'verhandlung_ui', 'transferwelt', 'transferwelt_ui', 'statistik', 'home', 'livesave', 'taktik_ui', 'live', 'l3d', 'lab', 'transfer_ui', 'youth_ui', 'umfeld_ui', 'medien_ui', 'vorstand_ui', 'cups_ui', 'erlebnis_ui', 'nav', 'tiefe_ui', 'natcoach', 'natcoach_ui', 'app'].map(f => `./${f}.js${V}`)];

async function appShell() {
  const own = await caches.open(CACHE);
  let r = await own.match('./index.html') || await own.match('./');
  if (r) return r;
  for (const k of await caches.keys()) { if (!k.startsWith('kabinenpredigt-')) continue; const c = await caches.open(k); r = await c.match('./index.html') || await c.match('./'); if (r) return r; }
  return null;
}

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.match('./index.html')).then(ok => ok ? caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('kabinenpredigt-') && k !== CACHE).map(k => caches.delete(k)))) : null)
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.includes('/kabinenpredigt/')) return;
  if (e.request.mode === 'navigate') {
    e.respondWith((async () => {
      const cached = await appShell();
      if (cached) return cached; // sofort, auch im Funkloch
      try { return await fetch(e.request); }
      catch (err) { return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:sans-serif;padding:24px;background:#0b0f14;color:#eee"><h2>📶 Gerade kein Netz</h2><p>Kabinenpredigt ist auf diesem Gerät noch nicht offline gespeichert. Öffne die App einmal mit Internet, danach läuft sie auch ohne.</p><button onclick="location.reload()" style="font-size:18px;padding:10px 16px">Nochmal versuchen</button></body>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } }); }
    })());
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true }))));
});
