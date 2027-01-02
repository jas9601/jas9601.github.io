// Kabinenpredigt – Radio-Konferenz: Reporter in allen Stadien, Regie nach „Brennwert“, Tor-Unterbrechungen, Halbzeitrunde, Schlusskonferenz, Blitztabelle
// Wie der Ticker: nie rnd() benutzen, die Konferenz läuft neben der Simulation her.
'use strict';

const kfName = seed => { const D = typeof NAMES !== 'undefined' && NAMES.DE; if (!D) return 'Reporter'; return D.f[txH32(seed + 'f') % D.f.length] + ' ' + D.l[txH32(seed + 'l') % D.l.length]; };
const kfKey = L => (L.half === 1 ? 0 : 1e5) + L.clock;
const kfVis = (L, e) => e.h < L.half || (e.h === L.half && e.c <= L.clock);
const kfSc = (M, L) => typeof liveScoreTxt === 'function' ? liveScoreTxt(M, L) : M.sc;
const kfMin = e => typeof minuteOf === 'function' ? minuteOf(e.h, e.c) : Math.floor(e.c / 60) + 1;
const kfNow = () => typeof performance !== 'undefined' ? performance.now() : 0;

function kfInit(L) {
  if (L.kf) return L.kf;
  const K = L.kf = { h: 'kf', a: String(G.day), seg: [], cur: -1, key: -1e9, rt: -1e9, stay: 0, q: [], v: L.Ms.map((M, i) => ({ gi: 0, ei: 0, heat: 0, lc: -1e9, n: 0, li: L.lines && L.lines[i] ? L.lines[i].length : 0, sc: '0:0' })), bl: {}, blK: -1e9, host: kfName('studio' + (G.season || 0) + (G.day % 7)), opened: false };
  // Ortsangaben: bei zwei Spielen in derselben Stadt über die Paarung unterscheiden
  const cities = L.Ms.map(M => cityOf(M.h));
  K.pl = L.Ms.map((M, i) => {
    const c = cities[i]; const dup = cities.filter(x => x === c).length > 1 || !c;
    if (dup) return { in: `bei ${SHORTN(M.h)} gegen ${SHORTN(M.a)}`, to: `zur Partie ${SHORTN(M.h)} gegen ${SHORTN(M.a)}`, tor: `bei ${SHORTN(M.h)} gegen ${SHORTN(M.a)}`, n: `${SHORTN(M.h)} – ${SHORTN(M.a)}`, dup: true };
    if (/^am /.test(c)) return { in: c, to: 'ans ' + c.slice(3), tor: c, n: c.replace(/^am /, '') };
    return { in: 'in ' + c, to: 'nach ' + c, tor: 'in ' + c, n: c };
  });
  K.rep = L.Ms.map(M => kfName('rep' + M.h));
  return K;
}
const kfU = (K, arr, salt) => txUse(K, arr, salt);
function kfPush(L, i, o) {
  const K = L.kf; const M = i >= 0 ? L.Ms[i] : null; const sc = M ? kfSc(M, L) : null;
  const min = o.min != null ? o.min : M ? (M.phase === 'ft' ? 'Ende' : M.phase === 'ht' && L.half === 1 ? 'HZ' : minuteTxt(Math.min(L.half, M.half), Math.min(L.clock, M.clock))) : (L.half === 1 && L.clock < 60 ? '' : minuteTxt(L.half, L.clock));
  K.seg.unshift(Object.assign({ i, min, sc: sc ? sc.slice() : null, rep: i >= 0 ? K.rep[i] : K.host }, o));
  if (K.seg.length > 400) K.seg.length = 400;
  K.key = kfKey(L); K.rt = kfNow();
}
// ---------- Bausteine ----------
const KF = {
  hand: ['Weiter {TO}!', 'Und jetzt {TO} zu {R}.', 'Wir schalten {TO}.', 'Ab {TO}, {R}, bitte!', '{R} meldet sich {IN}.', 'Und damit {TO}!', 'Schnell rüber {TO}.', 'Jetzt {TO}, dort ist {R} für uns.'],
  stay: ['Wir bleiben {IN}.', '{R} bleibt dran {IN}.', 'Noch einmal {IN} – hier brennt es.', 'Wir bleiben noch kurz {IN}.'],
  open: ['Herzlich willkommen {IN}! {H} gegen {A}, die Partie ist {M} Minuten alt.', 'Schönen guten Tag {IN}, wo {H} heute {A} zu Gast hat.', 'Hallo aus {N}! Hier empfängt {H} heute {A}.'],
  openEve: ['Guten Abend {IN}! {H} gegen {A}, unter Flutlicht läuft die {M}. Minute.', 'Einen schönen guten Abend aus {N}, wo {H} heute {A} empfängt.'],
  score0: ['Hier steht es noch 0:0.', 'Noch keine Tore {IN}.', 'Torlos bislang hier.', 'Noch immer 0:0 nach {M} Minuten.'],
  scoreL: ['{W} führt hier mit {S}.', 'Es steht {SC}, {W} liegt vorne.', '{M}. Minute, {W} führt {S}.', 'Weiterhin {SC} hier.'],
  scoreD: ['Es steht {SC}.', 'Unentschieden {IN}, {SC} nach {M} Minuten.', 'Alles ausgeglichen hier, {SC}.'],
  big: ['Gerade eben hatte {S} die große Chance für {T}, doch {K} war zur Stelle.', 'Was für eine Möglichkeit eben: {S} allein vor {K} – gehalten!', 'Eben hätte es fast geklingelt, aber {K} rettet gegen {S}.'],
  bigMiss: ['Riesenchance eben für {T}: {S} schießt aus kurzer Distanz vorbei.', 'Das hätte das Tor sein müssen – {S} vergibt für {T}.', '{S} hatte es eben auf dem Fuß, der Ball ging knapp vorbei.'],
  post: ['{S} hat eben nur den Pfosten getroffen!', 'Aluminium! {S} scheitert eben am Gebälk.', 'Pech für {T}: Der Ball von {S} prallt von der Latte zurück.'],
  shots: ['{T} macht Druck, {N} Abschlüsse in den letzten Minuten.', '{T} drängt hier, {O} kommt kaum noch raus.', 'Es geht fast nur in eine Richtung: {T} ist am Drücker.', '{T} schnürt {O} gerade ein.'],
  shotsP: ['{TP} machen mächtig Druck, {N} Abschlüsse in den letzten Minuten.', '{TP} drängen hier, {O} kommt kaum noch raus.', '{TP} sind am Drücker, es geht fast nur auf ein Tor.'],
  even: ['Es ist ein Spiel auf Augenhöhe, viel passiert zwischen den Strafräumen.', 'Ein ruhigeres Spiel hier, beide Teams sind vorsichtig.', 'Hier geht es hin und her, ohne dass es richtig gefährlich wird.', 'Viel Kampf, wenig Glanz im Moment.', 'Die Partie plätschert gerade etwas vor sich hin.'],
  poss: ['{T} hat mehr vom Ball, {O} lauert auf Konter.', '{T} kontrolliert das Geschehen, {O} steht tief.', 'Ballbesitz für {T}, aber noch fehlt die zündende Idee.'],
  card: ['Gelb gab es eben für {S}.', '{S} hat sich gerade die Gelbe Karte abgeholt.', 'Der Schiedsrichter zeigt {S} Gelb.'],
  sub: ['{T} hat gewechselt: {IN} ist für {OUT} gekommen.', 'Frisches Personal bei {T}: {IN} ersetzt {OUT}.'],
  late: ['Noch {RM} hier.', 'Die Uhr tickt, noch {RM}.', 'Es läuft die Schlussphase.'],
  stop: ['Wir sind bereits in der Nachspielzeit.', 'Die Nachspielzeit läuft hier.', 'Jetzt zählt jede Sekunde, Nachspielzeit.'],
  fans: ['Die Stimmung ist prächtig, die Fans singen ununterbrochen.', 'Was für eine Kulisse hier!', 'Die Zuschauer peitschen ihr Team nach vorne.', 'Auf den Rängen ist es ohrenbetäubend laut.'],
  wx: { regen: 'Es regnet weiter, der Rasen wird immer schwerer.', starkregen: 'Es schüttet wie aus Eimern, der Ball bleibt teilweise in den Pfützen liegen.', schnee: 'Es schneit, die Linien sind kaum noch zu sehen.', nebel: 'Der Nebel wird dichter, die Gegengerade ist kaum noch zu erkennen.', wind: 'Der Wind pfeift durchs Stadion, lange Bälle werden zum Glücksspiel.', hitze: 'Die Hitze macht den Spielern sichtlich zu schaffen.' },
  close: ['Zurück an alle!', 'Und damit weiter.', 'Mehr gleich von hier.', 'Ich gebe zurück.'],
  goalCue: ['TOR {TOR}!', 'Tor {TOR}!', 'Und es klingelt {TOR}!'],
  goalCur: ['Und da ist es passiert!', 'TOR! Genau jetzt!', 'Da fällt das Tor!'],
  goal: ['{SF} trifft für {T}!', '{SF} macht das Tor für {T}!', 'Treffer für {T} durch {SF}!'],
  annul: ['Kommando zurück {IN}! Der Treffer zählt nach Videobeweis nicht.', 'Kein Tor {IN}! Der Videobeweis nimmt den Treffer zurück.'],
  pen: ['Elfmeter {IN}! {T} bekommt einen Strafstoß.', 'Strafstoß für {T} {IN}!'],
  pmiss: ['{S} vergibt den Elfmeter {IN}!', 'Gehalten! {S} scheitert vom Punkt {IN}.'],
  red: ['Platzverweis {IN}! {S} sieht {KA}, {T} nur noch zu zehnt.', 'Rot {IN}! {S} muss runter, {T} in Unterzahl.'],
  ft: ['Schluss {IN}! {H} {SC} {A}.', 'Abpfiff {IN}: {H} {SC} {A}.', 'Aus und vorbei {IN}, {H} {SC} {A}.'],
};
function kfScoreLine(L, i) {
  const M = L.Ms[i], K = L.kf, P = K.pl[i]; const sc = kfSc(M, L); const m = Math.min(90, Math.floor(Math.min(L.clock, M.clock) / 60) + 1) + (L.half === 2 && L.clock < 2 * HALF ? 0 : 0);
  const o = { IN: P.in, M: m, SC: `${sc[0]}:${sc[1]}` };
  if (sc[0] === sc[1]) return txF(kfU(K, sc[0] === 0 ? KF.score0 : KF.scoreD, 'sc'), o);
  const w = sc[0] > sc[1] ? 0 : 1; return txF(kfU(K, KF.scoreL, 'sc'), Object.assign(o, { W: SHORTN(w === 0 ? M.h : M.a), S: `${Math.max(...sc)}:${Math.min(...sc)}` }));
}
// was ist seit dem letzten Besuch passiert?
function kfDigest(L, i, evs) {
  const M = L.Ms[i], K = L.kf; const out = [];
  const big = evs.filter(e => (e.t === 'save' || e.t === 'miss' || e.t === 'post') && (e.xg || 0) >= 0.2).sort((a, b) => (b.t === 'post') - (a.t === 'post') || (b.xg || 0) - (a.xg || 0))[0];
  if (big) { const arr = big.t === 'post' ? KF.post : big.t === 'save' ? KF.big : KF.bigMiss; out.push(txF(kfU(K, arr, 'bg'), { S: LN(big.p), K: big.k ? LN(big.k) : 'der Torwart', T: SHORTN(big.side === 0 ? M.h : M.a) })); }
  const sh = [0, 0]; evs.forEach(e => { if (TX_SHOT[e.t]) sh[e.side]++; });
  if (!big && (sh[0] >= 3 || sh[1] >= 3) && Math.abs(sh[0] - sh[1]) >= 2) { const s = sh[0] > sh[1] ? 0 : 1; const nick = txH32(M.h + K.seg.length) % 5 === 0; out.push(txCap(txF(kfU(K, nick ? KF.shotsP : KF.shots, 'sh'), { T: SHORTN(s === 0 ? M.h : M.a), TP: txP(M, s, 'kf', 1), O: SHORTN(s === 0 ? M.a : M.h), N: txNum(sh[s]) }))); }
  const red = evs.find(e => e.t === 'yel'); if (red && out.length < 2) out.push(txF(kfU(K, KF.card, 'cd'), { S: LN(red.p) }));
  const sub = evs.find(e => e.t === 'sub'); if (sub && out.length < 2) out.push(txF(kfU(K, KF.sub, 'sb'), { T: SHORTN(sub.side === 0 ? M.h : M.a), IN: LN(sub.inn), OUT: LN(sub.out) }));
  if (!out.length) { const p = txPoss(M); if (p && Math.abs(p[0] - p[1]) >= 14) { const s = p[0] > p[1] ? 0 : 1; out.push(txF(kfU(K, KF.poss, 'po'), { T: SHORTN(s === 0 ? M.h : M.a), O: SHORTN(s === 0 ? M.a : M.h) })); } else out.push(kfU(K, KF.even, 'ev')); }
  return out;
}
function kfContext(L, i) {
  const M = L.Ms[i], K = L.kf; const key = kfKey(L); const opts = [];
  const mn = Math.floor(Math.min(L.clock, M.clock) / 60) + 1;
  if (L.half === 2 && L.clock >= ET0) return M.phase === 'live' ? kfU(K, L.clock >= ET0 + 1700 ? ['Gleich droht hier das Elfmeterschießen.', 'Die letzten Sekunden der Verlängerung laufen.'] : ['Verlängerung hier, die Kräfte schwinden sichtlich.', 'In der Verlängerung kann jetzt jeder Fehler entscheiden.', 'Die Beine werden schwer in der Verlängerung.'], 'et') : null;
  if (L.half === 2 && mn > 90 && M.phase === 'live') return kfU(K, KF.stop, 'sp');
  if (L.half === 2 && mn >= 75 && M.phase === 'live') opts.push(() => mn > 90 ? kfU(K, KF.stop, 'sp') : txF(kfU(K, KF.late, 'lt'), { RM: 90 - mn <= 1 ? 'eine Minute' : (90 - mn) + ' Minuten' }));
  if (txIsLeague(M) && key - K.blK > 420) opts.push(() => { const t = kfBlitzOnce(L, i); if (t) K.blK = key; return t; });
  const w = M.wx || {}; const hk = 'fa' + i + L.half; if ((w.sold || w.derby) && !K[hk]) opts.push(() => { K[hk] = 1; return kfU(K, KF.fans, 'fa'); });
  if (KF.wx[w.k] && !K['wx' + i]) opts.push(() => { K['wx' + i] = 1; return KF.wx[w.k]; });
  const r = txH32(M.h + K.seg.length); if (!opts.length || r % 3 === 0) return null;
  for (let k = 0; k < opts.length; k++) { const t = opts[(r + k) % opts.length](); if (t) return t; }
  return null;
}
// Blitztabelle nur erwähnen, wenn sich für einen der beiden Vereine etwas geändert hat
function kfBlitzOnce(L, i) {
  const M = L.Ms[i], K = L.kf; const lid = txLg(M); const b = table(lid); if (!b.some(r => r.sp > 0)) return null;
  const a = txTable(lid, txLiveExtra(M, L));
  for (const s of [0, 1]) { const cid = txSide(M, s); const p0 = txPlace(b, cid), p1 = txPlace(a, cid); if (p0 === p1 || K.bl[cid] === p1) continue; K.bl[cid] = p1;
    return txF(kfU(K, p1 < p0 ? ['Stand jetzt würde {T} auf Platz {P} klettern.', 'In der Blitztabelle steht {T} im Moment auf Rang {P}.', 'Mit diesem Zwischenstand wäre {T} Tabellen{O}.'] : ['Stand jetzt würde {T} auf Platz {P} abrutschen.', 'In der Blitztabelle fällt {T} gerade auf Rang {P} zurück.', 'So wie es aktuell steht, wäre {T} nur noch Tabellen{O}.'], 'bz'), { T: SHORTN(cid), P: p1, O: TX_ORDN[p1] || p1 + '.' }); }
  return null;
}
// ---------- Segmente ----------
const KF_PRI = { post: 5, save: 3, miss: 3, block: 1.5, red: 4, gelbrot: 4, yel: 1.6, sub: 1.4, scene: 1.4, counter: 1.1, gegenpress: 0.8, cross: 0.5, corner: 0.5, foul: 0.4, fk: 1, off: 0.6, mis: 0.8, flag: 0.7, inj: 2, treat: 1, form: 1.2, note: 1.3, x: 1.2 };
const KF_LEAD = ['Gerade eben: ', 'Eben die Szene: ', 'Kurz zuvor: ', '', '', ''];
function kfSegment(L, i) {
  const M = L.Ms[i], K = L.kf, v = K.v[i], P = K.pl[i];
  const evs = []; while (v.ei < M.ev.length && kfVis(L, M.ev[v.ei])) evs.push(M.ev[v.ei++]);
  const lines = L.lines && L.lines[i] ? L.lines[i] : []; const fresh = lines.slice(0, Math.max(0, lines.length - v.li)).reverse(); v.li = lines.length; // älteste zuerst
  const o = { IN: P.in, TO: P.to, N: P.n, R: K.rep[i], H: SHORTN(M.h), A: SHORTN(M.a), M: Math.floor(Math.min(L.clock, M.clock) / 60) + 1 };
  const cue = K.cur === i ? txF(kfU(K, KF.stay, 'st'), o) : txF(kfU(K, KF.hand, 'hd'), o);
  const parts = []; const sc = kfSc(M, L).join(':');
  if (!v.n) parts.push(txF(kfU(K, ((M.fx && M.fx.m[5] >= 1080) ? KF.openEve : KF.open).filter(t => !P.dup || !t.includes('{N}')), 'op'), o));
  if (!v.n || v.sc !== sc || txH32(M.h + K.seg.length) % 4 === 0) parts.push(kfScoreLine(L, i)); v.sc = sc;
  // Erzählmaterial aus dem Ticker dieses Stadions: die zwei wichtigsten Szenen seit dem letzten Besuch, dazu eine Einschätzung der Lage
  const cand = fresh.filter(l => !['pre', 'goal', 'fazit', 'ht', 'ft', 'pen', 'pensave', 'penmiss', 'ko', 'ko2'].includes(l.t) && l.txt && !(l.hd && /Nachspielzeit/.test(l.hd)));
  const state = cand.filter(l => l.ic === '🎙️').pop();
  const ev2 = cand.filter(l => l.ic !== '🎙️' && l.t !== 'x' && (l.txt.length > 45 || (KF_PRI[l.t] || 0) >= 1.5)).map((l, k) => ({ l, k, p: (KF_PRI[l.t] || 0.5) + (l.big ? 2 : 0) })).sort((a, b) => b.p - a.p).slice(0, 2).sort((a, b) => a.k - b.k).map(x => x.l);
  ev2.forEach((l, k) => { const t = (l.hd && !['sub', 'yel', 'gelbrot', 'red'].includes(l.t) ? l.hd + '. ' : '') + l.txt; parts.push((k === 0 ? KF_LEAD[txH32(t) % KF_LEAD.length] : (txH32(t) % 3 === 0 ? 'Und dann: ' : '')) + t); });
  if (state && parts.length < 4) parts.push(state.txt);
  if (!ev2.length && !state) parts.push(...kfDigest(L, i, evs).slice(0, 1));
  const ctx = parts.length < 5 ? kfContext(L, i) : null; if (ctx) parts.push(ctx);
  if (txH32(K.seg.length + M.h) % 6 === 0) parts.push(kfU(K, KF.close, 'cl'));
  v.n++; v.heat = 0; v.lc = kfKey(L); K.stay = K.cur === i ? K.stay + 1 : 0; K.cur = i;
  kfPush(L, i, { cue, txt: txCap(parts.filter(Boolean).join(' ').replace(/\s+/g, ' ')) });
}
// Zwischendurch meldet sich das Studio mit der Blitztabelle
function kfStudioTable(L) {
  const K = L.kf; const lg = L.Ms.find(M => txIsLeague(M)); if (!lg) return false;
  const t = kfTableTalk(L, lg, 'live'); if (!t) return false;
  kfPush(L, -1, { cue: kfU(K, ['Blick auf die Blitztabelle', 'Die Blitztabelle', 'Zwischenstand in der Tabelle'], 'sb'), txt: t, studio: true }); K.cur = -1; return true;
}
function kfGoalHow(K, e) {
  const D = e.d || 20; const A = e.as ? LN(e.as) : null;
  const pick = arr => txF(kfU(K, arr, 'gh'), { D, A });
  if (e.pen || e.via === 'pen') return pick(['Vom Punkt, sicher verwandelt.', 'Den Elfmeter schiebt er souverän ein.', 'Der Strafstoß sitzt, der Torwart war in der falschen Ecke.']);
  if (e.via === 'eckdir') return pick(['Direkt verwandelte Ecke!', 'Der Eckball dreht sich ohne weitere Berührung ins Tor!']);
  if (e.via === 'fk') return pick(['Direkt per Freistoß aus {D} Metern!', 'Ein direkter Freistoß, über die Mauer ins Glück!', 'Freistoß aus {D} Metern – und drin!']);
  if (e.head) return e.via === 'corner' ? pick(['Per Kopf nach einer Ecke.', 'Nach einem Eckball steigt er am höchsten.', 'Die Ecke kommt, und er nickt ein.']) : pick(['Mit dem Kopf, nach einer Flanke.', 'Ein wuchtiger Kopfball nach einer Hereingabe.', 'Er köpft die Flanke unhaltbar ein.']);
  if (e.via === 'counter') return pick(['Nach einem blitzschnellen Konter.', 'Ein Konter wie aus dem Lehrbuch.', 'Schnell umgeschaltet, eiskalt abgeschlossen.']);
  if (e.via === 'rebound') return pick(['Im Nachschuss, nach einem Abpraller.', 'Er staubt ab, nachdem der Torwart nur abklatschen konnte.']);
  if (D >= 18) return pick(['Ein Schuss aus {D} Metern, unhaltbar!', 'Aus der Distanz, ein Strahl in den Winkel!', 'Ein Sonntagsschuss aus {D} Metern!']);
  if (e.oo) return pick(['Allein vor dem Torwart, eiskalt verwandelt.', 'Er läuft allein aufs Tor zu und bleibt cool.']);
  return A ? pick(['Vorbereitet von {A}.', 'Die Vorarbeit kam von {A}.', 'Nach feinem Zuspiel von {A}.']) : pick(['Flach ins Eck.', 'Ein platzierter Abschluss.', 'Aus kurzer Distanz.']);
}
function kfUrgent(L, u) {
  const i = u.i, M = L.Ms[i], K = L.kf, P = K.pl[i], e = u.e; const sc = kfSc(M, L);
  const o = { IN: P.in, TOR: P.tor, H: SHORTN(M.h), A: SHORTN(M.a), SC: `${sc[0]}:${sc[1]}`, T: SHORTN(e.side === 0 ? M.h : M.a), S: e.p ? LN(e.p) : '', SF: e.p ? FN(e.p) : '' };
  let cue, txt, goal = false;
  if (e.t === 'goal') {
    goal = true; cue = K.cur === i ? kfU(K, KF.goalCur, 'gc') : txF(kfU(K, KF.goalCue, 'gq'), o);
    const g = txGoalsTo(M, e.h, e.c); const r = [0, 0]; g.forEach(x => r[x.side]++); const s = e.side, me = r[s], ot = r[1 - s];
    const state = me === ot ? 'Der Ausgleich!' : me < ot ? 'Nur noch ein Tor Rückstand.' : me - ot === 1 ? (me === 1 ? 'Die Führung!' : 'Wieder vorne!') : me - ot >= 3 ? 'Das ist die Entscheidung.' : 'Der Vorsprung wächst.';
    txt = [txF(kfU(K, KF.goal, 'gl'), o), kfGoalHow(K, e), `${state} ${o.H} ${o.SC} ${o.A}, ${kfMin(e)}. Minute.`, txIsLeague(M) ? kfBlitzOnce(L, i) : null].filter(Boolean).join(' ');
    K.cur = i; K.stay = 0; K.v[i].heat = 0; K.v[i].sc = sc.join(':');
  } else if (e.t === 'nogoal') { cue = 'Kommando zurück!'; txt = txF(kfU(K, KF.annul, 'an'), o) + ` Es bleibt beim ${o.SC}.`; }
  else if (e.t === 'et') { cue = `Verlängerung ${P.tor}`; txt = kfU(K, [`Nach 90 Minuten steht es ${o.SC}, ${P.in} geht es in die Verlängerung!`, `Keine Entscheidung nach 90 Minuten ${P.in}: ${o.SC}, Verlängerung!`], 'ex'); }
  else if (e.t === 'pen') { cue = `Elfmeter ${P.tor}!`; txt = txF(kfU(K, KF.pen, 'pn'), o); }
  else if (e.t === 'pensave' || e.t === 'penmiss') { cue = 'Vergeben!'; txt = txF(kfU(K, KF.pmiss, 'pm'), o) + ` Es bleibt beim ${o.SC}.`; }
  else if (e.t === 'red' || e.t === 'gelbrot') { cue = `Platzverweis ${P.tor}!`; txt = txF(kfU(K, KF.red, 'rd'), Object.assign(o, { KA: e.t === 'red' ? 'glatt Rot' : 'Gelb-Rot' })); }
  else if (e.t === 'ft') {
    cue = `Abpfiff ${P.tor}`; const w = sc[0] === sc[1] ? -1 : sc[0] > sc[1] ? 0 : 1; const pe = M.ev.find(x => x.t === 'psoEnd');
    txt = txF(kfU(K, KF.ft, 'ft'), o) + ' ' + (pe ? `${SHORTN(pe.side === 0 ? M.h : M.a)} gewinnt im Elfmeterschießen mit ${pe.s[pe.side]}:${pe.s[1 - pe.side]}.` : M.et ? (w >= 0 ? `${SHORTN(w === 0 ? M.h : M.a)} setzt sich nach Verlängerung durch.` : '') : w < 0 ? kfU(K, ['Keiner kann sich hier durchsetzen.', 'Die Punkte werden geteilt.', 'Ein Unentschieden zum Abschluss.'], 'fd') : txF(kfU(K, ['Drei Punkte für {W}.', '{W} bringt den Sieg ins Ziel.', '{W} jubelt.'], 'fw'), { W: SHORTN(w === 0 ? M.h : M.a) })) + (txIsLeague(M) ? ' ' + (kfBlitzOnce(L, i) || '') : '');
  } else return;
  kfPush(L, i, { cue, txt: txCap(txt).trim(), goal, urg: e.t, min: e.t === 'ft' ? 'Ende' : minuteTxt(e.h, e.c) });
}
function kfOpen(L) {
  const K = L.kf; const comps = [...new Set(L.Ms.map(M => { const C = txComp(M); return C.cup ? C.n : C.n; }))];
  const myI = L.Ms.findIndex(M => typeof isMine === 'function' && isMine([M.h, M.a]));
  const n = L.Ms.length; const first = myI >= 0 ? myI : 0;
  const lst = L.Ms.map(M => `${SHORTN(M.h)} gegen ${SHORTN(M.a)}`); const lt = lst.length <= 1 ? lst[0] : lst.slice(0, -1).join(', ') + ' und ' + lst[lst.length - 1];
  kfPush(L, -1, { cue: 'Die Konferenz', txt: txCap(`Herzlich willkommen zur ${comps.length !== 1 ? 'großen Konferenz' : /Pokal/.test(comps[0]) ? 'Pokal-Konferenz' : /League|Liga/.test(comps[0]) && L.Ms.some(M => txComp(M).cup) ? 'Europapokal-Konferenz' : comps[0] + '-Konferenz'}! ${txNum(n) === 'zwei' ? 'Zwei' : txCap(txNum(n))} Spiele, ${txNum(n)} Stadien, und wir sind überall live dabei. Auf dem Programm: ${lt}. Am Mikrofon im Studio: ${K.host}. Wir beginnen ${K.pl[first].in}.`), studio: true });
  K.cur = -1; K.opened = true; K.first = first;
}
function kfHT(L) {
  const K = L.kf; kfPush(L, -1, { cue: 'Die Pausenrunde', txt: txCap(kfU(K, ['Halbzeit in allen Stadien! Zeit für die Pausenrunde.', 'Pause überall – wir machen die Runde durch die Stadien.', 'Halbzeit! Die Zwischenstände im Überblick.'], 'ph')), studio: true, ht: 1 });
  L.Ms.forEach((M, i) => {
    const sc = kfSc(M, L); const g = txGoalsTo(M, 1, 1e9); const sc2 = g.length ? 'Tore: ' + g.map(x => `${LN(x.p)} (${kfMin(x)}.)`).join(', ') + '.' : '';
    const st = M.st || {}; const sh = st.sh || [0, 0]; const s = sh[0] > sh[1] + 3 ? 0 : sh[1] > sh[0] + 3 ? 1 : -1;
    const one = s >= 0 ? `${SHORTN(s === 0 ? M.h : M.a)} war die aktivere Mannschaft, ${sh[s]}:${sh[1 - s]} Torschüsse.` : kfU(K, ['Eine ausgeglichene erste Hälfte.', 'Beide Teams auf Augenhöhe.', 'Keine Mannschaft konnte sich klar absetzen.'], 'h1');
    kfPush(L, i, { cue: K.pl[i].n, txt: txCap(`${SHORTN(M.h)} ${sc[0]}:${sc[1]} ${SHORTN(M.a)}. ${sc2} ${one}`).replace(/\s+/g, ' '), ht: 1 });
  });
  const lg = L.Ms.find(M => txIsLeague(M)); if (lg) { const t = kfTableTalk(L, lg, 'ht'); if (t) kfPush(L, -1, { cue: 'Blitztabelle', txt: t, studio: true, ht: 1 }); }
  K.cur = -1; K.v.forEach((v, i) => { const M = L.Ms[i]; while (v.ei < M.ev.length && kfVis(L, M.ev[v.ei])) v.ei++; v.heat = 0; });
}
function kfTableTalk(L, M, when) {
  const lid = txLg(M); const before = table(lid); if (!before.some(r => r.sp > 0)) return null;
  const after = txTable(lid, txLiveExtra(M, L)); const n = after.length; const top = after[0], last = after[n - 1];
  const parts = [];
  if (before[0].id !== top.id) parts.push(`${when === 'ft' ? 'Neuer Tabellenführer' : 'Stand jetzt neuer Tabellenführer'}: ${SHORTN(top.id)} mit ${top.pk} Punkten!`);
  else parts.push(`An der Spitze ${when === 'ft' ? 'bleibt' : 'steht weiterhin'} ${SHORTN(top.id)} mit ${top.pk} Punkten.`);
  const mov = after.map((r, k) => ({ id: r.id, d: txPlace(before, r.id) - (k + 1) })).filter(x => Math.abs(x.d) >= 2).sort((a, b) => Math.abs(b.d) - Math.abs(a.d))[0];
  if (mov) parts.push(`${mov.d > 0 ? 'Großer Sprung' : 'Absturz'}: ${SHORTN(mov.id)} ${mov.d > 0 ? 'klettert' : 'rutscht'} ${when === 'ft' ? '' : 'in der Blitztabelle '}auf Rang ${txPlace(after, mov.id)}.`);
  parts.push(`${when === 'ft' ? 'Das Schlusslicht ist' : 'Unten steht im Moment'} ${SHORTN(last.id)}.`);
  return parts.join(' ').replace(/\s+/g, ' ');
}
function kfFinal(L) {
  const K = L.kf; const res = L.Ms.map(M => { const sc = kfSc(M, L); const pe = M.ev.find(x => x.t === 'psoEnd'); return `${SHORTN(M.h)} ${sc[0]}:${sc[1]}${pe ? ` i.E. (${pe.s[0]}:${pe.s[1]})` : M.et ? ' n.V.' : ''} ${SHORTN(M.a)}`; });
  kfPush(L, -1, { cue: 'Die Schlusskonferenz', txt: txCap(`Alle Spiele sind beendet! Die Ergebnisse: ${res.join(', ')}.`), studio: true, ft: 1 });
  const lg = L.Ms.find(M => txIsLeague(M)); if (lg) { const t = kfTableTalk(L, lg, 'ft'); if (t) kfPush(L, -1, { cue: 'Die Tabelle', txt: t, studio: true, ft: 1 }); }
  kfPush(L, -1, { cue: 'Ende der Konferenz', txt: kfU(K, [`Das war die Konferenz. Im Studio verabschiedet sich ${K.host} – bis zum nächsten Mal!`, `Damit sind wir am Ende. ${K.host} sagt tschüss und danke fürs Zuhören!`, `Das war's aus den Stadien. Bis bald, sagt ${K.host}!`], 'by'), studio: true, ft: 1 });
}
// ---------- Regie: läuft bei jedem Takt der Live-Uhr ----------
const KF_HEAT = { save: 0.8, miss: 0.7, block: 0.5, corner: 0.3, counter: 0.4, fastbreak: 0.4, yel: 0.3, sub: 0.2, foul: 0.1, fk: 0.4, cross: 0.15, gegenpress: 0.2, scene: 0.2 };
function kfTick(L) {
  try {
    if (!L || !L.Ms || L.Ms.length < 2 || L.lab) return;
    const K = kfInit(L); const key = kfKey(L);
    if (!K.opened) { kfOpen(L); return; }
    // neue Ereignisse: dringende Meldungen in die Warteschlange, sonst „Brennwert“ sammeln
    L.Ms.forEach((M, i) => { const v = K.v[i]; while (v.gi < M.ev.length && kfVis(L, M.ev[v.gi])) { const e = M.ev[v.gi++];
      if (e.t === 'goal' || e.t === 'et' || e.t === 'nogoal' || e.t === 'pen' || e.t === 'pensave' || e.t === 'penmiss' || e.t === 'red' || e.t === 'gelbrot' || e.t === 'ft') K.q.push({ i, e });
      else if (e.t === 'post') v.heat += 2.5; else if ((e.t === 'save' || e.t === 'miss') && (e.xg || 0) >= 0.2) v.heat += 2.2; else v.heat += KF_HEAT[e.t] || 0; } });
    // Halbzeit überall
    if (L.half === 1 && !K.htDone && L.Ms.every(M => M.phase !== 'live' || M.half > 1) && L.Ms.every(M => M.ev.every(e => kfVis(L, e)))) { while (K.q.length) kfUrgent(L, K.q.shift()); K.htDone = 1; kfHT(L); return; }
    if (!K.ftDone && L.Ms.every(M => M.phase === 'ft') && L.Ms.every(M => M.ev.every(e => kfVis(L, e)))) { while (K.q.length) kfUrgent(L, K.q.shift()); K.ftDone = 1; kfFinal(L); return; }
    if (K.q.length) { kfUrgent(L, K.q.shift()); return; }
    if (L.half === 2 && K.htDone && !K.h2 && L.clock > HALF + 5) { K.h2 = 1; kfPush(L, -1, { cue: 'Die zweite Halbzeit', txt: kfU(K, ['Weiter geht es in allen Stadien, die zweite Halbzeit läuft!', 'Die Teams sind zurück, überall rollt wieder der Ball.', 'Wiederanpfiff in allen Stadien – und wir sind wieder mittendrin.'], 'h2'), studio: true }); K.cur = -1; return; }
    if (L.half === 1 && L.clock < 20) return;
    const live = L.Ms.map((M, i) => i).filter(i => L.Ms[i].phase === 'live' && L.Ms[i].half === L.half); if (!live.length) return;
    const lateAll = L.half === 2 && L.clock > 80 * 60;
    const gap = lateAll ? 18 : 30; const realGap = L.speed >= 100 ? 2400 : 3500;
    if (key - K.key < gap) return; if (!L.noRT && K.rt > 0 && kfNow() - K.rt < realGap) return;
    const myI = L.Ms.findIndex(M => typeof isMine === 'function' && isMine([M.h, M.a]));
    let best = -1, bs = -1e9;
    for (const i of live) {
      const M = L.Ms[i], v = K.v[i]; const sc = kfSc(M, L); const since = Math.min(600, key - v.lc) / 60;
      let s = since * 1.2 + v.heat + (i === myI ? 1.2 : 0) + (!v.n ? 3 + (i === (K.first || 0) ? 2 : 0) : 0);
      if (lateAll && Math.abs(sc[0] - sc[1]) <= 1) s += 1.5;
      if (i === K.cur) s += K.stay < 2 && v.heat >= 2.5 ? 1.5 : -4;
      s += (txH32(M.h + Math.floor(key / 30)) % 100) / 400;
      if (s > bs) { bs = s; best = i; }
    }
    const mnow = Math.floor(L.clock / 60); if (!K.st) K.st = {}; const slot = [30, 60, 80].find(x => mnow >= x && mnow < x + 4 && !K.st[x]); if (slot && kfStudioTable(L)) { K.st[slot] = 1; return; }
    if (best >= 0) kfSegment(L, best);
  } catch (err) { console.error(err); }
}
function kfHtml(L) {
  const K = L.kf; if (!K || !K.seg.length) return '<div class="empty">Die Konferenz beginnt mit dem Anpfiff.</div>';
  return K.seg.slice(0, 140).map(s => { const M = s.i >= 0 ? L.Ms[s.i] : null;
    return `<div class="kf ${s.goal ? 'goal' : ''} ${s.studio ? 'studio' : ''}"><div class="kfc">📻 ${esc(s.cue || '')}</div>${M ? `<div class="kfm">${esc(s.min || '')}${s.min ? ' · ' : ''}${esc(SHORTN(M.h))} ${s.sc ? s.sc[0] + ':' + s.sc[1] : ''} ${esc(SHORTN(M.a))}</div>` : ''}<div class="kft"><b>${esc(s.rep)}:</b> ${esc(s.txt)}</div></div>`; }).join('');
}
