// Krachkeller Drums – MIDI-Schlagzeug fürs Handy. Läuft komplett offline im Browser (Android/Chrome).
'use strict';
const VERSION='1.1.0';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const ROWS=[
  {id:'crash', n:'Crash L',  midi:49, pan:-.45, col:'#ffcf3d'},
  {id:'crash2',n:'Crash R',  midi:57, pan:.45,  col:'#ffcf3d'},
  {id:'ride',  n:'Ride',     midi:51, pan:.3,   col:'#f0b43c'},
  {id:'hh',    n:'Hi-Hat',   midi:42, pan:-.25, col:'#4fc3ff'},
  {id:'tom1',  n:'Hängetom', midi:48, pan:-.12, col:'#c084fc'},
  {id:'snare', n:'Snare',    midi:38, pan:0,    col:'#ff3d5a'},
  {id:'tomf',  n:'Standtom', midi:43, pan:.22,  col:'#a78bfa'},
  {id:'kick',  n:'Bassdrum', midi:36, pan:0,    col:'#4ade80'},
];
const LET='ABCDEFGHIJKLMNOP';
const HH_TOOLS=[[0,'zu','x'],[50,'halb','½'],[100,'offen','o'],[-1,'Pedal','p']];
const STEPS=16;

// ---------- Daten ----------
function newSong(name){ return {id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:name||'Neuer Song',bpm:120,bars:16,
  pats:[...Array(8)].map(()=>({cells:{},hopen:{}})),arr:new Array(16).fill(0),marks:[{bar:0,name:'Strophe'}],loop:null,
  mp3off:0,mp3Vol:.8,drVol:.9,click:false,human:false,v:1}; }
let S=null, UI={pat:0,tool:'paint',hh:0,tab:'vGrid',sel:null}, UNDO=[];
const store={
  list(){ try{ return JSON.parse(localStorage.getItem('kkd_list')||'[]'); }catch(e){ return []; } },
  save(){ if(!S) return; try{ localStorage.setItem('kkd_s_'+S.id,JSON.stringify(S)); const L=store.list().filter(x=>x.id!==S.id); L.unshift({id:S.id,name:S.name,t:Date.now()}); localStorage.setItem('kkd_list',JSON.stringify(L)); localStorage.setItem('kkd_cur',S.id); }catch(e){ toast('Speichern fehlgeschlagen: '+e.message); } },
  load(id){ try{ const s=JSON.parse(localStorage.getItem('kkd_s_'+id)); return s&&fix(s); }catch(e){ return null; } },
  del(id){ localStorage.removeItem('kkd_s_'+id); localStorage.setItem('kkd_list',JSON.stringify(store.list().filter(x=>x.id!==id))); }
};
function fix(s){ s.pats=s.pats||[]; while(s.pats.length<8) s.pats.push({cells:{},hopen:{}}); s.pats.forEach(p=>{ p.cells=p.cells||{}; p.hopen=p.hopen||{}; });
  s.arr=s.arr||[]; while(s.arr.length<s.bars) s.arr.push(null); s.arr.length=s.bars; s.marks=s.marks||[]; return s; }
let saveT=0; function changed(){ clearTimeout(saveT); saveT=setTimeout(()=>store.save(),400); }
function pushUndo(){ UNDO.push(JSON.stringify(S)); if(UNDO.length>60) UNDO.shift(); }
function undo(){ if(!UNDO.length) return toast('Nichts mehr rückgängig zu machen.'); const id=S.id; S=fix(JSON.parse(UNDO.pop())); S.id=id; changed(); renderAll(); }

// ---------- Audio ----------
let AC=null, OUT=null, DR=null, MP3G=null, BUF={}, KIT_READY=null, mp3Buf=null, mp3Src=[];
function b64ToBuf(b){ const s=atob(b), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++) u[i]=s.charCodeAt(i); return u.buffer; }
async function ensureAudio(){
  if(!AC){ AC=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
    OUT=AC.createDynamicsCompressor(); OUT.threshold.value=-6; OUT.ratio.value=3; OUT.connect(AC.destination);
    DR=AC.createGain(); DR.connect(OUT); MP3G=AC.createGain(); MP3G.connect(AC.destination);
    KIT_READY=(async()=>{ for(const [id,arr] of Object.entries(MKIT.data)){ BUF[id]=await Promise.all(arr.map(b=>AC.decodeAudioData(b64ToBuf(b)).catch(()=>null))); } })(); }
  if(AC.state!=='running') await AC.resume();
  DR.gain.value=S.drVol; MP3G.gain.value=S.mp3Vol;
  await KIT_READY;
}
const last={}, voices={hh:[]};
function hit(row,vel,t,open){
  let id=row; if(row==='hh') id=open===-1?'hhp':open<15?'hhc':open<72?'hhs':'hho';
  const L=(BUF[id]||[]).filter(Boolean); if(!L.length) return;
  let i=clamp(Math.round(vel/127*(L.length-1)+(Math.random()-.5)*.9),0,L.length-1); if(L.length>1&&last[id]===i) i=i===L.length-1?i-1:i+1; last[id]=i;
  const src=AC.createBufferSource(); src.buffer=L[i]; src.playbackRate.value=Math.pow(2,(MKIT.tune[id]||0)/12)*(1+(Math.random()-.5)*(row==='hh'||row.startsWith('c')||row==='ride'?.02:.006));
  const g=AC.createGain(), p=AC.createStereoPanner?AC.createStereoPanner():null; const R=ROWS.find(r=>r.id===row);
  const gv=(MKIT.norm[id]||1)*Math.pow(vel/127,1.4)*.9; g.gain.setValueAtTime(gv,t);
  if(id==='hhs'){ const dc=(.05+(open-15)/57*.25)*(.8+Math.random()*.4); g.gain.setTargetAtTime(0,t+.012,dc); }
  src.connect(g); if(p){ p.pan.value=R?R.pan:0; g.connect(p); p.connect(DR); } else g.connect(DR);
  if(row==='hh'){ for(const v of voices.hh){ try{ v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0,t,.012); v.s.stop(t+.2); }catch(e){} } voices.hh=[{s:src,g}]; }
  src.start(t); src.stop(t+Math.min(L[i].duration,6)+.05);
}
function clickAt(t,acc){ const o=AC.createOscillator(), g=AC.createGain(); o.frequency.value=acc?1600:1100; g.gain.setValueAtTime(.25,t); g.gain.exponentialRampToValueAtTime(.001,t+.04); o.connect(g); g.connect(OUT); o.start(t); o.stop(t+.05); }

// ---------- Abspielen ----------
const P={on:false,mode:'pat',t0:0,step0:0,next:0,timer:0,wrapT:0};
const stepDur=()=>60/S.bpm/4;
function playRange(){ if(P.mode==='pat') return [0,STEPS]; const L=S.loop; if(L) return [L.a*STEPS,(L.b+1)*STEPS]; return [P.startStep,S.bars*STEPS]; }
async function play(mode,fromBar){
  await ensureAudio(); stop(true);
  P.mode=mode; P.startStep=mode==='pat'?0:(fromBar!=null?fromBar:(S.loop?S.loop.a:0))*STEPS; if(mode==='song'&&S.loop&&fromBar!=null&&(fromBar<S.loop.a||fromBar>S.loop.b)) P.startStep=S.loop.a*STEPS;
  P.on=true; P.pb=null; P.t0=AC.currentTime+.08; P.next=P.startStep; P.base=P.startStep; P.tBase=P.t0;
  if(mode==='song') startMp3(P.t0,P.startStep*stepDur());
  tick(); P.timer=setInterval(tick,25); $('#play').textContent='■'; $('#play').classList.add('on'); requestAnimationFrame(anim);
}
function stop(silent){ P.on=false; clearInterval(P.timer); stopMp3(); if(AC) for(const v of voices.hh){ try{ v.s.stop(); }catch(e){} }
  $('#play').textContent='▶'; $('#play').classList.remove('on'); if(!silent){ $$('.c.now').forEach(c=>c.classList.remove('now')); renderBars(); } }
function tick(){ if(!P.on) return; const ahead=AC.currentTime+.14, sd=stepDur();
  for(let g=0;g<64;g++){ const t=P.tBase+(P.next-P.base)*sd; if(t>ahead) break;
    const [a,b]=playRange(); if(P.next>=b){ if(P.mode==='song'&&!S.loop){ setTimeout(()=>stop(),Math.max(0,(t-AC.currentTime)*1000)); P.on=false; return; }
      P.pb=P.base; P.ptb=P.tBase; P.base=a; P.tBase=t; P.next=a; if(P.mode==='song') startMp3(t,a*sd); continue; }
    scheduleStep(P.next,t); P.next++; } }
function patAtStep(st){ if(P.mode==='pat') return S.pats[UI.pat]; const bar=Math.floor(st/STEPS), pi=S.arr[bar]; return pi==null?null:S.pats[pi]; }
function scheduleStep(st,t){ const col=st%STEPS, pat=patAtStep(st);
  if(S.click&&col%4===0) clickAt(t,col===0);
  if(!pat) return; for(const R of ROWS){ const v=pat.cells[R.id+':'+col]; if(!v) continue;
    const hv=S.human?clamp(v+Math.round((Math.random()-.5)*16),10,127):v, ht=S.human?t+(Math.random()-.5)*.012:t;
    hit(R.id,hv,Math.max(AC.currentTime,ht),R.id==='hh'?(pat.hopen[col]??0):0); } }
function curStep(){ if(!P.on) return -1; const sd=stepDur(); const t=AC.currentTime; if(t<P.tBase) return P.pb!=null?P.pb+Math.floor((t-P.ptb)/sd):-1;
  return P.base+Math.floor((t-P.tBase)/sd); }
let lastShown=-1;
function anim(){ if(!P.on){ return; } const st=curStep();
  if(st!==lastShown&&st>=0){ lastShown=st; const col=((st%STEPS)+STEPS)%STEPS; const bar=Math.floor(st/STEPS);
    $('#pos').textContent=(P.mode==='pat'?LET[UI.pat]:(bar+1))+'.'+(Math.floor(col/4)+1);
    const showing=P.mode==='pat'||S.arr[bar]===UI.pat;
    $$('.c.now').forEach(c=>c.classList.remove('now')); if(showing&&UI.tab==='vGrid') $$('.c[data-col="'+col+'"]').forEach(c=>c.classList.add('now'));
    if(UI.tab==='vSong'&&col===0) $$('.bar').forEach((b,i)=>b.classList.toggle('cur',i===bar)); }
  requestAnimationFrame(anim); }
function startMp3(when,songSec){ if(!mp3Buf) return; stopMp3(when); const off=songSec+S.mp3off/1000, s=AC.createBufferSource(); s.buffer=mp3Buf; s.connect(MP3G);
  if(off>=0){ if(off<mp3Buf.duration) s.start(when,off); } else s.start(when-off,0); mp3Src.push(s); }
function stopMp3(at){ for(const s of mp3Src){ try{ s.stop(at||0); }catch(e){} } mp3Src=[]; }

// ---------- Oberfläche ----------
function toast(m,ms=3200){ const t=$('#toast'); t.innerHTML=m; t.style.display='block'; clearTimeout(t._t); t._t=setTimeout(()=>t.style.display='none',ms); }
// Zurück-Taste (Android und ←-Knopf oben): schließt erst Fenster, dann geht es zum vorigen Bereich, im Raster beendet sie die App
const sheetOpen=()=>$('#sheet').style.display==='flex';
function sheet(html,bind){ $('#sheetIn').innerHTML=html; if(!sheetOpen()) history.pushState({kk:1,sheet:1},''); $('#sheet').style.display='flex'; bind&&bind($('#sheetIn')); updBack(); }
let afterPop=null;
function closeSheet(fromPop,then){ if(!sheetOpen()){ then&&then(); return; } $('#sheet').style.display='none'; if(!fromPop&&history.state&&history.state.sheet){ afterPop=then||null; history.back(); } else then&&then(); updBack(); }
$('#sheet').onclick=e=>{ if(e.target.id==='sheet') closeSheet(); };
function updBack(){ $('#back').style.display=(sheetOpen()||UI.tab!=='vGrid')?'':'none'; }
addEventListener('popstate',e=>{ if(sheetOpen()) return closeSheet(true); const st=e.state; if(afterPop){ const f=afterPop; afterPop=null; UI.tab=st&&st.tab||'vGrid'; return f(); } showTab(st&&st.tab||'vGrid',true); });
$('#back').onclick=()=>history.back();
const patUsed=i=>Object.keys(S.pats[i].cells).length>0;
function renderPats(){ const w=$('#pats'); w.innerHTML=''; S.pats.forEach((p,i)=>{ const b=document.createElement('button'); b.textContent=LET[i]; b.className=(i===UI.pat?'on ':'')+(patUsed(i)?'has':''); b.onclick=()=>{ UI.pat=i; renderGrid(); renderPats(); }; w.appendChild(b); });
  if(S.pats.length<16){ const b=document.createElement('button'); b.textContent='+'; b.onclick=()=>{ pushUndo(); S.pats.push({cells:{},hopen:{}}); UI.pat=S.pats.length-1; changed(); renderPats(); renderGrid(); }; w.appendChild(b); } }
function cellHTML(R,col,pat){ const v=pat.cells[R.id+':'+col]; if(!v) return ''; const h=Math.round(v/127*100);
  let lab=''; if(R.id==='hh'){ const o=pat.hopen[col]??0; lab=o===-1?'p':o<15?'x':o<72?'½':'o'; }
  return '<div class="v" style="height:'+h+'%;background:'+R.col+';opacity:'+(.45+.55*v/127)+'"></div>'+(lab?'<div class="o">'+lab+'</div>':''); }
function renderGrid(){ const g=$('#grid'), pat=S.pats[UI.pat]; g.innerHTML='';
  for(const R of ROWS){ const l=document.createElement('div'); l.className='rl'; l.textContent=R.n; l.onclick=()=>{ ensureAudio().then(()=>hit(R.id,110,AC.currentTime+.01,R.id==='hh'?UI.hh:0)); }; g.appendChild(l);
    for(let c=0;c<STEPS;c++){ const d=document.createElement('div'); d.className='c'+(c%4===0?' b4':''); d.dataset.row=R.id; d.dataset.col=c; d.innerHTML=cellHTML(R,c,pat); g.appendChild(d); } } }
function redrawCell(d){ const R=ROWS.find(r=>r.id===d.dataset.row); d.innerHTML=cellHTML(R,+d.dataset.col,S.pats[UI.pat]); }
const velFromY=(e,d)=>{ const r=d.getBoundingClientRect(); return Math.round(clamp(127-(e.clientY-r.top)/r.height*100,20,127)); };
// Touch: tippen = setzen, auf Schlag tippen = Lautstärke, wischen hoch/runter = lauter/leiser, lange drücken = löschen
(function gridTouch(){ const g=$('#grid'); let st=null;
  const cellAt=(x,y)=>{ const e=document.elementFromPoint(x,y); return e&&e.closest&&e.closest('.c'); };
  g.addEventListener('pointerdown',e=>{ const d=e.target.closest('.c'); if(!d) return; e.preventDefault(); g.setPointerCapture(e.pointerId); ensureAudio();
    const pat=S.pats[UI.pat], k=d.dataset.row+':'+d.dataset.col, col=+d.dataset.col, row=d.dataset.row; pushUndo();
    st={d,k,x:e.clientX,y:e.clientY,moved:false,done:new Set([k]),mode:null,v0:pat.cells[k]||0,row};
    if(UI.tool==='erase'){ st.mode='erase'; delete pat.cells[k]; delete pat.hopen[col]; redrawCell(d); return; }
    if(!pat.cells[k]){ st.mode='paint'; st.v=velFromY(e,d); pat.cells[k]=st.v; if(row==='hh') pat.hopen[col]=UI.hh; redrawCell(d); hit(row,st.v,AC?AC.currentTime+.01:0,row==='hh'?UI.hh:0); }
    else { st.mode='adjust'; const v=velFromY(e,d); pat.cells[k]=v; st.v0=v; if(row==='hh'&&(pat.hopen[col]??0)!==UI.hh) pat.hopen[col]=UI.hh; redrawCell(d); }
    st.lp=setTimeout(()=>{ if(st&&!st.moved&&st.mode!=='erase'){ delete pat.cells[k]; if(row==='hh') delete pat.hopen[col]; redrawCell(d); navigator.vibrate&&navigator.vibrate(25); st.mode='erase'; st.deleted=true; } },450); });
  g.addEventListener('pointermove',e=>{ if(!st) return; const dx=e.clientX-st.x, dy=e.clientY-st.y; if(Math.abs(dx)>8||Math.abs(dy)>8){ st.moved=true; clearTimeout(st.lp); }
    const pat=S.pats[UI.pat];
    if(st.mode==='adjust'){ pat.cells[st.k]=Math.round(clamp(st.v0-dy*1.2,15,127)); redrawCell(st.d); return; }
    const d=cellAt(e.clientX,e.clientY); if(!d||!g.contains(d)) return; const k=d.dataset.row+':'+d.dataset.col; if(st.done.has(k)) return;
    if(st.mode==='paint'&&d.dataset.row===st.row&&!pat.cells[k]){ st.done.add(k); pat.cells[k]=st.v; if(st.row==='hh') pat.hopen[+d.dataset.col]=UI.hh; redrawCell(d); }
    else if(st.mode==='erase'&&!st.deleted||st.mode==='erase'&&UI.tool==='erase'){ st.done.add(k); delete pat.cells[k]; delete pat.hopen[+d.dataset.col]; redrawCell(d); } });
  const end=()=>{ if(!st) return; clearTimeout(st.lp); if(st.mode==='adjust'&&!st.moved&&AC) hit(st.row,S.pats[UI.pat].cells[st.k]||0,AC.currentTime+.01,st.row==='hh'?(S.pats[UI.pat].hopen[+st.d.dataset.col]??0):0);
    st=null; changed(); renderPats(); };
  g.addEventListener('pointerup',end); g.addEventListener('pointercancel',end);
})();
function renderTools(){ const h=$('#hhTools'); h.innerHTML=''; for(const [v,n,s] of HH_TOOLS){ const b=document.createElement('button'); b.textContent=s+' '+n; if(UI.hh===v) b.className='on'; b.onclick=()=>{ UI.hh=v; renderTools(); }; h.appendChild(b); }
  const t=$('#tools'); t.innerHTML=''; for(const [v,n] of [['paint','✏️ Setzen'],['erase','🧽 Radieren']]){ const b=document.createElement('button'); b.textContent=n; if(UI.tool===v) b.className='on'; b.onclick=()=>{ UI.tool=v; renderTools(); }; t.appendChild(b); } }
function renderBars(){ const w=$('#bars'); w.innerHTML=''; const sel=UI.sel;
  for(let i=0;i<S.bars;i++){ const d=document.createElement('div'); d.className='bar'; const pi=S.arr[i];
    if(S.loop&&i>=S.loop.a&&i<=S.loop.b) d.classList.add('loop'); if(sel&&i>=sel.a&&i<=sel.b) d.classList.add('sel');
    const m=S.marks.find(x=>x.bar===i); d.innerHTML='<div class="n">'+(i+1)+'</div><div class="p">'+(pi==null?'·':LET[pi])+'</div>'+(m?'<div class="m">'+esc(m.name)+'</div>':'');
    d.onclick=()=>barTap(i); w.appendChild(d); } }
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function barTap(i){ const s=UI.sel;
  if(s&&s.a===s.b&&s.a===i) return barSheet();
  if(s&&s.a===s.b&&s.a!==i) UI.sel={a:Math.min(s.a,i),b:Math.max(s.a,i)}; else UI.sel={a:i,b:i};
  renderBars(); }
function barSheet(){ const s=UI.sel; const txt=s.a===s.b?'Takt '+(s.a+1):'Takte '+(s.a+1)+'–'+(s.b+1);
  sheet('<div class="lbl">'+txt+': Muster wählen</div><div>'+S.pats.map((p,i)=>'<button class="big" data-p="'+i+'">'+LET[i]+'</button>').join('')+'<button class="big" data-p="-1">leer</button></div><div style="margin-top:8px"><button id="shPlay">▶ Ab hier abspielen</button><button id="shEdit">✏️ Muster bearbeiten</button></div>',
  el=>{ el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ pushUndo(); const p=+b.dataset.p; for(let k=s.a;k<=s.b;k++) S.arr[k]=p<0?null:p; changed(); closeSheet(); renderBars(); });
    el.querySelector('#shPlay').onclick=()=>{ closeSheet(false,()=>play('song',s.a)); };
    el.querySelector('#shEdit').onclick=()=>{ const p=S.arr[s.a]; if(p!=null) UI.pat=p; closeSheet(false,()=>showTab('vGrid')); }; }); }
function showTab(v,fromPop){ if(!fromPop&&v!==UI.tab){ if(v==='vGrid'){ if(history.state&&history.state.tab) history.back(); } else if(history.state&&history.state.tab) history.replaceState({kk:1,tab:v},''); else history.pushState({kk:1,tab:v},''); } UI.tab=v; setTimeout(updBack); $$('.view').forEach(x=>x.classList.toggle('show',x.id===v)); $$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.v===v)); if(v==='vGrid'){ renderGrid(); renderPats(); } if(v==='vSong') renderBars(); if(v==='vFile') renderSongs(); }
$$('#tabs button').forEach(b=>b.onclick=()=>showTab(b.dataset.v));
function renderTop(){ $('#title').textContent=S.name; $('#bpm').value=S.bpm; $('#loopBtn').classList.toggle('on',!!S.loop); }
function renderPlay(){ $('#mp3Vol').value=S.mp3Vol; $('#drVol').value=S.drVol; $('#offV').textContent=S.mp3off+' ms'; $('#click').textContent=S.click?'🔔 Klick an':'🔕 Klick aus'; $('#click').classList.toggle('on',S.click); $('#human').textContent='🤏 Menschlich: '+(S.human?'an':'aus'); $('#human').classList.toggle('on',S.human); }
function renderSongs(){ const w=$('#songs'); w.innerHTML=''; for(const x of store.list()){ const b=document.createElement('button'); b.textContent='🥁 '+x.name; if(x.id===S.id) b.className='cur'; b.onclick=()=>{ stop(); store.save(); const s=store.load(x.id); if(s){ S=s; UNDO=[]; UI.pat=0; renderAll(); toast('„'+esc(S.name)+'“ geöffnet'); } }; w.appendChild(b); } }
function renderAll(){ renderTop(); renderPats(); renderGrid(); renderTools(); renderBars(); renderPlay(); if(UI.tab==='vFile') renderSongs(); }

// ---------- Bedienelemente ----------
$('#play').onclick=()=>{ if(P.on) return stop(); play(UI.tab==='vGrid'?'pat':'song', UI.tab==='vSong'&&UI.sel?UI.sel.a:null); };
$('#bpm').onchange=()=>{ pushUndo(); S.bpm=clamp(Math.round(+$('#bpm').value)||120,40,300); $('#bpm').value=S.bpm; changed(); if(P.on){ const m=P.mode; play(m, m==='song'?Math.floor(Math.max(0,curStep())/STEPS):null); } };
$('#loopBtn').onclick=()=>{ pushUndo(); if(S.loop) S.loop=null; else { const s=UI.sel||{a:0,b:3}; S.loop={a:s.a,b:s.b}; toast('🔁 Schleife: Takt '+(S.loop.a+1)+(S.loop.b>S.loop.a?'–'+(S.loop.b+1):'')+'. Im „Ablauf“ Takte antippen und „Schleife = Auswahl“ ändert sie.'); } changed(); renderTop(); renderBars(); };
$('#loopSel').onclick=()=>{ if(!UI.sel) return toast('Erst Takte antippen.'); pushUndo(); S.loop={a:UI.sel.a,b:UI.sel.b}; changed(); renderTop(); renderBars(); };
$('#add4').onclick=()=>{ pushUndo(); S.bars+=4; S.arr.push(null,null,null,null); changed(); renderBars(); };
$('#del4').onclick=()=>{ if(S.bars<=4) return; pushUndo(); S.bars-=4; S.arr.length=S.bars; S.marks=S.marks.filter(m=>m.bar<S.bars); if(S.loop&&S.loop.b>=S.bars) S.loop=null; changed(); renderBars(); };
$('#mark').onclick=()=>{ if(!UI.sel) return toast('Erst einen Takt antippen.'); const b=UI.sel.a, m=S.marks.find(x=>x.bar===b);
  sheet('<div class="lbl">Name für den Teil ab Takt '+(b+1)+'</div><div>'+['Intro','Strophe','Pre-Chorus','Refrain','Bridge','Solo','Outro'].map(n=>'<button data-n="'+n+'">'+n+'</button>').join('')+'</div><div class="row" style="margin-top:8px"><input type="text" id="mkT" placeholder="eigener Name" value="'+esc(m?m.name:'')+'"><button id="mkOk">OK</button><button id="mkDel">entfernen</button></div>',
  el=>{ const set=n=>{ pushUndo(); S.marks=S.marks.filter(x=>x.bar!==b); if(n) S.marks.push({bar:b,name:n.slice(0,20)}); S.marks.sort((x,y)=>x.bar-y.bar); changed(); closeSheet(); renderBars(); };
    el.querySelectorAll('[data-n]').forEach(x=>x.onclick=()=>set(x.dataset.n)); el.querySelector('#mkOk').onclick=()=>set(el.querySelector('#mkT').value.trim()); el.querySelector('#mkDel').onclick=()=>set(''); }); };
$('#copyPat').onclick=()=>sheet('<div class="lbl">Muster '+LET[UI.pat]+' kopieren nach …</div><div>'+S.pats.map((p,i)=>i===UI.pat?'':'<button class="big" data-p="'+i+'">'+LET[i]+(patUsed(i)?' ●':'')+'</button>').join('')+'</div>',
  el=>el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ pushUndo(); const i=+b.dataset.p; S.pats[i]=JSON.parse(JSON.stringify(S.pats[UI.pat])); UI.pat=i; changed(); closeSheet(); renderPats(); renderGrid(); toast('Kopiert – du bearbeitest jetzt '+LET[i]+'.'); }));
$('#clearPat').onclick=()=>{ pushUndo(); S.pats[UI.pat]={cells:{},hopen:{}}; changed(); renderGrid(); renderPats(); toast('Muster geleert. „↶ Zurück“ holt es wieder.'); };
$('#undoBtn').onclick=undo;
$('#mp3Vol').oninput=e=>{ S.mp3Vol=+e.target.value; if(MP3G) MP3G.gain.value=S.mp3Vol; changed(); };
$('#drVol').oninput=e=>{ S.drVol=+e.target.value; if(DR) DR.gain.value=S.drVol; changed(); };
$$('[data-off]').forEach(b=>b.onclick=()=>{ S.mp3off+=+b.dataset.off; renderPlay(); changed(); if(P.on&&P.mode==='song') play('song',Math.floor(Math.max(0,curStep())/STEPS)); });
$('#offZero').onclick=()=>{ S.mp3off=0; renderPlay(); changed(); };
$('#click').onclick=()=>{ S.click=!S.click; renderPlay(); changed(); };
$('#human').onclick=()=>{ S.human=!S.human; renderPlay(); changed(); };
let taps=[]; $('#tap').onclick=()=>{ const n=performance.now(); taps=taps.filter(t=>n-t<2500); taps.push(n); if(taps.length>=4){ const d=(taps[taps.length-1]-taps[0])/(taps.length-1), b=Math.round(60000/d); $('#tapV').innerHTML=b+' BPM <button id="tapUse">übernehmen</button>'; $('#tapUse').onclick=()=>{ pushUndo(); S.bpm=clamp(b,40,300); changed(); renderTop(); toast('Tempo '+S.bpm+' BPM'); }; } else $('#tapV').textContent='weiter tippen … ('+taps.length+')'; };
$('#loadMp3').onclick=()=>$('#fMp3').click();
$('#fMp3').onchange=async e=>{ const f=e.target.files[0]; if(!f) return; await ensureAudio(); try{ mp3Buf=await AC.decodeAudioData(await f.arrayBuffer()); $('#mp3Name').textContent=f.name+' ('+Math.round(mp3Buf.duration)+' s)';
  toast('🎵 Song geladen. Er läuft mit, wenn du im „Ablauf“ oder hier auf ▶ drückst. Passt Takt 1 nicht, mit „Song-Start verschieben“ nachjustieren.',6000); }catch(err){ toast('Diese Datei kann ich nicht lesen.'); } e.target.value=''; };
// Songs
$('#newSong').onclick=()=>{ stop(); store.save(); S=newSong('Song '+(store.list().length+1)); UNDO=[]; UI.pat=0; store.save(); renderAll(); showTab('vGrid'); };
$('#renSong').onclick=()=>sheet('<div class="lbl">Neuer Name</div><div class="row"><input type="text" id="rn" value="'+esc(S.name)+'"><button id="rnOk">OK</button></div>',el=>{ const i=el.querySelector('#rn'); i.focus(); el.querySelector('#rnOk').onclick=()=>{ S.name=i.value.trim().slice(0,40)||S.name; changed(); store.save(); closeSheet(); renderAll(); }; });
$('#dupSong').onclick=()=>{ store.save(); const c=JSON.parse(JSON.stringify(S)); c.id=newSong().id; c.name=S.name+' (Kopie)'; S=c; store.save(); renderAll(); toast('Kopie angelegt.'); };
$('#delSong').onclick=()=>sheet('<div>„'+esc(S.name)+'“ wirklich löschen?</div><div class="row" style="margin-top:8px"><button id="dOk" class="on">Ja, löschen</button><button id="dNo">Nein</button></div>',el=>{ el.querySelector('#dNo').onclick=closeSheet; el.querySelector('#dOk').onclick=()=>{ stop(); store.del(S.id); const L=store.list(); S=(L[0]&&store.load(L[0].id))||newSong('Song 1'); store.save(); closeSheet(); renderAll(); }; });

// ---------- MIDI ----------
const PPQ=480, T16=PPQ/4;
function vlq(n){ const b=[n&127]; while(n>>=7) b.unshift((n&127)|128); return b; }
function buildMidi(){ const ev=[]; const add=(t,bytes)=>ev.push({t,b:bytes});
  const us=Math.round(60000000/S.bpm); add(0,[0xFF,0x51,3,(us>>16)&255,(us>>8)&255,us&255]); add(0,[0xFF,0x58,4,4,2,24,8]);
  const nm=new TextEncoder().encode('Schlagzeug'); add(0,[0xFF,0x03,nm.length,...nm]);
  for(const m of S.marks){ const tx=[...new TextEncoder().encode(m.name)].slice(0,60); add(m.bar*16*T16,[0xFF,0x06,tx.length,...tx]); }
  for(let bar=0;bar<S.bars;bar++){ const pi=S.arr[bar]; if(pi==null) continue; const pat=S.pats[pi];
    for(let c=0;c<STEPS;c++) for(const R of ROWS){ const v=pat.cells[R.id+':'+c]; if(!v) continue; const t=(bar*16+c)*T16;
      let note=R.midi; if(R.id==='hh'){ const o=pat.hopen[c]??0; if(o===-1) note=44; else { note=o>=60?46:42; add(t,[0xB9,4,clamp(Math.round(127-o*1.27),0,127)]); } }
      add(t,[0x99,note,clamp(v,1,127)]); add(t+T16-10,[0x89,note,0]); } }
  ev.sort((a,b)=>a.t-b.t||(a.b[0]===0x89?-1:0)-(b.b[0]===0x89?-1:0)); let tr=[],lt=0; for(const e of ev){ tr.push(...vlq(e.t-lt),...e.b); lt=e.t; } tr.push(0,0xFF,0x2F,0);
  const h=[0x4D,0x54,0x68,0x64,0,0,0,6,0,0,0,1,(PPQ>>8)&255,PPQ&255], L=tr.length;
  return new Uint8Array([...h,0x4D,0x54,0x72,0x6B,(L>>>24)&255,(L>>16)&255,(L>>8)&255,L&255,...tr]); }
const fileName=()=>S.name.replace(/[^\p{L}\p{N} ._-]/gu,'').trim()||'Schlagzeug';
$('#share').onclick=async()=>{ const f=new File([buildMidi()],fileName()+' - Schlagzeug.mid',{type:'audio/midi'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){ try{ await navigator.share({files:[f],title:S.name,text:'Schlagzeug aus Krachkeller Drums'}); }catch(e){ if(e.name!=='AbortError') toast('Teilen hat nicht geklappt – nimm „Speichern“.'); } }
  else { toast('Teilen geht hier nicht – ich speichere die Datei stattdessen.'); download(f); } };
$('#dl').onclick=()=>download(new File([buildMidi()],fileName()+' - Schlagzeug.mid',{type:'audio/midi'}));
function download(f){ const a=document.createElement('a'); a.href=URL.createObjectURL(f); a.download=f.name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },2000); toast('💾 Gespeichert unter „Downloads“: '+esc(f.name)); }
function parseMidi(buf){ const d=new DataView(buf); let p=0; const str=n=>{ let s=''; for(let i=0;i<n;i++) s+=String.fromCharCode(d.getUint8(p+i)); return s; };
  if(str(4)!=='MThd') throw new Error('keine MIDI-Datei'); const hl=d.getUint32(4); const ntr=d.getUint16(10), div=d.getUint16(12); p=8+hl; const out={div,notes:[],tempo:null,marks:[],cc:[]};
  for(let k=0;k<ntr&&p<d.byteLength;k++){ if(str(4)!=='MTrk'){ break; } const len=d.getUint32(p+4); p+=8; const end=p+len; let t=0,run=0;
    const rv=()=>{ let v=0,b; do{ b=d.getUint8(p++); v=(v<<7)|(b&127); }while(b&128); return v; };
    while(p<end){ t+=rv(); let s=d.getUint8(p); if(s&128){ p++; if(s<0xF0) run=s; } else s=run;
      if(s===0xFF){ const ty=d.getUint8(p++), l=rv(); if(ty===0x51&&out.tempo==null) out.tempo=60000000/((d.getUint8(p)<<16)|(d.getUint8(p+1)<<8)|d.getUint8(p+2)); if(ty===0x06||(ty===0x01&&false)){ let s2=''; for(let i=0;i<l;i++) s2+=String.fromCharCode(d.getUint8(p+i)); try{ s2=decodeURIComponent(escape(s2)); }catch(e){} out.marks.push({t,name:s2}); } p+=l; continue; }
      if(s===0xF0||s===0xF7){ p+=rv(); continue; }
      const ty=s&0xF0, ch=s&15; const a=d.getUint8(p++), b=(ty===0xC0||ty===0xD0)?0:d.getUint8(p++);
      if(ty===0x90&&b>0&&ch===9) out.notes.push({t,n:a,v:b}); else if(ty===0xB0&&a===4&&ch===9) out.cc.push({t,v:b}); } p=end; }
  return out; }
const GM={35:'kick',36:'kick',38:'snare',40:'snare',37:'snare',42:'hh',44:'hh',46:'hh',48:'tom1',50:'tom1',47:'tom1',45:'tom1',41:'tomf',43:'tomf',49:'crash',57:'crash2',52:'crash2',55:'crash',51:'ride',59:'ride',53:'ride'};
$('#imp').onclick=()=>$('#fMid').click();
$('#fMid').onchange=async e=>{ const f=e.target.files[0]; e.target.value=''; if(!f) return; try{ const M=parseMidi(await f.arrayBuffer()); if(!M.notes.length) return toast('In der Datei ist kein Schlagzeug (MIDI-Kanal 10).');
  const st=M.div/4, bars=Math.ceil((Math.max(...M.notes.map(n=>n.t))/st+1)/STEPS); const s=newSong(f.name.replace(/\.midi?$/i,'').replace(/ - Schlagzeug$/,'').slice(0,40)); s.bpm=Math.round(M.tempo||120); s.bars=Math.max(4,Math.ceil(bars/4)*4);
  const per=[...Array(s.bars)].map(()=>({cells:{},hopen:{}}));
  for(const n of M.notes){ const row=GM[n.n]; if(!row) continue; const q=Math.round(n.t/st), b=Math.floor(q/STEPS), c=q%STEPS; if(b>=s.bars) continue; const P2=per[b];
    P2.cells[row+':'+c]=Math.max(P2.cells[row+':'+c]||0,n.v);
    if(row==='hh'){ const cc=M.cc.filter(x=>x.t<=n.t).pop(); let o=n.n===44?-1:n.n===46?100:0; if(cc&&n.n!==44&&Math.abs(cc.t-n.t)<M.div/8) o=clamp(Math.round((127-cc.v)/1.27),0,100); P2.hopen[c]=o; } }
  const key=x=>JSON.stringify(x), idx={}; s.pats=[]; s.arr=[];
  for(let b=0;b<s.bars;b++){ const P2=per[b]; if(!Object.keys(P2.cells).length){ s.arr.push(null); continue; } const k=key(P2); if(idx[k]==null){ if(s.pats.length>=16){ s.arr.push(s.pats.length-1); continue; } idx[k]=s.pats.length; s.pats.push(P2); } s.arr.push(idx[k]); }
  while(s.pats.length<8) s.pats.push({cells:{},hopen:{}}); s.marks=M.marks.map(m=>({bar:Math.round(m.t/st/STEPS),name:m.name.slice(0,20)}));
  stop(); store.save(); S=fix(s); UNDO=[]; UI.pat=0; store.save(); renderAll(); showTab('vSong'); toast('📥 '+esc(S.name)+': '+S.bars+' Takte, '+s.pats.filter(p=>Object.keys(p.cells).length).length+' Muster.');
  }catch(err){ toast('Konnte die Datei nicht lesen: '+esc(err.message)); } };

// ---------- App-Installation & Start ----------
let instEv=null; addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); instEv=e; $('#install').style.display=''; });
$('#install').onclick=async()=>{ if(!instEv) return; instEv.prompt(); await instEv.userChoice; instEv=null; $('#install').style.display='none'; };
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ store.save(); if(P.on) stop(); } });
$('#credits').innerHTML='Krachkeller Drums '+VERSION+' · Schlagzeug-Klänge: '+esc(MKIT.source)+'. Die MIDI-Spur klingt am PC dann mit deinem Studio-Kit.';
(function start(){ const cur=localStorage.getItem('kkd_cur'); S=(cur&&store.load(cur))||null;
  if(!S){ S=newSong('Mein erster Beat'); const p=S.pats[0]; for(let c=0;c<16;c+=2) { p.cells['hh:'+c]=c%4?82:104; p.hopen[c]=0; } p.cells['kick:0']=112; p.cells['kick:8']=108; p.cells['snare:4']=112; p.cells['snare:12']=112; S.arr=new Array(16).fill(0); store.save(); }
  history.replaceState({kk:1,home:1},''); renderAll(); updBack(); })();
