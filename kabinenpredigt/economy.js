// Kabinenpredigt – Wirtschaft und Transfers (Etappe 3)
// Reputation, Stadien, Einnahmen/Ausgaben, Budgets, Wechselbereitschaft, Ablöse, Verträge, KI-Transfermarkt
'use strict';

// Stadionkapazität in Tausend (echte Werte, gerundet). Alle anderen werden geschätzt.
const STADIUM = {
  'FC Bayern München': 75, 'Borussia Dortmund': 81.4, 'Bayer 04 Leverkusen': 30.2, 'RB Leipzig': 47.1, 'VfB Stuttgart': 60.4, 'Eintracht Frankfurt': 59.5, 'SC Freiburg': 34.7, 'TSG Hoffenheim': 30.2,
  'Borussia Mönchengladbach': 54, 'SV Werder Bremen': 42.1, '1. FSV Mainz 05': 33.3, '1. FC Union Berlin': 22, 'FC Augsburg': 30.7, 'Hamburger SV': 57, '1. FC Köln': 50, 'FC Schalke 04': 62.3,
  'SV Elversberg': 10, 'SC Paderborn 07': 15, 'VfL Wolfsburg': 28.9, 'FC St. Pauli': 29.5, '1. FC Heidenheim': 15, 'Hannover 96': 49, '1. FC Kaiserslautern': 49.3, 'Hertha BSC': 74.5, 'VfL Bochum': 26,
  'SV Darmstadt 98': 17.6, '1. FC Nürnberg': 50, 'Holstein Kiel': 15, '1. FC Magdeburg': 30, 'DSC Arminia Bielefeld': 26.5, 'Karlsruher SC': 34.3, 'SG Dynamo Dresden': 32, 'Eintracht Braunschweig': 23.3,
  'SpVgg Greuther Fürth': 16.6, 'FC Energie Cottbus': 22.5, 'VfL Osnabrück': 15.7, 'Fortuna Düsseldorf': 54.6, 'SC Preußen Münster': 14.3, 'Rot-Weiss Essen': 19.9, 'MSV Duisburg': 31.5, 'F.C. Hansa Rostock': 29,
  'Alemannia Aachen': 32.9, 'SV Wehen Wiesbaden': 15.3, 'SV Waldhof Mannheim': 24.3, 'FC Ingolstadt 04': 15.2, 'SSV Jahn Regensburg': 15.2, '1. FC Saarbrücken': 16, 'SC Verl': 5.2, 'FC Viktoria Köln': 8.3,
  'SV Meppen': 13.7, 'Würzburger Kickers': 13, 'SG Sonnenhof Großaspach': 10, 'SC Fortuna Köln': 14.9, 'TSV Havelse': 5, 'TSV 1860 München': 15, 'Rot-Weiß Oberhausen': 21.3, 'Wuppertaler SV': 23, 'Kickers Offenbach': 20.5,
  'FC Erzgebirge Aue': 16.5, 'Hallescher FC': 15, '1. FC Lokomotive Leipzig': 10.9, 'FC Carl Zeiss Jena': 15, 'FC Rot-Weiß Erfurt': 18.6, 'Chemnitzer FC': 15, 'BFC Dynamo': 10, 'VfB Lübeck': 17.8, 'VfB Oldenburg': 15,
  'SV Sandhausen': 15.4, 'SpVgg Unterhaching': 15, 'SSV Ulm 1846': 17.4, 'KSV Hessen Kassel': 18.7, 'Stuttgarter Kickers': 11.4, '1. FC Schweinfurt 05': 15, 'SpVgg Bayreuth': 21.5, 'FSV Zwickau': 10, 'KFC Uerdingen 05': 12,
  'SV Eintracht Trier': 10, 'FC 08 Homburg': 16, 'SV Babelsberg 03': 10.5, 'BSG Chemie Leipzig': 7, 'Sportfreunde Siegen': 18.5, 'SG Wattenscheid 09': 16.2, 'Wormatia Worms': 6, 'VfR Aalen': 14.5,
  'Manchester United': 74, 'Tottenham Hotspur': 62.8, 'Arsenal': 60.7, 'West Ham United': 62.5, 'Liverpool': 61.3, 'Manchester City': 53.4, 'Newcastle United': 52.3, 'Sunderland': 49, 'Aston Villa': 42.7, 'Chelsea': 40.3, 'Everton': 52.9, 'Leeds United': 37.6,
  'FC Barcelona': 99, 'Real Madrid': 83, 'Atlético Madrid': 70.4, 'Real Betis': 60, 'Valencia': 49, 'Athletic Club': 53, 'Sevilla': 43.8,
  'AC Milan': 75.8, 'Inter': 75.8, 'AS Roma': 70.6, 'Lazio': 70.6, 'Napoli': 54.7, 'Juventus': 41.5,
  'Olympique de Marseille': 67.4, 'Paris Saint-Germain': 47.9, 'Olympique Lyonnais': 59.2, 'LOSC Lille': 50.2, 'RC Lens': 38.2,
  'Benfica': 64.6, 'FC Porto': 50, 'Sporting CP': 50, 'Celtic': 60.4, 'Rangers': 50.8, 'Galatasaray': 52.2, 'Fenerbahçe': 47.4, 'Beşiktaş': 42.6, 'Ajax': 55.9, 'Feyenoord': 47.5, 'PSV Eindhoven': 35, 'Borussia Dortmund II': 3,
};
// Weltweite Strahlkraft großer Namen (zusätzlich zur sportlichen Stärke)
const GIANT = { 'Real Madrid': 6, 'FC Barcelona': 5, 'Manchester United': 6, 'FC Bayern München': 3, 'Juventus': 4, 'AC Milan': 4, 'Inter': 3, 'Paris Saint-Germain': 3, 'Liverpool': 3, 'Borussia Dortmund': 3, 'Chelsea': 2, 'Arsenal': 2, 'Manchester City': 1, 'Atlético Madrid': 1, 'Benfica': 3, 'FC Porto': 3, 'Ajax': 4, 'Celtic': 2, 'Rangers': 1, 'Galatasaray': 2, 'Fenerbahçe': 2, 'Tottenham Hotspur': 1, 'Hamburger SV': 2, 'FC Schalke 04': 3, '1. FC Köln': 1, 'Hertha BSC': 1, 'Borussia Mönchengladbach': 1, '1. FC Kaiserslautern': 1 };

// Ligen: Reputationsabschlag, Gehaltsniveau (wref = Jahresgehalt eines typischen Stammspielers mit Stärke ref), Sichtbarkeit für Marktwerte,
// TV-Geld [Sockel, leistungsabhängig, Kurve], Ticketpreis, Sponsoring (Durchschnitt), sonstige Erträge, Anteil Betriebskosten, Auslastung
const LG_ECO = {
  BL1: { adj: 0, ref: 73.5, wref: 1.8e6, min: 120e3, vis: 1, tv: [32e6, 70e6, 1.2], price: 48, spo: 55e6, son: 15e6, ops: 0.5, fill: 0.97, games: 17 },
  BL2: { adj: -3, ref: 66, wref: 0.62e6, min: 70e3, vis: 0.8, tv: [9e6, 14e6, 1.2], price: 27, spo: 12e6, son: 5e6, ops: 0.55, fill: 0.88, games: 17 },
  BL3: { adj: -8, ref: 59, wref: 0.18e6, min: 30e3, vis: 0.6, tv: [1.3e6, 0.3e6, 1], price: 15, spo: 3.6e6, son: 3.5e6, ops: 0.55, fill: 0.7, games: 19 },
  RL: { adj: -14, ref: 50, wref: 22e3, min: 6e3, vis: 0.45, tv: [0, 0.05e6, 1], price: 9, spo: 0.55e6, son: 0.35e6, ops: 0.42, fill: 0.38, games: 17 },
  OL: { adj: -20, ref: 45.5, wref: 6e3, min: 2e3, vis: 0.35, tv: [0, 0, 1], price: 7, spo: 0.16e6, son: 0.12e6, ops: 0.4, fill: 0.3, games: 17 },
  PL: { adj: 3, ref: 77, wref: 4e6, min: 300e3, vis: 1.25, tv: [105e6, 80e6, 1.2], price: 80, spo: 60e6, son: 20e6, ops: 0.38, fill: 0.97, games: 19 },
  LL: { adj: 1, ref: 75, wref: 1.9e6, min: 150e3, vis: 1.05, tv: [40e6, 130e6, 2], price: 45, spo: 40e6, son: 12e6, ops: 0.42, fill: 0.8, games: 19 },
  SA: { adj: 1, ref: 74.5, wref: 1.6e6, min: 120e3, vis: 1, tv: [30e6, 70e6, 1.3], price: 35, spo: 32e6, son: 10e6, ops: 0.4, fill: 0.78, games: 19 },
  L1: { adj: -1, ref: 73.5, wref: 1.3e6, min: 100e3, vis: 0.95, tv: [12e6, 40e6, 1.3], price: 30, spo: 28e6, son: 10e6, ops: 0.42, fill: 0.78, games: 17 },
  EU: { adj: -4, ref: 73, wref: 1.1e6, min: 50e3, vis: 0.75, tv: [5e6, 25e6, 1.3], price: 25, spo: 12e6, son: 6e6, ops: 0.4, fill: 0.8, games: 17 },
};
const EU_NAT = { PT: 0.75, NL: 0.7, TR: 0.95, BE: 0.65, AT: 0.55, SC: 0.7, GR: 0.55, NO: 0.45, CZ: 0.4, SK: 0.3, HR: 0.4, RS: 0.4, UA: 0.6 };
const ROLE_NAMES = ['Schlüsselspieler', 'Stammspieler', 'Rotationsspieler', 'Ergänzungsspieler', 'Perspektivspieler'];
const START_N = { TW: 1, IV: 2, LV: 1, RV: 1, ZDM: 1, ZM: 2, ZOM: 1, LA: 1, RA: 1, ST: 1 };

function ecoKey(c) { if (!c) return 'EU'; if (c.league) { if (LG_ECO[c.league]) return c.league; return c.tier === 5 ? 'OL' : 'RL'; } return 'EU'; }
function capOf(c) {
  if (c.cap) return c.stSp ? Math.max(0.5, c.cap - c.stSp) : c.cap; // beim Umbau sind Plätze gesperrt
  if (STADIUM[c.name] != null) return STADIUM[c.name];
  if (c.ii) return 3;
  const k = ecoKey(c); if (FEL[k] && !FEL[k].ol) return auPlaetze(c); if (k === 'OL') return Math.round((1.5 + Math.max(0, c.str - 41) * 0.25) * 10) / 10;
  if (k === 'BL1') return 28; if (k === 'BL2') return 22; if (k === 'BL3') return 12;
  if (k === 'RL') return Math.round((3 + Math.max(0, c.str - 45) * 0.8) * 10) / 10;
  return Math.round(15 + Math.max(0, c.str - 68) * 2.8);
}
// Nachfrage nach Karten (Tsd.): Ansehen und Stimmung entscheiden, ob ein ausgebautes Stadion auch voll wird. Das ursprüngliche Stadion bleibt so gefüllt wie bisher.
const cap0Of = c => c.cap0 != null ? c.cap0 : STADIUM[c.name] != null ? Math.min(STADIUM[c.name], capOf(c)) : capOf(c);
function nachfrage(c) { return 4 * Math.exp(repOf(c) / 26) * (0.7 + 0.5 * (c.fan == null ? 60 : c.fan) / 100); }
function fuellTsd(c, voll) { const alt = Math.min(voll, cap0Of(c)); if (voll <= alt) return voll; const D = Math.max(alt, nachfrage(c)); return voll <= D ? voll : D + (voll - D) * 0.12; }
// Unterhalt der zusätzlichen Plätze pro Jahr: rund 230 € je Platz in der 1. Liga, über 80.000 Plätzen steigend
function stadUnterhalt(c, cap) { cap = cap == null ? capOf(c) : cap; const a = cap0Of(c); if (cap <= a) return 0; const n = cap - a, g = Math.max(0, cap - Math.max(80, a)); return Math.round((n * 230e3 + g * 170e3) * (c.tier === 1 ? 1 : c.tier === 2 ? 0.75 : 0.5)); }
function popAdj(c) { return c.land === 'DE' ? clamp((capOf(c) - 30) / 12, -3, 4) : 0; }
function repBase(c, s) { const L = LG_ECO[ecoKey(c)]; return clamp(50 + ((s == null ? c.str : s) - 65) * 1.9 + L.adj + popAdj(c) + (GIANT[c.name] || 0) - (c.ii ? 8 : 0), 1, 99); }
const repOf = c => c.rep != null ? c.rep : repBase(c);
const lrepOf = k => (G.lrep && G.lrep[k]) || ({ BL1: 74, BL2: 54, BL3: 40, RL: 18, OL: 10, PL: 82, LL: 76, SA: 76, L1: 72, EU: 70 })[k] || clamp(50 + ((LG_ECO[k] ? LG_ECO[k].ref : 65) - 65) * 1.9 + (LG_ECO[k] ? LG_ECO[k].adj : 0), 1, 99);
function wealthOf(c) { if (!c) return 0.8; const k = ecoKey(c); return clamp(1 + (repOf(c) - lrepOf(k)) / 45, 0.72, 1.5) * (c.ii ? 0.6 : 1); }
function calcLrep() { const s = {}, n = {}; for (const id in G.clubs) { const c = G.clubs[id]; if (c.ii) continue; const k = ecoKey(c); s[k] = (s[k] || 0) + repOf(c); n[k] = (n[k] || 0) + 1; } G.lrep = {}; for (const k in s) G.lrep[k] = s[k] / n[k]; }
const roundMoney = v => { const a = Math.abs(v); const m = a >= 1e7 ? 1e5 : a >= 1e6 ? 5e4 : a >= 1e5 ? 5e3 : 1e3; return Math.round(v / m) * m; };

// ---------- Einnahmen und Budgets ----------
function relF(c) { const k = ecoKey(c); return clamp((repOf(c) - (lrepOf(k) - 15)) / 30, 0, 1); }
function lastPlace(c) {
  const h = G.history && G.history[0]; if (!h || !c.league || !h.leagues[c.league]) return null;
  const i = h.leagues[c.league].t.findIndex(r => r[0] === c.name); return i >= 0 ? i + 1 : null;
}
function expRev(c, raw) {
  const k = ecoKey(c); const L = LG_ECO[k]; const fr = relF(c);
  const tv = (L.tv[0] + L.tv[1] * Math.pow(fr, L.tv[2])) * (c.league && G.lp && typeof tvF === 'function' ? tvF(c) : 1);
  let intl = 0;
  if (k === 'EU') intl = 8e6 * (0.5 + fr);
  else if (c.tier === 1 && !c.ii) {
    let pl = lastPlace(c);
    if (pl == null) { const lg = G.leagues[c.league]; pl = lg ? lg.teams.map(id => G.clubs[id]).sort((a, b) => repOf(b) - repOf(a)).indexOf(c) + 1 : 99; }
    const cl = k === 'L1' ? 3 : 4;
    intl = pl <= cl ? 50e6 + 30e6 * fr : pl === cl + 1 ? 18e6 : pl === cl + 2 ? 9e6 : 0;
  }
  if (G.v5s != null && G.season >= G.v5s) intl = 0; // Europapokal-Geld kommt jetzt aus echten Spielen
  const g = G.leagues[c.league] ? G.leagues[c.league].teams.length : L.games * 2;
  const mod = !raw && G.vb && c === myClub();
  let att = fuellTsd(c, Math.min(capOf(c), capOf(c) * L.fill * (c.ii ? 0.25 : 1))) * 1000;
  const tp = mod ? (c.tp || 1) : 1;
  if (mod && tp !== 1) att = Math.min(capOf(c) * 1000, att * clamp(1 - (tp - 1) * 0.55 * (1.25 - (c.fan || 60) / 100), 0.35, 1.2));
  const tix = (g - 1) * att * L.price * tp * (0.85 + 0.3 * fr) * (c.fan != null && c === myClub() ? 0.85 + 0.3 * c.fan / 100 : 1);
  let spo = L.spo * Math.exp((repOf(c) - lrepOf(k)) / 15) * (c.ii ? 0.1 : 1) * (1 + Math.max(0, repOf(c) - 85) / 16);
  if (mod && c.spon) spo = spo * 0.45 + (c.spon.sh ? c.spon.sh.a : 0) + (c.spon.nm ? c.spon.nm.a : 0);
  const mer = 0.12 * (spo + tix) + 0.03 * tv;
  const son = L.son * (c.ii ? 0.3 : 1);
  const r = { tv, intl, tix, spo, mer, son }; r.tot = tv + intl + tix + spo + mer + son; r.att = att;
  return r;
}
function payroll(c) {
  let s = 0;
  for (const id of c.players) { const p = G.players[id]; if (p) s += p.loan ? p.wage * p.loan.ws : p.wage; }
  if (c.lout) for (const id of c.lout) { const p = G.players[id]; if (p && p.loan) s += p.wage * (1 - p.loan.ws); }
  return s;
}
const iiOf = c => c && c.ii2 ? G.clubs[c.ii2] : null;
const orgOf = c => c && c.par && G.clubs[c.par] ? G.clubs[c.par] : c;
const payrollOrg = c => payroll(c) + (iiOf(c) ? payroll(iiOf(c)) : 0);
const oprBase = (c, R) => clamp(1 - 1.12 * payrollOrg(c) / R - 0.04, 0.25, 0.7);
const oprOf = c => c.opr != null ? c.opr : LG_ECO[ecoKey(c)].ops;
function setBudgets(c) {
  const R = expRev(c); const W = payrollOrg(c); const O = oprOf(c) * R.tot;
  const sur = R.tot - W * 1.12 - O - stadUnterhalt(c);
  c.erev = Math.round(R.tot);
  c.tb = Math.max(0, roundMoney(0.35 * Math.max(0, c.money) + 0.6 * Math.max(0, sur) + (c.money < 0 ? 0.5 * c.money : 0)));
  c.wb = roundMoney(Math.max(W * 1.02, W + 0.35 * Math.max(0, sur)) + (typeof gdGehalt === 'function' && c !== myClub() ? gdGehalt(c, W) : 0));
}
const newLed = () => ({ tv: 0, intl: 0, tix: 0, spo: 0, mer: 0, son: 0, trfIn: 0, iiIn: 0, wag: 0, staff: 0, ops: 0, nlz: 0, iiOut: 0, trfOut: 0, abf: 0 });
function book(c, k, v) { if (!c.led) c.led = newLed(); c.led[k] = (c.led[k] || 0) + v; }
function bookMonth(m) {
  const tixMonth = m >= 8 || m <= 5;
  for (const id in G.clubs) {
    const c0 = G.clubs[id]; const c = orgOf(c0); const R = expRev(c0); const L = LG_ECO[ecoKey(c0)];
    const viaII = c !== c0;
    const add = (k, v) => { c.money += v; book(c, viaII ? (v >= 0 ? 'iiIn' : 'iiOut') : k, Math.abs(v)); };
    add('tv', R.tv / 12); add('intl', R.intl / 12); add('spo', R.spo / 12); add('mer', R.mer / 12); add('son', R.son / 12);
    if (tixMonth) add('tix', R.tix / 10);
    const W = payroll(c0);
    add('wag', -W / 12); add('staff', -W * 0.12 / 12); add('ops', -(viaII ? 0.5 : oprOf(c0)) * (G.vb && c0 === myClub() ? expRev(c0, true).tot : R.tot) / 12);
    { const su = stadUnterhalt(c0); if (su) add('ops', -su / 12); }
    if (!viaII && c.nlz && c.nlz0) { const ex = nlzCost(c.nlz) - nlzCost(c.nlz0); if (ex) { c.money -= ex / 12; book(c, 'nlz', ex / 12); } }
    c.money = Math.round(c.money);
  }
}

// ---------- Welt einrichten / alte Spielstände umstellen ----------
function econClub(c) {
  c.cap = c.cap || capOf(c); c.rep = Math.round(repBase(c) * 10) / 10;
  if (G.v3 && c.players.length) c.opr = oprBase(c, expRev(c).tot);
}
function econInit(migrate) {
  for (const id in G.clubs) econClub(G.clubs[id]);
  calcLrep();
  for (const id in G.players) { const p = G.players[id]; const c = p.club ? G.clubs[p.club] : null; p.wage = wageFor(p, c); if (age(p, G.season) <= 17 && c) p.wage = Math.max(LG_ECO[ecoKey(c)].min * 0.3, roundMoney(p.wage * 0.4)); }
  for (const id in G.clubs) { const c = G.clubs[id]; const R = expRev(c); c.opr = oprBase(c, R.tot); c.money = roundMoney(R.tot * (0.06 + 0.12 * rnd())); c.led = newLed(); setBudgets(c); }
  G.tlog = G.tlog || []; G.offers = G.offers || []; G.negs = G.negs || {}; G.pend = G.pend || []; G.watch = G.watch || []; G.wish = G.wish || []; G.inst = G.inst || [];
  ensureScouts();
  if (!migrate) bookMonth(ymd(G.day)[1]);
  G.v3 = true;
  if (!G.v4) youthInit();
}
// Saisonwechsel (1. Juli, nach Vertragsläufen): Reputation anpassen, Budgets neu, KI-Überschüsse investieren
function econSeason() {
  if (typeof kpSeason === 'function') { try { kpSeason(); } catch (e) { console.error(e); } }
  if (typeof kpRecycle === 'function') { try { kpRecycle(); } catch (e) { console.error(e); } }
  for (const id in G.clubs) {
    const c = G.clubs[id];
    const top = c.players.map(i => ovr(G.players[i])).sort((a, b) => b - a).slice(0, 11);
    const s = top.length ? top.reduce((a, b) => a + b, 0) / top.length + 1.5 : c.str;
    const target = repBase(c, 0.5 * s + 0.5 * c.str);
    const pl = lastPlace(c); const bonus = pl === 1 ? 2 : 0;
    c.rep = Math.round(clamp(c.rep + 0.3 * (target - c.rep) + bonus, 1, 99) * 10) / 10;
    c.ledPrev = c.led; c.led = newLed();
    const R = expRev(c).tot;
    if (c.opr == null) c.opr = oprBase(c, R);
    if (c !== myClub()) { c.opr += 0.25 * (oprBase(c, R) - c.opr); if (typeof gdSpar === 'function') gdSpar(c, R); else if (c.money > 0.25 * R) c.money = Math.round(c.money - 0.8 * (c.money - 0.25 * R)); }
    else if (c.oprL && c.oprL !== c.league) c.opr = oprBase(c, R);
    c.oprL = c.league;
  }
  calcLrep();
  for (const id in G.clubs) setBudgets(G.clubs[id]);
  G.tlog = (G.tlog || []).filter(t => t.s >= G.season - 1);
  G.negs = {}; G.offers = [];
  ensureScouts();
}

// ---------- Spieler: Anspruch, Rolle, Wechselbereitschaft ----------
function plvl(p) { const o = ovrAt(p, p.pos), ag = age(p, G.season); let v = o; if (ag <= 23) v += Math.max(0, p.pot - o) * (ag <= 20 ? 0.5 : 0.3); return 50 + (v - 65) * 1.9; }
function playShare(p) {
  const c = p.club && G.clubs[p.club]; if (!c) return 0;
  let mx = 0; for (const id of c.players) { const q = G.players[id]; if (q && q.st.mn > mx) mx = q.st.mn; }
  return mx < 270 ? 0.6 : p.st.mn / mx;
}
function expRole(p, c) {
  const o = ovr(p); let better = 0, betterPos = 0;
  for (const id of c.players) { if (id === p.id) continue; const q = G.players[id]; if (!q) continue; const oq = ovr(q); if (oq > o) { better++; if (q.pos === p.pos) betterPos++; } }
  let r = better < 3 ? 0 : better < 11 ? 1 : better < 16 ? 2 : 3;
  if (betterPos >= START_N[p.pos]) r = Math.max(r, 2);
  if (betterPos >= START_N[p.pos] + 1) r = Math.max(r, 3);
  if (r >= 3 && age(p, G.season) <= 21) r = 4;
  return r;
}
function interest(p, c) {
  if (p.club === c.id) return 99;
  const cur = p.club ? G.clubs[p.club] : null; const ag = age(p, G.season); const lvl = plvl(p);
  let need = cur ? Math.min(lvl, cur.rep + 6) : lvl - 4;
  let tol = 7 + Math.max(0, ag - 29) * 2.5 - (p.amb - 50) / 8;
  if (!cur) tol += 6;
  else {
    const sh = playShare(p); if (sh < 0.3) tol += 5; else if (sh > 0.75) need += 2;
    need += (p.loy - 50) / 12;
    if (cur.tier === 1 && c.tier !== 1 && c.league && ag < 30) need += 3;
  }
  if (c.land === 'DE' && p.nat === 'DE') tol += 1.5;
  if (c.ii && ag > 23) need += 8;
  const r = expRole(p, c); if (r >= 3 && ag <= 30) need += (r - 2) * 3; else if (r <= 1) tol += 2;
  let lg = 0; // Anziehungskraft der Liga
  if (G.lp && typeof lpOf === 'function' && c.league && cur && cur.league && cNat(cur) !== cNat(c)) { const lc = lpOf(c), lu = lpOf(cur); lg = (lc - lu) * 0.07; } // nur beim Wechsel ins Ausland
  if (typeof gdReiz === 'function' && (c.inv || c.money > 5e6)) lg += gdReiz(p, c); // viel Geld lockt auch zu kleineren Vereinen
  return c.rep - (need - tol) + lg + schZiehen(p, c);
}
const INT_TXT = s => s >= 10 ? ['sehr interessiert', 'acc'] : s >= 4 ? ['interessiert', 'acc'] : s >= 0 ? ['zögerlich', 'amb'] : ['kein Interesse', 'red'];
function wageDemand(p, c) {
  const cur = p.club ? G.clubs[p.club] : null; const lvl = plvl(p);
  let w = wageFor(p, c) * (1 + clamp((lvl - c.rep) / 60, 0, 0.35));
  const ag = age(p, G.season); const base = w;
  // Bisheriges Gehalt als Anker – ältere Spieler akzeptieren Abschläge, niemand verlangt weit mehr als sein Niveau hergibt
  if (cur && cur !== c) w = Math.max(w, p.wage * (ag >= 31 ? 0.75 : c.rep >= cur.rep + 8 ? 0.85 : 1.05));
  else if (!cur) w = Math.max(w * 0.92, p.wage * (ag >= 31 ? 0.5 : 0.7));
  else { w = Math.max(w, p.wage * (ag >= 32 ? 0.7 : ag >= 30 ? 0.85 : lvl >= c.rep - 5 ? 1.08 : 0.95)); const hp = p.hap == null ? 62 : p.hap; if (hp < 40) w *= 1 + (40 - hp) / 80; }
  w = Math.min(w, base * (ag >= 31 ? 1.25 : ovr(p) >= 85 ? 1.6 : 1.4));
  w *= 1 + (p.amb - 50) / 400;
  if (typeof gdKasse === 'function' && cur !== c && lvl > c.rep + 4) { const k = gdKasse(c); if (k > 0.5) w *= 1 + k * 0.035; } // wer nur wegen des Geldes kommt, lässt es sich bezahlen
  return Math.max(LG_ECO[ecoKey(c)].min * (age(p, G.season) <= 19 ? 0.4 : 1), roundMoney(w));
}
function prefYears(p) { const ag = age(p, G.season); return ag <= 28 ? 4 : ag <= 30 ? 3 : ag <= 32 ? 2 : 1; }
// Bewertung eines Vertragsangebots aus Spielersicht: >= 1 heißt Zusage
function evalContract(p, c, o) {
  const d = wageDemand(p, c); const eff = o.wage * (1 + (o.hg || 0) / o.yrs);
  let v = eff / d;
  const er = expRole(p, c);
  v += o.role < er ? (er - o.role) * 0.06 : -(o.role - er) * 0.12;
  const dy = o.yrs - prefYears(p); v -= Math.abs(dy) * (age(p, G.season) >= 29 && dy < 0 ? 0.08 : 0.03);
  if (o.cl) v += 0.04;
  const needW = roundMoney(Math.max(o.wage, (1 - (v - eff / d)) * d / (1 + (o.hg || 0) / o.yrs)));
  return { v, d, needW, er, lure: clamp((eff / d - 1) * 12, 0, 5) };
}

// ---------- Ablöse ----------
function sqRank(p) { const c = G.clubs[p.club]; const o = ovr(p); let n = 0; for (const id of c.players) { const q = G.players[id]; if (q && id !== p.id && ovr(q) > o) n++; } return n; }
function inWindow(d, land) { const my = land == null && myClub(); const t = edFenster(land || (my ? my.land : 'DE')); if (t) return !!edOffenAm(t, d == null ? G.day : d); const [, m, dd] = ymd(d == null ? G.day : d); return m === 7 || m === 8 || (m === 9 && dd === 1) || m === 1 || (m === 2 && dd <= 2); }
function windowInfo() {
  const my = myClub(), t = edFenster(my ? my.land : 'DE'); if (t) { let n = edOffenAm(t, G.day), d = G.day; if (n) { while (edOffenAm(t, d + 1) === n && d - G.day < 366) d++; return { open: true, name: n, end: d }; } while (!edOffenAm(t, d) && d - G.day < 366) d++; return { open: false, next: d }; }
  const [y, m, d] = ymd(G.day);
  if (m === 7 || m === 8 || (m === 9 && d === 1)) return { open: true, name: 'Sommer', end: dayOf(y, 9, 1) };
  if (m === 1 || (m === 2 && d <= 2)) return { open: true, name: 'Winter', end: dayOf(y, 2, 2) };
  const next = m >= 9 ? dayOf(y + 1, 1, 1) : dayOf(y, 7, 1);
  return { open: false, next };
}
const inSecondHalf = () => ymd(G.day)[1] < 7;
function askingFee(p, buyer) {
  const s = G.clubs[p.club]; if (!s) return 0;
  const mv = marketValue(p); const ag = age(p, G.season); const left = p.ctr - G.season; const rank = sqRank(p);
  let f = left >= 3 ? 1.35 : left === 2 ? 1.2 : left === 1 ? 1.0 : inSecondHalf() ? 0.55 : 0.75;
  f *= rank < 3 ? 1.3 : rank < 11 ? 1.12 : rank > 16 ? 0.85 : 1;
  if (ag <= 22 && p.pot - ovr(p) >= 6) f *= 1.15;
  if (s.not && s.not.st < 4) f *= 0.72; else if (s.money < 0) f *= 0.85;
  if (buyer && buyer.league && buyer.league === s.league) f *= 1.1;
  let unsell = false;
  if (buyer && repOf(s) >= repOf(buyer) + 6 && rank < 5 && left >= 2) { f *= 1.6; unsell = true; }
  if (p.cl && p.cl > 0) return { fee: p.cl, clause: true, unsell: false };
  if (p.tl) f *= 0.85;
  if (p.wr) f *= 0.88;
  const wi = windowInfo(); if (wi.open && wi.end - G.day <= 7) f *= 1.08;
  return { fee: roundMoney(Math.max(mv * f, 10e3)), unsell };
}

// ---------- Transfer ausführen ----------
function addLog(p, from, to, fee, kind) {
  const e = { d: G.day, s: G.season, pid: p.id, n: `${p.fn} ${p.ln}`, pos: p.pos, ag: age(p, G.season), o: ovr(p), f: from ? from.id : null, fn: from ? from.name : 'vereinslos', t: to ? to.id : null, tn: to ? to.name : 'vereinslos', fee, k: kind || '' };
  G.tlog.unshift(e); if (G.tlog.length > 1500) G.tlog.length = 1500;
  if (kind !== 'frei') { p.trh = p.trh || []; p.trh.unshift([G.season, G.day, from ? from.id : null, from ? from.name : '', to ? to.id : null, to ? to.name : '', fee || 0, kind || '', Math.round(marketValue(p) / 1e4)]); if (p.trh.length > 40) p.trh.length = 40; }
  if (typeof vtTransfer === 'function') vtTransfer(p, from, to, fee, kind);
  if (typeof trRecord === 'function') trRecord(e);
  return e;
}
let _newsToday = 0, _newsDay = -1;
function transferNews(e, to, from) {
  const my = myClub(); const mine = my && (to === my || from === my);
  if (mine) return; // eigene Transfers werden direkt gemeldet
  if (_newsDay !== G.day) { _newsDay = G.day; _newsToday = 0; }
  const rel = my && ((to && to.league === my.league) || (from && from.league === my.league));
  if ((e.fee >= 40e6 || (rel && e.fee >= 1e6) || (rel && to && to.tier <= 2 && e.o >= 70)) && _newsToday < 4) {
    _newsToday++;
    news('transfer', `${e.n} wechselt ${e.fee ? 'für ' + money(e.fee) : 'ablösefrei'} von ${e.fn} zu ${e.tn}.`);
  }
}
function doTransfer(p, to, fee, wage, yrs, role, opts) {
  opts = opts || {}; const from = p.club ? G.clubs[p.club] : null;
  if (typeof vhOnTransfer === 'function') { try { vhOnTransfer(p, from, to, fee); } catch (e) { console.error(e); } }
  if (p.loan) endLoan(p, true);
  if (p.eig === 1 && from && orgOf(from) !== orgOf(to)) p.eig = orgOf(from).id; // bleibt Eigengewächs seines Ausbildungsvereins
  const fromC = p.club ? G.clubs[p.club] : null;
  const fo = orgOf(fromC), toO = orgOf(to);
  const n = opts.inst || 1; const now = Math.round(fee / n);
  if (fromC) {
    fromC.players = fromC.players.filter(x => x !== p.id); fo.money += now; book(fo, 'trfIn', now);
    fo.tb = roundMoney((fo.tb || 0) + fee * (fo.money < 0 ? 0.5 : 0.7));
    if (fromC.tc && fromC.tc.xi) fromC.tc.xi = fromC.tc.xi.map(x => x === p.id ? null : x);
  } else G.free = G.free.filter(x => x !== p.id);
  to.players.push(p.id); toO.money -= now; book(toO, 'trfOut', now); toO.tb = Math.max(0, roundMoney((toO.tb || 0) - now));
  if (n > 1 && fo) { G.inst = G.inst || []; for (let k = 1; k < n; k++) G.inst.push({ payer: toO.id, payee: fo.id, amt: Math.round(fee / n), s: G.season + k, pid: p.id }); }
  delete p.yt; delete p.lo;
  p.club = to.id; p.wage = wage; p.ctr = G.season + yrs - 1; p.prom = role; p.cl = opts.cl || 0; p.tl = false; p.joined = G.day; delete p.freeSince; p.form = 50; p.tw = G.day;
  G.wish = (G.wish || []).filter(x => x !== p.id); G.watch = (G.watch || []).filter(x => x !== p.id);
  G.offers = (G.offers || []).filter(o => o.pid !== p.id); if (G.negs) delete G.negs[p.id];
  const e = addLog(p, fromC, to, fee, opts.kind);
  transferNews(e, to, fromC);
  if (typeof twOnTransfer === 'function') { try { twOnTransfer(p, fromC, to, fee); } catch (err) { console.error(err); } }
  if (fromC && fromC.players.length < 18 && !fromC.par) fillSquad(fromC, false);
  return e;
}
function releasePlayer(p, cost) {
  if (p.loan) { endLoan(p, true); return; } // geliehene Spieler gehen zurück, statt vereinslos zu werden
  const c = G.clubs[p.club]; if (!c) return;
  c.players = c.players.filter(x => x !== p.id); if (cost) { c.money -= cost; book(c, 'abf', cost); }
  if (c.tc && c.tc.xi) c.tc.xi = c.tc.xi.map(x => x === p.id ? null : x);
  addLog(p, c, null, 0, 'frei');
  p.club = null; p.freeSince = G.season; p.tl = false; G.free.push(p.id);
}
const severance = p => roundMoney(p.wage * (Math.max(0, p.ctr - G.season) + (inSecondHalf() ? 0.4 : 0.9)) * 0.6);
function contractYearsAI(p) { const ag = age(p, G.season); return ag <= 23 ? ri(3, 5) : ag <= 28 ? ri(2, 4) : ag <= 31 ? ri(1, 3) : ri(1, 2); }

// ---------- KI-Transfermarkt ----------
function starterOvr(sq, pos) { const a = sq.filter(p => p.pos === pos).map(ovr).sort((x, y) => y - x); return a[START_N[pos] - 1] != null ? a[START_N[pos] - 1] : (a[0] != null ? a[0] - 6 : 0); }
function buildIndex() {
  const idx = {}; POS.forEach(p => idx[p] = []);
  for (const id in G.players) { const p = G.players[id]; if (p.yt || p.tmpN) continue; idx[p.pos].push(+id); }
  return idx;
}
function aiBuy(c, idx, mineOk, welt) {
  if (c && (c.nt || c.gast != null)) return null; if (G.ed && G.ed.w.t[c.land] && !inWindow(null, c.land) && welt) return null;
  const sq = c.players.map(id => G.players[id]).filter(Boolean);
  if (sq.length >= 30 || (c.tb == null && !c.par)) return null;
  const iiOnlyFree = !!c.par;
  const cnt = {}; POS.forEach(p => cnt[p] = 0); sq.forEach(p => cnt[p.pos]++);
  let pos = null, dmax = -99, st = 0;
  for (const ps of POS) { const so = starterOvr(sq, ps); const d = (c.str - 2) - so + (cnt[ps] < NEED[ps] ? 4 : 0); if (d > dmax) { dmax = d; pos = ps; st = so; } }
  if (typeof kpPickPos === 'function' && !c.par) { const kn = kpPickPos(c); if (kn && (kn.k !== 'breite' || dmax < 2)) { pos = kn.pos; st = starterOvr(sq, pos); dmax = Math.max(dmax, kn.k === 'stamm' ? (c.str - 2) - st : 0.5); } }
  let minO;
  if (dmax < 0) { if (rnd() > 0.2) return null; pos = pick(POS); st = starterOvr(sq, pos); minO = st + 3; }
  else minO = Math.max(st + 2, c.str - 6);
  const maxO = c.str + 7;
  const oc = orgOf(c); const room = oc.wb * 1.03 - payrollOrg(oc);
  const my = myClub();
  const list = idx[pos]; if (!list.length) return null;
  let best = null, bs = -1e9, found = 0;
  const start = Math.floor(rnd() * list.length);
  for (let k = 0; k < Math.min(list.length, 700) && found < 14; k++) {
    const p = G.players[list[(start + k) % list.length]]; if (!p || p.club === c.id || p.yt || p.loan) continue;
    if (iiOnlyFree && (p.club || age(p, G.season) > 23)) continue;
    if (my && p.club === my.id && !mineOk) continue;
    if (p.tw && p.club) { const seit = G.day - p.tw; if (seit < 200 || (seit < 560 && (p.id * 7 + G.season * 13) % 100 > (playShare(p) < 0.3 ? 35 : 5)) || (seit < 900 && (p.id * 11 + G.season * 17) % 100 > (playShare(p) < 0.3 ? 80 : 45))) continue; } // wer gerade erst gekommen ist, zieht selten gleich weiter
    if ((G.pend || []).some(x => x.pid === p.id)) continue;
    const o = ovr(p), ag = age(p, G.season);
    if (ag > (c.idn && c.idn.s >= 0.3 ? 34 : 33)) continue;
    const young = ag <= 21 && p.pot >= c.str + 2;
    if (o > maxO || (o < minO && !(young && o >= minO - 5))) continue;
    const s = p.club ? G.clubs[p.club] : null;
    if (s && s.players.length <= 18) continue;
    if (interest(p, c) < 0) continue;
    if (s && s.par === c.id) continue;
    const af = s ? askingFee(p, c) : { fee: 0 }; const fee = af.fee; if (fee > (orgOf(c).tb || 0)) continue;
    if (af.unsell && rnd() > 0.1) continue;
    if (fee > marketValue(p) * 1.8) continue;
    const w = wageDemand(p, c); if (w > room) continue;
    found++;
    if (typeof boardBlocks === 'function' && boardBlocks(c, fee, ag)) continue;
    const sc = (o - minO) * 2 + (ag <= 23 ? (p.pot - o) * 0.3 : 0) - Math.max(0, ag - 29) * 1.5 - fee / Math.max(1, oc.tb || 1) * 4 + (s ? 0 : 1.5) + rnd() + (typeof sdBias === 'function' ? sdBias(c, p, ag, fee, s, o, minO) : 0) + (typeof kpBias === 'function' ? kpBias(c, p, ag, fee, s, o, minO) : 0);
    if (sc > bs) { bs = sc; best = { p, fee, w }; }
  }
  if (!best) return null;
  const fee = best.fee ? roundMoney(best.fee * (0.92 + rnd() * 0.12)) : 0;
  if (my && typeof boardPropose === 'function' && (c === my || best.p.club === my.id) && boardPropose(c === my ? 'buy' : 'sell', best.p, c === my ? best.p.club : c.id, fee, best.w)) return null;
  const e = doTransfer(best.p, c, fee, best.w, contractYearsAI(best.p), expRole(best.p, c));
  if (c.players.length > 28) {
    const worst = c.players.map(id => G.players[id]).filter(p => p && !p.loan).sort((a, b) => (ovr(a) - Math.max(0, age(a, G.season) - 29) * 2 + Math.max(0, a.pot - ovr(a)) * 0.4) - (ovr(b) - Math.max(0, age(b, G.season) - 29) * 2 + Math.max(0, b.pot - ovr(b)) * 0.4))[0];
    if (worst && worst !== best.p && !(my && c === my)) releasePlayer(worst, 0);
  }
  return e;
}
// Angebote anderer Vereine für Spieler des Nutzers (nur Sportdirektor / Trainer & SD)
function aiOfferForMine(my, keys) {
  const mine = my.players.map(id => G.players[id]).filter(p => p && !p.loan && !(p.tw && G.day - p.tw < 120));
  if (!mine.length) return;
  const listed = mine.filter(p => p.tl || p.wr);
  const p = listed.length && rnd() < 0.6 ? pick(listed) : mine.sort((a, b) => marketValue(b) - marketValue(a))[Math.floor(Math.pow(rnd(), 2) * Math.min(mine.length, 18))];
  if (!p || G.offers.some(o => o.pid === p.id)) return;
  const mv = marketValue(p);
  for (let t = 0; t < 40; t++) {
    const b = G.clubs[pick(keys)]; if (!b || b === my || b.tb == null) continue;
    if (!p.tl && repOf(b) < repOf(my) - 10) continue;
    if (b.tb < mv * 0.7) continue;
    const sq = b.players.map(id => G.players[id]); const st = starterOvr(sq, p.pos);
    if (ovr(p) < st + (p.tl ? -3 : 1)) continue;
    if (interest(p, b) < 0) continue;
    if (wageDemand(p, b) > b.wb * 1.03 - payrollOrg(b)) continue;
    const ask = askingFee(p, b).fee;
    const fee = roundMoney(Math.min(b.tb, mv * (p.tl ? 0.75 + rnd() * 0.25 : 0.85 + rnd() * 0.3)));
    const max = roundMoney(Math.min(b.tb, Math.max(fee, ask * (0.95 + rnd() * 0.3))));
    G.offers.push({ id: G.day * 1000 + ri(0, 999), pid: p.id, from: b.id, fee, max, d: G.day, exp: G.day + 6 });
    if (typeof twLeak === 'function') { try { twLeak(p, b, 2); } catch (e) { console.error(e); } }
    news('angebot', `${b.name} bietet ${money(fee)} für ${p.fn} ${p.ln}. Du hast eine Woche Zeit für eine Antwort (Transfers › Angebote).`);
    return;
  }
}
function trainerWish(my) {
  const pid = G.wish[0]; const p = G.players[pid]; G.wish.shift(); if (!p) return;
  const sdn = my.sdir && !my.sdir.me ? `Sportdirektor ${my.sdir.fn} ${my.sdir.ln}` : 'Der Sportdirektor';
  if (p.club === my.id) return;
  if (interest(p, my) < 0) { news('transfer', `${sdn}: ${p.fn} ${p.ln} hat kein Interesse an einem Wechsel zu ${my.name}.`); return; }
  const s = p.club ? G.clubs[p.club] : null; const fee = s ? askingFee(p, my).fee : 0; const w = wageDemand(p, my);
  if (fee > my.tb) { news('transfer', `${sdn}: ${p.fn} ${p.ln} ist mit ${money(fee)} Ablöse zu teuer für unser Transferbudget (${money(my.tb)}).`); return; }
  if (w > my.wb * 1.03 - payrollOrg(my)) { news('transfer', `${sdn}: Das Gehalt von ${p.fn} ${p.ln} (${money(w)} pro Jahr) passt nicht in unseren Gehaltsrahmen.`); return; }
  if (s && !inWindow()) { news('transfer', `${sdn}: Für ${p.fn} ${p.ln} müssen wir bis zum nächsten Transferfenster warten.`); G.wish.push(pid); return; }
  doTransfer(p, my, fee, w, contractYearsAI(p), expRole(p, my));
  news('transfer', `${sdn} hat deinen Wunschspieler ${p.fn} ${p.ln} verpflichtet${fee ? ' – Ablöse ' + money(fee) : ' – ablösefrei'}.`);
}
// Einmalige Korrektur alter Spielstände: zu lange Verträge alter Spieler, überhöhte Gehälter bei KI-Vereinen
function ecoFix() {
  if (G.ecoFix) return; G.ecoFix = 1; const my = myClub();
  for (const id in G.players) { const p = G.players[id]; const c = p.club ? G.clubs[p.club] : null; if (!c || p.yt || p.loan || (my && orgOf(c) === orgOf(my))) continue;
    const ag = age(p, G.season); const maxEnd = G.season + (ag <= 23 ? 5 : ag <= 28 ? 4 : ag <= 31 ? 3 : ag <= 33 ? 2 : 1) - 1;
    if (p.ctr > maxEnd) p.ctr = Math.max(G.season, maxEnd);
    const wf = wageFor(p, c); const cap = wf * (ag >= 31 ? 1.3 : ovr(p) >= 85 ? 1.6 : 1.45); if (p.wage > cap) p.wage = roundMoney(cap); }
}
function econDay() {
  if (!G.v3) return;
  if (!G.ecoFix) { try { ecoFix(); } catch (e) { console.error(e); } }
  const my = myClub(); const role = myRole(); const userSD = role === 'sd' || role === 'both';
  scoutDay(); if (typeof abTag === 'function') abTag();
  if (typeof vhDay === 'function') { try { vhDay(); } catch (e) { console.error(e); } }
  if (typeof twDay === 'function') { try { twDay(); } catch (e) { console.error(e); } }
  if (typeof spSnap === 'function') { try { spSnap(); } catch (e) { console.error(e); } }
  // abgelaufene Angebote
  if (G.offers.length) G.offers = G.offers.filter(o => { if (o.exp < G.day) { const p = G.players[o.pid]; if (p) news('angebot', `Das Angebot von ${G.clubs[o.from] ? G.clubs[o.from].name : '?'} für ${p.fn} ${p.ln} ist verfallen.`); return false; } return true; });
  if (!userSD && my && G.wish && G.wish.length && rnd() < 0.3) trainerWish(my);
  // Vereinslose kann man jederzeit holen – KI auch außerhalb der Fenster ganz selten
  if (!(inWindow(null, 'xx') || (G.ed && inWindow()))) { if (rnd() < 0.15) { const keys = Object.keys(G.clubs); const c = G.clubs[pick(keys)]; if (c !== my || !userSD) { const idx = { }; POS.forEach(ps => idx[ps] = []); G.free.forEach(id => { const p = G.players[id]; if (p) idx[p.pos].push(id); }); aiBuy(c, idx, false); } } return; }
  const idx = buildIndex(); const keys = Object.keys(G.clubs);
  const summer = ymd(G.day)[1] >= 7;
  const dlf = typeof dlFactor === 'function' ? dlFactor() : 1;
  const n = Math.round((summer ? 11 : 5) * dlf);
  for (let i = 0; i < n; i++) {
    const c = G.clubs[pick(keys)]; if (!c) continue;
    if (c === my && userSD) continue;
    const e = aiBuy(c, idx, !userSD, 1);
    if (e && my && c === my) news('transfer', `Der Sportdirektor hat ${e.n} (${e.pos}, ${e.ag}) von ${e.fn} verpflichtet${e.fee ? ' – Ablöse ' + money(e.fee) : ' – ablösefrei'}.`);
    if (e && my && e.f === my.id) news('transfer', `Der Sportdirektor hat ${e.n} für ${money(e.fee)} an ${e.tn} verkauft.`);
  }
  if (typeof gdKasse === 'function') for (const id of keys) { const c = G.clubs[id]; if (!c || c === my || c.ii || (!c.inv && !(c.money > 5e6)) || gdKasse(c) < 1.2) continue; if (rnd() < (summer ? 0.3 : 0.18)) aiBuy(c, idx, !userSD, 1); } // Geldklubs sind auf dem Markt dauernd unterwegs
  if (my && userSD && rnd() < (0.12 + 0.05 * my.players.filter(id => G.players[id].tl).length) * dlf) aiOfferForMine(my, keys);
  if (my && userSD && rnd() < 0.15 * my.players.filter(id => G.players[id].lo).length) aiLoanOfferForMine(my, keys);
  for (let i = 0; i < (summer ? 3 : 1); i++) aiLoanDay(keys, my, userSD);
}
function econMonthHook(m) {
  if (!G.v3) return;
  bookMonth(m);
  if (typeof vitaMonat === 'function') vitaMonat();
  if (m === 7) payInstallments();
  if (typeof umMonth === 'function') umMonth(m);
  if (typeof vbMonth === 'function') { try { vbMonth(m); } catch (e) { console.error(e); } }
  const my = myClub(); const role = myRole();
  if (!my) return;
  if (m === 1 && G.v4) for (const id in G.clubs) { const c = G.clubs[id]; if (c.ii2 && c !== my) iiShuffle(c); }
  if (m === 4 && G.v4 && my.u19) { const gr = my.u19.map(i => G.players[i]).filter(p => p && age(p, G.season + 1) >= 19); if (gr.length) news('jugend', `U19-Abschlussjahrgang: ${gr.map(p => p.fn.charAt(0) + '. ' + p.ln).join(', ')}. Wer bis zum 1. Juli keinen Profivertrag hat, verlässt den Verein (Kader › U19).`); }
  if (m === 1 && (role === 'sd' || role === 'both')) {
    const exp = my.players.map(id => G.players[id]).filter(p => p.ctr === G.season && !(G.pend || []).some(x => x.pid === p.id));
    if (exp.length) news('vertrag', `Im Sommer laufen ${exp.length} Verträge aus: ${exp.map(p => p.fn.charAt(0) + '. ' + p.ln).join(', ')}. Ab jetzt dürfen andere Vereine mit ihnen Vorverträge schließen – verlängere rechtzeitig.`);
    if (inWindow()) news('transfer', `Das Winter-Transferfenster ist geöffnet (bis ${fmtDate(windowInfo().end).replace(/^\S+ /, '')}).`);
  }
  if (m === 7 && (role === 'sd' || role === 'both')) if (inWindow()) news('transfer', `Das Sommer-Transferfenster ist geöffnet (bis ${fmtDate(windowInfo().end).replace(/^\S+ /, '')}). Transferbudget: ${money(my.tb)}.`);
  if (my.money < -0.15 * (my.erev || 1)) news('finanzen', `Der Vorstand ist besorgt: Der Kontostand liegt bei ${money(my.money)}. Wir müssen Einnahmen erzielen oder Kosten senken.`);
}
// Vorverträge (Bosman) am 1. Juli umsetzen – vor den Vertragsabläufen
function applyPending() {
  const my = myClub();
  for (const x of (G.pend || [])) {
    const p = G.players[x.pid]; const to = G.clubs[x.to]; if (!p || !to) continue;
    const from = p.club ? G.clubs[p.club] : null;
    if (from) { from.players = from.players.filter(i => i !== p.id); if (from.tc && from.tc.xi) from.tc.xi = from.tc.xi.map(i => i === p.id ? null : i); }
    else G.free = G.free.filter(i => i !== p.id);
    to.players.push(p.id); p.club = to.id; p.wage = x.wage; p.ctr = G.season + x.yrs - 1; p.prom = x.role; p.cl = x.cl || 0; p.tl = false; p.tw = G.day; delete p.freeSince;
    addLog(p, from, to, 0, 'Vorvertrag');
    if (my && to === my) news('transfer', `${p.fn} ${p.ln} ist ab heute offiziell bei uns (ablösefrei von ${from ? from.name : 'vereinslos'}).`);
  }
  G.pend = [];
}


// ---------- Leihen ----------
// p.loan = { own, ws (Gehaltsanteil des Leihvereins), fee, opt (Kaufoption), obl (Kaufpflicht), cond ('', 'klasse', 'einsatz'), ex (Option gezogen) }
function startLoan(p, to, o) {
  const own = G.clubs[p.club];
  own.players = own.players.filter(x => x !== p.id); own.lout = own.lout || []; own.lout.push(p.id);
  if (own.tc && own.tc.xi) own.tc.xi = own.tc.xi.map(x => x === p.id ? null : x);
  to.players.push(p.id); p.club = to.id;
  p.loan = { own: own.id, ws: o.ws, fee: o.fee || 0, opt: o.opt || 0, obl: o.obl || 0, cond: o.cond || '', d: G.day };
  const oo = orgOf(own), to2 = orgOf(to);
  if (o.fee) { to2.money -= o.fee; book(to2, 'trfOut', o.fee); to2.tb = Math.max(0, to2.tb - o.fee); oo.money += o.fee; book(oo, 'trfIn', o.fee); }
  p.tw = G.day; delete p.lo; p.form = 50;
  G.offers = (G.offers || []).filter(x => x.pid !== p.id);
  const e = addLog(p, own, to, o.fee || 0, 'Leihe'); transferNews(e, to, own);
  return e;
}
function endLoan(p, silent) {
  const L = p.loan; if (!L) return;
  const bor = G.clubs[p.club], own = G.clubs[L.own];
  if (bor) { bor.players = bor.players.filter(x => x !== p.id); if (bor.tc && bor.tc.xi) bor.tc.xi = bor.tc.xi.map(x => x === p.id ? null : x); }
  delete p.loan;
  if (own) { own.lout = (own.lout || []).filter(x => x !== p.id); own.players.push(p.id); p.club = own.id; }
  else { p.club = null; p.freeSince = G.season; G.free.push(p.id); }
  if (!silent) addLog(p, bor, own, 0, 'Leihende');
}
const COND_TXT = { '': 'ohne Bedingung', klasse: 'bei Klassenerhalt', einsatz: 'ab 15 Einsätzen' };
function condMet(p, bor) { const L = p.loan; if (L.cond === 'einsatz') return p.st.ap >= 15; if (L.cond === 'klasse') return bor && !bor._down; return true; }
// Saisonende (nach Auf- und Abstieg): Leihen laufen aus, Kaufpflichten und -optionen greifen
function processLoans() {
  const my = myClub();
  for (const id in G.players) {
    const p = G.players[id]; const L = p.loan; if (!L) continue;
    const bor = G.clubs[p.club], own = G.clubs[L.own];
    if (!own || !bor) { endLoan(p, true); continue; }
    let buy = 0;
    if (L.obl && condMet(p, bor)) buy = L.obl;
    else if (L.opt) {
      if (bor === my) buy = L.ex ? L.opt : 0;
      else if (L.opt <= (orgOf(bor).tb || 0) && ovr(p) >= starterOvr(bor.players.map(i => G.players[i]).filter(Boolean), p.pos) - 2 && interest(p, bor) >= -6) buy = L.opt;
    }
    if (buy) {
      endLoan(p, true);
      const w = Math.max(p.wage, wageDemand(p, bor) * 0.95);
      doTransfer(p, bor, buy, roundMoney(w), contractYearsAI(p), expRole(p, bor), { kind: L.obl ? 'Kaufpflicht' : 'Kaufoption' });
      if (my && (bor === my || own === my)) news('transfer', `${p.fn} ${p.ln} bleibt fest bei ${bor.name} – ${L.obl ? 'Kaufpflicht' : 'Kaufoption'} über ${money(buy)}.`);
    } else {
      endLoan(p);
      if (my && (bor === my || own === my)) news('transfer', `Die Leihe von ${p.fn} ${p.ln} ist beendet. Er kehrt zu ${own.name} zurück.`);
    }
  }
}
// Junge Spieler gehen für Spielzeit auch zu kleineren Vereinen
const loanInterest = (p, b) => interest(p, b) + 12 + (playShare(p) < 0.3 ? 6 : 0) + (expRole(p, b) <= 1 ? 4 : 0);
// Was verlangt der Verein für eine Leihe?
function loanTerms(p, buyer) {
  const s = G.clubs[p.club]; const mv = marketValue(p); const rank = sqRank(p); const ag = age(p, G.season);
  if (rank < 11 && ag > 22 && !p.lo) return { no: true, why: 'Er ist bei uns Stammspieler und wird nicht verliehen.' };
  if (p.ctr <= G.season) return { no: true, why: 'Sein Vertrag läuft aus – eine Leihe ist nicht möglich.' };
  const ws = rank >= 16 || p.lo ? 0.75 : 1;
  const fee = roundMoney(mv * (rank < 14 ? 0.1 : p.lo ? 0.02 : 0.05));
  const ask = askingFee(p, buyer).fee;
  return { ws, fee, opt: roundMoney(ask * 0.95), obl: roundMoney(ask * 0.85) };
}
// KI: große Vereine verleihen Talente ohne Einsatzzeit an kleinere
function aiLoanDay(keys, my, userSD) {
  const lender = G.clubs[pick(keys)]; if (!lender || lender.nt || lender.gast != null || lender.par || (lender === my && userSD) || lender.tier > 2 && lender.league) return;
  const sq = lender.players.map(id => G.players[id]).filter(p => p && !p.loan && age(p, G.season) <= 22 && p.ctr > G.season);
  const cand = sq.filter(p => sqRank(p) >= 17 || p.lo); if (!cand.length) return;
  const p = pick(cand);
  for (let t = 0; t < 30; t++) {
    const b = G.clubs[pick(keys)]; if (!b || b.nt || b.gast != null || b === lender || b.par || (b === my && userSD) || repOf(b) > repOf(lender) - 5) continue;
    const st = starterOvr(b.players.map(i => G.players[i]).filter(Boolean), p.pos);
    if (ovr(p) < st - 1 || loanInterest(p, b) < 0) continue;
    const ws = 0.5 + 0.25 * ri(0, 2); if (p.wage * ws > orgOf(b).wb * 1.03 - payrollOrg(orgOf(b))) continue;
    const e = startLoan(p, b, { ws, fee: 0, opt: rnd() < 0.35 ? roundMoney(askingFee(p, b).fee) : 0 });
    if (my && lender === my) news('transfer', `Der Sportdirektor hat ${p.fn} ${p.ln} an ${b.name} verliehen.`);
    if (my && b === my) news('transfer', `Der Sportdirektor hat ${p.fn} ${p.ln} von ${lender.name} ausgeliehen.`);
    return e;
  }
}
// Leihangebote für Spieler, die der Nutzer zum Verleihen freigegeben hat
function aiLoanOfferForMine(my, keys) {
  const l = my.players.map(id => G.players[id]).filter(p => p && p.lo && !p.loan && !G.offers.some(o => o.pid === p.id)); if (!l.length) return;
  const p = pick(l);
  for (let t = 0; t < 40; t++) {
    const b = G.clubs[pick(keys)]; if (!b || b === my || b.par || b.tb == null) continue;
    const st = starterOvr(b.players.map(i => G.players[i]).filter(Boolean), p.pos);
    if (ovr(p) < st - 2 || loanInterest(p, b) < 0) continue;
    const ws = [0.5, 0.75, 1][ri(0, 2)]; if (p.wage * ws > b.wb * 1.03 - payrollOrg(b)) continue;
    const opt = rnd() < 0.4 ? roundMoney(marketValue(p) * (0.9 + rnd() * 0.3)) : 0;
    G.offers.push({ id: G.day * 1000 + ri(0, 999), pid: p.id, from: b.id, fee: rnd() < 0.3 ? roundMoney(marketValue(p) * 0.05) : 0, loan: { ws, opt }, max: 0, d: G.day, exp: G.day + 6 });
    news('angebot', `${b.name} möchte ${p.fn} ${p.ln} ausleihen (${Math.round(ws * 100)} % Gehaltsübernahme${opt ? ', Kaufoption ' + money(opt) : ''}).`);
    return;
  }
}
// ---------- Raten ----------
function payInstallments() {
  if (!G.inst || !G.inst.length) return;
  const my = myClub(); const keep = [];
  for (const r of G.inst) {
    if (r.s > G.season) { keep.push(r); continue; }
    const a = G.clubs[r.payer], b = G.clubs[r.payee];
    if (a) { a.money -= r.amt; book(a, 'trfOut', r.amt); }
    if (b) { b.money += r.amt; book(b, 'trfIn', r.amt); }
    if (my && (a === my || b === my)) { const p = G.players[r.pid]; news('finanzen', `Ratenzahlung${p ? ' für ' + p.fn + ' ' + p.ln : ''}: ${money(r.amt)} ${a === my ? 'an ' + (b ? b.name : '?') + ' überwiesen' : 'von ' + (a ? a.name : '?') + ' erhalten'}.`); }
  }
  G.inst = keep;
}
const openInst = c => (G.inst || []).filter(r => r.payer === c.id).reduce((s, r) => s + r.amt, 0);
const openInstIn = c => (G.inst || []).filter(r => r.payee === c.id).reduce((s, r) => s + r.amt, 0);

// ---------- Nachwuchsleistungszentrum: Kosten ----------
const NLZ_K = { fac: 0.25e6, coach: 0.4e6, recr: 0.3e6 };
const nlzCost = n => n ? n.fac * NLZ_K.fac + n.coach * NLZ_K.coach + n.recr * NLZ_K.recr : 0;

// ---------- Scouting ----------
// Kenntnis 0–100 über einen Spieler. Ohne Scout sieht man nur grobe Schätzungen.
function isMineOrg(p) { const my = myClub(); if (!my || !p.club) return false; const c = G.clubs[p.club]; return c === my || c.par === my.id || (p.loan && p.loan.own === my.id); }
function knOf(p) {
  if (isMineOrg(p)) return 100;
  const my = myClub(); const c = p.club ? G.clubs[p.club] : null;
  let base = !c ? 20 : my && c.league === my.league ? 45 : c.land === 'DE' ? 30 : 15;
  return Math.max(base, (G.kn && G.kn[p.id]) || 0);
}
const hashP = (id, k) => { let h = (id * 2654435761 + k * 40503) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; return (h >>> 0) % 1000 / 1000; };
function estVal(p, v, k) { const kn = knOf(p); if (kn >= 98) return { e: Math.round(v), lo: Math.round(v), hi: Math.round(v), exact: true }; const err = (100 - kn) / 7; const e = Math.round(clamp(v + (hashP(p.id, k + Math.floor(kn / 20)) - 0.5) * err * 1.2, 1, 99)); return { e, lo: Math.max(1, Math.round(e - err)), hi: Math.min(99, Math.round(e + err)), exact: false }; }
const estOvr = p => estVal(p, ovrAt(p, p.pos), 99);
function scoutCount() { const my = myClub(); if (!my) return 1; return my.tier === 1 || !my.league ? 4 : my.tier === 2 ? 3 : my.tier === 3 ? 2 : 1; }
function ensureScouts() {
  G.scouts = G.scouts || []; const n = scoutCount();
  const NM = ['Kalle Brandt', 'Mirko Stević', 'Ute Lindner', 'Pascal Hoarau', 'Jens Albrecht', 'Sandro Ricci'];
  while (G.scouts.length < n) G.scouts.push({ id: G.scouts.length + 1, n: NM[G.scouts.length % NM.length], pid: null, s: 0, e: 0 });
  if (G.scouts.length > n) G.scouts = G.scouts.filter((x, i) => i < n || x.pid);
  G.kn = G.kn || {}; G.reps = G.reps || {};
}
function sendScout(pid) {
  ensureScouts(); const p = G.players[pid]; if (!p) return 'Spieler nicht gefunden';
  if (G.scouts.some(x => x.pid === pid)) return 'Es ist schon ein Scout unterwegs';
  const sc = G.scouts.find(x => !x.pid); if (!sc) return 'Alle Scouts sind unterwegs';
  const c = p.club ? G.clubs[p.club] : null; const far = c && c.land !== 'DE';
  sc.pid = pid; sc.s = G.day; sc.e = G.day + (far ? 21 : 14); sc.k0 = knOf(p);
  return null;
}
function scoutDay() {
  if (!G.scouts) return;
  for (const sc of G.scouts) {
    if (!sc.pid) continue; const p = G.players[sc.pid];
    if (!p) { sc.pid = null; continue; }
    const f = clamp((G.day - sc.s) / Math.max(1, sc.e - sc.s), 0, 1);
    G.kn[sc.pid] = Math.max(G.kn[sc.pid] || 0, Math.round(sc.k0 + (100 - sc.k0) * f));
    if (G.day >= sc.e) { G.kn[sc.pid] = 100; G.reps[sc.pid] = scoutReport(p, sc.n); news('scout', `Scoutbericht von ${sc.n}: ${p.fn} ${p.ln} – ${G.reps[sc.pid].rec}.`); sc.pid = null; }
  }
}
function scoutReport(p, who) {
  const my = myClub(); const w = W[p.pos]; const ag = age(p, G.season);
  const rel = ATTR.map((a, i) => [a[1], p.a[i], w[i]]).filter(x => x[2] > 0);
  const top = rel.slice().sort((a, b) => b[1] * (0.6 + b[2] / 10) - a[1] * (0.6 + a[2] / 10)).slice(0, 3).map(x => x[0]);
  const low = rel.slice().sort((a, b) => a[1] - b[1]).slice(0, 2).map(x => x[0]);
  const o = ovr(p); const [lo, hi] = [Math.max(o, p.pot - 3), Math.min(99, p.pot + 3)];
  const notes = [];
  if (p.cha >= 72) notes.push('absoluter Profi'); else if (p.cha <= 35) notes.push('gilt als schwierig');
  if (p.amb >= 72) notes.push('sehr ehrgeizig'); if (p.inj >= 65) notes.push('verletzungsanfällig'); else if (p.inj <= 25) notes.push('robust');
  let rec = 'Keine Verstärkung'; let grade = 'D';
  if (my) {
    const st = starterOvr(my.players.map(i => G.players[i]).filter(Boolean), p.pos);
    if (o >= st + 3) { rec = 'Sofortige Verstärkung'; grade = 'A'; }
    else if (o >= st - 1) { rec = 'Gute Option für die Startelf'; grade = 'B'; }
    else if (ag <= 21 && p.pot >= st + 3) { rec = 'Spannendes Talent für die Zukunft'; grade = 'B'; }
    else if (o >= st - 5) { rec = 'Ergänzung für die Breite'; grade = 'C'; }
  }
  return { d: G.day, who, top, low, pot: [lo, hi], notes, rec, grade, o };
}
