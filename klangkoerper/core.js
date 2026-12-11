// Klangkörper – Grundlagen: Helfer, Speicher, Ton, Mikrofon, Tonhöhe, Akkordbilder
'use strict';
const VERSION='3.0';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=n=>Math.floor(Math.random()*n);
const pick=a=>a[rnd(a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const DAY=864e5;
const dkey=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const kdate=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)};
const addDays=(k,n)=>dkey(kdate(k).getTime()+n*DAY);
const daysBetween=(a,b)=>Math.round((kdate(b)-kdate(a))/DAY);
const WD=['So','Mo','Di','Mi','Do','Fr','Sa'];
const WDL=['Sonntag','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag'];
const MON=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
const fmtD=k=>{const d=kdate(k);return WD[d.getDay()]+', '+d.getDate()+'. '+MON[d.getMonth()]};
const mmss=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

/* ---------- Speicher ---------- */
const KEY='klangkoerper',OLDKEY='mucke';
const AREAS=['fit','git','sing'];
const WD_DEF={fit:{0:0,1:60,2:60,3:60,4:60,5:60,6:0},git:{0:15,1:15,2:15,3:15,4:15,5:15,6:15},sing:{0:15,1:15,2:15,3:15,4:15,5:15,6:15}};
let S;
function blank(){return{v:2,setup:false,name:'',voice:'mid',
  set:{snd:true,vib:true,talk:true,hnames:true,wd:JSON.parse(JSON.stringify(WD_DEF))},
  day:{},log:[],fit:{ch:{},cardio:0},git:{lesson:0,ch:{},songs:[],tr:{}},sing:{lo:null,hi:null,iv:0,hits:[]},goals:[],start:dkey()}}
function fix(){const b=blank();for(const k in b)if(S[k]==null)S[k]=b[k];for(const k in b.set)if(S.set[k]==null)S.set[k]=b.set[k];
  // Version 1 hatte eine gemeinsame Zeit pro Tag: jetzt getrennt je Bereich
  if(S.set.wd&&S.set.wd.fit==null)S.set.wd=JSON.parse(JSON.stringify(WD_DEF));
  for(const a of AREAS)if(!S.set.wd[a])S.set.wd[a]={...WD_DEF[a]};
  for(const d in S.day){const o=S.day[d];if(o&&o.min!=null){const m=o.min;S.day[d]=m===0?{fit:0,git:0,sing:0}:{}}}
  for(const k of['ch','cardio'])if(S.fit[k]==null)S.fit[k]=b.fit[k];for(const k of['lesson','ch','songs','tr'])if(S.git[k]==null)S.git[k]=b.git[k];
  for(const k of['iv','hits'])if(S.sing[k]==null)S.sing[k]=b.sing[k];S.v=2;
  const lim=dkey(Date.now()-400*DAY);S.log=S.log.filter(l=>l.d>=lim);for(const d in S.day)if(d<lim)delete S.day[d]}
function load(){try{S=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem(OLDKEY))}catch(e){S=null}if(!S||!S.v)S=blank();fix()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Speichern ging nicht 😬')}}
function addLog(k,id,min,x){S.log.push({t:Date.now(),d:dkey(),k,id,min:Math.max(1,Math.round(min)),x:x||null});save()}
const logsOn=d=>S.log.filter(l=>l.d===d);

/* ---------- Ton & Vibration ---------- */
let AC;
function ac(){AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}
function beep(f=600,d=.12,type='sine',vol=.15){if(!S.set.snd)return;try{const a=ac(),o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+d);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d+.02)}catch(e){}}
// Klavierähnlicher Ton (für Singen & Stimmgerät) – spielt auch bei ausgeschalteten Effekt-Tönen
function note(midi,dur=1,vol=.28,when=0){try{const a=ac(),t=a.currentTime+when,f=mtof(midi),g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(vol*.35,t+.25);g.gain.exponentialRampToValueAtTime(.001,t+dur);g.connect(a.destination);
  [[1,'triangle',1],[2,'sine',.35],[3,'sine',.12]].forEach(([m,ty,v])=>{const o=a.createOscillator(),gg=a.createGain();o.type=ty;o.frequency.value=f*m;gg.gain.value=v;o.connect(gg);gg.connect(g);o.start(t);o.stop(t+dur+.05)})}catch(e){}}
function click(acc){try{const a=ac(),o=a.createOscillator(),g=a.createGain();o.frequency.value=acc?1500:1000;g.gain.setValueAtTime(acc?.35:.2,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.05);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+.06)}catch(e){}}
function vib(p){if(S.set.vib&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}}
const good=()=>{beep(880,.1);vib(15)};
function say(t){if(!S.set.talk||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';u.rate=1.05;speechSynthesis.speak(u)}catch(e){}}
let WL=null;async function wake(on){try{if(on&&!WL&&navigator.wakeLock){WL=await navigator.wakeLock.request('screen');WL.addEventListener('release',()=>WL=null)}else if(!on&&WL){WL.release();WL=null}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&$('#ov').classList.contains('on'))wake(true)});

/* ---------- Noten ---------- */
const mtof=m=>440*Math.pow(2,(m-69)/12);
const ftom=f=>69+12*Math.log2(f/440);
const NN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','H'];
function nname(m){m=Math.round(m);let n=NN[((m%12)+12)%12];if(!S.set.hnames&&n==='H')n='B';return n+(Math.floor(m/12)-1)}
// Akkordnamen: intern international, Anzeige wahlweise deutsch (B → H, Bb → B)
function cn(c){if(!S.set.hnames)return c;return c.replace(/^Bb/,'§').replace(/^B/,'H').replace(/^§/,'B')}
const ROOTS=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];
const ALIAS={Db:'C#','D#':'Eb',Gb:'F#','G#':'Ab','A#':'Bb',H:'B',Cb:'B','E#':'F',Fb:'E','B#':'C'};
function splitChord(c){const m=/^([A-H][#b]?)(.*)$/.exec(c);if(!m)return null;let r=ALIAS[m[1]]||m[1];if(ROOTS.indexOf(r)<0)return null;return[r,m[2]]}
function transpose(c,n){const sl=c.split('/');return sl.map(p=>{const s=splitChord(p);if(!s)return p;return ROOTS[(ROOTS.indexOf(s[0])+n+120)%12]+s[1]}).join('/')}

/* ---------- Mikrofon & Tonhöhe ---------- */
let MIC=null;
async function micOn(){
  if(MIC)return MIC;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('Mikrofon wird hier nicht unterstützt');
  const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  const a=ac(),src=a.createMediaStreamSource(st),an=a.createAnalyser();an.fftSize=4096;src.connect(an);
  const an2=a.createAnalyser();an2.fftSize=16384;an2.smoothingTimeConstant=0;src.connect(an2);
  MIC={st,an,an2,buf:new Float32Array(an.fftSize),sr:a.sampleRate};return MIC}
function micOff(){if(MIC){MIC.st.getTracks().forEach(t=>t.stop());MIC=null}}
// YIN-Tonhöhenerkennung → {f, clar, rms} oder null
function detect(lo=60,hi=1100){
  if(!MIC)return null;const{an,buf,sr}=MIC;an.getFloatTimeDomainData(buf);
  let rms=0;for(let i=0;i<buf.length;i++)rms+=buf[i]*buf[i];rms=Math.sqrt(rms/buf.length);if(rms<.008)return{f:0,rms};
  const W=1600,tmin=Math.floor(sr/hi),tmax=Math.min(Math.floor(sr/lo),buf.length-W-1),d=new Float32Array(tmax+2);
  let run=0;d[0]=1;
  for(let t=1;t<=tmax+1;t++){let s=0;for(let i=0;i<W;i++){const x=buf[i]-buf[i+t];s+=x*x}run+=s;d[t]=run?s*t/run:1}
  let tau=-1;for(let t=tmin;t<=tmax;t++){if(d[t]<.15){while(t+1<=tmax&&d[t+1]<d[t])t++;tau=t;break}}
  if(tau<0){let m=1;for(let t=tmin;t<=tmax;t++)if(d[t]<m){m=d[t];tau=t}if(m>.35)return{f:0,rms}}
  const a=d[tau-1],b=d[tau],c=d[tau+1],den=a+c-2*b,sh=den?(a-c)/(2*den):0;
  return{f:sr/(tau+sh),clar:1-b,rms}}

/* ---------- Akkordbild (SVG) ---------- */
function chordSVG(name,w=96){
  const c=CHORDS[name];if(!c)return`<div class="chordx">${esc(cn(name))}</div>`;
  const fr=c.f.split(''),fi=c.g.split(''),nums=fr.filter(x=>x!=='x'&&x!=='0').map(Number),mx=Math.max(4,...nums);
  const base=mx>5?Math.min(...nums):1,nf=Math.max(4,mx-base+1),W=100,H=32+nf*22,sx=14,gw=72,gx=gw/5;
  let s=`<svg viewBox="0 0 ${W} ${H+8}" width="${w}" class="csvg"><text x="${W/2}" y="12" text-anchor="middle" class="cname">${esc(cn(name))}</text>`;
  const y0=32;
  s+=base===1?`<rect x="${sx}" y="${y0-3}" width="${gw}" height="3" class="nut"/>`:`<text x="${sx-4}" y="${y0+15}" text-anchor="end" class="cfr">${base}</text>`;
  for(let i=0;i<=nf;i++)s+=`<line x1="${sx}" x2="${sx+gw}" y1="${y0+i*22}" y2="${y0+i*22}" class="fret"/>`;
  for(let i=0;i<6;i++)s+=`<line x1="${sx+i*gx}" x2="${sx+i*gx}" y1="${y0}" y2="${y0+nf*22}" class="str"/>`;
  if(c.b){const idx=fr.map((x,i)=>x==c.b?i:-1).filter(i=>i>=0);const a=idx[0],z=idx[idx.length-1];s+=`<rect x="${sx+a*gx-6}" y="${y0+(c.b-base)*22+4}" width="${(z-a)*gx+12}" height="13" rx="6.5" class="dot"/>`}
  fr.forEach((x,i)=>{const X=sx+i*gx;if(x==='x')s+=`<text x="${X}" y="${y0-6}" text-anchor="middle" class="mute">×</text>`;else if(x==='0')s+=`<circle cx="${X}" cy="${y0-9}" r="3.4" class="open"/>`;
    else{const Y=y0+(+x-base)*22+11;if(!(c.b&&+x===c.b&&fi[i]==='1'))s+=`<circle cx="${X}" cy="${Y}" r="7.5" class="dot"/><text x="${X}" y="${Y+4}" text-anchor="middle" class="fnum">${fi[i]}</text>`;else if(i===fr.indexOf(String(c.b)))s+=`<text x="${X}" y="${Y+4}" text-anchor="middle" class="fnum">1</text>`}});
  return s+'</svg>'}
// Akkord vorspielen (Saiten nacheinander)
const OPEN=[40,45,50,55,59,64];
function strum(name,down=true){const c=CHORDS[name];if(!c)return;const fr=c.f.split('');let k=0;const idx=down?[0,1,2,3,4,5]:[5,4,3,2,1,0];idx.forEach(i=>{if(fr[i]!=='x'){note(OPEN[i]+(+fr[i]),1.6,.16,k*.035);k++}})}

/* ---------- Liedtext mit Akkorden ---------- */
// Ist das ein Akkord? (C, F#m7, Bbmaj7, Dsus4, C/G, Hm …)
const CHORD_RE=/^\(?[A-H][#b]?(m|maj|min|dim|aug|sus|add|M)?\d*((sus|add|maj|b|#|\+|-)\d+)*(\/[A-H][#b]?)?\)?\*?$/;
const isChordTok=x=>CHORD_RE.test(x);
const fillerTok=x=>/^(\||\|\||-+|x\d+|\(x\d+\)|N\.?C\.?|%|\.+|:)$/i.test(x);
// Akkorde über Text ("C   G\nText") in [C]Text umwandeln
function chordsOverLyrics(txt){
  const L=txt.replace(/\r/g,'').replace(/\t/g,'    ').split('\n'),out=[];
  const isCh=l=>{if(/\[/.test(l))return false;const w=l.trim().split(/\s+/).filter(Boolean);return w.length>0&&w.some(isChordTok)&&w.every(x=>isChordTok(x)||fillerTok(x))};
  const clean=c=>c.replace(/^\(|\)$|\*$/g,'');
  for(let i=0;i<L.length;i++){const l=L[i];
    if(l.trim()&&isCh(l)){const nx=L[i+1];const pos=[];l.replace(/\S+/g,(m,p)=>{if(isChordTok(m))pos.push([p,clean(m)]);return m});
      if(nx!=null&&nx.trim()&&!isCh(nx)&&!/^\{.*\}$/.test(nx.trim())){let t=nx;for(let j=pos.length-1;j>=0;j--){const[p,c]=pos[j];if(t.length<p)t=t.padEnd(p,' ');t=t.slice(0,p)+'['+c+']'+t.slice(p)}out.push(t.replace(/\s+$/,''));i++}
      else out.push(pos.map(x=>'['+x[1]+'] ').join('').trim())}
    else out.push(l.replace(/\s+$/,''))}
  return out.join('\n').replace(/\n{3,}/g,'\n\n')}
// Beliebigen Lied-Text aufbereiten: ChordPro, Ultimate Guitar ([ch]…[/ch], [Verse]), Akkorde über Text
const SEC={verse:'Strophe',chorus:'Refrain','pre-chorus':'Pre-Chorus',prechorus:'Pre-Chorus',bridge:'Bridge',intro:'Intro',outro:'Outro',solo:'Solo',interlude:'Zwischenspiel',refrain:'Refrain',strophe:'Strophe',instrumental:'Instrumental',coda:'Coda',hook:'Refrain',ending:'Schluss'};
function parseSong(raw,fname){
  let t='',by='',capo=0;const out=[];
  let s=String(raw).replace(/^﻿/,'').replace(/\r/g,'').replace(/\[ch\](.*?)\[\/ch\]/gi,'$1').replace(/\[\/?tab\]/gi,'');
  for(let l of s.split('\n')){const tr=l.trim();
    let m=/^\{\s*([\w_-]+)\s*(?::\s*(.*?))?\s*\}$/.exec(tr);
    if(m){const k=m[1].toLowerCase(),v=(m[2]||'').trim();
      if(k==='title'||k==='t')t=t||v;else if(k==='artist'||k==='subtitle'||k==='st'||k==='composer')by=by||v;else if(k==='capo')capo=parseInt(v)||0;
      else if(/^(c|comment|ci|cb|comment_italic|comment_box)$/.test(k)&&v)out.push('{c: '+v+'}');
      else if(k==='soc'||k==='start_of_chorus')out.push('{c: '+(v||'Refrain')+'}');
      else if(k==='sov'||k==='start_of_verse')out.push('{c: '+(v||'Strophe')+'}');
      else if(k==='sob'||k==='start_of_bridge')out.push('{c: '+(v||'Bridge')+'}');
      continue}
    m=/^\[([^\]]+)\]:?$/.exec(tr)||/^(verse|chorus|pre-?chorus|bridge|intro|outro|solo|refrain|strophe|interlude|instrumental|coda|hook|ending)(\s*\d+)?\s*:?$/i.exec(tr);
    if(m&&!isChordTok(m[1].trim())){const w=m[1].trim(),k=w.toLowerCase().replace(/\s*\d+$/,''),n=(w.match(/\d+$/)||[''])[0];out.push('{c: '+(SEC[k]?SEC[k]+(n?' '+n:''):w)+'}');continue}
    out.push(l)}
  const txt=chordsOverLyrics(out.join('\n')).trim();
  if(!t&&fname)t=fname.replace(/\.[^.]+$/,'').replace(/[_]+/g,' ').trim();
  return{t,by,capo,txt}}
function songChords(txt){const s=new Set();txt.replace(/\[([^\]]+)\]/g,(m,c)=>{s.add(c.trim());return m});return[...s]}
function songHTML(txt,tr=0){
  return txt.split('\n').map(line=>{if(!line.trim())return'<div class="sl gap"></div>';
    if(/^\{.*\}$/.test(line.trim()))return`<div class="sl sec">${esc(line.trim().slice(1,-1).replace(/^(c|comment|title|t):\s*/,''))}</div>`;
    const parts=line.split(/\[([^\]]+)\]/);let h='';
    // Jedes Wort einzeln, damit lange Zeilen sauber umbrechen; der Akkord hängt am ersten Wort danach
    const seg=(ch,tx)=>{const w=tx.match(/\S*\s*/g).filter(Boolean);if(!w.length)w.push(' ');let first=true;for(const x of w){h+=`<span class="seg${ch&&first?' hc':''}"><i>${first&&ch?esc(ch):''}</i>${esc(x)}</span>`;first=false}};
    if(parts[0])seg('',parts[0]);
    for(let i=1;i<parts.length;i+=2)seg(cn(transpose(parts[i].trim(),tr)),parts[i+1]||' ');
    return`<div class="sl">${h}</div>`}).join('')}
// Kapo-Vorschlag: für Ziel-Transposition tr finde Kapo 0–7 mit den leichtesten Griffen
const EASY=['C','D','E','G','A','Am','Em','Dm','E7','A7','D7','G7','C7','B7','Fmaj7','Asus2','Dsus4','Cadd9','Em7','Am7'];
function capoFor(chs,tr){let best=null;for(let k=0;k<=7;k++){const sh=chs.map(c=>transpose(c,tr-k));const sc=sh.reduce((a,c)=>a+(EASY.includes(c)?0:CHORDS[c]?1:3),0)+k*.05;if(!best||sc<best.sc)best={k,sc,ch:sh}}return best}
