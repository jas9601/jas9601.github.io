// Hirnfutter – alle Spiele
// Jedes Spiel: run(c) mit c = {el, lv (0 Kartoffel, 1 Normal, 2 Einstein), reel, wait, tap, countdown, info}
'use strict';
const LV=[['🥔','Kartoffel'],['🙂','Normal'],['🧠','Einstein']];
const COL={pink:'#ED93B1',amber:'#FAC775',teal:'#5DCAA5',coral:'#F0997B',purple:'#AFA9EC',green:'#C0DD97',blue:'#85B7EB',red:'#F7C1C1',sand:'#D3D1C7',lila:'#CECBF6',rose:'#F4C0D1',mint:'#9FE1CB',sky:'#B5D4F4',peach:'#F5C4B3',lime:'#97C459',gold:'#EF9F27'};
const flagOf=iso=>iso.toUpperCase().replace(/./g,ch=>String.fromCodePoint(127397+ch.charCodeAt(0)));

/* ---------- Gemeinsamer Multiple-Choice-Ablauf ---------- */
async function mcRun(c,n,T,getQ,lab){
  let pts=0,ok=0;
  for(let i=0;i<n;i++){const q=getQ(i);if(!q)break;c.info(lab?lab(i):`Frage ${i+1}/${n} · ${pts} P.`);
    c.el.innerHTML=`<div id="qbar"></div><div class="center" style="justify-content:flex-start;padding-top:12px"><div class="pill">${esc(q.cat||'')}</div>${q.qh||`<h1 style="font-size:21px;line-height:1.3">${esc(q.q)}</h1>`}<div class="qopts ${q.big?'big2':''}">${q.opts.map((o,k)=>`<button data-k="${k}">${q.raw?o:esc(o)}</button>`).join('')}</div><div class="tiny" id="ex" style="max-width:380px"></div></div>`;
    const bar=c.el.querySelector('#qbar'),bs=[...c.el.querySelectorAll('.qopts button')];let ans=null;const t0=performance.now();
    bs.forEach(b=>b.onclick=()=>{if(ans===null)ans=+b.dataset.k});
    while(ans===null){const left=T-(performance.now()-t0)/1e3;if(left<=0)break;bar.style.width=(left/T*100)+'%';await c.wait(80)}
    const left=Math.max(0,T-(performance.now()-t0)/1e3);bs.forEach(b=>b.onclick=null);
    bs[q.ai].classList.add('right');
    if(ans===q.ai){ok++;pts+=100+Math.round(left/T*150);good()}else{if(ans!==null)bs[ans].classList.add('wrong');else toast('Zeit um! ⏰',900);bad()}
    const exEl=c.el.querySelector('#ex');if(q.ex)exEl.textContent=q.ex;
    if(q.src&&q.src.tag){exEl.insertAdjacentHTML('beforeend','<div><button class="pill" id="hard" style="margin-top:8px">🙄 Zu speziell, nicht mehr fragen</button></div>');exEl.querySelector('#hard').onclick=e=>{W.tooHard(q.src);e.target.textContent='👍 Gemerkt, kommt seltener';e.target.disabled=true}}
    await c.wait(q.ex||q.src&&q.src.tag?2600:1200)}
  return{pts,ok};
}
const fromW=q=>({cat:q.cat,q:q.q,opts:q.opts,ai:q.opts.indexOf(q.a),ex:q.ex,src:q});

/* ---------- Daten für die neuen Spiele ---------- */
const WORDS=[
 ['HAUS','BAUM','BROT','MILCH','KATZE','HUND','APFEL','BIRNE','TISCH','STUHL','SONNE','REGEN','WOLKE','BLUME','GELD','BUCH','LAMPE','KERZE','NEBEL','PIZZA','NUDEL','VOGEL','FISCH','PFERD','MAUS','ESEL','BIENE','AUTO','BOOT','SCHAF'],
 ['GARTEN','FENSTER','SCHULE','KUCHEN','BANANE','TOMATE','KAFFEE','WINTER','SOMMER','HERBST','KIRCHE','STRAND','GITARRE','TROMMEL','DRACHE','RAKETE','PLANET','ZIRKUS','KAKTUS','KISSEN','SPIEGEL','TEPPICH','KOFFER','LEITER','MANTEL','SOCKEN','BRILLE','HAMSTER','PINGUIN','GIRAFFE','AMEISE','KAROTTE','SALAMI','TUNNEL'],
 ['SCHOKOLADE','REGENBOGEN','SCHNEEMANN','ABENTEUER','FLUGZEUG','ELEFANTEN','KROKODIL','STAUBSAUGER','BIBLIOTHEK','WASSERFALL','FEUERWEHR','GEBURTSTAG','SPAGHETTI','ERDBEERE','KARUSSELL','LEUCHTTURM','DINOSAURIER','ZAUBERER','MARMELADE','KARTOFFEL','SONNENBLUME','ASTRONAUT','TASCHENLAMPE','SCHMETTERLING','HUBSCHRAUBER']
];
const SENT=[
 ['Der Hund bellt laut.','Ich mag Pizza.','Die Sonne scheint.','Heute ist ein guter Tag.','Kaffee macht wach.','Das Hirn hat Hunger.','Mama hat immer recht.','Der Ball ist rund.','Ich bin hellwach.','Tee oder Kaffee?'],
 ['Ein Hamster im Laufrad macht mehr Sport als ich.','Wer zuletzt lacht, hat den Witz nicht verstanden.','Die Katze schläft schon wieder auf der Tastatur.','Morgen fange ich ganz bestimmt mit dem Sport an.','Mein Handy hat mehr Akku als ich Energie.','Im Kühlschrank wohnt nur noch ein einsamer Joghurt.','Ordnung ist das halbe Leben, ich lebe in der anderen Hälfte.','Ich bin nicht faul, ich bin im Energiesparmodus.'],
 ['Zwölf Boxkämpfer jagen Viktor quer über den großen Sylter Deich.','Franz jagt im komplett verwahrlosten Taxi quer durch Bayern.','Wenn Fliegen hinter Fliegen fliegen, fliegen Fliegen Fliegen hinterher.','Fischers Fritz fischt frische Fische, frische Fische fischt Fischers Fritz.','Blaukraut bleibt Blaukraut und Brautkleid bleibt Brautkleid.','Der Cottbuser Postkutscher putzt den Cottbuser Postkutschkasten.']
];
const IDIOT=[
 ['Wie viele Monate haben 28 Tage?','Alle 12','1','2','Keiner'],
 ['Was ist schwerer: 1 kg Federn oder 1 kg Eisen?','Beide gleich','Eisen','Federn','Kommt aufs Wetter an'],
 ['Wie viele Tiere jeder Art nahm Moses mit auf die Arche?','Keine, das war Noah','2','7','1'],
 ['Ein Hahn legt ein Ei auf die Dachspitze. Wohin rollt es?','Nirgendwohin, Hähne legen keine Eier','Nach links','Nach rechts','In die Regenrinne'],
 ['Du überholst beim Laufen den Zweiten. Welcher Platz bist du jetzt?','Zweiter','Erster','Dritter','Kommt drauf an'],
 ['Ein Bauer hat 17 Schafe. Alle bis auf 9 laufen weg. Wie viele bleiben?','9','8','17','0'],
 ['Du nimmst 3 von 5 Äpfeln. Wie viele Äpfel hast du?','3','2','5','8'],
 ['Du bekommst 3 Tabletten, alle 30 Minuten eine. Wie lange reichen sie?','1 Stunde','1,5 Stunden','2 Stunden','30 Minuten'],
 ['Wie viel Erde steckt in einem Loch von 1 × 1 × 1 Meter?','Gar keine','1 Kubikmeter','1 Tonne','Kommt auf den Boden an'],
 ['Ein Elektrozug fährt nach Norden, der Wind weht von Osten. Wohin zieht der Rauch?','Ein E-Zug hat keinen Rauch','Nach Westen','Nach Norden','Nach Süden'],
 ['Welches Wort wird im Duden immer „falsch“ geschrieben?','Falsch','Richtig','Rhythmus','Portemonnaie'],
 ['Wie oft kann man 10 von 100 abziehen?','Einmal, dann ist es 90','10-mal','9-mal','Unendlich oft'],
 ['Wann feiert man in Australien Weihnachten?','Am 25. Dezember','Im Juli','Im Juni','Gar nicht'],
 ['Ein rotes Haus ist aus roten Steinen, ein blaues aus blauen. Woraus ist ein Gewächshaus?','Aus Glas','Aus grünen Steinen','Aus Holz','Aus Pflanzen'],
 ['Lauras Vater hat fünf Töchter: Lala, Lele, Lili und Lolo. Wie heißt die fünfte?','Laura','Lulu','Lila','Lea'],
 ['Darf ein Mann in Deutschland die Schwester seiner Witwe heiraten?','Nein, er ist ja tot','Ja','Nur mit Erlaubnis','Nur in Bayern'],
 ['Was hat eine Kuh vier und ein Mensch zwei?','Beine','Mägen','Augen','Ohren'],
 ['Ein Flugzeug stürzt genau auf der Grenze ab. Wo werden die Überlebenden begraben?','Gar nicht, sie leben ja','Im Heimatland','Auf der Grenze','Im Nachbarland'],
 ['Welche Farbe hat ein weißer Schimmel?','Weiß','Grün','Grau','Schwarz'],
 ['Wie viele Kerzen brennen am dritten Advent?','3','2','4','1']
];
const ANALOG=[['Hund : bellen = Katze : ?','miauen','brüllen','zwitschern','wiehern'],['heiß : kalt = hoch : ?','tief','warm','groß','oben'],['Auge : sehen = Ohr : ?','hören','riechen','schmecken','fühlen'],['Schaf : Herde = Fisch : ?','Schwarm','Rudel','Meute','Nest'],['Maler : Pinsel = Schriftsteller : ?','Stift','Leinwand','Hammer','Mikrofon'],['Kälte : Jacke = Regen : ?','Schirm','Sonne','Wolke','Pfütze'],['Kilo : Gramm = Kilometer : ?','Meter','Liter','Sekunde','Tonne'],['Bäcker : Brot = Imker : ?','Honig','Milch','Käse','Wolle'],['Wasser : Durst = Essen : ?','Hunger','Löffel','Küche','Kalorien'],['Tag : Nacht = Sommer : ?','Winter','Herbst','Sonne','Urlaub']];
const ODD=[[['Apfel','Birne','Kirsche'],'Karotte'],[['Hund','Katze','Hamster'],'Adler'],[['Rot','Blau','Grün'],'Holz'],[['Dreieck','Quadrat','Kreis'],'Würfel'],[['Paris','Berlin','Madrid'],'Europa'],[['Gitarre','Geige','Harfe'],'Trompete'],[['2','4','8'],'7'],[['9','16','25'],'30'],[['Januar','März','Mai'],'Juni'],[['Tulpe','Rose','Nelke'],'Eiche'],[['Messer','Gabel','Löffel'],'Teller'],[['Merkur','Venus','Mars'],'Mond']];
const NUMQ=[['Wie hoch ist der Eiffelturm in Metern (mit Antennen)?',330,'m'],['Wie viele Knochen hat ein erwachsener Mensch?',206,''],['Wie viele Tasten hat ein Klavier?',88,''],['Wie viele Kilometer ist der Mond im Schnitt von der Erde entfernt?',384400,'km'],['Wie viele Liter Blut hat ein erwachsener Mensch ungefähr?',5,'Liter'],['Wie hoch ist die Zugspitze?',2962,'m'],['Wie viele Minuten hat eine Woche?',10080,''],['Wie viele Millionen Kilometer ist die Sonne von der Erde entfernt?',150,'Mio. km'],['Wie tief ist der Marianengraben ungefähr?',11000,'m'],['Wie viele Länder sind Mitglied der EU?',27,''],['Wie viele Stufen hat der Kölner Dom bis zur Aussichtsplattform?',533,''],['Wie lang ist der Rhein ungefähr?',1230,'km']];
const FLAGS0=[['DE','Deutschland'],['FR','Frankreich'],['IT','Italien'],['ES','Spanien'],['PT','Portugal'],['NL','Niederlande'],['BE','Belgien'],['AT','Österreich'],['CH','Schweiz'],['PL','Polen'],['CZ','Tschechien'],['DK','Dänemark'],['SE','Schweden'],['NO','Norwegen'],['FI','Finnland'],['IE','Irland'],['GB','Vereinigtes Königreich'],['GR','Griechenland'],['TR','Türkei'],['UA','Ukraine'],['US','Vereinigte Staaten'],['CA','Kanada'],['MX','Mexiko'],['BR','Brasilien'],['AR','Argentinien'],['CL','Chile'],['PE','Peru'],['CO','Kolumbien'],['JP','Japan'],['CN','China'],['KR','Südkorea'],['IN','Indien'],['TH','Thailand'],['VN','Vietnam'],['AU','Australien'],['NZ','Neuseeland'],['ZA','Südafrika'],['EG','Ägypten'],['NG','Nigeria'],['KE','Kenia'],['MA','Marokko'],['IS','Island'],['HR','Kroatien'],['HU','Ungarn'],['RO','Rumänien'],['JM','Jamaika'],['CU','Kuba'],['IL','Israel'],['SA','Saudi-Arabien'],['ID','Indonesien']];

/* ---------- Die Spiele ---------- */
const GAMES=[
/* ===== Reaktion ===== */
{id:'reaktion',grp:'⚡ Reaktion',name:'Reaktions-Ampel',ic:'🚦',col:COL.green,better:'low',trains:'Reaktionsgeschwindigkeit',
 how:'Warte, bis das Feld grün wird, und tippe dann so schnell du kannst. Wer zu früh tippt, wird ausgelacht. Auf Einstein-Stufe kommen blaue Fallen: die nicht antippen!',
 fmt:s=>de(s)+' ms',
 async run(c){const n=c.reel?3:5,ts=[];
  c.el.innerHTML='<div class="pad" id="pad"></div>';const pad=c.el.querySelector('#pad');
  while(ts.length<n){c.info(`${ts.length+1}/${n}`);
   pad.style.background='#A32D2D';pad.innerHTML='Warte auf Grün …<div class="small" style="color:#fcebeb">nicht zucken!</div>';
   let r=await Promise.race([c.wait(1200+Math.random()*2800).then(()=>'go'),c.tap(pad).then(()=>'early')]);
   if(r==='go'&&c.lv===2&&Math.random()<.35){pad.style.background='#185FA5';pad.innerHTML='<div class="huge">BLAU</div><div class="small">nicht tippen!</div>';
     r=await Promise.race([c.wait(900).then(()=>'go'),c.tap(pad).then(()=>'trap')]);
     if(r==='trap'){bad();pad.style.background='#633806';pad.innerHTML='Reingefallen! 🪤<div class="small">+300 ms Strafe</div>';ts.push(600);await c.wait(1300);continue}
     pad.style.background='#A32D2D';pad.innerHTML='Warte auf Grün …';r=await Promise.race([c.wait(500+Math.random()*1500).then(()=>'go'),c.tap(pad).then(()=>'early')])}
   if(r==='early'){bad();pad.style.background='#633806';pad.innerHTML='Zu früh! 🙈<div class="small">Geduld ist auch eine Tugend.</div>';await c.wait(1300);continue}
   pad.style.background='#3B6D11';pad.innerHTML='<div class="huge">JETZT!</div>';const t0=performance.now();beep(1000,.05);
   const t1=await c.tap(pad);const ms=Math.round(t1-t0);ts.push(ms);good();
   pad.style.background='var(--card)';pad.innerHTML=`<div class="big">${ms} ms</div><div class="small muted">${ms<230?'Blitz! ⚡':ms<300?'Flott!':ms<400?'Solide.':'Kaffee? ☕'}</div>`;await c.wait(900)}
  return{s:Math.round(ts.reduce((a,b)=>a+b)/ts.length)}}},
{id:'hamster',grp:'⚡ Reaktion',name:'Hau den Hamster',ic:'🔨',col:COL.amber,better:'high',trains:'Reaktion & Impulskontrolle',
 how:'Hau jeden Hamster 🐹 (+10), aber niemals die Katze 🐱 (−25)! Es wird immer schneller.',
 fmt:s=>de(s)+' P.',
 async run(c){const dur=c.reel?20:30,sp=[1.3,1,.75][c.lv],catP=[.15,.22,.3][c.lv];let pts=0,over=false;
  c.el.innerHTML='<div class="center"><div class="holes">'+'<button class="hole"><span></span></button>'.repeat(9)+'</div></div>';
  const hs=[...c.el.querySelectorAll('.hole')];const t0=performance.now();
  hs.forEach(h=>h.onpointerdown=e=>{e.preventDefault();if(!h.classList.contains('up')||over)return;const cat=h.dataset.k==='c';h.classList.remove('up');
   if(cat){pts-=25;bad();toast('Miau! 😾 −25',900)}else{pts+=10;good();h.classList.add('pop');setTimeout(()=>h.classList.remove('pop'),250)}});
  (async()=>{while(!over&&c.alive()){const el=(performance.now()-t0)/1e3/dur;
    const free=hs.filter(h=>!h.classList.contains('up'));if(free.length){const h=pick(free),cat=Math.random()<catP;h.dataset.k=cat?'c':'h';h.firstChild.textContent=cat?'🐱':'🐹';h.classList.add('up');
     c.wait((1150-el*500)*sp).then(()=>h.classList.remove('up'))}
    await c.wait((850-el*430)*sp)}})();
  await c.countdown(dur,l=>c.info(`⏱ ${Math.ceil(l)} · ${pts} P.`));over=true;hs.forEach(h=>h.classList.remove('up'));
  return{s:Math.max(0,pts)}}},
{id:'stroop',grp:'⚡ Reaktion',name:'Farb-Chaos',ic:'🎨',col:COL.coral,better:'high',trains:'Konzentration (Stroop-Effekt)',
 how:'Tippe die SCHRIFTFARBE an, nicht das Wort! Steht da „ROT“ in blauer Schrift, ist BLAU richtig. Fehler kosten einen Punkt.',
 fmt:s=>s+' P.',
 async run(c){const C=[['ROT','#E24B4A'],['BLAU','#378ADD'],['GRÜN','#639922'],['GELB','#EF9F27']];const dur=c.reel?20:30,mis=[.5,.8,1][c.lv];let pts=0,cur;
  c.el.innerHTML='<div class="center"><div class="small muted">Welche FARBE hat die Schrift?</div><div class="huge" id="w" style="font-size:72px"></div></div><div class="cols" id="cb"></div>';
  const w=c.el.querySelector('#w'),cb=c.el.querySelector('#cb');
  const btns=()=>{cb.innerHTML=shuffle([0,1,2,3]).map(i=>`<button data-i="${i}" style="background:#f1efff">${C[i][0]}</button>`).join('');
   cb.querySelectorAll('button').forEach(b=>b.onpointerdown=e=>{e.preventDefault();if(+b.dataset.i===cur){pts++;good()}else{pts--;bad();w.classList.add('shake');setTimeout(()=>w.classList.remove('shake'),300)}next()})};
  const next=()=>{const word=rnd(4);let ink=rnd(4);if(Math.random()<mis)while(ink===word)ink=rnd(4);cur=ink;w.textContent=C[word][0];w.style.color=C[ink][1];w.classList.remove('pop');void w.offsetWidth;w.classList.add('pop');if(c.lv===2)btns()};
  btns();next();
  await c.countdown(dur,l=>c.info(`⏱ ${Math.ceil(l)} · ${pts} P.`));
  return{s:Math.max(0,pts)}}},
{id:'zeit',grp:'⚡ Reaktion',name:'Innere Uhr',ic:'⏱️',col:COL.sand,better:'low',trains:'Zeitgefühl',
 how:'Starte die Uhr und stoppe sie bei genau 10,00 Sekunden. Nach kurzer Zeit wird die Anzeige unsichtbar. Gezählt wird, wie weit du danebenliegst.',
 fmt:s=>'± '+de(s/1000,2)+' s',
 async run(c){const n=c.reel?1:3,vis=[5,3,1][c.lv],devs=[];
  for(let i=0;i<n;i++){c.info(n>1?`Versuch ${i+1}/${n}`:null);
   c.el.innerHTML='<div class="center"><div class="small muted">Ziel: genau 10,00 s</div><div class="big" id="d">0,00</div></div><button class="pad" id="p" style="flex:none;height:38vh;background:var(--teal);color:var(--tealD)">START</button>';
   const p=c.el.querySelector('#p'),d=c.el.querySelector('#d');await c.tap(p);beep(700);
   const t0=performance.now(),run=RUN;p.textContent='STOPP';p.style.background='var(--coral)';p.style.color='#4A1B0C';
   const tick=()=>{if(!run.alive)return;const s=(performance.now()-t0)/1e3;d.textContent=s<vis?de(s,2):'🙈 ?,??';if(s<60){const id=setTimeout(tick,30);run.timers.add(id)}};tick();
   const t1=await c.tap(p);run.timers.forEach(clearTimeout);const s=(t1-t0)/1e3,dev=Math.abs(s-10)*1000;devs.push(dev);beep(dev<200?900:300);
   d.textContent=de(s,2)+' s';p.style.background='var(--card)';p.style.color='var(--tx)';p.innerHTML=`${dev<100?'Atomuhr! 🎯':dev<300?'Sehr gut!':dev<800?'Geht so.':'Zeit ist relativ … 🌀'}<div class="small muted">daneben: ${de(dev/1000,2)} s</div>`;await c.wait(1700)}
  return{s:Math.round(devs.reduce((a,b)=>a+b)/devs.length)}}},
{id:'tippen',grp:'⚡ Reaktion',name:'Tipp-Speed',ic:'⌨️',col:COL.sky,better:'high',trains:'Fingerfertigkeit & Genauigkeit',
 how:'Tippe den Satz so schnell wie möglich exakt ab, inklusive Satzzeichen. Gemessen wird in Zeichen pro Minute.',
 fmt:s=>de(s)+' Z/min',noReel:true,
 async run(c){const s=pick(SENT[c.lv]);
  c.el.innerHTML=`<div class="center" style="justify-content:flex-start;padding-top:10px"><div class="small muted">Abtippen:</div><div id="tgt" style="font-size:20px;font-weight:650;line-height:1.5;max-width:420px"></div>
  <input class="txt" id="ti" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Hier tippen …"></div>`;
  const tgt=c.el.querySelector('#tgt'),ti=c.el.querySelector('#ti');let t0=null;
  const show=v=>{let k=0;while(k<v.length&&v[k]===s[k])k++;tgt.innerHTML=`<span style="color:var(--teal)">${esc(s.slice(0,k))}</span>${v.length>k?`<span style="background:#a32d2d">${esc(s.slice(k,v.length)||' ')}</span>`:''}<span>${esc(s.slice(Math.max(k,v.length)))}</span>`};
  show('');setTimeout(()=>ti.focus(),50);c.info('Los, wenn du willst');
  await new Promise(res=>{ti.oninput=()=>{if(!t0){t0=performance.now()}const v=ti.value.replace(/\s+/g,' ');show(v);c.info(`${v.length}/${s.length}`);if(v===s){ti.blur();res()}}});
  const sec=(performance.now()-t0)/1e3;good();
  return{s:Math.round(s.length/sec*60)}}},
/* ===== Gedächtnis ===== */
{id:'zahlen',grp:'🧠 Gedächtnis',name:'Zahlen-Merker',ic:'🔢',col:COL.blue,better:'high',trains:'Arbeitsgedächtnis',
 how:'Eine Zahl blitzt kurz auf. Merk sie dir und tipp sie danach ein. Jede Runde kommt eine Ziffer dazu.',
 fmt:s=>s+' Ziffern',
 async run(c){let len=[2,3,4][c.lv],best=0,lives=c.reel?1:2;const f=[1.5,1,.65][c.lv];
  while(lives>0){c.info(`${len} Ziffern · ${'❤️'.repeat(lives)}`);
   let num='';for(let i=0;i<len;i++)num+=i===0?1+rnd(9):rnd(10);
   c.el.innerHTML=`<div class="center"><div class="small muted">Merken!</div><div class="big" style="font-size:${len>8?44:60}px">${num}</div></div>`;
   await c.wait((700+len*380)*f);
   let inp='';const done=await new Promise(res=>{
    c.el.innerHTML='<div class="center"><div class="small muted">Wie hieß die Zahl?</div><div class="disp" id="d">&nbsp;</div></div>';
    const d=c.el.querySelector('#d');
    c.el.appendChild(keypad(k=>{if(k==='⌫')inp=inp.slice(0,-1);else if(k==='OK'){if(inp)res(inp);return}else if(inp.length<14)inp+=k;d.textContent=inp||' '}))});
   if(done===num){best=len;good();c.el.innerHTML='<div class="center"><div class="huge">✅</div></div>';await c.wait(500);len++}
   else{bad();lives--;c.el.innerHTML=`<div class="center"><div class="huge">❌</div><div>Richtig war <b>${num}</b><br><span class="muted">du hattest ${esc(done)}</span></div></div>`;await c.wait(1800)}}
  return{s:best}}},
{id:'simon',grp:'🧠 Gedächtnis',name:'Simon sagt',ic:'🎵',col:COL.purple,better:'high',trains:'Sequenzgedächtnis',
 how:'Die Felder leuchten in einer Reihenfolge auf. Spiel sie exakt nach. Jede Runde kommt ein Schritt dazu.',
 fmt:s=>s+' Schritte',
 async run(c){const cols=['#E24B4A','#378ADD','#639922','#EF9F27'],tones=[330,440,554,659],base=[650,520,400][c.lv],mn=[320,230,170][c.lv];
  c.el.innerHTML='<div class="center"><div class="small muted" id="msg">Gut zuschauen …</div><div class="simon">'+cols.map((x,i)=>`<button data-i="${i}" style="background:${x}"></button>`).join('')+'</div></div>';
  const bs=[...c.el.querySelectorAll('.simon button')],msg=c.el.querySelector('#msg');
  const lit=async(i,ms)=>{bs[i].classList.add('lit');beep(tones[i],ms/1000,'triangle',.2);await c.wait(ms);bs[i].classList.remove('lit')};
  const seq=[];
  while(true){seq.push(rnd(4));c.info(`Runde ${seq.length}`);msg.textContent='Gut zuschauen …';await c.wait(600);
   const sp=Math.max(mn,base-seq.length*18);
   for(const i of seq){await lit(i,sp);await c.wait(sp*.35)}
   msg.textContent='Jetzt du!';
   const ok=await new Promise(res=>{let k=0;bs.forEach((b,i)=>b.onpointerdown=e=>{e.preventDefault();lit(i,170);if(i!==seq[k]){bs.forEach(x=>x.onpointerdown=null);res(false)}else if(++k===seq.length){bs.forEach(x=>x.onpointerdown=null);res(true)}})});
   if(!ok){bad();msg.textContent='Falsch! 💥';await c.wait(1000);return{s:seq.length-1}}
   msg.textContent='Richtig! ✨';await c.wait(400)}}},
{id:'toene',grp:'🧠 Gedächtnis',name:'Ton-Gedächtnis',ic:'🎧',col:COL.mint,better:'high',trains:'Hörgedächtnis',
 how:'Jetzt nur mit den Ohren! Eine Tonfolge wird abgespielt, ohne dass etwas aufleuchtet. Tippe sie danach auf den Tasten nach. Ton an!',
 fmt:s=>s+' Töne',
 async run(c){const all=[['C',262],['D',294],['E',330],['G',392],['A',440],['H',494]];const keys=all.slice(0,[4,5,6][c.lv]);
  if(!S.set.snd)toast('Tipp: Ohne Ton wird das schwer 😅 (⚙️ → Töne)');
  c.el.innerHTML=`<div class="center"><div class="small muted" id="msg">Hinhören …</div><div class="piano">${keys.map((k,i)=>`<button data-i="${i}" style="background:hsl(${i*55},60%,70%)">${k[0]}</button>`).join('')}</div><button class="btn ghost" id="rep" style="max-width:240px">🔁 Nochmal anhören (1×)</button></div>`;
  const bs=[...c.el.querySelectorAll('.piano button')],msg=c.el.querySelector('#msg'),rep=c.el.querySelector('#rep');
  const play=async i=>{beep(keys[i][1],.38,'sine',.25);await c.wait(520)};
  const seq=[];let repl=1;
  const playAll=async()=>{bs.forEach(b=>b.disabled=true);msg.textContent='Hinhören … 👂';await c.wait(500);for(const i of seq)await play(i);bs.forEach(b=>b.disabled=false);msg.textContent='Jetzt du!'};
  while(true){seq.push(rnd(keys.length));c.info(`${seq.length} ${seq.length===1?'Ton':'Töne'}`);await playAll();
   rep.style.visibility=repl?'visible':'hidden';rep.onclick=async()=>{if(!repl)return;repl=0;rep.style.visibility='hidden';await playAll()};
   const ok=await new Promise(res=>{let k=0;bs.forEach((b,i)=>b.onpointerdown=e=>{e.preventDefault();if(b.disabled)return;beep(keys[i][1],.25,'sine',.25);b.classList.add('lit');setTimeout(()=>b.classList.remove('lit'),150);if(i!==seq[k]){bs.forEach(x=>x.onpointerdown=null);res(false)}else if(++k===seq.length){bs.forEach(x=>x.onpointerdown=null);res(true)}})});
   if(!ok){bad();msg.textContent='Schiefer Ton! 🎻💥';await c.wait(1000);return{s:seq.length-1}}
   msg.textContent='Sauber! 🎶';await c.wait(600)}}},
{id:'memory',grp:'🧠 Gedächtnis',name:'Memory mit Twist',ic:'🃏',col:COL.pink,better:'high',trains:'Visuelles Gedächtnis',
 how:'Finde alle Paare. Wenig Fehlversuche und Tempo geben Punkte. Achtung: Zur Halbzeit werden die verdeckten Karten neu gemischt! 🌀',
 fmt:s=>de(s)+' P.',
 async run(c){const pool=(season()||{}).mem||['🍕','🦄','🚀','🐙','🌵','🎸','🍩','🦊','⚽','🌈','🐸','🍉','👑','🎈'];
  const n=c.reel?6:[6,8,10][c.lv],em=shuffle(pool).slice(0,n),deck=shuffle([...em,...em]);
  c.el.innerHTML='<div class="center"><div class="mem"></div></div>';const g=c.el.querySelector('.mem');
  const cards=deck.map(e=>{const b=document.createElement('button');b.className='mc';b.innerHTML=`<span>${e}</span>`;b.dataset.e=e;g.appendChild(b);return b});
  let open=[],found=0,miss=0,lock=false,twisted=c.reel;const t0=performance.now();
  const upd=()=>c.info(`${found}/${n} · ${miss} ✗`);upd();
  return await new Promise(res=>{cards.forEach(b=>b.onclick=async()=>{
   if(lock||b.classList.contains('up')||b.classList.contains('done'))return;
   b.classList.add('up');beep(700,.04);open.push(b);
   if(open.length<2)return;
   const[a,d]=open;open=[];
   if(a.dataset.e===d.dataset.e){a.className=d.className='mc done';found++;good();upd();
    if(found===n){const sec=(performance.now()-t0)/1e3;await c.wait(400);res({s:Math.max(10,Math.round(1000+(n-8)*60-miss*25-sec*5))});return}
    if(!twisted&&found>=n/2){twisted=true;lock=true;await c.wait(350);toast('🌀 Twist! Neu gemischt!');
     const hid=cards.filter(x=>!x.classList.contains('done'));const sh=shuffle(hid.map(x=>x.dataset.e));
     hid.forEach((x,i)=>{x.style.transform='rotateY(90deg) scale(.6)';setTimeout(()=>{x.dataset.e=sh[i];x.firstChild.textContent=sh[i];x.style.transform=''},200)});
     await c.wait(450);lock=false}}
   else{miss++;upd();lock=true;await c.wait(650);a.classList.remove('up');d.classList.remove('up');lock=false}})})}},
{id:'einkauf',grp:'🧠 Gedächtnis',name:'Einkaufszettel',ic:'🛒',col:COL.red,better:'high',trains:'Kurzzeitgedächtnis',
 how:'Präg dir den Einkaufszettel ein. Danach wählst du genau diese Sachen aus. Falsch gewählte ziehen einen Punkt ab.',
 fmt:s=>s+' Treffer',
 async run(c){const P=[['🍎','Äpfel'],['🥛','Milch'],['🍞','Brot'],['🧀','Käse'],['🥚','Eier'],['🍌','Bananen'],['🍅','Tomaten'],['🥕','Möhren'],['🧈','Butter'],['☕','Kaffee'],['🍫','Schoki'],['🥔','Kartoffeln'],['🧅','Zwiebeln'],['🍝','Nudeln'],['🍚','Reis'],['🍋','Zitronen'],['🥒','Gurke'],['🍗','Hähnchen'],['🐟','Fisch'],['🍯','Honig'],['🧃','Saft'],['🥨','Brezel'],['🧻','Klopapier'],['🍪','Kekse'],['🥜','Nüsse'],['🍇','Trauben'],['🥦','Brokkoli'],['🍓','Erdbeeren'],['🧂','Salz'],['🍦','Eis']];
  const n=c.reel?5:[6,9,12][c.lv],tot=c.reel?12:[12,18,21][c.lv],sec=c.reel?8:[15,15,18][c.lv];const all=shuffle(P).slice(0,tot),want=all.slice(0,n);
  c.el.innerHTML='<div class="center"><div class="list">'+want.map(x=>`${x[0]} ${x[1]}`).join('<br>')+'</div></div>';
  await c.countdown(sec,l=>c.info(`👀 ${Math.ceil(l)} s`));
  c.info(`Wähle ${n}`);
  c.el.innerHTML='<div class="center" style="justify-content:flex-start"><div class="small muted">Was stand auf dem Zettel?</div><div class="choices">'+shuffle(all).map(x=>`<button data-k="${x[1]}"><b>${x[0]}</b>${x[1]}</button>`).join('')+'</div><button class="btn teal" id="f" style="margin-top:6px">Fertig</button></div>';
  const sel=new Set();c.el.querySelectorAll('.choices button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;sel.has(k)?sel.delete(k):sel.add(k);b.classList.toggle('sel');beep(600,.04);c.info(`${sel.size}/${n} gewählt`)});
  await c.tap(c.el.querySelector('#f'));const ws=new Set(want.map(x=>x[1]));let hit=0,wr=0;
  c.el.querySelectorAll('.choices button').forEach(b=>{b.onclick=null;const k=b.dataset.k;b.classList.remove('sel');if(sel.has(k)&&ws.has(k)){hit++;b.classList.add('hit')}else if(sel.has(k)){wr++;b.classList.add('miss')}else if(ws.has(k))b.classList.add('lost')});
  c.el.querySelector('#f').textContent=`${hit} richtig, ${wr} falsch`;await c.wait(2200);
  return{s:Math.max(0,hit-wr)}}},
/* ===== Köpfchen ===== */
{id:'rechnen',grp:'🧩 Köpfchen',name:'Kopfrechen-Sprint',ic:'➗',col:COL.teal,better:'high',trains:'Rechnen & Tempo',
 how:'So viele Aufgaben wie möglich lösen, bevor die Zeit abläuft. Die Antwort wird automatisch geprüft. Es wird nach und nach schwerer.',
 fmt:s=>s+' richtig',
 async run(c){const dur=c.reel?30:60,off=[0,0,2][c.lv],cap=[2,4,5][c.lv];let ok=0,inp='',task;
  const mk=()=>{const lv=Math.min(cap,1+off+Math.floor(ok/5)),op=pick(lv<2?['+','−']:['+','−','×',lv>3?'÷':'×']);let a,b,r;
   if(op==='+'){a=2+rnd(lv*12);b=2+rnd(lv*12);r=a+b}else if(op==='−'){a=5+rnd(lv*15);b=1+rnd(a-1);r=a-b}else if(op==='×'){a=2+rnd(lv<4?8:lv>4?18:11);b=2+rnd(8);r=a*b}else{b=2+rnd(lv>4?12:8);r=2+rnd(9);a=b*r}
   return{q:`${a} ${op} ${b}`,r:String(r)}};
  c.el.innerHTML='<div class="center"><div class="big" id="q" style="font-size:48px"></div><div class="disp" id="d">&nbsp;</div></div>';
  const q=c.el.querySelector('#q'),d=c.el.querySelector('#d');
  const nx=()=>{task=mk();q.textContent=task.q+' =';inp='';d.textContent=' '};nx();
  const kp=keypad(k=>{if(k==='⌫')inp=inp.slice(0,-1);else if(k==='OK'){toast('Übersprungen',800);nx();return}else inp+=k;d.textContent=inp||' ';
   if(inp===task.r){ok++;good();d.classList.add('pop');setTimeout(()=>d.classList.remove('pop'),250);setTimeout(nx,120)}
   else if(inp.length>=task.r.length){bad();d.classList.add('shake');setTimeout(()=>{d.classList.remove('shake');inp='';d.textContent=' '},300)}});
  kp.lastChild.textContent='⏭';c.el.appendChild(kp);
  await c.countdown(dur,l=>c.info(`⏱ ${Math.ceil(l)} · ${ok} ✓`));
  return{s:ok}}},
{id:'schulte',grp:'🧩 Köpfchen',name:'Zahlenjagd',ic:'🎯',col:COL.lila,better:'low',trains:'Blickfeld & Aufmerksamkeit',
 how:'Tippe die Zahlen der Reihe nach an, von 1 bis zur letzten Zahl. So schnell wie möglich!',
 fmt:s=>de(s,1)+' s',
 async run(c){const sz=c.reel?4:[4,5,6][c.lv],N=sz*sz;let nx=1;
  c.el.innerHTML=`<div class="center"><div class="schulte" style="grid-template-columns:repeat(${sz},1fr)">`+shuffle([...Array(N)].map((_,i)=>i+1)).map(n=>`<button data-n="${n}" style="font-size:${sz>5?19:24}px">${n}</button>`).join('')+'</div></div>';
  const t0=performance.now();const run=RUN;
  const tick=()=>{if(!run.alive||nx>N)return;c.info(`Suche ${nx} · ${de((performance.now()-t0)/1e3,1)} s`);const id=setTimeout(tick,100);run.timers.add(id)};tick();
  await new Promise(res=>c.el.querySelectorAll('.schulte button').forEach(b=>b.onpointerdown=e=>{e.preventDefault();if(+b.dataset.n===nx){b.classList.add('done');beep(500+nx*15,.05);nx++;if(nx>N)res()}else{b.classList.add('bad');vib(30);setTimeout(()=>b.classList.remove('bad'),250)}}));
  return{s:Math.round((performance.now()-t0)/100)/10}}},
{id:'muster',grp:'🧩 Köpfchen',name:'Muster-Meister',ic:'🔮',col:COL.purple,better:'high',trains:'Logik & Mustererkennung',
 how:'Was kommt als Nächstes? Erkenne das Muster und tippe die passende Fortsetzung. Richtig +1, falsch −1.',
 fmt:s=>s+' Muster',
 async run(c){const dur=c.reel?25:45;let pts=0;
  const SY=['🔴','🔵','🟢','🟡','🟣','🟠','⭐','🌙','❤️','🍀'],AR=['⬆️','↗️','➡️','↘️','⬇️','↙️','⬅️','↖️'];
  const gens=[
   ()=>{const p=2+rnd(c.lv>=1?2:1)+(c.lv===2?rnd(2):0),sym=shuffle(SY).slice(0,p),seq=[...Array(p*2+rnd(2))].map((_,i)=>sym[i%p]),a=sym[seq.length%p];return{seq,a,w:shuffle(SY.filter(x=>x!==a)).slice(0,3)}},
   ()=>{const s=pick(SY),st=1+rnd(c.lv===2?2:1),b=1+rnd(2),seq=[0,1,2,3].map(i=>s.repeat(b+i*st)),a=s.repeat(b+4*st);return{seq,a,w:[s.repeat(b+4*st-1),s.repeat(b+4*st+1),s.repeat(Math.max(1,b+3*st))].filter(x=>x!==a),small:true}},
   ()=>{if(c.lv===0)return null;const st=c.lv===2?pick([1,3,-1]):2,o=rnd(8),seq=[0,1,2,3,4].map(i=>AR[((o+i*st)%8+8)%8]),a=AR[((o+5*st)%8+8)%8];return{seq,a,w:shuffle(AR.filter(x=>x!==a)).slice(0,3)}},
   ()=>{if(c.lv<2)return null;const A=shuffle(SY).slice(0,2),n0=1+rnd(3),seq=[0,1,2,3,4].map(i=>A[i%2]+(n0+i)),a=A[1]+(n0+5);return{seq,a,w:[A[0]+(n0+5),A[1]+(n0+4),A[0]+(n0+6)]}}];
  c.el.innerHTML='<div class="center"><div class="small muted">Was kommt als Nächstes?</div><div id="sq" class="seq"></div><div class="qopts two" id="op"></div></div>';
  const sq=c.el.querySelector('#sq'),op=c.el.querySelector('#op');let cur;
  const next=()=>{let g=null;while(!g)g=pick(gens)();cur=g;sq.innerHTML=g.seq.map(x=>`<span class="${g.small?'sm':''}">${x}</span>`).join('')+'<span class="q">?</span>';
   op.innerHTML=shuffle([g.a,...g.w.slice(0,3)]).map(o=>`<button data-o="${o}" class="${g.small?'sm':''}">${o}</button>`).join('');
   op.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.o===cur.a){pts++;good()}else{pts--;bad();sq.classList.add('shake');setTimeout(()=>sq.classList.remove('shake'),300)}next()})};
  next();
  await c.countdown(dur,l=>c.info(`⏱ ${Math.ceil(l)} · ${pts} ✓`));
  return{s:Math.max(0,pts)}}},
{id:'woerter',grp:'🧩 Köpfchen',name:'Wörter-Wirbel',ic:'🔤',col:COL.peach,better:'high',trains:'Wortschatz & Kombination',
 how:'Die Buchstaben sind durcheinander. Tippe sie in der richtigen Reihenfolge an, bis das Wort stimmt. Mit ⏭ überspringst du.',
 fmt:s=>s+' Wörter',
 async run(c){const dur=c.reel?30:60;let ok=0;const list=shuffle(WORDS[c.reel?0:c.lv]);let wi=0;
  c.el.innerHTML='<div class="center"><div class="disp" id="d" style="font-size:32px;min-height:48px">&nbsp;</div><div class="letters" id="ls"></div><div class="row" style="width:100%;max-width:360px"><button class="btn ghost" id="un">↩ Zurück</button><button class="btn ghost" id="sk">⏭ Weiter</button></div></div>';
  const d=c.el.querySelector('#d'),ls=c.el.querySelector('#ls');let word,typed,used;
  const next=()=>{word=list[wi++%list.length];typed='';used=[];let sc;do sc=shuffle(word.split(''));while(sc.join('')===word&&word.length>1);
   ls.innerHTML=sc.map((ch,i)=>`<button data-i="${i}">${ch}</button>`).join('');d.innerHTML='&nbsp;';d.style.color='';
   ls.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.disabled)return;b.disabled=true;used.push(b);typed+=b.textContent;d.textContent=typed;beep(600,.03);
    if(typed.length===word.length){if(typed===word){ok++;good();d.style.color='var(--teal)';setTimeout(next,350)}else{bad();d.classList.add('shake');setTimeout(()=>{d.classList.remove('shake');typed='';used.forEach(x=>x.disabled=false);used=[];d.innerHTML='&nbsp;'},350)}}})};
  c.el.querySelector('#un').onclick=()=>{const b=used.pop();if(b){b.disabled=false;typed=typed.slice(0,-1);d.textContent=typed||' '}};
  c.el.querySelector('#sk').onclick=()=>{toast('Es war: '+word,1200);next()};
  next();
  await c.countdown(dur,l=>c.info(`⏱ ${Math.ceil(l)} · ${ok} ✓`));
  return{s:ok}}},
{id:'fehler',grp:'🧩 Köpfchen',name:'Fehlerbild',ic:'🔍',col:COL.lime,better:'low',trains:'Genaues Hinsehen',
 how:'Oben das Original, unten die Kopie. Finde die Unterschiede und tippe sie unten an. Falsch tippen kostet 3 Strafsekunden.',
 fmt:s=>de(s,1)+' s',
 async run(c){const [cols,rows,nd]=c.reel?[4,5,3]:[[4,5,3],[5,6,5],[6,7,7]][c.lv];
  const SETS=[['🌳','🌲','🌷','🌻','🍄','🐝','🦋','🐞','🌼','🍀','🐌','🌵'],['🍎','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🥝','🍒','🥥','🍑'],['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮']];
  const set=pick(SETS),N=cols*rows,orig=[...Array(N)].map(()=>pick(set)),copy=orig.slice(),diffs=shuffle([...Array(N).keys()]).slice(0,nd);
  diffs.forEach(i=>{let x;do x=pick(set);while(x===orig[i]);copy[i]=x});
  const grid=(a,id)=>`<div class="fgrid" id="${id}" style="grid-template-columns:repeat(${cols},1fr);max-width:min(360px,calc((100vh - 200px) / 2 * ${cols/rows}))">${a.map((e,i)=>`<button data-i="${i}">${e}</button>`).join('')}</div>`;
  c.el.innerHTML=`<div class="center" style="gap:8px">${grid(orig,'g1')}<div class="tiny">▼ hier antippen ▼</div>${grid(copy,'g2')}</div>`;
  const t0=performance.now(),run=RUN;let found=0,pen=0;
  const tick=()=>{if(!run.alive||found>=nd)return;c.info(`${found}/${nd} · ${de((performance.now()-t0)/1e3+pen,1)} s`);const id=setTimeout(tick,100);run.timers.add(id)};tick();
  c.el.querySelectorAll('#g1 button').forEach(b=>b.disabled=true);
  await new Promise(res=>c.el.querySelectorAll('#g2 button').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(b.classList.contains('found'))return;
   if(diffs.includes(i)){b.classList.add('found');c.el.querySelector(`#g1 [data-i="${i}"]`).classList.add('found');found++;good();if(found===nd)res()}else{pen+=3;bad();b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),300);toast('+3 s',600)}}));
  return{s:Math.round(((performance.now()-t0)/1e3+pen)*10)/10}}},
{id:'iq',grp:'🧩 Köpfchen',name:'IQ-Schätzer',ic:'🧩',col:COL.gold,better:'high',trains:'Logik, Zahlen & Sprache',noReel:true,noDaily:true,
 how:'12 Aufgaben: Zahlenreihen, Buchstabenreihen, Matrizen, Analogien und „Was passt nicht?“. Am Ende gibt es einen geschätzten IQ. Achtung: Das ist ein Spaß-Test, kein echter, normierter IQ-Test!',
 fmt:s=>'IQ ≈ '+s,
 async run(c){const T=[45,30,20][c.lv];const L='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const opts4=(a,w)=>{const u=[...new Set(w.filter(z=>z!=null&&z!==a))].slice(0,3);const o=shuffle([a,...u]);return{opts:o,ai:o.indexOf(a)}};
  const nearNums=a=>{const s=new Set();while(s.size<3){const d=pick([-3,-2,-1,1,2,3,4,5,-4,6]);const v=a+d*(Math.abs(a)>40?Math.ceil(Math.abs(a)/40):1);if(v!==a)s.add(v)}return[...s]};
  const items=[
   ()=>{const a=1+rnd(9),d=2+rnd(7),s=[0,1,2,3,4].map(i=>a+i*d),ans=a+5*d;return{q:`Wie geht die Reihe weiter?  ${s.join(', ')}, ?`,...opts4(String(ans),nearNums(ans).map(String)),cat:'🔢 Zahlenreihe'}},
   ()=>{const a=1+rnd(4),f=pick([2,3]),s=[0,1,2,3].map(i=>a*f**i),ans=a*f**4;return{q:`Wie geht die Reihe weiter?  ${s.join(', ')}, ?`,...opts4(String(ans),[ans-a*f,ans+f,Math.round(ans*1.5)].map(String)),cat:'🔢 Zahlenreihe'}},
   ()=>{const a=rnd(10),x=2+rnd(5),y=1+rnd(4);let v=a;const s=[v];for(let i=1;i<6;i++){v+=i%2?x:-y;s.push(v)}const ans=v+x;return{q:`Wie geht die Reihe weiter?  ${s.join(', ')}, ?`,...opts4(String(ans),[ans-y,ans+y,ans+x].filter(z=>z!==ans).map(String)),cat:'🔢 Zahlenreihe'}},
   ()=>{const b=1+rnd(4),s=[0,1,2,3,4].map(i=>(b+i)**2),ans=(b+5)**2;return{q:`Wie geht die Reihe weiter?  ${s.join(', ')}, ?`,...opts4(String(ans),[ans-2,ans+b+5,(b+4)**2+(b+4)].map(String)),cat:'🔢 Zahlenreihe'}},
   ()=>{let a=1+rnd(3),b=a+rnd(3);const s=[a,b];for(let i=0;i<4;i++)s.push(s[s.length-1]+s[s.length-2]);const ans=s[5]+s[4];return{q:`Wie geht die Reihe weiter?  ${s.join(', ')}, ?`,...opts4(String(ans),[ans-1,ans+s[3],s[5]*2].filter(z=>z!==ans).map(String)),cat:'🔢 Zahlenreihe'}},
   ()=>{const st=2+rnd(2),o=rnd(8),s=[0,1,2,3].map(i=>L[o+i*st]),ans=L[o+4*st];return{q:`Welcher Buchstabe kommt als Nächstes?  ${s.join(' ')} ?`,...opts4(ans,[L[o+4*st-1],L[o+4*st+1],L[o+3*st+1]].filter(z=>z&&z!==ans)),cat:'🔤 Buchstabenreihe'}},
   ()=>{const sy=shuffle(['●','▲','■','★','◆']).slice(0,3),tr=Math.random()<.5,cell=(r,cc)=>tr?sy[cc].repeat(r+1):sy[r].repeat(cc+1);
     let h='<div class="matrix">';for(let r=0;r<3;r++)for(let cc=0;cc<3;cc++)h+=`<span>${r===2&&cc===2?'?':cell(r,cc)}</span>`;h+='</div>';
     const ans=cell(2,2);return{qh:`<h1 style="font-size:19px">Was gehört in das Feld mit dem Fragezeichen?</h1>${h}`,...opts4(ans,[cell(2,1),cell(1,2),tr?sy[0].repeat(3):sy[2].repeat(4)]),cat:'🔳 Matrix'}},
   ()=>{const a=pick(ANALOG);return{q:a[0],...opts4(a[1],a.slice(2)),cat:'🔗 Analogie'}},
   ()=>{const o=pick(ODD),all=shuffle([...o[0],o[1]]);return{q:`Was passt nicht dazu?  ${all.join(' · ')}`,opts:all,ai:all.indexOf(o[1]),cat:'🙃 Was passt nicht?'}}];
  const plan=shuffle([0,1,2,3,4,5,6,6,7,7,8,8]);let k=0;
  const qs=plan.map(i=>{let q=null;for(let t=0;t<50&&(!q||q.opts.length<4);t++)q=items[i]();return q});
  const r=await mcRun(c,12,T,()=>qs[k++]);
  const iq=Math.round(70+r.ok/12*62+Math.min(6,(r.pts-r.ok*100)/r.ok/150*6||0));
  c.el.innerHTML=`<div class="center"><div style="font-size:70px">🧩</div><div>${r.ok} von 12 richtig</div><div class="tiny">Nur zum Spaß, kein echter IQ-Test 😉</div></div>`;await c.wait(1600);
  return{s:iq}}},
/* ===== Wissen ===== */
{id:'quiz',grp:'🤓 Wissen',name:'Allgemeinwissen',ic:'🤓',col:COL.rose,better:'high',trains:'Allgemeinwissen',
 how:'Beantworte die Fragen so schnell wie möglich. Richtig gibt 100 Punkte, dazu kommt ein Tempobonus. Mit Internet kommen ständig neue Fragen dazu.',
 fmt:s=>de(s)+' P.',
 async run(c){const r=await mcRun(c,c.reel?3:5,[20,15,10][c.lv],()=>fromW(W.nextQuestion(c.fixed)));return{s:r.pts}}},
{id:'flaggen',grp:'🤓 Wissen',name:'Flaggen-Quiz',ic:'🗺️',col:COL.sky,better:'high',trains:'Erdkunde',
 how:'Zu welchem Land gehört die Flagge? Oder umgekehrt: Welche Flagge gehört zum Land? Mit Internet sind alle Länder der Welt dabei.',
 fmt:s=>de(s)+' P.',
 async run(c){const ds=(W.famous('laender')||[]).filter(x=>x.iso);const L=ds.length>=40?ds.map(x=>[x.iso,x.n]):FLAGS0;const n=c.reel?4:8;
  const r=await mcRun(c,n,[15,10,6][c.lv],()=>{const pool=shuffle(L).slice(0,4),a=pool[0];
   if(Math.random()<.5){const o=shuffle(pool.map(x=>x[1]));return{cat:'🗺️ Flaggen',qh:`<div style="font-size:110px;line-height:1.1">${flagOf(a[0])}</div><h1 style="font-size:19px">Welches Land ist das?</h1>`,opts:o,ai:o.indexOf(a[1])}}
   const o=shuffle(pool);return{cat:'🗺️ Flaggen',q:`Welche Flagge gehört zu ${a[1]}?`,opts:o.map(x=>flagOf(x[0])),ai:o.indexOf(a),big:true,raw:true}});
  return{s:r.pts}}},
{id:'heute',grp:'🤓 Wissen',name:'Was geschah heute?',ic:'📅',col:COL.amber,better:'high',trains:'Geschichte',
 how:'Ereignisse und Geburtstage von genau diesem Kalendertag, frisch aus Wikipedia. Errate jeweils das Jahr! Ohne Internet gibt es stattdessen Allgemeinwissen.',
 fmt:s=>de(s)+' P.',
 async run(c){c.el.innerHTML='<div class="center"><div class="huge">📅</div><div class="muted">Blättere im Geschichtsbuch …</div></div>';
  const t=await Promise.race([W.todayData(),c.wait(5000).then(()=>null)]);const n=c.reel?3:5,day=W.dayTitle(),now=new Date().getFullYear();
  if(!t){toast('Kein Internet, dafür Allgemeinwissen 🤓',2200);const r=await mcRun(c,n,[20,15,10][c.lv],()=>fromW(W.nextQuestion(c.fixed)));return{s:r.pts}}
  const items=shuffle([...shuffle(t.ev).slice(0,n).map(x=>({...x,k:'ev'})),...shuffle(t.bo).slice(0,2).map(x=>({...x,k:'bo'}))]).slice(0,n);
  const allY=[...t.ev,...t.bo].map(x=>x.y);
  const r=await mcRun(c,items.length,[25,18,12][c.lv],i=>{const it=items[i];const w=new Set();for(const y of shuffle(allY)){if(Math.abs(y-it.y)>=8&&![...w].some(z=>Math.abs(z-y)<5))w.add(y);if(w.size===3)break}
   while(w.size<3){const y=it.y+pick([-1,1])*(10+rnd(70));if(y<=now&&y!==it.y)w.add(y)}
   const o=shuffle([it.y,...w].map(String));
   return{cat:it.k==='ev'?`📅 Am ${day} …`:`🎂 Geboren am ${day}`,qh:`<div class="small muted">${it.k==='ev'?'In welchem Jahr geschah das?':'In welchem Jahr kam diese Person zur Welt?'}</div><h1 style="font-size:18px;line-height:1.35">${esc(it.t)}</h1>`,opts:o,ai:o.indexOf(String(it.y)),ex:`Das ist heute ${now-it.y} Jahre her.`}});
  return{s:r.pts}}},
{id:'schaetzen',grp:'🤓 Wissen',name:'Schätz-Duell',ic:'🧮',col:COL.green,better:'high',trains:'Zahlengefühl',
 how:'Schätze die Zahl! Je näher du dran bist, desto mehr Punkte (max. 100 pro Frage). Liegst du um das Dreifache daneben, gibt es nichts.',
 fmt:s=>de(s)+' P.',
 async run(c){const n=c.reel?3:5;let pts=0;
  const gen=()=>{const ds=k=>W.famous(k)||[];const opts=[()=>{const q=pick(NUMQ);return{q:q[0],v:q[1],u:q[2]}}];
   if(ds('laender').length>20){opts.push(()=>{const x=pick(ds('laender').filter(z=>z.pop>1e6));return{q:`Wie viele Millionen Einwohner hat ${x.n}?`,v:Math.round(x.pop/1e5)/10,u:'Mio.'}});opts.push(()=>{const x=pick(ds('laender').filter(z=>z.area>1000));return{q:`Wie groß ist ${x.n} in Quadratkilometern?`,v:Math.round(x.area),u:'km²'}})}
   if(ds('fluesse').length>5)opts.push(()=>{const x=pick(ds('fluesse'));return{q:`Wie lang ist der Fluss ${x.n}?`,v:Math.round(x.v),u:'km'}});
   if(ds('berge').length>5)opts.push(()=>{const x=pick(ds('berge'));return{q:`Wie hoch ist der Berg ${x.n}?`,v:Math.round(x.v),u:'m'}});
   return pick(opts)()};
  for(let i=0;i<n;i++){const q=gen();c.info(`Frage ${i+1}/${n} · ${pts} P.`);let inp='';
   const g=await new Promise(res=>{c.el.innerHTML=`<div class="center" style="justify-content:flex-start;padding-top:10px"><div class="pill">🧮 Schätzen</div><h1 style="font-size:20px;line-height:1.3">${esc(q.q)}</h1><div class="disp" id="d">&nbsp;</div><div class="tiny">${esc(q.u)}</div></div>`;
    const d=c.el.querySelector('#d');c.el.appendChild(keypad(k=>{if(k==='⌫')inp=inp.slice(0,-1);else if(k==='OK'){if(inp)res(+inp);return}else if(inp.length<10)inp+=k;d.textContent=inp?(+inp).toLocaleString('de-DE'):' '}))});
   const p=g>0?Math.max(0,Math.round(100*(1-Math.abs(Math.log(g/q.v))/Math.log(3)))):0;pts+=p;p>=70?good():p>0?beep(500,.1):bad();
   c.el.innerHTML=`<div class="center"><div class="small muted">${esc(q.q)}</div><div class="big" style="font-size:40px">${q.v.toLocaleString('de-DE')} ${esc(q.u)}</div><div>Du: <b>${g.toLocaleString('de-DE')}</b></div><div class="pill on">+${p} P. ${p>=90?'🎯':p>=60?'👍':p>0?'😬':'🙈'}</div></div>`;
   await c.wait(2200)}
  return{s:pts}}},
{id:'idiot',grp:'🤓 Wissen',name:'Idiotentest',ic:'🤪',col:COL.coral,better:'high',trains:'Um-die-Ecke-Denken',noDaily:true,
 how:'Fangfragen! Lies genau und denk lieber zweimal nach. Wer alle richtig hat, ist offiziell kein Idiot. 🎓',
 fmt:s=>s+'/8',
 async run(c){const n=c.reel?3:8;const qs=shuffle(IDIOT).slice(0,n);
  const r=await mcRun(c,n,[25,18,12][c.lv],i=>{const q=qs[i],o=shuffle(q.slice(1));return{cat:'🤪 Fangfrage',q:q[0],opts:o,ai:o.indexOf(q[1])}});
  const t=r.ok===n?'Offiziell kein Idiot! 🎓':r.ok>=n*.75?'Fast schlau. 🤏':r.ok>=n/2?'Na ja … 🤷':'Idiot des Tages 🥇🤡';
  c.el.innerHTML=`<div class="center"><div style="font-size:70px">🤪</div><h1>${t}</h1></div>`;await c.wait(1500);
  return{s:r.ok}}}
];
const G=id=>GAMES.find(g=>g.id===id);

/* ---------- Wort des Tages ---------- */
const WOTD=[['Kummerspeck','Gewicht, das man sich aus Frust oder Kummer anfuttert.'],['Fisimatenten','Umstände, Ausflüchte, Unsinn („Mach keine Fisimatenten!“).'],['Schnapsidee','Eine verrückte, unausgegorene Idee.'],['Fernweh','Sehnsucht nach fernen Orten.'],['Torschlusspanik','Angst, im Leben etwas Wichtiges zu verpassen.'],['verschlimmbessern','Etwas beim Verbessern schlimmer machen.'],['Drachenfutter','Geschenk, um den Partner nach einem Fehltritt milde zu stimmen.'],['Kopfkino','Szenen, die man sich lebhaft vorstellt.'],['Ohrwurm','Melodie, die einem nicht mehr aus dem Kopf geht.'],['Lampenfieber','Aufregung vor einem Auftritt.'],['fremdschämen','Sich für das peinliche Verhalten anderer schämen.'],['Zungenbrecher','Ein Satz, der schwer auszusprechen ist.'],['Weltschmerz','Tiefe Traurigkeit über den Zustand der Welt.'],['Kabelsalat','Durcheinander verhedderter Kabel.'],['Sitzfleisch','Ausdauer, lange an einer Sache sitzen zu bleiben.'],['Erbsenzähler','Kleinlicher, pedantischer Mensch.'],['Hüftgold','Scherzhaft für Fettpölsterchen an den Hüften.'],['Luftschloss','Ein unrealistischer Plan oder Traum.'],['Schlitzohr','Gerissener, durchtriebener Mensch.'],['Naseweis','Vorlauter Mensch, der alles besser weiß.'],['Purzelbaum','Eine Rolle vorwärts.'],['Firlefanz','Überflüssiger Kram, Unsinn.'],['Kauderwelsch','Unverständliches Sprachgemisch.'],['Tohuwabohu','Großes Durcheinander.'],['Muckefuck','Kaffee-Ersatz, zum Beispiel aus Getreide.'],['Plauze','Umgangssprachlich für Bauch.'],['Schlawiner','Pfiffiger, schlitzohriger Mensch.'],['Bammel','Angst („Bammel vor etwas haben“).'],['Mumpitz','Unsinn, Quatsch.'],['Pantoffelheld','Jemand, der zu Hause nichts zu sagen hat.'],['Zappelphilipp','Kind, das nicht stillsitzen kann.'],['Kladderadatsch','Krach, Durcheinander, Zusammenbruch.'],['Gedöns','Getue, unnötiger Aufwand.'],['Schmierfink','Jemand, der unsauber schreibt oder kritzelt.'],['Habseligkeiten','Die wenigen Dinge, die man besitzt.'],['Augenweide','Etwas, das wunderschön anzusehen ist.'],['Gemütlichkeit','Behagliche, entspannte Atmosphäre.'],['Feierabend','Ende der täglichen Arbeitszeit.'],['Fingerspitzengefühl','Feinfühligkeit im Umgang mit Menschen oder Dingen.'],['Siebenschläfer','Nagetier mit langem Winterschlaf; auch der 27. Juni als Wetter-Lostag.'],['Schnickschnack','Überflüssiges Beiwerk.'],['Larifari','Oberflächliches Geschwätz, Unsinn.'],['Hokuspokus','Zauberei, Täuschung, Unfug.'],['Kokolores','Unsinn, Getue.'],['Papperlapapp','Ausruf für „Unsinn!“.'],['Wolkenkuckucksheim','Fantasiewelt fern der Wirklichkeit.'],['Warmduscher','Scherzhaft für einen zimperlichen Menschen.'],['Schattenparker','Scherzhaft für einen ängstlichen, verweichlichten Menschen.'],['Wanderlust','Lust am Wandern und Reisen.'],['Quatschkopf','Jemand, der viel Unsinn redet.']];
function wordOfDay(d=new Date()){const n=Math.floor((d-new Date(d.getFullYear(),0,0))/864e5)+d.getFullYear()*7;return WOTD[n%WOTD.length]}

/* ---------- Saison-Events ---------- */
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return new Date(y,mo-1,da)}
const SEASONS={
 xmas:{name:'Weihnachtszeit',ic:'🎄',snow:true,text:'Memory im Festtagslook und Weihnachtsfragen im Quiz.',mem:['🎄','🎅','🦌','⛄','🎁','🔔','⭐','🍪','🕯️','❄️','🧦','🍬','🤶','🛷'],
  q:[['Wie viele Türchen hat ein klassischer Adventskalender?','24','25','20','31','🎄 Weihnachten'],['Was feiert man am 6. Dezember?','Nikolaustag','Heiligabend','Dreikönigstag','Barbaratag','🎄 Weihnachten'],['Wie viele Kerzen hat ein Adventskranz?','4','3','5','6','🎄 Weihnachten'],['Welches Rentier hat eine rote Nase?','Rudolph','Comet','Blitzen','Dancer','🎄 Weihnachten'],['Aus welchem Land stammt das Lied „Stille Nacht, heilige Nacht“?','Österreich','Deutschland','Schweiz','England','🎄 Weihnachten'],['Wie heißen die Heiligen Drei Könige?','Caspar, Melchior, Balthasar','Peter, Paul, Johannes','Caspar, Moritz, Max','Melchior, Lukas, Bartholomäus','🎄 Weihnachten'],['Wer bringt in den Niederlanden am 5. Dezember die Geschenke?','Sinterklaas','Père Noël','Babbo Natale','Joulupukki','🎄 Weihnachten'],['Was versteckt man in England traditionell im Weihnachtspudding?','Eine Münze','Eine Mandel','Eine Bohne','Einen Schlüssel','🎄 Weihnachten']]},
 silvester:{name:'Silvester',ic:'🎆',text:'Guten Rutsch! Jeder Rekord knallt mit extra viel Konfetti.',mem:['🎆','🎇','🥂','🍀','🐷','🎉','🕛','🍾','✨','🎊','🪅','⭐'],q:[['Was gießt man traditionell an Silvester, um die Zukunft zu deuten?','Blei bzw. Wachs','Kaffee','Schokolade','Wasser','🎆 Silvester'],['Welches Tier gilt an Silvester als Glücksbringer?','Schwein','Katze','Hund','Fisch','🎆 Silvester'],['Welcher Sketch läuft an Silvester traditionell im deutschen Fernsehen?','Dinner for One','Loriots Weihnachten','Ekel Alfred','Otto – Der Film','🎆 Silvester']]},
 halloween:{name:'Halloween',ic:'🎃',text:'Gruselige Memory-Karten und Spuk-Fragen im Quiz.',mem:['🎃','👻','🦇','🕷️','💀','🧙','🍬','🕸️','🧛','🌕','🍭','🐈‍⬛','🧟','🔮'],q:[['Was sagen Kinder an Halloween an der Haustür?','Süßes oder Saures','Frohe Weihnachten','Gesundheit','Hallo Nachbar','🎃 Halloween'],['Was schnitzt man traditionell an Halloween?','Kürbisse','Äpfel','Melonen','Kartoffeln','🎃 Halloween'],['Am Abend vor welchem Feiertag ist Halloween?','Allerheiligen','Ostern','Pfingsten','Erntedank','🎃 Halloween']]},
 ostern:{name:'Ostern',ic:'🐣',text:'Eiersuche im Memory und Osterfragen im Quiz.',mem:['🐣','🐰','🥚','🌷','🐥','🌼','🍫','🧺','🐑','🌸','🦋','🌱'],q:[['Wer versteckt in Deutschland traditionell die Ostereier?','Der Osterhase','Der Weihnachtsmann','Die Zahnfee','Der Storch','🐣 Ostern'],['Wie lange dauert die Fastenzeit vor Ostern?','40 Tage','7 Tage','30 Tage','100 Tage','🐣 Ostern'],['Was wird beim Eierpecken gemacht?','Eier aneinanderschlagen','Eier bemalen','Eier verstecken','Eier werfen','🐣 Ostern']]}
};
function season(t=new Date()){const m=t.getMonth()+1,d=t.getDate();
  if((m===12&&d>=27)||(m===1&&d<=2))return SEASONS.silvester;
  if(m===12&&d<=26)return SEASONS.xmas;
  if(m===10&&d>=24)return SEASONS.halloween;
  const e=easter(t.getFullYear()),diff=(t-e)/864e5;if(diff>=-7&&diff<=2)return SEASONS.ostern;
  return null}
