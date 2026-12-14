// Klangkörper – animierte Strichfiguren für alle Übungen
'use strict';
// Winkel in Grad: 0 = nach unten, 90 = nach rechts (Blickrichtung), 180 = nach oben, -90 = nach hinten/links
const dirv=a=>{const r=a*Math.PI/180;return[Math.sin(r),Math.cos(r)]};
const LEN={t:44,neck:5,hr:8,u:22,f:20,th:28,sh:27,ft:9,sw:11,hw:7};
const GROUND=150;

/* ---------- Posen ----------
 Seitenansicht: t Rumpf, an/af Arm nah/fern [Ober, Unter], ln/lf Bein [Ober, Unter], fn/ff Fuß, hd Kopf-Neigung
 Frontansicht (v:'f'): t Rumpf, al/ar Arme, ll/lr Beine (absolute Winkel), hd */
const STAND={t:180,an:[3,3],af:[-3,-3],ln:[2,0],lf:[-2,0]};
const PZ=o=>Object.assign({},STAND,o);
const FZ=o=>Object.assign({v:'f',t:180,al:[-12,-8],ar:[12,8],ll:[-6,-4],lr:[6,4]},o);
// Liegend auf dem Rücken (Kopf links)
const SUP=o=>Object.assign({t:-90,an:[85,90],af:[85,90],ln:[140,15],lf:[140,15],hd:0},o);
// Vierfüßler
const QUAD=o=>Object.assign({t:90,an:[0,0],af:[0,0],ln:[0,-90],lf:[0,-90]},o);
const PLANK=o=>Object.assign({t:95,an:[0,0],af:[0,0],ln:[-85,-85],lf:[-85,-85]},o);

const box=(j,h=34,w=34)=>({k:'box',j,h,w});
const chair=(j,h=34,w=30,back=1)=>({k:'chair',j,h,w,back});
const wall=(j,dx=0)=>({k:'wall',j,dx});

const ANIM={
  // ---- Kniebeugen & Beine ----
  sq:{a:'ankleN',k:[PZ({an:[60,80],af:[60,80]}),PZ({t:150,an:[95,95],af:[92,92],ln:[80,-25],lf:[78,-25]})]},
  chairsq:{a:'ankleN',props:[chair('back',30,28)],k:[PZ({an:[60,80],af:[60,80]}),PZ({t:148,an:[95,95],af:[92,92],ln:[82,-22],lf:[80,-22]})],pk:1},
  goblet:{a:'ankleN',db:'c',k:[PZ({an:[15,160],af:[12,160]}),PZ({t:155,an:[25,165],af:[22,165],ln:[82,-25],lf:[80,-25]})]},
  sumo:{a:'hip',db:'1',k:[FZ({al:[-5,0],ar:[5,0],ll:[-28,-22],lr:[28,22]}),FZ({al:[-5,0],ar:[5,0],ll:[-75,-15],lr:[75,15]})]},
  wallsit:{a:'ankleN',props:[wall('back',-4)],k:[PZ({an:[40,40],af:[40,40],ln:[90,0],lf:[88,0]}),PZ({an:[40,40],af:[40,40],ln:[90,0],lf:[88,0],t:181})]},
  splitsq:{a:'ankleN',db:'2',k:[PZ({ln:[25,0],lf:[-25,-5]}),PZ({ln:[85,-5],lf:[-10,-95]})]},
  bss:{a:'ankleN',db:'2',props:[box('toeF',32,26)],k:[PZ({ln:[28,0],lf:[-60,-75]}),PZ({ln:[85,-5],lf:[-20,-100]})]},
  lunge0:{a:'ankleN',props:[chair('handN',44,22,0)],k:[PZ({an:[60,20],ln:[2,0],lf:[-2,0]}),PZ({an:[60,10],ln:[85,-5],lf:[-10,-95]})]},
  lunge:{a:'ankleN',k:[PZ({an:[3,3]}),PZ({an:[20,40],af:[-20,10],ln:[85,-5],lf:[-10,-95]})]},
  dblunge:{a:'ankleN',db:'2',k:[PZ({}),PZ({ln:[85,-5],lf:[-10,-95]})]},
  stepup:{a:'ankleN',ay:1,props:[box('ankleN',30,34)],k:[PZ({ln:[65,-15],lf:[-5,0],an:[20,20],af:[-20,-20]}),PZ({t:178,ln:[0,0],lf:[30,-60],an:[-20,-20],af:[20,20]})]},
  calf:{a:'toeN',props:[wall('front',18)],k:[PZ({an:[90,90],af:[85,85]}),PZ({an:[90,90],af:[85,85],fn:20,ff:20})]},
  calf1:{a:'toeN',props:[wall('front',18)],k:[PZ({an:[90,90],af:[85,85],lf:[-10,-90]}),PZ({an:[90,90],af:[85,85],lf:[-10,-90],fn:20})]},
  // ---- Hüfte ----
  bridge:{a:'ankleN',k:[SUP({}),SUP({t:-105,ln:[112,5],lf:[112,5]})]},
  slbridge:{a:'ankleN',k:[SUP({lf:[105,105]}),SUP({t:-105,ln:[112,5],lf:[75,75]})]},
  rdl:{a:'ankleN',db:'2',k:[PZ({}),PZ({t:100,an:[0,0],af:[0,0],ln:[10,-8],lf:[10,-8]})]},
  slrdl:{a:'ankleN',db:'n',k:[PZ({}),PZ({t:95,an:[0,0],af:[0,0],ln:[8,-6],lf:[-95,-95]})]},
  glutekick:{a:'handN',k:[QUAD({}),QUAD({lf:[-95,175]})]},
  // ---- Drücken ----
  wallpu:{a:'ankleN',props:[wall('handN')],k:[PZ({t:160,an:[85,85],af:[85,85],ln:[-20,-20],lf:[-20,-20]}),PZ({t:150,an:[35,140],af:[35,140],ln:[-30,-30],lf:[-30,-30]})]},
  inclpu:{a:'toeN',props:[box('handN',42,40)],k:[PLANK({t:118,ln:[-62,-62],lf:[-62,-62]}),PLANK({t:112,an:[-115,25],af:[-115,25],ln:[-68,-68],lf:[-68,-68]})]},
  kneepu:{a:'kneeN',k:[PLANK({t:110,ln:[-70,-90],lf:[-70,-90]}),PLANK({t:97,an:[-130,15],af:[-130,15],ln:[-83,-90],lf:[-83,-90]})]},
  pu:{a:'toeN',k:[PLANK({}),PLANK({t:91,an:[-130,15],af:[-130,15],ln:[-89,-89],lf:[-89,-89]})]},
  dmpu:{a:'toeN',db:'g',k:[PLANK({}),PLANK({t:91,an:[-130,15],af:[-130,15],ln:[-89,-89],lf:[-89,-89]})]},
  closepu:{a:'toeN',k:[PLANK({}),PLANK({t:91,an:[-150,10],af:[-150,10],ln:[-89,-89],lf:[-89,-89]})]},
  declpu:{a:'handN',props:[box('toeN',30,30)],k:[PLANK({t:78,ln:[-102,-102],lf:[-102,-102]}),PLANK({t:74,an:[-130,15],af:[-130,15],ln:[-106,-106],lf:[-106,-106]})]},
  pikepu:{a:'handN',k:[PLANK({t:38,an:[0,0],af:[0,0],ln:[-45,-45],lf:[-45,-45]}),PLANK({t:20,an:[-40,40],af:[-40,40],ln:[-48,-48],lf:[-48,-48]})]},
  floorpress:{a:'ankleN',db:'2',k:[SUP({an:[60,175],af:[60,175]}),SUP({an:[178,178],af:[178,178]})]},
  fly:{a:'ankleN',db:'2',k:[SUP({an:[178,178],af:[178,178]}),SUP({an:[120,130],af:[120,130]})]},
  dips:{a:'handN',ay:1,props:[box('handN',36,30)],k:[PZ({t:178,an:[-12,-5],af:[-12,-5],ln:[90,10],lf:[88,10]}),PZ({t:178,an:[-75,5],af:[-75,5],ln:[115,35],lf:[113,35]})]},
  // ---- Ziehen & Schultern ----
  row:{a:'ankleN',db:'2',k:[PZ({t:130,an:[0,0],af:[0,0],ln:[15,-10],lf:[15,-10]}),PZ({t:130,an:[-70,-5],af:[-70,-5],ln:[15,-10],lf:[15,-10]})]},
  row1:{a:'ankleN',db:'n',props:[box('handF',44,30)],k:[PZ({t:100,an:[0,0],af:[30,5],ln:[10,0],lf:[-20,-20]}),PZ({t:100,an:[-80,-10],af:[30,5],ln:[10,0],lf:[-20,-20]})]},
  rowp:{a:'ankleN',db:'2',k:[PZ({t:130,an:[0,0],af:[0,0],ln:[15,-10],lf:[15,-10]}),PZ({t:130,an:[-75,-10],af:[-75,-10],ln:[15,-10],lf:[15,-10]})],hold:.6},
  spress:{a:'hip',db:'2',props:[chair('hip',32,28)],k:[PZ({an:[25,175],af:[22,175],ln:[90,0],lf:[88,0]}),PZ({an:[178,178],af:[176,176],ln:[90,0],lf:[88,0]})]},
  press:{a:'ankleN',db:'2',k:[PZ({an:[25,175],af:[22,175]}),PZ({an:[178,178],af:[176,176]})]},
  lat:{a:'hip',db:'1',k:[FZ({al:[-10,-10],ar:[10,10]}),FZ({al:[-85,-88],ar:[85,88]})]},
  front:{a:'ankleN',db:'2',k:[PZ({an:[8,8],af:[5,5]}),PZ({an:[88,88],af:[86,86]})]},
  rfly:{a:'hip',db:'1',k:[FZ({t:180,al:[-8,-5],ar:[8,5],ll:[-10,-6],lr:[10,6],sh:.65}),FZ({al:[-80,-85],ar:[80,85],ll:[-10,-6],lr:[10,6],sh:.65})]},
  // ---- Arme ----
  curl:{a:'ankleN',db:'2',k:[PZ({an:[3,3],af:[0,0]}),PZ({an:[8,160],af:[5,160]})]},
  hammer:{a:'ankleN',db:'2',k:[PZ({an:[3,3],af:[0,0]}),PZ({an:[8,160],af:[5,160]})]},
  conc:{a:'hip',db:'n',props:[chair('hip',32,28,0)],k:[PZ({t:150,an:[25,15],af:[60,80],ln:[90,0],lf:[88,0]}),PZ({t:150,an:[25,165],af:[60,80],ln:[90,0],lf:[88,0]})]},
  ohext:{a:'ankleN',db:'c',k:[PZ({an:[172,-25],af:[168,-25]}),PZ({an:[172,175],af:[168,175]})]},
  kick:{a:'ankleN',db:'n',k:[PZ({t:125,an:[-80,0],af:[0,0],ln:[15,-10],lf:[15,-10]}),PZ({t:125,an:[-80,-85],af:[0,0],ln:[15,-10],lf:[15,-10]})]},
  // ---- Rumpf ----
  plank:{a:'toeN',k:[PLANK({an:[0,90],af:[0,90]}),PLANK({an:[0,90],af:[0,90],t:96})],slow:1},
  plankk:{a:'kneeN',k:[PLANK({t:108,an:[0,90],af:[0,90],ln:[-72,-90],lf:[-72,-90]}),PLANK({t:109,an:[0,90],af:[0,90],ln:[-72,-90],lf:[-72,-90]})],slow:1},
  plankl:{a:'toeN',k:[PLANK({an:[0,90],af:[0,90]}),PLANK({an:[0,90],af:[0,90],lf:[-102,-102]})]},
  deadbug:{a:'hip',k:[SUP({an:[178,178],af:[178,178],ln:[178,90],lf:[178,90]}),SUP({an:[-95,-95],af:[178,178],ln:[178,90],lf:[100,100]})]},
  sidek:{a:'hip',k:[FZ({t:112,al:[0,60],ar:[170,170],ll:[-68,-10],lr:[-68,-10]}),FZ({t:122,al:[0,60],ar:[175,175],ll:[-58,-5],lr:[-58,-5]})]},
  sidep:{a:'hip',k:[FZ({t:106,al:[0,60],ar:[175,175],ll:[-74,-74],lr:[-72,-72]}),FZ({t:112,al:[0,60],ar:[178,178],ll:[-68,-68],lr:[-66,-66]})]},
  crunch:{a:'ankleN',k:[SUP({an:[150,110],af:[150,110]}),SUP({t:-62,an:[110,100],af:[110,100]})]},
  legraise:{a:'hip',k:[SUP({an:[85,85],af:[85,85],ln:[96,96],lf:[96,96]}),SUP({an:[85,85],af:[85,85],ln:[172,172],lf:[170,170]})]},
  russian:{a:'hip',db:'c',k:[{t:-150,an:[100,80],af:[100,80],ln:[125,70],lf:[125,70]},{t:-150,an:[45,30],af:[45,30],ln:[125,70],lf:[125,70]}]},
  bicycle:{a:'hip',k:[SUP({t:-70,an:[150,40],af:[150,40],ln:[150,95],lf:[105,105]}),SUP({t:-70,an:[150,40],af:[150,40],ln:[105,105],lf:[150,95]})]},
  superman:{a:'hip',k:[{t:90,an:[90,90],af:[90,90],ln:[-90,-90],lf:[-90,-90]},{t:78,an:[80,80],af:[80,80],ln:[-100,-100],lf:[-100,-100]}]},
  // ---- Aufwärmen ----
  march:{a:'ankleF',k:[PZ({ln:[85,0],an:[-35,-20],af:[35,60]}),PZ({lf:[85,0],an:[35,60],af:[-35,-20]})],fast:1},
  armcirc:{a:'ankleN',k:[PZ({an:[0,0],af:[0,0]}),PZ({an:[90,90],af:[90,90]}),PZ({an:[180,180],af:[180,180]}),PZ({an:[-90,-90],af:[-90,-90]})],cyc:1,fast:1},
  hipcirc:{a:'hip',k:[FZ({t:172,al:[-35,40],ar:[35,-40]}),FZ({t:188,al:[-35,40],ar:[35,-40]})]},
  jacks:{a:'hip',k:[FZ({al:[-8,-5],ar:[8,5],ll:[-4,-3],lr:[4,3]}),FZ({al:[-160,-170],ar:[160,170],ll:[-25,-22],lr:[25,22]})],fast:1},
  catcow:{a:'handN',k:[QUAD({t:95,hd:25}),QUAD({t:85,hd:-30})],slow:1},
  // ---- Ausdauer ----
  boxing:{a:'ankleN',k:[PZ({t:172,an:[90,90],af:[20,160],ln:[15,-5],lf:[-15,0]}),PZ({t:172,an:[20,160],af:[90,90],ln:[15,-5],lf:[-15,0]})],fast:1},
  climber:{a:'handN',k:[PLANK({t:100,ln:[20,-60],lf:[-80,-80]}),PLANK({t:100,lf:[20,-60],ln:[-80,-80]})],fast:1},
  skater:{a:'hip',k:[FZ({t:165,al:[-40,-30],ar:[60,70],ll:[-20,-15],lr:[40,-20]}),FZ({t:195,ar:[40,30],al:[-60,-70],lr:[20,15],ll:[-40,20]})],fast:1},
  buttkick:{a:'ankleF',k:[PZ({ln:[-5,-170],an:[-30,60],af:[30,80]}),PZ({lf:[-5,-170],an:[30,80],af:[-30,60]})],fast:1},
  squatreach:{a:'ankleN',k:[PZ({t:150,an:[95,95],af:[92,92],ln:[80,-25],lf:[78,-25]}),PZ({an:[175,175],af:[172,172],fn:40,ff:40})]},
  burpee:{a:'handN',k:[PZ({an:[20,20],af:[15,15]}),PZ({t:140,an:[10,10],af:[10,10],ln:[110,-40],lf:[108,-40]}),PLANK({}),PZ({t:140,an:[10,10],af:[10,10],ln:[110,-40],lf:[108,-40]})],cyc:1},
  walk:{a:'hip',k:[PZ({ln:[25,0],lf:[-25,-10],an:[-25,-10],af:[25,40]}),PZ({lf:[25,0],ln:[-25,-10],af:[-25,-10],an:[25,40]})]},
  // ---- Dehnen ----
  cat:{a:'handN',k:[QUAD({t:95,hd:25}),QUAD({t:85,hd:-30})],slow:1},
  child:{a:'kneeN',k:[{t:100,hd:10,an:[100,92],af:[100,92],ln:[55,-90],lf:[55,-90]},{t:96,hd:10,an:[95,90],af:[95,90],ln:[55,-90],lf:[55,-90]}],slow:1},
  hipflex:{a:'kneeF',k:[PZ({ln:[80,-5],lf:[-30,-90],an:[30,10],af:[-10,0]}),PZ({t:185,ln:[85,-12],lf:[-45,-90],an:[30,10],af:[-10,0]})],slow:1},
  ham:{a:'hip',k:[{t:175,an:[100,100],af:[100,100],ln:[90,90],lf:[90,90]},{t:120,an:[100,100],af:[100,100],ln:[90,90],lf:[90,90]}],slow:1},
  quad:{a:'ankleN',props:[wall('front',22)],k:[PZ({an:[90,90],af:[-30,-150],lf:[-5,175]}),PZ({an:[90,90],af:[-35,-155],lf:[-15,175]})],slow:1},
  fig4:{a:'hip',k:[SUP({ln:[150,80],lf:[120,40]}),SUP({ln:[160,95],lf:[135,55]})],slow:1},
  twist:{a:'hip',k:[SUP({ln:[150,20],lf:[150,20],an:[95,90],af:[80,85]}),SUP({ln:[108,45],lf:[103,48],an:[95,90],af:[80,85]})],slow:1},
  chest:{a:'ankleN',props:[wall('elbowF',-2)],k:[PZ({an:[3,3],af:[-90,-180]}),PZ({t:178,an:[3,3],af:[-95,-180],ln:[12,0]})],slow:1},
  shoulder:{a:'hip',k:[FZ({al:[80,80],ar:[60,150]}),FZ({al:[95,95],ar:[70,160]})],slow:1},
  neck:{a:'hip',k:[FZ({hd:0}),FZ({hd:-25})],slow:1},
  calfs:{a:'toeF',props:[wall('handN')],k:[PZ({t:160,an:[85,85],af:[85,85],ln:[25,-5],lf:[-25,-25]}),PZ({t:156,an:[80,80],af:[80,80],ln:[32,-10],lf:[-28,-28]})],slow:1},
  wrist:{a:'ankleN',k:[PZ({an:[90,90],af:[60,120],wb:1}),PZ({an:[90,90],af:[60,120],wb:-1})],slow:1},
  thread:{a:'kneeN',k:[QUAD({}),QUAD({t:80,hd:20,an:[0,0],af:[40,110]})],slow:1},
  dog:{a:'handN',k:[PLANK({t:38,an:[-10,-10],af:[-10,-10],ln:[-45,-45],lf:[-45,-45]}),PLANK({t:34,an:[-14,-14],af:[-14,-14],ln:[-42,-42],lf:[-42,-42]})],slow:1},
  cobra:{a:'hip',k:[{t:92,an:[-40,60],af:[-40,60],ln:[-90,-90],lf:[-90,-90]},{t:125,hd:15,an:[-5,0],af:[-5,0],ln:[-90,-90],lf:[-90,-90]}],slow:1},
};
ANIM.fingers=ANIM.wrist;
// Zuordnung für Aufwärmen/Ausdauer-Übungen (nach Name) und Dehnungen (nach Schlüssel)
const ANIM_BY_NAME={'Auf der Stelle marschieren':'march','Armkreisen':'armcirc','Hüftkreisen':'hipcirc','Hampelmann (oder Step-Jack ohne Sprung)':'jacks','Kniebeugen ohne Gewicht, ganz langsam':'sq','Katze-Kuh im Vierfüßlerstand':'catcow',
  'Marschieren mit hohen Knien':'march','Hampelmann':'jacks','Kniebeuge + Strecken':'squatreach','Schattenboxen':'boxing','Bergsteiger (langsam)':'climber','Skater-Schritte':'skater','Anfersen':'buttkick','Burpee ohne Sprung':'burpee','Zügig spazieren gehen':'walk'};
const STRETCH_ANIM={calf:'calfs'};
function animFor(st){if(st.ex&&ANIM[st.ex])return st.ex;if(st.fig&&ANIM[st.fig])return st.fig;const n=(st.n||'').replace(/ – (links|rechts)$/,'');if(ANIM_BY_NAME[n])return ANIM_BY_NAME[n];
  for(const k in STRETCH)if(STRETCH[k].n===n)return STRETCH_ANIM[k]||k;return null}

/* ---------- Gelenke berechnen ---------- */
function joints(p){const J={},add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sc=(v,s)=>[v[0]*s,v[1]*s];
  if(p.v==='f'){const sh=p.sh||1,H=[0,0],td=dirv(p.t),pr=[td[1],-td[0]];J.hip=H;const S=add(H,sc(td,LEN.t*sh));J.sho=S;J.head=add(S,sc(dirv(p.t+(p.hd||0)),LEN.neck+LEN.hr));
    const sL=add(S,sc(pr,-LEN.sw)),sR=add(S,sc(pr,LEN.sw)),hL=add(H,sc(pr,-LEN.hw)),hR=add(H,sc(pr,LEN.hw));J.shoL=sL;J.shoR=sR;J.hipL=hL;J.hipR=hR;
    J.elbowL=add(sL,sc(dirv(p.al[0]),LEN.u));J.handL=add(J.elbowL,sc(dirv(p.al[1]),LEN.f));J.elbowR=add(sR,sc(dirv(p.ar[0]),LEN.u));J.handR=add(J.elbowR,sc(dirv(p.ar[1]),LEN.f));
    J.kneeL=add(hL,sc(dirv(p.ll[0]),LEN.th));J.ankleL=add(J.kneeL,sc(dirv(p.ll[1]),LEN.sh));J.kneeR=add(hR,sc(dirv(p.lr[0]),LEN.th));J.ankleR=add(J.kneeR,sc(dirv(p.lr[1]),LEN.sh));
    J.toeL=add(J.ankleL,sc(dirv(p.ll[1]-90),4));J.toeR=add(J.ankleR,sc(dirv(p.lr[1]+90),4));J.handN=J.handR;J.ankleN=J.ankleR;return J}
  const H=[0,0];J.hip=H;const S=add(H,sc(dirv(p.t),LEN.t));J.sho=S;J.head=add(S,sc(dirv(p.t+(p.hd||0)),LEN.neck+LEN.hr));J.back=add(H,sc(dirv(p.t-90),6));
  for(const s of['N','F']){const a=s==='N'?p.an:p.af,l=s==='N'?p.ln:p.lf;J['elbow'+s]=add(S,sc(dirv(a[0]),LEN.u));J['hand'+s]=add(J['elbow'+s],sc(dirv(a[1]),LEN.f));
    J['knee'+s]=add(H,sc(dirv(l[0]),LEN.th));J['ankle'+s]=add(J['knee'+s],sc(dirv(l[1]),LEN.sh));const fa=(s==='N'?p.fn:p.ff);J['toe'+s]=add(J['ankle'+s],sc(dirv(fa!=null?fa+90:l[1]+90),LEN.ft));
    if(fa!=null){/* Zehenstand: Ferse hebt ab */}}
  return J}
const lerp=(a,b,t)=>a+(b-a)*t;
function mix(A,B,t){const o={};for(const k in A){const a=A[k],b=B[k];if(Array.isArray(a))o[k]=a.map((v,i)=>lerp(v,b[i],t));else if(typeof a==='number')o[k]=lerp(a,b!=null?b:a,t);else o[k]=a}for(const k in B)if(o[k]==null)o[k]=B[k];
  if(A.fn!=null||B.fn!=null)o.fn=lerp(A.fn!=null?A.fn:(A.ln[1]),B.fn!=null?B.fn:(B.ln[1]),t);if(A.ff!=null||B.ff!=null)o.ff=lerp(A.ff!=null?A.ff:(A.lf[1]),B.ff!=null?B.ff:(B.lf[1]),t);
  if(A.wb!=null)o.wb=lerp(A.wb,B.wb,t);return o}

/* ---------- Zeichnen ---------- */
function figSVG(id,w=190){const a=ANIM[id];if(!a)return'';return`<div class="fig" data-anim="${id}"><svg viewBox="0 0 200 165" width="${w}"><line x1="6" y1="${GROUND}" x2="194" y2="${GROUND}" class="fg-ground"/><g class="fg-props"></g><g class="fg-far"></g><g class="fg-near"></g></svg></div>`}
function propShapes(a,J){const out=[];(a.props||[]).forEach(pr=>{let base=pr.j==='front'?[J.sho[0]+(pr.dx||0)+20,0]:pr.j==='back'?[J.back[0]-(pr.w||0)/2+4,J.hip[1]+4]:J[pr.j]||J.hip;
  if(pr.k==='box'||pr.k==='chair')out.push({k:pr.k,x:base[0]-pr.w/2,y:base[1],w:pr.w,back:pr.back});
  else if(pr.k==='wall')out.push({k:'wall',x:base[0]+(pr.dx||0)+(pr.j==='front'?0:3)})});return out}
function figOffset(a,J){let maxY=-1e9;for(const k in J){if(k==='back')continue;if(J[k][1]>maxY)maxY=J[k][1]}if(J.head[1]+LEN.hr>maxY)maxY=J.head[1]+LEN.hr;return GROUND-maxY-1.5}
function setupFig(el){const id=el.dataset.anim,a=ANIM[id],p0=a.k[a.pk||0],J0=joints(a.k[0]);
  let mn=1e9,mx=-1e9;for(const k in J0){mn=Math.min(mn,J0[k][0]);mx=Math.max(mx,J0[k][0])}
  const anc=J0[a.a]||J0.hip;el._ax=100-(mn+mx)/2+anc[0];
  el._ay=a.top?82-anc[1]:null;
  const dy0=figOffset(a,J0);if(a.ay)el._ayFix=anc[1]+dy0;
  const Jp=joints(p0),ap=Jp[a.a]||Jp.hip,dxp=el._ax-ap[0],dyp=a.ay?(el._ayFix-ap[1]):el._ay!=null?el._ay:figOffset(a,Jp);
  el._props=propShapes(a,Jp).map(q=>Object.assign({},q,{x:q.x+dxp,y:q.y!=null?q.y+dyp:null}))}
function drawFig(el,id,p){const a=ANIM[id],J=joints(p);if(el._ax==null)setupFig(el);
  const anc=J[a.a]||J.hip,dx=el._ax-anc[0],dy=el._ay!=null?el._ay:a.ay?(el._ayFix-anc[1]):figOffset(a,J);
  const T=v=>[v[0]+dx,v[1]+dy];const ln=(a1,b1)=>{const A=T(a1),B=T(b1);return`<line x1="${A[0].toFixed(1)}" y1="${A[1].toFixed(1)}" x2="${B[0].toFixed(1)}" y2="${B[1].toFixed(1)}"/>`};
  const dbAt=(h,e)=>{const H=T(h),E=T(e),vx=H[0]-E[0],vy=H[1]-E[1],l=Math.hypot(vx,vy)||1,px=-vy/l*8,py=vx/l*8;return`<line class="fg-db" x1="${(H[0]-px).toFixed(1)}" y1="${(H[1]-py).toFixed(1)}" x2="${(H[0]+px).toFixed(1)}" y2="${(H[1]+py).toFixed(1)}"/>`};
  let far='',near='',pr='';
  (el._props||[]).forEach(q=>{if(q.k==='wall')pr+=`<line x1="${q.x.toFixed(1)}" y1="20" x2="${q.x.toFixed(1)}" y2="${GROUND}" class="fg-wall"/>`;
    else{const h=Math.max(6,GROUND-q.y);pr+=`<rect x="${q.x.toFixed(1)}" y="${q.y.toFixed(1)}" width="${q.w}" height="${h.toFixed(1)}" rx="3" class="fg-box"/>`;if(q.k==='chair'&&q.back)pr+=`<line x1="${(q.x+2).toFixed(1)}" y1="${(q.y-28).toFixed(1)}" x2="${(q.x+2).toFixed(1)}" y2="${q.y.toFixed(1)}" class="fg-wall"/>`}});
  if(p.v==='f'){const L=(k1,k2)=>ln(J[k1],J[k2]);
    near+=ln(J.hipL,J.hipR)+ln(J.shoL,J.shoR)+ln(J.hip,J.sho)+L('shoL','elbowL')+L('elbowL','handL')+L('shoR','elbowR')+L('elbowR','handR')+L('hipL','kneeL')+L('kneeL','ankleL')+L('hipR','kneeR')+L('kneeR','ankleR');
    const db=a.db;if(db==='1'||db==='c'){near+=db==='c'?dbAt([(J.handL[0]+J.handR[0])/2,(J.handL[1]+J.handR[1])/2],J.elbowR):dbAt(J.handL,J.elbowL)+dbAt(J.handR,J.elbowR)}}
  else{far+=ln(J.hip,J.kneeF)+ln(J.kneeF,J.ankleF)+ln(J.ankleF,J.toeF)+ln(J.sho,J.elbowF)+ln(J.elbowF,J.handF);
    near+=ln(J.hip,J.sho)+ln(J.hip,J.kneeN)+ln(J.kneeN,J.ankleN)+ln(J.ankleN,J.toeN)+ln(J.sho,J.elbowN)+ln(J.elbowN,J.handN);
    if(p.wb!=null){const h=T(J.handN),e=T(J.elbowN),ang=Math.atan2(h[1]-e[1],h[0]-e[0])+p.wb*1.1;near+=`<line x1="${h[0].toFixed(1)}" y1="${h[1].toFixed(1)}" x2="${(h[0]+Math.cos(ang)*9).toFixed(1)}" y2="${(h[1]+Math.sin(ang)*9).toFixed(1)}"/>`}
    const db=a.db;if(db==='2'||db==='g'){far+=dbAt(J.handF,J.elbowF);near+=dbAt(J.handN,J.elbowN)}else if(db==='n'||db==='c')near+=dbAt(J.handN,J.elbowN)}
  const Hd=T(J.head);near+=`<circle cx="${Hd[0].toFixed(1)}" cy="${Hd[1].toFixed(1)}" r="${LEN.hr}" class="fg-head"/>`;
  el.querySelector('.fg-props').innerHTML=pr;el.querySelector('.fg-far').innerHTML=far;el.querySelector('.fg-near').innerHTML=near}
// Animation starten; gibt Stop-Funktion zurück
function playFig(el){const id=el.dataset.anim,a=ANIM[id];if(!a)return()=>{};setupFig(el);
  const seg=a.fast?.55:a.slow?1.8:1.15,hold=a.hold||.25,K=a.k,n=K.length,cyc=a.cyc||n>2;let raf,t0=performance.now(),alive=true;
  const ease=x=>.5-.5*Math.cos(Math.PI*x);
  const f=now=>{if(!alive)return;let t=(now-t0)/1e3;let p;
    if(cyc){const per=seg+hold,tot=per*n;t%=tot;const i=Math.floor(t/per),r=t-i*per,x=r<hold?0:ease((r-hold)/seg);p=mix(K[i],K[(i+1)%n],x)}
    else{const per=2*(seg+hold);t%=per;const x=t<hold?0:t<hold+seg?ease((t-hold)/seg):t<2*hold+seg?1:1-ease((t-2*hold-seg)/seg);p=mix(K[0],K[1],x)}
    drawFig(el,id,p);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f);return()=>{alive=false;cancelAnimationFrame(raf)}}
function playAll(root,clean){(root||document).querySelectorAll('.fig[data-anim]').forEach(el=>{const s=playFig(el);clean&&clean(s)})}
