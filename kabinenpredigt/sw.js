// Kabinenpredigt – Offline-Zwischenspeicher
// Bei jedem Update die Versionsnummer hochzählen, damit das Handy die neue Fassung holt.
// Offline-fest: Die App startet immer sofort aus dem Speicher, ohne aufs Netz zu warten.
// Neue Versionen kommen über ein neues sw.js, das alle Dateien zusammen im Hintergrund lädt.
const CACHE = 'kabinenpredigt-v318';
const V = '?v=318';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  ...['data', 'engine', 'economy', 'youth', 'umfeld', 'medien', 'vorstand', 'cups', 'erlebnis', 'tiefe', 'fern_daten', 'fern', 'ausland', 'geld', 'persona', 'vita', 'jugendwelt', 'weltpokal', 'kontinent', 'relegation', 'zeichnen2d', 'medien_tribuene', 'vollsicht', 'ergebnisse', 'ligapokal', 'sterne', 'fern_ui', 'wahl', 'scoutbericht', 'welt_editor', 'welt_editor_ui', 'zuschauer', 'chronik_daten', 'karriere', 'schueler', 'not', 'frist', 'fans', 'chronik', 'immersion', 'immersion_ui', 'tactics', 'movement', 'brain', 'match', 'ballphysik', 'sim', 'ticker', 'tkplus', 'konf', 'vorsaison', 'bericht', 'kader', 'kaderplan', 'kaderplan_ui', 'verhandlung', 'verhandlung_ui', 'transferwelt', 'transferwelt_ui', 'statistik', 'home', 'livesave', 'taktik_ui', 'live', 'l3d', 'lab', 'transfer_ui', 'youth_ui', 'umfeld_ui', 'medien_ui', 'vorstand_ui', 'cups_ui', 'erlebnis_ui', 'nav', 'tiefe_ui', 'natcoach', 'natcoach_ui', 'app'].map(f => `./${f}.js${V}`)];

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

// Spielstand per „Teilen“ empfangen (z. B. aus WhatsApp): Datei zwischenlagern und die App öffnen, die sie dann einspielt
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method === 'POST' && url.search.includes('share-target')) {
    e.respondWith((async () => { try { const fd = await e.request.formData(); const f = fd.get('file'); if (f) { const c = await caches.open('kp-share'); await c.put('./shared-save', new Response(f, { headers: { 'x-name': encodeURIComponent(f.name || 'Spielstand.kp') } })); } } catch (err) { }
      return Response.redirect('./?shared=1', 303); })());
  }
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.includes('/kabinenpredigt/')) return;
  if (e.request.mode === 'navigate' && /\/kino\.html$/.test(url.pathname)) { e.respondWith(fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true }))); return; } /* die Kino-Übertragung ist eine eigene Seite */
  if (e.request.mode === 'navigate') {
    e.respondWith((async () => {
      const cached = await appShell();
      if (cached) return cached; // sofort, auch im Funkloch
      try { return await fetch(e.request); }
      catch (err) { return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:sans-serif;padding:24px;background:#0b0f14;color:#eee"><h2>📶 Gerade kein Netz</h2><p>Kabinenpredigt ist auf diesem Gerät noch nicht offline gespeichert. Öffne die App einmal mit Internet, danach läuft sie auch ohne.</p><button onclick="location.reload()" style="font-size:18px;padding:10px 16px">Nochmal versuchen</button></body>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } }); }
    })());
    return;
  }
  if (/\/kino\//.test(url.pathname)) { e.respondWith((async () => { const c = await caches.open('kp-kino'); const hit = await c.match(e.request); const net = fetch(e.request).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null); if (hit) { e.waitUntil(net); return hit; } return (await net) || Response.error(); })()); return; } /* 3D-Figuren und Bewegungen: einmal laden, dann sofort aus dem Speicher (im Hintergrund aktualisiert) */
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).catch(() => caches.match(e.request, { ignoreSearch: true }))));
});
