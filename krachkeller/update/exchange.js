'use strict';
/* ============================================================
   KRACHKELLER – Austausch mit Logic, Cubase & Co.
   · Band-Paket exportieren: jede Spur als WAV ab Takt 1 + MIDI (mit Tempo, Taktart, Markern) + Gesamtmix + Anleitung
   · MIDI-Dateien importieren: Schlagzeug ins Drum-Raster, alles andere als Einzelnoten
   · Mehrere Audiodateien auf einmal: jede auf eine eigene Spur, alle ab Takt 1
   ============================================================ */

/* ---------- WAV 24 Bit (Studio-Standard) ---------- */
function encodeWav24(buf){ const nCh=Math.min(2,buf.numberOfChannels), len=buf.length, sr=buf.sampleRate, ab=new ArrayBuffer(44+len*nCh*3), v=new DataView(ab);
  const ws=(o,s)=>{ for(let i=0;i<s.length;i++) v.setUint8(o+i,s.charCodeAt(i)); };
  ws(0,'RIFF'); v.setUint32(4,36+len*nCh*3,true); ws(8,'WAVE'); ws(12,'fmt '); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,nCh,true); v.setUint32(24,sr,true); v.setUint32(28,sr*nCh*3,true); v.setUint16(32,nCh*3,true); v.setUint16(34,24,true); ws(36,'data'); v.setUint32(40,len*nCh*3,true);
  const chs=[...Array(nCh)].map((_,c)=>buf.getChannelData(c)); let o=44;
  for(let i=0;i<len;i++) for(let c=0;c<nCh;c++){ let x=chs[c][i]; x=x>1?1:x<-1?-1:(x===x?x:0); const n=Math.round(x*8388607); v.setUint8(o,n&255); v.setUint8(o+1,(n>>8)&255); v.setUint8(o+2,(n>>16)&255); o+=3; }
  return ab; }

/* ---------- Band-Paket für Logic / Cubase ---------- */
async function exportBandPackage(){
  const tracks=S.tracks.filter(t=>!t.mute&&(t.type!=='audio'||t.clips.some(c=>!c.mute)));
  if(!tracks.length) return toast('Keine hörbaren Spuren zum Exportieren.');
  const nm=safeName(S.name||'Song'), files=[]; busy(true,'Packe das Band-Paket…');
  try{
    for(const [i,tr] of tracks.entries()){ busy(true,`Spur ${i+1}/${tracks.length}: ${tr.name}`); await new Promise(r=>setTimeout(r,0));
      const b=await renderSong({raw:true,solo:tr.id,only:tr.type==='audio'?{}:tr}); cleanBuf(b);
      files.push({name:`${nm} - Spuren/${String(i+1).padStart(2,'0')} ${safeName(tr.name)}.wav`,data:encodeWav24(b)}); }
    busy(true,'Gesamtmix…'); { const b=await renderSong(); cleanBuf(b); files.push({name:`${nm} - Gesamtmix.wav`,data:encodeWav24(b)}); }
    if(S.tracks.some(t=>t.type!=='audio')) files.push({name:`${nm} - Noten (MIDI).mid`,data:buildMidi().buffer});
    const M=meterOf(), tch=(S.tempos||[]).filter(x=>x.bar>0).map(x=>`  ab Takt ${x.bar+1}: ${x.bpm} BPM`).join('\n');
    files.push({name:'LIESMICH – so geht es in Logic.txt',data:new TextEncoder().encode(
`Band-Paket aus Krachkeller: „${S.name}“
Tempo: ${S.bpm} BPM · Taktart: ${M.n}/${M.d}${tch?'\nTempowechsel:\n'+tch:''}
Abtastrate: 44,1 kHz · 24 Bit

INHALT
• Ordner „Spuren“: jede Spur einzeln als WAV. ALLE beginnen genau bei Takt 1 und sind gleich lang.
• „Gesamtmix.wav“: der fertige Mix zum Vergleichen.
• „Noten (MIDI).mid“: alle programmierten Spuren (Schlagzeug, Gitarre, Bass, Klavier …) als MIDI – mit Tempo, Taktart und Song-Teilen als Marker.

IN LOGIC PRO
1. Neues, leeres Projekt anlegen. Abtastrate 44,1 kHz.
2. Zuerst die MIDI-Datei ins Projekt ziehen – Logic fragt, ob das Tempo übernommen werden soll: „Importieren“. Damit stimmen Tempo, Taktart und Marker.
   (Ohne MIDI: Tempo oben auf ${S.bpm} stellen.)
3. Alle WAVs aus „Spuren“ markieren und GEMEINSAM an den Anfang von Takt 1 ziehen → „Neue Spuren erstellen“ → „Alle ausgewählten Dateien auf separate Spuren“.
   Wichtig: Smart Tempo für den Import auf „Aus“ bzw. „Projekttempo beibehalten“ lassen – die Dateien haben schon das richtige Tempo.
4. Fertig – alles liegt taktgenau übereinander.

IN CUBASE / STUDIO ONE / ABLETON
Tempo auf ${S.bpm} stellen (oder MIDI importieren), alle WAVs gleichzeitig an den Projektanfang ziehen („Jede Datei auf eigene Spur“).

ZURÜCK ZU KRACHKELLER
In Logic: Datei → Exportieren → „Alle Spuren als Audiodateien…“ (Bereich ab Takt 1, gleiche Länge) und ggf. Datei → Exportieren → „Auswahl als MIDI-Datei…“.
In Krachkeller dann alle Dateien zusammen ins Fenster ziehen – jede landet auf einer eigenen Spur, alle ab Takt 1; MIDI wird zu bearbeitbaren Noten.

Die Spuren enthalten die Effekte der Spur (Hall, Echo …), aber nicht die Master-Bearbeitung.
`).buffer});
    { const ct=creditsText(); if(ct) files.push({name:'CREDITS.txt',data:new TextEncoder().encode(ct)}); }
    download(makeZip(files),nm+' - Band-Paket (Logic, Cubase).zip');
    toast(licenseWarning()||`📦 Band-Paket fertig: ${tracks.length} Spuren + Mix + MIDI + Anleitung. Einfach die ZIP an die Band schicken.`,9000);
  } finally{ busy(false); }
}

/* ---------- MIDI lesen ---------- */
function parseMidi(ab){ const d=new DataView(ab); let p=0; const str=n=>{ let s=''; for(let i=0;i<n;i++) s+=String.fromCharCode(d.getUint8(p+i)); p+=n; return s; };
  const u32=()=>{ const v=d.getUint32(p); p+=4; return v; }, u16=()=>{ const v=d.getUint16(p); p+=2; return v; };
  if(str(4)!=='MThd') throw new Error('Das ist keine MIDI-Datei.'); const hl=u32(); const fmt=u16(), nt=u16(), div=u16(); p=8+hl;
  if(div&0x8000) throw new Error('MIDI mit SMPTE-Zeitbasis wird nicht unterstützt.');
  const tracks=[];
  for(let t=0;t<nt&&p<d.byteLength;t++){ if(str(4)!=='MTrk'){ break; } const len=u32(), end=p+len; let tick=0, run=0; const ev=[]; let name='';
    const vlq=()=>{ let v=0,b; do{ b=d.getUint8(p++); v=(v<<7)|(b&127); }while(b&128); return v; };
    while(p<end){ tick+=vlq(); let st=d.getUint8(p);
      if(st===0xFF){ p++; const ty=d.getUint8(p++), l=vlq(), s0=p;
        if(ty===0x51) ev.push({t:tick,type:'tempo',bpm:60000000/((d.getUint8(s0)<<16)|(d.getUint8(s0+1)<<8)|d.getUint8(s0+2))});
        else if(ty===0x58) ev.push({t:tick,type:'meter',n:d.getUint8(s0),d:Math.pow(2,d.getUint8(s0+1))});
        else if(ty===0x03){ name=new TextDecoder('latin1').decode(new Uint8Array(ab,s0,l)); }
        else if(ty===0x06) ev.push({t:tick,type:'marker',text:new TextDecoder('latin1').decode(new Uint8Array(ab,s0,l))});
        p=s0+l; continue; }
      if(st===0xF0||st===0xF7){ p++; const l=vlq(); p+=l; continue; }
      if(st&0x80){ p++; run=st; } else st=run;
      const ty=st&0xF0, ch=st&15; const a=d.getUint8(p++), b=(ty===0xC0||ty===0xD0)?0:d.getUint8(p++);
      if(ty===0x90&&b>0) ev.push({t:tick,type:'on',ch,n:a,v:b}); else if(ty===0x80||(ty===0x90&&b===0)) ev.push({t:tick,type:'off',ch,n:a});
      else if(ty===0xC0) ev.push({t:tick,type:'prog',ch,prog:a}); else if(ty===0xB0&&a===4) ev.push({t:tick,type:'hh',ch,v:b}); }
    p=end; tracks.push({name,ev}); }
  return {fmt,div,tracks}; }
const GM_DRUM={35:'kick',36:'kick',37:'side',38:'snare',40:'rim',39:'clap',42:'hhc',44:'hhp',46:'hho',41:'tomf',43:'tomf',45:'tom2',47:'tom2',48:'tom1',50:'tom1',49:'crash',57:'crash2',52:'crash2',55:'splash',51:'ride',59:'ride',53:'bell',56:'cow'};
function instFromProgram(pg,name){ const nm=(name||'').toLowerCase();
  if(/bass/.test(nm)||(pg>=32&&pg<=39)) return 'ebass'; if(/string|geige|violin|cello|streich/.test(nm)||(pg>=40&&pg<=51)) return 'strings';
  if(/organ|orgel/.test(nm)||(pg>=16&&pg<=23)) return 'organ'; if(/e-?piano|rhodes|wurli/.test(nm)||(pg>=4&&pg<=5)) return 'epiano';
  if(/acoustic|akustik|nylon/.test(nm)||(pg>=24&&pg<=25)) return 'acoustic'; if(/guit|gitar|gtr/.test(nm)||(pg>=26&&pg<=31)) return 'egtr';
  if(/pad|fläche/.test(nm)||(pg>=88&&pg<=95)) return 'pad'; if(/synth|lead/.test(nm)||(pg>=80&&pg<=87)) return 'synth'; return 'piano'; }
async function importMidiFile(file,replaceTempo){
  const M=parseMidi(await file.arrayBuffer()), PPQ=M.div, Q=TPS*4; // unsere Ticks pro Viertel
  const all=M.tracks.flatMap(t=>t.ev), tempos=all.filter(e=>e.type==='tempo').sort((a,b)=>a.t-b.t), meters=all.filter(e=>e.type==='meter').sort((a,b)=>a.t-b.t);
  const marks=all.filter(e=>e.type==='marker');
  const empty=!S.tracks.some(t=>t.type!=='audio'||t.clips.length);
  if(empty||replaceTempo){ if(tempos[0]) S.bpm=Math.round(tempos[0].bpm*10)/10; if(meters[0]) S.meter={n:meters[0].n,d:meters[0].d}; }
  const T=TPB(), toTick=t=>Math.round(t*Q/PPQ), barTicks=T;
  if(empty||replaceTempo){ S.tempos=tempos.slice(1).map(e=>({bar:Math.round(toTick(e.t)/barTicks),bpm:Math.round(e.bpm*10)/10})).filter(x=>x.bar>0);
    if(marks.length) S.marks=marks.map(m=>({bar:Math.round(toTick(m.t)/barTicks),name:m.text.slice(0,20)})); }
  // Noten je Spur & Kanal sammeln
  const groups=[];
  M.tracks.forEach((tk,ti)=>{ const byCh={}; const open={}; let prog={}; const hhcc={};
    for(const e of tk.ev){ if(e.type==='prog') prog[e.ch]=e.prog; if(e.type==='hh') hhcc[e.ch]={t:e.t,v:e.v};
      if(e.type==='on'){ const c=hhcc[e.ch]; if((e.n===42||e.n===46)&&c&&e.t-c.t<=PPQ/8) e.hop=Math.max(0,Math.min(100,Math.round((127-c.v)/1.27)));   // Hi-Hat-Öffnung (CC4) mitnehmen
        (open[e.ch+':'+e.n]=open[e.ch+':'+e.n]||[]).push(e); }
      if(e.type==='off'){ const q=open[e.ch+':'+e.n]; if(q&&q.length){ const s=q.shift(); (byCh[e.ch]=byCh[e.ch]||[]).push({t:s.t,len:Math.max(1,e.t-s.t),n:s.n,v:s.v,hop:s.hop}); } } }
    for(const [k,q] of Object.entries(open)) for(const s of q){ const ch=+k.split(':')[0]; (byCh[ch]=byCh[ch]||[]).push({t:s.t,len:PPQ,n:s.n,v:s.v}); }
    for(const [ch,notes] of Object.entries(byCh)) if(notes.length) groups.push({name:tk.name||('Spur '+(ti+1)),ch:+ch,prog:prog[ch]??0,notes}); });
  if(!groups.length) return toast('In der MIDI-Datei sind keine Noten.');
  const last=Math.max(...groups.flatMap(g=>g.notes.map(n=>toTick(n.t+n.len)))); const bars=Math.ceil(last/barTicks);
  if(bars>S.bars) S.bars=Math.min(999,bars);
  let made=[];
  mut(()=>{ for(const g of groups){
    if(g.ch===9){ // Schlagzeug → Drum-Raster (16tel, genaue Lage als Feinverschiebung)
      const tr=newTrack('drums'); applyPreset(tr,0); tr.name=(g.name||'Schlagzeug').slice(0,24); tr.arr=new Array(S.bars).fill(null); tr.patterns=[];
      const st=TPS, perBar=SPB(), cellsBy=[...Array(bars)].map(()=>({cells:{},off:{},hopen:{}}));
      for(const n of g.notes){ let row=GM_DRUM[n.n]; if(!row) continue; if(n.hop!=null) row='hhc'; const tk=toTick(n.t)*1, x=tk/st, p=Math.round(x), b=Math.floor(p/perBar); if(b>=bars) continue; const col=p-b*perBar, key=row+':'+col;
        const C=cellsBy[b]; if((C.cells[key]||0)<n.v){ C.cells[key]=n.v; const o=x-p; if(Math.abs(o)>0.04) C.off[key]=+o.toFixed(2); if(n.hop!=null&&n.hop>0) C.hopen[col]=n.hop; } }
      const seen={}; for(let b=0;b<bars;b++){ const C=cellsBy[b]; if(!Object.keys(C.cells).length) continue; const k=JSON.stringify(C); if(seen[k]==null){ seen[k]=tr.patterns.length; tr.patterns.push({name:'',cells:C.cells,off:Object.keys(C.off).length?C.off:undefined,hopen:Object.keys(C.hopen).length?C.hopen:undefined}); } tr.arr[b]=seen[k]; }
      while(tr.patterns.length<NPAT) tr.patterns.push({name:'',cells:{}});
      S.tracks.push(tr); made.push('🥁 '+tr.name); continue; }
    // alles andere → Einzelnoten in 4-Takt-Blöcken (gleiche Blöcke werden zusammengefasst)
    const inst=instFromProgram(g.prog,g.name), tr=newTrack('keys',inst); tr.name=(g.name||KEY_INST[inst].name).slice(0,24); tr.inst=inst; tr.pedal=false; tr.arr=new Array(S.bars).fill(null); tr.patterns=[];
    if(KEY_INST[inst].amp) applyPreset(tr,0);
    const CH=4, chunks=Math.ceil(bars/CH), seen={};
    for(let c=0;c<chunks;c++){ const a=c*CH*barTicks, e=a+CH*barTicks; const ns=g.notes.filter(n=>{ const t=toTick(n.t); return t>=a&&t<e; }).map(n=>({t:toTick(n.t)-a,len:Math.max(1,toTick(n.len)),m:n.n,v:n.v}));
      if(!ns.length) continue; const k=JSON.stringify(ns); if(seen[k]==null){ seen[k]=tr.patterns.length; tr.patterns.push({name:'',len:CH,cells:{},notes:ns}); }
      for(let b=0;b<CH&&c*CH+b<S.bars;b++) tr.arr[c*CH+b]=seen[k]; }
    while(tr.patterns.length<NPAT) tr.patterns.push({name:'',cells:{},notes:[]});
    S.tracks.push(tr); made.push('🎹 '+tr.name+' ('+KEY_INST[inst].name.replace(/^\S+ /,'')+')'); }
    S.sel=S.tracks[S.tracks.length-1].id; });
  if(Live.playing) halt(); freshGraph(); renderAll();
  toast(`🎹 MIDI importiert: ${made.join(', ')}. ${empty?'Tempo '+S.bpm+' BPM übernommen.':'Tempo des Projekts beibehalten ('+S.bpm+' BPM).'} Alles ist frei bearbeitbar; den Klang wählst du im Editor oben bei „Instrument“.`,12000);
}
