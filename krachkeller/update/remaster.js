'use strict';
/* ============================================================
   KRACHKELLER – ✨ Remaster: einen fertigen Song (MP3/WAV) aufpolieren
   1. Übersteuerung reparieren (abgeschnittene Spitzen neu berechnen)
   2. optional: KI teilt in Instrumente – jedes wird einzeln bearbeitet
   3. nervige Resonanzen finden und gezielt absenken, Klangbalance, Kompression,
      De-Esser für Gesang, Stereo-Breite für Mono-Aufnahmen
   4. Mastering: Zusammenkleben, Lautheit aufs Ziel, Spitzen-Begrenzer
   Alles läuft offline im Programm.
   ============================================================ */
const RM_KIND={
  drums: {n:'Schlagzeug', hp:35, cmp:[-8,3,.03,.12],  notch:[120,9000,4], mud:-2.5, top:[5000,1.5]},
  bass:  {n:'Bass',       hp:38, lp:6000, cmp:[-10,4,.01,.15], notch:null, mud:-2},
  guitar:{n:'Gitarre',    hp:90, cmp:[-6,2,.015,.2],  notch:[200,9000,3], mud:-2.5, air:[9000,1.5], wide:.42},
  vocals:{n:'Gesang',     hp:100,cmp:[-10,3,.005,.12],notch:[900,9000,3], mud:-2, top:[2600,1], deess:true, room:.12, boost:1},
  other: {n:'Rest',       hp:60, cmp:[-6,2,.02,.2],   notch:[200,9000,2], wide:.3},
  piano: {n:'Klavier',    hp:60, cmp:[-6,2,.02,.2],   notch:[200,9000,2]},
  mix:   {n:'Ganzer Song',hp:30, cmp:[-5,2,.02,.15],  notch:[150,9000,3], mud:-1.5, wide:.2}
};
const RM_TARGETS={rock:{n:'🔥 Laut wie eine Rock-Platte (−9 LUFS)',lufs:-9},stream:{n:'📻 Für Spotify/YouTube (−14 LUFS)',lufs:-14},keep:{n:'🎚 Lautheit wie im Original',lufs:null}};
const rmDb=v=>20*Math.log10(Math.max(1e-9,v)), rmG=db=>Math.pow(10,db/20);
const rmTick=()=>new Promise(r=>setTimeout(r,0));

/* ---------- 1. Übersteuerung reparieren ---------- */
// Findet Stellen, an denen die Welle oben platt abgeschnitten ist, und rechnet die Spitze mit einer Kurve durch die Nachbarpunkte neu.
function rmClipInfo(chs){ let pk=0; for(const d of chs) for(let i=0;i<d.length;i++){ const a=d[i]<0?-d[i]:d[i]; if(a>pk) pk=a; }
  const T=pk*0.985; let n=0, tot=0; for(const d of chs){ tot+=d.length; for(let i=1;i<d.length;i++){ const a=Math.abs(d[i]); if(a>=T&&Math.abs(d[i-1])>=T&&Math.sign(d[i])===Math.sign(d[i-1])) n++; } }
  return {peak:pk, thr:T, frac:n/Math.max(1,tot)}; }
function rmSolve4(A,b){ const M=A.map((r,i)=>[...r,b[i]]); for(let c=0;c<4;c++){ let p=c; for(let r=c+1;r<4;r++) if(Math.abs(M[r][c])>Math.abs(M[p][c])) p=r; [M[c],M[p]]=[M[p],M[c]]; const v=M[c][c]; if(Math.abs(v)<1e-12) return null;
    for(let r=0;r<4;r++) if(r!==c){ const f=M[r][c]/v; for(let k=c;k<5;k++) M[r][k]-=f*M[c][k]; } } return M.map((r,i)=>r[4]/r[i]); }
function rmDeclip(chs,info){ if(info.frac<0.0002) return 0; const T=info.thr, lim=info.peak*2.5, K=6; let fixed=0;
  for(const d of chs){ const n=d.length; let i=1;
    while(i<n-1){ if(Math.abs(d[i])<T){ i++; continue; } const sg=Math.sign(d[i]); let j=i; while(j<n&&Math.abs(d[j])>=T&&Math.sign(d[j])===sg) j++;
      const len=j-i; if(len>=2&&len<=400&&i-K>=0&&j+K<=n){
        // kubische Kurve (kleinste Quadrate) durch je 6 Punkte vor und nach der platten Stelle
        const A=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]], b=[0,0,0,0], mid=(i+j)/2, sc=1/(len/2+K);
        const add=(t,v)=>{ const p=[1,t,t*t,t*t*t]; for(let r=0;r<4;r++){ b[r]+=p[r]*v; for(let c=0;c<4;c++) A[r][c]+=p[r]*p[c]; } };
        for(let k=i-K;k<i;k++) add((k-mid)*sc,d[k]); for(let k=j;k<j+K;k++) add((k-mid)*sc,d[k]);
        const co=rmSolve4(A,b);
        if(co){ for(let k=i;k<j;k++){ const t=(k-mid)*sc; let v=co[0]+co[1]*t+co[2]*t*t+co[3]*t*t*t; v=sg*Math.min(lim,Math.max(Math.abs(d[k]),sg*v)); d[k]=v; } fixed++; } }
      i=j; } }
  return fixed; }

/* ---------- 2. Analyse: Spektrum, Resonanzen, Mono? ---------- */
function rmSpectrum(chs,sr,N=8192){ const n=chs[0].length, win=new Float32Array(N); for(let i=0;i<N;i++) win[i]=.5-.5*Math.cos(2*Math.PI*i/N);
  const frames=Math.max(1,Math.floor((n-N)/(N/2))), step=Math.max(1,Math.floor(frames/360)), P=new Float64Array(N/2); let cnt=0;
  for(let f=0;f<frames;f+=step){ const o=f*N/2, re=new Float32Array(N), im=new Float32Array(N); let e=0;
    for(let i=0;i<N;i++){ let v=0; for(const d of chs) v+=d[o+i]||0; v/=chs.length; re[i]=v*win[i]; e+=v*v; }
    if(e/N<1e-7) continue;   // Stille überspringen
    fft(re,im); for(let k=0;k<N/2;k++) P[k]+=re[k]*re[k]+im[k]*im[k]; cnt++; }
  const dB=new Float32Array(N/2); for(let k=0;k<N/2;k++) dB[k]=10*Math.log10(P[k]/Math.max(1,cnt)+1e-20); return {dB,hz:sr/N}; }
// Resonanz = schmale Spitze, die deutlich über dem geglätteten Spektrum (Terz-Breite) steht
function rmResonances(sp,lo,hi,max){ const {dB,hz}=sp, n=dB.length, sm=new Float32Array(n);
  for(let k=1;k<n;k++){ const f=k*hz, w=Math.max(2,Math.round(f*0.12/hz)); let s=0,c=0; for(let j=Math.max(1,k-w);j<=Math.min(n-1,k+w);j++){ s+=dB[j]; c++; } sm[k]=s/c; }
  const cand=[]; for(let k=2;k<n-2;k++){ const f=k*hz; if(f<lo||f>hi) continue; const ex=dB[k]-sm[k];
    if(ex>3&&dB[k]>=dB[k-1]&&dB[k]>=dB[k+1]){ let a=k,b=k; while(a>1&&dB[a]-sm[a]>ex-3) a--; while(b<n-2&&dB[b]-sm[b]>ex-3) b++;
      const bw=Math.max(hz,(b-a)*hz); cand.push({f,ex,q:Math.min(8,Math.max(2,f/bw))}); } }
  cand.sort((x,y)=>y.ex-x.ex); const pick=[]; for(const c of cand){ if(pick.length>=max) break; if(pick.every(p=>Math.abs(Math.log2(c.f/p.f))>1/3)) pick.push(c); }
  return pick.sort((x,y)=>x.f-y.f); }
// Nur was über den ganzen Song hinweg dröhnt, ist eine Resonanz – Töne der Melodie wandern und zählen nicht
function rmPersistent(chs,sr,sp,[lo,hi,max]){ const all=rmResonances(sp,lo,hi,max*3); if(!all.length) return []; const n=chs[0].length, P=6, seg=Math.floor(n/P); if(seg<sr*3) return all.slice(0,max);
  const hits=all.map(()=>0);
  for(let p=0;p<P;p++){ const part=chs.map(d=>d.subarray(p*seg,(p+1)*seg)), ps=rmSpectrum(part,sr), r=rmResonances(ps,lo,hi,12);
    all.forEach((a,i)=>{ if(r.some(x=>Math.abs(Math.log2(x.f/a.f))<1/24)) hits[i]++; }); }
  return all.filter((a,i)=>hits[i]>=P-1).slice(0,max); }
function rmBand(sp,a,b){ const {dB,hz}=sp; let s=0,c=0; for(let k=Math.ceil(a/hz);k<=Math.floor(b/hz);k++){ s+=Math.pow(10,dB[k]/10); c++; } return 10*Math.log10(s/Math.max(1,c)+1e-20); }
function rmIsMono(chs){ if(chs.length<2) return true; const [l,r]=chs; let lr=0,ll=0,rr=0; for(let i=0;i<l.length;i+=7){ lr+=l[i]*r[i]; ll+=l[i]*l[i]; rr+=r[i]*r[i]; } return lr/Math.sqrt(ll*rr+1e-20)>0.97; }
// Klangbalance-Ziel: Mittelwert aus 10 Rock-/Punk-Produktionen (Ramones, Judas Priest, Police …) (relativ zu 500–2000 Hz, Leistung pro Hz)
const RM_TILT=[ {a:40,b:120,f:80,type:'lowshelf',t:15},{a:200,b:450,f:300,type:'peaking',t:7,q:.8},{a:2500,b:5000,f:3500,type:'peaking',t:-7,q:.7},{a:8000,b:14000,f:10000,type:'highshelf',t:-20} ];
function rmTilt(sp,amt){ const ref=rmBand(sp,500,2000); return RM_TILT.map(B=>{ let dev=rmBand(sp,B.a,B.b)-ref-B.t; dev=Math.sign(dev)*Math.max(0,Math.abs(dev)-4);   // ±4 dB Spielraum: bewusste Sound-Entscheidungen (fetter Bass) bleiben
    const g=Math.max(-2.5,Math.min(2.5,-dev*0.5))*amt; return {type:B.type,f:B.f,q:B.q||.7,g}; }).filter(x=>Math.abs(x.g)>0.3); }

/* ---------- 3. Bearbeitungskette je Instrument (läuft im Offline-Audio-Kontext) ---------- */
function rmIR(ac,sec=.7){ const sr=ac.sampleRate, n=Math.floor(sr*sec), b=ac.createBuffer(2,n,sr); for(let c=0;c<2;c++){ const d=b.getChannelData(c); let s=c*977+1; for(let i=0;i<n;i++){ s=(s*16807)%2147483647; d[i]=(s/2147483647*2-1)*Math.exp(-i/(sr*sec*.22)); } } return b; }
async function rmChain(chs,sr,kind,amt,plan){ const K=RM_KIND[kind], n=chs[0].length, ac=new OfflineAudioContext(2,n,sr);
  const src=ac.createBufferSource(), ib=ac.createBuffer(2,n,sr); ib.copyToChannel(chs[0],0); ib.copyToChannel(chs[1]||chs[0],1); src.buffer=ib;
  const bq=(type,f,q,g)=>{ const x=ac.createBiquadFilter(); x.type=type; x.frequency.value=f; if(q!=null) x.Q.value=q; if(g!=null) x.gain.value=g; return x; };
  const chain=[bq('highpass',K.hp,.7)]; if(K.lp) chain.push(bq('lowpass',K.lp,.7));
  if(K.mud) chain.push(bq('peaking',250,1.4,K.mud*amt));
  for(const r of plan.notches) chain.push(bq('peaking',r.f,r.q,r.g));
  for(const t of plan.tilt) chain.push(bq(t.type,t.f,t.q,t.g));
  if(K.top) chain.push(bq('peaking',K.top[0],1,K.top[1]*amt)); if(K.air) chain.push(bq('highshelf',K.air[0],.7,K.air[1]*amt));
  const cp=ac.createDynamicsCompressor(); cp.threshold.value=Math.max(-50,Math.min(-3,plan.lufs+K.cmp[0]*amt)); cp.ratio.value=1+(K.cmp[1]-1)*amt; cp.attack.value=K.cmp[2]; cp.release.value=K.cmp[3]; cp.knee.value=6; chain.push(cp);
  let node=src; for(const x of chain){ node.connect(x); node=x; }
  let out=node;
  if(K.deess){ // Zischlaute: Band über 5 kHz getrennt komprimieren
    const h1=bq('highpass',5000,.7071), h2=bq('highpass',5000,.7071), neg=ac.createGain(); neg.gain.value=-1; const low=ac.createGain(), sum=ac.createGain(), dc=ac.createDynamicsCompressor();
    dc.threshold.value=Math.max(-60,plan.lufs-14); dc.ratio.value=6; dc.attack.value=.001; dc.knee.value=3; dc.release.value=.06;
    out.connect(low); out.connect(h1); h1.connect(h2); h2.connect(neg); neg.connect(low); h2.connect(dc); dc.connect(sum); low.connect(sum); out=sum; }
  const fin=ac.createGain(); out.connect(fin);
  if(K.room&&amt>0){ const rh=bq('highpass',300,.7), cv=ac.createConvolver(), rg=ac.createGain(); cv.buffer=rmIR(ac); rg.gain.value=K.room*amt; out.connect(rh); rh.connect(cv); cv.connect(rg); rg.connect(fin); }
  if(K.wide&&plan.mono&&amt>0){ // künstliche Breite, mono-verträglich: fällt beim Zusammenmischen auf Mono wieder weg
    const sp=ac.createChannelSplitter(2), mer=ac.createChannelMerger(2), m=ac.createGain(); m.gain.value=.5; fin.connect(sp); sp.connect(m,0); sp.connect(m,1);
    const sh=bq('highpass',300,.7), dl=ac.createDelay(.05), sg=ac.createGain(), sn=ac.createGain(); dl.delayTime.value=.011; sg.gain.value=K.wide*amt; sn.gain.value=-K.wide*amt;
    m.connect(sh); sh.connect(dl); dl.connect(sg); dl.connect(sn); m.connect(mer,0,0); m.connect(mer,0,1); sg.connect(mer,0,0); sn.connect(mer,0,1); mer.connect(ac.destination); }
  else fin.connect(ac.destination);
  src.start(); return await ac.startRendering(); }
function rmChans(b){ return [b.getChannelData(0),b.numberOfChannels>1?b.getChannelData(1):b.getChannelData(0)]; }
function rmBuf(chs,sr){ const b=new AudioBuffer({numberOfChannels:2,length:chs[0].length,sampleRate:sr}); b.copyToChannel(chs[0],0); b.copyToChannel(chs[1]||chs[0],1); return b; }

/* ---------- Gesamtablauf ---------- */
async function remasterBuffer(buf,o={},onProg=()=>{}){
  const amt=o.amount??.8, rep={steps:[]};
  // auf 44,1 kHz Stereo bringen
  if(buf.sampleRate!==44100||buf.numberOfChannels!==2){ const oc=new OfflineAudioContext(2,Math.ceil(buf.duration*44100),44100); const s=oc.createBufferSource(); s.buffer=buf; s.connect(oc.destination); s.start(); buf=await oc.startRendering(); }
  const sr=44100, chs=rmChans(buf).map(d=>Float32Array.from(d)); rep.lufsIn=measureLufs(buf); rep.peakIn=truePeak(buf);
  onProg(.02,'Suche übersteuerte Stellen…'); await rmTick();
  const ci=rmClipInfo(chs); rep.clipFrac=ci.frac; rep.declipped=rmDeclip(chs,ci);
  if(rep.declipped) rep.steps.push(`🩹 ${rep.declipped.toLocaleString('de-DE')} übersteuerte Stellen repariert`);
  const mono=rmIsMono(chs); rep.mono=mono;
  let stems;
  if(o.sep){ const R=await separateQuality(rmBuf(chs,sr),o.q||'fast',(p,left,prov)=>onProg(.05+p*.6,left==null?prov:`KI teilt in Instrumente… ${Math.round(p*100)} % · noch ca. ${fmtTime(left)}`));
    stems=SEP_SRC.map((k,i)=>({kind:k,chs:R.sources[i]})); rep.steps.push('🎛 Einzeln bearbeitet: '+stems.map(s=>RM_KIND[s.kind].n).join(', ')); }
  else stems=[{kind:'mix',chs}];
  const base=o.sep?.66:.1, span=.22; const sum=[new Float32Array(chs[0].length),new Float32Array(chs[0].length)];
  for(let si=0;si<stems.length;si++){ const S2=stems[si], K=RM_KIND[S2.kind];
    onProg(base+span*si/stems.length,'Bearbeite '+K.n+'…'); await rmTick();
    const inB=rmBuf(S2.chs,sr), L0=measureLufs(inB); if(L0<-60) continue;   // (fast) leere Spur: unverändert lassen
    const sp=rmSpectrum(S2.chs,sr);
    const notches=K.notch?rmPersistent(S2.chs,sr,sp,K.notch).map(r=>({f:r.f,q:r.q,ex:r.ex,g:-Math.min(3.5,(r.ex-3)*.7)*amt})).filter(r=>r.g<-.4):[];
    const tilt=S2.kind==='mix'?rmTilt(sp,amt):[];
    const out=await rmChain(S2.chs,sr,S2.kind,amt,{notches,tilt,lufs:L0,mono});
    const L1=measureLufs(out), g=rmG(L0-L1+(K.boost||0)*amt);   // Lautstärke-Verhältnis der Instrumente bleibt wie im Original
    const oc=rmChans(out); for(let c=0;c<2;c++){ const A=sum[c], B=oc[c]; for(let i=0;i<A.length;i++) A[i]+=B[i]*g; }
    if(notches.length) rep.steps.push(`🔇 ${K.n}: ${notches.length} nervige Frequenz${notches.length>1?'en':''} abgesenkt (${notches.map(r=>r.f<1000?Math.round(r.f)+' Hz':(r.f/1000).toFixed(1)+' kHz').join(', ')})`);
    if(tilt.length) rep.steps.push('⚖ Klangbalance: '+tilt.map(t=>(t.f<1000?t.f+' Hz':t.f/1000+' kHz')+' '+(t.g>0?'+':'')+t.g.toFixed(1)+' dB').join(', '));
    S2.chs=null; }
  if(mono&&amt>0) rep.steps.push(o.sep?'↔ Aus Mono wird Stereo: Gitarren und Rest breiter (bleibt mono-verträglich)':'↔ Aus Mono wird Stereo: der Song klingt breiter (bleibt mono-verträglich)');
  // 4. Mastering: zusammenkleben, Klangbalance des Ganzen, Lautheit, Begrenzer
  onProg(.9,'Mastering…'); await rmTick();
  let mixB=rmBuf(sum,sr);
  if(o.sep){ const sp=rmSpectrum(sum,sr), tilt=rmTilt(sp,amt*.7);
    mixB=await rmChain(sum,sr,'mix',amt*.6,{notches:[],tilt,lufs:measureLufs(mixB),mono:false}); if(tilt.length) rep.steps.push('⚖ Klangbalance gesamt: '+tilt.map(t=>(t.f<1000?t.f+' Hz':t.f/1000+' kHz')+' '+(t.g>0?'+':'')+t.g.toFixed(1)+' dB').join(', ')); }
  const tgt=o.lufs??rep.lufsIn; let L=measureLufs(mixB), res=applyGainLimit(mixB,tgt-L,-1);
  const L2=measureLufs(res); if(Math.abs(L2-tgt)>.4) res=applyGainLimit(mixB,tgt-L+(tgt-L2),-1);
  cleanBuf(res); rep.lufsOut=measureLufs(res); rep.peakOut=truePeak(res);
  rep.steps.push(`📏 Lautheit ${rep.lufsIn.toFixed(1)} → ${rep.lufsOut.toFixed(1)} LUFS, Spitze ${rep.peakOut.toFixed(1)} dB`);
  onProg(1,'Fertig'); return {buf:res,rep}; }

/* ---------- Oberfläche ---------- */
let RM_AB=null;
function rmStopAB(){ if(RM_AB){ try{ RM_AB.src.stop(); }catch(e){} RM_AB=null; } }
// Vorher/Nachher vergleichen – GLEICH LAUT, sonst gewinnt immer das Lautere
function rmPlayAB(which,A,B,gA){ const ac=Live.ac; let pos=RM_AB?(ac.currentTime-RM_AB.t0)+RM_AB.off:A.duration*.3; rmStopAB(); if(which==null) return;
  pos=pos%Math.min(A.duration,B.duration); const src=ac.createBufferSource(), g=ac.createGain(); src.buffer=which==='a'?A:B; g.gain.value=which==='a'?gA:1; src.connect(g); g.connect(ac.destination); src.start(0,pos); RM_AB={src,t0:ac.currentTime,off:pos,which}; }
async function openRemaster(){
  const f=findClip(UI.selClip); if(!f) return toast('Erst einen Song-Clip anklicken.');
  const have=await sepHasModel(); const C=CFG.rm||(CFG.rm={amount:.8,target:'rock',sep:true,mute:true});
  openModal(`<h1>✨ Song <b>aufpolieren</b> (Remaster)</h1>
   <p class="pdesc">Für fertige Songs als MP3 oder WAV, z. B. alte Aufnahmen, Proberaum-Mitschnitte oder zu laut gemasterte CDs. Krachkeller repariert übersteuerte Stellen, senkt nervige Frequenzen ab, gleicht die Klangbalance aus und macht den Song gleichmäßig laut. Läuft komplett offline.</p>
   <div class="ctl"><label>Stärke</label><select id="rmAmt"><option value="0.5">🌱 Sanft – nur das Nötigste</option><option value="0.8">✨ Normal</option><option value="1">💪 Kräftig</option></select><span></span></div>
   <div class="ctl"><label>Lautheit</label><select id="rmTgt">${Object.entries(RM_TARGETS).map(([k,t])=>`<option value="${k}">${t.n}</option>`).join('')}</select><span></span></div>
   <div class="tool"><label><input type="checkbox" id="rmSep"${have?'':' disabled'}> 🎛 Mit KI: jedes Instrument einzeln bearbeiten (klingt besser, dauert länger)</label></div>
   <div class="pdesc">${have?'Ohne Haken wird der Song als Ganzes bearbeitet – das geht in wenigen Sekunden.':'Für die KI-Variante fehlt noch das Trenn-Modell (siehe „In Instrumente aufteilen“). Der Song wird als Ganzes bearbeitet.'}</div>
   <div class="tool"><label><input type="checkbox" id="rmMute"> Original danach stummschalten</label></div>
   <div class="tool"><button class="primary" id="rmGo">✨ Aufpolieren</button></div>
   <div id="rmProg" class="pdesc" style="font-size:14px"></div><div id="rmRes"></div>`);
  $('#rmAmt').value=String(C.amount); if(!$('#rmAmt').value) $('#rmAmt').value='0.8'; $('#rmTgt').value=C.target; $('#rmSep').checked=!!(have&&C.sep); $('#rmMute').checked=C.mute!==false;
  const src=BUF.get(f.c.bufId), sub=sliceBuffer(src,f.c.offset,f.c.dur);
  $('#rmGo').onclick=async()=>{ C.amount=+$('#rmAmt').value; C.target=$('#rmTgt').value; C.sep=$('#rmSep').checked; C.mute=$('#rmMute').checked; saveCfg();
    $('#rmGo').disabled=true; rmStopAB();
    try{ busy(true,'Remaster startet…');
      const {buf:out,rep}=await remasterBuffer(sub,{amount:C.amount,lufs:RM_TARGETS[C.target].lufs,sep:C.sep},(p,t)=>{ const s=`✨ ${Math.round(p*100)} % · ${t}`; busy(true,s); const pe=$('#rmProg'); if(pe) pe.textContent=s; });
      busy(false);
      const id=addBuf(out); let tr;
      mut(()=>{ tr=newTrack('audio','playback'); applyPreset(tr,0); tr.name='✨ '+f.c.name.slice(0,24);
        tr.clips.push({id:uid(),bufId:id,start:f.c.start,offset:0,dur:Math.min(f.c.dur,out.duration),gain:1,name:'Remaster: '+f.c.name});
        S.tracks.splice(S.tracks.indexOf(f.t)+1,0,tr); if(C.mute) f.t.mute=true; });
      syncGraph(); renderAll();
      const gA=rmG(rep.lufsOut-measureLufs(sub));   // Original auf dieselbe Lautheit bringen
      const pe=$('#rmProg'); if(pe) pe.textContent='';
      const box=$('#rmRes'); if(!box) return;
      box.innerHTML=`<h3>Fertig! Das hat Krachkeller gemacht:</h3><ul>${rep.steps.map(s=>'<li>'+esc(s)+'</li>').join('')}</ul>
        <p class="pdesc">Neue Spur „${esc(tr.name)}“ unter dem Original${C.mute?' – das Original ist stummgeschaltet (M)':''}.</p>
        <p class="pdesc"><b>Vergleichen:</b> Beide Knöpfe spielen gleich laut und an derselben Stelle weiter – so hörst du ehrlich, ob es besser klingt (lauter klingt sonst immer „besser“).</p>
        <div class="tool"><button id="rmA">🅰 Vorher</button><button id="rmB" class="primary">🅱 Nachher</button><button id="rmS" class="ghost">⏹ Stopp</button></div>`;
      $('#rmA').onclick=()=>rmPlayAB('a',sub,out,gA); $('#rmB').onclick=()=>rmPlayAB('b',sub,out,gA); $('#rmS').onclick=()=>rmPlayAB(null);
      $('#rmGo').disabled=false; $('#rmGo').textContent='✨ Nochmal mit anderen Einstellungen';
    }catch(e){ busy(false); toast('Remaster fehlgeschlagen: '+e.message,9000); const g=$('#rmGo'); if(g) g.disabled=false; }
  };
}
