'use strict';
/* ============================================================
   KRACHKELLER – Werkzeuge: Lautheit (LUFS), Limiter, MP3-Export, automatisches Speichern
   ============================================================ */
/* ---------- Lautheit nach ITU-R BS.1770 (LUFS) ---------- */
function kWeightCoef(sr){ // Hochregal + Hochpass (pyloudnorm-Formeln)
  const sh=(()=>{ const G=3.99984385397, Q=0.7071752369554193, fc=1681.9744509555319, A=Math.pow(10,G/40), w0=2*Math.PI*fc/sr, a=Math.sin(w0)/(2*Q), c=Math.cos(w0);
    const b0=A*((A+1)+(A-1)*c+2*Math.sqrt(A)*a), b1=-2*A*((A-1)+(A+1)*c), b2=A*((A+1)+(A-1)*c-2*Math.sqrt(A)*a), a0=(A+1)-(A-1)*c+2*Math.sqrt(A)*a, a1=2*((A-1)-(A+1)*c), a2=(A+1)-(A-1)*c-2*Math.sqrt(A)*a;
    return [b0/a0,b1/a0,b2/a0,a1/a0,a2/a0]; })();
  const hp=(()=>{ const Q=0.5003270373253953, fc=38.13547087613982, w0=2*Math.PI*fc/sr, a=Math.sin(w0)/(2*Q), c=Math.cos(w0);
    const b0=(1+c)/2, b1=-(1+c), b2=(1+c)/2, a0=1+a, a1=-2*c, a2=1-a; return [b0/a0,b1/a0,b2/a0,a1/a0,a2/a0]; })();
  return [sh,hp]; }
function biq(x,[b0,b1,b2,a1,a2]){ const y=new Float32Array(x.length); let x1=0,x2=0,y1=0,y2=0; for(let i=0;i<x.length;i++){ const v=b0*x[i]+b1*x1+b2*x2-a1*y1-a2*y2; x2=x1; x1=x[i]; y2=y1; y1=v; y[i]=v; } return y; }
function measureLufs(buf){ const sr=buf.sampleRate, [sh,hp]=kWeightCoef(sr), chs=[]; for(let c=0;c<Math.min(2,buf.numberOfChannels);c++) chs.push(biq(biq(buf.getChannelData(c),sh),hp));
  const B=Math.round(sr*0.4), H=Math.round(sr*0.1), z=[];
  for(let s=0;s+B<=chs[0].length;s+=H){ let e=0; for(const x of chs) for(let i=s;i<s+B;i++) e+=x[i]*x[i]; z.push(e/B); }
  const L=v=>-0.691+10*Math.log10(v+1e-12); let g=z.filter(v=>L(v)>-70); if(!g.length) return -70;
  const rel=L(g.reduce((a,b)=>a+b,0)/g.length)-10; g=g.filter(v=>L(v)>rel); return g.length?L(g.reduce((a,b)=>a+b,0)/g.length):-70; }
function truePeak(buf){ let m=0; for(let c=0;c<buf.numberOfChannels;c++){ const d=buf.getChannelData(c); for(let i=1;i<d.length;i++){ const a=Math.abs(d[i]), h=Math.abs((d[i]+d[i-1])*0.5); if(a>m) m=a; if(h>m) m=h; } } return 20*Math.log10(m+1e-12); }
/* Lautstärke angleichen + weicher Spitzen-Begrenzer (vorausschauend), damit nichts übersteuert */
function applyGainLimit(buf,gainDb,ceilDb=-1){ const g=Math.pow(10,gainDb/20), ceil=Math.pow(10,ceilDb/20), sr=buf.sampleRate, n=buf.length, la=Math.round(sr*0.005), rel=Math.exp(-1/(sr*0.08));
  const out=new AudioBuffer({numberOfChannels:buf.numberOfChannels,length:n,sampleRate:sr}); const X=[],Y=[]; for(let c=0;c<buf.numberOfChannels;c++){ X.push(buf.getChannelData(c)); Y.push(out.getChannelData(c)); }
  const need=new Float32Array(n); for(let i=0;i<n;i++){ let p=0; for(const x of X){ const a=Math.abs(x[i]*g); if(a>p) p=a; } need[i]=p>ceil?ceil/p:1; }
  // Mindestwert über das Vorausschau-Fenster, dann weich loslassen
  let env=1; const mins=new Float32Array(n); { const q=[]; for(let i=n-1;i>=0;i--){ mins[i]=need[i]; } for(let i=0;i<n;i++){ let m=1; for(let k=i;k<Math.min(n,i+la);k+=8) if(need[k]<m) m=need[k]; mins[i]=m; } }
  for(let i=0;i<n;i++){ const t=mins[i]; env=t<env?t:t+(env-t)*rel; for(let c=0;c<X.length;c++) Y[c][i]=Math.max(-ceil,Math.min(ceil,X[c][i]*g*env)); }
  return out; }
/* ---------- MP3 (LAME, LGPL – liegt als eigene Datei lame.min.js bei) ---------- */
async function encodeMp3(buf,kbps,onProg){ const ch=Math.min(2,buf.numberOfChannels), enc=new lamejs.Mp3Encoder(ch,buf.sampleRate,kbps), out=[], N=1152, n=buf.length;
  const to16=d=>{ const o=new Int16Array(d.length); for(let i=0;i<d.length;i++){ const v=Math.max(-1,Math.min(1,d[i])); o[i]=v<0?v*32768:v*32767; } return o; };
  const L=to16(buf.getChannelData(0)), R=ch>1?to16(buf.getChannelData(1)):null;
  for(let i=0;i<n;i+=N){ const a=L.subarray(i,i+N), b=R?R.subarray(i,i+N):null; const m=ch>1?enc.encodeBuffer(a,b):enc.encodeBuffer(a); if(m.length) out.push(new Int8Array(m)); if(i%(N*400)===0){ onProg&&onProg(i/n); await new Promise(r=>setTimeout(r,0)); } }
  const e=enc.flush(); if(e.length) out.push(new Int8Array(e)); return new Blob(out,{type:'audio/mpeg'}); }
async function openExportMp3(){ if(!S.tracks.length) return toast('Erst Musik machen, dann exportieren 😉');
  const C=CFG.mp3||(CFG.mp3={target:'stream',kbps:256});
  openModal(`<h1>Als <b>MP3</b> exportieren</h1>
   <div class="ctl" style="grid-template-columns:150px 1fr"><label>Lautheit</label><select id="m3T"><option value="mix">Wie im Mix (unverändert)</option><option value="stream">Streaming: −14 LUFS (Spotify, YouTube, Apple)</option><option value="club">Laut: −9 LUFS (Punk/Metal-Platte)</option><option value="quiet">Ruhig: −18 LUFS (Hörbuch, Akustik)</option></select></div>
   <div class="ctl" style="grid-template-columns:150px 1fr"><label>Qualität</label><select id="m3K"><option value="320">320 kbit/s (beste)</option><option value="256">256 kbit/s (sehr gut)</option><option value="192">192 kbit/s (gut, kleiner)</option><option value="128">128 kbit/s (klein)</option></select></div>
   <p class="pdesc">Streaming-Dienste regeln jeden Song auf etwa −14 LUFS – lauter bringt dort nichts, macht den Song nur platter. Spitzen werden automatisch auf −1 dB begrenzt, damit beim Umwandeln nichts verzerrt.</p>
   <div class="tool"><button class="primary" id="m3Go">⬇ MP3 exportieren</button></div><p class="pdesc" id="m3Info"></p>`);
  $('#m3T').value=C.target; $('#m3K').value=String(C.kbps);
  $('#m3Go').onclick=async()=>{ C.target=$('#m3T').value; C.kbps=+$('#m3K').value; saveCfg(); closeModal();
    busy(true,'Mische deinen Song ab…'); try{ let b=await renderSong(); const fixed=cleanBuf(b); const L0=measureLufs(b);
      if(!isFinite(L0)||L0<-70){ busy(false); return toast('⚠️ Dein Mix ist stumm – es wurde keine MP3 gespeichert. Prüfe Stumm (M) und Solo (S) bei den Spuren.'+(fixed?' (Es waren auch fehlerhafte Stellen in einer Spur – die sind jetzt repariert.)':''),10000); }
      const T={stream:-14,club:-9,quiet:-18}[C.target]; let gain=T!=null?T-L0:0; b=applyGainLimit(b,gain,-1); const L1=measureLufs(b);
      busy(true,'Wandle in MP3 um… 0 %'); const blob=await encodeMp3(b,C.kbps,p=>busy(true,'Wandle in MP3 um… '+Math.round(p*100)+' %'));
      download(blob,safeName(S.name)+'.mp3'); toast(`🎧 MP3 exportiert: ${L1.toFixed(1)} LUFS, Spitze ${truePeak(b).toFixed(1)} dB.`+(songCredits().length?' Zum Veröffentlichen: Export → 📝 Credits-Text.':''),9000);
    }catch(e){ toast('MP3-Export fehlgeschlagen: '+e.message,8000); } finally{ busy(false); } }; }
/* ---------- Automatisch speichern (alle 2 Minuten, die letzten 8 Stände) ---------- */
let AS={last:'',timer:null,busy:false};
async function autosaveNow(force){ if(AS.busy||!S.tracks.length) return; const js=ser(); if(!force&&js===AS.last) return; AS.busy=true;
  try{ const ids=new Set(); S.tracks.forEach(t=>t.clips.forEach(c=>{ ids.add(c.bufId); if(c.origBufId) ids.add(c.origBufId); }));
    for(const id of ids){ const key='b:'+id+':'+(BUF.get(id)?.length||0); if(AS.saved&&AS.saved.has(key)) continue; const b=BUF.get(id); if(!b) continue;
      const ch=[]; for(let c=0;c<b.numberOfChannels;c++) ch.push(b.getChannelData(c).slice());
      await idbPut({id:key,sr:b.sampleRate,ch},'bufs'); (AS.saved=AS.saved||new Set()).add(key); }
    const now=Date.now(), rec={id:'as'+now,time:now,name:S.name,state:js,bufs:[...ids].map(id=>'b:'+id+':'+(BUF.get(id)?.length||0)).filter(k=>AS.saved&&AS.saved.has(k))};
    await idbPut(rec,'autosave'); AS.last=js;
    const all=(await idbAll('autosave')).sort((a,b)=>b.time-a.time); for(const old of all.slice(8)) await idbDel(old.id,'autosave');
    // nicht mehr gebrauchte Audio-Daten aufräumen
    const keep=new Set((await idbAll('autosave')).flatMap(a=>a.bufs)); for(const b of await idbAll('bufs')) if(!keep.has(b.id)){ await idbDel(b.id,'bufs'); AS.saved&&AS.saved.delete(b.id); }
    const el_=$('#asInfo'); if(el_) el_.textContent='💾 gesichert '+new Date(now).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
  }catch(e){ console.warn('Autosave',e); } finally{ AS.busy=false; } }
function initAutosave(){ clearInterval(AS.timer); AS.timer=setInterval(()=>autosaveNow(false),120000); addEventListener('beforeunload',()=>{ try{ autosaveNow(false); }catch(e){} });
  setTimeout(checkRecover,1500); }
async function restoreAutosave(rec){ busy(true,'Stelle „'+rec.name+'“ wieder her…'); try{ await ensureAudio(); BUF.clear(); peakCache.clear();
    for(const k of rec.bufs){ const x=await idbGet('bufs',k); if(!x) continue; const id=k.split(':')[1]; const b=Live.ac.createBuffer(x.ch.length,x.ch[0].length,x.sr); x.ch.forEach((d,c)=>b.copyToChannel(d,c)); cleanBuf(b); BUF.set(id,b); const nn=+id.slice(1); if(nn>=bufSeq) bufSeq=nn+1; }
    if(Live.playing) halt(); S=JSON.parse(rec.state); S.pos=0; normalizeProject(); U.stack=[];U.redo=[]; AS.last=rec.state; freshGraph(); renderAll(); closeModal(); toast('♻ „'+rec.name+'“ wiederhergestellt (Stand '+new Date(rec.time).toLocaleString('de-DE')+').',7000);
  }catch(e){ toast('Wiederherstellen fehlgeschlagen: '+e.message,8000); } finally{ busy(false); } }
async function checkRecover(){ try{ const all=(await idbAll('autosave')).sort((a,b)=>b.time-a.time); if(!all.length) return; const r=all[0];
    if(CFG.lastSaveTime&&CFG.lastSaveTime>=r.time) return; if(S.tracks.length&&ser()!==r.state&&U.stack.length) return;
    if(!$('#modal').hidden&&!$('#modalBody').textContent.includes('Vorlage')) return;
    openModal(`<h1>Weitermachen, <b>wo du warst?</b></h1><p>Krachkeller hat automatisch gesichert: <b>${esc(r.name)}</b> vom ${new Date(r.time).toLocaleString('de-DE')}.</p><div class="tool"><button class="primary" id="rcYes">♻ Wiederherstellen</button><button id="rcNo">Nein, neu anfangen</button><button id="rcList" class="ghost">Ältere Stände…</button></div>`);
    $('#rcYes').onclick=()=>restoreAutosave(r); $('#rcNo').onclick=()=>{ CFG.lastSaveTime=Date.now(); saveCfg(); openTemplates&&openTemplates(false); }; $('#rcList').onclick=openBackups;
  }catch(e){} }
async function openBackups(){ const all=(await idbAll('autosave')).sort((a,b)=>b.time-a.time);
  openModal(`<h1>Automatische <b>Sicherungen</b></h1><p class="pdesc">Krachkeller sichert alle 2 Minuten, wenn sich etwas geändert hat, und behält die letzten 8 Stände – auch wenn das Programm abstürzt oder der Strom weg ist.</p><div id="bkL"></div>`);
  const L=$('#bkL'); if(!all.length) L.appendChild(el('p','pdesc','Noch keine Sicherungen.'));
  for(const r of all){ const d=el('div','tool'); d.innerHTML=`<b>${esc(r.name)}</b><span class="pdesc" style="margin:0">${new Date(r.time).toLocaleString('de-DE')}</span>`; const b=el('button','mini','♻ Wiederherstellen'); b.onclick=()=>restoreAutosave(r); d.appendChild(b); L.appendChild(d); } }

/* ---------- Spektrum & Live-Lautheit im Master ---------- */
let SPEC=null, LL={buf:[],last:0};
function drawSpectrum(){ const cv=$('#specCv'); if(!cv||!Live.G) return; const an=Live.G.an, N=an.frequencyBinCount; if(!SPEC||SPEC.length!==N) SPEC=new Float32Array(N); an.getFloatFrequencyData(SPEC);
  const x=cv.getContext('2d'), W=cv.width, H=cv.height, sr=Live.ac.sampleRate; x.fillStyle='#0b0c10'; x.fillRect(0,0,W,H);
  const fx=f=>Math.log(f/30)/Math.log(18000/30)*W, dy=d=>H-(d+100)/90*H;
  x.strokeStyle='#22252e'; x.fillStyle='#5d6275'; x.font='10px Segoe UI'; for(const f of [50,100,200,500,1000,2000,5000,10000]){ const X=fx(f); x.beginPath(); x.moveTo(X,0); x.lineTo(X,H); x.stroke(); x.fillText(f>=1000?f/1000+'k':f,X+2,H-3); }
  if(!Live.playing) { x.fillStyle='#5d6275'; x.fillText('▶ Abspielen, um das Spektrum zu sehen',W/2-90,H/2); return; }
  x.beginPath(); let first=true; const g=x.createLinearGradient(0,0,W,0); g.addColorStop(0,'#ff3d5a'); g.addColorStop(.5,'#ffd23f'); g.addColorStop(1,'#5aaaff'); x.strokeStyle=g; x.lineWidth=2;
  for(let px=0;px<W;px+=2){ const f=30*Math.pow(18000/30,px/W), b=f/(sr/2)*N, i0=Math.floor(b), i1=Math.min(N-1,Math.ceil(b*1.06)); let m=-140; for(let i=i0;i<=i1;i++) if(SPEC[i]>m) m=SPEC[i]; const y=dy(m+10*Math.log10(f/1000)*0.3); if(first){ x.moveTo(px,y); first=false; } else x.lineTo(px,y); } x.stroke(); }
let LLT=null;
function updateLiveLufs(){ if(!Live.G||!Live.G.kAn||!$('#lufsM')) return; const an=Live.G.kAn; if(!LLT||LLT.length!==an.fftSize) LLT=new Float32Array(an.fftSize); const now=performance.now();
  if(!Live.playing){ return; } if(now-LL.last<90) return; LL.last=now; an.getFloatTimeDomainData(LLT); let e=0; for(const v of LLT) e+=v*v; e/=LLT.length;
  LL.buf.push({t:now,e}); LL.buf=LL.buf.filter(x=>now-x.t<3000); const L=(arr)=>{ if(!arr.length) return -70; const m=arr.reduce((a,b)=>a+b.e,0)/arr.length; return -0.691+10*Math.log10(m*2+1e-12); };
  const M=L(LL.buf.filter(x=>now-x.t<400)), Sx=L(LL.buf); $('#lufsM').textContent=M>-60?M.toFixed(1)+' LUFS':'–'; $('#lufsS').textContent=Sx>-60?Sx.toFixed(1)+' LUFS':'–'; }

/* ---------- Time-Stretch (WSOLA): Tempo ändern, Tonhöhe bleibt ---------- */
function wsola(buf,ratio,onProg){ // ratio = neue Länge / alte Länge
  const sr=buf.sampleRate, ch=buf.numberOfChannels, n=buf.length, N=2048, Hs=512, Ha=Hs/ratio, tol=384, D=4;
  const outLen=Math.ceil(n*ratio)+N, out=[...Array(ch)].map(()=>new Float32Array(outLen)), wsum=new Float32Array(outLen);
  const win=new Float32Array(N); for(let i=0;i<N;i++) win[i]=0.5-0.5*Math.cos(2*Math.PI*i/N);
  const src=[...Array(ch)].map((_,c)=>buf.getChannelData(c)), mono=new Float32Array(Math.ceil(n/D));
  for(let i=0;i<mono.length;i++){ let s=0; for(let c=0;c<ch;c++) s+=src[c][i*D]||0; mono[i]=s; }
  let prevEnd=0; const frames=Math.floor((n*ratio)/Hs);
  for(let k=0;k<frames;k++){ const ideal=Math.round(k*Ha); let best=ideal;
    if(k>0){ // passendste Stelle suchen: ähnlich wie die natürliche Fortsetzung des letzten Stücks
      const tgt=prevEnd, L=Math.floor(N/2/D); let bv=-Infinity;
      for(let d=-tol;d<=tol;d+=D){ const p=ideal+d; if(p<0||p+N>=n) continue; let s=0; const a=(p/D)|0, b=(tgt/D)|0; for(let i=0;i<L;i++) s+=mono[a+i]*mono[b+i]; if(s>bv){ bv=s; best=p; } } }
    if(best<0) best=0; if(best+N>n) break;
    const o=k*Hs; for(let c=0;c<ch;c++){ const S=src[c], O=out[c]; for(let i=0;i<N;i++) O[o+i]+=S[best+i]*win[i]; }
    for(let i=0;i<N;i++) wsum[o+i]+=win[i];
    prevEnd=best+Hs; if(onProg&&k%400===0) onProg(k/frames); }
  const len=Math.min(outLen,Math.ceil(n*ratio)); const ac=Live.ac, nb=ac.createBuffer(ch,len,sr);
  for(let c=0;c<ch;c++){ const O=out[c], d=nb.getChannelData(c); for(let i=0;i<len;i++) d[i]=wsum[i]>1e-3?O[i]/wsum[i]:0; }
  return nb; }
function openStretch(){ const f=findClip(UI.selClip); if(!f) return toast('Erst einen Clip anklicken.'); const c=f.c;
  openModal(`<h1>⏱ Tempo <b>ändern</b></h1><p>Macht „${esc(c.name)}“ schneller oder langsamer – die <b>Tonhöhe bleibt gleich</b>. Gut, um einen Song zum Üben langsamer zu machen oder eine Aufnahme ans Song-Tempo anzupassen.</p>
   <div class="ctl"><label>Original-Tempo</label><input type="number" id="stFrom" min="30" max="300" value="${c.bpm||S.bpm}" style="width:80px"> BPM <button id="stDet" class="mini">🥁 heraushören</button></div>
   <div class="ctl"><label>Neues Tempo</label><input type="number" id="stTo" min="30" max="300" value="${S.bpm}" style="width:80px"> BPM <span class="pdesc" id="stPct"></span></div>
   <div class="tool"><button data-p=".75">75 % (zum Üben)</button><button data-p=".9">90 %</button><button data-p="1.1">110 %</button><button data-p="song">= Song-Tempo (${S.bpm})</button></div>
   <p class="pdesc">Tipp: Kleine Änderungen (80–125 %) klingen am natürlichsten. Rückgängig mit Strg+Z.</p>
   <div class="tool"><button class="primary" id="stGo">⏱ Umrechnen</button></div>`);
  const upd=()=>{ const r=(+$('#stTo').value)/(+$('#stFrom').value||1); $('#stPct').textContent=isFinite(r)?`= ${Math.round(r*100)} % Tempo, Länge ${(c.dur/r).toFixed(1)} s`:''; };
  $('#stFrom').oninput=upd; $('#stTo').oninput=upd; upd();
  document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ $('#stTo').value=b.dataset.p==='song'?S.bpm:Math.round(+$('#stFrom').value*+b.dataset.p); upd(); });
  $('#stDet').onclick=async()=>{ busy(true,'Höre das Tempo heraus…'); try{ const b=BUF.get(c.bufId), SR=11025, x=await resampleMono(b,SR); let bpm=estimateTempo(x,SR).bpm; while(bpm<75) bpm*=2; while(bpm>220) bpm/=2; $('#stFrom').value=Math.round(bpm); upd(); } finally{ busy(false); } };
  $('#stGo').onclick=async()=>{ const from=+$('#stFrom').value, to=+$('#stTo').value; if(!(from>0&&to>0)) return; const speed=to/from; if(Math.abs(speed-1)<.005){ closeModal(); return; }
    if(speed<.4||speed>2.5) return toast('Bitte zwischen 40 % und 250 % bleiben.');
    closeModal(); busy(true,'Rechne das neue Tempo aus…'); await new Promise(r=>setTimeout(r,30));
    try{ const nb=wsola(BUF.get(c.bufId),1/speed); const id=addBuf(nb); peakCache.delete(id);
      mut(()=>{ c.bufId=id; c.offset=c.offset/speed; c.dur=Math.min(c.dur/speed,nb.duration-c.offset); c.bpm=to; c.fadeIn=(c.fadeIn||0)/speed; c.fadeOut=(c.fadeOut||0)/speed; });
      renderTracks(); toast(`⏱ Fertig: ${from} → ${to} BPM, Tonhöhe gleich geblieben.`); } finally{ busy(false); } };
}

/* ---------- Tabs (Griffschrift) für Gitarre und Bass – keine Noten, nur Bünde ---------- */
const TAB_G=[['e',64],['H',59],['G',55],['D',50],['A',45],['E',40]], TAB_B=[['G',43],['D',38],['A',33],['E',28]];
function gtrFrets(ch){ const v=voicing(ch), onE=v[0]-40<=7&&!['9'].includes(ch.type); const start=ch.type==='9'?1:(onE?0:1), op=[40,45,50,55,59,64], fr={};
  v.forEach((m,i)=>{ const s=start+i; if(s<6) fr[5-s]=m-op[s]; }); return fr; }   // Schlüssel: 0=e … 5=E
function bassFret(m){ const op=[43,38,33,28]; let best=null; for(let s=0;s<4;s++){ const f=m-op[s]; if(f>=0&&f<=12&&(best==null||f<best.f-2||(f<=7&&best.f>7))) best={s,f}; } if(!best){ const f=m-28; best={s:3,f:Math.max(0,f)}; } return best; }
function tabBar(tr,pid,off){ const pat=tr.patterns[pid], NC=patCols(pat), isG=tr.type==='guitar', S6=isG?6:4, W=n=>String(n).length, lines=[...Array(S6)].map(()=>[]), top=[]; let lastCh=null, names=[];
  for(let c=0;c<NC;c++){ const p=off*NC+c, col=[...Array(S6)].fill('-'); let mark=' ';
    if(isG){ for(let r=0;r<tr.chords.length;r++){ const v=pat.cells[r+':'+p]; if(!v) continue; if(v==='s'){ mark='·'; break; } const ch=tr.chords[r], fr=gtrFrets(ch); for(const [s,f] of Object.entries(fr)) col[s]=v==='x'?'x':String(f);
        mark=v==='d'||v==='D'||v==='x'?'↓':'↑'; if(v==='x'||v==='X') mark='✕'; if(v==='D'||v==='U') mark=mark==='↓'?'⤓':'⤒'; if(r!==lastCh){ names.push([c,chordLabel(ch)]); lastCh=r; } break; } }
    else { for(let r=0;r<tr.notes.length;r++){ const v=pat.cells[r+':'+p]; if(!v||v==='s') continue; const m=tr.notes[r].midi+(tr.octave||0)*12, b=bassFret(m); col[b.s]=v==='g'?'x':String(b.f); mark=v==='g'?'x':' '; break; } }
    const w=Math.max(...col.map(W)); for(let s=0;s<S6;s++) lines[s].push(col[s].padEnd(w,'-')+'-'); top.push(mark.padEnd(w+1,' ')); }
  let chordLine=''; if(isG){ let pos=0; const widths=top.map(t=>t.length), at=[]; let acc=0; widths.forEach(w=>{ at.push(acc); acc+=w; }); for(const [c,n] of names){ const x=at[c]; chordLine=chordLine.padEnd(x,' ')+n+' '; } }
  return {lines:lines.map(l=>l.join('')),top:top.join(''),chord:chordLine}; }
function tabText(tr){ const isG=tr.type==='guitar', T=isG?TAB_G:TAB_B, out=[`${tr.name} – Tabs (${isG?'Gitarre, Standardstimmung E A D G H e':'Bass, Standardstimmung E A D G'})`,`${S.name} · ${S.bpm} BPM · erstellt mit Krachkeller`,'',isG?'Legende: ↓ Abschlag · ↑ Aufschlag · ⤓⤒ gedämpft (Palm Mute) · x = abgedämpft (Dead Note) · · = abstoppen · 2× = Takt so oft spielen':'Legende: Zahl = Bund · x = abgedämpfter Ton (Dead Note) · 2× = Takt so oft spielen',''];
  const F=songForm(); for(const sec of F){ if(sec.type==='count') continue; out.push('['+(sec.name||DC_SECS[sec.type]).toUpperCase()+']');
    let row=[], prev=null, last=null; const flush=()=>{ if(!row.length) return; const pad=isG?2:2;
      if(isG) out.push(' '.repeat(pad)+row.map(b=>b.chord.padEnd(b.lines[0].length+1,' ')).join(''));
      out.push(' '.repeat(pad)+row.map(b=>{ const w=b.lines[0].length+1, t=b.top.padEnd(w,' '); if(!b.rep) return t; const m=' '+(b.rep+1)+'× '; return t.slice(0,w-m.length)+m; }).join('').replace(/\s+$/,''));
      T.forEach(([n],s)=>out.push(n.padEnd(pad-1,' ')+'|'+row.map(b=>b.lines[s]+'|').join(''))); out.push(''); row=[]; };
    for(let b=sec.start;b<sec.start+sec.bars;b++){ const pid=tr.arr[b]; const key=pid==null?'-':pid+':'+patOffset(tr,b);
      if(key===prev&&last){ last.rep=(last.rep||0)+1; continue; } prev=key;
      last=pid==null?{lines:T.map(()=>'-'.repeat(16)),top:' '.repeat(16),chord:'Pause'}:tabBar(tr,pid,patOffset(tr,b)); row.push(last);
      if(row.length===4){ flush(); } }
    flush(); }
  return out.join('\n'); }
function openTabs(tr){ const list=S.tracks.filter(t=>t.type==='guitar'||t.type==='bass'); if(!list.length) return toast('Tabs gibt es für programmierte Gitarren- und Bass-Spuren.');
  tr=tr&&list.includes(tr)?tr:list[0];
  openModal(`<h1>🎼 <b>Tabs</b></h1><p>Griffschrift für deine Spur – zum Nachspielen, Ausdrucken oder an die Band schicken. Die Zahlen sind die Bünde, oben stehen Akkord und Anschlagrichtung.</p>
    <div class="tool"><select id="tbTr">${list.map(t=>`<option value="${t.id}" ${t===tr?'selected':''}>${esc(t.name)}</option>`).join('')}</select><button id="tbCopy">📋 Kopieren</button><button id="tbSave">💾 Als Textdatei speichern</button><button id="tbPrint">🖨 Drucken</button></div>
    <pre id="tbOut" class="tabpre"></pre>`);
  const show=()=>{ const t=trackById(+$('#tbTr').value); $('#tbOut').textContent=tabText(t); }; $('#tbTr').onchange=show; show();
  $('#tbCopy').onclick=()=>{ navigator.clipboard.writeText($('#tbOut').textContent).then(()=>toast('📋 Tabs kopiert.')); };
  $('#tbSave').onclick=()=>{ const t=trackById(+$('#tbTr').value), b=new Blob([$('#tbOut').textContent],{type:'text/plain;charset=utf-8'}); download(b,(S.name+' - '+t.name+' Tabs.txt').replace(/[\\/:*?"<>|]/g,'')); };
  $('#tbPrint').onclick=()=>{ const w=window.open('','_blank'); if(!w){ toast('Drucken: bitte „Als Textdatei speichern“ nutzen.'); return; } w.document.write('<pre style="font:12px Consolas,monospace">'+esc($('#tbOut').textContent)+'</pre>'); w.document.close(); w.print(); };
}

/* ---------- A/B-Vergleich mit Referenz-Song (lautheitsangeglichen) ---------- */
const REF={buf:null,name:'',lufs:null,mix:null,src:null};
async function loadRefAB(file){ busy(true,'Lade „'+file.name+'“…'); try{ await ensureAudio(); REF.buf=await Live.ac.decodeAudioData(await file.arrayBuffer()); REF.name=file.name.replace(/\.[^.]+$/,''); REF.lufs=measureLufs(REF.buf); REF.mix=null; if(UI.tab==='master') renderPanel(); toast('🎧 Referenz „'+REF.name+'“ geladen – mit 🅰/🅱 umschalten (Taste A).',7000); } catch(e){ toast('Konnte die Datei nicht lesen: '+e.message); } finally{ busy(false); } }
async function abMeasureMix(){ if(REF.mix!=null) return; busy(true,'Messe deinen Mix für den fairen Vergleich…'); try{ const b=await renderSong({tail:.2}); REF.mix=measureLufs(b); } finally{ busy(false); } }
function refStart(when,from){ refStop(); if(!REF.buf||!Live.ac) return; const ac=Live.ac, src=ac.createBufferSource(), g=ac.createGain(); src.buffer=REF.buf;
  const diff=(REF.mix??-12)-(REF.lufs??-12); g.gain.value=CFG.abMatch===false?1:Math.min(4,dbToGain(diff)); src.connect(g); g.connect(ac.destination); src.start(when,Math.max(0,from)%REF.buf.duration); REF.src=src; }
function refStop(){ if(REF.src){ try{ REF.src.stop(); }catch(e){} REF.src=null; } }
async function toggleAB(){ if(!REF.buf) return toast('Erst im 🏁 Master einen Referenz-Song für den A/B-Vergleich laden.'); if(CFG.abMatch!==false) await abMeasureMix();
  Live.ab=Live.ab==='B'?'A':'B'; const G=Live.G;
  if(Live.playing&&Live.mode==='song'){ const now=Live.ac.currentTime; if(Live.ab==='B'){ G.abG.gain.setTargetAtTime(0,now,.01); refStart(now+.02,curPos()); } else { refStop(); G.abG.gain.setTargetAtTime(1,now,.01); } }
  else if(G) G.abG.gain.value=Live.ab==='B'?0:1;
  document.querySelectorAll('.abBtn').forEach(b=>{ b.textContent=Live.ab==='B'?'🅱 Referenz':'🅰 Dein Mix'; b.classList.toggle('on',Live.ab==='B'); });
  toast(Live.ab==='B'?'🅱 Du hörst jetzt: „'+REF.name+'“'+(CFG.abMatch!==false?' (gleich laut gemacht)':''):'🅰 Du hörst jetzt: deinen Mix',2500); }
