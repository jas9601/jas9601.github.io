// Werkbuch – Offline-Zwischenspeicher, funkloch-fest
// Die App wartet höchstens 2,5 Sekunden aufs Netz. Kommt bis dahin nichts (Funkloch, „Netz ohne Internet“),
// startet sofort die gespeicherte Version. Neue Versionen werden im Hintergrund geholt und sind beim nächsten Start da.
const C='werkbuch-v109';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','favicon.ico','apple-touch-icon.png'];
const WAIT=2500;
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('werkbuch-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Netzanfrage mit Zeitlimit: hängt sie, gilt sie als fehlgeschlagen
const timed=(p,ms)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms))]);
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),same=u.origin===self.location.origin;
  // Unterordner gehören zu anderen Apps (Hirnfutter, Vorratskammer, …): die regeln das selbst
  if(same&&u.pathname.split('/').length>2)return;
  // Schriften von Google: einmal holen, danach immer aus dem Speicher
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(C).then(c=>c.match(r).then(m=>m||timed(fetch(r),6000).then(res=>{c.put(r,res.clone());return res}).catch(()=>Response.error()))));return}
  // Firebase-Bausteine (feste Version, für den Werkstatt-Sync): einmal holen, dann aus dem Speicher
  if(u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/')){
    e.respondWith(caches.open(C).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));return}
  if(!same)return;
  // Adressen wie /Werkstatt (falsch geschrieben) nicht mit dem Werkbuch beantworten
  if(r.mode==='navigate'&&!/^\/(index\.html)?$/.test(u.pathname)&&!/^\/werkstatt/i.test(u.pathname))return;
  if(r.mode==='navigate'&&/^\/werkstatt/i.test(u.pathname)){e.respondWith(Response.redirect('/',302));return}
  const key=r.mode==='navigate'?'index.html':r;
  e.respondWith((async()=>{
    const cached=await caches.match(key,{ignoreSearch:r.mode==='navigate'});
    // eigene Dateien beim Server nachfragen (GitHub Pages lässt Browser sonst 10 Minuten lang die alte Version nehmen)
    const net=fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{
      if(res.ok&&!res.redirected){const copy=res.clone();caches.open(C).then(c=>c.put(key,copy)).catch(()=>{});return res}
      return cached||res});
    if(!cached)return timed(net,15000).catch(()=>caches.match('index.html').then(m=>m||Response.error()));
    e.waitUntil(net.catch(()=>{}));
    return Promise.race([net.catch(()=>cached),new Promise(res=>setTimeout(()=>res(cached),WAIT))]);
  })())});
