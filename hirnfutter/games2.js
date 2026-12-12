// Hirnfutter – Endlos-Spiele (mit Highscore) und gemeinsame Spiel-Motoren, die auch die Zen-Spiele nutzen
'use strict';

/* ---------- Motor: 2048 ---------- */
function engine2048(el,o){
  // o: {state, zen, info, onChange(state), onOver(score)}
  let st=o.state&&o.state.b?o.state:{b:Array(16).fill(0),score:0},undo=[];
  const add=()=>{const e=st.b.map((v,i)=>v?-1:i).filter(i=>i>=0);if(e.length)st.b[pick(e)]=Math.random()<.9?2:4};
  if(!st.b.some(v=>v)){add();add()}
  const LINES=[[0,1,2,3].map(r=>[0,1,2,3].map(c=>r*4+c)),[0,1,2,3].map(r=>[3,2,1,0].map(c=>r*4+c)),[0,1,2,3].map(c=>[0,1,2,3].map(r=>r*4+c)),[0,1,2,3].map(c=>[3,2,1,0].map(r=>r*4+c))];
  const can=()=>st.b.some(v=>!v)||st.b.some((v,i)=>(i%4<3&&st.b[i+1]===v)||(i<12&&st.b[i+4]===v));
  const COLS={2:'#EEEDFE',4:'#CECBF6',8:'#FAC775',16:'#EF9F27',32:'#F0997B',64:'#D85A30',128:'#9FE1CB',256:'#5DCAA5',512:'#1D9E75',1024:'#ED93B1',2048:'#D4537E'};
  el.innerHTML=`<div class="center" style="gap:10px"><div class="row" style="gap:16px"><div class="tiny">Punkte <b id="sc" style="font-size:20px;color:var(--tx)">0</b></div><div class="tiny">Größte <b id="mx" style="font-size:20px;color:var(--tx)">2</b></div></div><div class="b48" id="bd"></div><div class="tiny">Wischen zum Schieben ↔ ↕</div>
   <div class="row" style="width:100%;max-width:360px">${o.zen?'<button class="btn ghost" id="un">↩ Rückgängig</button><button class="btn ghost" id="nw">🔄 Neu</button>':'<button class="btn ghost" id="end">🏁 Beenden &amp; werten</button>'}</div></div>`;
  const bd=el.querySelector('#bd');
  const draw=()=>{bd.innerHTML=st.b.map(v=>`<div class="t48" style="background:${v?COLS[v]||'#26215C':'var(--bg2)'};color:${v>=8&&v!==128?'#fff':'#1a1530'};font-size:${v>=1024?22:v>=128?26:30}px">${v||''}</div>`).join('');
    el.querySelector('#sc').textContent=st.score.toLocaleString('de-DE');el.querySelector('#mx').textContent=Math.max(...st.b);o.info&&o.info(`${st.score.toLocaleString('de-DE')} P.`)};
  const move=d=>{const before=st.b.join(','),snap={b:st.b.slice(),score:st.score};let gain=0;
    for(const line of LINES[d]){const v=line.map(i=>st.b[i]).filter(x=>x),out=[];for(let k=0;k<v.length;k++){if(k+1<v.length&&v[k]===v[k+1]){out.push(v[k]*2);gain+=v[k]*2;k++}else out.push(v[k])}while(out.length<4)out.push(0);line.forEach((i,k)=>st.b[i]=out[k])}
    if(st.b.join(',')===before){vib(10);return}
    if(o.zen){undo.push(snap);if(undo.length>50)undo.shift()}
    st.score+=gain;add();if(gain)beep(300+Math.log2(gain)*60,.06);draw();o.onChange&&o.onChange(st);
    if(!can()){if(o.zen){toast('Feld voll! Tipp auf ↩ oder 🔄 😌',2500)}else o.onOver(st.score)}};
  let x0,y0;bd.ontouchstart=e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY};
  bd.ontouchend=e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.max(Math.abs(dx),Math.abs(dy))<25)return;move(Math.abs(dx)>Math.abs(dy)?(dx<0?0:1):(dy<0?2:3))};
  bd.onpointerdown=e=>{if(e.pointerType==='mouse'){x0=e.clientX;y0=e.clientY}};bd.onpointerup=e=>{if(e.pointerType!=='mouse'||x0==null)return;const dx=e.clientX-x0,dy=e.clientY-y0;x0=null;if(Math.max(Math.abs(dx),Math.abs(dy))<25)return;move(Math.abs(dx)>Math.abs(dy)?(dx<0?0:1):(dy<0?2:3))};
  const key=e=>{const m={ArrowLeft:0,ArrowRight:1,ArrowUp:2,ArrowDown:3}[e.key];if(m!=null&&el.isConnected){e.preventDefault();move(m)}else if(!el.isConnected)removeEventListener('keydown',key)};addEventListener('keydown',key);
  if(o.zen){el.querySelector('#un').onclick=()=>{const s=undo.pop();if(s){st.b=s.b;st.score=s.score;draw();o.onChange&&o.onChange(st)}else toast('Nichts mehr rückgängig zu machen',1200)};
    el.querySelector('#nw').onclick=()=>{st={b:Array(16).fill(0),score:0};undo=[];add();add();draw();o.onChange&&o.onChange(st)}}
  else el.querySelector('#end').onclick=()=>o.onOver(st.score);
  draw();return{move,state:()=>st};
}

/* ---------- Motor: Block-Puzzle ---------- */
const SHAPES=[[[0,0]],[[0,0],[0,1]],[[0,0],[1,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[1,0],[1,1]],[[0,0],[1,0],[1,1]],[[0,1],[1,0],[1,1]],[[0,0],[0,1],[1,0]],[[0,0],[0,1],[1,1]],[[0,0],[0,1],[0,2],[0,3]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[2,0],[2,1]],[[0,0],[0,1],[0,2],[1,1]],[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1],[2,2]],[[0,0],[1,1]],[[0,0],[0,1],[0,2],[1,2]]];
const BCOL=['#ED93B1','#FAC775','#5DCAA5','#F0997B','#AFA9EC','#85B7EB','#C0DD97'];
function engineBlock(el,o){
  let st=o.state&&o.state.b?o.state:{b:Array(64).fill(0),score:0,lines:0,tray:[]};let sel=null,prev=null;
  const newTray=()=>{st.tray=[0,1,2].map(()=>({s:rnd(SHAPES.length),c:1+rnd(BCOL.length)}))};
  if(!st.tray.length||st.tray.every(x=>!x))newTray();
  const fits=(sh,r,c)=>SHAPES[sh].every(([dr,dc])=>{const rr=r+dr,cc=c+dc;return rr<8&&cc<8&&rr>=0&&cc>=0&&!st.b[rr*8+cc]});
  const anyFit=sh=>{for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(fits(sh,r,c))return true;return false};
  el.innerHTML=`<div class="center" style="gap:10px"><div class="tiny">Punkte <b id="sc" style="font-size:20px;color:var(--tx)">0</b> · Reihen <b id="ln" style="color:var(--tx)">0</b></div><div class="bpz" id="bd">${'<div></div>'.repeat(64)}</div><div class="tiny" id="hint">Teil unten antippen, dann aufs Feld tippen</div><div class="tray" id="tr"></div>${o.zen?'':'<button class="btn ghost" id="end" style="max-width:300px">🏁 Beenden &amp; werten</button>'}</div>`;
  const cells=[...el.querySelectorAll('#bd div')],tr=el.querySelector('#tr'),hint=el.querySelector('#hint');
  const mini=t=>{const sh=SHAPES[t.s],h=Math.max(...sh.map(x=>x[0]))+1,w=Math.max(...sh.map(x=>x[1]))+1;let g='';for(let r=0;r<h;r++)for(let c=0;c<w;c++)g+=`<i style="${sh.some(x=>x[0]===r&&x[1]===c)?'background:'+BCOL[t.c-1]:'visibility:hidden'}"></i>`;return`<div class="mini" style="grid-template-columns:repeat(${w},14px)">${g}</div>`};
  const draw=()=>{cells.forEach((d,i)=>{d.style.background=st.b[i]?BCOL[st.b[i]-1]:'';d.className=''});
    if(sel!=null&&prev){const t=st.tray[sel],ok=fits(t.s,prev[0],prev[1]);SHAPES[t.s].forEach(([dr,dc])=>{const rr=prev[0]+dr,cc=prev[1]+dc;if(rr<8&&cc<8)cells[rr*8+cc].className=ok?'gh':'bad'})}
    tr.innerHTML=st.tray.map((t,i)=>`<button data-i="${i}" class="${sel===i?'on':''}">${t?mini(t):''}</button>`).join('');
    tr.querySelectorAll('button').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(!st.tray[i])return;sel=sel===i?null:i;prev=null;hint.textContent=sel==null?'Teil unten antippen, dann aufs Feld tippen':'Aufs Feld tippen = Vorschau, nochmal tippen = ablegen';beep(600,.03);draw()});
    el.querySelector('#sc').textContent=st.score;el.querySelector('#ln').textContent=st.lines;o.info&&o.info(`${st.score} P.`)};
  cells.forEach((d,i)=>d.onclick=()=>{if(sel==null){toast('Erst unten ein Teil wählen 👇',1200);return}const r=Math.floor(i/8),c=i%8,t=st.tray[sel];
    if(!prev||prev[0]!==r||prev[1]!==c){prev=[r,c];draw();return}
    if(!fits(t.s,r,c)){bad();el.querySelector('#bd').classList.add('shake');setTimeout(()=>el.querySelector('#bd').classList.remove('shake'),300);return}
    SHAPES[t.s].forEach(([dr,dc])=>st.b[(r+dr)*8+c+dc]=t.c);st.score+=SHAPES[t.s].length;st.tray[sel]=null;sel=null;prev=null;
    const full=[];for(let k=0;k<8;k++){if([...Array(8)].every((_,j)=>st.b[k*8+j]))full.push([...Array(8)].map((_,j)=>k*8+j));if([...Array(8)].every((_,j)=>st.b[j*8+k]))full.push([...Array(8)].map((_,j)=>j*8+k))}
    if(full.length){full.flat().forEach(x=>st.b[x]=0);st.lines+=full.length;st.score+=full.length*10*full.length;good();if(full.length>1)toast(`Kombo ×${full.length}! 🎉`,1000);o.onLines&&o.onLines(full.length)}else beep(450,.05);
    if(st.tray.every(x=>!x))newTray();
    if(!st.tray.some(x=>x&&anyFit(x.s))){if(o.zen){toast('Kein Platz mehr, ich räume auf 🧹',1800);st.b.fill(0);newTray()}else{draw();o.onOver(st.score);return}}
    draw();o.onChange&&o.onChange(st)});
  if(!o.zen)el.querySelector('#end').onclick=()=>o.onOver(st.score);
  draw();
}

/* ---------- Motor: Höher oder tiefer ---------- */
const CITIES=[['Berlin',3.7],['Hamburg',1.9],['München',1.5],['Köln',1.08],['Frankfurt am Main',0.77],['Stuttgart',0.63],['Leipzig',0.62],['Dortmund',0.59],['Bremen',0.57],['Dresden',0.56],['Hannover',0.54],['Nürnberg',0.52],['Duisburg',0.50],['Bochum',0.36],['Bonn',0.33],['Münster',0.32],['Kiel',0.25],['Rostock',0.21],['Erfurt',0.21],['Freiburg im Breisgau',0.23],['Jena',0.11],['Wien',2.0],['Zürich',0.43],['Paris',2.1],['London',8.9],['Rom',2.8],['Madrid',3.3],['New York City',8.3],['Tokio',14.0]];
function hiloCats(){const L=W.famous('laender')||[],F=W.famous('fluesse')||[],B=W.famous('berge')||[];const cats=[];
  if(L.length>20){cats.push({items:L.filter(x=>x.pop>1e5).map(x=>({n:x.n,v:x.pop})),q:'Einwohner',f:v=>v>=1e6?de(v/1e6,1)+' Mio.':de(v),ic:'👥'});cats.push({items:L.filter(x=>x.area>100).map(x=>({n:x.n,v:x.area})),q:'Fläche',f:v=>de(v)+' km²',ic:'🗺️'})}
  if(F.length>10)cats.push({items:F.map(x=>({n:x.n,v:x.v})),q:'Länge',f:v=>de(v)+' km',ic:'🏞️'});
  if(B.length>10)cats.push({items:B.map(x=>({n:x.n,v:x.v})),q:'Höhe',f:v=>de(v)+' m',ic:'⛰️'});
  if(!cats.length)cats.push({items:CITIES.map(x=>({n:x[0],v:x[1]*1e6})),q:'Einwohner',f:v=>de(v/1e6,1)+' Mio.',ic:'🏙️'});
  return cats}
async function hiloRun(el,o){
  // o: {zen, wait, info, alive, onRight}
  let cats=hiloCats(),cat=pick(cats),a=pick(cat.items),streak=0,right=0,n=0;
  const word={Einwohner:['mehr','weniger','Einwohner als'],Fläche:['größer','kleiner','als'],Länge:['länger','kürzer','als'],Höhe:['höher','niedriger','als']};
  while(o.alive()){
    if(n&&n%8===0){cats=hiloCats();cat=pick(cats);a=pick(cat.items)}n++;
    let b,t=0;do{b=pick(cat.items);t++}while(t<50&&(b.n===a.n||Math.abs(Math.log(b.v/a.v))<.06));
    const w=word[cat.q];o.info(o.zen?`✅ ${right}`:`🔥 ${streak}`);
    el.innerHTML=`<div class="center" style="gap:10px"><div class="pill">${cat.ic} ${cat.q}</div><div class="hl"><div class="tiny">${esc(a.n)}</div><b>${cat.f(a.v)}</b></div>
     <h1 style="font-size:20px;line-height:1.3">Ist ${esc(b.n)} ${w[0]} oder ${w[1]}?</h1><div class="hl q"><div class="tiny">${esc(b.n)}</div><b id="bv">?</b></div>
     <div class="cols" style="max-width:380px"><button id="hi" style="background:var(--teal)">⬆ ${w[0]}</button><button id="lo" style="background:var(--coral)">⬇ ${w[1]}</button></div></div>`;
    const guess=await new Promise(res=>{el.querySelector('#hi').onclick=()=>res(1);el.querySelector('#lo').onclick=()=>res(-1)});
    const ok=(guess===1)===(b.v>a.v),bv=el.querySelector('#bv');bv.textContent=cat.f(b.v);bv.parentNode.classList.add(ok?'ok':'no');
    if(ok){streak++;right++;good();o.onRight&&o.onRight()}else{bad();if(!o.zen){await o.wait(1600);return streak}streak=0}
    await o.wait(ok?900:1800);a=b}
  return streak;
}

/* ---------- Leinwand-Helfer für Action-Spiele ---------- */
function canvasIn(el){el.innerHTML='<canvas class="gc"></canvas>';const cv=el.querySelector('canvas'),r=el.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);
  const Wd=Math.max(280,r.width),H=Math.max(380,r.height);cv.width=Wd*dpr;cv.height=H*dpr;cv.style.height=H+'px';const x=cv.getContext('2d');x.scale(dpr,dpr);x.textAlign='center';x.textBaseline='middle';return{cv,x,W:Wd,H}}
function frames(c,step){return new Promise(res=>{let last=performance.now();const f=t=>{if(!c.alive())return;const dt=Math.min(.04,(t-last)/1000);last=t;if(step(dt)===false)res();else requestAnimationFrame(f)};requestAnimationFrame(f)})}

/* ---------- Endlos-Spiele mit Highscore ---------- */
GAMES.push(
{id:'g2048',grp:'♾️ Endlos',name:'2048',ic:'🔢',col:COL.gold,better:'high',trains:'Planen & Kombinieren',noReel:true,noDaily:true,
 how:'Wische, um alle Plättchen zu verschieben. Gleiche Zahlen verschmelzen. Schaffst du die 2048? Ohne Zeitdruck, das Spiel endet, wenn nichts mehr geht. Die entspannte Version mit Rückgängig-Knopf findest du unter „Zum Abschalten“.',
 fmt:s=>de(s)+' P.',
 run:c=>new Promise(res=>engine2048(c.el,{zen:false,info:c.info,onOver:async s=>{toast('Nichts geht mehr! 🧱',1500);await c.wait(1200);res({s})}}))},
{id:'block',grp:'♾️ Endlos',name:'Block-Puzzle',ic:'🧱',col:COL.purple,better:'high',trains:'Räumliches Denken',noReel:true,noDaily:true,
 how:'Lege die Teile aufs 8×8-Feld. Volle Reihen und Spalten verschwinden. Kein Zeitdruck, das Spiel endet, wenn kein Teil mehr passt.',
 fmt:s=>de(s)+' P.',
 run:c=>new Promise(res=>engineBlock(c.el,{zen:false,info:c.info,onOver:async s=>{toast('Kein Platz mehr! 🧱',1500);await c.wait(1200);res({s})}}))},
{id:'flatter',grp:'♾️ Endlos',name:'Flatter-Birne',ic:'🐦',col:COL.sky,better:'high',trains:'Timing & Feinmotorik',noDaily:true,
 how:'Tippe, damit das Hirn flattert, und steuere durch die Lücken. Wie weit kommst du?',
 fmt:s=>s+' Lücken',
 async run(c){const{cv,x,W:Wd,H}=canvasIn(c.el);let y=H/2,vy=0,go=false,dead=false,score=0;const pipes=[],bx=Wd*.28,gap=Math.min(200,H*.3),pw=62,R=16;
  cv.onpointerdown=e=>{e.preventDefault();if(dead)return;go=true;vy=-430;beep(700,.04)};
  await frames(c,dt=>{if(go){vy+=1500*dt;y+=vy*dt;
     if(!pipes.length||pipes[pipes.length-1].x<Wd-230)pipes.push({x:Wd+20,g:90+Math.random()*(H-180-gap),p:false});
     for(const p of pipes){p.x-=150*dt;if(!p.p&&p.x+pw<bx){p.p=true;score++;beep(900,.05)}if(bx+R>p.x&&bx-R<p.x+pw&&(y-R<p.g||y+R>p.g+gap))dead=true}
     while(pipes.length&&pipes[0].x<-pw)pipes.shift();if(y>H-R||y<R)dead=true}
    x.fillStyle='#1a1640';x.fillRect(0,0,Wd,H);x.fillStyle='#5DCAA5';for(const p of pipes){x.fillRect(p.x,0,pw,p.g);x.fillRect(p.x,p.g+gap,pw,H)}
    x.save();x.translate(bx,y);x.rotate(Math.max(-.5,Math.min(.9,vy/700)));x.font='34px sans-serif';x.fillText('🧠',0,0);x.restore();
    x.fillStyle='#fff';x.font='bold 40px system-ui';x.fillText(score,Wd/2,50);if(!go){x.font='18px system-ui';x.fillText('Tippen zum Flattern',Wd/2,H/2+60)}
    c.info(`${score} Lücken`);return!dead});
  bad();await c.wait(700);return{s:score}}},
{id:'sprinter',grp:'♾️ Endlos',name:'Endlos-Sprinter',ic:'🏃',col:COL.lime,better:'high',trains:'Reaktion & Timing',noDaily:true,
 how:'Tippe, um über Kakteen und Steine zu springen. Es wird ganz langsam schneller.',
 fmt:s=>s+' Sprünge',
 async run(c){const{cv,x,W:Wd,H}=canvasIn(c.el);const gy=H*.7,S=40;let y=gy,vy=0,score=0,t=0,next=1,dead=false;const obs=[],E=['🌵','🪨','📦','🦔'];
  cv.onpointerdown=e=>{e.preventDefault();if(y>=gy-1){vy=-820;beep(600,.04)}};
  await frames(c,dt=>{t+=dt;const sp=270+score*4;vy+=2500*dt;y=Math.min(gy,y+vy*dt);next-=dt;
    if(next<=0){obs.push({x:Wd+30,e:pick(E),p:false});next=.85+Math.random()*1.1}
    for(const o of obs){o.x-=sp*dt;if(!o.p&&o.x<60){o.p=true;score++}if(Math.abs(o.x-70)<26&&y>gy-30)dead=true}
    while(obs.length&&obs[0].x<-40)obs.shift();
    x.fillStyle='#1a1640';x.fillRect(0,0,Wd,H);x.fillStyle='#3C3489';x.fillRect(0,gy+S/2-4,Wd,H);
    x.font='36px sans-serif';for(const o of obs)x.fillText(o.e,o.x,gy+2);
    x.save();x.translate(70,y);x.scale(-1,1);x.font=S+'px sans-serif';x.fillText('🏃',0,0);x.restore();
    x.fillStyle='#fff';x.font='bold 36px system-ui';x.fillText(score,Wd/2,50);if(t<2){x.font='18px system-ui';x.fillText('Tippen = Springen',Wd/2,H*.35)}
    c.info(`${score} Sprünge`);return!dead});
  bad();await c.wait(700);return{s:score}}},
{id:'farbe',grp:'♾️ Endlos',name:'Farbschalter',ic:'🎡',col:COL.coral,better:'high',trains:'Reaktion & Farben',noDaily:true,
 how:'Ein farbiger Ball fällt auf den Ring. Tippe, um den Ring zu drehen, damit oben die passende Farbe wartet. Daneben ist vorbei.',
 fmt:s=>s+' Bälle',
 async run(c){const C=['#E24B4A','#378ADD','#639922','#EF9F27'];let r=0,score=0,dur=1.9;
  c.el.innerHTML=`<div class="fs" id="fs"><div class="fsball" id="ball"></div><div class="fsring" id="ring" style="background:conic-gradient(from -45deg,${C[0]} 0 25%,${C[1]} 0 50%,${C[2]} 0 75%,${C[3]} 0)"><div></div></div><div class="tiny" style="position:absolute;bottom:4px;width:100%;text-align:center">Tippen = Ring drehen</div></div>`;
  const fs=c.el.querySelector('#fs'),ball=c.el.querySelector('#ball'),ring=c.el.querySelector('#ring');
  fs.onpointerdown=e=>{e.preventDefault();r++;ring.style.transform=`rotate(${r*90}deg)`;beep(500,.03)};
  while(c.alive()){const col=rnd(4),H=fs.clientHeight,target=ring.offsetTop-26;ball.style.background=C[col];let t=0;
    await frames(c,dt=>{t+=dt;ball.style.top=(t/dur*target)+'px';return t<dur});
    const top=((4-r%4)%4);if(top===col){score++;good();c.info(`${score} Bälle`);dur=Math.max(.75,dur*.975);ring.classList.remove('pop');void ring.offsetWidth;ring.classList.add('pop')}
    else{bad();ball.style.top=target+'px';await c.wait(800);return{s:score}}}}},
{id:'blasen',grp:'♾️ Endlos',name:'Blasen-Platzer',ic:'🫧',col:COL.mint,better:'high',trains:'Aufmerksamkeit & Flexibilität',noDaily:true,
 how:'Lass nur die Blasen platzen, die zur Regel oben passen. Die Regel wechselt immer wieder! Drei Fehler, dann ist Schluss. Entwischte Blasen sind egal.',
 fmt:s=>s+' Blasen',
 async run(c){const T=['🐶','🐱','🐭','🐰','🦊','🐻','🐼','🐸','🐵','🦁','🐮','🐷'],O=['🍎','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🍒','🥝'],X=['🚗','⚽','🎸','📱','☕','✏️','🥕','🥦','🌽','🍞','🧀','🥔'];
  const num=t=>{const n=1+rnd(99);return{l:n,ok:t(n)}},emo=(yes,no)=>Math.random()<.5?{l:pick(yes),ok:true}:{l:pick(no),ok:false};
  const RULES=[['Nur GERADE Zahlen',()=>num(n=>n%2===0)],['Nur Zahlen über 50',()=>num(n=>n>50)],['Nur Vielfache von 3',()=>num(n=>n%3===0)],['Nur Zahlen unter 30',()=>num(n=>n<30)],['Nur TIERE',()=>emo(T,[...O,...X])],['Nur OBST',()=>emo(O,[...T,...X])]];
  let rule=pick(RULES),lives=3,score=0,sp=0,rt=0;const bs=[];
  c.el.innerHTML='<div class="rule" id="ru"></div><div class="bub" id="bb"></div>';const bb=c.el.querySelector('#bb'),ru=c.el.querySelector('#ru');ru.textContent=rule[0];
  const H=()=>bb.clientHeight;
  await frames(c,dt=>{sp-=dt;rt+=dt;
    if(rt>18){rt=0;let nr;do nr=pick(RULES);while(nr===rule);rule=nr;ru.textContent=rule[0];ru.classList.remove('pop');void ru.offsetWidth;ru.classList.add('pop');beep(880,.15,'triangle');bs.splice(0).forEach(b=>b.el.remove())}
    if(sp<=0){sp=.8;const it=rule[1](),el=document.createElement('button');el.className='bl';el.textContent=it.l;el.style.left=(5+Math.random()*75)+'%';const b={el,y:H()+10,v:55+Math.random()*45,ok:it.ok};el.style.top=b.y+'px';
      el.onpointerdown=e=>{e.preventDefault();if(!el.isConnected)return;el.remove();bs.splice(bs.indexOf(b),1);if(b.ok){score++;beep(1000,.04);vib(10)}else{lives--;bad();ru.classList.add('shake');setTimeout(()=>ru.classList.remove('shake'),300)}};bb.appendChild(el);bs.push(b)}
    for(const b of bs.slice()){b.y-=b.v*dt;b.el.style.top=b.y+'px';if(b.y<-70){b.el.remove();bs.splice(bs.indexOf(b),1)}}
    c.info(`${'❤️'.repeat(lives)}${'🖤'.repeat(3-lives)} · ${score}`);return lives>0});
  await c.wait(700);return{s:score}}},
{id:'marathon',grp:'♾️ Endlos',name:'Quiz-Marathon',ic:'♾️',col:COL.rose,better:'high',trains:'Allgemeinwissen',noReel:true,noDaily:true,
 how:'Fragen, Fragen, Fragen, bis zum ersten Fehler. Wie viele schaffst du am Stück? Mit Internet gehen die Fragen nie aus.',
 fmt:s=>s+' am Stück',
 async run(c){let n=0;while(c.alive()){const r=await mcRun(c,1,[25,18,12][c.lv],()=>fromW(W.nextQuestion(c.fixed)),()=>`🔥 ${n} am Stück`);if(!r.ok)break;n++}return{s:n}}},
{id:'hilo',grp:'♾️ Endlos',name:'Höher oder tiefer',ic:'⬆️',col:COL.peach,better:'high',trains:'Zahlengefühl & Wissen',noDaily:true,
 how:'Hat das zweite Land mehr oder weniger Einwohner? Ist der Berg höher oder niedriger? Rate, bis du danebenliegst. Die Zen-Version ohne Ende findest du unter „Zum Abschalten“.',
 fmt:s=>s+' am Stück',
 async run(c){const s=await hiloRun(c.el,{zen:false,wait:c.wait,info:c.info,alive:c.alive});return{s}}}
);
