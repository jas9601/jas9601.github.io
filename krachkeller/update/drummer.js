'use strict';
/* ============================================================
   KRACHKELLER – Drumcomputer
   Spielt aus Groove-Wahl je Song-Teil, Menschlichkeit, Improvisation
   und einem Fill-Baukasten einen kompletten Schlagzeug-Part.
   Die erzeugten Takte liegen als Patterns ab Platz 27 in der Spur.
   Schreibweise: X = betont, x = normal, o = mittel, g = Ghost-Note, . = Pause
   ============================================================ */
const DC_V={X:122,x:96,o:70,g:36};
const DC_GENRES={marky:'Marky Ramone (Ramones-Punk)',punk:'Punk',rock:'Rock',metal:'Metal',pop:'Pop',funk:'Funk',jazz:'Jazz',hiphop:'Hip-Hop (nur echt)',soul:'Soul (nur echt)',latin:'Latin (nur echt)',reggae:'Reggae (nur echt)',neworleans:'New Orleans (nur echt)',afrobeat:'Afrobeat (nur echt)',afrocuban:'Afro-Cuban (nur echt)'};
/* Echte Drummer: Groove MIDI Dataset (Google Magenta, CC-BY 4.0) – Pools je Stil */
const DC_REAL_MAP={punk:{b:['punk','fastrock'],f:['punk','rock']},rock:{b:['rock'],f:['rock']},pop:{b:['pop','soul'],f:['pop','soul']},funk:{b:['funk'],f:['funk']},jazz:{b:['jazz'],f:['jazz']},
  hiphop:{b:['hiphop'],f:['hiphop']},soul:{b:['soul'],f:['soul']},latin:{b:['latin'],f:['latin']},reggae:{b:['reggae'],f:['reggae']},neworleans:{b:['neworleans'],f:['neworleans']},afrobeat:{b:['afrobeat'],f:['funk']},afrocuban:{b:['afrocuban'],f:['afrocuban']}};
function dcRealPool(g){ const R=window.REAL_GROOVES, M=DC_REAL_MAP[g]; if(!R||!M) return null;
  const beats=M.b.flatMap(k=>R.styles[k]?.beats||[]), fills=M.f.flatMap(k=>R.styles[k]?.fills||[]); return beats.length?{beats:beats.slice().sort((a,b)=>a.d-b.d),fills,rows:R.rows}:null; }
const dcRealOn=dc=>dc.real!==false&&!!dcRealPool(dc.genre)&&SPB()===16;
const DC_SECS={count:'Einzählen',intro:'Intro',strophe:'Strophe',pre:'Pre-Refrain',refrain:'Refrain',bridge:'Bridge',solo:'Solo',breakdown:'Breakdown',outro:'Schluss'};
const DC_GROOVES={
 punk:[
  {n:'Punk-Achtel (Ramones)',s:'strophe intro pre',p:{kick:'x.......x.x.....',snare:'....X.......X...',hhc:'X.x.X.x.X.x.X.x.'}},
  {n:'Punk-Achtel, offene Hi-Hat',s:'refrain solo outro',p:{kick:'x.......x.x.....',snare:'....X.......X...',hhs:'X.x.X.x.X.x.X.x.'}},
  {n:'Kick auf jedem Schlag',s:'refrain',p:{kick:'x...x...x...x...',snare:'....X.......X...',hhs:'X.x.X.x.X.x.X.x.'}},
  {n:'Polka (Pop-Punk)',s:'refrain strophe',p:{kick:'x...x...x...x...',snare:'..X...X...X...X.',hhc:'x.x.x.x.x.x.x.x.'}},
  {n:'Skate-Beat',s:'strophe',p:{kick:'x.....x.x.x.....',snare:'....X.......X...',hhc:'X.x.X.x.X.x.X.x.'}},
  {n:'D-Beat',s:'refrain solo',p:{kick:'x.....x.x.....x.',snare:'....X.......X...',crash:'x.x.x.x.x.x.x.x.'}},
  {n:'Hardcore-Galopp',s:'refrain breakdown',p:{kick:'x.x.x.x.x.x.x.x.',snare:'....X.......X...',crash:'x...x...x...x...'}},
  {n:'Half-Time',s:'bridge breakdown',p:{kick:'x.......x.x.....',snare:'........X.......',hhs:'X.x.X.x.X.x.X.x.'}},
  {n:'Tom-Teppich (Surf)',s:'intro bridge',p:{kick:'x.......x.......',snare:'....X.......X...',tomf:'x.x.x.x.x.x.x.x.'}},
 ],
 rock:[
  {n:'Rock Standard',s:'strophe pre intro',p:{kick:'x.....x.x.......',snare:'....X.......X...',hhc:'X.x.X.x.X.x.X.x.'}},
  {n:'Rock 16tel-Hi-Hat',s:'strophe',p:{kick:'x......x..x.....',snare:'....X.......X...',hhc:'XoooXoooXoooXooo'}},
  {n:'Rock offen',s:'refrain solo outro',p:{kick:'x...x.x.x.......',snare:'....X.......X...',hhs:'X.x.X.x.X.x.X.x.'}},
  {n:'Rock Ride',s:'refrain solo',p:{kick:'x.....x.x.......',snare:'....X.......X...',ride:'X.x.X.x.X.x.X.x.'}},
  {n:'Rock mit Doppel-Kick',s:'refrain',p:{kick:'x......xx.x.....',snare:'....X.......X...',hhs:'X.x.X.x.X.x.X.x.'}},
  {n:'Half-Time',s:'bridge breakdown',p:{kick:'x......x.x......',snare:'........X.......',hhc:'X.x.X.x.X.x.X.x.'}},
  {n:'Standtom-Groove (Grunge)',s:'bridge strophe',p:{kick:'x.......x.......',snare:'....X.......X...',tomf:'x.x.x.x.x.x.x.x.'}},
  {n:'Rock-Shuffle-Gefühl',s:'strophe',p:{kick:'x.....x...x.....',snare:'....X.......X...',hhc:'X..xX..xX..xX..x'}},
 ],
 metal:[
  {n:'Thrash (Skank-Beat)',s:'strophe refrain',p:{kick:'x...x...x...x...',snare:'..X...X...X...X.',hhc:'x.x.x.x.x.x.x.x.'}},
  {n:'Double-Bass Achtel',s:'refrain solo',p:{kick:'x.x.x.x.x.x.x.x.',snare:'....X.......X...',crash:'X...X...X...X...'}},
  {n:'Double-Bass 16tel',s:'refrain solo outro',p:{kick:'xxxxxxxxxxxxxxxx',snare:'....X.......X...',ride:'X.x.X.x.X.x.X.x.'}},
  {n:'Galopp',s:'strophe pre',p:{kick:'x.xxx.xxx.xxx.xx',snare:'....X.......X...',hhc:'X.x.X.x.X.x.X.x.'}},
  {n:'Groove-Metal',s:'strophe intro',p:{kick:'x..x..x...x.x...',snare:'....X.......X...',hhc:'X.x.X.x.X.x.X.x.'}},
  {n:'Breakdown (Half-Time)',s:'breakdown bridge',p:{kick:'x..x..x...x..x..',snare:'........X.......',crash:'X.......X.......'}},
  {n:'Blastbeat',s:'refrain',p:{kick:'x.x.x.x.x.x.x.x.',snare:'.x.x.x.x.x.x.x.x',crash:'x.x.x.x.x.x.x.x.'}},
  {n:'Moderner Metal-Groove',s:'strophe refrain',p:{kick:'xx..x.xx..x.x...',snare:'....X.......X...',hhc:'X.x.X.x.X.x.X.x.'}},
 ],
 pop:[
  {n:'Pop Standard',s:'strophe pre',p:{kick:'x.......x.x.....',snare:'....X.......X...',hhc:'X.o.X.o.X.o.X.o.'}},
  {n:'Pop Sidestick',s:'strophe intro',p:{kick:'x.......x.x.....',side:'....x.......x...',hhc:'o.o.o.o.o.o.o.o.'}},
  {n:'Four on the Floor',s:'refrain outro',p:{kick:'x...x...x...x...',snare:'....X.......X...',hhc:'x...x...x...x...',hho:'..x...x...x...x.'}},
  {n:'Pop Refrain offen',s:'refrain solo',p:{kick:'x.....x.x.x.....',snare:'....X.......X...',hhs:'X.x.X.x.X.x.X.x.'}},
  {n:'Pop Klatschen',s:'refrain',p:{kick:'x..x..x...x.....',snare:'....X.......X...',clap:'....x.......x...',hhc:'x.x.x.x.x.x.x.x.'}},
  {n:'Tom-Groove',s:'bridge intro',p:{kick:'x.......x.......',tomf:'x..x..x...x..x..',snare:'....X.......X...'}},
  {n:'Half-Time Pop',s:'bridge breakdown',p:{kick:'x.........x.....',snare:'........X.......',hhc:'X.o.X.o.X.o.X.o.'}},
 ],
 funk:[
  {n:'Funk Ghost-Notes',s:'strophe intro',p:{kick:'x.....x...x..x..',snare:'....X..g.g..X..g',hhc:'XoxoXoxoXoxoXoxo'}},
  {n:'Funk offene Hi-Hat',s:'refrain',p:{kick:'x..x..x...x.....',snare:'....X.......X...',hhc:'x.x.x.x.x.x.x...',hho:'..............x.'}},
  {n:'Disco',s:'refrain outro',p:{kick:'x...x...x...x...',snare:'....X.......X...',hhc:'x...x...x...x...',hho:'..x...x...x...x.'}},
  {n:'Linear Funk',s:'strophe bridge',p:{kick:'x..x....x.x.....',snare:'....X..g....X.g.',hhc:'.x.x.x.x.x.x.x.x'}},
  {n:'Half-Time Groove',s:'bridge breakdown',p:{kick:'x.....x...x.....',snare:'..g.g.g.X.g.g.g.',hhc:'x.x.x.x.x.x.x.x.'}},
  {n:'Funk Ride',s:'solo refrain',p:{kick:'x.....x...x..x..',snare:'....X..g....X...',bell:'x.x.x.x.x.x.x.x.'}},
 ],
 jazz:[
  {n:'Swing-Ride',s:'strophe refrain solo intro',p:{ride:'X...x.x.X...x.x.',hhp:'....x.......x...',kick:'g...g...g...g...'}},
  {n:'Two-Feel',s:'strophe intro',p:{ride:'X...x.x.X...x.x.',hhp:'....x.......x...',kick:'o.......o.......'}},
  {n:'Swing mit Comping',s:'refrain solo',p:{ride:'X...x.x.X...x.x.',hhp:'....x.......x...',snare:'......g.......g.',kick:'g...g...g...g...'}},
  {n:'Bossa Nova',s:'strophe bridge',p:{kick:'x..xx..xx..xx..x',side:'x..x..x...x..x..',hhc:'o.o.o.o.o.o.o.o.'}},
  {n:'Jazz-Rock (gerade)',s:'refrain bridge',p:{kick:'x.....x...x.....',snare:'....X..g....X...',ride:'x.x.x.x.x.x.x.x.'}},
 ],
};
/* Fill-Bausteine: je ein Schlag (4×16tel). S=Snare, T=Tom (wandert beim Fill von hoch nach tief), F=Standtom, K=Bassdrum, C=Crash, g=Ghost-Snare */
const DC_FILLS={
 punk:[['S:x.x.'],['S:xxxx'],['T:x.x.'],['S:x.x.','K:x.x.'],['T:xxxx'],['S:xx.x'],['F:x.x.','K:x.x.'],['S:x...','T:..x.'],['S:xxxx','K:x...'],['S:x.xx'],['T:xx.x'],['S:.x.x','K:x.x.'],['F:xxxx'],['S:x.x.','C:..x.'],['T:x...','S:..x.','K:..x.'],['S:xx..','F:..xx']],
 rock:[['S:xxxx'],['T:xxxx'],['S:xx..','T:..xx'],['T:x.x.'],['S:x..x','T:.xx.'],['F:xxxx'],['S:x.xx'],['T:xx.x','K:..x.'],['S:xxx.','K:...x'],['T:x.xx'],['S:xx.x','K:..x.'],['T:x..x','F:.xx.'],['F:x.x.','K:.x.x'],['S:x..x','K:.xx.'],['T:xx..','F:..xx'],['S:..xx','K:x...'],['C:x...','S:..xx']],
 metal:[['S:xxxx','K:xxxx'],['T:xxxx','K:xxxx'],['S:x.x.','T:.x.x','K:xxxx'],['F:xxxx','K:xxxx'],['S:xxxx'],['T:x.xx','K:x.x.'],['S:x..x','F:.xx.','K:xxxx'],['C:x...','K:x.x.','S:..x.'],['T:xxxx','F:....','K:x.x.'],['S:xx..','T:..xx','K:xxxx'],['F:x.x.','T:.x.x','K:xxxx'],['S:x.xx','K:xxxx'],['C:x.x.','K:xxxx'],['T:xx.x','F:..x.','K:xxxx'],['S:xxxx','F:....','K:x.x.']],
 pop:[['S:x.x.'],['S:xxxx'],['T:x.x.'],['S:x.xx'],['T:x..x','K:..x.'],['S:x...','K:..x.'],['S:..xx'],['T:xx..','S:..x.'],['S:xx..'],['F:x.x.'],['S:x..x','K:.x..'],['T:x.x.','F:....'],['S:.x.x'],['C:x...','S:..x.'],['T:..xx','K:x...']],
 funk:[['S:x.gx','K:.x..'],['S:gxgx'],['T:x.x.','K:.x.x'],['S:x..x','T:.x..','K:..x.'],['S:xggx'],['F:x..x','S:..x.'],['S:.x.x','K:x.x.'],['S:x.x.','T:.x..'],['S:g.xg','K:x...'],['S:x.g.','T:...x'],['T:.x.x','K:x...'],['S:gx.x','K:..x.'],['F:.x.x','S:x.x.'],['S:xg.x','T:..x.'],['S:.gxg','K:x...']],
 jazz:[['S:x..x'],['S:..x.','K:x...'],['T:x.x.'],['S:x.g.'],['F:x...','S:..x.'],['S:gxgx'],['S:x...','F:...x'],['T:..x.','K:x...'],['S:..x.'],['T:x...','F:..x.'],['S:g.x.','K:...x'],['F:x..x'],['S:x.x.'],['T:.x..','S:...x'],['K:x..x','S:.x..']],
};
function dcDefaults(){ return {on:true,genre:'punk',grooves:{},human:.35,improv:.15,fills:.15,fillLen:'mix',fillSec:true,cymbals:'normal',endHit:true,seed:1}; }
function dcRand(seed){ let s=(seed*2654435761)>>>0||1; return ()=>{ s^=s<<13; s>>>=0; s^=s>>17; s^=s<<5; s>>>=0; return s/4294967296; }; }
const dcPick=(r,a)=>a[Math.floor(r()*a.length)];
/* Song-Teile aus den Markern im Lineal lesen */
function secType(name){ const n=String(name).toLowerCase();
  return /1-2-3|einz|count|sticks/.test(n)?'count':/intro|anfang/.test(n)?'intro':/pre/.test(n)?'pre':/refrain|chorus|hook/.test(n)?'refrain':/bridge|zwischen/.test(n)?'bridge':/solo/.test(n)?'solo':/break/.test(n)?'breakdown':/schluss|ende|outro/.test(n)?'outro':'strophe'; }
function songForm(){ const M=(S.marks||[]).slice().sort((a,b)=>a.bar-b.bar).filter(m=>m.bar<S.bars);
  if(!M.length) return [{type:'strophe',start:0,bars:S.bars,name:'Strophe'}];
  const F=[]; if(M[0].bar>0) F.push({type:'intro',start:0,bars:M[0].bar,name:'Intro'});
  M.forEach((m,i)=>{ const end=i+1<M.length?M[i+1].bar:S.bars; if(end>m.bar) F.push({type:secType(m.name),start:m.bar,bars:end-m.bar,name:m.name}); });
  return F; }
function setSongForm(F){ let b=0; S.marks=F.map(f=>{ const m={bar:b,name:f.name||DC_SECS[f.type]}; b+=f.bars; return m; }); S.bars=Math.max(1,b); }
function dcGrooveFor(dc,type){ const L=DC_GROOVES[dc.genre]||DC_GROOVES.rock; const g=dc.grooves[type];
  if(g!=null&&g!=='auto'&&L[g]) return L[g];
  const fb={intro:['intro','strophe'],pre:['pre','strophe'],bridge:['bridge','breakdown','strophe'],solo:['solo','refrain'],breakdown:['breakdown','bridge'],outro:['outro','refrain'],strophe:['strophe'],refrain:['refrain']}[type]||['strophe'];
  for(const t of fb){ if(t==='strophe'&&dc.grooves.strophe!=null&&dc.grooves.strophe!=='auto') return L[dc.grooves.strophe]; if(t==='refrain'&&dc.grooves.refrain!=null&&dc.grooves.refrain!=='auto') return L[dc.grooves.refrain];
    const x=L.find(g=>g.s.split(' ').includes(t)); if(x) return x; }
  return L[0]; }
function dcCells(p,gain){ const c={}, n=SPB(); for(const [k,s] of Object.entries(p)) for(let i=0;i<n;i++){ const v=DC_V[s[i%s.length]]; if(v) c[k+':'+i]=Math.round(Math.min(127,v*gain)); } return c; }
const DC_CYM=['crash','crash2','splash','china'];
let CRASH_N=0;
/* Variationen eines Takts (Improvisation) */
function dcVary(c,dc,r,phrasePos){
  const g=dc.genre, N=SPB(), has=(k,i)=>c[k+':'+i]!=null, set=(k,i,v)=>{ if(i<N) c[k+':'+i]=v; };
  const ops=[];
  ops.push(()=>{ const i=dcPick(r,[3,7,11,14,15]); if(!has('snare',i)&&!has('kick',i)) set('kick',i,84); });            // Extra-Bassdrum
  if(g!=='metal') ops.push(()=>{ for(const i of [2,6,10,14,7,15]) if(!has('snare',i)&&r()<.35) set('snare',i,DC_V.g); });   // Ghost-Notes
  if(g==='punk'||g==='rock'||g==='pop') ops.push(()=>{ const hk=Object.keys(c).find(k=>/^hh[cs]:/.test(k)); if(hk){ delete c['hhc:14']; delete c['hhs:14']; set('hho',14,90); } }); // Hi-Hat öffnen
  if(g==='funk') ops.push(()=>{ set('hho',dcPick(r,[6,14]),88); delete c['hhc:'+6]; });
  if(g==='jazz') ops.push(()=>{ set('snare',dcPick(r,[3,6,10,11,14]),DC_V.g+14); });
  if(g==='metal') ops.push(()=>{ for(let i=N-4;i<N;i++) set('kick',i,96); });
  if(phrasePos===3) ops.push(()=>{ set('snare',N-1,80); set('snare',N-2,60); });                                          // Vorschlag ins nächste Viertel
  dcPick(r,ops)();
}
/* Fill bauen: Länge in Schlägen (1–4), ersetzt das Ende des Takts */
function dcFill(c,dc,r,beats,big){
  beats=Math.min(beats,Math.floor(SPB()/4)||1); const start=Math.max(0,SPB()-beats*4), toms=['tom1','tom2','tomf'];
  for(const k of Object.keys(c)){ const [row,st]=k.split(':'); if(+st>=start&&row!=='ride'&&!(dc.genre==='jazz'&&row==='hhp')) delete c[k]; }
  const units=DC_FILLS[dc.genre]||DC_FILLS.rock, base=dc.genre==='jazz'?.72:1;
  for(let b=0;b<beats;b++){ const u=dcPick(r,units), prog=beats===1?(big?2:1):b/(beats-1);
    const tom=toms[Math.min(2,Math.floor(prog*2.99))];
    for(const part of u){ const [L,s]=part.split(':'); const row={S:'snare',T:tom,F:'tomf',K:'kick',C:'crash',g:'snare'}[L];
      for(let i=0;i<4;i++){ const ch=s[i]; if(ch==='.') continue; const step=start+b*4+i; const cres=.72+.28*((b*4+i)/(beats*4));
        c[row+':'+step]=Math.round(Math.min(127,(ch==='g'?DC_V.g:L==='K'?92:104)*cres*base*(big?1.05:1))); } } }
}

/* Echte Takte: Treffer [16tel, Zeile, Stärke, Verschiebung in % eines 16tels] */
function dcRealBar(bar,rows,human,gain){ const c={}, off={}, sc=0.25+human*1.5;
  for(const [st,ri,v,o] of bar){ if(st>=SPB()) continue; const k=rows[ri]+':'+st; c[k]=Math.max(8,Math.min(127,Math.round(v*gain))); if(o) off[k]=Math.max(-.48,Math.min(.48,o/100*sc)); }
  return {c,off}; }
function dcRealPick(pool,dc,type){ const g=dc.grooves[type]; if(g!=null&&g!=='auto'&&pool.beats[g]) return g;
  // bevorzugt Aufnahmen, deren Tempo zum Song passt (auch halb so schnell gespielt passt)
  const td=x=>Math.min(Math.abs(Math.log2(x.bpm/S.bpm)),Math.abs(Math.log2(x.bpm*2/S.bpm))+0.15);
  const idx=pool.beats.map((x,i)=>i).sort((i,j)=>td(pool.beats[i])-td(pool.beats[j])).slice(0,Math.max(4,Math.ceil(pool.beats.length/3)));
  idx.sort((i,j)=>pool.beats[i].d-pool.beats[j].d);
  const n=idx.length, half=Math.floor(n/2), r=dcRand(dc.seed*31+type.length*7)(), loud=(type==='refrain'||type==='solo'||type==='outro');
  if(type==='bridge'||type==='breakdown'||type==='intro') return idx[Math.floor(r*Math.max(1,half))];
  return loud?idx[half+Math.floor(r*(n-half))]:idx[Math.floor(r*Math.max(1,half))]; }

/* „Normaler Drummer“: ruhige Takte ohne eingebaute Fills finden und als 4- oder 2-Takt-Schleife halten */
const DC_FILLROWS=new Set(['tom1','tom2','tomf']);
function dcBarBusy(bar,rows){ let toms=0,sn=0; for(const h of bar){ const r=rows[h[1]]; if(DC_FILLROWS.has(r)) toms++; if(r==='snare'&&h[2]>50) sn++; } return {toms,sn}; }
function dcCleanLoop(perf,rows,seed){ if(perf._loops) return perf._loops[seed%perf._loops.length];
  const B=perf.bars.map(b=>dcBarBusy(b,rows)), med=B.map(x=>x.sn).sort((a,b)=>a-b)[B.length>>1]||0;
  const clean=B.map(x=>x.toms<2&&x.sn<=med+2), loops=[];
  for(const L of [4,2,1]){ for(let i=0;i+L<=perf.bars.length;i++){ let ok=true; for(let k=0;k<L;k++) ok=ok&&clean[i+k]; if(ok) loops.push({i,L}); } if(loops.length) break; }
  if(!loops.length) loops.push({i:0,L:1});
  perf._loops=loops; perf._clean=clean.map((c,i)=>c?i:-1).filter(i=>i>=0); return loops[seed%loops.length]; }
/* Kompletten Schlagzeug-Part erzeugen */
/* MARKY */
/* ============================================================
   MARKY RAMONE – aus der Analyse von 13 Ramones-Aufnahmen:
   · Snare stur auf 2 und 4, Bassdrum 1+3 (oft „bumbum – tschak – bumbum – tschak“)
   · Becken durchgehend Achtel, betont auf 2 und 4; Strophe meist Hi-Hat zu/scheppernd, ab und zu geöffnet
   · Refrain: Hi-Hat-Teppich, Crash- oder Ride-Rauschen
   · Fills selten, fast nur am Ende von 4er/8er-Gruppen: meist nur ein Snare-Anschubser auf „4 und“,
     sonst Snare-Achtel, Snare-16tel mit Hängetom → Standtom runter, kurze Kombis; nur 2 Toms
   ============================================================ */
function markyDefaults(){ return {kick:'gemischt',verseHat:'wechsel',chorus:'wechsel',open:.3,intro:'fill'}; }
function markyBars(tr){
  const dc=tr.dc, mk=dc.mk=Object.assign(markyDefaults(),dc.mk||{}), r=dcRand(dc.seed*131+7), F=songForm(), bars=[], N=SPB(), E=2, B=Math.max(2,Math.round(beatT()/TPS));
  let crashLR=0; const crash=()=>((crashLR++%2)&&(!drumLayout||!drumLayout()||drumLayout().has('crash2')))?'crash2':'crash';
  const kickSet=()=>{ const k=mk.kick, x=k==='gerade'?0:k==='doppelt'?2:k==='bumbum'?1:(()=>{ const q=r(); return q<.55?1:q<.8?0:2; })(); return x===0?[0,2*B]:x===1?[0,2*B,2*B+E]:[0,E,2*B,2*B+E]; };
  const chorusMode=(si)=>mk.chorus==='wechsel'?['teppich','crash','teppich','ride'][si%4]:mk.chorus;
  let refrainN=0;
  F.forEach((sec,si)=>{
    if(sec.type==='count'){ for(let j=0;j<sec.bars;j++){ const c={}; for(let i=0;i<N;i+=B) c['side:'+i]=100; bars[sec.start+j]={c,fill:false,name:'Einzählen'}; } return; }
    const chorus=sec.type==='refrain'||sec.type==='solo'||sec.type==='outro', pre=sec.type==='pre';
    const cm=chorus?chorusMode(refrainN++):null; let kicks=kickSet();
    const last=si===F.length-1, next=F[si+1];
    for(let j=0;j<sec.bars;j++){ const bar=sec.start+j, c={}, h={}; let fill=false, name=chorus?'Marky Refrain ('+cm+')':'Marky '+DC_SECS[sec.type];
      if(j%4===0&&mk.kick==='gemischt') kicks=kickSet();
      // Fill-Intro wie bei „It's Gonna Be Alright“
      if(sec.type==='intro'&&si===0&&mk.intro==='fill'&&j===0){ for(let i=0;i<N;i++){ const ph=i/N; c[(ph<.5?'snare':ph<.75?'tom1':'tomf')+':'+i]=Math.round(85+30*ph); } c['kick:0']=110; bars[bar]={c,h,fill:true,name:'Fill-Intro'}; continue; }
      // Becken-Teppich
      for(let i=0;i<N;i+=E){ const beat=i%B===0, two4=i===B||i===3*B, v=Math.round(clamp((two4?110:beat?96:80)+(r()-.5)*14,60,124));   // Hand ist nie ganz gleich
        if(chorus&&cm==='crash'){ c['crash:'+i]=Math.round(v*.92); }
        else if(chorus&&cm==='ride'){ c['ride:'+i]=v; if(two4&&r()<.25) { delete c['ride:'+i]; c['bell:'+i]=100; } }
        else { c['hhc:'+i]=v; const o=chorus?88:pre?55:mk.verseHat==='zu'?8:30; h[i]=Math.round(clamp(o+(r()-.5)*(o>20?16:6)+(beat?-3:3),0,100)); } }
      if(!chorus&&mk.verseHat==='wechsel'&&r()<mk.open){ const at=r()<.7?3*B+E:B+E; h[at]=78; }   // ab und zu die Hi-Hat aufmachen
      if(!chorus&&mk.verseHat==='wechsel'&&j%4===3&&r()<mk.open*.8) for(let i=2*B;i<N;i+=E) h[i]=Math.max(h[i]||0,60);
      for(const k of kicks) c['kick:'+k]=k===0?116:104;
      c['snare:'+B]=116; c['snare:'+3*B]=118;
      // Crash auf die Eins am Teil-Anfang
      if(j===0&&!(sec.type==='intro'&&si===0&&mk.intro!=='fill')){ c[crash()+':0']=120; c['kick:0']=118; if(cm!=='crash') delete c['hhc:0']; }
      // Fills: selten, am Ende von 4er-/8er-Gruppen und vor neuen Teilen
      const endSec=j===sec.bars-1&&!last&&dc.fillSec!==false, p4=(j+1)%4===0, p8=(j+1)%8===0;
      if(endSec||(p4&&r()<dc.fills*(p8?1.6:1))){
        const big=endSec&&next&&(next.type==='refrain'||next.type==='solo'), q=r();
        const type=big?(q<.45?'runter':q<.75?'achtel':q<.9?'kombi':'anstoss'):endSec?(q<.4?'anstoss':q<.7?'runter':q<.85?'achtel':'kombi'):(q<.65?'anstoss':q<.8?'runter':q<.9?'achtel':'kombi');
        const clear=from=>{ for(const k of Object.keys(c)){ const col=+k.split(':')[1]; if(col>=from&&!/^kick:0$/.test(k)) delete c[k]; } for(const k of Object.keys(h)) if(+k>=from) delete h[k]; };
        if(type==='anstoss'){ c['snare:'+(3*B+E)]=100; name='Anstoß'; }
        else if(type==='achtel'){ clear(0); for(let i=0;i<N;i+=E) c['snare:'+i]=Math.round(84+i/N*36); c['kick:0']=112; name='Fill: Snare-Achtel'; }
        else if(type==='runter'){ clear(2*B); const s16=B/4; for(let i=2*B;i<N;i+=s16){ const ph=(i-2*B)/(2*B); c[(ph<.5?'snare':ph<.75?'tom1':'tomf')+':'+i]=Math.round(96+ph*22); } c['kick:'+2*B]=108; name='Fill: Snare → Toms'; }
        else { clear(2*B); const s16=B/4; [['snare',0],['snare',s16],['tom1',2*s16],['kick',3*s16],['tomf',4*s16],['tomf',5*s16],['snare',6*s16],['kick',7*s16]].forEach(([d,o],i)=>c[d+':'+(2*B+o)]=100+i*2); name='Fill: Kombi'; }
        fill=type!=='anstoss'; }
      if(last&&j===sec.bars-1&&dc.endHit){ for(const k of Object.keys(c)) delete c[k]; for(const k of Object.keys(h)) delete h[k]; c[crash()+':0']=124; c['kick:0']=120; c['snare:0']=112; name='Schluss'; }
      for(const k of Object.keys(c)){ const v=c[k]+(r()*2-1)*dc.human*14; c[k]=Math.max(10,Math.min(127,Math.round(v))); }
      if(typeof mapToLayout==='function') mapToLayout(c,null);
      bars[bar]={c,h,fill,name}; } });
  return bars; }

function dcGenerate(tr){
  const dc=tr.dc, r=dcRand(dc.seed*977+3), F=songForm(), bars=[]; CRASH_N=0;
  const fl=dc.fillLen; const len=(atSec,big)=>fl==='kurz'?1:fl==='mittel'?2:fl==='lang'?4:(atSec&&big?dcPick(r,[2,4,4]):dcPick(r,[1,1,2]));
  const RP=dc.genre==='marky'?null:dcRealOn(dc)?dcRealPool(dc.genre):null;
  if(dc.genre==='marky') markyBars(tr).forEach((x,i)=>bars[i]=x); else
  F.forEach((sec,si)=>{ if(sec.type==='count'){ for(let j=0;j<sec.bars;j++){ const c={}, bt=beatT()/TPS; for(let i=0;i<SPB();i+=bt) c['side:'+i]=100; bars[sec.start+j]={c,fill:false,name:'Einzählen'}; } return; }
    const G=dcGrooveFor(dc,sec.type), loud=sec.type==='refrain'||sec.type==='solo'?1.04:sec.type==='intro'||sec.type==='bridge'?.94:1;
    const next=F[si+1], last=si===F.length-1;
    const perf=RP?RP.beats[dcRealPick(RP,dc,sec.type)]:null, loop=perf?dcCleanLoop(perf,RP.rows,dc.seed+sec.type.length):null;
    for(let j=0;j<sec.bars;j++){ const bar=sec.start+j, pp=j%4; let c, off=null, fill=false;
      if(perf){ let bi=loop.i+(j%loop.L);   // hält seinen Groove wie ein normaler Drummer
        if((j+1)%4===0&&r()<dc.improv*.6&&perf._clean.length>1) bi=perf._clean[Math.floor(r()*perf._clean.length)];   // nur selten: kleine Variation am Phrasenende
        if(dc.improv>.5&&j>0&&r()<(dc.improv-.5)*.9) bi=Math.floor(r()*perf.bars.length);   // Regler weit oben: der Drummer wird wild und spielt alles, was er drauf hat
        const R=dcRealBar(perf.bars[bi],RP.rows,dc.human,loud); c=R.c; off=R.off; }
      else c=dcCells(G.p,loud);
      if(dc.cymbals==='aus') for(const k of Object.keys(c)) if(/^(crash|splash)/.test(k)) delete c[k];
      if(!perf&&j>0&&r()<dc.improv*.55) dcVary(c,dc,r,pp);
      // Crash auf die Eins: am Anfang eines Teils und nach einem Fill
      const afterFill=bars[bar-1]?.fill; if(dc.cymbals!=='aus'&&(j===0&&(sec.type!=='intro'||si>0)||(afterFill&&dc.cymbals==='normal'))){ const two=!drumLayout||!drumLayout()||drumLayout().has('crash2'); c[(two&&(CRASH_N++%2))?'crash2:0':'crash:0']=118; c['kick:0']=c['kick:0']||100; delete c['hhc:0']; delete c['hhs:0']; }
      const endOfSec=j===sec.bars-1;
      const doFill=(beats,big)=>{ if(RP&&RP.fills.length){ const FF=RP._fsorted||(RP._fsorted=RP.fills.slice().sort((a,b)=>Math.abs(Math.log2(a.bpm/S.bpm))-Math.abs(Math.log2(b.bpm/S.bpm)))), F2=FF[Math.floor(r()*Math.min(FF.length,Math.max(3,Math.ceil(FF.length/3))))], R2=dcRealBar(F2.bar,RP.rows,dc.human,loud*(big?1.04:1)), st0=Math.max(0,SPB()-beats*4);
          for(const k of Object.keys(c)){ if(+k.split(':')[1]>=st0&&!/^ride/.test(k)){ delete c[k]; if(off) delete off[k]; } }
          for(const [k,v] of Object.entries(R2.c)){ if(+k.split(':')[1]>=st0){ c[k]=v; if(R2.off[k]){ off=off||{}; off[k]=R2.off[k]; } } } }
        else dcFill(c,dc,r,beats,big); };
      if(endOfSec&&!last&&dc.fillSec&&sec.bars>=1){ doFill(len(true,next&&(next.type==='refrain'||next.type==='solo'||next.type==='outro')),true); fill=true; }
      else if(!endOfSec&&j>0){ const p8=(j+1)%8===0, p4=(j+1)%4===0;
        const p2=(j+1)%2===0;
        if((p8&&r()<dc.fills)||(p4&&!p8&&r()<dc.fills*.8)){ doFill(len(false,false),false); fill=true; }
        else if(p2&&!p4&&r()<dc.fills*.25){ doFill(1,false); fill=true; }
        else if(p4&&r()<dc.improv*.3){ doFill(1,false); fill=true; } }
      if(last&&endOfSec&&dc.endHit){ c={}; off=null; c['crash:0']=124; c['kick:0']=118; if(dc.genre!=='jazz') c['snare:0']=110; }
      // Menschlich: Lautstärken schwanken, Betonungen bleiben
      for(const k of Object.keys(c)){ const v=c[k]+(r()*2-1)*dc.human*(perf?6:16); c[k]=Math.max(8,Math.min(127,Math.round(v))); }
      if(typeof mapToLayout==='function') mapToLayout(c,off);
      if(off) for(const k of Object.keys(off)) if(c[k]==null) delete off[k];
      bars[bar]={c,off,fill,name:fill?'Fill':perf?('Echt: '+perf.n):G.n}; } });
  tr.patterns.length=Math.max(NPAT,Math.min(tr.patterns.length,NPAT)); tr.patterns.length=NPAT;
  const seen=new Map();
  tr.arr=tr.arr||[];
  for(let b=0;b<S.bars;b++){ const x=bars[b]; if(!x){ tr.arr[b]=null; continue; }
    const key=JSON.stringify([Object.keys(x.c).sort().map(k=>[k,x.c[k],x.off&&x.off[k]||0]),x.h||null]);
    if(!seen.has(key)){ seen.set(key,tr.patterns.length); tr.patterns.push({name:x.name,cells:x.c,off:x.off&&Object.keys(x.off).length?x.off:undefined,hopen:x.h&&Object.keys(x.h).length?x.h:undefined,dc:true,fill:x.fill}); }
    tr.arr[b]=seen.get(key); }
  tr.arr.length=Math.max(tr.arr.length,S.bars);
  for(let b=S.bars;b<tr.arr.length;b++) if(tr.arr[b]>=NPAT) tr.arr[b]=null;
  if(tr.cur>=tr.patterns.length) tr.cur=0;
}
/* ---------- Oberfläche ---------- */
function renderDrummer(body,tr){
  const dc=tr.dc, regen=()=>{ mut(()=>dcGenerate(tr)); syncGraph&&syncGraph(); drawLanes(); renderTracks(); renderPanel(); };
  const wrap=el('div','cards dcwrap'); body.appendChild(wrap);
  /* Stil & Grooves */
  const c1=card(wrap,'🤖 Drumcomputer','Der Drumcomputer spielt das ganze Schlagzeug für den Song – mit Grooves je Song-Teil, Fills und kleinen Improvisationen.');
  const sel=(parent,label,val,opts,on,help)=>{ const d=el('div','ctl'); if(help) d.dataset.help=help; d.appendChild(el('label','',label)); const s=el('select'); for(const [k,v] of opts) s.appendChild(new Option(v,k)); s.value=String(val); s.onchange=()=>on(s.value); d.appendChild(s); d.appendChild(el('span')); parent.appendChild(d); return s; };
  sel(c1,'Stil',dc.genre,Object.entries(DC_GENRES),v=>{ dc.genre=v; dc.grooves={}; regen(); if(v==='jazz'&&S.swing<.3) toast('Tipp für Jazz: oben „Swing“ auf etwa 60 % stellen – dann swingt das Ride-Becken richtig.',7000); },'Welche Art Schlagzeuger: Punk, Rock, Metal, Pop, Funk oder Jazz. Grooves und Fills passen sich an.');
  if(dc.genre==='marky'){ const mk=dc.mk=Object.assign(markyDefaults(),dc.mk||{}); const set=(k,v)=>{ mk[k]=v; regen(); };
    sel(c1,'Bassdrum',mk.kick,[['gemischt','Gemischt wie Marky'],['bumbum','bum – tschak – bumbum – tschak'],['gerade','bum – tschak – bum – tschak'],['doppelt','bumbum – tschak – bumbum – tschak']],v=>set('kick',v),'Welches Bassdrum-Muster. „Gemischt“ wechselt alle 4 Takte so, wie es in den Ramones-Aufnahmen vorkommt.');
    sel(c1,'Hi-Hat Strophe',mk.verseHat,[['wechsel','Zu, ab und zu offen (Marky)'],['zu','Geschlossen, knackig'],['locker','Geschlossen, scheppernd']],v=>set('verseHat',v),'Wie die Hi-Hat in Strophe/Intro/Bridge klingt. „Zu, ab und zu offen“: meist locker-geschlossen, gelegentlich aufgemacht.');
    sel(c1,'Refrain-Becken',mk.chorus,[['wechsel','Abwechselnd (Teppich, Crash, Ride)'],['teppich','Hi-Hat-Teppich'],['crash','Crash-Rauschen'],['ride','Ride-Becken']],v=>set('chorus',v),'Was im Refrain rauscht: der offene Hi-Hat-Teppich, Achtel auf dem Crash oder auf dem Ride.');
    sel(c1,'Intro',mk.intro,[['fill','Mit Fill-Intro (wie „It\'s Gonna Be Alright“)'],['groove','Direkt mit Groove']],v=>set('intro',v),'Wie der Song beginnt.');
    { const r2=ctl(c1,'Hi-Hat aufmachen',mk,'open',0,1,.01,{help:'Wie oft Marky in der Strophe die Hi-Hat kurz öffnet.',fmt:fPct,on:()=>{}}); r2.addEventListener('change',regen); }
    c1.appendChild(el('div','pdesc','Analysiert aus 13 Ramones-Aufnahmen: Snare stur auf 2 und 4, gerade Achtel ohne Swing, Fills selten und kurz – meist nur ein Snare-Anschubser. Nur 2 Toms (Hängetom + Standtom). Tempo am besten 160–250 BPM.'));
    if(S.bpm<150) c1.appendChild(el('div','pdesc','💡 Tipp: Die Ramones spielen meist 160–250 BPM – oben das Tempo hochdrehen.')); }
  const RP=dc.genre==='marky'?null:dcRealPool(dc.genre);
  if(RP){ sel(c1,'Spielweise',dcRealOn(dc)?'1':'0',[['1','🎙 Echter Drummer (Aufnahmen)'],['0','🧩 Baukasten (generiert)']],v=>{ dc.real=v==='1'; dc.grooves={}; regen(); },'Echter Drummer: Grooves und Fills aus echten Aufnahmen von Schlagzeugern (Groove MIDI Dataset von Google, CC-BY 4.0) – mit ihrem echten Timing und ihren Betonungen. Baukasten: Krachkeller setzt Beats und Fills selbst zusammen.');
    if(SPB()!==16) c1.appendChild(el('div','pdesc','Echte Aufnahmen gibt es nur im 4/4-Takt – hier spielt der Baukasten.')); }
  const F=songForm(), types=[...new Set(F.map(f=>f.type))].filter(t=>t!=='count'); if(!types.includes('refrain')) types.push('refrain'); if(!types.includes('strophe')) types.unshift('strophe');
  const L=DC_GROOVES[dc.genre]||DC_GROOVES.rock;
  const CYM={hhc:'Hi-Hat zu',hho:'Hi-Hat offen',ride:'Ride',crash:'Crash'};
  if(dc.genre!=='marky') for(const t of types){ const cur=dc.grooves[t]??'auto';
    if(dcRealOn(dc)){ const ai=dcRealPick(RP,{...dc,grooves:{...dc.grooves,[t]:'auto'}},t), nm=g=>`${g.n} · ${g.bpm} BPM · ${CYM[g.cym]||g.cym} · ${g.d<14?'sparsam':g.d<22?'mittel':'dicht'}`;
      sel(c1,'Groove '+DC_SECS[t],cur,[['auto','Automatisch ('+nm(RP.beats[ai])+')'],...RP.beats.map((g,i)=>[String(i),'🎙 '+nm(g)])],v=>{ dc.grooves[t]=v==='auto'?'auto':+v; regen(); },'Welche echte Aufnahme in diesem Song-Teil gespielt wird. Die Liste ist von sparsam nach dicht sortiert.'); continue; }
    const auto=dcGrooveFor({...dc,grooves:{...dc.grooves,[t]:'auto'}},t);
    sel(c1,'Groove '+DC_SECS[t],cur,[['auto','Automatisch ('+auto.n+')'],...L.map((g,i)=>[String(i),g.n])],v=>{ dc.grooves[t]=v==='auto'?'auto':+v; regen(); },'Welcher Beat in diesem Song-Teil gespielt wird.'); }
  const bt=el('div','tool'); const dice=el('button','primary','🎲 Neu spielen'); dice.dataset.help='Gleiche Einstellungen, aber der Drummer spielt es neu – andere Fills, andere Improvisationen.';
  dice.onclick=()=>{ dc.seed=(dc.seed%9973)+1+Math.floor(Math.random()*50); regen(); toast('🥁 Neu eingespielt – Take '+dc.seed); };
  const lis=el('button','','▶ Anhören'); lis.onclick=()=>{ if(!Live.playing) play(); };
  bt.append(dice,lis); c1.appendChild(bt);
  /* Spielweise */
  const c2=card(wrap,'🎚 Spielweise');
  const rg=(label,key,help,fmt)=>{ const r=ctl(c2,label,dc,key,0,1,.01,{help,fmt:fmt||fPct,on:()=>{}}); r.addEventListener('change',regen); };
  rg('Menschlich','human','Wie lebendig gespielt wird: Lautstärken schwanken und das Timing ist minimal ungenau – wie bei einem echten Drummer. 0 = Maschine.');
  rg('Improvisieren','improv','Wie oft der Drummer kleine Extras einbaut: zusätzliche Bassdrums, Ghost-Notes, offene Hi-Hat, kleine Vorschläge.');
  rg('Fills in den Teilen','fills','Wie oft innerhalb eines Song-Teils ein Fill kommt (am Ende von 4er- und 8er-Gruppen). 0 = nur vor neuen Teilen.');
  sel(c2,'Fill-Länge',dc.fillLen,[['mix','Gemischt (vor Refrain länger)'],['kurz','Kurz (1 Schlag)'],['mittel','Mittel (2 Schläge)'],['lang','Lang (ganzer Takt)']],v=>{ dc.fillLen=v; regen(); },'Wie lang die Fills sind. „Gemischt“ macht es wie echte Drummer: innen kurz, vor dem Refrain lang.');
  sel(c2,'Fill vor neuem Teil',dc.fillSec?'1':'0',[['1','Ja'],['0','Nein']],v=>{ dc.fillSec=v==='1'; regen(); },'Vor jedem neuen Song-Teil (z. B. Strophe → Refrain) einen Fill spielen.');
  sel(c2,'Becken',dc.cymbals,[['normal','Crash am Teil-Anfang und nach Fills'],['sparsam','Crash nur am Teil-Anfang'],['aus','Keine Crash-Becken']],v=>{ dc.cymbals=v; regen(); },'Wie viele Crash-Becken der Drummer spielt. Hi-Hat und Ride kommen aus dem gewählten Groove.');
  sel(c2,'Schlussschlag',dc.endHit?'1':'0',[['1','Ja – Crash am Ende'],['0','Nein']],v=>{ dc.endHit=v==='1'; regen(); },'Im letzten Takt ein großer Schlussschlag statt Groove.');
  /* Song-Aufbau */
  const c3=card(wrap,'🧩 Song-Aufbau','Aus welchen Teilen dein Song besteht. Die Teile stehen auch oben im Lineal.');
  const FF=F.map(f=>({type:f.type,bars:f.bars,name:f.name}));
  const save=()=>{ mut(()=>{ setSongForm(FF); dcGenerate(tr); }); renderAll(); };
  FF.forEach((f,i)=>{ const d=el('div','tool dcrow');
    const s=el('select'); for(const [k,v] of Object.entries(DC_SECS)) s.appendChild(new Option(v,k)); s.value=f.type; s.onchange=()=>{ f.type=s.value; f.name=DC_SECS[s.value]; save(); };
    const n=el('input'); n.type='number'; n.min=1; n.max=64; n.value=f.bars; n.style.width='56px'; n.onchange=()=>{ f.bars=Math.max(1,Math.min(64,+n.value||1)); save(); };
    const up=el('button','mini','↑'); up.disabled=!i; up.onclick=()=>{ [FF[i-1],FF[i]]=[FF[i],FF[i-1]]; save(); };
    const x=el('button','mini','✕'); x.disabled=FF.length<2; x.onclick=()=>{ FF.splice(i,1); save(); };
    d.append(s,n,el('span','pdesc','Takte'),up,x); c3.appendChild(d); });
  const add=el('button','','＋ Teil'); add.onclick=()=>{ const lastT=FF[FF.length-1]?.type; const t=lastT==='strophe'?'refrain':'strophe'; FF.push({type:t,bars:8,name:DC_SECS[t]}); save(); };
  c3.appendChild(add);
  c3.appendChild(el('div','pdesc',`Insgesamt ${S.bars} Takte. Andere Spuren bleiben, wie sie sind – Gitarre und Bass musst du für neue Takte selbst ergänzen (z. B. im 🧱 Baukasten).`));
  const off=el('button','ghost','Drumcomputer aus (Beat bleibt, wird zu normalen Patterns)'); off.dataset.help='Schaltet den Drumcomputer ab. Der zuletzt gespielte Beat bleibt erhalten, ändert sich aber nicht mehr.';
  off.onclick=()=>{ mut(()=>{ tr.dc.on=false; }); renderPanel(); toast('Drumcomputer aus – der Beat bleibt so, wie er ist.'); };
  c3.appendChild(off);
  const ed=el('button','primary','✏️ Beat Takt für Takt selbst bearbeiten'); ed.dataset.help='Übernimmt den Beat des Drumcomputers als normale Patterns – danach kannst du jeden Schlag einzeln ändern (Stärke, dazu, weg). Doppelklick auf einen Takt in der Schlagzeug-Spur öffnet ihn im Raster.';
  ed.onclick=()=>{ mut(()=>{ tr.dc.on=false; }); const b0=tr.arr.findIndex(x=>x!=null); if(b0>=0) tr.cur=tr.arr[b0]; renderPanel(); drawLanes(); toast('✏️ Jetzt gehört der Beat dir: Doppelklick auf einen Takt in der Schlagzeug-Spur öffnet ihn im Raster. Gleiche Takte teilen sich ein Pattern – per Rechtsklick „🧬 Nur diesen Block ändern“ machst du einen Takt unabhängig.',10000); };
  c3.appendChild(ed);
}
