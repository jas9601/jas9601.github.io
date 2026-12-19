'use strict';
/* ============================================================
   KRACHKELLER – Song in Instrumente aufteilen
   Das KI-Modell (Demucs, 6 Spuren, MIT-Lizenz) rechnet lokal im Programm (WebGPU oder WASM).
   Hier: Zerlegen in 7,8-Sekunden-Stücke, Spektrum (STFT) hin und zurück, weiches Zusammensetzen.
   ============================================================ */
const SEP={N:4096,H:1024,L:343980};
const SEP_SRC=['drums','bass','other','vocals','guitar','piano'];
const SEP_OUT=[['drums','🥁 Schlagzeug','Schlagzeug'],['bass','🪕 Bass','Bass'],['guitar','🎸 Gitarre','Gitarre'],['vocals','🎤 Gesang','Gesang'],['rest','🎹 Rest (Keyboard, Synth, Klavier …)','Rest']];
let SEP_WIN=null;
function sepWin(){ if(!SEP_WIN){ SEP_WIN=new Float64Array(SEP.N); for(let i=0;i<SEP.N;i++) SEP_WIN[i]=.5-.5*Math.cos(2*Math.PI*i/SEP.N); } return SEP_WIN; }
const reflectIdx=(i,n)=>{ while(i<0||i>=n){ if(i<0) i=-i; if(i>=n) i=2*(n-1)-i; } return i; };
/* Spektrum eines Stücks, genau wie im Modell trainiert → [1,4,2048,T] (Kanal: L-real, L-imag, R-real, R-imag) */
function sepStft(chs){ const {N,H,L}=SEP, le=Math.ceil(L/H), pad=H/2*3, win=sepWin();
  const padL=pad+N/2, total=L+pad+(pad+le*H-L);
  const mag=new Float32Array(4*2048*le), re=new Float64Array(N), im=new Float64Array(N), sc=1/Math.sqrt(N);
  for(let c=0;c<2;c++){ const x=chs[c];
    const at=j=>{ // j = Index im doppelt gepolsterten Signal
      let k=j-N/2; k=reflectIdx(k,total); k-=pad; return x[reflectIdx(k,L)]; };
    for(let t=0;t<le;t++){ const s0=(t+2)*H;
      for(let i=0;i<N;i++){ re[i]=at(s0+i)*win[i]; im[i]=0; }
      fft(re,im);
      for(let f=0;f<2048;f++){ mag[((c*2)*2048+f)*le+t]=re[f]*sc; mag[((c*2+1)*2048+f)*le+t]=im[f]*sc; } } }
  return {mag,T:le};
}
/* Zurück in Ton: xspec [1,S,4,2048,T] → je Quelle 2 Kanäle à L */
function sepIstft(xs,S,T){ const {N,H,L}=SEP, win=sepWin(), pad=H/2*3, le=H*Math.ceil(L/H)+2*pad, nfr=T+4, olen=N+H*(nfr-1);
  const ws=new Float64Array(olen); for(let i=0;i<nfr;i++) for(let k=0;k<N;k++) ws[i*H+k]+=win[k]*win[k];
  const re=new Float64Array(N), im=new Float64Array(N), sc=Math.sqrt(N)/N, out=[];
  for(let s=0;s<S;s++){ const o2=[];
    for(let c=0;c<2;c++){ const acc=new Float64Array(olen);
      for(let fr=0;fr<nfr;fr++){ const t=fr-2;
        re.fill(0); im.fill(0);
        if(t>=0&&t<T) for(let f=0;f<2048;f++){ const a=xs[(((s*4)+c*2)*2048+f)*T+t], b=xs[(((s*4)+c*2+1)*2048+f)*T+t]; re[f]=a; im[f]=-b; if(f>0){ re[N-f]=a; im[N-f]=b; } }
        // inverse FFT über konjugierte Vorwärts-FFT (Eingang ist bereits konjugiert)
        fft(re,im);
        for(let k=0;k<N;k++) acc[fr*H+k]+=re[k]*sc*win[k]; }
      const y=new Float32Array(L); for(let i=0;i<L;i++){ const j=N/2+pad+i; y[i]=acc[j]/Math.max(ws[j],1e-11); } o2.push(y); }
    out.push(o2); }
  return out;
}

/* ---------- Modell laden (liegt lokal: im Programmordner oder in der Bibliothek) ---------- */
let SEP_SESS=null, SEP_PROV='', SEP_NOGPU=false;
async function sepModelBytes(){
  const m=await idbGet('models','trenner').catch(()=>null); if(m&&m.data) return m.data;
  try{ const r=await fetch('models/krachkeller-trenner.kkm'); if(r.ok) return await r.arrayBuffer(); }catch(e){}
  return null; }
async function sepHasModel(){ const m=await idbGet('models','trenner').catch(()=>null); if(m) return 'lib';
  try{ const r=await fetch('models/krachkeller-trenner.kkm',{method:'HEAD'}); if(r.ok) return 'bundled'; }catch(e){} return null; }
function sepParse(buf){ const dv=new DataView(buf); if(String.fromCharCode(...new Uint8Array(buf,0,4))!=='KKM1') throw new Error('Das ist keine Krachkeller-Modelldatei.');
  const hl=dv.getUint32(4,true), hdr=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,hl))); if(hdr.v<2) throw new Error('Diese Modelldatei ist zu alt.');
  const g0=8+hl; let p=g0+hdr.graphLen; while(p%4) p++; return {hdr,graph:new Uint8Array(buf,g0,hdr.graphLen),wpos:p,rpos:p+hdr.blobLen}; }
async function sepSession(onStep){
  if(SEP_SESS) return SEP_SESS;
  const buf=await sepModelBytes(); if(!buf) throw new Error('Das Trennmodell ist nicht installiert.');
  const {hdr,graph,wpos,rpos}=sepParse(buf);
  onStep&&onStep('Lade die KI…');
  const file=n=>{ const f=hdr.files.find(x=>x.name===n); return new Uint8Array(buf,rpos+f.off,f.len); };
  if(!window.ort){ const u=URL.createObjectURL(new Blob([file('ort.js')],{type:'text/javascript'})); await new Promise((res,rej)=>{ const sc=document.createElement('script'); sc.src=u; sc.onload=res; sc.onerror=()=>rej(new Error('KI-Laufzeit konnte nicht starten')); document.head.appendChild(sc); }); }
  ort.env.wasm.wasmPaths={mjs:URL.createObjectURL(new Blob([file('ort.mjs')],{type:'text/javascript'})),wasm:URL.createObjectURL(new Blob([file('ort.wasm')],{type:'application/wasm'}))};
  ort.env.wasm.numThreads=self.crossOriginIsolated?Math.max(1,navigator.hardwareConcurrency||4):1;
  const lut=new Float32Array(65536); for(let h=0;h<65536;h++){ const sg=(h&0x8000)?-1:1,e=(h>>10)&31,m=h&1023; lut[h]=e===0?sg*m*5.960464477539063e-8:e===31?(m?NaN:sg*Infinity):sg*Math.pow(2,e-15)*(1+m/1024); }
  const W=new Float32Array(hdr.total32/4); for(const t of hdr.tensors){ const src=new Uint16Array(buf,wpos+t.off,t.n), o=t.o32/4; for(let i=0;i<t.n;i++) W[o+i]=lut[src[i]]; }
  const opt={externalData:[{path:'w.bin',data:new Uint8Array(W.buffer)}],graphOptimizationLevel:'all'};
  if(navigator.gpu&&!SEP_NOGPU){ try{ SEP_SESS=await ort.InferenceSession.create(graph,{...opt,executionProviders:['webgpu']}); SEP_PROV='Grafikkarte'; return SEP_SESS; }catch(e){ SEP_SESS=null; } }
  SEP_SESS=await ort.InferenceSession.create(graph,{...opt,executionProviders:['wasm']}); SEP_PROV='Prozessor ('+ort.env.wasm.numThreads+' Kern'+(ort.env.wasm.numThreads>1?'e':'')+')';
  return SEP_SESS; }
async function sepRun(mix,mag,T){ const L=mix.length/2;
  const feeds={mix:new ort.Tensor('float32',mix,[1,2,L]),mag:new ort.Tensor('float32',mag,[1,4,2048,T])};
  let r; try{ r=await (await sepSession()).run(feeds); }
  catch(e){ if(SEP_PROV!=='Grafikkarte') throw e; SEP_SESS=null; SEP_NOGPU=true; r=await (await sepSession()).run(feeds); }
  return {xspec:r.xspec.data,xwave:r.xwave.data,provider:SEP_PROV}; }
async function sepInstallFile(file){ const buf=await file.arrayBuffer(); sepParse(buf); await idbPut({id:'trenner',name:file.name,size:buf.byteLength,data:buf},'models'); SEP_SESS=null; }
async function separateBuffer(buf,onProg){
  await sepSession(t=>onProg&&onProg(0,null,t));
  // auf 44,1 kHz Stereo bringen
  let b=buf; if(b.sampleRate!==44100||b.numberOfChannels!==2){ const oc=new OfflineAudioContext(2,Math.ceil(b.duration*44100),44100); const s=oc.createBufferSource(); s.buffer=b; s.connect(oc.destination); s.start(); b=await oc.startRendering(); }
  const T=b.length, x=[b.getChannelData(0),b.getChannelData(1)], {L}=SEP;
  let mu=0; for(let i=0;i<T;i++) mu+=(x[0][i]+x[1][i])/2; mu/=T; let sd=0; for(let i=0;i<T;i++){ const v=(x[0][i]+x[1][i])/2-mu; sd+=v*v; } sd=Math.sqrt(sd/T)||1;
  const stride=Math.floor(.75*L), w=new Float32Array(L); for(let i=0;i<L;i++) w[i]=(i<L/2?i+1:L-i)/(L/2);
  const out=SEP_SRC.map(()=>[new Float32Array(T),new Float32Array(T)]), sw=new Float32Array(T);
  const offs=[]; for(let o=0;o<T;o+=stride) offs.push(o);
  const t0=performance.now(); let prov='';
  for(let k=0;k<offs.length;k++){ const off=offs[k], cl=Math.min(L,T-off), d=L-cl, st=off-Math.floor(d/2);
    const seg=[new Float32Array(L),new Float32Array(L)];
    for(let c=0;c<2;c++) for(let i=0;i<L;i++){ const j=st+i; if(j>=0&&j<T) seg[c][i]=(x[c][j]-mu)/sd; }
    const {mag,T:TT}=sepStft(seg); const mix=new Float32Array(2*L); mix.set(seg[0],0); mix.set(seg[1],L);
    const r=await sepRun(mix,mag,TT); prov=r.provider;
    const spec=sepIstft(r.xspec,6,TT), xw=r.xwave, d2=Math.floor(d/2);
    for(let s=0;s<6;s++) for(let c=0;c<2;c++){ const O=out[s][c], Y=spec[s][c], base=(s*2+c)*L; for(let i=0;i<cl;i++){ const ww=w[i]; O[off+i]+=(Y[d2+i]+xw[base+d2+i])*ww; } }
    for(let i=0;i<cl;i++) sw[off+i]+=w[i];
    const el_=(performance.now()-t0)/1000, left=el_/(k+1)*(offs.length-k-1);
    onProg&&onProg((k+1)/offs.length,left,prov); await new Promise(r=>setTimeout(r,0)); }
  for(const o of out) for(const ch of o) for(let i=0;i<T;i++) ch[i]=ch[i]/(sw[i]||1)*sd+mu;
  return {sources:out,sr:44100,len:T,provider:prov};
}
/* ---------- Oberfläche ---------- */
async function openSeparate(){
  const f=findClip(UI.selClip); if(!f) return toast('Erst einen Song-Clip anklicken.');
  let have=await sepHasModel();
  const C=CFG.sep||(CFG.sep={drums:true,bass:true,guitar:true,vocals:true,rest:true,mute:true});
  openModal(`<h1>Song in <b>Instrumente aufteilen</b></h1>
   <p class="pdesc">Eine KI hört sich „${esc(f.c.name)}“ an und rechnet jedes Instrument auf eine eigene Spur. Alles, was du nicht abhakst, landet zusammen in „Rest“. Läuft komplett offline auf deinem PC.</p>
   <div id="sepChk" style="margin:8px 0"></div>
   <div class="tool"><label><input type="checkbox" id="sepMute"> Original danach stummschalten</label></div>
   <div id="sepInfo" class="pdesc"></div>
   <div class="tool"><button class="primary" id="sepGo">🎛 Aufteilen</button><button id="sepInst" class="ghost">Modell-Datei (.kkm) installieren…</button><input type="file" id="sepFile" accept=".kkm" hidden></div>
   <div id="sepProg" class="pdesc" style="font-size:14px"></div>`);
  const box=$('#sepChk');
  for(const [k,n] of SEP_OUT){ const l=el('label','',`<input type="checkbox" data-k="${k}"${C[k]?' checked':''}> ${n}`); l.style.display='block'; l.style.margin='4px 0'; box.appendChild(l); }
  $('#sepMute').checked=C.mute!==false;
  const info=()=>{ $('#sepInfo').innerHTML=have?`✅ KI-Modell ist da${have==='lib'?' (in deiner Bibliothek)':' (im Programm)'}. Dauer: grob 1–3 Minuten pro Song-Minute, mit Grafikkarte schneller. Am schwierigsten ist die Gitarre – Schlagzeug, Bass und Gesang klappen meist am besten.`:
    '⚠️ Das KI-Modell fehlt noch. Es steckt in der neuen Krachkeller-ZIP – oder du installierst die Datei „krachkeller-trenner.kkm“ mit dem Knopf unten (einmalig, danach offline).'; $('#sepGo').disabled=!have; };
  info();
  $('#sepInst').onclick=()=>$('#sepFile').click();
  $('#sepFile').onchange=async e=>{ const fl=e.target.files[0]; if(!fl) return; busy(true,'Installiere das KI-Modell…'); try{ await sepInstallFile(fl); have='lib'; info(); toast('KI-Modell installiert ✔ – ab jetzt offline nutzbar.'); }catch(err){ toast('Installieren fehlgeschlagen: '+err.message,7000); } finally{ busy(false); } };
  $('#sepGo').onclick=async()=>{
    box.querySelectorAll('input').forEach(i=>C[i.dataset.k]=i.checked); C.mute=$('#sepMute').checked; saveCfg();
    if(!SEP_OUT.some(([k])=>C[k])) return toast('Mindestens ein Instrument abhaken.');
    $('#sepGo').disabled=true; $('#sepInst').disabled=true;
    try{
      const src=BUF.get(f.c.bufId); const sub=sliceBuffer(src,f.c.offset,f.c.dur);
      busy(true,'KI wird gestartet…');
      const R=await separateBuffer(sub,(p,left,prov)=>{ const t=left==null?prov:`KI trennt die Instrumente… ${Math.round(p*100)} % · noch ca. ${fmtTime(left)} · ${prov}`; busy(true,t); const pe=$('#sepProg'); if(pe) pe.textContent=t; });
      const idx=k=>SEP_SRC.indexOf(k), mk=chs=>{ const b=Live.ac.createBuffer(2,R.len,R.sr); b.copyToChannel(chs[0],0); b.copyToChannel(chs[1],1); cleanBuf(b); return b; };
      const restKeys=['other','piano', ...['drums','bass','guitar','vocals'].filter(k=>!C[k])];
      const made=[];
      mut(()=>{ let at=S.tracks.indexOf(f.t)+1;
        for(const [k,,name] of SEP_OUT){ if(!C[k]) continue;
          let chs; if(k==='rest'){ chs=[new Float32Array(R.len),new Float32Array(R.len)]; for(const rk of restKeys){ const s=R.sources[idx(rk)]; for(let c=0;c<2;c++) for(let i=0;i<R.len;i++) chs[c][i]+=s[c][i]; } }
          else chs=R.sources[idx(k)];
          const id=addBuf(mk(chs));
          const tr=newTrack('audio','playback'); applyPreset(tr,0); tr.name=name+': '+f.c.name.slice(0,20);
          tr.clips.push({id:uid(),bufId:id,start:f.c.start,offset:0,dur:Math.min(f.c.dur,R.len/R.sr),gain:f.c.gain??1,name:name,fadeIn:f.c.fadeIn||0,fadeOut:f.c.fadeOut||0});
          S.tracks.splice(at++,0,tr); made.push(name); }
        if(C.mute) f.t.mute=true; });
      busy(false); closeModal(); syncGraph(); renderAll();
      toast(`🎛 Fertig! ${made.length} neue Spuren: ${made.join(', ')}.${C.mute?' Das Original ist stummgeschaltet (M).':''} Gerechnet mit: ${R.provider}.`,9000);
    }catch(e){ busy(false); toast('Aufteilen fehlgeschlagen: '+e.message,9000); const g=$('#sepGo'); if(g){ g.disabled=false; $('#sepInst').disabled=false; } }
  };
}
function sliceBuffer(b,off,dur){ const sr=b.sampleRate, s=Math.max(0,Math.floor(off*sr)), n=Math.max(1,Math.min(b.length-s,Math.floor(dur*sr)));
  const o=Live.ac.createBuffer(b.numberOfChannels,n,sr); for(let c=0;c<b.numberOfChannels;c++) o.copyToChannel(b.getChannelData(c).subarray(s,s+n),c); return o; }
function fmtTime(s){ s=Math.max(0,Math.round(s)); return s<60?s+' s':Math.floor(s/60)+' min '+String(s%60).padStart(2,'0')+' s'; }
