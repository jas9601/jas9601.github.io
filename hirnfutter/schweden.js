// Hirnfutter – Schwedenrätsel: Fragen stehen im Raster, Pfeile zeigen die Richtung, mit Lösungswort
'use strict';
const SWL=`AAL;Schlangenfisch|ALM;Bergweide|ARA;Papageienart|AST;Teil eines Baumes|AXT;Hackwerkzeug|BAD;Raum mit Wanne|BAR;Kneipe mit Tresen|BAU;Gebäude|BUS;Linienfahrzeug|DUO;Zweiergruppe|EIS;Gefrorenes Wasser|EMU;Australischer Laufvogel|ERZ;Metallhaltiges Gestein|GAS;Luftförmiger Stoff|GEL;Haarstylingmittel|GNU;Afrikanische Antilope|HAI;Raubfisch|HUT;Kopfbedeckung|IGEL;Stacheltier|KAI;Uferstraße am Hafen|KUH;Milchlieferantin|LEE;Windabgewandte Seite|MUT;Tapferkeit|NIL;Strom in Ägypten|NUR;Lediglich|OBI;Japanischer Gürtel|ODE;Feierliches Gedicht|OHM;Einheit des Widerstands|OMA;Großmutter|OPA;Großvater|ORT;Stelle, Platz|RAD;Teil am Fahrrad|REH;Scheues Waldtier|RUM;Zuckerrohrschnaps|SEE;Binnengewässer|SKI;Wintersportgerät|SOG;Saugende Strömung|TAL;Senke im Gebirge|TAU;Morgenfeuchte|TEE;Heißgetränk|TON;Klang|UHU;Großer Eulenvogel|UNI;Kurz für Hochschule|URI;Schweizer Kanton|ZOO;Tierpark|ABEND;Tageszeit|ADEL;Stand der Fürsten|AFFE;Primat|AHORN;Laubbaum|ALARM;Warnsignal|ALPEN;Hochgebirge|AMPEL;Verkehrslicht|ANKER;Schiffshalter|ANGEL;Fischfanggerät|APFEL;Kernobst|ARIE;Sologesang|ATEM;Luftzug beim Atmen|AUTO;Kraftwagen|BACH;Kleines Fließgewässer|BALL;Spielgerät|BANK;Sitzmöbel oder Geldinstitut|BART;Gesichtshaar|BEET;Gartenfläche|BERG;Erhebung|BIER;Gerstensaft|BLEI;Schweres Metall|BOOT;Kleines Wasserfahrzeug|BROT;Backware|BRIEF;Schriftliche Nachricht|BUCH;Lesestoff|BURG;Festung|DACH;Hausabschluss oben|DAME;Schachfigur|DEICH;Schutzwall am Meer|DORF;Kleine Ortschaft|DOSE;Blechbehälter|DUFT;Angenehmer Geruch|EBBE;Niedrigwasser|EBER;Männliches Schwein|ECHO;Widerhall|EHRE;Ansehen|EICHE;Baum mit Eicheln|EIMER;Wasserbehälter|ELCH;Großer Hirsch|ELBE;Fluss durch Hamburg|ENDE;Schluss|ENGEL;Himmelsbote|ENTE;Wasservogel|ERBE;Nachlass|ERDE;Unser Planet|ERLE;Baum am Wasser|ESEL;Grautier|ETUI;Kleines Futteral|EULE;Nachtvogel|FARN;Sporenpflanze|FASS;Holzbehälter für Wein|FEE;Märchenwesen|FELD;Acker|FELS;Großer Stein|FEST;Feier|FILM;Kinostück|FISCH;Wasserbewohner|FLUG;Reise in der Luft|FLUSS;Fließgewässer|FUCHS;Rotpelziges Raubtier|GANS;Martinsbraten|GAST;Besucher|GEIGE;Streichinstrument|GELD;Zahlungsmittel|GOLD;Edelmetall|GRAS;Wiesenpflanze|GURT;Breiter Riemen|HAFEN;Anlegeplatz|HAHN;Männliches Huhn|HASE;Langohr|HAUT;Körperhülle|HEFT;Schreibheft|HERD;Kochstelle|HERZ;Blutpumpe|HEU;Getrocknetes Gras|HOF;Bauernanwesen|HONIG;Bienenprodukt|HORN;Blasinstrument|HUND;Bellender Vierbeiner|INSEL;Eiland|ISAR;Fluss durch München|JAHR;Zwölf Monate|JOGA;Indische Übungslehre|KAMM;Haarpflegegerät|KANU;Paddelboot|KATER;Männliche Katze|KERN;Inneres einer Frucht|KINO;Filmtheater|KIWI;Grüne Frucht|KLEE;Glücksblatt|KNIE;Beingelenk|KOCH;Küchenchef|KORB;Flechtbehälter|KRAN;Hebegerät|KUSS;Zärtlichkeit mit den Lippen|LAMM;Junges Schaf|LAND;Staat|LAUB;Blätter|LAUS;Kleiner Parasit|LEBEN;Dasein|LICHT;Helligkeit|LIED;Gesungenes Stück|LILA;Farbe|LUPE;Vergrößerungsglas|MAIS;Kolbenfrucht|MALER;Künstler|MANTEL;Oberbekleidung|MARS;Roter Planet|MAST;Segelstange|MAUS;Kleines Nagetier|MEER;Ozean|MEHL;Backzutat|MOND;Erdtrabant|MOOR;Sumpfgebiet|MOTOR;Antrieb|MUND;Sprechwerkzeug|NADEL;Nähwerkzeug|NASE;Riechorgan|NEBEL;Dunst|NEST;Vogelheim|NETZ;Fanggerät|NUSS;Schalenfrucht|OASE;Wüstenquelle|OBST;Früchte|OFEN;Heizgerät|OHR;Hörorgan|OPER;Bühnenwerk mit Gesang|PAAR;Zwei zusammen|PALME;Tropenbaum|PARK;Grünanlage|PASS;Ausweis|PILZ;Waldgewächs|POL;Erdende|POST;Briefdienst|PUMA;Raubkatze Amerikas|RABE;Schwarzer Vogel|RASEN;Grasfläche|RATTE;Nagetier|REGEN;Niederschlag|REIS;Getreide Asiens|RHEIN;Strom durch Köln|RING;Fingerschmuck|ROCK;Kleidungsstück|ROM;Ewige Stadt|ROSE;Dornenblume|RUHE;Stille|SAAL;Großer Raum|SAFT;Fruchtgetränk|SALZ;Würzmittel|SAND;Strandkörnchen|SCHAF;Wolllieferant|SEIL;Strick|SENF;Würzpaste|SOFA;Couch|SONNE;Tagesgestirn|SPIEL;Zeitvertreib|STAR;Berühmtheit|STERN;Himmelskörper|STIER;Männliches Rind|SUPPE;Flüssige Speise|TANNE;Nadelbaum|TANTE;Verwandte|TASSE;Trinkgefäß|TAXI;Mietwagen mit Fahrer|TEIG;Backmasse|TIGER;Gestreifte Katze|TINTE;Schreibflüssigkeit|TISCH;Möbelstück|TOR;Treffer beim Fußball|TURM;Hohes Bauwerk|UFER;Rand eines Gewässers|UHR;Zeitmesser|ULME;Laubbaum|URAL;Russisches Gebirge|VASE;Blumengefäß|VOGEL;Gefiederter Flieger|WAAGE;Gewichtsmesser|WALD;Forst|WAND;Mauer im Haus|WEG;Pfad|WEIN;Rebensaft|WELT;Erde|WESPE;Stechendes Insekt|WIND;Luftbewegung|WOLKE;Himmelsgebilde|WOLF;Rudeltier|WURM;Regenbewohner|ZAHN;Kauwerkzeug|ZAUN;Einfriedung|ZEBRA;Streifenpferd|ZELT;Campingunterkunft|ZIEGE;Meckertier|ZIMT;Gewürz|ZINN;Weiches Metall|ZOLL;Grenzabgabe|ZUG;Bahn|NORD;Himmelsrichtung|SUED;Himmelsrichtung|OST;Himmelsrichtung|WEST;Himmelsrichtung|EINS;Zahl|ZWEI;Zahl|DREI;Zahl|VIER;Zahl|ACHT;Zahl|NEUN;Zahl|ZEHN;Zahl|ELF;Zahl|ROT;Farbe|BLAU;Farbe|GELB;Farbe|GRAU;Farbe|ROSA;Farbe|EIER;Frühstücksprodukte|ARM;Körperteil|BEIN;Körperteil|HALS;Körperteil|KINN;Körperteil|LEIB;Körper|POSE;Haltung|ROLLE;Theaterpart|TANZ;Bewegung zu Musik|RAT;Empfehlung|RIND;Hausrind|SAU;Weibliches Schwein|TAG;Gegenteil von Nacht|ZIEL;Endpunkt|ZINS;Kapitalertrag|ORAL;Mündlich|IRIS;Teil des Auges|OPAL;Schmuckstein|ONYX;Schmuckstein|ERNTE;Einbringen der Feldfrüchte|ESSEN;Mahlzeit|ESSIG;Saures Würzmittel|NABEL;Bauchmitte|NARR;Spaßmacher|NONNE;Klosterfrau|NOTE;Musikzeichen|OASEN;Wüstenquellen|OLIVE;Ölfrucht|ORGEL;Kircheninstrument|OTTER;Wassermarder|RASSE;Zuchtform|REISE;Fahrt|RENTE;Altersgeld|RIESE;Hüne|ROBBE;Meeressäuger|SALAT;Blattgemüse|SEGEL;Tuch am Mast|SERIE;Folge|SIRUP;Dicker Saft|SOCKE;Strumpf|STEAK;Fleischscheibe|TAL;Niederung|TENOR;Männerstimme|TORTE;Festtagskuchen|TRAUM;Nachtbild|TULPE;Zwiebelblume|UNTER;Gegenteil von über|URLAUB;Ferien|WAGEN;Fahrzeug|WASSER;Flüssigkeit|WIESE;Grünland|ZANGE;Greifwerkzeug|ZUCKER;Süßstoff|ZWERG;Märchenwicht`;
const SWBASE=SWL.split('|').map(x=>{const[a,q]=x.split(';');return{a,q}});
function genSchweden(Wd=9,Hh=12,tries=22){
  const seen=new Set(),pool=[];
  for(const e of[...SWBASE,...(typeof KWBASE!=='undefined'?KWBASE:[]),...W.clues()]){const a=normW(e.a),q=e.q||e.c;if(!/^[A-Z]{2,9}$/.test(a)||seen.has(a)||!q)continue;seen.add(a);pool.push({a,q})}
  let best=null;
  for(let t=0;t<tries;t++){
    const g=[...Array(Hh)].map(()=>Array(Wd).fill(null)),used=[...Array(Hh)].map(()=>Array(Wd).fill(0)),words=[];
    const L=(r,c)=>r<0||c<0||r>=Hh||c>=Wd?null:g[r][c];const isL=(r,c)=>{const x=L(r,c);return x&&x.L};
    const check=(w,r,c,dir)=>{const dr=dir==='A'?0:1,dc=dir==='A'?1:0,n=w.length,ar=r-dr,ac=c-dc,er=r+dr*n,ec=c+dc*n;
      if(ar<0||ac<0||er>Hh||ec>Wd)return-1;const an=g[ar][ac];if(an&&(an.L||(an.Q&&an.Q[dir])))return-1;
      if(er<Hh&&ec<Wd&&isL(er,ec))return-1;let x=0;
      for(let i=0;i<n;i++){const rr=r+dr*i,cc=c+dc*i,cell=g[rr][cc];
        if(cell){if(!cell.L||cell.L!==w[i]||(used[rr][cc]&(dir==='A'?1:2)))return-1;x++}
        else if(isL(rr+dc,cc+dr)||isL(rr-dc,cc-dr))return-1}
      return x+(an&&an.Q?.5:0)};
    const put=(e,r,c,dir)=>{const dr=dir==='A'?0:1,dc=dir==='A'?1:0,n=e.a.length,ar=r-dr,ac=c-dc;
      if(!g[ar][ac]||!g[ar][ac].Q)g[ar][ac]={Q:{}};g[ar][ac].Q[dir]=e.q;
      for(let i=0;i<n;i++){const rr=r+dr*i,cc=c+dc*i;g[rr][cc]={L:e.a[i]};used[rr][cc]|=dir==='A'?1:2}
      const er=r+dr*n,ec=c+dc*n;if(er<Hh&&ec<Wd&&!g[er][ec])g[er][ec]={Q:{}};words.push({...e,r,c,dir})};
    const sp=shuffle(pool);
    for(let pass=0;pass<4;pass++)for(const e of sp){if(words.some(w=>w.a===e.a))continue;let cand=[],bx=-1;
      for(let r=0;r<Hh;r++)for(let c=0;c<Wd;c++)for(const dir of['A','D']){const x=check(e.a,r,c,dir);if(x<0)continue;if(words.length>1&&x<1)continue;if(x>bx){bx=x;cand=[[r,c,dir]]}else if(x===bx)cand.push([r,c,dir])}
      if(cand.length&&(bx>=1||words.length<2)){const[r,c,dir]=pick(cand);put(e,r,c,dir)}}
    const letters=g.flat().filter(x=>x&&x.L).length,score=letters+words.length*2;
    if(!best||score>best.score)best={score,g,words,Wd,Hh}}
  // Lösungswort aus markierten Feldern
  const cells=[];best.g.forEach((row,r)=>row.forEach((x,c)=>{if(x&&x.L)cells.push([r,c,x.L])}));
  let sol=null;for(const e of shuffle(pool).filter(e=>e.a.length>=5&&e.a.length<=7)){const usedC=new Set(),pos=[];let ok=true;
    for(const ch of e.a){const k=shuffle(cells.map((x,i)=>i)).find(i=>cells[i][2]===ch&&!usedC.has(i));if(k==null){ok=false;break}usedC.add(k);pos.push([cells[k][0],cells[k][1]])}
    if(ok){sol={a:e.a,pos};break}}
  return{w:best.Wd,h:best.Hh,cells:best.g.map(row=>row.map(x=>x?(x.L?{L:x.L}:{Q:x.Q}):null)),words:best.words.map(w=>({a:w.a,q:w.q,r:w.r,c:w.c,dir:w.dir})),sol};
}
function zSchweden(z){
  const SIZES=[[9,12,'Normal'],[12,16,'Groß']];let big=zst('swbig')??0,zoom=zst('swzoom')||1;
  let st=zst('schweden');if(!st||!st.p||!st.p.words||st.p.words.length<8)st={p:genSchweden(SIZES[big][0],SIZES[big][1])};
  if(!st.u)st.u={};let sel=null,dir='A',wrong=new Set(),fin=false;const K=(r,c)=>r*100+c;
  z.el.innerHTML=`<div class="center" style="gap:8px;justify-content:flex-start"><div class="row" style="gap:6px;flex-wrap:wrap;justify-content:center">${SIZES.map((x,i)=>`<button class="pill ${i===big?'on':''}" data-sz="${i}">${x[0]}×${x[1]}</button>`).join('')}<button class="pill" id="zo" aria-label="Verkleinern">−</button><span class="tiny">🔍</span><button class="pill" id="zi" aria-label="Vergrößern">+</button></div>
   <div class="clue" id="cl">Tippe auf ein weißes Feld ✏️</div><div class="swwrap" id="wrap"><div class="sw" id="bd"></div></div><div class="solw" id="sw"></div><div class="kbdock"><div class="kb" id="kb"></div></div>
   <div class="row" style="width:100%;max-width:380px"><button class="btn ghost" id="hint">💡 Tipp</button><button class="btn ghost" id="chk">✔ Prüfen</button><button class="btn ghost" id="nw">🔄 Neu</button></div>
   <div class="tiny">Fragen stehen in den grauen Kästchen: ▶ Wort geht nach rechts, ▼ nach unten. Ä = AE, Ö = OE, Ü = UE, ß = SS.</div></div>`;
  const bd=z.el.querySelector('#bd'),cl=z.el.querySelector('#cl');
  const P=()=>st.p;
  const wordsAt=(r,c)=>P().words.filter(w=>w.dir==='A'?(w.r===r&&c>=w.c&&c<w.c+w.a.length):(w.c===c&&r>=w.r&&r<w.r+w.a.length));
  const cellsOf=w=>[...w.a].map((_,i)=>[w.r+(w.dir==='D'?i:0),w.c+(w.dir==='A'?i:0)]);
  const cur=()=>{if(!sel)return null;const ws=wordsAt(sel[0],sel[1]);return ws.find(w=>w.dir===dir)||ws[0]};
  const solIdx={};(P().sol?P().sol.pos:[]).forEach(([r,c],i)=>solIdx[K(r,c)]=i+1);
  const draw=()=>{const p=P(),cw=cur(),hl=new Set(cw?cellsOf(cw).map(([r,c])=>K(r,c)):[]),sz=Math.floor((Math.min(innerWidth,560)-26-(p.w-1))/p.w*zoom);bd.style.setProperty('--fs',Math.max(6,Math.round(sz*.19))+'px');
    bd.style.gridTemplateColumns=`repeat(${p.w},${sz}px)`;
    bd.innerHTML=p.cells.map((row,r)=>row.map((x,c)=>{
      if(!x)return`<span class="sq" style="width:${sz}px;height:${sz}px"></span>`;
      if(x.Q){const q=x.Q,ks=Object.keys(q);if(!ks.length)return`<span class="sq" style="width:${sz}px;height:${sz}px"></span>`;
        return`<div class="sqq" style="width:${sz}px;height:${sz}px" data-q="${r},${c}">${ks.map(k=>`<div class="${cw&&cw.dir===k&&((k==='A'&&cw.r===r&&cw.c===c+1)||(k==='D'&&cw.r===r+1&&cw.c===c))?'on':''}"><span>${esc(q[k])}</span><b>${k==='A'?'▶':'▼'}</b></div>`).join('')}</div>`}
      const k=K(r,c),u=st.u[k]||'';return`<button data-i="${r},${c}" style="width:${sz}px;height:${sz}px;font-size:${Math.round(sz*.5)}px" class="${hl.has(k)?'hl2':''} ${sel&&sel[0]===r&&sel[1]===c?'sel':''} ${wrong.has(k)?'bad':''} ${solIdx[k]?'sl':''}"><span class="lt">${u}</span>${solIdx[k]?`<small class="sn">${solIdx[k]}</small>`:''}</button>`}).join('')).join('');
    const sc=bd.querySelector('.sel');if(sc)sc.scrollIntoView({block:'nearest',inline:'nearest'});
    cl.innerHTML=cw?`<b>${cw.dir==='A'?'▶':'▼'}</b> ${esc(cw.q)} <span class="tiny">(${cw.a.length})</span>`:'Tippe auf ein weißes Feld ✏️';
    const s=P().sol;z.el.querySelector('#sw').innerHTML=s?`<span class="tiny">Lösungswort<br>(füllt sich selbst)</span> ${s.pos.map(([r,c],i)=>`<i>${st.u[K(r,c)]||''}<sub>${i+1}</sub></i>`).join('')}`:'';
    bd.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const[r,c]=b.dataset.i.split(',').map(Number),ws=wordsAt(r,c);if(!ws.length)return;
      if(sel&&sel[0]===r&&sel[1]===c&&ws.length>1)dir=dir==='A'?'D':'A';else{sel=[r,c];if(!ws.some(w=>w.dir===dir))dir=ws[0].dir}beep(600,.02);draw()});
    bd.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const[r,c]=b.dataset.q.split(',').map(Number),q=P().cells[r][c].Q,ks=Object.keys(q);let k=ks[0];
      if(ks.length>1&&cw&&((cw.dir==='A'&&cw.r===r&&cw.c===c+1)))k='D';const w=P().words.find(w=>w.dir===k&&(k==='A'?(w.r===r&&w.c===c+1):(w.r===r+1&&w.c===c)));if(w){sel=[w.r,w.c];dir=k;draw()}})};
  const done=()=>P().words.every(w=>cellsOf(w).every(([r,c])=>st.u[K(r,c)]===P().cells[r][c].L));
  const step=k=>{const w=cur();if(!w)return;const cs=cellsOf(w),i=cs.findIndex(([r,c])=>r===sel[0]&&c===sel[1]),j=i+k;if(j>=0&&j<cs.length)sel=cs[j]};
  const fresh=()=>{fin=false;st={p:genSchweden(SIZES[big][0],SIZES[big][1]),u:{}};sel=null;wrong.clear();Object.keys(solIdx).forEach(k=>delete solIdx[k]);(st.p.sol?st.p.sol.pos:[]).forEach(([r,c],i)=>solIdx[K(r,c)]=i+1);zst('schweden',st);draw()};
  const type=ch=>{if(!sel){toast('Erst ein weißes Feld antippen',1000);return}const k=K(sel[0],sel[1]);
    if(ch==='⌫'){if(!st.u[k])step(-1);delete st.u[K(sel[0],sel[1])];wrong.delete(K(sel[0],sel[1]))}else{st.u[k]=ch;wrong.delete(k);step(1)}
    beep(500,.02);zst('schweden',st);draw();
    if(!fin&&done()){fin=true;const n=solved('schweden');toast(`Schwedenrätsel gelöst! 🇸🇪🎉${P().sol?' Lösungswort: '+P().sol.a:''} · +1 💧`,3000);z.wait(2800).then(fresh)}};
  z.el.querySelector('#kb').innerHTML=['QWERTZUIOP','ASDFGHJKL','YXCVBNM⌫'].map(r=>`<div>${[...r].map(k=>`<button>${k}</button>`).join('')}</div>`).join('');
  z.el.querySelectorAll('#kb button').forEach(b=>b.onpointerdown=e=>{e.preventDefault();type(b.textContent)});
  z.el.querySelector('#hint').onclick=()=>{if(!sel){toast('Erst ein weißes Feld antippen',1000);return}const L=P().cells[sel[0]][sel[1]].L;if(st.u[K(sel[0],sel[1])]===L){step(1);draw();return}type(L)};
  z.el.querySelector('#chk').onclick=()=>{wrong=new Set();P().cells.forEach((row,r)=>row.forEach((x,c)=>{const u=st.u[K(r,c)];if(x&&x.L&&u&&u!==x.L)wrong.add(K(r,c))}));toast(wrong.size?`${wrong.size} ${wrong.size===1?'Buchstabe ist':'Buchstaben sind'} falsch`:'Bisher alles richtig 👍',1500);draw()};
  z.el.querySelector('#nw').onclick=fresh;
  z.el.querySelectorAll('[data-sz]').forEach(b=>b.onclick=()=>{big=+b.dataset.sz;zst('swbig',big);z.el.querySelectorAll('[data-sz]').forEach(x=>x.classList.toggle('on',x===b));toast('Neues Rätsel wird gebaut …',900);z.wait(50).then(fresh)});
  const setZoom=v=>{zoom=Math.max(1,Math.min(3,Math.round(v*100)/100));zst('swzoom',zoom);draw()};
  z.el.querySelector('#zi').onclick=()=>setZoom(zoom+.35);z.el.querySelector('#zo').onclick=()=>setZoom(zoom-.35);
  // Zwei-Finger-Zoom im Raster
  const wrap=z.el.querySelector('#wrap');let pd=0,pz=1,pt=0;const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
  wrap.addEventListener('touchstart',e=>{if(e.touches.length===2){pd=dist(e.touches);pz=zoom}},{passive:true});
  wrap.addEventListener('touchmove',e=>{if(e.touches.length===2&&pd){e.preventDefault();const nz=pz*dist(e.touches)/pd,now=Date.now();if(now-pt>60&&Math.abs(nz-zoom)>.04){pt=now;setZoom(nz)}}},{passive:false});
  wrap.addEventListener('touchend',()=>{if(pd)pd=0});
  zst('schweden',st);draw();
}
ZEN.splice(ZEN.findIndex(x=>x.id==='kreuz')+1,0,{id:'schweden',name:'Schwedenrätsel',ic:'🇸🇪',col:'#B5D4F4',cnt:()=>`${zget('schweden')} gelöst`,open:zSchweden});
