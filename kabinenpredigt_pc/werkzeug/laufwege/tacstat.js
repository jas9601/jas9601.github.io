// tacstat.js: Taktik-Vorlagen (INS_PRESETS) gegeneinander: Pässe, Quote, Ballbesitz, Passlänge, Pressinghöhe, Linie, Breite, Kompaktheit, Ballgewinne vorn
const K=require('/home/claude/kp-test/tk/load2.js');K.E.newWorld({slot:'t',name:'x',role:'trainer',seed:+(process.env.SEED||5)});const G=K.g();const X=K.X;const T=G.leagues.BL1.teams;const N=+(process.env.N||6);const toT=X('toT');const PR=X('INS_PRESETS');
for(const pre of (process.env.PRE||Object.keys(PR).join(',')).split(',')){const A={pa:0,po:0,poss:0,sh:0,g:0,ga:0,n:0,lineO:0,hiO:0,widA:0,cmpO:0,nO:0,nA:0,won:0,wonHi:0};
 for(let i=0;i<N;i++){const M=X('createMatch')(T[i%18],T[(i*7+5)%18],{sim:true});Object.assign(M.T[0].ins,PR[pre].v);let ps=null;
  const samp=()=>{const S=M.S;if(S.dead>M.clock||!S.b)return;const pl=M.T[0].pl.filter(p=>!p.off&&p.x!=null&&p.pos!=='TW').map(p=>toT(0,p.x,p.y));if(pl.length<8)return;const vs=pl.map(p=>p[1]).sort((a,b)=>a-b),us=pl.map(p=>p[0]).sort((a,b)=>a-b);
   if(S.pos===1){A.lineO+=vs[0]+vs[1]+vs[2]+vs[3];A.hiO+=vs[vs.length-1];A.cmpO+=vs[vs.length-1]-vs[0];A.nO++;}else if(S.pos===0){A.widA+=us[us.length-1]-us[0];A.nA++;}
   if(ps===1&&S.pos===0){A.won++;if(toT(0,S.b.x,S.b.y)[1]>60)A.wonHi++;}ps=S.pos;};
  for(const h of [1,2]){if(h===2){X('stepTo')(M,1,99999);X('secondHalf')(M);}for(let t=(h-1)*2700+30;t<=h*2700;t+=2){X('stepTo')(M,h,t);samp();}}X('stepTo')(M,2,99999);
  const s=M.st;A.pa+=s.pa[0];A.po+=s.po[0];A.poss+=s.poss[0]/(s.poss[0]+s.poss[1]);A.sh+=s.sh[0];A.g+=M.sc[0];A.ga+=M.sc[1];A.n++;}
 const f=(a,b)=>(a/b).toFixed(1);console.log(pre.padEnd(10),'Pässe',(A.pa/N).toFixed(0),'Quote',(100*A.po/A.pa).toFixed(0)+'%','Besitz',(100*A.poss/N).toFixed(0)+'%','Abwehrlinie(m)',f(A.lineO,4*A.nO),'Höchster gg.Ball',f(A.hiO,A.nO),'Länge Block',f(A.cmpO,A.nO),'Breite m.Ball',f(A.widA,A.nA),'Ballgew. vorn %',(100*A.wonHi/Math.max(1,A.won)).toFixed(0),'Schüsse',f(A.sh,N),'Tore',f(A.g,N)+':'+f(A.ga,N));}
