// Kabinenpredigt – Liveticker und Konferenz-Meldungen aus vielen Textbausteinen
'use strict';

function hsh(e, salt) { let h = (e.c * 31 + (e.p || 0) * 17 + (salt || 0) * 7 + e.t.length * 101 + e.h * 13) | 0; h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^ (h >>> 16)) >>> 0; }
const tpick = (arr, e, salt) => arr[hsh(e, salt) % arr.length];
const LN = id => { const p = G.players[id]; return p ? p.ln : 'Unbekannt'; };
const FN = id => { const p = G.players[id]; return p ? `${p.fn} ${p.ln}` : 'Unbekannt'; };
const CN = id => { const c = G.clubs[id]; return c ? c.name : ''; };
const SHORTN = id => { const c = G.clubs[id]; if (!c) return ''; return c.name.replace(/^(1\. |FC |SV |VfB |VfL |SC |TSG |SG |SpVgg |DSC |F\.C\. |Borussia |Eintracht |Hertha |RB |SSV |TSV |FSV |BSG |FV )/, '').replace(/ (München|Berlin)$/, m => c.name.startsWith('FC Bayern') ? '' : m).trim(); };
function fill(t, M, e) {
  const team = e.side === 0 ? M.h : M.a, opp = e.side === 0 ? M.a : M.h;
  return t.replace(/\{S\}/g, LN(e.p)).replace(/\{SF\}/g, FN(e.p)).replace(/\{A\}/g, LN(e.as)).replace(/\{K\}/g, LN(e.k)).replace(/\{B\}/g, LN(e.b)).replace(/\{V\}/g, LN(e.v))
    .replace(/\{IN\}/g, LN(e.inn)).replace(/\{OUT\}/g, LN(e.out)).replace(/\{C\}/g, LN(e.cl)).replace(/\{T\}/g, SHORTN(team)).replace(/\{O\}/g, SHORTN(opp))
    .replace(/\{SC\}/g, e.sc ? `${e.sc[0]}:${e.sc[1]}` : `${M.sc[0]}:${M.sc[1]}`);
}
const TT = {
  ko: ['Anpfiff! Der Ball rollt.', 'Los geht\'s! {T} stößt an.', 'Der Schiedsrichter pfeift an, das Spiel läuft.', 'Anstoß {T}, wir sind unterwegs!'],
  ko2: ['Weiter geht\'s! Die zweite Halbzeit läuft.', 'Wiederanpfiff, {T} hat Anstoß.', 'Die Mannschaften sind zurück, Durchgang zwei läuft.'],
  ht: ['Halbzeit! Es steht {SC}.', 'Pause. Mit {SC} geht es in die Kabinen.', 'Der Schiedsrichter bittet zum Pausentee, {SC} zur Halbzeit.'],
  ft: ['Abpfiff! Das Spiel endet {SC}.', 'Aus, vorbei! Endstand {SC}.', 'Schluss! {SC} lautet das Endergebnis.'],
  goal: [
    'TOOOR für {T}! {SF} trifft zum {SC}!', 'TOR! {S} macht das {SC}!', 'Da ist das Ding! {S} schiebt ein, {SC}!', 'Treffer für {T}! {SF} lässt dem Keeper keine Chance, {SC}.',
    'Und drin ist er! {S} vollendet zum {SC}.', 'TOR! {S} bleibt eiskalt und netzt ein. {SC}!', '{T} jubelt! {SF} trifft flach ins Eck zum {SC}.',
  ],
  goal_as: [' Die Vorarbeit kam von {A}.', ' {A} hatte perfekt aufgelegt.', ' Klasse Zuspiel von {A}.', ' {A} bereitet mustergültig vor.', ' Nach feinem Pass von {A}.'],
  goal_head: ['TOOOR! {S} steigt am höchsten und köpft zum {SC} ein!', 'Kopfballtor! {SF} nickt ein, {SC}!', 'TOR per Kopf! {S} wuchtet den Ball ins Netz, {SC}.', 'Da ist der Kopfball! {S} trifft zum {SC}.'],
  goal_pen: ['TOR! {S} verwandelt den Elfmeter sicher, {SC}.', 'Elfmeter drin! {S} schickt den Keeper in die falsche Ecke, {SC}.', '{S} tritt an und trifft! {SC} vom Punkt.'],
  goal_fk: ['TOOOR! Freistoß {S}, direkt ins Glück! {SC}!', 'Traumfreistoß! {SF} zirkelt den Ball in den Winkel, {SC}!'],
  goal_far: ['TOR! Was für ein Strahl von {S} aus der Distanz! {SC}!', 'Sonntagsschuss! {SF} hält aus gut 20 Metern drauf, {SC}!', 'Aus der zweiten Reihe! {S} trifft sehenswert zum {SC}.'],
  goal_cnt: ['TOR nach Konter! {T} schaltet blitzschnell um, {S} vollendet zum {SC}.', 'Lehrbuchkonter! Am Ende steht {S} goldrichtig, {SC}.'],
  goal_oo: ['TOR! {S} läuft allein aufs Tor zu und bleibt cool, {SC}.', 'Durch! {S} umkurvt den Keeper und schiebt ein, {SC}.', '{S} ist durch und lupft über den Torwart! {SC}!'],
  save: ['{S} zieht ab, aber {K} ist da.', 'Schuss von {S}, {K} pariert sicher.', '{S} versucht es, {K} hält.', 'Abschluss {S}, kein Problem für {K}.', '{K} fängt den Ball nach dem Versuch von {S}.'],
  save_big: ['Glanzparade! {K} kratzt den Ball von {S} aus dem Eck!', 'Wahnsinn, was {K} da hält! {S} hatte schon den Torschrei auf den Lippen.', 'Riesenchance für {S}, aber {K} reagiert überragend!', 'Was für ein Reflex von {K} gegen {S}!'],
  save_head: ['Kopfball {S}, {K} ist zur Stelle.', '{S} köpft aufs Tor, aber zu zentral für {K}.'],
  save_oo: ['{S} allein vor {K}, doch der Keeper bleibt Sieger!', 'Eins gegen eins, {K} macht sich breit und pariert gegen {S}.'],
  miss: ['{S} versucht es, deutlich drüber.', 'Abschluss {S}, knapp vorbei.', '{S} zieht ab, der Ball streicht am Pfosten vorbei.', 'Schuss von {S}, aber ohne Gefahr.', '{S} verzieht, Abstoß.'],
  miss_big: ['Die Riesenchance! {S} muss den machen, setzt ihn aber vorbei!', 'Unglaublich! {S} vergibt aus kurzer Distanz.', 'Was macht {S} da? Frei vor dem Tor, Ball geht drüber!', 'Da hätte es klingeln müssen! {S} vergibt kläglich.'],
  miss_head: ['Kopfball {S}, knapp drüber.', '{S} kommt per Kopf an den Ball, verfehlt das Tor aber.'],
  miss_far: ['{S} probiert es aus der Distanz, weit vorbei.', 'Fernschuss {S}, die Tribüne freut sich über den Souvenirball.'],
  post: ['ALUMINIUM! {S} trifft nur den Pfosten!', 'Pfosten! {S} hat Pech.', 'Latte! Der Ball von {S} knallt ans Gebälk!', 'Am Aluminium! {S} war so nah dran.'],
  block: ['Abschluss {S}, aber {B} wirft sich dazwischen.', '{S} zieht ab, geblockt von {B}.', 'Starker Block von {B} gegen {S}.'],
  corner: ['Ecke für {T}.', 'Eckball {T}, {S} tritt an.', '{T} bekommt eine Ecke.'],
  cross: ['Flanke {S}, {C} klärt per Kopf.', '{S} bringt den Ball in den Strafraum, {C} ist da.', 'Hereingabe von {S}, abgefangen.'],
  foul: ['Foul von {S} an {V}.', '{S} kommt zu spät gegen {V}, Freistoß.', 'Unfaires Einsteigen von {S}, der Pfiff kommt.', '{S} legt {V}, Freistoß.'],
  fk: ['Freistoß in aussichtsreicher Position. {S} legt sich den Ball zurecht.', 'Gefährlicher Freistoß, {S} steht bereit.'],
  pen: ['ELFMETER! {V} wird im Strafraum gelegt, der Schiedsrichter zeigt auf den Punkt!', 'Strafstoß für {T}! {V} wurde gefoult.', 'Pfiff! Elfmeter für {T}!'],
  pensave: ['GEHALTEN! {K} pariert den Elfmeter von {S}!', 'Elfmeter gehalten! {K} ahnt die Ecke gegen {S}.'],
  penmiss: ['{S} verschießt! Der Elfmeter geht am Tor vorbei!', 'Vergeben! {S} setzt den Strafstoß neben das Tor.'],
  off: ['Abseits! {S} stand zu weit vorne.', 'Die Fahne geht hoch, {S} im Abseits.', 'Abseitsstellung von {S}, Freistoß für {O}.'],
  yel: ['Gelbe Karte für {S}.', '{S} sieht Gelb.', 'Verwarnung: Gelb für {S}.'],
  gelbrot: ['Gelb-Rot! {S} muss runter!', 'Platzverweis! Zweite Gelbe für {S}, {T} nur noch zu zehnt.'],
  red: ['ROT! {S} fliegt vom Platz!', 'Glatt Rot für {S}! {T} muss in Unterzahl weitermachen.'],
  sub: ['Wechsel bei {T}: {IN} kommt für {OUT}.', '{T} wechselt: {OUT} geht, {IN} kommt.', 'Frische Kräfte bei {T}: {IN} ersetzt {OUT}.'],
  sub_inj: ['Verletzungsbedingter Wechsel bei {T}: {IN} kommt für {OUT}.'],
  inj: ['{S} bleibt liegen und muss behandelt werden.', 'Verletzungssorgen bei {T}: {S} humpelt.', '{S} hält sich das Bein, das sieht nicht gut aus.'],
  counter: ['{T} schaltet schnell um!', 'Konter {T}! {S} treibt den Ball nach vorne.', 'Ballgewinn und ab geht die Post, {T} kontert!'],
  gegenpress: ['Starkes Gegenpressing von {T}, {S} erobert den Ball sofort zurück.', '{T} jagt den Ball und holt ihn sich direkt wieder, stark von {S}.'],
};
const FLOW = {
  dom: ['{T} hat das Spiel im Griff und lässt den Ball laufen.', '{T} kontrolliert die Partie, {O} läuft hinterher.', 'Viel Ballbesitz für {T}, {O} steht tief und wartet.'],
  even: ['Ausgeglichene Phase, beide Teams neutralisieren sich im Mittelfeld.', 'Viel Kampf im Zentrum, wenig Torraumszenen.', 'Das Spiel plätschert gerade etwas vor sich hin.', 'Offener Schlagabtausch, beide Seiten suchen den Weg nach vorne.'],
  press: ['{T} presst früh und lässt {O} kaum Luft zum Atmen.', 'Hohes Pressing von {T}, {O} tut sich im Aufbau schwer.'],
  late: ['Die Schlussphase läuft, {T} wirft noch einmal alles nach vorne.', 'Noch wenige Minuten. {T} drängt, {O} verteidigt mit Mann und Maus.'],
};
function tickerLine(M, e) {
  const minute = minuteTxt(e.h, e.c);
  let key = e.t, extra = '', big = false, ic = '';
  switch (e.t) {
    case 'goal': big = true; ic = '⚽'; key = e.pen ? 'goal_pen' : e.fk ? 'goal_fk' : e.head ? 'goal_head' : e.oo ? 'goal_oo' : e.cnt ? 'goal_cnt' : e.d > 18 ? 'goal_far' : 'goal'; if (e.as && !e.pen && !e.fk) extra = tpick(TT.goal_as, e, 3); break;
    case 'save': ic = '🧤'; key = e.oo ? 'save_oo' : e.xg > 0.22 ? 'save_big' : e.head ? 'save_head' : 'save'; break;
    case 'miss': ic = '💨'; key = e.xg > 0.28 ? 'miss_big' : e.head ? 'miss_head' : e.d > 19 ? 'miss_far' : 'miss'; if (e.xg < 0.03 && hsh(e) % 3) return null; break;
    case 'post': ic = '🥅'; break; case 'block': ic = '🛡️'; if (hsh(e) % 2) return null; break;
    case 'corner': ic = '🚩'; if (hsh(e) % 3) return null; break; case 'cross': ic = '↗️'; if (hsh(e) % 4) return null; break;
    case 'foul': ic = '⚠️'; if (hsh(e) % 4) return null; break; case 'fk': ic = '🎯'; break;
    case 'pen': ic = '❗'; big = true; break; case 'pensave': ic = '🧤'; big = true; break; case 'penmiss': ic = '❌'; big = true; break;
    case 'off': ic = '🚩'; if (hsh(e) % 2) return null; break;
    case 'yel': ic = '🟨'; break; case 'gelbrot': ic = '🟨🟥'; big = true; break; case 'red': ic = '🟥'; big = true; break;
    case 'sub': ic = '🔄'; if (e.why === 'inj') key = 'sub_inj'; break; case 'inj': ic = '🚑'; break;
    case 'counter': ic = '⚡'; if (hsh(e) % 3) return null; break; case 'gegenpress': ic = '💪'; if (hsh(e) % 5) return null; break;
    case 'ko': case 'ko2': ic = '📣'; break; case 'ht': ic = '⏸'; big = true; break; case 'ft': ic = '🏁'; big = true; break;
    case 'flow': {
      ic = '🎙️'; const st = M.st; const tot = st.poss[0] + st.poss[1] || 1; const p0 = st.poss[0] / tot;
      const m = minuteOf(e.h, e.c); let arr, side = e.side;
      if (m > 80) { arr = FLOW.late; side = M.sc[0] < M.sc[1] ? 0 : M.sc[1] < M.sc[0] ? 1 : e.side; }
      else if (p0 > 0.6 || p0 < 0.4) { arr = FLOW.dom; side = p0 > 0.5 ? 0 : 1; }
      else if (M.T[e.side].ins.press > 68 && hsh(e) % 2) arr = FLOW.press; else arr = FLOW.even;
      return { min: minute, ic, txt: fill(tpick(arr, e), M, Object.assign({}, e, { side })), big: false, t: e.t, side: e.side };
    }
    default: return null;
  }
  const arr = TT[key] || TT[e.t]; if (!arr) return null;
  return { min: minute, ic, txt: fill(tpick(arr, e) + extra, M, e), big, t: e.t, side: e.side };
}
// Konferenz: kurze Radio-Meldungen von anderen Plätzen
const CONF = {
  goal: ['Tor in {CITY}! {S} trifft für {T}, {SC}.', 'Wir schalten nach {CITY}: TOR für {T}! {S}, {SC}.', 'Und in {CITY} klingelt es! {T} trifft durch {S}, {SC}.', 'Meldung aus {CITY}: {S} erzielt das {SC} für {T}!'],
  red: ['Platzverweis in {CITY}! {S} ({T}) muss runter.', 'Rote Karte in {CITY} für {S}, {T} jetzt in Unterzahl.'],
  pen: ['Elfmeter in {CITY} für {T}!', 'In {CITY} zeigt der Schiedsrichter auf den Punkt, Strafstoß für {T}!'],
  big: ['Riesenchance in {CITY}! {S} scheitert für {T}.', 'Fast das Tor in {CITY}: {S} trifft nur Aluminium!'],
  ht: ['Halbzeit in {CITY}: {HT} {SC} {AT}.'], ft: ['Abpfiff in {CITY}: {HT} {SC} {AT}.'],
};
function confLine(M, e, level) {
  let key = null;
  if (e.t === 'goal') key = 'goal'; else if ((e.t === 'red' || e.t === 'gelbrot') && level >= 2) key = 'red'; else if (e.t === 'pen' && level >= 2) key = 'pen';
  else if ((e.t === 'post' || (e.t === 'save' && e.xg > 0.3) || (e.t === 'miss' && e.xg > 0.35)) && level >= 3) key = 'big';
  else if ((e.t === 'ht' || e.t === 'ft') && level >= 4) key = e.t;
  if (!key) return null;
  const city = cityOf(M.h);
  const txt = fill(tpick(CONF[key], e, 5).replace(/\{CITY\}/g, city).replace(/\{HT\}/g, SHORTN(M.h)).replace(/\{AT\}/g, SHORTN(M.a)), M, e);
  return { min: minuteTxt(e.h, e.c), txt, goal: key === 'goal', t: e.t, M };
}
function cityOf(cid) {
  const c = G.clubs[cid]; if (!c) return '';
  const n = c.name.replace(/ I{2,3}$/, '');
  const special = { 'FC Bayern München': 'München', 'TSV 1860 München': 'Giesing', 'Borussia Dortmund': 'Dortmund', 'Bayer 04 Leverkusen': 'Leverkusen', 'RB Leipzig': 'Leipzig', 'TSG Hoffenheim': 'Sinsheim', 'Borussia Mönchengladbach': 'Mönchengladbach', 'SV Werder Bremen': 'Bremen', '1. FC Union Berlin': 'Köpenick', 'FC St. Pauli': 'am Millerntor', 'Hamburger SV': 'Hamburg', 'FC Schalke 04': 'Gelsenkirchen', 'SV Elversberg': 'Elversberg', '1. FC Heidenheim': 'Heidenheim', 'SpVgg Greuther Fürth': 'Fürth', 'SG Dynamo Dresden': 'Dresden', 'DSC Arminia Bielefeld': 'Bielefeld', 'F.C. Hansa Rostock': 'Rostock', 'Hertha BSC': 'Berlin', 'FC Viktoria Köln': 'Höhenberg', 'SC Fortuna Köln': 'Köln-Süd' };
  if (special[n]) return special[n];
  const words = n.replace(/^(1\.|FC|SV|SC|VfB|VfL|TSV|FSV|SSV|SpVgg|SG|TSG|KSV|BFC|VSG|FV|DJK|SGV|BSG|Rot-Weiss|Rot-Weiß|Kickers|Eintracht|Alemannia|Fortuna|Borussia|Preußen|Sportfreunde|Arminia|Hallescher|Chemnitzer)\s+/g, '').split(' ');
  return words.filter(w => !/^\d|^(04|05|07|08|09|96|98|1846|1860)$/.test(w)).slice(-1)[0] || n;
}
