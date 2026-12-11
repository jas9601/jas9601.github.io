// Klangkörper – der Planer: Sport, Gitarre und Singen getrennt, jeweils mit eigener Zeit und eigenen freien Tagen
'use strict';

const goalW=()=>{const w={str:0,car:0,mob:0,git:0,sing:0};S.goals.forEach(id=>{const g=GOALS.find(x=>x.id===id);if(!g)return;if(g.fit)for(const k in g.fit)w[k]+=g.fit[k];if(g.git)w.git++;if(g.sing)w.sing++});return w};
// Minuten eines Bereichs an einem Tag: Kalender-Eintrag schlägt Standard-Woche
const dayMin=(k,a)=>{const o=S.day[k];return o&&o[a]!=null?o[a]:S.set.wd[a][kdate(k).getDay()]};
const isStr=t=>t==='A'||t==='B';
const FT={A:{n:'Kraft A',ic:'🏋️',d:'Ganzkörper: Beine, Drücken, Ziehen, Rumpf'},B:{n:'Kraft B',ic:'🏋️',d:'Ganzkörper: Ausfallschritt, Po, Schultern, Rücken'},cardio:{n:'Ausdauer',ic:'🫀',d:'Intervalle, Rumpf & Dehnen'},mob:{n:'Locker & beweglich',ic:'🧘',d:'Gehen, Rumpf & ausgiebig Dehnen'}};

// Sport-Art je Tag simulieren (echte Vergangenheit + Plan für die Zukunft)
function planDays(n=14,from=dkey()){
  const g=goalW(),strTarget=g.car>0&&!g.str?2:3;
  const hist={};S.log.filter(l=>l.k==='fit'&&['A','B','cardio','mob'].includes(l.id)).forEach(l=>{(hist[l.d]=hist[l.d]||[]).push(l.id)});
  const tdy=dkey(),out=[],typeOf={};
  for(let i=14;i>=1;i--){const k=addDays(from,-i);if(hist[k])typeOf[k]=hist[k].find(isStr)||hist[k][0]}
  for(let i=0;i<n;i++){
    const k=addDays(from,i),M=dayMin(k,'fit'),day={k,M,free:M<=0};
    const doneT=hist[k]&&(hist[k].find(isStr)||hist[k][0]);
    if(doneT&&k<=tdy){day.ft=doneT;day.done=true}
    else if(k<tdy)day.ft=null;
    else if(!day.free){
      const past=d=>typeOf[addDays(k,-d)];
      let lastStrD=null,lastStrT=null,lastCarD=null,strCount=0,carCount=0,streak=0;
      for(let d=1;d<=14;d++){const t=past(d);if(t){if(isStr(t)){if(lastStrD==null){lastStrD=d;lastStrT=t}if(d<=7)strCount++}if(t==='cardio'){if(lastCarD==null)lastCarD=d;if(d<=7)carCount++}}}
      for(let d=1;d<=10;d++){const t=past(d);if(t&&t!=='mob')streak++;else break}
      let t;
      if(streak>=6)t='mob';
      else if((lastStrD==null||lastStrD>=2)&&strCount<strTarget&&M>=20)t=lastStrT==='A'?'B':'A';
      else if(lastCarD==null||lastCarD>=2||g.car>0&&lastCarD>=1)t='cardio';
      else t='mob';
      if(g.mob>0&&t==='cardio'&&carCount>=2)t='mob';
      day.ft=t}
    if(day.ft)typeOf[k]=day.ft;
    out.push(day)}
  return out}

/* ---------- Heute je Bereich ---------- */
function areaToday(a,k=dkey()){
  const M=dayMin(k,a),done=logsOn(k).some(l=>l.k===a&&l.plan);
  if(a==='fit'){const d=planDays(1,k)[0];if(d.free||!d.ft)return{M,free:true,done};const f=FT[d.ft];return{M,done,ic:f.ic,t:f.n,sub:fitSub(d.ft,M),ft:d.ft,build:()=>fitSession(d.ft,M)}}
  if(M<=0)return{M,free:true,done};
  if(a==='git'){const L=S.git.lesson,les=LESSONS[L];return{M,done,ic:'🎸',t:'Lektion '+(L+1)+': '+les.t,sub:les.pairs.length?les.pairs.map(p=>p.map(cn).join('↔')).join(' · '):les.ch.map(cn).join(' · ')||'Wiederholen',build:()=>gitSession(M)}}
  const m=singMain();return{M,done,ic:'🎤',t:m.n,sub:'Einsingen + '+m.n,build:()=>singSession(M)}}
function fitSub(t,min){if(isStr(t))return WORKOUTS[t].ch.map(c=>EX[curEx(c)].n.replace(/ \(.*\)/,'')).join(' · ');return FT[t].d}

/* ---------- Sport-Einheiten, die die Zeit sinnvoll füllen ---------- */
const chS=c=>S.fit.ch[c]=S.fit.ch[c]||{lv:0,kg:{}};
const curEx=c=>CHAINS[c].l[clamp(chS(c).lv,0,CHAINS[c].l.length-1)];
const est=st=>st.k==='time'||st.k==='rest'?st.s:st.k==='reps'?(EX[st.ex].side?75:45):st.k==='hold'?(EX[st.ex].side?85:45):60;
const total=st=>st.reduce((a,x)=>a+est(x),0);
function warm(n){return WARMUP.slice(0,n).map(w=>({k:'time',kind:'warm',n:w.n,s:w.s,c:w.c}))}
function stretchSteps(ids){const st=[];ids.forEach(id=>{const s=STRETCH[id];if(s.side){st.push({k:'time',kind:'stretch',n:s.n+' – links',s:s.s,c:s.c});st.push({k:'time',kind:'stretch',n:s.n+' – rechts',s:s.s,c:s.c})}else st.push({k:'time',kind:'stretch',n:s.n,s:s.s,c:s.c})});return st}
function strengthSteps(chs,sets,rest=60){const st=[];chs.forEach((c,ci)=>{const id=curEx(c),e=EX[id];
  for(let s=1;s<=sets;s++){st.push({k:e.s?'hold':'reps',ch:c,ex:id,set:s,of:sets,n:e.n,c:e.c});
    if(!(ci===chs.length-1&&s===sets))st.push({k:'rest',s:s===sets?45:(e.db?rest+15:rest),nx:s===sets?EX[curEx(chs[ci+1])].n:e.n})}});return st}
function cardioSteps(maxSec,rounds){
  const lv=clamp(S.fit.cardio,0,CARDIO_LV.length-1),[w,r]=CARDIO_LV[lv],moves=CARDIO.slice(0,6),per=moves.length*(w+r);
  const R=rounds||Math.max(1,Math.min(8,Math.floor(maxSec/per)));const st=[];
  for(let ro=1;ro<=R;ro++)moves.forEach((m,i)=>{st.push({k:'time',kind:'work',n:m.n,s:w,c:m.c,tag:'Runde '+ro+'/'+R});if(!(ro===R&&i===moves.length-1))st.push({k:'rest',s:ro<R&&i===moves.length-1?Math.max(r,45):r,nx:moves[(i+1)%moves.length].n})});
  return st}
// Dehnen aus einer Liste, bis die Zeit voll ist
function stretchFill(ids,sec){const pickIds=[];let t=0;for(const id of ids){const s=STRETCH[id],c=s.s*(s.side?2:1);if(t+c>sec)continue;pickIds.push(id);t+=c}return stretchSteps(pickIds)}
const STRETCH_ORDER=['quad','ham','hipflex','chest','child','fig4','twist','calf','shoulder','cat','thread','cobra','dog','neck','wrist'];
function fitSession(t,min){
  const B=min*60,st=[];let title=FT[t].n;
  if(isStr(t)){
    const sets=min>=25?3:2,cool=min>=45?480:min>=25?240:0;
    st.push(...warm(min>=45?6:min>=25?5:3));
    let chs=WORKOUTS[t].ch.slice();if(t==='B'&&S.goals.includes('pushup'))chs.push('push');if(min<22)chs=chs.slice(0,3);
    const cost=c=>total(strengthSteps([c],sets))+50;
    for(const c of WORKOUTS[t].x){if(chs.includes(c))continue;if(total(st)+total(strengthSteps(chs,sets))+cost(c)+cool<=B)chs.push(c)}
    st.push(...strengthSteps(chs,sets));
    const left=B-total(st)-cool;
    if(left>=300){const lv=clamp(S.fit.cardio,0,CARDIO_LV.length-1),[w,r]=CARDIO_LV[lv];st.push({k:'rest',s:60,nx:'Finisher: Ausdauer'});st.push(...cardioSteps(left-60,Math.max(1,Math.floor((left-60)/(6*(w+r))))))}
    if(cool)st.push(...stretchFill(STRETCH_ORDER,Math.max(cool,B-total(st))));
  }else if(t==='cardio'){
    st.push(...warm(min>=40?4:3));
    const coreB=min>=45?2:0,str=min>=30?Math.min(600,B*.2):min>=20?120:0;
    const coreT=coreB?total(strengthSteps(['core','side'],coreB,40))+60:0;
    st.push(...cardioSteps(B-total(st)-coreT-str));
    if(coreB){st.push({k:'rest',s:60,nx:'Rumpf'});st.push(...strengthSteps(['core','side'],coreB,40))}
    st.push(...stretchFill(STRETCH_ORDER,Math.max(str,B-total(st))));
  }else{
    let walk=0;if(min>=40){walk=Math.round((min-20)/5)*5;st.push({k:'time',kind:'work',n:'Zügig spazieren gehen',s:walk*60,c:['Draußen, so dass du noch reden, aber nicht mehr singen kannst','Alternativ: Rad, Crosstrainer, Treppe','Handy mitnehmen, der Timer läuft weiter']})}
    if(min>=25)st.push(...strengthSteps(['core'],2,40));
    st.push(...stretchFill(['cat','child','thread','dog','cobra','hipflex','ham','quad','fig4','twist','chest','shoulder','neck','calf','wrist'],B-total(st)));
  }
  return{k:'fit',id:t,t:title,steps:st}}
function routineSession(id){const r=ROUTINES[id];return{k:'fit',id:'mob',t:r.n,steps:stretchSteps(r.l)}}
function chainSession(chs,sets=3){return{k:'fit',id:'extra',t:'Kraft-Baukasten',steps:[...warm(3),...strengthSteps(chs,sets)]}}
const fmtMin=steps=>Math.round(total(steps)/60);

/* ---------- Gitarre ---------- */
function knownChords(L=S.git.lesson){const s=new Set();for(let i=0;i<=L;i++)LESSONS[i].ch.forEach(c=>s.add(c));return s}
function allSongs(){return SONGS.concat(S.git.songs||[])}
function playable(song,L=S.git.lesson){const k=knownChords(L);return songChords(song.txt).every(c=>k.has(c))}
function pairKey(a,b){return[a,b].sort().join('|')}
function bestCpm(a,b){const h=S.git.ch[pairKey(a,b)]||[];return h.reduce((m,x)=>Math.max(m,x.n),0)}
function gitSession(min){
  const L=S.git.lesson,les=LESSONS[L],st=[];let left=min*60;
  const add=(o,sec)=>{if(sec>left+20)return false;st.push(o);left-=sec;return true};
  if(min>=25)add({k:'time',kind:'stretch',n:'Hände lockern',s:40,c:STRETCH.wrist.c},40);
  add({k:'tune'},90);
  if(min>=10)add({k:'time',kind:'git',n:'Fingerübung „Spinne“',s:60,c:['Auf der tiefen E-Saite Bund 1-2-3-4 mit Zeige-, Mittel-, Ring- und kleinem Finger','Dann eine Saite weiter, bis zur hohen E-Saite, und zurück','Langsam und sauber, jeder Ton soll klingen']},60);
  les.ch.slice(0,min>=20?5:2).forEach(c=>add({k:'chord',c},90));
  const pairs=les.pairs.slice();
  if(L>0){const prev=[];for(let i=1;i<L;i++)prev.push(...LESSONS[i].pairs);if(prev.length&&min>=15)pairs.push(pick(prev))}
  pairs.forEach(([a,b])=>add({k:'change',a,b},75));
  const chs=les.ch.length>1?les.ch.slice(0,3):les.pairs[0]||[les.ch[0]||'Em',...(L>0&&LESSONS[L-1].ch[0]?[LESSONS[L-1].ch[0]]:[])];
  const sChs=chs.filter((x,i,a)=>a.indexOf(x)===i);
  add({k:'strum',p:les.pat,ch:sChs,bpm:clamp(60+L*4,60,100)},Math.min(180,Math.max(60,left)));
  const songs=allSongs().filter(s=>playable(s));
  if(songs.length&&left>90){const sg=songs[(new Date().getDate()+L)%songs.length];st.push({k:'song',id:sg.id,s:left})}
  else if(left>60)st.push({k:'strum',p:'p2',ch:sChs,bpm:70});
  return{k:'git',id:'lesson'+L,t:'Gitarre · '+les.t,steps:st}}

/* ---------- Singen ---------- */
const range=()=>{const def={low:[45,64],high:[57,76],mid:[50,69]}[S.voice]||[50,69];return S.sing.lo!=null?[S.sing.lo,S.sing.hi]:def};
const comfy=()=>{const[l,h]=range();const span=h-l;return span>10?[l+3,h-3]:[l+1,h-1]};
function singMain(){
  if(S.sing.lo==null)return{id:'range',n:'Stimmumfang messen'};
  const n=S.log.filter(l=>l.k==='sing'&&l.plan).length,opts=[{id:'hit',n:'Töne treffen'},{id:'scale',n:'Tonleitern mit Live-Kurve'},{id:'iv',n:'Gehörtraining Intervalle'}];
  if(S.goals.includes('intune'))opts.push({id:'hit',n:'Töne treffen'});
  return opts[n%opts.length]}
function singSession(min){
  const st=[],m=singMain(),w=min>=10?WARMSING:WARMSING.filter((x,i)=>[1,2,3].includes(i));
  w.forEach(x=>st.push({k:'time',kind:'sing',n:x.n,s:x.s,c:x.c,breath:x.breath}));
  let rest=min*60-w.reduce((a,x)=>a+x.s,0);
  if(m.id==='range'){st.push({k:'range'});rest-=90}
  if(m.id==='hit'||m.id==='range')st.push({k:'hit',n:clamp(Math.round(rest/6/(min>=20?2:1)),4,12)});
  if(m.id==='scale')st.push({k:'scale',sc:pick(SCALES),reps:clamp(Math.round(rest/12/(min>=20?2:1)),3,8)});
  if(m.id==='iv')st.push({k:'iv',n:clamp(Math.round(rest/15/(min>=20?2:1)),6,15)});
  if(min>=20&&m.id!=='hit'&&m.id!=='range')st.push({k:'hit',n:6});
  if(min>=20&&S.git.lesson>=7)st.push({k:'info',n:'Bonus: Singen zur Gitarre',html:'Schnapp dir die Gitarre und ein Lied aus dem Songbuch. Erst spielen, dann summen, dann singen. 🎤🎸'});
  return{k:'sing',id:m.id,t:'Singen · '+m.n,steps:st}}

/* ---------- Fokus-Training ---------- */
function parseFocus(txt){const t=' '+txt.toLowerCase()+' ';const hit=w=>w.endsWith('!')?new RegExp('[^a-zäöüß]'+w.slice(0,-1)+'[^a-zäöüß]').test(t):new RegExp('[^a-zäöüß]'+w).test(t);let f=null;for(const k in FOCUS){if(FOCUS[k].k.some(hit)){f=k;break}}const m=/(\d{1,3})\s*(min|m\b|minuten)?/.exec(t);return{f,min:m?clamp(+m[1],10,120):null}}
function focusEx(item){return item.startsWith('ch:')?{ch:item.slice(3),ex:curEx(item.slice(3))}:{ch:'x:'+item,ex:item}}
function focusSession(f,min){
  const F=FOCUS[f];if(F.cardio)return Object.assign(fitSession('cardio',min),{id:'focus:'+f,t:'Fokus: '+F.n});
  if(F.mob)return Object.assign(fitSession('mob',min),{id:'focus:'+f,t:'Fokus: '+F.n});
  const B=min*60,sets=min>=20?3:2,st=[...warm(min>=30?5:3)],stT=Math.min(300,Math.max(120,B*.12));
  const items=[],seen=new Set();for(const it of F.l){const x=focusEx(it);if(seen.has(x.ex))continue;seen.add(x.ex);items.push(x)}
  const build=(its,s)=>{const o=[];its.forEach((x,i)=>{const e=EX[x.ex];for(let k=1;k<=s;k++){o.push({k:e.s?'hold':'reps',ch:x.ch,ex:x.ex,set:k,of:s,n:e.n,c:e.c});if(!(i===its.length-1&&k===s))o.push({k:'rest',s:k===s?45:60,nx:k===s?EX[its[i+1].ex].n:e.n})}});return o};
  let use=items.slice(0,2);for(const x of items.slice(2)){if(total(st)+total(build([...use,x],sets))+stT<=B)use.push(x)}
  let s2=sets;if(use.length===items.length&&total(st)+total(build(use,4))+stT<=B)s2=4;
  st.push(...build(use,s2));st.push(...stretchFill(F.st.concat(STRETCH_ORDER),Math.max(stT,B-total(st))));
  return{k:'fit',id:'focus:'+f,t:'Fokus: '+F.n,steps:st}}
