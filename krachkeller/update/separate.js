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
  if(navigator.gpu&&!SEP_NOGPU&&!CFG.sepNoGpu){ try{ SEP_SESS=await ort.InferenceSession.create(graph,{...opt,executionProviders:['webgpu']}); SEP_PROV='Grafikkarte'; return SEP_SESS; }catch(e){ SEP_SESS=null; } }
  SEP_SESS=await ort.InferenceSession.create(graph,{...opt,executionProviders:['wasm']}); SEP_PROV='Prozessor ('+ort.env.wasm.numThreads+' Kern'+(ort.env.wasm.numThreads>1?'e':'')+')';
  return SEP_SESS; }
async function sepRun(mix,mag,T,sess){ const L=mix.length/2;
  const feeds={mix:new ort.Tensor('float32',mix,[1,2,L]),mag:new ort.Tensor('float32',mag,[1,4,2048,T])};
  if(sess){ const r=await sess.run(feeds); return {xspec:r.xspec.data,xwave:r.xwave.data,provider:sess._prov||SEP_PROV}; }
  let r; try{ r=await (await sepSession()).run(feeds); }
  catch(e){ if(SEP_PROV!=='Grafikkarte') throw e; SEP_SESS=null; SEP_NOGPU=true; r=await (await sepSession()).run(feeds); }
  return {xspec:r.xspec.data,xwave:r.xwave.data,provider:SEP_PROV}; }
async function sepInstallFile(file){ const buf=await file.arrayBuffer(); const {hdr}=sepParse(buf); const id=hdr.kind==='studio'?'studio':'trenner'; await idbPut({id,name:file.name,size:buf.byteLength,data:buf},'models'); if(id==='trenner') SEP_SESS=null; return id; }
/* ---------- Studio-Modelle: Spezialisten für Schlagzeug, Bass, Gesang (htdemucs_ft) ---------- */
async function sepStudioBytes(){ const m=await idbGet('models','studio').catch(()=>null); if(m&&m.data) return m.data;
  try{ const r=await fetch('models/krachkeller-trenner-studio.kkm'); if(r.ok) return await r.arrayBuffer(); }catch(e){} return null; }
async function sepHasStudio(){ const m=await idbGet('models','studio').catch(()=>null); if(m) return true; try{ const r=await fetch('models/krachkeller-trenner-studio.kkm',{method:'HEAD'}); return r.ok; }catch(e){ return false; } }
async function sepStudioSession(buf,k,cpu){ await sepSession(); const {hdr,graph,wpos}=sepParse(buf), M=hdr.models[k];
  const lut=new Float32Array(65536); for(let h=0;h<65536;h++){ const sg=(h&0x8000)?-1:1,e=(h>>10)&31,m=h&1023; lut[h]=e===0?sg*m*5.960464477539063e-8:e===31?(m?NaN:sg*Infinity):sg*Math.pow(2,e-15)*(1+m/1024); }
  const W=new Float32Array(M.total32/4); for(const t of M.tensors){ const src=new Uint16Array(buf,wpos+M.blobOff+t.off,t.n), o=t.o32/4; for(let i=0;i<t.n;i++) W[o+i]=lut[src[i]]; }
  const opt={externalData:[{path:'w.bin',data:new Uint8Array(W.buffer)}],graphOptimizationLevel:'all'};
  if(SEP_PROV==='Grafikkarte'&&!cpu&&!CFG.sepNoGpu){ try{ const ss=await ort.InferenceSession.create(graph,{...opt,executionProviders:['webgpu']}); ss._prov='Grafikkarte'; return ss; }catch(e){ console.warn('Spezialist auf Grafikkarte nicht möglich:',e); SEP_GPUERR=String(e&&e.message||e).slice(0,140); } }
  const ss=await ort.InferenceSession.create(graph,{...opt,executionProviders:['wasm']}); ss._prov='Prozessor ('+ort.env.wasm.numThreads+' Kerne)'+(cpu?'':' – Grafikkarte hat das große Modell nicht geschafft'); return ss; }
let SEP_GPUERR='';
function sepSegOk(seg,spec,xw,NS,d2,cl){ let e=0,d=0;
  for(let c=0;c<2;c++) for(let i=0;i<cl;i+=2){ let sum=0; for(let s2=0;s2<NS;s2++) sum+=spec[s2][c][d2+i]+xw[(s2*2+c)*SEP.L+d2+i]; const m=seg[c][d2+i];
    if(!(sum>-1e4&&sum<1e4)) return false; e+=m*m; d+=(sum-m)*(sum-m); }
  return e<1e-3*cl||d<e*0.1; }
async function separateBuffer(buf,onProg,o={}){
  await sepSession(t=>onProg&&onProg(0,null,t)); const NS=o.nsrc||6, SH=o.shift||0;
  // auf 44,1 kHz Stereo bringen
  let b=buf; if(b.sampleRate!==44100||b.numberOfChannels!==2){ const oc=new OfflineAudioContext(2,Math.ceil(b.duration*44100),44100); const s=oc.createBufferSource(); s.buffer=b; s.connect(oc.destination); s.start(); b=await oc.startRendering(); }
  let x=[b.getChannelData(0),b.getChannelData(1)], {L}=SEP;
  if(SH){ const n=b.length+SH; x=x.map(c=>{ const y=new Float32Array(n); y.set(c,SH); return y; }); }   // Verschiebung: andere Schnittstellen → Mittelwert ist genauer
  const T=x[0].length;
  let mu=0; for(let i=0;i<T;i++) mu+=(x[0][i]+x[1][i])/2; mu/=T; let sd=0; for(let i=0;i<T;i++){ const v=(x[0][i]+x[1][i])/2-mu; sd+=v*v; } sd=Math.sqrt(sd/T)||1;
  const stride=Math.floor(.75*L), w=new Float32Array(L); for(let i=0;i<L;i++) w[i]=(i<L/2?i+1:L-i)/(L/2);
  const out=[...Array(NS)].map(()=>[new Float32Array(T),new Float32Array(T)]), sw=new Float32Array(T);
  const offs=[]; for(let o=0;o<T;o+=stride) offs.push(o);
  const t0=performance.now(); let prov='';
  for(let k=0;k<offs.length;k++){ const off=offs[k], cl=Math.min(L,T-off), d=L-cl, st=off-Math.floor(d/2);
    const seg=[new Float32Array(L),new Float32Array(L)];
    for(let c=0;c<2;c++) for(let i=0;i<L;i++){ const j=st+i; if(j>=0&&j<T) seg[c][i]=(x[c][j]-mu)/sd; }
    const {mag,T:TT}=sepStft(seg); const mix=new Float32Array(2*L); mix.set(seg[0],0); mix.set(seg[1],L);
    let r=await sepRun(mix,mag,TT,o.sess); prov=r.provider;
    let spec=sepIstft(r.xspec,NS,TT), xw=r.xwave, d2=Math.floor(d/2);
    // Plausibilitäts-Check: alle Instrumente zusammen müssen wieder ungefähr das Eingangs-Stück ergeben.
    // Rechnet die Grafikkarte Unsinn (kommt bei manchen Treibern vor), wird das Stück auf dem Prozessor neu gerechnet.
    if(String(prov).startsWith('Grafikkarte')&&!sepSegOk(seg,spec,xw,NS,d2,cl)){
      console.warn('Grafikkarte liefert falsche Werte – ab jetzt Prozessor.'); SEP_GPUERR='Grafikkarte rechnet falsch (Plausibilitäts-Check)';
      CFG.sepNoGpu=true; saveCfg(); SEP_NOGPU=true;
      if(o.sess) throw new Error('Grafikkarte rechnet falsch');
      try{ SEP_SESS&&SEP_SESS.release&&await SEP_SESS.release(); }catch(e){} SEP_SESS=null;
      r=await sepRun(mix,mag,TT); prov=r.provider; spec=sepIstft(r.xspec,NS,TT); xw=r.xwave; }
    for(let s=0;s<NS;s++) for(let c=0;c<2;c++){ const O=out[s][c], Y=spec[s][c], base=(s*2+c)*L; for(let i=0;i<cl;i++){ const ww=w[i]; O[off+i]+=(Y[d2+i]+xw[base+d2+i])*ww; } }
    for(let i=0;i<cl;i++) sw[off+i]+=w[i];
    const el_=(performance.now()-t0)/1000, left=el_/(k+1)*(offs.length-k-1);
    onProg&&onProg((k+1)/offs.length,left,prov); await new Promise(r=>setTimeout(r,0)); }
  for(const oo of out) for(const ch of oo) for(let i=0;i<T;i++) ch[i]=ch[i]/(sw[i]||1)*sd+mu;
  const res=SH?out.map(oo=>oo.map(ch=>ch.slice(SH))):out;
  return {sources:res,sr:44100,len:T-SH,provider:prov};
}
/* Qualitäts-Stufen: schnell (1 Durchgang) · gründlich (2 versetzte Durchgänge + Nachreinigung) · studio (+ Spezialisten-Modelle, die sich mit dem Allrounder abgleichen) */
async function separateQuality(buf,q,onProg){
  if(buf.sampleRate!==44100||buf.numberOfChannels!==2){ const oc=new OfflineAudioContext(2,Math.ceil(buf.duration*44100),44100); const sn=oc.createBufferSource(); sn.buffer=buf; sn.connect(oc.destination); sn.start(); buf=await oc.startRendering(); }
  if(q==='fast') return await separateBuffer(buf,onProg);
  let done=0; const studio=q==='studio'&&await sepHasStudio(); if(q==='studio'&&!studio) q='good'; const total=(q==='studio'?1:2)+(studio?3:0)+1;
  const T0=performance.now(), stepDur=[]; let stepStart=T0, curStep=-1;
  const prog=lbl=>(p,left,prov)=>{ if(curStep!==done){ if(curStep>=0) stepDur.push((performance.now()-stepStart)/1000); curStep=done; stepStart=performance.now(); }
    const el=(performance.now()-stepStart)/1000, cur=left!=null?el+left:(p>.05?el/p:null), avg=stepDur.length?stepDur.reduce((a,b)=>a+b,0)/stepDur.length:cur;
    const totalLeft=left!=null&&avg!=null?left+(total-done-1)*Math.max(avg,cur||0)*(0.9):null;
    onProg&&onProg((done+p)/total,totalLeft,`Schritt ${done+1} von ${total}: ${lbl} · ${prov||''}`); };
  const avg=(A,B,wa)=>A.map((ch,c)=>{ const r=new Float32Array(ch.length); for(let i=0;i<r.length;i++) r[i]=ch[i]*wa+(B[c][i]||0)*(1-wa); return r; });
  // 1) Allrounder (6 Instrumente), bei „gründlich“ zweimal versetzt
  let R=await separateBuffer(buf,prog('Durchgang 1: Allrounder-KI')); done++;
  if(q!=='studio'){ const R2=await separateBuffer(buf,prog('Durchgang 2: Allrounder-KI, versetzt'),{shift:22050}); done++; R.sources=R.sources.map((S,k)=>avg(S,R2.sources[k],.5)); }
  // 2) Spezialisten: Schlagzeug, Bass, Gesang – je ein eigenes Modell, abgeglichen mit dem Allrounder
  if(studio){ const sb=await sepStudioBytes(); const hdr=sepParse(sb).hdr;
    for(let k=0;k<hdr.models.length;k++){ const M=hdr.models[k], name={drums:'Schlagzeug',bass:'Bass',vocals:'Gesang'}[M.source];
      const i6=SEP_SRC.indexOf(M.source);
      // Ergebnis prüfen: keine kaputten Werte, nicht lauter als der ganze Song, ähnlich zum Allrounder – sonst nicht verwenden
      const check=X=>{ let bad=0,e=0,em=0,ed=0; const A=R.sources[i6]; for(let c=0;c<2;c++){ const x=X[c], m=buf.getChannelData(c), a=A[c]; for(let i=0;i<x.length;i+=3){ const v=x[i]; if(!(v>-4&&v<4)){ bad++; continue; } e+=v*v; em+=m[i]*m[i]; ed+=(v-a[i])*(v-a[i]); } }
        return {bad, tooLoud:e>em*1.6, off:ed>(e+1e-9)*2.5}; };
      let use=null, why='';
      for(const cpu of [false,true]){ if(cpu&&SEP_PROV!=='Grafikkarte') break;
        onProg&&onProg(done/total,null,'Lade Spezialist für '+name+(cpu?' (Prozessor)':'')+'…'); let sess;
        try{ sess=await sepStudioSession(sb,k,cpu); const r=await separateBuffer(buf,prog('Spezialist '+name),{sess,nsrc:4,shift:k*7351}); const X=r.sources[M.srcIndex], c=check(X);
          if(!c.bad&&!c.tooLoud&&!c.off){ use=X; break; } why=c.bad?'kaputte Werte':c.tooLoud?'zu laut':'passt nicht zum Rest'; console.warn('Spezialist '+name+' verworfen: '+why+(cpu?' (Prozessor)':' (Grafikkarte)')); }
        catch(e){ why=e.message; console.warn('Spezialist '+name,e); } finally{ try{ sess&&sess.release&&await sess.release(); }catch(e){} } }
      done++; if(use) R.sources[i6]=avg(use,R.sources[i6],.7); else (R.skipped=R.skipped||[]).push(name); } }
  // 3) Nachreinigung: Schlagzeug-Reste aus „alles ohne Schlagzeug“ herausholen
  { const D=SEP_SRC.indexOf('drums'), T=R.len, rest=[0,1].map(c=>{ const src=buf.getChannelData(c); const y=new Float32Array(T); for(let i=0;i<T;i++) y[i]=(src[i]||0)-R.sources[D][c][i]; return y; });
    const rb=Live.ac.createBuffer(2,T,44100); rb.copyToChannel(rest[0],0); rb.copyToChannel(rest[1],1);
    const R3=await separateBuffer(rb,prog('Nachreinigung: Schlagzeug-Reste')); done++;
    for(let c=0;c<2;c++) for(let i=0;i<T;i++) R.sources[D][c][i]+=R3.sources[D][c][i]; }
  // 4) Alles muss zusammen wieder genau den Song ergeben: Rest-Unterschied landet bei „Sonstiges“
  { const T=R.len, O=SEP_SRC.indexOf('other'); for(let c=0;c<2;c++){ const src=buf.getChannelData(c); for(let i=0;i<T;i++){ let sum=0; for(const S of R.sources) sum+=S[c][i]; R.sources[O][c][i]+=(src[i]||0)-sum; } } }
  R.provider+=(studio?' · Studio-Qualität (Allrounder + '+(3-(R.skipped||[]).length)+' Spezialisten + Nachreinigung)'+((R.skipped||[]).length?' – Spezialist für '+R.skipped.join(', ')+' lieferte kein sauberes Ergebnis und wurde ausgelassen':''):' · gründlich (2 Durchgänge + Nachreinigung)');
  for(const S2 of R.sources) for(const ch of S2) for(let i=0;i<ch.length;i++){ const v=ch[i]; if(!(v>-4&&v<4)) ch[i]=0; }   // letzte Sicherung
  return R;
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
   <div class="ctl"><label>Qualität</label><select id="sepQ"><option value="fast">⚡ Schnell – 1 Durchgang</option><option value="good">✨ Gründlich – 2 versetzte Durchgänge + Nachreinigung (≈ 3× so lang)</option><option value="studio">🏆 Studio – Allrounder + 3 Spezialisten-KIs + Nachreinigung (≈ 5× so lang)</option></select><span></span></div>
   <div class="pdesc" id="sepQi"></div>
   <div id="sepInfo" class="pdesc"></div>
   <div class="tool"><button class="primary" id="sepGo">🎛 Aufteilen</button><button id="sepInst" class="ghost">Modell-Datei (.kkm) installieren…</button><input type="file" id="sepFile" accept=".kkm" hidden></div>
   <div id="sepProg" class="pdesc" style="font-size:14px"></div>`);
  const box=$('#sepChk');
  for(const [k,n] of SEP_OUT){ const l=el('label','',`<input type="checkbox" data-k="${k}"${C[k]?' checked':''}> ${n}`); l.style.display='block'; l.style.margin='4px 0'; box.appendChild(l); }
  $('#sepMute').checked=C.mute!==false;
  const info=()=>{ $('#sepInfo').innerHTML=have?`✅ KI-Modell ist da${have==='lib'?' (in deiner Bibliothek)':' (im Programm)'}. Dauer: grob 1–3 Minuten pro Song-Minute, mit Grafikkarte schneller. Am schwierigsten ist die Gitarre – Schlagzeug, Bass und Gesang klappen meist am besten.`:
    '⚠️ Das KI-Modell fehlt noch. Es steckt in der neuen Krachkeller-ZIP – oder du installierst die Datei „krachkeller-trenner.kkm“ mit dem Knopf unten (einmalig, danach offline).'; $('#sepGo').disabled=!have; };
  info();
  const hasStudio=await sepHasStudio(); $('#sepQ').value=CFG.sepQ||'good';
  const qi=()=>{ const q=$('#sepQ').value; $('#sepQi').innerHTML=q==='studio'?(hasStudio?'🏆 Drei Spezialisten (Schlagzeug, Bass, Gesang) rechnen zusätzlich und gleichen sich mit dem Allrounder ab, danach werden Schlagzeug-Reste nachgereinigt. Klingt am saubersten – ideal für Versionen „ohne Schlagzeug“ oder Karaoke.':'⚠️ Die Studio-Modelle fehlen noch (Datei „krachkeller-trenner-studio.kkm“, in der neuen ZIP). Ohne sie wird „gründlich“ gerechnet.'):q==='good'?'✨ Zwei Durchgänge mit versetzten Schnittstellen werden gemittelt, danach werden Schlagzeug-Reste nachgereinigt – merklich runder als „schnell“.':'⚡ Für einen schnellen Eindruck.'; };
  $('#sepQ').onchange=()=>{ CFG.sepQ=$('#sepQ').value; saveCfg(); qi(); }; qi();
  $('#sepInst').onclick=()=>$('#sepFile').click();
  $('#sepFile').onchange=async e=>{ const fl=e.target.files[0]; if(!fl) return; busy(true,'Installiere das KI-Modell…'); try{ await sepInstallFile(fl); have='lib'; info(); toast('KI-Modell installiert ✔ – ab jetzt offline nutzbar.'); }catch(err){ toast('Installieren fehlgeschlagen: '+err.message,7000); } finally{ busy(false); } };
  $('#sepGo').onclick=async()=>{
    box.querySelectorAll('input').forEach(i=>C[i.dataset.k]=i.checked); C.mute=$('#sepMute').checked; saveCfg();
    if(!SEP_OUT.some(([k])=>C[k])) return toast('Mindestens ein Instrument abhaken.');
    $('#sepGo').disabled=true; $('#sepInst').disabled=true;
    try{
      const src=BUF.get(f.c.bufId); const sub=sliceBuffer(src,f.c.offset,f.c.dur);
      busy(true,'KI wird gestartet…');
      const R=await separateQuality(sub,$('#sepQ').value,(p,left,prov)=>{ const t=left==null?prov:`KI trennt die Instrumente… ${Math.round(p*100)} % · noch ca. ${fmtTime(left)} · ${prov}`; busy(true,t); const pe=$('#sepProg'); if(pe) pe.textContent=t; });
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
