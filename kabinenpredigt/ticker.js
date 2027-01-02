// Kabinenpredigt – Liveticker und Konferenz-Meldungen aus vielen Textbausteinen
'use strict';

function hsh(e, salt) { let h = (e.c * 31 + (e.p || 0) * 17 + (salt || 0) * 7 + e.t.length * 101 + e.h * 13) | 0; h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^ (h >>> 16)) >>> 0; }
const tpick = (arr, e, salt) => arr[hsh(e, salt) % arr.length];
const LN = id => { const p = G.players[id]; return p ? p.ln : 'Unbekannt'; };
const FN = id => { const p = G.players[id]; return p ? `${p.fn} ${p.ln}` : 'Unbekannt'; };
const CN = id => { const c = G.clubs[id]; return c ? c.name : ''; };
const SHORTN_X = { 'FC Bayern München': 'Bayern', 'Bayer 04 Leverkusen': 'Leverkusen', 'Borussia Mönchengladbach': 'Gladbach', 'Hertha BSC': 'Hertha', '1. FC Union Berlin': 'Union', 'FC St. Pauli': 'St. Pauli', 'TSV 1860 München': '1860 München', 'SpVgg Greuther Fürth': 'Fürth', 'SV Werder Bremen': 'Werder', 'SG Dynamo Dresden': 'Dresden', 'DSC Arminia Bielefeld': 'Bielefeld', 'F.C. Hansa Rostock': 'Rostock', 'Rot-Weiss Essen': 'RW Essen', 'Alemannia Aachen': 'Aachen', 'SC Preußen Münster': 'Preußen Münster', 'Fortuna Düsseldorf': 'Düsseldorf', 'Holstein Kiel': 'Kiel', 'Karlsruher SC': 'Karlsruhe', 'Eintracht Braunschweig': 'Braunschweig', 'SV Waldhof Mannheim': 'Waldhof', 'FC Viktoria Köln': 'Viktoria Köln', 'SC Fortuna Köln': 'Fortuna Köln', 'Paris Saint-Germain': 'Paris', 'Olympique de Marseille': 'Marseille', 'Olympique Lyonnais': 'Lyon', 'Brighton & Hove Albion': 'Brighton', 'Tottenham Hotspur': 'Tottenham', 'Atlético Madrid': 'Atlético', 'Real Madrid': 'Real Madrid', 'FC Barcelona': 'Barcelona' };
const SHORTN = id => { const c = G.clubs[id]; if (!c) return ''; if (SHORTN_X[c.name]) return SHORTN_X[c.name]; let n = c.name; for (let i = 0; i < 3; i++) { const m = n.replace(/^(1\. |FC |SV |VfB |VfL |SC |TSG |SG |SpVgg |DSC |F\.C\. |Borussia |Eintracht |RB |SSV |TSV |FSV |BSG |FV |KFC |SSVg |SpVg |AS |AC |OGC |RC |LOSC |AFC |US |UD |CD |CF |SL |FK |NK |GNK |HNK |SK |BK |IF |AIK |FCSB |AZ |RSC |KRC |KAA |SSC |GD |CS |FC\. )/, ''); if (m === n) break; n = m; } n = n.replace(/ (0\d|\d\d)$/, '').replace(/^\d\d /, '').replace(/^(\S+) (München|Berlin)$/, (m0, a, b) => a).trim(); return n || c.name; };
function fill(t, M, e) {
  const team = e.side === 0 ? M.h : M.a, opp = e.side === 0 ? M.a : M.h;
  // Vereinsname mitliefern, wenn der Satz sonst nur Spielernamen nennt
  const hasT = /\{T\}/.test(t), hasO = /\{O\}/.test(t); let fT = !hasT, fO = !hasO;
  M._nm = M._nm || {}; // wer wurde schon vorgestellt?
  const tag = (id, n, club, first) => { if (!n || !id) return n; const last = M._nm[id]; M._nm[id] = e.c; if (!first || (last != null && e.c - last < 1500)) return n; const sn = SHORTN(club); const k = hsh(e, id % 7) % 3;
    if (k === 1 && /[a-zäöü]$/.test(sn) && !/[sxzß]$/.test(sn)) return `${sn}s ${n}`; return `${n} (${sn})`; };
  const wT = (id, n) => { const r = tag(id, n, team, fT); if (fT && n) fT = false; return r; };
  const wO = (id, n) => { const r = tag(id, n, opp, fO); if (fO && n) fO = false; return r; };
  return t.replace(/\{S\}/g, () => wT(e.p, LN(e.p))).replace(/\{SF\}/g, () => wT(e.p, FN(e.p))).replace(/\{A\}/g, LN(e.as)).replace(/\{K\}/g, () => wO(e.k, LN(e.k))).replace(/\{B\}/g, () => wO(e.b, LN(e.b))).replace(/\{V\}/g, () => wO(e.v, LN(e.v)))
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
// ---------- Bausteine für mehrsätzige Meldungen ----------
const TB = {
  // Entstehung einer Szene
  via: {
    cross: ['{A} setzt sich auf der {LAT}en Seite durch und bringt eine scharfe Flanke in den Strafraum.', 'Flanke von {A} von {LATV}, der Ball senkt sich gefährlich in den Fünfer.', '{A} zieht auf {LATV} bis zur Grundlinie durch und flankt.', 'Hohe Hereingabe von {A} aus dem {LAT}en Halbfeld.', '{A} schlägt eine Bogenlampe von {LATV} an den langen Pfosten.', 'Flache Hereingabe von {A}, scharf in den Rücken der Abwehr.', '{P1} schickt {A} auf {LATV}, und der flankt direkt.'],
    through: ['{A} spielt einen herrlichen Steilpass in die Tiefe, {S} ist plötzlich durch.', 'Ein Pass von {A} hebelt die komplette Abwehrkette aus, {S} startet perfekt.', '{A} sieht die Lücke zwischen den Innenverteidigern und schickt {S} auf die Reise.', 'Langer Ball von {A} hinter die aufgerückte Kette, {S} ist auf und davon.'],
    counter: ['Blitzschneller Konter nach Ballgewinn: {P1} treibt den Ball durchs Mittelfeld und bedient {A}.', '{T} schaltet nach einem Ballgewinn sofort um, über {A} geht es in Windeseile nach vorne.', 'Konter wie aus dem Lehrbuch: Drei Stationen, und schon ist {T} vor dem Tor.'],
    combo: ['Schöne Kombination über {P1} und {A}, die {O}-Abwehr ist ausgespielt.', '{T} lässt den Ball laufen: {P1}, {A}, und dann geht es schnell.', 'Doppelpass zwischen {P1} und {A} am Strafraum, {S} kommt in Position.', 'Feines Kurzpassspiel von {T}, am Ende legt {A} für {S} auf.'],
    dribble: ['{S} nimmt Tempo auf und lässt im Dribbling zwei Gegenspieler stehen.', '{S} tankt sich mit einem starken Dribbling durch die halbe Abwehr.', '{S} zieht von {LATV} nach innen, sein Gegenspieler kommt nicht hinterher.'],
    long: ['Ein langer Ball von {A} landet bei {S}.', '{A} schlägt den Ball weit nach vorne, {S} behauptet ihn stark.'],
    pass: ['{A} legt in den Lauf von {S}.', '{S} wird von {A} angespielt und dreht sich um seinen Gegenspieler.', 'Nach einem Zuspiel von {A} kommt {S} zum Abschluss.', '{S} behauptet den Ball am Strafraum.'],
    corner: ['Ecke von {A} von der {LAT}en Seite.', 'Eckball {A}, der Ball kommt scharf an den ersten Pfosten.', 'Ecke von {A}, im Strafraum herrscht Gedränge.'],
    rebound: ['Der Ball springt zurück ins Feld.', 'Abpraller im Strafraum.'],
  },
  finGoal: {
    foot: ['{S} schiebt aus kurzer Distanz ins {ECKA} Eck ein.', '{S} bleibt cool und vollendet flach ins {ECKA} Eck, {K} ist chancenlos.', '{S} trifft mit einem platzierten Schuss, unhaltbar für {K}.', '{S} zieht ab, und der Ball schlägt im {ECKD} Eck ein.'],
    head: ['{S} steigt am höchsten und köpft wuchtig ein.', '{S} ist mit dem Kopf zur Stelle und nickt ins {ECKA} Eck.', 'Am langen Pfosten wartet {S} und köpft aus wenigen Metern ein.'],
    far: ['{S} fasst sich aus gut {D} Metern ein Herz, der Ball schlägt im {ECKD} Winkel ein!', 'Aus {D} Metern zieht {S} ab, {K} fliegt vergeblich.', 'Sonntagsschuss von {S} aus {D} Metern, ein Traumtor!'],
    oo: ['{S} läuft allein auf {K} zu und schiebt eiskalt ein.', '{S} umkurvt {K} und schiebt ins leere Tor.', '{S} bleibt im Eins-gegen-eins ruhig und lupft den Ball über {K}.'],
    pen: ['{S} läuft an und verwandelt sicher ins {ECKA} Eck, {K} springt in die falsche Ecke.', '{S} tritt an und hämmert den Elfmeter unter die Latte.', '{S} verlädt {K} und schiebt locker ein.'],
    fk: ['Freistoß {S} aus {D} Metern, über die Mauer und ins {ECKA} Eck!', '{S} zirkelt den Freistoß aus {D} Metern um die Mauer in den Winkel.'],
    rebound: ['{S} staubt ab.', '{S} reagiert am schnellsten und drückt den Ball über die Linie.', 'Der Abpraller landet vor den Füßen von {S}, der Nachschuss sitzt.'],
    lupfer: ['{K} kommt heraus, doch {S} lupft den Ball ganz gefühlvoll über ihn hinweg ins Tor.', 'Was für eine Frechheit: {S} sieht {K} vor dem Kasten und chippt den Ball über ihn.'],
    volley: ['{S} nimmt den Ball direkt aus der Luft, Volleyschuss, und der sitzt!', 'Ohne den Ball aufkommen zu lassen, jagt {S} ihn volley ins {ECKA} Eck.'],
    schlenzer: ['{S} legt sich den Ball zurecht und schlenzt ihn mit der Innenseite ins lange Eck!', 'Ein Schlenzer wie gemalt: {S} dreht den Ball um {K} herum in den {ECKD} Winkel.'],
    spitz: ['{S} spitzelt den Ball mit der Pike an {K} vorbei, eng bedrängt, aber drin!', 'Mit der Fußspitze! {S} kommt gerade noch vor dem Verteidiger an den Ball und stochert ihn ins Netz.'],
  },
  finSave: {
    std: ['{S} zieht aus {D} Metern ab, aber {K} ist zur Stelle.', '{S} kommt zum Abschluss, {K} hält sicher.', 'Der Schuss von {S} ist zu zentral, {K} fängt den Ball.'],
    big: ['{S} scheint schon zu jubeln, doch {K} reißt die Arme hoch und pariert glänzend!', 'Riesenchance für {S}, aber {K} kratzt den Ball mit einer Wahnsinnsparade aus dem {ECKD} Eck!', '{K} wirft sich in den Schuss von {S} und verhindert den sicher geglaubten Treffer.'],
    head: ['{S} kommt per Kopf zum Abschluss, {K} taucht ab und hält.', 'Kopfball {S}, doch {K} ist auf dem Posten.'],
    oo: ['{S} läuft allein auf {K} zu, doch der Keeper bleibt lange stehen und gewinnt das Duell.', 'Eins gegen eins: {K} macht sich breit und lenkt den Schuss von {S} zur Ecke.', '{K} kommt heraus, verkürzt den Winkel, und {S} schießt ihn an.'],
    volley: ['{S} nimmt den Ball volley, {K} ist aber unten und hält.', 'Direktabnahme {S}, wuchtig, doch genau auf {K}.'],
    schlenzer: ['{S} versucht es mit dem Schlenzer ins lange Eck, {K} streckt sich und ist dran.', 'Schöner Schlenzer von {S}, aber {K} fliegt und lenkt ihn um den Pfosten.'],
    lupfer: ['{S} probiert den Lupfer, doch {K} reagiert und fängt den Ball unter der Latte.'],
  },
  finPost: ['{S} zieht ab, und der Ball klatscht an den Pfosten!', '{S} trifft nur die Latte!', 'Aluminium! {S} hat {K} schon überwunden, doch der Pfosten rettet.', '{S} köpft an die Latte, Riesenpech!'],
  finMiss: {
    std: ['{S} zieht ab, der Ball streicht knapp am {ECKD} Pfosten vorbei.', 'Der Abschluss von {S} geht deutlich über das Tor.', '{S} verzieht, Abstoß.'],
    big: ['{S} muss den machen, setzt den Ball aber aus wenigen Metern neben das Tor!', 'Unfassbar! {S} vergibt frei vor {K}.', 'Die Riesenchance! {S} trifft den Ball nicht richtig, das hätte das Tor sein müssen.'],
    head: ['{S} kommt mit dem Kopf an den Ball, verfehlt das Tor aber knapp.', 'Kopfball {S}, knapp drüber.'],
    far: ['{S} versucht es aus {D} Metern, weit drüber.', 'Fernschuss {S}, ohne Gefahr am Tor vorbei.'],
    volley: ['{S} will es volley, trifft den Ball aber nicht sauber, weit drüber.', 'Direktabnahme {S}, der Ball segelt in den Oberrang.'],
    schlenzer: ['{S} zirkelt den Ball Richtung langes Eck, knapp vorbei.', 'Der Schlenzer von {S} dreht sich nicht genug, vorbei.'],
    lupfer: ['{S} versucht den Lupfer über {K}, zu hoch angesetzt, über das Tor.'],
    spitz: ['{S} stochert mit der Fußspitze, der Ball kullert am Tor vorbei.'],
  },
  react: {
    first: ['Die Führung für {T}!', '{T} geht in Führung!'],
    eq: ['Der Ausgleich!', 'Alles wieder offen!', '{T} kommt zurück!'],
    lead2: ['{T} legt nach!', 'Der Doppelschlag!', '{T} baut die Führung aus.'],
    late: ['Was für ein später Treffer!', 'Das könnte die Entscheidung sein!', 'In der Schlussphase, wie bitter für {O}!'],
    back: ['Der Anschlusstreffer, {T} ist wieder dran!', 'Nur noch ein Tor Rückstand für {T}.'],
    turn: ['{T} hat das Spiel gedreht!'],
    rout: ['Das ist ein Klassenunterschied heute.', '{O} bricht hier komplett ein.'],
  },
  card: {
    foul: ['Gelb für {S}: Er kommt {ZONE} zu spät gegen {V} und trifft ihn am Knöchel.', 'Gelbe Karte für {S} nach einem harten Einsteigen gegen {V} {ZONE}.', '{S} sieht Gelb, er hatte {V} {ZONE} von hinten umgestoßen.'],
    tac: ['Gelb für {S}, der {V} am Trikot festhält und so einen gefährlichen Konter unterbindet. Taktisches Foul.', '{S} holt {V} {ZONE} von den Beinen, um den Gegenstoß zu stoppen. Dafür gibt es Gelb.'],
  },
  subWhy: {
    krampf: ['{OUT} kann mit Krämpfen nicht weitermachen.', 'Die Waden machen zu, {OUT} muss runter.', 'Nach der Krampfpause ist für {OUT} Schluss.'],
    muede: ['{OUT} wirkte zuletzt platt.', 'Für {OUT} ist der Tank leer.'],
    schonen: ['Das Spiel ist gelaufen – {OUT} wird für die nächsten Aufgaben geschont.', 'Der Trainer nimmt {OUT} raus und schont seinen Leistungsträger.'],
    zeit: ['Ein Wechsel, der vor allem Zeit von der Uhr nimmt.', '{OUT} lässt sich beim Verlassen des Platzes viel Zeit.'],
    gelb: ['{OUT} war bereits verwarnt, der Trainer geht kein Risiko ein.', 'Vorsichtsmaßnahme: {OUT} hatte schon Gelb gesehen.'],
    offensiv: ['{T} braucht ein Tor und bringt mit {IN} mehr Offensivkraft.', 'Mit {IN} soll mehr Zug zum Tor kommen.'],
    sichern: ['{T} will den Vorsprung über die Zeit bringen.', 'Mit {IN} kommt Stabilität für die Schlussphase.'],
    taktisch: ['Taktischer Wechsel, {IN} soll für frischen Wind sorgen.', '{IN} bringt neue Energie ins Spiel.'],
    inj: ['{OUT} kann nach seiner Verletzung nicht weitermachen.', 'Für {OUT} geht es nach dem Zusammenprall nicht weiter.'],
  },
};
function tsub(t, M, e) {
  const team = e.side === 0 ? M.h : M.a, opp = e.side === 0 ? M.a : M.h;
  const lat = e.lat || 'zentral';
  return fill(t.replace(/\{LAT\}/g, lat === 'zentral' ? 'link' : lat.replace(/s$/, '')).replace(/\{LATV\}/g, lat === 'links' ? 'links' : lat === 'rechts' ? 'rechts' : 'zentral')
    .replace(/\{P1\}/g, LN(p1Of(e) || e.as)).replace(/\{D\}/g, String(e.d || 16)).replace(/\{ECKA\}/g, e.ecke || 'linke').replace(/\{ECKD\}/g, (e.ecke || 'linke') + 'n')
    .replace(/\{ZONE\}/g, e.zone || 'im Mittelfeld'), M, e);
}
function scoreState(M, e) {
  const sc = e.sc || M.sc; const me = sc[e.side], ot = sc[1 - e.side]; const m = minuteOf(e.h, e.c);
  if (me - ot >= 3) return 'rout';
  if (me === 1 && ot === 0) return m > 80 ? 'late' : 'first';
  if (me === ot) return 'eq';
  if (me - ot === 1 && ot > 0 && me - 1 === ot) return m > 80 ? 'late' : (M.ev.some(x => x.t === 'goal' && x.side !== e.side && x.c < e.c) ? 'turn' : 'lead2');
  if (me - ot === 2) return 'lead2';
  if (me < ot) return 'back';
  return 'lead2';
}
const p1Of = e => { const pr = (e.prev || []).filter(id => id !== e.as && id !== e.p); return pr.length ? pr[pr.length - 1] : null; };
/* Fehlschuss: der Text passt zum Bild – drüber oder vorbei */
function ovArr(arr, e) { if (e.ov == null) return arr; const over = /drüber|über das Tor|über die Latte|Oberrang|zu hoch/, side = /vorbei|neben|Pfosten/; const a = arr.filter(t => e.ov ? !side.test(t) : !over.test(t)); if (a.length) return a; return e.ov ? ['{S} schießt über das Tor.', 'Der Ball von {S} fliegt über die Latte.'] : ['{S} schießt am Tor vorbei.', 'Der Ball von {S} geht am {ECKD} Pfosten vorbei.']; }
function chanceText(M, e, kind) {
  const via = e.via || 'pass';
  let pre = '';
  if (via !== 'pen' && via !== 'fk') { let arr = TB.via[via === 'long' && !e.as ? 'pass' : via] || TB.via.pass; if (!p1Of(e)) { const a2 = arr.filter(t => !t.includes('{P1}')); if (a2.length) arr = a2; } if (!e.as || !G.players[e.as]) arr = arr.filter(t => !t.includes('{A}')); /* ohne Vorlagengeber keine Sätze mit Vorlagengeber */ if (arr.length && (e.as || via === 'dribble' || via === 'counter' || via === 'rebound')) pre = tsub(tkUse(M, arr, e, 11), M, e); }
  let fin;
  const sk = e.sk && !e.head ? e.sk : '';
  if (kind === 'goal') { const k = via === 'pen' ? 'pen' : via === 'fk' ? 'fk' : via === 'rebound' ? 'rebound' : e.head ? 'head' : TB.finGoal[sk] ? sk : e.oo ? 'oo' : e.d > 18 ? 'far' : 'foot'; fin = e.due === 'bein' ? tsub(tpick(['Durch die Beine! {S} wartet, bis der Torwart in den Block geht, und schiebt ihm den Ball eiskalt hindurch.', '{S} gewinnt das Nervenduell und tunnelt den Torwart.', 'Der Torwart macht sich groß, {S} sieht die Lücke zwischen den Beinen und trifft.'], e), M, e) : e.due === 'vorbei' && e.oo && hsh(e) % 2 ? tsub(tpick(['Der Torwart geht in den Block, {S} hat darauf gewartet und schiebt am gestreckten Bein vorbei.', '{S} guckt den Torwart aus und trifft eiskalt an ihm vorbei.'], e), M, e) : tsub(tkUse(M, TB.finGoal[k], e, 13), M, e); }
  else if (kind === 'save') { const k = e.head ? 'head' : TB.finSave[sk] && hsh(e) % 3 ? sk : e.oo ? 'oo' : e.xg > 0.22 ? 'big' : 'std'; fin = tsub(tkUse(M, TB.finSave[k], e, 13), M, e); }
  else if (kind === 'post') fin = tsub(tkUse(M, TB.finPost.filter(t => e.head || !/köpf|Kopfball/.test(t)), e, 13), M, e);
  else { const k = e.xg > 0.28 ? 'big' : e.head ? 'head' : TB.finMiss[sk] && hsh(e) % 2 ? sk : e.d > 19 ? 'far' : 'std'; fin = tsub(tkUse(M, ovArr(TB.finMiss[k], e), e, 13), M, e); }
  return (pre ? pre + ' ' : '') + fin;
}
// ---------- Ticker 2.0: das Spielgeschehen in Worten (sachlich, abwechslungsreich, ohne Wiederholungen) ----------
function tkUse(M, arr, e, salt) {
  M._tu = M._tu || new Set(); const fresh = arr.filter(t => !M._tu.has(t)); const pool = fresh.length ? fresh : arr;
  const t = pool[hsh(e, salt) % pool.length]; M._tu.add(t); if (M._tu.size > 500) M._tu.clear(); return t;
}
const tkN = n => ['kein', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'][n] || String(n);
const tkZone = (y, u) => (u != null && (u < 14 || u > 86) ? 'an der Seitenlinie ' : '') + (y > 78 ? 'kurz vor dem Strafraum' : y > 62 ? 'im letzten Drittel' : y > 40 ? 'im Mittelfeld' : y > 25 ? 'in der eigenen Hälfte' : 'tief in der eigenen Hälfte');
function tkFill(t, M, e, x) {
  const tn = s => SHORTN(s === 0 ? M.h : M.a);
  return t.replace(/\{A\}/g, tn(x.a)).replace(/\{B\}/g, tn(1 - x.a)).replace(/\{H\}/g, tn(0)).replace(/\{G\}/g, tn(1)).replace(/\{N\}/g, x.n != null ? x.n : '').replace(/\{NW\}/g, x.n != null ? tkN(x.n) : '')
    .replace(/\{P\}/g, x.p != null ? x.p : '').replace(/\{Q\}/g, x.q != null ? x.q : '').replace(/\{X\}/g, x.x ? LN(x.x) : '').replace(/\{XF\}/g, x.x ? FN(x.x) : '').replace(/\{M\}/g, x.m != null ? x.m : '').replace(/\{Z\}/g, x.z || '').replace(/\{SC\}/g, x.sc || '');
}
const TK2 = {
  neutral: ['Beide Teams neutralisieren sich im Mittelfeld, Torszenen sind Mangelware.', 'Viel Taktik, wenig Strafraum: Die Partie spielt sich überwiegend zwischen den beiden Sechzehnern ab.', 'Es ist ein Abtasten. Keine Mannschaft will den ersten Fehler machen.', 'Die Abwehrreihen stehen sicher, beide Teams finden kaum Lücken.', 'Ein zähes Ringen im Mittelfeld. Die Zweikämpfe bestimmen das Bild, nicht die Torchancen.', 'Wenig Tempo in dieser Phase. {H} und {G} schieben sich den Ball zu, ohne gefährlich zu werden.', 'Die Partie plätschert etwas dahin. Beide Teams verteidigen konzentriert.', 'Ausgeglichene Minuten, in denen sich kein Team ein Übergewicht erarbeiten kann.', 'Ein Spiel der kleinen Räume: Jeder Ballgewinn wird sofort wieder hergegeben.', 'Die Zuschauer warten auf den nächsten Höhepunkt – auf dem Rasen neutralisieren sich die Teams.'],
  lastpass: ['{A} kommt immer wieder ins letzte Drittel, aber der letzte Pass ist zu ungenau.', '{A} hat mehr vom Spiel und taucht {NW}-mal im letzten Drittel auf – zwingend wird es nicht.', '{A} drückt, findet aber keine Lücke. Vor dem Strafraum fehlt die Präzision.', '{A} kontrolliert die Partie, doch im letzten Drittel geht zu oft der Ball verloren.', 'Viel Ballbesitz für {A}, aber kaum Durchschlagskraft. {B} verteidigt den Strafraum aufmerksam.', '{A} spielt sich bis an den Sechzehner, dann ist meist Endstation. {B} steht kompakt.', 'Es fehlt der letzte Funke bei {A}: Die Angriffe versanden immer wieder kurz vor dem Strafraum.'],
  pressure: ['{A} macht jetzt richtig Druck: {NW} Abschlüsse in den letzten Minuten.', '{A} drängt auf das nächste Tor, {B} kommt kaum noch aus der eigenen Hälfte.', 'Eine starke Phase von {A}. {B} wankt, aber noch steht die Defensive.', '{A} ist am Drücker, Abschluss um Abschluss – {B} muss sich strecken.', 'Es läuft in Richtung Tor von {B}: {A} kombiniert sich immer wieder bis in den Strafraum.'],
  hochrunter: ['Es geht hoch und runter, allerdings ohne nennenswerte Chancen.', 'Viel Hektik, viele Ballverluste: Die Partie wogt hin und her.', 'Offener Schlagabtausch, aber die letzten Pässe kommen auf beiden Seiten nicht an.', 'Ein unruhiges Spiel – kaum hat eine Mannschaft den Ball, ist er auch schon wieder weg.', 'Ballgewinn, Ballverlust, Ballgewinn: Beide Teams schenken sich nichts, Chancen bleiben aber aus.'],
  block: ['{B} hat sich tief zurückgezogen, alle elf Spieler stehen hinter dem Ball. {A} läuft sich an der Strafraumgrenze fest.', '{A} schnürt {B} in der eigenen Hälfte ein und lässt den Ball um den Strafraum laufen.', 'Einbahnstraßenfußball: {B} verteidigt mit Mann und Maus, {A} sucht geduldig die Lücke.', '{B} steht im tiefen Block, {A} baut sein Netz auf und erobert jeden zweiten Ball.', 'Belagerung des Strafraums von {B}. {A} verlagert immer wieder, um den Abwehrblock zu verschieben.'],
  pressing: ['{A} läuft früh an und erobert den Ball immer wieder in der gegnerischen Hälfte.', '{B} bekommt im Aufbau keine Ruhe, {A} presst aggressiv und sofort nach Ballverlust.', 'Das Pressing von {A} greift: {NW} Ballgewinne weit in der gegnerischen Hälfte zuletzt.', '{A} stellt die Passwege zu, {B} muss immer öfter lang schlagen.'],
  fluegel: ['{A} versucht es vor allem über die Flügel – {NW} Flanken in den letzten Minuten.', 'Flanke um Flanke von {A}, doch im Zentrum ist {B} meist zuerst am Ball.', '{A} sucht den Weg über außen, die Hereingaben finden aber selten einen Abnehmer.', 'Die Außen von {A} sind ständig unterwegs, {B} verteidigt die Flanken aufmerksam.'],
  ruppig: ['Die Partie wird ruppiger: {NW} Fouls in den letzten Minuten, der Schiedsrichter hat alle Hände voll zu tun.', 'Viele Unterbrechungen, wenig Spielfluss. Es wird giftig auf dem Rasen.', 'Der Ton wird rauer. Beide Teams gehen jetzt mit großer Härte in die Zweikämpfe.'],
  control: ['{A} hat den Ball, {B} lässt kommen. In den letzten Minuten {P} Prozent Ballbesitz für {A}.', '{A} kontrolliert das Geschehen und lässt den Ball sicher durch die eigenen Reihen laufen.', 'Geduldiger Spielaufbau von {A}, {B} stellt die Räume zu und wartet ab.', '{A} hat die Spielkontrolle übernommen, gefährlich wird es aber selten.', '{B} kommt kaum an den Ball, {A} zirkuliert ihn in aller Ruhe.'],
  counter: ['{B} überlässt {A} den Ball und lauert auf Konter.', 'Wenig Ballbesitz für {B}, aber nach Ballgewinnen geht es schnell nach vorne.'],
  balanced: ['Die Partie ist ausgeglichen. Beide Teams haben ihre Momente, ohne sich entscheidend durchzusetzen.', 'Ein offenes Spiel, in dem {H} und {G} abwechselnd nach vorne kommen.', 'Ausgeglichene Spielanteile, beide Teams kommen gelegentlich vor das Tor.', 'Hin und her, aber mit Struktur: Beide Mannschaften suchen den kontrollierten Weg nach vorne.'],
  cur: {
    aufbau: ['{A} baut gerade über die Innenverteidiger auf.', 'Im Moment hat {A} den Ball tief in der eigenen Hälfte, {XF} sucht eine Anspielstation.', '{X} lässt den Ball in der Abwehr zirkulieren, {B} läuft an.'],
    mitte: ['{X} treibt den Ball durchs Mittelfeld.', '{A} hat den Ball im Mittelfeld, {X} schaut sich um.', 'Gerade versucht es {A} über {X} im Zentrum.'],
    vorne: ['Gerade ist {A} wieder im letzten Drittel, {X} am Ball.', '{X} hat den Ball am Strafraum von {B} – mal sehen, was daraus wird.', '{A} ist in der gegnerischen Hälfte, {X} sucht die Lücke.'],
    dead: { ti: ['Gerade gibt es Einwurf für {A}.'], gk: ['Im Moment Abstoß für {A}.'], fk: ['Freistoß für {A}, der Ball liegt {Z}.'], corner: ['Gleich gibt es Ecke für {A}.'], ko: ['Anstoß für {A}.'] },
  },
  stats: [
    'Ballbesitz: {H} {P} %, {G} {Q} %.', 'Die Statistik: Torschüsse {M}.', 'Ecken: {M}.', 'Passquote: {H} {P} %, {G} {Q} %.', 'Expected Goals bislang: {M}.', 'Fouls: {M}.', 'Abseits: {M}.', 'Schüsse aufs Tor: {M}.'],
  top: ['Auffälligster Spieler bisher: {XF}{Z}.', 'Bislang überzeugt vor allem {XF}{Z}.', '{XF} ist der Aktivposten seines Teams{Z}.'],
  late: { lead: ['Noch {M} – {A} verwaltet den Vorsprung.', 'Die Uhr tickt für {A}. {B} rennt gegen die Niederlage an.', 'Die Schlussphase läuft. {B} braucht dringend ein Tor.'], draw: ['Noch {M}, es steht unentschieden. Wer geht noch das Risiko?', 'Die letzten Minuten laufen. Ein Tor würde hier wohl die Entscheidung bringen.'] },
  half: ['Die Halbzeit naht.', 'Noch wenige Minuten bis zur Pause.'],
};
function pulseText(M, e) {
  const w = e.w; const tot = (w.po[0] + w.po[1]) || 1; const pw = w.po[0] / tot; const dom = pw > 0.6 ? 0 : pw < 0.4 ? 1 : -1;
  const shS = w.sh[0] + w.sh[1], eS = w.e[0] + w.e[1], toS = w.to[0] + w.to[1], foS = w.fo[0] + w.fo[1];
  const mn = minuteOf(e.h, e.c); const x = { a: dom >= 0 ? dom : e.side };
  let key;
  const a = x.a;
  if (dom >= 0 && e.low && e.low[a] && w.dv[1 - a] < 30) key = 'block';
  else if (dom >= 0 && w.sh[a] >= 2) { key = 'pressure'; x.n = w.sh[a]; }
  else if (dom >= 0 && w.e[a] >= 3 && w.sh[a] === 0) { key = 'lastpass'; x.n = w.e[a]; }
  else if (toS >= 12 && shS <= 1 && eS >= 3) key = 'hochrunter';
  else if (w.hi[0] >= 3 || w.hi[1] >= 3) { x.a = w.hi[0] >= w.hi[1] ? 0 : 1; key = 'pressing'; x.n = w.hi[x.a]; }
  else if (w.cr[0] >= 3 || w.cr[1] >= 3) { x.a = w.cr[0] >= w.cr[1] ? 0 : 1; key = 'fluegel'; x.n = w.cr[x.a]; }
  else if (foS >= 5) { key = 'ruppig'; x.n = foS; }
  else if (dom >= 0 && eS <= 2) { key = w.e[1 - a] >= 1 ? 'counter' : 'control'; x.p = Math.round((a === 0 ? pw : 1 - pw) * 100); }
  else if (shS === 0 && eS <= 2) key = 'neutral';
  else key = 'balanced';
  const parts = [tkFill(tkUse(M, TK2[key], e, 1), M, e, x)];
  const r = hsh(e, 5) % 6; const st = e.st;
  // Zusatz: aktuelle Lage, Statistik, Spieler, Zeit/Spielstand
  const sc = e.sc || M.sc; const d = sc[0] - sc[1];
  if (mn >= 76 && mn <= 90 && (r % 2 === 0 || mn >= 85)) { const lead = d === 0 ? null : d > 0 ? 0 : 1; parts.push(tkFill(tkUse(M, lead == null ? TK2.late.draw : TK2.late.lead, e, 7), M, e, { a: lead == null ? 0 : lead, m: Math.max(1, 90 - mn) === 1 ? 'eine Minute' : Math.max(1, 90 - mn) + ' Minuten' })); }
  else if (mn >= 41 && mn <= 45 && r < 2) parts.push(tkUse(M, TK2.half, e, 8));
  if (parts.length > 1) return parts.join(' ');
  const quiet = e.c - (M._ll || -999) > 110;
  if (r === 0 || r === 3 || quiet) { // Statistik (gerade in ruhigen Phasen)
    const k = hsh(e, 9) % 8; const pp = st.poss[0] + st.poss[1] || 1; let t = TK2.stats[k], y = {};
    if (k === 0) y = { p: Math.round(st.poss[0] / pp * 100), q: 100 - Math.round(st.poss[0] / pp * 100) };
    else if (k === 3) y = { p: Math.round(st.po[0] / Math.max(1, st.pa[0]) * 100), q: Math.round(st.po[1] / Math.max(1, st.pa[1]) * 100) };
    else { const arr = [null, st.sh, st.ec, null, st.xg, st.fo, st.off, st.sot][k]; y = { m: `${arr[0]}:${arr[1]}`.replace(/\./g, ',') }; }
    parts.push(tkFill(t, M, e, y));
  } else if (r === 1 && e.top && mn > 15) {
    const tp = e.top; const z = tp.g ? `, schon mit ${tp.g === 1 ? 'einem Tor' : tkN(tp.g) + ' Toren'}` : tp.sh >= 3 ? ` mit ${tkN(tp.sh)} Torschüssen` : tp.kp >= 2 ? ` mit ${tkN(tp.kp)} Torschussvorlagen` : '';
    parts.push(tkFill(tkUse(M, TK2.top, e, 10), M, e, { x: tp.p, z }));
  } else if (r === 2 || r === 4) { // wo ist der Ball gerade?
    const c = e.cur; if (c.dead && TK2.cur.dead[c.dead]) parts.push(tkFill(tkUse(M, TK2.cur.dead[c.dead], e, 11), M, e, { a: e.side, z: tkZone(c.v / 1.05, c.u / 0.68) }));
    else if (c.car) parts.push(tkFill(tkUse(M, c.v < 35 ? TK2.cur.aufbau : c.v < 68 ? TK2.cur.mitte : TK2.cur.vorne, e, 12), M, e, { a: e.side, x: c.car }));
  }
  return parts.join(' ');
}
const TK2S = {
  lp: { th: ['{S} steckt durch auf {R} – doch der Pass ist einen Tick zu lang, {O} ist dazwischen.', 'Steilpass von {S} in die Spitze, {O} ahnt es und fängt ab.', '{S} sieht den Lauf von {R}, aber {O} grätscht den Ball weg.', 'Gute Idee von {S}, der Ball in die Tiefe kommt aber nicht an – {O} klärt.'],
    sh: ['{S} will {R} im Strafraum bedienen, {O} ist mit dem Fuß dazwischen.', 'Querpass von {S} vor das Tor, {O} klärt vor {R}.', '{T} kombiniert sich an den Strafraum, das Zuspiel von {S} wird von {O} abgefangen.', 'Da fehlte nicht viel: {S} sucht {R}, doch {O} passt auf.'] },
  drib: ['{S} lässt {O} mit einer Körpertäuschung stehen und zieht ins Zentrum.', 'Starkes Dribbling von {S}, der an {O} vorbeigeht – {T} wird gefährlich.', '{S} setzt sich im Eins-gegen-eins gegen {O} durch und dringt in den Strafraum ein.', '{S} tankt sich an {O} vorbei, die Abwehr von {O_T} muss sich neu sortieren.'],
  combo: ['Schöne Ballstafette von {T}: {N} Pässe in Folge, am Ende kommt {S} ins letzte Drittel.', '{T} lässt den Ball laufen – über {C1} und {C2} geht es bis an den Strafraum.', 'Sehenswerte Kombination: {N} Stationen, dann ist {T} vor dem Tor angekommen.', '{T} spielt sich mit direkten Pässen durch die Reihen, {S} hat den Ball am Strafraum.'],
  switch: ['Seitenwechsel: {S} verlagert mit einem langen Ball auf {R}, der viel Platz hat.', '{S} schlägt den Ball diagonal auf die andere Seite, {R} nimmt ihn sauber an.', 'Gute Spielverlagerung von {S} auf {R} – {O_T} muss weit verschieben.'],
  hd: ['{S} gewinnt das Kopfballduell gegen {O} und klärt den langen Ball.', 'Lange Bälle auf {O} bringen nichts: {S} ist in der Luft zur Stelle.', 'Kopfballduell im Mittelfeld, {S} setzt sich gegen {O} durch.'],
  cstop: ['Konter {T} – doch {O} läuft den Ball ab.', '{T} schaltet schnell um, aber {O} ist rechtzeitig zurück und unterbindet den Gegenstoß.', 'Der Konter von {T} versandet, {O} erobert den Ball.'],
};
function sceneText(M, e) {
  const team = e.side === 0 ? M.h : M.a, opp = e.side === 0 ? M.a : M.h;
  let arr = e.k === 'lp' ? TK2S.lp[e.th ? 'th' : 'sh'] : TK2S[e.k]; if (!arr) return null;
  const ids = [...new Set(e.ids || [])].filter(id => id !== e.p); if (e.k === 'combo' && ids.length < 2) arr = arr.filter(t => !t.includes('{C1}'));
  const same = e.r && LN(e.p) === LN(e.r); const nS = same ? FN(e.p) : LN(e.p), nR = e.r ? (same ? FN(e.r) : LN(e.r)) : 'den Mitspieler';
  return tkUse(M, arr, e, 3).replace(/\{S\}/g, nS).replace(/\{R\}/g, nR).replace(/\{O_T\}/g, SHORTN(opp)).replace(/\{O\}/g, e.o ? LN(e.o) : SHORTN(opp))
    .replace(/\{T\}/g, SHORTN(team)).replace(/\{N\}/g, tkN(e.n || 0)).replace(/\{C1\}/g, LN(ids[0])).replace(/\{C2\}/g, LN(ids[1] || ids[0]));
}
const TK2F = {
  tac: ['Taktisches Foul von {S} an {V} {Z} – der Konter ist gestoppt.', '{S} zieht {V} zurück, um den Gegenstoß zu unterbinden {Z}.', 'Clever, aber unfair: {S} hält {V} {Z} fest, bevor es gefährlich wird.'],
  hinten: ['{S} kommt von hinten gegen {V}, Freistoß {O} {Z}.', 'Von hinten in die Beine: {S} trifft {V} {Z}.', '{S} rauscht {V} in die Hacken, der Pfiff kommt sofort.'],
  hart: ['Harte Grätsche von {S} gegen {V} {Z}.', '{S} geht mit großer Wucht gegen {V} in den Zweikampf, Foul.', 'Da hat {S} ordentlich zugelangt, {V} bleibt kurz liegen.'],
  std: ['{S} hält {V} {Z} am Trikot fest, Freistoß.', '{S} kommt gegen {V} einen Schritt zu spät.', '{S} stellt {V} {Z} das Bein.', 'Rempler von {S} gegen {V}, der Schiedsrichter pfeift.', '{S} trifft {V} am Knöchel, Foul {Z}.', 'Foul von {S} an {V} {Z}.', 'Stoßen im Zweikampf: {S} bringt {V} aus dem Gleichgewicht.'],
  tk: [' {TK} führt den Freistoß aus.', ' Den Freistoß tritt {TK}.', ' {TK} legt sich den Ball zurecht.'],
  tkD: [' Gefährliche Position – {TK} legt sich den Ball zurecht.', ' Aus dieser Entfernung wird es brenzlig, {TK} steht bereit.'],
};
function foulText(M, e) {
  const yv = e.y != null ? e.y : 50; // aus Sicht des gefoulten Teams
  const z = tkZone(yv, e.u != null ? e.u : null);
  let t = tkUse(M, TK2F[e.fk || (e.tac ? 'tac' : 'std')] || TK2F.std, e, 2).replace(/\{Z\}/g, z);
  if (e.tk) t += tkUse(M, yv > 72 ? TK2F.tkD : TK2F.tk, e, 4).replace(/\{TK\}/g, LN(e.tk));
  return t;
}
function tickerLine(M, e) {
  const minute = e.t === 'pso' || e.t === 'psoEnd' ? 'i.E.' : minuteTxt(e.h, e.c);
  const cap = t => t.replace(/(^|[.!?]\s+)([a-zäöü])/g, (m0, a, b) => a + b.toUpperCase());
  const out = (ic, txt, big) => { if (big || e.t === 'save' || e.t === 'miss') M._big = e.c; M._ll = e.c; return { min: minute, ic, txt: cap(txt), big: !!big, t: e.t, side: e.side }; };
  const T = SHORTN(e.side === 0 ? M.h : M.a);
  switch (e.t) {
    case 'goal': {
      const lead = e.pen ? `TOR für ${T}, ${e.sc[0]}:${e.sc[1]} durch ${FN(e.p)} vom Punkt.` : `TOR für ${T}, ${e.sc[0]}:${e.sc[1]} durch ${FN(e.p)}!`;
      const react = tsub(tpick(TB.react[scoreState(M, e)], e, 17), M, e);
      if (e.via === 'eckdir') return out('⚽', `${lead} ${tsub(tpick(['Direkt verwandelte Ecke! {S} zieht den Ball scharf aufs Tor, und er fällt hinter dem Torwart ins lange Eck.', 'Die Ecke geht direkt rein! Alle springen am Ball vorbei, der Torwart streckt sich vergeblich.', 'Unglaublich, {S} dreht den Eckball ohne weitere Berührung ins Netz!'], e), M, e)} ${react}`, true);
      return out('⚽', `${lead} ${chanceText(M, e, 'goal')} ${react}`, true);
    }
    case 'save': if (e.xg < 0.06 && hsh(e) % 2) return null; return out('🧤', chanceText(M, e, 'save'), e.xg > 0.22);
    case 'miss': if (e.xg < 0.05 && hsh(e) % 3) return null; return out('💨', chanceText(M, e, 'miss'), e.xg > 0.28);
    case 'post': return out('🥅', chanceText(M, e, 'post'), true);
    case 'block': if (e.lin) return out('🛡️', tsub(tpick(['{S} hat den Torwart schon geschlagen, doch {B} kratzt den Ball von der Linie!', 'Der Ball von {S} ist fast drin, da steht {B} auf der Linie und rettet!', 'Alle jubeln schon, aber {B} schlägt den Schuss von {S} auf der Torlinie weg!'], e), M, e), true); if (hsh(e) % 2) return null; return out('🛡️', tsub(tpick(['{S} zieht aus der Drehung ab, doch {B} wirft sich mit allem, was er hat, in den Schuss.', 'Abschluss {S}, {B} blockt mutig ab.', '{S} versucht es, aber {B} ist mit dem Fuß dazwischen.'], e), M, e));
    case 'et': return out('⏱', tpick(['Unentschieden nach 90 Minuten – es geht in die Verlängerung!', 'Keine Entscheidung in der regulären Spielzeit. Verlängerung! Die Trainer geben letzte Anweisungen, die Beine werden schwer.'], e), true);
    case 'et2': return out('⏱', tpick(['Halbzeit in der Verlängerung, kurzer Seitenwechsel, weiter geht\'s.', 'Die ersten 15 Minuten der Verlängerung sind vorbei.'], e));
    case 'pso': { const p = LN(e.p), g = LN(e.gk); const t = e.ok ? [`${p} verwandelt sicher.`, `${p} schießt flach ins Eck, ${g} ist in der falschen Ecke.`, `${p} lässt sich nicht beirren: drin!`] : e.how === 'save' ? [`${g} hält gegen ${p}!`, `Pariert! ${g} ahnt die Ecke und wehrt den Schuss von ${p} ab.`] : e.how === 'post' ? [`${p} trifft nur den Pfosten!`] : [`${p} jagt den Ball über das Tor!`, `Verschossen! ${p} schießt neben das Tor.`]; return out(e.ok ? '✅' : '❌', `Elfmeterschießen, ${e.s[0]}:${e.s[1]} – ` + tpick(t, e), !e.ok); }
    case 'psoEnd': return out('🏆', tsub(tpick(['{T} gewinnt das Elfmeterschießen mit ' + e.s[e.side] + ':' + e.s[1 - e.side] + '!', 'Entschieden! {T} setzt sich vom Punkt durch, ' + e.s[e.side] + ':' + e.s[1 - e.side] + '.'], e), M, e), true);
    case 'flag': return out('⏳', tsub(tpick(['{S} trägt den Ball an die Eckfahne und schirmt ihn ab, jede Sekunde zählt.', 'Clever von {S}: ab in die Ecke, Körper rein, Ball behaupten.', 'Zeit von der Uhr nehmen: {S} verschanzt sich mit dem Ball an der Eckfahne.'], e), M, e));
    case 'mis': if (hsh(e) % 2) return null; return out('🤷', tsub(tpick(['Missverständnis: {S} spielt in den Lauf, aber {M2} kommt entgegen. Der Ball ist weg.', '{S} und {M2} sind sich nicht einig, der Pass geht ins Leere.', 'Da stimmt die Abstimmung nicht: {S} spielt dorthin, wo {M2} gerade nicht hinläuft.'], e).replace(/\{M2\}/g, LN(e.m)), M, e));
    case 'rudel': return out('🗣️', tsub(tpick(e.red ? ['Rudelbildung! Die Spieler von {T} umringen den Schiedsrichter, der bleibt aber bei seiner Entscheidung.', 'Riesige Aufregung bei {T}, mehrere Spieler reden auf den Unparteiischen ein.'] : ['Diskussionen: {S} und seine Mitspieler beschweren sich lautstark beim Schiedsrichter.', '{T} ist mit der Karte nicht einverstanden, es wird lange diskutiert.'], e), M, e));
    case 'treat': if (e.nf) return out('🩹', tsub(tpick(e.kr ? (e.hf ? ['Krampf bei {S}! Ein Mitspieler drückt ihm das Bein durch.', '{S} sitzt auf dem Rasen, die Wade macht zu. Ein Kollege hilft beim Dehnen.', 'Die Beine werden schwer: {S} hat einen Krampf und wird gedehnt.'] : ['Krampf bei {S}, die Beine wollen nicht mehr.']) : ['{S} hat sich hingesetzt, die Betreuer kommen aufs Feld.', 'Unterbrechung: {S} wird behandelt, ohne dass ein Gegner in der Nähe war.'], e), M, e)); return out('🩹', tsub(tpick(['{S} bleibt nach dem Foul liegen, die Betreuer kommen aufs Feld. Behandlungspause.', 'Unterbrechung: {S} muss nach dem Zweikampf behandelt werden.', '{S} hält sich das Bein, der Physio eilt herbei.'], e), M, e));
    case 'drink': return out('🥤', tpick(['Trinkpause! Bei der Hitze schickt der Schiedsrichter beide Teams an die Seitenlinie.', 'Hitze-Pause: Die Spieler versorgen sich an der Seitenlinie mit Wasser, die Trainer nutzen die Zeit für Anweisungen.'], e));
    case 'svar': { const t = { trick: ['Einstudierte Variante! {S} legt den Freistoß nur kurz quer auf {M2}.', 'Trickfreistoß: {S} täuscht an und tippt den Ball zu {M2}.'], lang: ['Langer Einwurf von {S}, der Ball fliegt wie eine Flanke in den Strafraum.', '{S} holt weit aus, Einwurf direkt vor das Tor.'] }[e.k]; if (!t) return null; return out(e.k === 'lang' ? '🙌' : '🎯', tsub(tpick(t, e).replace(/\{M2\}/g, e.m ? LN(e.m) : ''), M, e)); }
    case 'corner': if (e.k === 'kurz' && hsh(e) % 2 === 0) return out('🚩', tsub(tpick(['Ecke {T}, aber kurz ausgeführt.', '{S} spielt die Ecke kurz, die Kopfballspieler müssen sich neu sortieren.'], e), M, e));
      if (e.k === 'rueck' && hsh(e) % 2 === 0) return out('🚩', tsub(tpick(['Einstudierte Ecke: {S} spielt flach an die Strafraumgrenze.', 'Ecke {T}, flach zurück in den Rückraum.'], e), M, e));
      if (hsh(e) % 3) return null; return out('🚩', tsub(tpick(['Ecke für {T}. {S} legt sich den Ball zurecht.', 'Eckstoß {T}, die Großen gehen mit nach vorne.', '{T} erarbeitet sich eine Ecke.', 'Ecke {T}.', 'Wieder Ecke für {T}.'], e), M, e));
    case 'cross': if (e.mx) return out('😱', tsub(tpick(['Missverständnis in der Abwehr von {O}! {C} kommt heraus, aber auch {MX} geht zum Ball. Keiner hat ihn, der Ball trudelt gefährlich durch den Strafraum.', 'Abstimmungsproblem! {C} und {MX} behindern sich gegenseitig bei der Flanke von {S}, der Ball ist frei.'], e).replace(/\{MX\}/g, LN(e.mx)), M, e), true);
      if (e.fa) { if (hsh(e) % 3) return null; return out('👊', tsub(tpick(['Flanke {S}, {C} kommt heraus und faustet den Ball aus der Gefahrenzone.', '{C} geht mit der Faust dazwischen, im Gewühl kein Risiko.', 'Hereingabe von {S}, {C} boxt den Ball weg.'], e), M, e)); }
      if (e.ca) { if (hsh(e) % 4) return null; return out('🧤', tsub(tpick(['Flanke {S}, {C} kommt heraus und pflückt den Ball sicher aus der Luft.', '{C} ist bei der Hereingabe von {S} zur Stelle und fängt den Ball.'], e), M, e)); }
      if (hsh(e) % 7) return null; return out('↗️', tsub(tpick(['Flanke {S}, doch {C} ist mit dem Kopf zuerst am Ball und klärt.', '{S} bringt den Ball in die Mitte, zu ungenau, {C} klärt.', 'Hereingabe von {S}, im Zentrum ist niemand mitgelaufen.'], e), M, e));
    case 'foul': { if (e.fk) { const dang = (e.y || 50) > 72; if (!dang && (hsh(e) % 10 > 6 || e.c - (M._lf || -999) < 50)) return null; M._lf = e.c; const vp = hsh(e, 4) % 3 === 0 && !dang; return out('⚠️', tsub(vp ? tpick(['{V} holt einen Freistoß für {O} heraus.', 'Clever von {V}, der den Kontakt sucht. Freistoß {O}.', '{V} wird von {S} gelegt, Freistoß {O} {ZONE}.', 'Mittelfeldfoul an {V}, es gibt Freistoß.'], e) : foulText(M, e), M, e), dang); } if (hsh(e) % 4) return null; return out('⚠️', tsub(tpick(['Foul von {S} an {V}, Freistoß {O}.', '{S} kommt gegen {V} einen Schritt zu spät.', 'Der Schiedsrichter unterbindet das Spiel, {S} hatte {V} am Trikot gezogen.', '{V} holt einen Freistoß für {O} heraus.', 'Freistoß {O}, {V} war gegen {S} schneller am Ball.'], e), M, e)); }
    case 'pulse': { if (e.c - (M._big || -999) < 35 || e.c - (M._ll || -999) < 40) return null; return out('🎙️', pulseText(M, e)); }
    case 'scene': { if (e.c - (M._ll || -999) < 20) return null; const t = sceneText(M, e); return t ? out(e.k === 'lp' || e.k === 'drib' ? '👀' : e.k === 'combo' ? '🔁' : e.k === 'switch' ? '↔️' : e.k === 'hd' ? '🤕' : '🛑', t) : null; }
    case 'fk': return out('🎯', tsub(tpick(['Freistoß in aussichtsreicher Position, die Mauer stellt sich. {S} steht bereit.', 'Gefährlicher Freistoß für {T}, rund 20 Meter vor dem Tor. {S} legt sich den Ball zurecht.'], e), M, e));
    case 'pen': if (e.var) return null; if (e.hand) return out('❗', tsub(tpick(['HANDSPIEL! Der Schuss von {V} prallt im Strafraum an den ausgestreckten Arm – Elfmeter für {T}!', 'Strafstoß! Der Ball klatscht beim Blockversuch gegen die Hand, der Schiedsrichter zeigt auf den Punkt.'], e), M, e), true); return out('❗', tsub(tpick(['ELFMETER für {T}! {V} wird im Strafraum von den Beinen geholt, der Schiedsrichter zeigt sofort auf den Punkt.', 'Strafstoß! {V} geht im Sechzehner nach einem Kontakt zu Boden, und der Pfiff kommt.'], e), M, e), true);
    case 'pensave': return out('🧤', tsub(tpick(['GEHALTEN! {S} tritt an, doch {K} ahnt die Ecke und pariert den Elfmeter!', '{K} wird zum Helden, er hält den Strafstoß von {S}!'], e), M, e), true);
    case 'penmiss': return out('❌', tsub(tpick(['VERSCHOSSEN! {S} setzt den Elfmeter neben das Tor!', '{S} scheitert vom Punkt, der Ball geht über die Latte!'], e), M, e), true);
    case 'off': if (e.wrong) return out('🚩', tsub(tpick(['Abseits? Die Fahne geht hoch – doch die Zeitlupe zeigt: {S} stand klar auf gleicher Höhe! Eine Fehlentscheidung des Assistenten.', 'Fahne oben bei {S}. Die Wiederholung lässt Zweifel aufkommen, das war wohl kein Abseits. Riesenaufregung bei {T}.'], e, 7), M, e)); if (hsh(e) % 2) return null; return out('🚩', tsub(tpick(['Abseits! {S} startet einen Tick zu früh, die Fahne geht hoch.', 'Der Ball in die Tiefe kommt an, doch {S} stand knapp im Abseits.', 'Die Abseitsfalle schnappt zu, {S} war zu früh losgelaufen.'], e), M, e));
    case 'yel': { let t = tsub(tpick(e.tac ? TB.card.tac : TB.card.foul, e, 19), M, e); const n = M.ev.filter(x => x.t === 'yel' && x.c <= e.c).length, nt = M.ev.filter(x => x.t === 'yel' && x.side === e.side && x.c <= e.c).length; const p = G.players[e.p];
      const lg = G.leagues && G.leagues[M.fx ? M.fx.lid : M.lid]; const sy = p && lg ? (p.yel || 0) + 1 : 0;
      if (sy && sy % 5 === 0) t += ` Das ist seine ${sy === 5 ? 'fünfte' : sy === 10 ? 'zehnte' : sy + '.'} Gelbe der Saison, er fehlt im nächsten Ligaspiel.`;
      else if (sy && sy % 5 === 4 && hsh(e) % 2) t += ' Vorsicht: Bei der nächsten Gelben ist er gesperrt.';
      else if (n === 1 && hsh(e) % 2) t += ' Die erste Verwarnung des Spiels.'; else if (nt >= 3 && hsh(e) % 2) t += ` Schon die ${nt === 3 ? 'dritte' : nt === 4 ? 'vierte' : nt + '.'} Gelbe für ${SHORTN(e.side === 0 ? M.h : M.a)}.`;
      return out('🟨', t); }
    case 'gelbrot': return out('🟨🟥', tsub(tpick(!G.players[e.v] ? ['Gelb-Rot für {S}! {T} muss die restliche Zeit in Unterzahl spielen.', 'Platzverweis! {S} war schon verwarnt und sieht Gelb-Rot.'] : ['Gelb-Rot für {S}! Erneut zu spät gegen {V}, das ist die zweite Verwarnung. {T} muss die restliche Zeit in Unterzahl spielen.', 'Platzverweis! {S} war schon verwarnt und foult {V} {ZONE} erneut. Gelb-Rot.'], e), M, e), true);
    case 'red': return out('🟥', tsub(tpick(!G.players[e.v] ? ['Rote Karte für {S}! {T} spielt ab jetzt in Unterzahl.', 'Platzverweis für {S}. {T} nur noch zu zehnt.'] : ['ROT! {S} grätscht {V} mit gestrecktem Bein um, der Schiedsrichter zögert keine Sekunde.', 'Glatt Rot für {S} nach einer Notbremse gegen {V}! {T} nur noch zu zehnt.'], e), M, e), true);
    case 'form': return out('📋', tpick([`${T} stellt um: Ab sofort im ${e.f}.`, `Taktische Umstellung bei ${T} – jetzt ${e.f}.`, `${T} reagiert und wechselt das System auf ${e.f}.`], e));
    case 'sub': { const base = tsub(tpick(['Wechsel bei {T}: {IN} kommt für {OUT}.', '{T} wechselt: Für {OUT} ist Feierabend, {IN} ist neu im Spiel.'], e), M, e); const w = TB.subWhy[e.why]; return out('🔄', base + (w ? ' ' + tsub(tpick(w, e, 23), M, e) : '')); }
    case 'inj': return out('🚑', tsub(tpick(e.nf ? ['{S} greift sich an den Oberschenkel und humpelt nur noch.', '{S} bleibt mitten im Lauf stehen und fasst sich an den Oberschenkel. Das sieht nach einem Muskel aus.', 'Sorgen bei {T}: {S} kann nur noch traben und winkt Richtung Bank.'] : ['{S} bleibt nach einem Zweikampf liegen und hält sich das Knie. Die Betreuer eilen aufs Feld.', '{S} greift sich an den Oberschenkel und signalisiert, dass es nicht weitergeht.', 'Verletzungssorgen bei {T}: {S} muss behandelt werden.'], e), M, e));
    case 'counter': if (hsh(e) % 3) return null; return out('⚡', tsub(tpick(['{T} schaltet nach einem Ballgewinn blitzschnell um, {S} treibt den Ball nach vorne.', 'Ballgewinn {T}, und jetzt muss es schnell gehen!'], e), M, e));
    case 'gegenpress': if (hsh(e) % 5) return null; return out('💪', tsub(tpick(['{T} jagt den Ball direkt nach dem Verlust und holt ihn sich durch {S} zurück. Gegenpressing pur.', 'Sofortiges Nachsetzen von {T}, {S} erobert den Ball tief in der gegnerischen Hälfte.'], e), M, e));
    case 'ko': {
      const fH = M.T && M.T[0].form, fA = M.T && M.T[1].form;
      const sty = i => { const c = G.clubs[i === 0 ? M.h : M.a]; return c && c.coach ? (STYLES[c.coach.style] || {}).n : ''; };
      return out('📣', `Anpfiff! ${SHORTN(M.h)} gegen ${SHORTN(M.a)}, der Ball rollt.${fH ? ` ${SHORTN(M.h)} beginnt im ${fH}, ${SHORTN(M.a)} im ${fA}.` : ''}${sty(0) ? (sty(0) === sty(1) ? ` Beide Trainer setzen auf ${sty(0)}.` : ` ${SHORTN(M.h)} steht für ${sty(0)}, ${SHORTN(M.a)} für ${sty(1)}.`) : ''}${typeof atmoText === 'function' && M.wx ? ' ' + atmoText(M) : ''}`);
    }
    case 'ko2': return out('📣', tsub(tpick(['Weiter geht\'s, die zweite Halbzeit läuft. {T} hat Anstoß.', 'Wiederanpfiff! Mal sehen, was die Trainer ihren Teams in der Kabine mitgegeben haben.'], e), M, e));
    case 'ht': case 'ft': {
      const st = M.st || {}; const tot = st.poss ? (st.poss[0] + st.poss[1]) || 1 : 1;
      const p0 = st.poss ? Math.round(st.poss[0] / tot * 100) : 50;
      const sc = e.sc || M.sc; const lead = sc[0] === sc[1] ? 'Unentschieden' : `${SHORTN(sc[0] > sc[1] ? M.h : M.a)} vorne`;
      const sh = st.sh ? `Torschüsse ${st.sh[0]}:${st.sh[1]}, Ballbesitz ${p0}:${100 - p0} Prozent.` : '';
      let best = '';
      if (e.t === 'ft' && M.T && M.T[0].pl) { const all = M.T[0].pl.concat(M.T[1].pl).filter(m => m.to == null || m.to - m.from > 1200); const b = all.sort((a, c) => c.sc - a.sc)[0]; if (b) best = ` Bester Spieler auf dem Platz: ${b.p.fn} ${b.p.ln}.`; }
      return out(e.t === 'ht' ? '⏸' : '🏁', e.t === 'ht' ? `Halbzeit! ${sc[0]}:${sc[1]} nach 45 Minuten, ${lead}. ${sh}` : `Abpfiff! Das Spiel endet ${sc[0]}:${sc[1]}. ${sh}${best}`, true);
    }
    case 'flow': {
      const st = e.snap || M.st; const tot = st.poss[0] + st.poss[1] || 1; const p0 = st.poss[0] / tot; const m = minuteOf(e.h, e.c); const scNow = e.snap ? e.snap.sc : M.sc;
      const dom = p0 > 0.58 ? 0 : p0 < 0.42 ? 1 : -1; const pct = Math.round(Math.max(p0, 1 - p0) * 100);
      const ds = dom < 0 ? e.side : dom; const ot = 1 - ds; const sh = st.sh || [0, 0];
      const tn = SHORTN(ds === 0 ? M.h : M.a), on = SHORTN(ot === 0 ? M.h : M.a);
      const Tm = M.T ? M.T[ot] : null; const lowBlock = Tm && Tm.ins && Tm.ins.line < 40, press = M.T && M.T[ds] && M.T[ds].ins && M.T[ds].ins.press > 68;
      let arr;
      if (m > 80) arr = scNow[0] === scNow[1] ? ['Die Schlussphase läuft. Beide Teams scheinen mit dem Punkt leben zu können, das Risiko wird weniger.', 'Noch {R} Minuten. Wer hat noch die Kraft für den Lucky Punch?'] : [`${SHORTN(scNow[0] < scNow[1] ? M.h : M.a)} wirft jetzt alles nach vorne, sogar die Innenverteidiger rücken mit auf.`, `Noch {R} Minuten. ${SHORTN(scNow[0] > scNow[1] ? M.h : M.a)} zieht sich weit zurück und verteidigt den Vorsprung mit Mann und Maus.`];
      else if (dom >= 0) arr = [`${tn} hat mehr vom Spiel, ${pct} Prozent Ballbesitz bisher. ${on} ${lowBlock ? 'steht tief in zwei Ketten und lauert auf Konter.' : 'kommt kaum hinterher.'}`, `${tn} lässt den Ball geduldig laufen und sucht die Lücke. ${sh[ds] <= 2 ? 'Durchschlagskraft fehlt aber noch, erst ' + sh[ds] + ' Torschüsse.' : 'Schon ' + sh[ds] + ' Abschlüsse, das Tor liegt in der Luft.'}`, `${on} ist fast nur mit Verteidigen beschäftigt. ${tn} kontrolliert Ball und Gegner.`];
      else arr = [`Ausgeglichene Partie, beide Teams neutralisieren sich weitgehend im Mittelfeld. Torschüsse ${sh[0]}:${sh[1]}.`, 'Viele Zweikämpfe, wenig Spielfluss. Der Schiedsrichter hat einiges zu tun.', `Offener Schlagabtausch: ${SHORTN(M.h)} und ${SHORTN(M.a)} suchen beide den direkten Weg nach vorne.`];
      if (press && m <= 80) arr = arr.concat([`${tn} presst hoch und aggressiv, ${on} bekommt im Aufbau kaum Zeit am Ball.`]);
      M._flowUsed = M._flowUsed || []; const fresh = arr.filter(t => !M._flowUsed.includes(t)); const pickT = tpick(fresh.length ? fresh : arr, e); M._flowUsed.push(pickT); if (M._flowUsed.length > 4) M._flowUsed.shift();
      return out('🎙️', pickT.replace('{R}', String(Math.max(1, 90 - m))));
    }
    case 'note': return out(e.ic || '📋', e.txt, e.big);
    case 'nogoal': return null;
    default: return null;
  }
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
const CITY_X = { 'Karlsruher SC': 'Karlsruhe', 'Würzburger Kickers': 'Würzburg', 'Manchester City': 'Manchester', 'Manchester United': 'Manchester', 'Tottenham Hotspur': 'London', 'Arsenal': 'London', 'Chelsea': 'London', 'Crystal Palace': 'London', 'Fulham': 'London', 'Brentford': 'London', 'West Ham United': 'London', 'Aston Villa': 'Birmingham', 'Brighton & Hove Albion': 'Brighton', 'Nottingham Forest': 'Nottingham', 'Newcastle United': 'Newcastle', 'Leeds United': 'Leeds', 'Coventry City': 'Coventry', 'Ipswich Town': 'Ipswich', 'Hull City': 'Hull', 'Everton': 'Liverpool', 'Leicester City': 'Leicester', 'Wolverhampton Wanderers': 'Wolverhampton', 'Real Madrid': 'Madrid', 'Atlético Madrid': 'Madrid', 'Rayo Vallecano': 'Madrid', 'Athletic Club': 'Bilbao', 'Real Betis': 'Sevilla', 'Real Sociedad': 'San Sebastián', 'Celta Vigo': 'Vigo', 'Osasuna': 'Pamplona', 'Espanyol': 'Barcelona', 'Deportivo Alavés': 'Vitoria', 'Deportivo La Coruña': 'A Coruña', 'Racing Santander': 'Santander', 'Inter': 'Mailand', 'AC Milan': 'Mailand', 'Napoli': 'Neapel', 'Juventus': 'Turin', 'Torino': 'Turin', 'Atalanta': 'Bergamo', 'AS Roma': 'Rom', 'Lazio': 'Rom', 'Fiorentina': 'Florenz', 'Udinese': 'Udine', 'Genoa': 'Genua', 'Venezia': 'Venedig', 'Paris Saint-Germain': 'Paris', 'Paris FC': 'Paris', 'Olympique de Marseille': 'Marseille', 'Olympique Lyonnais': 'Lyon', 'LOSC Lille': 'Lille', 'Stade Rennais': 'Rennes', 'Stade Brestois': 'Brest', 'Toulouse FC': 'Toulouse', 'AJ Auxerre': 'Auxerre', 'Angers SCO': 'Angers', 'Le Havre AC': 'Le Havre', 'ESTAC Troyes': 'Troyes', 'Le Mans FC': 'Le Mans', 'OGC Nice': 'Nizza', 'AS Monaco': 'Monaco', 'Red Bull Salzburg': 'Salzburg', 'Sporting CP': 'Lissabon', 'Benfica': 'Lissabon', 'Porto': 'Porto' };
const CITY_BAD = /^(SC|FC|AC|SCO|CF|CD|United|City|Town|Club|Hotspur|Albion|Forest|Palace|Villa|Kickers|Saint-Germain|Rennais|Brestois|Lyonnais|Sociedad|Betis|Vallecano|Athletic)$/;
function cityOf(cid) {
  const c0 = G.clubs[cid]; if (c0 && CITY_X[c0.name]) return CITY_X[c0.name];
  const r0 = cityOf0(cid); return !r0 || CITY_BAD.test(r0) || r0.length <= 2 ? (typeof SHORTN === 'function' ? SHORTN(cid) : r0) : r0;
}
function cityOf0(cid) {
  const c = G.clubs[cid]; if (!c) return '';
  const n = c.name.replace(/ I{2,3}$/, '');
  const special = { 'FC Bayern München': 'München', 'TSV 1860 München': 'Giesing', 'Borussia Dortmund': 'Dortmund', 'Bayer 04 Leverkusen': 'Leverkusen', 'RB Leipzig': 'Leipzig', 'TSG Hoffenheim': 'Sinsheim', 'Borussia Mönchengladbach': 'Mönchengladbach', 'SV Werder Bremen': 'Bremen', '1. FC Union Berlin': 'Köpenick', 'FC St. Pauli': 'am Millerntor', 'Hamburger SV': 'Hamburg', 'FC Schalke 04': 'Gelsenkirchen', 'SV Elversberg': 'Elversberg', '1. FC Heidenheim': 'Heidenheim', 'SpVgg Greuther Fürth': 'Fürth', 'SG Dynamo Dresden': 'Dresden', 'DSC Arminia Bielefeld': 'Bielefeld', 'F.C. Hansa Rostock': 'Rostock', 'Hertha BSC': 'Berlin', 'FC Viktoria Köln': 'Höhenberg', 'SC Fortuna Köln': 'Köln-Süd' };
  if (special[n]) return special[n];
  const words = n.replace(/^(1\.|FC|SV|SC|VfB|VfL|TSV|FSV|SSV|SpVgg|SG|TSG|KSV|BFC|VSG|FV|DJK|SGV|BSG|Rot-Weiss|Rot-Weiß|Kickers|Eintracht|Alemannia|Fortuna|Borussia|Preußen|Sportfreunde|Arminia|Hallescher|Chemnitzer)\s+/g, '').split(' ');
  return words.filter(w => !/^\d|^(04|05|07|08|09|96|98|1846|1860)$/.test(w)).slice(-1)[0] || n;
}
