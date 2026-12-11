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
  <div class="btns" style="margin-top:4px"><button class="btn sing" id="kmp">＋ Lied als MP3 (Akkorde erkennen)</button><button class="btn ghost" id="kus">＋ UltraStar-Lied (.txt + MP3)</button><button class="btn ghost" id="kyt">＋ YouTube-Karaoke-Link</button></div><input type="file" id="kfile" multiple hidden><input type="file" id="kmpf" accept="audio/*,.mp3,.m4a,.ogg" hidden>
  ${L.length?'':`<div class="card small muted" style="margin-top:12px"><b>Drei Arten:</b><br>• <b>MP3 mit Akkord-Erkennung:</b> Die App hört das Lied durch, erkennt die Akkorde und prüft beim Singen, ob deine Töne dazu passen. Geht mit jedem Lied.<br>• <b>UltraStar</b> (wie SingStar): eine .txt-Datei mit Text, Tönen und Timing plus die passende MP3 (oder ein YouTube-Link). Echte Bewertung Note für Note.<br>• <b>YouTube-Karaoke:</b> irgendein Karaoke-Video. Bewertet wird grob, ob du sauber und in der Tonart singst.</div>`}
  <div style="margin-top:12px">${L.map(k=>`<button class="opt" data-k="${k.id}"><b>${k.type==='us'?'🎼':k.type==='mp3'?'🎵':'▶️'} ${esc(k.t)}</b><small>${esc(k.by||'')}${k.by?' · ':''}${k.type==='mp3'?'Akkorde · '+keyName(k.key):k.type==='us'?(k.audio?'MP3':k.yt?'YouTube':'⚠️ Musik fehlt'):'YouTube'}${k.best?' · 🏆 '+k.best:''}</small></button>`).join('')}</div>`,()=>{
    $('#kus').onclick=()=>{$('#kfile').accept='.txt,audio/*';$('#kfile').click()};
    $('#kfile').onchange=async e=>{const fs=[...e.target.files];e.target.value='';await importUS(fs);openKaraoke()};
    $('#kyt').onclick=()=>ytSheet(null);
    $('#kmp').onclick=()=>$('#kmpf').click();$('#kmpf').onchange=async e=>{const fs=[...e.target.files];e.target.value='';await importMP3(fs)};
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
function karSheet(k){if(k.type==='mp3')return mp3Sheet(k);const us=k.type==='us';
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

/* ================= MP3: Akkorde erkennen & Gesang dazu bewerten ================= */
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
  for(let len=2;len<=n;len<<=1){const a=-2*Math.PI/len,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let j=0;j<len/2;j++){const k=i+j,l=k+len/2,tr=re[l]*cr-im[l]*ci,ti=re[l]*ci+im[l]*cr;re[l]=re[k]-tr;im[l]=im[k]-ti;re[k]+=tr;im[k]+=ti;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}}
const CHORD_STATES=[];for(let r=0;r<12;r++){CHORD_STATES.push({r,q:'',pcs:[r,(r+4)%12,(r+7)%12]});CHORD_STATES.push({r,q:'m',pcs:[r,(r+3)%12,(r+7)%12]})}
const stName=s=>ROOTS[s.r]+s.q;
// Lied analysieren: liefert Akkord-Abschnitte [[start,akkord],…] und die Tonart
async function analyzeSong(blob,prog){
  const buf=await ac().decodeAudioData(await blob.arrayBuffer());const sr=buf.sampleRate,fac=Math.max(1,Math.floor(sr/11000)),fs=sr/fac;
  const chs=[];for(let c=0;c<buf.numberOfChannels;c++)chs.push(buf.getChannelData(c));
  const n=Math.floor(buf.length/fac),x=new Float32Array(n);
  for(let i=0;i<n;i++){let s=0;for(let k=0;k<fac;k++){const j=i*fac+k;for(const ch of chs)s+=ch[j]||0}x[i]=s/(fac*chs.length)}
  const N=4096,H=2048,win=new Float32Array(N).map((_,i)=>.5-.5*Math.cos(2*Math.PI*i/N)),frames=[],re=new Float64Array(N),im=new Float64Array(N);
  const k0=Math.ceil(55*N/fs),k1=Math.floor(1700*N/fs),total=Math.floor((n-N)/H);
  for(let f=0;f<total;f++){const o=f*H;for(let i=0;i<N;i++){re[i]=x[o+i]*win[i];im[i]=0}fft(re,im);
    const c=new Float32Array(12),b=new Float32Array(12);let e=0;
    for(let k=k0;k<=k1;k++){const mg=Math.hypot(re[k],im[k]);e+=mg;const m=ftom(k*fs/N),r=Math.round(m),w=Math.max(0,1-2*Math.abs(m-r));const pc=((r%12)+12)%12;c[pc]+=mg*w;if(k*fs/N<200)b[pc]+=mg*w}
    frames.push({c,b,e});if(f%60===0){prog&&prog(f/total);await new Promise(r=>setTimeout(r,0))}}
  // glätten
  const sm=frames.map((_,i)=>{const c=new Float32Array(12),b=new Float32Array(12);let e=0;for(let d=-2;d<=2;d++){const fr=frames[clamp(i+d,0,frames.length-1)];for(let p=0;p<12;p++){c[p]+=fr.c[p];b[p]+=fr.b[p]}e+=fr.e}return{c,b,e}});
  const es=sm.map(f=>f.e).sort((a,b)=>a-b),quiet=es[Math.floor(es.length*.5)]*.12;
  // Ähnlichkeit je Akkord + Viterbi (Wechsel kosten etwas, damit es nicht flackert)
  const S2=CHORD_STATES.length,emit=sm.map(f=>{if(f.e<quiet)return null;let nn=0,bm=0;for(let p=0;p<12;p++){nn+=f.c[p]*f.c[p];bm=Math.max(bm,f.b[p])}nn=Math.sqrt(nn)||1;
    return CHORD_STATES.map(s=>s.pcs.reduce((a,p)=>a+f.c[p],0)/(nn*Math.sqrt(3))+(bm?.15*f.b[s.r]/bm:0))});
  const PEN=.18;let best=new Float32Array(S2+1),back=[];
  emit.forEach(em=>{const nb=new Float32Array(S2+1),bk=new Int16Array(S2+1);let mx=-1e9,mi=0;for(let s=0;s<=S2;s++)if(best[s]>mx){mx=best[s];mi=s}
    for(let s=0;s<=S2;s++){const stay=best[s],sw=mx-PEN;const e=s===S2?(em?.35:1):(em?em[s]:0);if(stay>=sw){nb[s]=stay+e;bk[s]=s}else{nb[s]=sw+e;bk[s]=mi}}best=nb;back.push(bk)});
  let s=0;for(let i=1;i<=S2;i++)if(best[i]>best[s])s=i;const path=new Array(emit.length);for(let i=emit.length-1;i>=0;i--){path[i]=s;s=back[i][s]}
  const dt=H/fs,seg=[];path.forEach((p,i)=>{const nm=p===S2?'':stName(CHORD_STATES[p]);if(!seg.length||seg[seg.length-1][1]!==nm)seg.push([i*dt+N/2/fs,nm])});
  // sehr kurze Abschnitte wegfiltern
  const out=[];seg.forEach((g,i)=>{const len=(seg[i+1]?seg[i+1][0]:buf.duration)-g[0];if(len<.6&&out.length)return;if(out.length&&out[out.length-1][1]===g[1])return;out.push(g)});
  const hist=new Array(12).fill(0);sm.forEach(f=>{if(f.e>=quiet)for(let p=0;p<12;p++)hist[p]+=f.c[p]});
  prog&&prog(1);return{chords:out,key:out.some(g=>g[1])?keyFromChords(out,buf.duration):guessKey(hist),dur:buf.duration}}

// Tonart aus den erkannten Akkorden: welche Tonart erklärt die meisten Akkorde (Stufenakkorde), mit Bonus für den Grundakkord
function keyFromChords(seg,dur){const d={};seg.forEach((g,i)=>{if(!g[1])return;const len=(seg[i+1]?seg[i+1][0]:dur)-g[0];d[g[1]]=(d[g[1]]||0)+len});
  const name=(r,q)=>ROOTS[((r%12)+12)%12]+q,first=(seg.find(g=>g[1])||[])[1],lastC=([...seg].reverse().find(g=>g[1])||[])[1];let best=null;
  for(let r=0;r<12;r++)for(const q of['maj','min']){const dia=q==='maj'?[name(r,''),name(r+2,'m'),name(r+4,'m'),name(r+5,''),name(r+7,''),name(r+9,'m')]:[name(r,'m'),name(r+3,''),name(r+5,'m'),name(r+7,'m'),name(r+7,''),name(r+8,''),name(r+10,'')];
    const tonic=dia[0];let s=0;for(const c in d)if(dia.includes(c))s+=d[c];s+=.5*(d[tonic]||0);if(first===tonic)s+=.08*dur;if(lastC===tonic)s+=.08*dur;if(!best||s>best.c)best={r,q,c:s}}
  return best}
const chordAt=(ch,t)=>{let c='';for(const g of ch){if(g[0]>t)break;c=g[1]}return c};
const nextChord=(ch,t)=>ch.find(g=>g[0]>t+.05);
async function importMP3(files){const f=files.find(x=>/^audio\//.test(x.type)||/\.(mp3|m4a|ogg|opus|wav|aac|flac)$/i.test(x.name));if(!f)return toast('Bitte eine Musikdatei (MP3) auswählen');
  const id='k'+Date.now()+rnd(1e4);let s=null;
  s=sheet(`<h2>🎧 Ich höre mir das Lied an …</h2><p class="small muted">${esc(f.name)}</p><div class="bar sing"><i id="anp" style="width:0%"></i><span id="ant">0 %</span></div><p class="tiny">Dauert je nach Handy 10–60 Sekunden.</p>`,null);
  try{const r=await analyzeSong(f,p=>{const el=$('#anp');if(el){el.style.width=Math.round(p*100)+'%';$('#ant').textContent=Math.round(p*100)+' %'}});
    await audioPut(id,f);kar().push({id,type:'mp3',t:f.name.replace(/\.[^.]+$/,'').replace(/[_]+/g,' '),by:'',audio:1,chords:r.chords,key:r.key,dur:r.dur,best:0});save();
    s.remove();guard();openKaraoke();const n=new Set(r.chords.map(g=>g[1]).filter(Boolean)).size;toast(`Fertig! ${n} verschiedene Akkorde, Tonart ${keyName(r.key)} 🎸`,3500)}
  catch(e){s.remove();guard();toast('Konnte die Datei nicht lesen 😬 '+(e.message||''),3500)}}

R.karh=c=>{const k=kar().find(x=>x.id===c.st.id);if(!k){c.el.innerHTML='<p>Lied nicht gefunden.</p>';return}
  let M=null,alive=true,raf=null,started=false,fin=false,last=0;const pts=[],cnt={ok:0,meh:0,off:0};const key=k.key;
  c.el.innerHTML=`<div class="karhead"><div><span class="kick">Singen zu den Akkorden</span><div class="kscore" id="ksc">0</div></div><span class="sp"></span><div class="knote" id="knote">–</div></div>
    <div class="curch kch"><b id="kc">–</b><span id="kn"></span></div><div id="kcv"></div>
    <div class="kstats"><span>🟢 passt <b id="c1">0%</b></span><span>🟡 okay <b id="c2">0%</b></span><span>🔴 daneben <b id="c3">0%</b></span></div>
    <div class="row center" style="gap:8px;margin:12px 0"><button class="btn sing" id="kgo" disabled>⏳ Lädt …</button><button class="btn ghost" id="kend" hidden>🏁 Auswerten</button></div>
    <p class="tiny center">🟢 Ton gehört zum Akkord · 🟡 passt zur Tonart (${esc(keyName(key))}) · 🔴 schief. Kopfhörer auf! 🎧</p><div id="merr"></div>`;
  const cv=document.createElement('canvas');cv.className='pc kcv';$('#kcv').appendChild(cv);const dpr=devicePixelRatio||1,CW=cv.clientWidth||340,CH=190;cv.width=CW*dpr;cv.height=CH*dpr;const g=cv.getContext('2d');g.scale(dpr,dpr);
  const rd=pitchReader();c.clean(()=>{alive=false;cancelAnimationFrame(raf);if(M)M.kill();micOff()});
  (async()=>{try{const b=await audioGet(k.id);if(!b)throw new Error('MP3 nicht gefunden');M=mkAudio(b);M.el.onended=()=>{if(!fin)done()};$('#kgo').disabled=false;$('#kgo').textContent='▶ Start'}catch(e){$('#merr').innerHTML=`<div class="card warn">${esc(e.message||e)}</div>`}})();
  const[l,h]=range(),lo=l-5,hi=h+5,Y=m=>CH-10-(m-lo)/(hi-lo)*(CH-20),COL={ok:'#5DCAA5',meh:'#ffe14f',off:'#ff4fa3'};
  const judge=(m,ch)=>{const pc=((Math.round(m)%12)+12)%12,st=ch&&CHORD_STATES.find(s=>stName(s)===ch);if(st&&st.pcs.includes(pc))return'ok';if(key&&inKey(pc,key))return st?'meh':'ok';return'off'};
  const sc=()=>{const n=cnt.ok+cnt.meh+cnt.off;return n?Math.round(10000*(cnt.ok+.5*cnt.meh)/n):0};
  const draw=(t,ch)=>{g.clearRect(0,0,CW,CH);const st=ch&&CHORD_STATES.find(s=>stName(s)===ch);
    for(let m=Math.ceil(lo);m<=hi;m++){const pc=((m%12)+12)%12;if(st&&st.pcs.includes(pc)){g.fillStyle='rgba(93,202,165,.16)';g.fillRect(0,Y(m)-5,CW,10)}else if(key&&inKey(pc,key)){g.strokeStyle='rgba(255,255,255,.06)';g.beginPath();g.moveTo(0,Y(m));g.lineTo(CW,Y(m));g.stroke()}}
    g.lineWidth=3;g.lineCap='round';for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(a[1]==null||b[1]==null)continue;const xa=(a[0]-(t-6))/6*CW,xb=(b[0]-(t-6))/6*CW;g.strokeStyle=COL[b[2]];g.shadowColor=g.strokeStyle;g.shadowBlur=8;g.beginPath();g.moveTo(xa,Y(a[1]));g.lineTo(xb,Y(b[1]));g.stroke()}g.shadowBlur=0};
  const loop=()=>{if(!alive)return;const now=performance.now();last=now;const t=M.time(),ch=chordAt(k.chords,t),nx=nextChord(k.chords,t),m=M.playing?rd():null;
    $('#kc').textContent=ch?cn(ch):'–';$('#kn').textContent=nx&&nx[1]?'gleich: '+cn(nx[1]):'';
    let j=null;if(m!=null){j=judge(m,ch);cnt[j]++;$('#knote').textContent=nname(m);$('#knote').style.color=COL[j]}
    pts.push([t,m,j]);while(pts.length&&pts[0][0]<t-6)pts.shift();draw(t,ch);
    const n=cnt.ok+cnt.meh+cnt.off;if(n){$('#c1').textContent=Math.round(cnt.ok/n*100)+'%';$('#c2').textContent=Math.round(cnt.meh/n*100)+'%';$('#c3').textContent=Math.round(cnt.off/n*100)+'%'}$('#ksc').textContent=sc();
    raf=requestAnimationFrame(loop)};
  const done=()=>{fin=true;M.pause();$('#kend').hidden=true;const s=sc(),nb=s>(k.best||0);if(nb){k.best=s;save()}const n=cnt.ok+cnt.meh+cnt.off;
    $('#kgo').textContent='🔁 Nochmal';$('#kgo').onclick=()=>{stepClean();SC=[];R.karh(c)};
    $('#merr').innerHTML=`<div class="card kres"><div class="big">${rating(s).split(' ')[0]}</div><b>${s} Punkte · ${rating(s).split(' ').slice(1).join(' ')}</b>${nb&&s>0?'<div class="small">🏆 Neuer Bestwert!</div>':''}<p class="small muted">${n?Math.round(cnt.off/n*100):0}% deiner Töne lagen daneben. ${n&&cnt.off/n<.15?'Sehr sauber! 🎯':n&&cnt.off/n<.35?'Gute Basis, dranbleiben!':'Tipp: Erst die Melodie summen, dann singen.'}</p></div>`;if(s>=6000)confetti();good()};
  $('#kgo').onclick=async()=>{if(!started){try{await micOn()}catch(e){$('#merr').innerHTML=micErr(e);return}started=true;M.play();$('#kgo').textContent='⏸ Pause';$('#kend').hidden=false;$('#kend').onclick=()=>{if(!fin)done()};loop();return}
    if(fin)return;if(M.playing){M.pause();$('#kgo').textContent='▶ Weiter'}else{M.play();$('#kgo').textContent='⏸ Pause'}}};

function mp3Sheet(k){const chs=[...new Set(k.chords.map(g=>g[1]).filter(Boolean))];
  sheet(`<h2>${esc(k.t)}</h2><p class="small muted">Tonart ${esc(keyName(k.key))}${k.best?' · Bestwert '+k.best:''}</p><div class="chrow">${chs.map(x=>chordSVG(x,58)).join('')}</div>
  <div class="btns"><button class="btn sing" id="ms">🎤 Singen</button><button class="btn ghost" id="mr">✏️ Umbenennen</button><button class="btn bad" id="md">🗑️ Löschen</button></div>`,s=>{
    $('#ms').onclick=()=>{s.remove();runSession({k:'tool',area:'sing',col:'sing',id:'kara',t:k.t,steps:[{k:'karh',id:k.id}]},{back:openKaraoke})};
    $('#mr').onclick=()=>{s.remove();sheet(`<h2>Name</h2><input class="txt" id="mn" value="${esc(k.t)}"><div class="btns"><button class="btn sing" id="mok">Speichern</button></div>`,s2=>{$('#mok').onclick=()=>{k.t=$('#mn').value.trim()||k.t;save();s2.remove();guard();openKaraoke()}})};
    $('#md').onclick=()=>{S.sing.kar=kar().filter(x=>x.id!==k.id);audioDel(k.id).catch(()=>{});save();s.remove();guard();openKaraoke()}})}
