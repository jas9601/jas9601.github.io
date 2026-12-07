// Hirnfutter – Durak (Podkidnoj, 36 Karten) gegen eine KI
'use strict';
const DS_=['♠','♥','♦','♣'],DR_={6:'6',7:'7',8:'8',9:'9',10:'10',11:'B',12:'D',13:'K',14:'A'};
const dS=c=>Math.floor(c/9),dR=c=>c%9+6,dRed=c=>dS(c)===1||dS(c)===2;
function zDurak(z){
  const other=p=>p==='me'?'ai':'me';
  const newGame=()=>{const deck=shuffle([...Array(36).keys()]);const st={deck,trump:dS(deck[0]),me:[],ai:[],table:[],att:'me',taking:false,limit:6,msg:'',over:null};
    for(let i=0;i<6;i++){st.me.push(st.deck.pop());st.ai.push(st.deck.pop())}
    const low=p=>Math.min(99,...st[p].filter(c=>dS(c)===st.trump).map(dR));st.att=low('ai')<low('me')?'ai':'me';
    st.limit=Math.min(6,st[other(st.att)].length);st.msg=st.att==='me'?'Du fängst an. Spiel eine Karte aus!':'Die KI hat den kleinsten Trumpf und fängt an.';return st};
  let st=zst('durak');if(!st||!st.deck||st.over)st=newGame();let sel=null,busy=false;
  const beats=(d,a)=>(dS(d)===dS(a)&&dR(d)>dR(a))||(dS(d)===st.trump&&dS(a)!==st.trump);
  const unbeaten=()=>st.table.filter(p=>p.d==null);
  const ranks=()=>new Set(st.table.flatMap(p=>[p.a,p.d]).filter(x=>x!=null).map(dR));
  const canThrow=c=>st.table.length<st.limit&&(!st.table.length||ranks().has(dR(c)));
  const cost=c=>dR(c)+(dS(c)===st.trump?20:0);
  const sortHand=h=>h.sort((a,b)=>(dS(a)===st.trump)-(dS(b)===st.trump)||dS(a)-dS(b)||dR(a)-dR(b));
  const draw=()=>{const order=[st.att,other(st.att)];for(const p of order)while(st[p].length<6&&st.deck.length)st[p].push(st.deck.pop())};
  const checkEnd=()=>{if(st.deck.length)return false;const m=st.me.length,a=st.ai.length;
    if(!m&&!a)st.over='draw';else if(!m)st.over='win';else if(!a)st.over='lose';else return false;
    if(st.over==='win'){zc('durak_win');water(1);confetti(120);good()}else if(st.over==='lose'){zc('durak_lose');bad()}else zc('durak_draw');return true};
  const endBout=how=>{const cards=st.table.flatMap(p=>[p.a,p.d]).filter(x=>x!=null),def=other(st.att);
    if(how==='take'){st[def].push(...cards);st.msg=def==='me'?'Du hast die Karten genommen.':'Die KI nimmt die Karten. 😏';draw()}
    else{st.msg='Bito! Abgewehrt. 🛡️';draw();st.att=def}
    st.table=[];st.taking=false;sel=null;
    if(!checkEnd()){if(!st[st.att].length)st.att=other(st.att);st.limit=Math.min(6,st[other(st.att)].length);if(st.att==='me')st.msg+=' Du greifst an.';else st.msg+=' Die KI greift an.'}
    save_()};
  const save_=()=>zst('durak',st);
  const aiNeeds=()=>{if(st.over)return false;const u=unbeaten().length;
    if(st.att==='ai')return!st.table.length||st.taking||u===0;return!st.taking&&u>0};
  const aiStep=()=>{const u=unbeaten();
    if(st.att==='ai'){
      if(!st.table.length){const h=sortHand(st.ai.slice()),nt=h.filter(c=>dS(c)!==st.trump);let c=(nt.length?nt:h)[0];
        const pairs=h.filter(x=>dS(x)!==st.trump&&h.some(y=>y!==x&&dR(y)===dR(x)));if(pairs.length&&dR(pairs[0])<=dR(c)+2)c=pairs[0];
        st.ai.splice(st.ai.indexOf(c),1);st.table.push({a:c,d:null});st.msg='Die KI greift an. Verteidige dich oder nimm!';beep(400,.05);return}
      const opts=st.ai.filter(canThrow).filter(c=>st.deck.length===0||(dS(c)!==st.trump&&dR(c)<=(st.deck.length>6?11:13))).sort((a,b)=>cost(a)-cost(b));
      if(opts.length&&st[other(st.att)].length>=(st.taking?0:1)){const c=opts[0];st.ai.splice(st.ai.indexOf(c),1);st.table.push({a:c,d:null});st.msg=st.taking?'Die KI legt noch was dazu. 😈':'Die KI legt nach.';beep(400,.05);return}
      endBout(st.taking?'take':'bito');return}
    const a=u[0].a,opts=st.ai.filter(c=>beats(c,a)).sort((x,y)=>cost(x)-cost(y));
    if(!opts.length||(st.deck.length>8&&dS(opts[0])===st.trump&&dR(opts[0])>=12&&st.table.length<=2)){st.taking=true;st.msg='Die KI nimmt. Du darfst noch Karten dazulegen, dann „Fertig“.';beep(250,.1);return}
    const c=opts[0];st.ai.splice(st.ai.indexOf(c),1);u[0].d=c;st.msg=unbeaten().length?'Die KI wehrt ab …':'Die KI hat alles abgewehrt. Nachlegen oder „Bito“.';beep(500,.05)};
  const tick=async()=>{render();save_();if(busy||!aiNeeds())return;busy=true;await z.wait(750);busy=false;if(!z.alive())return;aiStep();save_();tick()};
  const myTurn=()=>!st.over&&!aiNeeds();
  const play=c=>{if(!myTurn()){toast('Die KI ist dran …',900);return}
    if(st.att==='me'){if(!canThrow(c)){vib(25);toast(st.table.length>=st.limit?'Mehr Karten gehen gerade nicht':'Nur Karten mit einem Wert, der schon auf dem Tisch liegt',1600);return}
      st.me.splice(st.me.indexOf(c),1);st.table.push({a:c,d:null});st.msg=st.taking?'Leg noch was dazu oder tippe „Fertig“.':'Die KI ist dran …';beep(450,.05);sel=null;tick();return}
    const u=unbeaten(),tg=u.filter(p=>beats(c,p.a));if(!tg.length){vib(25);toast('Mit dieser Karte kannst du nichts schlagen',1300);return}
    if(tg.length===1||sel===c){const p=sel===c&&st.pick!=null?st.table[st.pick]:tg[0];st.me.splice(st.me.indexOf(c),1);p.d=c;sel=null;st.pick=null;beep(550,.05);st.msg=unbeaten().length?'Weiter verteidigen …':'Alles abgewehrt! Die KI überlegt …';tick();return}
    sel=c;st.msg='Welche Karte willst du schlagen? Tippe sie auf dem Tisch an.';render()};
  const cardH=(c,attr='',cls='')=>`<div class="cd ${dRed(c)?'rd':''} ${dS(c)===st.trump?'tr':''} ${cls}" ${attr}><b>${DR_[dR(c)]}</b><span>${DS_[dS(c)]}</span></div>`;
  const render=()=>{sortHand(st.me);const u=unbeaten().length,mt=myTurn();
    const btn=st.over?'<button class="btn pink" id="ng">🔄 Neue Partie</button>':!mt?'':st.att==='me'?(st.taking?'<button class="btn amber" id="fin">Fertig, KI nimmt</button>':st.table.length&&!u?'<button class="btn teal" id="bito">✋ Bito</button>':''):(u?'<button class="btn amber" id="take">🫴 Nehmen</button>':'');
    z.el.innerHTML=`<div class="dk"><div class="dkai"><span>🤖 KI</span><div class="fan">${st.ai.map(()=>'<i></i>').join('')}</div><span class="tiny">${st.ai.length} Karten</span></div>
     <div class="dkmid"><div class="dkdeck">${st.deck.length?`<div class="trc">${cardH(st.deck[0])}</div>${st.deck.length>1?'<div class="cd bk"></div>':''}<div class="tiny">${st.deck.length} im Stapel</div>`:`<div class="tiny">Stapel leer<br>Trumpf: <b style="font-size:20px;${st.trump===1||st.trump===2?'color:#F09595':''}">${DS_[st.trump]}</b></div>`}</div>
      <div class="dktable">${st.table.map((p,i)=>`<div class="pair">${cardH(p.a,`data-t="${i}"`,sel!=null&&p.d==null&&beats(sel,p.a)?'tgt':'')}${p.d!=null?cardH(p.d,'','dfc'):''}</div>`).join('')||'<div class="tiny" style="margin:auto">Tisch ist leer</div>'}</div></div>
     <div class="dkmsg">${st.over?{win:'🏆 Du hast gewonnen! Die KI ist der Durak. 🤡',lose:'🤡 Oh nein, du bist der Durak! Revanche?',draw:'🤝 Unentschieden!'}[st.over]:esc(st.msg)}</div>
     <div class="dkbtn">${btn}</div>
     <div class="dkhand">${st.me.map(c=>cardH(c,`data-c="${c}"`,sel===c?'up':'')).join('')}</div>
     <div class="tiny" style="text-align:center">${zget('durak_win')} Siege · ${zget('durak_lose')} Niederlagen · Trumpf ${DS_[st.trump]}</div></div>`;
    z.el.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>play(+x.dataset.c));
    z.el.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>{if(sel==null)return;const p=st.table[+x.dataset.t];if(p.d!=null||!beats(sel,p.a)){vib(20);return}st.pick=+x.dataset.t;play(sel)});
    const on=(id,f)=>{const b=z.el.querySelector(id);if(b)b.onclick=f};
    on('#ng',()=>{st=newGame();sel=null;tick()});on('#bito',()=>{endBout('bito');tick()});on('#fin',()=>{endBout('take');tick()});
    on('#take',()=>{st.taking=true;sel=null;st.msg='Du nimmst. Die KI darf noch was dazulegen …';tick()})};
  tick();
}
ZEN.splice(6,0,{id:'durak',name:'Durak',ic:'🎴',col:'#F7C1C1',cnt:()=>`${zget('durak_win')} Siege · ${zget('durak_lose')} Niederlagen`,open:zDurak});
