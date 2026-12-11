// Hirnfutter – mehr Reaktionstraining + Snake
'use strict';
GAMES.push(
{id:'ziel',grp:'⚡ Reaktion',name:'Ziel-Klicker',ic:'🎯',col:'#F0997B',better:'low',trains:'Reaktion & Treffsicherheit',
 how:'Ziele tauchen irgendwo auf. Tippe sie so schnell wie möglich an. Daneben tippen kostet 100 ms Strafe.',
 fmt:s=>de(s)+' ms',
 async run(c){const n=c.reel?8:15,sz=[70,56,40][c.lv];const ts=[];let pen=0;
  c.el.innerHTML='<div class="arena" id="ar"></div>';const ar=c.el.querySelector('#ar');
  ar.onpointerdown=e=>{if(e.target===ar){pen+=100;vib(20);beep(200,.05)}};
  for(let i=0;i<n;i++){c.info(`${i+1}/${n}`);await c.wait(250+Math.random()*500);const W=ar.clientWidth-sz,H=ar.clientHeight-sz;
    const t=document.createElement('button');t.className='tgt';t.style.cssText=`width:${sz}px;height:${sz}px;left:${Math.random()*W}px;top:${Math.random()*H}px`;ar.appendChild(t);const t0=performance.now();
    const t1=await c.tap(t);ts.push(t1-t0);t.remove();beep(900,.04);vib(10)}
  return{s:Math.round(ts.reduce((a,b)=>a+b)/ts.length+pen/n)}}},
{id:'gonogo',grp:'⚡ Reaktion',name:'Grün oder Rot',ic:'🟢',col:'#C0DD97',better:'low',trains:'Reaktion & Selbstbeherrschung',
 how:'Bei GRÜN so schnell wie möglich tippen, bei ROT auf keinen Fall! Wer bei Rot tippt oder Grün verpasst, bekommt 150 ms Strafe.',
 fmt:s=>de(s)+' ms',
 async run(c){const n=c.reel?10:20,show=[950,750,560][c.lv];const rts=[];let err=0;
  c.el.innerHTML='<div class="pad" id="pad" style="background:var(--card)"><div class="muted">Gleich geht\'s los …</div></div>';const pad=c.el.querySelector('#pad');
  for(let i=0;i<n;i++){c.info(`${i+1}/${n} · ${err} ✗`);pad.style.background='var(--card)';pad.innerHTML='';await c.wait(600+Math.random()*900);
    const go=Math.random()<.68;pad.innerHTML=`<div class="dot" style="background:${go?'#3B6D11':'#A32D2D'}"></div>`;const t0=performance.now();
    const r=await Promise.race([c.tap(pad),c.wait(show).then(()=>null)]);pad.onpointerdown=null;
    if(go&&r){rts.push(r-t0);good()}else if(go){err++;bad();pad.innerHTML='<div class="big" style="font-size:28px">Zu langsam! 🐢</div>';await c.wait(500)}
    else if(r){err++;bad();pad.innerHTML='<div class="big" style="font-size:28px">Rot! 🛑</div>';await c.wait(600)}}
  const avg=rts.length?rts.reduce((a,b)=>a+b)/rts.length:show;return{s:Math.round(avg+err*150)}}},
{id:'links',grp:'⚡ Reaktion',name:'Links oder Rechts',ic:'↔️',col:'#B5D4F4',better:'low',trains:'Wahlreaktion',
 how:'Ein Pfeil erscheint. Tippe auf die Seite, in die er zeigt, egal wo er steht! Fehler kosten 300 ms.',
 fmt:s=>de(s)+' ms',
 async run(c){const n=c.reel?10:20,rts=[];let err=0;
  c.el.innerHTML='<div class="lrarea" id="ar"><span id="arw"></span></div><div class="cols"><button id="bl" style="background:var(--teal);font-size:30px">⬅</button><button id="br" style="background:var(--coral);font-size:30px">➡</button></div>';
  const arw=c.el.querySelector('#arw'),bl=c.el.querySelector('#bl'),br=c.el.querySelector('#br');
  for(let i=0;i<n;i++){c.info(`${i+1}/${n} · ${err} ✗`);arw.textContent='';await c.wait(500+Math.random()*900);
    const dir=Math.random()<.5?0:1,pos=c.lv===0?dir:(Math.random()<(c.lv===2?.6:.4)?1-dir:dir);
    arw.textContent=dir?'➡':'⬅';arw.style.left=pos?'72%':'28%';const t0=performance.now();
    const k=await new Promise(res=>{bl.onpointerdown=e=>{e.preventDefault();res(0)};br.onpointerdown=e=>{e.preventDefault();res(1)}});
    if(k===dir){rts.push(performance.now()-t0);good()}else{err++;bad();arw.textContent='❌'}}
  return{s:Math.round(rts.reduce((a,b)=>a+b,0)/Math.max(1,rts.length)+err*300)}}},
{id:'batak',grp:'⚡ Reaktion',name:'Licht-Wand',ic:'🔆',col:'#FAC775',better:'high',trains:'Reaktion & Blickfeld',
 how:'Wie das Profi-Training der Formel-1-Fahrer: Ein Licht geht an, tippe es, bevor es wieder ausgeht. So viele Treffer wie möglich!',
 fmt:s=>s+' Treffer',
 async run(c){const dur=c.reel?20:30,life=[1200,900,650][c.lv];let hits=0,miss=0,over=false;
  c.el.innerHTML='<div class="center"><div class="batak">'+'<button></button>'.repeat(12)+'</div></div>';const bs=[...c.el.querySelectorAll('.batak button')];
  (async()=>{let last=-1;while(!over&&c.alive()){let i;do i=rnd(12);while(i===last);last=i;const b=bs[i];b.classList.add('on');
    const r=await Promise.race([c.tap(b),c.wait(life).then(()=>null)]);b.onpointerdown=null;b.classList.remove('on');if(over)break;
    if(r){hits++;beep(1000,.03);vib(8)}else miss++;await c.wait(60)}})();
  bs.forEach(b=>b.addEventListener('pointerdown',e=>{if(!b.classList.contains('on')&&!over){vib(20)}}));
  await c.countdown(dur,l=>c.info(`⏱ ${Math.ceil(l)} · ${hits} ✓`));over=true;return{s:hits}}},
{id:'snake',grp:'♾️ Endlos',name:'Snake',ic:'🐍',col:'#97C459',better:'high',trains:'Planen & Reaktion',noDaily:true,
 how:'Der Klassiker: Wische oder nutze die Pfeile, friss Äpfel und beiß dich nicht selbst. Die Wände führen auf die andere Seite.',
 fmt:s=>s+' Äpfel',
 async run(c){const G=15,step=[190,145,105][c.lv];
  c.el.innerHTML=`<div id="cv" style="flex:1;min-height:300px;display:flex"></div><div class="snkb"><button data-d="0">⬆</button><div><button data-d="3">⬅</button><button data-d="2">⬇</button><button data-d="1">➡</button></div></div>`;
  const box=c.el.querySelector('#cv'),{cv,x,W:Wd,H}=canvasIn(box),cs=Math.floor(Math.min(Wd,H)/G),ox=(Wd-cs*G)/2,oy=(H-cs*G)/2;
  const D=[[0,-1],[1,0],[0,1],[-1,0]];let dir=1,q=[],sn=[[7,7],[6,7],[5,7]],food,score=0,acc=0,dead=false;
  const place=()=>{do food=[rnd(G),rnd(G)];while(sn.some(p=>p[0]===food[0]&&p[1]===food[1]))};place();
  const turn=d=>{const last=q.length?q[q.length-1]:dir;if((d+2)%4!==last&&d!==last&&q.length<3)q.push(d)};
  c.el.querySelectorAll('.snkb button').forEach(b=>b.onpointerdown=e=>{e.preventDefault();turn(+b.dataset.d)});
  let x0,y0;cv.ontouchstart=e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY};cv.ontouchmove=e=>{if(x0==null)return;const dx=e.touches[0].clientX-x0,dy=e.touches[0].clientY-y0;if(Math.max(Math.abs(dx),Math.abs(dy))>24){turn(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0));x0=e.touches[0].clientX;y0=e.touches[0].clientY}};
  const key=e=>{const m={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[e.key];if(m!=null&&c.alive()){e.preventDefault();turn(m)}};addEventListener('keydown',key);
  await frames(c,dt=>{acc+=dt*1000;while(acc>=step&&!dead){acc-=step;if(q.length)dir=q.shift();const h=sn[0],nh=[(h[0]+D[dir][0]+G)%G,(h[1]+D[dir][1]+G)%G];
      if(sn.slice(0,-1).some(p=>p[0]===nh[0]&&p[1]===nh[1])){dead=true;break}sn.unshift(nh);if(nh[0]===food[0]&&nh[1]===food[1]){score++;beep(900,.04);vib(10);place()}else sn.pop()}
    x.fillStyle='#120f26';x.fillRect(0,0,Wd,H);x.fillStyle='#1a1640';x.fillRect(ox,oy,cs*G,cs*G);
    x.font=Math.floor(cs*.9)+'px sans-serif';x.fillText('🍎',ox+food[0]*cs+cs/2,oy+food[1]*cs+cs/2+1);
    sn.forEach((p,i)=>{x.fillStyle=i?'#97C459':'#C0DD97';x.fillRect(ox+p[0]*cs+1,oy+p[1]*cs+1,cs-2,cs-2)});
    c.info(`${score} 🍎`);return!dead});
  removeEventListener('keydown',key);bad();await c.wait(700);return{s:score}}}
);
