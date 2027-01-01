'use strict';
/* ============================================================
   KLANGKELLER – Audio-Engine
   Drums (echte Samples), Gitarre/Bass (physikalisches Saitenmodell),
   Amp-Simulation, Effekte, Live-Wiedergabe, Offline-Export, MIDI, WAV, ZIP
   ============================================================ */

const STEPS = 16;  // nur noch für alte Stellen; das Raster steht in TPS/TPB
const NOTE_NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];

const DRUM_ROWS = [
  {id:'crash', n:'Crash links', g:'cym', pan: .45, midi:49},
  {id:'crash2',n:'Crash rechts',g:'cym', pan:-.45, midi:57},
  {id:'splash',n:'Splash-Becken',g:'cym', pan:-.45, midi:55},
  {id:'ride',  n:'Ride-Becken',  g:'cym', pan:-.12, midi:51},
  {id:'bell',  n:'Ride-Glocke',  g:'cym', pan:-.12, midi:53},
  {id:'hho',   n:'Hi-Hat offen', g:'hats',pan: .25, midi:46},
  {id:'hhs',   n:'Hi-Hat halboffen',g:'hats',pan:.25,midi:46},
  {id:'hhc',   n:'Hi-Hat zu',    g:'hats',pan: .25, midi:42},
  {id:'hhp',   n:'Hi-Hat Pedal', g:'hats',pan: .25, midi:44},
  {id:'tom1',  n:'Hängetom',     g:'toms',pan: .2,  midi:48},
  {id:'tom2',  n:'Hängetom 2',   g:'toms',pan:-.05, midi:45},
  {id:'tomf',  n:'Standtom',     g:'toms',pan:-.3,  midi:43},
  {id:'snare', n:'Snare',        g:'snare',pan:0,   midi:38},
  {id:'rim',   n:'Snare Rimshot',g:'snare',pan:0,   midi:40},
  {id:'side',  n:'Sidestick',    g:'snare',pan:0,   midi:37},
  {id:'clap',  n:'Klatschen',    g:'snare',pan:.1,  midi:39},
  {id:'cow',   n:'Cowbell',      g:'cym', pan:.3,   midi:56},
  {id:'kick',  n:'Bassdrum',     g:'kick', pan:0,   midi:36},
];
const DRUM_MAP = Object.fromEntries(DRUM_ROWS.map(r=>[r.id,r]));
const LAYER_VEL = [25,50,75,100,124];

const CHORD_TYPES = {
  P:'Powerchord', P2:'Powerchord (2 Saiten)', maj:'Dur', min:'Moll',
  '7':'Septakkord (7)', m7:'Moll 7', '9':'Funky 9', one:'Einzelton', oct:'Oktave'
};
const GTR_OPEN = [40,45,50,55,59,64];

/* ---------- kleine Helfer ---------- */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dbToGain=db=>Math.pow(10,db/20);
const rnd=(a=1)=>(Math.random()*2-1)*a;
function b64ToAB(b64){const s=atob(b64);const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer;}
function noteName(m){return NOTE_NAMES[m%12]+(Math.floor(m/12)-1);}

/* ---------- Akkord-Griffe auf der Gitarre ---------- */
function voicing(ch){
  const pc = ch.root;                 // 0..11
  const fE = (pc-4+12)%12, fA=(pc-9+12)%12;
  const onE = fE<=7;
  const base = onE ? 40+fE : 45+fA;
  let off;
  switch(ch.type){
    case 'P':  off=[0,7,12]; break;
    case 'P2': off=[0,7]; break;
    case 'one':off=[0]; break;
    case 'oct':off=[0,12]; break;
    case 'maj':off=onE?[0,7,12,16,19,24]:[0,7,12,16,19]; break;
    case 'min':off=onE?[0,7,12,15,19,24]:[0,7,12,15,19]; break;
    case '7':  off=onE?[0,7,10,16,19,24]:[0,7,10,16,19]; break;
    case 'm7': off=onE?[0,7,10,15,19,24]:[0,7,10,15,19]; break;
    case '9':  return [45+fA,49+fA,55+fA,59+fA,64+fA].map(x=>x>76?x-12:x);
    default: off=[0,7,12];
  }
  return off.map(o=>base+o);
}
function chordLabel(ch){ const n=NOTE_NAMES[ch.root];
  return {P:n+'5',P2:n+'5',maj:n,min:n+'m','7':n+'7',m7:n+'m7','9':n+'9',one:n+' (Ton)',oct:n+' (Okt.)'}[ch.type]||n; }

/* ---------- Echte Gitarren- und Bass-Samples ----------
   gc = E-Gitarre clean (DI), gm = E-Gitarre gedämpft (Palm Mute), bp = E-Bass Plektrum
   Jeder Halbton ist einzeln aufgenommen. */
const SBUF = {gc:{},gm:{},bp:{}};
const INSTP = {};
const USERP = {};
const isAcGtr=tr=>tr&&tr.type==='guitar'&&(tr.gtrSet==='acoustic'||tr.gtrSet==='archtop'||tr.gtrSet==='semi'||tr.gtrSet==='steel');   // 'semi' = Halbakustik: Archtop-Aufnahmen über Clean-Verstärker
const isSemi=tr=>tr&&tr.type==='guitar'&&tr.gtrSet==='semi';   // eigene importierte Klänge als Gitarre/Bass: 'u:<id>' → Pack aus INSTR
function packOf(id){ if(!id) return null; if(id==='semi') id='archtop'; if(INSTP[id]) return INSTP[id]; if(id.startsWith('u:')){ const I=INSTR[id.slice(2)]; if(!I||!I.zones.length) return null; const c=USERP[id]; if(c&&c.src===I) return c.p; const p={name:I.name,zones:I.zones.map(z=>({root:z.root,layers:[[{b:z.b,off:z.off||0}]]}))}; USERP[id]={src:I,p}; return p; } return null; }   // echte Mehrfach-Aufnahmen (z. B. Squier-Bass): Zonen × Stärken × Wechsel-Aufnahmen
const SRANGE = {gc:[35,76],gm:[35,69],bp:[23,60]};
function sampleFor(set,m){
  const [lo,hi]=SRANGE[set]; let sm=clamp(m,lo,hi); let x=SBUF[set][sm];
  for(let d=1;d<8&&!x;d++){ if(SBUF[set][sm+d]){x=SBUF[set][sm+d];sm+=d;} else if(SBUF[set][sm-d]){x=SBUF[set][sm-d];sm-=d;} }
  return x?{x,rate:Math.pow(2,(m-sm)/12)}:null;
}
/* ---------- Verzerrer-Kurven ---------- */
const curveCache=new Map();
function makeCurve(kind,k){
  const key=kind+k.toFixed(2); if(curveCache.has(key)) return curveCache.get(key);
  const n=4096,c=new Float32Array(n);
  for(let i=0;i<n;i++){
    const x=i/(n-1)*2-1; let y;
    if(kind==='fuzz'){ y = x>0 ? Math.tanh(k*x*1.5) : Math.tanh(k*x*0.8)*0.9; y=clamp(y,-0.92,0.95); }
    else if(kind==='hard'){ y = (k*x)/(1+Math.abs(k*x)); y/= (k/(1+k)); }
    else { y = Math.tanh(k*x)/Math.tanh(k); }
    c[i]=y;
  }
  curveCache.set(key,c); return c;
}

/* ---------- Hall-Impulsantworten ---------- */
const REVERBS = {
  raum:  {n:'Kleiner Raum', len:.7,  damp:.35},
  studio:{n:'Studio-Kammer',len:1.3, damp:.3},
  platte:{n:'Hallplatte',  len:1.9, damp:.12},
  halle: {n:'Große Halle', len:3.2, damp:.25},
};
const irCache=new WeakMap();
function makeIR(ac,type){
  let m=irCache.get(ac); if(!m){m=new Map();irCache.set(ac,m);}
  if(m.has(type)) return m.get(type);
  const R=REVERBS[type]||REVERBS.studio, sr=ac.sampleRate, len=Math.floor(sr*R.len);
  const b=ac.createBuffer(2,len,sr);
  for(let ch=0;ch<2;ch++){
    const d=b.getChannelData(ch); let lp=0;
    for(let i=0;i<len;i++){
      const t=i/len, env=Math.pow(1-t,2.2)*Math.exp(-t*3);
      const damp = R.damp + t*0.6;
      lp += (1-Math.min(.95,damp))*((Math.random()*2-1)-lp);
      d[i]= lp*env*(i<sr*0.008? i/(sr*0.008):1);
    }
  }
  m.set(type,b); return b;
}

/* ============================================================
   Drum-Kit laden
   ============================================================ */
const KIT = {};
const EXTRA = {};   // eigene Percussion-Sounds: id -> {name, license, layers:[{b,off,l}], norm, gm}
const INSTR = {};   // eigene Sampler-Instrumente: id -> {name, license, zones:[{root,b,off}]}
function gmForName(n){ n=(n||'').toLowerCase(); if(/rassel|shak|maraca/.test(n)) return 70; if(/tamb|schellen/.test(n)) return 54; if(/clave/.test(n)) return 75; if(/cabasa/.test(n)) return 69; if(/triang/.test(n)) return 81; if(/guiro/.test(n)) return 73; if(/bongo/.test(n)) return 61; if(/conga/.test(n)) return 63; if(/clap|klatsch/.test(n)) return 39; if(/snap|schnipp/.test(n)) return 39; return 76; }
function onset(b){ const d=b.getChannelData(0); let pk=0; for(let i=0;i<Math.min(d.length,22050);i++) pk=Math.max(pk,Math.abs(d[i])); const th=pk*0.04; for(let i=0;i<d.length;i++) if(Math.abs(d[i])>th) return Math.max(0,i/b.sampleRate-0.002); return 0; }
async function loadKit(ac){
  const jobs=[];
  const dec=b64=>ac.decodeAudioData(b64ToAB(b64)).then(b=>({b,off:onset(b)}));
  for(const [set,map] of Object.entries(window.SND)) for(const [m,b64] of Object.entries(map)) jobs.push(dec(b64).then(x=>SBUF[set][+m]=x));
  for(const [k,P] of Object.entries(window.INST_PACKS||{})){ INSTP[k]={name:P.name,zones:P.zones.map(z=>({root:z.root,layers:z.layers.map(L=>new Array(L.length))}))};
    P.zones.forEach((z,zi)=>z.layers.forEach((L,li)=>L.forEach((b64,ri)=>jobs.push(dec(b64).then(x=>INSTP[k].zones[zi].layers[li][ri]=x))))); }
  for(const [k,kit] of Object.entries(window.KITS)){ KIT[k]={}; for(const [id,arr] of Object.entries(kit.data)){ KIT[k][id]=new Array(arr.length); arr.forEach((b64,i)=>jobs.push(dec(b64).then(x=>KIT[k][id][i]=x))); } }
  await Promise.all(jobs);
  KEYS_READY=loadKeysBin(ac);
}

/* ============================================================
   Signalgraph
   ============================================================ */
function bq(ac,type,f,q,g){const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;if(q!=null)b.Q.value=q;if(g!=null)b.gain.value=g;return b;}

function makeAmp(ac){
  // Zweistufiger Röhren-Amp: Tight-Filter -> Vorstufe -> Zwischenfilter -> Endstufe -> Klangregelung -> Box
  const A={};
  A.input=ac.createGain(); A.dry=ac.createGain(); A.wet=ac.createGain(); A.output=ac.createGain();
  A.tight=bq(ac,'highpass',90,.7); A.tightShelf=bq(ac,'lowshelf',450,null,0); A.bite=bq(ac,'peaking',1100,.7,0);
  A.pre=ac.createGain(); A.ws1=ac.createWaveShaper(); A.ws1.oversample='4x';
  A.inter=bq(ac,'lowpass',6500,.5); A.interHp=bq(ac,'highpass',60,.5);
  A.pre2=ac.createGain(); A.ws2=ac.createWaveShaper(); A.ws2.oversample='4x';
  A.bass=bq(ac,'lowshelf',120,null,0); A.mid=bq(ac,'peaking',650,.8,0); A.treb=bq(ac,'highshelf',2800,null,0);
  A.cabHp=bq(ac,'highpass',75,.7); A.cabLow=bq(ac,'peaking',110,1,3); A.cabPres=bq(ac,'peaking',2600,1.2,2);
  A.cabNotch=bq(ac,'peaking',4200,2,-4);
  A.cabLp=bq(ac,'lowpass',5400,.7); A.cabLp2=bq(ac,'lowpass',7500,.5); A.level=ac.createGain();
  A.input.connect(A.dry); A.dry.connect(A.output);
  let n=A.tight; link(A.input,A.tight,true); for(const x of [A.tightShelf,A.bite,A.pre,A.ws1,A.inter,A.interHp,A.pre2,A.ws2,A.bass,A.mid,A.treb,A.cabHp,A.cabLow,A.cabPres,A.cabNotch,A.cabLp,A.cabLp2,A.level,A.wet]){n.connect(x);n=x;}
  A.wet.connect(A.output);
  // Raum-Mikro vor dem Verstärker: zwei frühe Reflexionen, dumpfer – macht den Sound größer und luftiger
  A.rmIn=ac.createGain(); A.level.connect(A.rmIn); A.rmLp=bq(ac,'lowpass',3800,.6); A.rmHp=bq(ac,'highpass',140,.6); A.rmIn.connect(A.rmHp); A.rmHp.connect(A.rmLp);
  A.rmD1=ac.createDelay(0.1); A.rmD1.delayTime.value=0.0113; A.rmD2=ac.createDelay(0.1); A.rmD2.delayTime.value=0.0237; A.rmG=ac.createGain(); A.rmG.gain.value=0;
  A.rmD2g=ac.createGain(); A.rmD2g.gain.value=0.65; A.rmLp.connect(A.rmD1); A.rmLp.connect(A.rmD2); A.rmD2.connect(A.rmD2g); A.rmD1.connect(A.rmG); A.rmD2g.connect(A.rmG); A.rmG.connect(A.output);
  return A;
}
/* s1/s2: Kurven der zwei Stufen, pre: Grund-Verstärkung, span: Regelbereich Gain (dB),
   tight: Tiefen vor der Zerre absenken (dB) – macht High-Gain straff statt matschig, bite: Mittenschub vor der Zerre */
const AMP_TYPES = {
  clean: {n:'Clean',     s1:['soft',1.3], s2:null,         pre:0,  span:14, hp:70,  tight:0,   bite:0, lvl:12, gc:2},
  crunch:{n:'Crunch',    s1:['soft',2.4], s2:['soft',1.3], pre:6,  span:20, hp:100, tight:-3,  bite:2, lvl:-2.3, gc:9},
  lead:  {n:'Rock/Lead', s1:['soft',2.6], s2:['soft',2.2], pre:10, span:22, hp:120, tight:-6,  bite:4, lvl:-10.75, gc:4},
  metal: {n:'Metal (High Gain)',s1:['soft',3],s2:['hard',3.5],pre:14,span:22, hp:110, tight:-8, bite:7, lvl:-12.8, gc:3},
  fuzz:  {n:'Fuzz',      s1:['fuzz',4],   s2:['soft',1.5], pre:12, span:24, hp:40,  tight:0,   bite:-2,lvl:-12.8, gc:3},
  bass:  {n:'Bass-Amp',  s1:['soft',2.4], s2:null,         pre:3,  span:28, hp:35,  tight:0,   bite:2, lvl:-13, gc:4},
};
const CABS = {
  combo:{n:'Combo 1×12', lp:4700, low:135, lowG:2, pres:2.2},
  '2x12':{n:'Box 2×12', lp:5200, low:120, lowG:3, pres:2.6},
  '4x12':{n:'Box 4×12', lp:5400, low:100, lowG:4.5,pres:3.2},
  bass:{n:'Bass-Box 8×10',lp:4500,low:75, lowG:2, pres:3.5},
  di:{n:'Ohne Box (DI)', lp:12000,low:100,lowG:0, pres:0},
};
const LINEAR=new Float32Array([-1,1]);
// Abgeschaltete Zweige wirklich abklemmen – sonst rechnet der Browser sie (4-fach überabgetastet) trotzdem mit
function link(a,b,on){ const k='_l'+(b._lid||(b._lid=Math.random().toString(36).slice(2))); if(on&&!a[k]){ a.connect(b); a[k]=1; } else if(!on&&a[k]){ try{ a.disconnect(b); }catch(e){} a[k]=0; } }
function setAmp(ac,A,amp){
  A.wet.gain.value = amp.on?1:0; A.dry.gain.value = amp.on?0:1; link(A.input,A.tight,!!amp.on);
  if(!amp.on){ if(A.rmG) A.rmG.gain.value=0; return; }
  const T=AMP_TYPES[amp.type]||AMP_TYPES.crunch, C=CABS[amp.cab]||CABS['4x12'];
  const g=amp.gain;
  A.tight.frequency.value=T.hp; A.tightShelf.gain.value=T.tight*(0.5+g*0.5); A.bite.gain.value=T.bite*(0.4+g*0.6);
  if(T.s2){ const d=T.pre+g*T.span; A.pre.gain.value=dbToGain(d*0.6); A.pre2.gain.value=dbToGain(d*0.4); A.ws2.curve=makeCurve(T.s2[0],T.s2[1]); }
  else { A.pre.gain.value=dbToGain(T.pre+g*T.span); A.pre2.gain.value=1; A.ws2.curve=LINEAR; }
  A.ws1.curve=makeCurve(T.s1[0],T.s1[1]);
  A.inter.frequency.value = amp.type==='metal'?5500:6500;
  A.bass.gain.value=(amp.bass-.5)*22;
  A.mid.gain.value=(amp.mid-.5)*20;
  A.treb.gain.value=(amp.treble-.5)*20;
  A.cabLp.frequency.value=C.lp; A.cabLp2.frequency.value=C.lp*1.4;
  A.cabLow.frequency.value=C.low; A.cabLow.gain.value=C.lowG;
  A.cabPres.gain.value=C.pres; A.cabNotch.gain.value= amp.cab==='di'?0:-4;
  A.cabHp.frequency.value = amp.cab==='bass'?35:75;
  A.level.gain.value=dbToGain(T.lvl-g*T.gc)*(amp.level??1);   // mehr Gain = leiser nachregeln, damit alle Amps gleich laut sind
  // Mikrofon-Position an der Box: Mitte = hell und bissig, Rand = weicher und wärmer
  const mic=amp.mic||'mitte';
  if(mic==='rand'){ A.cabPres.gain.value=C.pres-3; A.cabLp.frequency.value=C.lp*0.78; A.cabLow.gain.value=C.lowG+1.2; }
  else if(mic==='mix'){ A.cabPres.gain.value=C.pres-1.2; A.cabLp.frequency.value=C.lp*0.9; A.cabLow.gain.value=C.lowG+0.6; }
  else { A.cabPres.gain.value=C.pres+1; A.cabLp.frequency.value=C.lp*1.06; }
  A.rmG.gain.value=(amp.room||0)*0.9; A.wet.gain.value=1-(amp.room||0)*0.25;
}

const MATCH_F=[40,85,170,340,680,1350,2700,5400,10800];
let _scc=null;
function softClipCurve(){ if(_scc) return _scc; const n=8192,c=new Float32Array(n); for(let i=0;i<n;i++){ const x=i/(n-1)*2-1, a=Math.abs(x); c[i]=Math.sign(x)*(a<0.8?a:0.8+0.2*Math.tanh((a-0.8)/0.2)); } return _scc=c; }
function buildGraph(ac, dest, opt={}){
  const G={ac, tracks:{}, voices:{}, sources:[], keep:[], opt};
  G.mix=ac.createGain();
  G.mLow=bq(ac,'lowshelf',100,null,0); G.mHigh=bq(ac,'highshelf',8000,null,0);
  G.glue=ac.createDynamicsCompressor(); G.glueMk=ac.createGain();
  G.limPre=ac.createGain(); G.lim=ac.createDynamicsCompressor();
  G.lim.threshold.value=-1.5; G.lim.ratio.value=20; G.lim.knee.value=0; G.lim.attack.value=0.002; G.lim.release.value=0.06;
  G.out=ac.createGain(); G.an=ac.createAnalyser(); G.an.fftSize=2048;
  G.clip=ac.createWaveShaper(); G.clip.curve=softClipCurve(); G.clip.oversample='4x';
  G.match=MATCH_F.map(f=>bq(ac,'peaking',f,1.1,0));
  if(opt.raw){ G.mix.connect(G.out); }
  else { let n=G.mix; for(const x of [G.mLow,G.mHigh,...G.match,G.glue,G.glueMk,G.limPre,G.lim,G.clip,G.out]){n.connect(x);n=x;} }
  G.aM=ac.createGain(); G.abG=ac.createGain(); G.out.connect(G.aM); G.aM.connect(G.abG); G.abG.connect(G.an); G.abG.connect(dest);
  G.kHs=bq(ac,'highshelf',1500,null,4); G.kHp=bq(ac,'highpass',38,.5); G.kAn=ac.createAnalyser(); G.kAn.fftSize=4096; G.out.connect(G.kHs); G.kHs.connect(G.kHp); G.kHp.connect(G.kAn);
  G.revIn=ac.createGain(); G.conv=ac.createConvolver(); G.revRet=ac.createGain();
  G.revIn.connect(G.conv); G.conv.connect(G.revRet); G.revRet.connect(G.mix);
  G.dlyIn=ac.createGain(); G.dly=ac.createDelay(2); G.dlyF=bq(ac,'lowpass',3200,.5); G.dlyFb=ac.createGain(); G.dlyRet=ac.createGain();
  G.dlyIn.connect(G.dly); G.dly.connect(G.dlyF); G.dlyF.connect(G.dlyFb); G.dlyFb.connect(G.dly); G.dlyF.connect(G.dlyRet); G.dlyRet.connect(G.mix);
  applyMaster(G);
  G.groups={}; for(const g of (S.groups||[])){ const x={in:ac.createGain(),an:ac.createAnalyser()}; x.an.fftSize=1024; x.in.connect(G.mix); x.in.connect(x.an); G.groups[g.id]=x; }
  applyGroups(G);
  for(const tr of S.tracks) buildTrack(G,tr);
  return G;
}
function applyGroups(G){ if(!G.groups) return; const anySolo=(S.groups||[]).some(g=>g.solo);
  for(const g of (S.groups||[])){ const x=G.groups[g.id]; if(x) x.in.gain.setTargetAtTime(g.mute||(anySolo&&!g.solo)?0:(g.vol??1),G.ac.currentTime,0.01); } }
function applyMaster(G){
  const M=S.master, ac=G.ac;
  G.mLow.gain.value=M.low; G.mHigh.gain.value=M.high;
  G.match.forEach((b,i)=>b.gain.value=(M.match&&M.match[i])||0);
  G.glue.threshold.value=-4-M.glue*20; G.glue.ratio.value=1.5+M.glue*2.5; G.glue.knee.value=8;
  G.glue.attack.value=0.03; G.glue.release.value=0.3; G.glueMk.gain.value=dbToGain(M.glue*3);
  G.limPre.gain.value=dbToGain(-3.5+M.loud*9);
  G.out.gain.value= G.opt.raw ? 1 : dbToGain(-0.5);
  G.mix.gain.value= G.opt.raw ? 1 : dbToGain(-7);   // Headroom: Summe nicht schon vor dem Master übersteuern
  const ir=makeIR(ac,M.revType); if(G.conv.buffer!==ir) G.conv.buffer=ir;
  G.revRet.gain.value=0.9;
  const beat=60/S.bpm, map={'1/4':1,'1/8':.5,'1/8.':.75,'1/16':.25,'1/4.':1.5};
  G.dly.delayTime.value=clamp(beat*(map[M.dlyTime]||.75),0.02,1.99);
  G.dlyFb.gain.value=M.dlyFb;
  applyGroups(G);
  if(G.aM&&!(typeof Live!=='undefined'&&Live.playing&&Live.G===G)) G.aM.gain.value=(S.mauto&&S.mauto.vol&&S.mauto.vol.length)?autoVal(S.mauto.vol,timeToBar(S.pos||0),1):1;
}

function buildTrack(G,tr){
  const ac=G.ac, N={};
  N.in1=ac.createGain(); N.in2=ac.createGain();
  N.amp1=makeAmp(ac); N.amp2=makeAmp(ac);
  N.in1.connect(N.amp1.input); N.in2.connect(N.amp2.input);
  N.p1=ac.createStereoPanner(); N.p2=ac.createStereoPanner();
  N.amp1.output.connect(N.p1); N.amp2.output.connect(N.p2);
  N.hpf=bq(ac,'highpass',20,.7); N.hpf2=bq(ac,'highpass',20,.7); N.low=bq(ac,'lowshelf',120,null,0); N.mid=bq(ac,'peaking',1000,.9,0);
  N.high=bq(ac,'highshelf',5000,null,0); N.lpf=bq(ac,'lowpass',20000,.7);
  N.comp=ac.createDynamicsCompressor(); N.mk=ac.createGain();
  N.dDry=ac.createGain(); N.dWet=ac.createGain(); N.ws=ac.createWaveShaper(); N.ws.oversample='4x'; N.dTone=bq(ac,'lowpass',6000,.6);
  N.fader=ac.createGain(); N.pan=ac.createStereoPanner(); N.an=ac.createAnalyser(); N.an.fftSize=1024;
  N.sR=ac.createGain(); N.sD=ac.createGain();
  N.tc=ac.createDynamicsCompressor(); N.tcMk=ac.createGain(); N.tc.connect(N.tcMk); N.tcMk.connect(N.hpf);
  N.p1.connect(N.tc); N.p2.connect(N.tc);
  let n=N.hpf; for(const x of [N.hpf2,N.low,N.mid,N.high,N.lpf,N.comp,N.mk]){n.connect(x);n=x;}
  N.sum=ac.createGain();
  N.mk.connect(N.dDry); N.dDry.connect(N.sum);
  link(N.mk,N.ws,true); N.ws.connect(N.dTone); N.dTone.connect(N.dWet); N.dWet.connect(N.sum);
  // Biss: paralleler Exciter – Präsenzbereich hart komprimiert und angezerrt dazugemischt (macht leisen Gesang aggressiv)
  N.bHp=bq(ac,'highpass',1600,.7); N.bCo=ac.createDynamicsCompressor(); N.bCo.threshold.value=-42; N.bCo.ratio.value=16; N.bCo.attack.value=0.001; N.bCo.release.value=0.08; N.bCo.knee.value=2;
  N.bWs=ac.createWaveShaper(); N.bWs.oversample='4x'; N.bWs.curve=makeCurve('soft',6); N.bLp=bq(ac,'lowpass',9000,.7); N.bG=ac.createGain(); N.bG.gain.value=0;
  link(N.mk,N.bHp,true); N.bHp.connect(N.bCo); N.bCo.connect(N.bWs); N.bWs.connect(N.bLp); N.bLp.connect(N.bG); N.bG.connect(N.sum);
  N.aV=ac.createGain(); N.aF=bq(ac,'lowpass',20000,.6); N.aV.connect(N.aF); N.aF.connect(N.fader);
  buildDeesser(ac,N); buildMod(ac,N); (G.keep||(G.keep=[])).push(N.mod.lfo,N.mod.lfo2);
  N.fader.connect(N.pan); N.pan.connect((tr.group&&G.groups&&G.groups[tr.group])?G.groups[tr.group].in:G.mix); N.pan.connect(N.an);
  N.sRhp=bq(ac,'highpass',tr.type==='drums'?320:tr.type==='bass'?250:140,.6); N.fader.connect(N.sRhp); N.sRhp.connect(N.sR); N.sR.connect(G.revIn); N.fader.connect(N.sD); N.sD.connect(G.dlyIn);
  if(tr.type==='drums'){
    N.grp={};
    N.kickLow=bq(ac,'peaking',85,.8,0); N.kickClick=bq(ac,'peaking',3800,1.2,0); N.kickBox=bq(ac,'peaking',380,1.4,-3);
    N.snBody=bq(ac,'peaking',210,1.1,0); N.snCrack=bq(ac,'peaking',5000,.9,0);
    for(const g of ['kick','snare','toms','hats','cym','perc']){ N.grp[g]=ac.createGain(); }
    N.kickHp=bq(ac,'highpass',42,.8); N.grp.kick.connect(N.kickHp); N.kickHp.connect(N.kickLow); N.kickLow.connect(N.kickBox); N.kickBox.connect(N.kickClick); N.kickClick.connect(N.in1);
    N.grp.snare.connect(N.snBody); N.snBody.connect(N.snCrack); N.snCrack.connect(N.in1);
    N.pc=ac.createDynamicsCompressor(); N.pc.threshold.value=-38; N.pc.ratio.value=12; N.pc.attack.value=0.004; N.pc.release.value=0.12; N.pc.knee.value=3;
    N.pcLow=bq(ac,'lowshelf',90,null,3); N.pg=ac.createGain(); N.kickClick.connect(N.pc); N.snCrack.connect(N.pc); N.grp.toms.connect(N.pc); N.pc.connect(N.pcLow); N.pcLow.connect(N.pg); N.pg.connect(N.hpf);   // nur Trommeln, nicht Becken -> Hi-Hat pumpt nicht
    for(const g of ['toms','hats','cym','perc']) N.grp[g].connect(N.in1);
    N.ohG=ac.createGain(); N.roomG=ac.createGain(); N.roomHp=bq(ac,'highpass',60,.7); N.ohG.connect(N.in1); N.roomG.connect(N.roomHp); N.roomHp.connect(N.in1);
  }
  G.tracks[tr.id]=N;
  applyTrack(G,tr);
}

/* ---------- De-Esser: Zisch-Laute (s, sch, z) gezielt leiser – Frequenzweiche + Kompressor nur oben ---------- */
function buildDeesser(ac,N){ const f=6200;
  N.dsL1=bq(ac,'lowpass',f,.7071); N.dsL2=bq(ac,'lowpass',f,.7071); N.dsH1=bq(ac,'highpass',f,.7071); N.dsH2=bq(ac,'highpass',f,.7071);
  N.dsC=ac.createDynamicsCompressor(); N.dsC.attack.value=0.001; N.dsC.release.value=0.05; N.dsC.knee.value=3; N.dsOut=ac.createGain();
  N.sum.connect(N.dsL1); N.dsL1.connect(N.dsL2); N.dsL2.connect(N.dsOut);
  N.sum.connect(N.dsH1); N.dsH1.connect(N.dsH2); N.dsH2.connect(N.dsC); N.dsC.connect(N.dsOut); }
/* ---------- Modulation: Chorus, Phaser, Tremolo, Wah, Vibrato ---------- */
// Alten Audio-Graphen wirklich abschalten: dauerlaufende LFOs stoppen, sonst rechnen alte Graphen ewig weiter
// (bei jedem Loop-Durchlauf kam einer dazu → Prozessor überlastet, Ton wurde langsam und kaputt)
function disposeGraph(G){ if(!G||G.disposed) return; G.disposed=true;
  for(const o of G.keep||[]){ try{ o.stop(); }catch(e){} try{ o.disconnect(); }catch(e){} }
  for(const N of Object.values(G.tracks||{})){ try{ N.fader&&N.fader.disconnect(); }catch(e){} }
  try{ G.out&&G.out.disconnect(); }catch(e){} G.keep=[]; }
function buildMod(ac,N){ const M=N.mod={};
  M.dry=ac.createGain(); M.wet=ac.createGain(); N.dsOut.connect(M.dry); M.dry.connect(N.aV); M.wet.connect(N.aV);
  M.lfo=ac.createOscillator(); M.lfo.type='sine'; M.lfo2=ac.createOscillator(); M.lfo2.type='sine';
  // Chorus / Vibrato: zwei modulierte Verzögerungen, links/rechts
  M.chIn=ac.createGain(); N.dsOut.connect(M.chIn); M.chD1=ac.createDelay(0.1); M.chD2=ac.createDelay(0.1); M.chDep=ac.createGain(); M.chDep2=ac.createGain();
  M.lfo.connect(M.chDep); M.chDep.connect(M.chD1.delayTime); M.lfo2.connect(M.chDep2); M.chDep2.connect(M.chD2.delayTime);
  M.chP1=ac.createStereoPanner(); M.chP2=ac.createStereoPanner(); M.chP1.pan.value=-.6; M.chP2.pan.value=.6; M.chG=ac.createGain();
  M.chIn.connect(M.chD1); M.chIn.connect(M.chD2); M.chD1.connect(M.chP1); M.chD2.connect(M.chP2); M.chP1.connect(M.chG); M.chP2.connect(M.chG); M.chG.connect(M.wet);
  // Phaser: vier Allpässe mit LFO und Rückkopplung
  M.phIn=ac.createGain(); N.dsOut.connect(M.phIn); M.ph=[0,1,2,3].map(()=>bq(ac,'allpass',800,.6)); M.phDep=ac.createGain(); M.phFb=ac.createGain(); M.phG=ac.createGain();
  let n=M.phIn; for(const a of M.ph){ n.connect(a); n=a; M.lfo.connect(M.phDep); M.phDep.connect(a.frequency); } n.connect(M.phFb); M.phFbD=ac.createDelay(0.01); M.phFbD.delayTime.value=0.0006; M.phFb.connect(M.phFbD); M.phFbD.connect(M.phIn); n.connect(M.phG); M.phG.connect(M.wet);
  // Tremolo: Lautstärke pulsiert
  M.trIn=ac.createGain(); N.dsOut.connect(M.trIn); M.trAmp=ac.createGain(); M.trDep=ac.createGain(); M.lfo.connect(M.trDep); M.trDep.connect(M.trAmp.gain); M.trIn.connect(M.trAmp); M.trG=ac.createGain(); M.trAmp.connect(M.trG); M.trG.connect(M.wet);
  // Wah: wandernder Resonanzfilter
  M.wIn=ac.createGain(); N.dsOut.connect(M.wIn); M.wF=bq(ac,'bandpass',900,4); M.wDep=ac.createGain(); M.lfo.connect(M.wDep); M.wDep.connect(M.wF.frequency); M.wMk=ac.createGain(); M.wIn.connect(M.wF); M.wF.connect(M.wMk); M.wG=ac.createGain(); M.wMk.connect(M.wG); M.wG.connect(M.wet);
  for(const g of [M.chG,M.phG,M.trG,M.wG]) g.gain.value=0;
  M.lfo.start(); M.lfo2.start(); }
const MOD_RATE={'2':2,'1':1,'1/2':.5,'1/4':.25,'1/8':.125,'1/16':.0625};   // in Takten
function applyMod(ac,N,f){ const M=N.mod; if(!M) return; const m=f.mod||{type:'off'}, t=m.type||'off', dep=m.depth??.5, mix=t==='off'?0:(m.mix??.5);
  const bar=60/S.bpm*4, hz=t==='chorus'||t==='vibrato'?(0.25+ (m.speed??.3)*3):1/(bar*(MOD_RATE[m.rate||'1/8']||.125));
  M.lfo.frequency.value=hz; M.lfo2.frequency.value=hz*1.13;
  for(const g of [M.chG,M.phG,M.trG,M.wG]) g.gain.value=0;
  M.dry.gain.value= t==='off'?1: t==='tremolo'||t==='wah'||t==='vibrato'?1-mix: 1-mix*0.5;
  M.wet.gain.value= t==='off'?0: mix;
  if(t==='chorus'||t==='vibrato'){ M.chG.gain.value=t==='vibrato'?1:0.8; M.chD1.delayTime.value=t==='vibrato'?0.006:0.018; M.chD2.delayTime.value=t==='vibrato'?0.006:0.024; M.chDep.gain.value=dep*(t==='vibrato'?0.003:0.005); M.chDep2.gain.value=dep*(t==='vibrato'?0.003:0.005); M.chP1.pan.value=t==='vibrato'?0:-.6; M.chP2.pan.value=t==='vibrato'?0:.6; }
  if(t==='phaser'){ M.phG.gain.value=1; for(const a of M.ph) a.frequency.value=900; M.phDep.gain.value=200+dep*700; M.phFb.gain.value=0.15+dep*0.45; } else M.phFb.gain.value=0;
  if(t==='tremolo'){ M.trG.gain.value=1; M.trAmp.gain.value=1-dep*0.5; M.trDep.gain.value=dep*0.5; }
  if(t==='wah'){ M.wG.gain.value=1; M.wF.frequency.value=350+(m.pos??.5)*1500; M.wDep.gain.value=dep*700; M.wMk.gain.value=2.2; } }
function applyDeesser(N,f){ if(!N.dsC) return; const a=f.deess||0; N.dsC.threshold.value=a?-8-a*34:0; N.dsC.ratio.value=a?2+a*14:1; }
function audible(tr){ const anySolo=S.tracks.some(t=>t.solo); return !tr.mute && (!anySolo||tr.solo); }
function applyTrack(G,tr){
  const N=G.tracks[tr.id]; if(!N) return; const ac=G.ac, f=tr.fx, now=ac.currentTime;
  setAmp(ac,N.amp1,f.amp); setAmp(ac,N.amp2,f.amp);
  const dbl = tr.type==='guitar' && f.double>0;
  N.p1.pan.value = dbl ? -f.double : 0; N.p2.pan.value = dbl ? f.double : 0;
  const pol=f.pol?-1:1;   // Phase drehen (Polarität) – wichtig bei mehreren Mikros am selben Instrument
  N.in1.gain.value = (dbl ? 0.8 : 1)*pol; N.in2.gain.value = 0.8*pol;
  { const c=tr.type==='guitar'?(tr.carpet||0):0;   // Teppich: schnelle Kompression glättet die Anschläge
    N.tc.threshold.value=c?-8-c*28:0; N.tc.ratio.value=c?1+c*11:1; N.tc.attack.value=0.0005; N.tc.release.value=0.07; N.tc.knee.value=4; N.tcMk.gain.value=dbToGain(c*13); }
  N.hpf.frequency.value=f.hpf; N.hpf2.frequency.value=f.hpf; N.low.gain.value=f.low; N.mid.frequency.value=f.midF; N.mid.gain.value=f.mid;
  N.high.gain.value=f.high; N.lpf.frequency.value=f.lpf;
  N.comp.threshold.value=-f.comp*30; N.comp.ratio.value=1+f.comp*7; N.comp.knee.value=6;
  N.comp.attack.value= tr.type==='drums'?0.012:0.006; N.comp.release.value=0.16; N.mk.gain.value=dbToGain(f.comp*10);
  link(N.mk,N.ws,f.drive>0); N.ws.curve=makeCurve('soft',1+f.drive*12); N.dWet.gain.value=f.drive*0.7; N.dDry.gain.value=1-f.drive*0.45;
  N.bG.gain.value=(f.bite||0)*0.55; link(N.mk,N.bHp,(f.bite||0)>0);
  applyDeesser(N,f); applyMod(G.ac,N,f);
  const vol = (G.opt.solo!=null) ? (G.opt.solo===tr.id ? tr.vol : 0) : (audible(tr)?tr.vol:0);
  N.fader.gain.setTargetAtTime(vol, now, 0.012);
  const au=tr.auto||{}, idle=!(G.opt&&G.opt.offline)&&!(typeof Live!=='undefined'&&Live.playing&&Live.G===G), pb=idle?timeToBar(S.pos||0):0, has=k=>au[k]&&au[k].length;
  if(!has('pan')) N.pan.pan.value=tr.pan; else if(idle) N.pan.pan.value=autoVal(au.pan,pb,0);
  if(!has('rev')) N.sR.gain.value=f.rev; else if(idle) N.sR.gain.value=autoVal(au.rev,pb,0); N.sD.gain.value=f.dly;
  if(idle){ N.aV.gain.value=has('vol')?autoVal(au.vol,pb,1):1; N.aF.frequency.value=has('lpf')?autoHz(autoVal(au.lpf,pb,1)):20000; }
  if(N.grp){
    const k=tr.kit;
    N.grp.kick.gain.value=k.kickVol; N.grp.snare.gain.value=k.snareVol; N.grp.toms.gain.value=k.tomsVol;
    N.grp.hats.gain.value=k.hatsVol; N.grp.cym.gain.value=k.cymVol; N.grp.perc.gain.value=k.percVol??1;
    N.kickLow.gain.value=k.kickPunch; N.kickClick.gain.value=k.kickClick; N.kickBox.gain.value= -2-k.kickClick*0.3;
    N.snBody.gain.value=k.snareBody; N.snCrack.gain.value=k.snareCrack;
    if(N.pg) N.pg.gain.value=(k.fat??0.3)*2.2;
    if(N.ohG){ N.ohG.gain.value=k.micOH??.7; N.roomG.gain.value=k.micRoom??.45; }
  }
}

/* ============================================================
   Klangerzeugung
   ============================================================ */
function cutVoices(list,time,tc){
  for(const v of list){ try{ v.g.gain.cancelScheduledValues(time); v.g.gain.setTargetAtTime(0,time,tc); v.src.stop(time+tc*10);}catch(e){} }
  list.length=0;
}
function playDrum(G,tr,id,vel,time,open){
  const ac=G.ac, N=G.tracks[tr.id]; if(!N) return;
  // Hi-Hat-Öffnung pro Schlag (0 = zu & knackig … 100 = ganz offen), wie das Hi-Hat-Pedal am echten Set
  let hhDecay=null; if(open!=null&&(id==='hhc'||id==='hhs'||id==='hho')){ id=open<15?'hhc':open<72?'hhs':'hho'; hhDecay=open<15?null:open<40?0.05+(open-15)/25*0.09:open<72?0.16+(open-40)/32*0.38:null; }
  const k=tr.kit, set0=KIT[k.set]?k.set:'virt', ov=k.srcSet&&k.srcSet[id], set=ov&&KIT[ov]&&KIT[ov][id]&&KIT[ov][id][0]?ov:set0, K=window.KITS[set];   // einzelne Trommeln aus einem anderen Kit möglich
  let layers, norm, tune=0, row;
  if(id.startsWith('x_')){ const X=EXTRA[id.slice(2)]; if(!X||!X.layers.length) return; layers=X.layers; norm=X.norm; row={g:'perc',pan:X.pan||0}; }
  else { layers=KIT[set][id]; norm=K.norm[id]||1; tune=(K.tune&&K.tune[id])||0; row=DRUM_MAP[id];
    if((!layers||!layers[0])&&id==='crash2'&&KIT[set].crash&&KIT[set].crash[0]){ layers=KIT[set].crash; norm=K.norm.crash||1; tune=1.5; }   // kein eigenes rechtes Crash: das linke, etwas höher gestimmt
    if(!layers||!layers[0]){ layers=KIT.virt[id]||(id==='crash2'?KIT.virt.crash:null); norm=window.KITS.virt.norm[id]||window.KITS.virt.norm.crash||1; tune=id==='crash2'&&!KIT.virt[id]?1.5:0; if(!layers||!layers[0]) return; } }
  const n=layers.length;
  let li=clamp(Math.round((vel/127)*(n-1)+rnd(0.45)),0,n-1), comp=1;
  if(K&&K.natural&&!id.startsWith('x_')&&layers[0].l!=null){ // echte Dynamik: Aufnahme passend zur Lautstärke wählen
    const top=layers[n-1].l, want=top-(1-vel/127)*24+rnd(1.2);
    // alle Aufnahmen in der Nähe der gewünschten Stärke sind Kandidaten – zufällig, aber nie eine der letzten beiden (kein A-B-A-B-Muster)
    const lk2=tr.id+'#lh'+id, hist=G.voices[lk2]||[]; const cand=[...layers.keys()].sort((a,b)=>Math.abs(layers[a].l-want)-Math.abs(layers[b].l-want)).slice(0,Math.min(n,4));
    const ok=cand.filter(i=>!hist.includes(i)&&Math.abs(layers[i].l-want)<6); li=ok.length?ok[Math.floor(Math.random()*ok.length)]:cand.find(i=>i!==hist[0])??cand[0];
    G.voices[lk2]=[li,...hist].slice(0,2); comp=Math.pow(10,(want-layers[li].l)/20*0.6); }   // Lautstärke teilweise angleichen
  const lk=tr.id+'#li'+id;
  if(!(K&&K.natural)&&n>1&&G.voices[lk]===li) li = li===n-1 ? li-1 : (li===0 ? 1 : li+(Math.random()<.5?-1:1));
  G.voices[lk]=li;
  const x=layers[li];
  const src=ac.createBufferSource(); src.buffer=x.b;
  const pitch = tune + (row.g==='kick'?k.kickPitch : row.g==='snare'?k.snarePitch : row.g==='toms'?k.tomsPitch+(id==='tomf'?(k.floorPitch||0):(k.tom1Pitch||0)) : row.g==='cym'?(k.cymPitch||0) : 0);
  src.playbackRate.value=Math.pow(2,pitch/12)*(1+rnd(row.g==='hats'||row.g==='cym'?0.012:0.004));
  const nat=K&&K.natural&&!id.startsWith('x_');
  const g=ac.createGain(); const gv=norm*(nat?(0.88+0.12*vel/127):(0.62+0.38*vel/127))*0.8*(1+rnd(0.06))*(x.oh||x.room?(k.micClose??1):1)*clamp(comp,.7,1.4);
  g.gain.setValueAtTime(gv,time);
  const p=ac.createStereoPanner(); p.pan.value=row.pan*(k.width??1);
  if(id==='tomf'&&k.floorPunch>0){ const ls=bq(ac,'lowshelf',110,.7); ls.gain.value=k.floorPunch; const pk=bq(ac,'peaking',3500,1.2); pk.gain.value=k.floorPunch*.35; src.connect(g); g.connect(ls); ls.connect(pk); pk.connect(p); }   // Standtom mit mehr Bums: Bauch + Anschlag
  else { src.connect(g); g.connect(p); }
  p.connect(N.grp[row.g]);
  const extra=[];   // Overhead- und Raum-Mikro derselben Aufnahme (zeitgleich, gleiche Tonhöhe)
  for(const [buf,dest] of [[x.oh,N.ohG],[x.room,N.roomG]]){ if(!buf||!dest) continue; const s2=ac.createBufferSource(); s2.buffer=buf; s2.playbackRate.value=src.playbackRate.value;
    const kr=row.g==='kick'?(dest===N.roomG?(k.kickRoom??.3):Math.min(1,(k.kickRoom??.3)*1.7)):1;
    const g2=ac.createGain(); g2.gain.setValueAtTime(norm*(nat?(0.88+0.12*vel/127):1)*0.8*kr,time); s2.connect(g2); g2.connect(dest); s2.start(time,x.off); extra.push({src:s2,g:g2}); }
  if(k.tight>0 && (row.g==='kick'||row.g==='snare'||row.g==='toms')){
    const hold=0.05+(1-k.tight)*0.45;
    g.gain.setValueAtTime(gv,time+hold); g.gain.setTargetAtTime(0,time+hold,0.025+(1-k.tight)*0.08);
    for(const e of extra){ const v=e.g.gain.value; e.g.gain.setValueAtTime(v,time+hold); e.g.gain.setTargetAtTime(0,time+hold,0.03+(1-k.tight)*0.1); }
  }
  if(hhDecay){ hhDecay*=0.8+Math.random()*0.4; g.gain.setTargetAtTime(0,time+0.012,hhDecay); for(const e of extra) e.g.gain.setTargetAtTime(0,time+0.012,hhDecay*1.3); }   // jeder Schlag schließt das Pedal etwas anders
  src.start(time,x.off);
  const hk=tr.id+'#hh'; G.voices[hk]=G.voices[hk]||[];
  // Nachklingen: wie weit der alte Hi-Hat-Klang unter dem neuen weiterrauscht (Teppich)
  const ring=Math.max(k.hhRing||0,open!=null&&open>60?(open-60)/40*.7:0);
  if(row&&row.g==='hats'&&id!=='hhp'&&(id!=='hhc'||open!=null)){ cutVoices(G.voices[hk],time,0.03+ring*0.5); G.voices[hk].push({src,g},...extra); return; }
  // Hi-Hat ist EIN Becken: neuer Schlag regt es neu an (alter Klang blendet weich aus), geschlossen/Pedal würgt ab
  if(id==='hhc'||id==='hhp') cutVoices(G.voices[hk],time,0.02);
  if(id==='hho'||id==='hhs'){ cutVoices(G.voices[hk],time,0.045); G.voices[hk].push({src,g},...extra); }
}
/* Echte Mehrfach-Aufnahmen: nächste Zone, passende Stärke, abwechselnde Aufnahme */
function sampleForPack(P,m,vel,G,key,str){
  // nächste Zonen suchen; bei Tonwiederholung auch eine Nachbar-Zone (bis 2 Halbtöne weg, umgestimmt) – „virtuelle Wechsel-Aufnahmen“,
  // damit zwei gleiche Töne hintereinander nicht wie ein Maschinengewehr klingen
  const zs=P.zones.slice().sort((a,b)=>Math.abs(a.root-m)-Math.abs(b.root-m));
  let z=zs[0]; const L0=z.layers.length;
  let li=clamp(Math.round((vel/127)*(L0-0.6)+rnd(0.35)-0.2),0,L0-1);
  const mk=key+'#m'+m, last=G?G.voices[mk]:null;
  const opts=[]; for(const zz of (P.strs&&str!=null?[z]:zs.slice(0,3))) if(Math.abs(zz.root-m)<=3||zz===z){ const Lz=zz.layers.length, l=Math.min(li,Lz-1); zz.layers[l].forEach((_,ri)=>opts.push({z:zz,l,ri})); if(Lz>1){ const l2=clamp(l+(Math.random()<.5?-1:1),0,Lz-1); if(l2!==l) zz.layers[l2].forEach((_,ri)=>opts.push({z:zz,l:l2,ri,alt:1})); } }
  if(P.strs&&str!=null){ const sOf=o=>o.z.layers[o.l][o.ri]?.s??-9;
    const want=opts.filter(o=>o.z===z).map(sOf).reduce((b,si)=>Math.abs(si-str)<Math.abs(b-str)?si:b,-99);
    const f=opts.filter(o=>sOf(o)===want&&(o.z===z)); if(f.length) opts.splice(0,opts.length,...f); }   // die richtige Saite für diesen Ton
  let pick=opts[0]; const sig=o=>o.z.root*1000+o.l*10+o.ri;
  if(opts.length>1){ const prim=opts.filter(o=>o.z===z&&!o.alt&&sig(o)!==last); const fresh=opts.filter(o=>sig(o)!==last);
    pick = prim.length ? prim[Math.floor(Math.random()*prim.length)] : fresh.length ? fresh.filter(o=>!o.alt)[0]||fresh[0] : opts[0]; }
  if(G) G.voices[mk]=sig(pick);
  const x=pick.z.layers[pick.l][pick.ri]; if(!x) return null;
  return {x,rate:Math.pow(2,(m-pick.z.root)/12)*Math.pow(2,rnd(4)/1200),gv:pick.alt?(pick.l<li?1.12:0.9):1}; }   // kleine Stimmungs-Schwankung wie eine echte Saite
function playNote(ac,set,m,time,gain,dest,env,att,skip){ // env: Länge (s) für kurze Töne · skip: Anschlag überspringen (s)
  time=Math.max(0,time);
  const s=typeof set==='string'?sampleFor(set,m):sampleForPack(set.P,m,set.vel,set.G,set.key,set.str); if(!s) return null;
  if(set&&set.lp){ const lp=bq(ac,'lowpass',set.lp*(typeof set==='string'?1:(0.92+Math.random()*0.16)),.7); lp.connect(dest); dest=lp; }
  if(s.gv) gain*=s.gv*(typeof set==='string'?1:(0.93+Math.random()*0.14));
  const src=ac.createBufferSource(); src.buffer=s.x.b; src.playbackRate.value=s.rate;
  const g=ac.createGain(); g.gain.setValueAtTime(0,time); g.gain.linearRampToValueAtTime(gain,time+(att||0.003));
  if(env){ g.gain.setValueAtTime(gain,time+env); g.gain.setTargetAtTime(0,time+env,0.02); }
  src.connect(g); g.connect(dest); src.start(time,s.x.off+(skip||0)+(typeof set==='string'?0:Math.random()*0.0018)); if(env) src.stop(time+env+0.2);
  return {src,g};
}
const TAKE_DETUNE=[0,7,-6,11], TAKE_OFF=[0,0.012,0.007,0.019];
// Kurzes Kratz-Geräusch für abgedämpfte Anschläge (Dead Strum / „Chuck“)
let SCRATCH_BUF=null;
function deadScratch(ac,dest,t,g0,acoustic){
  if(!SCRATCH_BUF||SCRATCH_BUF.sampleRate!==ac.sampleRate){ const n=Math.floor(ac.sampleRate*0.06); SCRATCH_BUF=ac.createBuffer(1,n,ac.sampleRate); const d=SCRATCH_BUF.getChannelData(0); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1); }
  const src=ac.createBufferSource(); src.buffer=SCRATCH_BUF; src.playbackRate.value=0.9+Math.random()*0.2;
  const bp=ac.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=acoustic?1800:1200; bp.Q.value=0.9;
  const lo=ac.createBiquadFilter(); lo.type='peaking'; lo.frequency.value=acoustic?180:140; lo.Q.value=1; lo.gain.value=6;   // Korpus-Klopfen
  const g=ac.createGain(), v=Math.min(1.2,0.55*g0); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+0.002); g.gain.exponentialRampToValueAtTime(0.0008,t+0.05);
  src.connect(bp); bp.connect(lo); lo.connect(g); g.connect(dest); src.start(t); src.stop(t+0.06);
}
// Echte Aufnahme abgedämpfter Saiten (für Chucks); Rückgabe false, wenn nicht geladen
let MUTE_LAST=-1;
function muteSample(ac,dest,t,g0,acoustic){ const P=INSTP.mutes; const rr=P&&P.zones[0].layers[0].filter(Boolean); if(!rr||!rr.length) return false;
  let i=Math.floor(Math.random()*rr.length); if(i===MUTE_LAST) i=(i+1)%rr.length; MUTE_LAST=i; const x=rr[i];
  const src=ac.createBufferSource(); src.buffer=x.b; src.playbackRate.value=0.94+Math.random()*0.12;
  const g=ac.createGain(); g.gain.value=Math.min(1.4,g0*1.1); const f=ac.createBiquadFilter(); f.type='lowpass'; f.frequency.value=acoustic?9000:5000;
  src.connect(f); f.connect(g); g.connect(dest); src.start(t,x.off||0); src.stop(t+0.35); return true; }
function playGuitar(G,tr,code,row,time,vel=100){
  const ac=G.ac, N=G.tracks[tr.id]; if(!N) return;
  const vl=G.voices[tr.id]=G.voices[tr.id]||[];
  const carpet=tr.carpet??0;
  const last=G.voices[tr.id+'#last'];
  const down=(code==='d'||code==='D'||code==='x'), pm=(code==='D'||code==='U'), dead=(code==='x'||code==='X');
  // Teppich: gleicher Akkord, offen gespielt -> Saiten schwingen weiter, nur ein weicher neuer Impuls
  const legato = carpet>0.25 && !pm && !dead && code!=='s' && last && last.row===row && last.open && (time-last.t)<0.45;
  cutVoices(vl,time, code==='s'?0.035 : legato?(0.03+carpet*0.13) : (0.006+carpet*0.012));
  G.voices[tr.id+'#last']= code==='s'?null:{row,t:time,open:!pm&&!dead};
  if(code==='s') return;
  const ch=tr.chords[row]; if(!ch) return;
  let notes=voicing(ch); const strOf=new Map(); notes.slice().sort((a,b)=>a-b).forEach((m,j,arr)=>strOf.set(m,6-arr.length+j));   // welche Saite spielt welchen Ton
  if(!down){ notes=notes.slice().reverse(); if(notes.length>4) notes=notes.slice(0,4); }
  const GP=packOf(tr.gtrSet);   // echte E-Gitarre: Stärken + Wechsel-Aufnahmen; Palm Mute = abgedämpft & dumpfer
  const ac0=isAcGtr(tr), soft=ac0&&tr.gtrSet==='acoustic';
  // Akustik: weicher – Aufschläge leiser, Höhen je nach Anschlag (wie mit Daumen/dünnem Plektrum)
  const set=GP?{P:GP,vel,G,key:tr.id+'#g',lp:(pm||dead)?(dead?1500:2300):(ac0?(tr.gtrSet==='steel'?Math.round(9000+Math.pow(vel/127,2)*9000):isSemi(tr)?Math.round((soft?2600:3600)+Math.pow(vel/127,2)*(soft?6500:7000)*(down?1:.7)):Math.round((soft?5200:6000)+Math.pow(vel/127,2)*9000*(down?1:.8))):0)}:((pm||dead)?'gm':'gc');
  const full=(ch.type==='maj'||ch.type==='min'||ch.type==='7'||ch.type==='m7'||ch.type==='9');
  const spread=(dead?0.003: pm?0.003 : down?0.009:0.008)*(tr.strum??1)*(full?1.4:1)*(1-carpet*0.5)*(isAcGtr(tr)?(isSemi(tr)?1.7:1.3):1);
  const takes=(tr.fx.double>0)?(carpet>=0.5?4:2):1;
  const acN=ac0&&!isSemi(tr)&&tr.gtrSet!=='acoustic';   // Stahlsaiten/Archtop: gleichmäßige Hand – Aufschläge etwas leiser, Akzente nur etwas lauter
  const base=(down?1:(acN?0.8:ac0?0.62:0.85))*(pm?1.2:1)/Math.sqrt(notes.length)*(takes===4?0.75:1)*Math.pow(vel/100,acN?0.7:ac0?1.6:1.3)*(ac0?0.85:1);
  const attackMix = legato ? Math.max(0.12,1-carpet*1.05) : 1;   // wie viel „Plektrum-Knack“ bleibt
  for(let k=0;k<takes;k++){
    const inp=(k%2===0)?N.in1:N.in2;
    let ns=notes; if(k>=2&&ch.type==='P'&&down) ns=notes.slice(0,2).concat(notes[0]+12<=76?[notes[0]+12]:[]); // andere Griffweise für die 2. Gitarre je Seite
    const tt=Math.max(0,time+TAKE_OFF[k]+rnd(0.004));
    if(dead&&k<2){ if(!muteSample(ac,inp,tt,base*(ac0?1.6:1.2)*(down?1:.8),ac0)) deadScratch(ac,inp,tt,base*(ac0?1.3:1)*(down?1:.8),ac0); }   // „Chk“: gedämpfte Saiten + Plektrum-Kratzen
    ns.forEach((m,i)=>{
      const acS=ac0&&!isSemi(tr)&&!pm&&!dead, ps=acS?(down?0.0065:0.0055)*(tr.strum??1)*(1.3-0.5*vel/127):0;   // Akustik: schneller, gleichmäßiger Anschlag wie eine echte Hand
      const nt=acS?tt+ps*Math.pow(i,0.92)*(0.9+Math.random()*0.2):tt+i*spread*(0.7+Math.random()*0.6), gv=base*(1-i*0.05)*(0.88+Math.random()*0.2);
      const set1=set&&typeof set!=='string'&&GP&&GP.strs?{...set,str:strOf.get(m)}:set;
      if(legato){
        const sus=playNote(ac,set1,m,nt,gv*1.05,inp,0,0.02+carpet*0.03,0.05+Math.random()*0.05);
        if(sus){ sus.src.detune.value=TAKE_DETUNE[k]+rnd(2); vl.push(sus); }
        if(attackMix>0.13){ const at=playNote(ac,set1,m,nt,gv*attackMix*0.6,inp,0.06,0.004); if(at){ at.src.detune.value=TAKE_DETUNE[k]; vl.push(at);} }
      } else {
        const v=playNote(ac,set1,m,nt,GP?gv*(pm?1.15:1.0):gv,inp, dead?0.045:pm?(GP?0.16:0.22):0, 0.003+carpet*(pm?0.003:0.014));
        if(v){ v.src.detune.value=TAKE_DETUNE[k]*(ac0&&!isSemi(tr)?.3:1)+rnd(ac0&&!isSemi(tr)?1:2); vl.push(v); }
      }
    });
  }
}

/* ---------- Zupfen (Fingerpicking): Akkorde aus dem Pattern, gezupft nach Muster ----------
   Daumen: Grundton/Quinte im Wechsel · Finger: die drei hohen Saiten. Die Saiten klingen ineinander. */
const PICK_PAT={
  travis:{n:'Travis-Picking (Country/Folk)',div:12,seq:[['B','t1'],['t2'],['A'],['t3'],['B'],['t2'],['A'],['t1']]},
  arp:{n:'Arpeggio (Ballade, ruhig)',div:12,seq:[['B'],['A'],['t1'],['t2'],['t3'],['t2'],['t1'],['A']]},
  folk:{n:'Folk-Begleitung (Bass + Griff)',div:12,seq:[['B'],['t1','t2','t3'],['A'],['t1','t2','t3'],['B'],['t1','t2','t3'],['A'],['t2','t3']]},
  float:{n:'Floating (luftig, 16tel)',div:6,seq:[['B'],['t2'],['t3'],['t1'],['A'],['t2'],['t3'],['t1'],['B'],['t2'],['t3'],['t1'],['A'],['t3'],['t2'],['t1']]},
  slow:{n:'Langsam (Bass + Akkord pro Viertel)',div:24,seq:[['B','t1','t2','t3'],['A','t2'],['B','t1','t3'],['A','t2']]},
  pinch:{n:'Pinch-Travis (Bass + Melodie zusammen)',div:12,seq:[['B','t3'],['t1'],['A','t2'],['t1'],['B','t3'],['t1'],['A','t2'],['t3']]},
  country:{n:'Boom-Chick (Bass, dann Griff)',div:12,seq:[['B'],['t1','t2','t3'],['A'],['t1','t2','t3'],['B'],['t1','t2','t3'],['A'],['t1','t2','t3']]},
  roll:{n:'Vorwärts-Rolle (fließend)',div:6,seq:[['B'],['t1'],['t3'],['A'],['t2'],['t3'],['B'],['t1'],['t3'],['A'],['t2'],['t3'],['B'],['t1'],['t3'],['t2']]},
  harp:{n:'Harfe (hoch und runter, 16tel)',div:6,seq:[['B'],['A'],['t1'],['t2'],['t3'],['t2'],['t1'],['A'],['B'],['A'],['t1'],['t2'],['t3'],['t2'],['t1'],['A']]},
  ballad16:{n:'Ballade fein (16tel-Arpeggio)',div:6,seq:[['B'],['t1'],['t2'],['t3'],['t2'],['t1'],['A'],['t1'],['B'],['t1'],['t2'],['t3'],['t2'],['t1'],['A'],['t2']]},
  waltz:{n:'Walzer 3/4 (Bass + 2× Griff)',div:12,seq:[['B'],['t2'],['t1','t2','t3'],['t2'],['t1','t2','t3'],['t3'],['A'],['t2'],['t1','t2','t3'],['t2'],['t1','t2','t3'],['t3']],bars:2},
  bossa:{n:'Bossa / Latin-Folk',div:6,seq:[['B'],[],['t1','t2','t3'],[],[],['t1','t2','t3'],['A'],[],['A'],[],['t1','t2','t3'],[],[],['t1','t2','t3'],['B'],[]]},
  sparse:{n:'Sparsam (nur Viertel, sehr ruhig)',div:24,seq:[['B','t2'],['t3'],['A','t1'],['t2']]},
  melody:{n:'Melodie oben (Bass + hohe Saite)',div:12,seq:[['B','t3'],['t2'],['t3'],['t1'],['A','t3'],['t2'],['t1'],['t2']]},
};
const pickPattern=(k)=>PICK_PAT[k]||(S.picks&&S.picks[k])||(typeof CFG!=='undefined'&&CFG.userPicks&&CFG.userPicks[k])||PICK_PAT.travis;
/* Gezupfte Noten eines Patterns ausrechnen (für „In Noten umwandeln“ und MIDI-Export): [{t,len,m,v}] in Ticks */
function pickEvents(tr,pat){ const P=pickPattern(tr.pick), T=TPB(), L=patLen(pat)*T, st=patStepT(pat), NC=patCols(pat), ev=[];
  let row=null, vel=100; // Startakkord: letzter Akkord im Pattern (für Schleifen)
  for(let p=NC*patLen(pat)-1;p>=0&&row==null;p--) for(let r=0;r<tr.chords.length;r++){ const c=pat.cells[r+':'+p]; if(c&&c!=='s'){ row=r; break; } }
  let ring=[];
  for(let t=0;t<L;t++){
    if(t%st===0){ const p=t/st; for(let r=0;r<tr.chords.length;r++){ const c=pat.cells[r+':'+p]; if(!c) continue; if(c==='s'||r!==row){ ring.forEach(n=>n.len=Math.max(1,t-n.t)); ring=[]; } row=c==='s'?null:r; vel=pat.vel?.[p]??100; break; } }
    if(row==null||t%P.div) continue; const kt=t%T, i=Math.floor(((P.bars?Math.floor(t/T)%P.bars:0)*T+kt)/P.div)%P.seq.length, nn=pickNotes(tr.chords[row]);
    (P.seq[i]||[]).forEach(role=>{ const m=nn[role]; if(!m) return; const thumb=role==='B'||role==='A'; ring=ring.filter(n=>{ if(n.m===m){ n.len=Math.max(1,t-n.t); return false; } return true; });
      const n={t,len:L-t,m,v:Math.round(clamp(vel*(thumb?0.92:0.78)*(kt===0?1.08:1),20,127))}; ev.push(n); ring.push(n); }); }
  return ev; }
function pickNotes(ch){ const v=voicing(ch).filter((x,i,a)=>a.indexOf(x)===i); const lo=v.slice(0,3), hi=v.slice(-3);
  const B=lo[0], A=v.find(x=>x>B&&(x-B)%12===7)||lo[1]||B+7; return {B,A,t1:hi[0],t2:hi[1]??hi[0],t3:hi[2]??hi[1]??hi[0]}; }
function schedulePick(G,tr,pat,bar,kt,time,patOverride){
  const st=patStepT(pat), NC=patCols(pat), K=tr.id+'#pick';
  if(kt%st===0){ const p0=kt/st; if(p0<NC){ const p=(patOverride!=null?bar%patLen(pat):patOffset(tr,bar))*NC+p0;
    for(let r=0;r<tr.chords.length;r++){ const c=pat.cells[r+':'+p]; if(!c) continue;
      if(c==='s'){ G.voices[K]=null; cutVoices(G.voices[tr.id]||[],time,0.06); } else if(!G.voices[K]||G.voices[K].row!==r){ G.voices[K]={row:r,vel:pat.vel?.[p]??100}; G.voices[tr.id+'#chg']=time; }
      break; } } }
  const P=pickPattern(tr.pick), cur=G.voices[K]; if(!cur||kt%P.div) return;
  const i=Math.floor(((P.bars?bar%P.bars:0)*TPB()+kt)/P.div)%P.seq.length, ch=tr.chords[cur.row]; if(!ch) return;
  const N=G.tracks[tr.id]; if(!N) return; const ac=G.ac, vl=G.voices[tr.id]=G.voices[tr.id]||[];
  const nn=pickNotes(ch), GP=packOf(tr.gtrSet), hu=S.human;
  if(G.voices[tr.id+'#chg']===time&&vl.length) cutVoices(vl,time,0.09);   // neuer Akkord: alte Saiten weich abdämpfen
  (P.seq[i]||[]).forEach((role,j)=>{ const m=nn[role]; if(!m) return; const thumb=role==='B'||role==='A';
    const vel=clamp((cur.vel||100)*(thumb?0.92:0.78)*(i===0?1.08:1)+rnd(hu*14),20,127), t=Math.max(0,time+j*0.012+rnd(hu*0.008));
    const set=GP?{P:GP,vel,G,key:tr.id+'#p'+role,lp:Math.round(5200+Math.pow(vel/127,1.5)*9000)}:'gc';
    const gv=Math.pow(vel/127,1.5)*(thumb?0.8:0.62);
    for(let k=0;k<((tr.fx.double>0)?2:1);k++){ const v=playNote(ac,set,m,t+(k?0.011:0),gv*(k?0.8:1),k?N.in2:N.in1,0,0.004); if(v){ v.src.detune.value=(k?6:0)+rnd(2); vl.push(v); } } });
  if(vl.length>48) vl.splice(0,vl.length-48);
}
function playBass(G,tr,code,row,time,vel=100){
  const ac=G.ac, N=G.tracks[tr.id]; if(!N) return;
  const vl=G.voices[tr.id]=G.voices[tr.id]||[];
  cutVoices(vl,time, code==='s'?0.03:0.008);
  if(code==='s') return;
  const nt=tr.notes[row]; if(!nt) return;
  let dest=N.in1;
  if(tr.bassTone==='finger'){ const lp=bq(ac,'lowpass',1400,.6); lp.connect(N.in1); dest=lp; }
  const P=packOf(tr.bassSet);
  if(P&&P.zones.length){ // echter Bass: passende Stärke, nie zweimal dieselbe Aufnahme
    const m=nt.midi; let z=P.zones[0]; for(const zz of P.zones) if(Math.abs(zz.root-m)<Math.abs(z.root-m)) z=zz;
    const L=z.layers.length, li=clamp(Math.round((vel/127)*(L-0.6)+rnd(0.35)-0.2),0,L-1), rr=z.layers[li], key=tr.id+'#bz';
    let ri=Math.floor(Math.random()*rr.length); if(rr.length>1&&G.voices[key]===li*10+ri) ri=(ri+1)%rr.length; G.voices[key]=li*10+ri;
    const x=rr[ri]; if(!x) return; const t=time+0.002;
    const src=ac.createBufferSource(); src.buffer=x.b; src.playbackRate.value=Math.pow(2,(m-z.root)/12);
    const g=ac.createGain(), gv=1.2*(code==='g'?0.55:1)*(0.85+0.3*vel/127)*(0.95+Math.random()*0.1);
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(gv,t+0.002);
    if(code==='g'){ g.gain.setValueAtTime(gv,t+0.05); g.gain.setTargetAtTime(0,t+0.05,0.015); }
    src.connect(g); g.connect(dest); src.start(t,x.off); if(code==='g') src.stop(t+0.3); vl.push({src,g}); return; }
  const v=playNote(ac,'bp',nt.midi,time+0.002,(code==='g'?0.6:1)*(0.92+Math.random()*0.12)*Math.pow(vel/100,1.3),dest, code==='g'?0.06:0);
  if(v) vl.push(v);
}



/* ============================================================
   Automation: Werte, die sich im Song verändern (Lautstärke, Panorama, Filter, Hall, Master-Fade)
   tr.auto[param]=[{b:Takt (Kommazahl), v}]   S.mauto.vol=[…]
   ============================================================ */
const AUTO_P={
  vol:{n:'Lautstärke',def:()=>1,min:0,max:1.5,fmt:v=>v<=0.001?'−∞ dB':(20*Math.log10(v)).toFixed(1)+' dB',help:'Lautstärke im Verlauf – z. B. Gitarre im Refrain lauter, Ausblenden am Ende.'},
  pan:{n:'Panorama',def:tr=>tr?.pan||0,min:-1,max:1,fmt:v=>Math.abs(v)<.02?'Mitte':(v<0?'L ':'R ')+Math.round(Math.abs(v)*100),help:'Wandert von links nach rechts – für Effekte und Bewegung.'},
  lpf:{n:'Filter (dumpf ↔ hell)',def:()=>1,min:0,max:1,fmt:v=>Math.round(autoHz(v))+' Hz',help:'Klassischer „Radio“- oder Intro-Effekt: erst dumpf, dann geht der Filter auf.'},
  rev:{n:'Hall-Anteil',def:tr=>tr?.fx?.rev||0,min:0,max:1,fmt:v=>Math.round(v*100)+' %',help:'Mehr Hall an bestimmten Stellen – z. B. das letzte Wort im Refrain.'},
};
const autoHz=v=>200*Math.pow(100,clamp(v,0,1));
function autoVal(pts,b,def){ if(!pts||!pts.length) return def; if(b<=pts[0].b) return pts[0].v; for(let i=1;i<pts.length;i++) if(b<=pts[i].b){ const a=pts[i-1],c=pts[i]; return a.v+(c.v-a.v)*((b-a.b)/Math.max(1e-6,c.b-a.b)); } return pts[pts.length-1].v; }
function scheduleAuto(G,when,from,cancelAt=0){
  const items=[]; for(const tr of S.tracks){ const N=G.tracks[tr.id]; if(!N||!tr.auto) continue;
    for(const [k,pts] of Object.entries(tr.auto)){ if(!pts||!pts.length) continue; const p=k==='vol'?N.aV.gain:k==='pan'?N.pan.pan:k==='lpf'?N.aF.frequency:k==='rev'?N.sR.gain:null; if(p) items.push([p,pts,k==='lpf'?autoHz:(x=>x)]); } }
  if(S.mauto&&S.mauto.vol&&S.mauto.vol.length&&G.aM) items.push([G.aM.gain,S.mauto.vol,x=>x]);
  const fromBar=timeToBar(from);
  for(const [p,pts,map] of items){ p.cancelScheduledValues(cancelAt); p.setValueAtTime(map(autoVal(pts,fromBar,1)),when);
    for(const q of pts){ const t=barToTime(q.b); if(t<=from) continue; p.linearRampToValueAtTime(map(q.v),when+(t-from)); } }
}
/* ============================================================
   Tasten & Akustik: echte Aufnahmen aus keys.bin (Flügel, Akustikgitarre, Streicher)
   plus eingebaute Klangerzeuger (Orgel, E-Piano, Synth)
   ============================================================ */
let KEYS_READY=null;
const KP_GAIN={piano:1.6,steinway:1.6,acoustic:1.9,archtop:1.5,steel:2.2,fender:1.3,emily:1.2,growly:1.3};   // Pegel-Abgleich der Instrumente
async function loadKeysBin(ac){
  try{ const r=await fetch('keys.bin'); if(!r.ok) return false; const ab=await r.arrayBuffer(), dv=new DataView(ab);
    if(new TextDecoder().decode(new Uint8Array(ab,0,4))!=='KKI1') return false; const hl=dv.getUint32(4,true), H=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,8,hl))), base=8+hl;
    const jobs=[];
    for(const [k,P] of Object.entries(H.packs)){ INSTP[k]={name:P.name,license:P.license,source:P.source,loop:!!P.loop,strs:k==='steel',zones:P.zones.map(z=>({root:z.root,layers:z.layers.map(L=>new Array(L.length))}))};
      P.zones.forEach((z,zi)=>z.layers.forEach((L,li)=>L.forEach((e,ri)=>{ const ref=Array.isArray(e)?e:e.d;
        jobs.push(ac.decodeAudioData(ab.slice(base+ref[0],base+ref[0]+ref[1])).then(b=>INSTP[k].zones[zi].layers[li][ri]={b,off:Array.isArray(e)||e.s!=null?onset(b):0,ls:e.ls,le:e.le,s:e.s}).catch(()=>{})); }))); }
    await Promise.all(jobs); return true; }catch(e){ console.warn('keys.bin',e); return false; } }
const KEY_INST={
  piano:{name:'🎹 Konzertflügel (Steinway, frei)',pack:'steinway',rel:.35,desc:'Echter Steinway-B-Flügel in Stereo, 3 Anschlagstärken – frei nutzbar, keine Namensnennung nötig.'},
  yamaha:{name:'🎹 Konzertflügel (Yamaha C5)',pack:'piano',rel:.35,desc:'Echter Yamaha-C5-Flügel in Stereo, 4 Anschlagstärken – sehr fein, braucht beim Veröffentlichen eine Namensnennung (steht im Credits-Text).'},
  acoustic:{name:'🎸 Akustikgitarre (Einzeltöne)',pack:'acoustic',rel:.2,desc:'Echte Akustikgitarre für Melodien und gezupfte Töne. Zum Schrammeln lieber eine Gitarren-Spur mit Klang „Akustik“ nehmen.'},
  fender:{name:'🎸 Fender E-Gitarre (Einzeltöne)',pack:'fender',rel:.12,amp:true,desc:'Echte Fender-E-Gitarre (Single-Coil) als Einzelnoten, 4 Wechsel-Aufnahmen pro Ton – läuft durch den Verstärker der Spur.'},
  egtr:{name:'🎸 E-Gitarre (Einzeltöne)',pack:'emily',rel:.12,amp:true,desc:'Echte E-Gitarre als Einzelnoten – läuft durch den Verstärker der Spur. Für Riffs, Soli und Akkorde, die du Ton für Ton baust.'},
  steel:{name:'🎸 Stahlsaiten-Akustik (Einzeltöne)',pack:'steel',rel:.2,desc:'Echte Stahlsaiten-Akustikgitarre, jede Saite einzeln aufgenommen, 3 Anschlagstärken – sehr natürlich.'},
  archtop:{name:'🪵 Archtop-Akustik (Einzeltöne)',pack:'archtop',rel:.2,desc:'Kräftigere Akustikgitarre als Einzelnoten.'},
  ebass:{name:'🪕 E-Bass (Einzeltöne)',pack:'growly',rel:.08,amp:true,desc:'Echter Squier-Bass als Einzelnoten – jeder Ton frei setzbar, mit Länge und Anschlag.'},
  strings:{name:'🎻 Streicher',pack:'strings',rel:.5,att:.14,desc:'Echtes Streicher-Ensemble (Celli, Bratschen, Geigen) – lange Töne für Refrains und Balladen.'},
  organ:{name:'🎛 Rock-Orgel',synth:'organ',rel:.03,desc:'Hammond-artige Orgel mit Zugriegeln und Tastenklick – Deep Purple, Doors, The Hives.'},
  epiano:{name:'🎹 E-Piano',synth:'epiano',rel:.25,desc:'Weiches Rhodes-artiges E-Piano – Soul, Indie, ruhige Strophen.'},
  synth:{name:'🌈 Synth-Lead',synth:'lead',rel:.12,desc:'Kräftiger Synthesizer mit zwei verstimmten Sägezahn-Wellen – New Wave, Synth-Punk.'},
  pad:{name:'☁ Synth-Fläche',synth:'pad',rel:1.2,att:.6,desc:'Weicher Klangteppich im Hintergrund – füllt den Refrain.'},
};
const ORGAN_REG={rock:[8,8,8,0,0,0,0,0,0],jazz:[8,8,8,0,0,0,0,0,8],full:[8,8,8,8,8,8,8,8,8],soft:[0,8,6,0,0,0,0,0,0],gospel:[8,8,8,8,0,0,0,0,8]};
const ORGAN_H=[1,3,2,4,6,8,10,12,16];   // Zugriegel 16' 5⅓' 8' 4' 2⅔' 2' 1⅗' 1⅓' 1' – als Obertöne des 16'
const WAVES={};
function organWave(ac,reg){ const k='o'+reg; if(WAVES[k]&&WAVES[k].ac===ac) return WAVES[k].w; const d=ORGAN_REG[reg]||ORGAN_REG.rock, re=new Float32Array(17), im=new Float32Array(17);
  d.forEach((v,i)=>{ im[ORGAN_H[i]]+=v?Math.pow(10,(v-8)*3/20)/8*(i===0?.8:1):0; }); const w=ac.createPeriodicWave(re,im); WAVES[k]={ac,w}; return w; }
function playKeys(G,tr,m,vel,time,dur){
  const ac=G.ac, N=G.tracks[tr.id]; if(!N) return; time=Math.max(0,time);
  const I=KEY_INST[tr.inst||'piano']||KEY_INST.piano, ped=dur;
  const pan=ac.createStereoPanner(); const stereo=I.pack==='piano'||I.pack==='steinway'; pan.pan.value=clamp((m-60)/40,-.6,.6)*(tr.spread??.7)*(stereo?.25:1); pan.connect(N.in1);
  const out=ac.createGain(); let dst=pan;
  if(I.pack==='acoustic'){ const lp=bq(ac,'lowpass',Math.round(5200+Math.pow(vel/127,1.5)*9000),.5); lp.connect(pan); dst=lp; }
  if(stereo){ const lp=bq(ac,'lowpass',Math.min(18000,1800+Math.pow(vel/127,1.6)*15000+(m-60)*60),.5); lp.connect(pan); dst=lp; }   // leiser Anschlag = weicher, dunkler
  out.connect(dst);
  const end=time+Math.max(.05,ped), rel=stereo&&m>=90?1.5:I.rel, vg=Math.pow(vel/127,stereo?1.25:1.4);
  if(I.pack){ const P=INSTP[I.pack]; if(!P) return; const s=sampleForPack(P,m,vel,G,tr.id+'k'+m); if(!s||!s.x) return;
    const src=ac.createBufferSource(); src.buffer=s.x.b; src.playbackRate.value=s.rate;
    if(P.loop&&s.x.le){ src.loop=true; src.loopStart=s.x.ls; src.loopEnd=s.x.le; }
    const g=ac.createGain(), gv=vg*(I.pack==='strings'?.75:(KP_GAIN[I.pack]||1));
    g.gain.setValueAtTime(0,time); g.gain.linearRampToValueAtTime(gv,time+(I.att||.003));
    g.gain.setValueAtTime(gv,end); g.gain.setTargetAtTime(0,end,rel/3);
    src.connect(g); g.connect(out); src.start(time,s.x.off); src.stop(end+rel*2+.1);
    if(I.pack==='piano'&&!tr.pedal){ /* Dämpfer: kurzer Filter-Schluss beim Loslassen */ }
    return; }
  const f=440*Math.pow(2,(m-69)/12), stop=end+rel*3+.05;
  if(I.synth==='organ'){ const o=ac.createOscillator(); o.setPeriodicWave(organWave(ac,tr.organ||'rock')); o.frequency.value=f/2;
    const g=ac.createGain(), gv=.32; g.gain.setValueAtTime(0,time); g.gain.linearRampToValueAtTime(gv,time+.005); g.gain.setValueAtTime(gv,end); g.gain.linearRampToValueAtTime(0,end+.03);
    o.connect(g); g.connect(out); o.start(time); o.stop(stop);
    // Tastenklick
    const c=ac.createOscillator(), cg=ac.createGain(); c.type='square'; c.frequency.value=f*8; cg.gain.setValueAtTime(.05*vg+.02,time); cg.gain.exponentialRampToValueAtTime(.0001,time+.012); c.connect(cg); cg.connect(out); c.start(time); c.stop(time+.02);
    if(tr.drive){ /* Verzerrung kommt über den Verstärker der Spur */ }
    return; }
  if(I.synth==='epiano'){ const car=ac.createOscillator(), mod=ac.createOscillator(), mg=ac.createGain(), g=ac.createGain(); car.frequency.value=f; mod.frequency.value=f; 
    const idx=f*(1.2+vg*2.5); mg.gain.setValueAtTime(idx,time); mg.gain.exponentialRampToValueAtTime(f*.15,time+.8); mod.connect(mg); mg.connect(car.frequency);
    const tine=ac.createOscillator(), tg=ac.createGain(); tine.frequency.value=f*14; tg.gain.setValueAtTime(.06*vg,time); tg.gain.exponentialRampToValueAtTime(.0001,time+.08); tine.connect(tg); tg.connect(out);
    const gv=.45*vg+.08, dec=Math.max(.8,3.5-(m-40)*.05); g.gain.setValueAtTime(0,time); g.gain.linearRampToValueAtTime(gv,time+.004); g.gain.setTargetAtTime(gv*.25,time+.01,dec); g.gain.setTargetAtTime(0,end,rel/3);
    car.connect(g); g.connect(out); for(const o of [car,mod,tine]){ o.start(time); o.stop(stop); } return; }
  // Synth: Lead = 2 Sägezähne, Fläche = 4 Sägezähne langsam
  const n=I.synth==='pad'?4:2, det=I.synth==='pad'?[-12,-4,5,13]:[-7,7], lp=bq(ac,'lowpass',I.synth==='pad'?1800:600,I.synth==='pad'?.5:4), g=ac.createGain();
  const cut=I.synth==='pad'?2600:900+vg*5000; lp.frequency.setValueAtTime(I.synth==='pad'?600:400,time); lp.frequency.linearRampToValueAtTime(cut,time+(I.att||.01)+.05); lp.frequency.setTargetAtTime(cut*.5,time+.1,.4);
  const gv=(I.synth==='pad'?.12:.16)*(.5+vg*.5); g.gain.setValueAtTime(0,time); g.gain.linearRampToValueAtTime(gv,time+(I.att||.005)); g.gain.setValueAtTime(gv,end); g.gain.setTargetAtTime(0,end,rel/3);
  for(let i=0;i<n;i++){ const o=ac.createOscillator(); o.type='sawtooth'; o.frequency.value=f; o.detune.value=det[i]; o.connect(lp); o.start(time); o.stop(stop); }
  if(I.synth==='lead'){ const sub=ac.createOscillator(), sg=ac.createGain(); sub.type='square'; sub.frequency.value=f/2; sg.gain.value=.35; sub.connect(sg); sg.connect(lp); sub.start(time); sub.stop(stop); }
  lp.connect(g); g.connect(out);
}
/* Noten einer Tasten-Spur: pat.notes=[{t,len,m,v}] in Ticks ab Muster-Anfang */
function scheduleKeys(G,tr,pat,lt,time,tickDur){ for(const n of (pat.notes||[])) if(n.t===lt){ const v=clamp((n.v??100)+rnd(S.human*8),5,127); let L=n.len; if(tr.pedal){ const tpb=TPB(), be=(Math.floor(n.t/tpb)+1)*tpb; L=Math.max(L,be-n.t); }   // Haltepedal: klingt bis zum Taktende
    const tt=time+(n.d||0)+rnd(S.human*0.006);
    if(n.x){ playKeys(G,tr,n.m+(tr.octave||0)*12,v*.55,tt,0.035); if(!muteSample(G.ac,G.tracks[tr.id].in1,tt,(v/127)*1.1,isAcInst(tr))) deadScratch(G.ac,G.tracks[tr.id].in1,tt,(v/127)*0.9,isAcInst(tr)); continue; }   // Chuck / Dead Note
    playKeys(G,tr,n.m+(tr.octave||0)*12,v,tt,L*tickDur*(tr.inst==='organ'||tr.inst==='synth'?.98:1)); } }
const isAcInst=tr=>tr.inst==='acoustic'||tr.inst==='archtop'||tr.inst==='steel';
function playSampler(G,tr,code,row,time,vel,sd){
  const ac=G.ac, N=G.tracks[tr.id]; if(!N) return; const I=INSTR[tr.instr]; if(!I||!I.zones.length) return;
  const nt=tr.notes[row]; if(!nt) return;
  const key=tr.hold==='mono'?tr.id+'#all':tr.id+'#r'+row; const vl=G.voices[key]=G.voices[key]||[];
  cutVoices(vl,time,code==='s'?0.04:0.015); if(code==='s') return;
  const m=nt.midi+(tr.octave||0)*12; let z=I.zones[0]; for(const q of I.zones) if(Math.abs(q.root-m)<Math.abs(z.root-m)) z=q;
  const src=ac.createBufferSource(); src.buffer=z.b; src.playbackRate.value=Math.pow(2,(m-z.root)/12);
  const g=ac.createGain(), gv=Math.pow(vel/100,1.3)*0.8*(I.norm||1);
  g.gain.setValueAtTime(0,time); g.gain.linearRampToValueAtTime(gv,time+0.004);
  if(tr.hold==='short'){ const len=Math.max(0.06,(sd||0.1)*0.95); g.gain.setValueAtTime(gv,time+len); g.gain.setTargetAtTime(0,time+len,0.03); }
  src.connect(g); g.connect(N.in1); src.start(time,z.off); if(tr.hold==='short') src.stop(time+Math.max(0.06,(sd||0.1)*0.95)+0.3); vl.push({src,g});
}

/* Ein Tick des Songs (6 Ticks = 1 16tel). Spielt alles, was in diesem Tick liegt. */
function scheduleStep(G,k,time,only,patOverride,list){
  if(k<0) return;
  const tpb=TPB(), bar=Math.floor(k/tpb), kt=k%tpb;
  for(const tr of (list||S.tracks)){
    if(tr.type==='audio') continue;
    if(only && tr!==only) continue;
    const pid = patOverride!=null ? patOverride : tr.arr[bar];
    if(pid==null) continue;
    const pat=tr.patterns[pid]; if(!pat) continue;
    if(tr.type==='keys'){ const lt=(patOverride!=null?bar%patLen(pat):patOffset(tr,bar))*tpb+kt; scheduleKeys(G,tr,pat,lt,time,barLenAt(bar)/tpb); continue; }
    if(tr.type==='guitar'&&tr.pick&&tr.pick!=='strum'){ schedulePick(G,tr,pat,bar,kt,time,patOverride); continue; }
    const st=patStepT(pat); if(kt%st) continue; const p0=kt/st, NC=patCols(pat); if(p0>=NC) continue; const p=(patOverride!=null?bar%patLen(pat):patOffset(tr,bar))*NC+p0;
    const sd=st/TPS*barLenAt(bar)/SPB();
    const sw = (st===6&&p0%2===1) ? S.swing*sd*0.66 : (st===12&&p0%2===1 ? S.swing*sd*0.33 : 0);
    const hu=S.human+(tr.dc&&tr.dc.on?tr.dc.human*.6:0); const h=()=>rnd(hu*0.011);
    const t0=time+sw;
    if(tr.type==='drums'){
      const OF=pat.off;   // echte Drummer-Aufnahmen: jeder Schlag hat seine eigene kleine Zeitverschiebung
      for(const r of DRUM_ROWS){ const k=r.id+':'+p, v=pat.cells[k];
        if(v) playDrum(G,tr,r.id,clamp(v+rnd(S.human*16),1,127),Math.max(0,t0+h()+(OF&&OF[k]?OF[k]*sd:0)),r.g==='hats'&&pat.hopen?pat.hopen[p]:undefined);
      }
      for(const xid of (tr.extra||[])){ const v=pat.cells['x_'+xid+':'+p]; if(v) playDrum(G,tr,'x_'+xid,clamp(v+rnd(S.human*16),1,127),Math.max(0,t0+h())); }
    } else if(tr.type==='guitar'){
      const vv=clamp((pat.vel?.[p]??100)+rnd(S.human*10),5,127);
      for(let r=0;r<tr.chords.length;r++){ const c=pat.cells[r+':'+p]; if(c){ playGuitar(G,tr,c,r,Math.max(0,t0+h()),vv); break; } }
    } else if(tr.type==='sampler'){
      const vv=clamp((pat.vel?.[p]??100)+rnd(S.human*10),5,127);
      for(let r=0;r<tr.notes.length;r++){ const c=pat.cells[r+':'+p]; if(c) playSampler(G,tr,c,r,Math.max(0,t0+h()),vv,sd); }
    } else if(tr.type==='bass'){
      const vv=clamp((pat.vel?.[p]??100)+rnd(S.human*10),5,127);
      for(let r=0;r<tr.notes.length;r++){ const c=pat.cells[r+':'+p]; if(c){ playBass(G,tr,c,r,Math.max(0,t0+h()),vv); break; } }
    }
  }
}
// ---------- Noise-Gate (Übersprechen weg, z. B. Toms) ----------
// Die Aufnahme ist vorher bekannt, also wird die Gate-Kurve einmal vorab berechnet (mit 1,5 ms Vorlauf, damit kein Anschlag abgeschnitten wird).
const GATE_RES=500, GATE_CACHE=new Map();
function gateEnv(buf,gt){ const key=buf.length+'|'+buf.sampleRate+'|'+(buf._gid||(buf._gid=Math.random()))+'|'+gt.thr+'|'+gt.range; if(GATE_CACHE.has(key)) return GATE_CACHE.get(key);
  const sr=buf.sampleRate, step=sr/GATE_RES, n=Math.ceil(buf.length/step), lv=new Float32Array(n), ch=[...Array(buf.numberOfChannels)].map((_,i)=>buf.getChannelData(i));
  for(let i=0;i<n;i++){ let m=0; const a=Math.floor(i*step), b=Math.min(buf.length,Math.floor((i+1)*step)); for(const d of ch) for(let k=a;k<b;k++){ const v=d[k]<0?-d[k]:d[k]; if(v>m) m=v; } lv[i]=m; }
  const thrO=Math.pow(10,gt.thr/20), thrC=thrO*0.5, floor=Math.pow(10,(gt.range??-40)/20), look=Math.round(0.0015*GATE_RES), hold=Math.round(0.06*GATE_RES), relK=1-Math.exp(-1/(0.035*GATE_RES)), attK=1-Math.exp(-1/(0.0008*GATE_RES));
  const open=new Uint8Array(n); let h=0; for(let i=0;i<n;i++){ const L=lv[Math.min(n-1,i+look)]; if(L>thrO) h=hold; else if(L>thrC&&h>0) h=Math.max(h,1); if(h>0){ open[i]=1; h--; } }
  const env=new Float32Array(n); let g=floor; for(let i=0;i<n;i++){ const t=open[i]?1:floor; g+=(t-g)*(t>g?attK:relK); env[i]=g; }
  if(GATE_CACHE.size>60) GATE_CACHE.clear(); GATE_CACHE.set(key,env); return env; }
function scheduleClip(G,tr,c,when,from){
  if(c.mute) return; const buf=BUF.get(c.bufId); if(!buf) return;
  const end=c.start+c.dur; if(end<=from) return;
  const N=G.tracks[tr.id]; if(!N) return;
  const src=G.ac.createBufferSource(); src.buffer=buf;
  const g=G.ac.createGain(); const G0=c.gain??1; g.gain.value=G0;
  let delay=c.start-from, off=c.offset, dur=c.dur;
  if(delay<0){ off-=delay; dur+=delay; delay=0; }
  const gt=tr.fx&&tr.fx.gate;
  if(gt&&gt.on&&dur>0.05){ const env=gateEnv(buf,gt), r=GATE_RES, a=Math.floor(off*r), b=Math.min(env.length,Math.ceil((off+dur)*r));   // Gate: vorab berechnet, öffnet einen Hauch vor dem Schlag
    const gg=G.ac.createGain(); if(b-a>=2){ try{ gg.gain.setValueCurveAtTime(env.subarray(a,b),when+delay,Math.max(0.01,(b-a)/r)); }catch(e){} }
    src.connect(g); g.connect(gg); gg.connect(N.in1); }
  else { src.connect(g); g.connect(N.in1); }
  // Ein-/Ausblenden (weiche Sinus-Kurve)
  const fi=Math.min(c.fadeIn||0,c.dur), fo=Math.min(c.fadeOut||0,c.dur-fi);
  if(fi>0||fo>0){ const t0=when+(c.start-from), t1=t0+c.dur, now=when+delay;
    const val=t=>G0*(fi>0?Math.sin(Math.PI/2*Math.min(1,Math.max(0,(t-t0)/fi))):1)*(fo>0?Math.sin(Math.PI/2*Math.min(1,Math.max(0,(t1-t)/fo))):1);
    g.gain.setValueAtTime(val(now),now);
    const pts=[]; for(let i=1;i<=16;i++){ if(fi>0) pts.push(t0+fi*i/16); if(fo>0) pts.push(t1-fo+fo*i/16); }
    pts.sort((a,b)=>a-b); if(fo>0) pts.unshift(t1-fo);
    for(const t of pts) if(t>now+1e-4) g.gain.linearRampToValueAtTime(val(t),t); }
  src.start(when+delay,off,dur);
  const cs=G.clipSrc||(G.clipSrc=new Set()); cs.add(src); src.onended=()=>cs.delete(src);
  G.sources.push(src);
}

/* ============================================================
   Zeitrechnung
   ============================================================ */
/* Raster: 6 Ticks pro 16tel → 32tel (3), 16tel-Triolen (4), Achtel-Triolen (8) passen alle */
const TPS=6;
const RES={n16:{t:6,n:'16tel'},n32:{t:3,n:'32tel'},t16:{t:4,n:'16tel-Triolen'},t8:{t:8,n:'Achtel-Triolen'},n8:{t:12,n:'Achtel'}};
const METERS=[[4,4],[3,4],[2,4],[5,4],[6,8],[7,8],[9,8],[12,8]];
const meterOf=()=>S.meter||{n:4,d:4};
const SPB=()=>{ const m=meterOf(); return Math.max(1,Math.round(m.n*16/m.d)); };   // 16tel pro Takt
const TPB=()=>SPB()*TPS;                                                           // Ticks pro Takt
const beatT=()=>{ const m=meterOf(); return m.d===8?(m.n%3===0&&m.n>3?36:12):24*4/m.d; }; // Ticks pro Zählzeit
const patStepT=pat=>(RES[pat&&pat.res]||RES.n16).t;
const patCols=pat=>Math.max(1,Math.floor(TPB()/patStepT(pat)));           // Kästchen pro Takt
const patLen=pat=>Math.max(1,(pat&&pat.len)||1);                                   // Länge in Takten
/* Der wievielte Takt seines Patterns ist dieser Takt? (Block = aufeinanderfolgende Takte mit demselben Pattern) */
function patOffset(tr,bar){ const pid=tr.arr[bar], pat=tr.patterns[pid], L=patLen(pat); if(L===1) return 0;
  let b=bar; while(b>0&&tr.arr[b-1]===pid) b--; return (bar-b)%L; }
function blockAt(tr,bar){ const pid=tr.arr?tr.arr[bar]:null; if(pid==null) return null; const L=patLen(tr.patterns[pid]);
  let rs=bar; while(rs>0&&tr.arr[rs-1]===pid) rs--; let re=bar+1; while(re<tr.arr.length&&tr.arr[re]===pid) re++;
  if(L===1) return {a:rs,b:re,pid}; const a=rs+Math.floor((bar-rs)/L)*L; return {a,b:Math.min(a+L,re),pid}; }
function bpmAtBar(b){ let v=S.bpm; for(const x of (S.tempos||[])) if(x.bar<=b&&x.bar>0) v=x.bpm; return v; }
const barLenAt=b=>SPB()*60/bpmAtBar(Math.max(0,Math.floor(b)))/4;
let TMAP={key:'',st:[0]};
function tmap(){ const key=S.bpm+'|'+SPB()+'|'+JSON.stringify(S.tempos||[]);
  if(TMAP.key!==key){ const st=[0]; for(let b=0;b<4000;b++) st.push(st[b]+barLenAt(b)); TMAP={key,st}; } return TMAP.st; }
function barToTime(x){ if(x<0) return x*barLenAt(0); const st=tmap(), b=Math.floor(x); if(b>=st.length-1) return st[st.length-1]+(x-st.length+1)*barLenAt(st.length); return st[b]+(x-b)*(st[b+1]-st[b]); }
function timeToBar(t){ if(t<0) return t/barLenAt(0); const st=tmap(); let lo=0,hi=st.length-1; if(t>=st[hi]) return hi+(t-st[hi])/barLenAt(hi);
  while(hi-lo>1){ const m=(lo+hi)>>1; if(st[m]<=t) lo=m; else hi=m; } return lo+(t-st[lo])/(st[lo+1]-st[lo]); }
const tickTime=k=>barToTime(k/TPB());
const timeToTick=t=>timeToBar(t)*TPB();
const stepDur=()=>60/S.bpm/4;            // 16tel beim Start-Tempo (nur für Ungefähres)
const barDur=()=>barLenAt(0);
function songLen(){
  let e=barToTime(S.bars);
  for(const t of S.tracks) if(t.type==='audio') for(const c of t.clips) e=Math.max(e,c.start+c.dur);
  return e;
}

/* ============================================================
   Offline-Rendering (Export)
   ============================================================ */
/* Ungültige Samples (NaN/∞, z. B. aus der KI-Trennung) auf 0 setzen – sonst vergiften sie den ganzen Mix */
function cleanBuf(buf){ let bad=0; for(let c=0;c<buf.numberOfChannels;c++){ const d=buf.getChannelData(c); for(let i=0;i<d.length;i++){ const v=d[i]; if(!(v>-8&&v<8)){ d[i]=v===v&&Math.abs(v)<1e30?Math.max(-1,Math.min(1,v)):0; bad++; } } } if(bad) console.warn('cleanBuf: '+bad+' ungültige Samples repariert'); return bad; }
async function renderSong(opt={}){
  await ensureAudio(); if(KEYS_READY) await KEYS_READY;
  const len=songLen()+ (opt.tail??2.5), sr=44100;
  const oac=new OfflineAudioContext(2,Math.ceil(len*sr),sr);
  const G=buildGraph(oac,oac.destination,opt);
  for(const tr of S.tracks) if(tr.type==='audio'&&audible(tr)) for(const c of tr.clips) scheduleClip(G,tr,c,0,0);   // stumme Spuren gar nicht erst einplanen
  if(!opt.noAuto) scheduleAuto(G,0,0);
  const total=S.bars*TPB();
  for(let k=0;k<total;k++) scheduleStep(G,k,tickTime(k), opt.only||null);
  return await oac.startRendering();
}

/* WAV 16 bit */
function encodeWav(buf, channels){
  const nCh=channels||buf.numberOfChannels, len=buf.length, sr=buf.sampleRate;
  const ab=new ArrayBuffer(44+len*nCh*2), v=new DataView(ab);
  const ws=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};
  ws(0,'RIFF'); v.setUint32(4,36+len*nCh*2,true); ws(8,'WAVE'); ws(12,'fmt ');
  v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,nCh,true); v.setUint32(24,sr,true);
  v.setUint32(28,sr*nCh*2,true); v.setUint16(32,nCh*2,true); v.setUint16(34,16,true); ws(36,'data'); v.setUint32(40,len*nCh*2,true);
  const chs=[]; for(let c=0;c<nCh;c++) chs.push(buf.getChannelData(Math.min(c,buf.numberOfChannels-1)));
  let o=44; for(let i=0;i<len;i++) for(let c=0;c<nCh;c++){ const x=clamp(chs[c][i],-1,1); v.setInt16(o,x<0?x*0x8000:x*0x7fff,true); o+=2; }
  return ab;
}

/* ZIP (ohne Kompression) für Stems */
const CRC_T=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(u8){let c=0xFFFFFFFF;for(let i=0;i<u8.length;i++)c=CRC_T[(c^u8[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
function makeZip(files){ // [{name, data:ArrayBuffer}]
  const enc=new TextEncoder(), parts=[], central=[]; let off=0;
  for(const f of files){
    const name=enc.encode(f.name), data=new Uint8Array(f.data), crc=crc32(data);
    const h=new DataView(new ArrayBuffer(30));
    h.setUint32(0,0x04034b50,true); h.setUint16(4,20,true); h.setUint16(6,0x0800,true); h.setUint16(8,0,true);   // 0x0800 = Dateinamen in UTF-8 (Umlaute)
    h.setUint32(14,crc,true); h.setUint32(18,data.length,true); h.setUint32(22,data.length,true); h.setUint16(26,name.length,true);
    parts.push(h.buffer,name,data);
    const c=new DataView(new ArrayBuffer(46));
    c.setUint32(0,0x02014b50,true); c.setUint16(4,20,true); c.setUint16(6,20,true); c.setUint16(8,0x0800,true);
    c.setUint32(16,crc,true); c.setUint32(20,data.length,true); c.setUint32(24,data.length,true); c.setUint16(28,name.length,true);
    c.setUint32(42,off,true);
    central.push(c.buffer,name);
    off+=30+name.length+data.length;
  }
  const cSize=central.reduce((a,b)=>a+(b.byteLength),0);
  const e=new DataView(new ArrayBuffer(22));
  e.setUint32(0,0x06054b50,true); e.setUint16(8,files.length,true); e.setUint16(10,files.length,true);
  e.setUint32(12,cSize,true); e.setUint32(16,off,true);
  return new Blob([...parts,...central,e.buffer],{type:'application/zip'});
}

/* ============================================================
   MIDI-Export (Standard MIDI File, Typ 1)
   ============================================================ */
function buildMidi(){
  const PPQ=480, T16=PPQ/4;
  const vlq=n=>{const b=[n&0x7f];while(n>>=7)b.unshift((n&0x7f)|0x80);return b;};
  const trk=(events,name)=>{ // events: [{t,data:[...]}]
    events.sort((a,b)=>a.t-b.t||a.o-b.o);
    const nm=name.replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/Ä/g,'Ae').replace(/Ö/g,'Oe').replace(/Ü/g,'Ue').replace(/ß/g,'ss').replace(/[^\x20-\x7e]/g,''); const out=[0,0xFF,0x03,...vlq(nm.length),...[...nm].map(c=>c.charCodeAt(0)&0x7f)];
    let last=0; for(const e of events){ out.push(...vlq(e.t-last),...e.data); last=e.t; }
    out.push(0,0xFF,0x2F,0);
    return [0x4D,0x54,0x72,0x6B,(out.length>>>24)&255,(out.length>>>16)&255,(out.length>>>8)&255,out.length&255,...out];
  };
  const TK=T16/TPS, M=meterOf(), tempoEv=(t,bpm)=>{ const us=Math.round(60000000/bpm); return {t,o:0,data:[0xFF,0x51,3,(us>>16)&255,(us>>8)&255,us&255]}; };
  const tev=[tempoEv(0,S.bpm),{t:0,o:0,data:[0xFF,0x58,4,M.n,Math.round(Math.log2(M.d)),24,8]}];
  for(const x of (S.tempos||[])) if(x.bar>0&&x.bar<S.bars) tev.push(tempoEv(x.bar*TPB()*TK,x.bpm));
  for(const m of (S.marks||[]).filter(m=>m.bar<S.bars)){ const b=[...new TextEncoder().encode(String(m.name||'Teil'))].slice(0,60).map(c=>c&0x7f); tev.push({t:Math.round(m.bar*TPB()*TK),o:0,data:[0xFF,0x06,b.length,...b]}); }   // Song-Teile als Marker (Logic zeigt sie an)
  const tracks=[trk(tev,'Tempo')];
  let chan=0;
  const total=S.bars*TPB();
  for(const tr of S.tracks){
    if(tr.type==='audio') continue;
    const ev=[]; const ch = tr.type==='drums'?9 : (chan===9?++chan:chan);
    const GMP={piano:0,yamaha:0,acoustic:25,strings:48,organ:18,epiano:4,synth:81,pad:89};
    if(tr.type!=='drums'){ ev.push({t:0,o:0,data:[0xC0|ch, tr.type==='keys'?(GMP[tr.inst||'piano']??0):tr.type==='bass'?34:tr.type==='sampler'?0:(isSemi(tr)?26:isAcGtr(tr)?(tr.pick?24:25):tr.fx.amp.type==='clean'?27:30)]}); }
    const notes=[]; // {t,len,midi,vel}
    if(tr.type==='keys'||(tr.type==='guitar'&&tr.pick&&tr.pick!=='strum')){ const T=TPB();
      for(let b=0;b<S.bars;b++){ const pid=tr.arr[b]; if(pid==null) continue; const pat=tr.patterns[pid], off=patOffset(tr,b);
        const list=tr.type==='keys'?(pat.notes||[]):(pat._pe&&pat._pe.k===JSON.stringify([pat.cells,tr.chords,tr.pick])?pat._pe.e:(Object.defineProperty(pat,'_pe',{value:{k:JSON.stringify([pat.cells,tr.chords,tr.pick]),e:pickEvents(tr,pat)},writable:true,configurable:true}),pat._pe.e));
        for(const n of list){ if(n.t<off*T||n.t>=(off+1)*T) continue; const st=(b*T+(n.t-off*T)); notes.push({t:Math.round(st*TK),len:Math.max(1,Math.round(Math.min(n.len,(S.bars*T-st))*TK)),midi:n.m+(tr.octave||0)*12,vel:n.v??100}); } }
      for(const n of notes){ ev.push({t:n.t,o:1,data:[0x90|ch,n.midi,clamp(Math.round(n.vel),1,127)]}); ev.push({t:n.t+n.len,o:0,data:[0x80|ch,n.midi,0]}); }
      tracks.push(trk(ev,tr.name)); chan++; continue; }
    for(let k=0;k<total;k++){
      const bar=Math.floor(k/TPB()),pid=tr.arr[bar]; if(pid==null) continue;
      const pat=tr.patterns[pid], st=patStepT(pat), kt=k%TPB(); if(kt%st) continue; const p0=kt/st, NC=patCols(pat); if(p0>=NC) continue; const p=patOffset(tr,bar)*NC+p0;
      const t=Math.round(k*TK+(st===6&&p0%2===1?S.swing*T16*0.66:0));
      if(tr.type==='drums'){
        for(const r of DRUM_ROWS){const k=r.id+':'+p, v=pat.cells[k]; if(!v) continue; const tt=Math.max(0,Math.round(t+(pat.off&&pat.off[k]?pat.off[k]*T16:0))); let mi=r.midi; if(r.g==='hats'&&r.id!=='hhp'&&pat.hopen&&pat.hopen[p]!=null){ const o=pat.hopen[p]; mi=o<40?42:46; ev.push({t:tt,o:0,data:[0xB0|9,4,Math.round(127-o*1.27)]}); } notes.push({t:tt,len:T16/2,midi:mi,vel:v});}
        for(const xid of (tr.extra||[])){ const v=pat.cells['x_'+xid+':'+p]; if(v) notes.push({t,len:T16/2,midi:EXTRA[xid]?.gm||76,vel:v}); }
      } else if(tr.type==='sampler'){
        for(let r=0;r<tr.notes.length;r++){ const c=pat.cells[r+':'+p]; if(!c) continue;
          for(const n of notes) if(n.open&&n.row===r){ n.len=Math.max(10,t-n.t); n.open=false; }
          if(c==='s') continue; notes.push({t,row:r,len:tr.hold==='short'?T16:PPQ*4,midi:tr.notes[r].midi+(tr.octave||0)*12,vel:(pat.vel?.[p]??100),open:tr.hold!=='short'}); }
      } else {
        const rows = tr.type==='guitar'?tr.chords:tr.notes;
        for(let r=0;r<rows.length;r++){ const c=pat.cells[r+':'+p]; if(!c) continue;
          for(const n of notes) if(n.open){ n.len=Math.max(10,t-n.t); n.open=false; }
          if(c==='s') break;
          if(tr.type==='guitar'){
            let vs=voicing(rows[r]); const down=(c==='d'||c==='D'||c==='x'); if(!down) vs=vs.slice().reverse();
            const pm=(c==='D'||c==='U'||c==='x'||c==='X');
            const pv=(pat.vel?.[p]??100)/100; vs.forEach((m,i)=>notes.push({t:t+i*8,len:pm?T16:PPQ*4,midi:m,vel:(down?100:84)*pv,open:!pm}));
          } else {
            notes.push({t,len:c==='g'?T16/2:PPQ*4,midi:rows[r].midi,vel:(c==='g'?60:100)*(pat.vel?.[p]??100)/100,open:c!=='g'});
          }
          break;
        }
      }
    }
    for(const n of notes){ if(n.open) n.len=Math.min(n.len,total*TK-n.t);
      ev.push({t:n.t,o:1,data:[0x90|ch,n.midi,clamp(Math.round(n.vel),1,127)]});
      ev.push({t:n.t+Math.max(1,Math.round(n.len)),o:0,data:[0x80|ch,n.midi,0]}); }
    tracks.push(trk(ev,tr.name));
    if(tr.type!=='drums') chan++;
  }
  const head=[0x4D,0x54,0x68,0x64,0,0,0,6,0,1,0,tracks.length,(PPQ>>8)&255,PPQ&255];
  return new Uint8Array([...head,...tracks.flat()]);
}
