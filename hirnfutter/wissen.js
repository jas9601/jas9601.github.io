// Hirnfutter – Wissens-Nachschub
// Holt sich selbstständig neue Quizdaten (Wikidata) und Fun Facts (Wikipedia),
// legt sie auf Vorrat ab und fällt ohne Netz auf den eingebauten Pool zurück.
'use strict';
const W=(()=>{
const WK='hirnfutter-wissen',DAYMS=864e5;
const rn=n=>Math.floor(Math.random()*n),pk=a=>a[rn(a.length)];
const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rn(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const num=n=>Number(n).toLocaleString('de-DE',{maximumFractionDigits:0});
const ppl=n=>n>=1e6?Number(n/1e6).toLocaleString('de-DE',{maximumFractionDigits:1})+' Mio.':num(n);

/* ---------- Eingebauter Vorrat (offline) ---------- */
// [Frage, richtig, falsch1, falsch2, falsch3, Kategorie]
const POOL=[
['Wie viele Herzen hat ein Oktopus?','3','1','2','8','🐙 Tiere'],
['Welches ist das größte Säugetier der Erde?','Blauwal','Afrikanischer Elefant','Pottwal','Giraffe','🐙 Tiere'],
['Wie viele Beine hat eine Spinne?','8','6','10','12','🐙 Tiere'],
['Welcher Vogel kann rückwärts fliegen?','Kolibri','Specht','Spatz','Eisvogel','🐙 Tiere'],
['Welches Tier hat den längsten Hals?','Giraffe','Strauß','Kamel','Lama','🐙 Tiere'],
['Wie nennt man ein Känguru-Baby?','Joey','Kitz','Fohlen','Welpe','🐙 Tiere'],
['Welcher Vogel legt die größten Eier?','Strauß','Emu','Albatros','Kaiserpinguin','🐙 Tiere'],
['Welches ist das schnellste Landtier?','Gepard','Löwe','Gabelbock','Windhund','🐙 Tiere'],
['Was ist ein Hai?','Ein Fisch','Ein Säugetier','Ein Reptil','Eine Amphibie','🐙 Tiere'],
['Welcher Planet ist der Sonne am nächsten?','Merkur','Venus','Mars','Erde','🚀 Weltall'],
['Welcher ist der größte Planet unseres Sonnensystems?','Jupiter','Saturn','Neptun','Uranus','🚀 Weltall'],
['Wer betrat als erster Mensch den Mond?','Neil Armstrong','Buzz Aldrin','Juri Gagarin','Michael Collins','🚀 Weltall'],
['In welchem Jahr landeten zum ersten Mal Menschen auf dem Mond?','1969','1959','1965','1972','🚀 Weltall'],
['Wie viele Knochen hat ein erwachsener Mensch ungefähr?','206','106','306','512','🫀 Körper'],
['Welches Organ pumpt das Blut durch den Körper?','Herz','Lunge','Leber','Niere','🫀 Körper'],
['Wie viele Zähne hat ein Erwachsener mit Weisheitszähnen?','32','28','30','36','🫀 Körper'],
['Was ist das chemische Zeichen für Gold?','Au','Go','Gd','Ag','⚗️ Wissenschaft'],
['Welches Metall ist bei Raumtemperatur flüssig?','Quecksilber','Blei','Zinn','Aluminium','⚗️ Wissenschaft'],
['Welches Gas geben Pflanzen bei der Photosynthese ab?','Sauerstoff','Kohlendioxid','Stickstoff','Helium','⚗️ Wissenschaft'],
['Was misst ein Thermometer?','Temperatur','Luftdruck','Luftfeuchtigkeit','Windstärke','⚗️ Wissenschaft'],
['Welche Farbe entsteht aus Blau und Gelb?','Grün','Lila','Orange','Braun','🎨 Kunst & Kultur'],
['Wer malte die „Mona Lisa“?','Leonardo da Vinci','Michelangelo','Raffael','Botticelli','🎨 Kunst & Kultur'],
['Wer schrieb „Faust“?','Johann Wolfgang von Goethe','Friedrich Schiller','Heinrich Heine','Thomas Mann','🎨 Kunst & Kultur'],
['Welches Instrument hat normalerweise 88 Tasten?','Klavier','Akkordeon','Cembalo','Xylophon','🎵 Musik'],
['Wie viele Saiten hat eine normale Gitarre?','6','4','5','8','🎵 Musik'],
['Welcher Komponist wurde taub und komponierte trotzdem weiter?','Ludwig van Beethoven','Wolfgang Amadeus Mozart','Johann Sebastian Bach','Joseph Haydn','🎵 Musik'],
['In welchem Jahr fiel die Berliner Mauer?','1989','1987','1990','1991','📜 Geschichte'],
['Wer erfand in Europa den Buchdruck mit beweglichen Lettern?','Johannes Gutenberg','Martin Luther','Albrecht Dürer','Leonardo da Vinci','📜 Geschichte'],
['Wie viele Spieler einer Fußballmannschaft stehen auf dem Platz?','11','10','12','9','⚽ Sport'],
['Wie lang ist ein Marathon?','42,195 km','40 km','42,5 km','45,195 km','⚽ Sport'],
['Wie viele Felder hat ein Schachbrett?','64','32','81','100','⚽ Sport'],
['Welches Land hat die Form eines Stiefels?','Italien','Spanien','Griechenland','Portugal','🌍 Erdkunde'],
['Wie heißt die Hauptstadt von Australien?','Canberra','Sydney','Melbourne','Perth','🌍 Erdkunde'],
['Welcher Ozean ist der größte?','Pazifik','Atlantik','Indischer Ozean','Arktischer Ozean','🌍 Erdkunde'],
['Welcher Fluss fließt durch Wien?','Donau','Rhein','Elbe','Moldau','🌍 Erdkunde'],
['Wie heißt der höchste Berg Deutschlands?','Zugspitze','Watzmann','Brocken','Feldberg','🌍 Erdkunde'],
['Welcher Kontinent ist der größte?','Asien','Afrika','Nordamerika','Antarktika','🌍 Erdkunde'],
['Wie viele Bundesländer hat Deutschland?','16','14','15','17','🇩🇪 Deutschland'],
['Was ist die Hauptstadt von Bayern?','München','Nürnberg','Augsburg','Regensburg','🇩🇪 Deutschland'],
['Welches ist das flächenmäßig kleinste Bundesland?','Bremen','Hamburg','Saarland','Berlin','🇩🇪 Deutschland'],
['In welcher Stadt steht das Brandenburger Tor?','Berlin','Potsdam','Brandenburg an der Havel','Hamburg','🇩🇪 Deutschland'],
['Welches Tier ist das Wappentier Deutschlands?','Adler','Löwe','Bär','Hirsch','🇩🇪 Deutschland'],
['Aus welchem Land stammt Sushi?','Japan','China','Korea','Thailand','🍕 Essen'],
['Welche Pizza wurde der Legende nach nach einer Königin benannt?','Margherita','Diavola','Quattro Stagioni','Capricciosa','🍕 Essen'],
['Welche Frucht trägt ihre Samen außen?','Erdbeere','Himbeere','Kiwi','Banane','🍕 Essen'],
['Wie viele Minuten hat ein Tag?','1440','1240','1600','3600','🔢 Zahlen'],
['Wie viele Sekunden hat eine Stunde?','3600','360','6000','1440','🔢 Zahlen'],
['Wie viele Stunden hat eine Woche?','168','148','144','186','🔢 Zahlen'],
['Wie viele Ecken hat ein Würfel?','8','6','12','4','🔢 Zahlen'],
['Wie viele Kanten hat ein Würfel?','12','8','6','10','🔢 Zahlen'],
['Wie heißt das Ergebnis einer Multiplikation?','Produkt','Summe','Quotient','Differenz','🔢 Zahlen'],
['Wie viele Farben hat ein Regenbogen traditionell?','7','5','6','9','🌈 Bunt gemischt'],
['Wie viele Monate haben 28 Tage?','Alle 12','1','2','Keiner','🤪 Fangfrage'],
['Was ist schwerer: 1 kg Federn oder 1 kg Eisen?','Beide gleich','Eisen','Federn','Kommt aufs Wetter an','🤪 Fangfrage'],
['Wie viele Tiere jeder Art nahm Moses mit auf die Arche?','Keine, das war Noah','2','7','1','🤪 Fangfrage'],
['Ein Hahn legt ein Ei auf die Dachspitze. Wohin rollt es?','Nirgendwohin, Hähne legen keine Eier','Nach links','Nach rechts','In die Regenrinne','🤪 Fangfrage'],
['Welches deutsche Wort hat das Englische übernommen?','Kindergarten','Schule','Spielplatz','Hausaufgabe','🌈 Bunt gemischt'],
['Wo steht der Eiffelturm?','Paris','Lyon','Brüssel','Marseille','🌍 Erdkunde']
];
const FACTS=[
'Oktopusse haben drei Herzen und blaues Blut.',
'Bananen sind botanisch gesehen Beeren, Erdbeeren dagegen nicht.',
'Ein Tag auf der Venus dauert länger als ein ganzes Venusjahr.',
'Haie gab es schon, bevor es Bäume gab.',
'Wombats machen würfelförmige Häufchen.',
'Ein Blitz ist ungefähr fünfmal heißer als die Oberfläche der Sonne.',
'Die Chinesische Mauer ist vom Mond aus mit bloßem Auge nicht zu sehen.',
'Das Nationaltier Schottlands ist das Einhorn.',
'Das Auge eines Straußes ist größer als sein Gehirn.',
'Flamingos sind rosa, weil sie Krebstierchen und Algen mit Farbstoffen fressen.',
'Kleopatra lebte zeitlich näher an der Mondlandung als am Bau der Cheops-Pyramide.',
'An der Universität Oxford wurde schon gelehrt, bevor die Azteken Tenochtitlan gründeten.',
'Seeotter halten sich beim Schlafen manchmal an den Pfoten, damit sie nicht abtreiben.',
'Das menschliche Gehirn verbraucht rund ein Fünftel der Energie des Körpers.',
'Der kürzeste Krieg der Geschichte dauerte 1896 zwischen Großbritannien und Sansibar weniger als eine Stunde.',
'Ein Teelöffel Material eines Neutronensterns würde auf der Erde Milliarden Tonnen wiegen.',
'Giraffen haben genauso viele Halswirbel wie Menschen: sieben.',
'Das Wort „Roboter“ stammt aus dem Tschechischen und wurde 1920 von Karel Čapek bekannt gemacht.',
'Gemessen an der Stückzahl stellt Lego mehr Reifen her als jeder Autoreifenhersteller.',
'Der Eiffelturm wird im Sommer durch die Wärme bis zu 15 Zentimeter höher.',
'Faultiere können bis zu 40 Minuten lang die Luft anhalten.',
'Honig verdirbt praktisch nie, wenn er gut verschlossen ist.'
];

/* ---------- Speicher ---------- */
let d;
function load(){try{d=JSON.parse(localStorage.getItem(WK))}catch(e){d=null}
  d=Object.assign({ds:{},dsT:{},facts:[],seenF:[],seenB:[],recentQ:[],votes:{},titles:[],titlesT:0,lastOk:0,lastTry:0,lastErr:''},d||{})}
function save(){try{localStorage.setItem(WK,JSON.stringify(d))}catch(e){}}
load();
if(d.dsV!==3){delete d.dsT.laender;delete d.dsT.fluesse;delete d.dsT.berge;d.dsV=3;save()}
d.hard=d.hard||[];d.genW=d.genW||{};

/* ---------- Netz ---------- */
async function getJSON(url,ms=12000){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),ms);
  try{const r=await fetch(url,{signal:ac.signal,headers:{Accept:'application/json'}});if(!r.ok)throw new Error('HTTP '+r.status);return await r.json()}finally{clearTimeout(t)}}
const sparql=q=>getJSON('https://query.wikidata.org/sparql?format=json&query='+encodeURIComponent(q),45000).then(j=>j.results.bindings);
const lab=x=>x&&x.value&&!/^Q\d+$/.test(x.value)?x.value:null;
const L='SERVICE wikibase:label { bd:serviceParam wikibase:language "de". }';

/* ---------- Datensätze aus Wikidata ---------- */
const DS={
 laender:{name:'🌍 Länder',q:`SELECT ?c ?cLabel ?capLabel ?pop ?area ?contLabel ?iso ?sl WHERE { ?c wdt:P31 wd:Q3624078; wikibase:sitelinks ?sl. FILTER NOT EXISTS {?c wdt:P576 ?e} OPTIONAL{?c wdt:P36 ?cap} OPTIONAL{?c wdt:P1082 ?pop} OPTIONAL{?c p:P2046/psn:P2046/wikibase:quantityAmount ?area} OPTIONAL{?c wdt:P30 ?cont} OPTIONAL{?c wdt:P297 ?iso} ${L} }`,
  parse(rows){const m={};for(const r of rows){const n=lab(r.cLabel);if(!n)continue;const o=m[r.c.value]=m[r.c.value]||{n,cap:[],cont:[],pop:0,area:0,iso:'',sl:0};if(r.sl)o.sl=Math.max(o.sl,+r.sl.value);if(r.iso&&/^[A-Z]{2}$/.test(r.iso.value))o.iso=r.iso.value;
   const cp=lab(r.capLabel);if(cp&&!o.cap.includes(cp))o.cap.push(cp);const ct=lab(r.contLabel);if(ct&&!o.cont.includes(ct))o.cont.push(ct);
   if(r.pop)o.pop=Math.max(o.pop,+r.pop.value);if(r.area)o.area=Math.max(o.area,+r.area.value/1e6)}
   return Object.values(m)}},
 fluesse:{name:'🏞️ Flüsse',q:`SELECT ?r ?rLabel ?len ?sl WHERE { ?r wdt:P31 wd:Q4022; wikibase:sitelinks ?sl; p:P2043/psn:P2043/wikibase:quantityAmount ?len. FILTER(?len > 800000 && ?sl > 20) ${L} }`,
  parse(rows){const m={};for(const r of rows){const n=lab(r.rLabel);if(!n)continue;const o=m[n]=m[n]||{n,v:0,sl:0};o.v=Math.max(o.v,+r.len.value/1000);o.sl=Math.max(o.sl,+(r.sl&&r.sl.value||0))}return Object.values(m)}},
 berge:{name:'⛰️ Berge',q:`SELECT ?b ?bLabel ?h ?sl WHERE { ?b wdt:P31 wd:Q8502; wikibase:sitelinks ?sl; p:P2044/psn:P2044/wikibase:quantityAmount ?h. FILTER(?h > 2500 && ?sl > 15) ${L} }`,
  parse(rows){const m={};for(const r of rows){const n=lab(r.bLabel);if(!n)continue;const o=m[n]=m[n]||{n,v:0,sl:0};o.v=Math.max(o.v,+r.h.value);o.sl=Math.max(o.sl,+(r.sl&&r.sl.value||0))}return Object.values(m)}},
 elemente:{name:'⚗️ Elemente',q:`SELECT ?e ?eLabel ?sym ?nr WHERE { ?e wdt:P31 wd:Q11344; wdt:P246 ?sym; wdt:P1086 ?nr. FILTER(?nr <= 92) ${L} }`,
  parse(rows){const m={};for(const r of rows){const n=lab(r.eLabel);if(!n)continue;m[n]={n,s:r.sym.value,z:+r.nr.value}}return Object.values(m)}}
};

/* ---------- Nur Bekanntes: echtes Allgemeinwissen statt Wikidata-Tiefsee ---------- */
const COMMON_EL=['H','He','C','N','O','Ne','Na','Mg','Al','Si','P','S','Cl','Ar','K','Ca','Ti','Fe','Co','Ni','Cu','Zn','Ag','Sn','I','Pt','Au','Hg','Pb','U'];
function famous(k){const l=d.ds[k];if(!l)return null;const ok=x=>!d.hard.includes(x.n);
  if(k==='laender')return l.filter(ok).map(x=>({x,s:(x.sl||0)+(x.cont.includes('Europa')?120:0)+Math.log10(Math.max(1,x.pop))*25})).sort((a,b)=>b.s-a.s).slice(0,75).map(y=>y.x);
  if(k==='fluesse'||k==='berge')return l.filter(ok).filter(x=>x.sl>=(k==='berge'?50:60)).sort((a,b)=>b.sl-a.sl).slice(0,30);
  if(k==='elemente')return l.filter(x=>COMMON_EL.includes(x.s)&&ok(x));return l}
function tooHard(q){if(!q||!q.tag)return;(q.names||[]).forEach(n=>{if(!d.hard.includes(n))d.hard.push(n)});d.genW[q.tag]=Math.max(.15,(d.genW[q.tag]||1)*.6);save()}

/* ---------- Fragen-Generatoren ---------- */
function others(arr,correct,key,n=3){const out=[];for(const x of sh(arr)){const v=key(x);if(v&&v!==correct&&!out.includes(v))out.push(v);if(out.length===n)break}return out.length===n?out:null}
function topOf(arr,val,ratio){for(let k=0;k<10;k++){const c=sh(arr).slice(0,4).sort((a,b)=>val(b)-val(a));if(c.length===4&&val(c[1])>0&&val(c[0])/val(c[1])>=ratio)return c}return null}
const GEN={
 laender:[
  l=>{const c=pk(l.filter(x=>x.cap.length===1));if(!c)return null;const w=others(l.filter(x=>x.cap.length===1),c.cap[0],x=>x.cap[0]);return w&&{q:`Was ist die Hauptstadt von ${c.n}?`,a:c.cap[0],w,cat:'🌍 Erdkunde'}},
  l=>{const c=pk(l.filter(x=>x.cap.length===1));if(!c)return null;const w=others(l,c.n,x=>x.n);return w&&{q:`${c.cap[0]} ist die Hauptstadt von …`,a:c.n,w,cat:'🌍 Erdkunde'}},
  l=>{const c=topOf(l.filter(x=>x.pop>0),x=>x.pop,1.25);return c&&{q:'Welches dieser Länder hat die meisten Einwohner?',a:c[0].n,w:c.slice(1).map(x=>x.n),cat:'🌍 Erdkunde',ex:c.map(x=>`${x.n}: ${ppl(x.pop)}`).join(' · ')}},
  l=>{const c=topOf(l.filter(x=>x.area>0),x=>x.area,1.25);return c&&{q:'Welches dieser Länder ist flächenmäßig am größten?',a:c[0].n,w:c.slice(1).map(x=>x.n),cat:'🌍 Erdkunde',ex:c.map(x=>`${x.n}: ${num(x.area)} km²`).join(' · ')}},
  l=>{const cs=l.filter(x=>x.cont.length===1);const c=pk(cs);if(!c)return null;const w=others(cs,c.cont[0],x=>x.cont[0]);return w&&{q:`Auf welchem Kontinent liegt ${c.n}?`,a:c.cont[0],w,cat:'🌍 Erdkunde'}}],
 fluesse:[l=>{const c=topOf(l,x=>x.v,1.08);return c&&{q:'Welcher dieser Flüsse ist am längsten?',a:c[0].n,w:c.slice(1).map(x=>x.n),cat:'🏞️ Natur',ex:c.map(x=>`${x.n}: ${num(x.v)} km`).join(' · ')}}],
 berge:[l=>{const c=topOf(l,x=>x.v,1.04);return c&&{q:'Welcher dieser Berge ist am höchsten?',a:c[0].n,w:c.slice(1).map(x=>x.n),cat:'🏞️ Natur',ex:c.map(x=>`${x.n}: ${num(x.v)} m`).join(' · ')}}],
 elemente:[
  l=>{const c=pk(l);const w=others(l,c.n,x=>x.n);return w&&{q:`Für welches Element steht das Zeichen „${c.s}“?`,a:c.n,w,cat:'⚗️ Wissenschaft'}},
  l=>{const c=pk(l);const w=others(l,c.s,x=>x.s);return w&&{q:`Welches chemische Zeichen hat ${c.n}?`,a:c.s,w,cat:'⚗️ Wissenschaft'}}]
};
function builtin(){const all=POOL.concat(W.extraPool||[]);const p=pk(all);return{q:p[0],a:p[1],w:p.slice(2,5),cat:p[5]}}
function nextQuestion(fixed){
  const gens=[[builtin,3]];
  const BW={laender:1.2,fluesse:.6,berge:.6,elemente:.8};
  for(const k in GEN){const f=famous(k);if(f&&f.length>=8)GEN[k].forEach(g=>gens.push([()=>{const q=g(f);if(q){q.tag=k;q.names=[q.a,...q.w].filter(n=>f.some(x=>x.n===n))}return q},(BW[k]||1)*(d.genW[k]||1)]))}
  const tot=gens.reduce((s,g)=>s+g[1],0);let q=null;
  for(let i=0;i<30&&!q;i++){let r=Math.random()*tot,g;for(g of gens){r-=g[1];if(r<=0)break}
    try{q=g[0]()}catch(e){q=null}
    if(q&&!fixed&&d.recentQ.includes(q.q+'|'+q.a)&&i<25)q=null}
  q=q||builtin();
  if(!fixed){d.recentQ.push(q.q+'|'+q.a);if(d.recentQ.length>250)d.recentQ.splice(0,d.recentQ.length-250);save()}
  q.opts=sh([q.a,...q.w]);return q;
}

/* ---------- Fun Facts aus Wikipedia ---------- */
const BORING=/Gemeinde|Ortsteil|Ortschaft|Dorf in|Stadtteil|Wahlkreis|Landkreis|Kreisstraße|Bundesstraße|Landesstraße|Bahnhof|Haltepunkt|Begriffsklärung|Familienname|Vorname|Asteroid|Fußballspieler|Fußballtorhüter|Gattung der|Art der|Unterfamilie/i;
function keyword(desc){const w=(desc||'').replace(/[()]/g,'').trim().split(/\s+/);return w.length?w[w.length-1].toLowerCase():''}
function blocked(desc){const k=keyword(desc),v=d.votes[k];return v&&v.down-v.up>=2}
async function titlePool(){
  if(d.titles.length>50&&Date.now()-d.titlesT<14*DAYMS)return d.titles;
  const cats=[['Kategorie:Wikipedia:Exzellent','Kategorie:Exzellent'],['Kategorie:Wikipedia:Lesenswert','Kategorie:Lesenswert']];
  let all=[];
  for(const alts of cats)for(const cat of alts){
    const L=String.fromCharCode(65+rn(26));
    try{const j=await getJSON(`https://de.wikipedia.org/w/api.php?action=query&list=categorymembers&cmtitle=${encodeURIComponent(cat)}&cmnamespace=0&cmtype=page&cmlimit=500&cmsort=sortkey&cmstartsortkeyprefix=${L}&format=json&origin=*`);
      const t=((j.query||{}).categorymembers||[]).map(x=>x.title);if(t.length){all=all.concat(t);break}}catch(e){}}
  if(all.length){d.titles=sh(all);d.titlesT=Date.now();save()}
  return d.titles;
}
async function summary(title){const j=await getJSON('https://de.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(title.replace(/ /g,'_')));return j}
function toFact(j,src){
  if(!j||j.type!=='standard'||!j.extract||j.extract.length<120)return null;
  if(/^Liste /.test(j.title)||BORING.test(j.description||'')||blocked(j.description))return null;
  let x=j.extract.replace(/\s+/g,' ').trim();
  if(x.length>340){const cut=x.slice(0,340),p=cut.lastIndexOf('. ');x=p>120?cut.slice(0,p+1):cut.replace(/\s\S*$/,'')+' …'}
  return{t:j.title,x,d:j.description||'',u:(j.content_urls&&j.content_urls.mobile&&j.content_urls.mobile.page)||('https://de.wikipedia.org/wiki/'+encodeURIComponent(j.title)),src};
}
async function refillFacts(target=20){
  let pool=[];try{pool=await titlePool()}catch(e){}
  pool=pool.filter(t=>!d.seenF.includes(t)&&!d.facts.some(f=>f.t===t));
  let tries=0;
  while(d.facts.length<target&&tries<6){tries++;
    const batch=[];for(let i=0;i<6;i++){if(pool.length)batch.push(summary(pool.shift()).then(j=>toFact(j,'wp')).catch(()=>null));else batch.push(getJSON('https://de.wikipedia.org/api/rest_v1/page/random/summary').then(j=>toFact(j,'wp')).catch(()=>null))}
    const got=(await Promise.all(batch)).filter(Boolean);
    for(const f of got){harvest(f);if(!d.facts.some(x=>x.t===f.t)&&!d.seenF.includes(f.t))d.facts.push(f)}
    save();
    if(!pool.length&&d.titles.length)d.titlesT=0; // Liste aufgebraucht -> beim nächsten Mal neue holen
  }
}

/* ---------- Was geschah heute? (Wikipedia-Datumsartikel) ---------- */
const MON=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
function dayTitle(t=new Date()){return `${t.getDate()}. ${MON[t.getMonth()]}`}
function clean(x){let o=x.replace(/<ref[^>]*\/>/g,'').replace(/<ref[^>]*>[\s\S]*?<\/ref>/g,'');for(let i=0;i<4;i++)o=o.replace(/\{\{[^{}]*\}\}/g,'');
  return o.replace(/\[\[(?:Datei|File|Bild):[^\]]*\]\]/g,'').replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g,'$1').replace(/\[\[([^\]]*)\]\]/g,'$1').replace(/'{2,}/g,'').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim()}
function parseDay(wt){const ev=[],bo=[];let sec='';
  for(const line of wt.split('\n')){const h=line.match(/^==\s*([^=].*?)\s*==\s*$/);if(h){sec=h[1];continue}
    const m=line.match(/^\*\s*(?:\[\[)?(\d{3,4})(?:\]\])?\s*:\s*(.+)$/);if(!m)continue;const y=+m[1],t=clean(m[2]);
    if(t.length<25||t.length>260||/[{}\[\]|]/.test(t))continue;
    if(/^Ereignisse/.test(sec))ev.push({y,t});else if(/^Geboren/.test(sec))bo.push({y,t})}
  return{ev,bo}}
async function todayData(){const key=dayTitle();
  if(d.today&&d.today.key===key&&d.today.ev.length>=6)return d.today;
  if(navigator.onLine===false)return null;
  try{const j=await getJSON(`https://de.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(key.replace(' ','_'))}&prop=wikitext&format=json&formatversion=2&origin=*`,15000);
    const p=parseDay(j.parse.wikitext);if(p.ev.length>=6){d.today={key,ev:p.ev,bo:p.bo};save();return d.today}}catch(e){}
  return null}

/* ---------- Kreuzworträtsel-Futter ---------- */
function harvest(f){if(!f||!f.t||!f.d)return;d.clues=d.clues||[];
  if(/^[A-Za-zÄÖÜäöüß]{3,10}$/.test(f.t)&&!f.d.toLowerCase().includes(f.t.toLowerCase())&&f.d.length<70&&!d.clues.some(x=>x.a===f.t)){d.clues.push({a:f.t,c:f.d.charAt(0).toUpperCase()+f.d.slice(1)});if(d.clues.length>600)d.clues.splice(0,100)}}
async function moreClues(){d.clues=d.clues||[];if(d.clues.length>=300)return;
  const got=await Promise.all([...Array(12)].map(()=>getJSON('https://de.wikipedia.org/api/rest_v1/page/random/summary').then(j=>j&&j.type==='standard'?{t:j.title,d:j.description||''}:null).catch(()=>null)));
  got.forEach(harvest);save()}
function clues(){const out=(d.clues||[]).slice(),one=x=>/^[A-Za-zÄÖÜäöüß]{3,10}$/.test(x);
  for(const x of famous('laender')||[]){if(x.cap.length===1&&one(x.cap[0])&&one(x.n)){out.push({a:x.cap[0],c:`Hauptstadt von ${x.n}`});out.push({a:x.n,c:`Staat mit der Hauptstadt ${x.cap[0]}`})}}
  for(const x of d.ds.elemente||[])if(one(x.n))out.push({a:x.n,c:`Chemisches Element (Zeichen ${x.s})`});
  for(const x of famous('fluesse')||[])if(one(x.n))out.push({a:x.n,c:`Fluss, rund ${num(x.v)} km lang`});
  return out}

/* ---------- Auffrischen ---------- */
let busy=null;
async function refresh(force){
  if(busy)return busy;
  if(!force&&Date.now()-d.lastTry<10*60e3)return;
  if(navigator.onLine===false){d.lastErr='Kein Internet, ich nehme den Vorrat.';save();return}
  d.lastTry=Date.now();
  busy=(async()=>{let ok=0,err=[];
    for(const k in DS){if(!force&&d.ds[k]&&Date.now()-(d.dsT[k]||0)<30*DAYMS)continue;
      try{const rows=await sparql(DS[k].q);const v=DS[k].parse(rows);if(v.length>=8){d.ds[k]=v;d.dsT[k]=Date.now();ok++}}catch(e){err.push(DS[k].name)}save()}
    const before=d.facts.length;
    try{await refillFacts()}catch(e){}
    try{await todayData()}catch(e){}
    try{await moreClues()}catch(e){}
    if(d.facts.length>before)ok++;else if(d.facts.length<5)err.push('Fun Facts');
    if(ok)d.lastOk=Date.now();d.lastErr=err.length?'Nicht erreichbar: '+err.join(', '):'';save();
  })().finally(()=>{busy=null;W.onUpdate&&W.onUpdate()});
  return busy;
}

/* ---------- Facts ausgeben ---------- */
function fact(){
  if(d.facts.length)return d.facts[0];
  const fresh=FACTS.filter(f=>!d.seenB.includes(f));const x=pk(fresh.length?fresh:FACTS);
  return{t:'',x,d:'',u:'',src:'pool'};
}
function nextFact(vote){
  const f=fact();
  if(vote&&f.d){const k=keyword(f.d);if(k){const v=d.votes[k]=d.votes[k]||{up:0,down:0};v[vote]++}}
  if(f.src==='pool'){d.seenB.push(f.x);if(d.seenB.length>=FACTS.length)d.seenB=[]}
  else{d.facts.shift();d.seenF.push(f.t);if(d.seenF.length>3000)d.seenF.splice(0,500)}
  save();if(d.facts.length<10)refresh();
}
function status(){const s=[];for(const k in DS)s.push(`${DS[k].name}: ${d.ds[k]?d.ds[k].length:'—'}`);
  return{ds:s,facts:d.facts.length,pool:POOL.length,lastOk:d.lastOk,lastErr:d.lastErr,busy:!!busy}}

// Passiver Nachschub: beim Start, wenn das Netz zurückkommt, wenn die App wieder in den Vordergrund kommt, und alle 30 Minuten, solange sie offen ist.
// Jede Anfrage hat eine Zeitgrenze, damit ein Funkloch nichts blockiert. Gespielt wird immer mit dem Vorrat.
addEventListener('online',()=>refresh());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
setInterval(()=>{if(!document.hidden)refresh()},30*60e3);
setTimeout(()=>refresh(),1500);
return{nextQuestion,fact,nextFact,refresh,status,todayData,dayTitle,clues,data:k=>d.ds[k]||null,famous,tooHard,onUpdate:null,extraPool:[]};
})();
