// Hirnfutter – Zum Abschalten: entspannte Endlos-Spiele ohne Zeitdruck, ohne Game Over, plus Mini-Garten
'use strict';
function zenData(){S.zen=S.zen||{c:{},st:{}};S.zen.c=S.zen.c||{};S.zen.st=S.zen.st||{};S.garden=S.garden||{water:3,pots:Array(6).fill(null),coll:{}};return S.zen}
function zc(k,n=1){zenData().c[k]=(S.zen.c[k]||0)+n;save();return S.zen.c[k]}
const zget=k=>zenData().c[k]||0;
function zst(k,v){zenData();if(v===undefined)return S.zen.st[k];S.zen.st[k]=v;save()}
function water(n=1,msg){zenData();S.garden.water+=n;save();if(msg)toast(msg,1600)}
const solved=(k,msg)=>{const n=zc(k);water(1);confetti(60);good();return n};

/* ---------- Sudoku 6×6 ---------- */
function genSudoku(){const d=shuffle([1,2,3,4,5,6]),P=(r,c)=>(3*(r%2)+Math.floor(r/2)+c)%6;
  const rows=shuffle([0,1,2]).flatMap(b=>shuffle([0,1]).map(i=>b*2+i)),cols=shuffle([0,1]).flatMap(s=>shuffle([0,1,2]).map(i=>s*3+i));
  const full=[];for(let r=0;r<6;r++)for(let c=0;c<6;c++)full.push(d[P(rows[r],cols[c])]);
  const keep=new Set(shuffle([...Array(36).keys()]).slice(0,17));return full.map((v,i)=>keep.has(i)?v:0)}
function zSudoku(z){
  let st=zst('sudoku');if(!st||!st.g)st={g:genSudoku(),u:Array(36).fill(0)};let sel=-1;
  z.el.innerHTML=`<div class="center" style="gap:12px"><div class="tiny">Jede Zahl 1–6 genau einmal pro Zeile, Spalte und 2×3-Kasten.</div><div class="sdk" id="bd"></div><div class="keys6" id="kp"></div><button class="btn ghost" id="nw" style="max-width:260px">🔄 Neues Sudoku</button></div>`;
  const bd=z.el.querySelector('#bd'),val=i=>st.g[i]||st.u[i];
  const conflicts=()=>{const bad=new Set();for(let i=0;i<36;i++){const v=val(i);if(!v)continue;const r=Math.floor(i/6),c=i%6,br=Math.floor(r/2),bc=Math.floor(c/3);
    for(let j=0;j<36;j++){if(j===i||val(j)!==v)continue;const r2=Math.floor(j/6),c2=j%6;if(r2===r||c2===c||(Math.floor(r2/2)===br&&Math.floor(c2/3)===bc))bad.add(i)}}return bad};
  const draw=()=>{const bad=conflicts();bd.innerHTML=st.g.map((g,i)=>{const r=Math.floor(i/6),c=i%6;return`<button data-i="${i}" class="${g?'gv':''} ${i===sel?'sel':''} ${bad.has(i)?'bad':''} ${c===2?'br':''} ${r%2===1&&r<5?'bb':''}">${val(i)||''}</button>`}).join('');
    bd.querySelectorAll('button').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(st.g[i])return;sel=i;beep(600,.03);draw()});
    if(st.u.every((v,i)=>st.g[i]||v)&&!bad.size){const n=solved('sudoku');toast(`Gelöst! 🎉 Sudoku Nr. ${n} · +1 💧`,2200);st={g:genSudoku(),u:Array(36).fill(0)};sel=-1;zst('sudoku',st);z.wait(900).then(draw)}};
  const kp=z.el.querySelector('#kp');kp.innerHTML=[1,2,3,4,5,6,'⌫'].map(k=>`<button>${k}</button>`).join('');
  kp.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(sel<0){toast('Erst ein leeres Feld antippen',1100);return}st.u[sel]=b.textContent==='⌫'?0:+b.textContent;beep(500,.03);zst('sudoku',st);draw()});
  z.el.querySelector('#nw').onclick=()=>{st={g:genSudoku(),u:Array(36).fill(0)};sel=-1;zst('sudoku',st);draw()};
  zst('sudoku',st);draw();
}

/* ---------- Wortsuche ---------- */
const WS_THEMES=[['🐾 Tiere',['HUND','KATZE','PFERD','MAUS','ESEL','ZEBRA','TIGER','LAMA','PANDA','DACHS']],['🍕 Essen',['PIZZA','NUDEL','BROT','APFEL','KUCHEN','SUPPE','REIS','KAESE','WURST','SALAT']],['🌳 Natur',['BAUM','BLUME','WALD','SONNE','REGEN','WOLKE','BERG','WIESE','STEIN','MOOS']],['🏙️ Städte',['BERLIN','WIEN','PARIS','ROM','MADRID','OSLO','PRAG','KIEL','BONN','ULM']],['⚽ Sport',['TENNIS','GOLF','JUDO','RUDERN','SKI','SURFEN','BOXEN','SEGELN','LAUFEN','TANZEN']],['🎵 Musik',['GITARRE','GEIGE','HARFE','TROMMEL','KLAVIER','ORGEL','CELLO','BASS','TUBA','CHOR']],['🏠 Zuhause',['TISCH','STUHL','BETT','LAMPE','SOFA','TEPPICH','REGAL','SPIEGEL','KISSEN','DECKE']],['🚀 Weltall',['MOND','STERN','MARS','VENUS','RAKETE','KOMET','ORBIT','SONNE','ERDE','PLANET']]];
function zWords(z){
  const N=8,FILL='EEEEENNNIIIISSSRRRAAATTTDDHHUULLCGMOBWFKZPV';
  const mk=()=>{const[th,all]=pick(WS_THEMES);const g=Array(N*N).fill(''),placed=[];
    for(const w of shuffle(all)){if(placed.length>=6)break;if(w.length>N)continue;for(let t=0;t<120;t++){const[dr,dc]=pick([[0,1],[1,0],[1,1],[0,1],[1,0]]),r=rnd(N-(dr?w.length-1:0)),c=rnd(N-(dc?w.length-1:0));
      const cells=[...w].map((_,k)=>(r+dr*k)*N+c+dc*k);if(cells.every((x,k)=>!g[x]||g[x]===w[k])){cells.forEach((x,k)=>g[x]=w[k]);placed.push({w,cells,f:false});break}}}
    return{th,g:g.map(x=>x||FILL[rnd(FILL.length)]),words:placed}};
  let st=mk(),first=-1;const HUES=[340,40,160,20,260,200,100];
  z.el.innerHTML=`<div class="center" style="gap:10px;justify-content:flex-start;padding-top:6px"><div class="pill" id="th"></div><div class="tiny">Erst den ersten, dann den letzten Buchstaben antippen.</div><div class="wsg" id="bd"></div><div class="wsl" id="wl"></div></div>`;
  const bd=z.el.querySelector('#bd');
  const draw=()=>{z.el.querySelector('#th').textContent=st.th;const col={};st.words.forEach((w,k)=>{if(w.f)w.cells.forEach(x=>col[x]=HUES[k%HUES.length])});
    bd.innerHTML=st.g.map((ch,i)=>`<button data-i="${i}" style="${col[i]!=null?`background:hsl(${col[i]},70%,72%);color:#1a1530`:''}" class="${i===first?'sel':''}">${ch}</button>`).join('');
    z.el.querySelector('#wl').innerHTML=st.words.map(w=>`<span class="${w.f?'f':''}">${w.w}</span>`).join('');
    bd.querySelectorAll('button').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(first<0){first=i;beep(600,.03);draw();return}
      const a=first;first=-1;const hit=st.words.find(w=>!w.f&&((w.cells[0]===a&&w.cells[w.cells.length-1]===i)||(w.cells[0]===i&&w.cells[w.cells.length-1]===a)));
      if(hit){hit.f=true;good();zc('words')}else if(a!==i)beep(200,.08);draw();
      if(st.words.every(w=>w.f)){solved('wsgrid');toast('Alle gefunden! 🎉 +1 💧',1800);z.wait(1300).then(()=>{st=mk();draw()})}})};
  draw();
}

/* ---------- Lights Out ---------- */
function zLights(z){
  const N=5;let b,moves=0;
  const press=(i,arr)=>{const r=Math.floor(i/N),c=i%N;[[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr,dc])=>{const rr=r+dr,cc=c+dc;if(rr>=0&&rr<N&&cc>=0&&cc<N)arr[rr*N+cc]^=1})};
  const mk=()=>{b=Array(N*N).fill(0);shuffle([...Array(N*N).keys()]).slice(0,4+rnd(5)).forEach(i=>press(i,b));if(b.every(x=>!x))mk();moves=0};
  mk();
  z.el.innerHTML=`<div class="center" style="gap:12px"><div class="tiny">Tippen schaltet das Lämpchen und seine Nachbarn um. Mach alle aus!</div><div class="lo" id="bd"></div><div class="tiny" id="mv"></div><button class="btn ghost" id="nw" style="max-width:260px">🔄 Neues Muster</button></div>`;
  const bd=z.el.querySelector('#bd');
  const draw=()=>{bd.innerHTML=b.map((v,i)=>`<button data-i="${i}" class="${v?'on':''}">${v?'💡':''}</button>`).join('');z.el.querySelector('#mv').textContent=`${moves} Züge · ${zget('lights')} gelöst`;
    bd.querySelectorAll('button').forEach(x=>x.onclick=()=>{press(+x.dataset.i,b);moves++;beep(b[+x.dataset.i]?700:400,.04);draw();
      if(b.every(v=>!v)){solved('lights');toast('Alles dunkel! 🌙 +1 💧',1800);z.wait(1200).then(()=>{mk();draw()})}})};
  z.el.querySelector('#nw').onclick=()=>{mk();draw()};draw();
}

/* ---------- Schiebepuzzle ---------- */
function zSlide(z){
  let b,moves=0;const solvedArr=[...Array(15).keys()].map(i=>i+1).concat(0);
  const mk=()=>{b=solvedArr.slice();let e=15,last=-1;for(let k=0;k<220;k++){const r=Math.floor(e/4),c=e%4,nb=[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([x,y])=>x>=0&&x<4&&y>=0&&y<4).map(([x,y])=>x*4+y).filter(x=>x!==last);const n=pick(nb);b[e]=b[n];b[n]=0;last=e;e=n}moves=0;if(b.join()===solvedArr.join())mk()};
  mk();
  z.el.innerHTML=`<div class="center" style="gap:12px"><div class="tiny">Schieb die Plättchen in die Reihenfolge 1 bis 15. Ganze Reihen lassen sich auf einmal schieben.</div><div class="sl" id="bd"></div><div class="tiny" id="mv"></div><button class="btn ghost" id="nw" style="max-width:260px">🔄 Neu mischen</button></div>`;
  const bd=z.el.querySelector('#bd');
  const draw=()=>{bd.innerHTML=b.map((v,i)=>v?`<button data-i="${i}" style="background:hsl(${Math.floor((v-1)/4)*60+250},55%,${v===i+1?72:62}%)">${v}</button>`:`<span></span>`).join('');z.el.querySelector('#mv').textContent=`${moves} Züge · ${zget('slide')} gelöst`;
    bd.querySelectorAll('button').forEach(x=>x.onclick=()=>{const i=+x.dataset.i,e=b.indexOf(0),r=Math.floor(i/4),c=i%4,er=Math.floor(e/4),ec=e%4;
      if(r!==er&&c!==ec){vib(15);return}const step=r===er?(c<ec?1:-1):(r<er?4:-4);let p=e;while(p!==i){b[p]=b[p-step];p-=step}b[i]=0;moves++;beep(450,.03);draw();
      if(b.join()===solvedArr.join()){solved('slide');toast(`Geschafft in ${moves} Zügen! 🧩 +1 💧`,2000);z.wait(1500).then(()=>{mk();draw()})}})};
  z.el.querySelector('#nw').onclick=()=>{mk();draw()};draw();
}

/* ---------- Blasenfolie ---------- */
function zBubble(z){
  const C=6,R=9;let left;
  z.el.innerHTML=`<div class="center" style="gap:8px"><div class="tiny" id="cn"></div><div class="wrap" id="bd"></div><div class="tiny">Tippen oder mit dem Finger drüberwischen</div></div>`;
  const bd=z.el.querySelector('#bd'),cn=z.el.querySelector('#cn');
  const sheet=()=>{bd.innerHTML='<button></button>'.repeat(C*R);left=C*R;cn.textContent=`${zget('bubbles').toLocaleString('de-DE')} Blasen geploppt`};
  const pop=el=>{if(!el||el.parentNode!==bd||el.classList.contains('p'))return;el.classList.add('p');left--;beep(150+Math.random()*180,.035,'square',.07);vib(8);
    const n=zc('bubbles');if(n%100===0)water(1,'100 Blasen! +1 💧');cn.textContent=`${n.toLocaleString('de-DE')} Blasen geploppt`;
    if(!left){toast('Neue Folie 🫧',1000);setTimeout(sheet,600)}};
  let down=false;bd.onpointerdown=e=>{down=true;pop(e.target!==bd?e.target:document.elementFromPoint(e.clientX,e.clientY))};
  bd.onpointermove=e=>{if(down)pop(document.elementFromPoint(e.clientX,e.clientY))};bd.onpointerup=bd.onpointercancel=()=>down=false;
  sheet();
}

/* ---------- Sortieren ---------- */
const SCOL=['#E24B4A','#378ADD','#639922','#EF9F27','#AFA9EC','#ED93B1'];
function zSort(z){
  let t,sel=-1,undo=[];
  const mk=()=>{const n=4+rnd(2);for(let tries=0;tries<20;tries++){t=[...Array(n)].map((_,i)=>[i,i,i,i]).concat([[],[]]);
      for(let k=0;k<400;k++){const A=pick(t.map((x,i)=>i).filter(i=>{const a=t[i];return a.length&&(a.length===1||a[a.length-2]===a[a.length-1])}));const B=pick(t.map((x,i)=>i).filter(i=>i!==A&&t[i].length<4));if(A==null||B==null)continue;t[B].push(t[A].pop())}
      if(t.filter(x=>x.length===4&&x.every(v=>v===x[0])).length<=1)break}sel=-1;undo=[];zst('sort',t)};
  t=zst('sort');if(!t||!t.length)mk();
  z.el.innerHTML=`<div class="center" style="gap:14px"><div class="tiny">Tippe eine Röhre an, dann die Ziel-Röhre. Oben drauf darf nur die gleiche Farbe (oder in eine leere Röhre).</div><div class="tubes" id="bd"></div><div class="row" style="width:100%;max-width:360px"><button class="btn ghost" id="un">↩ Zurück</button><button class="btn ghost" id="nw">🔄 Neu</button></div><div class="tiny" id="cn"></div></div>`;
  const bd=z.el.querySelector('#bd');
  const done=()=>t.every(x=>!x.length||(x.length===4&&x.every(v=>v===x[0])));
  const draw=()=>{bd.innerHTML=t.map((x,i)=>`<button data-i="${i}" class="${i===sel?'sel':''}">${x.map((v,k)=>`<i style="background:${SCOL[v]}" class="${i===sel&&k===x.length-1?'up':''}"></i>`).join('')}</button>`).join('');z.el.querySelector('#cn').textContent=`${zget('sort')} gelöst`;
    bd.querySelectorAll('button').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(sel<0){if(t[i].length){sel=i;beep(600,.03)}draw();return}
      if(i===sel){sel=-1;draw();return}const A=t[sel],B=t[i];
      if(B.length<4&&(!B.length||B[B.length-1]===A[A.length-1])){undo.push(JSON.stringify(t));B.push(A.pop());beep(500,.04);sel=-1;zst('sort',t);draw();
        if(done()){solved('sort');toast('Alles sortiert! ✨ +1 💧',1800);z.wait(1300).then(()=>{mk();draw()})}}
      else{vib(20);beep(200,.06);sel=-1;draw()}})};
  z.el.querySelector('#un').onclick=()=>{const u=undo.pop();if(u){t=JSON.parse(u);sel=-1;zst('sort',t);draw()}};
  z.el.querySelector('#nw').onclick=()=>{mk();draw()};draw();
}

/* ---------- Malen nach Zahlen ---------- */
const PAL={'.':'#E6F1FB',R:'#E24B4A',W:'#FFFFFF',G:'#639922',N:'#854F0B',B:'#85B7EB',S:'#F5C4B3',Y:'#EF9F27',K:'#2C2C2A',O:'#F0997B',P:'#ED93B1',L:'#97C459'};
const PICS=[['Herz',['..........','.RRR..RRR.','RWRRRRRRRR','RRRRRRRRRR','RRRRRRRRRR','.RRRRRRRR.','..RRRRRR..','...RRRR...','....RR....','..........']],
 ['Pilz',['...RRRR...','.RRWWRRRR.','RRWWRRRWWR','RRRRRRRWWR','RRWRRRRRRR','.RRRRRRRR.','...SSSS...','...SKSKS..','...SSSS...','..SSSSSS..']],
 ['Tanne',['....GG....','...GGGG...','..GGLGGG..','.GGGGGGGG.','..GGGGLG..','.GGLGGGGG.','GGGGGGGGGG','....NN....','....NN....','..........']],
 ['Stern',['....YY....','....YY....','...YYYY...','YYYYYYYYYY','.YYYYYYYY.','..YYYYYY..','..YYYYYY..','.YYY..YYY.','.YY....YY.','..........']],
 ['Haus',['....RR....','...RRRR...','..RRRRRR..','.RRRRRRRR.','RRRRRRRRRR','.WWWWWWWW.','.WBBWWNNW.','.WBBWWNNW.','.WWWWWNNW.','GGGGGGGGGG']],
 ['Fisch',['..........','...OOOO...','.OOOOOOO.O','OOKOOOOOOO','OOOOOOOOOO','.OOOOOOO.O','...OOOO...','..........','BBBBBBBBBB','BBBBBBBBBB']],
 ['Smiley',['..YYYYYY..','.YYYYYYYY.','YYKYYYYKYY','YYKYYYYKYY','YYYYYYYYYY','YKYYYYYYKY','YYKYYYYKYY','.YYKKKKYY.','..YYYYYY..','..........']],
 ['Katze',['K........K','KK......KK','KKKKKKKKKK','KKLKKKKLKK','KKKKKKKKKK','KKKKPPKKKK','KKKKKKKKKK','.KKKKKKKK.','..KKKKKK..','..........']],
 ['Erdbeere',['....GG....','...GLLG...','..RRRRRR..','.RRWRRRWR.','.RRRRRRRR.','.RWRRRWRR.','..RRRRRR..','..RRWRRR..','...RRRR...','....RR....']],
 ['Sonne',['....YY....','.Y..YY..Y.','..YYYYYY..','..YYYYYY..','YYYYYYYYYY','YYYYYYYYYY','..YYYYYY..','..YYYYYY..','.Y..YY..Y.','....YY....']]];
function zPaint(z){
  let st=zst('paint')||{i:0,f:''};let pic,cols,map,sel=0;
  const load=()=>{pic=PICS[st.i%PICS.length];const flat=pic[1].join('');cols=[...new Set(flat)];map=[...flat].map(ch=>cols.indexOf(ch));if(st.f.length!==100)st.f='0'.repeat(100)};
  load();
  z.el.innerHTML=`<div class="center" style="gap:10px"><div class="tiny" id="pt"></div><div class="pnt" id="bd"></div><div class="pal" id="pl"></div><div class="tiny">Farbe wählen, dann Felder mit dieser Zahl antippen oder drüberwischen.</div></div>`;
  const bd=z.el.querySelector('#bd'),pl=z.el.querySelector('#pl');
  const draw=()=>{const done=[...st.f].filter(x=>x==='1').length;z.el.querySelector('#pt').textContent=`🎨 ${pic[0]} · ${done}%`;
    bd.innerHTML=map.map((m,i)=>st.f[i]==='1'?`<i style="background:${PAL[cols[m]]}"></i>`:`<i data-i="${i}" class="${m===sel?'pk':''}">${m+1}</i>`).join('');
    pl.innerHTML=cols.map((ch,k)=>`<button data-k="${k}" class="${k===sel?'on':''}" style="background:${PAL[ch]};color:${['K','N','R','G'].includes(ch)?'#fff':'#1a1530'}">${k+1}</button>`).join('');
    pl.querySelectorAll('button').forEach(b=>b.onclick=()=>{sel=+b.dataset.k;draw()})};
  const paint=el=>{if(!el||!el.dataset||el.dataset.i==null)return;const i=+el.dataset.i;if(map[i]!==sel)return;st.f=st.f.slice(0,i)+'1'+st.f.slice(i+1);el.removeAttribute('data-i');el.className='';el.textContent='';el.style.background=PAL[cols[map[i]]];beep(500+map[i]*60,.02);
    if(!st.f.includes('0')){zst('paint',st);const n=solved('paint');toast(`${pic[0]} fertig! 🖼️ +1 💧`,2000);z.wait(1800).then(()=>{st={i:st.i+1,f:''};load();sel=0;zst('paint',st);draw()})}};
  let down=false;bd.onpointerdown=e=>{down=true;paint(e.target!==bd?e.target:document.elementFromPoint(e.clientX,e.clientY))};
  bd.onpointermove=e=>{if(down)paint(document.elementFromPoint(e.clientX,e.clientY))};bd.onpointerup=bd.onpointercancel=()=>{down=false;zst('paint',st);const d=[...st.f].filter(x=>x==='1').length;z.el.querySelector('#pt').textContent=`🎨 ${pic[0]} · ${d}%`};
  draw();
}

/* ---------- Solitär (Patience, 1 Karte ziehen) ---------- */
const SUIT=['♠','♥','♦','♣'],RANK=['A','2','3','4','5','6','7','8','9','10','B','D','K'];
const sOf=c=>Math.floor(c/13),rOf=c=>c%13,red=c=>sOf(c)===1||sOf(c)===2;
function zSolitaire(z){
  const deal=()=>{const d=shuffle([...Array(52).keys()]);const tab=[...Array(7)].map((_,i)=>d.splice(0,i+1).map((c,k)=>({c,up:k===i})));return{stock:d,waste:[],found:[[],[],[],[]],tab}};
  let st=zst('sol');if(!st||!st.tab)st=deal();let hist=[];
  z.el.innerHTML=`<div class="sol" id="sol"></div><div class="row" style="margin-top:8px"><button class="btn ghost" id="un">↩ Zurück</button><button class="btn ghost" id="nw">🔄 Neu geben</button></div>`;
  const root=z.el.querySelector('#sol');
  const card=(c,attr='')=>`<div class="cd ${red(c)?'rd':''}" ${attr}><b>${RANK[rOf(c)]}</b><span>${SUIT[sOf(c)]}</span></div>`;
  const snap=()=>{hist.push(JSON.stringify(st));if(hist.length>40)hist.shift()};
  const flip=col=>{const t=st.tab[col];if(t.length&&!t[t.length-1].up)t[t.length-1].up=true};
  const toFound=c=>st.found[sOf(c)].length===rOf(c);
  const tabTargets=(c,skip)=>st.tab.map((t,k)=>k).filter(k=>{if(k===skip)return false;const t=st.tab[k],top=t[t.length-1];return(!top&&rOf(c)===12)||(top&&top.up&&red(top.c)!==red(c)&&rOf(top.c)===rOf(c)+1)}).sort((a,b)=>(st.tab[b].length?1:0)-(st.tab[a].length?1:0));
  const after=()=>{zst('sol',st);draw();if(st.found.every(f=>f.length===13)){const n=solved('solitaire');toast(`Gewonnen! 🃏🎉 Patience Nr. ${n} · +1 💧`,2600);z.wait(2500).then(()=>{st=deal();hist=[];zst('sol',st);draw()})}};
  const fromTab=(col,j)=>{const t=st.tab[col],seq=t.slice(j);if(!seq[0].up)return false;const c=seq[0].c;
    if(seq.length===1&&toFound(c)){snap();st.found[sOf(c)].push(t.pop().c);flip(col);beep(800,.05);after();return true}
    const tg=tabTargets(c,col);if(!tg.length)return false;snap();st.tab[tg[0]].push(...t.splice(j));flip(col);beep(500,.04);after();return true};
  const fromWaste=()=>{const c=st.waste[st.waste.length-1];if(c==null)return false;
    if(toFound(c)){snap();st.found[sOf(c)].push(st.waste.pop());beep(800,.05);after();return true}
    const tg=tabTargets(c,-1);if(!tg.length)return false;snap();st.tab[tg[0]].push({c:st.waste.pop(),up:true});beep(500,.04);after();return true};
  const draw=()=>{const auto=!st.stock.length&&!st.waste.length&&st.tab.every(t=>t.every(x=>x.up))&&!st.found.every(f=>f.length===13);
    root.innerHTML=`<div class="srow"><div class="slot" id="stk">${st.stock.length?'<div class="cd bk"></div>':'<div class="cd em">↺</div>'}</div><div class="slot" id="wst">${st.waste.length?card(st.waste[st.waste.length-1]):'<div class="cd em"></div>'}</div><div class="slot"></div>${st.found.map((f,i)=>`<div class="slot">${f.length?card(f[f.length-1]):`<div class="cd em">${SUIT[i]}</div>`}</div>`).join('')}</div>
    <div class="scols">${st.tab.map((t,i)=>`<div class="scol">${t.map((x,j)=>x.up?card(x.c,`data-c="${i}" data-j="${j}" style="top:${t.slice(0,j).reduce((s,y)=>s+(y.up?24:10),0)}px"`):`<div class="cd bk" style="top:${t.slice(0,j).reduce((s,y)=>s+(y.up?24:10),0)}px"></div>`).join('')}</div>`).join('')}</div>${auto?'<button class="btn amber" id="au" style="margin-top:8px">✨ Automatisch ablegen</button>':''}`;
    root.querySelector('#stk').onclick=()=>{snap();if(st.stock.length)st.waste.push(st.stock.pop());else if(st.waste.length){st.stock=st.waste.reverse();st.waste=[]}else{hist.pop();return}beep(400,.03);after()};
    root.querySelector('#wst').onclick=()=>{if(!fromWaste()){vib(15)}};
    root.querySelectorAll('[data-c]').forEach(el=>el.onclick=()=>{if(!fromTab(+el.dataset.c,+el.dataset.j)){el.classList.add('shake');vib(15);setTimeout(()=>el.classList.remove('shake'),300)}});
    const au=root.querySelector('#au');if(au)au.onclick=async()=>{au.remove();let moved=true;while(moved&&z.alive()){moved=false;for(let i=0;i<7;i++){const t=st.tab[i];if(t.length&&toFound(t[t.length-1].c)){st.found[sOf(t[t.length-1].c)].push(t.pop().c);moved=true;beep(700+rnd(300),.03);draw();await z.wait(90)}}}after()}};
  z.el.querySelector('#un').onclick=()=>{const h=hist.pop();if(h){st=JSON.parse(h);zst('sol',st);draw()}else toast('Nichts zum Zurücknehmen',1000)};
  z.el.querySelector('#nw').onclick=()=>{st=deal();hist=[];zst('sol',st);draw()};
  zst('sol',st);draw();
}

/* ---------- Mini-Garten ---------- */
const FLOWERS=['🌻','🌷','🌹','🌼','🌸','🌺','🪻','💐','🍓','🍅','🎃','🌵','🍄','🌽'];
const STAGE=['🌱','🌿','🪴'];
function zGarden(z){
  const g=zenData()&&S.garden;
  const draw=()=>{const tot=Object.values(g.coll).reduce((a,b)=>a+b,0);
    z.el.innerHTML=`<div class="center" style="gap:12px;justify-content:flex-start;padding-top:8px"><div class="big" style="font-size:36px;letter-spacing:0">💧 ${g.water}</div><div class="tiny" style="max-width:340px">Jedes gespielte Spiel und jedes gelöste Zen-Rätsel bringt 1 💧. Damit gießt du deine Pflanzen. Ausgewachsene Pflanzen erntest du für deine Sammlung.</div>
     <div class="garden">${g.pots.map((p,i)=>`<button data-i="${i}">${!p?'<span class="pe">🟫</span><small>Pflanzen</small>':p.s>=3?`<span class="pe big">${p.f}</span><small>Ernten!</small>`:`<span class="pe">${STAGE[p.s]}</span><small>${'💧'.repeat(p.w)}${'·'.repeat(2-p.w)} gießen</small>`}</button>`).join('')}</div>
     <h2 style="margin:6px 0 0">🧺 Sammlung <span class="tiny">${tot} geerntet</span></h2><div class="coll">${FLOWERS.map(f=>g.coll[f]?`<span>${f}<b>${g.coll[f]}</b></span>`:`<span class="off">❔</span>`).join('')}</div></div>`;
    z.el.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,p=g.pots[i];
      if(!p){const r=Math.random(),f=r<.03?pick(['🍄','🌽','🎃']):pick(FLOWERS.slice(0,11));g.pots[i]={f,s:0,w:0};beep(500,.05);toast('Gepflanzt! Was wohl draus wird? 🌱',1300)}
      else if(p.s>=3){g.coll[p.f]=(g.coll[p.f]||0)+1;g.pots[i]=null;zc('harvest');confetti(40);good();toast(`${p.f} geerntet!`,1300)}
      else{if(g.water<1){toast('Kein Wasser mehr. Spiel eine Runde, das bringt 💧 😉',2000);return}g.water--;p.w++;beep(900,.04);if(p.w>=2){p.s++;p.w=0;if(p.s>=3)toast(`Erblüht: ${p.f} ✨`,1500)}}
      save();draw()})};
  draw();
}

/* ---------- Liste der Zen-Spiele ---------- */
const ZEN=[
 {id:'garten',name:'Mini-Garten',ic:'🌻',col:'#C0DD97',cnt:()=>`💧 ${S.garden?S.garden.water:3} · ${zget('harvest')} geerntet`,open:zGarden},
 {id:'blasen',name:'Blasenfolie',ic:'🫧',col:'#B5D4F4',cnt:()=>`${zget('bubbles').toLocaleString('de-DE')} geploppt`,open:zBubble},
 {id:'block',name:'Block-Puzzle Zen',ic:'🧱',col:'#CECBF6',cnt:()=>`${zget('lines')} Reihen`,open:z=>engineBlock(z.el,{zen:true,state:zst('block'),onChange:s=>zst('block',s),onLines:n=>{const t=zc('lines',n);if(Math.floor(t/10)>Math.floor((t-n)/10))water(1,'10 Reihen! +1 💧')}})},
 {id:'z2048',name:'2048 entspannt',ic:'🔢',col:'#FAC775',cnt:()=>`Größte: ${zget('max2048')||'–'}`,open:z=>engine2048(z.el,{zen:true,state:zst('2048'),onChange:s=>{zst('2048',s);const m=Math.max(...s.b);if(m>zget('max2048')){zenData().c.max2048=m;save();if(m>=128)water(1,`${m} erreicht! +1 💧`)}}})},
 {id:'sudoku',name:'Mini-Sudoku',ic:'🧮',col:'#9FE1CB',cnt:()=>`${zget('sudoku')} gelöst`,open:zSudoku},
 {id:'worte',name:'Wortsuche',ic:'🔎',col:'#F5C4B3',cnt:()=>`${zget('words')} Wörter`,open:zWords},
 {id:'lights',name:'Lights Out',ic:'💡',col:'#FAEEDA',cnt:()=>`${zget('lights')} gelöst`,open:zLights},
 {id:'slide',name:'Schiebepuzzle',ic:'🧩',col:'#AFA9EC',cnt:()=>`${zget('slide')} gelöst`,open:zSlide},
 {id:'sort',name:'Sortieren',ic:'🧪',col:'#F4C0D1',cnt:()=>`${zget('sort')} gelöst`,open:zSort},
 {id:'paint',name:'Malen nach Zahlen',ic:'🎨',col:'#F0997B',cnt:()=>`${zget('paint')} Bilder`,open:zPaint},
 {id:'hilozen',name:'Höher oder tiefer',ic:'⬆️',col:'#D3D1C7',cnt:()=>`${zget('hilo')} richtig`,open:z=>hiloRun(z.el,{zen:true,wait:z.wait,info:z.info,alive:z.alive,onRight:()=>{const n=zc('hilo');if(n%10===0)water(1,'10 richtig! +1 💧')}})},
 {id:'sol',name:'Solitär',ic:'🃏',col:'#97C459',cnt:()=>`${zget('solitaire')} gewonnen`,open:zSolitaire}
];
function openZen(id){
  const z=ZEN.find(x=>x.id===id),run=newRun();zenData();openOv(`${z.ic} ${z.name}`);
  const c=mkCtx(run,ga,'z',1);
  (async()=>{while(run.alive){await c.wait(15000);const a=act(me().id);a.sec+=15;save()}})();
  z.open(c);
}
