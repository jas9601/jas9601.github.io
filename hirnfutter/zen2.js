// Hirnfutter – weitere Zen-Spiele: Minesweeper, Nonogramm, Code-Knacker, Vier gewinnt
'use strict';

/* ---------- Minesweeper ---------- */
const MS_LV=[['Leicht',8,8,10],['Mittel',9,12,18],['Schwer',10,14,30]];
function zMines(z){
  let lvl=zst('mineslv')??0,b,rev,flag,mines,started,over,t0,flagMode=false,timer=null;
  const cfg=()=>MS_LV[lvl];
  const nb=i=>{const C=cfg()[1],R=cfg()[2],r=Math.floor(i/C),c=i%C,o=[];for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;const rr=r+dr,cc=c+dc;if(rr>=0&&rr<R&&cc>=0&&cc<C)o.push(rr*C+cc)}return o};
  const reset=()=>{const[,C,R]=cfg();b=Array(C*R).fill(0);rev=Array(C*R).fill(false);flag=Array(C*R).fill(false);mines=null;started=false;over=false;t0=0;draw()};
  const plant=safe=>{const[,C,R,M]=cfg(),ban=new Set([safe,...nb(safe)]),cand=shuffle([...Array(C*R).keys()].filter(i=>!ban.has(i)));mines=new Set(cand.slice(0,M));
    b=b.map((_,i)=>mines.has(i)?-1:nb(i).filter(j=>mines.has(j)).length);started=true;t0=performance.now()};
  const open=i=>{if(rev[i]||flag[i])return;rev[i]=true;if(b[i]===0)nb(i).forEach(open)};
  const win=()=>rev.every((v,i)=>v||mines.has(i));
  z.el.innerHTML=`<div class="center" style="gap:10px;justify-content:flex-start"><div class="lvp">${MS_LV.map((l,i)=>`<button class="pill ${i===lvl?'on':''}" data-l="${i}">${l[0]}</button>`).join('')}</div>
    <div class="row" style="gap:14px"><span class="tiny" id="mc"></span><span class="tiny" id="tm">⏱ 0 s</span><button class="pill" id="fm">⛏️ Aufdecken</button></div><div class="ms" id="bd"></div>
    <div class="tiny">Tippen = aufdecken · lange drücken oder 🚩-Modus = Fahne · Zahl antippen = Nachbarn aufdecken, wenn genug Fahnen stehen</div><button class="btn ghost" id="nw" style="max-width:240px">🔄 Neues Feld</button></div>`;
  const bd=z.el.querySelector('#bd');
  function draw(){const[,C,R,M]=cfg(),sz=Math.min(38,Math.floor((Math.min(innerWidth,560)-30-(C-1)*2)/C));bd.style.gridTemplateColumns=`repeat(${C},${sz}px)`;
    bd.innerHTML=b.map((v,i)=>{let t='',cl='';if(rev[i]){cl='rv';t=v===-1?'💣':v||''}else if(flag[i])t='🚩';else if(over&&mines&&mines.has(i))t='💣';return`<button data-i="${i}" class="${cl} n${v}" style="height:${sz}px;font-size:${Math.round(sz*.55)}px">${t}</button>`}).join('');
    z.el.querySelector('#mc').textContent=`💣 ${M-flag.filter(Boolean).length}`;z.el.querySelector('#fm').textContent=flagMode?'🚩 Fahnen':'⛏️ Aufdecken';z.el.querySelector('#fm').classList.toggle('on',flagMode);
    bd.querySelectorAll('button').forEach(x=>{const i=+x.dataset.i;let lp=null,longDone=false;
      x.oncontextmenu=e=>e.preventDefault();
      x.onpointerdown=()=>{longDone=false;lp=setTimeout(()=>{longDone=true;toggleFlag(i)},430)};
      x.onpointerup=x.onpointercancel=x.onpointerleave=()=>{clearTimeout(lp)};
      x.onclick=()=>{if(longDone)return;flagMode?toggleFlag(i):dig(i)}})}
  const toggleFlag=i=>{if(over||rev[i])return;flag[i]=!flag[i];vib(25);beep(700,.04);draw()};
  const dig=i=>{if(over)return;if(!started)plant(i);
    if(rev[i]){if(b[i]>0&&nb(i).filter(j=>flag[j]).length===b[i])nb(i).forEach(j=>{if(!flag[j]&&!rev[j]){if(mines.has(j))return boom(j);open(j)}});else return}
    else{if(flag[i])return;if(mines.has(i))return boom(i);open(i)}
    beep(500,.02);
    if(!over&&win()){over=true;const s=Math.round((performance.now()-t0)/1000),k='ms_best'+lvl,best=zget(k);if(!best||s<best){zenData().c[k]=s;save()}solved('mines');toast(`Geschafft in ${s} s! 🎉${!best||s<best?' Neuer Rekord!':''} +1 💧`,2600)}
    draw()};
  const boom=i=>{over=true;rev[i]=true;bad();vib([60,40,120]);toast('BUMM! 💥 Neues Feld, neues Glück',2000);draw()};
  z.el.querySelectorAll('[data-l]').forEach(x=>x.onclick=()=>{lvl=+x.dataset.l;zst('mineslv',lvl);z.el.querySelectorAll('[data-l]').forEach(y=>y.classList.toggle('on',y===x));reset()});
  z.el.querySelector('#fm').onclick=()=>{flagMode=!flagMode;draw()};z.el.querySelector('#nw').onclick=reset;
  (async()=>{while(z.alive()){await z.wait(500);const tm=z.el.querySelector('#tm');if(tm&&started&&!over)tm.textContent=`⏱ ${Math.floor((performance.now()-t0)/1000)} s · Rekord ${zget('ms_best'+lvl)||'–'} s`}})();
  reset();
}

/* ---------- Nonogramm ---------- */
// Linien-Löser: Ein Rätsel kommt nur ins Spiel, wenn es sich Zeile für Zeile rein logisch und eindeutig lösen lässt (wie echte Nonogramme).
function nnClue(a){const o=[];let n=0;for(const v of a){if(v)n++;else if(n){o.push(n);n=0}}if(n)o.push(n);return o}
function nnLine(cl,cur){const N=cur.length;let any=null;
  const rec=(k,pos,line)=>{if(k===cl.length){for(let i=pos;i<N;i++)if(cur[i]===1)return;const l=line.concat(Array(N-pos).fill(0));if(!any)any=l.slice();else for(let i=0;i<N;i++)if(any[i]!==l[i])any[i]=-1;return}
    const rest=cl.slice(k+1).reduce((a,b)=>a+b+1,0);
    for(let s=pos;s+cl[k]+rest<=N;s++){let ok=true;for(let i=pos;i<s;i++)if(cur[i]===1){ok=false;break}if(!ok)break;
      for(let i=s;i<s+cl[k];i++)if(cur[i]===0){ok=false;break}if(!ok)continue;if(s+cl[k]<N&&cur[s+cl[k]]===1)continue;
      rec(k+1,Math.min(N,s+cl[k]+1),line.concat(Array(s-pos).fill(0),Array(cl[k]).fill(1),s+cl[k]<N?[0]:[]))}};
  rec(0,0,[]);return any}
function nnSolvable(sol,N){const g=Array(N*N).fill(-1),R=[...Array(N)].map((_,r)=>nnClue(sol.slice(r*N,r*N+N))),C=[...Array(N)].map((_,c)=>nnClue([...Array(N)].map((_,r)=>sol[r*N+c])));
  let ch=true;while(ch){ch=false;
    for(let r=0;r<N;r++){const cur=g.slice(r*N,r*N+N),res=nnLine(R[r],cur);if(!res)return false;res.forEach((v,i)=>{if(v!==-1&&cur[i]===-1){g[r*N+i]=v;ch=true}})}
    for(let c=0;c<N;c++){const cur=[...Array(N)].map((_,r)=>g[r*N+c]),res=nnLine(C[c],cur);if(!res)return false;res.forEach((v,r)=>{if(v!==-1&&cur[r]===-1){g[r*N+c]=v;ch=true}})}}
  return g.every(v=>v!==-1)}
function zNono(z){
  const SZ=[5,8,10];let lvl=zst('nonolv')??0,sol,g,mark=false;
  const clue=a=>{const o=[];let n=0;for(const v of a){if(v)n++;else if(n){o.push(n);n=0}}if(n)o.push(n);return o.length?o:[0]};
  const rows=(m,N)=>[...Array(N)].map((_,r)=>m.slice(r*N,r*N+N)),cols=(m,N)=>[...Array(N)].map((_,c)=>[...Array(N)].map((_,r)=>m[r*N+c]));
  const mk=()=>{const N=SZ[lvl];for(let t=0;t<300;t++){do sol=[...Array(N*N)].map(()=>Math.random()<.58?1:0);while(sol.filter(Boolean).length<N*N*.45);if(nnSolvable(sol,N))break}g=Array(N*N).fill(0);draw()};
  z.el.innerHTML=`<div class="center" style="gap:10px;justify-content:flex-start"><div class="lvp">${SZ.map((n,i)=>`<button class="pill ${i===lvl?'on':''}" data-l="${i}">${n}×${n}</button>`).join('')}</div>
   <div class="tiny">Die Zahlen sagen, wie viele Felder am Stück gefüllt sind, in dieser Reihenfolge.</div><div id="bd"></div>
   <div class="row" style="width:100%;max-width:380px"><button class="btn ghost" id="md">⬛ Füllen</button><button class="btn ghost" id="ht">💡 Tipp</button><button class="btn ghost" id="nw">🔄 Neu</button></div>
   <div class="tiny" style="max-width:360px">Jedes Rätsel ist eindeutig und ohne Raten lösbar. Mit „✕ Markieren“ kennzeichnest du Felder, die sicher leer bleiben.</div></div>`;
  const bd=z.el.querySelector('#bd');
  function draw(){const N=SZ[lvl],rc=rows(sol,N).map(clue),cc=cols(sol,N).map(clue),gr=rows(g.map(v=>v===1?1:0),N).map(clue),gc=cols(g.map(v=>v===1?1:0),N).map(clue);
    const cw=Math.min(36,Math.floor((Math.min(innerWidth,560)-40-N*1)/(N+2.6)));
    let h=`<table class="nono" style="--cw:${cw}px"><tr><td></td>${cc.map((c,i)=>`<td class="cc ${String(c)===String(gc[i])?'ok':''}">${c.join('<br>')}</td>`).join('')}</tr>`;
    for(let r=0;r<N;r++){h+=`<tr><td class="rc ${String(rc[r])===String(gr[r])?'ok':''}">${rc[r].join(' ')}</td>`;for(let c=0;c<N;c++){const i=r*N+c;h+=`<td class="ce ${g[i]===1?'f':g[i]===2?'x':''} ${c%5===4&&c<N-1?'vr':''} ${r%5===4&&r<N-1?'hr':''}" data-i="${i}">${g[i]===2?'✕':''}</td>`}h+='</tr>'}
    bd.innerHTML=h+'</table>';z.el.querySelector('#md').textContent=mark?'✕ Markieren':'⬛ Füllen';
    bd.querySelectorAll('[data-i]').forEach(x=>x.onclick=()=>{const i=+x.dataset.i;g[i]=mark?(g[i]===2?0:2):(g[i]===1?0:1);beep(g[i]===1?600:400,.02);
      const f=g.map(v=>v===1?1:0);if(String(rows(f,N).map(clue))===String(rc)&&String(cols(f,N).map(clue))===String(cc)){draw();solved('nono');toast('Gelöst! 🖼️ +1 💧',2000);z.wait(1500).then(mk);return}draw()})}
  z.el.querySelectorAll('[data-l]').forEach(x=>x.onclick=()=>{lvl=+x.dataset.l;zst('nonolv',lvl);z.el.querySelectorAll('[data-l]').forEach(y=>y.classList.toggle('on',y===x));mk()});
  z.el.querySelector('#md').onclick=()=>{mark=!mark;draw()};z.el.querySelector('#nw').onclick=mk;
  z.el.querySelector('#ht').onclick=()=>{const wrong=g.map((v,i)=>v===1&&!sol[i]?i:-1).filter(i=>i>=0),miss=g.map((v,i)=>sol[i]&&v!==1?i:-1).filter(i=>i>=0);
    if(!wrong.length&&!miss.length){toast('Da gibt\'s nichts mehr zu verraten 😉',1200);return}
    if(wrong.length){g[wrong[0]]=2;toast('Dieses Feld bleibt leer 👀',1300)}else{g[pick(miss)]=1;toast('Hier ein Feld als Tipp 💡',1300)}
    draw();if(g.map(v=>v===1?1:0).join()===sol.join()){solved('nono');toast('Gelöst! 🖼️ +1 💧',2000);z.wait(1500).then(mk)}};
  mk();
}

/* ---------- Code-Knacker (Mastermind) ---------- */
function zCode(z){
  const CC=['#E24B4A','#378ADD','#639922','#EF9F27','#AFA9EC','#ED93B1'],L=4,T=10;let code,rows,cur;
  const mk=()=>{code=[...Array(L)].map(()=>rnd(6));rows=[];cur=[];draw()};
  const score=g=>{let bl=0,wh=0;const a=[],b=[];g.forEach((v,i)=>{if(v===code[i])bl++;else{a.push(v);b.push(code[i])}});a.forEach(v=>{const k=b.indexOf(v);if(k>=0){wh++;b.splice(k,1)}});return[bl,wh]};
  z.el.innerHTML=`<div class="center" style="gap:8px;justify-content:flex-start"><div class="tiny">Knack den geheimen Farbcode aus 4 Farben (Farben dürfen doppelt vorkommen). ⚫ = richtige Farbe am richtigen Platz, ⚪ = richtige Farbe, falscher Platz.</div><div class="mm" id="bd"></div><div class="mmp" id="pl"></div>
   <div class="row" style="width:100%;max-width:360px"><button class="btn ghost" id="del">⌫</button><button class="btn teal" id="ok">Prüfen</button></div></div>`;
  const bd=z.el.querySelector('#bd');
  function draw(){const peg=v=>`<i style="background:${v==null?'transparent':CC[v]}"></i>`;
    bd.innerHTML=rows.map(r=>`<div class="mr">${r.g.map(peg).join('')}<span>${'⚫'.repeat(r.s[0])}${'⚪'.repeat(r.s[1])}</span></div>`).join('')+(rows.length<T&&!(rows.length&&rows[rows.length-1].s[0]===L)?`<div class="mr cur">${[0,1,2,3].map(i=>peg(cur[i])).join('')}<span class="tiny">${T-rows.length} übrig</span></div>`:'');
    z.el.querySelector('#pl').innerHTML=CC.map((c,i)=>`<button data-c="${i}" style="background:${c}"></button>`).join('');
    z.el.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>{if(cur.length<L){cur.push(+x.dataset.c);beep(500+cur.length*80,.03);draw()}})}
  z.el.querySelector('#del').onclick=()=>{cur.pop();draw()};
  z.el.querySelector('#ok').onclick=()=>{if(cur.length<L){toast('Erst 4 Farben wählen',1000);return}const s=score(cur);rows.push({g:cur,s});cur=[];draw();
    if(s[0]===L){solved('code');toast(`Geknackt in ${rows.length} Versuchen! 🔓 +1 💧`,2400);z.wait(2200).then(mk)}
    else if(rows.length>=T){bad();bd.insertAdjacentHTML('beforeend',`<div class="mr">${code.map(v=>`<i style="background:${CC[v]}"></i>`).join('')}<span class="tiny">war der Code</span></div>`);toast('Nicht geknackt, der Code steht unten 🔐',2400);z.wait(3200).then(mk)}};
  mk();
}

/* ---------- Vier gewinnt gegen KI ---------- */
function zConnect(z){
  const C=7,R=6;let b,over,turn,depth=zst('c4lv')??1;
  const DEP=[2,4,6],LBL=['🥔 Leicht','🙂 Mittel','🧠 Schwer'];
  const drop=(bb,c,p)=>{for(let r=R-1;r>=0;r--)if(!bb[r*C+c]){bb[r*C+c]=p;return r}return-1};
  const lines=[];for(let r=0;r<R;r++)for(let c=0;c<C;c++)for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){const l=[];for(let k=0;k<4;k++){const rr=r+dr*k,cc=c+dc*k;if(rr<0||rr>=R||cc<0||cc>=C)break;l.push(rr*C+cc)}if(l.length===4)lines.push(l)}
  const winner=bb=>{for(const l of lines){const v=bb[l[0]];if(v&&l.every(i=>bb[i]===v))return{v,l}}return null};
  const evalB=bb=>{let s=0;for(const l of lines){const a=l.filter(i=>bb[i]===2).length,h=l.filter(i=>bb[i]===1).length;if(a&&h)continue;s+=a===3?50:a===2?6:a===1?1:0;s-=h===3?60:h===2?6:h===1?1:0}for(let r=0;r<R;r++)s+=(bb[r*C+3]===2?3:bb[r*C+3]===1?-3:0);return s};
  const order=[3,2,4,1,5,0,6];
  const mm=(bb,d,a,be,maxP)=>{const w=winner(bb);if(w)return w.v===2?1e6+d:-1e6-d;if(bb.every(Boolean)||!d)return evalB(bb);
    let best=maxP?-1e9:1e9;for(const c of order){if(bb[c])continue;const r=drop(bb,c,maxP?2:1);const v=mm(bb,d-1,a,be,!maxP);bb[r*C+c]=0;
      if(maxP){best=Math.max(best,v);a=Math.max(a,v)}else{best=Math.min(best,v);be=Math.min(be,v)}if(be<=a)break}return best};
  const aiMove=()=>{let bc=3,bv=-1e9;for(const c of order){if(b[c])continue;const r=drop(b,c,2);const v=mm(b,DEP[depth]-1,-1e9,1e9,false)+(Math.random()*2);b[r*C+c]=0;if(v>bv){bv=v;bc=c}}return bc};
  const mk=()=>{b=Array(C*R).fill(0);over=false;turn=1;draw()};
  z.el.innerHTML=`<div class="center" style="gap:10px;justify-content:flex-start"><div class="lvp">${LBL.map((l,i)=>`<button class="pill ${i===depth?'on':''}" data-l="${i}">${l}</button>`).join('')}</div><div class="dkmsg" id="ms"></div><div class="c4" id="bd"></div>
   <div class="tiny">${zget('c4_win')} Siege · ${zget('c4_lose')} Niederlagen</div><button class="btn ghost" id="nw" style="max-width:240px">🔄 Neues Spiel</button></div>`;
  const bd=z.el.querySelector('#bd'),ms=z.el.querySelector('#ms');
  function draw(hl){bd.innerHTML=[...Array(C)].map((_,c)=>`<div class="c4c" data-c="${c}">${[...Array(R)].map((_,r)=>{const v=b[r*C+c];return`<i class="${v===1?'p1':v===2?'p2':''} ${hl&&hl.includes(r*C+c)?'w':''}"></i>`}).join('')}</div>`).join('');
    ms.textContent=over?over:turn===1?'Du bist dran 🔴':'Die KI überlegt … 🟡';
    bd.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>move(+x.dataset.c))}
  const end=()=>{const w=winner(b);if(w){over=w.v===1?'Du gewinnst! 🎉':'Die KI gewinnt. 😏';if(w.v===1){solved('c4_win')}else{zc('c4_lose');bad()}draw(w.l);return true}if(b.every(Boolean)){over='Unentschieden 🤝';draw();return true}return false};
  const move=async c=>{if(over||turn!==1||b[c]){if(b[c])vib(20);return}drop(b,c,1);beep(400,.05);turn=2;draw();if(end())return;await z.wait(350);if(!z.alive())return;drop(b,aiMove(),2);beep(300,.05);turn=1;if(!end())draw()};
  z.el.querySelectorAll('[data-l]').forEach(x=>x.onclick=()=>{depth=+x.dataset.l;zst('c4lv',depth);z.el.querySelectorAll('[data-l]').forEach(y=>y.classList.toggle('on',y===x));mk()});
  z.el.querySelector('#nw').onclick=mk;mk();
}

ZEN.splice(7,0,
 {id:'mines',name:'Minesweeper',ic:'💣',col:'#D3D1C7',cnt:()=>`${zget('mines')} gelöst`,open:zMines},
 {id:'nono',name:'Nonogramm',ic:'🔲',col:'#CECBF6',cnt:()=>`${zget('nono')} gelöst`,open:zNono},
 {id:'code',name:'Code-Knacker',ic:'🔐',col:'#B5D4F4',cnt:()=>`${zget('code')} geknackt`,open:zCode},
 {id:'c4',name:'Vier gewinnt',ic:'🔴',col:'#FAC775',cnt:()=>`${zget('c4_win')} Siege · ${zget('c4_lose')} verloren`,open:zConnect});
