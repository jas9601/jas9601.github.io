// Mucki & Mucke – der Planer: Wochenplan, Tagesaufteilung, Einheiten zusammenstellen
'use strict';

const goalW=()=>{const w={str:0,car:0,mob:0,git:0,sing:0};S.goals.forEach(id=>{const g=GOALS.find(x=>x.id===id);if(!g)return;if(g.fit)for(const k in g.fit)w[k]+=g.fit[k];if(g.git)w.git++;if(g.sing)w.sing++});return w};
const dayMin=k=>{const o=S.day[k];return o&&o.min!=null?o.min:S.set.wd[kdate(k).getDay()]};
const isStr=t=>t==='A'||t==='B';

// Wie wird die Zeit aufgeteilt?
function split(M){
  if(M<=0)return{fit:0,git:0,sing:0};
  const g=goalW();let w={fit:.48+.04*(g.str+g.car+g.mob>0)-.03*(g.git>0)-.02*(g.sing>0),git:.34+.05*(g.git>0),sing:.18+.04*(g.sing>0)};
  const r5=x=>Math.round(x/5)*5;
  if(M<15)return{fit:0,git:M,sing:0};
  if(M<25)return{fit:r5(M*.5),git:M-r5(M*.5),sing:0};
  let fit=r5(M*w.fit),sing=Math.max(5,r5(M*w.sing)),git=M-fit-sing;
  if(git<10){git=10;fit=M-git-sing}
  return{fit,git,sing}}

// Fitness-Art je Tag simulieren (aus echter Vergangenheit + Plan für die Zukunft)
function fitType(e){return e.id}
function planDays(n=14,from=dkey()){
  const g=goalW(),strTarget=g.car>0&&!g.str?2:3;
  const hist={};S.log.filter(l=>l.k==='fit'&&['A','B','cardio','mob'].includes(l.id)).forEach(l=>{(hist[l.d]=hist[l.d]||[]).push(l.id)});
  const tdy=dkey(),out=[];
  // Startzustand aus den letzten 14 Tagen vor "from"
  const typeOf={};for(let i=14;i>=1;i--){const k=addDays(from,-i);if(hist[k])typeOf[k]=hist[k].find(isStr)||hist[k][0]}
  for(let i=0;i<n;i++){
    const k=addDays(from,i),M=dayMin(k),sp=split(M),day={k,M,sp,free:M<=0};
    const doneT=hist[k]&&(hist[k].find(isStr)||hist[k][0]);
    if(doneT&&k<=tdy){day.ft=doneT;day.done=true}
    else if(k<tdy){day.ft=null}
    else if(!day.free&&sp.fit>0){
      const past=d=>typeOf[addDays(k,-d)];
      let lastStrD=null,lastStrT=null,lastCarD=null,strCount=0,carCount=0,streak=0;
      for(let d=1;d<=14;d++){const t=past(d);if(t){if(isStr(t)){if(lastStrD==null){lastStrD=d;lastStrT=t}if(d<=7)strCount++}if(t==='cardio'){if(lastCarD==null)lastCarD=d;if(d<=7)carCount++}}}
      for(let d=1;d<=10;d++){const t=past(d);if(t&&t!=='mob')streak++;else break}
      let t;
      if(streak>=6)t='mob';
      else if((lastStrD==null||lastStrD>=2)&&strCount<strTarget&&sp.fit>=15)t=lastStrT==='A'?'B':'A';
      else if(lastCarD==null||lastCarD>=2||g.car>0&&lastCarD>=1)t='cardio';
      else t='mob';
      if(g.mob>0&&t==='cardio'&&carCount>=2)t='mob';
      day.ft=t}
    if(day.ft)typeOf[k]=day.ft;
    out.push(day)}
  return out}

const FT={A:{n:'Kraft: Ganzkörper A',ic:'🏋️',col:'fit'},B:{n:'Kraft: Ganzkörper B',ic:'🏋️',col:'fit'},cardio:{n:'Ausdauer-Intervalle',ic:'🫀',col:'fit'},mob:{n:'Dehnen & Beweglichkeit',ic:'🧘',col:'fit'}};

/* ---------- Bausteine eines Tages ---------- */
function todayBlocks(k=dkey()){
  const day=planDays(1,k)[0];if(day.free)return{day,blocks:[]};
  const L=S.git.lesson,les=LESSONS[L],blocks=[],sp=day.sp;
  if(sp.fit>0&&day.ft){const f=FT[day.ft];blocks.push({id:'fit',k:'fit',ic:f.ic,t:f.n,min:sp.fit,sub:fitSub(day.ft,sp.fit),build:()=>fitSession(day.ft,sp.fit)})}
  if(sp.git>0)blocks.push({id:'git',k:'git',ic:'🎸',t:'Gitarre: '+les.t,min:sp.git,sub:'Lektion '+(L+1)+' · '+(les.pairs.length?les.pairs.map(p=>p.map(cn).join('↔')).join(', '):les.ch.map(cn).join(', ')||'Wiederholen'),build:()=>gitSession(sp.git)});
  if(sp.sing>0){const m=singMain();blocks.push({id:'sing',k:'sing',ic:'🎤',t:'Singen: '+m.n,min:sp.sing,sub:'Einsingen + '+m.n,build:()=>singSession(sp.sing)})}
  const dn=logsOn(k);blocks.forEach(b=>b.done=dn.some(l=>l.k===b.k&&l.plan));
  return{day,blocks}}
function fitSub(t,min){if(isStr(t))return WORKOUTS[t].ch.map(c=>EX[curEx(c)].n.replace(/ \(.*\)/,'')).join(' · ');if(t==='cardio'){const[w,r]=CARDIO_LV[clamp(S.fit.cardio,0,CARDIO_LV.length-1)];return w+' Sek. Power / '+r+' Sek. Pause'}return'Dehnen für den ganzen Körper'}

/* ---------- Fitness ---------- */
const chS=c=>S.fit.ch[c]=S.fit.ch[c]||{lv:0,kg:{}};
const curEx=c=>CHAINS[c].l[clamp(chS(c).lv,0,CHAINS[c].l.length-1)];
function warm(n){return WARMUP.slice(0,n).map(w=>({k:'time',kind:'warm',n:w.n,s:w.s,c:w.c}))}
function stretchSteps(ids){const st=[];ids.forEach(id=>{const s=STRETCH[id];if(s.side){st.push({k:'time',kind:'stretch',n:s.n+' – links',s:s.s,c:s.c});st.push({k:'time',kind:'stretch',n:s.n+' – rechts',s:s.s,c:s.c})}else st.push({k:'time',kind:'stretch',n:s.n,s:s.s,c:s.c})});return st}
function fitSession(t,min){
  const st=[];let title=FT[t].n;
  if(isStr(t)){
    const sets=min>=28?3:2,g=goalW();let chs=WORKOUTS[t].ch.slice();
    if(t==='B'&&S.goals.includes('pushup'))chs.splice(2,0,'push');
    if(min<22)chs=chs.slice(0,4);
    st.push(...warm(min>=25?5:3));
    chs.forEach((c,ci)=>{const id=curEx(c),e=EX[id];
      for(let s=1;s<=sets;s++){st.push({k:e.s?'hold':'reps',ch:c,ex:id,set:s,of:sets,n:e.n,c:e.c});
        if(!(ci===chs.length-1&&s===sets))st.push({k:'rest',s:s===sets?45:(e.db?75:60),nx:s===sets?EX[curEx(chs[ci+1])].n:e.n})}});
    if(min>=25)st.push(...stretchSteps(['quad','ham','chest','child']));
  }else if(t==='cardio'){
    const lv=clamp(S.fit.cardio,0,CARDIO_LV.length-1),[w,r]=CARDIO_LV[lv],moves=CARDIO.slice(0,6),per=moves.length*(w+r);
    const rounds=Math.max(1,Math.min(5,Math.floor((min-5)*60/per)));
    st.push(...warm(3));
    for(let ro=1;ro<=rounds;ro++)moves.forEach((m,i)=>{st.push({k:'time',kind:'work',n:m.n,s:w,c:m.c,tag:'Runde '+ro+'/'+rounds});if(!(ro===rounds&&i===moves.length-1))st.push({k:'rest',s:r,nx:moves[(i+1)%moves.length].n})});
    st.push(...stretchSteps(['quad','calf']));title+=' (Level '+(lv+1)+')';
  }else{
    let ids=ROUTINES.full.l.slice(),tot=0;const sec=id=>STRETCH[id].s*(STRETCH[id].side?2:1)+8;
    const pickIds=[];for(const id of ids){if(tot+sec(id)>min*60)continue;pickIds.push(id);tot+=sec(id)}
    st.push(...stretchSteps(pickIds));
  }
  return{k:'fit',id:t,t:title,steps:st}}
function routineSession(id){const r=ROUTINES[id];return{k:'fit',id:'mob',t:r.n,steps:stretchSteps(r.l)}}
function chainSession(chs,sets=3){const st=warm(3);chs.forEach((c,ci)=>{const id=curEx(c),e=EX[id];for(let s=1;s<=sets;s++){st.push({k:e.s?'hold':'reps',ch:c,ex:id,set:s,of:sets,n:e.n,c:e.c});if(!(ci===chs.length-1&&s===sets))st.push({k:'rest',s:60,nx:e.n})}});return{k:'fit',id:'extra',t:'Kraft-Baukasten',steps:st}}

/* ---------- Gitarre ---------- */
function knownChords(L=S.git.lesson){const s=new Set();for(let i=0;i<=L;i++)LESSONS[i].ch.forEach(c=>s.add(c));return s}
function allSongs(){return SONGS.concat(S.git.songs||[])}
function playable(song,L=S.git.lesson){const k=knownChords(L);return songChords(song.txt).every(c=>k.has(c))}
function bestCpm(a,b){const k=[a,b].sort().join('|');const h=S.git.ch[k]||[];return h.reduce((m,x)=>Math.max(m,x.n),0)}
function pairKey(a,b){return[a,b].sort().join('|')}
function gitSession(min){
  const L=S.git.lesson,les=LESSONS[L],st=[];let left=min*60;
  const add=(o,sec)=>{st.push(o);left-=sec};
  if(min>=20)add({k:'time',kind:'stretch',n:'Hände lockern',s:40,c:STRETCH.wrist.c},40);
  add({k:'tune'},90);
  add({k:'time',kind:'git',n:'Fingerübung „Spinne“',s:60,c:['Auf der tiefen E-Saite Bund 1-2-3-4 mit Zeige-, Mittel-, Ring- und kleinem Finger','Dann eine Saite weiter, bis zur hohen E-Saite, und zurück','Langsam und sauber, jeder Ton soll klingen']},60);
  les.ch.forEach(c=>add({k:'chord',c},90));
  const pairs=les.pairs.slice();
  if(L>0){const prev=[];for(let i=1;i<L;i++)prev.push(...LESSONS[i].pairs);if(prev.length)pairs.push(pick(prev))}
  pairs.forEach(([a,b])=>add({k:'change',a,b},75));
  const chs=les.ch.length?les.ch.slice(0,3):(les.pairs[0]||['Em']);
  const sChs=chs.length>1?chs:[chs[0],...(L>0?[LESSONS[L-1].ch[0]||'Em']:[])].filter((x,i,a)=>a.indexOf(x)===i);
  add({k:'strum',p:les.pat,ch:sChs,bpm:clamp(60+L*4,60,100)},180);
  const songs=allSongs().filter(s=>playable(s));
  if(songs.length&&left>90){const sg=songs[(new Date().getDate()+L)%songs.length];add({k:'song',id:sg.id,s:Math.max(120,left)},left)}
  else if(left>60)add({k:'strum',p:'p2',ch:sChs,bpm:70},left);
  return{k:'git',id:'lesson'+L,t:'Gitarre · '+les.t,steps:st}}

/* ---------- Singen ---------- */
const range=()=>{const def={low:[45,64],high:[57,76],mid:[50,69]}[S.voice]||[50,69];return S.sing.lo!=null?[S.sing.lo,S.sing.hi]:def};
const comfy=()=>{const[l,h]=range();const span=h-l;return span>10?[l+3,h-3]:[l+1,h-1]};
function singMain(){
  if(S.sing.lo==null)return{id:'range',n:'Stimmumfang messen'};
  const n=S.log.filter(l=>l.k==='sing').length,opts=[{id:'hit',n:'Töne treffen'},{id:'scale',n:'Tonleitern mit Live-Kurve'},{id:'iv',n:'Gehörtraining Intervalle'}];
  if(S.goals.includes('intune'))opts.push({id:'hit',n:'Töne treffen'});
  return opts[n%opts.length]}
function singSession(min){
  const st=[],m=singMain(),w=min>=10?WARMSING:WARMSING.filter((x,i)=>[1,2,3].includes(i));
  w.forEach(x=>st.push({k:'time',kind:'sing',n:x.n,s:x.s,c:x.c,breath:x.breath}));
  const rest=min*60-w.reduce((a,x)=>a+x.s,0);
  if(m.id==='range')st.push({k:'range'});
  if(m.id==='hit'||m.id==='range')st.push({k:'hit',n:clamp(Math.round(rest/25),4,12)});
  if(m.id==='scale')st.push({k:'scale',sc:pick(SCALES),reps:clamp(Math.round(rest/30),3,8)});
  if(m.id==='iv')st.push({k:'iv',n:clamp(Math.round(rest/15),6,15)});
  if(S.git.lesson>=7&&min>=15)st.push({k:'info',n:'Bonus: Singen zur Gitarre',html:'Schnapp dir die Gitarre und ein Lied aus dem Songbuch. Erst spielen, dann summen, dann singen. 🎤🎸'});
  return{k:'sing',id:m.id,t:'Singen · '+m.n,steps:st}}
