'use strict';
/* ============================================================
   KLANGKELLER – Analyse
   1) Akkorderkennung (Chromagramm + Viterbi, Tempo/Takt, Tonart)
   2) Tonhöhenerkennung (schnelles YIN) + natürliche Tonkorrektur (TD-PSOLA, Formanten bleiben)
   ============================================================ */

async function resampleMono(buf, sr){
  const oac=new OfflineAudioContext(1,Math.max(1,Math.ceil(buf.duration*sr)),sr);
  const s=oac.createBufferSource(); s.buffer=buf; s.connect(oac.destination); s.start();
  return (await oac.startRendering()).getChannelData(0);
}
function hann(N){ const w=new Float64Array(N); for(let i=0;i<N;i++) w[i]=0.5-0.5*Math.cos(2*Math.PI*i/N); return w; }
const KEY_MAJ=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88], KEY_MIN=[6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17];
function corr(a,b){ const n=a.length; let ma=0,mb=0; for(let i=0;i<n;i++){ma+=a[i];mb+=b[i];} ma/=n; mb/=n; let s=0,sa=0,sb=0; for(let i=0;i<n;i++){const x=a[i]-ma,y=b[i]-mb; s+=x*y; sa+=x*x; sb+=y*y;} return s/Math.sqrt(sa*sb+1e-12); }
function detectKey(chromaSum){ let best={s:-2};
  for(let r=0;r<12;r++){ const rot=p=>p.map((_,i)=>p[(i-r+12)%12]);
    const a=corr(chromaSum,rot(KEY_MAJ)), b=corr(chromaSum,rot(KEY_MIN));
    if(a>best.s) best={s:a,root:r,minor:false}; if(b>best.s) best={s:b,root:r,minor:true}; }
  return best; }
const keyName=k=>NOTE_NAMES[k.root]+(k.minor?'-Moll':'-Dur');

/* ---------------- Akkorderkennung ---------------- */
async function analyzeChords(buf, onProgress){
  const SR=11025, x=await resampleMono(buf,SR);
  const N=4096, H=1024, frames=Math.max(1,Math.floor((x.length-N)/H)), win=hann(N);
  const re=new Float64Array(N), im=new Float64Array(N);
  // 1) Stimmung der Aufnahme schätzen (alte Platten sind oft nicht genau auf 440 Hz)
  let cs=0,sn=0;
  for(let f=0;f<frames;f+=Math.max(1,Math.floor(frames/120))){
    for(let i=0;i<N;i++){re[i]=x[f*H+i]*win[i];im[i]=0;} fft(re,im);
    for(let k=40;k<380;k++){ const m0=Math.hypot(re[k],im[k]); if(m0>Math.hypot(re[k-1],im[k-1])&&m0>Math.hypot(re[k+1],im[k+1])){ const m=69+12*Math.log2(k*SR/N/440); const d=m-Math.round(m); cs+=m0*Math.cos(2*Math.PI*d); sn+=m0*Math.sin(2*Math.PI*d);} }
  }
  const tune=Math.atan2(sn,cs)/(2*Math.PI);
  const map=[]; for(let k=1;k<N/2;k++){ const fq=k*SR/N; if(fq<60||fq>1800) continue; const m=69+12*Math.log2(fq/440)-tune, r=Math.round(m), dev=Math.abs(m-r); if(dev<0.35) map.push([k,((r%12)+12)%12,(1-dev/0.35)*(fq<130?0.6:1)]); }
  // 2) Chromagramm
  const C=[], E=new Float32Array(frames), sum=new Float64Array(12);
  for(let f=0;f<frames;f++){
    for(let i=0;i<N;i++){re[i]=x[f*H+i]*win[i];im[i]=0;} fft(re,im);
    const c=new Float64Array(12); let e=0, mx=0;
    for(let k=1;k<N/2;k++){ const mg=Math.hypot(re[k],im[k]); im[k]=mg; if(mg>mx) mx=mg; }   // im[] = Betrag
    for(const [k,pc,w] of map){ const mg=im[k]; e+=mg*mg; if(mg>im[k-1]&&mg>im[k+1]&&mg>mx*0.02) c[pc]+=w*Math.sqrt(mg); }
    let n2=0; for(let i=0;i<12;i++) n2+=c[i]*c[i]; n2=Math.sqrt(n2)||1; for(let i=0;i<12;i++){ c[i]/=n2; sum[i]+=c[i]*Math.sqrt(e); }
    C.push(c); E[f]=e;
    if(onProgress&&f%200===0) await onProgress(f/frames*0.6);
  }
  // 3) Akkord-Vorlagen: Dur, Moll, Powerchord (ohne Terz)
  const T=[]; for(let r=0;r<12;r++){ T.push({root:r,type:'maj',v:tpl(r,[0,4,7],[1,.8,.9])}); T.push({root:r,type:'min',v:tpl(r,[0,3,7],[1,.8,.9])}); T.push({root:r,type:'P',v:tpl(r,[0,7],[1,.85])}); }
  function tpl(r,iv,w){ const v=new Float64Array(12); iv.forEach((d,i)=>{v[(r+d)%12]+=w[i]; v[(r+d+12)%12]+=0;}); v[(r+7+12)%12]+=0.0; let n=0; for(const a of v) n+=a*a; n=Math.sqrt(n); return v.map(a=>a/n); }
  const eThr=Math.max(...E)*1e-4, S=T.length+1, NC=T.length;
  const em=C.map((c,f)=>{ const o=new Float64Array(S); if(E[f]<eThr){ for(let s=0;s<NC;s++) o[s]=-6; o[NC]=0; return o; }
    for(let s=0;s<NC;s++){ let d=0; const v=T[s].v; for(let i=0;i<12;i++) d+=c[i]*v[i]; o[s]=d*30 - (T[s].type==='P'?0.8:0); } o[NC]=10; return o; });
  // 4) Viterbi: Akkorde wechseln nicht in jedem Frame
  const stay=Math.log(0.95), sw=Math.log(0.05/(S-1));
  let prev=em[0].slice(); const back=[];
  for(let f=1;f<frames;f++){ let bi=0; for(let s=1;s<S;s++) if(prev[s]>prev[bi]) bi=s;
    const cur=new Float64Array(S), bk=new Int16Array(S);
    for(let s=0;s<S;s++){ const a=prev[s]+stay, b=prev[bi]+sw; if(a>=b){cur[s]=a+em[f][s];bk[s]=s;} else {cur[s]=b+em[f][s];bk[s]=bi;} }
    back.push(bk); prev=cur; }
  let s=0; for(let i=1;i<S;i++) if(prev[i]>prev[s]) s=i;
  const lab=new Int16Array(frames); lab[frames-1]=s; for(let f=frames-1;f>0;f--){ s=back[f-1][s]; lab[f-1]=s; }
  if(onProgress) await onProgress(0.75);
  // 5) Tempo aus Einsatz-Hüllkurve
  const tempo=estimateTempo(x,SR);
  const key=detectKey([...sum]);
  return {C,lab,T,NC,H,SR,frames,dur:buf.duration,tempo,key,tune};
}
function estimateTempo(x,sr){
  const h=128, n=Math.floor(x.length/h), env=new Float32Array(n), fps=sr/h;
  let lp=0; for(let i=0;i<n;i++){ let e=0; for(let j=0;j<h;j++){ const v=x[i*h+j]; e+=v*v; } const l=Math.log(1e-6+e); env[i]=Math.max(0,l-lp); lp=l; }
  // leicht glätten + normieren
  let mu=0; for(const v of env) mu+=v; mu/=n; let sd=0; for(const v of env) sd+=(v-mu)*(v-mu); sd=Math.sqrt(sd/n)||1; for(let i=0;i<n;i++) env[i]=(env[i]-mu)/sd;
  let best={s:-1e9,bpm:120};
  for(let bpm=70;bpm<=210;bpm+=0.5){ const L=Math.round(fps*60/bpm); let s=0; for(let i=0;i+2*L<n;i++) s+=env[i]*(env[i+L]+0.5*env[i+2*L]);
    s=s/n*Math.exp(-0.5*Math.pow(Math.log2(bpm/140)/0.9,2)); if(s>best.s) best={s,bpm}; }
  // Schlag-Verfolgung (dynamische Programmierung): folgt leichten Tempo-Schwankungen echter Bands
  const P=fps*60/best.bpm, score=new Float32Array(n), back=new Int32Array(n).fill(-1), alpha=100;
  for(let t=0;t<n;t++){ let bs=0,bp=-1; for(let p=Math.max(0,Math.round(t-2*P));p<=t-Math.round(P/2);p++){ const d=Math.log((t-p)/P), v=score[p]-alpha*d*d; if(bp<0||v>bs){bs=v;bp=p;} }
    score[t]=env[t]+(bp>=0?bs:0); back[t]=bp; }
  let t=0; for(let i=Math.max(0,n-Math.round(P));i<n;i++) if(score[i]>score[t]) t=i;
  const beats=[]; while(t>=0){ beats.push(t/fps); t=back[t]; } beats.reverse();
  const ibi=[]; for(let i=1;i<beats.length;i++) ibi.push(beats[i]-beats[i-1]); ibi.sort((a,b)=>a-b);
  const med=ibi.length?ibi[ibi.length>>1]:60/best.bpm;
  return {bpm:Math.round(600/med)/10, beats};
}
function halfBeats(b){ return b.filter((_,i)=>i%2===0); }
function doubleBeats(b){ const o=[]; for(let i=0;i<b.length;i++){ o.push(b[i]); if(i+1<b.length) o.push((b[i]+b[i+1])/2); } return o; }
function chordLabelOf(t){ const n=NOTE_NAMES[t.root]; return t.type==='maj'?n:t.type==='min'?n+'m':n+'5'; }
/* Akkorde auf Schläge und Takte verteilen */
function chordsToBars(A,beats,beatOffset){
  const frameDur=A.H/A.SR, res=[];
  const bs=beats.slice(((beatOffset%4)+4)%4);
  for(let i=0;i<bs.length;i++){ const t=bs[i], t2=i+1<bs.length?bs[i+1]:t+(bs[i]-(bs[i-1]??t-0.5));
    const f0=Math.floor(t/frameDur), f1=Math.min(A.frames,Math.max(f0+1,Math.floor(t2/frameDur)));
    const votes={}; for(let f=f0;f<f1;f++){ const l=A.lab[f]; votes[l]=(votes[l]||0)+1; }
    let bl=A.NC,bv=-1; for(const [l,v] of Object.entries(votes)) if(v>bv){bv=v;bl=+l;}
    res.push(bl); }
  const bars=[]; for(let i=0;i<res.length;i+=4) bars.push(res.slice(i,i+4));
  return {bars,start:bs.length?bs[0]:0};
}
function bestDownbeat(A,beats){
  let best=0,bsc=-1e9; for(let o=0;o<4;o++){ const {bars}=chordsToBars(A,beats,o); let s=0;
    bars.forEach((b,i)=>{ const prev=i?bars[i-1][bars[i-1].length-1]:-1; if(b[0]!==prev) s+=2; for(let k=1;k<b.length;k++) if(b[k]!==b[k-1]) s-=(k===2?0.5:1); }); if(s>bsc){bsc=s;best=o;} }
  return best; }

/* ---------------- Tonhöhe (schnelles YIN) ---------------- */
async function pitchTrack(buf, onProgress){
  const SR=16000, x=await resampleMono(buf,SR), W=1024, TMAX=Math.floor(SR/70), TMIN=Math.floor(SR/1000), HOP=128, NF=2048;
  const n=Math.max(0,Math.floor((x.length-W-TMAX)/HOP)), f0=new Float32Array(n), conf=new Float32Array(n), rms=new Float32Array(n);
  const ra=new Float64Array(NF), ia=new Float64Array(NF), rb=new Float64Array(NF), ib=new Float64Array(NF);
  const sq=new Float64Array(x.length+1); for(let i=0;i<x.length;i++) sq[i+1]=sq[i]+x[i]*x[i];
  let maxR=0;
  for(let f=0;f<n;f++){
    const t=f*HOP;
    ra.fill(0); ia.fill(0); rb.fill(0); ib.fill(0);
    for(let j=0;j<W;j++) ra[j]=x[t+j];
    for(let j=0;j<W+TMAX;j++) rb[j]=x[t+j];
    fft(ra,ia); fft(rb,ib);
    for(let k=0;k<NF;k++){ const r=ra[k]*rb[k]+ia[k]*ib[k], i=ra[k]*ib[k]-ia[k]*rb[k]; ra[k]=r; ia[k]=-i; } // conj(A)*B, dann FFT von conj = IFFT*N
    fft(ra,ia);
    const e0=sq[t+W]-sq[t]; rms[f]=Math.sqrt(e0/W); maxR=Math.max(maxR,rms[f]);
    let run=0, found=-1, dmin=1, tmin=0; const d=new Float64Array(TMAX+1);
    for(let tau=1;tau<=TMAX;tau++){ const r=ra[tau]/NF, et=sq[t+tau+W]-sq[t+tau]; d[tau]=e0+et-2*r; run+=d[tau]; const cm=d[tau]*tau/(run||1); d[tau]=cm;
      if(tau>=TMIN&&found<0&&cm<0.15){ found=tau; } if(tau>=TMIN&&cm<dmin){dmin=cm;tmin=tau;} }
    let tau=found;
    if(tau>0){ while(tau+1<=TMAX&&d[tau+1]<d[tau]) tau++; }
    else tau=tmin;
    const a=d[tau-1]??d[tau], b=d[tau], c=d[tau+1]??d[tau], den=a-2*b+c, sh=den?0.5*(a-c)/den:0;
    f0[f]=SR/(tau+sh); conf[f]=1-Math.min(1,b);
    if(onProgress&&f%400===0) await onProgress(f/n);
  }
  for(let f=0;f<n;f++) if(conf[f]<0.8||rms[f]<maxR*0.03||f0[f]<70||f0[f]>1000) f0[f]=0;
  // Oktav-Ausreißer korrigieren (typischer Fehler jeder Tonerkennung)
  const vm=[]; for(let f=0;f<n;f++) if(f0[f]) vm.push(f0ToMidi(f0[f]));
  vm.sort((a,b)=>a-b); const gm=vm.length?vm[vm.length>>1]:60;
  for(let f=0;f<n;f++){ if(!f0[f]) continue; const m=f0ToMidi(f0[f]); if(m-gm>9) f0[f]/=2; else if(gm-m>9) f0[f]*=2; }
  return {f0,conf,rms,hop:HOP/SR,offset:W/2/SR};
}
function f0ToMidi(f){ return f>0?69+12*Math.log2(f/440):0; }
function segmentNotes(P){
  const m=Array.from(P.f0,f0ToMidi), n=m.length, notes=[];
  const med=i=>{ const a=[]; for(let k=i-2;k<=i+2;k++) if(k>=0&&k<n&&m[k]) a.push(m[k]); a.sort((x,y)=>x-y); return a.length?a[a.length>>1]:0; };
  const sm=m.map((_,i)=>m[i]?med(i):0);
  let cur=null, dev=0;
  for(let i=0;i<n;i++){
    const v=sm[i];
    if(!v){ if(cur&&i-cur.lastV>5){ notes.push(cur); cur=null; } continue; }
    if(cur){ const ref=cur.vals[Math.floor(cur.vals.length/2)]; if(Math.abs(v-ref)>0.75){ if(++dev>=3){ notes.push(cur); cur=null; dev=0; } } else dev=0; }
    if(!cur) cur={s:i,vals:[],lastV:i};
    cur.vals.push(v); cur.lastV=i; cur.e=i;
  }
  if(cur) notes.push(cur);
  return notes.filter(nt=>nt.e-nt.s>=7).map(nt=>{ const v=nt.vals.slice().sort((a,b)=>a-b), q=v.slice(Math.floor(v.length*.2),Math.ceil(v.length*.8)||1);
    return {s:nt.s*P.hop+P.offset, e:(nt.e+1)*P.hop+P.offset, pitch:q.reduce((a,b)=>a+b,0)/q.length, target:null}; });
}
const SCALES={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10]};
function snapPitch(p,key){ if(!key) return Math.round(p); const sc=SCALES[key.minor?'min':'maj'].map(d=>(d+key.root)%12); let best=Math.round(p),bd=99;
  for(let c=Math.floor(p)-2;c<=Math.ceil(p)+2;c++){ if(!sc.includes(((c%12)+12)%12)) continue; const d=Math.abs(c-p); if(d<bd){bd=d;best=c;} } return best; }
function noteKey(notes){ const h=new Array(12).fill(0); for(const n of notes) h[((Math.round(n.pitch)%12)+12)%12]+=n.e-n.s; return detectKey(h); }

/* ---------------- TD-PSOLA: Tonhöhe ändern, Klangfarbe (Formanten) bleibt ---------------- */
function psolaShift(buf,P,shiftAt){
  const sr=buf.sampleRate, out=buf.numberOfChannels>1?2:1, res=new AudioBuffer({numberOfChannels:buf.numberOfChannels,length:buf.length,sampleRate:sr});
  const mono=new Float32Array(buf.length); for(let c=0;c<buf.numberOfChannels;c++){ const d=buf.getChannelData(c); for(let i=0;i<d.length;i++) mono[i]+=d[i]/buf.numberOfChannels; }
  const f0At=t=>{ const i=Math.round((t-P.offset)/P.hop); return (i>=0&&i<P.f0.length)?P.f0[i]:0; };
  // Tiefpass für die Suche der Perioden-Spitzen
  const lp=new Float32Array(mono.length); let z=0; const a=1-Math.exp(-2*Math.PI*900/sr); for(let i=0;i<mono.length;i++){ z+=a*(mono[i]-z); lp[i]=z; }
  const n=mono.length, marks=[]; let t=0;
  while(t<n){ const f=f0At(t/sr);
    if(f>0){ const T=sr/f; let best=Math.floor(t); const prevV=marks.length&&marks[marks.length-1].v;
      const lo=Math.max(0,Math.floor(prevV?t-T*0.2:t)), hi=Math.min(n-1,Math.ceil(prevV?t+T*0.2:t+T)); let bv=-1;
      for(let i=lo;i<=hi;i++){ const v=lp[i]; if(v>bv){bv=v;best=i;} }
      if(prevV&&best<=marks[marks.length-1].t) best=Math.floor(marks[marks.length-1].t+T);
      marks.push({t:best,T,v:true}); t=best+T; }
    else { const T=Math.round(sr*0.005); marks.push({t:Math.floor(t),T,v:false}); t+=T; } }
  const shiftArr=new Float32Array(n); for(let i=0;i<n;i+=64){ const v=shiftAt(i/sr); for(let k=i;k<Math.min(n,i+64);k++) shiftArr[k]=v; }
  // Verschiebung weich machen (vorwärts + rückwärts geglättet, ~25 ms): Tonwechsel gleiten statt zu springen
  { const a=1-Math.exp(-1/(0.025*sr)); let z=shiftArr[0]; for(let i=0;i<n;i++){ z+=a*(shiftArr[i]-z); shiftArr[i]=z; } z=shiftArr[n-1]; for(let i=n-1;i>=0;i--){ z+=a*(shiftArr[i]-z); shiftArr[i]=z; } }
  for(let c=0;c<buf.numberOfChannels;c++){
    const x=buf.getChannelData(c), y=new Float32Array(n), ws=new Float32Array(n);
    let ts=marks.length?marks[0].t:0, mi=0;
    while(ts<n&&marks.length){
      while(mi<marks.length-1&&Math.abs(marks[mi+1].t-ts)<=Math.abs(marks[mi].t-ts)) mi++;
      const M=marks[mi], r=M.v?Math.pow(2,shiftArr[Math.min(n-1,Math.round(ts))]/12):1, T=Math.max(8,Math.round(M.T)), o=Math.round(ts);
      for(let j=-T;j<T;j++){ const si=M.t+j, oi=o+j; if(si<0||si>=n||oi<0||oi>=n) continue; const w=0.5+0.5*Math.cos(Math.PI*j/T); y[oi]+=x[si]*w; ws[oi]+=w; }
      ts+=M.T/r;
    }
    // Wo nichts korrigiert wird, bleibt das Original 1:1 – weiche Übergänge
    const dst=res.getChannelData(c); let g=0;
    for(let i=0;i<n;i++){ const tgt=Math.abs(shiftArr[i])>0.003?1:0; g+=(tgt-g)*0.0012; const w=ws[i], ps=w>=1?y[i]/w:y[i]+x[i]*(1-w); dst[i]=x[i]*(1-g)+ps*g; }
  }
  return res;
}
/* Verschiebung je Zeitpunkt aus den Noten (konstant pro Note -> Vibrato & Gleiten bleiben natürlich) */
function makeShiftFn(notes,strength){
  const segs=notes.map(nt=>({s:nt.s,e:nt.e,d:nt.target!=null?(nt.target-nt.pitch):(nt._snap!=null?(nt._snap-nt.pitch)*strength:0)})).filter(x=>Math.abs(x.d)>0.01);
  const R=0.05;
  return t=>{ for(const g of segs){ if(t>=g.s-R&&t<=g.e+R){ const k=t<g.s?(t-(g.s-R))/R : t>g.e?((g.e+R)-t)/R : 1; return g.d*Math.max(0,Math.min(1,k)); } } return 0; };
}
