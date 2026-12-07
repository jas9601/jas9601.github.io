// Hirnfutter – Grundlagen: Helfer, Speicher, Ton, Spiel-Laufzeit
'use strict';
const VERSION='4.2';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=n=>Math.floor(Math.random()*n);
const pick=a=>a[rnd(a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const DAY=864e5;
const dkey=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const de=(n,d=0)=>Number(n).toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});

/* ---------- Gleicher Zufall für Duell & Party ---------- */
const REAL_RANDOM=Math.random;
function seeded(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function useSeed(seed){Math.random=seed==null?REAL_RANDOM:seeded(seed)}

/* ---------- Speicher ---------- */
const KEY='hirnfutter';
let S;
function fix(){S.act=S.act||{};S.set=S.set||{snd:true,vib:true};S.stats=S.stats||{party:0};S.players.forEach(p=>{if(p.lv==null)p.lv=1});S.zen=S.zen||{c:{},st:{}};S.garden=S.garden||{water:3,pots:Array(6).fill(null),coll:{}};prune()}
function load(){
  try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null}
  if(!S||!S.v)S={v:1,players:[],cur:null,res:[],act:{},set:{snd:true,vib:true}};
  fix();
}
function prune(){
  const lim=Date.now()-365*DAY,lk=dkey(lim);
  S.res=S.res.filter(r=>r.t>=lim);
  for(const p in S.act)for(const d in S.act[p])if(d<lk)delete S.act[p][d];
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Speichern ging nicht 😬')}}
const me=()=>S.players.find(p=>p.id===S.cur)||S.players[0];
const pById=id=>S.players.find(p=>p.id===id);
function act(pid,d=dkey()){S.act[pid]=S.act[pid]||{};const a=S.act[pid][d]=S.act[pid][d]||{sec:0,tr:[],reels:0};a.tr=a.tr||[];return a}

/* ---------- Ton, Vibration, Toast, Konfetti ---------- */
let AC;
function beep(f=600,d=.12,type='sine',vol=.15){
  if(!S.set.snd)return;
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
    const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}
}
const good=()=>{beep(880,.1);vib(15)},bad=()=>{beep(180,.25,'square',.08);vib([40,40,40])};
function vib(p){if(S.set.vib&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}}
let tt;function toast(m,ms=2600){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms)}
function confetti(n=70){const R=REAL_RANDOM,cs=['#ED93B1','#FAC775','#5DCAA5','#F0997B','#AFA9EC','#97C459'];for(let i=0;i<n;i++){const c=document.createElement('div');c.className='conf';c.style.left=R()*100+'vw';c.style.background=cs[Math.floor(R()*cs.length)];c.style.animationDuration=(1.6+R()*1.6)+'s';c.style.animationDelay=R()*.4+'s';c.style.borderRadius=R()<.5?'50%':'2px';document.body.appendChild(c);setTimeout(()=>c.remove(),3800)}}

/* ---------- Spiel-Laufzeit ---------- */
let RUN=null;
function newRun(){killRun();RUN={alive:true,timers:new Set(),t0:performance.now()};return RUN}
function killRun(){if(RUN){RUN.alive=false;RUN.timers.forEach(clearTimeout);RUN.timers.clear()}useSeed(null)}
function mkCtx(run,el,mode,lv,fixed){
  const wait=ms=>new Promise(r=>{const id=setTimeout(()=>{run.timers.delete(id);if(run.alive)r()},ms);run.timers.add(id)});
  return{el,mode,lv,fixed,reel:mode==='r'||mode==='p',wait,alive:()=>run.alive,
    info:t=>{const i=$('#gi');i.hidden=t==null;i.textContent=t??''},
    tap:node=>new Promise(r=>{node.onpointerdown=e=>{e.preventDefault();node.onpointerdown=null;if(run.alive)r(performance.now())}}),
    countdown:(sec,tick)=>new Promise(r=>{const end=performance.now()+sec*1e3;const f=()=>{if(!run.alive)return;const left=Math.max(0,end-performance.now());tick&&tick(left/1e3);if(left<=0)r();else{const id=setTimeout(f,100);run.timers.add(id)}};f()})};
}

/* ---------- Tastenfeld ---------- */
function keypad(onKey){
  const k=document.createElement('div');k.className='keys';
  ['1','2','3','4','5','6','7','8','9','⌫','0','OK'].forEach(x=>{const b=document.createElement('button');b.className='key'+(x==='OK'?' ok':'');b.textContent=x;b.onpointerdown=e=>{e.preventDefault();beep(500,.04);onKey(x)};k.appendChild(b)});
  return k;
}
