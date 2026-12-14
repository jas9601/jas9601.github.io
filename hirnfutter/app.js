// Hirnfutter – Oberfläche, Abläufe, Ranglisten, Erfolge
'use strict';

/* ---------- Ergebnisse & Statistik ---------- */
const better=(g,a,b)=>g.better==='low'?a<b:a>b;
const lvOf=r=>r.lv??1;
function resOf(pid,gid,since=0,lv){return S.res.filter(r=>r.p===pid&&(!gid||r.g===gid)&&r.t>=since&&r.m!=='r'&&r.m!=='p'&&(lv==null||lvOf(r)===lv))}
function bestOf(pid,gid,since=0,lv){const g=G(gid);let b=null;for(const r of resOf(pid,gid,since,lv))if(b===null||better(g,r.s,b))b=r.s;return b}
function bestHard(pid,gid){const g=G(gid),a=bestOf(pid,gid,0,1),b=bestOf(pid,gid,0,2);if(a===null)return b;if(b===null)return a;return better(g,a,b)?a:b}
function playedDays(pid){return Object.entries(S.act[pid]||{}).filter(([,v])=>v.sec>0).map(([d])=>d)}
function streak(pid){const a=S.act[pid]||{};const has=d=>a[d]&&a[d].sec>0;let t=Date.now(),n=0;if(!has(dkey(t)))t-=DAY;while(has(dkey(t))){n++;t-=DAY}return n}
function dailyGames(d=dkey()){let h=0;for(const ch of d)h=(h*31+ch.charCodeAt(0))>>>0;const ids=GAMES.filter(g=>!g.noDaily&&!g.noReel).map(g=>g.id),out=[];while(out.length<3){h=(h*1103515245+12345)>>>0;const i=ids[(h>>>8)%ids.length];if(!out.includes(i))out.push(i)}return out}
function totals(pid){const a=S.act[pid]||{};let sec=0,tr=0,reels=0,breath=0;for(const d in a){sec+=a[d].sec||0;if((a[d].tr||[]).length>=3)tr++;reels+=a[d].reels||0;breath+=a[d].breath||0}return{sec,tr,reels,breath,days:Object.keys(a).length}}
function brainAge(pid){
  const since=Date.now()-60*DAY,m={reaktion:v=>20+(v-220)/4,zahlen:v=>20+(9-v)*8,schulte:v=>20+(v-18)*1.5,rechnen:v=>20+(30-v)*1.5,stroop:v=>20+(32-v)*1.5,zeit:v=>20+(v-80)/12};
  const ages=[];for(const k in m){const b=bestOf(pid,k,since,1);if(b!==null)ages.push(Math.min(85,Math.max(20,m[k](b))))}
  return ages.length>=3?Math.round(ages.reduce((a,b)=>a+b)/ages.length):null}
function pbCount(pid,since){const best={};let n=0;for(const r of S.res.filter(r=>r.p===pid&&r.m!=='r'&&r.m!=='p').sort((a,b)=>a.t-b.t)){const g=G(r.g);if(!g)continue;const k=r.g+lvOf(r);if(best[k]!==undefined&&better(g,r.s,best[k])&&r.t>=since)n++;if(best[k]===undefined||better(g,r.s,best[k]))best[k]=r.s}return n}
function weekStats(pid){const since=Date.now()-7*DAY,rs=S.res.filter(r=>r.p===pid&&r.t>=since&&r.m!=='p');
  const a=S.act[pid]||{},lk=dkey(since);let sec=0,days=0;for(const d in a)if(d>lk){sec+=a[d].sec||0;if(a[d].sec>0)days++}
  const cnt={};rs.forEach(r=>cnt[r.g]=(cnt[r.g]||0)+1);const fav=Object.entries(cnt).sort((x,y)=>y[1]-x[1])[0];
  const ch=champ(7,1);return{n:rs.length,min:Math.round(sec/60),days,pb:pbCount(pid,since),fav:fav?G(fav[0]):null,champ:ch[0]&&ch[0].v>0?ch[0].p:null}}

/* ---------- Erfolge ---------- */
const hour=t=>new Date(t).getHours();
const BADGES=[
 ['erst','🎈','Erstes Futter','Erstes Spiel gespielt',p=>S.res.some(r=>r.p===p)],
 ['fleiss','🐝','Fleißbiene','50 Spiele gespielt',p=>S.res.filter(r=>r.p===p).length>=50],
 ['hundert','💯','Hirn-Marathon','200 Spiele gespielt',p=>S.res.filter(r=>r.p===p).length>=200],
 ['allround','🎯','Allrounder','Jedes Spiel einmal gespielt',p=>GAMES.every(g=>S.res.some(r=>r.p===p&&r.g===g.id))],
 ['s3','🔥','Warmgelaufen','3 Tage am Stück',p=>streak(p)>=3],
 ['s7','🚀','Läuft bei dir','7 Tage am Stück',p=>streak(p)>=7],
 ['s30','🏆','Unaufhaltsam','30 Tage am Stück',p=>streak(p)>=30],
 ['train','📚','Musterschüler','10× Tagestraining fertig',p=>totals(p).tr>=10],
 ['reels','📱','Reel-Junkie','30 Brain-Reels gewischt',p=>totals(p).reels>=30],
 ['zeit','⏳','Zeitretter','60 Min. statt Scrollen',p=>totals(p).sec>=3600],
 ['zen','🧘','Zen-Meister','10 Atem-Pausen gemacht',p=>totals(p).breath>=10],
 ['jung','🧒','Junges Gemüse','Gehirnalter von 25 oder jünger',p=>(brainAge(p)??99)<=25],
 ['duell','⚔️','Duellant','10 Duelle bestritten',p=>S.res.filter(r=>r.p===p&&r.m==='d').length>=10],
 ['party','🎉','Partylöwe','Party-Modus gespielt',p=>S.stats.party>=1],
 ['blitz','⚡','Blitzfinger','Reaktion unter 250 ms',p=>(bestHard(p,'reaktion')??999)<250],
 ['elefant','🐘','Elefantengedächtnis','8 Ziffern gemerkt',p=>(bestHard(p,'zahlen')??0)>=8],
 ['simon','🎼','Simon-Profi','10 Schritte bei Simon',p=>(bestHard(p,'simon')??0)>=10],
 ['gehoer','🎧','Absolutes Gehör','8 Töne nachgespielt',p=>(bestHard(p,'toene')??0)>=8],
 ['rechen','👑','Rechenkönig','20 Aufgaben im Sprint',p=>(bestHard(p,'rechnen')??0)>=20],
 ['adler','🦅','Adlerauge','Zahlenjagd unter 25 s',p=>(bestHard(p,'schulte')??99)<25],
 ['uhr','🕰️','Atomuhr','Innere Uhr unter ±0,15 s',p=>(bestHard(p,'zeit')??9e9)<150],
 ['hamster','🐹','Hamster-Schreck','250 Punkte beim Hamster',p=>(bestHard(p,'hamster')??0)>=250],
 ['stroop','🌈','Farbenblind? Nö!','25 Punkte Farb-Chaos',p=>(bestHard(p,'stroop')??0)>=25],
 ['memory','🧠','Fotogedächtnis','700 Punkte Memory',p=>(bestHard(p,'memory')??0)>=700],
 ['einkauf','🧺','Ohne Zettel einkaufen','9 Treffer beim Einkaufszettel',p=>(bestHard(p,'einkauf')??0)>=9],
 ['tippen','⌨️','Tastenkönig','250 Zeichen pro Minute',p=>(bestHard(p,'tippen')??0)>=250],
 ['muster','🔮','Musterknabe','15 Muster erkannt',p=>(bestHard(p,'muster')??0)>=15],
 ['woerter','🔤','Wortakrobat','12 Wörter entwirrt',p=>(bestHard(p,'woerter')??0)>=12],
 ['fehler','🔍','Lupenblick','Fehlerbild unter 25 s',p=>(bestHard(p,'fehler')??99)<25],
 ['genie','🧩','Genie','IQ-Schätzer 130 oder mehr',p=>(bestHard(p,'iq')??0)>=130],
 ['quiz','🤓','Besserwisser','1000 Punkte Allgemeinwissen',p=>(bestHard(p,'quiz')??0)>=1000],
 ['flaggen','🗺️','Weltenbummler','1500 Punkte Flaggen-Quiz',p=>(bestHard(p,'flaggen')??0)>=1500],
 ['heute','📅','Zeitreisender','800 Punkte bei „Was geschah heute?“',p=>(bestHard(p,'heute')??0)>=800],
 ['schaetzen','🧮','Schätzmeister','400 Punkte im Schätz-Duell',p=>(bestHard(p,'schaetzen')??0)>=400],
 ['idiot','🎓','Kein Idiot','8/8 beim Idiotentest',p=>(bestHard(p,'idiot')??0)>=8],
 ['xmas','🎄','Weihnachtself','An 5 Dezembertagen gespielt',p=>playedDays(p).filter(d=>d.slice(5,7)==='12').length>=5],
 ['g2048','🔢','2048 geknackt','Die 2048-Kachel erreicht (Zen)',p=>zget('max2048')>=2048],
 ['flatter','🐦','Flatterkönig','20 Lücken bei der Flatter-Birne',p=>(bestHard(p,'flatter')??0)>=20],
 ['sprint','🏃','Dauerläufer','30 Sprünge beim Endlos-Sprinter',p=>(bestHard(p,'sprinter')??0)>=30],
 ['farbe','🎡','Farbdreher','25 Bälle beim Farbschalter',p=>(bestHard(p,'farbe')??0)>=25],
 ['blasenp','🎈','Regel-Akrobat','50 richtige Blasen beim Blasen-Platzer',p=>(bestHard(p,'blasen')??0)>=50],
 ['marathon','♾️','Marathon-Läufer','15 Quizfragen am Stück',p=>(bestHard(p,'marathon')??0)>=15],
 ['hilo','⬆️','Bauchgefühl','10× Höher oder tiefer am Stück',p=>(bestHard(p,'hilo')??0)>=10],
 ['blockp','🧱','Baumeister','1000 Punkte im Block-Puzzle',p=>(bestHard(p,'block')??0)>=1000],
 ['plopp','🫧','Ploppmeister','1.000 Blasen in der Blasenfolie geploppt',p=>zget('bubbles')>=1000],
 ['daumen','🌻','Grüner Daumen','10 Pflanzen im Mini-Garten geerntet',p=>zget('harvest')>=10],
 ['sudoku','🧮','Sudoku-Fan','10 Mini-Sudokus gelöst',p=>zget('sudoku')>=10],
 ['solit','🃏','Patience-Profi','Eine Patience gewonnen',p=>zget('solitaire')>=1],
 ['maler','🖼️','Kleiner Picasso','Alle 10 Bilder ausgemalt',p=>zget('paint')>=10],
 ['zenall','🛋️','Tiefenentspannt','Jedes Zen-Spiel ausprobiert',p=>ZEN.every(z=>zget('o_'+z.id))],
 ['kreuz','✏️','Rätselfuchs','5 Kreuzworträtsel gelöst',p=>zget('kreuz')>=5],
 ['durak','🎴','Kein Durak','Eine Partie Durak gegen die KI gewonnen',p=>zget('durak_win')>=1],
 ['durak10','👑','Durak-Zar','10 Partien Durak gewonnen',p=>zget('durak_win')>=10],
 ['mines','💣','Minenräumer','10 Minesweeper-Felder geräumt',p=>zget('mines')>=10],
 ['nono','🔲','Pixel-Detektiv','10 Nonogramme gelöst',p=>zget('nono')>=10],
 ['code','🔐','Codeknacker','10 Farbcodes geknackt',p=>zget('code')>=10],
 ['c4','🔴','Vier-gewinnt-Held','5× gegen die KI gewonnen',p=>zget('c4_win')>=5],
 ['ziel','🎯','Scharfschütze','Ziel-Klicker unter 500 ms',p=>(bestHard(p,'ziel')??9e9)<500],
 ['batak','🔆','F1-Reflexe','40 Treffer an der Licht-Wand',p=>(bestHard(p,'batak')??0)>=40],
 ['snake','🐍','Schlangenbeschwörer','30 Äpfel bei Snake',p=>(bestHard(p,'snake')??0)>=30],
 ['schweden','🇸🇪','Schwedenfan','5 Schwedenrätsel gelöst',p=>zget('schweden')>=5],
 ['eule','🦉','Nachteule','Zwischen 0 und 4 Uhr gespielt',p=>S.res.some(r=>r.p===p&&hour(r.t)<4),1],
 ['hahn','🐓','Frühaufsteher','Vor 6 Uhr morgens gespielt',p=>S.res.some(r=>r.p===p&&hour(r.t)>=4&&hour(r.t)<6),1],
 ['pech','🐦','Pechvogel','Ein Spiel mit 0 Punkten beendet',p=>S.res.some(r=>r.p===p&&r.s===0&&G(r.g)&&G(r.g).better==='high'),1],
 ['satt','🍔','Nimmersatt','20 Spiele an einem Tag',p=>{const c={};return S.res.some(r=>r.p===p&&(c[dkey(r.t)]=(c[dkey(r.t)]||0)+1)>=20)},1],
 ['einstein','👨‍🔬','Einstein-Modus','10 Spiele auf Einstein-Stufe',p=>S.res.filter(r=>r.p===p&&r.lv===2).length>=10,1],
 ['kartoffel','🥔','Kartoffel-Power','Auf Kartoffel-Stufe gespielt',p=>S.res.some(r=>r.p===p&&r.lv===0),1],
 ['grusel','🎃','Gruselfan','An Halloween gespielt',p=>playedDays(p).some(d=>d.slice(5)==='10-31'),1],
 ['hase','🐰','Osterhase','Am Ostersonntag gespielt',p=>playedDays(p).some(d=>{const e=easter(+d.slice(0,4));return d===dkey(e)}),1],
 ['knall','🎆','Silvesterknaller','An Silvester oder Neujahr gespielt',p=>playedDays(p).some(d=>d.slice(5)==='12-31'||d.slice(5)==='01-01'),1]
];
const badgeSet=p=>new Set(BADGES.filter(b=>{try{return b[4](p)}catch(e){return false}}).map(b=>b[0]));

const LOB=['Ehrenmann/Ehrenfrau-Leistung! 💪','Läuft bei dir! 🚀','Gönn dir! 🎉','Dein Hirn hat heute Protein gefrühstückt. 🥩','Alter Schwede, neuer Rekord! 🇸🇪','Einstein schaut neidisch aus der Wolke. ☁️'];
const MID=['Solide. Da kann man nicht meckern. 👍','Nicht schlecht, Herr Specht. 🐦','Ganz okay, Brudi. 😎','Läuft … zumindest ein bisschen. 🚶','Mittelfeld ist auch ein Feld. 🌾'];
const FRECH=['Hast du heute schon Kaffee gehabt? ☕','Das Hirn ist wohl noch im Energiesparmodus. 🔋','Ich bin nicht sauer, nur enttäuscht. 😐','Da geht noch was, Kartoffel! 🥔','Bruder, muss das sein? 😅','Hmm. Insta hätte dich auch nicht schlauer gemacht. 📱'];

function record(gid,s,mode,secs,lv){
  const p=me(),g=G(gid);
  const a=act(p.id);a.sec+=Math.round(secs);
  if(mode==='p'){save();return{pb:false,prevBest:null,neu:[]}}
  zenData();S.garden.water++;
  const before=badgeSet(p.id),prevBest=bestOf(p.id,gid,0,lv);
  const prev=resOf(p.id,gid,0,lv).slice(-20),prevAvg=prev.length>=2?prev.reduce((x,r)=>x+r.s,0)/prev.length:null;
  S.res.push({p:p.id,g:gid,s,t:Date.now(),m:mode,lv});
  if(mode==='r')a.reels++;if(mode==='t'&&!a.tr.includes(gid))a.tr.push(gid);
  save();
  const neu=[...badgeSet(p.id)].filter(x=>!before.has(x));
  return{pb:mode!=='r'&&prevBest!==null&&better(g,s,prevBest),prevBest,prevAvg,neu};
}
function vsAvg(g,s,avg){if(avg==null||avg===0)return'';const d=g.better==='low'?(avg-s)/avg:(s-avg)/avg,pc=Math.round(Math.abs(d)*100);
  if(pc<3)return'<div class="avg">➖ Genau dein Durchschnitt</div>';
  return d>0?`<div class="avg up">📈 ${pc} % besser als dein Schnitt</div>`:`<div class="avg down">📉 ${pc} % schlechter als dein Schnitt</div>`}
function verdict(g,s,pb,prev){
  if(pb)return pick(LOB);
  if(prev===null)return 'Erster Eintrag auf dieser Stufe. Ab jetzt wird verglichen! 📊';
  const r=g.better==='low'?prev/Math.max(s,1e-9):s/Math.max(prev,1e-9);
  return r>.85?pick(MID):pick(FRECH);
}
const badgePills=neu=>neu.map(id=>{const b=BADGES.find(x=>x[0]===id);return`<div class="pill on">${b[1]} Erfolg: ${b[2]}</div>`}).join('');

/* ---------- Overlay ---------- */
const ov=$('#ov'),ga=$('#ga');
function openOv(title){if(typeof ensureGuard==='function')ensureGuard();ov.classList.add('on');$('#gt').textContent=title;$('#gi').hidden=true;ga.innerHTML='';ga.ontouchstart=ga.ontouchend=null;document.body.style.overflow='hidden'}
function closeOv(){killRun();ov.classList.remove('on');ga.innerHTML='';document.body.style.overflow='';if(DUEL_BACK){S.cur=DUEL_BACK;DUEL_BACK=null;save()}render()}
$('#gx').onclick=closeOv;
let DUEL_BACK=null;
const lvPills=(cur,attr='data-lv')=>`<div class="lvp">${LV.map((l,i)=>`<button class="pill ${cur===i?'on':''}" ${attr}="${i}">${l[0]} ${l[1]}</button>`).join('')}</div>`;

/* ---------- Spielablauf ---------- */
function intro(gid,mode,next){
  const g=G(gid),p=me(),lv=mode==='t'?p.lv:p.lv;const b=bestOf(p.id,gid,0,lv);
  openOv(`${g.ic} ${g.name}`);
  ga.innerHTML=`<div class="center"><div style="font-size:64px">${g.ic}</div><h1>${g.name}</h1><div class="small" style="background:${g.col};color:#1a1530;border-radius:99px;padding:4px 12px;font-weight:700">trainiert: ${g.trains}</div>
  <p class="muted" style="max-width:360px;margin:4px 0">${g.how}</p>${lvPills(lv)}
  <div class="row" style="gap:6px"><div class="av" style="background:${p.col}">${p.av}</div><b>${esc(p.name)}</b><span class="muted small">· Bestwert: ${b===null?'noch keiner':g.fmt(b)}</span></div></div>
  ${mode==='t'?`<div class="tiny" style="text-align:center;margin-bottom:8px">Tagestraining ${next.i+1}/3</div>`:''}
  <button class="btn pink" id="go" style="margin-bottom:8px">Los geht's!</button>${mode!=='t'&&!solo()?'<button class="btn ghost" id="sw">Spieler wechseln</button>':''}`;
  ga.querySelectorAll('[data-lv]').forEach(x=>x.onclick=()=>{p.lv=+x.dataset.lv;save();intro(gid,mode,next)});
  $('#go').onclick=()=>play(gid,mode,next);
  if($('#sw'))$('#sw').onclick=()=>pickPlayer(()=>intro(gid,mode,next));
}
async function play(gid,mode,next={}){
  const g=G(gid),run=newRun();run.scored=true;const lv=mode==='r'||mode==='p'?1:(next.lv??me().lv);
  openOv(`${g.ic} ${g.name}${mode!=='r'&&mode!=='p'?' '+LV[lv][0]:''}`);
  const ctx=mkCtx(run,ga,mode,lv,next.seed!=null);
  if(mode!=='r'){for(const n of ['3','2','1']){ga.innerHTML=`<div class="center"><div class="huge pop">${n}</div></div>`;beep(520,.08);await ctx.wait(550)}}
  if(!run.alive)return;
  ga.innerHTML='';useSeed(next.seed);
  let r;try{r=await g.run(ctx)}catch(e){console.error(e);useSeed(null);if(run.alive){toast('Upps, da ist was schiefgelaufen 🙈');closeOv()}return}
  useSeed(null);
  if(!run.alive)return;
  const secs=(performance.now()-run.t0)/1e3;killRun();
  const info=record(gid,r.s,mode,secs,lv);
  if(next.done)return next.done(r.s,info);
  result(g,r.s,info,mode,next,lv);
}
function rankLine(g,lv){
  const rows=S.players.map(p=>({p,b:bestOf(p.id,g.id,0,lv)})).filter(x=>x.b!==null).sort((a,b)=>better(g,a.b,b.b)?-1:better(g,b.b,a.b)?1:0);
  if(rows.length<2)return'';
  return `<div class="card" style="width:100%;max-width:360px;margin:0;text-align:left"><div class="tiny" style="margin-bottom:4px">Familien-Bestenliste ${LV[lv][0]}</div>`+rows.slice(0,5).map((x,i)=>`<div class="row" style="padding:3px 0"><span style="width:22px">${['🥇','🥈','🥉'][i]||i+1+'.'}</span><span>${x.p.av}</span><span class="sp">${esc(x.p.name)}</span><b>${g.fmt(x.b)}</b></div>`).join('')+'</div>';
}
function result(g,s,info,mode,next,lv){
  const p=me();
  if(info.pb||info.neu.length)confetti(season()===SEASONS.silvester?160:70);
  ga.innerHTML=`<div class="center res">${info.pb?'<div class="pill on">🏅 Neuer persönlicher Rekord!</div>':''}
  <div class="muted">${p.av} ${esc(p.name)} · ${LV[lv][0]} ${LV[lv][1]}</div><div class="sc">${g.fmt(s)}</div>
  ${vsAvg(g,s,info.prevAvg)}${info.prevBest!==null&&!info.pb?`<div class="tiny">Dein Bestwert: ${g.fmt(info.prevBest)}</div>`:''}
  <div class="spruch">${verdict(g,s,info.pb,info.prevBest)}</div>${badgePills(info.neu)}${rankLine(g,lv)}</div>
  <div class="btns" style="margin-top:8px">${mode==='t'?`<button class="btn pink" id="nx">${next.i<2?'Weiter zu Spiel '+(next.i+2)+'/3':'Training abschließen 🔥'}</button>`:
  `<button class="btn pink" id="again">Nochmal</button>${next.quick?'<button class="btn ghost" id="qnext">🎲 Was anderes</button>':''}${solo()?'':'<button class="btn ghost" id="other">👥 Nächste:r Spieler:in</button>'}`}</div>`;
  if(mode==='t')$('#nx').onclick=()=>next.go();
  else{$('#again').onclick=()=>play(g.id,mode,next);if($('#qnext'))$('#qnext').onclick=()=>quickPlay(g.id);if($('#other'))$('#other').onclick=()=>pickPlayer(()=>intro(g.id,mode,next),true)}
}

/* ---------- Schnellstart ---------- */
const solo=()=>S.players.length<2;
function quickPlay(avoid){
  const p=me(),pool=GAMES.filter(g=>!g.noReel&&g.id!==avoid);
  const lastT=id=>{let t=0;for(const r of S.res)if(r.p===p.id&&r.g===id&&r.t>t)t=r.t;return t};
  const cand=pool.slice().sort((a,b)=>lastT(a.id)-lastT(b.id)).slice(0,Math.max(4,Math.ceil(pool.length/2)));
  const g=pick(cand);toast(`🎲 ${g.ic} ${g.name}`,1400);play(g.id,'n',{quick:true});
}

/* ---------- Tagestraining ---------- */
function startTraining(){
  const p=me(),ids=dailyGames(),a=act(p.id);
  if(!ids.filter(i=>!a.tr.includes(i)).length){toast('Heute schon erledigt! Morgen gibt es neues Futter 🍽️');return}
  const step=()=>{const a2=act(me().id);const rest=ids.filter(i=>!a2.tr.includes(i));if(!rest.length){finishTraining();return}intro(rest[0],'t',{i:ids.indexOf(rest[0]),go:step})};
  step();
}
function finishTraining(){
  const p=me(),st=streak(p.id);confetti(120);beep(660,.1);setTimeout(()=>beep(880,.1),120);setTimeout(()=>beep(1100,.2),240);
  openOv('Tagestraining');
  ga.innerHTML=`<div class="center"><div style="font-size:80px">🔥</div><h1>Training erledigt!</h1><div class="big" style="font-size:44px">${st} ${st===1?'Tag':'Tage'}</div><div class="muted">am Stück. ${st>=7?'Läuft bei dir! 🚀':st>=3?'Weiter so, nicht nachlassen!':'Morgen wieder? Der Streak will gefüttert werden.'}</div></div><button class="btn pink" id="ok">Feierabend 😎</button>`;
  $('#ok').onclick=closeOv;
}

/* ---------- Brain-Reels ---------- */
function swipeUp(fn){let y0=null;ga.ontouchstart=e=>{y0=e.touches[0].clientY};ga.ontouchend=e=>{if(y0!==null&&y0-e.changedTouches[0].clientY>70){ga.ontouchstart=ga.ontouchend=null;fn()}y0=null}}
function startReels(){
  let last=null,count=0,facts=0;const pool=GAMES.filter(g=>!g.noReel);
  const one=()=>{
    if(count>0&&count%4===0&&facts<count/4){facts++;openOv('📱 Schon gewusst?');
      ga.innerHTML=`<div class="center">${factCard()}</div><button class="btn pink" id="nr" style="margin-bottom:26px">⬆ Weiter</button><div class="reelhint">oder nach oben wischen</div>`;
      const after=()=>{ga.ontouchstart=ga.ontouchend=null;one()};bindFact(ga,after);$('#nr').onclick=()=>{W.nextFact(null);after()};swipeUp(()=>{W.nextFact(null);one()});return}
    let gid;do gid=pick(pool).id;while(gid===last);last=gid;const g=G(gid);
    openOv(`📱 Reel ${count+1} · ${g.ic} ${g.name}`);
    ga.innerHTML=`<div class="center" style="background:${g.col};color:#1a1530;border-radius:24px;padding:20px"><div style="font-size:80px">${g.ic}</div><h1>${g.name}</h1><p style="max-width:330px">${g.how}</p><div class="small"><b>Tippen zum Starten</b></div></div>`;
    ga.firstChild.onclick=()=>play(gid,'r',{done:(s,info)=>{count++;openOv(`📱 Reel ${count} · ${g.ic} ${g.name}`);
      ga.innerHTML=`<div class="center"><div style="font-size:60px">${g.ic}</div><div class="res"><div class="sc">${g.fmt(s)}</div></div><div class="spruch">${pick(s>0?[...LOB,...MID]:FRECH)}</div>${badgePills(info.neu)}
      <div class="tiny">${count} ${count===1?'Reel':'Reels'} in dieser Runde</div></div><button class="btn pink" id="nr" style="margin-bottom:26px">⬆ Nächstes Reel</button><div class="reelhint">oder nach oben wischen</div>`;
      if(info.neu.length)confetti();$('#nr').onclick=one;swipeUp(one)}})};
  one();
}

/* ---------- Atem-Pause ---------- */
async function startBreath(){
  const run=newRun();openOv('🌬️ Atem-Pause');const c=mkCtx(run,ga,'n',1);
  ga.innerHTML='<div class="center"><div class="breath" id="bc"></div><h1 id="bt">Mach es dir bequem</h1><div class="muted" id="bs">4 Atemzüge, etwa eine Minute</div></div>';
  const bc=$('#bc'),bt=$('#bt'),bs=$('#bs');await c.wait(2500);
  const ph=[['Einatmen …',4,1.6],['Halten …',4,1.6],['Ausatmen …',6,.7]];
  for(let i=0;i<4;i++){for(const [t,s,sc] of ph){if(!run.alive)return;bt.textContent=t;bs.textContent=`Atemzug ${i+1}/4`;bc.style.transition=`transform ${s}s ease-in-out`;bc.style.transform=`scale(${sc})`;
    await c.countdown(s,l=>{bs.textContent=`Atemzug ${i+1}/4 · ${Math.ceil(l)}`})}}
  if(!run.alive)return;
  const a=act(me().id);a.sec+=Math.round((performance.now()-run.t0)/1e3);a.breath=(a.breath||0)+1;save();killRun();
  const neu=[...badgeSet(me().id)];
  ga.innerHTML=`<div class="center"><div style="font-size:70px">😌</div><h1>Schön durchgeatmet!</h1><p class="muted">Ein Hirn mit Sauerstoff denkt besser. Und Insta hat dich in dieser Minute auch nicht vermisst.</p>${neu.includes('zen')&&totals(me().id).breath===10?badgePills(['zen']):''}</div><button class="btn pink" id="ok">Weiter geht's</button>`;
  $('#ok').onclick=closeOv;
}

/* ---------- Duell ---------- */
function startDuel(){
  if(S.players.length<2){toast('Fürs Duell braucht ihr mindestens 2 Spieler:innen 😉');editPlayer(null,startDuel);return}
  let A=me().id,B=S.players.find(p=>p.id!==A).id,gsel='mix3',lv=1;
  const draw=()=>{s.querySelector('.sheet').innerHTML=`<h2 style="margin-top:0">⚔️ Duell</h2><p class="small muted">Beide bekommen exakt dieselben Aufgaben: dieselben Zahlen, Fragen und Hamster. Fairer geht's nicht.</p>
   <div class="tiny">Wer gegen wen?</div><div class="pills" style="margin-top:6px">${S.players.map(p=>`<button class="pill ${p.id===A?'on':''}" data-a="${p.id}">${p.av} ${esc(p.name)}</button>`).join('')}</div>
   <div class="center" style="flex:none;font-weight:800">gegen</div><div class="pills">${S.players.map(p=>`<button class="pill ${p.id===B?'on':''}" data-b="${p.id}">${p.av} ${esc(p.name)}</button>`).join('')}</div>
   <div class="tiny">Welches Spiel?</div><div class="pills" style="flex-wrap:wrap;overflow:visible;margin-top:6px"><button class="pill ${gsel==='mix3'?'on':''}" data-g="mix3">🎲 3 Zufallsspiele</button>${GAMES.filter(g=>g.id!=='iq').map(g=>`<button class="pill ${gsel===g.id?'on':''}" data-g="${g.id}">${g.ic} ${g.name}</button>`).join('')}</div>
   <div class="tiny">Stufe</div>${lvPills(lv)}<div class="btns"><button class="btn pink" id="dgo">Duell starten ⚔️</button></div>`;
   const sh=s.querySelector('.sheet');
   sh.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{A=b.dataset.a;if(A===B)B=S.players.find(p=>p.id!==A).id;draw()});
   sh.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{B=b.dataset.b;if(A===B)A=S.players.find(p=>p.id!==B).id;draw()});
   sh.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{gsel=b.dataset.g;draw()});
   sh.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{lv=+b.dataset.lv;draw()});
   sh.querySelector('#dgo').onclick=()=>{s.remove();const pool=GAMES.filter(g=>!g.noReel&&g.id!=='iq').map(g=>g.id);runDuel(A,B,gsel==='mix3'?shuffle(pool).slice(0,3):[gsel],lv)}};
  const s=sheet('');draw();
}
function runDuel(A,B,games,lv){
  DUEL_BACK=DUEL_BACK||S.cur;const wins={[A]:0,[B]:0};let gi=0;
  const pa=pById(A),pb=pById(B);
  const handover=(p,o,g,go)=>{openOv('⚔️ Duell');ga.innerHTML=`<div class="center"><div class="tiny">Spiel ${gi+1}/${games.length} · ${g.ic} ${g.name} · ${LV[lv][0]}</div><div class="av" style="background:${p.col};width:90px;height:90px;font-size:56px">${p.av}</div><h1>${esc(p.name)} ist dran!</h1><p class="muted">${esc(o.name)}, bitte wegschauen 🙈</p></div><button class="btn pink" id="rd">Bereit!</button>`;$('#rd').onclick=go};
  const round=()=>{const g=G(games[gi]),seed=Math.floor(REAL_RANDOM()*1e9),sc={};
    handover(pa,pb,g,()=>{S.cur=A;play(g.id,'d',{seed,lv,done:s=>{sc[A]=s;
      handover(pb,pa,g,()=>{S.cur=B;play(g.id,'d',{seed,lv,done:s2=>{sc[B]=s2;
        const w=better(g,sc[A],sc[B])?A:better(g,sc[B],sc[A])?B:null;if(w)wins[w]++;gi++;
        const last=gi>=games.length,champ=wins[A]>wins[B]?pa:wins[B]>wins[A]?pb:null;
        if(last&&champ||w)confetti(last?140:50);
        openOv('⚔️ Duell');
        ga.innerHTML=`<div class="center"><div class="tiny">${g.ic} ${g.name}</div><div class="duel">${[pa,pb].map(p=>`<div class="${w===p.id?'win':''}"><div style="font-size:44px">${p.av}</div><b>${esc(p.name)}</b><div class="sc" style="font-size:28px">${g.fmt(sc[p.id])}</div>${w===p.id?'<div>🏆</div>':''}</div>`).join('')}</div>
        <div class="spruch">${w?esc(pById(w).name)+' holt sich die Runde! '+pick(['💪','🔥','😎','🚀']):'Unentschieden! Gleich stark oder gleich schwach? 🤝'}</div>
        ${games.length>1?`<div class="big" style="font-size:36px">${wins[A]} : ${wins[B]}</div>`:''}
        ${last?`<h1>${champ?'🏆 '+esc(champ.name)+' gewinnt das Duell!':'🤝 Unentschieden!'}</h1>`:''}</div>
        <div class="btns">${last?'<button class="btn pink" id="rev">🔁 Revanche</button><button class="btn ghost" id="end">Fertig</button>':'<button class="btn pink" id="nx">Nächstes Spiel ➡</button>'}</div>`;
        if(last){$('#rev').onclick=()=>{const pool=GAMES.filter(x=>!x.noReel&&x.id!=='iq').map(x=>x.id);runDuel(A,B,games.length>1?shuffle(pool).slice(0,3):games,lv)};$('#end').onclick=closeOv}else $('#nx').onclick=round}})})}})})};
  round();
}

/* ---------- Party-Modus ---------- */
const TEAMEMO=['🦊','🐼','🐸','🦁','🐙','🦄','🐧','🐯'];
function startParty(){
  let teams=[{n:'Team Fuchs',e:'🦊'},{n:'Team Panda',e:'🐼'}],rounds=5;
  const s=sheet('');
  const draw=()=>{const sh=s.querySelector('.sheet');sh.innerHTML=`<h2 style="margin-top:0">🎉 Party-Modus</h2><p class="small muted">Für den Spieleabend: Jede Runde kommt ein Zufallsspiel, alle Teams spielen exakt dieselbe Aufgabe. Das Handy wird reihum weitergegeben.</p>
   ${teams.map((t,i)=>`<div class="row" style="margin:6px 0"><button class="av" style="background:var(--card2);width:44px;height:44px;font-size:24px" data-e="${i}">${t.e}</button><input class="txt" data-n="${i}" value="${esc(t.n)}" maxlength="18" style="padding:10px;font-size:16px">${teams.length>2?`<button class="pill" data-x="${i}">✕</button>`:''}</div>`).join('')}
   ${teams.length<6?'<button class="btn ghost" id="at" style="margin-top:6px">➕ Team hinzufügen</button>':''}
   <div class="tiny" style="margin-top:12px">Runden</div><div class="lvp">${[3,5,7].map(n=>`<button class="pill ${rounds===n?'on':''}" data-r="${n}">${n}</button>`).join('')}</div>
   <div class="btns"><button class="btn pink" id="pgo">Party starten 🎉</button></div>`;
   sh.querySelectorAll('[data-n]').forEach(x=>x.oninput=()=>teams[+x.dataset.n].n=x.value);
   sh.querySelectorAll('[data-e]').forEach(x=>x.onclick=()=>{const t=teams[+x.dataset.e];t.e=TEAMEMO[(TEAMEMO.indexOf(t.e)+1)%TEAMEMO.length];draw()});
   sh.querySelectorAll('[data-x]').forEach(x=>x.onclick=()=>{teams.splice(+x.dataset.x,1);draw()});
   sh.querySelectorAll('[data-r]').forEach(x=>x.onclick=()=>{rounds=+x.dataset.r;draw()});
   const at=sh.querySelector('#at');if(at)at.onclick=()=>{const e=TEAMEMO.find(x=>!teams.some(t=>t.e===x))||'⭐';teams.push({n:'Team '+(teams.length+1),e});draw()};
   sh.querySelector('#pgo').onclick=()=>{teams.forEach((t,i)=>t.n=t.n.trim()||'Team '+(i+1));s.remove();S.stats.party=(S.stats.party||0)+1;save();runParty(teams.map(t=>({...t,pts:0})),rounds)}};
  draw();
}
function runParty(teams,rounds){
  let r=0,lastG=null;const pool=GAMES.filter(g=>!g.noReel&&!['tippen','idiot'].includes(g.id));
  const table=()=>`<div class="card" style="width:100%;max-width:380px;margin:0">${teams.slice().sort((a,b)=>b.pts-a.pts).map((t,i)=>`<div class="lb"><span class="pl">${['🥇','🥈','🥉'][i]||i+1}</span><span style="font-size:24px">${t.e}</span><b class="sp">${esc(t.n)}</b><span class="sc">${t.pts}</span></div>`).join('')}</div>`;
  const round=()=>{let g;do g=pick(pool);while(g.id===lastG&&pool.length>1);lastG=g.id;const seed=Math.floor(REAL_RANDOM()*1e9),sc=[];let ti=0;
    const turn=()=>{const t=teams[ti];openOv(`🎉 Runde ${r+1}/${rounds}`);
      ga.innerHTML=`<div class="center"><div class="pill">${g.ic} ${g.name}</div><div style="font-size:90px">${t.e}</div><h1>${esc(t.n)} ist dran!</h1><p class="muted" style="max-width:340px">${g.how}</p></div><button class="btn pink" id="rd">📱 Los geht's!</button>`;
      $('#rd').onclick=()=>play(g.id,'p',{seed,done:s=>{sc[ti]=s;ti++;if(ti<teams.length)turn();else roundEnd()}})};
    const roundEnd=()=>{const order=teams.map((t,i)=>i).sort((a,b)=>better(g,sc[a],sc[b])?-1:better(g,sc[b],sc[a])?1:0);
      let rank=0;order.forEach((ti2,k)=>{if(k>0&&(better(g,sc[order[k-1]],sc[ti2])))rank=k;teams[ti2].pts+=Math.max(1,teams.length-rank)});
      r++;const fin=r>=rounds;openOv(fin?'🎉 Siegerehrung':`🎉 Runde ${r}/${rounds}`);
      if(fin){const st=teams.slice().sort((a,b)=>b.pts-a.pts);confetti(180);beep(660,.1);setTimeout(()=>beep(880,.1),130);setTimeout(()=>beep(1320,.3),260);
        ga.innerHTML=`<div class="center"><div class="podium">${[1,0,2].map(i=>st[i]?`<div class="pd p${i}"><div style="font-size:${i===0?54:40}px">${st[i].e}</div><b>${esc(st[i].n)}</b><div class="tiny">${st[i].pts} P.</div><div class="blk">${i+1}</div></div>`:'').join('')}</div><h1>🏆 ${esc(st[0].n)} gewinnt!</h1>${table()}</div><div class="btns"><button class="btn pink" id="again">🔁 Nochmal</button><button class="btn ghost" id="end">Fertig</button></div>`;
        $('#again').onclick=()=>{teams.forEach(t=>t.pts=0);r=0;round()};$('#end').onclick=closeOv;return}
      ga.innerHTML=`<div class="center"><div class="tiny">${g.ic} ${g.name}</div>${order.map((ti2,k)=>`<div class="row"><span>${['🥇','🥈','🥉'][k]||k+1+'.'}</span><span>${teams[ti2].e} ${esc(teams[ti2].n)}</span><b>${g.fmt(sc[ti2])}</b></div>`).join('')}<h2>Zwischenstand</h2>${table()}</div><div class="btns"><button class="btn pink" id="nx">Nächste Runde ➡</button></div>`;
      $('#nx').onclick=round};
    turn()};
  round();
}

/* ---------- Spieler ---------- */
const AVS=['🦊','🐼','🐸','🦁','🐙','🦄','🐧','🐻','🐯','🐨','🦉','🐢','🤖','👽','🧙','🦖'];
const PCOL=['#ED93B1','#FAC775','#5DCAA5','#F0997B','#AFA9EC','#85B7EB','#C0DD97','#F7C1C1'];
function sheet(html){if(typeof ensureGuard==='function')ensureGuard();const bg=document.createElement('div');bg.className='sheetbg';bg.innerHTML=`<div class="sheet">${html}</div>`;bg.onclick=e=>{if(e.target===bg)bg.remove()};document.body.appendChild(bg);return bg}
function pickPlayer(after){
  const s=sheet(`<h2 style="margin-top:0">Wer spielt?</h2>${S.players.map(p=>`<button class="lb" style="width:100%" data-id="${p.id}"><div class="av" style="background:${p.col}">${p.av}</div><b class="sp" style="text-align:left">${esc(p.name)}</b>${p.id===S.cur?'<span class="tiny">aktiv</span>':''}</button>`).join('')}<div class="btns"><button class="btn ghost" id="np">➕ Neue:r Spieler:in</button></div>`);
  s.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{S.cur=b.dataset.id;save();s.remove();render();after&&after()});
  s.querySelector('#np').onclick=()=>{s.remove();editPlayer(null,after)};
}
function editPlayer(p,after){
  let av=p?p.av:pick(AVS);const first=!S.players.length;
  const s=sheet(`<h2 style="margin-top:0">${first?'Willkommen bei Hirnfutter! 🧠⚡':p?'Profil bearbeiten':'Neue:r Spieler:in'}</h2>${first?'<p class="muted">Hirnjogging statt Doomscrolling. Wie heißt du?</p>':''}
  <input class="txt" id="nm" maxlength="16" placeholder="Name" value="${p?esc(p.name):''}"><div class="avs">${AVS.map(a=>`<button data-a="${a}" class="${a===av?'on':''}">${a}</button>`).join('')}</div>
  <div class="btns"><button class="btn pink" id="sv">${p?'Speichern':'Los geht\'s'}</button>${p&&S.players.length>1?'<button class="btn ghost" id="del" style="color:var(--red)">Profil löschen</button>':''}</div>`);
  if(first)s.onclick=null;
  s.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{av=b.dataset.a;s.querySelectorAll('[data-a]').forEach(x=>x.classList.toggle('on',x===b))});
  s.querySelector('#sv').onclick=()=>{const nm=s.querySelector('#nm').value.trim();if(!nm){s.querySelector('#nm').classList.add('shake');toast('Ein Name wäre schön 😉');setTimeout(()=>s.querySelector('#nm').classList.remove('shake'),300);return}
    if(p){p.name=nm;p.av=av}else{const np={id:'p'+Date.now().toString(36)+rnd(999),name:nm,av,col:PCOL[S.players.length%PCOL.length],created:Date.now(),lv:1};S.players.push(np);if(first||!after||after!==startDuel)S.cur=np.id}
    save();s.remove();render();after&&after()};
  const del=s.querySelector('#del');if(del)del.onclick=()=>{if(del.dataset.sure){S.players=S.players.filter(x=>x.id!==p.id);S.res=S.res.filter(r=>r.p!==p.id);delete S.act[p.id];if(S.cur===p.id)S.cur=S.players[0].id;save();s.remove();render()}else{del.dataset.sure=1;del.textContent='Wirklich? Alle Ergebnisse weg! Nochmal tippen'}};
}

/* ---------- Karten: Fun Fact, Wort des Tages, Saison, Wochenrückblick ---------- */
function factCard(){const f=W.fact();
  return `<div class="fact"><div class="row"><b class="sp">🤓 Schon gewusst?</b><span class="tiny">${f.src==='wp'?'aus Wikipedia':'aus dem Vorrat'}</span></div>${f.t?`<div style="font-weight:700;margin-top:6px">${esc(f.t)}</div>`:''}<div class="fx">${esc(f.x)}</div>
  <div class="fb"><button data-fv="up" aria-label="Gefällt mir">👍</button><button data-fv="down" aria-label="Langweilig">👎</button><button data-fv="" aria-label="Nächster Fact">⏭</button>${f.u?`<a href="${esc(f.u)}" target="_blank" rel="noopener">📖</a>`:''}</div></div>`}
function bindFact(root,after){root.querySelectorAll('[data-fv]').forEach(b=>b.onclick=()=>{const v=b.dataset.fv;W.nextFact(v||null);if(v==='down')toast('Notiert, davon zeig ich dir weniger 👌',1500);if(v==='up')toast('Gemerkt 👍',1000);after()})}
function weekCard(p,closable){const w=weekStats(p.id),ba=brainAge(p.id);
  return `<div class="card week">${closable?'<button class="pill" id="wkx" style="float:right">✕</button>':''}<b>📊 Dein Wochenrückblick</b><div class="tiny">die letzten 7 Tage</div>
  <div class="stat" style="margin-top:10px"><div><span class="tiny">Spiele</span><b>${w.n}</b></div><div><span class="tiny">Minuten</span><b>${w.min}</b></div><div><span class="tiny">Aktive Tage</span><b>${w.days}/7</b></div></div>
  <div class="small" style="margin-top:10px;line-height:1.7">🏅 Neue Rekorde: <b>${w.pb}</b><br>❤️ Lieblingsspiel: <b>${w.fav?w.fav.ic+' '+w.fav.name:'—'}</b><br>👴 Gehirnalter: <b>${ba?ba+' Jahre':'noch zu wenig Daten'}</b>${S.players.length>1?`<br>👑 Champion der Woche: <b>${w.champ?w.champ.av+' '+esc(w.champ.name):'—'}</b>`:''}</div>
  <div class="spruch" style="margin-top:10px;max-width:none">${w.n===0?'Diese Woche war dein Hirn im Urlaub. 🏖️ Zeit für etwas Futter!':w.days>=5?'Starke Woche! Läuft bei dir. 🚀':w.n>=10?'Ordentlich gefuttert. Weiter so! 💪':'Ausbaufähig, aber jeder Anfang zählt. 🌱'}</div></div>`}
const weekKey=()=>{const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));return dkey(d)};
function seasonBanner(){const s=season();if(!s)return'';
  return `<div class="season card">${s.snow?'<div class="snow">'+[...Array(14)].map((_,i)=>`<i style="left:${i*7+2}%;animation-duration:${3+i%4}s;animation-delay:-${(i*.37).toFixed(2)}s">❄</i>`).join('')+'</div>':''}<div style="font-size:30px">${s.ic}</div><div><b>${s.name}!</b><div class="small">${s.text}</div></div></div>`}

/* ---------- Bildschirme ---------- */
let TAB='start',LBG='champ',LBP=7,LBL=null;
function render(){
  if(!S.players.length){$('#app').innerHTML='';$('#nav').innerHTML='';editPlayer(null);return}
  const p=me();S.cur=p.id;const s=season();W.extraPool=s?s.q:[];
  $('#nav').innerHTML=[['start','🏠','Start'],['rang',solo()?'📈':'🏆',solo()?'Rekorde':'Rangliste'],['erfolge','🏅','Erfolge'],['mehr','⚙️','Mehr']].map(([k,i,l])=>`<button data-t="${k}" class="${TAB===k?'on':''}"><span>${i}</span>${l}</button>`).join('');
  $('#nav').querySelectorAll('button').forEach(b=>b.onclick=()=>{ensureGuard();TAB=b.dataset.t;render();scrollTo(0,0)});
  const head=`<div class="top"><div class="logo">${TAB!=='start'?'<button class="x" id="bk" aria-label="Zurück">←</button>':''}<img src="icon-192.png" alt=""><h1>Hirnfutter</h1></div><button class="chip" id="who"><div class="av" style="background:${p.col}">${p.av}</div>${esc(p.name)} ▾</button></div>`;
  $('#app').innerHTML=head+({start:vStart,rang:vRang,erfolge:vErfolge,mehr:vMehr}[TAB])(p);
  $('#who').onclick=()=>pickPlayer();
  const bk=$('#bk');if(bk)bk.onclick=()=>{TAB='start';render();scrollTo(0,0)};
  const h={start:bStart,rang:bRang,erfolge:bErfolge,mehr:bMehr}[TAB];h&&h(p);
}
function vStart(p){
  const a=act(p.id),ids=dailyGames(),st=streak(p.id),mins=Math.round(a.sec/60),ba=brainAge(p.id);
  const done=ids.filter(i=>a.tr.includes(i)).length,wd=wordOfDay(),dow=new Date().getDay();
  const showWeek=(dow===0||dow===1)&&S.weekSeen!==weekKey()&&S.res.some(r=>r.p===p.id);
  const groups=[...new Set(GAMES.map(g=>g.grp))];
  return `${seasonBanner()}<button class="quick" id="quick"><span>🎲</span><span><b>Irgendwas spielen</b><small>Sofort los, ohne Menü-Gefummel</small></span></button><div class="stat" style="margin-bottom:12px"><div><span class="tiny">Streak</span><b>🔥 ${st}</b><span class="tiny">${st===1?'Tag':'Tage'}</span></div><div><span class="tiny">Heute statt Scrollen</span><b>${mins} Min.</b></div><div><span class="tiny">Gehirnalter</span><b>${ba?ba:'?'}</b><span class="tiny">${ba?'Jahre':'spiel mehr'}</span></div></div>
  ${showWeek?weekCard(p,true):''}
  <div class="card"><div class="row"><b class="sp">🍽️ Tagestraining</b><span class="tiny">${done}/3 · ${LV[p.lv][0]} ${LV[p.lv][1]}</span></div>
  <div class="train">${ids.map(i=>`<span class="${a.tr.includes(i)?'ok':''}"><b>${a.tr.includes(i)?'✅':G(i).ic}</b>${G(i).name}</span>`).join('')}</div>
  <div class="tiny" style="margin-bottom:10px">${solo()?'Jeden Tag 3 neue Spiele, etwa 5 Minuten.':'Alle spielen heute dieselben 3 Spiele, perfekt zum Vergleichen.'}</div>
  <button class="btn ${done===3?'ghost':'amber'}" id="tr">${done===3?'Erledigt ✅ Morgen gibt\'s Nachschlag':done?'Weitermachen':'Training starten'}</button></div>
  <button class="reelbtn" id="reels"><span class="ic">📱</span><span><b>Brain-Reels</b><span class="small">Wischen wie bei Insta, nur mit Hirn. Zufällige Kurzspiele.</span></span></button>
  ${solo()?'':modesCard()}
  ${factCard()}
  <div class="card wotd"><div class="row"><b class="sp">📖 Wort des Tages</b></div><div style="font-size:24px;font-weight:800;margin:6px 0 2px">${esc(wd[0])}</div><div class="small muted">${esc(wd[1])}</div></div>
  <button class="breathbtn" id="breath">🌬️ <span><b>1 Minute durchatmen</b><br><span class="small">Falls die Langeweile eigentlich Stress ist</span></span></button>
  <h2>🧘 Zum Abschalten</h2><p class="tiny" style="margin-top:-6px">Kein Zeitdruck, kein Game Over. Einfach daddeln, bis der Bus kommt. Dein Stand bleibt gespeichert.</p>
  <div class="grid2">${ZEN.map(z=>`<button class="tile ztile" data-z="${z.id}" style="background:${z.col}"><span class="ic">${z.ic}</span><span><div class="nm">${z.name}</div><div class="pb">${z.cnt()}</div></span></button>`).join('')}</div>
  <div class="row" style="margin:22px 0 4px"><h2 style="margin:0" class="sp">Alle Spiele</h2></div>${lvPills(p.lv,'data-hlv')}
  ${groups.map(gr=>`<div class="tiny" style="margin:14px 0 8px;font-weight:700">${gr}</div><div class="grid2">${GAMES.filter(g=>g.grp===gr).map(g=>{const b=bestOf(p.id,g.id,0,p.lv);return`<button class="tile" data-g="${g.id}" style="background:${g.col}"><span class="ic">${g.ic}</span><span><div class="nm">${g.name}</div><div class="pb">${b===null?'Neu!':'Best: '+g.fmt(b)}</div></span></button>`}).join('')}</div>`).join('')}
  ${solo()?`<h2>👥 Mit anderen spielen</h2><p class="tiny" style="margin-top:-6px">Optional. Leg oben rechts weitere Spieler:innen an, dann wandert das wieder nach oben.</p>${modesCard()}`:''}`;
}
const modesCard=()=>`<div class="grid2" style="margin-bottom:12px"><button class="mode" id="duel" style="background:var(--coral)"><span>⚔️</span><b>Duell</b><small>Gleiche Aufgaben, wer ist besser?</small></button><button class="mode" id="party" style="background:var(--amber)"><span>🎉</span><b>Party-Modus</b><small>Teams für den Spieleabend</small></button></div>`;
function bStart(p){
  $('#tr').onclick=startTraining;$('#reels').onclick=startReels;$('#quick').onclick=()=>quickPlay();$('#duel').onclick=startDuel;$('#party').onclick=startParty;$('#breath').onclick=startBreath;
  bindFact(document,render);
  const wx=$('#wkx');if(wx)wx.onclick=()=>{S.weekSeen=weekKey();save();render()};
  document.querySelectorAll('[data-hlv]').forEach(b=>b.onclick=()=>{p.lv=+b.dataset.hlv;save();render()});
  document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>intro(b.dataset.g,'n',{}));
  document.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{zenData().c['o_'+b.dataset.z]=1;save();openZen(b.dataset.z)});
}
function champ(days,lv){
  const since=Date.now()-days*DAY,pts={};S.players.forEach(p=>pts[p.id]=0);
  GAMES.forEach(g=>{const rows=S.players.map(p=>({id:p.id,b:bestOf(p.id,g.id,since,lv)})).filter(x=>x.b!==null).sort((a,b)=>better(g,a.b,b.b)?-1:1);rows.forEach((x,i)=>pts[x.id]+=Math.max(0,3-i))});
  return S.players.map(p=>({p,v:pts[p.id]})).sort((a,b)=>b.v-a.v);
}
function vRekorde(p){
  const since=Date.now()-LBP*DAY,per=[[7,'Woche'],[30,'Monat'],[365,'Jahr']];
  const rows=GAMES.map(g=>{const rs=resOf(p.id,g.id,since,LBL),all=resOf(p.id,g.id,0,LBL);const b=bestOf(p.id,g.id,since,LBL);
    const avg=rs.length?rs.reduce((x,r)=>x+r.s,0)/rs.length:null;const last=all.length?all[all.length-1]:null;return{g,b,n:rs.length,avg,last}});
  const played=rows.filter(r=>r.n),fresh=rows.filter(r=>!r.n);
  const fmtAvg=(g,v)=>g.fmt(['schulte','fehler'].includes(g.id)?Math.round(v*10)/10:Math.round(v));
  return `<h2 style="margin-top:4px">📈 Deine Rekorde</h2><div class="pills">${per.map(([d,l])=>`<button class="pill ${LBP===d?'on':''}" data-lp="${d}">${l}</button>`).join('')}<span style="width:8px;flex:none"></span>${LV.map((l,i)=>`<button class="pill ${LBL===i?'on':''}" data-ll="${i}">${l[0]} ${l[1]}</button>`).join('')}</div>
  ${played.length?`<div class="card">${played.map(r=>`<div class="lb"><span style="font-size:24px;width:32px;text-align:center">${r.g.ic}</span><span class="sp"><b>${r.g.name}</b><div class="tiny">${r.n}× gespielt · Schnitt ${fmtAvg(r.g,r.avg)}</div></span><span class="sc" style="font-size:16px">🏅 ${r.g.fmt(r.b)}</span></div>`).join('')}</div>`:'<p class="muted">In diesem Zeitraum hast du auf dieser Stufe noch nichts gespielt.</p>'}
  ${fresh.length?`<div class="tiny" style="margin:8px 0">Noch ohne Rekord: ${fresh.map(r=>r.g.ic).join(' ')}</div>`:''}
  <p class="tiny" style="text-align:center">Brain-Reels zählen nicht mit. Unter „Erfolge“ findest du deine Kurven.</p>`;
}
function vRang(p){
  if(LBL==null)LBL=p.lv;
  if(solo())return vRekorde(p);
  const per=[[7,'Woche'],[30,'Monat'],[365,'Jahr']];let body;
  if(LBG==='champ'){const rows=champ(LBP,LBL);const any=rows.some(r=>r.v>0);
    body=`<div class="tiny" style="margin-bottom:6px">Pro Spiel gibt es für Platz 1/2/3 drei, zwei oder einen Punkt.</div>`+(any?rows.map((r,i)=>`<div class="lb"><span class="pl">${i===0&&r.v>0?'👑':i===rows.length-1&&rows.length>2?'🐌':i+1}</span><div class="av" style="background:${r.p.col}">${r.p.av}</div><b class="sp">${esc(r.p.name)}${i===rows.length-1&&rows.length>2?' <span class="tiny">Schlusslicht</span>':''}</b><span class="sc">${r.v}</span></div>`).join(''):'<p class="muted">Noch keine Ergebnisse in diesem Zeitraum. Ran an die Spiele!</p>');}
  else{const g=G(LBG),since=Date.now()-LBP*DAY;const rows=S.players.map(q=>({p:q,b:bestOf(q.id,g.id,since,LBL),n:resOf(q.id,g.id,since,LBL).length})).filter(x=>x.b!==null).sort((a,b)=>better(g,a.b,b.b)?-1:1);
    body=`<div class="tiny" style="margin-bottom:6px">${g.better==='low'?'Weniger ist besser.':'Mehr ist besser.'} Brain-Reels und Party zählen nicht mit.</div>`+(rows.length?rows.map((r,i)=>`<div class="lb"><span class="pl">${['🥇','🥈','🥉'][i]||i+1}</span><div class="av" style="background:${r.p.col}">${r.p.av}</div><span class="sp"><b>${esc(r.p.name)}</b><div class="tiny">${r.n}× gespielt</div></span><span class="sc">${g.fmt(r.b)}</span></div>`).join(''):'<p class="muted">Hier hat noch niemand gespielt.</p>');}
  return `<h2 style="margin-top:4px">🏆 Rangliste</h2><div class="pills"><button class="pill ${LBG==='champ'?'on':''}" data-lg="champ">👑 Champion</button>${GAMES.map(g=>`<button class="pill ${LBG===g.id?'on':''}" data-lg="${g.id}">${g.ic} ${g.name}</button>`).join('')}</div>
  <div class="pills">${per.map(([d,l])=>`<button class="pill ${LBP===d?'on':''}" data-lp="${d}">${l}</button>`).join('')}<span style="width:8px;flex:none"></span>${LV.map((l,i)=>`<button class="pill ${LBL===i?'on':''}" data-ll="${i}">${l[0]}</button>`).join('')}</div><div class="card">${body}</div>
  ${S.players.length<2?'<p class="tiny" style="text-align:center">Tipp: Oben rechts weitere Spieler:innen anlegen, dann wird\'s spannend.</p>':''}`;
}
function bRang(){document.querySelectorAll('[data-lg]').forEach(b=>b.onclick=()=>{LBG=b.dataset.lg;render()});document.querySelectorAll('[data-lp]').forEach(b=>b.onclick=()=>{LBP=+b.dataset.lp;render()});document.querySelectorAll('[data-ll]').forEach(b=>b.onclick=()=>{LBL=+b.dataset.ll;render()});
  const on=document.querySelector('[data-lg].on');on&&on.scrollIntoView({inline:'center',block:'nearest'})}
function spark(g,rs){
  if(rs.length<2)return'<div class="tiny">Ab 2 Spielen gibt\'s hier eine Kurve.</div>';
  const v=rs.map(r=>r.s),mn=Math.min(...v),mx=Math.max(...v),Wd=300,H=46,rg=mx-mn||1;
  const pt=v.map((x,i)=>{const y=g.better==='low'?(x-mn)/rg:(mx-x)/rg;return`${(i/(v.length-1)*Wd).toFixed(1)},${(4+y*(H-8)).toFixed(1)}`}).join(' ');
  return`<svg class="spark" viewBox="0 0 ${Wd} ${H}" preserveAspectRatio="none"><polyline points="${pt}" fill="none" stroke="${g.col}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}
function vErfolge(p){
  const has=badgeSet(p.id),t=totals(p.id),n=S.res.filter(r=>r.p===p.id).length,ba=brainAge(p.id);
  return `<h2 style="margin-top:4px">👴 Gehirnalter</h2><div class="card" style="display:flex;align-items:center;gap:14px"><div style="font-size:46px">${ba==null?'❓':ba<=30?'🧒':ba<=45?'🧑':ba<=60?'🧔':'👴'}</div><div><div class="big" style="font-size:34px;letter-spacing:0">${ba==null?'?':ba+' Jahre'}</div><div class="tiny">${ba==null?'Spiel mindestens 3 von: Reaktions-Ampel, Zahlen-Merker, Zahlenjagd, Kopfrechnen, Farb-Chaos, Innere Uhr (Stufe Normal).':'Berechnet aus deinen Bestwerten der letzten 60 Tage auf Stufe Normal. Rein zum Spaß!'}</div></div></div>
  ${weekCard(p,false)}
  <h2>🏅 Deine Erfolge <span class="tiny">${has.size}/${BADGES.length}</span></h2>
  <div class="stat" style="margin-bottom:12px"><div><span class="tiny">Spiele</span><b>${n}</b></div><div><span class="tiny">Hirnfutter-Zeit</span><b>${Math.round(t.sec/60)} Min.</b></div><div><span class="tiny">Reels</span><b>${t.reels}</b></div></div>
  <div class="grid3">${BADGES.map(b=>{const ok=has.has(b[0]);return ok||!b[5]?`<div class="badge ${ok?'':'off'}"><div class="e">${b[1]}</div><b>${b[2]}</b><small>${b[3]}</small></div>`:`<div class="badge off"><div class="e">❓</div><b>Geheim</b><small>Wird beim Freischalten verraten 🤫</small></div>`}).join('')}</div>
  <h2>📈 Deine Kurven ${LV[p.lv][0]}</h2><p class="tiny" style="margin-top:-6px">Letzte 30 Ergebnisse je Spiel auf deiner aktuellen Stufe. Nach oben heißt besser.</p>
  ${GAMES.map(g=>{const rs=resOf(p.id,g.id,0,p.lv).slice(-30),b=bestOf(p.id,g.id,0,p.lv);return`<div class="card" style="padding:12px 14px"><div class="row"><span>${g.ic}</span><b class="sp">${g.name}</b><span class="tiny">${b===null?'—':'Best: '+g.fmt(b)}</span></div>${spark(g,rs)}</div>`}).join('')}`;
}
function bErfolge(){}
function vMehr(){
  const st=W.status();
  return `<h2 style="margin-top:4px">⚙️ Mehr</h2>
  <div class="card"><div class="tiny">Spieler:innen</div>${S.players.map(x=>`<div class="set"><div class="row"><div class="av" style="background:${x.col}">${x.av}</div><b>${esc(x.name)}</b><span class="tiny">${LV[x.lv][0]}</span></div><button class="pill" data-ed="${x.id}">Bearbeiten</button></div>`).join('')}<div class="btns"><button class="btn ghost" id="add">➕ Hinzufügen</button></div></div>
  <div class="card"><div class="set"><span>🔊 Töne</span><button class="tog ${S.set.snd?'on':''}" data-s="snd"></button></div><div class="set"><span>📳 Vibration</span><button class="tog ${S.set.vib?'on':''}" data-s="vib"></button></div></div>
  <div class="card"><b>🌐 Wissens-Nachschub</b><p class="small muted">Mit Internet holt sich die App selbst neue Quizdaten aus Wikidata, Fun Facts und „Was geschah heute?“ aus Wikipedia. Ohne Netz nimmt sie den Vorrat.</p>
  <div class="small">${st.ds.join('<br>')}<br>🤓 Fun Facts auf Vorrat: ${st.facts}<br>📦 Eingebaute Fragen: ${st.pool}</div>
  <div class="tiny" style="margin-top:6px">${st.busy?'⏳ Lädt gerade …':st.lastOk?'Zuletzt aufgefrischt: '+new Date(st.lastOk).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'}):'Noch nie aufgefrischt'}${st.lastErr?'<br>⚠️ '+esc(st.lastErr):''}</div>
  <div class="btns"><button class="btn ghost" id="wref">🔄 Jetzt auffrischen</button></div></div>
  <div class="card"><b>💾 Sicherung</b><p class="small muted">Alles bleibt nur auf diesem Handy und wird ein Jahr lang aufbewahrt. Ältere Ergebnisse räumt die App automatisch auf. Wenn du Browserdaten löschst oder die App deinstallierst, ist alles weg. Sichere also ab und zu!</p>
  <div class="btns"><button class="btn" id="exp">Als Datei sichern</button><button class="btn ghost" id="imp">Aus Datei laden</button></div><input type="file" id="file" accept=".json,application/json" hidden></div>
  <p class="tiny" style="text-align:center">Hirnfutter ${VERSION} · ${S.res.length} gespeicherte Ergebnisse · ${GAMES.length} Spiele<br>Futter fürs Hirn statt Fast Food fürs Daumenkino 🧠⚡</p>`;
}
function bMehr(){
  document.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>editPlayer(pById(b.dataset.ed)));
  $('#add').onclick=()=>editPlayer(null);
  document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{S.set[b.dataset.s]=!S.set[b.dataset.s];save();render();if(b.dataset.s==='snd')beep(800);if(b.dataset.s==='vib')vib(60)});
  $('#wref').onclick=()=>{toast('Hole frisches Futter … 🍽️');W.refresh(true);setTimeout(render,50)};
  $('#exp').onclick=()=>{try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=`Hirnfutter-Sicherung-${dkey()}.json`;document.body.appendChild(a);a.click();a.remove();toast('Sicherung gespeichert 💾')}catch(e){toast('Speichern ging leider nicht')}};
  $('#imp').onclick=()=>$('#file').click();
  $('#file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!d||!Array.isArray(d.players)||!Array.isArray(d.res))throw 0;S=d;fix();save();toast('Sicherung geladen ✅');render()}catch(err){toast('Das ist keine Hirnfutter-Sicherung 🤔')}e.target.value=''};
}

/* ---------- Zurück-Taste (Android & App) ---------- */
let backT=0;
function guard(){history.pushState({hf:1},'')}
function onBack(){
  const sh=[...document.querySelectorAll('.sheetbg')].pop();
  if(sh&&S.players.length){sh.remove();return guard()}
  if(ov.classList.contains('on')){
    if(RUN&&RUN.alive&&RUN.scored&&Date.now()-backT>2500){backT=Date.now();toast('Nochmal zurück = Spiel abbrechen',2200);return guard()}
    backT=0;closeOv();return guard()}
  if(TAB!=='start'){TAB='start';render();scrollTo(0,0);return guard()}
  // Ganz oben: kein neuer Schutz-Eintrag, damit das nächste Zurück die App schließt. Nach 2,5 s kommt der Schutz wieder.
  backT=Date.now();toast('Nochmal zurück zum Beenden 👋',2200);setTimeout(ensureGuard,2500)}
function ensureGuard(){if(!history.state||!history.state.hf)guard()}
addEventListener('popstate',onBack);
if(!history.state||!history.state.hf){history.replaceState({base:1},'');guard()}

/* ---------- Start ---------- */
W.onUpdate=()=>{if(!ov.classList.contains('on')&&!document.querySelector('.sheetbg')&&(TAB==='start'||TAB==='mehr'))render()};
load();render();
const framed=window.self!==window.top;
if(!framed&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
