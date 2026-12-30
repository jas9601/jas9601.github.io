// Pruefung Balllogik im Aus: springt der Ball, kommt er zurueck, hebt man ihn auf?
const vm=require('vm'),fs=require('fs');const Q=new vm.Script(fs.readFileSync('/home/claude/kern/kp-kern.js','utf8'));const c=vm.createContext({});c.globalThis=c;c.console={log(){},warn(){},error(){}};Q.runInContext(c);const K=vm.runInContext('KERN',c);K.neu(JSON.stringify({verein:'VfL Bochum',seed:+process.argv[2]||64}));let k;for(let i=0;i<60&&!(k=K.spielStart());i++)K.tag();
let ti=0,auf=0,wurf=0,rein=0,hand=0,L=[];
for(let i=0;i<240;i++){const s=JSON.parse(K.strecke());if(!s.b)break;const a0=Math.max(1,s.ueber||0);wurf+=s.wurf.filter(w=>w[0]*5>=a0).length;auf+=s.akt.filter(a=>a[2]==='rollen'&&a[1]%11&&a[0]*5>=a0).length;ti+=s.akt.filter(a=>a[2]==='einwurf'&&a[0]*5>=a0).length;
for(let q=a0;q<s.b.length;q++){const a=s.b[q-1],b=s.b[q];const o=x=>Math.max(-x[1]*1,x[1]-105,-x[0],x[0]-68);const d=Math.hypot(a[0]-b[0],a[1]-b[1]);
 if(o(a)>.4&&o(b)<=.2&&b[5]<100&&a[5]<0&&b[2]<.3&&a[2]>=0&&d<4){rein++;L.push('zurueck '+s.von+' '+(q*.2).toFixed(1)+' '+a.slice(0,3)+' -> '+b.slice(0,3)+' b='+a[5]+'/'+b[5])}
 if(b[5]>=100&&a[5]<100){const n=b[5]-100,p=[b[6+2*n],b[7+2*n]],dd=Math.hypot(p[0]-a[0],p[1]-a[1]);if(a[2]<.3&&a[2]>=0){hand++;const m=s.akt.some(x=>x[1]===n&&x[2]==='rollen'&&Math.abs(x[0]+1.1-q*.2)<.5);L.push('vom Boden in Hand '+n+' '+s.von+' '+(q*.2).toFixed(1)+' weg '+dd.toFixed(2)+(m?' gebueckt':' OHNE'))}}}}
console.log({ti,auf,wurf,rein,hand});console.log(L.slice(0,30).join('\n'));
