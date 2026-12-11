// Klangkörper – Gitarren-Gehör: erkennt Anschläge und Akkorde übers Mikrofon (Beta)
'use strict';
let FB=null;
function spectrum(){const an=MIC.an2;if(!FB||FB.length!==an.frequencyBinCount)FB=new Float32Array(an.frequencyBinCount);an.getFloatFrequencyData(FB);return FB}
const binHz=()=>MIC.sr/MIC.an2.fftSize;
// Energie je Tonklasse (C, C#, … H) aus den Spektrum-Spitzen
function chromaOf(F){const hz=binHz(),c=new Float32Array(12),lo=Math.floor(75/hz),hi=Math.min(F.length-2,Math.ceil(1400/hz));
  for(let i=lo;i<=hi;i++){const db=F[i];if(db<-80||F[i]<F[i-1]||F[i]<F[i+1])continue;const m=ftom(i*hz),r=Math.round(m);if(Math.abs(m-r)>.4)continue;c[((r%12)+12)%12]+=Math.pow(10,db/10)}
  return c}
function peakDb(F){const hz=binHz();let m=-200;for(let i=Math.floor(75/hz);i<Math.ceil(1400/hz);i++)if(F[i]>m)m=F[i];return m}
function dbAt(F,f){const i=Math.round(f/binHz());let m=-200;for(let k=i-2;k<=i+2;k++)if(F[k]>m)m=F[k];return m}
// Akkord → Tonklassen (aus dem Namen, klappt auch für Akkorde ohne Griffbild)
const QUAL=[[/^maj7/,[0,4,7,11]],[/^m7b5/,[0,3,6,10]],[/^m7/,[0,3,7,10]],[/^m(?!aj)/,[0,3,7]],[/^dim/,[0,3,6]],[/^aug|^\+/,[0,4,8]],[/^sus2/,[0,2,7]],[/^sus4|^sus/,[0,5,7]],[/^add9/,[0,4,7,2]],[/^7/,[0,4,7,10]],[/^6/,[0,4,7,9]],[/^5/,[0,7]],[/^9/,[0,4,7,10,2]]];
function chordPCs(name){const base=name.split('/')[0],s=splitChord(base);if(!s)return null;const r=ROOTS.indexOf(s[0]);let iv=[0,4,7];for(const[re,v]of QUAL)if(re.test(s[1])){iv=v;break}
  const out=iv.map(x=>(r+x)%12);const bass=name.split('/')[1];if(bass){const b=splitChord(bass);if(b)out.push(ROOTS.indexOf(b[0]))}return[...new Set(out)]}
function chordSim(ch,name){const p=chordPCs(name);if(!p)return 0;let dot=0,n=0;for(let i=0;i<12;i++){n+=ch[i]*ch[i];if(p.includes(i))dot+=ch[i]}const len=Math.sqrt(n)*Math.sqrt(p.length);return len?dot/len:0}
function classify(ch,cands){return cands.map(c=>({c,s:chordSim(ch,c)})).sort((a,b)=>b.s-a.s)}
// Anschlag-Erkennung: ruft cb(chroma, spektrum) ca. 0,25 s nach jedem Anschlag auf
function Ear(cb){let raf,alive=true,avg=.002,last=0,cap=null;const buf=new Float32Array(1024);
  const loop=()=>{if(!alive)return;const now=performance.now();MIC.an.getFloatTimeDomainData(buf);let r=0;for(let i=0;i<buf.length;i++)r+=buf[i]*buf[i];r=Math.sqrt(r/buf.length);
    if(!cap&&r>.012&&r>avg*2.2&&now-last>160){last=now;cap={t:now,c:new Float32Array(12),n:0,F:null}}
    avg=avg*.9+r*.1;
    if(cap){const el=now-cap.t;if(el>60){const F=spectrum(),ch=chromaOf(F);for(let i=0;i<12;i++)cap.c[i]+=ch[i];cap.n++;if(el>180&&!cap.F)cap.F=Float32Array.from(F)}
      if(el>320){const c2=cap;cap=null;if(c2.n)cb(c2.c,c2.F||Float32Array.from(spectrum()))}}
    raf=requestAnimationFrame(loop)};
  loop();return{stop(){alive=false;cancelAnimationFrame(raf)}}}
// Saiten prüfen: klingt jede gegriffene Saite, und schweigen die ×-Saiten?
function stringCheck(name,F){const c=CHORDS[name];if(!c)return null;const pk=peakDb(F),pcs=chordPCs(name);
  return c.f.split('').map((x,i)=>{if(x==='x'){const m=OPEN[i];const e=dbAt(F,mtof(m));return{s:i,mute:true,bad:!pcs.includes(m%12)&&e>pk-14}}
    const m=OPEN[i]+(+x),e=Math.max(dbAt(F,mtof(m)),dbAt(F,mtof(m+12))-6),rel=e-pk;return{s:i,ok:rel>-21,weak:rel<=-21&&rel>-29,miss:rel<=-29}})}
