'use strict';
/* ============================================================
   KLANGKELLER – Bedienoberfläche
   ============================================================ */
const $=s=>document.querySelector(s);
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);
const HW=250;
const COLORS=['#ff3d5a','#ffd23f','#4fc3ff','#5ee08a','#c77dff','#ff8c42','#2ec4b6','#f15bb5'];
const ICONS={drums:'🥁',guitar:'🎸',bass:'🪕',audio:'🎤',sampler:'🎛',keys:'🎹'};
const PATN='ABCDEFGHIJKLMNOPQRSTUVWXYZ', NPAT=26;

let S=null;
const BUF=new Map(); let bufSeq=1;
const UI={zoom:90,rowh:74,cw:40,tab:'editor',drumVel:100,gTool:'auto',bTool:'o',focusRow:0,selClip:null};
const CFG=Object.assign({device:'',channel:'L',gain:1,kind:'interface',monitor:false,latency:null},(()=>{try{return JSON.parse(localStorage.getItem('kk_cfg')||'{}')}catch(e){return{}}})());
const saveCfg=()=>{try{localStorage.setItem('kk_cfg',JSON.stringify(CFG))}catch(e){}};

/* ---------------- Projekt & Spuren ---------------- */
function newProject(){ return {app:'klangkeller',v:1,name:'Mein Song',bpm:120,swing:0,human:.25,bars:16,meter:{n:4,d:4},tempos:[],loop:false,lr:null,metro:false,countIn:true,pos:0,
  master:defMaster(),masterPreset:0,tracks:[],sel:null,nextId:1,marks:[]}; }
// Soundwand: Gitarre links/rechts doppeln. Die Kopie teilt sich Muster, Akkorde und Ablauf mit dem Original (folgt jeder Änderung).
function linkTwins(){ for(const t of S.tracks) if(t.link){ const o=S.tracks.find(x=>x.id===t.link); if(!o){ delete t.link; continue; } t.patterns=o.patterns; t.arr=o.arr; t.chords=o.chords; t.pick=o.pick; t.cur=o.cur; t.carpet=o.carpet; } }
function wallDouble(tr,silent,n=4){ if(!silent) pushUndo();
  // n=2: links/rechts · n=4: dazu zwei weitere etwas weiter innen und leiser (dichtere Mitte)
  const v0=tr.vol??.8, lay=n===4?[[-.9,.62,0],[.9,.62,1],[-.45,.5,2],[.45,.5,3]]:[[-.85,.8,0],[.85,.8,1]];
  const base=structuredClone(tr); let at=S.tracks.indexOf(tr);
  lay.forEach(([pan,vf,k])=>{ const x=k===0?tr:structuredClone(base); x.pan=pan; x.vol=Math.round(v0*vf*100)/100;
    if(k>0){ x.id=S.nextId++; x.link=tr.id; x.name=(tr.name||'Gitarre')+[' ',' rechts',' innen links',' innen rechts'][k]; x.color=tr.color;
      if(x.fx?.amp){ if(k%2===1){ x.fx.amp.mid=clamp((x.fx.amp.mid??.6)-.08,0,1); x.fx.amp.treble=clamp((x.fx.amp.treble??.6)+.06,0,1); }
        if(k>=2){ x.fx.amp.gain=clamp((x.fx.amp.gain??.8)+.05,0,1); x.fx.mid=(x.fx.mid||0)-1.5; } }
      S.tracks.splice(++at,0,x); } });
  linkTwins();
  if(!silent){ freshGraph(); syncGraph(); renderAll(); toast(n===4?'🎸🎸🎸🎸 Soundwand: vier Gitarren – zwei außen, zwei innen. Alle folgen automatisch der ersten Gitarre.':'🎸🎸 Gedoppelt: links und rechts. Die rechte folgt automatisch der linken.',7000); } }
function unDouble(tr){ pushUndo(); const tw=S.tracks.filter(t=>t.link===tr.id); const f=tw.length>=3?.62:.8; S.tracks=S.tracks.filter(t=>!tw.includes(t)); tr.pan=0; tr.vol=Math.min(1,Math.round((tr.vol??.5)/f*100)/100); freshGraph(); syncGraph(); renderAll(); }
function newTrack(type,role){
  const id=S.nextId++;
  const t={id,type,role:role||({drums:'drums',guitar:'guitar',bass:'bass'}[type]||'vocals'),name:'',color:COLORS[(id-1)%COLORS.length],
    vol:.8,pan:0,mute:false,solo:false,arm:false,fx:null,patterns:[],arr:[],clips:[],cur:0,preset:0};
  t.fx=defFx(t.role);
  if(type==='drums'){t.kit=defKit();t.name='Schlagzeug';}
  if(type==='guitar'){t.chords=[C(4),C(9),C(11),C(2)];t.name='Gitarre';t.strum=1;}
  if(type==='bass'){t.notes=[28,33,35,38,40].map(m=>({midi:m}));t.name='Bass';t.bassTone='pick';t.bassSet='growly';}
  if(type==='guitar') t.gtrSet='emily';
  if(type==='sampler'){t.notes=[60,62,64,65,67,69,71,72].map(m=>({midi:m}));t.name='Sampler';t.instr=Object.keys(INSTR)[0]||null;t.hold='ring';t.octave=0;t.role='sampler';t.fx=defFx('sampler');}
  if(type==='keys'){t.name=KEY_INST[role]?.name.replace(/^\S+ /,'')||'Klavier'; t.inst=KEY_INST[role]?role:'piano'; t.role='keys'; t.fx=defFx('keys'); t.octave=0; t.pedal=t.inst==='piano'; t.organ='rock';
    if(t.inst==='organ'){ t.fx.mod={type:'chorus',depth:.6,mix:.5,rate:'1/8',speed:.55,pos:.5}; t.fx.drive=.15; } if(t.inst==='pad'||t.inst==='strings') t.fx.rev=.25; if(t.inst==='piano') t.fx.rev=.16; }
  if(type==='audio'){t.name=t.role==='acoustic'?'Akustikgitarre':t.role==='guitar'?'Gitarre (Aufnahme)':t.role==='bass'?'Bass (Aufnahme)':'Gesang';}
  for(let i=0;i<NPAT;i++) t.patterns.push({name:'',cells:{}});
  t.arr=new Array(S.bars).fill(null);
  return t;
}
function normalizeProject(){ if(!S.meter) S.meter={n:4,d:4}; if(!S.tempos) S.tempos=[]; if(!S.groups) S.groups=[]; for(const t of S.tracks){ if(t.kit&&t.kit.set==='naked'&&t.kit.tomsPitch===-3&&(t.kit.tom1Pitch==null||t.kit.tom1Pitch===-4)&&(t.kit.hhRing>0||t.dc?.genre==='marky')) Object.assign(t.kit,{tomsPitch:0,tom1Pitch:0,floorPitch:0,floorPunch:0,micRoom:Math.min(t.kit.micRoom??.3,.3)});   // Marky-Kit aus älteren Projekten: Toms in Originalstimmung, weniger Raum
    if(t.fx&&t.fx.bite==null) t.fx.bite=0; if(t.fx&&t.fx.deess==null) t.fx.deess=0; if(t.fx&&!t.fx.mod) t.fx.mod={type:'off',depth:.5,mix:.5,rate:'1/8',speed:.3,pos:.5}; if(t.patterns){ while(t.patterns.length<NPAT) t.patterns.push({name:'',cells:{}}); } if(t.type==='drums'&&!t.extra) t.extra=[]; if(t.arr&&t.arr.length<S.bars) t.arr.push(...new Array(S.bars-t.arr.length).fill(null)); }  linkTwins(); }
const selTrack=()=>S.tracks.find(t=>t.id===S.sel)||null;
const trackById=id=>S.tracks.find(t=>t.id===id);
const armedTrack=()=>S.tracks.find(t=>t.type==='audio'&&t.arm)||null;
function presetList(tr){ if(isSemi(tr)) return PRESETS.semi; if(tr.role==='drummic') return PRESETS.mics; return tr.type==='drums'?PRESETS.drums : tr.type==='sampler'?PRESETS.sampler : tr.type==='keys'?(KEY_INST[tr.inst]?.amp?(tr.inst==='ebass'?PRESETS.bass:PRESETS.guitar):PRESETS.keys) : tr.role==='acoustic'||isAcGtr(tr)?PRESETS.acoustic : tr.role==='guitar'?PRESETS.guitar : tr.role==='bass'?PRESETS.bass : tr.role==='playback'?PRESETS.playback : PRESETS.vocals; }
function presetIdx(tr,start){ const i=presetList(tr).findIndex(p=>p.n.includes(start)); return i<0?0:i; }
function applyPreset(tr,idx){ if(typeof idx==='string') idx=presetIdx(tr,idx);
  const p=presetList(tr)[idx]; if(!p) return;
  const fx=Object.assign(defFx(tr.role),JSON.parse(JSON.stringify(p.fx||{})));
  fx.amp=Object.assign(defAmp(tr.role),p.amp||{});
  if(p.amp) fx.amp.on=true;
  if(tr.type==='sampler'&&!p.amp) fx.amp.on=false;
  if(tr.role==='drummic'&&p.vol!=null) tr.vol=p.vol;
  if(tr.role==='vocals'||tr.role==='playback'||tr.role==='drummic'||tr.role==='acoustic'||(tr.role==='keys'&&!KEY_INST[tr.inst]?.amp)||tr.type==='drums'||(isAcGtr(tr)&&!isSemi(tr))) fx.amp.on=false;
  if(tr.type!=='guitar') fx.double=0;
  if(isAcGtr(tr)&&!isSemi(tr)&&(p.fx?.double==null)) fx.double=0;   // Akustik: nicht automatisch doppeln – das klang verwaschen
  tr.fx=fx; tr.preset=idx; tr.byp={};
  if(tr.type==='drums') tr.kit=Object.assign(defKit(),p.kit||{});
  if(p.bassTone) tr.bassTone=p.bassTone; if(p.bassSet!==undefined) tr.bassSet=p.bassSet||undefined;
  if(tr.type==='guitar') tr.carpet=p.carpet??0.3;
  if(tr.type==='guitar'&&p.gset!==undefined&&!isAcGtr(tr)) tr.gtrSet=p.gset||undefined;   // Preset bringt seine Gitarre mit (z. B. Ramones-Wand = Fender)
}
function setBars(n){ n=clamp(Math.round(n)||1,1,400); S.bars=n; for(const t of S.tracks){ if(t.arr.length<n) t.arr.push(...new Array(n-t.arr.length).fill(null)); else t.arr.length=n; } }

/* Pattern-Zellen aus Text */
function drumCells(p){const c={};for(const[k,s]of Object.entries(p))for(let i=0;i<16&&i<s.length;i++){const v={x:100,X:127,o:45}[s[i]];if(v)c[k+':'+i]=v;}return c;}
function gtrCells(p){const c={};for(let i=0;i<16;i++){const ch=p.r[i];if(!ch||ch==='.')continue;const row=typeof p.c==='number'?p.c:parseInt(p.c[i],16);c[row+':'+i]=ch;}return c;}
function bassRowForPc(b,pc){let i=b.notes.findIndex(n=>n.midi%12===pc&&n.midi<40);if(i<0)i=b.notes.findIndex(n=>n.midi%12===pc);if(i<0){b.notes.push({midi:28+((pc-4+12)%12)});i=b.notes.length-1;}return i;}
function bassFromGuitar(b,g,pat,R){
  const cells={},evs=[];
  for(let i=0;i<16;i++)for(let r=0;r<g.chords.length;r++){const c=pat.cells[r+':'+i];if(c){evs.push({i,r,c});break;}}
  if(!evs.length) return {name:'',cells};
  if(R==='follow'||evs.length<=4){ for(const e of evs) cells[(e.c==='s'?0:bassRowForPc(b,g.chords[e.r].root))+':'+e.i]= (e.c==='x'||e.c==='X')?'g':e.c==='s'?'s':'o'; }
  else for(let i=0;i<16;i++){ if(!R[i]||R[i]==='.')continue; let ev=evs[0]; for(const e of evs) if(e.i<=i) ev=e; if(ev.c==='s')continue; cells[bassRowForPc(b,g.chords[ev.r].root)+':'+i]=R[i]; }
  return {name:'',cells};
}
function buildFromTemplate(T){
  S=newProject(); S.name=T.n; S.bpm=T.bpm; S.swing=T.swing; S.human=T.human;
  S.bars=T.song.reduce((a,s)=>a+s[1],0);
  const d=newTrack('drums'), g=newTrack('guitar'), b=newTrack('bass');
  applyPreset(d,T.kitP); applyPreset(g,T.gtrP); applyPreset(b,T.bassP);
  T.drums.forEach((p,i)=>d.patterns[i]={name:'',cells:drumCells(p)});
  g.chords=T.chords.map(c=>({...c}));
  T.gtr.forEach((p,i)=>g.patterns[i]={name:'',cells:gtrCells(p)});
  if(T.bassPats){ b.notes=T.bassNotes.map(m=>({midi:m}));
    T.bassPats.forEach((p,i)=>{const c={};for(let k=0;k<16;k++){const ch=p.r[k];if(!ch||ch==='.')continue;const n=/\d/.test(p.n[k]||'')?+p.n[k]:+p.n[0];c[n+':'+k]=ch;}b.patterns[i]={name:'',cells:c};});
  } else { b.notes=[]; T.gtr.forEach((_,i)=>b.patterns[i]=bassFromGuitar(b,g,g.patterns[i],T.bassR)); b.notes.sort((x,y)=>0); }
  const pick=(v,k)=>v==null?null:Array.isArray(v)?v[k%v.length]:v;
  let bar=0; S.marks=[];
  for(const [name,n,dd,gg] of T.song){
    S.marks.push({bar,name});
    for(let k=0;k<n;k++){ d.arr[bar+k]=pick(dd,k); g.arr[bar+k]=pick(gg,k); b.arr[bar+k]=pick(gg,k);
      for(const [tr,v] of [[d,pick(dd,k)],[g,pick(gg,k)]]) if(v!=null&&!tr.patterns[v].name) tr.patterns[v].name=name; }
    bar+=n;
  }
  b.patterns.forEach((p,i)=>p.name=g.patterns[i].name);
  [d.vol,g.vol,b.vol]=T.vols||[.8,.95,.62];
  S.master=Object.assign(defMaster(),PRESETS.master[T.masterP].m); S.masterPreset=T.masterP;
  if(T.match){ S.master.match=T.match.slice(); S.master.refName='Vorlage „'+T.n+'“ (an Referenz-Songs angeglichen)'; S.master.loud=T.mloud; S.master.glue=T.mglue; S.master.low=0; S.master.high=0; }
  S.tracks=[d,g,b]; S.sel=d.id;
}

/* ---------------- Rückgängig ---------------- */
const U={stack:[],redo:[]};
const ser=()=>JSON.stringify(S);
function pushUndo(snap){ U.stack.push(snap||ser()); if(U.stack.length>100)U.stack.shift(); U.redo.length=0; }
function mut(fn){ pushUndo(); fn(); }
function restore(json){ const pos=S.pos; S=JSON.parse(json); S.pos=pos; normalizeProject(); syncGraph(); renderAll(); }
function undo(){ if(!U.stack.length) return toast('Nichts mehr rückgängig zu machen. Weiter geht\'s nicht, Digga.'); U.redo.push(ser()); restore(U.stack.pop()); }
function redo(){ if(!U.redo.length) return; U.stack.push(ser()); restore(U.redo.pop()); }

/* ============================================================
   Audio: Start, Wiedergabe, Eingang, Aufnahme
   ============================================================ */
const Live={ac:null,G:null,playing:false,t0:0,pos0:0,startPos:0,next:0,timer:null,mode:'song',ptrack:null,ppat:0};
let audioReady=null;
function ensureAudio(){
  if(!audioReady) audioReady=(async()=>{ const ac=new AudioContext({latencyHint:'interactive'}); Live.ac=ac; Live.dest=await makeSafeOut(ac); await loadKit(ac); await loadUserKits(ac); Live.G=buildGraph(ac,Live.dest); })();
  return audioReady.then(()=>{ if(Live.ac.state!=='running') return Live.ac.resume().catch(()=>{}); });
}

/* ---------- Schutz am Ausgang: fängt kaputte Werte (NaN/∞, riesige Pegel) ab, bevor sie die Boxen
   oder die Audio-Ausgabe lahmlegen. Meldet sich einmal und baut den Klangweg danach neu auf. ---------- */
const SAFE_SRC=`class KKSafe extends AudioWorkletProcessor{ constructor(){ super(); this.bad=0; this.sent=0; }
  process(inp,out){ const i=inp[0], o=out[0]; if(!i||!i.length){ for(const c of o) c.fill(0); return true; } let bad=0;
    for(let c=0;c<o.length;c++){ const a=i[Math.min(c,i.length-1)], b=o[c]; for(let k=0;k<b.length;k++){ const v=a[k]; if(v>-4&&v<4) b[k]=v; else { b[k]=0; bad++; } } }
    if(bad){ this.bad+=bad; if(!this.sent||currentFrame-this.sent>sampleRate*2){ this.sent=currentFrame||1; this.port.postMessage(this.bad); } } return true; } }
registerProcessor('kk-safe',KKSafe);`;
async function makeSafeOut(ac){ try{ const url=URL.createObjectURL(new Blob([SAFE_SRC],{type:'application/javascript'})); await ac.audioWorklet.addModule(url);
    const n=new AudioWorkletNode(ac,'kk-safe',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2]}); n.connect(ac.destination);
    n.port.onmessage=()=>{ if(Live.safeWarned&&Date.now()-Live.safeWarned<8000) return; Live.safeWarned=Date.now(); console.warn('Ausgangs-Schutz: kaputte Werte abgefangen');
      toast('🛡 Ein kaputtes Signal wurde abgefangen und stummgeschaltet, bevor es die Ausgabe lahmlegt. Die Wiedergabe wird neu aufgebaut. Falls eine Spur nur Krach macht: Spur stumm schalten oder neu trennen.',9000);
      if(Live.playing){ const p=curPos(); halt(); setTimeout(()=>{ freshGraph(); },50); } else freshGraph(); };
    return n; }catch(e){ console.warn('Ausgangs-Schutz nicht verfügbar',e); return ac.destination; } }
/* Ton neu starten: falls die Ausgabe hängt (z. B. nach Gerätewechsel oder einem kaputten Signal) */
async function resetAudio(){ if(Live.playing) halt(); const old=Live.ac; busy(true,'Starte den Ton neu…');
  try{ try{ await old.close(); }catch(e){} audioReady=null; Live.ac=null; Live.G=null; Live.dest=null; await ensureAudio(); freshGraph(); renderAll(); toast('🔊 Ton neu gestartet.'); } finally{ busy(false); } }
function syncGraph(){
  if(!Live.G) return; const G=Live.G;
  for(const id of Object.keys(G.tracks)) if(!trackById(+id)){ try{G.tracks[id].pan.disconnect();G.tracks[id].fader.disconnect();}catch(e){} delete G.tracks[id]; }
  for(const tr of S.tracks){ if(!G.tracks[tr.id]) buildTrack(G,tr); else applyTrack(G,tr); }
  applyMaster(G); reconnectInput();
}
function applyLive(tr){ if(!Live.G) return; if(tr) applyTrack(Live.G,tr); else { for(const t of S.tracks) applyTrack(Live.G,t); applyMaster(Live.G);} }
function freshGraph(){
  const ac=Live.ac, old=Live.G;
  old.out.gain.cancelScheduledValues(ac.currentTime); old.out.gain.setTargetAtTime(0,ac.currentTime,0.008);
  setTimeout(()=>disposeGraph(old),400);
  Live.G=buildGraph(ac,Live.dest||ac.destination); reconnectInput();
}
const curPos=()=>{ if(!Live.playing) return S.pos; const now=Live.ac.currentTime, D=Live.disp;
  if(D&&now<D.until) return D.pos0+(now-D.t0); return Live.pos0+(now-Live.t0); };
// Nahtlose Schleife: am Loop-Ende wird NICHT neu gestartet (das baute jedes Mal alle Klangwege neu → Aussetzer),
// sondern die Zeitrechnung springt sample-genau zurück an den Loop-Anfang.
function loopWrap(LR,tpb,ktime){
  const G=Live.G, wrapT=Live.t0+(ktime(LR.b*tpb)-Live.pos0), from=barToTime(LR.a);
  Live.disp={t0:Live.t0,pos0:Live.pos0,until:wrapT}; Live.t0=wrapT; Live.pos0=from; Live.next=Math.ceil(timeToTick(from)-1e-7);
  for(const src of G.clipSrc||[]){ try{ src.stop(wrapT); }catch(e){} }
  for(const vl of Object.values(G.voices)) if(Array.isArray(vl)) cutVoices(vl,wrapT,0.006);
  for(const tr of S.tracks) if(tr.type==='audio') for(const c of tr.clips) scheduleClip(G,tr,c,wrapT,from);
  scheduleAuto(G,wrapT,from,wrapT);
}
async function play(from,mode='song'){
  await ensureAudio();
  if(Live.playing) halt(true); else freshGraph();
  const ac=Live.ac, when=ac.currentTime+0.08;
  if(mode==='preview') for(const t of Live.ptracks) buildTrack(Live.G,t);
  Object.assign(Live,{playing:true,t0:when,pos0:from,mode,disp:null});
  if(mode==='song'){ Live.startPos=Math.max(0,from);
    for(const tr of S.tracks) if(tr.type==='audio') for(const c of tr.clips) scheduleClip(Live.G,tr,c,when,from);
    scheduleAuto(Live.G,when,Math.max(0,from)); if(Live.ab==='B'&&REF.buf){ Live.G.abG.gain.value=0; refStart(when,Math.max(0,from)); } }
  else { Live.ptrack=selTrack(); Live.ppat=Live.ptrack?Live.ptrack.cur:0; }
  Live.next=Math.ceil(timeToTick(from)-1e-7);
  clearInterval(Live.timer); Live.timer=setInterval(tick,25); tick(); updateTransport();
}
function halt(skipFresh){ clearInterval(Live.timer); refStop(); Live.playing=false; if(Live.ac&&!skipFresh) freshGraph(); else if(Live.ac) freshGraph(); updateTransport(); }
function tick(){
  const ac=Live.ac, hz=ac.currentTime+0.16, tpb=TPB(), total=S.bars*tpb;
  const ktime=k=>(Live.mode==='song'?tickTime(k):k/tpb*barLenAt(0));
  for(let guard=0;guard<1536;guard++){
    const s=Live.next, tt=Live.t0+(ktime(s)-Live.pos0); if(tt>hz) break;
    if(Live.mode==='pattern'){ if(Live.ptrack){ const L=patLen(Live.ptrack.patterns[Live.ptrack.cur])*tpb; scheduleStep(Live.G,((s%L)+L)%L,tt,Live.ptrack,Live.ptrack.cur); } metro(s,tt,true); }
    else if(Live.mode==='preview'){ const L=Live.plen*tpb; if(s>=0) scheduleStep(Live.G,((s%L)+L)%L,tt,null,null,Live.ptracks); }
    else { if(s>=total&&!rec.on) break; const LRg=loopRange(); if(LRg&&!rec.on&&s>=LRg.b*tpb){ if(Live.ab==='B') break; loopWrap(LRg,tpb,ktime); continue; } if(s>=0) scheduleStep(Live.G,s,tt); metro(s,tt,false); }
    Live.next++;
  }
}
function metro(s,tt,pat){
  const tpb=TPB(), p=((s%tpb)+tpb)%tpb; if(p%beatT()) return;
  if(!(S.metro||s<0)) return;
  const ac=Live.ac, one=p===0, vol=(CFG.clickVol??.8)*(one?1:.75);
  // gut hörbarer Holzblock-Klick: zwei Sinus-Töne + kurzer Knack, auch über laute Becken hinweg
  const g=ac.createGain(); g.connect(ac.destination);
  for(const [f,a] of [[one?2000:1500,1],[one?1000:750,.6]]){ const o=ac.createOscillator(), og=ac.createGain(); o.type='sine'; o.frequency.value=f;
    og.gain.setValueAtTime(0,tt); og.gain.linearRampToValueAtTime(vol*a,tt+.001); og.gain.exponentialRampToValueAtTime(.0005,tt+.07); o.connect(og); og.connect(g); o.start(tt); o.stop(tt+.08); }
  if(!METRO_NOISE){ METRO_NOISE=ac.createBuffer(1,Math.floor(ac.sampleRate*.006),ac.sampleRate); const d=METRO_NOISE.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length); }
  const n=ac.createBufferSource(), ng=ac.createGain(); n.buffer=METRO_NOISE; ng.gain.value=vol*.5; n.connect(ng); ng.connect(g); n.start(tt);
  const delay=Math.max(0,(tt-ac.currentTime)*1000); setTimeout(()=>{ const bt=$('#metroBtn'); if(!bt) return; bt.classList.add('beat'); setTimeout(()=>bt.classList.remove('beat'),90); },delay);
}
let METRO_NOISE=null;
async function togglePlay(){ if(Live.playing){ const p=curPos(); if(rec.on) stopRec(); const m=Live.mode; halt(); if(m==='song') S.pos=Math.max(0,p); } else await play(S.pos,'song'); }
function stopAll(){ const was=Live.playing&&Live.mode==='song'; if(rec.on) stopRec(); if(Live.playing) halt(); S.pos=was?Live.startPos:0; updateTransport(); }
async function togglePatternPlay(){ if(Live.playing&&Live.mode==='pattern'){ halt(); return; } await play(0,'pattern'); }
function previewBassNote(tr){ ensureAudio().then(()=>{ const G=Live.G; if(!G.tracks[tr.id]) buildTrack(G,tr); const t=Live.ac.currentTime+0.02; playBass(G,tr,'o',0,t,100); setTimeout(()=>cutVoices(G.voices[tr.id]||[],Live.ac.currentTime,0.1),900); }); }
function previewDrum(tr,id){ ensureAudio().then(()=>{ if(!Live.G.tracks[tr.id]) buildTrack(Live.G,tr); playDrum(Live.G,tr,id,105,Live.ac.currentTime+0.01); }); }
function previewGuitar(tr,row){ ensureAudio().then(()=>{ const G=Live.G; if(!G.tracks[tr.id]) buildTrack(G,tr); playGuitar(G,tr,'d',row,Live.ac.currentTime+0.01); setTimeout(()=>cutVoices(G.voices[tr.id]||[],Live.ac.currentTime,0.1),1200); }); }
function previewBass(tr,row){ ensureAudio().then(()=>{ const G=Live.G; if(!G.tracks[tr.id]) buildTrack(G,tr); playBass(G,tr,'o',row,Live.ac.currentTime+0.01); setTimeout(()=>cutVoices(G.voices[tr.id]||[],Live.ac.currentTime,0.1),1000); }); }

/* --- Eingang --- */
const IN={stream:null,src:null,split:null,gain:null,an:null,recNode:null};
async function openInput(){
  await ensureAudio(); if(IN.stream) return true;
  try{
    IN.stream=await navigator.mediaDevices.getUserMedia({audio:{deviceId:CFG.device?{exact:CFG.device}:undefined,echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:{ideal:2}}});
  }catch(e){ toast('Kein Zugriff auf den Audio-Eingang ('+e.name+'). Ist was angeschlossen?'); return false; }
  const ac=Live.ac; IN.src=ac.createMediaStreamSource(IN.stream); IN.split=ac.createChannelSplitter(2); IN.src.connect(IN.split);
  IN.gain=ac.createGain(); IN.an=ac.createAnalyser(); IN.an.fftSize=1024; routeChannel(); reconnectInput();
  if(IN.recNode){ try{IN.recNode.disconnect()}catch(e){} IN.src.connect(IN.recNode); }
  return true;
}
function closeInput(){ if(IN.stream) IN.stream.getTracks().forEach(t=>t.stop()); try{IN.src&&IN.src.disconnect();IN.gain&&IN.gain.disconnect();}catch(e){} IN.stream=IN.src=IN.split=IN.gain=IN.an=null; }
function routeChannel(){ if(!IN.split) return; try{IN.split.disconnect()}catch(e){}
  if(CFG.channel!=='R') IN.split.connect(IN.gain,0); if(CFG.channel!=='L') IN.split.connect(IN.gain,1);
  IN.gain.gain.value=CFG.gain*(CFG.channel==='mix'?.5:1); }
function reconnectInput(){ if(!IN.gain||!Live.G) return; try{IN.gain.disconnect()}catch(e){} IN.gain.connect(IN.an);
  const tr=armedTrack(); if(tr&&CFG.monitor&&Live.G.tracks[tr.id]) IN.gain.connect(Live.G.tracks[tr.id].in1); }
const autoLatency=()=>Live.ac?Math.round(((Live.ac.baseLatency||.01)+(Live.ac.outputLatency||.02))*1000*2+5):40;

/* --- Aufnahme (verlustfrei über AudioWorklet) --- */
const REC_CODE=`class R extends AudioWorkletProcessor{constructor(){super();this.on=false;this.port.onmessage=e=>{if(e.data==='start'){this.on=true;this.first=true;}else if(e.data==='stop'){this.on=false;this.port.postMessage({done:true});}}}
process(i){const x=i[0];if(this.on&&x&&x.length){if(this.first){this.first=false;this.port.postMessage({t:currentTime});}this.port.postMessage({l:x[0].slice(0),r:(x[1]||x[0]).slice(0)});}return true;}}
registerProcessor('kk-rec',R);`;
let rec={on:false};
function makeSPRecorder(ac){ // Ersatz, falls AudioWorklet nicht geht
  const sp=ac.createScriptProcessor(4096,2,2); let on=false,first=false;
  const port={onmessage:null,postMessage(m){ if(m==='start'){on=true;first=true;} else if(m==='stop'){on=false; port.onmessage&&port.onmessage({data:{done:true}});} }};
  sp.onaudioprocess=ev=>{ if(!on||!port.onmessage) return; const i=ev.inputBuffer;
    if(first){first=false; port.onmessage({data:{t:ev.playbackTime-i.duration}});}
    port.onmessage({data:{l:i.getChannelData(0).slice(0),r:(i.numberOfChannels>1?i.getChannelData(1):i.getChannelData(0)).slice(0)}}); };
  sp.port=port; return sp;
}
async function recReady(){
  if(IN.recNode) return; const ac=Live.ac;
  try{
    const url=URL.createObjectURL(new Blob([REC_CODE],{type:'application/javascript'}));
    await ac.audioWorklet.addModule(url);
    IN.recNode=new AudioWorkletNode(ac,'kk-rec',{numberOfInputs:1,numberOfOutputs:1,channelCount:2,channelCountMode:'explicit'});
  }catch(e){ console.warn('Worklet nicht verfügbar, nutze Ersatz',e); IN.recNode=makeSPRecorder(ac); }
  IN.src.connect(IN.recNode); const z=ac.createGain(); z.gain.value=0; IN.recNode.connect(z); z.connect(ac.destination);
  IN.recNode.port.onmessage=e=>{const d=e.data; if(d.t!=null) rec.t=d.t; else if(d.l){rec.L.push(d.l);rec.R.push(d.r);} else if(d.done) finishRec();};
}
async function toggleRec(){
  if(rec.on){ stopRec(); if(Live.playing) halt(); S.pos=Live.startPos; updateTransport(); return; }
  await ensureAudio();
  let tr=armedTrack();
  if(!tr){ const sel=selTrack();
    if(sel&&sel.type==='audio'){ tr=sel; tr.arm=true; }
    else { mut(()=>{ tr=newTrack('audio',CFG.kind==='mic'?'vocals':'guitar'); applyPreset(tr,0); tr.arm=true; S.tracks.push(tr); S.sel=tr.id; }); toast('Neue Aufnahme-Spur angelegt und scharf geschaltet 🎤'); }
    syncGraph(); renderAll();
  }
  if(!await openInput()) return;
  try{ await recReady(); }catch(e){ toast('Aufnahme konnte nicht starten: '+e.message); return; }
  const LR=loopRange(), punch=S.punch&&LR?{a:barToTime(LR.a),b:barToTime(LR.b)}:null;
  if(S.punch&&!LR) toast('⤓ Punch ist an, aber kein Bereich gewählt – oben im Lineal einen Bereich ziehen. Es wird normal aufgenommen.',6000);
  const st0=punch?Math.max(0,punch.a-barLenAt(LR.a)*(CFG.preroll??2)):S.pos;
  const from=punch?st0-(S.countIn&&st0<=0?barLenAt(0):0):(S.countIn?S.pos-barLenAt(timeToBar(Math.max(0,S.pos))):S.pos);
  rec={on:true,track:tr.id,L:[],R:[],t:null,punch};
  await play(from,'song'); rec.t0=Live.t0; rec.pos0=Live.pos0;
  IN.recNode.port.postMessage('start'); updateTransport();
}
function stopRec(){ if(!rec.on) return; rec.on=false; IN.recNode.port.postMessage('stop'); updateTransport(); }
function finishRec(){
  const r=rec; if(!r.L||!r.L.length||r.t==null) return;
  const ac=Live.ac, n=r.L.reduce((a,b)=>a+b.length,0); if(n<ac.sampleRate*0.1) return;
  const buf=ac.createBuffer(1,n,ac.sampleRate), out=buf.getChannelData(0); let o=0;
  for(let i=0;i<r.L.length;i++){ const a=r.L[i],b=r.R[i]; for(let j=0;j<a.length;j++) out[o+j]=CFG.channel==='R'?b[j]:CFG.channel==='mix'?(a[j]+b[j])*.5:a[j]; o+=a.length; }
  const lat=(CFG.latency??autoLatency())/1000;
  let start=r.pos0+(r.t-r.t0)-lat, offset=0; if(start<0){offset=-start;start=0;}
  const dur=buf.duration-offset; if(dur<=0.1) return;
  let D=dur; const P=r.punch;
  if(P){ if(start<P.a){ offset+=P.a-start; D-=P.a-start; start=P.a; } D=Math.min(D,P.b-start); if(D<=0.05) return toast('Im Punch-Bereich wurde nichts aufgenommen.'); }
  const id=addBuf(buf); let takeInfo='';
  mut(()=>{ const t=trackById(r.track); if(!t) return; const nc={id:uid(),bufId:id,start,offset,dur:D,gain:CFG.gain*(CFG.channel==='mix'?.5:1),name:'Aufnahme '+(t.clips.filter(c=>!c.mute).length+1),fadeIn:P?.012:0,fadeOut:P?.012:0};
    const n=addTakeClip(t,nc); if(n>1) takeInfo=` Das ist Take ${n} – die alten Takes sind aufgehoben (🎙 am Clip).`; });
  renderTracks(); if(UI.tab==='editor') renderPanel(); toast((P?'⤓ Punch-Aufnahme eingefügt ✔':'Aufnahme im Kasten ✔ – „Ich hab fertig!“')+takeInfo,7000);
}

/* ---------- Takes: neue Aufnahme über alte = neuer Take, alte bleiben (stumm) erhalten ---------- */
function addTakeClip(t,nc){ const a=nc.start, b=nc.start+nc.dur, out=[]; let group=null;
  for(const c of t.clips){ const ca=c.start, cb=c.start+c.dur; if(c.mute||cb<=a+0.02||ca>=b-0.02){ out.push(c); continue; }
    // Teile vor und nach dem neuen Bereich bleiben hörbar, die Mitte wird zum alten Take
    if(ca<a){ out.push({...c,id:uid(),dur:a-ca,fadeOut:.012,take:undefined}); }
    const ms=Math.max(ca,a), me=Math.min(cb,b), mid={...c,id:c.id,start:ms,offset:c.offset+(ms-ca),dur:me-ms,mute:true,fadeIn:.012,fadeOut:.012};
    if(c.take&&Math.abs(ca-a)<.05&&Math.abs(cb-b)<.05) group=c.take; mid.take=c.take&&Math.abs(ca-a)<.05&&Math.abs(cb-b)<.05?c.take:null; out.push(mid);
    if(cb>b){ out.push({...c,id:uid(),start:b,offset:c.offset+(b-ca),dur:cb-b,fadeIn:.012,take:undefined}); } }
  group=group||('t'+Date.now().toString(36));
  for(const c of out) if(c.mute&&!c.take) c.take=group;
  // alte stumme Takes, die genau diesen Bereich abdecken, gehören zur Gruppe
  for(const c of out) if(c.mute&&c.take!==group&&Math.abs(c.start-a)<.05&&Math.abs(c.start+c.dur-b)<.05) c.take=group;
  nc.take=group; out.push(nc); t.clips=out; const n=out.filter(c=>c.take===group).length; if(n<2) nc.take=undefined; return n; }
function chooseTake(tr,group,id){ mut(()=>{ for(const c of tr.clips) if(c.take===group) c.mute=c.id!==id; }); UI.selClip=id; if(Live.playing){ const p=curPos(); halt(); setPos(p); play(p); } renderTracks(); toast('🎙 Take gewechselt.'); }
function takeMenuItems(tr,c){ if(!c.take) return []; const g=tr.clips.filter(x=>x.take===c.take); if(g.length<2) return [];
  return [...g.map((x,i)=>[(x.mute?'○':'●')+' Take '+(i+1)+(x.mute?'':' (aktiv)'),()=>chooseTake(tr,c.take,x.id)]),['🗑 Andere Takes löschen (nur diesen behalten)',()=>{ mut(()=>{ tr.clips=tr.clips.filter(x=>x.take!==c.take||x.id===c.id); c.take=undefined; }); renderTracks(); toast('Nur noch der aktive Take ist da.'); }]]; }
function addBuf(buf){ cleanBuf(buf); const id='b'+(bufSeq++); BUF.set(id,buf); return id; }

/* ---------------- Audio-Import ---------------- */


/* ---------- Schlagzeug-Aufbau (gilt für alle Kits) ---------- */
const MY_SET_DEFAULT=['kick','snare','hhc','hhs','hho','hhp','tom1','tomf','crash','crash2','ride','bell'];
function drumLayout(){ return Array.isArray(CFG.drumSet)&&CFG.drumSet.length?new Set(CFG.drumSet):null; }
function drumRowsShown(pat){ const L=drumLayout(); if(!L) return new Set(DRUM_ROWS.map(r=>r.id));
  const S2=new Set(L); if(pat) for(const k of Object.keys(pat.cells)){ const id=k.split(':')[0]; if(DRUM_MAP[id]) S2.add(id); } return S2; }   // was im Pattern steht, bleibt sichtbar
/* Teile, die es im eigenen Set nicht gibt, auf vorhandene umlegen */
const DRUM_SUBST={tom2:['tom1','tomf'],splash:['crash2','crash'],crash2:['crash'],bell:['ride'],ride:['crash2','hho'],hhs:['hho','hhc'],hhp:['hhc'],rim:['snare'],side:['rim','snare'],clap:['snare'],cow:['bell','ride'],tom1:['tom2','tomf'],tomf:['tom2','tom1']};
function mapToLayout(cells,off){ const L=drumLayout(); if(!L) return; for(const k of Object.keys(cells)){ const i=k.lastIndexOf(':'), id=k.slice(0,i), st=k.slice(i+1); if(L.has(id)||id.startsWith('x_')) continue;
    const to=(DRUM_SUBST[id]||[]).find(x=>L.has(x)); const v=cells[k], o=off&&off[k]; delete cells[k]; if(off) delete off[k];
    if(to){ const nk=to+':'+st; if(cells[nk]==null||cells[nk]<v){ cells[nk]=v; if(off&&o) off[nk]=o; } } } }
function openDrumLayout(){ const cur=drumLayout()||new Set(DRUM_ROWS.map(r=>r.id));
  openModal(`<h1>Mein <b>Schlagzeug-Aufbau</b></h1><p class="pdesc">Hak an, was dein Schlagzeug hat. Gilt für jedes Kit: Im Editor erscheinen nur diese Zeilen, und der Drumcomputer spielt nur darauf (z. B. werden Fills für drei Toms auf deine zwei Toms verteilt). „Links“ und „rechts“ ist aus Sicht des Drummers.</p>
  <div id="dlL" style="columns:2;margin:10px 0"></div><div class="tool"><button id="dlMine">Mein Set: Bassdrum, Snare, Hi-Hat, Hängetom, Standtom, Crash links & rechts, Ride</button><button id="dlMarky">Marky-Ramone-Set (2 Toms, Crash links/rechts, Ride)</button><button id="dlAll">Alles</button><button class="primary" id="dlOk">Übernehmen</button></div>`);
  const L=$('#dlL'); for(const r of DRUM_ROWS){ const l=el('label','',`<input type="checkbox" data-id="${r.id}"${cur.has(r.id)?' checked':''}> ${r.n}`); l.style.display='block'; L.appendChild(l); }
  const set=ids=>L.querySelectorAll('input').forEach(i=>i.checked=ids.includes(i.dataset.id));
  $('#dlMine').onclick=()=>set(MY_SET_DEFAULT); $('#dlMarky').onclick=()=>set(['kick','snare','hhc','hhs','hho','hhp','tom1','tomf','crash','crash2','ride','bell']); $('#dlAll').onclick=()=>set(DRUM_ROWS.map(r=>r.id));
  $('#dlOk').onclick=()=>{ const ids=[...L.querySelectorAll('input')].filter(i=>i.checked).map(i=>i.dataset.id); CFG.drumSet=ids.length===DRUM_ROWS.length?null:ids; saveCfg(); closeModal();
    for(const t of S.tracks) if(t.type==='drums'&&t.dc&&t.dc.on){ mut(()=>dcGenerate(t)); } renderAll(); toast('🥁 Aufbau gespeichert'+(CFG.drumSet?': '+ids.length+' Teile.':' (alles).')); }; }

/* Gate: leise Stellen (Rauschen, Brummen, Atmen zwischen Tönen) weich stummschalten */
function clipGate(){ const f=findClip(UI.selClip); if(!f) return; const b=BUF.get(f.c.bufId), sr=b.sampleRate, n=b.length, W=Math.round(sr*0.01);
  const env=new Float32Array(Math.ceil(n/W)); for(let w=0;w<env.length;w++){ let e=0; for(let c=0;c<b.numberOfChannels;c++){ const d=b.getChannelData(c); for(let i=w*W;i<Math.min(n,(w+1)*W);i++) e+=d[i]*d[i]; } env[w]=10*Math.log10(e/(W*b.numberOfChannels)+1e-12); }
  const sorted=Array.from(env).sort((a,b)=>a-b), floor=sorted[Math.floor(sorted.length*0.1)], top=sorted[Math.floor(sorted.length*0.95)];
  if(top-floor<12) return toast('Hier ist kaum Unterschied zwischen Tönen und Pausen – da gibt es nichts zu entfernen.',6000);
  const thr=floor+Math.min(14,(top-floor)*0.35);
  const out=Live.ac.createBuffer(b.numberOfChannels,n,sr), att=Math.exp(-1/(sr*0.002)), rel=Math.exp(-1/(sr*0.09)); let g=0, hold=0, removed=0;
  const tgtAt=i=>{ const w=Math.floor(i/W); return env[w]>thr?1:0; };
  const G=new Float32Array(n); for(let i=0;i<n;i++){ let t=tgtAt(i); if(t) hold=Math.round(sr*0.06); else if(hold>0){ hold--; t=1; } g=t>g?t+(g-t)*att:t+(g-t)*rel; G[i]=g; if(g<0.1) removed++; }
  for(let c=0;c<b.numberOfChannels;c++){ const d=b.getChannelData(c), o=out.getChannelData(c); for(let i=0;i<n;i++) o[i]=d[i]*(0.03+0.97*G[i]); }
  const id=addBuf(out); mut(()=>{ f.c.bufId=id; }); peakCache.delete(id); renderTracks(); toast(`🚪 Gate: ${Math.round(removed/n*100)} % der Zeit war Rauschen und ist jetzt still. Rückgängig mit Strg+Z.`,7000); }
/* Sound-Pakete (.kkd Kits, .kkm KI-Modell) installieren – per Menü oder einfach ins Fenster ziehen */
async function installPackages(files){ let n=0;
  for(const f of files){ const ext=f.name.split('.').pop().toLowerCase();
    try{ if(ext==='kkd'){ busy(true,'Installiere „'+f.name+'“…'); await ensureAudio(); const buf=await f.arrayBuffer(); const hdr=await installKkd(Live.ac,buf,true);
        await idbPut({id:hdr.id,name:hdr.name,license:hdr.license,source:hdr.source,kkd:buf}); n++; toast('🥁 „'+hdr.name+'“ installiert! Zu finden bei Schlagzeug → 🔊 Sound & Effekte → Drum-Kit.',8000); }
      else if(ext==='kkm'){ busy(true,'Installiere das KI-Modell…'); await sepInstallFile(f); n++; toast('🎛 KI-Modell installiert – Songs aufteilen geht jetzt offline.',7000); } }
    catch(e){ toast('„'+f.name+'“ konnte nicht installiert werden: '+e.message,8000); } finally{ busy(false); } }
  if(n) renderPanel(); return n; }
function pickPackages(){ const i=el('input'); i.type='file'; i.accept='.kkd,.kkm'; i.multiple=true; i.onchange=()=>installPackages([...i.files]); i.click(); }
// Dateinamen von Mehrspur-Aufnahmen verstehen: welches Instrument, welches Mikro, links/rechts
function classifyStem(name){ const n=' '+name.toLowerCase().replace(/\.[^.]+$/,'').replace(/[_\-.()\[\]]+/g,' ')+' ';
  const side=/ (l|left|links|li) /.test(n)?-1:/ (r|right|rechts|re) /.test(n)?1:0, num=(n.match(/(\d+)/)||[])[1];
  const has=re=>re.test(n);
  if(has(/kick|bass ?drum| bd |kik|bassdr/)) return {cat:'drums',part:has(/ out|aussen|außen|sub/)?'kickout':'kick',side};
  if(has(/snare| sn | sd |kleine trommel/)) return {cat:'drums',part:has(/bot|btm|bottom|unten|under|teppich/)?'snarebot':'snare',side};
  if(has(/floor|stand ?tom| ft |tom ?3|tom 16|bodentom/)) return {cat:'drums',part:'floor',side};
  if(has(/tom|rack|hänge|haenge/)) return {cat:'drums',part:'tom',side,num};
  if(has(/hi ?hat| hh |hat /)) return {cat:'drums',part:'hh',side};
  if(has(/ride/)) return {cat:'drums',part:'ride',side};
  if(has(/crash|cym|becken|china|splash/)) return {cat:'drums',part:'cym',side};
  if(has(/ oh |overhead|over head/)) return {cat:'drums',part:'oh',side};
  if(has(/room|raum|amb|ambien/)) return {cat:'drums',part:'room',side};
  if(has(/drum|schlagzeug/)) return {cat:'drums',part:'oh',side};
  if(has(/bass| di /)) return {cat:'bass',side};
  if(has(/git|gtr|guit|klampfe/)) return {cat:'guitar',side,lead:has(/solo|lead/)};
  if(has(/vox|vocal|gesang|stimme|sing|lead|back|bv |chor|choir|harm|voc/)) return {cat:'vocals',side,back:has(/back| bv |chor|choir|harm|double|dbl/)};
  return {cat:'other',side}; }
// Mehrere Aufnahmen auf einmal: passende Spurart, Start-Einstellungen, Panorama und Gruppen automatisch
function arrangeStems(items){ const gid={}; const grp=(cat,name)=>{ if(gid[cat]) return gid[cat]; let g=S.groups.find(x=>x.name===name); if(!g){ g={id:'g'+Date.now().toString(36)+cat,name,vol:1}; S.groups.push(g); } return gid[cat]=g.id; };
  const cnt=c=>items.filter(i=>i.k.cat===c).length;
  const toms=items.filter(i=>i.k.part==='tom').sort((a,b)=>(+a.k.num||0)-(+b.k.num||0));
  let gi=0, bi=0;
  for(const it of items){ const k=it.k, tr=it.tr;
    if(k.cat==='drums'){ tr.role='drummic'; tr.fx=defFx('drummic'); const idx=PRESETS.mics.findIndex(p=>p.part===k.part); applyPreset(tr,idx<0?PRESETS.mics.length-2:idx);
      // Panorama aus Publikumssicht: Hi-Hat links, Standtom rechts
      const P={kick:0,kickout:0,snare:0,snarebot:0,hh:-.35,ride:.35,cym:0,floor:.4};
      tr.pan=k.part==='tom'?(toms.length>1?-.25+toms.indexOf(it)*(.35/(toms.length-1||1)):-.15):k.part==='oh'||k.part==='room'||k.part==='cym'?(k.side?k.side*(k.part==='room'?.7:.9):0):(P[k.part]??0);
      if(cnt('drums')>=2) tr.group=grp('drums','Schlagzeug'); }
    else if(k.cat==='guitar'){ const n=cnt('guitar'); applyPreset(tr,Math.max(0,PRESETS.guitar.findIndex(p=>/clean/i.test(p.n)))); tr.fx.amp.on=false; tr.fx.double=0; tr.fx.lpf=20000;   /* Aufnahme ist schon verstärkt – kein zweiter Verstärker */ tr.pan=k.side?k.side*.75:(k.lead||n<2?0:(gi++%2?.75:-.75)); if(n>=2) tr.group=grp('guitar','Gitarren'); }
    else if(k.cat==='vocals'){ if(k.back){ tr.pan=k.side?k.side*.4:(bi++%2?.4:-.4); tr.vol=.6; } if(cnt('vocals')>=2) tr.group=grp('vocals','Gesang'); }
    else if(k.cat==='bass'){ tr.pan=0; if(!/ di |direct|direkt|line/.test(' '+it.name.toLowerCase()+' ')){ tr.fx.amp.on=false; } if(cnt('bass')>=2) tr.group=grp('bass','Bass'); }
    tr.pan=Math.round((tr.pan||0)*100)/100; }
  // Reihenfolge wie die Dateinamen (01, 02, …)
  const set=new Set(items.map(i=>i.tr)), firstIdx=S.tracks.findIndex(t=>set.has(t)); const sorted=items.slice().sort((a,b)=>a.name.localeCompare(b.name,'de',{numeric:true})).map(i=>i.tr);
  S.tracks=S.tracks.filter(t=>!set.has(t)); S.tracks.splice(firstIdx,0,...sorted);
  return Object.keys(gid).length; }
async function importFiles(files,trId,at){
  const pk=files.filter(f=>/\.(kkd|kkm)$/i.test(f.name)); if(pk.length){ await installPackages(pk); files=files.filter(f=>!pk.includes(f)); if(!files.length) return; }
  const mids=files.filter(f=>/\.(mid|midi|smf)$/i.test(f.name)); if(mids.length){ files=files.filter(f=>!mids.includes(f)); for(const m of mids){ try{ await importMidiFile(m); }catch(e){ toast('MIDI „'+m.name+'“: '+e.message,8000); } } if(!files.length) return; }
  await ensureAudio(); let added=0; const multi=files.length>1&&trId==null, stems=[];   // mehrere Dateien = Spuren von der Band: jede eigene Spur, alle ab Takt 1
  if(multi) at=0;
  for(const f of files){ if(multi) trId=null;
    busy(true,'Lade „'+f.name+'“…'); let buf;
    try{ buf=await decodeAny(f); }catch(e){ busy(false); toast('„'+f.name+'“ kann ich nicht lesen ('+(f.name.split('.').pop()||'?').toUpperCase()+'). Klappt: WAV, MP3, FLAC, OGG, OPUS, M4A/AAC, AIFF, WebM sowie die Tonspur von MP4/MOV-Videos.',8000); continue; }
    busy(false);
    const id=addBuf(buf);
    mut(()=>{ let tr=trId!=null?trackById(trId):null;
      if(!tr||tr.type!=='audio'){ const role=/bass/i.test(f.name)?'bass':/git|gtr|guit/i.test(f.name)?'guitar':/vox|vocal|gesang|stimme/i.test(f.name)?'vocals':(buf.duration>25||buf.numberOfChannels>1)?'playback':'vocals';
        tr=newTrack('audio',role); applyPreset(tr,0); tr.name=f.name.replace(/\.[^.]+$/,'').slice(0,30); S.tracks.push(tr); trId=tr.id; if(multi) stems.push({tr,k:classifyStem(f.name),name:f.name}); }
      tr.clips.push({id:uid(),bufId:id,start:at??S.pos,offset:0,dur:buf.duration,gain:1,name:f.name.replace(/\.[^.]+$/,'')});
      S.sel=tr.id; });
    added++;
  }
  let stemMsg=''; if(added&&multi&&stems.length){ const ng=arrangeStems(stems), nd=stems.filter(x=>x.k.cat==='drums').length; freshGraph(); if(ng||nd) stemMsg=' 🎚 Erkannt: '+nd+' Schlagzeug-Mikros mit passenden Start-Einstellungen, Panorama'+(ng?' und '+ng+' Gruppe(n)':'')+'. Alles nur ein Startpunkt – nach Gehör nachdrehen.'; }
  if(added){ syncGraph(); renderAll(); if(multi){ const L=Math.max(...S.tracks.flatMap(t=>t.type==='audio'?t.clips.map(c=>c.start+c.dur):[0])); const nb=Math.ceil(timeToBar(L)); if(nb>S.bars){ S.bars=nb; renderAll(); } return toast(`📥 ${added} Spuren importiert – jede auf einer eigenen Spur, alle ab Takt 1 (wie aus Logic exportiert).${stemMsg} Tempo stimmt nicht? Oben ${S.bpm} BPM anpassen oder die MIDI-Datei der Band mit reinziehen.`,12000); } toast(added+' Datei(en) importiert.'+(files.length===1&&S.tracks.some(t=>t.role==='playback')?' Tipp: Rechtsklick auf den Clip → „Tempo übernehmen“ oder „Gesang rausrechnen (Karaoke)“.':''),7000); }
}
/* Alle Formate, die Windows/Chromium kann – plus eigener AIFF-Leser */
async function decodeAny(f){
  const ab=await f.arrayBuffer();
  try{ return await Live.ac.decodeAudioData(ab.slice(0)); }
  catch(e){ const a=decodeAiff(ab); if(a) return a;
    // Video-Container: über ein Media-Element abspielen lassen geht nicht offline-schnell – ehrlich melden
    throw e; }
}
function decodeAiff(ab){
  const v=new DataView(ab); const tag=o=>String.fromCharCode(v.getUint8(o),v.getUint8(o+1),v.getUint8(o+2),v.getUint8(o+3));
  if(ab.byteLength<12||tag(0)!=='FORM'||!/AIF[FC]/.test(tag(8))) return null;
  const aifc=tag(8)==='AIFC'; let ch=0,frames=0,bits=0,rate=0,ssnd=-1,comp='NONE',p=12;
  while(p+8<=ab.byteLength){ const id=tag(p), sz=v.getUint32(p+4); const d=p+8;
    if(id==='COMM'){ ch=v.getInt16(d); frames=v.getUint32(d+2); bits=v.getInt16(d+6);
      const ex=v.getUint16(d+8)&0x7fff, hi=v.getUint32(d+10), lo=v.getUint32(d+14); rate=(hi*4294967296+lo)*Math.pow(2,ex-16383-63); if(aifc) comp=tag(d+18); }
    if(id==='SSND') ssnd=d+8+v.getUint32(d);
    p=d+sz+(sz&1); }
  if(ssnd<0||!ch||!rate) return null;
  const le=comp==='sowt', fl=comp==='fl32'||comp==='FL32'; if(!['NONE','sowt','fl32','FL32'].includes(comp)) return null;
  const B=fl?4:Math.ceil(bits/8); frames=Math.min(frames,Math.floor((ab.byteLength-ssnd)/(B*ch)));
  const buf=Live.ac.createBuffer(ch,Math.max(1,frames),Math.round(rate)); const C=[...Array(ch)].map((_,i)=>buf.getChannelData(i));
  for(let i=0,o=ssnd;i<frames;i++) for(let c=0;c<ch;c++,o+=B){ let x;
    if(fl) x=v.getFloat32(o,le); else if(B===1) x=v.getInt8(o)/128; else if(B===2) x=v.getInt16(o,le)/32768;
    else if(B===3){ x=le?(v.getUint8(o)|v.getUint8(o+1)<<8|v.getInt8(o+2)<<16):(v.getInt8(o)<<16|v.getUint8(o+1)<<8|v.getUint8(o+2)); x/=8388608; }
    else x=v.getInt32(o,le)/2147483648; C[c][i]=x; }
  return buf;
}
/* Karaoke: Gesang (und alles in der Mitte zwischen 120 Hz und 8 kHz) aus einem fertigen Song rausrechnen */
async function karaokeBuffer(src,strength,onProg){
  const N=4096,H=1024,sr=src.sampleRate,len=src.length; const L=src.getChannelData(0), R=src.numberOfChannels>1?src.getChannelData(1):src.getChannelData(0);
  const oL=new Float32Array(len+N), oR=new Float32Array(len+N), win=new Float64Array(N); for(let i=0;i<N;i++) win[i]=Math.sin(Math.PI*(i+.5)/N);
  const bw=new Float64Array(N/2+1); for(let k=0;k<=N/2;k++){ const f=k*sr/N; bw[k]=f<90?0:f<160?(f-90)/70:f<7000?1:f<11000?1-(f-7000)/4000:0; }
  const lr=new Float64Array(N),li=new Float64Array(N),rr=new Float64Array(N),ri=new Float64Array(N);
  const frames=Math.ceil(len/H)+1;
  for(let fI=0;fI<frames;fI++){ const s0=fI*H-N/2;
    for(let i=0;i<N;i++){ const j=s0+i, w=win[i]; const a=j>=0&&j<len; lr[i]=a?L[j]*w:0; rr[i]=a?R[j]*w:0; li[i]=0; ri[i]=0; }
    fft(lr,li); fft(rr,ri);
    for(let k=0;k<=N/2;k++){ if(!bw[k]) continue;
      const pl=lr[k]*lr[k]+li[k]*li[k], pr=rr[k]*rr[k]+ri[k]*ri[k]; const cr=lr[k]*rr[k]+li[k]*ri[k];
      const psi=2*cr/(pl+pr+1e-12); let w=Math.min(1,Math.max(0,(psi-.55)/.4))*bw[k]*strength;
      const mr=(lr[k]+rr[k])/2*w, mi=(li[k]+ri[k])/2*w;
      lr[k]-=mr; li[k]-=mi; rr[k]-=mr; ri[k]-=mi;
      if(k>0&&k<N/2){ const m=N-k; lr[m]=lr[k]; li[m]=-li[k]; rr[m]=rr[k]; ri[m]=-ri[k]; } }
    // inverse FFT über konjugierte Vorwärts-FFT
    for(let i=0;i<N;i++){ li[i]=-li[i]; ri[i]=-ri[i]; } fft(lr,li); fft(rr,ri);
    const g=1/(2*N); // Sinus²-Fenster bei 75 % Überlappung summiert zu 2
    for(let i=0;i<N;i++){ const j=s0+i; if(j>=0&&j<len){ oL[j]+=lr[i]*win[i]*g; oR[j]+=rr[i]*win[i]*g; } }
    if(fI%200===0){ onProg&&onProg(fI/frames); await new Promise(r=>setTimeout(r,0)); } }
  const out=Live.ac.createBuffer(2,len,sr); out.copyToChannel(oL.subarray(0,len),0); out.copyToChannel(oR.subarray(0,len),1); return out;
}
async function clipKaraoke(){
  const f=findClip(UI.selClip); if(!f) return; const src=BUF.get(f.c.bufId);
  if(src.numberOfChannels<2) return toast('Das geht nur bei Stereo-Songs: Der Gesang wird erkannt, weil er genau in der Mitte steht.',7000);
  busy(true,'Rechne den Gesang raus… 0 %');
  try{ const out=await karaokeBuffer(src,.95,p=>busy(true,'Rechne den Gesang raus… '+Math.round(p*100)+' %')); const id=addBuf(out);
    mut(()=>{ const tr=newTrack('audio','playback'); applyPreset(tr,0); tr.name='Karaoke: '+f.c.name.slice(0,22);
      tr.clips.push({...JSON.parse(JSON.stringify(f.c)),id:uid(),bufId:id,origBufId:undefined,tune:undefined,name:f.c.name+' (ohne Gesang)'});
      f.t.mute=true; const i=S.tracks.indexOf(f.t); S.tracks.splice(i+1,0,tr); S.sel=tr.id; });
    syncGraph(); renderAll(); toast('🎤 Fertig! Neue Spur „Karaoke“ ohne Gesang, das Original ist stummgeschaltet (M). Rausrechnen klappt bei Gesang in der Mitte – Hall und Chöre bleiben oft leise hörbar.',9000);
  } finally{ busy(false); }
}
async function clipTempo(){
  const f=findClip(UI.selClip); if(!f) return; const b=BUF.get(f.c.bufId);
  busy(true,'Höre das Tempo heraus…');
  try{ const SR=11025, x=await resampleMono(b,SR); const T=estimateTempo(x,SR); let bpm=T.bpm; while(bpm<75) bpm*=2; while(bpm>220) bpm/=2; bpm=Math.round(bpm);
    const first=(T.beats.find(t=>t+f.c.offset>=0)||0);
    mut(()=>{ S.bpm=bpm; const bd=60/bpm; const at=Math.ceil((f.c.start+first)/bd)*bd; f.c.start=Math.max(0,at-first); });
    freshGraph(); renderAll(); toast(`🥁 Tempo übernommen: ${bpm} BPM, der Song liegt jetzt auf dem Raster. Klick (K) an und prüfen – falls die „1“ nicht passt, Clip um einen Schlag verschieben.`,9000);
  } finally{ busy(false); }
}

/* ============================================================
   Arrangement-Ansicht
   ============================================================ */
const ZMIN=0.25, ZMAX=400, zClamp=z=>clamp(z,ZMIN,ZMAX), zStep=(B,px)=>{ let s=1; while(s*B<px) s*=2; return s; };   // Zoom ohne Untergrenze-Gefühl: bis ¼ Pixel pro Takt
const zToSl=z=>Math.round(1000*Math.log(z/ZMIN)/Math.log(ZMAX/ZMIN)), slToZ=v=>ZMIN*Math.pow(ZMAX/ZMIN,v/1000);
const ppb=()=>UI.zoom, pps=()=>UI.zoom/barDur();
const tX=t=>timeToBar(t)*ppb(), xT=x=>barToTime(x/ppb());   // Zeit ↔ Bildschirm (berücksichtigt Tempowechsel)
const tlBars=()=>Math.max(S.bars,Math.ceil(timeToBar(songLen())))+6;
const tlWidth=()=>tlBars()*ppb();
const peakCache=new Map();
function peaks(bufId){
  if(peakCache.has(bufId)) return peakCache.get(bufId);
  const b=BUF.get(bufId); if(!b) return null; const d=b.getChannelData(0), per=Math.max(1,Math.floor(b.sampleRate/200)), n=Math.ceil(d.length/per), p=new Float32Array(n);
  for(let i=0;i<n;i++){let m=0;const e=Math.min(d.length,(i+1)*per);for(let j=i*per;j<e;j++){const v=Math.abs(d[j]);if(v>m)m=v;}p[i]=m;}
  peakCache.set(bufId,p); return p;
}
function setRowH(h){ UI.rowh=clamp(Math.round(h),48,200); document.documentElement.style.setProperty('--rowh',UI.rowh+'px'); $('#zoomV').value=UI.rowh; renderTracks(); }
function setCellW(w){ UI.cw=clamp(Math.round(w),24,110); document.documentElement.style.setProperty('--cw',UI.cw+'px'); $('#edZoom').value=UI.cw; }
function renderTracks(){
  const rows=$('#rows'); rows.innerHTML=''; const W=tlWidth();
  $('#content').style.width=(HW+W)+'px';
  for(const tr of S.tracks){
    const row=el('div','row');
    const th=el('div','th'+(tr.id===S.sel?' sel':''));
    th.innerHTML=`<div class="strip" style="background:${tr.color}"></div><div class="body">
      <div class="l1"><span class="icon">${ICONS[tr.type]}</span><input class="name" value="${esc(tr.name)}" data-help="Name der Spur – einfach reinklicken und umbenennen"><button class="mini ghost del" data-help="Spur löschen (Strg+Z holt sie zurück)">✕</button></div>
      <div class="l2"><button class="mini m${tr.mute?' on':''}" data-help="M = Stumm (Mute)">M</button><button class="mini s${tr.solo?' on':''}" data-help="S = Solo: nur diese Spur(en) hören">S</button>
      ${tr.type==='audio'?`<button class="mini r${tr.arm?' on':''}" data-help="● = Aufnahmebereit (scharf schalten). Aufnahme landet auf dieser Spur.">●</button>`:''}<button class="mini au${tr.showAuto?' on':''}${tr.auto&&Object.values(tr.auto).some(a=>a&&a.length)?' has':''}" data-help="📈 Automation: Lautstärke, Panorama, Filter oder Hall im Song-Verlauf ändern (z. B. Refrain lauter, Ausblenden).">📈</button>
      <input type="range" min="0" max="1.5" step="0.01" value="${tr.vol}" class="vol" data-help="Lautstärke der Spur (Doppelklick = Standard)"></div></div>`;
    th.onclick=e=>{ if(e.target.closest('button,input')) return; selectTrack(tr.id); };
    const nm=th.querySelector('.name'); nm.onfocus=()=>selectTrack(tr.id,true); nm.onchange=()=>mut(()=>{tr.name=nm.value||tr.name;}); nm.onkeydown=e=>{if(e.key==='Enter')nm.blur();};
    th.querySelector('.del').onclick=()=>{ mut(()=>{S.tracks=S.tracks.filter(t=>t!==tr); if(S.sel===tr.id) S.sel=S.tracks[0]?.id??null;}); syncGraph(); renderAll(); toast('Spur gelöscht. Strg+Z holt sie zurück.'); };
    th.querySelector('.m').onclick=()=>{mut(()=>tr.mute=!tr.mute); applyLive(); renderTracks(); if(UI.tab==='mixer')renderPanel();};
    th.querySelector('.s').onclick=()=>{mut(()=>tr.solo=!tr.solo); applyLive(); renderTracks(); if(UI.tab==='mixer')renderPanel();};
    const rb=th.querySelector('.r'); if(rb) rb.onclick=()=>{ mut(()=>{const on=!tr.arm; S.tracks.forEach(t=>t.arm=false); tr.arm=on;}); reconnectInput(); renderTracks(); if(UI.tab==='editor')renderPanel(); };
    const vol=th.querySelector('.vol'); bindUndoRange(vol); vol.oninput=()=>{tr.vol=+vol.value;applyLive(tr);}; vol.ondblclick=()=>{tr.vol=.8;vol.value=.8;applyLive(tr);};
    row.appendChild(th);
    const lane=el('div','lane'); lane.style.width=W+'px'; lane.dataset.id=tr.id; lane.style.height='100%';
    const cv=el('canvas'); cv.width=W; cv.height=72; cv.style.width=W+'px'; cv.style.height='72px'; lane.appendChild(cv);
    if(tr.type==='audio') buildAudioLane(tr,lane); else bindPatternLane(tr,lane);
    lane.ondragover=e=>e.preventDefault();
    lane.ondrop=e=>{e.preventDefault(); const x=e.clientX-lane.getBoundingClientRect().left; const t=Math.max(0,xT(x)); if(e.dataTransfer.files.length) importFiles([...e.dataTransfer.files],tr.type==='audio'?tr.id:null,snapT(t));};
    row.appendChild(lane); rows.appendChild(row);
    th.querySelector('.au').onclick=()=>{ tr.showAuto=!tr.showAuto; if(tr.showAuto&&!tr.autoP) tr.autoP='vol'; renderTracks(); };
    if(tr.showAuto) rows.appendChild(autoRow(tr));
  }
  if(UI.showMAuto||(S.mauto&&S.mauto.vol&&S.mauto.vol.length)) rows.appendChild(autoRow(null));
  if(!S.tracks.length) rows.appendChild(el('div','emptyHint','Noch leer hier. Klick oben links auf <b>＋ Spur</b> oder such dir unter <b>🎸 Vorlagen</b> einen fertigen Song aus.<br><br>„Ich bin ein Song – holt mich hier raus!“'));
  drawLanes(); drawRuler(); if(typeof markClipsSel==='function'){ markClipsSel(); renderSelBar(); }
}
/* ---------- Automations-Zeile ---------- */
function autoRow(tr){ const W=tlWidth(), key=tr?(tr.autoP||'vol'):'vol', P=AUTO_P[key], getPts=()=>{ if(tr){ tr.auto=tr.auto||{}; return tr.auto[key]=tr.auto[key]||[]; } S.mauto=S.mauto||{}; return S.mauto.vol=S.mauto.vol||[]; };
  const row=el('div','row arow'), th=el('div','th ath'); th.innerHTML=`<div class="strip" style="background:${tr?tr.color:'#fff'}"></div><div class="body"><div class="l1"><b>📈 ${tr?esc(tr.name):'🏁 Master (Gesamt)'}</b></div><div class="l2"></div></div>`;
  const l2=th.querySelector('.l2');
  if(tr){ const ps=el('select'); for(const [k,v] of Object.entries(AUTO_P)) ps.appendChild(new Option(v.n+((tr.auto?.[k]||[]).length?' ●':''),k)); ps.value=key; ps.dataset.help='Welcher Wert sich im Song verändern soll. ● = hat schon Punkte.'; ps.onchange=()=>{ tr.autoP=ps.value; renderTracks(); }; l2.appendChild(ps); }
  else l2.appendChild(el('span','pdesc','Lautstärke'));
  const clr=el('button','mini ghost','🗑'); clr.dataset.help='Alle Punkte dieser Automation löschen'; clr.onclick=()=>{ mut(()=>getPts().length=0); applyLive(); renderTracks(); }; l2.appendChild(clr);
  if(!tr){ const x=el('button','mini ghost','✕'); x.dataset.help='Master-Automation ausblenden'; x.onclick=()=>{ UI.showMAuto=false; renderTracks(); }; l2.appendChild(x); }
  row.appendChild(th);
  const lane=el('div','alane'); lane.style.width=W+'px'; const cv=el('canvas'); cv.width=W; cv.height=56; lane.appendChild(cv); row.appendChild(lane);
  const H=56, B=ppb(), def=P.def(tr), yOf=v=>4+(1-(v-P.min)/(P.max-P.min))*(H-8), vOf=y=>clamp(P.min+(1-(y-4)/(H-8))*(P.max-P.min),P.min,P.max), xOf=b=>b*B, bOf=x=>x/B;
  const snapB=b=>{ const q=1/(SPB()/ (UI.zoom>160?1:UI.zoom>60?2:4)); return Math.max(0,Math.round(b/q)*q); };
  let hov=null;
  const draw=()=>{ const x=cv.getContext('2d'), pts=getPts(); x.clearRect(0,0,W,H); x.fillStyle='#101217'; x.fillRect(0,0,W,H);
    { const gs=zStep(B,4); for(let b=0;b<tlBars();b+=gs){ x.fillStyle=b%(gs*4)===0?'#2a2e3a':'#1b1e26'; x.fillRect(b*B,0,1,H); } }
    if(key==='vol'||key==='lpf'){ x.fillStyle='#ffffff10'; x.fillRect(0,yOf(def),W,1); } if(key==='pan'){ x.fillStyle='#ffffff18'; x.fillRect(0,yOf(0),W,1); }
    x.strokeStyle=tr?tr.color:'#fff'; x.lineWidth=2; x.beginPath();
    if(!pts.length){ x.setLineDash([5,5]); x.moveTo(0,yOf(def)); x.lineTo(W,yOf(def)); x.stroke(); x.setLineDash([]); x.fillStyle='#8a90a0'; x.font='11px Segoe UI'; x.fillText('Klicken = Punkt setzen · ziehen = verschieben · Doppelklick = löschen',8,H-8); return; }
    x.moveTo(0,yOf(pts[0].v)); for(const p of pts) x.lineTo(xOf(p.b),yOf(p.v)); x.lineTo(W,yOf(pts[pts.length-1].v)); x.stroke();
    x.globalAlpha=.12; x.lineTo(W,H); x.lineTo(0,H); x.fillStyle=tr?tr.color:'#fff'; x.fill(); x.globalAlpha=1;
    for(const p of pts){ x.fillStyle=p===hov?'#fff':(tr?tr.color:'#ffd23f'); x.beginPath(); x.arc(xOf(p.b),yOf(p.v),p===hov?6:4.5,0,7); x.fill(); }
    if(hov){ x.fillStyle='#fff'; x.font='bold 11px Segoe UI'; x.fillText(P.fmt(hov.v)+' · Takt '+(Math.floor(hov.b)+1),Math.min(W-120,xOf(hov.b)+8),12); } };
  const hit=(px,py)=>getPts().find(p=>Math.hypot(xOf(p.b)-px,yOf(p.v)-py)<8);
  let drag=null;
  cv.oncontextmenu=e=>e.preventDefault();
  cv.onpointerdown=e=>{ const r=cv.getBoundingClientRect(), px=e.clientX-r.left, py=e.clientY-r.top, h=hit(px,py), before=JSON.stringify(getPts());
    if(e.button===2){ if(h){ mut(()=>{ const a=getPts(); a.splice(a.indexOf(h),1); }); applyLive(); draw(); } return; }
    cv.setPointerCapture(e.pointerId);
    if(h){ drag={p:h,before}; return; }
    const pts=getPts(), np={b:snapB(bOf(px)),v:+vOf(py).toFixed(3)}; pts.push(np); pts.sort((a,b)=>a.b-b.b); drag={p:np,before}; hov=np; draw(); };
  cv.onpointermove=e=>{ const r=cv.getBoundingClientRect(), px=e.clientX-r.left, py=e.clientY-r.top;
    if(!drag){ const h=hit(px,py); if(h!==hov){ hov=h; draw(); } cv.style.cursor=h?'grab':'crosshair'; return; }
    drag.p.b=clamp(snapB(bOf(px)),0,S.bars); drag.p.v=+vOf(py).toFixed(3); if(key==='pan'&&Math.abs(drag.p.v)<.04) drag.p.v=0; if(key==='vol'&&Math.abs(drag.p.v-1)<.03) drag.p.v=1; getPts().sort((a,b)=>a.b-b.b); hov=drag.p; draw(); };
  cv.onpointerup=()=>{ if(!drag) return; const after=JSON.stringify(getPts()), before=drag.before; drag=null; if(after!==before){ const set=v=>{ const a=getPts(); a.length=0; a.push(...JSON.parse(v)); }; set(before); mut(()=>set(after)); } applyLive(); if(Live.playing&&Live.mode==='song') scheduleAuto(Live.G,Live.ac.currentTime,curPos()); renderTracks(); };
  cv.ondblclick=e=>{ const r=cv.getBoundingClientRect(), h=hit(e.clientX-r.left,e.clientY-r.top); if(h){ mut(()=>{ const a=getPts(); a.splice(a.indexOf(h),1); }); applyLive(); renderTracks(); } };
  cv.onpointerleave=()=>{ if(!drag&&hov){ hov=null; draw(); } };
  draw(); return row; }
function masterFadeOut(bars=4){ const end=S.bars; mut(()=>{ S.mauto=S.mauto||{}; S.mauto.vol=[{b:Math.max(0,end-bars),v:1},{b:end,v:0}]; }); UI.showMAuto=true; renderTracks(); applyLive(); toast('🏁 Ausblenden über die letzten '+bars+' Takte gesetzt – unten in der Master-Zeile kannst du die Punkte verschieben.',7000); }
function selectTrack(id,noFocus){ if(S.sel===id) return; S.sel=id; document.querySelectorAll('.row:not(.arow) .th').forEach((th,i)=>th.classList.toggle('sel',S.tracks[i]?.id===id)); renderPanel(); }
function drawLanes(){ document.querySelectorAll('.lane').forEach(l=>drawLane(trackById(+l.dataset.id),l.querySelector('canvas'))); }
function drawLane(tr,cv){
  if(!tr||!cv) return; const x=cv.getContext('2d'),W=cv.width,H=cv.height,B=ppb();
  x.clearRect(0,0,W,H);
  const gs=zStep(B,4), bs=zStep(B,1)*4;
  if(B<4){ x.fillStyle='#14161b'; x.fillRect(0,0,S.bars*B,H); x.fillStyle='#0b0c0f'; x.fillRect(S.bars*B,0,W,H); }
  for(let b=0;b<tlBars();b++){ const X=b*B;
    if(B>=4){ x.fillStyle=b>=S.bars?'#0b0c0f':(b%8<4?'#14161b':'#171a20'); x.fillRect(X,0,B,H); }
    if(b%gs===0){ x.fillStyle=b%(gs*4)===0?'#2a2e3a':'#1e2129'; x.fillRect(X,0,1,H); }
    if(B>60){x.fillStyle='#1a1d24';for(let q=1;q<4;q++)x.fillRect(X+q*B/4,0,1,H);}
  }
  for(const m of S.marks||[]){ x.fillStyle='rgba(255,210,63,.25)'; x.fillRect(m.bar*B,0,2,H); }
  if(tr.type==='audio'){ drawSelOn(tr,x,H); return; }
  for(let b=0;b<S.bars;b++){ const pid=tr.arr[b]; if(pid==null) continue; const pat=tr.patterns[pid]; const X=b*B;
    const blk=blockAt(tr,b), first=blk.a===b, last=blk.b-1===b, off=patOffset(tr,b);
    x.fillStyle=tr.color+'38'; x.fillRect(X+(first?1:0),3,B-(first?1:0)-(last?1:0),H-6); x.fillStyle=tr.color; x.fillRect(X+(first?1:0),3,B-(first?1:0)-(last?1:0),3);
    if(first){ x.fillStyle=tr.color; x.fillRect(X+1,3,2,H-6); }
    if(last){ x.fillStyle='#0008'; x.fillRect(X+B-1,3,1,H-6); } else { x.fillStyle=tr.color+'55'; x.fillRect(X+B-1,8,1,H-16); }
    if((first&&(blk.b-blk.a)*B>=34)||B>70){ x.fillStyle='#fff'; x.font='bold 12px Segoe UI'; const L=patLen(pat); x.fillText((PATN[pid]??(pat.fill?'Fill':'🤖'))+(L>1?' ·'+(off+1)+'/'+L:'')+(first&&(blk.b-blk.a)*B>110&&pat.name&&!pat.dc?' '+pat.name:''),X+5,19); }
    if(B<26) continue;   // ganz weit draußen: nur die farbigen Blöcke
    x.fillStyle=tr.color; const NC=patCols(pat), sw=(B-6)/NC, o0=off*NC;
    if(tr.type==='drums'){ const rows=[['crash','crash2','ride','hho','hhs','hhc','hhp','bell','splash','cow'],['snare','rim','side','clap','tom1','tom2','tomf',...(tr.extra||[]).map(x=>'x_'+x)],['kick']];
      rows.forEach((ids,ri)=>{ for(let s=0;s<NC;s++) if(ids.some(id=>pat.cells[id+':'+(o0+s)])) x.fillRect(X+3+s*sw,26+ri*13,Math.max(2,sw-1),8); });
    } else if(tr.type==='keys'){ const ns=pat.notes||[]; if(ns.length){ const T=TPB(), lo=Math.min(...ns.map(n=>n.m)), hi=Math.max(...ns.map(n=>n.m)), rg=Math.max(12,hi-lo);
        for(const nn of ns){ if(nn.t<off*T||nn.t>=(off+1)*T) continue; const X2=X+3+(nn.t-off*T)/T*(B-6), w=Math.max(2,nn.len/T*(B-6)-1), y=H-10-(nn.m-lo)/rg*(H-34); x.fillRect(X2,y-2,Math.min(w,X+B-X2-2),4); } }
    } else { const n=(tr.type==='guitar'?tr.chords:tr.notes).length||1;
      for(let s=0;s<NC;s++) for(let r=0;r<n;r++){ const c=pat.cells[r+':'+(o0+s)]; if(!c) continue; const y=H-10-(r/(Math.max(1,n-1)))*(H-40);
        x.globalAlpha=(c==='D'||c==='U'||c==='g')?.6:c==='s'?.3:1; x.fillRect(X+3+s*sw,y-3,Math.max(2,sw-1),6); x.globalAlpha=1; } }
  }
  drawSelOn(tr,x,H);
}
function bindPatternLane(tr,lane){
  let mode=null,last=-1;
  const barAt=e=>Math.floor((e.clientX-lane.getBoundingClientRect().left)/ppb());
  const paint=b=>{ if(b<0||b>=S.bars||b===last) return; last=b;
    if(mode==='erase'){ const blk=blockAt(tr,b); if(blk&&patLen(tr.patterns[blk.pid])>1) for(let i=blk.a;i<blk.b;i++) tr.arr[i]=null; else tr.arr[b]=null; }
    else { const L=patLen(tr.patterns[tr.cur]); for(let i=0;i<L&&b+i<S.bars;i++) tr.arr[b+i]=tr.cur; last=b+L-1; }
    drawLane(tr,lane.querySelector('canvas')); };
  lane.onpointerdown=e=>{ selectTrack(tr.id); const b=barAt(e); const tool=UI.tool||'zeiger';
    if(e.button===2) return;
    if(b>=S.bars){ toast('Hier ist der Song zu Ende. Mehr Takte? Oben bei „Takte“ erhöhen.'); return; }
    if(tool==='malen'||tool==='radierer'){ pushUndo(); mode=(tool==='radierer'||tr.arr[b]===tr.cur&&patOffset(tr,b)===0&&false)?'erase':'paint'; last=-1; paint(b); lane.setPointerCapture(e.pointerId); return; }
    if(tool==='schere'){ splitBlockAt(tr,b); return; }
    // Zeiger: Block auswählen (Verschieben übernimmt die Auswahl-Logik)
  };
  lane.onpointermove=e=>{ if(mode) paint(barAt(e)); };
  lane.onpointerup=()=>{ mode=null; };
  lane.oncontextmenu=e=>{ e.preventDefault(); const b=barAt(e); selectTrack(tr.id); blockMenu(tr,b,e.clientX,e.clientY); };
  lane.dataset.help=`MIDI-Spur. 👆 Zeiger: Klick = Block auswählen, ziehen = verschieben, Doppelklick = bearbeiten (auf leerem Takt: neuen Block anlegen), Rechtsklick = Menü. 🖌 Malen: Pattern ${PATN[tr.cur]??''} setzen. ✂ Schere: Block teilen. 🧽 Radierer: löschen.`;
}
/* ---------- Blöcke ---------- */
function freePattern(tr){ const used=new Set(tr.arr.filter(x=>x!=null)); for(let i=0;i<NPAT;i++) if(!used.has(i)&&!Object.keys(tr.patterns[i].cells).length&&!(tr.patterns[i].notes||[]).length) return i; return null; }
function newBlockHere(tr,b,len){ const i=freePattern(tr); if(i==null) return toast('Alle 26 Pattern-Plätze dieser Spur sind belegt.');
  const L=len||CFG.newLen||1; mut(()=>{ tr.patterns[i]={name:'',cells:{},len:L>1?L:undefined}; for(let k=0;k<L&&b+k<S.bars;k++) tr.arr[b+k]=i; tr.cur=i; });
  drawLanes(); openBlockEditor(tr,blockAt(tr,b)); }
function setPatLen(tr,pat,len){ const L=patLen(pat), NC=patCols(pat); if(len===L) return;
  if(tr.type==='keys'){ const T=TPB(); if(len>L){ const add=[]; for(const n of pat.notes||[]) for(let r=1;r*L<len;r++){ const t=n.t+r*L*T; if(t<len*T) add.push({...n,t}); } pat.notes=(pat.notes||[]).concat(add); } else pat.notes=(pat.notes||[]).filter(n=>n.t<len*T); pat.len=len>1?len:undefined; return; }
  if(len>L){ const c={}; for(const [k,v] of Object.entries(pat.cells)){ const i=k.lastIndexOf(':'), row=k.slice(0,i), col=+k.slice(i+1); for(let r=0;r*L<len;r++){ const nc=col+r*L*NC; if(nc<len*NC) c[row+':'+nc]=v; } } pat.cells=c;
    if(pat.vel){ const v2={}; for(const [cc,v] of Object.entries(pat.vel)) for(let r=0;r*L<len;r++){ const nc=+cc+r*L*NC; if(nc<len*NC) v2[nc]=v; } pat.vel=v2; } }
  else { for(const k of Object.keys(pat.cells)){ const col=+k.slice(k.lastIndexOf(':')+1); if(col>=len*NC) delete pat.cells[k]; } if(pat.vel) for(const k of Object.keys(pat.vel)) if(+k>=len*NC) delete pat.vel[k]; }
  pat.len=len>1?len:undefined; }
function uniqueCopy(tr,blk){ const i=freePattern(tr); if(i==null){ toast('Alle 26 Pattern-Plätze sind belegt.'); return null; }
  tr.patterns[i]=JSON.parse(JSON.stringify(tr.patterns[blk.pid])); tr.patterns[i].name=(tr.patterns[i].name||PATN[blk.pid]||'')+' (Kopie)'; tr.patterns[i].dc=undefined;
  for(let k=blk.a;k<blk.b;k++) tr.arr[k]=i; return i; }
function splitBlockAt(tr,b){ const blk=blockAt(tr,b); if(!blk) return; if(b===blk.a) return toast('✂ In einen Block hinein klicken – geteilt wird am Anfang des angeklickten Takts.');
  const pat=tr.patterns[blk.pid], L=patLen(pat), NC=patCols(pat);
  if(L===1){ mut(()=>{ const i=uniqueCopy(tr,{a:b,b:blk.b,pid:blk.pid}); }); drawLanes(); return toast('✂ Geteilt – der hintere Teil ist jetzt ein eigener Block.'); }
  const off=patOffset(tr,b), i1=freePattern(tr); if(i1==null) return toast('Alle 26 Pattern-Plätze sind belegt.');
  mut(()=>{ const mk=(from,to)=>{ const c={}; for(const [k,v] of Object.entries(pat.cells)){ const j=k.lastIndexOf(':'), col=+k.slice(j+1); if(col>=from*NC&&col<to*NC) c[k.slice(0,j)+':'+(col-from*NC)]=v; } return c; };
    const p2={...JSON.parse(JSON.stringify(pat)),cells:mk(off,L),len:L-off>1?L-off:undefined,name:(pat.name||PATN[blk.pid])+' (2)'};
    tr.patterns[i1]=p2; const p1=uniqueCopy(tr,blk); if(p1!=null){ tr.patterns[p1].cells=mk(0,off); tr.patterns[p1].len=off>1?off:undefined; tr.patterns[p1].name=(pat.name||PATN[blk.pid])+' (1)'; }
    for(let k=b;k<blk.b;k++) tr.arr[k]=i1; });
  drawLanes(); toast('✂ Block geteilt.'); }
function blockMenu(tr,b,x,y){ const blk=blockAt(tr,b);
  if(!blk){ const items=['Leerer Takt']; for(const L of [1,2,4,8]) items.push([`＋ Neuer Block (${L} Takt${L>1?'e':''})`,()=>newBlockHere(tr,b,L)]);
    if(UI.clipboard) items.push(['📥 Hier einfügen',()=>{ S.pos=barToTime(b); selPaste(); }]); return showMenu(x,y,items); }
  UI.rsel={a:blk.a,b:blk.b,ids:[tr.id]}; afterSel(true);
  const pat=tr.patterns[blk.pid], uses=tr.arr.filter(v=>v===blk.pid).length/patLen(pat);
  const items=[`Block ${PATN[blk.pid]??''}${pat.name?' „'+pat.name+'“':''} · Takt ${blk.a+1}${blk.b-blk.a>1?'–'+blk.b:''}`,
    ['✏️ Bearbeiten …',()=>openBlockEditor(tr,blk)],
    ...(uses>1?[['🧬 Nur diesen Block ändern (eigene Kopie)',()=>{ mut(()=>uniqueCopy(tr,blk)); drawLanes(); toast('Dieser Block hat jetzt ein eigenes Pattern – Änderungen betreffen nur ihn.'); }]]:[]),
    ['📋 Kopieren',()=>selCopy()],['⧉ Duplizieren (dahinter)',selDup],['✂ Teilen hier',()=>splitBlockAt(tr,b)],['🗑 Löschen',selClear],
    'Länge des Patterns', ...[1,2,4,8].map(L=>[(patLen(pat)===L?'● ':'○ ')+L+' Takt'+(L>1?'e':''),()=>{ mut(()=>{ setPatLen(tr,pat,L); for(let k=blk.a;k<blk.a+L&&k<S.bars;k++) if(tr.arr[k]==null||k<blk.b) tr.arr[k]=blk.pid; if(L<blk.b-blk.a&&patLen(pat)===L){} }); drawLanes(); renderPanel(); toast('Pattern ist jetzt '+L+' Takt'+(L>1?'e':'')+' lang.'); }]),
    ['🔁 Als Loop',()=>{ mut(()=>{ S.lr={a:blk.a,b:blk.b}; S.loop=true; }); drawRuler(); renderTop(); }],
    ['✏️ Umbenennen …',()=>askName('Block <b>umbenennen</b>','z. B. Refrain-Riff',pat.name||'',n=>{ mut(()=>pat.name=n); drawLanes(); renderPanel(); })]];
  showMenu(x,y,items); }
/* ---------- Bearbeiten-Fenster ---------- */
function openBlockEditor(tr,blk){ if(!blk) return; S.sel=tr.id; tr.cur=blk.pid; UI.tab='editor'; UI.rsel={a:blk.a,b:blk.b,ids:[tr.id]};
  const P=$('#panel'); P.classList.add('floating'); let fb=$('#floatBar');
  if(!fb){ fb=el('div','floatbar'); fb.id='floatBar'; P.insertBefore(fb,P.firstChild); }
  const pat=tr.patterns[blk.pid];
  fb.innerHTML=`<b>✏️ ${esc(tr.name)} – Block ${PATN[blk.pid]??''}${pat.name?' „'+esc(pat.name)+'“':''}</b><span>Takt ${blk.a+1}${blk.b-blk.a>1?'–'+blk.b:''}${tr.arr.filter(v=>v===blk.pid).length>blk.b-blk.a?' · ⚠ dieses Pattern steht noch an anderen Stellen im Song – Änderungen gelten überall':''}</span>`;
  const pl=el('button','','▶ Anhören'); pl.onclick=()=>togglePatternPlay(); fb.appendChild(pl);
  const dk=el('button','','⤓ Unten andocken'); dk.dataset.help='Fenster schließen – der Editor bleibt unten offen.'; dk.onclick=closeBlockEditor; fb.appendChild(dk);
  const x=el('button','ghost','✕'); x.onclick=closeBlockEditor; fb.appendChild(x);
  renderTracks(); renderPanel(); }
function closeBlockEditor(){ const P=$('#panel'); P.classList.remove('floating'); $('#floatBar')?.remove(); renderAll(); }
function snapT(t,free){ if(free) return t; return tickTime(Math.round(timeToTick(t)/TPS)*TPS); }
function buildAudioLane(tr,lane){
  lane.dataset.help='Aufnahme-Spur: Klick setzt die Abspielposition. Audio-Dateien kannst du hier reinziehen. Clips verschieben mit Ziehen, Rechtsklick = Menü.';
  lane.onpointerdown=e=>{ if(e.target!==lane) return; selectTrack(tr.id); UI.selClip=null; setPos(Math.max(0,xT(e.clientX-lane.getBoundingClientRect().left))); renderClipsSel(); };
  for(const c of tr.clips){ if(c.mute) continue;
    const d=el('div','clip'+(UI.selClip===c.id?' sel':'')); d.dataset.cid=c.id;
    d.style.left=tX(c.start)+'px'; const w=Math.max(4,tX(c.start+c.dur)-tX(c.start)); d.style.width=w+'px'; d.style.background=tr.color+'55';
    const cv=el('canvas'); cv.width=Math.min(16000,Math.ceil(w)); cv.height=64; d.appendChild(cv); d.appendChild(el('span','',esc(c.name)));
    if(c.take){ const g=tr.clips.filter(x=>x.take===c.take), i=g.indexOf(c); if(g.length>1){ const tb=el('button','takeb','🎙 Take '+(i+1)+'/'+g.length); tb.dataset.help='Mehrere Aufnahmen (Takes) an dieser Stelle. Klick = nächsten Take anhören, Rechtsklick auf den Clip = Takes-Menü.'; tb.onpointerdown=e=>e.stopPropagation(); tb.onclick=e=>{ e.stopPropagation(); chooseTake(tr,c.take,g[(i+1)%g.length].id); }; d.appendChild(tb); } }
    drawWave(cv,c,tr.color);
    // Griffe: Rand = kürzen/verlängern, obere Ecke = Ein-/Ausblenden
    const hIn=el('div','fadeh fin'), hOut=el('div','fadeh fout'), tL=el('div','trimh tl'), tR=el('div','trimh tr');
    hIn.style.left=Math.max(0,tX(c.start+(c.fadeIn||0))-tX(c.start)-6)+'px'; hOut.style.right=Math.max(0,tX(c.start+c.dur)-tX(c.start+c.dur-(c.fadeOut||0))-6)+'px';
    hIn.dataset.help='Einblenden: nach rechts ziehen = der Clip wird weich lauter (Fade-in). Ganz nach links = aus.';
    hOut.dataset.help='Ausblenden: nach links ziehen = der Clip wird am Ende weich leiser (Fade-out). Ganz nach rechts = aus.';
    tL.dataset.help='Clip-Anfang: ziehen = vorne kürzen oder wieder verlängern (Alt = ohne Raster).'; tR.dataset.help='Clip-Ende: ziehen = hinten kürzen oder wieder verlängern (Alt = ohne Raster).';
    d.append(tL,tR,hIn,hOut);
    const handle=(h,kind)=>{ h.onpointerdown=e=>{ if(e.button!==0) return; e.stopPropagation(); selectTrack(tr.id); UI.selClip=c.id;
      const sx=e.clientX, o={start:c.start,offset:c.offset,dur:c.dur,fadeIn:c.fadeIn||0,fadeOut:c.fadeOut||0}, bd=BUF.get(c.bufId)?.duration||c.dur; let moved=false; h.setPointerCapture(e.pointerId);
      h.onpointermove=ev=>{ const dx=ev.clientX-sx; if(!moved&&Math.abs(dx)<2) return; if(!moved){ pushUndo(); moved=true; } const mv=t=>xT(tX(t)+dx)-t;
        if(kind==='l'){ let ns=snapT(o.start+mv(o.start),ev.altKey); ns=Math.max(o.start-o.offset,Math.min(o.start+o.dur-.05,ns)); ns=Math.max(0,ns); const del=ns-o.start; c.start=ns; c.offset=o.offset+del; c.dur=o.dur-del; }
        if(kind==='r'){ let ne=snapT(o.start+o.dur+mv(o.start+o.dur),ev.altKey); ne=Math.max(o.start+.05,Math.min(o.start+bd-o.offset,ne)); c.dur=ne-o.start; }
        if(kind==='fi') c.fadeIn=Math.max(0,Math.min(c.dur-(c.fadeOut||0),o.fadeIn+mv(c.start+o.fadeIn)));
        if(kind==='fo') c.fadeOut=Math.max(0,Math.min(c.dur-(c.fadeIn||0),o.fadeOut-mv(c.start+c.dur-o.fadeOut)));
        c.fadeIn=Math.min(c.fadeIn||0,c.dur); c.fadeOut=Math.min(c.fadeOut||0,c.dur-(c.fadeIn||0));
        d.style.left=tX(c.start)+'px'; const w=Math.max(4,tX(c.start+c.dur)-tX(c.start)); d.style.width=w+'px'; cv.width=Math.min(16000,Math.ceil(w)); drawWave(cv,c,tr.color);
        hIn.style.left=Math.max(0,tX(c.start+c.fadeIn)-tX(c.start)-6)+'px'; hOut.style.right=Math.max(0,tX(c.start+c.dur)-tX(c.start+c.dur-c.fadeOut)-6)+'px'; };
      h.onpointerup=()=>{ h.onpointermove=null; if(moved){ if(Live.playing){ const p=curPos(); halt(); setPos(p); play(); } renderTracks(); if(UI.tab==='editor') renderPanel(); } }; }; };
    handle(tL,'l'); handle(tR,'r'); handle(hIn,'fi'); handle(hOut,'fo');
    d.ondblclick=e=>{ e.stopPropagation(); UI.selClip=c.id; S.sel=tr.id; UI.tab='editor'; renderPanel(); };
    d.onpointerdown=e=>{ if(e.button!==0) return; e.stopPropagation(); selectTrack(tr.id); UI.selClip=c.id;
      if(UI.tool==='schere'&&!e.shiftKey){ const t=snapT(xT(e.clientX-d.parentElement.getBoundingClientRect().left),e.altKey); if(t>c.start+0.02&&t<c.start+c.dur-0.02){ mut(()=>{ const n={...c,id:uid(),start:t,offset:c.offset+(t-c.start),dur:c.start+c.dur-t,name:c.name+' (2)',fadeIn:0}; c.dur=t-c.start; c.fadeOut=0; tr.clips.push(n); }); renderTracks(); toast('✂ Aufnahme geteilt.'); } return; }
      if(UI.tool==='radierer'&&!e.shiftKey){ mut(()=>{ tr.clips=tr.clips.filter(x=>x!==c); }); UI.selClip=null; renderTracks(); return; }
      renderClipsSel();
      const sx=e.clientX, o=c.start; let moved=false; d.setPointerCapture(e.pointerId);
      d.onpointermove=ev=>{ const dx=ev.clientX-sx; if(!moved&&Math.abs(dx)<3) return; if(!moved){pushUndo();moved=true;}
        c.start=Math.max(0,snapT(xT(tX(o)+dx),ev.altKey)); d.style.left=tX(c.start)+'px'; };
      d.onpointerup=ev=>{ d.onpointermove=null; if(!moved) return;
        const under=document.elementsFromPoint(ev.clientX,ev.clientY).find(x=>x.classList&&x.classList.contains('lane'));
        const tgt=under&&trackById(+under.dataset.id);
        if(tgt&&tgt!==tr&&tgt.type==='audio'){ tr.clips=tr.clips.filter(x=>x!==c); tgt.clips.push(c); }
        renderTracks(); };
    };
    d.oncontextmenu=e=>{ e.preventDefault(); e.stopPropagation(); UI.selClip=c.id; renderClipsSel(); clipMenu(e.clientX,e.clientY); };
    d.dataset.help=`Clip „${c.name}“: ziehen = verschieben (Alt = ohne Raster), auf andere Aufnahme-Spur ziehen = umziehen. Entf = löschen, S = am Abspielpunkt teilen, Strg+D = duplizieren.`;
    lane.appendChild(d);
  }
}
function drawWave(cv,c,col){ const p=peaks(c.bufId); if(!p) return; const x=cv.getContext('2d'),W=cv.width,H=cv.height;
  x.fillStyle=col; const g=c.gain??1;
  for(let i=0;i<W;i++){ const t0=c.offset+i/W*c.dur, t1=c.offset+(i+1)/W*c.dur; let m=0; for(let k=Math.floor(t0*200);k<Math.ceil(t1*200)&&k<p.length;k++) if(p[k]>m) m=p[k];
    const h=Math.min(1,m*g)*(H/2-4); x.fillRect(i,H/2-h,1,Math.max(1,h*2)); }
  const fi=(c.fadeIn||0)/c.dur*W, fo=(c.fadeOut||0)/c.dur*W;
  for(const [a,b,inn] of [[0,fi,1],[W-fo,W,0]]){ if(b-a<1) continue; x.fillStyle='rgba(0,0,0,.5)'; x.beginPath(); x.moveTo(a,0);
    for(let i=0;i<=24;i++){ const xx=a+(b-a)*i/24, f=Math.sin(Math.PI/2*(inn?i/24:1-i/24)); x.lineTo(xx,H*(1-f)*.999); } x.lineTo(b,0); x.closePath(); x.fill();
    x.strokeStyle='#ffd23f'; x.lineWidth=1.5; x.beginPath(); for(let i=0;i<=24;i++){ const xx=a+(b-a)*i/24, f=Math.sin(Math.PI/2*(inn?i/24:1-i/24)); i?x.lineTo(xx,H*(1-f)):x.moveTo(xx,H*(1-f)); } x.stroke(); } }
function renderClipsSel(){ document.querySelectorAll('.clip').forEach(d=>d.classList.toggle('sel',d.dataset.cid===UI.selClip)); }
function findClip(id){ for(const t of S.tracks) for(const c of t.clips) if(c.id===id) return {t,c}; return null; }
function clipAction(a){
  const f=findClip(UI.selClip); if(!f) return; const {t,c}=f;
  if(a==='del') mut(()=>{t.clips=t.clips.filter(x=>x!==c); UI.selClip=null;});
  if(a==='dup') mut(()=>{const n={...c,id:uid(),start:c.start+c.dur}; t.clips.push(n); UI.selClip=n.id;});
  if(a==='split'){ const p=curPos(); if(p<=c.start+0.01||p>=c.start+c.dur-0.01) return toast('Der Abspielpunkt (gelbe Linie) muss im Clip stehen.');
    mut(()=>{const n={...c,id:uid(),start:p,offset:c.offset+(p-c.start),dur:c.start+c.dur-p,name:c.name+' (2)',fadeIn:0}; c.dur=p-c.start; c.fadeOut=0; c.fadeIn=Math.min(c.fadeIn||0,c.dur); n.fadeOut=Math.min(n.fadeOut||0,n.dur); t.clips.push(n);}); }
  if(a==='norm'){ const b=BUF.get(c.bufId); let m=0; const d=b.getChannelData(0), s=Math.floor(c.offset*b.sampleRate), e=Math.min(d.length,Math.floor((c.offset+c.dur)*b.sampleRate)); for(let i=s;i<e;i++){const v=Math.abs(d[i]);if(v>m)m=v;}
    if(m>0) mut(()=>{c.gain=0.89/m;}); toast('Clip auf gute Lautstärke gebracht.'); }
  if(a==='louder') mut(()=>{c.gain=(c.gain??1)*1.26;}); if(a==='quieter') mut(()=>{c.gain=(c.gain??1)/1.26;});
  renderTracks(); if(UI.tab==='editor') renderPanel();
}
function clipMenu(x,y){ const f=findClip(UI.selClip); showMenu(x,y,[...(f?takeMenuItems(f.t,f.c):[]),['⏱ Tempo ändern, Tonhöhe bleibt (Time-Stretch)…',openStretch],['🚪 Rauschen zwischen Tönen entfernen (Gate)',clipGate],['✨ Song aufpolieren (Remaster)…',openRemaster],['🎛 In Instrumente aufteilen (KI)…',openSeparate],['🎤 Gesang rausrechnen (Karaoke, schnell)',clipKaraoke],['🥁 Tempo dieses Songs übernehmen',clipTempo],['🎯 Tonkorrektur (Gesang)',()=>openTuner(UI.selClip)],['🎼 Akkorde erkennen',()=>{ const f=findClip(UI.selClip); if(f) openChordDetect(BUF.get(f.c.bufId),f.c.name); }],['✂ Am Abspielpunkt teilen (S)',()=>clipAction('split')],['⧉ Duplizieren (Strg+D)',()=>clipAction('dup')],['📈 Normalisieren (optimale Lautstärke)',()=>clipAction('norm')],['＋ Lauter (+2 dB)',()=>clipAction('louder')],['－ Leiser (−2 dB)',()=>clipAction('quieter')],['🗑 Löschen (Entf)',()=>clipAction('del')]]); }
function drawRuler(){
  const cv=$('#ruler'), W=tlWidth(); cv.width=W; cv.style.width=W+'px'; const x=cv.getContext('2d'), B=ppb();
  x.fillStyle='#1b1d24'; x.fillRect(0,0,W,30); x.font='11px Segoe UI';
  const every=zStep(B,34), tick=zStep(B,6);
  for(let b=0;b<tlBars();b++){ const X=b*B; if(b%tick===0){ x.fillStyle=b>=S.bars?'#3a3e4c':'#5d6275'; x.fillRect(X,b%(tick*4)?20:12,1,30); }
    if(b%every===0){ x.fillStyle=b>=S.bars?'#4a4f60':'#aeb2c2'; x.fillText(b+1,X+3,27); } }
  x.fillStyle='rgba(255,61,90,.8)'; x.fillRect(S.bars*B,0,2,30);
  for(const t of (S.tempos||[])){ if(t.bar<=0) continue; x.fillStyle='#7dd3fc'; x.fillRect(t.bar*B,14,2,16); x.font='bold 10px Segoe UI'; x.fillText('♩'+t.bpm,t.bar*B+4,24); }
  { const m=meterOf(); if(m.n!==4||m.d!==4){ x.fillStyle='#7dd3fc'; x.font='bold 10px Segoe UI'; x.fillText(m.n+'/'+m.d,3,24); } }
  for(const m of S.marks||[]){ x.fillStyle='#ffd23f'; x.font='bold 10px Segoe UI'; x.fillText(m.name.toUpperCase(),m.bar*B+3,10); }
  // Loop-Bereich (obere Hälfte des Lineals)
  if(S.lr){ const a=S.lr.a*B, w=(S.lr.b-S.lr.a)*B; x.fillStyle=S.loop?'rgba(255,210,63,.32)':'rgba(160,165,180,.18)'; x.fillRect(a,0,w,14);
    x.fillStyle=S.loop?'#ffd23f':'#8a8fa0'; x.fillRect(a,0,3,14); x.fillRect(a+w-3,0,3,14); x.font='bold 10px Segoe UI'; x.fillText('🔁',a+5,11); }
  cv.dataset.help='Lineal – OBEN ziehen: Loop-Bereich festlegen (Ränder verschiebbar, Klick hinein = Loop an/aus, Rechtsklick = Bereich löschen). UNTEN klicken oder ziehen: spulen.';
  cv.oncontextmenu=e=>{ e.preventDefault(); if(e.offsetY<14&&S.lr){ mut(()=>{S.lr=null;}); drawRuler(); toast('Loop-Bereich gelöscht.'); } };
  cv.onpointerdown=e=>{ if(e.button!==0) return; const r=cv.getBoundingClientRect(), X=e.clientX-r.left, Y=e.clientY-r.top; cv.setPointerCapture(e.pointerId);
    if(Y<14){ // Loop-Bereich
      const bar=xx=>Math.max(0,Math.round(xx/B)); let mode='new', a0=Math.floor(X/B);
      if(S.lr){ const ax=S.lr.a*B, bx=S.lr.b*B; if(Math.abs(X-ax)<7) mode='a'; else if(Math.abs(X-bx)<7) mode='b'; else if(X>ax&&X<bx) mode='in'; }
      const pre=ser(); let moved=false;
      cv.onpointermove=ev=>{ const xx=ev.clientX-r.left; if(!moved&&Math.abs(xx-X)<4) return; moved=true;
        if(mode==='a') S.lr.a=Math.min(bar(xx),S.lr.b-1); else if(mode==='b') S.lr.b=Math.max(bar(xx),S.lr.a+1);
        else { const b1=Math.floor(xx/B); S.lr={a:Math.max(0,Math.min(a0,b1)),b:Math.max(a0,b1)+1}; S.loop=true; }
        drawRuler(); renderTop(); };
      cv.onpointerup=()=>{ cv.onpointermove=null;
        if(!moved){ if(mode==='in'){ S.loop=!S.loop; toast('Loop '+(S.loop?'an':'aus')); } else if(mode==='new'){ S.lr={a:a0,b:a0+1}; S.loop=true; } }
        pushUndo(pre); drawRuler(); renderTop(); if(S.loop&&S.lr) toast(`🔁 Loop: Takt ${S.lr.a+1} bis ${S.lr.b} – wird beim Abspielen wiederholt.`,3000); };
      return; }
    // Spulen: klicken oder ziehen
    const was=Live.playing&&Live.mode==='song'; if(was) halt();
    const at=xx=>Math.max(0,xT(xx)); S.pos=at(X); updateTransport();
    cv.onpointermove=ev=>{ S.pos=at(ev.clientX-r.left); };
    cv.onpointerup=()=>{ cv.onpointermove=null; if(was) play(S.pos,'song'); };
  };
}
function loopRange(){ return S.loop&&S.lr&&S.lr.b>S.lr.a?S.lr:null; }
function setPos(p){ if(Live.playing&&Live.mode==='song'){ if(rec.on) return; play(p,'song'); } else { S.pos=p; } }

/* ============================================================
   Unteres Panel
   ============================================================ */
function renderPanel(){
  { const zb=$('#edZoomBox'); if(zb) zb.style.display=UI.tab==='editor'?'':'none'; }
  document.querySelectorAll('#tabs .tab').forEach(b=>b.classList.toggle('on',b.dataset.tab===UI.tab));
  const tr=selTrack(); $('#who').textContent=UI.tab==='master'||UI.tab==='mixer'?'':(tr?`→ ${ICONS[tr.type]} ${tr.name}`:'');
  const body=$('#panelBody'); body.innerHTML='';
  if(UI.tab==='mixer') return renderMixer(body);
  if(UI.tab==='master') return renderMaster(body);
  if(UI.tab==='kasten') return renderBaukasten(body);
  if(!tr){ body.appendChild(el('div','pdesc','Wähle links eine Spur aus (anklicken) – dann kannst du sie hier bearbeiten.')); return; }
  if(UI.tab==='sound') return renderSound(body,tr);
  if(tr.type==='drums') renderDrumEditor(body,tr);
  else if(tr.type==='guitar') renderGuitarEditor(body,tr);
  else if(tr.type==='bass') renderBassEditor(body,tr);
  else if(tr.type==='sampler') renderSamplerEditor(body,tr);
  else if(tr.type==='keys') renderKeysEditor(body,tr);
  else renderAudioEditor(body,tr);
}
const edPat=()=>{ const tr=selTrack(); return tr&&tr.patterns?tr.patterns[tr.cur]:null; };
const EDN=()=>patCols(edPat())*patLen(edPat());
const edCols=()=>{ const n=EDN(); return `repeat(${n},minmax(${n>24?11:n>16?16:22}px,var(--cw)))`; };
const isBeat=s=>((s%patCols(edPat()))*patStepT(edPat()))%beatT()===0;
const isBarStart=s=>s>0&&s%patCols(edPat())===0;
/* Raster eines Patterns umstellen – vorhandene Noten wandern auf die nächstliegende Position */
function setPatRes(tr,pat,res){ if(tr.type==='keys'){ pat.res=res==='n16'?undefined:res; return; } const o=patStepT(pat), n=(RES[res]||RES.n16).t; if(o===n) return;
  const cells={}, vel={}; const cols=Math.floor(TPB()/n);
  for(const [k,v] of Object.entries(pat.cells)){ const i=k.lastIndexOf(':'), row=k.slice(0,i), c=+k.slice(i+1); const nc=Math.round(c*o/n); if(nc<cols&&cells[row+':'+nc]==null) cells[row+':'+nc]=v; }
  if(pat.vel) for(const [c,v] of Object.entries(pat.vel)){ const nc=Math.round(+c*o/n); if(nc<cols&&vel[nc]==null) vel[nc]=v; }
  pat.cells=cells; if(pat.vel) pat.vel=vel; pat.res=res==='n16'?undefined:res; }
function patternBar(body,tr,extra){
  const bar=el('div','tool');
  bar.appendChild(el('span','','<b style="color:var(--muted)">PATTERN</b>'));
  const used=new Set(tr.arr.filter(x=>x!=null));
  for(let i=0;i<NPAT;i++){ const b=el('button','pbtn'+(i===tr.cur?' cur':'')+(used.has(i)?' used':''),PATN[i]);
    b.dataset.help=`Pattern ${PATN[i]}${tr.patterns[i].name?' („'+tr.patterns[i].name+'“)':''}: ein Takt zum Bearbeiten. Blauer Strich = wird im Song benutzt.`;
    b.onclick=()=>{ tr.cur=i; if(Live.mode==='pattern') Live.ppat=i; renderPanel(); drawLanes(); }; bar.appendChild(b); }
  const nm=el('input'); nm.type='text'; nm.placeholder='Name (z. B. Refrain)'; nm.value=tr.patterns[tr.cur].name; nm.style.width='130px';
  nm.dataset.help='Gib dem Pattern einen Namen, damit du den Überblick behältst.'; nm.onchange=()=>{mut(()=>tr.patterns[tr.cur].name=nm.value);drawLanes();}; bar.appendChild(nm);
  { const rs=el('select'); for(const [k,v] of Object.entries(RES)) rs.appendChild(new Option('Raster: '+v.n,k)); rs.value=tr.patterns[tr.cur].res||'n16';
    rs.dataset.help='Raster dieses Patterns: 16tel (Standard), 32tel (schnelle Wirbel, Double-Bass), 16tel-Triolen (Shuffle, Metal-Galopp in Triolen), Achtel-Triolen (Blues-Shuffle, 6/8-Gefühl) oder Achtel. Vorhandene Noten rutschen auf die nächste passende Stelle.';
    rs.onchange=()=>{ mut(()=>setPatRes(tr,tr.patterns[tr.cur],rs.value)); renderPanel(); drawLanes(); toast('Raster: '+RES[rs.value].n+' – '+patCols(tr.patterns[tr.cur])+' Kästchen pro Takt.'); }; bar.appendChild(rs); }
  { const ls=el('select'); for(const L of [1,2,3,4,6,8,12,16]) ls.appendChild(new Option('Länge: '+L+' Takt'+(L>1?'e':''),L)); ls.value=String(patLen(tr.patterns[tr.cur]));
    ls.dataset.help='Wie viele Takte dieses Pattern lang ist – z. B. ein 4-Takt-Riff am Stück. Beim Verlängern wird der Inhalt wiederholt, damit du gleich variieren kannst.';
    ls.onchange=()=>{ const L=+ls.value, pat=tr.patterns[tr.cur]; mut(()=>{ setPatLen(tr,pat,L); }); renderPanel(); drawLanes(); toast('Pattern ist jetzt '+L+' Takt'+(L>1?'e':'')+' lang. In der Spur mit 🖌 setzen oder bestehende Blöcke werden automatisch länger.'); }; bar.appendChild(ls); }
  bar.appendChild(el('div','sep'));
  const pl=el('button',Live.playing&&Live.mode==='pattern'?'on':'',Live.playing&&Live.mode==='pattern'?'⏹ Stopp':'▶ Anhören');
  pl.dataset.help='Spielt nur dieses Pattern in Schleife – zum Ausprobieren. Änderungen hörst du sofort.'; pl.onclick=()=>togglePatternPlay().then(()=>renderPanel()); bar.appendChild(pl);
  const cp=el('button','','📋 Kopieren nach'); cp.dataset.help='Kopiert dieses Pattern auf einen anderen Buchstaben – gut für Varianten.';
  cp.onclick=e=>{ const r=cp.getBoundingClientRect(); showMenu(r.left,r.bottom,[...PATN].map((L,i)=>[`→ ${L}${tr.patterns[i].name?' ('+tr.patterns[i].name+')':''}`,()=>{ mut(()=>{tr.patterns[i]=JSON.parse(JSON.stringify(tr.patterns[tr.cur])); tr.cur=i;}); renderPanel(); drawLanes(); }]).filter((_,i)=>i!==tr.cur)); };
  bar.appendChild(cp);
  const cl=el('button','','🗑 Leeren'); cl.dataset.help='Löscht alle Noten in diesem Pattern.'; cl.onclick=()=>{mut(()=>{ tr.patterns[tr.cur].cells={}; if(tr.type==='keys') tr.patterns[tr.cur].notes=[]; }); renderPanel(); drawLanes();}; bar.appendChild(cl);
  const fill=el('button','','🖌 Überall'); fill.dataset.help='Setzt dieses Pattern in alle leeren Takte des Songs.'; fill.onclick=()=>{mut(()=>{for(let b=0;b<S.bars;b++) if(tr.arr[b]==null) tr.arr[b]=tr.cur;}); drawLanes(); renderPanel();}; bar.appendChild(fill);
  if(tr.type==='guitar'||tr.type==='bass'){ const nb=el('button','','🎹 Als Einzelnoten bearbeiten'); nb.dataset.help='Wandelt die Spur in Einzelnoten um (wie MIDI im Profi-Studio): Jeder Ton liegt einzeln im Klavier-Editor – verschieben, länger/kürzer, Anschlag, Töne dazu oder weg. Gleicher Klang und Effekte. Das Original bleibt stumm zum Vergleich.'; nb.onclick=()=>convertToNotes(tr); bar.appendChild(nb); }
  if(tr.type==='guitar'&&!tr.link){ const tw=S.tracks.some(t=>t.link===tr.id);
    if(tw){ const wb=el('button','','🎸 Soundwand entfernen'); wb.dataset.help='Macht aus der Soundwand wieder eine einzelne Gitarre in der Mitte.'; wb.onclick=()=>unDouble(tr); bar.appendChild(wb); }
    else { const w4=el('button','','🎸🎸🎸🎸 Soundwand (4 Gitarren)'); w4.dataset.help='Wie im Studio: Die Gitarre wird viermal „eingespielt“ – zwei ganz außen links/rechts, zwei etwas weiter innen und leiser, jede mit leicht anderem Klang und Timing. Ergibt die dichte Ramones-Wand. Alle folgen automatisch allem, was du an der ersten Gitarre änderst.'; w4.onclick=()=>wallDouble(tr,false,4); bar.appendChild(w4);
      const w2=el('button','','🎸🎸 Doppeln (links/rechts)'); w2.dataset.help='Die Gitarre zweimal – eine ganz links, eine ganz rechts. Breiter, aber luftiger als die Soundwand mit vier.'; w2.onclick=()=>wallDouble(tr,false,2); bar.appendChild(w2); } }
  if(tr.type==='guitar'||tr.type==='bass'){ const tb=el('button','','🎼 Tabs'); tb.dataset.help='Zeigt die Spur als Tabs (Griffschrift mit Bundzahlen) – zum Nachspielen, Drucken oder an die Band schicken.'; tb.onclick=()=>openTabs(tr); bar.appendChild(tb); }
  if(extra) extra(bar);
  body.appendChild(bar);
}
function toolBar(body,items,cur,set,label){
  const bar=el('div','tool'); bar.appendChild(el('span','',`<b style="color:var(--muted)">${label}</b>`));
  for(const [v,txt,help] of items){ const b=el('button',v===cur?'on':'',txt); b.dataset.help=help; b.onclick=()=>{set(v); renderPanel();}; bar.appendChild(b); }
  body.appendChild(bar); return bar;
}
function gridPaint(grid,getCode,setCell,opt={}){ // generisches Malen im Raster
  let mode=null, adj=null; const done=new Set();
  const act=(c,e)=>{ const k=c.dataset.k; if(!k||done.has(k)) return; done.add(k); setCell(c,mode,e); };
  grid.onpointerdown=e=>{ const c=e.target.closest('.cell'); if(!c) return; e.preventDefault(); pushUndo(); done.clear();
    // Wie im Music Maker: Linksklick auf einen vorhandenen Schlag = Lautstärke nach Klickhöhe, hoch/runter ziehen = lauter/leiser; Rechtsklick löscht
    if(opt.vel&&e.button===0&&opt.vel.get(c)){ const v=velFromY(e,c); adj={c,y:e.clientY,v}; opt.vel.set(c,v); grid.setPointerCapture(e.pointerId); return; }
    mode=(e.button===2||getCode(c))?'erase':'set'; if(e.button!==2&&getCode(c)&&getCode(c)!==getCode(c,true)) mode='set'; act(c,e); grid.setPointerCapture(e.pointerId); };
  grid.onpointermove=e=>{ if(adj){ opt.vel.set(adj.c,Math.round(clamp(adj.v+(adj.y-e.clientY)*1.2,8,127)),true); return; } if(!mode) return; const c=document.elementFromPoint(e.clientX,e.clientY)?.closest('.cell'); if(c&&grid.contains(c)) act(c,e); };
  grid.onpointerup=()=>{ if(adj){ adj=null; drawLanes(); return; } if(mode){ mode=null; drawLanes(); } };
  grid.oncontextmenu=e=>e.preventDefault();
}
function velFromY(e,el){ const r=el.getBoundingClientRect(); return Math.round(clamp((1-(e.clientY-r.top)/r.height)*127,8,127)); }
function paintVelCell(c,v,s,palette){ const base=s%4===0?'#272b36':'#1f222b';
  if(!v){ c.style.background=''; return; } const col=palette?palette(v):(v>=115?'#ff6a3d':v>=70?'#d9334f':'#8a3a4b'); const pct=Math.round(v/127*100);
  c.style.background=`linear-gradient(to top, ${col} ${pct}%, ${base} ${pct}%)`; }
/* Lautstärke-Balken unter dem Raster: hoch = laut. Klicken/Ziehen in der Höhe stellt die Lautstärke ein. */
function velLane(body,cols,label,help,get,set,onChange){
  const lane=el('div','grid'); lane.style.gridTemplateColumns=cols; lane.style.marginTop='6px'; lane.dataset.help=help;
  const lb=el('div','rl',label); lb.style.height='72px'; lb.style.alignItems='flex-start'; lb.style.whiteSpace='normal'; lane.appendChild(lb);
  const cells=[];
  for(let s=0;s<EDN();s++){ const c=el('div','velcell'+(isBeat(s)?(isBarStart(s)?' b4 bs':' b4'):'')); const bar=el('div','velbar'); c.appendChild(bar); c.dataset.s=s; lane.appendChild(c); cells.push(c); }
  const draw=s=>{ const v=get(s), c=cells[s]; c.firstChild.style.height=v?Math.round(v/127*100)+'%':'0'; c.classList.toggle('has',!!v); c.title=v?('Lautstärke '+Math.round(v/127*100)+' %'):'kein Schlag'; };
  for(let s=0;s<EDN();s++) draw(s);
  let on=false;
  const act=e=>{ const c=document.elementFromPoint(e.clientX,e.clientY)?.closest('.velcell'); if(!c||!lane.contains(c)) return; const st=+c.dataset.s; if(!get(st)) return; set(st,velFromY(e,c)); draw(st); onChange&&onChange(st); };
  lane.onpointerdown=e=>{ if(!e.target.closest('.velcell')) return; e.preventDefault(); pushUndo(); on=true; lane.setPointerCapture(e.pointerId); act(e); };
  lane.onpointermove=e=>{ if(on) act(e); };
  lane.onpointerup=()=>{ if(on){ on=false; drawLanes(); } };
  body.appendChild(lane); return {draw};
}
function stepHeader(grid,labelW){ grid.appendChild(el('div')); const st=patStepT(edPat()); for(let s=0;s<EDN();s++) { const NC=patCols(edPat()), bi=Math.floor(s/NC), c=s%NC; grid.appendChild(el('div','stepnum'+(isBeat(s)?' beat':'')+(isBarStart(s)?' barst':''),c===0&&bi>0?'T'+(bi+1):isBeat(s)?String(Math.round(c*st/beatT())+1):'·')); } }

/* ---- Schlagzeug-Editor ---- */
function renderDrumEditor(body,tr){
  if(tr.dc&&tr.dc.on) renderDrummer(body,tr);
  patternBar(body,tr,bar=>{
    const dcb=el('button',tr.dc&&tr.dc.on?'on':'primary',tr.dc&&tr.dc.on?'🤖 Drumcomputer an':'🤖 Drumcomputer');
    dcb.dataset.help='Ein virtueller Schlagzeuger spielt den ganzen Song: Groove je Song-Teil, Fills, Becken, Improvisation – alles einstellbar.';
    dcb.onclick=()=>{ if(tr.dc&&tr.dc.on){ $('.dcwrap')?.scrollIntoView({block:'start'}); return; }
      const pn=(presetList(tr)[tr.preset]?.n||'')+' '+(S.name||''); const g=/metal|thrash|hardcore/i.test(pn)?'metal':/funk|disco/i.test(pn)?'funk':/jazz|swing/i.test(pn)?'jazz':/pop/i.test(pn)&&!/punk/i.test(pn)?'pop':/rock|grunge|stoner|doom/i.test(pn)?'rock':'punk';
      mut(()=>{ tr.dc=Object.assign(dcDefaults(),tr.dc||{},{on:true}); if(!tr.dc.genre||!(tr.dc.genre in DC_GENRES)) tr.dc.genre=g; if(!tr.dc._g){ tr.dc.genre=g; tr.dc._g=1; } dcGenerate(tr); });
      syncGraph(); drawLanes(); renderTracks(); renderPanel(); toast('🤖 Der Drumcomputer spielt jetzt den ganzen Song. Oben einstellen, dann ▶!',6000); };
    bar.appendChild(dcb);
    const lib=el('button','','📚 Grooves'); lib.dataset.help='Fertige Beats: Rock, Punk, Skate, D-Beat, Funk, Fills … einfach auswählen und anpassen.';
    lib.onclick=()=>{const r=lib.getBoundingClientRect(); showMenu(r.left,r.bottom,GROOVES.map(g=>[g.n,()=>{mut(()=>{tr.patterns[tr.cur].cells=drumCells(g.p); if(!tr.patterns[tr.cur].name) tr.patterns[tr.cur].name=g.n.split(' (')[0];}); renderPanel(); drawLanes();}]));}; bar.appendChild(lib);
    const rz=el('button','','🎲 Zufall'); rz.dataset.help='Würfelt einen Beat aus – „Der Würfel hat entschieden.“'; rz.onclick=()=>{ randomDrums(tr); renderPanel(); drawLanes(); }; bar.appendChild(rz);
    const ly=el('button','','🥁 Mein Aufbau'); ly.dataset.help='Welche Trommeln und Becken dein Schlagzeug hat. Im Editor erscheinen dann nur diese Zeilen, und der Drumcomputer spielt nur auf diesen Teilen – für jedes Kit.'; ly.onclick=openDrumLayout; bar.appendChild(ly);
  });
  toolBar(body,[['h','↕ Nach Klickhöhe','Neue Schläge: Lautstärke hängt davon ab, wie weit oben du ins Kästchen klickst. Vorhandene Schläge: Linksklick = Lautstärke nach Klickhöhe, hoch/runter ziehen = lauter/leiser. Rechtsklick löscht.'],[100,'● Normal','Normaler Schlag'],[127,'⬤ Betont','Betonter, harter Schlag (Akzent)'],[45,'· Leise (Ghost)','Ganz leiser Schlag – Ghost-Notes machen Funk-Grooves lebendig']],UI.drumVel,v=>UI.drumVel=v,'SCHLAG');
  const pat=tr.patterns[tr.cur];
  const grid=el('div','grid tall'); const COLS='150px '+edCols(); grid.style.gridTemplateColumns=COLS; grid.id='edGrid';
  stepHeader(grid);
  const rowName=id=>id.startsWith('x_')?(EXTRA[id.slice(2)]?.name||'?'):DRUM_MAP[id].n;
  if(!UI.velRow||!(DRUM_MAP[UI.velRow]||(UI.velRow.startsWith('x_')&&(tr.extra||[]).includes(UI.velRow.slice(2))))) UI.velRow=(DRUM_ROWS.find(r=>Object.keys(pat.cells).some(k=>k.startsWith(r.id+':')&&r.id==='snare'))||DRUM_ROWS.find(r=>Object.keys(pat.cells).some(k=>k.startsWith(r.id+':')))||DRUM_MAP.snare).id;
  const SHOW=drumRowsShown(pat);
  for(const r of DRUM_ROWS){ if(!SHOW.has(r.id)) continue;
    const lb=el('div','rl'+(r.id===UI.velRow?' focus':''),'▶ '+r.n); lb.dataset.help=`${r.n}: Klick = probehören und unten die Lautstärke-Balken dieser Trommel zeigen`; lb.onclick=()=>{ previewDrum(tr,r.id); UI.velRow=r.id; renderPanel(); }; grid.appendChild(lb);
    for(let s=0;s<EDN();s++){ const v=pat.cells[r.id+':'+s]||0; const c=el('div','cell'+(isBeat(s)?(isBarStart(s)?' b4 bs':' b4'):''));
      c.dataset.k=r.id+':'+s; c.dataset.s=s; paintVelCell(c,v,s); grid.appendChild(c); }
  }
  for(const xid of (tr.extra||[])){ const X=EXTRA[xid], id='x_'+xid;
    const lb=el('div','rl'+(id===UI.velRow?' focus':''));
    const nm=el('span','',(X?'▶ '+esc(X.name):'⚠️ fehlt')+(X&&X.license!=='free'&&X.license!=='attrib'?' <small title="Lizenz">'+LIC[X.license||'unknown'].short.split(' ')[0]+'</small>':'')); nm.style.cursor='pointer';
    nm.onclick=()=>{ if(X) previewDrum(tr,id); UI.velRow=id; renderPanel(); };
    const del=el('button','mini ghost','✕'); del.dataset.help='Zeile aus diesem Schlagzeug entfernen (der Sound bleibt in deiner Bibliothek)'; del.onclick=()=>{ mut(()=>{ tr.extra=tr.extra.filter(x=>x!==xid); }); renderPanel(); drawLanes(); };
    lb.append(nm,del); lb.dataset.help=X?`Eigener Sound „${X.name}“ – ${LIC[X.license||'unknown'].short}`:'Dieser Sound ist auf diesem PC nicht vorhanden.'; grid.appendChild(lb);
    for(let s=0;s<EDN();s++){ const v=pat.cells[id+':'+s]||0; const c=el('div','cell'+(isBeat(s)?(isBarStart(s)?' b4 bs':' b4'):'')); c.dataset.k=id+':'+s; c.dataset.s=s; paintVelCell(c,v,s,()=>'#4fc3ff'); grid.appendChild(c); } }
  let VL=null;
  gridPaint(grid,(c,cur)=>{ if(UI.drumVel==='h') return null; const v=pat.cells[c.dataset.k]; if(cur) return v===UI.drumVel?v:null; return v===UI.drumVel?v:null; },(c,mode,e)=>{
    const k=c.dataset.k; if(mode==='erase') delete pat.cells[k]; else pat.cells[k]= UI.drumVel==='h' ? velFromY(e,c) : UI.drumVel;
    paintVelCell(c,pat.cells[k],+c.dataset.s,k.startsWith('x_')?()=>'#4fc3ff':null);
    const [rid,st]=k.split(':'); if(rid===UI.velRow&&VL) VL.draw(+st);
    if(mode!=='erase') previewDrum(tr,rid); },
    {vel:{get:c=>pat.cells[c.dataset.k], set:(c,v,drag)=>{ const k=c.dataset.k; pat.cells[k]=v; paintVelCell(c,v,+c.dataset.s,k.startsWith('x_')?()=>'#4fc3ff':null);
      const [rid,st]=k.split(':'); if(rid===UI.velRow&&VL) VL.draw(+st); c.title='Lautstärke '+Math.round(v/127*100)+' %'; if(!drag) previewDrum(tr,rid); }}});
  body.appendChild(grid);
  const addX=el('button','','＋ Eigener Sound (Rassel, Shaker …)'); addX.style.margin='6px 0'; addX.dataset.help='Fügt eine Zeile mit einem eigenen Sound hinzu – aus deiner Bibliothek oder neu importiert.'; addX.onclick=()=>percMenu(tr,addX); body.appendChild(addX);
  VL=velLane(body,COLS,'Lautstärke:<br><b style="color:var(--accent2)">'+esc(rowName(UI.velRow))+'</b>','Lautstärke jedes Schlags: Balken hoch = laut, runter = leise. Klicken oder über mehrere Balken ziehen (z. B. für ein Crescendo). Welche Trommel: links auf den Namen klicken.',
    st=>pat.cells[UI.velRow+':'+st]||0, (st,v)=>{ pat.cells[UI.velRow+':'+st]=v; const c=grid.querySelector(`[data-k="${UI.velRow}:${st}"]`); if(c) paintVelCell(c,v,st,UI.velRow.startsWith('x_')?()=>'#4fc3ff':null); });
  { const hatAt=st=>['hhc','hhs','hho'].find(id=>pat.cells[id+':'+st]);
    const defO=id=>id==='hhc'?5:id==='hhs'?50:90;
    const HL=velLane(body,COLS,'Hi-Hat-<br>Öffnung','Wie weit die Hi-Hat bei jedem Schlag offen ist – wie das Pedal am echten Set: Balken unten = zu & knackig, etwas höher = zu, aber scheppernd (Ramones!), Mitte = halb offen, oben = offen (Teppich). Klicken oder ziehen.',
      st=>{ const id=hatAt(st); if(!id) return 0; const o=pat.hopen?.[st]??defO(id); return Math.max(4,Math.round(o*1.27)); },
      (st,v)=>{ pat.hopen=pat.hopen||{}; pat.hopen[st]=Math.round(v/1.27); });
    const hb=el('div','tool'); hb.appendChild(el('span','pdesc','Alle Hi-Hats in diesem Pattern:'));
    for(const [lab,o,h] of [['zu',5,'Geschlossen und knackig'],['scheppernd',30,'Geschlossen, aber locker getreten – das typische Ramones-Scheppern'],['halb offen',55,'Halb offen: „Tschhh“'],['Teppich',88,'Offen und durchrauschend – der Hi-Hat-Teppich']]){ const b=el('button','',lab); b.dataset.help=h; b.onclick=()=>{ mut(()=>{ pat.hopen=pat.hopen||{}; for(let st=0;st<EDN();st++) if(hatAt(st)) pat.hopen[st]=o; }); renderPanel(); }; hb.appendChild(b); }
    const rg=el('div','ctl'); rg.dataset.help='Nachklingen: Wie lange der alte Hi-Hat-Klang unter dem neuen weiterrauscht. Hoch = Teppich, niedrig = jeder Schlag sauber getrennt.';
    rg.appendChild(el('label','','Nachklingen')); const ri=el('input'); ri.type='range'; ri.min=0; ri.max=1; ri.step=.01; ri.value=tr.kit.hhRing||0; bindUndoRange(ri); ri.oninput=()=>{ tr.kit.hhRing=+ri.value; }; rg.appendChild(ri); hb.appendChild(rg); body.appendChild(hb); }
  body.appendChild(el('div','pdesc','So geht\'s: Klick in ein Kästchen = Schlag setzen, nochmal = weg. Ziehen = mehrere auf einmal. Jede Spalte ist eine 16tel, die Zahlen oben sind die 4 Schläge des Takts. Die offene Hi-Hat klingt natürlich aus – nur die geschlossene Hi-Hat würgt sie ab, wie beim echten Fußpedal.'));
}
function randomDrums(tr){
  const base=GROOVES.slice(0,15)[Math.floor(Math.random()*15)];
  mut(()=>{ const c=drumCells(base.p);
    for(let s=1;s<16;s+=2){ if(Math.random()<.12&&!c['kick:'+s]) c['kick:'+s]=90; if(Math.random()<.08&&!c['snare:'+s]) c['snare:'+s]=45; }
    if(Math.random()<.5) c['crash:0']=120;
    tr.patterns[tr.cur].cells=c; });
  toast('🎲 Der Würfel sagt: „'+base.n+'“ mit eigener Note.');
}

/* ---- Gitarren-Editor ---- */
const GT_SYM={d:'↓',u:'↑',D:'↓',U:'↑',x:'✕↓',X:'✕↑',s:'■'};
const GT_CLS={d:'g',u:'g',D:'gpm',U:'gpm',x:'gx',X:'gx',s:'gs'};
function cellGt(c,code,s,v){ c.className='cell'+(isBeat(s)?(isBarStart(s)?' b4 bs':' b4'):'')+(code?' '+GT_CLS[code]:''); c.innerHTML=code?(GT_SYM[code]+((code==='D'||code==='U')?'<small style="font-size:8px">pm</small>':'')):''; c.style.opacity=code&&code!=='s'?(0.4+0.6*(v??100)/127).toFixed(2):''; }
function gtToolCode(s){ const t=UI.gTool; if(t==='auto') return s%2?'u':'d'; if(t==='autoPM') return s%2?'U':'D'; return t; }
function renderGuitarEditor(body,tr){
  patternBar(body,tr,bar=>{
    const lib=el('button','','📚 Rhythmen'); lib.dataset.help='Fertige Anschlag-Rhythmen (Ramones-Achtel, Galopp, Funk …) – nimmt den gelb markierten Akkord.';
    lib.onclick=()=>{const r=lib.getBoundingClientRect(); showMenu(r.left,r.bottom,GTR_RHYTHMS.map(g=>[g.n,()=>{ mut(()=>{ const P=tr.patterns[tr.cur]; P.cells=gtrCells({r:g.r,c:Math.min(UI.focusRow,tr.chords.length-1)}); if(g.a){ P.vel={}; [...g.r].forEach((ch,i)=>{ if(ch!=='.') P.vel[i]=g.a[i]==='>'?118:g.a[i]==='-'?72:(ch==='u'||ch==='U'?84:96); }); } }); renderPanel(); drawLanes(); }]));}; bar.appendChild(lib);
    const rz=el('button','','🎲 Zufall'); rz.dataset.help='Würfelt einen Rhythmus mit deinen Akkorden.'; rz.onclick=()=>{ const R=GTR_RHYTHMS[Math.floor(Math.random()*GTR_RHYTHMS.length)]; const a=Math.floor(Math.random()*tr.chords.length), b=Math.floor(Math.random()*tr.chords.length);
      mut(()=>{ tr.patterns[tr.cur].cells=gtrCells({r:R.r,c:(a.toString(16).repeat(8)+b.toString(16).repeat(8))}); }); toast('🎲 „'+R.n+'“'); renderPanel(); drawLanes(); }; bar.appendChild(rz);
  });
  const tb=toolBar(body,[['auto','↓↑ Auto','Wie eine echte Schlaghand: auf geraden 16teln runter, auf ungeraden hoch. Für den Anfang perfekt.'],['autoPM','↓↑ Auto gedämpft','Wie Auto, aber gedämpft (Palm Mute) – der typische Punk/Metal-Chug'],
    ['d','↓ Runter','Abschlag (Downstroke): kräftig, alle Saiten'],['u','↑ Hoch','Aufschlag (Upstroke): etwas leiser, eher die hohen Saiten'],['D','↓ PM','Abschlag mit Handballen gedämpft (Palm Mute) – kurz und fett'],['U','↑ PM','Aufschlag gedämpft'],
    ['x','✕↓ Chuck runter','Abgedämpfter Anschlag nach unten (Dead Strum, „Chuck“): die Greifhand dämpft die Saiten, es macht nur „tschk“ – und der Akkord davor bricht ab. Typisch für Akustik-Pop, Funk, Reggae.'],['X','✕↑ Chuck hoch','Abgedämpfter Anschlag nach oben – wie ✕↓, nur Aufschlag'],['s','■ Abdämpfen','Lässt den Akkord an dieser Stelle verstummen (Stopp)']],UI.gTool,v=>UI.gTool=v,'ANSCHLAG');
  toolBar(body,[['n','● Normal','Neue Anschläge normal laut (Aufschläge etwas leiser, wie bei einer echten Hand)'],['a','⬤ Betont','Neue Anschläge betont – kräftig reingehauen (Akzent)'],['q','· Leise','Neue Anschläge leise und sanft (Ghost-Strum)']],UI.gAcc||'n',v=>UI.gAcc=v,'BETONUNG');
  const st=el('span'); st.innerHTML='<span style="color:var(--muted);margin-left:8px">Anschlag-Tempo</span>'; tb.appendChild(st);
  const sr=el('input'); sr.type='range'; sr.min=.3; sr.max=2.5; sr.step=.05; sr.value=tr.strum??1; sr.style.width='90px'; sr.dataset.help='Wie schnell die Saiten nacheinander erklingen. Links = hart & tight, rechts = lockeres Schrammeln.';
  bindUndoRange(sr); sr.oninput=()=>tr.strum=+sr.value; tb.appendChild(sr);
  { const gs=el('select'); gs.appendChild(new Option('Gitarren-Klang: Standard','')); if(window.INST_PACKS?.emily) gs.appendChild(new Option('🎸 '+window.INST_PACKS.emily.name,'emily')); gs.appendChild(new Option('🎸 Fender E-Gitarre (Single-Coil, 4 Wechsel-Aufnahmen)','fender')); gs.appendChild(new Option('🪵 Akustikgitarre Martin (älter, ruhig)','acoustic')); gs.appendChild(new Option('🎸 Akustikgitarre Stahlsaiten (jede Saite echt)','steel')); gs.appendChild(new Option('🪵 Archtop-Akustik (kräftiger)','archtop')); gs.appendChild(new Option('🎸 Halbakustik (Hollow-Body, Clean-Verstärker)','semi')); for(const [id,I] of Object.entries(INSTR)) gs.appendChild(new Option('⭐ Eigener Klang: '+I.name,'u:'+id)); gs.appendChild(new Option('＋ Eigenen Gitarren-Klang importieren…','__imp')); gs.value=tr.gtrSet||''; gs.style.marginLeft='8px';
    gs.dataset.help='Welche Gitarre spielt. „Epiphone (echt)“: echte Aufnahmen mit vier Anschlagstärken und wechselnden Aufnahmen – jeder Anschlag klingt etwas anders. „Standard“: der bisherige Klang. Beide laufen durch den Verstärker unter 🔊 Sound & Effekte.';
    gs.onchange=()=>{ if(gs.value==='__imp'){ gs.value=tr.gtrSet||''; openInstrImport(tr,id=>{ mut(()=>tr.gtrSet='u:'+id); renderPanel(); },'Gitarren-Klang'); return; } const was=tr.gtrSet; mut(()=>{ tr.gtrSet=gs.value||undefined;
      if(isSemi(tr)){ applyPreset(tr,0); tr.chords.forEach(c=>{ if(c.type==='P'||c.type==='P2') c.type='maj'; }); toast('🎸 Halbakustik: klarer Verstärker, volle Akkorde. Unter „Sound & Effekte“ gibt es „warm“ und „glitzernd“.',7000); }
      else if(isAcGtr(tr)){ applyPreset(tr,0); tr.fx.amp.on=false; tr.fx.double=.35; tr.chords.forEach(c=>{ if(c.type==='P'||c.type==='P2') c.type='maj'; }); toast('🪵 Akustikgitarre: Verstärker aus, Powerchords zu vollen Dur-Akkorden gemacht (bei Moll bitte umstellen).',7000); }
      else if(was==='acoustic'||was==='archtop'||was==='semi'||was==='steel'){ applyPreset(tr,0); } }); applyLive(tr); renderPanel(); previewGuitar(tr,UI.focusRow||0); }; tb.appendChild(gs); }
  { const ps=el('select'); ps.appendChild(new Option('Spielweise: Schrammeln (Anschlag)','strum')); for(const [k,v] of Object.entries(PICK_PAT)) ps.appendChild(new Option('🤏 Zupfen: '+v.n,k)); const up={...(CFG.userPicks||{}),...(S.picks||{})}; for(const [k,v] of Object.entries(up)) ps.appendChild(new Option('⭐ Mein Muster: '+v.n,k)); ps.appendChild(new Option('✏️ Eigenes Zupfmuster bauen…','__new')); if(tr.pick&&up[tr.pick]) ps.appendChild(new Option('✏️ „'+up[tr.pick].n+'“ bearbeiten…','__edit')); ps.value=tr.pick||'strum'; ps.style.marginLeft='8px';
    ps.dataset.help='Schrammeln = alle Saiten auf einmal (↓↑). Zupfen = Fingerpicking: Der Daumen spielt Grundton und Quinte, die Finger die hohen Saiten – die Saiten klingen schön ineinander. Beim Zupfen bestimmt das Pattern nur, WANN welcher Akkord gilt; gezupft wird automatisch nach Muster.';
    ps.onchange=()=>{ if(ps.value==='__new'||ps.value==='__edit'){ const ed=ps.value==='__edit'; ps.value=tr.pick||'strum'; openPickEditor(tr,ed?tr.pick:null); return; } if(up[ps.value]){ S.picks=S.picks||{}; S.picks[ps.value]=up[ps.value]; } mut(()=>tr.pick=ps.value==='strum'?undefined:ps.value); if(tr.pick&&!isAcGtr(tr)) toast('Tipp: Zupfen klingt am schönsten mit „🪵 Akustikgitarre ruhig“ und Preset „Floating“.',6000); }; tb.appendChild(ps); }
  const pat=tr.patterns[tr.cur];
  const grid=el('div','grid'); grid.style.gridTemplateColumns='230px '+edCols(); grid.id='edGrid';
  stepHeader(grid);
  tr.chords.forEach((ch,r)=>{
    const lb=el('div','rl'+(r===UI.focusRow?' focus':''));
    const pb=el('button','mini','▶'); pb.dataset.help='Akkord probehören'; pb.onclick=()=>{UI.focusRow=r; previewGuitar(tr,r); renderPanel();};
    const rs=el('select'); NOTE_NAMES.forEach((n,i)=>rs.appendChild(new Option(n,i))); rs.value=ch.root; rs.dataset.help='Grundton des Akkords';
    const ts=el('select'); Object.entries(CHORD_TYPES).forEach(([k,v])=>ts.appendChild(new Option(v,k))); ts.value=ch.type; ts.style.width='105px';
    ts.dataset.help='Akkord-Art. Powerchord = DER Punk/Rock-Akkord (Grundton+Quinte+Oktave). Dur = fröhlich, Moll = traurig, 9 = Funk.';
    rs.onchange=()=>{mut(()=>ch.root=+rs.value); previewGuitar(tr,r); drawLanes();}; ts.onchange=()=>{mut(()=>ch.type=ts.value); previewGuitar(tr,r);};
    const del=el('button','mini ghost','✕'); del.dataset.help='Akkord-Zeile entfernen'; del.onclick=()=>{ if(tr.chords.length<2) return; mut(()=>{ tr.chords.splice(r,1); for(const p of tr.patterns){ const n={}; for(const [k,v] of Object.entries(p.cells)){ const [rr,ss]=k.split(':').map(Number); if(rr<r) n[k]=v; else if(rr>r) n[(rr-1)+':'+ss]=v; } p.cells=n; } }); renderPanel(); drawLanes(); };
    lb.append(pb,rs,ts,del); lb.onclick=e=>{ if(e.target===lb){UI.focusRow=r;renderPanel();} };
    grid.appendChild(lb);
    for(let s=0;s<EDN();s++){ const c=el('div'); c.dataset.k=r+':'+s; c.dataset.s=s; cellGt(c,pat.cells[r+':'+s],s,pat.vel?.[s]); grid.appendChild(c); }
  });
  gridPaint(grid,(c,cur)=>{ const v=pat.cells[c.dataset.k]; if(cur) return v===gtToolCode(+c.dataset.s)?v:null; return v; },(c,mode)=>{
    const [r,s]=c.dataset.k.split(':').map(Number);
    if(mode==='erase'){ delete pat.cells[c.dataset.k]; cellGt(c,null,s); return; }
    for(let rr=0;rr<tr.chords.length;rr++){ if(pat.cells[rr+':'+s]){ delete pat.cells[rr+':'+s]; const o=grid.querySelector(`[data-k="${rr}:${s}"]`); if(o) cellGt(o,null,s);} }
    const code=gtToolCode(s); pat.cells[c.dataset.k]=code; const A=UI.gAcc||'n'; pat.vel=pat.vel||{}; pat.vel[s]=A==='a'?118:A==='q'?66:(code==='u'||code==='U'?84:96);
    cellGt(c,code,s,pat.vel[s]); UI.focusRow=r; if(VLg) VLg.draw(s);
  },{vel:{get:c=>{ const v=pat.cells[c.dataset.k]; return v&&v===gtToolCode(+c.dataset.s)?v:null; },
    set:(c,v,drag)=>{ const s=+c.dataset.s; pat.vel=pat.vel||{}; pat.vel[s]=v; cellGt(c,pat.cells[c.dataset.k],s,v); if(VLg) VLg.draw(s); c.title='Lautstärke '+Math.round(v/127*100)+' %'; if(!drag) previewGuitar(tr,+c.dataset.k.split(':')[0]); }}});
  body.appendChild(grid);
  const hasEv=st=>{ for(let rr=0;rr<tr.chords.length;rr++){ const cc=pat.cells[rr+':'+st]; if(cc&&cc!=='s') return true; } return false; };
  let VLg=velLane(body,'230px '+edCols(),'Lautstärke<br>der Anschläge','Wie hart jeder Anschlag gespielt wird: Balken hoch = kräftig, runter = sanft. Klicken oder ziehen.',
    st=>hasEv(st)?(pat.vel?.[st]??100):0, (st,v)=>{ pat.vel=pat.vel||{}; pat.vel[st]=v; for(let rr=0;rr<tr.chords.length;rr++){ const c=grid.querySelector(`[data-k="${rr}:${st}"]`); if(c&&pat.cells[rr+':'+st]) cellGt(c,pat.cells[rr+':'+st],st,v); } });
  const add=el('button','','＋ Akkord'); add.dataset.help='Neue Akkord-Zeile hinzufügen'; add.style.marginTop='8px';
  add.onclick=()=>{ if(tr.chords.length>=10) return toast('Maximal 10 Akkorde – „Mehr geht nicht, mehr ist nicht drin.“'); mut(()=>tr.chords.push(C(7))); renderPanel(); };
  body.appendChild(add);
  body.appendChild(el('div','pdesc','So geht\'s: Jede Zeile ist ein Akkord, jede Spalte eine 16tel. Klick setzt einen Anschlag – mit dem oben gewählten Werkzeug. Pro Spalte klingt immer nur ein Akkord. Ein Akkord klingt so lange, bis der nächste kommt (oder ■ abdämpft). Tipp: Für Punk „↓ Runter“ auf jede zweite Spalte = Ramones-Achtel.'));
}

/* ---- Bass-Editor ---- */
const BS_SYM={o:'●',g:'◦',s:'■'}, BS_CLS={o:'g',g:'gx',s:'gs'};
function cellBs(c,code,s,v){ c.className='cell'+(isBeat(s)?(isBarStart(s)?' b4 bs':' b4'):'')+(code?' '+BS_CLS[code]:''); c.textContent=code?BS_SYM[code]:''; c.style.opacity=code&&code!=='s'?(0.4+0.6*(v??100)/127).toFixed(2):''; }
function renderBassEditor(body,tr){
  patternBar(body,tr,bar=>{
    const lib=el('button','','📚 Rhythmen'); lib.dataset.help='Fertige Bass-Rhythmen – nimmt den gelb markierten Ton.';
    lib.onclick=()=>{const r=lib.getBoundingClientRect(); showMenu(r.left,r.bottom,BASS_RHYTHMS.map(g=>[g.n,()=>{ mut(()=>{ const c={}; for(let s=0;s<EDN();s++) if(g.r[s]!=='.') c[Math.min(UI.focusRow,tr.notes.length-1)+':'+s]=g.r[s]; tr.patterns[tr.cur].cells=c; }); renderPanel(); drawLanes(); }]));}; bar.appendChild(lib);
    const fg=el('button','','🔗 Aus Gitarre'); fg.dataset.help='Baut die Basslinie automatisch aus der Gitarre: gleiche Grundtöne, gleiche Song-Struktur. Super Startpunkt!';
    fg.onclick=()=>{ const g=S.tracks.find(t=>t.type==='guitar'); if(!g) return toast('Keine programmierte Gitarre gefunden.'); const r=fg.getBoundingClientRect();
      showMenu(r.left,r.bottom,[['Gleicher Rhythmus wie die Gitarre',()=>bassFollow(tr,g,'follow')],['Achtel auf dem Grundton',()=>bassFollow(tr,g,'o.o.o.o.o.o.o.o.')],['Viertel auf dem Grundton',()=>bassFollow(tr,g,'o...o...o...o...')],['Galopp',()=>bassFollow(tr,g,'o.ooo.ooo.ooo.oo')]]); };
    bar.appendChild(fg);
  });
  toolBar(body,[['o','● Ton','Normaler Ton'],['g','◦ Dead Note','Abgedämpfter Ton – perkussiv, wichtig für Funk'],['s','■ Stopp','Ton abdämpfen']],UI.bTool,v=>UI.bTool=v,'NOTE');
  const tones=el('select'); [['pick','Plektrum'],['finger','Finger']].forEach(([v,n])=>tones.appendChild(new Option(n,v))); tones.value=tr.bassTone; tones.dataset.help='Plektrum = knurrig, mit Biss (Punk). Finger = weicher, runder (Funk, Soul).';
  tones.onchange=()=>mut(()=>tr.bassTone=tones.value); body.lastChild.appendChild(el('span','','<span style="color:var(--muted);margin-left:8px">Spielweise</span>')); body.lastChild.appendChild(tones);
  { const is=el('select'); is.appendChild(new Option('Bass-Klang: Standard','')); for(const [k,P] of Object.entries(window.INST_PACKS||{})) if(k!=='emily') is.appendChild(new Option('🎸 '+P.name,k)); for(const [id,I] of Object.entries(INSTR)) is.appendChild(new Option('⭐ Eigener Klang: '+I.name,'u:'+id)); is.appendChild(new Option('＋ Eigenen Bass-Klang importieren…','__imp')); is.value=tr.bassSet||'';
    is.dataset.help='Welcher Bass spielt. „Squier Jazz Bass (echt)“: echte Aufnahmen mit vier Anschlagstärken und wechselnden Aufnahmen – klingt bei jedem Ton etwas anders, wie ein echter Bassist. „Standard“: der bisherige Klang.';
    is.onchange=()=>{ if(is.value==='__imp'){ is.value=tr.bassSet||''; openInstrImport(tr,id=>{ mut(()=>tr.bassSet='u:'+id); renderPanel(); },'Bass-Klang'); return; } mut(()=>tr.bassSet=is.value||undefined); previewBassNote(tr); }; body.lastChild.appendChild(is); }
  const pat=tr.patterns[tr.cur];
  const grid=el('div','grid'); grid.style.gridTemplateColumns='190px '+edCols(); grid.id='edGrid';
  stepHeader(grid);
  tr.notes.forEach((nt,r)=>{
    const lb=el('div','rl'+(r===UI.focusRow?' focus':''));
    const pb=el('button','mini','▶'); pb.dataset.help='Ton probehören'; pb.onclick=()=>{UI.focusRow=r; previewBass(tr,r); renderPanel();};
    const ns=el('select'); for(let m=28;m<=55;m++) ns.appendChild(new Option(noteName(m)+(m===28?' (tiefe E-Saite)':m===33?' (A-Saite)':m===38?' (D-Saite)':m===43?' (G-Saite)':''),m)); ns.value=nt.midi;
    ns.dataset.help='Welcher Ton auf dem Bass. Zahl = Oktave (1 = tief, 2 = mittel).'; ns.onchange=()=>{mut(()=>nt.midi=+ns.value); previewBass(tr,r);};
    const del=el('button','mini ghost','✕'); del.onclick=()=>{ if(tr.notes.length<2) return; mut(()=>{ tr.notes.splice(r,1); for(const p of tr.patterns){ const n={}; for(const [k,v] of Object.entries(p.cells)){ const [rr,ss]=k.split(':').map(Number); if(rr<r) n[k]=v; else if(rr>r) n[(rr-1)+':'+ss]=v; } p.cells=n; } }); renderPanel(); drawLanes(); };
    lb.append(pb,ns,del); lb.onclick=e=>{ if(e.target===lb){UI.focusRow=r;renderPanel();} }; grid.appendChild(lb);
    for(let s=0;s<EDN();s++){ const c=el('div'); c.dataset.k=r+':'+s; c.dataset.s=s; cellBs(c,pat.cells[r+':'+s],s,pat.vel?.[s]); grid.appendChild(c); }
  });
  gridPaint(grid,(c,cur)=>{ const v=pat.cells[c.dataset.k]; if(cur) return v===UI.bTool?v:null; return v; },(c,mode)=>{
    const [r,s]=c.dataset.k.split(':').map(Number);
    if(mode==='erase'){ delete pat.cells[c.dataset.k]; cellBs(c,null,s); return; }
    for(let rr=0;rr<tr.notes.length;rr++){ if(pat.cells[rr+':'+s]){ delete pat.cells[rr+':'+s]; const o=grid.querySelector(`[data-k="${rr}:${s}"]`); if(o) cellBs(o,null,s);} }
    pat.cells[c.dataset.k]=UI.bTool; cellBs(c,UI.bTool,s,pat.vel?.[s]); UI.focusRow=r; if(UI.bTool!=='s') previewBass(tr,r); if(VLb) VLb.draw(s);
  });
  body.appendChild(grid);
  const hasB=st=>{ for(let rr=0;rr<tr.notes.length;rr++){ const cc=pat.cells[rr+':'+st]; if(cc&&cc!=='s') return true; } return false; };
  let VLb=velLane(body,'190px '+edCols(),'Lautstärke<br>der Töne','Wie kräftig jeder Ton gespielt wird: Balken hoch = laut, runter = leise. Klicken oder ziehen.',
    st=>hasB(st)?(pat.vel?.[st]??100):0, (st,v)=>{ pat.vel=pat.vel||{}; pat.vel[st]=v; for(let rr=0;rr<tr.notes.length;rr++){ const c=grid.querySelector(`[data-k="${rr}:${st}"]`); if(c&&pat.cells[rr+':'+st]) cellBs(c,pat.cells[rr+':'+st],st,v); } });
  const add=el('button','','＋ Ton'); add.style.marginTop='8px'; add.onclick=()=>{ if(tr.notes.length>=12) return; mut(()=>tr.notes.push({midi:31})); renderPanel(); }; body.appendChild(add);
  body.appendChild(el('div','pdesc','Tipp: „🔗 Aus Gitarre“ baut dir in einer Sekunde eine passende Basslinie zur programmierten Gitarre – danach kannst du sie hier verfeinern.'));
}
function renderSamplerEditor(body,tr){
  patternBar(body,tr);
  const tb=toolBar(body,[['o','● Ton','Ton anschlagen. Pro Spalte dürfen mehrere Töne klingen (Akkorde!).'],['s','■ Stopp','Ton in dieser Zeile abdämpfen']],UI.sTool||'o',v=>UI.sTool=v,'NOTE');
  const is=el('select'); is.appendChild(new Option('– Instrument wählen –','')); for(const [id,x] of Object.entries(INSTR)) is.appendChild(new Option(x.name+' – '+LIC[x.license||'unknown'].short,id)); is.value=tr.instr||'';
  is.dataset.help='Welches deiner Instrumente diese Spur spielt.'; is.onchange=()=>mut(()=>tr.instr=is.value||null);
  const ib=el('button','','＋ Instrument importieren'); ib.onclick=()=>openInstrImport(tr);
  const hs=el('select'); [['ring','Ausklingen lassen'],['short','Kurz (Stakkato)'],['mono','Einstimmig']].forEach(([v,n])=>hs.appendChild(new Option(n,v))); hs.value=tr.hold||'ring';
  hs.dataset.help='Ausklingen = Ton klingt, bis dieselbe Zeile wieder spielt. Kurz = nur so lang wie das Kästchen. Einstimmig = jeder neue Ton beendet den alten (wie eine Flöte).'; hs.onchange=()=>mut(()=>tr.hold=hs.value);
  const om=el('button','mini','−'), op=el('button','mini','＋'), ol=el('span','',' Oktave '+((tr.octave||0)>0?'+':'')+(tr.octave||0)+' ');
  om.onclick=()=>{ mut(()=>tr.octave=Math.max(-3,(tr.octave||0)-1)); renderPanel(); }; op.onclick=()=>{ mut(()=>tr.octave=Math.min(3,(tr.octave||0)+1)); renderPanel(); };
  tb.append(el('div','sep'),is,ib,el('div','sep'),hs,el('div','sep'),om,ol,op);
  if(!tr.instr||!INSTR[tr.instr]) body.appendChild(el('div','pdesc','⚠️ Noch kein Instrument gewählt. Importiere eins (z. B. einen einzelnen Klavier-, Orgel- oder Synth-Ton) – dann kannst du hier Melodien und Akkorde programmieren.'));
  const pat=tr.patterns[tr.cur];
  const grid=el('div','grid'); const COLS='190px '+edCols(); grid.style.gridTemplateColumns=COLS; grid.id='edGrid';
  stepHeader(grid);
  const prev=r=>ensureAudio().then(()=>{ const G=Live.G; if(!G.tracks[tr.id]) buildTrack(G,tr); playSampler(G,tr,'o',r,Live.ac.currentTime+0.01,100,0.25); });
  tr.notes.forEach((nt,r)=>{
    const lb=el('div','rl'); const pb=el('button','mini','▶'); pb.onclick=()=>prev(r);
    const ns=el('select'); for(let m=24;m<=96;m++) ns.appendChild(new Option(noteName(m),m)); ns.value=nt.midi; ns.onchange=()=>{ mut(()=>nt.midi=+ns.value); prev(r); };
    const del=el('button','mini ghost','✕'); del.onclick=()=>{ if(tr.notes.length<2) return; mut(()=>{ tr.notes.splice(r,1); for(const p of tr.patterns){ const n={}; for(const [k,v] of Object.entries(p.cells)){ const [rr,ss]=k.split(':').map(Number); if(rr<r) n[k]=v; else if(rr>r) n[(rr-1)+':'+ss]=v; } p.cells=n; } }); renderPanel(); drawLanes(); };
    lb.append(pb,ns,del); grid.appendChild(lb);
    for(let s=0;s<EDN();s++){ const c=el('div'); c.dataset.k=r+':'+s; c.dataset.s=s; cellBs(c,pat.cells[r+':'+s],s,pat.vel?.[s]); grid.appendChild(c); }
  });
  let VLs=null;
  gridPaint(grid,(c,cur)=>{ const v=pat.cells[c.dataset.k]; if(cur) return v===(UI.sTool||'o')?v:null; return v; },(c,mode)=>{
    const [r,s]=c.dataset.k.split(':').map(Number);
    if(mode==='erase'){ delete pat.cells[c.dataset.k]; cellBs(c,null,s); if(VLs) VLs.draw(s); return; }
    const code=UI.sTool||'o'; pat.cells[c.dataset.k]=code; cellBs(c,code,s,pat.vel?.[s]); if(code==='o') prev(r); if(VLs) VLs.draw(s);
  });
  body.appendChild(grid);
  const hasS=st=>{ for(let rr=0;rr<tr.notes.length;rr++){ const cc=pat.cells[rr+':'+st]; if(cc&&cc!=='s') return true; } return false; };
  VLs=velLane(body,COLS,'Lautstärke<br>der Töne','Wie laut die Töne in dieser Spalte gespielt werden. Klicken oder ziehen.',
    st=>hasS(st)?(pat.vel?.[st]??100):0, (st,v)=>{ pat.vel=pat.vel||{}; pat.vel[st]=v; for(let rr=0;rr<tr.notes.length;rr++){ const c=grid.querySelector(`[data-k="${rr}:${st}"]`); if(c&&pat.cells[rr+':'+st]) cellBs(c,pat.cells[rr+':'+st],st,v); } });
  const tools=el('div','tool'); tools.style.marginTop='8px';
  const add=el('button','','＋ Ton'); add.onclick=()=>{ mut(()=>tr.notes.unshift({midi:Math.min(96,(tr.notes[0]?.midi||60)+1)})); renderPanel(); };
  const sc=el('button','','🎼 Zeilen = Tonleiter'); sc.dataset.help='Füllt die Zeilen mit einer Dur- oder Moll-Tonleiter – dann liegt jeder Klick richtig.'; sc.onclick=()=>{ const r=sc.getBoundingClientRect(); const items=[];
    for(let k=0;k<12;k++) for(const mn of [false,true]) items.push([NOTE_NAMES[k]+(mn?'-Moll':'-Dur'),()=>{ mut(()=>{ const sc2=SCALES[mn?'min':'maj']; const base=60+k-(k>6?12:0); tr.notes=[...sc2.map(d=>base+d),base+12].reverse().map(m=>({midi:m})); for(const p of tr.patterns) p.cells={}; }); renderPanel(); drawLanes(); }]);
    showMenu(r.left,r.bottom,items); };
  tools.append(add,sc); body.appendChild(tools);
}
function bassFollow(tr,g,R){
  mut(()=>{ tr.notes=[]; for(let i=0;i<NPAT;i++){ tr.patterns[i]=bassFromGuitar(tr,g,g.patterns[i],R); tr.patterns[i].name=g.patterns[i].name; }
    if(!tr.notes.length) tr.notes=[{midi:28}]; tr.arr=g.arr.slice(); });
  renderPanel(); drawLanes(); toast('Basslinie aus der Gitarre gebaut 🔗 – Song-Struktur gleich mit übernommen.');
}


/* ============================================================
   Tasten-Spur: Klavier-Editor (Piano-Roll)
   ============================================================ */
const CHORD_PC={maj:[0,4,7],min:[0,3,7],'7':[0,4,7,10],m7:[0,3,7,10],'9':[0,4,7,10,14],P:[0,7],P2:[0,7],one:[0],oct:[0,12],sus4:[0,5,7],sus2:[0,2,7],dim:[0,3,6],maj7:[0,4,7,11]};
const STAMPS=[['','Einzelton'],['maj','Dur-Akkord'],['min','Moll-Akkord'],['7','Sept (7)'],['m7','Moll 7'],['maj7','Major 7'],['sus4','sus4'],['sus2','sus2'],['dim','vermindert'],['oct','Oktave']];
const KLEN=[[3,'1/32'],[6,'1/16'],[12,'1/8'],[24,'1/4'],[48,'1/2'],[96,'1 Takt']];
const isBlack=m=>[1,3,6,8,10].includes(((m%12)+12)%12);
function rhVoice(pcs,center=64){ return pcs.map(pc=>{ let n=center-6+(((pc-(center-6))%12)+12)%12; return n; }).sort((a,b)=>a-b); }
function previewKey(tr,m,v=100){ ensureAudio().then(()=>{ const G=Live.G; if(!G.tracks[tr.id]) buildTrack(G,tr); playKeys(G,tr,m+(tr.octave||0)*12,v,Live.ac.currentTime+.01,.45); }); }
function renderKeysEditor(body,tr){
  patternBar(body,tr,bar=>{
    const fg=el('button','','🔗 Aus Gitarre'); fg.dataset.help='Baut die Klavier-/Keys-Begleitung automatisch aus den Akkorden der Gitarre – gleiche Song-Struktur. Danach kannst du alles verfeinern.';
    fg.onclick=()=>{ const g=S.tracks.find(t=>t.type==='guitar'); if(!g) return toast('Keine programmierte Gitarre gefunden.'); const r=fg.getBoundingClientRect();
      showMenu(r.left,r.bottom,[['🎹 Akkorde halten (Fläche, Orgel, Streicher)',()=>keysFollow(tr,g,'hold')],['🎹 Achtel-Anschlag (Rock/Pop-Piano)',()=>keysFollow(tr,g,'pulse')],['🎹 Ballade (links Bass, rechts Akkorde)',()=>keysFollow(tr,g,'ballad')],['🎹 Arpeggio (Töne nacheinander)',()=>keysFollow(tr,g,'arp')],['🎹 Wie die Gitarre (gleicher Rhythmus)',()=>keysFollow(tr,g,'follow')]]); };
    bar.appendChild(fg); });
  const pat=tr.patterns[tr.cur]; pat.notes=pat.notes||[];
  const tb=el('div','tool');
  const is=el('select'); for(const [k,v] of Object.entries(KEY_INST)) is.appendChild(new Option(v.name,k)); is.value=tr.inst||'piano';
  is.dataset.help='Welches Instrument diese Spur spielt. '+Object.values(KEY_INST).map(v=>v.name+': '+v.desc).join(' · ');
  is.onchange=()=>{ mut(()=>{ const was=KEY_INST[tr.inst]?.amp; tr.inst=is.value; tr.pedal=tr.inst==='piano'||tr.inst==='yamaha'; if(KEY_INST[tr.inst].amp&&!was) applyPreset(tr,0); else if(!KEY_INST[tr.inst].amp&&was) applyPreset(tr,0); if(tr.inst==='organ'){ tr.fx.mod={type:'chorus',depth:.6,mix:.5,rate:'1/8',speed:.55,pos:.5}; tr.fx.drive=Math.max(tr.fx.drive,.15);} }); applyLive(tr); renderPanel(); drawLanes(); };
  tb.appendChild(el('span','','<b style="color:var(--muted)">INSTRUMENT</b>')); tb.appendChild(is);
  if(tr.inst==='organ'){ const os=el('select'); for(const [k,v] of [['rock','Register: Rock (888)'],['full','Register: Volles Werk'],['jazz','Register: Jazz'],['gospel','Register: Gospel'],['soft','Register: Sanft']]) os.appendChild(new Option(v,k)); os.value=tr.organ||'rock';
    os.dataset.help='Die Zugriegel der Orgel: welche Obertöne mitklingen. Rock = satt und druckvoll, Volles Werk = schreiend (Deep Purple), Sanft = weich.'; os.onchange=()=>mut(()=>tr.organ=os.value); tb.appendChild(os); }
  const pd=el('label','chk'); pd.innerHTML=`<input type="checkbox" ${tr.pedal?'checked':''}> Haltepedal`; pd.dataset.help='Wie das rechte Pedal am Klavier: Töne klingen bis zum Ende des Takts weiter, auch wenn die Note kürzer ist. Für Balladen schön voll.';
  pd.querySelector('input').onchange=e=>mut(()=>tr.pedal=e.target.checked); tb.appendChild(pd);
  const oc=el('select'); for(let o=-2;o<=2;o++) oc.appendChild(new Option('Oktave '+(o>0?'+':'')+o,o)); oc.value=tr.octave||0; oc.dataset.help='Verschiebt alles eine Oktave höher/tiefer, ohne die Noten zu ändern.'; oc.onchange=()=>mut(()=>tr.octave=+oc.value); tb.appendChild(oc);
  tb.appendChild(el('div','sep'));
  const ls=el('select'); for(const [t,n] of KLEN) ls.appendChild(new Option('Neue Note: '+n,t)); ls.value=UI.kLen||12; ls.dataset.help='Wie lang eine neu gesetzte Note ist. Ziehen am rechten Rand einer Note macht sie länger/kürzer.'; ls.onchange=()=>UI.kLen=+ls.value; tb.appendChild(ls);
  const ss=el('select'); for(const [k,n] of STAMPS) ss.appendChild(new Option('Klick setzt: '+n,k)); ss.value=UI.kStamp||''; ss.dataset.help='Akkord-Stempel: Ein Klick setzt gleich einen ganzen Akkord mit diesem Ton als Grundton – ohne Musiktheorie.'; ss.onchange=()=>UI.kStamp=ss.value; tb.appendChild(ss);
  const ck=el('button',UI.kChuck?'on':'','✕ Chuck'); ck.dataset.help='Chuck / Dead Note: neue Noten werden abgedämpft gespielt – nur „tschk“, ohne Ton, und was davor klingt, bricht ab. Für Riffs und Powerchords. Vorhandene Note umschalten: Shift + Klick.'; ck.onclick=()=>{ UI.kChuck=!UI.kChuck; renderPanel(); }; tb.appendChild(ck);
  body.appendChild(tb);
  if(!INSTP.piano && KEY_INST[tr.inst||'piano'].pack) body.appendChild(el('div','pdesc','⏳ Die echten Klavier-/Gitarren-/Streicher-Aufnahmen werden noch geladen …'));
  // --- Piano-Roll ---
  const T=TPB(), L=patLen(pat), total=T*L, snap=patStepT(pat), RH=13, LO=24, HI=108, KW=46;
  const wrap=el('div','proll'); body.appendChild(wrap);
  const avail=Math.max(600,(body.clientWidth||window.innerWidth-60)-KW-20), ppt=Math.max(avail/total, L>2?1.1:2), W=Math.ceil(total*ppt), H=(HI-LO+1)*RH;
  const kc=el('canvas','pkeys'); kc.width=KW; kc.height=H; const gc=el('canvas','pgrid'); gc.width=W; gc.height=H;
  const inner=el('div','pinner'); inner.append(kc,gc); wrap.appendChild(inner);
  const yOf=m=>(HI-m)*RH, mOf=y=>HI-Math.floor(y/RH), xOf=t=>t*ppt, tOf=x=>x/ppt;
  const drawKeys=()=>{ const x=kc.getContext('2d'); for(let m=LO;m<=HI;m++){ const y=yOf(m); x.fillStyle=isBlack(m)?'#1b1d24':'#e9e9ef'; x.fillRect(0,y,KW,RH); x.fillStyle='#0006'; x.fillRect(0,y+RH-1,KW,1);
      if(m%12===0){ x.fillStyle=isBlack(m)?'#fff':'#333'; x.font='bold 10px Segoe UI'; x.fillText('C'+(m/12-1),KW-24,y+RH-3); } } };
  let sel=null, hover=null;
  const draw=()=>{ const x=gc.getContext('2d'); x.clearRect(0,0,W,H);
    for(let m=LO;m<=HI;m++){ x.fillStyle=isBlack(m)?'#111318':'#171a20'; x.fillRect(0,yOf(m),W,RH); if(m%12===0){ x.fillStyle='#2a2e3a'; x.fillRect(0,yOf(m)+RH-1,W,1);} }
    for(let t=0;t<=total;t+=snap){ x.fillStyle=t%T===0?'#4a5060':t%beatT()===0?'#2b2f3a':'#1d2028'; x.fillRect(Math.round(xOf(t)),0,t%T===0?2:1,H); }
    for(const n of pat.notes){ const X=xOf(n.t), Y=yOf(n.m), w=Math.max(3,xOf(n.len)-1), a=.45+.55*((n.v??100)/127);
      x.fillStyle=n===sel?'#fff':tr.color; x.globalAlpha=a; x.fillRect(X+1,Y+1,w,RH-2); x.globalAlpha=1; x.fillStyle='#0008'; x.fillRect(X+w-2,Y+2,2,RH-4);
      if(n.x){ x.fillStyle='#555b6e'; x.fillRect(X+1,Y+1,w,RH-2); x.fillStyle='#fff'; x.font='bold 10px Segoe UI'; x.fillText('✕',X+2,Y+RH-3); }
      else if(w>26){ x.fillStyle='#000c'; x.font='9px Segoe UI'; x.fillText(noteName(n.m),X+3,Y+RH-3); } }
    if(Live.playing&&Live.mode==='pattern'&&Live.ptrack===tr){ } };
  drawKeys(); draw();
  // in die Mitte der vorhandenen Noten scrollen
  requestAnimationFrame(()=>{ const ms=pat.notes.map(n=>n.m); const c=ms.length?(Math.min(...ms)+Math.max(...ms))/2:60; let y=yOf(c)-wrap.clientHeight/2; if(ms.length) y=Math.max(Math.min(y,yOf(Math.min(...ms))-wrap.clientHeight+RH*3),yOf(Math.max(...ms))-RH*2); wrap.scrollTop=y; });
  kc.onpointerdown=e=>{ const r=kc.getBoundingClientRect(); previewKey(tr,mOf(e.clientY-r.top)); };
  const hit=(t,m)=>pat.notes.slice().reverse().find(n=>n.m===m&&t>=n.t&&t<n.t+n.len);
  let drag=null;
  gc.oncontextmenu=e=>e.preventDefault();
  gc.onpointerdown=e=>{ const r=gc.getBoundingClientRect(), px=e.clientX-r.left, py=e.clientY-r.top, t=tOf(px), m=mOf(py), h=hit(t,m);
    if(e.button===2||UI.tool==='erase'){ if(h){ mut(()=>pat.notes.splice(pat.notes.indexOf(h),1)); sel=null; draw(); drawVel(); drawLanes(); } return; }
    gc.setPointerCapture(e.pointerId);
    if(h&&e.shiftKey){ mut(()=>{ if(h.x) delete h.x; else h.x=1; }); if(h.x) previewKey(tr,h.m,h.v??100); draw(); drawLanes(); return; }
    if(h){ sel=h; const edge=px>xOf(h.t+h.len)-7; drag={n:h,mode:edge?'len':'move',t0:t,m0:m,ot:h.t,om:h.m,ol:h.len,snap0:JSON.stringify(pat.notes)}; if(!edge) previewKey(tr,h.m,h.v??100); draw(); return; }
    const st=Math.max(0,Math.min(total-snap,Math.floor(t/snap)*snap)), len=Math.min(UI.kLen||12,total-st), before=JSON.stringify(pat.notes);
    const pcs=UI.kStamp?CHORD_PC[UI.kStamp]:[0], add=pcs.map(i=>UI.kChuck?{t:st,len:Math.min(len,snap),m:m+i,v:100,x:1}:{t:st,len,m:m+i,v:100}).filter(n=>n.m<=HI);
    pat.notes.push(...add); sel=add[0]; drag={n:add[0],group:add,mode:'len',t0:t,ol:len,ot:st,snap0:before,created:true};
    add.forEach((n,i)=>setTimeout(()=>previewKey(tr,n.m),i*8)); draw(); drawVel(); };
  gc.onpointermove=e=>{ if(!drag){ const r=gc.getBoundingClientRect(), px=e.clientX-r.left, h=hit(tOf(px),mOf(e.clientY-r.top)); gc.style.cursor=h?(px>xOf(h.t+h.len)-7?'ew-resize':'grab'):'crosshair'; return; }
    const r=gc.getBoundingClientRect(), t=tOf(e.clientX-r.left), m=mOf(e.clientY-r.top), d=drag;
    if(d.mode==='len'){ const nl=Math.max(snap,Math.round((t-d.ot)/snap)*snap); for(const n of (d.group||[d.n])) n.len=Math.min(nl,total-n.t); }
    else { const dt=Math.round((t-d.t0)/snap)*snap; d.n.t=clamp(d.ot+dt,0,total-d.n.len); const nm=clamp(d.om+(m-d.m0),LO,HI); if(nm!==d.n.m){ d.n.m=nm; previewKey(tr,nm,d.n.v??100); } }
    draw(); };
  gc.onpointerup=()=>{ if(!drag) return; const after=JSON.stringify(pat.notes); if(after!==drag.snap0){ pat.notes=JSON.parse(drag.snap0); mut(()=>{ pat.notes=JSON.parse(after); }); sel=null; } drag=null; draw(); drawVel(); drawLanes(); };
  gc.ondblclick=e=>{ const r=gc.getBoundingClientRect(), h=hit(tOf(e.clientX-r.left),mOf(e.clientY-r.top)); if(h){ mut(()=>pat.notes.splice(pat.notes.indexOf(h),1)); draw(); drawVel(); drawLanes(); } };
  // --- Anschlagstärke ---
  const vw=el('div','pvelw'); vw.appendChild(el('div','pvl','Anschlag')); const vc=el('canvas'); vc.width=W; vc.height=60; vw.appendChild(vc); vw.dataset.help='Wie fest jede Note angeschlagen wird: hoch = kräftig, niedrig = zart. Klicken oder über die Balken ziehen.';
  body.appendChild(vw); vw.style.paddingLeft=KW+'px';
  const drawVel=()=>{ const x=vc.getContext('2d'); x.clearRect(0,0,W,60); x.fillStyle='#14161b'; x.fillRect(0,0,W,60); for(const n of pat.notes){ const h=(n.v??100)/127*56; x.fillStyle=tr.color; x.fillRect(xOf(n.t)+1,60-h,3,h); x.fillRect(xOf(n.t)+1,60-h,7,2); } };
  drawVel(); let vdrag=null;
  const setV=e=>{ const r=vc.getBoundingClientRect(), t=tOf(e.clientX-r.left), v=clamp(Math.round((1-(e.clientY-r.top)/60)*127),5,127); for(const n of pat.notes) if(Math.abs(n.t-t)<=snap/2) n.v=v; drawVel(); draw(); };
  vc.onpointerdown=e=>{ vc.setPointerCapture(e.pointerId); vdrag=JSON.stringify(pat.notes); setV(e); }; vc.onpointermove=e=>{ if(vdrag) setV(e); };
  vc.onpointerup=()=>{ if(!vdrag) return; const a=JSON.stringify(pat.notes); pat.notes=JSON.parse(vdrag); mut(()=>pat.notes=JSON.parse(a)); vdrag=null; drawLanes(); };
  // horizontales Scrollen gemeinsam
  wrap.onscroll=()=>{ vw.scrollLeft=wrap.scrollLeft; };
  body.appendChild(el('div','pdesc','Klicken = Note setzen (mit Akkord-Stempel gleich ein ganzer Akkord) · ziehen = verschieben · rechter Rand ziehen = Länge · Doppelklick oder Rechtsklick = löschen · Klick auf die Tastatur links = Ton anhören.'));
}
function keysFollow(tr,g,style,silent){
  (silent?f=>f():mut)(()=>{ for(let i=0;i<NPAT;i++){ const gp=g.patterns[i], st=patStepT(gp), NC=patCols(gp)*patLen(gp), T=TPB(), notes=[]; let cur=null, segs=[];
      for(let p=0;p<NC;p++){ for(let r=0;r<g.chords.length;r++){ const c=gp.cells[r+':'+p]; if(c){ if(c==='s'){ if(cur){ cur.e=p; cur=null; } } else if(!cur||cur.r!==r||style==='follow'){ if(cur) cur.e=p; cur={r,s:p,e:NC,hits:[]}; segs.push(cur); } if(c!=='s'&&cur) cur.hits.push(p); break; } } }
      for(const sg of segs){ const ch=g.chords[sg.r]; if(!ch) continue; const pcs=CHORD_PC[ch.type==='P'||ch.type==='P2'?'maj':ch.type]||[0,4,7], root=ch.root, t0=sg.s*st, t1=sg.e*st;
        const rh=rhVoice(pcs.map(x=>(root+x)%12)), lh=36+(((root-36)%12)+12)%12+(root<5?12:0);
        const push=(t,len,ms,v)=>{ if(len>0) for(const m of ms) notes.push({t,len,m,v}); };
        if(style==='hold'){ push(t0,t1-t0,[lh,...rh],90); }
        else if(style==='follow'){ push(t0,t1-t0,[lh],95); push(t0,t1-t0,rh,92); }
        else if(style==='pulse'){ push(t0,t1-t0,[lh],92); for(let t=t0;t<t1;t+=12) push(t,Math.min(11,t1-t),rh,(t%24===0)?100:82); }
        else if(style==='ballad'){ for(let t=t0;t<t1;t+=48){ push(t,Math.min(48,t1-t),[lh,lh+12],88); } for(let t=t0;t<t1;t+=24) push(t,Math.min(24,t1-t),rh,t%48===0?92:76); }
        else if(style==='arp'){ const seq=[lh,...rh,rh[0]+12,...rh.slice().reverse()]; let k=0; for(let t=t0;t<t1;t+=12) push(t,Math.min(12,t1-t),[seq[k++%seq.length]],k===1?100:85); } }
      tr.patterns[i]={name:gp.name,len:gp.len,cells:{},notes}; }
    tr.arr=g.arr.slice(); });
  if(silent) return; renderPanel(); drawLanes(); toast('🎹 Begleitung aus der Gitarre gebaut – Song-Struktur gleich mit übernommen.');
}

/* ---------- Gitarre/Bass → Einzelnoten (Piano-Roll): alles im Detail selbst programmieren ---------- */
function notesFromGuitar(tr,pat){ if(tr.pick&&tr.pick!=='strum') return pickEvents(tr,pat).map(n=>({...n}));
  const st=patStepT(pat), NC=patCols(pat)*patLen(pat), L=NC*st, out=[]; let open=[];
  const close=t=>{ open.forEach(n=>n.len=Math.max(1,t-n.t)); open=[]; };
  for(let p=0;p<NC;p++){ for(let r=0;r<tr.chords.length;r++){ const c=pat.cells[r+':'+p]; if(!c) continue; const t=p*st; close(t); if(c==='s') break;
      const down=c==='d'||c==='D'||c==='x', pm=c==='D'||c==='U', dead=c==='x'||c==='X'; let vs=voicing(tr.chords[r]); if(!down){ vs=vs.slice().reverse(); if(vs.length>4) vs=vs.slice(0,4); }
      const v0=(pat.vel?.[p]??100)*(down?1:.85)*(pm?.9:1), sp=(dead||pm?0.003:0.009)*(tr.strum??1)*(isAcGtr(tr)?1.7:1);
      vs.forEach((m,i)=>{ const n={t,len:dead?2:pm?st:L-t,m,v:Math.round(clamp(v0*(1-i*.05),10,127)),d:+(i*sp).toFixed(4)}; if(dead) n.x=1; out.push(n); if(!dead&&!pm) open.push(n); }); break; } }
  return out; }
function notesFromBass(tr,pat){ const st=patStepT(pat), NC=patCols(pat)*patLen(pat), L=NC*st, out=[]; let open=null;
  for(let p=0;p<NC;p++){ for(let r=0;r<tr.notes.length;r++){ const c=pat.cells[r+':'+p]; if(!c) continue; const t=p*st; if(open){ open.len=Math.max(1,t-open.t); open=null; } if(c==='s') break;
      const n={t,len:c==='g'?2:L-t,m:tr.notes[r].midi+(tr.octave||0)*12,v:Math.round((c==='g'?60:100)*(pat.vel?.[p]??100)/100)}; out.push(n); if(c!=='g') open=n; break; } }
  return out; }
function convertToNotes(tr){
  const isB=tr.type==='bass', inst=isB?'ebass':(tr.gtrSet==='acoustic'?'acoustic':(tr.gtrSet==='archtop'||tr.gtrSet==='semi')?'archtop':tr.gtrSet==='steel'?'steel':'egtr');
  let k; mut(()=>{ k=newTrack('keys',inst); k.name=tr.name+' (Noten)'; k.inst=inst; k.pedal=false; k.fx=JSON.parse(JSON.stringify(tr.fx)); k.vol=tr.vol; k.pan=tr.pan; k.color=tr.color; k.group=tr.group; k.auto=tr.auto?JSON.parse(JSON.stringify(tr.auto)):undefined;
    if(isB) k.octave=0;
    for(let i=0;i<tr.patterns.length;i++){ const pat=tr.patterns[i]; if(!pat) continue; k.patterns[i]={name:pat.name,len:pat.len,res:pat.res,cells:{},notes:isB?notesFromBass(tr,pat):notesFromGuitar(tr,pat)}; }
    k.arr=tr.arr.slice(); tr.mute=true; S.tracks.splice(S.tracks.indexOf(tr)+1,0,k); S.sel=k.id; });
  syncGraph(); UI.tab='editor'; renderAll();
  toast(`🎹 „${k.name}“ ist fertig: jeder Ton einzeln im Klavier-Editor – verschieben, verlängern, Anschlag ändern, Töne dazu/weg. Die Original-Spur ist stumm geschaltet (M) und bleibt zum Vergleich erhalten.`,10000); }

/* ---------- Eigenes Zupfmuster bauen ---------- */
function openPickEditor(tr,id){ const src=id?pickPattern(id):{n:'Mein Zupfmuster',div:12,seq:PICK_PAT.travis.seq.map(x=>x.slice())};
  let P=JSON.parse(JSON.stringify(src)); const ROWS=[['t3','hohe Saite (e)'],['t2','H-Saite'],['t1','G-Saite'],['A','Quinte (Daumen)'],['B','Grundton (Daumen)']];
  const draw=()=>{ const n=P.seq.length;
    openModal(`<h1>✏️ Eigenes <b>Zupfmuster</b></h1><p>Klick in die Kästchen: Welche Saite wird wann gezupft? Unten die Daumen-Saiten (Bass), oben die Finger. Mehrere Kästchen übereinander = gleichzeitig (Pinch). Das Muster wiederholt sich jeden Takt – mit dem jeweils aktuellen Akkord.</p>
      <div class="tool"><input type="text" id="pkN" value="${esc(P.n)}" style="width:220px;background:#15171d;color:#fff;border:1px solid #3a3f4c;border-radius:6px;padding:6px 8px"><select id="pkD"><option value="12" ${P.div===12?'selected':''}>Achtel (8 pro Takt)</option><option value="6" ${P.div===6?'selected':''}>16tel (16 pro Takt)</option><option value="24" ${P.div===24?'selected':''}>Viertel (4 pro Takt)</option><option value="8" ${P.div===8?'selected':''}>Achtel-Triolen (12 pro Takt)</option></select>
      <button id="pkClr">🗑 Leeren</button><button id="pkPlay">▶ Anhören</button></div>
      <div class="pkgrid" style="grid-template-columns:150px repeat(${n},1fr)">${ROWS.map(([r,l])=>`<div class="pkl">${l}</div>`+P.seq.map((c,i)=>`<div class="pkc ${c.includes(r)?'on':''} ${i%(P.div===6?4:P.div===8?3:P.div===24?1:2)===0?'beat':''}" data-r="${r}" data-i="${i}"></div>`).join('')).join('')}</div>
      <div class="tool"><button class="primary" id="pkOk">💾 Speichern & benutzen</button></div>`);
    document.querySelectorAll('.pkc').forEach(c=>c.onclick=()=>{ const a=P.seq[+c.dataset.i], r=c.dataset.r; const j=a.indexOf(r); if(j<0) a.push(r); else a.splice(j,1); c.classList.toggle('on'); if(j<0){ const ch=tr.chords[0]; if(ch) ensureAudio().then(()=>{ const G=Live.G; if(!G.tracks[tr.id]) buildTrack(G,tr); playNote(Live.ac,{P:packOf(tr.gtrSet)||packOf('acoustic'),vel:90,G,key:'pk'},pickNotes(ch)[r],Live.ac.currentTime+.01,.5,G.tracks[tr.id].in1); }); } });
    $('#pkN').oninput=e=>P.n=e.target.value;
    $('#pkD').onchange=e=>{ const d=+e.target.value, n2=Math.round(TPB()/d); const old=P.seq; P.seq=[...Array(n2)].map((_,i)=>(old[Math.floor(i*old.length/n2)]||[]).slice()); P.div=d; draw(); };
    $('#pkClr').onclick=()=>{ P.seq=P.seq.map(()=>[]); draw(); };
    $('#pkPlay').onclick=async()=>{ const was=tr.pick; S.picks=S.picks||{}; S.picks.__try=P; tr.pick='__try'; await togglePatternPlay(); setTimeout(()=>{ if(tr.pick==='__try') tr.pick=was; },100); };
    $('#pkOk').onclick=()=>{ if(Live.playing) halt(); const key=id&&id.startsWith('u_')?id:'u_'+Date.now().toString(36); P.n=(P.n||'Mein Zupfmuster').slice(0,40);
      CFG.userPicks=CFG.userPicks||{}; CFG.userPicks[key]=P; saveCfg(); mut(()=>{ S.picks=S.picks||{}; delete S.picks.__try; S.picks[key]=P; tr.pick=key; }); closeModal(); renderPanel(); toast('⭐ Zupfmuster „'+P.n+'“ gespeichert – steht jetzt bei allen Gitarren-Spuren zur Auswahl.'); };
  };
  draw(); }
/* ---- Aufnahme-Spur ---- */
function renderAudioEditor(body,tr){
  const cards=el('div','cards'); body.appendChild(cards);
  const c1=el('div','card'); c1.innerHTML='<h3>🎤 Aufnahme-Spur</h3>'; cards.appendChild(c1);
  const role=el('select'); [['acoustic','Akustikgitarre (Mikrofon)'],['guitar','E-Gitarre'],['bass','E-Bass'],['vocals','Gesang / Mikrofon'],['playback','Fertiger Song / Playback']].forEach(([v,n])=>role.appendChild(new Option(n,v))); role.value=tr.role;
  role.dataset.help='Was nimmst du auf? Davon hängen die passenden Presets ab (z. B. Amp-Simulator für Gitarre).';
  role.onchange=()=>{ mut(()=>{ tr.role=role.value; applyPreset(tr,0); }); applyLive(tr); renderPanel(); };
  const line=(lbl,node)=>{const d=el('div','ctl');d.style.gridTemplateColumns='110px 1fr';d.appendChild(el('label','',lbl));d.appendChild(node);c1.appendChild(d);};
  line('Instrument',role);
  const arm=el('button',tr.arm?'on':'',tr.arm?'● Scharf':'○ Nicht scharf'); arm.dataset.help='Scharf geschaltet = hier landet die nächste Aufnahme.';
  arm.onclick=()=>{ mut(()=>{const on=!tr.arm; S.tracks.forEach(t=>t.arm=false); tr.arm=on;}); reconnectInput(); renderTracks(); renderPanel(); }; line('Aufnahme',arm);
  const mon=el('button',CFG.monitor?'on':'',CFG.monitor?'🎧 An':'🎧 Aus'); mon.dataset.help='Mithören: Du hörst dein Instrument live durch den Amp-Simulator. Nur mit Kopfhörern – sonst pfeift es!';
  mon.onclick=async()=>{ CFG.monitor=!CFG.monitor; saveCfg(); if(CFG.monitor) await openInput(); reconnectInput(); renderPanel(); }; line('Mithören',mon);
  const io=el('button','','🎛 Eingang einstellen'); io.onclick=openIO; line('Eingang',io);
  const im=el('button','','📂 Audio-Datei importieren'); im.dataset.help='Audio-Datei auf diese Spur laden: WAV, MP3, FLAC, OGG, OPUS, M4A/AAC, AIFF, WebM, Tonspur von MP4/MOV (oder einfach in die Spur ziehen).'; im.onclick=()=>{ $('#fileAudio').dataset.tr=tr.id; $('#fileAudio').click(); }; line('Import',im);
  const c2=el('div','card'); c2.style.minWidth='360px'; c2.innerHTML='<h3>Clips auf dieser Spur</h3>'; cards.appendChild(c2);
  if(!tr.clips.length) c2.appendChild(el('div','pdesc','Noch nichts aufgenommen. Spur scharf schalten (●) und oben ⏺ drücken – oder Taste R. Mit „1-2-3-4“ wird vorher ein Takt eingezählt.'));
  for(const c of tr.clips){ const d=el('div','tool');
    d.appendChild(el('span','',`<b>${esc(c.name)}</b> <span style="color:var(--muted)">ab Takt ${(timeToBar(c.start)+1).toFixed(1)} · ${c.dur.toFixed(1)} s</span>`));
    const sel=el('button','mini','wählen'); sel.onclick=()=>{UI.selClip=c.id; renderClipsSel(); setPos(c.start);}; d.appendChild(sel);
    const n=el('button','mini','📈 Normalisieren'); n.onclick=()=>{UI.selClip=c.id; clipAction('norm');}; d.appendChild(n);
    const tpb=el('button','mini','🥁 Tempo übernehmen'); tpb.dataset.help='Erkennt das Tempo dieses Songs, stellt das Projekt-Tempo darauf ein und legt den Song aufs Raster – dann passen Klick, Schlagzeug und Bausteine.'; tpb.onclick=()=>{ UI.selClip=c.id; clipTempo(); }; d.appendChild(tpb);
    const rmb=el('button','mini','✨ Aufpolieren'); rmb.dataset.help='Fertigen Song (MP3/WAV) verbessern: Übersteuerung reparieren, nervige Frequenzen weg, Klangbalance, gleichmäßig laut.'; rmb.onclick=()=>{ UI.selClip=c.id; openRemaster(); }; d.appendChild(rmb);
    const spb=el('button','mini','🎛 Aufteilen'); spb.dataset.help='Song mit KI in Schlagzeug, Bass, Gitarre, Gesang und Rest aufteilen – jedes auf eine eigene Spur.'; spb.onclick=()=>{ UI.selClip=c.id; openSeparate(); }; d.appendChild(spb);
    const tb=el('button','mini',c.tune?'🎯 Tonkorrektur ✔':'🎯 Tonkorrektur'); tb.dataset.help='Schiefe Töne im Gesang natürlich geraderücken – man hört es nicht.'; tb.onclick=()=>openTuner(c.id); d.appendChild(tb);
    const ck=el('button','mini','🎼 Akkorde'); ck.dataset.help='Akkorde dieser Aufnahme erkennen und ausschreiben.'; ck.onclick=()=>openChordDetect(BUF.get(c.bufId),c.name); d.appendChild(ck);
    const x=el('button','mini','🗑'); x.onclick=()=>{UI.selClip=c.id; clipAction('del');}; d.appendChild(x);
    c2.appendChild(d); }
  const c3=el('div','card'); c3.style.maxWidth='420px'; c3.innerHTML=`<h3>Gut zu wissen</h3><div class="pdesc">Aufgenommen wird dein Instrument <b>trocken</b> (ohne Effekte). Der Verstärker-Sound kommt erst beim Abspielen dazu – du kannst ihn also später jederzeit ändern („Re-Amping“ nennen das die Profis).<br><br>Klingt die Aufnahme etwas zu spät? Unter 🎛 Eingang den <b>Latenz-Ausgleich</b> erhöhen.</div>`;
  cards.appendChild(c3);
}

/* ---- Sound & Effekte ---- */
const H={
  hpf:'Low-Cut: schneidet tiefes Brummen/Rumpeln weg. Gitarre & Gesang: 80–150 Hz, damit Bass und Bassdrum Platz haben.',
  low:'Bässe: mehr oder weniger Bauch und Wumms.',
  mid:'Mitten: der Kern eines Sounds. Mehr = setzt sich durch, weniger = „ausgehöhlt“ wie bei Metal.',
  midF:'Mitten-Frequenz: welcher Bereich mit „Mitten“ gemeint ist. ~300 Hz = Matsch/Pappkarton, ~800 Hz = Kern, 2–4 kHz = Biss/Nerv.',
  high:'Höhen: Glanz und Luft. Zu viel wird zischelig.',
  lpf:'High-Cut: schneidet nervige Höhen und Zischeln weg.',
  comp:'Kompressor: gleicht laut und leise aus – dichter, druckvoller, gleichmäßiger. Zu viel klingt platt.',
  drive:'Sättigung/Zerre: wenig = Wärme, viel = Dreck. Auch auf Drums und Gesang lustig.',
  rev:'Hall: simuliert einen Raum. Wenig = nah, viel = weit weg. Raum-Art im Master-Tab.',
  dly:'Echo: Wiederholungen im Songtempo. Zeit und Anzahl im Master-Tab.',
  ampOn:'Verstärker-Simulation an/aus. Für E-Gitarre/Bass fast immer an.',
  ampType:'Amp-Typ: Clean = unverzerrt, Crunch = angezerrt (Punk/Rock), Rock/Lead = mehr Zerre, Metal = viel & straff, Fuzz = wollig-dreckig.',
  gain:'Zerre (Gain): wie stark der Verstärker übersteuert.',
  aBass:'Bass am Amp: Tiefe und Druck.', aMid:'Mitten am Amp: Durchsetzung. Punk mag viel, Metal oft wenig.', aTreb:'Höhen am Amp: Schärfe und Biss.',
  cab:'Lautsprecher-Box: größer = mehr Bass und Druck. „Ohne Box“ klingt bei Zerre kratzig.',
  level:'Ausgangslautstärke des Amps.',
  double:'Doppeln: spielt die Gitarre zweimal leicht verschieden links und rechts – wie im Studio. DAS macht die Gitarrenwand!',
  vol:'Lautstärke der Spur.', pan:'Panorama: links ↔ rechts im Stereobild.',
};
function ctl(parent,label,obj,key,min,max,step,opt={}){
  const d=el('div','ctl'); d.dataset.help=opt.help?label+' – '+opt.help:label;
  const lb=el('label','',label); const r=el('input'); r.type='range'; const v=el('span','val');
  const log=opt.log; const toS=x=>log?Math.log(x/min)/Math.log(max/min)*1000:x; const fromS=x=>log?min*Math.pow(max/min,x/1000):x;
  r.min=log?0:min; r.max=log?1000:max; r.step=log?1:step; r.value=toS(obj[key]);
  const fmt=opt.fmt||(x=>(Math.round(x*100)/100)+'');
  v.textContent=fmt(obj[key]);
  bindUndoRange(r);
  r.oninput=()=>{ obj[key]=log?Math.round(fromS(+r.value)):+r.value; v.textContent=fmt(obj[key]); (opt.on||applyLive)(); };
  if(opt.def!=null) r.ondblclick=()=>{ obj[key]=opt.def; r.value=toS(opt.def); v.textContent=fmt(opt.def); (opt.on||applyLive)(); };
  d.append(lb,r,v); parent.appendChild(d); return r;
}
function bindUndoRange(r){ let pre=null; r.addEventListener('pointerdown',()=>pre=ser()); r.addEventListener('change',()=>{ if(pre){pushUndo(pre);pre=null;} }); }
const fDb=x=>(x>0?'+':'')+(+x).toFixed(1)+' dB', fHz=x=>x>=1000?(x/1000).toFixed(1)+'k':Math.round(x)+'', fPct=x=>Math.round(x*100)+'%';
function card(parent,title,help){ const c=el('div','card'); c.innerHTML=`<h3>${title}</h3>`; if(help) c.dataset.help=help; parent.appendChild(c); return c; }

/* ============================================================
   Effekt-Module: An/Aus, eigener Rückgängig-Verlauf, eigene Presets
   ============================================================ */
const FXP=(()=>{try{return JSON.parse(localStorage.getItem('kk_fxp')||'{}')}catch(e){return{}}})();
FXP.mod=FXP.mod||{}; FXP.track=FXP.track||{}; FXP.master=FXP.master||{};
function saveFxp(){ try{ localStorage.setItem('kk_fxp',JSON.stringify(FXP)); }catch(e){ toast('Konnte Presets nicht speichern.'); } }
const FXH={}; // Rückgängig-Verlauf je Effekt (nur für diese Sitzung)
function modFields(id,tr){ const f=tr&&tr.fx, k=tr&&tr.kit, M=S.master;
  switch(id){
    case 'kit1': return [[k,'kickVol',1],[k,'kickPitch',0],[k,'kickPunch',0],[k,'kickRoom',.3],[k,'kickClick',0],[k,'snareVol',1],[k,'snarePitch',0],[k,'snareBody',0],[k,'snareCrack',0]];
    case 'kit2': return [[k,'tomsVol',1],[k,'tomsPitch',0],[k,'tom1Pitch',0],[k,'floorPitch',0],[k,'floorPunch',0],[k,'hatsVol',1],[k,'cymVol',1],[k,'fat',0],[k,'tight',0],[k,'width',1]];
    case 'amp': { const a=f.amp, r=[[a,'on',false],[a,'type'],[a,'gain'],[a,'bass'],[a,'mid'],[a,'treble'],[a,'cab'],[a,'level'],[a,'mic'],[a,'room',0]]; if(tr.type==='guitar') r.push([f,'double',0],[tr,'carpet',0]); return r; }
    case 'eq': return [[f,'hpf',20],[f,'low',0],[f,'mid',0],[f,'midF'],[f,'high',0],[f,'lpf',20000]];
    case 'dyn': return [[f,'comp',0],[f,'drive',0],[f,'bite',0],[f,'deess',0]];
    case 'mod': { const m=f.mod; return [[m,'type','off'],[m,'depth'],[m,'mix'],[m,'rate'],[m,'speed'],[m,'pos']]; }
    case 'raum': return [[f,'rev',0],[f,'dly',0]];
    case 'mgesamt': return [[M,'low',0],[M,'high',0],[M,'glue',0],[M,'loud',0]];
    case 'mraum': return [[M,'revType'],[M,'dlyTime'],[M,'dlyFb',0]];
  } return []; }
const MOD_KIND={kit1:'kit1',kit2:'kit2',eq:'eq',dyn:'dyn',raum:'raum',mgesamt:'mgesamt',mraum:'mraum',mod:'mod'};
function modKind(id,tr){ return id==='amp'?'amp_'+(tr.type==='guitar'?'guitar':tr.role):MOD_KIND[id]; }
function modOwner(tr){ return tr?tr:S.master; }
function modByp(id,tr){ const o=modOwner(tr); return o.byp&&o.byp[id]; }
const modSnap=(id,tr)=>JSON.stringify(modFields(id,tr).map(([o,k])=>o[k]));
function modSet(id,tr,vals){ const F=modFields(id,tr); for(const [o,k] of F) if(vals[k]!==undefined) o[k]=vals[k]; }
function modVals(id,tr){ const v={}; for(const [o,k] of modFields(id,tr)) v[k]=o[k]; return v; }
function modHist(id,tr){ const key=(tr?tr.id:'master')+':'+id; return FXH[key]||(FXH[key]=[]); }
function modPush(id,tr,snap){ const h=modHist(id,tr); if(h[h.length-1]!==snap){ h.push(snap); if(h.length>60) h.shift(); } }
/* Kopfzeile eines Effekts: ⏻ an/aus · ↶ rückgängig · Meine Presets */
function modBar(card,id,tr,title){
  const live=()=>applyLive(tr||undefined), owner=modOwner(tr), byp=modByp(id,tr);
  const h=card.querySelector('h3'); h.classList.add('modh'); h.innerHTML='';
  h.appendChild(el('span','modt',title));
  const pw=el('button','mini modpw'+(byp?'':' on'),byp?'⏻ Aus':'⏻ An');
  pw.dataset.help='Diesen Effekt ein- und ausschalten – zum Vergleichen, wie es mit und ohne klingt. Deine Einstellungen bleiben dabei erhalten.';
  pw.onclick=()=>{ modPush(id,tr,modSnap(id,tr)); mut(()=>{ owner.byp=owner.byp||{};
      if(owner.byp[id]){ modSet(id,tr,owner.byp[id]); delete owner.byp[id]; }
      else { owner.byp[id]=modVals(id,tr); for(const [o,k,n] of modFields(id,tr)) if(n!==undefined) o[k]=n; } });
    live(); renderPanel(); };
  const un=el('button','mini','↶'); const hist=modHist(id,tr); un.disabled=!hist.length;
  un.dataset.help='Nur in DIESEM Effekt die letzte Änderung zurücknehmen (mehrmals klicken geht weiter zurück). Andere Effekte bleiben, wie sie sind.';
  un.onclick=()=>{ const prev=hist.pop(); if(!prev) return; const arr=JSON.parse(prev); mut(()=>modFields(id,tr).forEach(([o,k],i)=>o[k]=arr[i])); live(); renderPanel(); };
  const kind=modKind(id,tr), mine=FXP.mod[kind]||{};
  const ps=el('select','modps'); ps.dataset.help='Deine eigenen Presets für diesen Effekt. Mit 💾 speicherst du die aktuelle Einstellung unter einem Namen.';
  ps.appendChild(new Option(Object.keys(mine).length?'★ Meine…':'★ (leer)',''));
  for(const n of Object.keys(mine).sort((a,b)=>a.localeCompare(b,'de'))) ps.appendChild(new Option(n,n));
  ps.onchange=()=>{ const n=ps.value; if(!n) return; modPush(id,tr,modSnap(id,tr)); mut(()=>{ if(owner.byp) delete owner.byp[id]; modSet(id,tr,mine[n]); }); live(); renderPanel(); toast('Effekt-Preset „'+n+'“ geladen.'); };
  const sv=el('button','mini','💾'); sv.dataset.help='Aktuelle Einstellung dieses Effekts als eigenes Preset speichern (mit Namen).';
  sv.onclick=()=>askName('Effekt-Preset <b>speichern</b>','z. B. „Mein Punk-EQ“',ps.value||'',n=>{ if(mine[n]&&!confirm('„'+n+'“ gibt es schon. Überschreiben?')) return;
      FXP.mod[kind]=Object.assign(mine,{[n]:byp?owner.byp[id]:modVals(id,tr)}); saveFxp(); renderPanel(); toast('Gespeichert: „'+n+'“'); });
  const mg=el('button','mini','⋯'); mg.dataset.help='Eigene Presets dieses Effekts umbenennen oder löschen.';
  mg.onclick=()=>manageFxp(FXP.mod,kind,title);
  h.append(pw,un,ps,sv,mg);
  if(byp){ card.classList.add('bypassed'); h.after(el('div','pdesc bypnote','Effekt ist aus – ⏻ drückt ihn wieder an. Deine Einstellungen sind gemerkt.')); }
  let pre=null; const chk=()=>setTimeout(()=>{ const now=modSnap(id,tr); if(pre!==null&&now!==pre){ modPush(id,tr,pre); pre=now; un.disabled=false; } },0);
  card.addEventListener('pointerdown',e=>{ if(!e.target.closest('h3')) pre=modSnap(id,tr); },true);
  card.addEventListener('focusin',e=>{ if(!e.target.closest('h3')&&pre===null) pre=modSnap(id,tr); },true);
  for(const ev of ['change','pointerup','dblclick']) card.addEventListener(ev,e=>{ if(!e.target.closest('h3')) chk(); },true);
}
function askName(title,ph,val,cb){
  openModal(`<h1>${title}</h1><div class="tool" style="margin-top:12px"><input type="text" id="anIn" maxlength="40" placeholder="${esc(ph)}" style="width:340px;font-size:16px"><button class="primary" id="anOk">Speichern</button></div>`);
  const i=$('#anIn'); i.value=val; i.focus(); i.select();
  const ok=()=>{ const n=i.value.trim().replace(/\s+/g,' '); if(!n){ i.focus(); return; } closeModal(); cb(n); };
  $('#anOk').onclick=ok; i.onkeydown=e=>{ if(e.key==='Enter') ok(); };
}
function manageFxp(store,kind,title){
  const draw=()=>{ const mine=store[kind]||{}, names=Object.keys(mine).sort((a,b)=>a.localeCompare(b,'de'));
    openModal(`<h1>Meine <b>Presets</b></h1><p class="pdesc">${title}</p><div id="mpL"></div>`);
    const L=$('#mpL'); if(!names.length) L.appendChild(el('p','pdesc','Noch keine eigenen Presets. Stell den Effekt ein und drück 💾.'));
    for(const n of names){ const d=el('div','tool'); d.appendChild(el('b','',esc(n))); d.appendChild(el('span','',''));
      const rn=el('button','mini','✏️ Umbenennen'); rn.onclick=()=>askName('Preset <b>umbenennen</b>','',n,nn=>{ if(nn!==n){ if(mine[nn]&&!confirm('„'+nn+'“ gibt es schon. Überschreiben?')){ draw(); return; } mine[nn]=mine[n]; delete mine[n]; saveFxp(); } draw(); renderPanel(); });
      const dl=el('button','mini','🗑 Löschen'); dl.onclick=()=>{ if(confirm('Preset „'+n+'“ löschen?')){ delete mine[n]; saveFxp(); draw(); renderPanel(); } };
      d.append(rn,dl); L.appendChild(d); } };
  draw();
}
/* ganze Spur bzw. ganzer Master als eigenes Preset */
function trackKind(tr){ return tr.type==='drums'?'drums':tr.type==='sampler'?'sampler':tr.role; }
function trackPresetVals(tr){ const v={fx:JSON.parse(JSON.stringify(tr.fx))}; if(tr.kit) v.kit=JSON.parse(JSON.stringify(tr.kit)); if(tr.type==='guitar') v.carpet=tr.carpet; if(tr.bassTone) v.bassTone=tr.bassTone; if(tr.byp) v.byp=JSON.parse(JSON.stringify(tr.byp)); return v; }
function applyTrackUser(tr,n){ const v=(FXP.track[trackKind(tr)]||{})[n]; if(!v) return; const c=JSON.parse(JSON.stringify(v));
  tr.fx=c.fx; if(c.kit&&tr.type==='drums') tr.kit=c.kit; if(c.carpet!=null) tr.carpet=c.carpet; if(c.bassTone) tr.bassTone=c.bassTone; tr.byp=c.byp||{}; tr.preset='u:'+n; }
const MASTER_KEYS=['low','high','glue','loud','revType','dlyTime','dlyFb','byp'];
function renderSound(body,tr){
  const live=()=>applyLive(tr);
  const top=el('div','tool presetBox'); body.appendChild(top);
  top.appendChild(el('b','','PRESET'));
  const ps=el('select'); const og1=el('optgroup'); og1.label='Fertige Presets'; presetList(tr).forEach((p,i)=>og1.appendChild(new Option(p.n,i))); ps.appendChild(og1);
  const myT=FXP.track[trackKind(tr)]||{}; if(Object.keys(myT).length){ const og=el('optgroup'); og.label='Meine Presets'; Object.keys(myT).sort((a,b)=>a.localeCompare(b,'de')).forEach(n=>og.appendChild(new Option('★ '+n,'u:'+n))); ps.appendChild(og); }
  ps.value=String(tr.preset??0); if(ps.selectedIndex<0) ps.value='0';
  ps.dataset.help='Fertige Sounds – und deine eigenen (★). Einfach durchklicken und hören – danach kannst du alles nachregeln.';
  ps.onchange=()=>{ const v=ps.value; if(v.startsWith('u:')){ mut(()=>applyTrackUser(tr,v.slice(2))); toast('Dein Preset „'+v.slice(2)+'“ geladen.'); } else { mut(()=>{ applyPreset(tr,+v); tr.byp={}; }); toast('Preset „'+presetList(tr)[+v].n+'“ geladen.'); } live(); renderPanel(); };
  top.appendChild(ps);
  const svT=el('button','','💾 Als mein Preset'); svT.dataset.help='Den kompletten Sound dieser Spur (alle Effekte) als eigenes Preset speichern. Es taucht dann oben in der Liste mit ★ auf – auch in anderen Projekten.';
  svT.onclick=()=>askName('Spur-Sound <b>speichern</b>','z. B. „Meine Wand-Gitarre“',String(tr.preset||'').startsWith('u:')?tr.preset.slice(2):'',n=>{ const k=trackKind(tr); FXP.track[k]=FXP.track[k]||{}; if(FXP.track[k][n]&&!confirm('„'+n+'“ gibt es schon. Überschreiben?')) return; FXP.track[k][n]=trackPresetVals(tr); saveFxp(); tr.preset='u:'+n; renderPanel(); toast('Gespeichert: „'+n+'“'); });
  top.appendChild(svT);
  const mgT=el('button','ghost','⋯'); mgT.dataset.help='Eigene Spur-Presets umbenennen oder löschen.'; mgT.onclick=()=>manageFxp(FXP.track,trackKind(tr),'Spur-Sounds für '+(ICONS[tr.type]||'')+' '+esc(tr.name)); top.appendChild(mgT);
  const ac=el('button','primary','✨ Auto-Clean'); ac.dataset.help='Räumt den Sound automatisch auf: schneidet Brummen, Matsch und nervige Höhen weg (bei Aufnahmen wird der Klang analysiert).';
  ac.onclick=()=>autoCleanTrack(tr); top.appendChild(ac);
  const rs=el('button','','↺ Preset neu laden'); rs.dataset.help='Setzt alle Effekte dieser Spur auf das gewählte Preset zurück.'; rs.onclick=()=>{ const v=String(tr.preset??0); mut(()=>{ if(v.startsWith('u:')) applyTrackUser(tr,v.slice(2)); else { applyPreset(tr,+v); tr.byp={}; } }); live(); renderPanel();}; top.appendChild(rs);
  body.appendChild(el('div','pdesc',String(tr.preset??'').startsWith('u:')?'★ Dein eigenes Preset.':(presetList(tr)[tr.preset??0]?.d||'')));
  const cards=el('div','cards'); cards.style.marginTop='10px'; body.appendChild(cards);
  const f=tr.fx;
  if(tr.type==='drums'){ const k=tr.kit, c=card(cards,'🥁 Drum-Kit');
    { const d=el('div','ctl'); d.dataset.help='Welches Schlagzeug gespielt wird. Studio-Kit = trocken & druckvoll, Black Pearl = moderner Rock, Red Zeppelin = großer, roher 70er-Sound.'; d.appendChild(el('label','','Schlagzeug'));
      const s=el('select'); for(const [kk,v] of Object.entries(window.KITS)) s.appendChild(new Option(v.name+' – '+LIC[v.license||'free'].short,kk)); s.value=window.KITS[k.set]?k.set:'virt';
      s.onchange=()=>{ mut(()=>k.set=s.value); previewDrum(tr,'snare'); renderPanel(); }; d.appendChild(s); d.appendChild(el('span')); c.appendChild(d);
      const K=window.KITS[s.value]; const li=el('div','pdesc',LIC[K.license||'free'].long+(K.source?'<br>Quelle: '+esc(K.source):'')); li.style.margin='2px 0 8px'; c.appendChild(li);
      const kb=el('button','','📦 Kit-Paket (.kkd) installieren'); kb.dataset.help='Fertige Krachkeller-Kit-Pakete installieren – z. B. das DRS-Studio-Kit mit echten Mehrfach-Aufnahmen und drei Mikrofonen. Einmal installiert, offline nutzbar.';
      kb.onclick=()=>{ const i=el('input'); i.type='file'; i.accept='.kkd'; i.onchange=async()=>{ const f=i.files[0]; if(!f) return; busy(true,'Installiere Kit-Paket…'); try{ await ensureAudio(); const buf=await f.arrayBuffer(); const hdr=await installKkd(Live.ac,buf,true); await idbPut({id:hdr.id,name:hdr.name,license:hdr.license,source:hdr.source,kkd:buf}); mut(()=>{ k.set=hdr.id; }); renderPanel(); toast('🥁 „'+hdr.name+'“ installiert und gewählt.'); }catch(e){ toast('Installieren fehlgeschlagen: '+e.message,7000); } finally{ busy(false); } }; i.click(); };
      c.appendChild(kb);
      const ib=el('button','','＋ Eigenes Schlagzeug importieren'); ib.dataset.help='Lade Schlagzeug-Samples (WAV/MP3/FLAC/OGG) von deiner Festplatte – z. B. ein heruntergeladenes Drum-Kit. Krachkeller ordnet sie automatisch zu.'; ib.onclick=openKitImport; c.appendChild(ib);
      if(K.user){ const db=el('button','ghost','🗑 Dieses Kit löschen'); db.onclick=()=>deleteUserKit(s.value,tr); c.appendChild(db); } }
    modBar(c,'kit1',tr,'🥁 Drum-Kit');
    if(window.KITS[k.set]?.multi){ const mc=card(cards,'🎙 Mikrofone','Echt aufgenommene Kits haben mehrere Mikrofone – wie im Studio mischst du sie hier zusammen.');
      ctl(mc,'Nah-Mikros',k,'micClose',0,1.5,.01,{def:1,on:live,fmt:fPct,help:'Die Mikros direkt an jeder Trommel: trocken, knackig, direkt.'});
      ctl(mc,'Overheads',k,'micOH',0,1.5,.01,{def:.7,on:live,fmt:fPct,help:'Zwei Mikros über dem Schlagzeug: das ganze Set mit Becken, natürliches Stereobild.'});
      ctl(mc,'Raum',k,'micRoom',0,1.5,.01,{def:.45,on:live,fmt:fPct,help:'Mikros weiter weg im Raum: Größe und Wucht. Viel davon = Rock-Halle, wenig = trockenes Studio.'});
      mc.appendChild(el('div','pdesc','Tipp: Für Punk Nah hoch und Raum wenig; für Classic Rock mehr Raum; für Jazz Overheads vorne.')); }
    ctl(c,'Bassdrum laut',k,'kickVol',0,1.6,.01,{def:1,on:live,fmt:fPct});
    ctl(c,'Bassdrum Stimmung',k,'kickPitch',-6,6,.5,{def:0,on:live,help:'Tiefer = dumpfer und größer.',fmt:x=>(x>0?'+':'')+x+' HT'});
    ctl(c,'Bassdrum Druck',k,'kickPunch',-6,10,.5,{def:0,on:live,help:'Mehr Wumms im Tiefbass.',fmt:fDb});
    ctl(c,'Bassdrum Raum',k,'kickRoom',0,1,.05,{def:.3,on:live,help:'Wie viel Raum- und Overhead-Mikro bei der Bassdrum mitklingt. Weniger = trockener, mehr Punch. Mehr = groß und hallig.',fmt:v=>Math.round(v*100)+' %'});
    ctl(c,'Bassdrum Klick',k,'kickClick',-6,12,.5,{def:0,on:live,help:'Der „Klack“ vom Schlägel – Metal liebt das.',fmt:fDb});
    ctl(c,'Snare laut',k,'snareVol',0,1.6,.01,{def:1,on:live,fmt:fPct});
    ctl(c,'Snare Stimmung',k,'snarePitch',-6,6,.5,{def:0,on:live,help:'Höher = knackiger (Funk), tiefer = fetter (Rock).',fmt:x=>(x>0?'+':'')+x+' HT'});
    ctl(c,'Snare Bauch',k,'snareBody',-6,8,.5,{def:0,on:live,help:'Fülle/Körper der Snare.',fmt:fDb});
    ctl(c,'Snare Knack',k,'snareCrack',-6,8,.5,{def:0,on:live,help:'Der Teppich und das Knallen obenrum.',fmt:fDb});
    const c2=card(cards,'🥁 Kit (Fortsetzung)'); modBar(c2,'kit2',tr,'🥁 Kit-Feinschliff');
    ctl(c2,'Toms laut',k,'tomsVol',0,1.6,.01,{def:1,on:live,fmt:fPct});
    ctl(c2,'Toms Stimmung',k,'tomsPitch',-6,6,.5,{def:0,on:live,fmt:x=>(x>0?'+':'')+x+' HT'});
    ctl(c2,'Hängetom extra',k,'tom1Pitch',-8,6,.5,{def:0,on:live,help:'Nur die Hängetom(s) zusätzlich tiefer oder höher stimmen.',fmt:x=>(x>0?'+':'')+x+' HT'});
    ctl(c2,'Standtom extra',k,'floorPitch',-6,6,.5,{def:0,on:live,help:'Nur die Standtom zusätzlich tiefer oder höher stimmen.',fmt:x=>(x>0?'+':'')+x+' HT'});
    ctl(c2,'Standtom Bums',k,'floorPunch',0,12,.5,{def:0,on:live,help:'Mehr Bauch und Anschlag nur für die Standtom.',fmt:fDb});
    ctl(c2,'Hi-Hat laut',k,'hatsVol',0,1.6,.01,{def:1,on:live,fmt:fPct});
    ctl(c2,'Becken laut',k,'cymVol',0,1.6,.01,{def:1,on:live,fmt:fPct});
    ctl(c2,'Druck (parallel)',k,'fat',0,1,.01,{def:.3,on:live,help:'Paralleler Kompressor wie im Profi-Studio: eine stark zusammengedrückte Kopie wird dazugemischt. Macht das Schlagzeug fett und druckvoll, ohne die Schläge platt zu machen.',fmt:fPct});
    ctl(c2,'Ausklang kürzen',k,'tight',0,1,.01,{def:0,on:live,help:'Bassdrum, Snare und Toms verstummen schneller – trocken wie im Funk. Becken und Hi-Hat klingen immer natürlich aus.',fmt:fPct});
    ctl(c2,'Stereo-Breite',k,'width',0,1.6,.01,{def:1,on:live,help:'Wie weit Toms und Becken links/rechts verteilt sind.',fmt:fPct});
  }
  if(tr.role==='guitar'||tr.role==='bass'){ const a=f.amp, c=card(cards,'🔊 Verstärker'); modBar(c,'amp',tr,'🔊 Verstärker');
    const row=el('div','ctl'); row.dataset.help=H.ampOn; row.appendChild(el('label','','Amp'));
    const on=el('button',a.on?'on':'',a.on?'An':'Aus'); on.onclick=()=>{mut(()=>a.on=!a.on); live(); renderPanel();}; row.appendChild(on); row.appendChild(el('span')); c.appendChild(row);
    const sel=(label,obj,key,opts,help)=>{ const d=el('div','ctl'); d.dataset.help=help; d.appendChild(el('label','',label)); const s=el('select'); for(const[k,v] of Object.entries(opts)) s.appendChild(new Option(v.n||v,k)); s.value=obj[key]??Object.keys(opts)[0]; s.onchange=()=>{mut(()=>obj[key]=s.value); live();}; d.appendChild(s); d.appendChild(el('span')); c.appendChild(d); };
    sel('Typ',a,'type',AMP_TYPES,H.ampType);
    ctl(c,'Zerre (Gain)',a,'gain',0,1,.01,{help:H.gain,on:live,fmt:fPct});
    ctl(c,'Bässe',a,'bass',0,1,.01,{def:.5,help:H.aBass,on:live,fmt:fPct});
    ctl(c,'Mitten',a,'mid',0,1,.01,{def:.5,help:H.aMid,on:live,fmt:fPct});
    ctl(c,'Höhen',a,'treble',0,1,.01,{def:.5,help:H.aTreb,on:live,fmt:fPct});
    sel('Box',a,'cab',CABS,H.cab);
    sel('Mikrofon',a,'mic',{mitte:'Mitte der Box (hell, bissig)',rand:'Rand der Box (weich, warm)',mix:'Beide gemischt'},'Wo das Mikrofon vor dem Lautsprecher steht – wie im Studio: in der Mitte klingt es hell und bissig, am Rand weicher und wärmer.');
    ctl(c,'Raum-Mikro',a,'room',0,1,.01,{def:0,help:'Ein zweites Mikrofon weiter weg im Raum: macht den Verstärker größer und luftiger. Wenig = trocken und direkt.',on:live,fmt:fPct});
    ctl(c,'Amp-Lautstärke',a,'level',0,2,.01,{def:1,help:H.level,on:live,fmt:fPct});
    if(tr.type==='guitar'){ ctl(c,'Doppeln (Breite)',f,'double',0,1,.01,{def:0,help:H.double,on:live,fmt:fPct});
      ctl(c,'Teppich',tr,'carpet',0,1,.01,{def:.3,help:'Gitarren-Teppich: Anschläge gehen weich ineinander über und verschwimmen zu einer durchgehenden Wand (wie bei den Ramones). Ab 50 % wird viermal statt zweimal eingespielt. Wenig = jeder Anschlag einzeln hörbar (Funk).',on:live,fmt:fPct}); }
  }
  const e=card(cards,'🎛 Equalizer (Klangregler)'); modBar(e,'eq',tr,'🎛 Equalizer');
  ctl(e,'Low-Cut',f,'hpf',20,500,1,{log:true,def:20,help:H.hpf,fmt:x=>fHz(x)+' Hz',on:live});
  ctl(e,'Bässe',f,'low',-12,12,.5,{def:0,help:H.low,fmt:fDb,on:live});
  ctl(e,'Mitten',f,'mid',-12,12,.5,{def:0,help:H.mid,fmt:fDb,on:live});
  ctl(e,'Mitten-Frequenz',f,'midF',150,6000,1,{log:true,def:800,help:H.midF,fmt:x=>fHz(x)+' Hz',on:live});
  ctl(e,'Höhen',f,'high',-12,12,.5,{def:0,help:H.high,fmt:fDb,on:live});
  ctl(e,'High-Cut',f,'lpf',1500,20000,1,{log:true,def:20000,help:H.lpf,fmt:x=>fHz(x)+' Hz',on:live});
  const d=card(cards,'💥 Dynamik & Dreck'); modBar(d,'dyn',tr,'💥 Dynamik & Dreck');
  ctl(d,'Kompressor',f,'comp',0,1,.01,{def:.25,help:H.comp,fmt:fPct,on:live});
  ctl(d,'Sättigung',f,'drive',0,1,.01,{def:0,help:H.drive,fmt:fPct,on:live});
  if(tr.type!=='drums') ctl(d,'De-Esser',f,'deess',0,1,.01,{def:0,help:'Macht scharfe Zischlaute (s, sch, z, t) leiser, ohne die Stimme dumpf zu machen. Für Gesang ca. 30–60 %. Auch gegen schrille Becken auf Aufnahmen.',fmt:fPct,on:live});
  if(tr.type==='audio'){ f.gate=f.gate||{on:false,thr:-32,range:-40};
    const gc=card(cards,'🚪 Gate & Phase'); let rT=0; const restart=()=>{ clearTimeout(rT); rT=setTimeout(()=>{ if(Live.playing&&Live.mode==='song') play(curPos(),'song'); },300); };
    const gb=el('button',f.gate.on?'on':'',f.gate.on?'🚪 Gate an':'🚪 Gate aus'); gb.dataset.help='Noise-Gate: macht die Spur zwischen den Schlägen leise. Ideal für Tom- und Bassdrum-Mikros, die sonst das ganze Schlagzeug mit aufnehmen (Übersprechen). Öffnet einen Hauch vor jedem Schlag, damit kein Anschlag verloren geht.';
    gb.onclick=()=>{ pushUndo(); f.gate.on=!f.gate.on; renderPanel(); restart(); }; gc.appendChild(gb);
    ctl(gc,'Gate-Schwelle',f.gate,'thr',-60,-6,1,{def:-32,help:'Ab welcher Lautstärke das Gate öffnet. Zu hoch = leise Schläge werden verschluckt, zu tief = Übersprechen bleibt. Beim Abspielen einstellen, bis nur noch die eigenen Schläge durchkommen.',fmt:x=>x+' dB',on:restart});
    ctl(gc,'Gate-Tiefe',f.gate,'range',-80,-6,1,{def:-40,help:'Wie leise die Spur zwischen den Schlägen wird. −80 dB = ganz weg, −15 dB = nur etwas leiser (klingt natürlicher).',fmt:x=>x+' dB',on:restart});
    const pb=el('button',f.pol?'on':'',f.pol?'Ø Phase gedreht':'Ø Phase normal'); pb.dataset.help='Dreht die Polarität der Spur um. Wichtig, wenn zwei Mikros dasselbe Instrument von gegenüber aufnehmen, z. B. Snare oben und unten oder Bassdrum innen und außen: Klingt es zusammen dünn und ohne Bauch, die Phase drehen. Die Einstellung, bei der es voller klingt, ist richtig.';
    pb.onclick=()=>{ pushUndo(); f.pol=!f.pol; if(Live.G) applyTrack(Live.G,tr); renderPanel(); }; gc.appendChild(pb); }
  if(tr.type!=='drums') ctl(d,'🔥 Biss',f,'bite',0,1,.01,{def:0,help:'Macht den Sound aggressiver und durchsetzungsfähiger: der Präsenzbereich wird hart komprimiert, angezerrt und dazugemischt. Ideal für zu leisen oder zu braven Gesang – aber auch für Bass und Gitarre.',fmt:fPct,on:live});
  { const m=f.mod, mc=card(cards,'🌀 Modulation'); modBar(mc,'mod',tr,'🌀 Modulation');
    const d0=el('div','ctl'); d0.dataset.help='Bewegung im Sound: Chorus (breit, schwebend – Clean-Gitarre, 80er), Phaser (wirbelnd – Funk, Van Halen), Tremolo (pulsierende Lautstärke – Surf, Western), Wah (quakender Filter – Funk, Hendrix), Vibrato (leicht schwankende Tonhöhe).';
    d0.appendChild(el('label','','Effekt')); const ts=el('select'); for(const [k,v] of [['off','Aus'],['chorus','Chorus'],['phaser','Phaser'],['tremolo','Tremolo'],['wah','Wah'],['vibrato','Vibrato']]) ts.appendChild(new Option(v,k)); ts.value=m.type||'off';
    ts.onchange=()=>{ mut(()=>m.type=ts.value); live(); renderPanel(); }; d0.appendChild(ts); d0.appendChild(el('span')); mc.appendChild(d0);
    if(m.type&&m.type!=='off'){
      ctl(mc,'Tiefe',m,'depth',0,1,.01,{def:.5,on:live,fmt:fPct,help:'Wie stark der Effekt wirkt.'});
      if(m.type==='chorus'||m.type==='vibrato') ctl(mc,'Tempo',m,'speed',0,1,.01,{def:.3,on:live,fmt:fPct,help:'Wie schnell es schwebt.'});
      else { const d1=el('div','ctl'); d1.dataset.help='Im Takt des Songs: 1/8 = pro Achtel ein Durchgang, 1 = pro Takt.'; d1.appendChild(el('label','','Tempo')); const rs=el('select'); for(const k of ['2','1','1/2','1/4','1/8','1/16']) rs.appendChild(new Option(k==='2'?'2 Takte':k==='1'?'1 Takt':k,k)); rs.value=m.rate||'1/8'; rs.onchange=()=>{ mut(()=>m.rate=rs.value); live(); }; d1.appendChild(rs); d1.appendChild(el('span')); mc.appendChild(d1); }
      if(m.type==='wah') ctl(mc,'Pedal-Stellung',m,'pos',0,1,.01,{def:.5,on:live,fmt:fPct,help:'Grundstellung des Wah-Pedals: links dunkel, rechts hell. Mit Tiefe 0 = festes Wah („halb getretenes Pedal“).'});
      ctl(mc,'Mischung',m,'mix',0,1,.01,{def:.5,on:live,fmt:fPct,help:'Wie viel Effekt dazugemischt wird.'}); } }
  const r=card(cards,'🌌 Raum'); modBar(r,'raum',tr,'🌌 Raum');
  ctl(r,'Hall',f,'rev',0,1,.01,{def:.1,help:H.rev,fmt:fPct,on:live});
  ctl(r,'Echo',f,'dly',0,1,.01,{def:0,help:H.dly,fmt:fPct,on:live});
  const vp=card(cards,'🎚 Pegel');
  ctl(vp,'Lautstärke',tr,'vol',0,1.5,.01,{def:.8,help:H.vol,fmt:fPct,on:()=>{live();}});
  ctl(vp,'Panorama',tr,'pan',-1,1,.01,{def:0,help:H.pan,fmt:x=>x<-.02?'L '+Math.round(-x*100):x>.02?'R '+Math.round(x*100):'Mitte',on:live});
}

/* ---- Mixer ---- */
function renderMixer(body){
  const tb=el('div','tool'); const am=el('button','primary','🎚 Auto-Mix'); am.dataset.help='Misst jede Spur einzeln und stellt die Lautstärken wie ein Tontechniker als Startpunkt ein – danach automatisch Mastering.'; am.onclick=autoMix; tb.appendChild(am);
  tb.appendChild(el('span','pdesc','Faustregel: Erst Drums auf gute Lautstärke, dann Bass dazu, dann Gitarren, dann Gesang. Wenn alles lauter werden soll: Master, nicht jede Spur.')); body.appendChild(tb);
  const m=el('div','mixer'); m.style.height='auto'; body.appendChild(m);
  for(const tr of S.tracks){
    const s=el('div','strip'+(tr.id===S.sel?' sel':'')); s.style.borderTop='3px solid '+tr.color;
    s.appendChild(el('div','nm',ICONS[tr.type]+' '+esc(tr.name)));
    const fw=el('div','fwrap'); const f=el('input','fader'); f.type='range'; f.min=0; f.max=1.5; f.step=.01; f.value=tr.vol; f.dataset.help='Lautstärke (Doppelklick = Standard)';
    bindUndoRange(f); f.oninput=()=>{tr.vol=+f.value; applyLive(tr);}; f.ondblclick=()=>{tr.vol=.8;f.value=.8;applyLive(tr);};
    const cv=el('canvas'); cv.width=10; cv.height=150; cv.dataset.meter=tr.id; fw.append(f,cv); s.appendChild(fw);
    const p=el('input'); p.type='range'; p.min=-1; p.max=1; p.step=.01; p.value=tr.pan; p.style.width='80px'; p.dataset.help='Panorama links ↔ rechts (Doppelklick = Mitte)';
    bindUndoRange(p); p.oninput=()=>{tr.pan=+p.value;applyLive(tr);}; p.ondblclick=()=>{tr.pan=0;p.value=0;applyLive(tr);}; s.appendChild(p);
    { const gs=el('select','grpSel'); gs.dataset.help='Gruppe: Spuren zusammenfassen (z. B. alle Gitarren), dann regelst du sie mit einem Regler gemeinsam.'; gs.appendChild(new Option('– keine Gruppe –',''));
      for(const g of S.groups) gs.appendChild(new Option('▸ '+g.name,g.id)); gs.value=tr.group||''; gs.onchange=()=>{ mut(()=>tr.group=gs.value||undefined); freshGraph(); renderPanel(); }; s.appendChild(gs); }
    const bs=el('div','l2'); const mb=el('button','mini m'+(tr.mute?' on':''),'M'), sb=el('button','mini s'+(tr.solo?' on':''),'S');
    mb.onclick=()=>{mut(()=>tr.mute=!tr.mute);applyLive();renderPanel();renderTracks();}; sb.onclick=()=>{mut(()=>tr.solo=!tr.solo);applyLive();renderPanel();renderTracks();};
    bs.append(mb,sb); s.appendChild(bs);
    s.onclick=e=>{ if(e.target.closest('input,button')) return; S.sel=tr.id; renderTracks(); renderPanel(); };
    m.appendChild(s);
  }
  for(const g of S.groups){ const gs=el('div','strip grp'); gs.style.borderTop='3px solid #5aaaff';
    const nm=el('input','nm'); nm.value=g.name; nm.dataset.help='Name der Gruppe'; nm.onchange=()=>{ mut(()=>g.name=nm.value||g.name); renderPanel(); }; gs.appendChild(nm);
    const fw=el('div','fwrap'); const f=el('input','fader'); f.type='range'; f.min=0; f.max=1.5; f.step=.01; f.value=g.vol??1; f.dataset.help='Lautstärke der ganzen Gruppe (Doppelklick = 100 %)';
    bindUndoRange(f); f.oninput=()=>{ g.vol=+f.value; if(Live.G) applyGroups(Live.G); }; f.ondblclick=()=>{ g.vol=1; f.value=1; if(Live.G) applyGroups(Live.G); };
    const cv=el('canvas'); cv.width=10; cv.height=150; cv.dataset.meter='g'+g.id; fw.append(f,cv); gs.appendChild(fw);
    gs.appendChild(el('div','pdesc',S.tracks.filter(t=>t.group===g.id).length+' Spuren'));
    const bs=el('div','l2'); const mb=el('button','mini m'+(g.mute?' on':''),'M'), sb=el('button','mini s'+(g.solo?' on':''),'S'), del=el('button','mini ghost','✕');
    mb.onclick=()=>{ mut(()=>g.mute=!g.mute); if(Live.G) applyGroups(Live.G); renderPanel(); }; sb.onclick=()=>{ mut(()=>g.solo=!g.solo); if(Live.G) applyGroups(Live.G); renderPanel(); };
    del.dataset.help='Gruppe auflösen (die Spuren bleiben)'; del.onclick=()=>{ mut(()=>{ S.groups=S.groups.filter(x=>x!==g); S.tracks.forEach(t=>{ if(t.group===g.id) t.group=undefined; }); }); freshGraph(); renderPanel(); };
    bs.append(mb,sb,del); gs.appendChild(bs); m.appendChild(gs); }
  { const ag=el('button','','＋ Gruppe'); ag.dataset.help='Neue Gruppe anlegen – z. B. „Gitarren“ oder „Schlagzeug“. Dann bei den Spuren unten die Gruppe auswählen.';
    ag.onclick=()=>askName('Neue <b>Gruppe</b>','z. B. Gitarren','',n=>{ mut(()=>{ const id='g'+Date.now().toString(36); S.groups.push({id,name:n,vol:1}); }); freshGraph(); renderPanel(); }); tb.appendChild(ag); }
  const ms=el('div','strip'); ms.style.borderTop='3px solid #fff'; ms.appendChild(el('div','nm','🏁 Master'));
  const fw=el('div','fwrap'); const cv=el('canvas'); cv.width=10; cv.height=150; cv.dataset.meter='master'; fw.appendChild(cv); ms.appendChild(fw);
  const go=el('button','mini','Einstellen'); go.onclick=()=>{UI.tab='master';renderPanel();}; ms.appendChild(go); m.appendChild(ms);
  if(!S.tracks.length) m.appendChild(el('div','pdesc','Noch keine Spuren.'));
  requestAnimationFrame(fitMixer);
}
// Mischpult passt sich der Höhe an: die Regler werden kürzer, damit unten nichts hinter der Tipp-Leiste verschwindet
function fitMixer(){ if(UI.tab!=='mixer') return; const b=$('#panelBody'), P=$('#panel'); if(!b||!P) return;
  const over=b.scrollHeight-b.clientHeight; if(over>0) P.style.height=Math.min(innerHeight-200,P.offsetHeight+over+4)+'px'; }
function renderMaster(body){
  const M=S.master, live=()=>applyLive();
  const top=el('div','tool presetBox'); body.appendChild(top); top.appendChild(el('b','','MASTER-PRESET'));
  const ps=el('select'); const og1=el('optgroup'); og1.label='Fertige Presets'; PRESETS.master.forEach((p,i)=>og1.appendChild(new Option(p.n,i))); ps.appendChild(og1);
  if(Object.keys(FXP.master).length){ const og=el('optgroup'); og.label='Meine Presets'; Object.keys(FXP.master).sort((a,b)=>a.localeCompare(b,'de')).forEach(n=>og.appendChild(new Option('★ '+n,'u:'+n))); ps.appendChild(og); }
  ps.value=String(S.masterPreset??0); if(ps.selectedIndex<0) ps.value='0';
  ps.onchange=()=>{ const v=ps.value; mut(()=>{ if(v.startsWith('u:')){ const c=JSON.parse(JSON.stringify(FXP.master[v.slice(2)])); S.master.byp={}; Object.assign(S.master,c); S.masterPreset=v; } else { S.masterPreset=+v; S.master.byp={}; Object.assign(S.master,PRESETS.master[+v].m); } }); live(); renderPanel(); };
  top.appendChild(ps);
  const svM=el('button','','💾 Als mein Preset'); svM.dataset.help='Die Master-Einstellungen (Gesamtklang, Raum & Echo) als eigenes Preset speichern – auch für andere Songs.';
  svM.onclick=()=>askName('Master-Preset <b>speichern</b>','z. B. „Mein Punk-Master“',String(S.masterPreset||'').startsWith('u:')?S.masterPreset.slice(2):'',n=>{ if(FXP.master[n]&&!confirm('„'+n+'“ gibt es schon. Überschreiben?')) return; const v={}; for(const k of MASTER_KEYS) if(S.master[k]!==undefined) v[k]=JSON.parse(JSON.stringify(S.master[k])); FXP.master[n]=v; saveFxp(); S.masterPreset='u:'+n; renderPanel(); toast('Gespeichert: „'+n+'“'); });
  top.appendChild(svM); const mgM=el('button','ghost','⋯'); mgM.dataset.help='Eigene Master-Presets umbenennen oder löschen.'; mgM.onclick=()=>manageFxp({x:FXP.master},'x','Master'); top.appendChild(mgM);
  const ac=el('button','primary','✨ Auto-Master'); ac.dataset.help='Mastering-Assistent: hört sich den ganzen Song an, gleicht Bässe und Höhen aus und bringt ihn auf eine gute, laute Lautstärke – ohne Übersteuern.'; ac.onclick=()=>autoMaster(); top.appendChild(ac);
  const am=el('button','','🎚 Auto-Mix'); am.dataset.help='Misst jede Spur einzeln und stellt die Lautstärken so ein, wie es ein Tontechniker als Startpunkt machen würde – danach gleich noch Auto-Master.'; am.onclick=autoMix; top.appendChild(am);
  const rf=el('button','primary','🎯 Referenz-Song angleichen'); rf.dataset.help='Lade einen Song, der so klingt, wie du klingen willst (MP3/WAV). Krachkeller misst Bässe, Mitten, Höhen und Lautheit und gleicht deinen Mix daran an – wie ein Profi mit Referenz-Track.';
  rf.onclick=()=>$('#fileRef').click(); top.appendChild(rf);
  if(S.master.match&&S.master.match.some(x=>x)){ const off=el('button','','Angleichen aus'); off.onclick=()=>{mut(()=>{S.master.match=null;S.master.refName='';}); live(); renderPanel();}; top.appendChild(off); }
  if(S.master.refName) body.appendChild(el('div','pdesc','🎯 Angeglichen an: <b>'+esc(S.master.refName)+'</b>'));
  body.appendChild(el('div','pdesc',(String(S.masterPreset).startsWith('u:')?'★ Dein eigenes Master-Preset.':PRESETS.master[S.masterPreset??0].d)+' Der Master ist die Summe aller Spuren – also der Klang, den man am Ende hört und exportiert.'));
  const cards=el('div','cards'); cards.style.marginTop='10px'; body.appendChild(cards);
  const c=card(cards,'🏁 Gesamtklang'); modBar(c,'mgesamt',null,'🏁 Gesamtklang');
  ctl(c,'Bässe',M,'low',-6,6,.5,{def:0,fmt:fDb,on:live,help:'Tiefe des ganzen Songs.'});
  ctl(c,'Höhen',M,'high',-6,6,.5,{def:0,fmt:fDb,on:live,help:'Brillanz des ganzen Songs.'});
  ctl(c,'Zusammenkleben',M,'glue',0,1,.01,{def:.35,fmt:fPct,on:live,help:'Bus-Kompressor: lässt alle Instrumente wie eine Band klingen statt wie Einzelteile.'});
  ctl(c,'Lautheit',M,'loud',0,1,.01,{def:.4,fmt:fPct,on:live,help:'Macht den Song lauter, ohne dass es übersteuert (Limiter). Zu viel = platt und anstrengend.'});
  { const ab=card(cards,'🎧 A/B-Vergleich','Deinen Mix direkt mit einem Lieblingssong vergleichen – an derselben Stelle, gleich laut.');
    const r=el('div','l2'); const ld=el('button',REF.buf?'':'primary',REF.buf?'📂 Andere Referenz…':'📂 Referenz-Song laden…'); ld.dataset.help='Einen fertigen Song laden (MP3/WAV), der so klingt, wie du klingen willst. Er bleibt nur hier zum Vergleichen und wird nicht ins Projekt gespeichert.';
    ld.onclick=()=>{ const i=document.createElement('input'); i.type='file'; i.accept='audio/*'; i.onchange=()=>{ if(i.files[0]) loadRefAB(i.files[0]); }; i.click(); }; r.appendChild(ld);
    if(REF.buf){ const t=el('button','abBtn'+(Live.ab==='B'?' on':''),Live.ab==='B'?'🅱 Referenz':'🅰 Dein Mix'); t.dataset.help='Umschalten zwischen deinem Mix (A) und dem Referenz-Song (B) – auch während des Abspielens. Taste A.'; t.onclick=toggleAB; r.appendChild(t);
      const mt=el('label','chk'); mt.innerHTML=`<input type="checkbox" ${CFG.abMatch!==false?'checked':''}> gleich laut machen`; mt.dataset.help='Lautere Songs klingen immer „besser“. Damit der Vergleich fair ist, wird die Referenz auf die Lautheit deines Mixes gebracht.'; mt.querySelector('input').onchange=e=>{ CFG.abMatch=e.target.checked; saveCfg(); REF.mix=null; }; r.appendChild(mt); }
    ab.appendChild(r); if(REF.buf) ab.appendChild(el('div','pdesc','Referenz: <b>'+esc(REF.name)+'</b> · '+(REF.lufs??0).toFixed(1)+' LUFS')); }
  { const fc=card(cards,'📈 Verlauf & Ausblenden','Lautstärke des ganzen Songs im Verlauf – z. B. sanft ausblenden am Ende.');
    const row=el('div','l2'); for(const b of [2,4,8]){ const x=el('button','',`🏁 Ausblenden (${b} Takte)`); x.dataset.help=`Der Song wird über die letzten ${b} Takte immer leiser bis zur Stille (Fade-out).`; x.onclick=()=>masterFadeOut(b); row.appendChild(x); }
    const sh=el('button','','📈 Master-Automation zeigen'); sh.dataset.help='Zeigt unter den Spuren eine Zeile, in der du die Gesamtlautstärke mit Punkten frei zeichnen kannst.'; sh.onclick=()=>{ UI.showMAuto=true; renderTracks(); }; row.appendChild(sh);
    fc.appendChild(row); }
  { const an=card(cards,'📊 Analyse','Spektrum und Lautheit deines Songs – wie die Mess-Plugins im Profi-Studio.');
    an.appendChild(el('div','pdesc','Spektrum (läuft beim Abspielen): links Bässe, rechts Höhen. Ein guter Mix fällt nach rechts sanft ab – Buckel deuten auf Dröhnen oder Schärfe hin.'));
    const cv=el('canvas'); cv.id='specCv'; cv.width=520; cv.height=150; cv.style.width='100%'; cv.style.background='#0b0c10'; cv.style.borderRadius='6px'; an.appendChild(cv);
    const lv=el('div','lufsbox'); lv.innerHTML='<div><small>Momentan</small><b id="lufsM">–</b></div><div><small>Kurzzeit (3 s)</small><b id="lufsS">–</b></div><div><small>Ganzer Song</small><b id="lufsI">–</b></div><div><small>Spitze</small><b id="lufsP">–</b></div>'; an.appendChild(lv);
    const mb=el('button','primary','📏 Ganzen Song messen'); mb.dataset.help='Rechnet den ganzen Song einmal durch und misst die Lautheit (LUFS) und die höchste Spitze – mit Einordnung für Spotify, YouTube & Co.';
    mb.onclick=async()=>{ busy(true,'Messe die Lautheit…'); try{ const b=await renderSong({tail:.5}); const L=measureLufs(b), P=truePeak(b); $('#lufsI').textContent=L.toFixed(1)+' LUFS'; $('#lufsP').textContent=P.toFixed(1)+' dB';
      $('#lufsHint').innerHTML=L>-9?'🔥 <b>Sehr laut</b> – wie moderne Metal-/Punk-Platten. Streaming-Dienste drehen ihn deutlich leiser; achte darauf, dass es nicht platt klingt.':L>-12?'💪 <b>Laut</b> – typisch für Rock. Spotify & Co. regeln ihn etwas leiser.':L>-16?'✅ <b>Streaming-gerecht</b> (Spotify/YouTube ca. −14 LUFS).':'🌙 <b>Eher leise/dynamisch</b> – für Streaming evtl. mit Lautheit (oben) oder beim MP3-Export auf −14 LUFS bringen.';
      if(P>-1) $('#lufsHint').innerHTML+='<br>⚠️ Spitze über −1 dB: beim MP3-Umwandeln kann es knacken – MP3-Export begrenzt das automatisch.'; }finally{ busy(false); } };
    an.appendChild(mb); { const mc=el('button','','🩺 Mix-Check'); mc.dataset.help='Hört den ganzen Song ab und sagt dir konkret, was du verbessern kannst: Bass zu fett? Zu dumpf? Zu leise? Phasenprobleme?'; mc.onclick=mixCheck; an.appendChild(mc); }
    an.appendChild(el('div','pdesc','<span id="lufsHint">Ziel-Werte: Spotify/YouTube/Apple ca. −14 LUFS · laute Rock-Platte −9 bis −8 LUFS.</span>')); }
  const r=card(cards,'🌌 Raum & Echo'); modBar(r,'mraum',null,'🌌 Raum & Echo');
  const sel=(label,key,opts,help)=>{ const d=el('div','ctl'); d.dataset.help=help; d.appendChild(el('label','',label)); const s=el('select'); for(const[k,v] of Object.entries(opts)) s.appendChild(new Option(v.n||v,k)); s.value=M[key]; s.onchange=()=>{mut(()=>M[key]=s.value); live();}; d.appendChild(s); d.appendChild(el('span')); r.appendChild(d); };
  sel('Hall-Art','revType',REVERBS,'Welcher Raum für alle Spuren: kleiner Raum bis große Halle. Wie viel Hall jede Spur bekommt, stellst du bei der Spur ein.');
  sel('Echo-Zeit','dlyTime',{'1/4':'Viertel','1/8':'Achtel','1/8.':'Punktierte Achtel (U2-Style)','1/16':'16tel','1/4.':'Punktierte Viertel'},'Abstand der Echo-Wiederholungen, passend zum Tempo.');
  ctl(r,'Echo-Wiederholungen',M,'dlyFb',0,.85,.01,{def:.3,fmt:fPct,on:live,help:'Wie oft das Echo wiederkommt.'});
}


/* ============================================================
   Taktart und Tempowechsel
   ============================================================ */
const METER_INFO={'4/4':'Der Standard: Rock, Punk, Pop, Metal.','3/4':'Walzer-Takt: 1-2-3, 1-2-3.','2/4':'Marsch, Polka, schneller Punk-Zweier.','5/4':'Ungerade: „Take Five“, Prog.','6/8':'Wiegend: 1-2-3-4-5-6 (zwei große Schläge), Balladen, Shuffle-Rock.','7/8':'Ungerade und treibend – Prog, Balkan.','9/8':'Drei große Schläge à drei Achtel.','12/8':'Blues-Shuffle, Soul-Balladen: vier große Schläge à drei Achtel.'};
function openMeter(){
  const draw=()=>{ const m=meterOf(), T=(S.tempos||[]).slice().sort((a,b)=>a.bar-b.bar);
    openModal(`<h1>Taktart &amp; <b>Tempo</b></h1>
    <h3>Taktart</h3><div class="tool" id="mtList"></div><p class="pdesc" id="mtInfo"></p>
    <h3>Tempo</h3><div class="tool"><label>Start-Tempo</label><input type="number" id="mtBpm" min="40" max="300" style="width:70px"> BPM</div>
    <h3>Tempowechsel im Song</h3><p class="pdesc">Ab einem bestimmten Takt ein anderes Tempo – z. B. ein langsamer Breakdown oder ein schnelleres Finale. Aufnahmen bleiben an ihrer Zeit, programmierte Spuren passen sich an.</p>
    <div id="mtT"></div><div class="tool"><button id="mtAdd">＋ Tempowechsel</button></div>`);
    const L=$('#mtList'); for(const [n,d] of METERS){ const k=n+'/'+d, b=el('button',(m.n===n&&m.d===d)?'on':'',k); b.dataset.help=METER_INFO[k]||''; b.onclick=()=>{ setMeter(n,d); draw(); }; L.appendChild(b); }
    $('#mtInfo').textContent=METER_INFO[m.n+'/'+m.d]||'';
    const bp=$('#mtBpm'); bp.value=S.bpm; bp.onchange=()=>{ mut(()=>{ S.bpm=clamp(+bp.value||120,40,300); }); afterTempo(); };
    const box=$('#mtT');
    T.forEach((x,i)=>{ const d=el('div','tool'); d.innerHTML=`<label>ab Takt</label><input type="number" min="2" max="${S.bars}" style="width:60px" value="${x.bar+1}"><label>Tempo</label><input type="number" min="40" max="300" style="width:70px" value="${x.bpm}"> BPM`;
      const [ib,it]=d.querySelectorAll('input'); const upd=()=>{ mut(()=>{ x.bar=clamp((+ib.value||2)-1,1,Math.max(1,S.bars-1)); x.bpm=clamp(+it.value||S.bpm,40,300); S.tempos=T.slice(); }); afterTempo(); draw(); };
      ib.onchange=upd; it.onchange=upd; const del=el('button','mini','✕'); del.onclick=()=>{ mut(()=>{ T.splice(i,1); S.tempos=T.slice(); }); afterTempo(); draw(); }; d.appendChild(del); box.appendChild(d); });
    if(!T.length) box.appendChild(el('p','pdesc','Noch keine – der ganze Song läuft im Start-Tempo.'));
    $('#mtAdd').onclick=()=>{ const b=clamp(Math.floor(timeToBar(Math.max(0,S.pos))),1,Math.max(1,S.bars-1)); mut(()=>{ S.tempos=[...T,{bar:T.some(x=>x.bar===b)?Math.min(S.bars-1,b+4):b,bpm:Math.round(bpmAtBar(b)*0.75)}]; }); afterTempo(); draw(); };
  };
  draw();
}
function setMeter(n,d){ const old=meterOf(); if(old.n===n&&old.d===d) return;
  mut(()=>{ S.meter={n,d}; for(const t of S.tracks) if(t.type==='drums'&&t.dc&&t.dc.on) dcGenerate(t); });
  afterTempo(); toast(`Taktart ${n}/${d}: ${SPB()} 16tel pro Takt. Patterns behalten ihre Noten – was über das Taktende hinausgeht, wird nicht gespielt.`,7000); }
function afterTempo(){ if(Live.G) applyMaster(Live.G); renderTop(); renderTracks(); if(UI.tab==='editor') renderPanel(); if(Live.playing&&Live.mode==='song'&&!rec.on) play(curPos()); }
/* ============================================================
   Auto-Clean (mit Klang-Analyse)
   ============================================================ */
function fft(re,im){ const n=re.length; for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]];}}
  for(let len=2;len<=n;len<<=1){const a=-2*Math.PI/len,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let j=0;j<len/2;j++){const ur=re[i+j],ui=im[i+j],vr=re[i+j+len/2]*cr-im[i+j+len/2]*ci,vi=re[i+j+len/2]*ci+im[i+j+len/2]*cr;re[i+j]=ur+vr;im[i+j]=ui+vi;re[i+j+len/2]=ur-vr;im[i+j+len/2]=ui-vi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t;}}} }
function spectrum(chans,sr){ // gemitteltes Spektrum in dB je Band
  const N=4096, sum=new Float64Array(N/2); let cnt=0;
  for(const d of chans){ const hop=Math.max(N,Math.floor(d.length/40)); for(let s=0;s+N<d.length;s+=hop){ const re=new Float64Array(N),im=new Float64Array(N); let e=0;
    for(let i=0;i<N;i++){const w=.5-.5*Math.cos(2*Math.PI*i/N); re[i]=d[s+i]*w; e+=d[s+i]*d[s+i];} if(e<1e-4) continue; fft(re,im);
    for(let k=0;k<N/2;k++) sum[k]+=re[k]*re[k]+im[k]*im[k]; cnt++; } }
  if(!cnt) return null; const bin=sr/N;
  const band=(a,b)=>{let s=0,n=0;for(let k=Math.max(1,Math.floor(a/bin));k<=Math.min(N/2-1,Math.ceil(b/bin));k++){s+=sum[k];n++;}return 10*Math.log10(s/Math.max(1,n)/cnt+1e-12);};
  return {band};
}
async function autoCleanTrack(tr){
  const f=tr.fx; const notes=[];
  mut(()=>{
    if(tr.type==='drums'){ f.hpf=Math.max(f.hpf,30); f.midF=420; f.mid=Math.min(f.mid,-2); f.lpf=Math.min(f.lpf,18000); notes.push('Rumpeln unter 30 Hz weg','Pappkarton-Bereich (420 Hz) etwas raus'); }
    else if(tr.role==='guitar'){ f.hpf=Math.max(f.hpf,90); f.lpf=Math.min(f.lpf,9500); notes.push('Tiefen unter 90 Hz weg (Platz für Bass)','Zischeln über 9,5 kHz weg'); }
    else if(tr.role==='bass'){ f.hpf=Math.max(f.hpf,35); f.lpf=Math.min(f.lpf,6000); notes.push('Subbass-Rumpeln weg','Saitengeklapper oben weg'); }
    else { f.hpf=Math.max(f.hpf,100); f.lpf=Math.min(f.lpf,16000); notes.push('Brummen/Trittschall unter 100 Hz weg'); }
  });
  if(tr.type==='audio'&&tr.clips.length){
    const chans=tr.clips.map(c=>{const b=BUF.get(c.bufId);return b?b.getChannelData(0).subarray(Math.floor(c.offset*b.sampleRate),Math.floor((c.offset+c.dur)*b.sampleRate)):null;}).filter(Boolean);
    const sr=BUF.get(tr.clips[0].bufId)?.sampleRate||48000; const sp=spectrum(chans,sr);
    if(sp){ const freqs=[200,250,315,400,500,630,800,1000,1250,1600,2000,2500,3150,4000,5000];
      const lv=freqs.map(fq=>sp.band(fq/1.12,fq*1.12));
      let best=-1,ex=0; lv.forEach((v,i)=>{ const nb=[lv[i-2],lv[i-1],lv[i+1],lv[i+2]].filter(x=>x!=null); const avg=nb.reduce((a,b)=>a+b,0)/nb.length; if(v-avg>ex){ex=v-avg;best=i;} });
      if(best>=0&&ex>1.5){ f.midF=freqs[best]; f.mid=-Math.min(6,Math.round(ex*1.2*2)/2); notes.push(`Dröhnende Stelle bei ${fHz(freqs[best])} Hz gefunden und um ${(-f.mid).toFixed(1)} dB abgesenkt`); }
      const rumble=sp.band(20,60)-sp.band(100,400); if(rumble>-6){ f.hpf=Math.max(f.hpf,tr.role==='bass'?40:120); notes.push('Viel Rumpeln gemessen → Low-Cut höher'); }
    }
  }
  applyLive(tr); renderPanel(); toast('✨ Aufgeräumt: '+notes.join(' · '),6000);
}
function rmsActive(buf){ const a=buf.getChannelData(0), b=buf.getChannelData(buf.numberOfChannels>1?1:0), W=4410; let sum=0,n=0;
  for(let s=0;s+W<a.length;s+=W){ let e=0; for(let i=s;i<s+W;i++) e+=a[i]*a[i]+b[i]*b[i]; e/=2*W; if(e>1e-5){sum+=e;n++;} } return n?10*Math.log10(sum/n):-120; }
const MIX_TARGET={drums:0,bass:-1.5,guitar:-2.5,vocals:.5,playback:-1};
async function autoMix(){
  if(!S.tracks.length) return toast('Noch keine Spuren zum Mischen.');
  busy(true,'Höre jede Spur einzeln an…');
  try{
    const L={}; for(const [i,tr] of S.tracks.entries()){ busy(true,`Messe Spur ${i+1}/${S.tracks.length}: ${tr.name}`); const b=await renderSong({raw:true,solo:tr.id,only:tr.type==='audio'?{}:tr,tail:.2}); L[tr.id]=rmsActive(b)-20*Math.log10(Math.max(.01,tr.vol)); }
    const live=S.tracks.filter(t=>L[t.id]>-90); if(!live.length){ toast('Alles still – erst Noten setzen, dann mischen 😉'); return; }
    const ref=live.find(t=>t.type==='drums')||live[0]; const base=L[ref.id]+20*Math.log10(.85)-(MIX_TARGET[ref.role]||0);
    const notes=[];
    mut(()=>{ let side=-1;
      for(const t of live){ const tgt=base+(MIX_TARGET[t.role]||0); t.vol=clamp(Math.pow(10,(tgt-L[t.id])/20),.05,1.5); t.vol=Math.round(t.vol*100)/100;
        if(t.role==='guitar'&&!(t.type==='guitar'&&t.fx.double>0)&&live.filter(x=>x.role==='guitar').length>1){ t.pan=.45*side; side=-side; }
        else if(t.role!=='guitar') t.pan=0;
        notes.push(`${t.name} ${Math.round(t.vol*100)}%`); } });
    applyLive(); renderTracks(); renderPanel();
    busy(false); await autoMaster(true);
    toast('🎚 Auto-Mix fertig: '+notes.join(' · ')+'. Danach nach Gehör feintunen!',7000);
  } finally{ busy(false); }
}
async function autoMaster(quiet){
  busy(true,'Mastering-Assistent hört zu…');
  try{
    const raw=await renderSong({raw:true,tail:.5}); const sp=spectrum([raw.getChannelData(0),raw.getChannelData(1)],raw.sampleRate);
    if(!sp){ toast('Der Song ist noch stumm – da gibt\'s nix zu mastern.'); return; }
    const mid=sp.band(300,2000), low=sp.band(40,120)-mid, high=sp.band(6000,12000)-mid;
    pushUndo();
    S.master.low=clamp(Math.round((11-low)*0.6*2)/2,-4,4); S.master.high=clamp(Math.round((-12-high)*0.6*2)/2,-4,4);
    if(Live.G) applyMaster(Live.G);
    busy(true,'Stelle die Lautheit ein…');
    const full=await renderSong({tail:.3}); const now=rmsActive(full), target=-12;
    S.master.loud=clamp((S.master.loud*9+(target-now)*1.3)/9,0,1); S.master.loud=Math.round(S.master.loud*100)/100;
    applyLive(); renderPanel();
    if(!quiet) toast(`✨ Gemastert: Bässe ${fDb(S.master.low)}, Höhen ${fDb(S.master.high)}, Lautheit ${Math.round(S.master.loud*100)}%. Vergleich mit Strg+Z / Strg+Y!`,7000);
  } finally { busy(false); }
}

async function matchReference(file){
  busy(true,'Höre mir „'+file.name+'“ an…');
  try{
    await ensureAudio(); const ref=await Live.ac.decodeAudioData(await file.arrayBuffer());
    busy(true,'Höre mir deinen Song an…');
    const saved=S.master.match; S.master.match=null;
    const raw=await renderSong({raw:true,tail:.3});
    const mono=b=>{ const a=b.getChannelData(0), c=b.getChannelData(b.numberOfChannels>1?1:0), o=new Float32Array(a.length); for(let i=0;i<a.length;i++) o[i]=(a[i]+c[i])*.5; return o; };
    const sr=spectrum([mono(ref)],ref.sampleRate), sm=spectrum([mono(raw)],raw.sampleRate);
    if(!sr||!sm){ S.master.match=saved; toast('Einer der beiden Songs ist stumm.'); return; }
    let d=MATCH_F.map(f=>sr.band(f/1.41,f*1.41)-sm.band(f/1.41,f*1.41));
    const mean=d.slice(2,8).reduce((a,b)=>a+b,0)/6; d=d.map(x=>x-mean);
    const g=d.map(x=>Math.round(clamp(x*0.85,-9,8)*2)/2);
    pushUndo(); S.master.match=g; S.master.refName=file.name.replace(/\.[^.]+$/,''); S.master.low=0; S.master.high=0;
    if(Live.G) applyMaster(Live.G);
    busy(true,'Gleiche die Lautheit an…');
    const refL=rmsActive(ref), full=await renderSong({tail:.3}), now=rmsActive(full);
    S.master.loud=Math.round(clamp((S.master.loud*9+(refL-now)*1.2)/9,0,1)*100)/100;
    if(refL<now-1) S.master.glue=Math.min(S.master.glue,.35);
    applyLive(); renderPanel();
    const big=g.map((x,i)=>[x,MATCH_F[i]]).filter(([x])=>Math.abs(x)>=2).map(([x,f])=>`${fHz(f)} Hz ${fDb(x)}`);
    toast('🎯 Angeglichen! '+(big.length?'Größte Änderungen: '+big.join(', ')+'. ':'')+'Vergleichen: Strg+Z / Strg+Y.',9000);
  }catch(e){ toast('Konnte den Referenz-Song nicht lesen: '+e.message); } finally{ busy(false); }
}

/* ============================================================
   Akkorderkennung
   ============================================================ */
let CD=null;
async function openChordDetect(buf,name){
  busy(true,'Höre mir „'+name+'“ an…');
  try{ await ensureAudio();
    const A=await analyzeChords(buf,async p=>{ busy(true,`Erkenne Akkorde… ${Math.round(p*100)}%`); await new Promise(r=>setTimeout(r,0)); });
    CD={A,buf,name,beats:A.tempo.beats,bpm:A.tempo.bpm,off:0,rhythm:0,power:true,addAudio:true};
    CD.off=bestDownbeat(A,CD.beats);
    drawChordModal();
  }catch(e){ console.error(e); toast('Konnte den Song nicht analysieren: '+e.message); } finally{ busy(false); }
}
function cdLabel(l){ return l===CD.A.NC?'–':chordLabelOf(CD.A.T[l]); }
function drawChordModal(){
  const {bars,start}=chordsToBars(CD.A,CD.beats,CD.off);
  const cells=bars.map((b,i)=>{ const parts=[]; b.forEach((l,k)=>{ if(k===0||l!==b[k-1]) parts.push(cdLabel(l)); });
    return `<div class="cdbar"><small>${i+1}</small><b>${parts.join(' · ')}</b></div>`; }).join('');
  const counts={}; bars.flat().forEach(l=>{ if(l!==CD.A.NC) counts[l]=(counts[l]||0)+1; });
  const top=Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([l])=>cdLabel(+l)).join(', ');
  openModal(`<h1>🎼 Akkorde: <b>${esc(CD.name)}</b></h1>
  <p>Tonart: <b>${keyName(CD.A.key)}</b> · Tempo: <b>${CD.bpm} BPM</b> · Häufigste Akkorde: <b>${top||'–'}</b></p>
  <div class="tool"><span style="color:var(--muted)">Tempo</span><button id="cdHalf">½ halbes Tempo</button><button id="cdDbl">×2 doppeltes Tempo</button>
  <span class="sep"></span><span style="color:var(--muted)">Takt-Raster</span><button id="cdL">◀ 1 Schlag</button><button id="cdR">1 Schlag ▶</button></div>
  <div class="pdesc">Die Schläge folgen dem Original, auch wenn die Band leicht schneller oder langsamer wird. Passen die Takte nicht? Tempo halbieren/verdoppeln oder das Raster verschieben, bis die Akkordwechsel am Taktanfang stehen. „5“ = Powerchord (keine Terz gehört), „m“ = Moll.</div>
  <div class="cdgrid">${cells}</div>
  <h2>In Krachkeller übernehmen</h2>
  <div class="tool"><span style="color:var(--muted)">Rhythmus</span><select id="cdRh">${GTR_RHYTHMS.map((r,i)=>`<option value="${i}">${esc(r.n)}</option>`).join('')}</select>
  <label><input type="checkbox" id="cdPow" ${CD.power?'checked':''}> Alles als Powerchords</label>
  <label><input type="checkbox" id="cdAud" ${CD.addAudio?'checked':''}> Original-Song als Spur zum Mitspielen</label></div>
  <div class="tool"><button class="primary" id="cdGo">🎸 Neues Projekt mit Gitarre, Bass &amp; Drums</button><button id="cdCopy">📋 Akkorde als Text kopieren</button></div>
  <div class="pdesc">Hinweis: Die Erkennung ist ein Spickzettel, kein Notenblatt – bei dichten Mixen, Soli oder Jazz-Akkorden kann sie danebenliegen. Immer mit dem Ohr gegenchecken!</div>`);
  $('#cdRh').value=CD.rhythm;
  const re=()=>{ CD.rhythm=+$('#cdRh').value; CD.power=$('#cdPow').checked; CD.addAudio=$('#cdAud').checked; };
  $('#cdHalf').onclick=()=>{ re(); CD.beats=halfBeats(CD.beats); CD.bpm=Math.round(CD.bpm*5)/10; CD.off=bestDownbeat(CD.A,CD.beats); drawChordModal(); };
  $('#cdDbl').onclick=()=>{ re(); CD.beats=doubleBeats(CD.beats); CD.bpm=Math.round(CD.bpm*20)/10; CD.off=bestDownbeat(CD.A,CD.beats); drawChordModal(); };
  $('#cdL').onclick=()=>{ re(); CD.off--; drawChordModal(); }; $('#cdR').onclick=()=>{ re(); CD.off++; drawChordModal(); };
  $('#cdCopy').onclick=()=>{ const txt=bars.map((b,i)=>{ const p=[]; b.forEach((l,k)=>{ if(k===0||l!==b[k-1]) p.push(cdLabel(l)); }); return p.join(' '); });
    const lines=[]; for(let i=0;i<txt.length;i+=4) lines.push('| '+txt.slice(i,i+4).join(' | ')+' |');
    const t=`${CD.name} – ${keyName(CD.A.key)}, ${CD.bpm} BPM\n`+lines.join('\n'); navigator.clipboard.writeText(t).then(()=>toast('Akkorde kopiert 📋'),()=>toast('Kopieren ging nicht.')); };
  $('#cdGo').onclick=()=>{ re(); chordsToProject(bars,start); };
}
function chordsToProject(bars,start){
  const A=CD.A, R=GTR_RHYTHMS[CD.rhythm].r;
  const counts={}; bars.flat().forEach(l=>{ if(l!==A.NC) counts[l]=(counts[l]||0)+1; });
  const conv=l=>{ const t=A.T[l]; return {root:t.root,type:CD.power?'P':t.type}; };
  const uniq=[]; const rowOf={};
  const totalBeats=bars.flat().length, minCount=Math.max(4,totalBeats*0.02);
  for(const [l,cnt] of Object.entries(counts).sort((a,b)=>b[1]-a[1])){ if(cnt<minCount) continue; const c=conv(+l); let i=uniq.findIndex(u=>u.root===c.root&&u.type===c.type); if(i<0){ if(uniq.length>=10) continue; uniq.push(c); i=uniq.length-1; } rowOf[l]=i; }
  if(!uniq.length) return toast('Keine Akkorde gefunden.');
  pushUndo(); if(Live.playing) halt();
  S=newProject(); S.name='Akkorde: '+CD.name.slice(0,40); S.bpm=CD.bpm; S.bars=Math.max(1,bars.length);
  const d=newTrack('drums'), g=newTrack('guitar'), b=newTrack('bass');
  applyPreset(d,1); applyPreset(g,0); applyPreset(b,0); g.chords=uniq;
  d.patterns[0]={name:'Beat',cells:drumCells(GROOVES[1].p)};
  const sig={}; let np=0, lastRow=null;
  bars.forEach((bar,bi)=>{
    const rows=bar.map(l=>l===A.NC?-1:(rowOf[l]??-2)); for(let k=0;k<4;k++) if(rows[k]===-2) rows[k]=k?rows[k-1]:(lastRow??-1); lastRow=rows[rows.length-1]; const key=rows.join(',');
    let pi=sig[key];
    if(pi==null){ if(np<NPAT){ pi=np++; sig[key]=pi; const cells={};
        rows.forEach((r,beat)=>{ for(let k=0;k<4;k++){ const st=beat*4+k, ch=R[st]; if(r<0){ if(k===0) cells['0:'+st]='s'; continue; } if(ch&&ch!=='.') cells[r+':'+st]=ch; } });
        g.patterns[pi]={name:rows.filter(r=>r>=0).map(r=>chordLabel(uniq[r])).filter((v,i,a)=>a.indexOf(v)===i).join('-'),cells}; }
      else { pi=Object.entries(sig).find(([k])=>k.split(',')[0]===String(rows[0]))?.[1]??0; } }
    g.arr[bi]=pi; d.arr[bi]=0;
  });
  bassFromGuitarAll(b,g);
  S.tracks=[d,g,b];
  if(CD.addAudio){ const a=newTrack('audio','guitar'); a.fx.amp.on=false; a.name='Original: '+CD.name.slice(0,24); a.vol=.6; const id=addBuf(CD.buf);
    a.clips.push({id:uid(),bufId:id,start:0,offset:Math.max(0,start),dur:CD.buf.duration-Math.max(0,start),gain:1,name:CD.name}); S.tracks.push(a); }
  S.sel=g.id; S.master=Object.assign(defMaster(),PRESETS.master[0].m); S.marks=[];
  freshGraph(); closeModal(); UI.tab='editor'; renderAll();
  toast(`Projekt angelegt: ${uniq.length} Akkorde, ${bars.length} Takte, ${CD.bpm} BPM. Drück Play und vergleich mit dem Original! 🎸`,7000);
}
function bassFromGuitarAll(b,g){ b.notes=[]; for(let i=0;i<NPAT;i++){ b.patterns[i]=bassFromGuitar(b,g,g.patterns[i],'o.o.o.o.o.o.o.o.'); b.patterns[i].name=g.patterns[i].name; } if(!b.notes.length) b.notes=[{midi:28}]; b.arr=g.arr.slice(); }
function pickSongForChords(){ const i=document.createElement('input'); i.type='file'; i.accept='audio/*,.mp3,.wav,.flac,.ogg,.m4a';
  i.onchange=async()=>{ const f=i.files[0]; if(!f) return; try{ await ensureAudio(); busy(true,'Lade „'+f.name+'“…'); const b=await Live.ac.decodeAudioData(await f.arrayBuffer()); busy(false); openChordDetect(b,f.name.replace(/\.[^.]+$/,'')); }catch(e){ busy(false); toast('Datei nicht lesbar: '+e.message); } }; i.click(); }

/* ============================================================
   Tonkorrektur (natürlich, wie in Profi-Programmen)
   ============================================================ */
let TU=null;
async function openTuner(clipId){
  const f=findClip(clipId); if(!f) return; const c=f.c; const src=BUF.get(c.origBufId||c.bufId); if(!src) return;
  busy(true,'Erkenne gesungene Töne…');
  try{ await ensureAudio();
    const P=await pitchTrack(src,async p=>{ busy(true,`Erkenne gesungene Töne… ${Math.round(p*100)}%`); await new Promise(r=>setTimeout(r,0)); });
    let notes=segmentNotes(P);
    if(c.tune&&c.tune.notes){ for(const n of notes){ const o=c.tune.notes.find(o=>Math.abs(o.s-n.s)<0.05); if(o) n.target=o.target; } }
    const auto=noteKey(notes);
    TU={clipId,c,src,P,notes,auto,keyMode:c.tune?.keyMode||'auto',strength:c.tune?.strength??0.8,applied:!!c.tune?.applied,player:null};
    if(!notes.length){ toast('Keine gesungenen Töne gefunden. Ist das eine Gesangs-Aufnahme ohne Begleitung?'); return; }
    drawTuner();
  }catch(e){ console.error(e); toast('Tonerkennung fehlgeschlagen: '+e.message); } finally{ busy(false); }
}
function tuKey(){ if(TU.keyMode==='chrom') return null; if(TU.keyMode==='auto') return TU.auto; const [r,m]=TU.keyMode.split(':'); return {root:+r,minor:m==='min'}; }
function tuSnap(){ const k=tuKey(); for(const n of TU.notes) n._snap=snapPitch(n.pitch,k); }
function drawTuner(){
  tuSnap();
  const keys=[]; for(let r=0;r<12;r++){ keys.push([r+':maj',NOTE_NAMES[r]+'-Dur']); keys.push([r+':min',NOTE_NAMES[r]+'-Moll']); }
  openModal(`<h1>🎯 Ton<b>korrektur</b></h1>
  <p>Jeder Balken ist ein gesungener Ton, die dünne Linie dein echter Tonverlauf. <b>Grün</b> umrandet = wohin korrigiert wird. Balken mit der Maus hoch/runter ziehen = Ton von Hand festlegen, Doppelklick = zurück auf automatisch.</p>
  <div class="tool"><span style="color:var(--muted)">Tonart</span><select id="tuKey"><option value="auto">Automatisch (${keyName(TU.auto)})</option><option value="chrom">Alle Halbtöne (chromatisch)</option>${keys.map(([v,n])=>`<option value="${v}">${n}</option>`).join('')}</select>
  <span class="sep"></span><span style="color:var(--muted)">Stärke</span><input type="range" id="tuStr" min="0" max="1" step="0.05" style="width:140px" data-help="Wie weit schiefe Töne Richtung richtigen Ton geschoben werden. 100 % = genau drauf, 60–85 % = klingt am natürlichsten."><span id="tuStrV" class="val"></span></div>
  <canvas id="tuCv" width="940" height="360" style="width:100%;background:#0b0c10;border-radius:8px;cursor:ns-resize"></canvas>
  <div class="tool" style="margin-top:8px"><button id="tuPO">▶ Original</button><button id="tuPC">▶ Korrigiert</button><button id="tuStop">⏹</button><span class="sep"></span>
  <button class="primary" id="tuOk">✔ Übernehmen</button><button id="tuReset">↺ Original wiederherstellen</button></div>
  <div class="pdesc">Wie es funktioniert: Jeder Ton wird als Ganzes verschoben – Vibrato, Gleiten zwischen Tönen und deine Klangfarbe bleiben erhalten. Deshalb hört man die Korrektur nicht (anders als beim Rap-„Autotune“, das jeden Ton hart auf die Linie zwingt).</div>`);
  $('#tuKey').value=TU.keyMode; $('#tuStr').value=TU.strength; $('#tuStrV').textContent=Math.round(TU.strength*100)+'%';
  $('#tuKey').onchange=()=>{ TU.keyMode=$('#tuKey').value; tuSnap(); tuDraw(); };
  $('#tuStr').oninput=()=>{ TU.strength=+$('#tuStr').value; $('#tuStrV').textContent=Math.round(TU.strength*100)+'%'; tuDraw(); };
  $('#tuPO').onclick=()=>tuPlay(false); $('#tuPC').onclick=()=>tuPlay(true); $('#tuStop').onclick=tuStop;
  $('#tuOk').onclick=tuApply; $('#tuReset').onclick=tuReset;
  tuBind(); tuDraw();
}
function tuView(){ const c=TU.c, t0=c.offset, t1=c.offset+c.dur; const ns=TU.notes.filter(n=>n.e>t0&&n.s<t1); let lo=99,hi=0; for(const n of ns){ lo=Math.min(lo,n.pitch,n._snap); hi=Math.max(hi,n.pitch,n._snap); } if(lo>hi){lo=55;hi=72;} return {t0,t1,lo:Math.floor(lo)-2,hi:Math.ceil(hi)+2}; }
function tuDraw(){
  const cv=$('#tuCv'); if(!cv) return; const x=cv.getContext('2d'), W=cv.width, H=cv.height, V=tuView(), LW=46;
  const X=t=>LW+(t-V.t0)/(V.t1-V.t0)*(W-LW), Y=m=>H-(m-V.lo)/(V.hi-V.lo)*H, rh=H/(V.hi-V.lo), k=tuKey();
  x.clearRect(0,0,W,H);
  for(let m=V.lo;m<V.hi;m++){ const inK=!k||SCALES[k.minor?'min':'maj'].map(d=>(d+k.root)%12).includes(((m%12)+12)%12);
    x.fillStyle=inK?(m%12===k?.root?'#1d2030':'#171a22'):'#101218'; x.fillRect(LW,Y(m+.5),W-LW,rh);
    x.fillStyle=inK?'#aeb2c2':'#4a4f60'; x.font='10px Segoe UI'; x.fillText(noteName(m),4,Y(m)+3); }
  x.strokeStyle='#5d6275'; x.lineWidth=1; x.beginPath(); let pen=false;
  TU.P.f0.forEach((f,i)=>{ const t=i*TU.P.hop+TU.P.offset; if(t<V.t0||t>V.t1||!f){pen=false;return;} const m=f0ToMidi(f); if(!pen){x.moveTo(X(t),Y(m));pen=true;} else x.lineTo(X(t),Y(m)); }); x.stroke();
  for(const n of TU.notes){ if(n.e<V.t0||n.s>V.t1) continue; const dest=n.target!=null?n.target:n.pitch+(n._snap-n.pitch)*TU.strength;
    x.fillStyle=Math.abs(n.pitch-n._snap)>0.3?'rgba(255,61,90,.55)':'rgba(79,195,255,.5)'; x.fillRect(X(n.s),Y(n.pitch)-rh*0.35,Math.max(3,X(n.e)-X(n.s)),rh*0.7);
    x.strokeStyle=n.target!=null?'#ffd23f':'#5ee08a'; x.lineWidth=2; x.strokeRect(X(n.s),Y(dest)-rh*0.35,Math.max(3,X(n.e)-X(n.s)),rh*0.7);
    const cents=Math.round((n.pitch-Math.round(n.pitch))*100); if(X(n.e)-X(n.s)>34){ x.fillStyle='#fff'; x.font='10px Segoe UI'; x.fillText((cents>0?'+':'')+cents+'¢',X(n.s)+3,Y(n.pitch)-rh*0.45); } }
  TU.geom={X,Y,rh,LW,W,H,V};
}
function tuBind(){
  const cv=$('#tuCv'); let drag=null;
  const hit=e=>{ const r=cv.getBoundingClientRect(), px=(e.clientX-r.left)*cv.width/r.width, py=(e.clientY-r.top)*cv.height/r.height, G=TU.geom;
    return {n:TU.notes.find(n=>px>=G.X(n.s)&&px<=G.X(n.e)&&Math.abs(py-G.Y(n.target??(n.pitch+(n._snap-n.pitch)*TU.strength)))<G.rh*0.6+4),py}; };
  cv.onpointerdown=e=>{ const h=hit(e); if(!h.n) return; drag={n:h.n,py:h.py,start:h.n.target??Math.round(h.n.pitch+(h.n._snap-h.n.pitch)*TU.strength)}; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove=e=>{ if(!drag) return; const r=cv.getBoundingClientRect(), py=(e.clientY-r.top)*cv.height/r.height; drag.n.target=Math.round(drag.start+(drag.py-py)/TU.geom.rh); tuDraw(); };
  cv.onpointerup=()=>{ drag=null; };
  cv.ondblclick=e=>{ const h=hit(e); if(h.n){ h.n.target=null; tuDraw(); } };
}
function tuRender(){ return psolaShift(TU.src,TU.P,makeShiftFn(TU.notes,TU.strength)); }
function tuStop(){ if(TU&&TU.player){ try{TU.player.stop();}catch(e){} TU.player=null; } }
async function tuPlay(corr){ tuStop(); await ensureAudio(); let b=TU.src; if(corr){ busy(true,'Korrigiere…'); await new Promise(r=>setTimeout(r,20)); b=tuRender(); busy(false); }
  const s=Live.ac.createBufferSource(); s.buffer=b; s.connect(Live.ac.destination); s.start(0,TU.c.offset,TU.c.dur); TU.player=s; }
async function tuApply(){
  tuStop(); busy(true,'Korrigiere den Gesang…'); await new Promise(r=>setTimeout(r,20));
  try{ const out=tuRender(), id=addBuf(out); const c=TU.c;
    mut(()=>{ const f=findClip(TU.clipId); if(!f) return; const cc=f.c; cc.origBufId=cc.origBufId||cc.bufId; cc.bufId=id;
      cc.tune={applied:true,keyMode:TU.keyMode,strength:TU.strength,notes:TU.notes.map(n=>({s:n.s,target:n.target}))}; });
    peakCache.delete(id); closeModal(); renderTracks(); if(UI.tab==='editor') renderPanel(); toast('🎯 Gesang korrigiert. Vergleichen: Strg+Z / Strg+Y.',5000);
  } finally{ busy(false); }
}
function tuReset(){ tuStop(); mut(()=>{ const f=findClip(TU.clipId); if(f&&f.c.origBufId){ f.c.bufId=f.c.origBufId; delete f.c.origBufId; delete f.c.tune; } }); closeModal(); renderTracks(); if(UI.tab==='editor') renderPanel(); toast('Original wiederhergestellt.'); }

/* ============================================================
   Eigene Sounds: Drum-Kits importieren (gespeichert im Programm)
   ============================================================ */
const LIC={
  free:{short:'✅ frei',long:'✅ <b>Frei verwendbar</b> – auch für Songs, die du veröffentlichst.'},
  attrib:{short:'✅ frei (Namensnennung)',long:'✅ <b>Frei mit Namensnennung</b> – darfst du veröffentlichen, wenn du die Quelle nennst (z. B. im Booklet oder in der Beschreibung).'},
  private:{short:'⚠️ nur privat',long:'⚠️ <b>Nur privat</b> – zum Üben und Ausprobieren okay, aber nicht in veröffentlichter Musik verwenden.'},
  unknown:{short:'❓ Lizenz unklar',long:'❓ <b>Lizenz unbekannt</b> – behandle es wie „nur privat“, bis du es geprüft hast.'},
};
const SLOT_RULES=[
  ['rim',/rim/],['side',/side|stick|xstk|cross/],['clap',/clap/],['cow',/cow/],
  ['hhp',/pedal|foot|phh|hh.?p\b/],['hhs',/semi|half|loose/],['hho',/open|ohh|hh.?o\b/],['hhc',/hat|hh|chh|closed/],
  ['bell',/bell/],['splash',/splash/],['crash2',/crash.?(2|r\b|right|rechts)/],['crash',/crash|china|cym/],['ride',/ride/],
  ['tomf',/floor|ftom|tom.?f|low.?tom|tom.?(3|4|low|lo)\b/],['tom1',/hi.?tom|high|rack.?1|tom.?(1|hi|high)\b/],['tom2',/tom/],
  ['kick',/kick|kik|bd|bass.?drum|bassd/],['snare',/snare|snr|sd\b|sn\b/],
];
function guessSlot(name){ const n=name.toLowerCase().replace(/\.[^.]+$/,''); for(const [id,re] of SLOT_RULES) if(re.test(n)) return id; return ''; }
function idb(){ return new Promise((res,rej)=>{ const r=indexedDB.open('klangkeller',4); r.onupgradeneeded=()=>{ for(const st of ['kits','perc','instr','models','autosave','bufs']) if(!r.result.objectStoreNames.contains(st)) r.result.createObjectStore(st,{keyPath:'id'}); }; r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }
async function idbAll(st='kits'){ const db=await idb(); return new Promise(res=>{ const q=db.transaction(st).objectStore(st).getAll(); q.onsuccess=()=>res(q.result||[]); q.onerror=()=>res([]); }); }
async function idbGet(st,id){ const db=await idb(); return new Promise(res=>{ const q=db.transaction(st).objectStore(st).get(id); q.onsuccess=()=>res(q.result||null); q.onerror=()=>res(null); }); }
async function idbPut(v,st='kits'){ const db=await idb(); return new Promise((res,rej)=>{ const t=db.transaction(st,'readwrite'); t.objectStore(st).put(v); t.oncomplete=res; t.onerror=()=>rej(t.error); }); }
async function idbDel(id,st='kits'){ const db=await idb(); return new Promise(res=>{ const t=db.transaction(st,'readwrite'); t.objectStore(st).delete(id); t.oncomplete=res; }); }
const TGT_DB={kick:-9,snare:-10,rim:-9.5,side:-15,clap:-13,tom1:-11,tom2:-11,tomf:-11,hhc:-20,hhp:-22,hhs:-19,hho:-18.5,crash:-16.5,splash:-18,ride:-21,bell:-18,cow:-19};
function peakLoud(b){ const d=b.getChannelData(0),W=Math.floor(b.sampleRate*0.05); let m=-120; for(let i=0;i+W<d.length;i+=W>>1){ let e=0; for(let k=i;k<i+W;k++) e+=d[k]*d[k]; m=Math.max(m,10*Math.log10(e/W+1e-12)); } return m; }
/* Kit-Paket (.kkd): mehrere Aufnahmen pro Trommel, je mit Nah-, Overhead- und Raum-Mikro */
function parseKkd(buf){ const dv=new DataView(buf); if(String.fromCharCode(...new Uint8Array(buf,0,4))!=='KKD1') throw new Error('Das ist kein Krachkeller-Kit-Paket.');
  const hl=dv.getUint32(4,true), hdr=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,hl))); return {hdr,base:8+hl}; }
async function installKkd(ac,buf,stored){ const {hdr,base}=parseKkd(buf), slots={};
  const dec=async pr=>{ if(!pr||pr[1]<64) return null; try{ return await ac.decodeAudioData(buf.slice(base+pr[0],base+pr[0]+pr[1])); }catch(e){ return null; } };
  await Promise.all(hdr.hits.map(async h=>{ const [c,o,r]=await Promise.all([dec(h.parts.close),dec(h.parts.oh),dec(h.parts.room)]); if(!c) return;
    (slots[h.slot]=slots[h.slot]||[]).push({b:c,oh:o,room:r,off:onset(c),l:h.l,pk:peakLoud(c)}); }));
  const norm={}; KIT[hdr.id]={};
  for(const [id,arr] of Object.entries(slots)){ arr.sort((a,b)=>a.l-b.l); KIT[hdr.id][id]=arr; norm[id]=Math.pow(10,((TGT_DB[id]??-15)-arr[arr.length-1].pk)/20); }
  window.KITS[hdr.id]={name:hdr.name,license:hdr.license,source:hdr.source,user:!!stored,multi:!!hdr.multi,natural:!!hdr.natural,ver:hdr.ver||1,tune:{},norm,data:{}};
  return hdr; }
async function installUserKit(ac,kit){
  if(kit.kkd){ await installKkd(ac,kit.kkd,true); return 1; }
  const slots={};
  for(const f of kit.files){ if(!f.slot) continue; try{ const b=await ac.decodeAudioData(f.data.slice(0)); (slots[f.slot]=slots[f.slot]||[]).push({b,off:onset(b),l:peakLoud(b)}); }catch(e){} }
  const norm={}; KIT[kit.id]={};
  for(const [id,arr] of Object.entries(slots)){ arr.sort((a,b)=>a.l-b.l); KIT[kit.id][id]=arr; norm[id]=Math.pow(10,((TGT_DB[id]??-15)-arr[arr.length-1].l)/20); }
  window.KITS[kit.id]={name:kit.name,license:kit.license,source:kit.source,user:true,tune:{},norm,data:{}};
  return Object.keys(slots).length;
}
async function loadUserKits(ac){ try{ for(const k of await idbAll('kits')) await installUserKit(ac,k);
    for(const [id,f] of [['drs','krachkeller-drs-kit.kkd'],['muld','krachkeller-muldjord-kit.kkd'],['naked','krachkeller-naked-kit.kkd']]) if(!window.KITS[id]||(window.KITS[id].ver||1)<2){ try{ const r=await fetch('models/'+f); if(r.ok) await installKkd(ac,await r.arrayBuffer(),false); }catch(e){} } for(const k of await idbAll('perc')) await installPerc(ac,k); for(const k of await idbAll('instr')) await installInstr(ac,k); }catch(e){ console.warn('Eigene Sounds nicht geladen',e); } }
async function installPerc(ac,x){
  const layers=[]; for(const d of x.files){ try{ const b=await ac.decodeAudioData(d.slice(0)); layers.push({b,off:onset(b),l:peakLoud(b)}); }catch(e){} }
  layers.sort((a,b)=>a.l-b.l); EXTRA[x.id]={name:x.name,license:x.license,source:x.source,layers,norm:layers.length?Math.pow(10,(-16-layers[layers.length-1].l)/20):1,gm:gmForName(x.name),pan:x.pan||0};
}
async function installInstr(ac,x){
  const zones=[]; let loud=-120; for(const z of x.zones){ try{ const b=await ac.decodeAudioData(z.data.slice(0)); zones.push({root:z.root,b,off:onset(b)}); loud=Math.max(loud,peakLoud(b)); }catch(e){} }
  zones.sort((a,b)=>a.root-b.root); INSTR[x.id]={name:x.name,license:x.license,source:x.source,zones,norm:Math.pow(10,(-14-loud)/20)};
}
const noteFromName=n=>{ const m=/(^|[^a-z])([a-g])(#|is|s|b|es)?[ _-]?(-?\d)(?!\d)/i.exec(n.replace(/\.[^.]+$/,'')); if(!m) return null; const pc={c:0,d:2,e:4,f:5,g:7,a:9,b:11,h:11}[m[2].toLowerCase()]; let acc=0; if(m[3]) acc=/^(#|is)$/i.test(m[3])?1:-1; return pc+acc+(+m[4]+1)*12; };
async function detectRoot(ac,data){ try{ const b=await ac.decodeAudioData(data.slice(0)); const P=await pitchTrack(b); const v=Array.from(P.f0).filter(f=>f>0).map(f0ToMidi).sort((a,b)=>a-b); return v.length>5?Math.round(v[v.length>>1]):60; }catch(e){ return 60; } }
function pickFiles(multi,cb){ const i=document.createElement('input'); i.type='file'; i.multiple=multi; i.accept='audio/*,.wav,.mp3,.flac,.ogg,.aif,.aiff,.m4a'; i.onchange=()=>cb([...i.files]); i.click(); }
function licSelect(id,val){ return `<select id="${id}"><option value="free">✅ Frei verwendbar</option><option value="attrib">✅ Frei mit Namensnennung</option><option value="private">⚠️ Nur privat</option><option value="unknown" ${val?'':'selected'}>❓ Weiß ich nicht</option></select>`; }
function openPercImport(tr){
  openModal(`<h1>Eigener <b>Sound</b> als Schlagzeug-Zeile</h1>
  <p>Rassel, Shaker, Tamburin, Schnipsen, Explosion – alles, was man anschlagen kann. Hast du mehrere Aufnahmen desselben Sounds (leise bis laut), wähle alle aus: Krachkeller nutzt sie je nach Lautstärke und abwechselnd, damit es lebendig klingt.</p>
  <div class="tool"><button class="primary" id="xpF">📂 Datei(en) wählen</button><span id="xpN" class="pdesc" style="margin:0">noch nichts gewählt</span></div>
  <div class="tool"><input type="text" id="xpName" placeholder="Name, z. B. Rassel" style="width:240px">${licSelect('xpLic')}</div>
  <div class="tool"><input type="text" id="xpSrc" placeholder="Quelle (Webseite / Hersteller)" style="width:480px"></div>
  <div class="tool"><button class="primary" id="xpOk">💾 Speichern &amp; Zeile anlegen</button></div>`);
  let files=[];
  $('#xpF').onclick=()=>pickFiles(true,async fs=>{ files=await Promise.all(fs.map(f=>f.arrayBuffer())); $('#xpN').textContent=fs.length+' Datei(en): '+fs.map(f=>f.name).join(', ').slice(0,120); if(!$('#xpName').value) $('#xpName').value=fs[0].name.replace(/\.[^.]+$/,'').replace(/[_-]?\d+$/,'').replace(/[_-]+/g,' ').slice(0,24); });
  $('#xpOk').onclick=async()=>{ if(!files.length) return toast('Erst eine Datei wählen.'); busy(true,'Speichere Sound…');
    try{ await ensureAudio(); const x={id:'p'+uid(),name:$('#xpName').value.trim()||'Mein Sound',license:$('#xpLic').value,source:$('#xpSrc').value.trim(),files};
      await installPerc(Live.ac,x); await idbPut(x,'perc');
      if(tr){ mut(()=>{ tr.extra=tr.extra||[]; tr.extra.push(x.id); }); UI.velRow='x_'+x.id; }
      closeModal(); renderPanel(); drawLanes(); toast('„'+x.name+'“ ist jetzt eine eigene Zeile im Schlagzeug 🥁');
    }catch(e){ toast('Import fehlgeschlagen: '+e.message); } finally{ busy(false); } };
}
function openInstrImport(tr,onDone,what){
  openModal(`<h1>Eigenes <b>${what||'Instrument'}</b>${what?'':' für den Sampler'}</h1>${what?`<p><b>Tipp für ${what}:</b> Nimm einzelne Töne deiner eigenen ${what==='Gitarren-Klang'?'Gitarre (z. B. jede Saite leer und am 5., 12. Bund)':'Bass-Gitarre (z. B. jede Saite leer und am 7. Bund)'} auf – trocken, ohne Effekte, jeden Ton ausklingen lassen. Datei-Namen wie „E2.wav“, „A2.wav“ helfen bei der Erkennung. Verstärker und Effekte kommen dann aus Krachkeller.</p>`:''}
  <p>Ein einzelner Ton reicht (z. B. ein Klavier-C) – Krachkeller macht daraus alle anderen Töne. Klingt noch echter mit mehreren Tönen (z. B. C2, C3, C4 …). Die Tonhöhe erkennt Krachkeller am Dateinamen (z. B. „Piano_C4.wav“) oder durch Hinhören – du kannst sie unten korrigieren.</p>
  <div class="tool"><button class="primary" id="xiF">📂 Datei(en) wählen</button></div>
  <div id="xiList" class="pdesc">noch nichts gewählt</div>
  <div class="tool"><input type="text" id="xiName" placeholder="Name, z. B. Klavier" style="width:240px">${licSelect('xiLic')}</div>
  <div class="tool"><input type="text" id="xiSrc" placeholder="Quelle (Webseite / Hersteller)" style="width:480px"></div>
  <div class="tool"><button class="primary" id="xiOk">💾 Instrument speichern</button></div>`);
  let zones=[];
  const draw=()=>{ const L=$('#xiList'); L.innerHTML=''; const g=el('div','grid'); g.style.gridTemplateColumns='1fr 160px';
    zones.forEach(z=>{ g.appendChild(el('div','',esc(z.name))); const sel=el('select'); for(let m=24;m<=96;m++) sel.appendChild(new Option(noteName(m),m)); sel.value=z.root; sel.onchange=()=>z.root=+sel.value; g.appendChild(sel); }); L.appendChild(g); };
  $('#xiF').onclick=()=>pickFiles(true,async fs=>{ busy(true,'Höre die Töne an…'); await ensureAudio();
    zones=[]; for(const f of fs){ const data=await f.arrayBuffer(); const root=noteFromName(f.name)??await detectRoot(Live.ac,data); zones.push({name:f.name,root,data}); }
    busy(false); if(!$('#xiName').value) $('#xiName').value=fs[0].name.replace(/\.[^.]+$/,'').replace(/[_ -]*[a-h](#|is|s|b|es)?-?\d$/i,'').replace(/[_-]+/g,' ').slice(0,24); draw(); });
  $('#xiOk').onclick=async()=>{ if(!zones.length) return toast('Erst Datei(en) wählen.'); busy(true,'Speichere Instrument…');
    try{ const x={id:'i'+uid(),name:$('#xiName').value.trim()||'Mein Instrument',license:$('#xiLic').value,source:$('#xiSrc').value.trim(),zones:zones.map(z=>({root:z.root,data:z.data}))};
      await installInstr(Live.ac,x); await idbPut(x,'instr'); if(onDone) onDone(x.id); else if(tr) mut(()=>tr.instr=x.id);
      closeModal(); renderPanel(); toast('Instrument „'+x.name+'“ gespeichert 🎹');
    }catch(e){ toast('Import fehlgeschlagen: '+e.message); } finally{ busy(false); } };
}
function percMenu(tr,anchor){ const r=anchor.getBoundingClientRect(); const have=new Set(tr.extra||[]);
  const items=['Aus deiner Bibliothek',...Object.entries(EXTRA).filter(([id])=>!have.has(id)).map(([id,x])=>[`${x.name} – ${LIC[x.license||'unknown'].short}`,()=>{ mut(()=>{tr.extra=tr.extra||[]; tr.extra.push(id);}); UI.velRow='x_'+id; renderPanel(); drawLanes(); }]),'Neu',['📂 Neuen Sound importieren…',()=>openPercImport(tr)]];
  showMenu(r.left,r.bottom,items); }
async function deleteUserKit(id,tr){
  const K=window.KITS[id]; if(!K) return; await idbDel(id); delete window.KITS[id]; delete KIT[id];
  for(const t of S.tracks) if(t.type==='drums'&&t.kit.set===id) t.kit.set='virt';
  renderPanel(); toast('„'+K.name+'“ gelöscht.');
}
function openKitImport(){
  openModal(`<h1>Eigenes <b>Schlagzeug</b> importieren</h1>
  <p>Wähle die Sample-Dateien eines Drum-Kits aus (WAV, MP3, FLAC, OGG) – gern einen ganzen Ordner. Krachkeller erkennt an den Dateinamen, was Bassdrum, Snare, Hi-Hat usw. ist. Mehrere Dateien für dieselbe Trommel werden automatisch als leise→laute Anschläge sortiert.</p>
  <div class="tool"><button class="primary" id="kiFiles">📂 Dateien wählen</button><button id="kiDir">📁 Ganzen Ordner wählen</button></div>
  <h2>Name & Lizenz</h2>
  <div class="tool"><input type="text" id="kiName" placeholder="Name, z. B. Mein Rock-Kit" style="width:280px">
  <select id="kiLic"><option value="free">✅ Frei verwendbar (z. B. CC0, „royalty free“)</option><option value="attrib">✅ Frei mit Namensnennung (z. B. CC-BY)</option><option value="private">⚠️ Nur privat (Freeware ohne Veröffentlichungsrecht)</option><option value="unknown" selected>❓ Weiß ich nicht</option></select></div>
  <div class="tool"><input type="text" id="kiSrc" placeholder="Quelle (Webseite / Hersteller) – hilft dir später" style="width:520px"></div>
  <div class="pdesc">Die Lizenz-Angabe zeigt Krachkeller überall beim Kit an und warnt beim Export, wenn ein Song „nur private“ Sounds enthält. So kommt nichts durcheinander.</div>
  <h2>Zuordnung</h2><div id="kiList" class="pdesc">Noch keine Dateien gewählt.</div>
  <div class="tool" style="margin-top:14px"><button class="primary" id="kiSave" disabled>💾 Kit speichern</button></div>`);
  let files=[];
  const pick=dir=>{ const i=document.createElement('input'); i.type='file'; i.multiple=true; i.accept='audio/*,.wav,.mp3,.flac,.ogg,.aif,.aiff'; if(dir) i.webkitdirectory=true;
    i.onchange=async()=>{ const fs=[...i.files].filter(f=>/\.(wav|mp3|flac|ogg|aif|aiff|m4a)$/i.test(f.name)); if(!fs.length) return toast('Keine Audio-Dateien gefunden.');
      files=await Promise.all(fs.map(async f=>({name:(f.webkitRelativePath||f.name),slot:guessSlot((f.webkitRelativePath||f.name).split('/').slice(-2).join(' ')),data:await f.arrayBuffer()})));
      if(!$('#kiName').value){ const d=(fs[0].webkitRelativePath||'').split('/')[0]; $('#kiName').value=d||'Mein Kit'; }
      draw(); }; i.click(); };
  const draw=()=>{ const L=$('#kiList'); L.innerHTML=''; const tb=el('div','grid'); tb.style.gridTemplateColumns='1fr 220px'; tb.style.maxHeight='300px'; tb.style.overflow='auto';
    files.forEach(f=>{ tb.appendChild(el('div','',esc(f.name))); const s=el('select'); s.appendChild(new Option('– ignorieren –','')); DRUM_ROWS.forEach(r=>s.appendChild(new Option(r.n,r.id))); s.value=f.slot; s.onchange=()=>{f.slot=s.value;cnt();}; tb.appendChild(s); });
    L.appendChild(tb); const c=el('div','pdesc'); c.id='kiCnt'; L.appendChild(c); cnt(); };
  const cnt=()=>{ const n=files.filter(f=>f.slot).length, sl=new Set(files.filter(f=>f.slot).map(f=>f.slot)); $('#kiCnt').textContent=`${n} von ${files.length} Dateien zugeordnet · ${sl.size} Trommeln/Becken`+(sl.has('kick')&&sl.has('snare')?'':' · Tipp: mindestens Bassdrum und Snare zuordnen'); $('#kiSave').disabled=!n; };
  $('#kiFiles').onclick=()=>pick(false); $('#kiDir').onclick=()=>pick(true);
  $('#kiSave').onclick=async()=>{ busy(true,'Speichere Kit…');
    try{ await ensureAudio(); const kit={id:'user_'+uid(),name:$('#kiName').value.trim()||'Mein Kit',license:$('#kiLic').value,source:$('#kiSrc').value.trim(),files:files.filter(f=>f.slot)};
      const n=await installUserKit(Live.ac,kit); await idbPut(kit);
      const tr=selTrack(); if(tr&&tr.type==='drums'){ mut(()=>tr.kit.set=kit.id); }
      closeModal(); renderPanel(); toast(`„${kit.name}“ importiert (${n} Trommeln/Becken). Fehlende Teile spielt das Studio-Kit.`,6000);
    }catch(e){ toast('Import fehlgeschlagen: '+e.message); } finally{ busy(false); } };
}

/* ============================================================
   Dateien: Speichern, Laden, Export
   ============================================================ */
function download(blob,name){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),60000); }
const safeName=n=>(n||'song').replace(/[^\wäöüÄÖÜß \-]/g,'').trim().replace(/\s+/g,'-')||'song';
const blobToDataURL=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b);});
async function saveProject(asNew){
  if(asNew&&typeof asNew!=='boolean') asNew=false; busy(true,'Speichere…');
  try{ const used=new Set(); S.tracks.forEach(t=>t.clips.forEach(c=>{used.add(c.bufId); if(c.origBufId) used.add(c.origBufId);}));
    const audio={}; for(const id of used){ const b=BUF.get(id); if(b) audio[id]=await blobToDataURL(new Blob([encodeWav(b,1)],{type:'audio/wav'})); }
    // Eigene Sounds und Instrumente mitspeichern, damit das Projekt auch auf anderen PCs klingt
    const ab2u=d=>blobToDataURL(new Blob([d]));
    const lib={perc:{},instr:{}};
    for(const t of S.tracks){ for(const xid of (t.extra||[])) if(!lib.perc[xid]){ const x=await idbGet('perc',xid); if(x) lib.perc[xid]={...x,files:await Promise.all(x.files.map(ab2u))}; }
      if(t.type==='sampler'&&t.instr&&!lib.instr[t.instr]){ const x=await idbGet('instr',t.instr); if(x) lib.instr[t.instr]={...x,zones:await Promise.all(x.zones.map(async z=>({root:z.root,data:await ab2u(z.data)})))}; } }
    const blob=new Blob([JSON.stringify({app:'krachkeller',v:2,state:S,audio,lib})],{type:'application/json'});
    let where='';
    if(window.showSaveFilePicker){   // einmal fragen, danach immer in dieselbe Datei
      if(!Live.fileHandle||asNew){ busy(false); try{ Live.fileHandle=await showSaveFilePicker({suggestedName:safeName(S.name)+'.krach',types:[{description:'Krachkeller-Projekt',accept:{'application/json':['.krach']}}]}); }catch(e){ if(e.name==='AbortError') return; Live.fileHandle=null; } busy(true,'Speichere…'); }
      if(Live.fileHandle){ try{ const w=await Live.fileHandle.createWritable(); await w.write(blob); await w.close(); where=Live.fileHandle.name; }catch(e){ console.warn(e); Live.fileHandle=null; } } }
    if(!where){ download(blob,safeName(S.name)+'.krach'); where=safeName(S.name)+'.krach'; }
    CFG.lastSaveTime=Date.now(); saveCfg(); AS.last=ser(); Live.saved=ser(); toast('💾 Gespeichert: '+where); } finally{ busy(false); }
}
function isDirty(){ return S&&S.tracks.length>0&&ser()!==Live.saved; }
async function saveProjectAs(){ return saveProject(true); }
async function openProjectDialog(){ if(window.showOpenFilePicker){ try{ const [h]=await showOpenFilePicker({types:[{description:'Krachkeller-Projekt',accept:{'application/json':['.krach','.klang']}}]}); const f=await h.getFile(); await loadProject(f,h); }catch(e){ if(e.name!=='AbortError') $('#fileProj').click(); } } else $('#fileProj').click(); }
async function loadProject(file,handle){
  busy(true,'Lade Projekt…');
  try{ const data=JSON.parse(await file.text()); if(data.app!=='klangkeller'&&data.app!=='krachkeller') throw new Error('Keine Krachkeller-Datei');
    await ensureAudio(); BUF.clear(); peakCache.clear();
    for(const [id,url] of Object.entries(data.audio||{})){ const ab=await (await fetch(url)).arrayBuffer(); BUF.set(id,await Live.ac.decodeAudioData(ab)); const n=+id.slice(1); if(n>=bufSeq) bufSeq=n+1; }
    const u2ab=async u=>(await fetch(u)).arrayBuffer(); let added=0;
    for(const [id,x] of Object.entries(data.lib?.perc||{})) if(!EXTRA[id]){ const r={...x,files:await Promise.all(x.files.map(u2ab))}; await installPerc(Live.ac,r); await idbPut(r,'perc'); added++; }
    for(const [id,x] of Object.entries(data.lib?.instr||{})) if(!INSTR[id]){ const r={...x,zones:await Promise.all(x.zones.map(async z=>({root:z.root,data:await u2ab(z.data)})))}; await installInstr(Live.ac,r); await idbPut(r,'instr'); added++; }
    if(added) setTimeout(()=>toast(added+' eigene(r) Sound(s) aus dem Projekt in deine Bibliothek übernommen.',5000),900);
    if(Live.playing) halt(); S=data.state; S.pos=0; normalizeProject();
    const miss=S.tracks.filter(t=>t.type==='drums'&&!window.KITS[t.kit.set]); if(miss.length) setTimeout(()=>toast('Ein Schlagzeug-Kit aus diesem Projekt ist auf diesem PC nicht importiert – ich spiele solange das Studio-Kit.',7000),500); U.stack=[];U.redo=[]; Live.fileHandle=handle||null; Live.saved=ser(); freshGraph(); renderAll(); closeModal(); toast('„'+S.name+'“ geladen. Weiter geht\'s!');
  }catch(e){ toast('Konnte die Datei nicht öffnen: '+e.message); } finally{ busy(false); }
}

/* ============================================================
   Credits: Namensnennung für Veröffentlichungen
   ============================================================ */
const BUILTIN_CREDITS={
  gtr:{name:'E-Gitarre & E-Bass',src:'MusyngKite-Soundfont (Gitarre/Bass-Samples), CC-BY-SA 3.0',url:'https://creativecommons.org/licenses/by-sa/3.0/'},
};
function songCredits(){ const out=[], seen=new Set();
  const add=(what,K)=>{ if(!K||K.license!=='attrib') return; const key=(K.source||K.name); if(seen.has(key)) return; seen.add(key); out.push({what,name:K.name,src:K.source||K.name}); };
  for(const t of S.tracks){ if(t.mute) continue;
    if(t.type==='drums'){ add('Schlagzeug',window.KITS[t.kit.set]); (t.extra||[]).forEach(x=>add('Percussion',EXTRA[x]));
      if(t.dc&&t.patterns.some(p=>p&&p.off)) add('Schlagzeug-Grooves',{license:'attrib',name:'Groove MIDI Dataset',source:'Groove MIDI Dataset – Google Magenta (Gillick, Roberts, Engel, Tegmark, Bamman), CC-BY 4.0 · g.co/magenta/groove-dataset'}); }
    if(t.type==='sampler') add('Instrument',INSTR[t.instr]);
    if(t.type==='keys'){ const I=KEY_INST[t.inst||'piano']; if(I&&I.pack) add(I.name.replace(/^\S+ /,''),INSTP[I.pack]); }
    if(t.type==='guitar'&&t.gtrSet) add('Gitarre',INSTP[t.gtrSet]);
    if(((t.type==='guitar'&&!t.gtrSet)||(t.type==='bass'&&!t.bassSet))&&!seen.has('gtr')){ seen.add('gtr'); out.push({what:BUILTIN_CREDITS.gtr.name,name:'MusyngKite',src:BUILTIN_CREDITS.gtr.src}); } }
  return out; }
function creditsText(){ const C=songCredits(); if(!C.length) return '';
  return `„${S.name}“ – gemacht mit Krachkeller.\nVerwendete Sounds:\n`+C.map(c=>`• ${c.what}: ${c.src}`).join('\n'); }
function openCredits(){ const t=creditsText();
  openModal(`<h1>Credits für <b>deine Veröffentlichung</b></h1>
  <p class="pdesc">Wenn du den Song veröffentlichst (YouTube, Spotify, Bandcamp, CD …), kopier diesen Text in die Beschreibung, die Credits oder ins Booklet. Er nennt nur die Sounds, die in diesem Song stecken und eine Namensnennung verlangen. Für dich privat musst du nichts angeben.</p>
  ${t?`<textarea id="crT" style="width:100%;height:170px;font-size:14px">${esc(t)}</textarea><div class="tool"><button class="primary" id="crCopy">📋 Kopieren</button><button id="crSave">💾 Als Textdatei speichern</button></div>`:'<p>✅ In diesem Song steckt nichts, was eine Namensnennung verlangt – du musst nichts angeben.</p>'}
  ${licenseWarning()?'<p class="pdesc">'+licenseWarning()+'</p>':''}`);
  if(t){ $('#crCopy').onclick=async()=>{ try{ await navigator.clipboard.writeText($('#crT').value); toast('Kopiert ✔'); }catch(e){ $('#crT').select(); document.execCommand('copy'); toast('Kopiert ✔'); } };
    $('#crSave').onclick=()=>download(new Blob([$('#crT').value],{type:'text/plain'}),safeName(S.name)+'-credits.txt'); } }
function licenseWarning(){
  const isBad=K=>K&&(K.license==='private'||K.license==='unknown');
  const bad=[...new Set([...S.tracks.filter(t=>t.type==='drums').map(t=>window.KITS[t.kit.set]), ...S.tracks.flatMap(t=>(t.extra||[]).map(x=>EXTRA[x])), ...S.tracks.filter(t=>t.type==='sampler').map(t=>INSTR[t.instr])].filter(isBad).map(K=>K.name))];
  return bad.length?'⚠️ Achtung: Dieser Song nutzt Sounds, die nicht frei verwendbar sind ('+bad.join(', ')+'). Für dich privat okay – vor dem Veröffentlichen durch freie Sounds oder echte Instrumente ersetzen!':'';
}
async function exportWav(){
  if(!S.tracks.length) return toast('Erst Musik machen, dann exportieren 😉');
  const lw=licenseWarning(); if(lw) toast(lw,9000);
  busy(true,'Mische deinen Song ab…'); try{ const b=await renderSong(); download(new Blob([encodeWav(b)],{type:'audio/wav'}),safeName(S.name)+'.wav'); toast(licenseWarning()||(songCredits().length?'Song als WAV exportiert 🎉 Zum Veröffentlichen: Export → 📝 Credits-Text.':'Song als WAV exportiert 🎉 „Läuft bei dir.“'),8000); } finally{ busy(false); }
}
async function exportStems(){
  if(!S.tracks.length) return toast('Keine Spuren zum Exportieren.');
  busy(true,'Exportiere Einzelspuren…'); try{ const files=[];
    for(const [i,tr] of S.tracks.entries()){ busy(true,`Spur ${i+1}/${S.tracks.length}: ${tr.name}`); const b=await renderSong({raw:true,solo:tr.id,only:tr.type==='audio'?{}:tr}); files.push({name:String(i+1).padStart(2,'0')+'-'+safeName(tr.name)+'.wav',data:encodeWav(b)}); }
    files.push({name:'LIESMICH.txt',data:new TextEncoder().encode(`Stems aus Krachkeller – "${S.name}"\nTempo: ${S.bpm} BPM\n\nAlle Dateien beginnen beim selben Zeitpunkt (Takt 1).\nIn Logic, Cubase, Music Maker & Co.: Projekt auf ${S.bpm} BPM stellen und alle WAVs gleichzeitig an den Anfang ziehen.\nDie Spuren enthalten die Effekte der Spur (inkl. Hall/Echo), aber nicht die Master-Bearbeitung.\n`).buffer});
    { const ct=creditsText(); if(ct) files.push({name:'CREDITS.txt',data:new TextEncoder().encode(ct)}); }
    download(makeZip(files),safeName(S.name)+'-stems.zip'); toast(licenseWarning()||'Stems exportiert – als ZIP 📦',9000); } finally{ busy(false); }
}
function exportMidi(){ if(!S.tracks.some(t=>t.type!=='audio')) return toast('MIDI gibt\'s nur für programmierte Spuren (Drums, Gitarre, Bass).');
  download(new Blob([buildMidi()],{type:'audio/midi'}),safeName(S.name)+'.mid'); toast('MIDI-Datei exportiert 🎹'); }

/* ============================================================
   Modals: Willkommen/Vorlagen, Hilfe, Eingang, Menüs
   ============================================================ */
function openModal(html){ $('#modalBody').innerHTML=html; $('#modal').hidden=false; }
function closeModal(){ $('#modal').hidden=true; if(IO_TIMER){clearInterval(IO_TIMER);IO_TIMER=null;} if(typeof rmStopAB==='function') rmStopAB(); }

/* Akustik-Vorlagen: Aufnehmen, Ballade, Piano-Song */
function buildAcoustic(kind){
  S=newProject(); normalizeProject(); S.tracks=[];
  if(kind==='acrec'){ S.name='Akustik-Aufnahme'; S.bpm=90; S.bars=32; S.metro=true;
    const g=newTrack('audio','acoustic'); applyPreset(g,0); g.arm=true; const v=newTrack('audio','vocals'); applyPreset(v,'Singer-Songwriter'); S.tracks=[g,v]; S.sel=g.id;
    setTimeout(()=>toast('🎤 Akustik-Projekt: Mikro unter „🎚 Eingang“ wählen, dann ● Aufnahme. Der Klick zählt vor.',8000),300); return; }
  const chords=[C(7,'maj'),C(2,'maj'),C(4,'min'),C(0,'maj')];   // G – D – Em – C
  S.bpm=kind==='piano'?68:72; S.bars=24; S.marks=[{bar:0,name:'INTRO'},{bar:4,name:'STROPHE'},{bar:12,name:'REFRAIN'},{bar:20,name:'OUTRO'}];
  const g=newTrack('guitar'); g.gtrSet='steel'; g.name='Akustikgitarre'; g.chords=chords.map(c=>({...c})); g.pick='arp';
  g.patterns[0]={name:'Ballade',cells:{}}; const strum='D..D.UDU..UD.U..'; for(let r=0;r<4;r++){ const pc={name:'',cells:{}}; [...strum].forEach((ch,k)=>{ if(ch!=='.') pc.cells[r+':'+k]=ch==='D'?'d':'u'; }); g.patterns[r]=pc; }
  for(let b=0;b<S.bars;b++) g.arr[b]=b%4;
  const k=newTrack('keys','piano'); applyPreset(k,1); keysFollowSilent(k,g,kind==='piano'?'ballad':'hold');
  const v=newTrack('audio','vocals'); applyPreset(v,'Singer-Songwriter'); v.arm=true;
  if(kind==='piano'){ S.name='Piano-Song'; k.vol=.95; S.tracks=[k,v]; }
  else { S.name='Akustik-Ballade'; applyPreset(g,'Floating'); g.fx.amp.on=false; k.vol=.55; S.tracks=[g,k,v]; }
  S.sel=S.tracks[0].id;
}
function keysFollowSilent(tr,g,style){ keysFollow(tr,g,style,true); }
function openTemplates(first){
  openModal(`<h1>Krach<b>keller</b> ${first?'– willkommen!':'– Vorlagen'}</h1>
  <p>${first?'Dein Mini-Studio für Punk, Rock und alles, was laut ist. Such dir eine Vorlage aus – dann läuft sofort ein kompletter Song mit Schlagzeug, Gitarre und Bass, den du umbauen kannst. Oder fang mit einem leeren Projekt an.':'Achtung: Eine Vorlage ersetzt dein aktuelles Projekt (Strg+Z holt es zurück).'}</p>
  <div class="tgrid">${TEMPLATES.map((t,i)=>`<button class="tcard" data-t="${i}"><b>${esc(t.n)}</b><span>${esc(t.vibe)}</span><i>${t.bpm} BPM</i></button>`).join('')}
  <button class="tcard as" data-t="assist"><b>🧙 Song-Assistent</b><span>Stil, Stimmung, Tonart wählen – ich baue dir einen kompletten eigenen Song.</span><i>„Mach mal, Krachkeller!“</i></button>
  <button class="tcard ac" data-t="acrec"><b>🎤 Akustik aufnehmen</b><span>Zwei Mikro-Spuren: Akustikgitarre + Gesang, Klick an. Einfach einstöpseln und loslegen.</span><i>„Unplugged im Keller“</i></button>
  <button class="tcard ac" data-t="acballad"><b>🪵 Akustik-Ballade</b><span>Programmierte Akustikgitarre + Klavier, dazu eine Gesangsspur zum Draufsingen.</span><i>72 BPM</i></button>
  <button class="tcard ac" data-t="piano"><b>🎹 Piano-Song</b><span>Nur Konzertflügel (Ballade) + Gesangsspur – leicht um Streicher erweiterbar.</span><i>68 BPM</i></button>
  <button class="tcard" data-t="empty"><b>Leeres Projekt</b><span>Nur ein Schlagzeug – du baust alles selbst.</span><i>„Mut zur Lücke“</i></button>
  ${first?'<button class="tcard ac" data-t="lesson"><b>🎓 Zeig mir alles!</b><span>Geführte Lektion: dein erster Song in 10 Minuten – Krachkeller zeigt dir, wo du klicken musst.</span><i>„Learning by Krachmachen“</i></button>':''}
  <button class="tcard" data-t="open"><b>📂 Projekt öffnen</b><span>Eine gespeicherte .klang-Datei laden.</span></button></div>
  <p style="color:var(--dim);font-size:12px;margin-top:14px">„XY-Vibe“ heißt: inspiriert vom Sound dieser Bands – eigene Riffs, keine Kopien.</p>`);
  document.querySelectorAll('.tcard').forEach(b=>b.onclick=()=>{
    const t=b.dataset.t; if(t==='open'){ openProjectDialog(); return; } if(t==='lesson'){ startLesson('first'); return; } if(t==='assist'){ openAssistant(); return; }
    if(Live.playing) halt(); if(S&&S.tracks.length) pushUndo();
    if(t==='empty'){ S=newProject(); const d=newTrack('drums'); d.patterns[0]={name:'Rock Standard',cells:drumCells(GROOVES[0].p)}; S.tracks=[d]; S.sel=d.id; }
    else if(t==='acrec'||t==='acballad'||t==='piano') buildAcoustic(t);
    else buildFromTemplate(TEMPLATES[+t]);
    S.pos=0; Live.fileHandle=null; Live.saved=ser(); freshGraphSafe(); renderAll(); closeModal();
    if(t!=='empty') toast('„'+S.name+'“ geladen – drück die Leertaste! 🤘'); });
}
function freshGraphSafe(){ if(Live.ac) freshGraph(); }
let IO_TIMER=null;
async function openIO(){
  openModal(`<h1>🎛 Eingang <b>einstellen</b></h1><p>Hier sagst du dem Programm, wie dein Instrument in den PC kommt. Gitarre hast du noch nicht? Kein Stress – das hier wartet auf dich.</p>
  <h2>Wie ist dein Instrument angeschlossen?</h2>
  <div class="tool" id="ioKind"></div><div class="pdesc" id="ioKindText"></div>
  <h2>Gerät & Kanal</h2>
  <div class="tool"><select id="ioDev" style="min-width:320px"></select><button id="ioPerm">🔓 Eingang freigeben / Geräte suchen</button></div>
  <div class="tool"><span style="color:var(--muted)">Kanal:</span><select id="ioCh"><option value="L">Links (Eingang 1)</option><option value="R">Rechts (Eingang 2)</option><option value="mix">Beide gemischt</option></select></div>
  <h2>Pegel</h2>
  <div class="ctl" style="grid-template-columns:140px 1fr 60px" data-help="Eingangs-Verstärkung: so einstellen, dass die Anzeige beim harten Anschlagen gelb, aber nie rot wird."><label>Verstärkung</label><input type="range" id="ioGain" min="0.5" max="12" step="0.1"><span class="val" id="ioGainV"></span></div>
  <div class="lvl"><div id="ioLvl"></div></div><div class="pdesc">Hart anschlagen: Anzeige sollte bis in den gelben Bereich gehen, aber nie ganz nach rechts (rot = übersteuert).</div>
  <h2>Mithören & Verzögerung</h2>
  <div class="tool"><button id="ioMon"></button><span class="pdesc" style="margin:0">Nur mit Kopfhörern! Sonst gibt's Rückkopplung („Fiiiiep“).</span></div>
  <div class="ctl" style="grid-template-columns:140px 1fr 60px" data-help="Latenz-Ausgleich: schiebt Aufnahmen um diese Zeit nach vorne, damit sie genau im Takt liegen."><label>Latenz-Ausgleich</label><input type="range" id="ioLat" min="0" max="250" step="1"><span class="val" id="ioLatV"></span></div>
  <div class="tool"><button id="ioAuto">Automatisch</button><span class="pdesc" style="margin:0">Liegt die Aufnahme hinter dem Beat → Wert erhöhen. Liegt sie davor → verringern.</span></div>`);
  const kinds=[['interface','🎚 Audio-Interface','Beste Wahl. Gitarre/Bass in den Instrument-Eingang („Inst“ oder „Hi-Z“) stecken. Wenig Verzögerung, guter Klang. Bei 2 Eingängen liegt die Gitarre meist auf Links.'],
    ['klinke','🔌 Klinke in Mikro-Eingang','Funktioniert über einen Adapter (6,3 mm → 3,5 mm). Klingt leiser und etwas dumpfer, weil der PC-Eingang nicht für Gitarren gebaut ist – zum Üben aber völlig okay. Tipps: Verstärkung hochdrehen, in den Windows-Soundeinstellungen „Mikrofonverbesserungen“ bzw. „Audioverbesserungen“ für das Mikrofon AUSschalten.'],
    ['mic','🎤 Mikrofon (Gesang)','Für Gesang oder ein Mikro vor dem Verstärker. Kanal meist „Links“ oder „Beide“.']];
  const kd=$('#ioKind'); const drawK=()=>{ kd.innerHTML=''; kinds.forEach(([k,n,t])=>{ const b=el('button',CFG.kind===k?'on':'',n); b.onclick=()=>{CFG.kind=k; if(k==='klinke'&&CFG.gain<3) CFG.gain=4; saveCfg(); drawK(); $('#ioGain').value=CFG.gain; $('#ioGainV').textContent=CFG.gain+'×'; if(IN.gain) routeChannel();}; kd.appendChild(b); if(CFG.kind===k) $('#ioKindText').textContent=t; }); }; drawK();
  const fillDev=async()=>{ const s=$('#ioDev'); s.innerHTML=''; s.appendChild(new Option('Standard-Eingang von Windows','')); try{ (await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput'&&d.deviceId!=='default').forEach(d=>s.appendChild(new Option(d.label||'Eingang '+d.deviceId.slice(0,6),d.deviceId))); }catch(e){} s.value=CFG.device; };
  await fillDev();
  $('#ioDev').onchange=async()=>{ CFG.device=$('#ioDev').value; saveCfg(); closeInput(); await openInput(); };
  $('#ioPerm').onclick=async()=>{ closeInput(); if(await openInput()){ await fillDev(); toast('Eingang ist offen – spiel mal was!'); } };
  $('#ioCh').value=CFG.channel; $('#ioCh').onchange=()=>{CFG.channel=$('#ioCh').value; saveCfg(); routeChannel();};
  $('#ioGain').value=CFG.gain; $('#ioGainV').textContent=CFG.gain+'×'; $('#ioGain').oninput=()=>{CFG.gain=+$('#ioGain').value; $('#ioGainV').textContent=CFG.gain+'×'; saveCfg(); routeChannel();};
  const mon=$('#ioMon'); const dm=()=>{mon.className=CFG.monitor?'on':''; mon.textContent=CFG.monitor?'🎧 Mithören: AN':'🎧 Mithören: AUS';}; dm();
  mon.onclick=async()=>{ CFG.monitor=!CFG.monitor; saveCfg(); dm(); if(CFG.monitor){ await openInput(); if(!armedTrack()) toast('Tipp: Schalte eine Aufnahme-Spur scharf (●), dann hörst du dich durch deren Amp.'); } reconnectInput(); };
  const lat=$('#ioLat'), lv=$('#ioLatV'); const dl=()=>{const v=CFG.latency??autoLatency(); lat.value=v; lv.textContent=v+' ms'+(CFG.latency==null?' (auto)':'');}; dl();
  lat.oninput=()=>{CFG.latency=+lat.value; saveCfg(); dl();}; $('#ioAuto').onclick=()=>{CFG.latency=null; saveCfg(); dl();};
  ensureAudio();
  IO_TIMER=setInterval(()=>{ const bar=$('#ioLvl'); if(!bar) return; if(!IN.an){bar.style.width='0';return;} const a=new Float32Array(IN.an.fftSize); IN.an.getFloatTimeDomainData(a); let m=0; for(const v of a) m=Math.max(m,Math.abs(v)); const db=20*Math.log10(m+1e-6); bar.style.width=clamp((db+60)/60*100,0,100)+'%'; },60);
}
function showMenu(x,y,items){
  closeMenu(); const m=el('div','menu'); m.id='menu';
  for(const it of items){ if(typeof it==='string'){ m.appendChild(el('div','mh',it)); continue; } const d=el('div','',it[0]); d.onclick=()=>{closeMenu(); it[1]();}; m.appendChild(d); }
  document.body.appendChild(m); const r=m.getBoundingClientRect();
  m.style.left=Math.min(x,innerWidth-r.width-8)+'px'; m.style.top=Math.min(y,innerHeight-r.height-8)+'px';
  setTimeout(()=>document.addEventListener('pointerdown',menuAway,true),0);
}
function menuAway(e){ if(!e.target.closest('#menu')) closeMenu(); }
function closeMenu(){ const m=$('#menu'); if(m) m.remove(); document.removeEventListener('pointerdown',menuAway,true); }
let toastT=null;
function toast(msg,ms=3500){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'),ms); }
function busy(on,txt){ const b=$('#busy'); b.hidden=!on; if(txt) b.textContent=txt; }

/* ============================================================
   Kopfzeile & Gesamt-Rendering
   ============================================================ */
function renderTop(){
  $('#bpm').value=S.bpm; { const m=meterOf(), nt=(S.tempos||[]).length; $('#meterBtn').textContent=m.n+'/'+m.d+(nt?' · '+nt+'×♩':''); } $('#bars').value=S.bars; $('#swing').value=S.swing; $('#human').value=S.human;
  $('#loopBtn').classList.toggle('on',S.loop); $('#metroBtn').classList.toggle('on',S.metro); $('#countBtn').classList.toggle('on',S.countIn);
  $('#zoom').value=zToSl(UI.zoom); $('#zoomV').value=UI.rowh; $('#edZoom').value=UI.cw; $('#edZoomBox').style.display=UI.tab==='editor'?'':'none'; document.title=S.name+' – Krachkeller';
}
function updateTransport(){ $('#playBtn').classList.toggle('on',Live.playing&&Live.mode==='song'); $('#playBtn').textContent=Live.playing&&Live.mode==='song'?'⏸':'▶'; $('#recBtn').classList.toggle('on',rec.on); }
function renderAll(){ renderTop(); renderTracks(); renderPanel(); updateTransport(); }

function wire(){
  $('#homeBtn').onclick=()=>setPos(0);
  $('#playBtn').onclick=togglePlay; $('#stopBtn').onclick=stopAll; $('#recBtn').onclick=toggleRec;
  const num=(id,fn)=>{ const e=$(id); e.onchange=()=>{ mut(()=>fn(+e.value)); }; };
  num('#bpm',v=>{ S.bpm=clamp(v||120,40,300); $('#bpm').value=S.bpm; if(Live.G) applyMaster(Live.G); renderTracks(); if(Live.playing&&Live.mode==='song'&&!rec.on) play(curPos()); });
  num('#bars',v=>{ setBars(v); renderTracks(); });
  for(const k of ['swing','human']){ const e=$('#'+k); bindUndoRange(e); e.oninput=()=>S[k]=+e.value; }
  $('#loopBtn').onclick=()=>{S.loop=!S.loop;renderTop();}; $('#metroBtn').onclick=()=>{S.metro=!S.metro;renderTop();}; $('#countBtn').onclick=()=>{S.countIn=!S.countIn;renderTop();};
  $('#undoBtn').onclick=undo; $('#redoBtn').onclick=redo;
  $('#zoom').oninput=()=>{ UI.zoom=slToZ(+$('#zoom').value); renderTracks(); };
  $('#zoomV').oninput=()=>{ setRowH(+$('#zoomV').value); };
  $('#zoomFit').onclick=()=>runAction('zoomFit');
  document.addEventListener('dragover',e=>{ if(e.dataTransfer&&[...e.dataTransfer.items||[]].some(i=>i.kind==='file')) e.preventDefault(); });
  document.addEventListener('drop',e=>{ if(e.defaultPrevented) return; const f=[...(e.dataTransfer?.files||[])]; if(!f.length) return; e.preventDefault();
    const items=[...(e.dataTransfer?.items||[])], ki=f.findIndex(x=>/\.(krach|klang)$/i.test(x.name)), hp=ki>=0&&items[ki]&&items[ki].getAsFileSystemHandle?items[ki].getAsFileSystemHandle():null;
    const pk=f.filter(x=>/\.(kkd|kkm)$/i.test(x.name)); if(pk.length) installPackages(pk); else if(ki>=0) (hp?hp.then(h=>loadProject(f[ki],h)).catch(()=>loadProject(f[ki])):loadProject(f[ki])); else importFiles(f,null); });
  document.querySelectorAll('#tools button').forEach(b=>b.onclick=()=>setTool(b.dataset.tool)); initSelect(); initAutosave(); checkWhatsNew(); $('#punchBtn').onclick=()=>{ S.punch=!S.punch; $('#punchBtn').classList.toggle('on',!!S.punch); toast(S.punch?(loopRange()?'⤓ Punch an: Aufnahme nur im markierten Bereich.':'⤓ Punch an – jetzt oben im Lineal den Bereich ziehen, der neu aufgenommen werden soll.'):'Punch aus.',6000); }; $('#meterBtn').onclick=openMeter;
  $('#edZoom').oninput=()=>setCellW(+$('#edZoom').value);
  // Strg + Mausrad: waagerecht zoomen (dort, wo die Maus ist); Strg + Umschalt + Mausrad: Spurhöhe
  $('#arr').addEventListener('wheel',e=>{ if(!e.ctrlKey&&!e.metaKey) return; e.preventDefault();
    if(e.shiftKey){ setRowH(UI.rowh*(e.deltaY<0?1.12:1/1.12)); return; }
    const a=$('#arr'), mx=e.clientX-a.getBoundingClientRect().left+a.scrollLeft-HW, t=xT(mx);
    UI.zoom=zClamp(UI.zoom*(e.deltaY<0?1.15:1/1.15)); renderTop(); renderTracks();
    a.scrollLeft=Math.max(0,tX(t)+HW-(e.clientX-a.getBoundingClientRect().left)); },{passive:false});
  $('#panel').addEventListener('wheel',e=>{ if(!(e.ctrlKey||e.metaKey)||!e.target.closest('#edGrid,.grid')) return; e.preventDefault(); setCellW(UI.cw*(e.deltaY<0?1.1:1/1.1)); },{passive:false});
  $('#tplBtn').onclick=()=>openTemplates(false);
  $('#helpBtn').onclick=()=>openHelp(); $('#ctxHelp').onclick=()=>openHelp(contextTopic()); $('#ioBtn').onclick=openIO; $('#setBtn').onclick=openSettings;
  $('#fileBtn').onclick=()=>{ const r=$('#fileBtn').getBoundingClientRect(); showMenu(r.left,r.bottom,[
    ['🆕 Neu (Vorlage oder leer)',()=>openTemplates(false)],['📂 Projekt öffnen…',openProjectDialog],['💾 Projekt speichern (Strg+S)',()=>saveProject()],['💾 Speichern unter… (neuer Name)',saveProjectAs],
    ['🎵 Audio-Datei importieren…',()=>{ delete $('#fileAudio').dataset.tr; $('#fileAudio').click(); }],['📥 Spuren / MIDI von der Band (Logic, Cubase …)…',()=>{ delete $('#fileAudio').dataset.tr; $('#fileAudio').click(); }],
    ['🎼 Akkorde aus einem Song erkennen…',pickSongForChords],
    ['📦 Sound-Paket installieren (.kkd / .kkm)…',pickPackages],
    ['♻ Automatische Sicherungen…',openBackups],['🔊 Ton neu starten (falls nichts mehr zu hören ist)',resetAudio],
    ['✏️ Song umbenennen…',renameSong]]); };
  $('#expBtn').onclick=()=>{ const r=$('#expBtn').getBoundingClientRect(); showMenu(r.left-120,r.bottom,[
    'Für dich',['🎧 Song als WAV (fertige Mischung)',exportWav],['🎵 Song als MP3 (mit Lautheits-Ziel)…',openExportMp3],['🎼 Tabs für Gitarre / Bass…',()=>openTabs(selTrack())],
    'Für Logic / Cubase / die Band',['📦 Band-Paket für Logic/Cubase (Spuren + MIDI + Mix + Anleitung)',exportBandPackage],['📦 Nur Stems: jede Spur als WAV (ZIP)',exportStems],['🎹 MIDI-Datei (Noten von Drums, Gitarre, Bass)',exportMidi],
    'Veröffentlichen',['📝 Credits-Text (Namensnennung)',openCredits]]); };
  $('#addTrackBtn').onclick=()=>{ const r=$('#addTrackBtn').getBoundingClientRect(); showMenu(r.left,r.bottom,[
    'Programmieren (mit der Maus)',['🥁 Schlagzeug',()=>addTrack('drums')],['🎸 Gitarre',()=>addTrack('guitar')],['🪕 Bass',()=>addTrack('bass')],['🎹 Klavier / Keys',()=>addTrack('keys','piano')],['🎻 Streicher',()=>addTrack('keys','strings')],['🎛 Orgel',()=>addTrack('keys','organ')],['🌈 Synthesizer',()=>addTrack('keys','synth')],['🎛 Sampler (eigenes Instrument)',()=>addTrack('sampler')],
    'Aufnehmen / Audio',['🎤 Akustikgitarre aufnehmen (Mikrofon)',()=>addTrack('audio','acoustic')],['🎤 E-Gitarre aufnehmen',()=>addTrack('audio','guitar')],['🎤 E-Bass aufnehmen',()=>addTrack('audio','bass')],['🎤 Gesang / Mikrofon',()=>addTrack('audio','vocals')],['🎵 Song / Playback importieren (z. B. Karaoke)…',()=>{ delete $('#fileAudio').dataset.tr; $('#fileAudio').click(); }]]); };
  $('#fileAudio').onchange=e=>{ const f=[...e.target.files]; const tid=e.target.dataset.tr; e.target.value=''; if(f.length) importFiles(f,tid?+tid:null); };
  $('#fileRef').onchange=e=>{ const f=e.target.files[0]; e.target.value=''; if(f) matchReference(f); };
  $('#fileProj').onchange=e=>{ const f=e.target.files[0]; e.target.value=''; if(f) loadProject(f); };
  $('#modalX').onclick=closeModal; $('#modal').onclick=e=>{ if(e.target.id==='modal') closeModal(); };
  document.querySelectorAll('#tabs .tab').forEach(b=>b.onclick=()=>{UI.tab=b.dataset.tab; renderPanel();});
  // Info-Leiste
  document.addEventListener('mouseover',e=>{ const h=e.target.closest&&e.target.closest('[data-help]'); $('#infoText').textContent=h?h.dataset.help:'Fahr mit der Maus über etwas – hier steht dann, was es macht.'; });
  // Panel-Höhe
  const sp=$('#split'); sp.onpointerdown=e=>{ sp.setPointerCapture(e.pointerId); const sy=e.clientY, h=$('#panel').offsetHeight; sp.onpointermove=ev=>{$('#panel').style.height=clamp(h-(ev.clientY-sy),120,innerHeight-200)+'px'; fitMixer();}; sp.onpointerup=()=>{ sp.onpointermove=null; CFG.panelH=$('#panel').offsetHeight; saveCfg(); }; };
  if(CFG.panelH) $('#panel').style.height=clamp(CFG.panelH,120,innerHeight-200)+'px'; addEventListener('resize',()=>fitMixer());
  // Tastatur
  document.addEventListener('keydown',onKey);
  window.addEventListener('beforeunload',e=>{ if(isDirty()){ e.preventDefault(); e.returnValue=''; } });
  // Audio nach erstem Klick aufwecken
  document.addEventListener('pointerdown',()=>{ ensureAudio(); },{once:true});
}
function renameSong(){
  openModal(`<h1>Song <b>umbenennen</b></h1><div class="tool" style="margin-top:12px"><input type="text" id="rnIn" style="width:360px;font-size:16px"><button class="primary" id="rnOk">OK</button></div>`);
  const i=$('#rnIn'); i.value=S.name; i.focus(); i.select();
  const ok=()=>{ const n=i.value.trim(); if(n){ mut(()=>S.name=n); renderTop(); } closeModal(); };
  $('#rnOk').onclick=ok; i.onkeydown=e=>{ if(e.key==='Enter') ok(); };
}
/* ============================================================
   Tastenkürzel (frei einstellbar unter ⚙ Einstellungen)
   ============================================================ */
const ACTIONS=[
  ['playPause','Abspielen / Pause','Space'],['stop','Stopp (zurück zum Startpunkt)','Enter'],['rec','Aufnahme','KeyR'],
  ['toStart','Zum Anfang','Home'],['toEnd','Zum Ende','End'],['barBack','1 Takt zurück','ArrowLeft'],['barFwd','1 Takt vor','ArrowRight'],
  ['loop','Schleife an/aus','KeyL'],['metro','Klick (Metronom) an/aus','KeyK'],['patPlay','Pattern anhören','KeyP'],
  ['prevPat','Vorheriges Pattern (A, B, …)','PageUp'],['nextPat','Nächstes Pattern','PageDown'],
  ['prevTrack','Spur darüber auswählen','ArrowUp'],['nextTrack','Spur darunter auswählen','ArrowDown'],
  ['zoomIn','Hineinzoomen','Equal'],['zoomOut','Herauszoomen','Minus'],['zoomFit','Ganzen Song einpassen','Digit0'],
  ['undo','Rückgängig','Ctrl+KeyZ'],['redo','Wiederholen','Ctrl+KeyY'],['save','Projekt speichern','Ctrl+KeyS'],
  ['split','Clip am Abspielpunkt teilen','KeyS'],['dup','Clip / Auswahl duplizieren','Ctrl+KeyD'],['del','Clip löschen / Auswahl leeren','Delete'],
  ['toolZeiger','Werkzeug: Zeiger','KeyV'],['toolMalen','Werkzeug: Malen','KeyB'],['toolAuswahl','Werkzeug: Auswahl-Rechteck','KeyM'],['toolSchere','Werkzeug: Schere','KeyT'],['toolRadierer','Werkzeug: Radierer','KeyE'],['copy','Auswahl kopieren','Ctrl+KeyC'],['cut','Auswahl ausschneiden','Ctrl+KeyX'],['paste','Einfügen (an der Abspielposition)','Ctrl+KeyV'],['selAll','Alles auswählen','Ctrl+KeyA'],['selNone','Auswahl aufheben','Escape'],
  ['help','Hilfe öffnen','F1'],['resetAudio','Ton neu starten (wenn nichts mehr zu hören ist)','Ctrl+Alt+KeyT'],['ab','A/B: Referenz-Song ↔ dein Mix','KeyA'],
];
function keyMap(){ const m={}; for(const [id,,def] of ACTIONS) m[id]=(CFG.keys&&id in CFG.keys)?CFG.keys[id]:def; return m; }
function comboOf(e){ const mods=[]; if(e.ctrlKey||e.metaKey) mods.push('Ctrl'); if(e.altKey) mods.push('Alt'); if(e.shiftKey) mods.push('Shift'); return [...mods,e.code].join('+'); }
const KEYNAMES={Space:'Leertaste',Enter:'Enter',NumpadEnter:'Num Enter',Home:'Pos1',End:'Ende',ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',PageUp:'Bild ↑',PageDown:'Bild ↓',Delete:'Entf',Backspace:'Rücktaste',Insert:'Einfg',Equal:'´ / +',Minus:'ß / −',NumpadAdd:'Num +',NumpadSubtract:'Num −',Tab:'Tab',Period:'.',Comma:',',Slash:'-',BracketRight:'+',Backquote:'^',Escape:'Esc'};
function keyLabel(c){ if(!c) return '– keine –'; return c.split('+').map(p=>p==='Ctrl'?'Strg':p==='Shift'?'Umschalt':p==='Alt'?'Alt':KEYNAMES[p]||p.replace(/^Key/,'').replace(/^Digit/,'').replace(/^Numpad/,'Num ')).join(' + '); }
function runAction(id){
  const tr=selTrack();
  switch(id){
    case 'playPause': return togglePlay();
    case 'ab': return toggleAB();
    case 'resetAudio': return resetAudio();
    case 'stop': return stopAll();
    case 'rec': return toggleRec();
    case 'toStart': return setPos(0);
    case 'toEnd': return setPos(Math.max(0,songLen()-0.01));
    case 'barBack': { const b=timeToBar(curPos()); return setPos(Math.max(0,barToTime(Math.ceil(b-0.05)-1))); }
    case 'barFwd': { const b=timeToBar(curPos()); return setPos(barToTime(Math.floor(b+0.05)+1)); }
    case 'loop': S.loop=!S.loop; renderTop(); return toast('Schleife '+(S.loop?'an':'aus'));
    case 'metro': S.metro=!S.metro; renderTop(); return toast('Klick '+(S.metro?'an':'aus'));
    case 'patPlay': return togglePatternPlay().then(()=>renderPanel());
    case 'prevPat': case 'nextPat': if(tr&&tr.type!=='audio'){ tr.cur=(tr.cur+(id==='nextPat'?1:NPAT-1))%NPAT; if(Live.mode==='pattern') Live.ppat=tr.cur; renderPanel(); drawLanes(); } return;
    case 'prevTrack': case 'nextTrack': { if(!S.tracks.length) return; let i=S.tracks.findIndex(t=>t.id===S.sel); i=clamp(i+(id==='nextTrack'?1:-1),0,S.tracks.length-1); S.sel=S.tracks[i].id; renderTracks(); renderPanel(); return; }
    case 'zoomIn': UI.zoom=zClamp(UI.zoom*1.25); renderTop(); return renderTracks();
    case 'zoomOut': UI.zoom=zClamp(UI.zoom/1.25); renderTop(); return renderTracks();
    case 'zoomFit': { const a=$('#arr'), bars=Math.max(4,Math.ceil(Math.max(S.bars,timeToBar(songLen())))); UI.zoom=zClamp((a.clientWidth-HW-30)/bars); a.scrollLeft=0; renderTop(); return renderTracks(); }
    case 'undo': return undo(); case 'redo': return redo(); case 'save': return saveProject();
    case 'split': return UI.selClip&&clipAction('split'); case 'dup': return UI.rsel?selDup():UI.selClip&&clipAction('dup'); case 'del': return UI.rsel?selClear():UI.selClip&&clipAction('del');
    case 'toolZeiger': return setTool('zeiger'); case 'toolMalen': return setTool('malen'); case 'toolAuswahl': return setTool('auswahl'); case 'toolSchere': return setTool('schere'); case 'toolRadierer': return setTool('radierer'); case 'copy': return selCopy(); case 'cut': return selCut(); case 'paste': return selPaste(); case 'selAll': return selAll(); case 'selNone': return selNone();
    case 'help': return openHelp(contextTopic());
  }
}
let KEY_CAPTURE=null;
function onKey(e){
  if(KEY_CAPTURE){ e.preventDefault(); e.stopPropagation(); if(['ControlLeft','ControlRight','ShiftLeft','ShiftRight','AltLeft','AltRight','MetaLeft','MetaRight'].includes(e.code)) return; KEY_CAPTURE(e.code==='Escape'?null:comboOf(e)); return; }
  const t=e.target; const typing=t&&(t.tagName==='TEXTAREA'||(t.tagName==='INPUT'&&/text|number/.test(t.type))||t.tagName==='SELECT');
  if(e.key==='Escape'){ closeMenu(); if(!$('#modal').hidden) closeModal(); else if(UI.rsel) selNone(); return; }
  if(typing) return;
  const combo=comboOf(e), km=keyMap();
  const id=Object.keys(km).find(k=>km[k]===combo); if(!id) return;
  if(!$('#modal').hidden&&!['save','undo','redo'].includes(id)) return;
  e.preventDefault(); if(document.activeElement&&document.activeElement.blur&&document.activeElement!==document.body) document.activeElement.blur();
  runAction(id);
}
function openSettings(){
  openModal(`<h1>⚙ <b>Einstellungen</b></h1>
  <h2>Tastenkürzel</h2><p class="pdesc">Auf „Ändern“ klicken, dann die gewünschte Taste drücken (gern auch mit Strg, Umschalt oder Alt). Esc = keine Taste. Ist die Taste schon vergeben, wird sie dort entfernt.</p>
  <div id="keyList"></div>
  <div class="tool" style="margin-top:12px"><button id="keyReset">↺ Alle auf Standard</button></div>
  <h2>Meine Sounds</h2><p class="pdesc">Alles, was du importiert hast – mit Lizenz. Löschen entfernt es aus der Bibliothek (Projekte, die es nutzen, spielen dann ohne).</p><div id="libList"></div>
  <h2>Audio</h2><div class="tool"><button id="setIO">🎛 Eingang &amp; Latenz einstellen</button><button id="setUpd">🔄 Nach Updates suchen</button></div>
  <div class="ctl" style="grid-template-columns:140px 240px 60px" data-help="Wie laut der Klick (Metronom) ist. Er wird nicht exportiert."><label>Klick-Lautstärke</label><input type="range" id="setClick" min="0" max="1.5" step="0.05"><span class="val" id="setClickV"></span><button id="setClickT" class="mini">▶ Probe</button></div>`);
  { const r=$('#setClick'), v=$('#setClickV'); r.value=CFG.clickVol??.8; v.textContent=Math.round(r.value*100)+'%';
    r.oninput=()=>{ CFG.clickVol=+r.value; v.textContent=Math.round(r.value*100)+'%'; saveCfg(); };
    $('#setClickT').onclick=async()=>{ await ensureAudio(); const t=Live.ac.currentTime+.05, d=60/S.bpm; const m=S.metro; S.metro=true; for(let i=0;i<4;i++) metro(i*4,t+i*d,false); S.metro=m; }; }
  const draw=()=>{ const km=keyMap(), L=$('#keyList'); L.innerHTML='';
    for(const [id,name,def] of ACTIONS){ const r=el('div','keyrow'); r.appendChild(el('div','',esc(name)+(km[id]!==def?' <span style="color:var(--dim);font-size:11px">(Standard: '+keyLabel(def)+')</span>':'')));
      const cap=el('div','keycap',keyLabel(km[id])); r.appendChild(cap);
      const b=el('button','','Ändern'); b.onclick=()=>{ cap.classList.add('wait'); cap.textContent='Taste drücken…';
        KEY_CAPTURE=combo=>{ KEY_CAPTURE=null; const keys=Object.assign({},keyMap()); if(combo) for(const k of Object.keys(keys)) if(keys[k]===combo) keys[k]=''; keys[id]=combo||''; CFG.keys=keys; saveCfg(); draw(); }; };
      r.appendChild(b); L.appendChild(r); } };
  draw();
  const drawLib=()=>{ const L=$('#libList'); L.innerHTML=''; const rows=[
      ...Object.entries(window.KITS).filter(([,k])=>k.user).map(([id,k])=>['🥁 Kit',id,k,'kits']),
      ...Object.entries(EXTRA).map(([id,k])=>['🪇 Sound',id,k,'perc']),
      ...Object.entries(INSTR).map(([id,k])=>['🎹 Instrument',id,k,'instr'])];
    if(!rows.length) L.appendChild(el('div','pdesc','Noch nichts importiert.'));
    for(const [typ,id,k,st] of rows){ const r=el('div','keyrow'); r.style.gridTemplateColumns='120px 1fr 160px 70px';
      r.append(el('div','',typ),el('div','',esc(k.name)+(k.source?' <span style="color:var(--dim);font-size:11px">'+esc(k.source)+'</span>':'')),el('div','',LIC[k.license||'unknown'].short));
      const d=el('button','ghost','🗑'); d.onclick=async()=>{ await idbDel(id,st); if(st==='kits'){ delete window.KITS[id]; delete KIT[id]; } if(st==='perc') delete EXTRA[id]; if(st==='instr') delete INSTR[id]; drawLib(); renderPanel(); toast('„'+k.name+'“ gelöscht.'); };
      r.appendChild(d); L.appendChild(r); } };
  drawLib();
  $('#keyReset').onclick=()=>{ delete CFG.keys; saveCfg(); draw(); toast('Tastenkürzel zurückgesetzt.'); };
  $('#setIO').onclick=openIO; $('#setUpd').onclick=()=>{ closeModal(); checkUpdate(true); };
}

function addTrack(type,role){
  let tr; mut(()=>{ tr=newTrack(type,role); applyPreset(tr,0);
    if(type==='drums'){ tr.patterns[0]={name:'Rock Standard',cells:drumCells(GROOVES[0].p)}; }
    if(type==='guitar'){ tr.patterns[0]={name:'',cells:gtrCells({r:'d.d.d.d.d.d.d.d.',c:0})}; }
    if(type==='bass'){ tr.patterns[0]={name:'',cells:{'0:0':'o','0:2':'o','0:4':'o','0:6':'o','0:8':'o','0:10':'o','0:12':'o','0:14':'o'}}; }
    if(type==='sampler'){ tr.patterns[0]={name:'',cells:{'0:0':'o','2:4':'o','4:8':'o','2:12':'o'}}; }
    if(type==='keys'){ if(tr.inst==='organ') applyPreset(tr,5); if(tr.inst==='pad'||tr.inst==='strings') applyPreset(tr,1); if(tr.inst==='piano') tr.fx.rev=.16;
      const pcs=[48,60,64,67]; tr.patterns[0]={name:'',cells:{},notes:pcs.map(m=>({t:0,len:TPB(),m,v:96}))}; }
    if(type==='audio'&&!armedTrack()) tr.arm=true;
    S.tracks.push(tr); S.sel=tr.id; });
  syncGraph(); UI.tab='editor'; renderAll();
  toast(type==='audio'?'Aufnahme-Spur da. Unter 🎛 Eingang stellst du ein, wie dein Instrument angeschlossen ist.':'Neue Spur mit Pattern A. Oben in die Spur klicken/ziehen = Pattern in den Song malen.',5000);
}

/* ============================================================
   Animations-Schleife: Abspielkopf, Uhr, Meter
   ============================================================ */
const meterState={};
function level(an){ const a=new Float32Array(an.fftSize); an.getFloatTimeDomainData(a); let m=0; for(let i=0;i<a.length;i++){const v=Math.abs(a[i]); if(v>m)m=v;} return m; }
function frame(){
  requestAnimationFrame(frame);
  if(!S) return;
  const pos=curPos(), bd=barDur();
  const ph=$('#playhead'), x=HW+tX(Math.max(0,pos)); ph.style.left=x+'px';
  if(Live.playing&&Live.mode==='song'){ const a=$('#arr'); if(x>a.scrollLeft+a.clientWidth-40||x<a.scrollLeft+HW) a.scrollLeft=x-HW-60; }
  const p=Math.max(0,pos), bpos=timeToBar(p), bar=Math.floor(bpos), beat=Math.floor((bpos-bar)*TPB()/beatT()+1e-6);
  $('#clock').textContent=(pos<0?'Einzählen…':`${bar+1}.${beat+1}`)+' · '+Math.floor(p/60)+':'+(p%60).toFixed(1).padStart(4,'0');
  // Schritt im Editor hervorheben
  const grid=$('#edGrid'); let step=-1;
  if(grid&&Live.playing){ const tr=selTrack(), tpb=TPB(); const k=Math.floor(Live.mode==='song'?timeToTick(pos):pos/barLenAt(0)*tpb), pat=tr&&tr.patterns?tr.patterns[tr.cur]:null, st=patStepT(pat);
    if(Live.mode==='pattern'){ const L=patLen(pat); step=Math.floor((((k%(tpb*L))+tpb*L)%(tpb*L))/st); } else if(tr&&k>=0&&tr.arr&&tr.arr[Math.floor(k/tpb)]===tr.cur) step=patOffset(tr,Math.floor(k/tpb))*patCols(pat)+Math.floor((k%tpb)/st); }
  if(grid&&grid._step!==step){ grid._step=step; grid.querySelectorAll('.cell.now').forEach(c=>c.classList.remove('now')); if(step>=0) grid.querySelectorAll(`.cell[data-s="${step}"]`).forEach(c=>c.classList.add('now')); }
  // Song-Ende
  const LR=loopRange();
  if(LR&&Live.ab==='B'&&Live.playing&&Live.mode==='song'&&!rec.on&&!Live.relooping&&pos>=barToTime(LR.b)-0.085){ Live.relooping=true; play(barToTime(LR.a),'song').then(()=>Live.relooping=false); }
  else if(Live.playing&&Live.mode==='song'&&!rec.on&&pos>=songLen()){ if(S.loop) play(0,'song'); else { halt(); S.pos=Live.startPos; } }
  if(rec.on&&rec.punch&&Live.playing&&pos>=rec.punch.b+0.6){ stopRec(); halt(); S.pos=rec.punch.a; updateTransport(); }
  // Aufnahme-Vorschau
  const prev=$('.recPrev');
  if(rec.on&&rec.t!=null){ const lane=document.querySelector(`.lane[data-id="${rec.track}"]`); if(lane){ let d=prev; if(!d){d=el('div','recPrev'); lane.appendChild(d);} const st=Math.max(0,rec.pos0+(rec.t-rec.t0)); d.style.left=tX(st)+'px'; d.style.width=Math.max(0,tX(pos)-tX(st))+'px'; } }
  else if(prev) prev.remove();
  // Meter
  if(Live.G){ const cv=$('#meter'), c=cv.getContext('2d'), lv=level(Live.G.an), db=20*Math.log10(lv+1e-6);
    meterState.m=Math.max(lv,(meterState.m||0)*0.92); const w=clamp((db+48)/48,0,1)*cv.width;
    c.fillStyle='#07080a'; c.fillRect(0,0,cv.width,cv.height);
    const g=c.createLinearGradient(0,0,cv.width,0); g.addColorStop(0,'#5ee08a'); g.addColorStop(.75,'#ffd23f'); g.addColorStop(.95,'#ff3d5a'); c.fillStyle=g; c.fillRect(0,8,w,cv.height-16);
    if(lv>0.98) meterState.clip=performance.now(); if(performance.now()-(meterState.clip||0)<1500){ c.fillStyle='#ff3d5a'; c.fillRect(cv.width-12,0,12,cv.height); }
    if(UI.tab==='master'){ drawSpectrum(); updateLiveLufs(); }
    if(UI.tab==='mixer') document.querySelectorAll('canvas[data-meter]').forEach(m=>{ const id=m.dataset.meter; const an=id==='master'?Live.G.an:id.startsWith('g')?Live.G.groups?.[id.slice(1)]?.an:Live.G.tracks[id]?.an; if(!an) return; const l=level(an), d=20*Math.log10(l+1e-6), h=clamp((d+48)/48,0,1)*m.height; const x2=m.getContext('2d'); x2.fillStyle='#07080a'; x2.fillRect(0,0,m.width,m.height); x2.fillStyle=l>.98?'#ff3d5a':l>.5?'#ffd23f':'#5ee08a'; x2.fillRect(0,m.height-h,m.width,h); });
  }
}

/* ============================================================
   Updates (nur in der Windows-App)
   ============================================================ */
let APP_VERSION='?';
async function loadVersion(){ try{ APP_VERSION=(await (await fetch('version.json',{cache:'no-store'})).json()).version; }catch(e){} const b=$('.brand small'); if(b) b.textContent='Mini-Studio · v'+APP_VERSION; }
async function checkUpdate(manual){
  if(!window.kkUpdate){ if(manual) toast('Updates gibt es nur in der Windows-App.'); return; }
  try{ const u=await window.kkUpdate.check();
    if(!u.newer){ if(manual) toast('Du hast die neueste Version ('+u.current+') 👍'); return; }
    openModal(`<h1>Update <b>${esc(u.latest)}</b> ist da!</h1><p>Du hast Version ${esc(u.current)}. Download: ca. ${(u.size/1e6).toFixed(1)} MB.</p>
      <h2>Was ist neu?</h2><p>${esc(u.notes).replace(/\n/g,'<br>')}</p>
      ${u.needsShell?'<p>⚠️ Dieses Update braucht einmalig die neue ZIP-Datei (die Programm-Hülle hat sich geändert).</p>':`<div class="tool"><button class="primary" id="upGo">⬇ Jetzt aktualisieren</button><button id="upLater">Später</button></div><div class="lvl"><div id="upBar"></div></div>
      <p class="pdesc">Tipp: Vorher speichern (Strg+S). Deine Projekte, eigenen Drum-Kits und Einstellungen bleiben erhalten.</p>`}`);
    if(u.needsShell) return;
    $('#upLater').onclick=closeModal;
    $('#upGo').onclick=async()=>{ $('#upGo').disabled=true; $('#upGo').textContent='Lade…';
      window.kkUpdate.onProgress(p=>{ const b=$('#upBar'); if(b) b.style.width=Math.round(p*100)+'%'; });
      try{ await window.kkUpdate.install(); toast('Update installiert – Krachkeller startet neu…'); setTimeout(()=>location.reload(),900); }
      catch(e){ toast('Update fehlgeschlagen: '+e.message,8000); $('#upGo').disabled=false; $('#upGo').textContent='⬇ Nochmal versuchen'; } };
  }catch(e){ if(manual) toast('Update-Suche ging nicht (Internet?): '+e.message,6000); }
}

/* ============================================================
   Start
   ============================================================ */
function boot(){
  S=newProject(); const d=newTrack('drums'); d.patterns[0]={name:'Rock Standard',cells:drumCells(GROOVES[0].p)}; S.tracks=[d]; S.sel=d.id;
  wire(); renderAll(); requestAnimationFrame(frame);
  openTemplates(true);
  ensureAudio().catch(e=>console.error(e));
  loadVersion(); setTimeout(()=>checkUpdate(false),4000);
}
boot();
