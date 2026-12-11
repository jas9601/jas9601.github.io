// Klangkörper – Karaoke: UltraStar-Lieder mit Notenbewertung und YouTube-Karaoke mit grober Bewertung
'use strict';

/* ---------- Audio-Dateien im Handy-Speicher (IndexedDB) ---------- */
let IDB=null;
function idb(){if(IDB)return IDB;IDB=new Promise((res,rej)=>{const r=indexedDB.open('klangkoerper',1);r.onupgradeneeded=()=>r.result.createObjectStore('audio');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return IDB}
async function idbDo(mode,fn){const db=await idb();return new Promise((res,rej)=>{const tx=db.transaction('audio',mode),st=tx.objectStore('audio'),q=fn(st);tx.oncomplete=()=>res(q&&q.result);tx.onerror=()=>rej(tx.error)})}
const audioPut=(id,blob)=>idbDo('readwrite',s=>s.put(blob,id));
const audioGet=id=>idbDo('readonly',s=>s.get(id));
const audioDel=id=>idbDo('readwrite',s=>s.delete(id));

/* ---------- Text-Dateien lesen (UTF-8 oder ältere Windows-Kodierung) ---------- */
async function readText(file){const b=await file.arrayBuffer();try{return new TextDecoder('utf-8',{fatal:true}).decode(b)}catch(e){return new TextDecoder('windows-1252').decode(b)}}

/* ---------- UltraStar-Format ---------- */
function parseUS(txt){
  const h={},lines=[];let cur=[],rel=false,relOff=0,player=1,dup=false;
  const num=v=>parseFloat(String(v||'0').replace(',','.'))||0;
  for(const raw of String(txt).replace(/^﻿/,'').split(/\r?\n/)){
    if(raw.startsWith('#')){const i=raw.indexOf(':');if(i>0)h[raw.slice(1,i).trim().toUpperCase()]=raw.slice(i+1).trim();if(h.RELATIVE&&/yes/i.test(h.RELATIVE))rel=true;continue}
    if(/^P\s*\d/.test(raw)){player=parseInt(raw.replace(/\D/g,''));dup=true;continue}
    if(dup&&player!==1)continue;
    let m=/^([:*FRG])\s+(-?\d+)\s+(\d+)\s+(-?\d+)\s?(.*)$/.exec(raw);
    if(m){cur.push({b:+m[2]+(rel?relOff:0),len:+m[3],p:+m[4],txt:m[5]||'',ty:m[1]});continue}
    m=/^-\s*(-?\d+)(?:\s+(-?\d+))?/.exec(raw);
    if(m){if(cur.length)lines.push(cur);cur=[];if(rel)relOff+=m[2]!=null?+m[2]:+m[1];continue}
    if(/^E/.test(raw))break}
  if(cur.length)lines.push(cur);
  const bpm=num(h.BPM),gap=num(h.GAP)/1000,spb=bpm?60/(bpm*4):0;
  if(!bpm||!lines.length)return null;
  const L=lines.map(ns=>{const notes=ns.map(n=>({t0:gap+n.b*spb,t1:gap+(n.b+n.len)*spb,m:60+n.p,txt:n.txt.replace(/~/g,''),w:n.ty==='*'?2:n.ty==='F'?0:1,rap:n.ty==='R'||n.ty==='G',hit:0}));return{notes,t0:notes[0].t0,t1:notes[notes.length-1].t1}});
  return{t:h.TITLE||'',by:h.ARTIST||'',mp3:h.MP3||h.AUDIO||'',video:h.VIDEO||'',lines:L,end:L[L.length-1].t1}}
function ytId(s){if(!s)return null;const m=/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/.exec(s)||/^([\w-]{11})$/.exec(s.trim());return m?m[1]:null}

/* ---------- YouTube-Player ---------- */
let YTP=null;
function ytApi(){if(YTP)return YTP;YTP=new Promise((res,rej)=>{if(window.YT&&YT.Player)return res(YT);window.onYouTubeIframeAPIReady=()=>res(YT);const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{YTP=null;rej(new Error('YouTube nicht erreichbar'))};document.head.appendChild(s);setTimeout(()=>rej(new Error('YouTube lädt nicht')),15000)});return YTP}
// einheitliche Medien-Schnittstelle: play, pause, time(), playing, kill
async function mkYT(el,id){const Y=await ytApi();return new Promise((res,rej)=>{let base=0,at=performance.now(),st=-1;
  const p=new Y.Player(el,{videoId:id,playerVars:{playsinline:1,rel:0,modestbranding:1,controls:1},events:{
    onReady:()=>res(M),onError:e=>{M.err=e.data;M.onerr&&M.onerr(e.data)},
    onStateChange:e=>{st=e.data;base=p.getCurrentTime();at=performance.now();M.onstate&&M.onstate(st)}}});
  const M={play:()=>p.playVideo(),pause:()=>p.pauseVideo(),get playing(){return st===1},
    time(){if(st!==1)return p.getCurrentTime?p.getCurrentTime():0;const t=p.getCurrentTime(),now=performance.now();if(t!==base){base=t;at=now}return base+(now-at)/1e3},
    seek:s=>p.seekTo(s,true),kill:()=>{try{p.destroy()}catch(e){}}}})}
function mkAudio(blob){const a=new Audio(URL.createObjectURL(blob));a.preload='auto';return{play:()=>a.play(),pause:()=>a.pause(),get playing(){return!a.paused},time:()=>a.currentTime,seek:s=>a.currentTime=s,kill:()=>{a.pause();URL.revokeObjectURL(a.src)},el:a}}

/* ---------- Tonart (für YouTube-Karaoke) ---------- */
const KMAJ=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],KMIN=[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17];
const SCALE={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10]};
function corr(a,b){const ma=a.reduce((x,y)=>x+y)/12,mb=b.reduce((x,y)=>x+y)/12;let n=0,da=0,db=0;for(let i=0;i<12;i++){n+=(a[i]-ma)*(b[i]-mb);da+=(a[i]-ma)**2;db+=(b[i]-mb)**2}return da&&db?n/Math.sqrt(da*db):0}
function guessKey(hist){let best=null;for(let r=0;r<12;r++)for(const[q,prof]of[['maj',KMAJ],['min',KMIN]]){const rot=prof.map((_,i)=>prof[(i-r+12)%12]);const c=corr(hist,rot);if(!best||c>best.c)best={r,q,c}}return best}
const keyName=k=>k?cn(ROOTS[k.r])+(k.q==='maj'?'-Dur':'-Moll'):'–';
const inKey=(pc,k)=>SCALE[k.q].includes((pc-k.r+12)%12);

/* ---------- Bibliothek ---------- */
const kar=()=>S.sing.kar=S.sing.kar||[];
function rating(sc){return sc>=9000?'🌟 Superstar':sc>=7500?'🎤 Rampensau':sc>=6000?'🔥 Bühnenreif':sc>=4000?'👍 Talent':sc>=2000?'🚿 Duschsänger':'🐣 Küken'}
function openKaraoke(){
  const L=kar();
  page('Karaoke','sing',`<div class="card small kh">🎧 <b>Kopfhörer auf!</b> Sonst hört das Mikro die Musik mit und die Bewertung wird Murks.</div>
  <div class="btns" style="margin-top:4px"><button class="btn sing" id="kus">＋ UltraStar-Lied (.txt + MP3)</button><button class="btn ghost" id="kyt">＋ YouTube-Karaoke-Link</button></div><input type="file" id="kfile" multiple hidden>
  ${L.length?'':`<div class="card small muted" style="margin-top:12px"><b>Zwei Arten:</b><br>• <b>UltraStar</b> (wie SingStar): eine .txt-Datei mit Text, Tönen und Timing plus die passende MP3 (oder ein YouTube-Link). Echte Bewertung Note für Note.<br>• <b>YouTube-Karaoke:</b> irgendein Karaoke-Video. Bewertet wird grob, ob du sauber und in der Tonart singst.</div>`}
  <div style="margin-top:12px">${L.map(k=>`<button class="opt" data-k="${k.id}"><b>${k.type==='us'?'🎼':'▶️'} ${esc(k.t)}</b><small>${esc(k.by||'')}${k.by?' · ':''}${k.type==='us'?(k.audio?'MP3':k.yt?'YouTube':'⚠️ Musik fehlt'):'YouTube'}${k.best?' · 🏆 '+k.best:''}</small></button>`).join('')}</div>`,()=>{
    $('#kus').onclick=()=>{$('#kfile').accept='.txt,audio/*';$('#kfile').click()};
    $('#kfile').onchange=async e=>{const fs=[...e.target.files];e.target.value='';await importUS(fs);openKaraoke()};
    $('#kyt').onclick=()=>ytSheet(null);
    $$('[data-k]').forEach(b=>b.onclick=()=>karSheet(L.find(x=>x.id===b.dataset.k)))})}
async function importUS(files){
  const txts=files.filter(f=>/\.txt$/i.test(f.name)),auds=files.filter(f=>/^audio\//.test(f.type)||/\.(mp3|m4a|ogg|opus|wav|aac|flac)$/i.test(f.name));let n=0,bad=0,noA=0;
  for(const f of txts){const raw=await readText(f),u=parseUS(raw);if(!u){bad++;continue}
    const id='k'+Date.now()+rnd(1e4),item={id,type:'us',t:u.t||f.name.replace(/\.txt$/i,''),by:u.by,us:raw,off:0,best:0};
    const want=(u.mp3||'').toLowerCase(),a=auds.find(x=>x.name.toLowerCase()===want)||(auds.length===1&&txts.length===1?auds[0]:null);
    if(a){try{await audioPut(id,a);item.audio=1}catch(err){}}else{const y=ytId(u.video);if(y)item.yt=y;else noA++}
    kar().push(item);n++}
  if(!txts.length&&auds.length)return toast('Bitte die UltraStar-.txt mit auswählen (gleichzeitig mit der MP3) 🙂');
  save();toast(n?`${n} Lied${n>1?'er':''} importiert 🎤${noA?' · '+noA+'× Musik fehlt noch':''}${bad?' · '+bad+' unlesbar':''}`:'Keine UltraStar-Datei erkannt 🤔',3500)}
function ytSheet(item){sheet(`<h2>${item?'YouTube-Link ändern':'YouTube-Karaoke'}</h2>${item?'':'<input class="txt" id="yt_t" placeholder="Titel (z. B. Liedname)">'}<input class="txt" id="yt_u" placeholder="YouTube-Link einfügen" style="margin-top:8px" value="${item&&item.yt?'https://youtu.be/'+item.yt:''}"><p class="tiny">In YouTube beim Video auf „Teilen“ → „Link kopieren“, dann hier einfügen. Manche Videos erlauben kein Abspielen in anderen Apps, dann einfach ein anderes nehmen.</p><div class="btns"><button class="btn sing" id="yt_ok">Speichern</button></div>`,s=>{
  $('#yt_ok').onclick=()=>{const y=ytId($('#yt_u').value);if(!y)return toast('Das ist kein YouTube-Link 🤔');
    if(item){item.yt=y;save();s.remove();guard();openKaraoke();return}
    const t=$('#yt_t').value.trim()||'YouTube-Karaoke';kar().push({id:'k'+Date.now()+rnd(1e4),type:'yt',t,yt:y,best:0});save();s.remove();guard();openKaraoke();toast('Gespeichert 🎤')}})}
function karSheet(k){const us=k.type==='us';
  sheet(`<h2>${esc(k.t)}</h2><p class="small muted">${esc(k.by||'')}${k.best?' · Bestwert '+k.best+' Punkte':''}</p><div class="btns"><button class="btn sing" id="ks">🎤 Singen</button>
    ${us?`<button class="btn ghost" id="ka">🎵 MP3 ${k.audio?'ersetzen':'auswählen'}</button><button class="btn ghost" id="ky">▶️ ${k.yt?'YouTube-Link ändern':'Stattdessen YouTube-Link'}</button>`:`<button class="btn ghost" id="ky">▶️ Link ändern</button>`}
    <button class="btn bad" id="kd">🗑️ Löschen</button></div><input type="file" id="kaf" accept="audio/*,.mp3,.m4a,.ogg" hidden>`,s=>{
    $('#ks').onclick=()=>{if(us&&!k.audio&&!k.yt)return toast('Erst Musik hinzufügen: MP3 oder YouTube-Link');s.remove();runSession({k:'tool',area:'sing',col:'sing',id:'kara',t:k.t,steps:[{k:'kara',id:k.id}]},{back:openKaraoke})};
    if($('#ka')){$('#ka').onclick=()=>$('#kaf').click();$('#kaf').onchange=async e=>{const f=e.target.files[0];if(!f)return;await audioPut(k.id,f);k.audio=1;save();s.remove();guard();toast('MP3 gespeichert 🎵');openKaraoke()}}
    $('#ky').onclick=()=>{s.remove();ytSheet(k)};
    $('#kd').onclick=()=>{S.sing.kar=kar().filter(x=>x.id!==k.id);audioDel(k.id).catch(()=>{});save();s.remove();guard();openKaraoke()}})}

/* ---------- Singen ---------- */
R.kara=c=>{const k=kar().find(x=>x.id===c.st.id);if(!k){c.el.innerHTML='<p>Lied nicht gefunden.</p>';return}
  const us=k.type==='us'?parseUS(k.us):null;let M=null,alive=true,raf=null,useYT=!us||!k.audio;
  c.el.innerHTML=`<div class="karbox">${useYT?'<div class="ytw"><div id="ytp"></div></div>':''}
    <div class="karhead"><div><span class="kick">${us?'UltraStar':'YouTube-Karaoke'}</span><div class="kscore" id="ksc">0</div></div><span class="sp"></span><div class="knote" id="knote">–</div></div>
    <div id="kcv"></div>${us?'<div class="lyr"><div id="ly1"></div><div id="ly2"></div></div>':'<div class="kstats" id="kst"></div>'}
    <div class="row center" style="gap:8px;margin:10px 0"><button class="btn sing" id="kgo" disabled>⏳ Lädt …</button>${us?'':'<button class="btn ghost" id="kend" hidden>🏁 Auswerten</button>'}</div>
    ${us?`<div class="row center small muted" style="gap:6px">Text zu früh/spät? <button class="btn sm ghost" data-o="-0.1">−0,1 s</button><button class="btn sm ghost" data-o="0.1">+0,1 s</button><span id="koff">${(k.off||0).toFixed(1).replace('.',',')} s</span></div>`:''}
    <div id="merr"></div></div>`;
  const W=$('#kcv');const cv=document.createElement('canvas');cv.className='pc kcv';W.appendChild(cv);const dpr=devicePixelRatio||1,CW=cv.clientWidth||340,CH=190;cv.width=CW*dpr;cv.height=CH*dpr;const g=cv.getContext('2d');g.scale(dpr,dpr);
  const rd=pitchReader();c.clean(()=>{alive=false;cancelAnimationFrame(raf);if(M)M.kill();micOff()});
  $$('[data-o]').forEach(b=>b.onclick=()=>{k.off=Math.round(((k.off||0)+(+b.dataset.o))*10)/10;save();$('#koff').textContent=k.off.toFixed(1).replace('.',',')+' s'});
  // Medien laden
  (async()=>{try{if(useYT){M=await mkYT($('#ytp'),k.yt);M.onerr=e=>{$('#merr').innerHTML=`<div class="card warn">Dieses Video darf nicht in anderen Apps abgespielt werden (Fehler ${e}). Nimm ein anderes Karaoke-Video.</div>`}}
      else{const b=await audioGet(k.id);if(!b)throw new Error('MP3 nicht gefunden, bitte neu auswählen');M=mkAudio(b)}
      $('#kgo').disabled=false;$('#kgo').textContent='▶ Start'}catch(e){$('#merr').innerHTML=`<div class="card warn">${esc(e.message||e)}</div>`}})();
  let started=false,last=0,pts=[],fin=false;
  // Bewertung
  const total=us?us.lines.reduce((a,L)=>a+L.notes.reduce((b,n)=>b+(n.t1-n.t0)*n.w,0),0):0;
  let voiced=0,tuned=0,keyHits=0;const hist=new Array(12).fill(0);
  const score=()=>{if(us){let got=0;us.lines.forEach(L=>L.notes.forEach(n=>got+=Math.min(n.hit,n.t1-n.t0)*n.w));return Math.round(10000*got/Math.max(1e-6,total))}
    if(voiced<20)return 0;const key=guessKey(hist);const into=tuned/voiced;keyHits=0;return Math.round(10000*(.5*into+.5*Math.min(1,kfit(key))))};
  const kfit=key=>{let s=0,t=0;for(let i=0;i<12;i++){t+=hist[i];if(inKey(i,key))s+=hist[i]}return t?s/t:0};
  const lyr=(L,t)=>L?L.notes.map(n=>`<span class="${t>=n.t1?'sd':t>=n.t0?'sc':''}">${esc(n.txt)}</span>`).join(''):'';
  const draw=(t,m)=>{g.clearRect(0,0,CW,CH);
    if(us){let li=us.lines.findIndex(L=>t<L.t1+.3);if(li<0)li=us.lines.length-1;const L=us.lines[li],nx=us.lines[li+1];
      const ms=L.notes.map(n=>n.m),lo=Math.min(...ms)-4,hi=Math.max(...ms)+4,X=tt=>(tt-L.t0)/Math.max(.5,L.t1-L.t0)*(CW-20)+10,Y=mm=>CH-10-(mm-lo)/(hi-lo)*(CH-20);
      L.notes.forEach(n=>{if(!n.w&&!n.rap)return;const x0=X(n.t0),x1=Math.max(x0+4,X(n.t1));g.fillStyle=n.w===2?'rgba(255,225,79,.35)':'rgba(169,139,255,.28)';rr(x0,Y(n.m)-6,x1-x0,12);
        if(n.hit>0){g.fillStyle=n.w===2?'#ffe14f':'#a98bff';g.shadowColor=g.fillStyle;g.shadowBlur=10;rr(x0,Y(n.m)-6,Math.min(x1-x0,(x1-x0)*n.hit/Math.max(.01,n.t1-n.t0)),12);g.shadowBlur=0}});
      if(li!==pts.li){pts=[];pts.li=li}
      if(m!=null&&t>=L.t0-.2&&t<=L.t1+.2){const act=L.notes.find(n=>t>=n.t0&&t<n.t1)||L.notes.reduce((a,n)=>Math.abs(n.t0-t)<Math.abs(a.t0-t)?n:a);pts.push([X(t),m+12*Math.round((act.m-m)/12)])}else pts.push([X(t),null]);
      g.strokeStyle='#ff4fa3';g.lineWidth=3;g.lineCap='round';g.shadowColor='#ff4fa3';g.shadowBlur=8;g.beginPath();let pen=false;pts.forEach(p=>{if(p[1]==null){pen=false;return}const y=Y(p[1]);if(!pen){g.moveTo(p[0],y);pen=true}else g.lineTo(p[0],y)});g.stroke();g.shadowBlur=0;
      g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1;g.beginPath();g.moveTo(X(t),0);g.lineTo(X(t),CH);g.stroke();
      $('#ly1').innerHTML=t<L.t0-4&&li===0?'<span class="muted">Gleich geht\'s los …</span>':lyr(L,t);$('#ly2').innerHTML=nx?nx.notes.map(n=>esc(n.txt)).join(''):''}
    else{pts.push([t,m]);while(pts.length&&pts[0][0]<t-8)pts.shift();const[l,h]=range(),lo=l-5,hi=h+5,Y=mm=>CH-10-(mm-lo)/(hi-lo)*(CH-20);
      g.strokeStyle='rgba(255,255,255,.07)';for(let x=Math.ceil(lo);x<=hi;x++){g.beginPath();g.moveTo(0,Y(x));g.lineTo(CW,Y(x));g.stroke()}
      g.strokeStyle='#ff4fa3';g.lineWidth=3;g.shadowColor='#ff4fa3';g.shadowBlur=8;g.beginPath();let pen=false;pts.forEach(p=>{if(p[1]==null){pen=false;return}const x=(p[0]-(t-8))/8*CW,y=Y(p[1]);if(!pen){g.moveTo(x,y);pen=true}else g.lineTo(x,y)});g.stroke();g.shadowBlur=0;
      if(voiced>20){const key=guessKey(hist);$('#kst').innerHTML=`<span>🎯 Sauber: <b>${Math.round(tuned/voiced*100)}%</b></span><span>🎼 Tonart: <b>${keyName(key)}</b></span><span>✅ In der Tonart: <b>${Math.round(kfit(key)*100)}%</b></span>`}}};
  function rr(x,y,w,h){g.beginPath();g.roundRect?g.roundRect(x,y,w,h,6):g.rect(x,y,w,h);g.fill()}
  const loop=()=>{if(!alive)return;const now=performance.now(),dt=Math.min(.1,(now-last)/1e3);last=now;const t=M.time()-(k.off||0),m=rd();
    if(m!=null)$('#knote').textContent=nname(m);
    if(M.playing&&m!=null){if(us){us.lines.forEach(L=>{if(t<L.t0-.1||t>L.t1+.1)return;L.notes.forEach(n=>{if(t>=n.t0&&t<n.t1){if(n.rap){n.hit+=dt;return}let d=m-n.m;d-=12*Math.round(d/12);if(Math.abs(d)<=1)n.hit+=dt}})})}
      else{voiced++;const r=Math.round(m);if(Math.abs(m-r)<.3)tuned++;hist[((r%12)+12)%12]+=1}}
    draw(t,M.playing?m:null);$('#ksc').textContent=score();
    if(us&&!fin&&t>us.end+1.5){fin=true;done()}raf=requestAnimationFrame(loop)};
  const done=()=>{M.pause();const ke=$('#kend');if(ke)ke.hidden=true;const sc=score();const nb=sc>(k.best||0);if(nb){k.best=sc;save()}
    $('#kgo').textContent='🔁 Nochmal';$('#kgo').onclick=()=>{stepClean();SC=[];R.kara(c)};
    $('#merr').innerHTML=`<div class="card kres"><div class="big">${rating(sc).split(' ')[0]}</div><b>${sc} Punkte · ${rating(sc).split(' ').slice(1).join(' ')}</b>${nb&&sc>0?'<div class="small">🏆 Neuer Bestwert!</div>':''}${!us&&voiced>20?`<p class="small muted">Gesungen hast du vermutlich in <b>${keyName(guessKey(hist))}</b>. Grobe Bewertung: wie sauber du die Töne hältst und ob sie in die Tonart passen.</p>`:''}</div>`;if(sc>=6000)confetti();good()};
  $('#kgo').onclick=async()=>{if(!started){try{await micOn()}catch(e){$('#merr').innerHTML=micErr(e);return}started=true;last=performance.now();M.play();$('#kgo').textContent='⏸ Pause';const ke=$('#kend');if(ke){ke.hidden=false;ke.onclick=()=>{if(fin)return;if(voiced<20)return toast('Erst ein bisschen singen 🎤');fin=true;done()}}if(!us)M.onstate=st=>{if(st===0&&!fin&&voiced>20){fin=true;done()}};loop();return}
    if(fin)return;if(M.playing){M.pause();$('#kgo').textContent='▶ Weiter'}else{M.play();$('#kgo').textContent='⏸ Pause'}}};
