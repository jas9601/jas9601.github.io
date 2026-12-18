'use strict';
/* ============================================================
   KRACHKELLER – Mehrfachauswahl über Spuren und Takte
   Auswahl = Takt-Bereich [a,b) auf mehreren Spuren. Werkzeug ⬚ (Taste V) oder Umschalt + Ziehen.
   ============================================================ */
const selTracks=()=>UI.rsel?S.tracks.filter(t=>UI.rsel.ids.includes(t.id)):[];
/* ---------- Audio-Clips in Bereichen ---------- */
function clipsCopy(tr,t0,t1){ const out=[];
  for(const c of tr.clips){ const s=Math.max(c.start,t0), e=Math.min(c.start+c.dur,t1); if(e-s<0.005) continue;
    out.push({...c,start:s-t0,offset:c.offset+(s-c.start),dur:e-s,fadeIn:s>c.start?0:c.fadeIn||0,fadeOut:e<c.start+c.dur?0:c.fadeOut||0}); }
  return out; }
function clipsClear(tr,t0,t1){ const keep=[];
  for(const c of tr.clips){ const e=c.start+c.dur;
    if(e<=t0+0.0005||c.start>=t1-0.0005){ keep.push(c); continue; }
    if(c.start<t0) keep.push({...c,id:uid(),dur:t0-c.start,fadeOut:0});
    if(e>t1) keep.push({...c,id:uid(),start:t1,offset:c.offset+(t1-c.start),dur:e-t1,fadeIn:0}); }
  tr.clips=keep; }
function clipsShift(tr,t,dt){ // alles ab Zeitpunkt t um dt verschieben (Clips über t werden geteilt)
  const out=[]; for(const c of tr.clips){ const e=c.start+c.dur;
    if(e<=t+0.0005){ out.push(c); continue; }
    if(c.start>=t-0.0005){ out.push({...c,start:c.start+dt}); continue; }
    out.push({...c,dur:t-c.start,fadeOut:0}); out.push({...c,id:uid(),start:t+dt,offset:c.offset+(t-c.start),dur:e-t,fadeIn:0}); }
  tr.clips=out.filter(c=>c.start>=-0.0005&&c.dur>0.005); }
/* ---------- Befehle ---------- */
function selCopy(silent){ const R=UI.rsel; if(!R) return; const n=R.b-R.a;
  UI.clipboard={bars:n,tracks:selTracks().map(t=>({id:t.id,type:t.type,arr:t.type!=='audio'&&t.arr?t.arr.slice(R.a,R.b):null,clips:t.type==='audio'?clipsCopy(t,barToTime(R.a),barToTime(R.b)):null}))};
  if(!silent) toast(`📋 ${n} Takt${n>1?'e':''} von ${UI.clipboard.tracks.length} Spur${UI.clipboard.tracks.length>1?'en':''} kopiert. Einfügen: Strg+V (an der Abspielposition).`); }
function pasteAt(bar,CB){ let miss=0;
  for(const x of CB.tracks){ const t=trackById(x.id); if(!t||t.type!==x.type){ miss++; continue; }
    if(t.type!=='audio'&&x.arr){ for(let i=0;i<CB.bars;i++){ const b=bar+i; if(b>=S.bars) break; t.arr[b]=x.arr[i]; } }
    if(t.type==='audio'&&x.clips){ clipsClear(t,barToTime(bar),barToTime(bar+CB.bars)); for(const c of x.clips) t.clips.push({...c,id:uid(),start:barToTime(bar)+c.start}); } }
  return miss; }
function selPaste(){ const CB=UI.clipboard; if(!CB) return toast('Erst etwas auswählen und kopieren (Strg+C).');
  const bar=Math.max(0,Math.floor(timeToBar(curPos())+1e-6)); if(bar+CB.bars>S.bars) mut(()=>{ S.bars=bar+CB.bars; }); let miss=0;
  mut(()=>{ normalizeProject(); miss=pasteAt(bar,CB); UI.rsel={a:bar,b:bar+CB.bars,ids:CB.tracks.map(t=>t.id)}; });
  afterSel(); toast(`📥 Eingefügt ab Takt ${bar+1}.`+(miss?` (${miss} Spur(en) gibt es nicht mehr.)`:'')); }
function selDup(){ const R=UI.rsel; if(!R) return; selCopy(true); const CB=UI.clipboard, at=R.b;
  mut(()=>{ if(at+CB.bars>S.bars) S.bars=at+CB.bars; normalizeProject(); pasteAt(at,CB); UI.rsel={a:at,b:at+CB.bars,ids:R.ids.slice()}; });
  afterSel(); toast(`⧉ Dupliziert – steht jetzt in Takt ${at+1}–${at+CB.bars}.`); }
function selClear(){ const R=UI.rsel; if(!R) return;
  mut(()=>{ for(const t of selTracks()){ if(t.type!=='audio'&&t.arr) for(let b=R.a;b<R.b;b++) t.arr[b]=null; if(t.type==='audio') clipsClear(t,barToTime(R.a),barToTime(R.b)); } });
  afterSel(); toast('🗑 Auswahl geleert.'); }
function selCut(){ selCopy(true); selClear(); toast('✂ Ausgeschnitten – mit Strg+V woanders einfügen.'); }
function shiftMarks(at,n){ S.marks=(S.marks||[]).filter(m=>!(n<0&&m.bar>=at&&m.bar<at-n)).map(m=>m.bar>=at?{...m,bar:m.bar+n}:m);
  if(S.lr){ if(S.lr.a>=at) S.lr.a=Math.max(at,S.lr.a+n); if(S.lr.b>at) S.lr.b=Math.max(S.lr.a+1,S.lr.b+n); } }
function barsInsert(at,n){ const t0=barToTime(at), dt=barToTime(at+n)-t0;
  mut(()=>{ for(const t of S.tracks){ if(t.type!=='audio'&&t.arr){ while(t.arr.length<S.bars) t.arr.push(null); t.arr.splice(at,0,...new Array(n).fill(null)); } if(t.type==='audio') clipsShift(t,t0,dt); }
    shiftMarks(at,n); S.bars+=n; });
  afterSel(); toast(`➕ ${n} leere(r) Takt(e) ab Takt ${at+1} eingefügt – alles dahinter ist nach hinten gerückt.`); }
function barsRemove(a,b){ const n=b-a, ta=barToTime(a), tb=barToTime(b);
  mut(()=>{ for(const t of S.tracks){ if(t.type!=='audio'&&t.arr){ while(t.arr.length<S.bars) t.arr.push(null); t.arr.splice(a,n); t.arr.push(...new Array(n).fill(null)); }
      if(t.type==='audio'){ clipsClear(t,ta,tb); clipsShift(t,tb,ta-tb); } }
    shiftMarks(a,-n); S.bars=Math.max(1,S.bars-n); UI.rsel=null; });
  afterSel(); toast(`✂ Takt ${a+1}–${b} aus dem Song entfernt – alles dahinter ist nachgerückt.`); }
function selMove(toBar){ const R=UI.rsel; if(!R||toBar===R.a) return; const n=R.b-R.a;
  selCopy(true); const CB=UI.clipboard;
  mut(()=>{ for(const t of selTracks()){ if(t.type!=='audio'&&t.arr) for(let b=R.a;b<R.b;b++) t.arr[b]=null; if(t.type==='audio') clipsClear(t,barToTime(R.a),barToTime(R.b)); }
    if(toBar+n>S.bars) S.bars=toBar+n; normalizeProject(); pasteAt(toBar,CB); UI.rsel={a:toBar,b:toBar+n,ids:R.ids.slice()}; });
  afterSel(); toast(`↔ Verschoben nach Takt ${toBar+1}.`); }
function selAll(){ UI.rsel={a:0,b:S.bars,ids:S.tracks.map(t=>t.id)}; afterSel(true); }
function selNone(){ if(!UI.rsel) return; UI.rsel=null; afterSel(true); }
function afterSel(light){ if(!light){ syncGraph(); renderTracks(); renderTop(); } else drawLanes(); markClipsSel(); renderSelBar(); }
function markClipsSel(){ const R=UI.rsel; document.querySelectorAll('.clip').forEach(d=>{ const f=findClip(d.dataset.cid); let on=false;
  if(R&&f&&R.ids.includes(f.t.id)){ const s=f.c.start, e=s+f.c.dur; on=e>barToTime(R.a)&&s<barToTime(R.b); } d.classList.toggle('insel',on); }); }
/* ---------- Leiste mit Befehlen ---------- */
function renderSelBar(){ let bar=$('#selBar'); const R=UI.rsel;
  if(!R){ if(bar) bar.remove(); return; }
  if(!bar){ bar=el('div','selbar'); bar.id='selBar'; document.body.appendChild(bar); }
  const n=R.b-R.a, m=R.ids.length;
  bar.innerHTML=`<b>⬚ Takt ${R.a+1}${n>1?'–'+R.b:''}</b><span>${m} Spur${m>1?'en':''}</span>`;
  const B=(t,h,f,cls)=>{ const b=el('button',cls||'',t); b.dataset.help=h; b.onclick=f; bar.appendChild(b); };
  B('📋 Kopieren','In die Zwischenablage (Strg+C).',()=>selCopy());
  B('✂ Ausschneiden','Kopieren und dann leeren (Strg+X).',selCut);
  B('📥 Einfügen','Zwischenablage an der Abspielposition einfügen (Strg+V). Abspielposition vorher ins Lineal klicken.',selPaste);
  B('⧉ Duplizieren','Direkt dahinter nochmal einsetzen (Strg+D) – z. B. Refrain verdoppeln.',selDup);
  B('🗑 Leeren','Inhalt der markierten Takte löschen, Platz bleibt (Entf).',selClear);
  B('➖ Takte entfernen','Diese Takte aus dem GANZEN Song entfernen – alles dahinter rückt nach (alle Spuren).',()=>barsRemove(R.a,R.b));
  B('➕ Leere Takte davor','So viele leere Takte vor der Auswahl einfügen, wie markiert sind (alle Spuren) – schafft Platz für einen neuen Teil.',()=>barsInsert(R.a,n));
  B('🔁 Als Loop','Die markierten Takte als Loop-Bereich nehmen.',()=>{ mut(()=>{ S.lr={a:R.a,b:R.b}; S.loop=true; }); drawRuler(); renderTop(); toast('🔁 Loop gesetzt.'); });
  B('✕','Auswahl aufheben (Esc).',selNone,'ghost');
  bar.dataset.help='Auswahl: ziehen in der Auswahl = verschieben. Strg+C/X/V/D, Entf. Esc = aufheben.';
  if($('#panel')?.classList.contains('floating')){ bar.style.display='none'; return; } bar.style.display='';
  const tabs=$('#tabs'); if(tabs){ bar.style.top=Math.max(60,tabs.getBoundingClientRect().top-bar.offsetHeight-10)+'px'; }
}
/* ---------- Ziehen in den Spuren ---------- */
function initSelect(){
  UI.tool='zeiger'; UI.rsel=null; UI.clipboard=null; setTool('zeiger',true);
  const rows=$('#rows');
  const hit=e=>{ const lane=e.target.closest('.lane'); if(!lane) return null; const r=lane.getBoundingClientRect();
    return {tr:trackById(+lane.dataset.id), bar:Math.max(0,Math.floor((e.clientX-r.left)/ppb()))}; };
  rows.addEventListener('dblclick',e=>{ const lane=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.classList&&x.classList.contains('lane')); if(!lane) return;
    const tr=trackById(+lane.dataset.id); if(!tr||tr.type==='audio') return; e.stopPropagation();
    const b=Math.floor((e.clientX-lane.getBoundingClientRect().left)/ppb()); const blk=blockAt(tr,b);
    if(blk) openBlockEditor(tr,blk); else if(b<S.bars) newBlockHere(tr,b); },true);
  rows.addEventListener('pointerdown',e=>{
    if(e.button!==0) return; const h=hit(e); if(!h||!h.tr) return;
    let inSel=UI.rsel&&UI.rsel.ids.includes(h.tr.id)&&h.bar>=UI.rsel.a&&h.bar<UI.rsel.b;
    const tool=UI.tool||'zeiger', onClip=!!e.target.closest('.clip');
    if(tool==='zeiger'&&!e.shiftKey&&!onClip&&h.tr.type!=='audio'&&!inSel){ const blk=blockAt(h.tr,h.bar);
      if(blk){ UI.rsel={a:blk.a,b:blk.b,ids:[h.tr.id]}; inSel=true; selectTrack(h.tr.id); afterSel(true); }
      else { if(UI.rsel) selNone(); return; } }
    if(!(tool==='auswahl'||e.shiftKey||(inSel&&!onClip&&(tool==='zeiger'||tool==='auswahl')))) { if(UI.rsel&&!onClip&&tool!=='schere') selNone(); return; }
    e.preventDefault(); e.stopPropagation(); rows.setPointerCapture(e.pointerId);
    const idx0=S.tracks.indexOf(h.tr), b0=h.bar;
    if(inSel&&!e.shiftKey){ // verschieben
      const R=UI.rsel; let to=R.a;
      const mv=ev=>{ const hh=hit(ev)||{bar:Math.floor((ev.clientX-rows.querySelector('.lane').getBoundingClientRect().left)/ppb())}; to=Math.max(0,R.a+hh.bar-b0); const g=$('#selGhost')||document.body.appendChild(Object.assign(el('div','selghost'),{id:'selGhost'})); const L=rows.querySelector('.lane').getBoundingClientRect(); g.style.left=(L.left+to*ppb())+'px'; g.style.width=((R.b-R.a)*ppb())+'px'; g.style.top=L.top+'px'; g.style.height=(rows.getBoundingClientRect().height)+'px'; };
      const up=()=>{ rows.removeEventListener('pointermove',mv); rows.removeEventListener('pointerup',up); $('#selGhost')?.remove(); if(to!==R.a) selMove(to); };
      rows.addEventListener('pointermove',mv); rows.addEventListener('pointerup',up); return; }
    const upd=ev=>{ const lanes=[...rows.querySelectorAll('.lane')]; let i1=idx0;
      lanes.forEach((l,i)=>{ const r=l.getBoundingClientRect(); if(ev.clientY>=r.top&&ev.clientY<r.bottom) i1=i; });
      if(ev.clientY<lanes[0].getBoundingClientRect().top) i1=0; if(ev.clientY>lanes[lanes.length-1].getBoundingClientRect().bottom) i1=lanes.length-1;
      const L=lanes[0].getBoundingClientRect(), b1=Math.max(0,Math.floor((ev.clientX-L.left)/ppb()));
      const lo=Math.min(idx0,i1), hi=Math.max(idx0,i1);
      UI.rsel={a:Math.min(b0,b1),b:Math.max(b0,b1)+1,ids:S.tracks.slice(lo,hi+1).map(t=>t.id)}; drawLanes(); markClipsSel(); };
    upd(e);
    const mv=ev=>upd(ev), up=()=>{ rows.removeEventListener('pointermove',mv); rows.removeEventListener('pointerup',up); renderSelBar(); };
    rows.addEventListener('pointermove',mv); rows.addEventListener('pointerup',up);
  },true);
}
function drawSelOn(tr,x,H){ const R=UI.rsel; if(!R||!R.ids.includes(tr.id)) return; const B=ppb();
  x.fillStyle='rgba(90,170,255,.22)'; x.fillRect(R.a*B,0,(R.b-R.a)*B,H); x.strokeStyle='#5aaaff'; x.lineWidth=2; x.strokeRect(R.a*B+1,1,(R.b-R.a)*B-2,H-2); }
function setTool(t,quiet){ if(t==='select') t='auswahl'; if(t==='paint') t='malen'; UI.tool=t;
  document.querySelectorAll('#tools button').forEach(b=>b.classList.toggle('on',b.dataset.tool===t));
  document.body.className=document.body.className.replace(/\btool-\w+/g,'').trim()+' tool-'+t;
  if(!quiet) toast({zeiger:'👆 Zeiger: Klick wählt aus, Doppelklick bearbeitet, Rechtsklick = Menü.',malen:'🖌 Malen: Klick/Ziehen setzt das aktuelle Pattern.',auswahl:'⬚ Auswahl: über Takte und Spuren ziehen (Esc = aufheben).',schere:'✂ Schere: in einen Block oder eine Aufnahme klicken = dort teilen.',radierer:'🧽 Radierer: Klick/Ziehen löscht.'}[t]); }
