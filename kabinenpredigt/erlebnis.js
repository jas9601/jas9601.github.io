// Kabinenpredigt – Erlebnis: Wetter und Stimmung, Kabinenansprache vor dem Spiel, Deadline Day, Saisonvorbereitung, Spieler als Menschen, Saisonrückblick
'use strict';

// ---------- Wetter, Zuschauer, Flutlicht, Choreos ----------
const WX_T = { 1: 2, 2: 3, 3: 7, 4: 12, 5: 16, 6: 20, 7: 22, 8: 22, 9: 17, 10: 12, 11: 6, 12: 3 };
const WX_LAND = { DE: 0, EN: 1, ES: 7, IT: 6, FR: 3 };
const WX_N = { sonne: '☀️ Sonnig', wolken: '⛅ Bewölkt', regen: '🌧️ Regen', starkregen: '⛈️ Starkregen', schnee: '❄️ Schneefall', nebel: '🌫️ Nebel', wind: '💨 Windig', hitze: '🥵 Hitze' };
function wxGen(c, day, t) {
  const [, mo] = ymd(day); const land = (c && c.land) || 'DE';
  let tmp = Math.round(WX_T[mo] + (WX_LAND[land] || 0) + gauss(0, 3.5) - (t >= 1200 ? 3 : 0));
  const wet = land === 'EN' ? 0.4 : land === 'ES' ? 0.12 : 0.28;
  let k = 'wolken'; const r = rnd();
  if (tmp >= 29) k = 'hitze';
  else if (r < wet) k = tmp <= 0 ? 'schnee' : rnd() < 0.2 ? 'starkregen' : 'regen';
  else if ((mo >= 11 || mo <= 1) && r < wet + 0.08) k = 'nebel';
  else if (r < wet + 0.16) k = 'wind';
  else if (r < wet + 0.5) k = 'sonne';
  return { k, tmp };
}
/* Zustand des Rasens, 0 = Teppich, 1 = Acker (Jascha 1.1.27): Sommerpause heilt alles, ab Herbst wächst kaum etwas nach. Geld entscheidet über Pflege, Licht und Hybridrasen und darüber, wie oft neu verlegt wird
   (Leipzig tauschte früher zweimal je Saison, Hannover im November und wieder im Februar, Magdeburg zehn Jahre gar nicht). Im Winter verlegter Rasen wächst nicht immer an, dann ist er im März wieder hin (Magdeburg 2019). */
function rasenPlan(c) { let k = 11; for (const z of String(c.name)) k = (k * 31 + z.charCodeAt(0)) % 9973; const pfl = (k * 37 % 997) / 997, q = Math.max(clamp((repOf(c) - 30) / 45, 0, 1), / II$/.test(c.name) ? 0.55 : 0); /* der Platzwart zählt auch: Dortmund II hatte den besten Rasen der 3. Liga */ let h = 7; for (const z of String(c.id) + 'r' + G.season) h = (h * 31 + z.charCodeAt(0)) % 9973; const z = n => ((h * (n * 2 + 3) * 17 + n * 131) % 997) / 997; const T = [];
  if (z(1) < 0.05 + 0.35 * q) T.push([4.3 + z(2) * 0.9, 0]); if (z(3) < 0.12 + 0.6 * q) T.push([5.9 + z(4) * 1.2, z(5) < 0.35 - 0.25 * q ? 1 : 0]); return { q, T, pfl, eig: z(6) }; }
function rasenStand(c, day) { if (!c) return 0.1; const [, mo, da] = ymd(day == null ? G.day : day), t = (mo - 7 + 12) % 12 + (da - 1) / 31, P = rasenPlan(c); /* Monate seit dem 1. Juli */
  const J = [0.04, 0.06, 0.12, 0.22, 0.36, 0.54, 0.72, 0.86, 0.74, 0.56, 0.48, 0.2, 0.04], u = Math.floor(t), K = x => { const i = Math.floor(x); return J[i] + (J[i + 1] - J[i]) * (x - i); }; let w = K(t);
  for (const [tv, schlecht] of P.T) if (t >= tv) { const d = t - tv; w = schlecht ? K(t) * clamp(0.15 + d * 0.55, 0.15, 1.05) : Math.min(w, K(t) * clamp(0.15 + d * 0.2, 0.15, 0.8)); }
  w *= (0.98 - 0.76 * P.q) * (0.45 + 0.85 * P.pfl) + 0.2 * (P.eig - 0.5) * (1 - 0.6 * P.q); if (P.q > 0.82) w = Math.min(w, 0.12 + 0.12 * P.eig); return Math.round(clamp(w, 0.02, 0.95) * 100) / 100; }
const rasenWort = r => r < 0.16 ? 'Teppich' : r < 0.35 ? 'guter Rasen' : r < 0.55 ? 'bespielter Rasen' : r < 0.72 ? 'holpriger Rasen' : 'Acker';
function wxOf(x) { if (!x) return null; if (!x.m[8]) { const H = G.clubs[x.m[0]]; x.m[8] = wxGen(H, G.day, x.m[5]); } return x.m[8]; }
const CHOREO = ['Die Kurve zeigt eine riesige Blockfahne mit dem Vereinswappen – Gänsehaut!', 'Zehntausende Fahnen färben die Tribüne in den Vereinsfarben.', 'Eine Choreo über die gesamte Hintertortribüne: „Gemeinsam bis zum Ende“.', 'Pyro-freie Lichtshow: Das ganze Stadion leuchtet mit Handylichtern.', 'Ein riesiges Banner rollt sich über die Kurve: „Diese Stadt, dieser Verein!“'];
function matchAtmo(M, opt) {
  const H = G.clubs[M.h], A = G.clubs[M.a]; if (!H || !A) return;
  const x = matchesOn(G.day).find(q => q.m[0] === M.h && q.m[1] === M.a);
  const w = (x && wxOf(x)) || wxGen(H, G.day, 930);
  const lid = x ? x.lid : H.league; const cup = typeof isCup === 'function' && isCup(lid);
  const eu = cup && CUPS[lid] && CUPS[lid].eu; const R = cup && x ? G.cups[lid].rounds[x.ri] : null;
  const derby = typeof isDerby === 'function' && isDerby(H, A);
  const big = derby || (eu && R && (R.ko || /Finale/.test(R.n))) || (R && R.final) || (H.str + A.str > 160);
  const cap = (typeof capOf === 'function' ? capOf(H) : 30) * 1000;
  const L = typeof LG_ECO !== 'undefined' ? LG_ECO[ecoKey(H)] : null;
  let fill = (L ? L.fill : 0.85) * (0.85 + 0.3 * ((H.fan || 60) / 100)) + (big ? 0.15 : 0) + (eu ? 0.06 : 0) + (R && R.test ? -0.6 : 0);
  if (w.k === 'starkregen' || w.k === 'schnee') fill -= 0.05;
  const att = Math.round(Math.min(cap, (typeof fuellTsd === 'function' ? fuellTsd(H, Math.min(cap, cap * clamp(fill, 0.15, 1.05)) / 1000) * 1000 * (big ? 1.1 : 1) : cap * clamp(fill, 0.15, 1.05))) / 100) * 100; const sold = att >= cap * 0.995;
  const light = (x ? x.m[5] : 930) >= 1110;
  M.wx = { k: w.k, tmp: w.tmp, att, sold, light, big, derby, eu, tod: x ? x.m[5] : 930 };
  // Wirkung auf die Simulation
  M.ras = M.neutral ? 0.05 : rasenStand(H);
  M.wxP = { regen: 1.06, starkregen: 1.14, schnee: 1.12, nebel: 1.03, wind: 1.08, hitze: 1.02 }[w.k] || 1;
  const sp = { starkregen: 0.97, schnee: 0.95, hitze: 0.97 }[w.k] || 1;
  for (const T of M.T) for (const m of T.pl) m.wxs = sp;
  if (M.neutral) M.T.forEach(T => T.pl.forEach(m => m.hb = 1));
  else if (big || sold) for (const m of M.T[0].pl) m.hb = Math.max(m.hb || 1, 1.025);
  try { fsAtmo(M); } catch (e) { console.error(e); }
  // Kabinenansprache vor dem Spiel
  const my = myClub();
  if (my && G.preTalk && G.preTalk.d === G.day && (M.h === my.id || M.a === my.id)) { const side = M.h === my.id ? 0 : 1; M.preTalkRes = preTalk(M, side, G.preTalk.k); G.preTalk = null; }
}
function atmoText(M) {
  const w = M.wx; if (!w) return '';
  const H = G.clubs[M.h];
  const wt = { sonne: w.light ? `Bei klarem Himmel und ${w.tmp} Grad` : `Bei strahlendem Sonnenschein und ${w.tmp} Grad`, wolken: `Unter grauem Himmel bei ${w.tmp} Grad`, regen: `Bei Nieselregen und ${w.tmp} Grad`, starkregen: `Bei strömendem Regen – der Platz steht teilweise unter Wasser –`, schnee: `Bei Schneefall und ${w.tmp} Grad, der Rasen ist weiß gesprenkelt,`, nebel: `Im dichten Nebel`, wind: `Bei böigem Wind und ${w.tmp} Grad`, hitze: `Bei drückender Hitze von ${w.tmp} Grad`, }[w.k];
  let s = `${wt}${w.light ? ' unter Flutlicht' : ''} ${w.sold ? 'vor ausverkauftem Haus' : 'vor ' + w.att.toLocaleString('de-DE') + ' Zuschauern'}${M.neutral ? ' auf neutralem Platz' : ''}.`;
  const fst = typeof fsText === 'function' ? fsText(M) : ''; if (fst) s += fst;
  else if (w.big && !M.neutral && rnd() < 0.85) s += ' ' + pick(CHOREO);
  else if (w.eu && w.light) s += ' Die Hymne verklingt, Europapokal-Atmosphäre pur.';
  if (M.ras > 0.55) s += M.ras > 0.72 ? ' Der Platz ist ein Acker, da verspringt heute mancher Ball.' : ' Der Rasen hat schon bessere Tage gesehen.';
  if (M.preTalkRes) s += ' ' + preTalkText(M.preTalkRes);
  return s;
}
// ---------- Kabinenansprache vor dem Spiel ----------
const PRE_TALK = { motiv: 'Motivieren', ruhe: 'Ruhe und Fokus', druck: 'Druck machen', locker: 'Locker bleiben', respekt: 'Gegner nicht unterschätzen' };
function preTalk(M, side, kind) {
  const my = G.clubs[side === 0 ? M.h : M.a], opp = G.clubs[side === 0 ? M.a : M.h];
  const E = typeof expPts === 'function' ? expPts(my, opp, side === 0) : 1.4; const fav = E > 1.8, dog = E < 1.0;
  const base = { motiv: dog ? 0.35 : 0.2, ruhe: fav ? 0.15 : 0.2, druck: fav ? 0.25 : dog ? -0.15 : 0.1, locker: dog ? 0.3 : fav ? -0.1 : 0.1, respekt: fav ? 0.35 : dog ? -0.05 : 0.15 }[kind] || 0;
  let sum = 0; const res = [];
  for (const m of M.T[side].pl) {
    const ch = (m.p.cha - 50) / 100, am = (m.p.amb - 50) / 100, nerv = (m.p.a[AI.ner] - 50) / 100;
    let v = base * 0.7 + gauss(0, 0.12);
    if (kind === 'druck') v += am * 0.4 - (nerv < 0 ? 0.3 : 0);
    if (kind === 'locker') v += nerv < 0 ? 0.2 : -0.05;
    if (kind === 'motiv') v += ch * 0.15;
    m.mor = clamp(m.mor + v, -1, 1); sum += v; res.push([m, v]);
  }
  return { k: kind, avg: sum / Math.max(1, res.length) };
}
function preTalkText(r) { const a = r.avg; return `In der Kabine setzte der Trainer auf „${PRE_TALK[r.k]}“ – ${a > 0.25 ? 'die Mannschaft brennt.' : a > 0.08 ? 'die Worte kommen an.' : a > -0.05 ? 'ohne große Wirkung.' : 'manche wirken verunsichert.'}`; }

// ---------- Deadline Day ----------
function dlFactor() { if (frAn()) return 1;  if (typeof windowInfo !== 'function') return 1; const w = windowInfo(); if (!w.open) return 1; const left = w.end - G.day; return left <= 0 ? 3 : left <= 2 ? 1.8 : 1; }
const DL_POSTS = ['🚨 DEADLINE DAY! Die Faxgeräte laufen heiß. Was geht noch?', '✈️ Privatjet gelandet – ein Spieler ist auf dem Weg zum Medizincheck. Mehr bald.', '🩺 Medizincheck läuft. Mehr darf ich noch nicht sagen. 👀', '⏰ Noch wenige Stunden. Mehrere Klubs basteln an Last-Minute-Deals.', '📠 Das Fax kam angeblich drei Minuten zu spät. Drama!'];
function deadlineDay() {
  if (typeof windowInfo !== 'function' || typeof mdPost !== 'function') return;
  const w = windowInfo(); if (!w.open) return; const left = w.end - G.day; const my = myClub(); if (!my) return;
  if (left === 0) { news('transfer', `🚨 Deadline Day: Heute schließt das ${w.name}-Transferfenster. Letzte Chance für Transfers!`); for (let i = 0; i < 3; i++) mdPost('trans', DL_POSTS[i] + (i === 0 ? ' #DeadlineDay' : ''), { club: my, f: 0.6 }); }
  else if (left === 2) news('transfer', `Noch drei Tage bis zum Ende des ${w.name}-Transferfensters. Jetzt wird es hektisch.`);
}

// ---------- Saisonvorbereitung: Trainingslager und Testspiele ----------
const CAMPS = [
  { k: 'teg', n: 'Tegernsee (Bayern)', c: 0.15e6, tac: 4, mor: 2, hap: 2, d: 'Kurze Wege, solide Bedingungen' },
  { k: 'zil', n: 'Zillertal (Österreich)', c: 0.35e6, tac: 6, mor: 3, hap: 3, d: 'Höhenluft, Ausdauer und Ruhe' },
  { k: 'mar', n: 'Marbella (Spanien)', c: 0.6e6, tac: 5, mor: 5, hap: 5, d: 'Sonne, Topplätze, Teambuilding' },
  { k: 'usa', n: 'USA-Tour', c: -2.5e6, tac: 2, mor: 1, hap: -2, fit: -6, d: 'Viel Geld für den Verein, aber Reisestress' },
];
const CAMP_ORT = { OZ: ['Nouméa (Neukaledonien)', 'Queenstown (Neuseeland)', 'Gold Coast (Australien)', 'Asien-Tour'], SA: ['Atibaia (Brasilien)', 'Bogotá (Kolumbien)', 'Punta del Este (Uruguay)', 'USA-Tour'], NA: ['San Antonio (Texas)', 'Toluca (Mexiko)', 'Cancún (Mexiko)', 'Europa-Tour'], AS: ['Chiang Mai (Thailand)', 'Sapporo (Japan)', 'Dubai (Emirate)', 'Europa-Tour'], AF: ['Sousse (Tunesien)', 'Ifrane (Marokko)', 'Kapstadt (Südafrika)', 'Golf-Tour'] };
const campOrt = cp => { const my = myClub(), O = my && CAMP_ORT[(FERN_N[my.land] || [0, ''])[1]]; return O ? O[CAMPS.indexOf(cp)] : cp.n; };
function prepPlan() { // Juli für Sommer-Herbst-Ligen, sonst die Wochen vor dem eigenen Ligastart
  const my = myClub(), [y, m] = ymd(G.day), j = my && FEL[my.league] && auJ(my.league); if (!j) return { s: G.season, d: [satOnOrAfter(dayOf(y, 7, 8)), satOnOrAfter(dayOf(y, 7, 18)), satOnOrAfter(dayOf(y, 7, 28))], c: dayOf(y, 7, 12), offen: m === 7 };
  const L = G.leagues[my.league], oz = my.league === 'OZ1'; let st = auFenster(my.league, y)[0], jj = y; if (st - 5 <= G.day) { st = auFenster(my.league, y + 1)[0]; jj = y + 1; } const fertig = !L.rounds.length || L.rounds.every(roundDone) || jj === y; return { s: 'j' + jj, d: (oz ? [-122, -94, -66, -45, -28, -17, -8] : [-28, -17, -8]).map(o => satOnOrAfter(st + o)), c: st - 25, offen: fertig && G.day < st - 5 && st - G.day < (oz ? 215 : 60) };
}
function prepState() { const s = prepPlan().s; if (!G.prep || G.prep.s !== s) G.prep = { s, camp: null, tests: [] }; return G.prep; }
function campCost(cp) { const my = myClub(); const f = my.tier === 1 ? 1 : my.tier === 2 ? 0.5 : 0.25; return cp.k === 'usa' ? cp.c * (my.tier === 1 && repOf(my) > 72 ? 1 : 0.3) : cp.c * f; }
function bookCamp(k) {
  const my = myClub(); const P = prepState(); if (P.camp) return 'Schon gebucht';
  const cp = CAMPS.find(x => x.k === k); const [y] = ymd(G.day);
  const d0 = Math.max(G.day + 1, prepPlan().c), d1 = d0 + 7;
  const cost = campCost(cp); my.money -= cost; book(my, cost >= 0 ? 'ops' : 'spo', Math.abs(cost));
  P.camp = { k, d0, d1, done: false };
  news('training', cost < 0 ? `Die ${campOrt(cp)} ist gebucht (${fmtDate(d0)}–${fmtDate(d1)}). Einnahmen: ${money(-cost)}.` : `Trainingslager in ${campOrt(cp)} gebucht: ${fmtDate(d0)} bis ${fmtDate(d1)}. Kosten ${money(cost)}.`);
  return null;
}
function testOpps() {
  const my = myClub(); const out = [];
  if (my.land !== 'DE' && G.fe) { const kk = (FERN_N[my.land] || [0, 'EU'])[1], L = []; for (const id in FEL) { const D = FEL[id]; if (D.ol || D.tier > 2 || id === my.league) continue; const k2 = (FERN_N[D.land] || [0, ''])[1], nah = D.land === my.land ? 0 : k2 === kk || (kk === 'OZ' && (D.land === 'AU' || D.land === 'NZ')) ? 1 : 2; if (nah === 2) continue; for (const i of G.fe.L[id] || []) { const q = Math.abs(feStr(i) - my.str); L.push([i, q + nah * 2 + (q > 11 ? 20 : 0) + rnd() * 7]); } } return L.sort((a, b) => a[1] - b[1]).slice(0, 10).map(([i]) => { const v = feVoll(i); return v ? v.id : '#' + i; }); }
  const all = Object.values(G.clubs).filter(c => c !== my && !c.ii && !c.amat);
  const near = all.filter(c => c.land === 'DE' && c.tier >= 3).sort((a, b) => kmDist(coordOf(a), coordOf(my)) - kmDist(coordOf(b), coordOf(my))).slice(0, 3);
  const lvl = all.filter(c => c.land === 'DE' && Math.abs((c.str || 50) - (my.str || 50)) < 8 && c.league !== my.league).sort(() => rnd() - 0.5).slice(0, 2);
  const intl = all.filter(c => !c.league || c.land !== 'DE').filter(c => Math.abs((c.str || 50) - (my.str || 50)) < 12).sort(() => rnd() - 0.5).slice(0, 3);
  return near.concat(lvl, intl).map(c => c.id);
}
function bookTest(oppId, i) {
  const my = myClub(); const P = prepState(); const [y] = ymd(G.day);
  const dates = prepPlan().d; if (String(oppId)[0] === '#') { const roh = oppId; oppId = feWecken(+oppId.slice(1), true).id; if (typeof UI !== 'undefined' && UI.testOpps) UI.testOpps.l = UI.testOpps.l.map(x => x === roh ? oppId : x); }
  let d = dates[i]; if (d <= G.day) return 'Termin schon vorbei';
  if (P.tests.some(t => t.i === i)) return 'Termin schon belegt'; if (!oppId) return 'Kein Gegner frei';
  if (!G.cups) G.cups = {};
  if (!G.cups.TEST) G.cups.TEST = { id: 'TEST', rounds: [], teams: [] };
  const home = rnd() < 0.6 || G.clubs[oppId].tier >= 4;
  const R = { d, n: 'Testspiel', test: 1, m: [] };
  placeRound(R, [home ? [my.id, oppId] : [oppId, my.id]], [0, 1, -1], [930]);
  G.cups.TEST.rounds.push(R); G.cups.TEST.alive = (G.cups.TEST.alive || []).concat(oppId); P.tests.push({ i, opp: oppId, d: mDay(R, R.m[0]) });
  news('spiel', `Testspiel vereinbart: ${home ? 'gegen' : 'bei'} ${G.clubs[oppId].name} am ${fmtDate(mDay(R, R.m[0]))}.`);
  return null;
}
function prepDay() {
  if (G.cups && G.cups.TEST && G.cups.TEST.alive && G.cups.TEST.alive.length) G.cups.TEST.alive = G.cups.TEST.alive.filter(x => G.cups.TEST.rounds.some(r => r.m.some(m => m[2] == null && (m[0] === x || m[1] === x))));
  const P = G.prep; const my = myClub(); if (!P || !my || !P.camp || P.camp.done) return;
  if (G.day === P.camp.d0) news('training', `Die Mannschaft ist im Trainingslager angekommen (${campOrt(CAMPS.find(c => c.k === P.camp.k))}).`);
  if (G.day >= P.camp.d1) {
    const cp = CAMPS.find(c => c.k === P.camp.k); P.camp.done = true;
    my.tac = clamp((my.tac || 40) + cp.tac, 0, 100); my.mor = clamp((my.mor || 60) + cp.mor, 10, 95);
    let inj = null;
    for (const id of my.players) { const p = G.players[id]; if (!p) continue; p.hap = clamp(happyOf(p) + cp.hap, 1, 99); if (cp.fit) p.fit = clamp(p.fit + cp.fit, 40, 100); if (!inj && rnd() < 0.015 * (p.inj / 50)) { p.injD = ri(4, 14); p.injT = pick(['Muskelfaserriss', 'Bänderdehnung', 'Prellung']); inj = p; } }
    news('training', `Trainingslager beendet: Taktikverständnis +${cp.tac}, Stimmung ${cp.mor >= 3 ? 'deutlich besser' : 'etwas besser'}.${inj ? ` Wermutstropfen: ${inj.fn} ${inj.ln} hat sich verletzt (${inj.injT}).` : ''}`);
    if (typeof mdPost === 'function') mdPost('c:' + my.id, cp.k === 'usa' ? `${campOrt(cp) === 'USA-Tour' ? 'Thank you, USA! 🇺🇸 ' : ''}Eine tolle Tour geht zu Ende. ${mdTag(my)}` : `Trainingslager in ${campOrt(cp).split(' (')[0]}: harte Arbeit, beste Stimmung! 💪 ${mdTag(my)}`, { f: 1 });
  }
}

// ---------- Spieler als Menschen ----------
const bday = p => (p.id * 37) % 365;
function humanDay() {
  const my = myClub(); if (!my) return;
  const doy = G.day - dayOf(ymd(G.day)[0], 1, 1);
  for (const id of my.players) {
    const p = G.players[id]; if (!p) continue;
    if (bday(p) === doy) { const a = age(p, G.season) + (ymd(G.day)[1] >= 7 ? 1 : 0); p.hap = clamp(happyOf(p) + 2, 1, 99); if (a % 5 === 0 || ovr(p) >= (my.str || 60)) { news('gespraech', `🎂 ${p.fn} ${p.ln} feiert heute seinen ${a}. Geburtstag. Die Mannschaft gratuliert.`); if (typeof mdPost === 'function') mdPost('c:' + my.id, `Alles Gute zum ${a}. Geburtstag, ${p.fn}! 🎂🎉 ${mdTag(my)}`, { f: 0.6 }); } }
  }
  // Heimweh bei jungen Auslandsprofis (etwa monatlich geprüft)
  if (ymd(G.day)[2] === 15) for (const id of my.players) {
    const p = G.players[id]; if (!p || age(p, G.season) > 21 || p.nat === (my.land === 'EN' ? 'EN' : my.land) || p.hw === G.season) continue;
    if (rnd() < 0.12) { p.hw = G.season; p.hap = clamp(happyOf(p) - 6, 1, 99); news('gespraech', `${p.fn} ${p.ln} (${age(p, G.season)}) soll unter Heimweh leiden. Ein Gespräch könnte helfen.`); }
  }
}

// ---------- Saisonrückblick und Meisterfeier ----------
function seasonReview(T) {
  const my = myClub(); if (!my || typeof mdArticle !== 'function') return;
  const lid = my.league; const t = T && T[lid]; if (!t) return;
  const pl = t.indexOf(my.id) + 1; const champ = G.clubs[t[0]];
  const ps = my.players.map(id => G.players[id]).filter(p => p && p.st);
  const top = ps.slice().sort((a, b) => (b.st.g || 0) - (a.st.g || 0))[0];
  const best = ps.filter(p => p.st.rn >= 10).sort((a, b) => b.st.rt / b.st.rn - a.st.rt / a.st.rn)[0];
  const hist = (G.um && G.um.hist) || []; const w = hist.filter(h => h.pts === 3).length;
  const cupW = G.cupWin ? Object.entries(G.cupWin).filter(([, v]) => v === my.id).map(([k]) => CUPS[k].n) : [];
  const ss = saisonTxt(lid);
  if (pl === 1) {
    news('wichtig', `🏆 ${my.name} ist Meister ${ss}! Die Schale gehört euch!`);
    my.fan = clamp((my.fan || 60) + 8, 3, 99); if (G.um) G.um.boardC = clamp(G.um.boardC + 15, 0, 100); if (G.vb) G.vb.mem = clamp(G.vb.mem + 12, 0, 100);
    mdArticle('Abseits-Blatt', 'boul', 'MEISTER!!!', `${my.name} holt den Titel ${ss}`, [`Es ist vollbracht! ${my.name} krönt eine große Saison mit der Meisterschaft.`, `Auf dem Rathausbalkon in ${typeof mdCity === 'function' ? mdCity(my) : my.name} feierten Mannschaft und ${G.manager.name} mit Tausenden Fans.`, top ? `${top.fn} ${top.ln} traf ${top.st.g} Mal – ein Held der Saison.` : '']);
    if (typeof mdPost === 'function') mdPost('c:' + my.id, `🏆 MEISTER ${ss}! Danke an jeden Einzelnen! ${mdTag(my)} 🍺`, { f: 5 });
  }
  mdArticle('Halbzeit-Magazin', 'lokal', `Die Saison ${ss} im Rückblick`, `${my.name}: Platz ${pl}`, [
    `${my.name} beendet die Saison ${ss} auf Platz ${pl}${champ && champ !== my ? `, Meister wurde ${champ.name}` : ''}.`,
    hist.length ? `Aus den letzten Pflichtspielen holte die Mannschaft ${w} Siege.` : '',
    top && top.st.g ? `Bester Torschütze: ${top.fn} ${top.ln} mit ${top.st.g} Treffern.` : '',
    best ? `Konstantester Spieler: ${best.fn} ${best.ln} mit einer Durchschnittsnote von ${(best.st.rt / best.st.rn).toFixed(2).replace('.', ',')}.` : '',
    cupW.length ? `Dazu gab es Silberware: ${cupW.join(' und ')}.` : '',
    `Jetzt beginnt die Sommerpause – und mit ihr das Transferkarussell.`,
  ].filter(Boolean));
}

function erDay() {
  try { deadlineDay(); } catch (e) { console.error(e); }
  try { prepDay(); } catch (e) { console.error(e); }
  try { humanDay(); } catch (e) { console.error(e); }
}
