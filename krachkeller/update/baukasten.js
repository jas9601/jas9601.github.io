'use strict';
/* ============================================================
   KRACHKELLER – Baukasten: fertige Song-Bausteine (wie Loops im Music Maker),
   aber aus echten Instrumenten gespielt und mit frei wählbaren Akkorden.
   ============================================================ */

/* ---- Akkorde als Text: "E5 A5 B5", "Am F C G", "C#m7 F#9" ---- */
function parseChords(txt){
  const out=[];
  for(const tok of String(txt).split(/[\s,|;/–-]+/).filter(Boolean)){
    const m=/^([A-Ha-h])(#|b|is|es)?(m7|maj|m|7|9|5|\+)?$/.exec(tok.trim()); if(!m) continue;
    const L=m[1].toUpperCase(); let pc={C:0,D:2,E:4,F:5,G:7,A:9,B:11,H:11}[L]; if(m[2]) pc+=(m[2]==='#'||m[2]==='is')?1:-1;
    const q=m[3]||''; const type=q==='5'?'P':q==='m'?'min':q==='7'?'7':q==='m7'?'m7':q==='9'?'9':'maj';
    out.push({root:(pc+12)%12,type});
  }
  return out;
}
const chordsText=list=>list.map(chordLabel).join(' ');
const PROGS=[
  {n:'Punk I–IV–V–IV',d:[[0,'M'],[5,'M'],[7,'M'],[5,'M']]},
  {n:'Pop-Punk I–V–vi–IV',d:[[0,'M'],[7,'M'],[9,'m'],[5,'M']]},
  {n:'Rock I–♭VII–IV–I',d:[[0,'M'],[10,'M'],[5,'M'],[0,'M']]},
  {n:'Moll i–♭VI–♭III–♭VII',d:[[0,'m'],[8,'M'],[3,'M'],[10,'M']]},
  {n:'Metal i–♭VI–♭VII–i',d:[[0,'m'],[8,'M'],[10,'M'],[0,'m']]},
  {n:'Melancholisch vi–IV–I–V',d:[[9,'m'],[5,'M'],[0,'M'],[7,'M']]},
  {n:'Blues 12 Takte',d:[[0,'7'],[0,'7'],[0,'7'],[0,'7'],[5,'7'],[5,'7'],[0,'7'],[0,'7'],[7,'7'],[5,'7'],[0,'7'],[7,'7']]},
  {n:'Doom i–♭II–i–♭VII',d:[[0,'m'],[1,'M'],[0,'m'],[10,'M']]},
];
function progChords(prog,key,power){ return prog.d.map(([deg,q])=>({root:(key+deg)%12,type:power?'P':q==='M'?'maj':q==='m'?'min':q})); }

/* ---- Bausteine aus allen Vorlagen und Bibliotheken bauen ---- */
let BLOCKS=null;
function buildBlocks(){
  const B=[]; let n=0;
  const pick=(v,k)=>v==null?null:Array.isArray(v)?v[k%v.length]:v;
  for(const T of TEMPLATES){
    const style=T.n.replace(/\\'/g,"'"), seen=new Set();
    for(const [sec,bars,dd,gg] of T.song){
      if(seen.has(sec)||sec.startsWith('1-2')) continue; seen.add(sec);
      const nb=Math.min(bars,8), drums=[], gtr=[], bass=[], chords=[];
      for(let k=0;k<nb;k++){
        const di=pick(dd,k), gi=pick(gg,k);
        drums.push(di!=null?T.drums[di]:null);
        if(gi==null){ gtr.push(null); bass.push(null); continue; }
        const gp=T.gtr[gi], cs=new Array(16).fill(0), order=[];
        for(let s=0;s<16;s++){ const ci=typeof gp.c==='number'?gp.c:parseInt(gp.c[s],16); if(!order.includes(ci)) order.push(ci); cs[s]=order.indexOf(ci); }
        order.forEach(ci=>chords.push({...T.chords[ci]}));
        gtr.push({r:gp.r,cs});
        if(T.bassPats){ const bp=T.bassPats[gi]; bass.push(bp?{r:bp.r,oct:[...bp.r].map((ch,s)=>{ const d=/\d/.test(bp.n[s]||'')?+bp.n[s]:+bp.n[0]; return d%2===1; })}:'follow'); }
        else bass.push(T.bassR==='follow'?'follow':{r:T.bassR});
      }
      const base={style,bars:nb,bpm:T.bpm,swing:T.swing,human:T.human,kitP:T.kitP,gtrP:T.gtrP,bassP:T.bassP,chords};
      const hasG=gtr.some(Boolean);
      if(hasG) B.push({id:'b'+(n++),kind:'band',name:sec,...base,drums,gtr,bass});
      B.push({id:'b'+(n++),kind:'drums',name:sec,...base,drums});
      if(hasG){ B.push({id:'b'+(n++),kind:'guitar',name:sec,...base,gtr}); B.push({id:'b'+(n++),kind:'bass',name:sec,...base,gtr,bass}); }
    }
  }
  for(const g of GROOVES) B.push({id:'b'+(n++),kind:'drums',name:g.n,style:'Grooves & Fills',bars:1,drums:[g.p],chords:[]});
  for(const g of GTR_RHYTHMS) B.push({id:'b'+(n++),kind:'guitar',name:g.n,style:'Rhythmen',bars:1,gtr:[{r:g.r,cs:new Array(16).fill(0)}],chords:[{root:4,type:'P'}]});
  for(const g of BASS_RHYTHMS) B.push({id:'b'+(n++),kind:'bass',name:g.n,style:'Rhythmen',bars:1,gtr:[{r:'d...............',cs:new Array(16).fill(0)}],bass:[{r:g.r}],chords:[{root:4,type:'P'}]});
  return B;
}

/* ---- Baustein in Spuren schreiben ---- */
function patSig(cells,vel){ return JSON.stringify(Object.keys(cells).sort().map(k=>[k,cells[k]]))+JSON.stringify(vel||{}); }
function allocPattern(tr,cells,name){
  const sig=patSig(cells); const used=new Set(tr.arr.filter(x=>x!=null));
  for(let i=0;i<tr.patterns.length;i++) if(Object.keys(tr.patterns[i].cells).length&&patSig(tr.patterns[i].cells,tr.patterns[i].vel)===sig) return i;
  for(let i=0;i<tr.patterns.length;i++) if(!used.has(i)&&!Object.keys(tr.patterns[i].cells).length){ tr.patterns[i]={name,cells}; return i; }
  return null;
}
function chordRow(g,ch){ let i=g.chords.findIndex(c=>c.root===ch.root&&c.type===ch.type); if(i<0){ if(g.chords.length>=10){ i=g.chords.findIndex(c=>c.root===ch.root); return i<0?0:i; } g.chords.push({root:ch.root,type:ch.type}); i=g.chords.length-1; } return i; }
/* schreibt Baustein ab Takt start; gibt Anzahl nicht untergebrachter Takte zurück */
function writeBlock(bl,chords,start,reps,T){ // T: {d,g,b} Zielspuren (können fehlen)
  let full=0, ci=0; const total=bl.bars*reps; const take=()=>{ const c=chords.length?chords[ci%chords.length]:{root:4,type:'P'}; ci++; return c; };
  for(let k=0;k<total;k++){
    const bk=k%bl.bars, bar=start+k;
    if(T.d&&bl.drums&&bl.drums[bk]){ const pi=allocPattern(T.d,drumCells(bl.drums[bk]),bl.name); if(pi==null) full++; else T.d.arr[bar]=pi; }
    const gp=bl.gtr&&bl.gtr[bk]; if(!gp) continue;
    const nCh=Math.max(...gp.cs)+1, local=[]; for(let j=0;j<nCh;j++) local.push(take());
    if(T.g){ const rows=local.map(c=>chordRow(T.g,c)), cells={}; for(let s=0;s<16;s++){ const ch=gp.r[s]; if(ch&&ch!=='.') cells[rows[gp.cs[s]]+':'+s]=ch; }
      const pi=allocPattern(T.g,cells,local.map(chordLabel).filter((v,i,a)=>a.indexOf(v)===i).join('-')); if(pi==null) full++; else T.g.arr[bar]=pi; }
    if(T.b){ const bs=bl.bass?bl.bass[bk]:'follow', cells={};
      const rowOf=(c,oct)=>{ const pc=c.root; if(oct){ let i=T.b.notes.findIndex(n=>n.midi===28+((pc-4+12)%12)+12); if(i<0){ T.b.notes.push({midi:28+((pc-4+12)%12)+12}); i=T.b.notes.length-1; } return i; } return bassRowForPc(T.b,pc); };
      if(bs==='follow'||!bs){ for(let s=0;s<16;s++){ const ch=gp.r[s]; if(!ch||ch==='.') continue; cells[(ch==='s'?0:rowOf(local[gp.cs[s]]))+':'+s]= ch==='x'?'g':ch==='s'?'s':'o'; } }
      else { for(let s=0;s<16;s++){ const ch=bs.r[s]; if(!ch||ch==='.') continue; cells[rowOf(local[gp.cs[s]],bs.oct&&bs.oct[s])+':'+s]=ch; } }
      const pi=allocPattern(T.b,cells,bl.name); if(pi==null) full++; else T.b.arr[bar]=pi; }
  }
  return full;
}

/* ---- Oberfläche ---- */
const BK={kind:'band',style:'',sel:null,key:4,power:true,chords:'',edited:false,start:null,reps:1,tempo:true};
function bkFiltered(){ return BLOCKS.filter(b=>(BK.kind==='alle'||b.kind===BK.kind)&&(!BK.style||b.style===BK.style)); }
function renderBaukasten(body){
  if(!BLOCKS) BLOCKS=buildBlocks();
  const wrap=el('div','bk'); body.appendChild(wrap);
  // Filter
  const f=el('div','col'); wrap.appendChild(f);
  f.appendChild(el('div','',`<b style="color:var(--accent2);font-family:var(--head);letter-spacing:1px">ART</b>`));
  for(const [k,n,h] of [['band','🎸🥁 Komplette Band','Schlagzeug, Gitarre und Bass zusammen'],['drums','🥁 Schlagzeug','Nur Beats und Fills'],['guitar','🎸 Gitarre','Nur Gitarren-Rhythmen'],['bass','🪕 Bass','Nur Basslinien']]){
    const b=el('button',BK.kind===k?'on':'',n); b.style.cssText='display:block;width:100%;text-align:left;margin:4px 0'; b.dataset.help=h; b.onclick=()=>{BK.kind=k;BK.sel=null;renderPanel();}; f.appendChild(b); }
  f.appendChild(el('div','',`<b style="color:var(--accent2);font-family:var(--head);letter-spacing:1px;display:block;margin-top:10px">STIL</b>`));
  const ss=el('select'); ss.style.width='100%'; ss.appendChild(new Option('Alle Stile','')); [...new Set(BLOCKS.map(b=>b.style))].forEach(st=>ss.appendChild(new Option(st,st))); ss.value=BK.style; ss.onchange=()=>{BK.style=ss.value;BK.sel=null;renderPanel();}; f.appendChild(ss);
  f.appendChild(el('div','pdesc','Baustein anklicken → rechts Akkorde wählen → ▶ anhören → ＋ in den Song setzen. Danach kannst du alles im Editor anpassen.'));
  // Liste
  const L=el('div','col'); wrap.appendChild(L);
  const list=bkFiltered();
  if(!list.length) L.appendChild(el('div','pdesc','Keine Bausteine für diese Auswahl.'));
  for(const b of list){ const it=el('div','bkitem'+(BK.sel===b.id?' sel':''));
    it.innerHTML=`<div class="nm"><b>${esc(b.name)}</b><small>${esc(b.style)} · ${b.bars} Takt${b.bars>1?'e':''}${b.bpm?' · '+b.bpm+' BPM':''}</small></div><span class="bkkind">${{band:'Band',drums:'Drums',guitar:'Gitarre',bass:'Bass'}[b.kind]}</span>`;
    const pl=el('button','mini',Live.playing&&Live.mode==='preview'&&BK.sel===b.id?'⏹':'▶'); pl.dataset.help='Anhören (in Schleife)'; pl.onclick=e=>{ e.stopPropagation(); bkSelect(b); bkPreview(b); };
    const ad=el('button','mini primary','＋'); ad.dataset.help='In den Song einfügen'; ad.onclick=e=>{ e.stopPropagation(); bkSelect(b); bkInsert(b); };
    it.append(pl,ad); it.onclick=()=>{ bkSelect(b); renderPanel(); }; L.appendChild(it); }
  // Akkorde & Einfügen
  const R=el('div','col'); wrap.appendChild(R);
  const b=BLOCKS.find(x=>x.id===BK.sel);
  const needsChords=b&&b.kind!=='drums';
  R.innerHTML=`<b style="color:var(--accent2);font-family:var(--head);letter-spacing:1px">AKKORDE</b>`;
  const kt=el('div','tool'); kt.style.marginTop='6px';
  const ks=el('select'); NOTE_NAMES.forEach((nn,i)=>ks.appendChild(new Option('Tonart '+nn,i))); ks.value=BK.key; ks.onchange=()=>{BK.key=+ks.value;};
  const pw=el('label','',`<input type="checkbox" ${BK.power?'checked':''}> Powerchords`); pw.querySelector('input').onchange=e=>{BK.power=e.target.checked;};
  kt.append(ks,pw); R.appendChild(kt);
  const pr=el('div','tool'); for(const P of PROGS){ const pb=el('button','mini',P.n); pb.onclick=()=>{ BK.chords=chordsText(progChords(P,BK.key,BK.power)); BK.edited=true; renderPanel(); if(Live.playing&&Live.mode==='preview'&&b) bkPreview(b,true); }; pr.appendChild(pb); } R.appendChild(pr);
  const ci=el('input'); ci.type='text'; ci.value=BK.chords; ci.placeholder='z. B. E5 A5 B5 A5  oder  Am F C G'; ci.style.width='100%';
  ci.dataset.help='Akkorde nacheinander, durch Leerzeichen getrennt. 5 = Powerchord, m = Moll, 7 / m7 / 9 gehen auch. Jeder Takt nimmt sich den nächsten Akkord.';
  ci.onchange=()=>{ BK.chords=ci.value; BK.edited=true; if(Live.playing&&Live.mode==='preview'&&b) bkPreview(b,true); }; R.appendChild(ci);
  const rv=el('button','mini','↺ Akkorde der Vorlage'); rv.style.marginTop='4px'; rv.onclick=()=>{ if(b){ BK.chords=chordsText(b.chords); BK.edited=false; renderPanel(); } }; R.appendChild(rv);
  if(b&&!needsChords) R.appendChild(el('div','pdesc','(Für Schlagzeug-Bausteine braucht es keine Akkorde.)'));
  R.appendChild(el('div','',`<b style="color:var(--accent2);font-family:var(--head);letter-spacing:1px;display:block;margin-top:12px">EINFÜGEN</b>`));
  const curBar=Math.floor(timeToBar(Math.max(0,S.pos)))+1;
  const it2=el('div','tool'); it2.innerHTML=`<span style="color:var(--muted)">ab Takt</span>`; const sb=el('input'); sb.type='number'; sb.min=1; sb.value=BK.start??curBar; sb.onchange=()=>BK.start=Math.max(1,+sb.value||1);
  const endB=el('button','mini','ans Ende'); endB.dataset.help='Hinter den letzten belegten Takt setzen'; endB.onclick=()=>{ BK.start=lastUsedBar()+1; renderPanel(); };
  const hereB=el('button','mini','Abspielpunkt'); hereB.onclick=()=>{ BK.start=null; renderPanel(); };
  it2.append(sb,endB,hereB); R.appendChild(it2);
  const it3=el('div','tool'); it3.innerHTML=`<span style="color:var(--muted)">Wiederholen</span>`; const rp=el('select'); [1,2,3,4,8].forEach(x=>rp.appendChild(new Option(x+'×',x))); rp.value=BK.reps; rp.onchange=()=>BK.reps=+rp.value; it3.appendChild(rp);
  const tp=el('label','',`<input type="checkbox" ${BK.tempo?'checked':''}> Tempo &amp; Sound des Stils übernehmen`); tp.querySelector('input').onchange=e=>BK.tempo=e.target.checked; it3.appendChild(tp); R.appendChild(it3);
  const go=el('button','primary',b?'＋ „'+b.name+'“ einfügen':'Erst links einen Baustein wählen'); go.style.cssText='width:100%;margin-top:6px'; go.onclick=()=>b&&bkInsert(b); R.appendChild(go);
}
function lastUsedBar(){ let m=0; for(const t of S.tracks){ if(t.arr) t.arr.forEach((v,i)=>{ if(v!=null) m=Math.max(m,i+1); }); if(t.clips) for(const c of t.clips) m=Math.max(m,Math.ceil(timeToBar(c.start+c.dur))); } return m; }
function bkSelect(b){ BK.sel=b.id; if(!BK.edited||!BK.chords) BK.chords=chordsText(b.chords); }
function bkChords(b){ const c=parseChords(BK.chords); if(!c.length) return b.chords.length?b.chords:[{root:BK.key,type:'P'}]; return BK.power?c.map(x=>(x.type==='maj'||x.type==='min')?{...x,type:'P'}:x):c; }
function tempTrack(type,preset){ const save=S.nextId, bars=S.bars; const t=newTrack(type); S.nextId=save; t.id='pv_'+type; if(preset!=null) applyPreset(t,preset); t.arr=new Array(64).fill(null); if(type==='guitar') t.chords=[]; if(type==='bass') t.notes=[]; return t; }
async function bkPreview(b,restart){
  if(Live.playing&&Live.mode==='preview'&&!restart){ halt(); renderPanel(); return; }
  const T={}; const L=[];
  if(b.drums&&(b.kind==='band'||b.kind==='drums')){ T.d=tempTrack('drums',b.kitP??0); const real=S.tracks.find(t=>t.type==='drums'); if(real&&!BK.tempo) T.d.kit={...real.kit}; L.push(T.d); }
  if(b.kind==='band'||b.kind==='guitar'){ T.g=tempTrack('guitar',b.gtrP??0); L.push(T.g); }
  if(b.kind==='band'||b.kind==='bass'){ T.b=tempTrack('bass',b.bassP??0); L.push(T.b); }
  writeBlock(b,bkChords(b),0,1,T);
  if(T.b&&!T.b.notes.length) T.b.notes=[{midi:28}];
  if(BK.tempo&&b.bpm&&!S.tracks.some(t=>t.arr&&t.arr.some(v=>v!=null))){ S.bpm=b.bpm; renderTop(); }
  Live.ptracks=L; Live.plen=b.bars; await play(0,'preview'); renderPanel();
}
function bkInsert(b){
  if(Live.playing&&Live.mode==='preview') halt();
  const start=(BK.start??(Math.floor(timeToBar(Math.max(0,S.pos)))+1))-1, reps=BK.reps;
  let full=0;
  mut(()=>{
    const empty=!S.tracks.some(t=>(t.arr&&t.arr.some(v=>v!=null))||(t.clips&&t.clips.length));
    if(BK.tempo&&empty&&b.bpm){ S.bpm=b.bpm; S.swing=b.swing??S.swing; S.human=b.human??S.human; }
    if(S.bars<start+b.bars*reps) setBars(start+b.bars*reps);
    const T={};
    const get=(type,preset)=>{ let t=S.tracks.find(x=>x.type===type); if(!t){ t=newTrack(type); if(preset!=null&&BK.tempo) applyPreset(t,preset); if(type==='guitar') t.chords=[]; if(type==='bass') t.notes=[]; t.patterns=t.patterns.map(()=>({name:'',cells:{}})); S.tracks.push(t); } return t; };
    if(b.drums&&(b.kind==='band'||b.kind==='drums')) T.d=get('drums',b.kitP);
    if(b.kind==='band'||b.kind==='guitar') T.g=get('guitar',b.gtrP);
    if(b.kind==='band'||b.kind==='bass') T.b=get('bass',b.bassP);
    full=writeBlock(b,bkChords(b),start,reps,T);
    if(T.b&&!T.b.notes.length) T.b.notes=[{midi:28}];
    if(T.g&&!T.g.chords.length) T.g.chords=[{root:4,type:'P'}];
    S.marks=S.marks||[]; if(b.kind==='band'&&!S.marks.some(m=>m.bar===start)) S.marks.push({bar:start,name:b.name});
  });
  syncGraph(); renderTracks(); renderTop(); renderPanel();
  BK.start=start+b.bars*reps+1;
  toast(full?`Eingefügt – aber ${full} Takt(e) passten nicht mehr: alle 26 Pattern-Plätze einer Spur sind voll.`:`„${b.name}“ eingefügt (Takt ${start+1}–${start+b.bars*reps}). Nächster Baustein landet dahinter.`,5000);
}
