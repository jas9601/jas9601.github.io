// Klangkörper – Oberfläche: Sport, Gitarre, Singen, Kalender, Mehr
'use strict';
let TAB='fit',CALM=null;
let tt;function toast(m,ms=2600){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms)}
function confetti(n=70){const cs=['#ff4fa3','#2de2e6','#a98bff','#ffe14f','#ece9ff'];for(let i=0;i<n;i++){const c=document.createElement('div');c.className='conf';c.style.left=Math.random()*100+'vw';c.style.background=cs[i%cs.length];c.style.animationDuration=(1.6+Math.random()*1.6)+'s';c.style.animationDelay=Math.random()*.4+'s';document.body.appendChild(c);setTimeout(()=>c.remove(),3800)}}
const AN={fit:{n:'Sport',ic:'💪'},git:{n:'Gitarre',ic:'🎸'},sing:{n:'Singen',ic:'🎤'}};

/* ---------- Statistik ---------- */
function streak(a){const ds=new Set(S.log.filter(l=>!a||l.k===a).map(l=>l.d));let n=0,k=dkey();if(!ds.has(k))k=addDays(k,-1);while(ds.has(k)){n++;k=addDays(k,-1)}return n}
function minsIn(days,area){const lim=addDays(dkey(),-days+1);return S.log.filter(l=>l.d>=lim&&(!area||l.k===area)).reduce((a,l)=>a+l.min,0)}
function lastDone(pred){const l=S.log.filter(pred).pop();return l?daysBetween(l.d,dkey()):null}

/* ---------- Coach ---------- */
function weakestPair(){const les=LESSONS[S.git.lesson];let w=null;les.pairs.forEach(([a,b])=>{const v=bestCpm(a,b)/Math.max(1,les.cpm);if(!w||v<w.v)w={a,b,v,best:bestCpm(a,b),goal:les.cpm}});return w}
function hints(area){
  const H=[],has=S.log.some(l=>l.k===area);
  if(area==='fit'){
    if(!has)H.push({e:'👋',t:'Los geht\'s!',x:'Starte mit der Einheit von heute. Kraft kommt 2–3× pro Woche, dazwischen Ausdauer und lockere Tage. Kannst du an einem Tag nicht, trag es im Kalender ein.'});
    const st=streak('fit');if(st>=3)H.push({e:'🔥',t:st+' Sporttage am Stück!',x:st>=6?'Stark. Denk dran: Muskeln wachsen in der Pause. Ein lockerer Tag ist kein Rückschritt.':'Bleib dran, die ersten Wochen sind die wichtigsten.'});
    const lm=lastDone(l=>l.k==='fit'&&l.id==='mob');if(has&&(lm==null||lm>6))H.push({e:'🧘',t:'Mal ausgiebig dehnen?',x:lm==null?'Du hattest noch keinen lockeren Dehn-Tag. Der „Rücken-Retter“ dauert 8 Minuten.':'Letzter Dehn-Tag ist '+lm+' Tage her.',a:'rout:back',al:'Rücken-Retter starten'});
    for(const c in S.fit.ch){if(!CHAINS[c])continue;const cs=S.fit.ch[c],h=(cs.h||[]).slice(-1)[0];if(!h||h.ex!==curEx(c))continue;const e=EX[h.ex],top=(e.r||e.s)[1];if(h.v.every(v=>v>=top)&&CHAINS[c].l[cs.lv+1]){H.push({e:'⬆️',t:'Bereit für mehr: '+e.n,x:'Letztes Mal alle Sätze am oberen Ende. Nächste Stufe: '+EX[CHAINS[c].l[cs.lv+1]].n+'.',a:'lv:'+c,al:'Hochstufen'});break}}
    const wk=minsIn(7,'fit');if(wk)H.push({e:'⏱️',t:wk+' Minuten Sport in 7 Tagen',x:wk>=240?'Damit liegst du über der WHO-Empfehlung von 150 Minuten. 💪':'Die WHO empfiehlt mindestens 150 Minuten Bewegung pro Woche. Spaziergänge zählen mit!'})}
  if(area==='git'){
    if(!has)H.push({e:'👋',t:'Erste Lektion wartet',x:'Gitarre lebt vom täglichen Üben, lieber 15 Minuten jeden Tag als 2 Stunden am Sonntag. Fang mit dem Stimmen an, dann zeigt dir die App Schritt für Schritt alles.'});
    const lg=lastDone(l=>l.k==='git');if(lg!=null&&lg>=3)H.push({e:'🎸',t:'Deine Finger vermissen die Saiten',x:'Seit '+lg+' Tagen keine Gitarre. Schon 5 Minuten am Tag halten die Hornhaut und die Griffe frisch.',a:'git:changes',al:'5-Minuten-Wechseltraining'});
    const w=weakestPair();if(w&&w.v<1&&has)H.push({e:'🎯',t:'Dein Engpass: '+cn(w.a)+' ↔ '+cn(w.b),x:(w.best?'Rekord '+w.best+', Ziel '+w.goal+'. ':'Noch nicht gemessen. ')+'Tipp: Schau vor dem Wechsel schon auf den nächsten Griff und bewege alle Finger gleichzeitig. Finger, die in beiden Akkorden gleich liegen, bleiben liegen.',a:'git:pair:'+w.a+':'+w.b,al:'Wechsel-Minute'});
    const les=LESSONS[S.git.lesson];if(S.git.lesson<LESSONS.length-1&&les.pairs.length&&les.pairs.every(([a,b])=>bestCpm(a,b)>=les.cpm))H.push({e:'🎓',t:'Lektion geschafft!',x:'Alle Ziele von „'+les.t+'“ erreicht. Bereit für „'+LESSONS[S.git.lesson+1].t+'“?',a:'git:nextles',al:'Nächste Lektion'});
    if(S.git.lesson>=4)H.push({e:'🎤',t:'Zeit für Lieder mit Gesang',x:'Mit G, C und D kannst du schon viel begleiten. Eigene Lieder importierst du im Songbuch.',a:'git:songs',al:'Songbuch'})}
  if(area==='sing'){
    if(S.sing.lo==null)H.push({e:'📏',t:'Erst mal Stimmumfang messen',x:'Dann weiß die App, welche Töne für dich bequem sind, und passt alle Übungen daran an. Dauert 2 Minuten.',a:'sing:range',al:'Jetzt messen'});
    const hs=S.sing.hits;if(hs.length>=6){const a=hs.slice(0,3).reduce((x,y)=>x+y.a,0)/3,b=hs.slice(-3).reduce((x,y)=>x+y.a,0)/3;if(b>a+5)H.push({e:'📈',t:'Deine Treffsicherheit steigt',x:'Von '+Math.round(a)+'% auf '+Math.round(b)+'%. Das Gehör lernt!'})}
    const ls=lastDone(l=>l.k==='sing');if(ls!=null&&ls>=4)H.push({e:'🎶',t:'Stimme aufwärmen?',x:'Seit '+ls+' Tagen nicht gesungen. 5 Minuten Einsingen halten die Stimme geschmeidig.',a:'sing:warm',al:'Einsingen'});
    if(S.sing.lo!=null&&!hs.length)H.push({e:'🎯',t:'Töne treffen ausprobieren',x:'Die Live-Kurve zeigt dir sofort, ob du drüber oder drunter liegst. Das schnellste Feedback, das es gibt.',a:'sing:hit',al:'Los'})}
  return H}
function recommend(area,m){const o=[];
  if(area==='fit'){if(m<=5)o.push({a:'rout:desk',t:'💺 Schreibtisch-Pause'},{a:'rout:hands',t:'🖐️ Hände & Unterarme'});else if(m<=10)o.push({a:'rout:back',t:'🦴 Rücken-Retter'},{a:'fitq:cardio:10',t:'🫀 Kurze Intervalle'});else if(m<=20)o.push({a:'fitq:cardio:20',t:'🫀 Ausdauer 20 Min.'},{a:'fitq:A:20',t:'🏋️ Kraft kompakt'},{a:'rout:full',t:'🧘 Komplett-Dehnen'});else o.push({a:'fitq:'+(lastDone(l=>l.k==='fit'&&isStr(l.id))===0?'cardio':'A')+':'+m,t:'💪 Volle Einheit ('+m+' Min.)'},{a:'fitq:cardio:'+m,t:'🫀 Ausdauer ('+m+' Min.)'})}
  if(area==='git'){const w=weakestPair();if(m<=5)o.push({a:w?'git:pair:'+w.a+':'+w.b:'git:chords',t:'⏱️ Eine Wechsel-Minute'+(w?' '+cn(w.a)+'↔'+cn(w.b):'')},{a:'git:tune',t:'🎯 Nur stimmen & klimpern'});else if(m<=10)o.push({a:'git:changes',t:'⏱️ Alle Wechsel der Lektion'},{a:'git:songs',t:'🎶 Ein Lied spielen'});else o.push({a:'gitq:'+m,t:'📚 Lektion ('+m+' Min.)'},{a:'git:songs',t:'🎶 Lieder spielen'})}
  if(area==='sing'){if(m<=5)o.push({a:'sing:warm',t:'🌬️ Einsingen'},{a:'sing:iv',t:'👂 Intervalle raten'});else if(m<=10)o.push({a:'sing:hit',t:'🎯 Töne treffen'},{a:'sing:scale',t:'🎼 Tonleitern'});else o.push({a:'singq:'+m,t:'🎤 Komplette Einheit ('+m+' Min.)'},{a:'sing:live',t:'🎙️ Singen & aufnehmen'})}
  return o}
function act(code){const[a,b,c,d]=code.split(':');
  if(a==='tab'){TAB=b;render();scrollTo(0,0);return}
  if(a==='week')return openWeek(b);
  if(a==='plan'){const t=areaToday(b);if(t.build)runSession(t.build(),{plan:true});return}
  if(a==='rout')return runSession(routineSession(b));
  if(a==='lv'){chS(b).lv++;save();toast('Ab jetzt: '+EX[curEx(b)].n+' 💪');render();return}
  if(a==='fitq')return runSession(fitSession(b,+c));
  if(a==='gitq')return runSession(gitSession(+b));
  if(a==='singq')return runSession(singSession(+b));
  if(a==='fit')return pickFit(b);
  if(a==='git'){
    if(b==='lesson')return runSession(gitSession(Math.max(15,dayMin(dkey(),'git'))));
    if(b==='pair')return runSession({k:'git',id:'changes',t:'Wechsel-Training',steps:[{k:'change',a:c,b:d}]});
    if(b==='changes'){const les=LESSONS[S.git.lesson],ps=les.pairs.length?les.pairs:[['Em','Am']];return runSession({k:'git',id:'changes',t:'Wechsel-Training',steps:[{k:'time',kind:'stretch',n:'Hände lockern',s:30,c:STRETCH.wrist.c},...ps.map(([x,y])=>({k:'change',a:x,b:y}))]})}
    if(b==='nextles'){S.git.lesson=Math.min(S.git.lesson+1,LESSONS.length-1);save();confetti();toast('Neue Lektion: '+LESSONS[S.git.lesson].t);render();return}
    if(b==='check')return runSession({k:'tool',area:'git',col:'git',id:'tool',t:'Akkord-Check',steps:[{k:'ccheck',c:c||null}]});
    if(b==='tune')return runSession({k:'tool',area:'git',col:'git',id:'tool',t:'Stimmgerät',steps:[{k:'tune'}]});
    if(b==='metro')return runSession({k:'tool',area:'git',col:'git',id:'tool',t:'Metronom',steps:[{k:'metro'}]});
    if(b==='songs')return openSongbook();if(b==='chords')return openChords();if(b==='path')return openPath();if(b==='strum')return openStrum()}
  if(a==='sing'&&b==='kara')return openKaraoke();
  if(a==='sing'){const T={warm:['Einsingen',WARMSING.map(x=>({k:'time',kind:'sing',n:x.n,s:x.s,c:x.c,breath:x.breath}))],hit:['Töne treffen',[{k:'hit',n:10}]],scale:['Tonleitern',[{k:'scale',sc:SCALES[0],reps:6}]],iv:['Intervalle',[{k:'iv',n:12}]],range:['Stimmumfang',[{k:'range'}]],live:['Live-Stimme',[{k:'live'}]]}[b];
    if(b==='live'||b==='range')return runSession({k:'tool',area:'sing',col:'sing',id:'tool',t:T[0],steps:T[1]});
    return runSession({k:'sing',id:b,t:'Singen · '+T[0],steps:T[1]})}}

/* ================= Ansichten ================= */
function render(){
  if(!S.setup){$('#app').innerHTML='';return onboarding()}
  $('#app').innerHTML=(TAB==='kal'?vKal():TAB==='mehr'?vMehr():vArea(TAB));
  $$('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===TAB));document.body.dataset.area=TAB;bind()}
function head(t,sub,chip){return`<div class="top"><div><h1>${t}</h1>${sub?`<div class="small muted">${sub}</div>`:''}</div>${chip!=null?`<div class="chip">🔥 ${chip}</div>`:''}</div>`}
const tile=(a,ic,n,d,col)=>`<button class="tile ${col}" data-act="${a}"><span class="ic">${ic}</span><b>${n}</b><small>${d}</small></button>`;
function nextDays(a){const k=dkey(),days=a==='fit'?planDays(7,k):Array.from({length:7},(_,i)=>{const kk=addDays(k,i),M=dayMin(kk,a);return{k:kk,M,free:M<=0}});
  return`<div class="week">${days.map(d=>{const dn=logsOn(d.k).some(l=>l.k===a);return`<button class="wd${d.k===k?' td':''}${d.free?' fr':''}" data-day="${d.k}"><small>${WD[kdate(d.k).getDay()]}</small><span class="wi">${dn?'✅':d.free?'–':a==='fit'&&d.ft?FT[d.ft].ic:AN[a].ic}</span><small>${d.free?'frei':d.M+'′'}</small></button>`}).join('')}</div>`}

function vArea(a){
  const k=dkey(),T=areaToday(a,k),h=new Date().getHours(),gr=h<11?'Moin':h<17?'Na':'N\'Abend';
  let s=head(AN[a].ic+' '+AN[a].n,(a==='fit'?gr+(S.name?', '+esc(S.name):'')+'! · ':'')+fmtD(k),streak(a));
  // Heute
  if(T.free)s+=`<div class="card hero"><div class="big">🏖️</div><b>Heute ist ${AN[a].n} frei.</b><p class="small muted">Lust auf was Kleines? Unten im Baukasten oder bei „Ich hab … Min.“.</p><button class="link" data-day="${k}">Zeit für heute einstellen</button></div>`;
  else{s+=`<div class="row" style="margin:4px 0 8px"><b>Heute · ${T.M} Min.</b><span class="sp"></span><button class="link" data-day="${k}">ändern</button></div>
    <button class="blk ${a}${T.done?' dn':''}" data-act="plan:${a}"><span class="ic">${T.done?'✅':T.ic}</span><span class="tx"><b>${esc(T.t)}</b><small>${esc(T.sub)}</small></span><span class="mn">▶</span></button>`;
    if(T.done)s+=`<p class="center small muted">Erledigt! „Läuft bei dir.“ 😎 Mehr geht immer, muss aber nicht.</p>`}
  if(a==='fit')s+=`<h2>🎯 Worauf hast du heute Lust?</h2><div class="card focuscard"><div class="row" style="gap:8px"><input class="txt" id="fq" placeholder="z. B. „heute Arme, 30 Min.“" enterkeyhint="go"><button class="btn fit sm" id="fgo">Los</button></div><div class="fchips">${Object.entries(FOCUS).map(([k,f])=>`<button class="pill" data-focus="${k}">${f.ic} ${esc(f.n)}</button>`).join('')}</div></div>`;
  s+=`<div class="row"><h2>Die nächsten Tage</h2><span class="sp"></span><button class="link" data-act="week:${a}">normale Woche ✏️</button></div>${nextDays(a)}`;
  const H=hints(a);if(H.length)s+=`<h2>Dein Coach sagt</h2>`+H.slice(0,2).map(x=>`<div class="card hint"><div class="row"><span class="he">${x.e}</span><b>${esc(x.t)}</b></div><p class="small">${esc(x.x)}</p>${x.a?`<button class="btn sm ghost" data-act="${x.a}">${esc(x.al)}</button>`:''}</div>`).join('');
  s+=`<h2>Ich hab gerade …</h2><div class="pills">${[5,10,20,30,60].filter(m=>a==='fit'||m<=30).map(m=>`<button class="pill" data-rec="${m}">${m} Min.</button>`).join('')}</div><div id="rec"></div>`;
  s+=`<h2>🧰 Baukasten</h2>`+baukasten(a);
  s+=`<h2>🎯 Ziele</h2><div class="goals">${GOALS.filter(g=>g.a===a).map(g=>`<button class="goal${S.goals.includes(g.id)?' on':''}" data-goal="${g.id}">${g.e} ${esc(g.n)}</button>`).join('')}</div>`+GOALS.filter(g=>g.a===a&&S.goals.includes(g.id)).map(g=>`<div class="card small" style="margin-top:8px"><b>${g.e} ${esc(g.n)}:</b> ${esc(g.tip)}</div>`).join('');
  s+=`<h2>📈 Dein Stand</h2>`+stand(a);
  s+=`<h2>❓ Fragen & Antworten</h2>`+FAQ.filter(f=>f.a2===a||f.a2==='all').map(f=>`<details class="faq"><summary>${esc(f.q)}</summary><div class="small">${f.a}</div>${(f.go||[]).map(g=>`<button class="btn sm ghost" data-act="${g}" style="margin-top:8px">Los geht's →</button>`).join('')}</details>`).join('');
  return s}
function baukasten(a){
  if(a==='fit')return`<div class="grid2">${tile('fit:A','🏋️','Kraft A','Beine, Drücken, Ziehen, Rumpf','fit')}${tile('fit:B','🏋️','Kraft B','Ausfallschritt, Po, Schultern','fit')}${tile('fit:cardio','🫀','Ausdauer','Intervalle, Level '+(S.fit.cardio+1),'fit')}${tile('extra','🎯','Muskelgruppe','Gezielt einzeln trainieren','fit')}${Object.entries(ROUTINES).map(([k,r])=>tile('rout:'+k,r.ic,r.n,r.d,'fit')).join('')}${tile('lex','🎬','Übungen ansehen','Alle Übungen als Animation','fit')}${tile('walk','🚶','Bewegung eintragen','Spaziergang, Rad, Sport …','fit')}</div>`;
  if(a==='git')return`<div class="grid2">${tile('git:lesson','📚','Lektion üben','Lektion '+(S.git.lesson+1)+': '+esc(LESSONS[S.git.lesson].t),'git')}${tile('git:path','🗺️','Lernpfad','Alle '+LESSONS.length+' Lektionen','git')}${tile('git:tune','🎯','Stimmgerät','Übers Mikrofon','git')}${tile('git:chords','🖐️','Akkorde','Griffbilder & Klang','git')}${tile('git:check','🎧','Akkord-Check','Klingt mein Akkord? (Beta)','git')}${tile('git:changes','⏱️','Wechsel-Minute','Zählt mit (Beta)','git')}${tile('git:strum','🥁','Rhythmus','Anschlagmuster mit Takt','git')}${tile('git:songs','📖','Songbuch',allSongs().length+' Lieder · Import','git')}${tile('git:metro','⏲️','Metronom','40–200 BPM','git')}</div>`;
  return`<div class="grid2">${tile('sing:warm','🌬️','Einsingen','Atmen, Flattern, Summen','sing')}${tile('sing:hit','🎯','Töne treffen','Hören & nachsingen','sing')}${tile('sing:scale','🎼','Tonleitern','Mit Live-Kurve','sing')}${tile('sing:iv','👂','Intervalle','Gehörtraining Level '+(S.sing.iv+1),'sing')}${tile('sing:range','📏','Stimmumfang',S.sing.lo!=null?nname(S.sing.lo)+'–'+nname(S.sing.hi):'Noch nicht gemessen','sing')}${tile('sing:kara','🎤','Karaoke','UltraStar & YouTube'+(kar().length?' · '+kar().length+' Lieder':''),'sing')}${tile('sing:live','🎙️','Live & Aufnahme','Stimme sehen und anhören','sing')}</div>`}
function stand(a){
  if(a==='fit')return`<div class="card">${Object.keys(CHAINS).map(c=>{const n=CHAINS[c].l.length,lv=clamp(chS(c).lv,0,n-1);return`<div class="lvl" data-chain="${c}"><span>${esc(CHAINS[c].n)}<small>${esc(EX[curEx(c)].n)}</small></span><span class="pips">${CHAINS[c].l.map((x,i)=>`<i class="${i<=lv?'on':''}"></i>`).join('')}</span></div>`}).join('')}<p class="tiny">Tippe auf eine Gruppe, um die Stufe selbst einzustellen. Ausdauer-Level: ${S.fit.cardio+1} von ${CARDIO_LV.length}</p></div>`;
  if(a==='git'){const les=LESSONS[S.git.lesson];return`<div class="card"><b>Lektion ${S.git.lesson+1} von ${LESSONS.length}: ${esc(les.t)}</b><div class="small muted">Ziel: ${esc(les.goal)}</div>${les.pairs.map(([x,y])=>`<div class="bar"><i style="width:${clamp(bestCpm(x,y)/les.cpm*100,0,100)}%"></i><span>${cn(x)}↔${cn(y)}: ${bestCpm(x,y)}/${les.cpm}</span></div>`).join('')}<p class="tiny">${minsIn(30,'git')} Minuten Gitarre in den letzten 30 Tagen</p></div>`}
  return`<div class="card small">Stimmumfang: <b>${S.sing.lo!=null?nname(S.sing.lo)+' – '+nname(S.sing.hi)+'</b> ('+(S.sing.hi-S.sing.lo)+' Halbtöne, '+voiceType(S.sing.lo,S.sing.hi)+')':'noch nicht gemessen</b>'}<br>Treffsicherheit: <b>${S.sing.hits.length?S.sing.hits.slice(-4).map(h=>h.a+'%').join(' → '):'–'}</b><br>Gehör-Level: <b>${S.sing.iv+1}</b> von ${IV_LEVELS.length}<p class="tiny">${minsIn(30,'sing')} Minuten Singen in den letzten 30 Tagen</p></div>`}

/* ---------- Kalender ---------- */
function vKal(){
  const now=new Date();if(!CALM)CALM=[now.getFullYear(),now.getMonth()];const[y,m]=CALM,first=new Date(y,m,1,12),off=(first.getDay()+6)%7,dim=new Date(y,m+1,0).getDate(),tdy=dkey();
  const plan={};const from=dkey(Math.max(first.getTime()-14*DAY,Date.now()));planDays(70,tdy).forEach(d=>plan[d.k]=d);
  let s=head('📅 Kalender','Tag antippen = nur diesen Tag ändern');
  s+=`<button class="btn ghost wkbtn" data-act="week">🗓️ Meine normale Woche einstellen</button>`;
  s+=`<div class="calnav"><button class="btn sm ghost" id="cprev">◀</button><b>${['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'][m]} ${y}</b><button class="btn sm ghost" id="cnext">▶</button></div>`;
  s+=`<div class="cal">${['Mo','Di','Mi','Do','Fr','Sa','So'].map(x=>`<div class="ch">${x}</div>`).join('')}`;
  for(let i=0;i<off;i++)s+='<div></div>';
  for(let d=1;d<=dim;d++){const k=dkey(new Date(y,m,d,12).getTime()),L=logsOn(k),p=plan[k],ov=S.day[k]&&Object.keys(S.day[k]).length;
    s+=`<button class="cd${k===tdy?' td':''}${k<tdy?' past':''}" data-day="${k}"><b>${d}${ov?'<i class="ovd"></i>':''}</b><span class="cbars">${AREAS.map(a=>{const done=L.some(l=>l.k===a),M=dayMin(k,a);return`<i class="${a}${done?' on':M>0&&k>=tdy?' pl':''}"></i>`}).join('')}</span><small>${p&&p.ft&&!p.free?FT[p.ft].ic:''}</small></button>`}
  s+=`</div><div class="legend"><span><i class="fit pl"></i>geplant</span><span><i class="fit on"></i>erledigt</span><span><i class="ovd"></i>geändert</span></div>`;
  s+=`<h2>Meine normale Woche</h2><div class="card">${AREAS.map(x=>`<div class="wksum"><b>${AN[x].ic}</b>${[1,2,3,4,5,6,0].map(i=>`<span class="${S.set.wd[x][i]?'':'off'}"><small>${WD[i]}</small>${S.set.wd[x][i]||'–'}</span>`).join('')}</div>`).join('')}<div class="btns"><button class="btn git" data-act="week">✏️ Normale Woche anpassen</button></div></div>
  <div class="card small muted">💡 <b>So plant die App den Sport:</b> Kraft 2–3× pro Woche mit mindestens einem Tag Pause, dazwischen Ausdauer oder lockere Tage. Fällt ein Tag aus oder trainierst du stattdessen am Wochenende, rutscht alles einfach weiter.</div>`;
  return s}

function vMehr(){
  const tog=(k,l)=>`<div class="set"><span>${l}</span><button class="tog ${S.set[k]?'on':''}" data-s="${k}"></button></div>`;
  const tot=S.log.reduce((a,l)=>a+l.min,0),mx=Math.max(1,...AREAS.map(a=>minsIn(30,a)));
  return head('⚙️ Mehr')+`<div class="card"><b>📊 Statistik</b><div class="stat"><div><b>${minsIn(7)}</b><small>Min. diese Woche</small></div><div><b>${minsIn(30)}</b><small>Min. in 30 Tagen</small></div><div><b>${Math.round(tot/60)}</b><small>Stunden gesamt</small></div></div>
  ${AREAS.map(a=>`<div class="bar ${a}"><i style="width:${minsIn(30,a)/mx*100}%"></i><span>${AN[a].ic} ${AN[a].n}: ${minsIn(30,a)} Min. (30 Tage)</span></div>`).join('')}</div>
  <div class="card"><b>👤 Du</b><div class="set"><span>Name</span><button class="minbtn" id="nm">${esc(S.name||'–')}</button></div><div class="set"><span>Stimmlage (grob)</span><button class="minbtn" id="vc">${{low:'eher tief',high:'eher hoch',mid:'weiß nicht'}[S.voice]}</button></div></div>
  <div class="card"><b>🗓️ Meine normale Woche</b><p class="small muted">Wie viel Zeit du an welchem Wochentag normalerweise hast, je Bereich.</p><button class="btn ghost" data-act="week">Anpassen</button></div>
  <div class="card">${tog('snd','🔊 Töne & Signale')}${tog('vib','📳 Vibration')}${tog('talk','🗣️ Sprachansagen beim Training')}${tog('hnames','🇩🇪 Deutsche Notennamen (H statt B)')}</div>
  <div class="card"><b>🎙️ Mikrofon-Test</b><p class="small muted">Für Stimmgerät und Singen braucht die App das Mikro. Hier kannst du's ausprobieren.</p><button class="btn ghost" data-act="sing:live">Mikro testen</button></div>
  <div class="card"><b>💾 Sicherung</b><p class="small muted">Alles bleibt nur auf diesem Handy, auch deine Lieder. Wenn du die App löschst, ist alles weg. Sichere also ab und zu!</p><div class="btns"><button class="btn" id="exp">Als Datei sichern</button><button class="btn ghost" id="imp">Aus Datei laden</button></div><input type="file" id="file" accept=".json,application/json" hidden></div>
  <div class="card"><button class="btn ghost" id="reset">🗑️ Alles zurücksetzen</button></div>
  <p class="tiny center">Klangkörper ${VERSION} · ${S.log.length} Einheiten<br>Sport ist Mord? Nicht mit Musik. 💪🎸🎤</p>`}

/* ---------- Ereignisse ---------- */
function bind(){
  $$('[data-act]').forEach(b=>b.onclick=()=>{const a=b.dataset.act;if(a==='extra')return pickChains();if(a==='lex')return openLexikon();if(a==='walk')return logWalk();act(a)});
  $$('[data-day]').forEach(b=>b.onclick=()=>daySheet(b.dataset.day));
  $$('[data-wd]').forEach(b=>b.onclick=()=>{const[a,i]=b.dataset.wd.split(':');minSheet(AN[a].ic+' '+AN[a].n+' am '+WDL[i],S.set.wd[a][i],v=>{S.set.wd[a][i]=v;save();render()},a)});
  $$('[data-rec]').forEach(b=>b.onclick=()=>{$$('[data-rec]').forEach(x=>x.classList.toggle('on',x===b));const r=recommend(TAB,+b.dataset.rec);$('#rec').innerHTML=r.map(x=>`<button class="btn ghost recb" data-act2="${x.a}">${esc(x.t)}</button>`).join('');$$('[data-act2]').forEach(x=>x.onclick=()=>act(x.dataset.act2))});
  $$('[data-goal]').forEach(b=>b.onclick=()=>{const g=b.dataset.goal;S.goals=S.goals.includes(g)?S.goals.filter(x=>x!==g):[...S.goals,g];save();render()});
  $$('[data-chain]').forEach(b=>b.onclick=()=>chainSheet(b.dataset.chain));
  $$('[data-focus]').forEach(b=>b.onclick=()=>focusSheet(b.dataset.focus));
  if($('#fgo')){const go=()=>{const v=$('#fq').value.trim();if(!v)return toast('Sag mir, was du trainieren willst 🙂');const r=parseFocus(v);if(!r.f)return toast('Hab ich nicht verstanden 🤔 Tipp einfach eine Gruppe unten an.');focusSheet(r.f,r.min)};$('#fgo').onclick=go;$('#fq').onkeydown=e=>{if(e.key==='Enter')go()}}
  if($('#cprev')){$('#cprev').onclick=()=>{let[y,m]=CALM;m--;if(m<0){m=11;y--}CALM=[y,m];render()};$('#cnext').onclick=()=>{let[y,m]=CALM;m++;if(m>11){m=0;y++}CALM=[y,m];render()}}
  $$('[data-s]').forEach(b=>b.onclick=()=>{S.set[b.dataset.s]=!S.set[b.dataset.s];save();render();if(b.dataset.s==='snd')beep(800);if(b.dataset.s==='vib')vib(60);if(b.dataset.s==='talk')say('Hallo, ich bin dein Trainer.')});
  if($('#nm'))$('#nm').onclick=()=>sheet(`<h2>Wie heißt du?</h2><input class="txt" id="nmi" value="${esc(S.name)}" maxlength="20"><div class="btns"><button class="btn git" id="nmok">Speichern</button></div>`,s=>{$('#nmok').onclick=()=>{S.name=$('#nmi').value.trim();save();s.remove();guard();render()}});
  if($('#vc'))$('#vc').onclick=()=>{S.voice={mid:'low',low:'high',high:'mid'}[S.voice];save();render()};
  if($('#exp'))$('#exp').onclick=()=>{try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=`Klangkoerper-Sicherung-${dkey()}.json`;document.body.appendChild(a);a.click();a.remove();toast('Sicherung gespeichert 💾')}catch(e){toast('Ging nicht 😬')}};
  if($('#imp')){$('#imp').onclick=()=>$('#file').click();$('#file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!d||!d.v||!Array.isArray(d.log))throw 0;S=d;fix();save();toast('Sicherung geladen ✅');render()}catch(err){toast('Das ist keine Klangkörper-Sicherung 🤔')}e.target.value=''}}
  if($('#reset'))$('#reset').onclick=()=>sheet(`<h2>Wirklich alles löschen?</h2><p class="muted">Plan, Fortschritt, Lieder: alles weg. Mach vorher lieber eine Sicherung.</p><div class="btns"><button class="btn bad" id="rs">Ja, alles löschen</button></div>`,s=>{$('#rs').onclick=()=>{localStorage.removeItem(KEY);localStorage.removeItem(OLDKEY);load();s.remove();guard();render()}});
}

/* ---------- Blätter (Bottom Sheets) ---------- */
function sheet(html,init){const bg=document.createElement('div');bg.className='sheetbg';bg.innerHTML=`<div class="sheet"><div class="grab"></div>${html}</div>`;document.body.appendChild(bg);bg.onclick=e=>{if(e.target===bg&&S.setup){bg.remove();guard()}};guard();init&&init(bg);return bg}
const MINS={fit:[0,15,20,30,45,60,75,90,120],git:[0,5,10,15,20,30,45,60],sing:[0,5,10,15,20,30,45]};
function minSheet(title,cur,cb,a){sheet(`<h2>${esc(title)}</h2><div class="mins">${MINS[a].map(m=>`<button class="pill${m===cur?' on':''}" data-m="${m}">${m?m+' Min.':'🏖️ frei'}</button>`).join('')}</div>`,s=>{s.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{cb(+b.dataset.m);s.remove();guard()})})}
function daySheet(k){
  const draw=s=>{const box=s.querySelector('.sheet');const ov=S.day[k]||{};
    box.innerHTML=`<div class="grab"></div><h2>${fmtD(k)}</h2><p class="small muted">Wie viel Zeit hast du an dem Tag? Der Plan passt sich an.</p>`+AREAS.map(a=>`<div class="dsrow"><b>${AN[a].ic} ${AN[a].n}${ov[a]!=null?' <span class="tag">geändert</span>':''}</b><div class="mins">${MINS[a].map(m=>`<button class="pill${m===dayMin(k,a)?' on':''}" data-a="${a}" data-m="${m}">${m?m+'′':'frei'}</button>`).join('')}</div></div>`).join('')+
    `<div class="btns"><button class="btn ghost" id="allfree">🏖️ Ganzer Tag frei</button>${Object.keys(ov).length?'<button class="btn ghost" id="rst">↺ Zurück auf Standard-Woche</button>':''}<button class="btn git" id="dok">Fertig</button></div>`;
    box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const o=S.day[k]=S.day[k]||{};const a=b.dataset.a,m=+b.dataset.m;if(m===S.set.wd[a][kdate(k).getDay()])delete o[a];else o[a]=m;if(!Object.keys(o).length)delete S.day[k];save();draw(s)});
    $('#allfree').onclick=()=>{S.day[k]={fit:0,git:0,sing:0};save();draw(s);toast('Tag ist frei, der Plan rutscht weiter 🏖️')};
    if($('#rst'))$('#rst').onclick=()=>{delete S.day[k];save();draw(s)};
    $('#dok').onclick=()=>{s.remove();guard();render()}};
  const s=sheet('',null);s.onclick=e=>{if(e.target===s){s.remove();guard();render()}};draw(s)}
function chainSheet(c){const ch=CHAINS[c],cs=chS(c);sheet(`<h2>${esc(ch.n)}</h2><p class="small muted">Welche Stufe passt zu dir?</p>${ch.l.map((id,i)=>`<button class="opt${i===cs.lv?' on':''}" data-i="${i}"><b>${i+1}. ${esc(EX[id].n)}</b><small>${EX[id].r?EX[id].r.join('–')+' Wdh.':EX[id].s.join('–')+' Sek.'}${EX[id].db?' · Hanteln':''}</small></button>`).join('')}`,s=>{s.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{cs.lv=+b.dataset.i;save();s.remove();guard();render()})})}
function focusSheet(f,min){const F=FOCUS[f],T=areaToday('fit');let m=min||(T.free?30:T.M)||30,rep=!T.free&&!T.done;
  const draw=s=>{const ses=focusSession(f,m),ex=[],seen={};ses.steps.forEach(x=>{if(x.ex){if(!seen[x.ex]){seen[x.ex]={n:EX[x.ex].n,s:0,e:EX[x.ex]};ex.push(seen[x.ex])}seen[x.ex].s++}});
    s.querySelector('.sheet').innerHTML=`<div class="grab"></div><h2>${F.ic} ${esc(F.n)}</h2><div class="mins">${[15,20,30,45,60,75,90].map(x=>`<button class="pill${x===m?' on':''}" data-fm="${x}">${x} Min.</button>`).join('')}</div>
    <div class="card" style="margin-top:12px"><b>Das machst du:</b>${F.cardio||F.mob?`<p class="small">${esc(FT[F.cardio?'cardio':'mob'].d)}, ca. ${fmtMin(ses.steps)} Min.</p>`:`<ol class="plist">${ex.map(x=>`<li><b>${esc(x.n)}</b><small>${x.s} × ${x.e.r?x.e.r.join('–')+' Wdh.':x.e.s.join('–')+' Sek.'}${x.e.side?' je Seite':''}${x.e.db?' · Hanteln':''}</small></li>`).join('')}</ol><p class="tiny">Dazu Aufwärmen vorher und Dehnen danach · ca. ${fmtMin(ses.steps)} Min.</p>`}</div>
    ${!T.free&&!T.done?`<div class="set"><span class="small">Statt der geplanten Einheit (${esc(T.t)})</span><button class="tog ${rep?'on':''}" id="frep"></button></div>`:''}
    <div class="btns"><button class="btn fit" id="fstart">▶ Start</button></div>`;
    s.querySelectorAll('[data-fm]').forEach(b=>b.onclick=()=>{m=+b.dataset.fm;draw(s)});const r=s.querySelector('#frep');if(r)r.onclick=()=>{rep=!rep;draw(s)};
    s.querySelector('#fstart').onclick=()=>{s.remove();runSession(ses,{plan:rep})}};
  const s=sheet('',null);draw(s)}
function pickFit(t){sheet(`<h2>${FT[t].ic} ${esc(FT[t].n)}</h2><p class="small muted">${esc(FT[t].d)}. Wie lange?</p><div class="mins">${[15,20,30,45,60,75,90].map(m=>`<button class="pill${m===60?' on':''}" data-m="${m}">${m} Min.</button>`).join('')}</div>`,s=>s.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{s.remove();runSession(fitSession(t,+b.dataset.m))}))}
function pickChains(){const sel=new Set();sheet(`<h2>🎯 Muskelgruppen wählen</h2><div class="goals">${Object.entries(CHAINS).map(([k,c])=>`<button class="goal" data-c="${k}">${esc(c.n)}</button>`).join('')}</div><div class="set"><span>Sätze</span><span class="row" style="gap:6px">${[2,3,4].map(n=>`<button class="pill${n===3?' on':''}" data-n="${n}">${n}</button>`).join('')}</span></div><div class="btns"><button class="btn fit" id="cgo">Los geht's</button></div>`,s=>{let n=3;
  s.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const k=b.dataset.c;sel.has(k)?sel.delete(k):sel.add(k);b.classList.toggle('on')});s.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{n=+b.dataset.n;s.querySelectorAll('[data-n]').forEach(x=>x.classList.toggle('on',x===b))});
  $('#cgo').onclick=()=>{if(!sel.size)return toast('Wähl mindestens eine Gruppe');s.remove();runSession(chainSession([...sel],n))}})}
function logWalk(){sheet(`<h2>🚶 Bewegung eintragen</h2><p class="small muted">Spaziergang, Radfahren, Fußball, Tanzen: Alles zählt!</p><div class="mins">${[15,20,30,45,60,90].map(m=>`<button class="pill" data-w="${m}">${m} Min.</button>`).join('')}</div>`,s=>{s.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{S.log.push({t:Date.now(),d:dkey(),k:'fit',id:'walk',min:+b.dataset.w});save();s.remove();guard();toast('Eingetragen 💪');render()})})}


/* ---------- Meine normale Woche ---------- */
const WK_OPTS={fit:[0,15,20,30,45,60,75,90,120],git:[0,5,10,15,20,30,45,60],sing:[0,5,10,15,20,30,45]};
function openWeek(focus){
  const draw=()=>{const tot=a=>[0,1,2,3,4,5,6].reduce((s,i)=>s+S.set.wd[a][i],0);
    $('#ob').innerHTML=`<p class="small muted">So viel Zeit hast du <b>normalerweise</b>. Danach plant die App jede Woche automatisch. Ausnahmen (Urlaub, ein voller Tag) trägst du einfach im Kalender ein.</p>`+
    AREAS.map(a=>`<div class="card wkarea ${a}" id="wk-${a}"><div class="row"><b class="wkt">${AN[a].ic} ${AN[a].n}</b><span class="sp"></span><span class="small muted">${tot(a)} Min./Woche</span></div>
      <div class="small muted" style="margin:10px 0 6px">Schnell für alle:</div><div class="mins">
        <button class="pill" data-q="${a}:wd">Mo–Fr gleich …</button><button class="pill" data-q="${a}:we">Sa+So gleich …</button><button class="pill" data-q="${a}:all">Jeden Tag gleich …</button></div>
      ${[1,2,3,4,5,6,0].map(i=>`<div class="wkrow"><span>${WD[i]}</span><div class="wkch">${WK_OPTS[a].map(m=>`<button class="wc${S.set.wd[a][i]===m?' on':''}" data-w="${a}:${i}:${m}">${m||'frei'}</button>`).join('')}</div></div>`).join('')}</div>`).join('')+
    `<div class="card small muted">💡 Beispiel: Sport Mo–Fr 60, am Wochenende frei. Klappt es unter der Woche mal nicht, trägst du im Kalender den Tag als frei ein und dafür Samstag 60 Minuten. Der Plan rutscht automatisch.</div>`;
    $$('[data-w]').forEach(b=>b.onclick=()=>{const[a,i,m]=b.dataset.w.split(':');S.set.wd[a][i]=+m;save();const y=$('#ob').scrollTop;draw();$('#ob').scrollTop=y});
    $$('[data-q]').forEach(b=>b.onclick=()=>{const[a,q]=b.dataset.q.split(':');const days={wd:[1,2,3,4,5],we:[6,0],all:[0,1,2,3,4,5,6]}[q];
      minSheet(AN[a].ic+' '+AN[a].n+': '+{wd:'Montag bis Freitag',we:'Samstag und Sonntag',all:'jeden Tag'}[q],S.set.wd[a][days[0]],v=>{days.forEach(i=>S.set.wd[a][i]=v);save();const y=$('#ob').scrollTop;draw();$('#ob').scrollTop=y;toast('Übernommen ✅')},a)})};
  page('Meine normale Woche','git','',()=>{draw();$('#of').innerHTML='<button class="btn git wide" id="wkok">Fertig ✓</button>';$('#wkok').onclick=closeOv;if(focus){const el=$('#wk-'+focus);if(el)$('#ob').scrollTop=el.offsetTop-70}})}

/* ---------- Übungs-Lexikon mit Animationen ---------- */
function openLexikon(){const grp=[];
  for(const c in CHAINS)grp.push({h:CHAINS[c].n,l:CHAINS[c].l.map((id,i)=>({id,n:EX[id].n,sub:'Stufe '+(i+1)+(i===chS(c).lv?' · deine aktuelle':''),c:EX[id].c}))});
  const used=new Set(Object.values(CHAINS).flatMap(c=>c.l));grp.push({h:'Weitere Kraftübungen',l:Object.keys(EX).filter(k=>!used.has(k)).map(id=>({id,n:EX[id].n,c:EX[id].c}))});
  grp.push({h:'Aufwärmen',l:WARMUP.map(w=>({id:ANIM_BY_NAME[w.n],n:w.n,c:w.c}))});
  grp.push({h:'Ausdauer',l:CARDIO.map(w=>({id:ANIM_BY_NAME[w.n],n:w.n,c:w.c}))});
  grp.push({h:'Dehnen',l:Object.keys(STRETCH).map(k=>({id:STRETCH_ANIM[k]||k,n:STRETCH[k].n,c:STRETCH[k].c}))});
  const all=[];grp.forEach(g=>g.l.forEach(x=>all.push(x)));
  page('Übungen','fit',grp.map(g=>`<h2>${esc(g.h)}</h2><div class="lexg">${g.l.map(x=>`<button class="lexi" data-lx="${all.indexOf(x)}">${ANIM[x.id]?figSVG(x.id,130):''}<b>${esc(x.n)}</b>${x.sub?`<small>${esc(x.sub)}</small>`:''}</button>`).join('')}</div>`).join(''),()=>{
    // nur sichtbare Figuren bewegen
    const stops=new Map(),io=new IntersectionObserver(es=>es.forEach(en=>{const el=en.target;if(en.isIntersecting&&!stops.has(el))stops.set(el,playFig(el));else if(!en.isIntersecting&&stops.has(el)){stops.get(el)();stops.delete(el)}}),{root:$('#ob')});
    $$('#ob .fig').forEach(el=>{setupFig(el);drawFig(el,el.dataset.anim,ANIM[el.dataset.anim].k[0]);io.observe(el)});
    const origClose=SC;SC=[()=>{io.disconnect();stops.forEach(s=>s())}];
    $$('[data-lx]').forEach(b=>b.onclick=()=>{const x=all[+b.dataset.lx];const s=sheet(`<h2>${esc(x.n)}</h2>${ANIM[x.id]?figSVG(x.id,240):''}<ul class="cues">${(x.c||[]).map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`,null);let st=[];s.querySelectorAll('.fig').forEach(el=>st.push(playFig(el)));const rm=s.remove.bind(s);s.remove=()=>{st.forEach(f=>f());rm()}})})}

/* ---------- Gitarren-Seiten (eigene Overlays) ---------- */
function page(title,col,html,init){openOv(title,col);$('#ob').innerHTML=html;$('#of').innerHTML='';P=null;init&&init()}
function openChords(){const L=S.git.lesson,used=new Set();LESSONS.forEach(l=>l.ch.forEach(c=>used.add(c)));const more=Object.keys(CHORDS).filter(c=>!used.has(c));
  page('Akkorde','git',LESSONS.map((l,i)=>l.ch.length?`<h2 class="${i>L?'muted':''}">${i+1}. ${esc(l.t)}${i>L?' 🔒':''}</h2><div class="cgrid">${l.ch.map(c=>`<button class="cbox" data-c="${c}">${chordSVG(c,92)}</button>`).join('')}</div>`:'').join('')+`<h2>Weitere (für eigene Lieder)</h2><div class="cgrid">${more.map(c=>`<button class="cbox" data-c="${c}">${chordSVG(c,92)}</button>`).join('')}</div><p class="tiny center">Tippe auf einen Akkord zum Anhören</p>`,()=>$$('[data-c]').forEach(b=>b.onclick=()=>{strum(b.dataset.c);sheetChord(b.dataset.c)}))}
function sheetChord(c){sheet(`<div class="center">${chordSVG(c,180)}</div><p class="center">${esc(CHORDS[c].d)}</p><div class="btns"><button class="btn git" id="sc">🔊 Nochmal hören</button></div>`,s=>{$('#sc').onclick=()=>strum(c)})}
function openPath(){const L=S.git.lesson;page('Lernpfad','git',LESSONS.map((l,i)=>`<div class="card les${i===L?' cur':''}${i>L?' lock':''}"><div class="row"><b>${i+1}. ${esc(l.t)}</b><span class="sp"></span>${i<L?'✅':i===L?'<span class="tag">aktuell</span>':'🔒'}</div><div class="row" style="flex-wrap:wrap;gap:4px;margin:8px 0">${l.ch.map(c=>chordSVG(c,58)).join('')}</div><ul class="cues">${l.learn.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="small"><b>Ziel:</b> ${esc(l.goal)}</div>${i!==L?`<button class="btn sm ghost" data-les="${i}" style="margin-top:8px">${i<L?'Zurück zu dieser Lektion':'Hierhin springen'}</button>`:''}</div>`).join(''),()=>$$('[data-les]').forEach(b=>b.onclick=()=>{S.git.lesson=+b.dataset.les;save();toast('Lektion '+(S.git.lesson+1)+' ist jetzt aktiv');openPath()}))}
function openStrum(){page('Rhythmus','git',`<p class="small muted">Wähl ein Anschlagmuster. Die App gibt den Takt vor und zeigt dir, wann ↓ und wann ↑.</p>`+Object.entries(PATTERNS).map(([k,p])=>`<button class="opt" data-p="${k}"><b>${esc(p.n)}</b><small>${p.pick?'p-i-m-a':p.s.split('').map(x=>x==='D'?'↓':x==='U'?'↑':'·').join(' ')}</small></button>`).join(''),()=>$$('[data-p]').forEach(b=>b.onclick=()=>{const les=LESSONS[S.git.lesson],k=[...knownChords()];const ch=les.pairs[0]||k.slice(-2);runSession({k:'tool',area:'git',col:'git',id:'tool',t:'Rhythmus',steps:[{k:'strum',p:b.dataset.p,ch:ch.length?ch:['Em'],bpm:70}]},{back:openStrum})}))}
function openSongbook(){const k=knownChords();
  page('Songbuch','git',`<div class="btns" style="margin-top:0"><button class="btn git" id="addsong">＋ Lied einfügen</button><button class="btn ghost" id="filesong">📂 Datei importieren (.txt, .cho)</button></div><input type="file" id="sfile" accept=".txt,.cho,.chopro,.chordpro,.crd,.pro,text/plain" multiple hidden>
  <p class="small muted">✅ = mit deinen Akkorden spielbar · 📥 = importiert</p>`+[...(S.git.songs||[]).slice().reverse(),...SONGS].map(s=>{const ch=songChords(s.txt),ok=ch.every(c=>k.has(c));return`<button class="opt" data-song="${esc(s.id)}"><b>${ok?'✅ ':''}${esc(s.t)}</b><small>${s.own?'📥 '+(s.by?esc(s.by)+' · ':''):''}${ch.slice(0,8).map(cn).join(' · ')}${ch.length>8?' …':''}</small></button>`}).join(''),()=>{
  $$('[data-song]').forEach(b=>b.onclick=()=>{const s=allSongs().find(x=>x.id===b.dataset.song);const own=s.own;sheet(`<h2>${esc(s.t)}</h2><div class="btns"><button class="btn git" id="sp">🎸 Spielen</button>${own?'<button class="btn ghost" id="se">✏️ Bearbeiten</button><button class="btn bad" id="sd">🗑️ Löschen</button>':''}</div>`,sh=>{$('#sp').onclick=()=>{sh.remove();runSession({k:'tool',area:'git',col:'git',id:'tool',t:s.t,steps:[{k:'song',id:s.id}]},{back:openSongbook})};if(own){$('#se').onclick=()=>{sh.remove();songEditor(s)};$('#sd').onclick=()=>{S.git.songs=S.git.songs.filter(x=>x.id!==s.id);save();sh.remove();guard();openSongbook()}}})});
  $('#addsong').onclick=()=>songEditor(null);
  $('#filesong').onclick=()=>$('#sfile').click();
  $('#sfile').onchange=async e=>{let n=0,bad=0;for(const f of e.target.files){try{const p=parseSong(await f.text(),f.name);if(!songChords(p.txt).length){bad++;continue}addSong(p);n++}catch(err){bad++}}e.target.value='';openSongbook();toast(n?n+' Lied'+(n>1?'er':'')+' importiert 🎶'+(bad?' · '+bad+' ohne Akkorde':''):'Keine Akkorde gefunden 🤔')}})}
function addSong(p){S.git.songs.push({id:'own'+Date.now()+rnd(1e4),t:p.t||'Ohne Titel',by:p.by||'',txt:p.txt,own:1,pat:'p3',bpm:80});if(p.capo)S.git.tr[S.git.songs[S.git.songs.length-1].id]=0;save()}
function songEditor(s){sheet(`<h2>${s?'Lied bearbeiten':'Lied einfügen'}</h2><input class="txt" id="st" placeholder="Titel (sonst aus dem Text)" value="${esc(s?s.t:'')}"><input class="txt" id="sb" placeholder="Interpret (optional)" value="${esc(s?s.by:'')}" style="margin-top:8px"><textarea class="txt ta" id="sx" placeholder="Hier einfügen, z.&nbsp;B.&#10;&#10;[Verse 1]&#10;G        C&#10;Hier steht der Text&#10;&#10;oder so: [G]Hier steht [C]der Text">${esc(s?s.txt:'')}</textarea>
  <details class="faq" style="margin-top:8px"><summary>So klappt's</summary><div class="small">1. Auf einer Akkord-Seite (z.&nbsp;B. Ultimate Guitar) den Text samt Akkorden markieren und kopieren.<br>2. Hier einfügen, fertig. Akkorde über dem Text, [Verse]/[Chorus] und ChordPro ({title: …}) werden erkannt.<br>3. Im Lied kannst du dann transponieren, die App schlägt einen Kapo vor.</div></details>
  <div class="btns"><button class="btn git" id="ss">Speichern</button></div>`,sh=>{
  $('#ss').onclick=()=>{const p=parseSong($('#sx').value);const t=$('#st').value.trim()||p.t||firstLine(p.txt),by=$('#sb').value.trim()||p.by;if(!p.txt)return toast('Bitte Text einfügen 🙂');if(!songChords(p.txt).length)return toast('Keine Akkorde gefunden 🤔');
    if(s){s.t=t;s.by=by;s.txt=p.txt}else addSong({t,by,txt:p.txt,capo:p.capo});save();sh.remove();guard();openSongbook();toast('Gespeichert 🎶')}})}
const firstLine=txt=>(txt.split('\n').find(l=>l.trim()&&!/^\{/.test(l.trim()))||'Ohne Titel').replace(/\[[^\]]*\]/g,'').trim().slice(0,40);

/* ---------- Einrichtung ---------- */
function onboarding(){let step=0;const d={name:'',voice:'mid',wd:JSON.parse(JSON.stringify(S.set.wd)),goals:[]};
  const bg=sheet('',null);bg.classList.add('ob');const box=bg.querySelector('.sheet');
  const wdRows=a=>[1,2,3,4,5,6,0].map(i=>`<div class="set"><span>${WDL[i]}</span><span class="row" style="gap:4px">${(a==='fit'?[0,30,45,60,90]:[0,10,15,20,30]).map(m=>`<button class="pill${d.wd[a][i]===m?' on':''}" data-a="${a}" data-d="${i}" data-m="${m}">${m||'frei'}</button>`).join('')}</span></div>`).join('');
  const draw=()=>{if(step===0)box.innerHTML=`<div class="center"><img src="icon-192.png" class="obicon"><h2>Willkommen bei Klangkörper!</h2><p class="muted">Sport, Gitarre und Singen. Drei Bereiche, jeder mit eigenem Tagesplan, eigenem Baukasten und einem Coach, der mitdenkt.</p></div><input class="txt" id="n" placeholder="Wie heißt du?" maxlength="20" value="${esc(d.name)}"><div class="btns"><button class="btn git" id="go">Weiter</button></div>`;
    if(step===1)box.innerHTML=`<h2>💪 Zeit für Sport</h2><p class="small muted">Minuten pro Tag als Standard. Später jederzeit änderbar unter Kalender → „Meine normale Woche“.</p>${wdRows('fit')}<div class="btns"><button class="btn fit" id="go">Weiter</button></div>`;
    if(step===2)box.innerHTML=`<h2>🎸 Zeit für Gitarre</h2><p class="small muted">Tipp: lieber täglich kurz als selten lang.</p>${wdRows('git')}<div class="btns"><button class="btn git" id="go">Weiter</button></div>`;
    if(step===3)box.innerHTML=`<h2>🎤 Zeit fürs Singen</h2>${wdRows('sing')}<div class="btns"><button class="btn sing" id="go">Weiter</button></div>`;
    if(step===4)box.innerHTML=`<h2>Was willst du erreichen?</h2><p class="small muted">Mehrere gehen. Kannst du jederzeit ändern.</p>${AREAS.map(a=>`<div class="small muted" style="margin:12px 0 6px">${AN[a].ic} ${AN[a].n}</div><div class="goals">${GOALS.filter(g=>g.a===a).map(g=>`<button class="goal${d.goals.includes(g.id)?' on':''}" data-g="${g.id}">${g.e} ${esc(g.n)}</button>`).join('')}</div>`).join('')}<div class="btns"><button class="btn git" id="go">Weiter</button></div>`;
    if(step===5)box.innerHTML=`<h2>Deine Stimme</h2><p class="small muted">Nur als Startwert für die Singübungen, später misst die App genau nach.</p>${[['low','🐻 Eher tief','typisch Männerstimme'],['high','🐦 Eher hoch','typisch Frauenstimme'],['mid','🤷 Weiß nicht','Mittelwert']].map(([k,n,s])=>`<button class="opt${d.voice===k?' on':''}" data-v="${k}"><b>${n}</b><small>${s}</small></button>`).join('')}<div class="btns"><button class="btn git" id="go">Los geht's! 🚀</button></div>`;
    box.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{d.wd[b.dataset.a][b.dataset.d]=+b.dataset.m;draw()});
    box.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const g=b.dataset.g;d.goals=d.goals.includes(g)?d.goals.filter(x=>x!==g):[...d.goals,g];draw()});
    box.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{d.voice=b.dataset.v;draw()});
    $('#go').onclick=()=>{if(step===0)d.name=$('#n').value.trim();if(step<5){step++;draw();box.scrollTop=0;return}
      S.name=d.name;S.voice=d.voice;S.set.wd=d.wd;S.goals=d.goals;S.setup=true;S.start=dkey();save();bg.remove();render();confetti()}};
  draw()}

/* ---------- Navigation & Zurück-Taste ---------- */
$$('nav button').forEach(b=>b.onclick=()=>{TAB=b.dataset.t;render();scrollTo(0,0)});
$('#ovx').onclick=()=>{if(P&&P.live&&!P.finished&&P.i>0&&Date.now()-backT>2500){backT=Date.now();toast('Nochmal ✕ = Einheit abbrechen',2200);return}closeOv()};
let backT=0;
function guard(){history.pushState({mm:1},'')}
function onBack(){
  const sh=[...document.querySelectorAll('.sheetbg')].pop();
  if(sh&&S.setup){sh.remove();render();return guard()}
  if(ov().classList.contains('on')){if(P&&P.live&&!P.finished&&P.i>0&&Date.now()-backT>2500){backT=Date.now();toast('Nochmal zurück = Einheit abbrechen',2200);return guard()}backT=0;closeOv();return guard()}
  if(TAB!=='fit'){TAB='fit';render();scrollTo(0,0);return guard()}
  backT=Date.now();toast('Nochmal zurück zum Beenden 👋',2200);setTimeout(()=>{if(!history.state||!history.state.mm)guard()},2500)}
addEventListener('popstate',onBack);
if(!history.state||!history.state.mm){history.replaceState({base:1},'');guard()}

load();render();
const framed=window.self!==window.top;
if(!framed&&'serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
