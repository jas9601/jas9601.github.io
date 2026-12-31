// cond.js KERN BEDINGUNG SAAT N : eine Seite (abwechselnd) bekommt den Vorteil, gezaehlt wird Seite A (Vorteil) minus Seite B
const vm=require('vm'),fs=require('fs');const [,,f,bed,a,n]=process.argv;let s=fs.readFileSync(f,'utf8');
s=s.replace("KERN.strecke = function",`KERN.__G=function(bed,sd){
 var q=bed.split(':'),T=M.T[sd],B=M.T[1-sd],alle=function(T){return T.pl.map(function(m){return m.p}).concat(T.bench.map(function(i){return G.players[i]})).filter(Boolean)};
 if(q[0]==='attr'){var d=+q[2];alle(T).forEach(function(p){if((p.pos==='TW')!==(q[3]==='tw'))return;p.a=p.a.slice();q[1].split(',').forEach(function(k){if(AI[k]!=null)p.a[AI[k]]=Math.max(5,Math.min(99,p.a[AI[k]]+d))})});[T].forEach(function(X){if(X.ak!=null)aeTeam(X,X.ak)})}
 if(q[0]==='fit'){B.pl.forEach(function(m){m.fit=Math.max(20,m.fit-(+q[1]))})}
 if(q[0]==='ins'){q[1].split(',').forEach(function(x){var y=x.split('=');var v=isNaN(+y[1])?y[1]:+y[1];T.ins[y[0]]=v});if(q[2])q[2].split(',').forEach(function(x){var y=x.split('=');var v=isNaN(+y[1])?y[1]:+y[1];B.ins[y[0]]=v})}
 if(q[0]==='rot'){var o=B.pl.filter(function(m){return m.pos==='IV'||m.pos==='ZM'||m.pos==='ZDM'})[0];o.on=false;o.red=true}
 var z=0,F=[];while(z++<60000){BL();if(!weiter())break;var mi=M.half*45-45+M.clock/60;if(z%300===0)F.push([M.half,M.T.map(function(t){var l=t.pl.filter(function(m){return m.on&&m.pos!=='TW'});return l.reduce(function(s,m){return s+m.fit},0)/l.length})])}
 return JSON.stringify({sc:M.sc,st:M.st,F:F,ev:M.ev.filter(function(e){return e.t==='goal'||e.t==='shot'||e.t==='sot'||/miss|save|post|off/.test(e.t)}).map(function(e){return[e.t,e.side,e.h,e.c|0,e.xg||0]}),et:M.ev.reduce(function(o,e){o[e.t]=(o[e.t]||0)+1;return o},{}),pl:M.T.map(function(t){return t.pl.map(function(m){return[m.pos,m.from,m.to,Math.round(m.fit),m.s]})})})};var BL=function(){B.length=0};KERN.strecke = function`);
const R=[];const c=vm.createContext({});c.globalThis=c;c.process={env:process.env};c.console={log(){},warn(){},error(){}};new vm.Script(s).runInContext(c);const K=vm.runInContext('KERN',c);
for(let i=0;i<+n;i++){const seed=+a+i;K.neu(JSON.stringify({verein:'VfL Bochum',seed}));let k;for(let j=0;j<60&&!(k=K.spielStart());j++)K.tag();const sd=i%2;const r=JSON.parse(K.__G(bed,sd));r.sd=sd;R.push(r);fs.writeFileSync('/tmp/hz/'+(process.env.AUS||"x")+'_'+bed.replace(/[^\w=-]/g,'_')+'_'+a+'.json',JSON.stringify(R))}
