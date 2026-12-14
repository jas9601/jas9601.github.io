// Klangkörper – der Übungs-Player: führt Schritt für Schritt durch eine Einheit
'use strict';

let P=null;
const ov=()=>$('#ov');
function openOv(title,col){const o=ov();o.className='on c-'+(col||'git');$('#ovt').textContent=title;$('#ovp').textContent='';$('#ob').innerHTML='';$('#of').innerHTML='';guard();wake(true)}
function closeOv(){stepClean();const back=P&&P.back;if(P&&P.live&&!P.finished)finishLog(true);P=null;ov().className='';micOff();wake(false);try{speechSynthesis.cancel()}catch(e){}render();if(back)back()}

/* ---------- Timer mit Pause ---------- */
function mkTimer(sec,tick,done){let left=sec*1e3,last=performance.now(),paused=false,id,dead=false;
  const loop=()=>{if(dead)return;const now=performance.now();if(!paused)left-=now-last;last=now;tick(Math.max(0,left/1e3));if(left<=0){dead=true;done&&done();return}id=setTimeout(loop,100)};
  loop();return{stop(){dead=true;clearTimeout(id)},toggle(){paused=!paused;return paused},add(s){left+=s*1e3},get left(){return left/1e3},get paused(){return paused}}}
function ring(frac,txt,sub){const r=88,C=2*Math.PI*r;return`<div class="ring"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="${r}" class="rbg"/><circle cx="100" cy="100" r="${r}" class="rfg" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-clamp(frac,0,1))}"/></svg><div class="rtx"><b>${txt}</b>${sub?`<span>${sub}</span>`:''}</div></div>`}

/* ---------- Metronom / Rhythmus-Taktgeber ---------- */
function Metro(o){// o: bpm, slots (Achtel pro Takt), onSlot(i,bar,t)
  let next=0,i=0,bar=0,iv=null,raf=null;const q=[];const a=ac();
  const tick=()=>{const spb=60/o.bpm/2;while(next<a.currentTime+.12){const slot=i%o.slots;if(slot%2===0&&o.click!==false)schedClick(next,slot===0);q.push([next,slot,bar]);i++;if(i%o.slots===0)bar++;next+=spb}};
  const schedClick=(t,acc)=>{const os=a.createOscillator(),g=a.createGain();os.frequency.value=acc?1500:1000;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(acc?.35:.2,t+.002);g.gain.exponentialRampToValueAtTime(.001,t+.05);os.connect(g);g.connect(a.destination);os.start(t);os.stop(t+.06)};
  const draw=()=>{while(q.length&&q[0][0]<=a.currentTime){const[t,s,b]=q.shift();o.onSlot&&o.onSlot(s,b)}raf=requestAnimationFrame(draw)};
  return{start(){next=a.currentTime+.15;i=0;bar=0;q.length=0;iv=setInterval(tick,25);tick();draw()},stop(){clearInterval(iv);cancelAnimationFrame(raf);iv=null;q.length=0},get on(){return!!iv},set bpm(v){o.bpm=v},get bpm(){return o.bpm}}}

/* ---------- Session ---------- */
let SC=null;// Aufräum-Liste des aktuellen Schritts
function stepClean(){if(SC){SC.forEach(f=>{try{f()}catch(e){}});SC=null}}
function runSession(sess,opt={}){
  P={sess,i:0,t0:Date.now(),res:{reps:{},kg:{},holds:{},changes:[],hits:[],scales:[],iv:[]},plan:!!opt.plan,back:opt.back||null,live:sess.k!=='tool'||!!sess.area};
  openOv(sess.t,sess.k==='tool'?(sess.col||'git'):sess.k);showStep(0)}
function showStep(i){
  stepClean();SC=[];P.i=i;const st=P.sess.steps[i];if(!st)return finish();
  const n=P.sess.steps.length;$('#ovp').textContent=n>1?(i+1)+'/'+n:'';
  const el=$('#ob');el.innerHTML='';el.scrollTop=0;const f=$('#of');
  const ctx={st,el,timer:null,next:()=>showStep(P.i+1),clean:fn=>SC.push(fn)};
  (R[st.k]||R.info)(ctx);
  // Fußleiste
  const pausable=!!ctx.timer;
  f.innerHTML=n>1||P.sess.k!=='tool'?`<button class="fb" id="fprev" ${i===0?'disabled':''}>◀</button>${pausable?'<button class="fb wide" id="fpause">⏸ Pause</button>':'<span class="sp"></span>'}<button class="fb" id="fnext">${i===n-1?'✓':'▶'}</button>`:'';
  if($('#fprev'))$('#fprev').onclick=()=>i>0&&showStep(i-1);
  if($('#fnext'))$('#fnext').onclick=()=>{if(ctx.onSkip)ctx.onSkip();showStep(i+1)};
  if($('#fpause'))$('#fpause').onclick=()=>{const p=ctx.timer.toggle();$('#fpause').textContent=p?'▶ Weiter':'⏸ Pause';$('#fpause').classList.toggle('on',p)}}

function finishLog(aborted){
  if(!P||!P.live||P.logged)return;P.logged=true;const s=P.sess,min=(Date.now()-P.t0)/6e4;if(min<1.5&&(aborted||s.k==='tool'))return;
  S.log.push({t:Date.now(),d:dkey(),k:s.area||s.k,id:s.id,min:Math.max(1,Math.round(min)),plan:P.plan&&!aborted,x:{n:P.i,of:s.steps.length}});save()}

function finish(){
  stepClean();P.finished=true;const s=P.sess,el=$('#ob'),min=Math.max(1,Math.round((Date.now()-P.t0)/6e4));
  $('#ovp').textContent='';$('#of').innerHTML=`<button class="btn wide ${s.k}" id="fdone">Fertig 🎉</button>`;
  if(s.k==='tool'){finishLog(false);closeOv();return}
  finishLog(false);
  let h=`<div class="done"><div class="big">🎉</div><h2>${esc(pick(['Stark!','Läuft bei dir!','Ehrenmann/Ehrenfrau!','Sauber!','Das war Weltklasse!','Gönn dir!']))}</h2><p class="muted">${esc(s.t)} · ${min} Min.</p></div>`;
  if(s.k==='fit')h+=fitSummary();
  if(s.k==='git')h+=gitSummary();
  if(s.k==='sing')h+=singSummary();
  el.innerHTML=h;confetti();good();say('Geschafft! Gut gemacht.');
  $('#fdone').onclick=closeOv;
  $$('[data-lv]').forEach(b=>b.onclick=()=>{const[c,d]=b.dataset.lv.split(':');const cs=chS(c);cs.lv=clamp(cs.lv+(+d),0,CHAINS[c].l.length-1);save();b.parentElement.innerHTML=`<span class="tag ok">✓ Ab jetzt: ${esc(EX[curEx(c)].n)}</span>`});
  $$('[data-cd]').forEach(b=>b.onclick=()=>{const d=+b.dataset.cd;S.fit.cok=(S.fit.cok||0)+(d===0?1:0);let ch=d;if(d===0&&S.fit.cok>=2){ch=1;S.fit.cok=0}S.fit.cardio=clamp(S.fit.cardio+ch,0,CARDIO_LV.length-1);save();b.parentElement.innerHTML=`<span class="tag ok">✓ ${ch>0?'Nächstes Mal wird’s knackiger 💪':ch<0?'Nächstes Mal etwas gemütlicher':'Bleibt so. Noch einmal passend, dann geht’s hoch'}</span>`});
  const nl=$('#nextles');if(nl)nl.onclick=()=>{S.git.lesson=Math.min(S.git.lesson+1,LESSONS.length-1);save();nl.parentElement.innerHTML=`<span class="tag ok">✓ Neue Lektion: ${esc(LESSONS[S.git.lesson].t)} 🎸</span>`;confetti()};
}
function fitSummary(){
  const R_=P.res;let h='';
  for(const c in R_.reps){const arr=R_.reps[c],id=arr.ex,e=EX[id],vals=arr.v;if(!vals.length)continue;
    const cs=chS(c);(cs.h=cs.h||[]).push({d:dkey(),ex:id,v:vals,kg:R_.kg[c]||null});cs.h=cs.h.slice(-30);
    const top=(e.r||e.s)[1],low=(e.r||e.s)[0],u=e.s?' Sek.':'';const all=vals.every(v=>v>=top),weak=vals.every(v=>v<low);
    const nx=CHAINS[c]?CHAINS[c].l[cs.lv+1]:null,pv=CHAINS[c]?CHAINS[c].l[cs.lv-1]:null;
    h+=`<div class="card"><b>${esc(e.n)}</b><div class="small muted">${vals.map(v=>v+u).join(' · ')}${R_.kg[c]?' · '+R_.kg[c]+' kg':''}</div>`;
    if(all)h+=`<div class="small" style="margin-top:6px">🔥 Alle Sätze am oberen Ende! ${e.db?'Nimm nächstes Mal schwerere Hanteln':nx?'':'Nächstes Mal langsamer (3 Sek. runter) oder mehr Wiederholungen.'}${e.db&&nx?' oder ':''}${nx?'Zeit für die nächste Stufe:':''}</div>${nx?`<div class="row" style="margin-top:8px"><button class="btn sm fit" data-lv="${c}:1">⬆️ ${esc(EX[nx].n)}</button></div>`:''}`;
    else if(weak&&pv)h+=`<div class="small" style="margin-top:6px">Noch zu schwer? Kein Problem, eine Stufe zurück bringt mehr.</div><div class="row" style="margin-top:8px"><button class="btn sm ghost" data-lv="${c}:-1">⬇️ ${esc(EX[pv].n)}</button></div>`;
    h+='</div>'}
  if(P.sess.id==='cardio')h+=`<div class="card"><b>Wie war's?</b><div class="row" style="margin-top:8px;gap:8px"><button class="btn sm ghost" data-cd="1">😴 Zu leicht</button><button class="btn sm fit" data-cd="0">👌 Passend</button><button class="btn sm ghost" data-cd="-1">🥵 Zu hart</button></div></div>`;
  save();return h}
function gitSummary(){
  let h='';const L=S.git.lesson,les=LESSONS[L];
  if(P.res.changes.length)h+=`<div class="card"><b>Akkordwechsel</b>${P.res.changes.map(c=>`<div class="row small"><span>${cn(c.a)} ↔ ${cn(c.b)}</span><span class="sp"></span><b>${c.n}/Min.</b>${c.n>=c.best&&c.n>0?' 🏆':''}</div>`).join('')}</div>`;
  if(L<LESSONS.length-1){const ok=les.pairs.length?les.pairs.every(([a,b])=>bestCpm(a,b)>=les.cpm):true;
    h+=`<div class="card"><b>Lektion ${L+1}: ${esc(les.t)}</b><div class="small muted">Ziel: ${esc(les.goal)}</div>${les.pairs.map(([a,b])=>`<div class="bar"><i style="width:${clamp(bestCpm(a,b)/Math.max(1,les.cpm)*100,0,100)}%"></i><span>${cn(a)}↔${cn(b)}: ${bestCpm(a,b)}/${les.cpm}</span></div>`).join('')}
    <div style="margin-top:10px">${ok?`<button class="btn git" id="nextles">🎓 Lektion geschafft → ${esc(LESSONS[L+1].t)}</button>`:`<button class="btn sm ghost" id="nextles">Ich fühl mich bereit, trotzdem weiter</button>`}</div></div>`}
  return h}
function singSummary(){let h='';
  if(P.res.hits.length){const a=Math.round(P.res.hits.reduce((x,y)=>x+y,0)/P.res.hits.length*100);S.sing.hits.push({d:dkey(),a});S.sing.hits=S.sing.hits.slice(-60);h+=`<div class="card"><b>🎯 Treffsicherheit: ${a}%</b><div class="small muted">${a>=70?'Richtig gut!':a>=45?'Wird! Dranbleiben.':'Am Anfang völlig normal. Das Gehör lernt schnell.'}</div></div>`}
  if(P.res.scales.length){const a=Math.round(P.res.scales.reduce((x,y)=>x+y,0)/P.res.scales.length*100);h+=`<div class="card"><b>🎼 Tonleitern: ${a}% im Ziel</b></div>`}
  if(P.res.iv.length){const ok=P.res.iv.filter(Boolean).length,n=P.res.iv.length;let up='';if(n>=8&&ok/n>=.85&&S.sing.iv<IV_LEVELS.length-1){S.sing.iv++;up=' · ⬆️ Nächstes Mal mehr Intervalle!'}h+=`<div class="card"><b>👂 Intervalle: ${ok}/${n} richtig</b><div class="small muted">Level ${S.sing.iv+1}${up}</div></div>`}
  save();return h}

/* ================= Schritt-Arten ================= */
const R={};
R.info=c=>{c.el.innerHTML=`<div class="stephead"><h2>${esc(c.st.n||'')}</h2></div><div class="card">${c.st.html||''}</div>`};

R.time=c=>{const st=c.st;const kind={warm:'Aufwärmen',work:'Power!',stretch:'Dehnen',sing:'Einsingen',git:'Gitarre'}[st.kind]||'';
  const fig=animFor(st);
  c.el.innerHTML=`<div class="stephead"><span class="kick">${kind}${st.tag?' · '+st.tag:''}</span><h2>${esc(st.n)}</h2></div>${fig?figSVG(fig,200):''}<div id="rg" class="${fig?'smallring':''}"></div>${st.breath?'<div class="breath" id="br"><div></div><span></span></div>':''}<ul class="cues">${(st.c||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;
  say(st.n);if(fig)playAll(c.el,c.clean);let lastS=-1;const bt=st.breath?st.breath.reduce((a,b)=>a+b,0):0;
  c.timer=mkTimer(st.s,l=>{$('#rg').innerHTML=ring(l/st.s,mmss(l),'');const s=Math.ceil(l);if(s!==lastS){lastS=s;if(s<=3&&s>0)beep(660,.08)}
    if(st.breath){const el=(st.s-l)%bt,[a,h]=st.breath;const br=$('#br');const inh=el<a;const sc=inh?.45+.55*(el/a):el<a+h?1:1-.55*((el-a-h)/st.breath[2]);br.firstChild.style.transform=`scale(${sc})`;br.lastChild.textContent=inh?'Einatmen ('+Math.ceil(a-el)+')':el<a+h?'Halten':'Ausatmen „sss“ ('+Math.ceil(a+h+st.breath[2]-el)+')'}},
    ()=>{good();c.next()});c.clean(()=>c.timer.stop())};

R.rest=c=>{const st=c.st;c.el.innerHTML=`<div class="stephead"><span class="kick">Pause</span><h2>Durchatmen 😮‍💨</h2></div><div id="rg"></div><p class="center muted">Als Nächstes: <b>${esc(st.nx||'')}</b></p>${(()=>{const ns=P.sess.steps[P.i+1],f=ns&&animFor(ns);return f?figSVG(f,150):''})()}<div class="row center" style="gap:8px"><button class="btn sm ghost" id="p15">+15 Sek.</button></div>`;
  let lastS=-1;c.timer=mkTimer(st.s,l=>{$('#rg').innerHTML=ring(l/st.s,mmss(l),'Pause');const s=Math.ceil(l);if(s!==lastS){lastS=s;if(s<=3&&s>0)beep(660,.08);if(s===5)say('Gleich geht’s weiter: '+st.nx)}},()=>{good();c.next()});
  $('#p15').onclick=()=>c.timer.add(15);c.clean(()=>c.timer.stop());playAll(c.el,c.clean)};

R.reps=c=>{const st=c.st,e=EX[st.ex],cs=chS(st.ch);const last=(cs.h||[]).filter(h=>h.ex===st.ex).pop();
  const prev=(P.res.reps[st.ch]&&P.res.reps[st.ch].v[st.set-2])||(last&&last.v[st.set-1])||e.r[0];
  let n=clamp(prev,1,99);const kg=P.res.kg[st.ch]||(last&&last.kg)||'';
  c.el.innerHTML=`<div class="stephead"><span class="kick">Satz ${st.set} von ${st.of}${e.side?' · je Seite':''}</span><h2>${esc(e.n)}</h2></div>
  ${figSVG(animFor(st),190)}<div class="target">Ziel: <b>${e.r[0]}–${e.r[1]}</b> Wiederholungen${last?`<br><span class="tiny">Letztes Mal: ${last.v.join(' · ')}${last.kg?' · '+last.kg+' kg':''}</span>`:''}</div>
  <div class="stepper"><button id="m">−</button><b id="n">${n}</b><button id="p">+</button></div><p class="center tiny">Trag ein, wie viele du geschafft hast</p>
  ${e.db?`<div class="row center" style="gap:8px;margin:6px 0"><span class="small muted">Hantel:</span><input class="txt kg" id="kg" inputmode="decimal" value="${esc(kg)}" placeholder="kg"><span class="small muted">kg</span></div>`:''}
  <ul class="cues">${e.c.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
  <div class="btns"><button class="btn fit" id="ok">Satz geschafft ✓</button><a class="btn ghost sm" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(e.n.replace(/\(.*\)/,'')+' Übung richtig ausführen')}">🎬 Video zur Ausführung</a></div>`;
  say(e.n+'. Satz '+st.set);playAll(c.el,c.clean);
  const upd=()=>$('#n').textContent=n;$('#m').onclick=()=>{n=Math.max(0,n-1);upd()};$('#p').onclick=()=>{n++;upd()};
  const rec=()=>{const r=P.res.reps[st.ch]=P.res.reps[st.ch]||{ex:st.ex,v:[]};r.ex=st.ex;r.v[st.set-1]=n;const k=$('#kg');if(k&&k.value)P.res.kg[st.ch]=k.value.replace(',','.')};
  $('#ok').onclick=()=>{rec();good();c.next()};c.onSkip=rec};

R.hold=c=>{const st=c.st,e=EX[st.ex],cs=chS(st.ch);const last=(cs.h||[]).filter(h=>h.ex===st.ex).pop();const goal=last?clamp(Math.max(...last.v)+3,e.s[0],e.s[1]):e.s[0];
  c.el.innerHTML=`<div class="stephead"><span class="kick">Satz ${st.set} von ${st.of}${e.side?' · je Seite':''}</span><h2>${esc(e.n)}</h2></div>${figSVG(animFor(st),190)}<div class="target">Ziel: <b>${goal} Sek.</b> halten (Bereich ${e.s[0]}–${e.s[1]})</div><div id="rg" class="smallring"></div><ul class="cues">${e.c.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="btns"><button class="btn fit" id="go">▶ Start</button></div>`;
  playAll(c.el,c.clean);let t0=0,iv=null,held=0;const rec=()=>{const r=P.res.reps[st.ch]=P.res.reps[st.ch]||{ex:st.ex,v:[]};r.v[st.set-1]=Math.round(held)};
  const draw=()=>{$('#rg').innerHTML=ring(held/goal,Math.floor(held)+'s',held>=goal?'Ziel erreicht! 🔥':'von '+goal)};draw();
  $('#go').onclick=()=>{if(!iv){say('Los!');t0=performance.now()-held*1e3;let ann=false;iv=setInterval(()=>{held=(performance.now()-t0)/1e3;draw();if(held>=goal&&!ann){ann=true;good();say('Ziel erreicht')}},100);$('#go').textContent='⏹ Stopp';}else{clearInterval(iv);iv=null;rec();good();c.next()}};
  c.clean(()=>clearInterval(iv));c.onSkip=rec};

/* ----- Gitarre ----- */
R.tune=c=>{const STR=[['E',40],['A',45],['D',50],['G',55],[S.set.hnames?'H':'B',59],['e',64]];
  c.el.innerHTML=`<div class="stephead"><span class="kick">Gitarre</span><h2>Stimmen 🎯</h2></div><div class="tuner"><div class="tnote" id="tn">–</div><div class="tmeter"><div class="tzone"></div><div class="tneedle" id="tnd"></div></div><div class="tcents" id="tc">Spiel eine Saite an</div></div>
  <div class="strs">${STR.map((s,i)=>`<button data-s="${i}">${s[0]}<small>${nname(s[1])}</small></button>`).join('')}</div><p class="center tiny">Tippe auf eine Saite für den Referenzton. Zu tief = Wirbel straffer drehen.</p><div id="merr"></div>`;
  $$('.strs button').forEach(b=>b.onclick=()=>note(STR[+b.dataset.s][1],2,.3));
  let raf,hist=[],alive=true;c.clean(()=>{alive=false;cancelAnimationFrame(raf);micOff()});
  micOn().then(()=>{const loop=()=>{if(!alive)return;const r=detect(60,1000);if(r&&r.f>0){hist.push(r.f);if(hist.length>5)hist.shift();const f=[...hist].sort((a,b)=>a-b)[hist.length>>1],m=ftom(f);
    let si=0,bd=99;STR.forEach((s,i)=>{const d=Math.abs(m-s[1]);if(d<bd){bd=d;si=i}});const tgt=bd<3.5?STR[si][1]:Math.round(m),cents=Math.round((m-tgt)*100);
    $('#tn').textContent=bd<3.5?STR[si][0]+' ('+nname(tgt)+')':nname(m);$('#tnd').style.left=clamp(50+cents/1,2,98)+'%';const ok=Math.abs(cents)<=5;$('#tc').textContent=ok?'✓ Passt!':cents<0?cents+' Cent · höher drehen ↑':'+'+cents+' Cent · lockerer drehen ↓';$('#tc').className='tcents'+(ok?' ok':'');
    $$('.strs button').forEach((b,i)=>b.classList.toggle('on',bd<3.5&&i===si))}else if(r&&r.f===0){hist=[]}raf=requestAnimationFrame(loop)};loop()})
  .catch(e=>{$('#merr').innerHTML=micErr(e)})};
function micErr(e){return`<div class="card warn">🎙️ Mikrofon geht nicht: ${esc(e.message||e.name||e)}.<br><span class="small">Erlaube der App den Mikrofonzugriff (Android-Einstellungen → Apps → Klangkörper → Berechtigungen). Bis dahin klappt alles andere trotzdem, nur ohne Live-Messung.</span></div>`}

R.chord=c=>{const ch=c.st.c,d=CHORDS[ch];c.el.innerHTML=`<div class="stephead"><span class="kick">Neuer Akkord</span><h2>${esc(cn(ch))} greifen</h2></div><div class="center bigchord">${chordSVG(ch,170)}</div><p class="center">${esc(d?d.d:'')}</p><div class="row center" style="gap:8px"><button class="btn sm git" id="hear">🔊 So klingt er</button></div>
  <ul class="cues"><li>Greifen, einmal langsam anschlagen</li><li>Dann jede Saite einzeln zupfen: Klingt sie? Schnarrt sie?</li><li>Hand weg, ausschütteln, neu greifen. 10× wiederholen</li><li>Die Zahlen sind die Finger: 1 Zeige-, 2 Mittel-, 3 Ring-, 4 kleiner Finger</li></ul>${earPanelHTML()}<div id="rg" class="smallring"></div>`;
  $('#hear').onclick=()=>strum(ch);earPanel(c,()=>ch);c.timer=mkTimer(90,l=>$('#rg').innerHTML=ring(l/90,mmss(l),''),()=>{beep(880,.15)});c.clean(()=>c.timer.stop())};

R.change=c=>{const{a,b}=c.st,best=bestCpm(a,b),les=LESSONS.find(l=>l.pairs.some(p=>pairKey(p[0],p[1])===pairKey(a,b)));const goal=les?les.cpm:30;
  c.el.innerHTML=`<div class="stephead"><span class="kick">Wechsel-Minute</span><h2>${cn(a)} ↔ ${cn(b)}</h2></div><div class="row center pair">${chordSVG(a,120)}${chordSVG(b,120)}</div>
  <p class="center small muted">60 Sekunden so oft wie möglich wechseln, jedes Mal einmal anschlagen. Rekord: <b>${best}</b> · Ziel: <b>${goal}</b></p><div id="rg"></div><p class="center small" id="det"></p><div id="cnt"></div><div class="btns"><button class="btn git" id="go">▶ Minute starten</button></div>`;
  let n=best||Math.round(goal/2),det=0,lastLab=null,ear=null;
  const stopEar=()=>{if(ear){ear.stop();ear=null}micOff()};c.clean(stopEar);
  const ask=()=>{stopEar();if(det>0)n=det;$('#go').remove();$('#rg').innerHTML='';$('#det').innerHTML='';$('#cnt').innerHTML=`${det>0?`<p class="center small muted">🎧 Die App hat <b>${det}</b> Wechsel gehört. Passt das ungefähr? Sonst korrigieren.</p>`:''}<p class="center"><b>Wie viele Wechsel hast du geschafft?</b></p><div class="stepper"><button id="m">−</button><b id="n">${n}</b><button id="p">+</button></div><div class="row center" style="gap:6px;margin-bottom:10px">${[-5,5].map(d=>`<button class="btn sm ghost" data-d="${d}">${d>0?'+':''}${d}</button>`).join('')}</div><div class="btns"><button class="btn git" id="sv">Speichern ✓</button></div>`;
    const u=()=>$('#n').textContent=n;$('#m').onclick=()=>{n=Math.max(0,n-1);u()};$('#p').onclick=()=>{n++;u()};$$('[data-d]').forEach(x=>x.onclick=()=>{n=Math.max(0,n+(+x.dataset.d));u()});
    $('#sv').onclick=()=>{const k=pairKey(a,b);(S.git.ch[k]=S.git.ch[k]||[]).push({d:dkey(),n});S.git.ch[k]=S.git.ch[k].slice(-60);save();P.res.changes.push({a,b,n,best:Math.max(best,n)});if(n>best&&best>0){confetti(40);toast('Neuer Rekord! 🏆')}else good();c.next()}};
  $('#go').onclick=()=>{$('#go').textContent='Läuft …';$('#go').disabled=true;say('Los');let lastS=-1;
    micOn().then(()=>{const d0=$('#det');if(d0)d0.textContent='🎧 hört zu und zählt mit …';ear=Ear(ch=>{const r=classify(ch,[a,b]);if(r[0].s<.45||r[0].s-r[1].s<.02)return;const lab=r[0].c;if(lastLab&&lab!==lastLab){det++;vib(8)}lastLab=lab;const d=$('#det');if(d)d.innerHTML='🎧 '+cn(lab)+' · gezählt: <b>'+det+'</b>'})}).catch(()=>{});
    c.timer=mkTimer(60,l=>{$('#rg').innerHTML=ring(l/60,Math.ceil(l)+'','Sekunden');const s=Math.ceil(l);if(s!==lastS){lastS=s;if(s<=3&&s>0)beep(660,.08)}},()=>{beep(990,.4);vib(200);ask()});
    c.clean(()=>c.timer.stop())}};

R.strum=c=>{const st=c.st,pt=PATTERNS[st.p],slots=pt.s.length,chs=st.ch;let bpm=st.bpm||70;
  c.el.innerHTML=`<div class="stephead"><span class="kick">Rhythmus</span><h2>${esc(pt.n)}</h2></div><p class="center small muted">${esc(pt.d)}</p>
  <div class="curch"><b id="cc">${esc(cn(chs[0]))}</b><span id="nc">${chs.length>1?'als Nächstes: '+esc(cn(chs[1%chs.length])):''}</span></div>
  <div class="slots">${pt.s.split('').map((x,i)=>`<div class="slot" data-i="${i}"><b>${pt.pick?x:x==='D'?'↓':x==='U'?'↑':'·'}</b><small>${pt.pick?'':(i%2?'u':(i/2+1))}</small></div>`).join('')}</div>
  <div class="row center" style="gap:10px;margin:12px 0"><button class="btn sm ghost" id="bm">−5</button><b id="bpm" style="font-size:22px;min-width:90px;text-align:center">${bpm} BPM</b><button class="btn sm ghost" id="bp">+5</button></div>
  <div class="row center" style="gap:8px;flex-wrap:wrap">${chs.map(x=>chordSVG(x,72)).join('')}</div>
  <p class="center tiny">Pro Takt ein Akkord. Langsam ist schnell: Erst wenn es sauber klingt, Tempo hoch.</p><div class="btns"><button class="btn git" id="go">▶ Start</button></div>`;
  const M=Metro({bpm,slots,onSlot:(s,bar)=>{$$('.slot').forEach((e,i)=>e.classList.toggle('on',i===s));if(s===0){const ci=bar%chs.length;$('#cc').textContent=cn(chs[ci]);$('#nc').textContent=chs.length>1?'als Nächstes: '+cn(chs[(ci+1)%chs.length]):''}}});
  const setB=v=>{bpm=clamp(v,40,200);M.bpm=bpm;$('#bpm').textContent=bpm+' BPM'};$('#bm').onclick=()=>setB(bpm-5);$('#bp').onclick=()=>setB(bpm+5);
  $('#go').onclick=()=>{if(M.on){M.stop();$('#go').textContent='▶ Start'}else{M.start();$('#go').textContent='⏹ Stopp'}};c.clean(()=>M.stop())};

R.song=c=>{const sg=allSongs().find(s=>s.id===c.st.id);if(!sg){c.el.innerHTML='<p>Lied nicht gefunden.</p>';return}
  let tr=(S.git.tr[sg.id]||0),scroll=0,raf=null;const base=songChords(sg.txt);
  const draw=()=>{const cap=capoFor(base,tr),showCh=cap.k?cap.ch:base.map(x=>transpose(x,tr));
    c.el.innerHTML=`<div class="stephead"><span class="kick">${esc(sg.by||'')}</span><h2>${esc(sg.t)}</h2></div>
    <div class="songbar"><button class="btn sm ghost" id="tm">−</button><span>Tonart ${tr>0?'+':''}${tr}</span><button class="btn sm ghost" id="tp">+</button><span class="sp"></span><button class="btn sm ${scroll?'git':'ghost'}" id="as">${scroll?'⏸':'⇣'} Scroll</button></div>
    ${cap.k&&tr!==0?`<div class="card capo">💡 Leichter: <b>Kapo im ${cap.k}. Bund</b>, dann diese Griffe spielen</div>`:''}
    <div class="chrow">${showCh.map(x=>chordSVG(x,62)).join('')}</div>
    <div class="song" id="sng">${songHTML(sg.txt,cap.k&&tr!==0?tr-cap.k:tr)}</div>
    <p class="tiny center">Rhythmus-Tipp: ${esc(PATTERNS[sg.pat||'p1'].n)} · ca. ${sg.bpm||80} BPM</p>`;
    $('#tm').onclick=()=>{tr--;S.git.tr[sg.id]=tr;save();draw()};$('#tp').onclick=()=>{tr++;S.git.tr[sg.id]=tr;save();draw()};
    $('#as').onclick=()=>{scroll=scroll?0:1;draw();if(scroll){let last=performance.now();const el=c.el;const f=t=>{if(!scroll)return;el.scrollTop+=(t-last)*.012;last=t;raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}else cancelAnimationFrame(raf)};
    $$('.chrow svg').forEach((s,i)=>s.onclick=()=>strum(showCh[i]))};
  draw();c.clean(()=>{scroll=0;cancelAnimationFrame(raf)});
  if(c.st.s){c.timer=mkTimer(c.st.s,()=>{},()=>beep(880,.2));c.clean(()=>c.timer.stop())}};

/* ----- Singen ----- */
// gemeinsamer Tonhöhen-Leser mit Glättung
function pitchReader(){const h=[];return()=>{const r=detect(70,1100);if(!r||!r.f){h.length=0;return null}h.push(ftom(r.f));if(h.length>3)h.shift();return[...h].sort((a,b)=>a-b)[h.length>>1]}}

R.range=c=>{let phase=0,lo=null,hi=null,raf,alive=true;const win=[];
  c.el.innerHTML=`<div class="stephead"><span class="kick">Stimmumfang</span><h2 id="rh">Wie tief kommst du?</h2></div><p class="center" id="rt">Sing auf „ah“ einen <b>tiefen</b>, aber bequemen Ton und halte ihn 1 Sekunde. Dann probier noch ein bisschen tiefer. Nicht drücken oder knurren!</p>
  <div class="tnote" id="cur">–</div><div class="rangebox"><div>Tiefster<b id="lo">–</b></div><div>Höchster<b id="hi">–</b></div></div><div id="merr"></div><div class="btns"><button class="btn sing" id="nx">Weiter zu: hoch ⬆️</button></div>`;
  const rd=pitchReader();c.clean(()=>{alive=false;cancelAnimationFrame(raf);micOff()});
  micOn().then(()=>{const loop=()=>{if(!alive)return;const m=rd();if(m!=null&&m>35&&m<90){$('#cur').textContent=nname(m);win.push(m);if(win.length>14)win.shift();
      if(win.length>=14&&Math.max(...win)-Math.min(...win)<.7){const v=Math.round(win.slice().sort((a,b)=>a-b)[7]);if(phase===0&&(lo==null||v<lo)){lo=v;$('#lo').textContent=nname(lo);vib(20)}if(phase===1&&(hi==null||v>hi)){hi=v;$('#hi').textContent=nname(hi);vib(20)}}}else{win.length=0}
    raf=requestAnimationFrame(loop)};loop()}).catch(e=>$('#merr').innerHTML=micErr(e));
  $('#nx').onclick=()=>{if(phase===0){phase=1;win.length=0;$('#rh').textContent='Und wie hoch?';$('#rt').innerHTML='Jetzt einen <b>hohen</b> Ton auf „u“ oder „i“. Kopfstimme/Falsett zählt mit! Halten, dann langsam höher.';$('#nx').textContent='Fertig ✓'}
    else{if(lo!=null&&hi!=null&&hi-lo>=5){S.sing.lo=lo;S.sing.hi=hi;save();const t=voiceType(lo,hi);c.el.innerHTML=`<div class="done"><div class="big">🎤</div><h2>${nname(lo)} bis ${nname(hi)}</h2><p>Das sind <b>${hi-lo} Halbtöne</b> (≈ ${(hi-lo)/12>=1?de((hi-lo)/12,1)+' Oktaven':'knapp 1 Oktave'}).</p><p class="muted">Klingt nach <b>${t}</b>. Ganz grob, die Lage ändert sich mit Training.</p></div><div class="btns"><button class="btn sing" id="ok2">Weiter ▶</button></div>`;$('#ok2').onclick=()=>c.next()}else{toast('Hab nicht genug gehört. Sing lauter und halte die Töne länger 🙂');phase=0;lo=hi=null;$('#lo').textContent=$('#hi').textContent='–';$('#rh').textContent='Wie tief kommst du?';$('#nx').textContent='Weiter zu: hoch ⬆️'}}}};
function voiceType(lo,hi){const mid=(lo+hi)/2;return mid<52?'Bass':mid<56?'Bariton':mid<60?'Tenor / hoher Bariton':mid<64?'Alt':mid<68?'Mezzosopran':'Sopran'}
const de=(n,d=0)=>Number(n).toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});

// Zeichenfläche für Tonhöhe: Zielbalken + gesungene Linie
function pitchCanvas(el,lo,hi){const cv=document.createElement('canvas');cv.className='pc';el.appendChild(cv);const dpr=devicePixelRatio||1;const W=cv.clientWidth||320,H=200;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.scale(dpr,dpr);
  const y=m=>H-8-(m-lo)/(hi-lo)*(H-16);
  return{W,H,y,clear(){g.clearRect(0,0,W,H);g.font='10px system-ui';for(let m=Math.ceil(lo);m<=hi;m++){const nn=((m%12)+12)%12;if([0,2,4,5,7,9,11].includes(nn)){g.strokeStyle=nn===0?'rgba(255,255,255,.18)':'rgba(255,255,255,.06)';g.beginPath();g.moveTo(26,y(m));g.lineTo(W,y(m));g.stroke();if(nn===0||nn===7||nn===4){g.fillStyle='rgba(255,255,255,.4)';g.fillText(nname(m),0,y(m)+3)}}}},
    bar(x0,x1,m,col){g.fillStyle=col;g.beginPath();g.roundRect?g.roundRect(x0,y(m)-6,x1-x0,12,6):g.rect(x0,y(m)-6,x1-x0,12);g.fill()},
    line(pts,col){g.strokeStyle=col;g.lineWidth=3;g.lineCap='round';g.beginPath();let pen=false;pts.forEach(p=>{if(p[1]==null||p[1]<lo-1||p[1]>hi+1){pen=false;return}const Y=y(p[1]);if(!pen){g.moveTo(p[0],Y);pen=true}else g.lineTo(p[0],Y)});g.stroke()}}}

R.hit=c=>{const N=c.st.n||8,[l,h]=comfy();let round=0,alive=true,raf;const scores=[];
  c.el.innerHTML=`<div class="stephead"><span class="kick">Gehör & Stimme</span><h2>Töne treffen 🎯</h2></div><p class="center small muted">Hör dir den Ton an und sing ihn auf „la“ nach. Die Linie zeigt dir live, ob du drüber oder drunter liegst.</p><div class="tnote small2" id="tg">–</div><div id="cv"></div><div class="center" id="res" style="min-height:28px"></div><div id="merr"></div><div class="btns"><button class="btn sing" id="go">▶ Los geht's</button></div>`;
  const pc=pitchCanvas($('#cv'),l-4,h+4),rd=pitchReader();c.clean(()=>{alive=false;cancelAnimationFrame(raf);micOff()});
  const one=async()=>{if(!alive)return;if(round>=N){const a=scores.reduce((x,y)=>x+y,0)/scores.length;P.res.hits.push(...scores);$('#res').innerHTML=`<b>Fertig! Ø ${Math.round(a*100)}% im Ziel</b>`;$('#go').textContent='Weiter ▶';$('#go').onclick=()=>c.next();return}
    const t=l+rnd(h-l+1);round++;$('#tg').textContent=nname(t)+'  ('+round+'/'+N+')';$('#res').textContent='👂 Zuhören …';pc.clear();pc.bar(0,pc.W,t,'rgba(155,140,255,.35)');
    note(t,1.4,.32);await new Promise(r=>setTimeout(r,1500));if(!alive)return;$('#res').textContent='🎤 Jetzt du!';
    const pts=[],t0=performance.now(),D=3200;let inz=0,tot=0;
    await new Promise(res=>{const loop=()=>{if(!alive)return res();const el=performance.now()-t0,m=rd();const x=el/D*pc.W;
      if(m!=null){let d=m-t;const oct=Math.round(d/12);if(oct!==0&&Math.abs(d-oct*12)<.6)d=d-oct*12;pts.push([x,m]);if(el>500){tot++;if(Math.abs(d)<.5)inz++}}else pts.push([x,null]);
      pc.clear();pc.bar(0,pc.W,t,'rgba(155,140,255,.35)');pc.line(pts,'#c9c0ff');if(el<D)raf=requestAnimationFrame(loop);else res()};loop()});
    const sc=tot?inz/Math.max(tot,25):0;scores.push(sc);$('#res').innerHTML=sc>=.7?'🎯 Volltreffer! '+Math.round(sc*100)+'%':sc>=.4?'👍 Fast! '+Math.round(sc*100)+'%':tot<5?'🙉 Ich hab nichts gehört. Lauter?':'🙈 Daneben ('+Math.round(sc*100)+'%). Nächster!';
    if(sc>=.7)good();await new Promise(r=>setTimeout(r,1300));one()};
  $('#go').onclick=()=>{$('#go').textContent='Läuft …';$('#go').disabled=true;micOn().then(()=>one()).catch(e=>{$('#merr').innerHTML=micErr(e)})};
  c.onSkip=()=>{if(scores.length)P.res.hits.push(...scores)}};

R.scale=c=>{const sc=c.st.sc,REP=c.st.reps||5,[l,h]=comfy(),span=Math.max(...sc.st);let rep=0,alive=true,raf;const scores=[];const nd=.6;
  c.el.innerHTML=`<div class="stephead"><span class="kick">Tonleiter auf „${sc.sil}“</span><h2>${esc(sc.n)}</h2></div><p class="center small muted">Erst hören, dann nachsingen. Jede Runde einen Halbton höher.</p><div id="cv"></div><div class="center" id="res" style="min-height:28px"></div><div id="merr"></div><div class="btns"><button class="btn sing" id="go">▶ Start</button></div>`;
  const lo0=l,base0=Math.max(l,Math.min(h-span,l+2));const pc=pitchCanvas($('#cv'),lo0-2,Math.max(h,base0+REP+span)+2),rd=pitchReader();c.clean(()=>{alive=false;cancelAnimationFrame(raf);micOff()});
  const drawT=(b,col)=>sc.st.forEach((s,i)=>pc.bar(i/sc.st.length*pc.W+2,(i+1)/sc.st.length*pc.W-2,b+s,col));
  const one=async()=>{if(!alive)return;const b=base0+rep;if(rep>=REP||b+span>h+2){const a=scores.reduce((x,y)=>x+y,0)/Math.max(1,scores.length);P.res.scales.push(a);$('#res').innerHTML=`<b>Super! Ø ${Math.round(a*100)}% im Ziel</b>`;$('#go').disabled=false;$('#go').textContent='Weiter ▶';$('#go').onclick=()=>c.next();return}
    rep++;pc.clear();drawT(b,'rgba(155,140,255,.25)');$('#res').textContent='👂 Runde '+rep+'/'+REP+' – zuhören';sc.st.forEach((s,i)=>note(b+s,nd*.95,.3,i*nd));await new Promise(r=>setTimeout(r,sc.st.length*nd*1e3+250));if(!alive)return;
    $('#res').textContent='🎤 Jetzt du! Auf „'+sc.sil+'“';click(true);await new Promise(r=>setTimeout(r,nd*1e3));
    const pts=[],t0=performance.now(),D=sc.st.length*nd*1e3+300;let inz=0,tot=0;
    await new Promise(res=>{const loop=()=>{if(!alive)return res();const el=performance.now()-t0,m=rd(),x=el/(sc.st.length*nd*1e3)*pc.W,idx=Math.floor(el/(nd*1e3));pts.push([x,m]);
      if(m!=null&&idx<sc.st.length){tot++;let d=m-(b+sc.st[idx]);const o=Math.round(d/12);if(o&&Math.abs(d-o*12)<.6)d-=o*12;if(Math.abs(d)<.6)inz++}
      pc.clear();drawT(b,'rgba(155,140,255,.25)');if(idx<sc.st.length)pc.bar(idx/sc.st.length*pc.W+2,(idx+1)/sc.st.length*pc.W-2,b+sc.st[idx],'rgba(155,140,255,.6)');pc.line(pts,'#c9c0ff');if(el<D)raf=requestAnimationFrame(loop);else res()};loop()});
    const s=tot?inz/Math.max(tot,sc.st.length*12):0;scores.push(s);$('#res').textContent=s>=.6?'🎯 '+Math.round(s*100)+'% – stark!':s>=.3?'👍 '+Math.round(s*100)+'%':tot<5?'🙉 Nichts gehört. Etwas lauter!':'🙈 '+Math.round(s*100)+'%';await new Promise(r=>setTimeout(r,1200));one()};
  $('#go').onclick=()=>{$('#go').disabled=true;$('#go').textContent='Läuft …';micOn().then(()=>one()).catch(e=>{$('#merr').innerHTML=micErr(e)})};c.onSkip=()=>{if(scores.length)P.res.scales.push(scores.reduce((x,y)=>x+y,0)/scores.length)}};

R.iv=c=>{const N=c.st.n||10,lv=clamp(S.sing.iv,0,IV_LEVELS.length-1),pool=IV_LEVELS[lv];let q=0,cur=null,base=0;const ans=[];
  const opts=pool.map(s=>INTERVALS.find(x=>x.s===s));
  c.el.innerHTML=`<div class="stephead"><span class="kick">Gehörtraining · Level ${lv+1}</span><h2>Welches Intervall? 👂</h2></div><p class="center" id="qn"></p><div class="row center" style="gap:8px"><button class="btn sm sing" id="pl">🔊 Nochmal hören</button></div><div class="ivs">${opts.map(o=>`<button class="btn ghost" data-s="${o.s}">${esc(o.n)}</button>`).join('')}</div><div class="card small" id="fb" hidden></div>`;
  const play=()=>{note(base,.9,.3);note(base+cur.s,.9,.3,.75)};
  const ask=()=>{if(!$('#qn'))return;if(q>=N){P.res.iv.push(...ans);c.el.querySelector('.ivs').innerHTML='';$('#qn').innerHTML=`<b>${ans.filter(Boolean).length} von ${N} richtig!</b>`;$('#pl').remove();$('#fb').hidden=false;$('#fb').innerHTML='Weiter mit ▶ unten.';return}
    q++;cur=pick(opts);base=48+rnd(17);$('#qn').textContent='Frage '+q+' von '+N;$('#fb').hidden=true;$$('.ivs button').forEach(b=>{b.disabled=false;b.className='btn ghost'});setTimeout(play,250)};
  $('#pl').onclick=play;
  $$('.ivs button').forEach(b=>b.onclick=()=>{if(b.disabled)return;const s=+b.dataset.s,ok=s===cur.s;ans.push(ok);$$('.ivs button').forEach(x=>{x.disabled=true;if(+x.dataset.s===cur.s)x.className='btn sing';else if(x===b)x.className='btn bad'});
    if(ok)good();else vib([30,30,30]);$('#fb').hidden=false;$('#fb').innerHTML=`${ok?'✅ Richtig!':'❌ Das war die <b>'+esc(cur.n)+'</b>.'} <span class="muted">Eselsbrücke: ${esc(cur.m)}</span>`;setTimeout(ask,ok?1300:2600)});
  ask();c.onSkip=()=>{}};

R.live=c=>{let alive=true,raf,rec=null,chunks=[];const pts=[];const[l,h]=range();
  c.el.innerHTML=`<div class="stephead"><span class="kick">Singen</span><h2>Live-Stimme & Aufnahme</h2></div><div class="tnote" id="cur">–</div><div id="cv"></div><p class="center tiny">Die Linie zeigt die letzten Sekunden deiner Stimme.</p><div id="merr"></div>
  <div class="btns"><button class="btn sing" id="rc">⏺ Aufnehmen</button></div><div id="aud"></div>`;
  const pc=pitchCanvas($('#cv'),l-5,h+5),rd=pitchReader();c.clean(()=>{alive=false;cancelAnimationFrame(raf);try{rec&&rec.state==='recording'&&rec.stop()}catch(e){}micOff()});
  micOn().then(()=>{const t0=performance.now();const loop=()=>{if(!alive)return;const m=rd(),t=performance.now()-t0;pts.push([t,m]);while(pts.length&&pts[0][0]<t-6000)pts.shift();if(m!=null)$('#cur').textContent=nname(m);
    pc.clear();pc.line(pts.map(p=>[(p[0]-(t-6000))/6000*pc.W,p[1]]),'#c9c0ff');raf=requestAnimationFrame(loop)};loop()}).catch(e=>$('#merr').innerHTML=micErr(e));
  $('#rc').onclick=()=>{if(!MIC)return toast('Erst Mikrofon erlauben');if(!window.MediaRecorder)return toast('Aufnehmen geht hier leider nicht');
    if(rec&&rec.state==='recording'){rec.stop();return}
    chunks=[];rec=new MediaRecorder(MIC.st);rec.ondataavailable=e=>chunks.push(e.data);rec.onstop=()=>{const u=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType}));$('#aud').innerHTML=`<div class="card"><b>Deine Aufnahme</b><audio controls src="${u}" style="width:100%;margin-top:8px"></audio><p class="tiny">Wird nicht gespeichert. Hör ehrlich hin: Wo wackelt's?</p></div>`;$('#rc').textContent='⏺ Neue Aufnahme';$('#rc').classList.remove('rec')};
    rec.start();$('#rc').textContent='⏹ Stopp';$('#rc').classList.add('rec')}};

R.metro=c=>{let bpm=S.set.bpm||80;c.el.innerHTML=`<div class="stephead"><span class="kick">Werkzeug</span><h2>Metronom</h2></div><div class="metro"><div class="mdots">${[0,1,2,3].map(i=>`<i data-i="${i}"></i>`).join('')}</div><b id="bpm">${bpm}</b><span>BPM</span></div><input type="range" min="40" max="200" value="${bpm}" id="rg2" class="slider"><div class="row center" style="gap:8px;margin:10px 0">${[60,80,100,120].map(v=>`<button class="btn sm ghost" data-b="${v}">${v}</button>`).join('')}</div><div class="btns"><button class="btn git" id="go">▶ Start</button></div>`;
  const M=Metro({bpm,slots:8,onSlot:s=>{if(s%2===0)$$('.mdots i').forEach((e,i)=>e.classList.toggle('on',i===s/2))}});
  const setB=v=>{bpm=clamp(+v,40,200);M.bpm=bpm;S.set.bpm=bpm;$('#bpm').textContent=bpm;$('#rg2').value=bpm};$('#rg2').oninput=e=>setB(e.target.value);$$('[data-b]').forEach(b=>b.onclick=()=>setB(b.dataset.b));
  $('#go').onclick=()=>{if(M.on){M.stop();$('#go').textContent='▶ Start'}else{M.start();$('#go').textContent='⏹ Stopp'}};c.clean(()=>{M.stop();save()})};

/* ----- Akkord-Check (Beta) ----- */
const SNAME=()=>['E','A','D','G',S.set.hnames?'H':'B','e'];
function earPanelHTML(){return`<div class="card ear"><div class="row"><b>🎧 Klang prüfen</b><span class="tag">Beta</span><span class="sp"></span><button class="btn sm git" id="earb">Start</button></div><div id="earo" class="small muted" style="margin-top:6px">Greifen, einmal kräftig anschlagen und klingen lassen. Die App sagt dir, ob der Akkord sauber klingt.</div></div>`}
function earPanel(c,target){let ear=null;const stop=()=>{if(ear){ear.stop();ear=null}micOff()};c.clean(stop);
  $('#earb').onclick=()=>{if(ear){stop();$('#earb').textContent='Start';return}
    micOn().then(()=>{$('#earb').textContent='Stopp';$('#earo').innerHTML='👂 Hört zu … jetzt anschlagen!';
      ear=Ear((ch,F)=>{const t=target();const cands=[...new Set([t,...knownChords(),'C','G','D','A','E','Am','Em','Dm','F','Bm'])];const r=classify(ch,cands),simT=chordSim(ch,t);
        if(r[0].s<.4){$('#earo').innerHTML='🤔 Das war kein klarer Akkord. Nochmal kräftig anschlagen.';return}
        const ok=r[0].c===t||simT>=r[0].s*.97,sc=stringCheck(t,F);
        let tips=[];if(sc)sc.forEach(x=>{const nm=SNAME()[x.s];if(x.mute&&x.bad)tips.push(`Die ${nm}-Saite bitte <b>nicht</b> anschlagen.`);else if(x.miss)tips.push(`Die ${nm}-Saite ist kaum zu hören: Finger steiler stellen, damit kein anderer Finger sie abdämpft.`);else if(x.weak)tips.push(`Die ${nm}-Saite klingt gedämpft: etwas fester drücken, dicht hinter dem Bundstäbchen.`)});
        $('#earo').innerHTML=`<div class="earres ${ok?'ok':'no'}">${ok?'✅ Klingt nach '+esc(cn(t))+'!':'🤔 Klingt eher nach '+esc(cn(r[0].c))}</div>${sc?`<div class="strchk">${sc.map(x=>`<span class="${x.mute?(x.bad?'bad':'mute'):x.ok?'ok':x.weak?'weak':'bad'}"><b>${SNAME()[x.s]}</b>${x.mute?(x.bad?'⚠️':'×'):x.ok?'✓':x.weak?'~':'✗'}</span>`).join('')}</div>`:''}${tips.length?`<p class="small" style="margin:6px 0 0">${tips.slice(0,2).join('<br>')}</p>`:ok?'<p class="small muted" style="margin:6px 0 0">Sauber! Jetzt loslassen, neu greifen, nochmal.</p>':''}`;
        if(ok)good();else vib([20,40,20])})}).catch(e=>{$('#earo').innerHTML=micErr(e)})}}
R.ccheck=c=>{let t=c.st.c||(LESSONS[S.git.lesson].ch[0]||'C');const opts=[...new Set([...knownChords(),'C','G','D','Am','Em','E','A','Dm','F','Bm'])].filter(x=>CHORDS[x]);
  const draw=()=>{c.el.innerHTML=`<div class="stephead"><span class="kick">Akkord-Check</span><h2>Klingt mein ${esc(cn(t))}?</h2></div><div class="chrow" id="cpick">${opts.map(x=>`<button class="cpb${x===t?' on':''}" data-c="${x}">${esc(cn(x))}</button>`).join('')}</div><div class="center bigchord">${chordSVG(t,150)}</div>${earPanelHTML()}<p class="tiny center">Tipp: Handy ca. 30–50 cm vor das Schallloch legen, ruhige Umgebung.</p>`;
    $$('#cpick [data-c]').forEach(b=>b.onclick=()=>{stepClean();SC=[];t=b.dataset.c;draw()});earPanel(c,()=>t)};draw()};
