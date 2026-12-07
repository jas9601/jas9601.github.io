// Hirnfutter – Durak für 2–3 Spieler (Mensch oder KI), Varianten: Podkidnoj (Zuwerfen) und Perewodnoj (Weiterschieben)
'use strict';
const DS_=['♠','♥','♦','♣'],DR_={6:'6',7:'7',8:'8',9:'9',10:'10',11:'B',12:'D',13:'K',14:'A'};
const dS=c=>Math.floor(c/9),dR=c=>c%9+6,dRed=c=>dS(c)===1||dS(c)===2;
function zDurak(z){
  let st=zst('durak'),sel=null,busy=false,confirmed=-1;
  const cfg0=()=>zst('durakcfg')||{n:2,variant:'perevod',seats:[{name:me().name,ai:false},{name:'KI Kalle',ai:true},{name:'KI Karla',ai:true}]};
  /* ---------- Regeln ---------- */
  const newGame=cfg=>{const deck=shuffle([...Array(36).keys()]),P=cfg.seats.slice(0,cfg.n).map(s=>({name:s.name,ai:s.ai,hand:[],out:false}));
    const s={cfg,deck,trump:dS(deck[0]),P,table:[],att:0,def:1,taking:false,takeCap:0,passes:[],msg:'',over:null,order:[]};
    for(let k=0;k<6;k++)P.forEach(p=>p.hand.push(s.deck.pop()));
    const low=p=>Math.min(99,...p.hand.filter(c=>dS(c)===s.trump).map(dR));let best=0;P.forEach((p,i)=>{if(low(p)<low(P[best]))best=i});
    s.att=best;s.def=(best+1)%P.length;s.msg=`${P[best].name} hat den kleinsten Trumpf und greift an.`;return s};
  const N=()=>st.P.length,H=i=>st.P[i].hand;
  const nextActive=i=>{for(let k=1;k<=N();k++){const j=(i+k)%N();if(!st.P[j].out)return j}return i};
  const unbeaten=()=>st.table.filter(p=>p.d==null);
  const ranks=()=>new Set(st.table.flatMap(p=>[p.a,p.d]).filter(x=>x!=null).map(dR));
  const beats=(d,a)=>(dS(d)===dS(a)&&dR(d)>dR(a))||(dS(d)===st.trump&&dS(a)!==st.trump);
  const cost=c=>dR(c)+(dS(c)===st.trump?20:0);
  const attackers=()=>{const o=[];for(let k=0;k<N();k++){const j=(st.att+k)%N();if(j!==st.def&&!st.P[j].out)o.push(j)}if(!o.includes(st.att)&&st.att!==st.def)o.unshift(st.att);return o};
  const canThrow=(i,c)=>{if(i===st.def||st.table.length>=6)return false;if(st.table.length&&!ranks().has(dR(c)))return false;
    const u=unbeaten().length;return st.taking?u+1<=st.takeCap:u+1<=H(st.def).length};
  const canTransfer=c=>{if(st.cfg.variant!=='perevod'||st.taking||!st.table.length||st.table.some(p=>p.d!=null)||dR(c)!==dR(st.table[0].a))return false;
    const nd=nextActive(st.def);return nd!==st.def&&H(nd).length>=st.table.length+1};
  const actor=()=>{if(st.over)return-1;if(!st.table.length)return st.att;if(!st.taking&&unbeaten().length)return st.def;
    for(const i of attackers())if(!st.passes.includes(i)&&H(i).length)return i;return'end'};
  const take=(i,c)=>{H(i).splice(H(i).indexOf(c),1)};
  const doThrow=(i,c)=>{take(i,c);st.table.push({a:c,d:null});st.passes=[];beep(420,.05)};
  const doCover=(i,c,p)=>{take(i,c);p.d=c;beep(560,.05)};
  const doTransfer=c=>{const old=st.def;take(old,c);st.table.push({a:c,d:null});st.att=old;st.def=nextActive(old);st.passes=[];beep(700,.08,'triangle');
    st.msg=`${st.P[old].name} schiebt weiter! ➡️ ${st.P[st.def].name} muss sich verteidigen.`};
  const doTake=()=>{st.taking=true;st.takeCap=H(st.def).length;st.passes=[];st.msg=`${st.P[st.def].name} nimmt. Die anderen dürfen noch dazulegen.`;beep(250,.1)};
  const markOut=()=>{if(st.deck.length)return;st.P.forEach((p,i)=>{if(!p.out&&!p.hand.length){p.out=true;st.order.push(i);st.msg+=` ${p.name} ist raus! 🎉`}})};
  const endBout=()=>{const cards=st.table.flatMap(p=>[p.a,p.d]).filter(x=>x!=null),def=st.def,order=[...attackers(),def],took=st.taking;
    if(took){H(def).push(...cards);st.msg=`${st.P[def].name} hat die Karten genommen.`}else st.msg='Bito! Abgewehrt. 🛡️';
    for(const i of order)while(H(i).length<6&&st.deck.length)H(i).push(st.deck.pop());
    st.table=[];st.taking=false;st.passes=[];sel=null;markOut();
    const act=st.P.map((p,i)=>i).filter(i=>!st.P[i].out);
    if(act.length<=1){st.over={durak:act.length?act[0]:-1};const meDurak=st.over.durak===0;if(st.over.durak===-1)zc('durak_draw');else if(meDurak){zc('durak_lose');bad()}else{zc('durak_win');water(1);confetti(120);good()}return}
    st.att=took?nextActive(def):(st.P[def].out?nextActive(def):def);st.def=nextActive(st.att);st.msg+=` ${st.P[st.att].name} greift an.`};
  /* ---------- KI ---------- */
  const aiAct=i=>{const h=H(i),u=unbeaten();
    if(!st.table.length){const sh=h.slice().sort((a,b)=>cost(a)-cost(b));let c=sh[0];const pr=sh.filter(x=>dS(x)!==st.trump&&sh.some(y=>y!==x&&dR(y)===dR(x)));if(pr.length&&dR(pr[0])<=dR(c)+2)c=pr[0];
      doThrow(i,c);st.msg=`${st.P[i].name} greift ${st.P[st.def].name} an.`;return}
    if(i===st.def&&!st.taking&&u.length){
      const used=new Set(),plan=[];for(const p of u){const o=h.filter(c=>!used.has(c)&&beats(c,p.a)).sort((a,b)=>cost(a)-cost(b))[0];if(o==null){plan.length=0;break}used.add(o);plan.push([p,o])}
      const tr=h.filter(canTransfer).sort((a,b)=>cost(a)-cost(b))[0];
      const pricey=plan.length&&plan.some(([,o])=>dS(o)===st.trump&&dR(o)>=12)&&st.deck.length>8;
      if(tr!=null&&(dS(tr)!==st.trump||st.deck.length<=4)&&(!plan.length||pricey||cost(tr)<=Math.min(...plan.map(([,o])=>cost(o))))){doTransfer(tr);return}
      if(!plan.length||(pricey&&st.table.length<=2)){doTake();return}
      doCover(i,plan[0][1],plan[0][0]);st.msg=unbeaten().length?`${st.P[i].name} wehrt ab …`:`${st.P[i].name} hat alles abgewehrt.`;return}
    const opts=h.filter(c=>canThrow(i,c)).filter(c=>st.deck.length===0||(dS(c)!==st.trump&&dR(c)<=(st.deck.length>6?11:13))).sort((a,b)=>cost(a)-cost(b));
    if(opts.length){doThrow(i,opts[0]);st.msg=`${st.P[i].name} legt nach.`;return}
    st.passes.push(i)};
  /* ---------- Ablauf ---------- */
  const humans=()=>st.P.map((p,i)=>i).filter(i=>!st.P[i].ai);
  const viewer=()=>{const a=actor();if(typeof a==='number'&&a>=0&&!st.P[a].ai)return a;return confirmed>=0?confirmed:humans()[0]};
  const save_=()=>zst('durak',st);
  const tick=async()=>{if(!z.alive())return;save_();const a=actor();
    if(a==='end'){render();await z.wait(450);if(!z.alive())return;endBout();return tick()}
    if(a>=0&&st.P[a].ai){render();if(busy)return;busy=true;await z.wait(800);busy=false;if(!z.alive()||actor()!==a)return tick();aiAct(a);return tick()}
    if(a>=0&&a!==st.def&&st.table.length&&!H(a).some(c=>canThrow(a,c))){st.passes.push(a);return tick()}
    if(a>=0&&humans().length>1&&confirmed!==a){handover(a);return}
    render()};
  const handover=a=>{const p=st.P[a];z.el.innerHTML=`<div class="center"><div style="font-size:80px">📱</div><h1>Gib das Handy an<br>${esc(p.name)}</h1><p class="muted">Alle anderen: Augen zu! 🙈</p><div class="dkmsg">${esc(st.msg)}</div></div><button class="btn pink" id="ok">Ich bin ${esc(p.name)}, zeig meine Karten</button>`;
    z.el.querySelector('#ok').onclick=()=>{confirmed=a;sel=null;render()}};
  const human=(c)=>{const a=actor();if(a<0||a==='end'||st.P[a].ai){toast('Gerade ist jemand anderes dran …',1000);return}
    if(a===st.def&&!st.taking&&unbeaten().length){const tg=unbeaten().filter(p=>beats(c,p.a)),tr=canTransfer(c);
      if(!tg.length&&!tr){vib(25);toast('Mit dieser Karte kannst du nichts schlagen',1300);return}
      if(tr&&!tg.length){doTransfer(c);sel=null;return tick()}
      if(tg.length===1&&!tr){doCover(a,c,tg[0]);sel=null;st.msg=unbeaten().length?'Weiter verteidigen …':'Alles abgewehrt!';return tick()}
      sel=c;st.msg=tr?'Tippe eine Tischkarte zum Schlagen oder „Weiterschieben“.':'Welche Karte willst du schlagen? Tippe sie auf dem Tisch an.';render();return}
    if(!canThrow(a,c)){vib(25);toast(st.table.length>=6?'Mehr als 6 Angriffskarten gehen nicht':!st.table.length?'Hm?':'Nur Karten mit einem Wert, der schon auf dem Tisch liegt',1500);return}
    doThrow(a,c);st.msg=st.taking?'Noch was dazulegen oder „Fertig“.':`${st.P[st.def].name} ist dran.`;sel=null;tick()};
  /* ---------- Anzeige ---------- */
  const cardH=(c,attr='',cls='')=>`<div class="cd ${dRed(c)?'rd':''} ${dS(c)===st.trump?'tr':''} ${cls}" ${attr}><b>${DR_[dR(c)]}</b><span>${DS_[dS(c)]}</span></div>`;
  const render=()=>{const a=actor(),v=viewer(),u=unbeaten().length,mine=a===v&&!st.over;
    st.P.forEach(p=>p.hand.sort((x,y)=>(dS(x)===st.trump)-(dS(y)===st.trump)||dS(x)-dS(y)||dR(x)-dR(y)));
    const role=i=>st.P[i].out?'✅ raus':i===st.def?'🛡️ wehrt ab':i===st.att?'⚔️ greift an':'';
    let btn='';if(st.over)btn='<div class="row"><button class="btn pink" id="ng">🔄 Neue Partie</button><button class="btn ghost" id="cfg">⚙️ Einstellungen</button></div>';
    else if(mine){if(a===st.def&&!st.taking&&u)btn=`<div class="row">${sel!=null&&canTransfer(sel)?'<button class="btn teal" id="tr">➡️ Weiterschieben</button>':''}<button class="btn amber" id="take">🫴 Nehmen</button></div>`;
      else if(st.table.length)btn=`<button class="btn teal" id="pass">${st.taking?'Fertig, nichts mehr':'✋ Fertig (Bito)'}</button>`}
    const opp=st.P.map((p,i)=>i).filter(i=>i!==v);
    z.el.innerHTML=`<div class="dk"><div class="dkopp">${opp.map(i=>`<div class="op ${a===i?'act':''}"><div><b>${st.P[i].ai?'🤖':'👤'} ${esc(st.P[i].name)}</b></div><div class="fan">${H(i).map(()=>'<i></i>').join('')}</div><div class="tiny">${H(i).length} Karten ${role(i)}</div></div>`).join('')}</div>
     <div class="dkmid"><div class="dkdeck">${st.deck.length?`<div class="trc">${cardH(st.deck[0])}</div>${st.deck.length>1?'<div class="cd bk"></div>':''}<div class="tiny">${st.deck.length} im Stapel</div>`:`<div class="tiny">Stapel leer<br>Trumpf: <b style="font-size:20px;${st.trump===1||st.trump===2?'color:#F09595':''}">${DS_[st.trump]}</b></div>`}</div>
      <div class="dktable">${st.table.map((p,i)=>`<div class="pair">${cardH(p.a,`data-t="${i}"`,sel!=null&&p.d==null&&beats(sel,p.a)?'tgt':'')}${p.d!=null?cardH(p.d,'','dfc'):''}</div>`).join('')||'<div class="tiny" style="margin:auto">Tisch ist leer</div>'}</div></div>
     <div class="dkmsg">${st.over?(st.over.durak<0?'🤝 Unentschieden, keiner ist Durak!':st.over.durak===0&&!st.P[0].ai?`🤡 ${esc(st.P[0].name)}, du bist der Durak! Revanche?`:`🤡 ${esc(st.P[st.over.durak].name)} ist der Durak!`):esc(st.msg)}</div>
     <div class="dkbtn">${btn}</div>
     <div class="dkme ${mine?'act':''}"><b>${esc(st.P[v].name)}</b> <span class="tiny">${role(v)}${mine?' · du bist dran':''}</span></div>
     <div class="dkhand">${H(v).map(c=>cardH(c,`data-c="${c}"`,sel===c?'up':'')).join('')}</div>
     <div class="tiny" style="text-align:center">${st.cfg.variant==='perevod'?'Mit Weiterschieben':'Nur Zuwerfen'} · Trumpf ${DS_[st.trump]} · ${zget('durak_win')} Siege · ${zget('durak_lose')}× Durak</div>
     ${st.over?'':'<button class="btn ghost" id="cfg" style="margin-top:6px">⚙️ Neue Partie / Einstellungen</button>'}</div>`;
    z.el.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>{if(!mine){toast('Gerade ist jemand anderes dran …',900);return}human(+x.dataset.c)});
    z.el.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>{if(sel==null||!mine)return;const p=st.table[+x.dataset.t];if(p.d!=null||!beats(sel,p.a)){vib(20);return}doCover(st.def,sel,p);sel=null;st.msg=unbeaten().length?'Weiter verteidigen …':'Alles abgewehrt!';tick()});
    const on=(id,f)=>{const b=z.el.querySelector(id);if(b)b.onclick=f};
    on('#ng',()=>{st=newGame(st.cfg);sel=null;confirmed=-1;tick()});on('#cfg',setup);
    on('#tr',()=>{const c=sel;sel=null;doTransfer(c);tick()});on('#take',()=>{sel=null;doTake();tick()});on('#pass',()=>{st.passes.push(a);sel=null;tick()})};
  /* ---------- Einstellungen ---------- */
  const setup=()=>{const cfg=JSON.parse(JSON.stringify(st&&st.cfg||cfg0()));cfg.seats[0].name=cfg.seats[0].name||me().name;
    const draw=()=>{z.el.innerHTML=`<div class="center" style="justify-content:flex-start;gap:12px;padding-top:6px"><div style="font-size:54px">🎴</div><h1>Durak</h1>
     <div class="tiny">Variante</div><div class="lvp"><button class="pill ${cfg.variant==='perevod'?'on':''}" data-v="perevod">➡️ Mit Weiterschieben</button><button class="pill ${cfg.variant==='podkid'?'on':''}" data-v="podkid">Nur Zuwerfen</button></div>
     <div class="tiny">Spieler</div><div class="lvp"><button class="pill ${cfg.n===2?'on':''}" data-n="2">2 Spieler</button><button class="pill ${cfg.n===3?'on':''}" data-n="3">3 Spieler</button></div>
     <div style="width:100%;max-width:380px">${cfg.seats.slice(0,cfg.n).map((s,i)=>`<div class="row" style="margin:6px 0"><button class="pill ${i===0?'':'on'}" data-s="${i}" style="width:96px">${i===0?'👤 Du':s.ai?'🤖 KI':'👤 Mensch'}</button><input class="txt" data-nm="${i}" value="${esc(s.name)}" maxlength="14" style="padding:10px;font-size:16px"></div>`).join('')}</div>
     <p class="tiny" style="max-width:360px">${cfg.variant==='perevod'?'Weiterschieben: Wirst du angegriffen und hast eine Karte mit demselben Wert, legst du sie dazu und schiebst den Angriff zum nächsten Spieler weiter. Geht nur, solange noch nichts geschlagen ist und der Nächste genug Karten hat.':'Klassisch: Angreifer und Mitspieler dürfen Karten mit Werten zuwerfen, die schon auf dem Tisch liegen.'} Mehrere Menschen spielen abwechselnd an diesem Handy.</p>
     <button class="btn pink" id="go">Austeilen 🃏</button></div>`;
     z.el.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{cfg.variant=b.dataset.v;draw()});
     z.el.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{cfg.n=+b.dataset.n;draw()});
     z.el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const i=+b.dataset.s;if(!i)return;const s=cfg.seats[i];s.ai=!s.ai;s.name=s.ai?(i===1?'KI Kalle':'KI Karla'):(S.players[i]&&S.players[i].id!==me().id?S.players[i].name:`Spieler ${i+1}`);draw()});
     z.el.querySelectorAll('[data-nm]').forEach(x=>x.oninput=()=>cfg.seats[+x.dataset.nm].name=x.value);
     z.el.querySelector('#go').onclick=()=>{cfg.seats.forEach((s,i)=>s.name=(s.name||'').trim()||(s.ai?'KI':`Spieler ${i+1}`));zst('durakcfg',cfg);st=newGame(cfg);sel=null;confirmed=-1;tick()}};
    draw()};
  if(!st||!st.P||st.over)setup();else tick();
}
ZEN.splice(6,0,{id:'durak',name:'Durak',ic:'🎴',col:'#F7C1C1',cnt:()=>`${zget('durak_win')} Siege · ${zget('durak_lose')}× Durak`,open:zDurak});
