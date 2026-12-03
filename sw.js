// Werkbuch offline cache: try network first (so updates arrive), but fall back to the saved copy
// whenever the network fails OR the server answers with an error (e.g. 404/500).
const C='werkbuch-v55';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','favicon.ico','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const fromCache=r=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  // eigene Dateien immer beim Server nachfragen (GitHub Pages lässt Browser sonst 10 Minuten lang die alte Version nehmen)
  const same=new URL(r.url).origin===self.location.origin;
  e.respondWith((same?fetch(r.url,{cache:'no-cache',credentials:'same-origin'}):fetch(r)).then(res=>{
    if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(C).then(c=>c.put(r,copy)).catch(()=>{});return res}
    return fromCache(r).then(m=>m&&m.type!=='error'?m:res);
  }).catch(()=>fromCache(r)))});
