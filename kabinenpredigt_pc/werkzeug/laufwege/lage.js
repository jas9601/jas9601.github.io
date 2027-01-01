// Ballfuehrender 12-17 m vor dem Tor: wie viele Verteidiger im Dreieck, und wie oft schiesst er je nach Anzahl
const K=require('/home/claude/kp-test/tk/load2.js');K.E.newWorld({slot:'t',name:'x',role:'trainer',seed:+(process.env.SEED||5)});const G=K.g(),X=K.X,T=G.leagues.BL1.teams;const N=+(process.env.N||8);const toT=X('toT');
const inD=(u,v,a,e)=>{const t=(e-v)/(105-v);return t>.02&&t<1&&a>u+(30.3-u)*t-.4&&a<u+(37.7-u)*t+.4};const Z={};const sek=[],V=[];
for(let i=0;i<N;i++){const M=X('createMatch')(T[(i*3+1)%18],T[(i*5+8)%18],{sim:true});M.live=1;let last=null,pr=null,ps=-1,t0=0;for(const h of[0,1]){for(let c=h*2700+.2;c<h*2700+2700;c+=.2){X('stepTo')(M,h+1,c);M.sf&&(M.sf.length=0);const S=M.S,b=S.b;if(S.pos!==ps){ps=S.pos;t0=c}
 if(b.st==='shot'&&b!==last){last=b;if(!b.o.pen&&!b.o.fk&&!b.o.header){const[u,v]=toT(b.side,b.x0,b.y0);if(Math.hypot(u-34,105-v)<16)sek.push(c-t0);if(pr&&pr.c>c-.5){Z[pr.k][1]++}}}
 pr=null;if(b.st==='car'&&S.car&&S.car.pos!=='TW'&&S.dead<=M.clock){const sd=S.car._side,[u,v]=toT(sd,b.x,b.y),d=Math.hypot(u-34,105-v);if(d>12&&d<17){let n=0,g=0;for(const m of M.T[1-sd].pl){if(!m.on||m.pos==='TW')continue;const[a,e]=toT(sd,m.x,m.y);if(inD(u,v,a,e))n++;if(e>v)g++}const k=Math.min(3,n);Z[k]=Z[k]||[0,0,0];Z[k][0]++;Z[k][2]+=g;pr={k,c}}}}
 if(!h){X('stepTo')(M,1,99999);X('secondHalf')(M)}}}
for(const k in Z)console.log(k,'im Dreieck: Zeit je Spiel',(Z[k][0]*.2/N).toFixed(1),'s, torseitig',(Z[k][2]/Z[k][0]).toFixed(1),', Schuss je Sekunde',(Z[k][1]/(Z[k][0]*.2)).toFixed(3),'Schuesse je Spiel',(Z[k][1]/N).toFixed(2));
sek.sort((a,b)=>a-b);console.log('Sekunden seit Ballgewinn',[.1,.25,.5,.75,.9].map(q=>sek[Math.floor(q*sek.length)].toFixed(0)).join(' '),'unter 12 s',(sek.filter(x=>x<12).length/sek.length).toFixed(2));
