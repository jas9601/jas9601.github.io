// Vorratskammer – Offline-Zwischenspeicher
// Bei jedem Update die Versionsnummer hochzählen, damit das Handy die neue Fassung holt.
const CACHE = 'vorratskammer-v107';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

// Die gespeicherte App finden – zur Not in einem älteren Zwischenspeicher
async function appShell() {
  const own = await caches.open(CACHE);
  let r = await own.match('./index.html') || await own.match('./');
  if (r) return r;
  for (const k of await caches.keys()) { const c = await caches.open(k); r = await c.match('./index.html') || await c.match('./'); if (r) return r; }
  return null;
}

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.match('./index.html')).then(ok => ok ? caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k.startsWith('vorratskammer-')).map(k => caches.delete(k)))) : null)
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Link-Helfer, Produktdatenbank, Schriften: immer online
  // Seite selbst: erst online versuchen, sonst aus dem Speicher (auch beim Teilen mit ?text=…)
  if (e.request.mode === 'navigate') {
    // Offline-fest: Die gespeicherte App kommt SOFORT, ohne aufs Netz zu warten. Im Hintergrund wird die neue Fassung geholt
    // (die App meldet dann „Neue Version ist da“). Nur beim bewussten Aktualisieren (?u=…) wird zuerst online geschaut.
    e.respondWith((async () => {
      const cached = await appShell();
      const net = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(async r => {
        if (r.ok && !r.redirected && (r.headers.get('content-type') || '').includes('text/html')) { const copy = r.clone(); const c = await caches.open(CACHE); await c.put('./index.html', copy); return r; }
        if (cached) return cached; return r; // z. B. WLAN-Anmeldeseite im Laden
      });
      if (!cached) return net.catch(() => new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:sans-serif;padding:24px;background:#111;color:#eee"><h2>📶 Gerade kein Netz</h2><p>Die Vorratskammer ist auf diesem Gerät noch nicht offline gespeichert. Öffne sie einmal mit Internet, danach geht sie auch ohne.</p><button onclick="location.reload()" style="font-size:18px;padding:10px 16px">Nochmal versuchen</button></body>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
      const fresh = new URL(e.request.url).searchParams.has('u');
      if (!fresh) { e.waitUntil(net.catch(() => {})); return cached; }
      return Promise.race([net.catch(() => cached), new Promise(res => setTimeout(() => res(cached), 4000))]);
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
