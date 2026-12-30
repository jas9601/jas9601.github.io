// Jaschas Gesetz: ohne Beruehrung kein neuer Impuls, und niemand bleibt ploetzlich liegen
const vm=require('vm'),fs=require('fs');const Q=new vm.Script(fs.readFileSync(process.argv[3]||'/home/claude/kern/kp-kern.js','utf8'));const c=vm.createContext({});c.globalThis=c;c.console={log(){},warn(){},error(){}};Q.runInContext(c);const K=vm.runInContext('KERN',c);K.neu(JSON.stringify({verein:'VfL Bochum',seed:+process.argv[2]||64}));let k;for(let i=0;i<60&&!(k=K.spielStart());i++)K.tag();
const Z={},B={};let n=0,vork=0,vorn=0,VL=[];const zz=(a,t)=>{Z[a]=(Z[a]||0)+1;(B[a]=B[a]||[]).length<7&&B[a].push(t)};
for(let i=0;i<240;i++){const s=JSON.parse(K.strecke());if(!s.b)break;const W=s.wurf||[];
for(let q=Math.max(3,s.ueber||0);q<s.b.length-1;q++){const a=s.b[q-1],b=s.b[q],d=s.b[q+1],p=s.b[q-2];n++;const v1=[(b[0]-a[0])*5,(b[1]-a[1])*5],v2=[(d[0]-b[0])*5,(d[1]-b[1])*5];const dv=Math.hypot(v1[0]-v2[0],v1[1]-v2[1]),s1=Math.hypot(...v1),s2=Math.hypot(...v2);
 let nah=99;for(let m=0;m<22;m++)if(b[6+2*m]!=null)nah=Math.min(nah,Math.hypot(b[6+2*m]-b[0],b[7+2*m]-b[1]),Math.hypot(a[6+2*m]-a[0],a[7+2*m]-a[1]),Math.hypot(d[6+2*m]-d[0],d[7+2*m]-d[1]));
 if(b[2]<0||a[2]<0||d[2]<0)continue;const T=s.von+':'+(q*.2).toFixed(1)+' v '+s1.toFixed(1)+'->'+s2.toFixed(1)+' ort '+b[0].toFixed(0)+','+b[1].toFixed(0)+' h '+b[2].toFixed(1)+' nah '+nah.toFixed(1)+' bes '+a[5]+'/'+b[5]+'/'+d[5];
 const aus=b[0]<-.1||b[0]>68.1||b[1]<-.1||b[1]>105.1;
 if(s2>55||s1>55){if(s2>55)zz('sprung'+(aus?' aus':' feld'),T);continue}
 if((b[0]<-4.2||b[0]>72.2||b[1]<-4.3||b[1]>109.3||(Math.abs(b[0]-34)<4&&aus)))continue;
 if(nah>1.7&&dv>Math.max(2.2,.3*s1)&&b[5]<100){ if(s2<.3&&s1>2)zz('bleibt liegen'+(aus?' aus':' feld'),T);else if(s2>s1+1.5)zz('schneller'+(aus?' aus':' feld'),T);else zz('knick'+(aus?' aus':' feld'),T)}
 // Ball bewegt sich vor dem Tritt
}for(const x of s.akt)if(/^(pass|flanke|schuss)$/.test(x[2])){const q=Math.round(x[0]*5);const a=s.b[q-1],b=s.b[q],p=s.b[q-3];if(!a||!b||!p||q<(s.ueber||0))continue;if(Math.hypot(a[0]-p[0],a[1]-p[1])<.03&&a[2]<.1){vorn++;const e=Math.hypot(a[0]-b[0],a[1]-b[1]);if(e>.12){vork++;VL.length<6&&VL.push(s.von+':'+x[0].toFixed(1)+' '+x[2]+' '+e.toFixed(2))}}}}
console.log(n,JSON.stringify(Z));for(const a in B)console.log(a+'\n  '+B[a].join('\n  '));console.log('ruhender Ball: Tritte',vorn,'davon vorher bewegt',vork,VL.join(' | '));
