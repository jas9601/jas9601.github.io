// Mucki & Mucke – Oberfläche: Heute, Woche, Üben, Coach, Mehr
'use strict';
let TAB='heute';
let tt;function toast(m,ms=2600){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms)}
function confetti(n=70){const cs=['#FF8A65','#FFC857','#9B8CFF','#5DCAA5','#F4F1E8'];for(let i=0;i<n;i++){const c=document.createElement('div');c.className='conf';c.style.left=Math.random()*100+'vw';c.style.background=cs[i%cs.length];c.style.animationDuration=(1.6+Math.random()*1.6)+'s';c.style.animationDelay=Math.random()*.4+'s';document.body.appendChild(c);setTimeout(()=>c.remove(),3800)}}
const COL={fit:'Fitness',git:'Gitarre',sing:'Singen'};

/* ---------- Statistik ---------- */
function streak(){const ds=new Set(S.log.map(l=>l.d));let n=0,k=dkey();if(!ds.has(k))k=addDays(k,-1);while(ds.has(k)){n++;k=addDays(k,-1)}return n}
function minsIn(days,area){const lim=addDays(dkey(),-days+1);return S.log.filter(l=>l.d>=lim&&(!area||l.k===area)).reduce((a,l)=>a+l.min,0)}
function lastDone(pred){const l=S.log.filter(pred).pop();return l?daysBetween(l.d,dkey()):null}

/* ---------- Coach ---------- */
function weakestPair(){const les=LESSONS[S.git.lesson];let w=null;les.pairs.forEach(([a,b])=>{const v=bestCpm(a,b)/Math.max(1,les.cpm);if(!w||v<w.v)w={a,b,v,best:bestCpm(a,b),goal:les.cpm}});return w}
function hints(){
  const H=[],tdy=dkey();
  if(!S.log.length){H.push({e:'👋',t:'Los geht\'s!',x:'Starte einfach mit der ersten Einheit von heute. Ich passe den Plan an, wenn du mir sagst, an welchen Tagen du nicht kannst.'});return H}
  const st=streak();if(st>=3)H.push({e:'🔥',t:st+' Tage am Stück!',x:st>=7?'Wahnsinn. Denk dran: Pausen gehören zum Training. Ein lockerer Dehn-Tag ist kein Rückschritt.':'Bleib dran, Gewohnheiten entstehen in den ersten Wochen.'});
  const lm=lastDone(l=>l.k==='fit'&&(l.id==='mob'));if(lm==null||lm>5)H.push({e:'🧘',t:'Mal wieder dehnen?',x:lm==null?'Du hast noch nie eine Dehn-Einheit gemacht. 5 Minuten reichen schon.':'Letztes Dehnen ist '+lm+' Tage her.',a:'rout:back',al:'Rücken-Retter starten'});
  const lg=lastDone(l=>l.k==='git');if(lg!=null&&lg>=3)H.push({e:'🎸',t:'Deine Finger vermissen die Saiten',x:'Seit '+lg+' Tagen keine Gitarre. Schon 5 Minuten am Tag halten die Hornhaut und die Griffe frisch.',a:'git:changes',al:'5-Minuten-Wechseltraining'});
  const w=weakestPair();if(w&&w.v<1)H.push({e:'🎯',t:'Dein Engpass: '+cn(w.a)+' ↔ '+cn(w.b),x:(w.best?'Rekord '+w.best+', Ziel '+w.goal+'. ':'Noch nicht gemessen. ')+'Tipp: Schau vor dem Wechsel schon auf den nächsten Griff und bewege alle Finger gleichzeitig. Finger, die in beiden Akkorden gleich liegen, bleiben einfach liegen.',a:'git:pair:'+w.a+':'+w.b,al:'Wechsel-Minute'});
  const les=LESSONS[S.git.lesson];if(S.git.lesson<LESSONS.length-1&&les.pairs.length&&les.pairs.every(([a,b])=>bestCpm(a,b)>=les.cpm))H.push({e:'🎓',t:'Lektion geschafft!',x:'Du hast alle Ziele von „'+les.t+'“ erreicht. Bereit für „'+LESSONS[S.git.lesson+1].t+'“?',a:'git:nextles',al:'Nächste Lektion'});
  for(const c in S.fit.ch){const cs=S.fit.ch[c],h=(cs.h||[]).slice(-1)[0];if(!h)continue;const e=EX[h.ex];if(h.ex!==curEx(c))continue;const top=(e.r||e.s)[1];if(h.v.every(v=>v>=top)&&CHAINS[c].l[cs.lv+1]){H.push({e:'⬆️',t:'Bereit für mehr: '+e.n,x:'Letztes Mal alle Sätze am oberen Ende. Nächste Stufe: '+EX[CHAINS[c].l[cs.lv+1]].n+'.',a:'lv:'+c,al:'Hochstufen'});break}}
  if(S.sing.lo==null&&S.log.some(l=>l.k==='sing'))H.push({e:'📏',t:'Stimmumfang messen',x:'Dann weiß ich, welche Töne für dich bequem sind, und kann die Übungen anpassen.',a:'sing:range',al:'Jetzt messen'});
  const hs=S.sing.hits;if(hs.length>=6){const a=hs.slice(0,3).reduce((x,y)=>x+y.a,0)/3,b=hs.slice(-3).reduce((x,y)=>x+y.a,0)/3;if(b>a+5)H.push({e:'📈',t:'Deine Treffsicherheit steigt',x:'Von '+Math.round(a)+'% auf '+Math.round(b)+'%. Das Gehör lernt!'})}
  const wk=minsIn(7);if(wk>0)H.push({e:'⏱️',t:wk+' Minuten diese Woche',x:'Fitness '+minsIn(7,'fit')+' · Gitarre '+minsIn(7,'git')+' · Singen '+minsIn(7,'sing')+' Minuten.'});
  if(S.sing.lo!=null&&S.git.lesson>=4&&!S.log.some(l=>l.k==='git'&&l.id==='tool'))H.push({e:'🎤',t:'Zeit fürs erste Lied mit Gesang',x:'Mit G, C und D kannst du schon viel begleiten. Probier im Songbuch „Swing Low“ oder „Kein schöner Land“.',a:'git:songs',al:'Songbuch'});
  return H}
// Was soll ich jetzt machen? (Zeit in Minuten)
function recommend(m){
  const tdy=logsOn(dkey()),did=k=>tdy.some(l=>l.k===k),w=weakestPair(),out=[];
  if(m<=5){if(!did('git'))out.push({a:w?'git:pair:'+w.a+':'+w.b:'git:chords',t:'🎸 Eine Wechsel-Minute'+(w?' '+cn(w.a)+'↔'+cn(w.b):'')});out.push({a:'rout:hands',t:'🖐️ Gitarrenhände dehnen'});if(!did('sing'))out.push({a:'sing:warm',t:'🎤 Kurz einsingen'});out.push({a:'rout:desk',t:'💺 Schreibtisch-Pause'})}
  else if(m<=10){if(!did('sing'))out.push({a:'sing:hit',t:'🎯 Töne treffen'});out.push({a:'git:songs',t:'🎶 Ein Lied spielen'});out.push({a:'rout:back',t:'🦴 Rücken-Retter'});out.push({a:'sing:iv',t:'👂 Intervalle raten'})}
  else{const p=todayBlocks();p.blocks.filter(b=>!b.done).forEach(b=>out.push({a:'block:'+b.id,t:b.ic+' '+b.t+' ('+b.min+' Min.)'}));if(!did('fit'))out.push({a:'fit:cardio',t:'🫀 Ausdauer-Intervalle'});out.push({a:'git:lesson',t:'🎸 Gitarren-Einheit'});out.push({a:'rout:full',t:'🧘 Komplett-Dehnen'})}
  return out.slice(0,3)}
function act(code,min=20){const[a,b,c,d]=code.split(':');
  if(a==='tab'){TAB=b;render();scrollTo(0,0);return}
  if(a==='block'){const p=todayBlocks().blocks.find(x=>x.id===b);if(p)runSession(p.build(),{plan:true});return}
  if(a==='rout')return runSession(routineSession(b));
  if(a==='lv'){chS(b).lv++;save();toast('Ab jetzt: '+EX[curEx(b)].n+' 💪');render();return}
  if(a==='fit'){if(b==='mob')return runSession(fitSession('mob',min));return runSession(fitSession(b,b==='cardio'?20:30))}
  if(a==='git'){
    if(b==='lesson')return runSession(gitSession(min));
    if(b==='pair')return runSession({k:'git',id:'changes',t:'Wechsel-Training',steps:[{k:'change',a:c,b:d}]});
    if(b==='changes'){const les=LESSONS[S.git.lesson],ps=les.pairs.length?les.pairs:[['Em','Am']];return runSession({k:'git',id:'changes',t:'Wechsel-Training',steps:[{k:'time',kind:'stretch',n:'Hände lockern',s:30,c:STRETCH.wrist.c},...ps.map(([x,y])=>({k:'change',a:x,b:y}))]})}
    if(b==='nextles'){S.git.lesson=Math.min(S.git.lesson+1,LESSONS.length-1);save();confetti();toast('Neue Lektion: '+LESSONS[S.git.lesson].t);render();return}
    if(b==='tune')return runSession({k:'tool',area:'git',col:'git',id:'tool',t:'Stimmgerät',steps:[{k:'tune'}]});
    if(b==='metro')return runSession({k:'tool',area:'git',col:'git',id:'tool',t:'Metronom',steps:[{k:'metro'}]});
    if(b==='songs')return openSongbook();
    if(b==='chords')return openChords();
    if(b==='path')return openPath();
    if(b==='strum')return openStrum()}
  if(a==='sing'){const T={warm:['Einsingen',WARMSING.map(x=>({k:'time',kind:'sing',n:x.n,s:x.s,c:x.c,breath:x.breath}))],hit:['Töne treffen',[{k:'hit',n:10}]],scale:['Tonleitern',[{k:'scale',sc:SCALES[0],reps:6}]],iv:['Intervalle',[{k:'iv',n:12}]],range:['Stimmumfang',[{k:'range'}]],live:['Live-Stimme',[{k:'live'}]]}[b];
    if(b==='live'||b==='range')return runSession({k:'tool',area:'sing',col:'sing',id:'tool',t:T[0],steps:T[1]});
    return runSession({k:'sing',id:b,t:'Singen · '+T[0],steps:T[1]})}}

/* ================= Ansichten ================= */
function render(){
  if(!S.setup){$('#app').innerHTML='';return onboarding()}
  const v={heute:vHeute,woche:vWoche,ueben:vUeben,coach:vCoach,mehr:vMehr}[TAB]();
  $('#app').innerHTML=v;$$('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===TAB));bind()}
function head(t,sub){return`<div class="top"><div><h1>${t}</h1>${sub?`<div class="small muted">${sub}</div>`:''}</div><div class="chip">🔥 ${streak()}</div></div>`}

function vHeute(){
  const k=dkey(),{day,blocks}=todayBlocks(k),h=new Date().getHours(),gr=h<11?'Moin':h<17?'Na':'N\'Abend';
  let s=head(gr+(S.name?', '+esc(S.name):'')+'! 👋',fmtD(k));
  if(day.free){s+=`<div class="card hero"><div class="big">🏖️</div><b>Heute ist frei.</b><p class="small muted">Genieß es! Lust auf was Kleines?</p><div class="btns"><button class="btn ghost" data-act="rout:hands">🖐️ 3 Min. Gitarrenhände</button><button class="btn ghost" data-act="git:songs">🎶 Einfach ein Lied spielen</button></div></div>`}
  else{const done=blocks.filter(b=>b.done).length;
    s+=`<div class="row" style="margin:4px 0 10px"><b>Dein Plan heute · ${day.M} Min.</b><span class="sp"></span><button class="link" data-day="${k}">ändern</button></div>`;
    blocks.forEach(b=>s+=`<button class="blk ${b.k}${b.done?' dn':''}" data-blk="${b.id}"><span class="ic">${b.done?'✅':b.ic}</span><span class="tx"><b>${esc(b.t)}</b><small>${esc(b.sub)}</small></span><span class="mn">${b.min}′</span></button>`);
    if(done===blocks.length&&blocks.length)s+=`<div class="card hero"><div class="big">🏆</div><b>Alles erledigt!</b><p class="small muted">„Läuft bei dir.“ Mehr ist heute nicht nötig, aber erlaubt 😄</p></div>`}
  const H=hints();if(H.length){const x=H[0];s+=`<h2>Dein Coach sagt</h2><div class="card hint"><div class="row"><span class="he">${x.e}</span><b>${esc(x.t)}</b></div><p class="small">${esc(x.x)}</p>${x.a?`<button class="btn sm ghost" data-act="${x.a}">${esc(x.al)}</button>`:''}</div>`}
  s+=`<h2>Diese Woche</h2><div class="week">${planDays(7,addDays(k,-((new Date().getDay()+6)%7))).map(d=>{const L=logsOn(d.k),a=['fit','git','sing'].filter(x=>L.some(l=>l.k===x));return`<div class="wd${d.k===k?' td':''}${d.free?' fr':''}"><small>${WD[kdate(d.k).getDay()]}</small><div class="dots">${['fit','git','sing'].map(x=>`<i class="${x}${a.includes(x)?' on':''}"></i>`).join('')}</div><small>${d.free?'frei':d.M+'′'}</small></div>`}).join('')}</div>`;
  s+=`<h2>Schnell mal was?</h2><div class="pills">${[5,10,20,30].map(m=>`<button class="pill" data-rec="${m}">${m} Min.</button>`).join('')}</div><div id="rec"></div>`;
  return s}

function vWoche(){
  const days=planDays(21);let s=head('Woche 📅','Tippe auf einen Tag, um Zeit oder „frei“ einzustellen');
  let lastW=-1;days.forEach(d=>{const wk=Math.floor(daysBetween('2024-01-01',d.k)/7);if(wk!==lastW){lastW=wk;s+=`<div class="wkh">${d.k===dkey()?'Ab heute':'Woche ab '+fmtD(d.k)}</div>`}
    const L=logsOn(d.k),ov=S.day[d.k]&&S.day[d.k].min!=null;
    s+=`<button class="drow${d.k===dkey()?' td':''}${d.free?' fr':''}" data-day="${d.k}"><span class="dd"><b>${WD[kdate(d.k).getDay()]}</b><small>${kdate(d.k).getDate()}.${kdate(d.k).getMonth()+1}.</small></span>
    <span class="dp">${d.free?'<span class="muted">🏖️ frei</span>':`${d.ft?FT[d.ft].ic+' '+esc(FT[d.ft].n.replace('Kraft: ','')):''}<small>${d.sp.fit?'💪'+d.sp.fit+' ':''}${d.sp.git?'🎸'+d.sp.git+' ':''}${d.sp.sing?'🎤'+d.sp.sing:''}</small>`}</span>
    <span class="dm">${L.length?'✅':''}${d.free?'':d.M+'′'}${ov?'<i class="ovd"></i>':''}</span></button>`});
  s+=`<h2>Standard-Woche</h2><div class="card"><p class="small muted">So viel Zeit planst du normalerweise ein. Einzelne Tage oben ändern geht immer.</p>${[1,2,3,4,5,6,0].map(i=>`<div class="set"><span>${WDL[i]}</span><button class="minbtn" data-wd="${i}">${S.set.wd[i]?S.set.wd[i]+' Min.':'frei'}</button></div>`).join('')}</div>
  <div class="card small muted">💡 <b>So plant die App:</b> Kraft 2–3× pro Woche mit mindestens einem Tag Pause, dazwischen Ausdauer oder Dehnen. Nach 6 Tagen am Stück gibt's einen lockeren Tag. Fällt ein Tag aus, rutscht alles einfach weiter.</div>`;
  return s}

function vUeben(){
  const t=(a,ic,n,d,col)=>`<button class="tile ${col}" data-act="${a}"><span class="ic">${ic}</span><b>${n}</b><small>${d}</small></button>`;
  const lv=S.fit.cardio;
  return head('Üben 🧰','Der Baukasten: alles einzeln, wann du willst')+
  `<h2>💪 Fitness</h2><div class="grid2">${t('fit:A','🏋️','Ganzkörper A','Beine, Drücken, Ziehen, Rumpf','fit')}${t('fit:B','🏋️','Ganzkörper B','Ausfallschritt, Po, Schultern','fit')}${t('fit:cardio','🫀','Ausdauer','Intervalle, Level '+(lv+1),'fit')}${t('extra','🎯','Muskelgruppe','Gezielt einzeln trainieren','fit')}</div>
   <div class="grid2" style="margin-top:10px">${Object.entries(ROUTINES).map(([k,r])=>t('rout:'+k,r.ic,r.n,r.d,'fit')).join('')}${t('walk','🚶','Bewegung eintragen','Spaziergang, Rad, Sport …','fit')}</div>
  <h2>🎸 Gitarre</h2><div class="grid2">${t('git:lesson','📚','Heutige Lektion','Lektion '+(S.git.lesson+1)+': '+esc(LESSONS[S.git.lesson].t),'git')}${t('git:path','🗺️','Lernpfad','Alle '+LESSONS.length+' Lektionen','git')}${t('git:tune','🎯','Stimmgerät','Übers Mikrofon','git')}${t('git:chords','🖐️','Akkorde','Griffbilder & Klang','git')}${t('git:changes','⏱️','Wechsel-Minute','Schneller umgreifen','git')}${t('git:strum','🥁','Rhythmus','Anschlagmuster mit Takt','git')}${t('git:songs','📖','Songbuch','Mit Transponieren & Kapo','git')}${t('git:metro','⏲️','Metronom','40–200 BPM','git')}</div>
  <h2>🎤 Singen</h2><div class="grid2">${t('sing:warm','🌬️','Einsingen','Atmen, Flattern, Summen','sing')}${t('sing:hit','🎯','Töne treffen','Hören & nachsingen','sing')}${t('sing:scale','🎼','Tonleitern','Mit Live-Kurve','sing')}${t('sing:iv','👂','Intervalle','Gehörtraining Level '+(S.sing.iv+1),'sing')}${t('sing:range','📏','Stimmumfang',S.sing.lo!=null?nname(S.sing.lo)+'–'+nname(S.sing.hi):'Noch nicht gemessen','sing')}${t('sing:live','🎙️','Live & Aufnahme','Stimme sehen und anhören','sing')}</div>`}

function vCoach(){
  const H=hints();let s=head('Coach 🧠','Sag mir, was du willst, ich sag dir, wie');
  s+=`<h2>Deine Ziele</h2><p class="small muted" style="margin-top:-4px">Danach richtet sich der Plan (Zeitaufteilung, Übungen, Schwerpunkte).</p><div class="goals">${GOALS.map(g=>`<button class="goal${S.goals.includes(g.id)?' on':''}" data-goal="${g.id}">${g.e} ${esc(g.n)}</button>`).join('')}</div>`;
  const sel=GOALS.filter(g=>S.goals.includes(g.id));if(sel.length)s+=sel.map(g=>`<div class="card"><b>${g.e} ${esc(g.n)}</b><p class="small">${esc(g.tip)}</p></div>`).join('');
  s+=`<h2>Was soll ich jetzt machen?</h2><div class="pills">${[5,10,20,30].map(m=>`<button class="pill" data-rec="${m}">Ich hab ${m} Min.</button>`).join('')}</div><div id="rec"></div>`;
  s+=`<h2>Hinweise für dich</h2>`+H.map(x=>`<div class="card hint"><div class="row"><span class="he">${x.e}</span><b>${esc(x.t)}</b></div><p class="small">${esc(x.x)}</p>${x.a?`<button class="btn sm ghost" data-act="${x.a}">${esc(x.al)}</button>`:''}</div>`).join('');
  s+=`<h2>Dein Stand</h2><div class="card"><b>💪 Kraft-Stufen</b>${Object.keys(CHAINS).map(c=>{const n=CHAINS[c].l.length,lv=clamp(chS(c).lv,0,n-1);return`<div class="lvl" data-chain="${c}"><span>${esc(CHAINS[c].n)}<small>${esc(EX[curEx(c)].n)}</small></span><span class="pips">${CHAINS[c].l.map((x,i)=>`<i class="${i<=lv?'on':''}"></i>`).join('')}</span></div>`}).join('')}<p class="tiny">Tippe auf eine Gruppe, um die Stufe selbst einzustellen.</p></div>
  <div class="card"><b>🎸 Gitarre</b><div class="small">Lektion ${S.git.lesson+1} von ${LESSONS.length}: ${esc(LESSONS[S.git.lesson].t)}</div>${LESSONS[S.git.lesson].pairs.map(([a,b])=>`<div class="bar"><i style="width:${clamp(bestCpm(a,b)/LESSONS[S.git.lesson].cpm*100,0,100)}%"></i><span>${cn(a)}↔${cn(b)}: ${bestCpm(a,b)}/${LESSONS[S.git.lesson].cpm}</span></div>`).join('')}</div>
  <div class="card"><b>🎤 Singen</b><div class="small">Stimmumfang: ${S.sing.lo!=null?nname(S.sing.lo)+' – '+nname(S.sing.hi)+' ('+(S.sing.hi-S.sing.lo)+' Halbtöne, '+voiceType(S.sing.lo,S.sing.hi)+')':'noch nicht gemessen'}<br>Treffsicherheit: ${S.sing.hits.length?S.sing.hits.slice(-3).map(h=>h.a+'%').join(' → '):'–'}<br>Gehör-Level: ${S.sing.iv+1}</div></div>`;
  s+=`<h2>Fragen & Antworten</h2>`+FAQ.map((f,i)=>`<details class="faq"><summary>${esc(f.q)}</summary><div class="small">${f.a}</div>${(f.go||[]).map(g=>`<button class="btn sm ghost" data-act="${g}" style="margin-top:8px">Los geht's →</button>`).join('')}</details>`).join('');
  return s}

function vMehr(){
  const tog=(k,l)=>`<div class="set"><span>${l}</span><button class="tog ${S.set[k]?'on':''}" data-s="${k}"></button></div>`;
  const tot=S.log.reduce((a,l)=>a+l.min,0);
  return head('Mehr ⚙️')+`<div class="card"><b>📊 Statistik</b><div class="stat"><div><b>${minsIn(7)}</b><small>Min. diese Woche</small></div><div><b>${minsIn(30)}</b><small>Min. in 30 Tagen</small></div><div><b>${Math.round(tot/60)}</b><small>Stunden gesamt</small></div></div>
  ${['fit','git','sing'].map(a=>{const m=minsIn(30,a),mx=Math.max(1,minsIn(30,'fit'),minsIn(30,'git'),minsIn(30,'sing'));return`<div class="bar ${a}"><i style="width:${m/mx*100}%"></i><span>${COL[a]}: ${m} Min.</span></div>`}).join('')}</div>
  <div class="card"><b>👤 Du</b><div class="set"><span>Name</span><button class="minbtn" id="nm">${esc(S.name||'–')}</button></div><div class="set"><span>Stimmlage (grob)</span><button class="minbtn" id="vc">${{low:'eher tief',high:'eher hoch',mid:'weiß nicht'}[S.voice]}</button></div></div>
  <div class="card">${tog('snd','🔊 Töne & Signale')}${tog('vib','📳 Vibration')}${tog('talk','🗣️ Sprachansagen beim Training')}${tog('hnames','🇩🇪 Deutsche Notennamen (H statt B)')}</div>
  <div class="card"><b>🎙️ Mikrofon-Test</b><p class="small muted">Für Stimmgerät und Singen braucht die App das Mikro. Hier kannst du's ausprobieren.</p><button class="btn ghost" data-act="sing:live">Mikro testen</button></div>
  <div class="card"><b>💾 Sicherung</b><p class="small muted">Alles bleibt nur auf diesem Handy. Wenn du die App löschst, ist alles weg. Sichere also ab und zu!</p><div class="btns"><button class="btn" id="exp">Als Datei sichern</button><button class="btn ghost" id="imp">Aus Datei laden</button></div><input type="file" id="file" accept=".json,application/json" hidden></div>
  <div class="card"><button class="btn ghost" id="reset">🗑️ Alles zurücksetzen</button></div>
  <p class="tiny center">Mucki & Mucke ${VERSION} · ${S.log.length} Einheiten<br>Sport ist Mord? Nicht mit Musik. 💪🎸🎤</p>`}

/* ---------- Ereignisse ---------- */
function bind(){
  $$('[data-act]').forEach(b=>b.onclick=()=>{const a=b.dataset.act;if(a==='extra')return pickChains();if(a==='walk')return logWalk();act(a)});
  $$('[data-blk]').forEach(b=>b.onclick=()=>{const p=todayBlocks().blocks.find(x=>x.id===b.dataset.blk);if(!p)return;if(p.done)return sheet(`<h2>${p.ic} Schon erledigt!</h2><p class="muted">Nochmal machen? Zählt dann als Extra.</p><div class="btns"><button class="btn ${p.k}" id="again">Nochmal</button></div>`,s=>{$('#again').onclick=()=>{s.remove();guard();runSession(p.build())}});runSession(p.build(),{plan:true})});
  $$('[data-day]').forEach(b=>b.onclick=()=>daySheet(b.dataset.day));
  $$('[data-wd]').forEach(b=>b.onclick=()=>minSheet('Standard: '+WDL[b.dataset.wd],S.set.wd[b.dataset.wd],v=>{S.set.wd[b.dataset.wd]=v;save();render()}));
  $$('[data-rec]').forEach(b=>b.onclick=()=>{$$('[data-rec]').forEach(x=>x.classList.toggle('on',x===b));const r=recommend(+b.dataset.rec);$('#rec').innerHTML=r.map(x=>`<button class="btn ghost recb" data-act2="${x.a}">${esc(x.t)}</button>`).join('');$$('[data-act2]').forEach(x=>x.onclick=()=>act(x.dataset.act2,+b.dataset.rec))});
  $$('[data-goal]').forEach(b=>b.onclick=()=>{const g=b.dataset.goal;S.goals=S.goals.includes(g)?S.goals.filter(x=>x!==g):[...S.goals,g];save();render()});
  $$('[data-chain]').forEach(b=>b.onclick=()=>chainSheet(b.dataset.chain));
  $$('[data-s]').forEach(b=>b.onclick=()=>{S.set[b.dataset.s]=!S.set[b.dataset.s];save();render();if(b.dataset.s==='snd')beep(800);if(b.dataset.s==='vib')vib(60);if(b.dataset.s==='talk')say('Hallo, ich bin dein Trainer.')});
  if($('#nm'))$('#nm').onclick=()=>sheet(`<h2>Wie heißt du?</h2><input class="txt" id="nmi" value="${esc(S.name)}" maxlength="20"><div class="btns"><button class="btn git" id="nmok">Speichern</button></div>`,s=>{$('#nmok').onclick=()=>{S.name=$('#nmi').value.trim();save();s.remove();guard();render()}});
  if($('#vc'))$('#vc').onclick=()=>{S.voice={mid:'low',low:'high',high:'mid'}[S.voice];save();render()};
  if($('#exp'))$('#exp').onclick=()=>{try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=`MuckiMucke-Sicherung-${dkey()}.json`;document.body.appendChild(a);a.click();a.remove();toast('Sicherung gespeichert 💾')}catch(e){toast('Ging nicht 😬')}};
  if($('#imp')){$('#imp').onclick=()=>$('#file').click();$('#file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!d||!d.v||!Array.isArray(d.log))throw 0;S=d;fix();save();toast('Sicherung geladen ✅');render()}catch(err){toast('Das ist keine Mucki-&-Mucke-Sicherung 🤔')}e.target.value=''}}
  if($('#reset'))$('#reset').onclick=()=>sheet(`<h2>Wirklich alles löschen?</h2><p class="muted">Plan, Fortschritt, Lieder: alles weg. Mach vorher lieber eine Sicherung.</p><div class="btns"><button class="btn bad" id="rs">Ja, alles löschen</button></div>`,s=>{$('#rs').onclick=()=>{localStorage.removeItem(KEY);load();s.remove();guard();render()}});
}

/* ---------- Blätter (Bottom Sheets) ---------- */
function sheet(html,init){const bg=document.createElement('div');bg.className='sheetbg';bg.innerHTML=`<div class="sheet"><div class="grab"></div>${html}</div>`;document.body.appendChild(bg);bg.onclick=e=>{if(e.target===bg&&S.setup){bg.remove();guard()}};guard();init&&init(bg);return bg}
const MINS=[0,10,15,20,30,45,60,75,90,120];
function minSheet(title,cur,cb,extra=''){sheet(`<h2>${esc(title)}</h2><div class="mins">${MINS.map(m=>`<button class="pill${m===cur?' on':''}" data-m="${m}">${m?m+' Min.':'🏖️ frei'}</button>`).join('')}</div>${extra}`,s=>{s.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{cb(+b.dataset.m);s.remove();guard()});const r=s.querySelector('#rst');if(r)r.onclick=()=>{cb(null);s.remove();guard()}})}
function daySheet(k){const ov=S.day[k]&&S.day[k].min!=null;minSheet(fmtD(k)+': wie viel Zeit?',dayMin(k),v=>{if(v==null)delete S.day[k];else S.day[k]={min:v};save();render();toast(v===0?'Tag ist frei, der Plan rutscht weiter 🏖️':'Plan angepasst ✅')},ov?`<div class="btns"><button class="btn ghost sm" id="rst">↺ Zurück auf Standard (${S.set.wd[kdate(k).getDay()]||'frei'}${S.set.wd[kdate(k).getDay()]?' Min.':''})</button></div>`:'')}
function chainSheet(c){const ch=CHAINS[c],cs=chS(c);sheet(`<h2>${esc(ch.n)}</h2><p class="small muted">Welche Stufe passt zu dir?</p>${ch.l.map((id,i)=>`<button class="opt${i===cs.lv?' on':''}" data-i="${i}"><b>${i+1}. ${esc(EX[id].n)}</b><small>${EX[id].r?EX[id].r.join('–')+' Wdh.':EX[id].s.join('–')+' Sek.'}${EX[id].db?' · Hanteln':''}</small></button>`).join('')}`,s=>{s.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{cs.lv=+b.dataset.i;save();s.remove();guard();render()})})}
function pickChains(){const sel=new Set();sheet(`<h2>🎯 Muskelgruppen wählen</h2><div class="goals">${Object.entries(CHAINS).map(([k,c])=>`<button class="goal" data-c="${k}">${esc(c.n)}</button>`).join('')}</div><div class="set"><span>Sätze</span><span class="row" style="gap:6px">${[2,3,4].map(n=>`<button class="pill${n===3?' on':''}" data-n="${n}">${n}</button>`).join('')}</span></div><div class="btns"><button class="btn fit" id="cgo">Los geht's</button></div>`,s=>{let n=3;
  s.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const k=b.dataset.c;sel.has(k)?sel.delete(k):sel.add(k);b.classList.toggle('on')});s.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{n=+b.dataset.n;s.querySelectorAll('[data-n]').forEach(x=>x.classList.toggle('on',x===b))});
  $('#cgo').onclick=()=>{if(!sel.size)return toast('Wähl mindestens eine Gruppe');s.remove();runSession(chainSession([...sel],n))}})}
function logWalk(){sheet(`<h2>🚶 Bewegung eintragen</h2><p class="small muted">Spaziergang, Radfahren, Fußball, Tanzen: Alles zählt!</p><div class="mins">${[15,20,30,45,60,90].map(m=>`<button class="pill" data-w="${m}">${m} Min.</button>`).join('')}</div>`,s=>{s.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{S.log.push({t:Date.now(),d:dkey(),k:'fit',id:'walk',min:+b.dataset.w});save();s.remove();guard();toast('Eingetragen 💪');render()})})}

/* ---------- Gitarren-Seiten (eigene Overlays) ---------- */
function page(title,col,html,init){openOv(title,col);$('#ob').innerHTML=html;$('#of').innerHTML='';P=null;init&&init()}
function openChords(){const L=S.git.lesson;page('Akkorde','git',LESSONS.map((l,i)=>l.ch.length?`<h2 class="${i>L?'muted':''}">${i+1}. ${esc(l.t)}${i>L?' 🔒':''}</h2><div class="cgrid">${l.ch.map(c=>`<button class="cbox" data-c="${c}">${chordSVG(c,92)}</button>`).join('')}</div>`:'').join('')+'<p class="tiny center">Tippe auf einen Akkord zum Anhören</p>',()=>$$('[data-c]').forEach(b=>b.onclick=()=>{strum(b.dataset.c);sheetChord(b.dataset.c)}))}
function sheetChord(c){sheet(`<div class="center">${chordSVG(c,180)}</div><p class="center">${esc(CHORDS[c].d)}</p><div class="btns"><button class="btn git" id="sc">🔊 Nochmal hören</button></div>`,s=>{$('#sc').onclick=()=>strum(c)})}
function openPath(){const L=S.git.lesson;page('Lernpfad','git',LESSONS.map((l,i)=>`<div class="card les${i===L?' cur':''}${i>L?' lock':''}"><div class="row"><b>${i+1}. ${esc(l.t)}</b><span class="sp"></span>${i<L?'✅':i===L?'<span class="tag">aktuell</span>':'🔒'}</div><div class="row" style="flex-wrap:wrap;gap:4px;margin:8px 0">${l.ch.map(c=>chordSVG(c,58)).join('')}</div><ul class="cues">${l.learn.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="small"><b>Ziel:</b> ${esc(l.goal)}</div>${i!==L?`<button class="btn sm ghost" data-les="${i}" style="margin-top:8px">${i<L?'Zurück zu dieser Lektion':'Hierhin springen'}</button>`:''}</div>`).join(''),()=>$$('[data-les]').forEach(b=>b.onclick=()=>{S.git.lesson=+b.dataset.les;save();toast('Lektion '+(S.git.lesson+1)+' ist jetzt aktiv');openPath()}))}
function openStrum(){page('Rhythmus','git',`<p class="small muted">Wähl ein Anschlagmuster. Die App gibt den Takt vor und zeigt dir, wann ↓ und wann ↑.</p>`+Object.entries(PATTERNS).map(([k,p])=>`<button class="opt" data-p="${k}"><b>${esc(p.n)}</b><small>${p.pick?'p-i-m-a':p.s.split('').map(x=>x==='D'?'↓':x==='U'?'↑':'·').join(' ')}</small></button>`).join(''),()=>$$('[data-p]').forEach(b=>b.onclick=()=>{const les=LESSONS[S.git.lesson],k=[...knownChords()];const ch=les.pairs[0]||k.slice(-2);runSession({k:'tool',area:'git',col:'git',id:'tool',t:'Rhythmus',steps:[{k:'strum',p:b.dataset.p,ch:ch.length?ch:['Em'],bpm:70}]},{back:openStrum})}))}
function openSongbook(){const k=knownChords();
  page('Songbuch','git',`<p class="small muted">✅ = mit deinen Akkorden spielbar. Eigene Lieder kannst du einfach einfügen (Akkorde über dem Text, wie im Internet üblich).</p>`+allSongs().map(s=>{const ch=songChords(s.txt),ok=ch.every(c=>k.has(c));return`<button class="opt" data-song="${esc(s.id)}"><b>${ok?'✅ ':''}${esc(s.t)}</b><small>${ch.map(cn).join(' · ')}${s.own?' · eigenes':''}</small></button>`}).join('')+`<div class="btns"><button class="btn git" id="addsong">＋ Eigenes Lied hinzufügen</button></div>`,()=>{
  $$('[data-song]').forEach(b=>b.onclick=()=>{const s=allSongs().find(x=>x.id===b.dataset.song);const own=s.own;sheet(`<h2>${esc(s.t)}</h2><div class="btns"><button class="btn git" id="sp">🎸 Spielen</button>${own?'<button class="btn ghost" id="se">✏️ Bearbeiten</button><button class="btn bad" id="sd">🗑️ Löschen</button>':''}</div>`,sh=>{$('#sp').onclick=()=>{sh.remove();runSession({k:'tool',area:'git',col:'git',id:'tool',t:s.t,steps:[{k:'song',id:s.id}]},{back:openSongbook})};if(own){$('#se').onclick=()=>{sh.remove();songEditor(s)};$('#sd').onclick=()=>{S.git.songs=S.git.songs.filter(x=>x.id!==s.id);save();sh.remove();guard();openSongbook()}}})});
  $('#addsong').onclick=()=>songEditor(null)})}
function songEditor(s){sheet(`<h2>${s?'Lied bearbeiten':'Eigenes Lied'}</h2><input class="txt" id="st" placeholder="Titel" value="${esc(s?s.t:'')}"><textarea class="txt ta" id="sx" placeholder="Akkorde über dem Text einfügen, z.&nbsp;B.&#10;G        C&#10;Hier steht der Text&#10;&#10;oder so: [G]Hier steht [C]der Text">${esc(s?s.txt:'')}</textarea><p class="tiny">Tipp: Akkorde & Text aus dem Internet kopieren und hier einfügen. Die App erkennt das Format selbst.</p><div class="btns"><button class="btn git" id="ss">Speichern</button></div>`,sh=>{
  $('#ss').onclick=()=>{const t=$('#st').value.trim(),x=chordsOverLyrics($('#sx').value.trim());if(!t||!x)return toast('Titel und Text bitte 🙂');if(!songChords(x).length)return toast('Keine Akkorde gefunden 🤔');
    if(s){s.t=t;s.txt=x}else S.git.songs.push({id:'own'+Date.now(),t,by:'eigenes Lied',txt:x,own:1,pat:'p3',bpm:80});save();sh.remove();guard();openSongbook();toast('Gespeichert 🎶')}})}

/* ---------- Einrichtung ---------- */
function onboarding(){let step=0;const d={name:'',voice:'mid',wd:{...S.set.wd},goals:[]};
  const bg=sheet('',null);bg.classList.add('ob');const box=bg.querySelector('.sheet');
  const draw=()=>{if(step===0)box.innerHTML=`<div class="center"><img src="icon-192.png" class="obicon"><h2>Willkommen bei Mucki & Mucke!</h2><p class="muted">Fitness, Gitarre und Singen in einer App. Ich plan dir jeden Tag eine kleine Einheit und berate dich unterwegs.</p></div><input class="txt" id="n" placeholder="Wie heißt du?" maxlength="20" value="${esc(d.name)}"><div class="btns"><button class="btn git" id="go">Weiter</button></div>`;
    if(step===1)box.innerHTML=`<h2>Wie viel Zeit hast du?</h2><p class="small muted">Pro Tag, als Standard. Freie Tage stellst du später in der Woche ein, der Plan passt sich an.</p>${[1,2,3,4,5,6,0].map(i=>`<div class="set"><span>${WDL[i]}</span><span class="row" style="gap:4px">${[0,30,45,60].map(m=>`<button class="pill${d.wd[i]===m?' on':''}" data-d="${i}" data-m="${m}">${m||'frei'}</button>`).join('')}</span></div>`).join('')}<div class="btns"><button class="btn git" id="go">Weiter</button></div>`;
    if(step===2)box.innerHTML=`<h2>Was willst du erreichen?</h2><p class="small muted">Mehrere gehen. Kannst du jederzeit im Coach ändern.</p><div class="goals">${GOALS.map(g=>`<button class="goal${d.goals.includes(g.id)?' on':''}" data-g="${g.id}">${g.e} ${esc(g.n)}</button>`).join('')}</div><div class="btns"><button class="btn git" id="go">Weiter</button></div>`;
    if(step===3)box.innerHTML=`<h2>Deine Stimme</h2><p class="small muted">Nur als Startwert für die Singübungen, später misst die App genau nach.</p>${[['low','🐻 Eher tief','typisch Männerstimme'],['high','🐦 Eher hoch','typisch Frauenstimme'],['mid','🤷 Weiß nicht','Mittelwert']].map(([k,n,s])=>`<button class="opt${d.voice===k?' on':''}" data-v="${k}"><b>${n}</b><small>${s}</small></button>`).join('')}<div class="btns"><button class="btn git" id="go">Los geht's! 🚀</button></div>`;
    box.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{d.wd[b.dataset.d]=+b.dataset.m;draw()});
    box.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const g=b.dataset.g;d.goals=d.goals.includes(g)?d.goals.filter(x=>x!==g):[...d.goals,g];draw()});
    box.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{d.voice=b.dataset.v;draw()});
    $('#go').onclick=()=>{if(step===0)d.name=$('#n').value.trim();if(step<3){step++;draw();return}
      S.name=d.name;S.voice=d.voice;S.set.wd=d.wd;S.goals=d.goals;S.setup=true;S.start=dkey();save();bg.remove();render();confetti()}};
  draw()}

/* ---------- Navigation & Zurück-Taste ---------- */
$$('nav button').forEach(b=>b.onclick=()=>{TAB=b.dataset.t;render();scrollTo(0,0)});
$('#ovx').onclick=()=>{if(P&&P.live&&!P.finished&&P.i>0&&Date.now()-backT>2500){backT=Date.now();toast('Nochmal ✕ = Einheit abbrechen',2200);return}closeOv()};
let backT=0;
function guard(){history.pushState({mm:1},'')}
function onBack(){
  const sh=[...document.querySelectorAll('.sheetbg')].pop();
  if(sh&&S.setup){sh.remove();return guard()}
  if(ov().classList.contains('on')){if(P&&P.live&&!P.finished&&P.i>0&&Date.now()-backT>2500){backT=Date.now();toast('Nochmal zurück = Einheit abbrechen',2200);return guard()}backT=0;closeOv();return guard()}
  if(TAB!=='heute'){TAB='heute';render();scrollTo(0,0);return guard()}
  backT=Date.now();toast('Nochmal zurück zum Beenden 👋',2200);setTimeout(()=>{if(!history.state||!history.state.mm)guard()},2500)}
addEventListener('popstate',onBack);
if(!history.state||!history.state.mm){history.replaceState({base:1},'');guard()}

load();render();
const framed=window.self!==window.top;
if(!framed&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
