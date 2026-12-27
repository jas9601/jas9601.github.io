// Kabinenpredigt – Spiel-Engine (Etappe 1): Welt, Spieler, Kalender, Simulation, Saisonwechsel
'use strict';

// ---------- Zufall (mit Startwert, damit ein Spielstand reproduzierbar bleibt) ----------
let RS = 1;
function rnd() { RS |= 0; RS = RS + 0x6D2B79F5 | 0; let t = Math.imul(RS ^ RS >>> 15, 1 | RS); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = arr => arr[Math.floor(rnd() * arr.length)];
function gauss(m = 0, s = 1) { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return m + s * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function poisson(l) { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= rnd(); } while (p > L); return k - 1; }
function wpick(obj) { let s = 0; for (const k in obj) s += obj[k]; let r = rnd() * s; for (const k in obj) { r -= obj[k]; if (r <= 0) return k; } return Object.keys(obj)[0]; }
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const r1 = x => Math.round(x * 10) / 10;

// ---------- Datum: Tage seit 1.1.2000 ----------
const D0 = Date.UTC(2000, 0, 1);
const dayOf = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - D0) / 864e5);
const dateOf = n => new Date(D0 + n * 864e5);
const ymd = n => { const d = dateOf(n); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; };
const wday = n => (dateOf(n).getUTCDay() + 6) % 7; // 0 = Montag
const WD = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const WDL = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const MON = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
function fmtDate(n, long) { const [y, m, d] = ymd(n); return long ? `${WDL[wday(n)]}, ${d}. ${MON[m - 1]} ${y}` : `${WD[wday(n)]} ${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}.`; }
const satOnOrAfter = n => n + ((5 - wday(n) + 7) % 7);

// ---------- Spielerwerte ----------
const ATTR = [
  ['ant', 'Antritt', 'Körper'], ['spd', 'Schnelligkeit', 'Körper'], ['aus', 'Ausdauer', 'Körper'], ['kra', 'Kraft', 'Körper'], ['spr', 'Sprungkraft', 'Körper'],
  ['bal', 'Ballkontrolle', 'Technik'], ['dri', 'Dribbling', 'Technik'], ['kpa', 'Kurzpass', 'Technik'], ['lpa', 'Langer Pass', 'Technik'], ['fla', 'Flanken', 'Technik'], ['abs', 'Abschluss', 'Technik'], ['dis', 'Distanzschuss', 'Technik'], ['kop', 'Kopfball', 'Technik'],
  ['zwk', 'Zweikampf', 'Defensive'], ['ste', 'Stellungsspiel', 'Defensive'], ['aty', 'Antizipation', 'Defensive'],
  ['ueb', 'Übersicht', 'Kopf'], ['ent', 'Entscheidungen', 'Kopf'], ['ner', 'Nervenstärke', 'Kopf'], ['tak', 'Taktikverständnis', 'Kopf'],
  ['ref', 'Reflexe', 'Torwart'], ['sbh', 'Strafraumbeherrschung', 'Torwart'], ['her', 'Herauslaufen', 'Torwart'], ['spa', 'Spielaufbau', 'Torwart'],
];
const AI = {}; ATTR.forEach((a, i) => AI[a[0]] = i);
const GK_ATTR = new Set(['ref', 'sbh', 'her', 'spa']);
const PHYS = new Set(['ant', 'spd', 'aus', 'spr']);
const POS = ['TW', 'IV', 'LV', 'RV', 'ZDM', 'ZM', 'ZOM', 'LA', 'RA', 'ST'];
const POS_NAME = { TW: 'Torwart', IV: 'Innenverteidiger', LV: 'Linksverteidiger', RV: 'Rechtsverteidiger', ZDM: 'Defensives Mittelfeld', ZM: 'Zentrales Mittelfeld', ZOM: 'Offensives Mittelfeld', LA: 'Linksaußen', RA: 'Rechtsaußen', ST: 'Stürmer' };
const W = {}; // Gewichte je Position
(function () {
  const def = {
    TW: 'ref5 sbh4 her3 spa2.5 ner2 ste2 ent1.5 spr1',
    IV: 'zwk5 ste5 kop4 aty3 kra3 spd2 spr2 ent2 ner1.5 kpa1.5 tak1.5 ant1 bal1',
    LV: 'zwk3 ste3 spd4 ant3 aus3 fla3 kpa2 dri1.5 aty2 bal1.5 tak1.5 ent1',
    ZDM: 'zwk4 ste4 aty4 kpa4 tak3 ent3 aus2.5 kra2 bal2 lpa2 ueb2 ner1.5',
    ZM: 'kpa5 ueb3.5 bal3.5 ent3 aus3 tak2.5 lpa2.5 dri2 zwk2 aty2 dis1.5 ste1',
    ZOM: 'kpa4 ueb5 bal4.5 dri4 ent3 dis2.5 abs2.5 ant2 ner1.5 tak1.5 fla1',
    LA: 'spd4.5 ant4 dri5 bal3.5 fla3 abs2.5 kpa2 ent1.5 aus2 ueb1.5',
    ST: 'abs6 kop3 bal3.5 ant3 spd3 ent2.5 ner2.5 kra2 dri2 aty2 spr1.5 kpa1.5',
  };
  def.RV = def.LV; def.RA = def.LA;
  for (const p in def) { const w = new Array(ATTR.length).fill(0); def[p].split(' ').forEach(t => { const m = t.match(/([a-z]+)([\d.]+)/); w[AI[m[1]]] = +m[2]; }); W[p] = w; }
})();
function ovrAt(p, pos) { const w = W[pos]; let s = 0, t = 0; for (let i = 0; i < w.length; i++) if (w[i]) { s += w[i] * p.a[i]; t += w[i]; } return s / t; }
const ovr = p => Math.round(ovrAt(p, p.pos));
const age = (p, season) => season - p.born;

// ---------- Welt ----------
let G = null; // aktueller Spielstand
const REGION_OF = {
  'FC Bayern München': 'B', 'Borussia Dortmund': 'W', 'Bayer 04 Leverkusen': 'W', 'RB Leipzig': 'NO', 'VfB Stuttgart': 'SW', 'Eintracht Frankfurt': 'SW', 'SC Freiburg': 'SW', 'TSG Hoffenheim': 'SW', 'Borussia Mönchengladbach': 'W', 'SV Werder Bremen': 'N', '1. FSV Mainz 05': 'SW', '1. FC Union Berlin': 'NO', 'FC Augsburg': 'B', 'Hamburger SV': 'N', '1. FC Köln': 'W', 'FC Schalke 04': 'W', 'SV Elversberg': 'SW', 'SC Paderborn 07': 'W',
  'VfL Wolfsburg': 'N', 'FC St. Pauli': 'N', '1. FC Heidenheim': 'SW', 'Hannover 96': 'N', '1. FC Kaiserslautern': 'SW', 'Hertha BSC': 'NO', 'VfL Bochum': 'W', 'SV Darmstadt 98': 'SW', '1. FC Nürnberg': 'B', 'Holstein Kiel': 'N', '1. FC Magdeburg': 'NO', 'DSC Arminia Bielefeld': 'W', 'Karlsruher SC': 'SW', 'SG Dynamo Dresden': 'NO', 'Eintracht Braunschweig': 'N', 'SpVgg Greuther Fürth': 'B', 'FC Energie Cottbus': 'NO', 'VfL Osnabrück': 'N',
  'Fortuna Düsseldorf': 'W', 'SC Preußen Münster': 'W', 'Rot-Weiss Essen': 'W', 'MSV Duisburg': 'W', 'F.C. Hansa Rostock': 'NO', 'Alemannia Aachen': 'W', 'SV Wehen Wiesbaden': 'SW', 'SV Waldhof Mannheim': 'SW', 'FC Ingolstadt 04': 'B', 'SSV Jahn Regensburg': 'B', '1. FC Saarbrücken': 'SW', 'SC Verl': 'W', 'FC Viktoria Köln': 'W', 'SV Meppen': 'N', 'Würzburger Kickers': 'B', 'VfB Stuttgart II': 'SW', 'TSG Hoffenheim II': 'SW', 'SG Sonnenhof Großaspach': 'SW', 'SC Fortuna Köln': 'W', 'TSV Havelse': 'N',
};
const RL_OF = { N: 'RLN', NO: 'RLNO', W: 'RLW', SW: 'RLSW', B: 'RLB' };
const LAND_OF_LEAGUE = { PL: 'EN', LL: 'ES', SA: 'IT', L1: 'FR' };
const ROLES = {
  trainer: { name: 'Trainer', icon: '📋' },
  sd: { name: 'Sportdirektor', icon: '💼' },
  both: { name: 'Trainer & Sportdirektor', icon: '👔' },
  board: { name: 'Vorstand', icon: '🎩' },
};
const UNITS = ['Taktik', 'Spielform', 'Fitness', 'Standards', 'Regeneration', 'Frei'];
const DEFAULT_PLAN = ['Regeneration', 'Fitness', 'Taktik', 'Spielform', 'Standards', 'Spiel', 'Frei'];

function natMix(club) {
  const L = club.land;
  if (L === 'DE') { const t = club.tier || 4; return NAT_MIX['DE' + Math.min(t, 4)]; }
  return NAT_MIX[L] || NAT_MIX.EN;
}

// Körpergröße in cm: wird nicht gespeichert, sondern stabil aus Spieler-ID, Stammposition und Werten abgeleitet (Kopfball/Sprungkraft eher groß, Antritt/Dribbling eher klein)
const H_POS = { TW: 190, IV: 188, LV: 179, RV: 179, ZDM: 184, ZM: 180, LM: 177, RM: 177, ZOM: 177, LA: 176, RA: 176, ST: 184 };
function pHeight(p) {
  if (!p) return 181; if (p._hc) return p._hc; const a = p.a || [];
  let x = (p.id || 1) * 2654435761 >>> 0; const r = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
  const g = (r() + r() + r() - 1.5) * 2; // ungefähr normalverteilt, Streuung ~1
  const v = (H_POS[p.pos] || 181) + g * 5.5 + ((a[AI.kop] || 60) - 60) * 0.18 + ((a[AI.spr] || 60) - 60) * 0.05 - ((a[AI.ant] || 60) - 60) * 0.06 - ((a[AI.dri] || 60) - 60) * 0.05;
  const h = Math.round(clamp(v, 163, 204)); Object.defineProperty(p, '_hc', { value: h, enumerable: false, writable: true }); return h;
}
// Schwacher Fuß 5–98 (98 = völlig beidfüßig wie Dembélé): ebenfalls abgeleitet, nicht gespeichert. Die meisten haben einen klaren starken Fuß, wenige sind beidfüßig, einige fast einbeinig.
function wfOf(p) {
  if (!p) return 45; if (p._wf) return p._wf; const a = p.a || [];
  let x = ((p.id || 1) * 2246822519 + 374761393) >>> 0; const r = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
  const k = r(); let v = k < 0.07 ? 82 + r() * 16 : k < 0.27 ? 8 + r() * 17 : 28 + r() * 37;
  if (p.pos === 'TW') v -= 8; v += (((a[AI.bal] || 60) + (a[AI.kpa] || 60)) / 2 - 60) * 0.25;
  const w = Math.round(clamp(v, 5, 98)); Object.defineProperty(p, '_wf', { value: w, enumerable: false, writable: true }); return w;
}
const wfStars = p => { const w = wfOf(p); return w >= 82 ? 'beidfüßig' : 'schwacher Fuß ' + '★★★★★'.slice(0, clamp(Math.round(w / 20), 1, 4)) + '☆☆☆☆☆'.slice(0, 5 - clamp(Math.round(w / 20), 1, 4)); };
function newPlayer(club, pos, target, ageWanted) {
  // Altersverteilung wie in echten Kadern (Gipfel um 25/26); junge Spieler sind noch nicht ganz so weit wie ihr späteres Niveau
  const ag0 = ageWanted || (18 + ri(0, 8) + ri(0, 8)); const T0 = target;
  if (!ageWanted && ag0 <= 23) target -= (24 - ag0) * 1.3;
  const eh = typeof auName === 'function' ? auName(club) : null; const nat = eh ? eh.nat : wpick(natMix(club));
  const nm = NAMES[nat] || NAMES.DE;
  const a = new Array(ATTR.length);
  const w = W[pos];
  for (let i = 0; i < ATTR.length; i++) {
    const k = ATTR[i][0];
    let base;
    if (pos === 'TW') base = GK_ATTR.has(k) ? target + 2 : (k === 'kpa' || k === 'lpa' || k === 'ner' || k === 'ent' || k === 'ste') ? target - 12 : target - 28;
    else base = GK_ATTR.has(k) ? 12 : w[i] ? target + 1 : target - 9;
    a[i] = clamp(base + gauss(0, 6), 1, 99);
  }
  const p = { a };
  // Feinjustierung, damit die Gesamtstärke zum Zielwert passt
  for (let it = 0; it < 3; it++) { const d = target - ovrAt({ a }, pos); for (let i = 0; i < a.length; i++) if (w[i]) a[i] = clamp(a[i] + d, 1, 99); }
  for (let i = 0; i < a.length; i++) a[i] = r1(a[i]);
  const ag = ag0;
  let pot = target;
  if (!ageWanted && ag <= 23) pot = Math.max(target, T0 + Math.max(0, (24 - ag) * 1.0 + gauss(0, 3)));
  else if (ag <= 23) pot = target + Math.max(0, (24 - ag) * 2.3 + gauss(0, 4));
  else if (ag <= 26) pot = target + Math.max(0, gauss(1.5, 2));
  if (ag <= 21 && rnd() < 0.025) pot += ri(8, 16); // Rohdiamant
  const season = G.season;
  Object.assign(p, {
    id: G.nextId++, fn: pick(nm.f), ln: pick(nm.l).replace(/_/g, ' '), nat, born: season - ag, pos, ft: rnd() < (pos === 'LV' || pos === 'LA' ? 0.75 : 0.22) ? 'L' : 'R',
    pot: Math.round(clamp(pot, target, 99)), cha: Math.round(clamp(gauss(58, 15), 10, 99)), amb: Math.round(clamp(gauss(58, 15), 10, 99)),
    loy: Math.round(clamp(gauss(55, 15), 10, 99)), inj: Math.round(clamp(gauss(45, 15), 5, 95)),
    club: club ? club.id : null, ctr: season + (ag <= 23 ? ri(1, 4) : ag <= 28 ? ri(0, 3) : ag <= 31 ? ri(0, 2) : ag <= 33 ? ri(0, 1) : 0), form: 50, fit: 100, injD: 0, injT: '', sus: 0, yel: 0,
    st: newStats(), hist: [],
  });
  if (eh) { p.fn = eh.fn; p.ln = eh.ln; } else if (typeof realNat === 'function') p.nat = realNat(p.nat, club ? club.land : null, p.ln); // echte Nationalität statt Sammelcode
  p.wage = wageFor(p, club);
  G.players[p.id] = p;
  return p;
}
const newStats = () => ({ ap: 0, mn: 0, g: 0, as: 0, rt: 0, rn: 0, y: 0, r: 0 });

const MV_PTS = [[40, 5e3], [45, 15e3], [50, 60e3], [55, 180e3], [60, 450e3], [65, 1.2e6], [70, 3.2e6], [75, 8.5e6], [80, 25e6], [85, 57e6], [88, 88e6], [90, 116e6], [92, 146e6], [95, 188e6], [99, 220e6]];
function lerpLog(pts, x) {
  if (x <= pts[0][0]) return pts[0][1] * Math.exp((x - pts[0][0]) * 0.2);
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; const t = (x - a) / (b - a); return Math.exp(Math.log(va) + t * (Math.log(vb) - Math.log(va))); }
  return pts[pts.length - 1][1];
}
// Marktwert: Stärke (bei Jungen inkl. Potenzial), Alter, Liga-Sichtbarkeit, Restlaufzeit, Leistung
function marketValue(p) {
  const o = ovrAt(p, p.pos), ag = age(p, G.season);
  let e = o; if (ag <= 24) e += Math.max(0, p.pot - o) * (ag <= 19 ? 0.45 : ag <= 21 ? 0.35 : ag <= 23 ? 0.22 : 0.1);
  let v = lerpLog(MV_PTS, e);
  v *= ag <= 27 ? 1 : ag === 28 ? 0.88 : ag === 29 ? 0.76 : ag === 30 ? 0.63 : ag === 31 ? 0.5 : ag === 32 ? 0.38 : ag === 33 ? 0.28 : ag === 34 ? 0.2 : 0.13;
  const c = p.club && G.clubs[p.club];
  v *= c && typeof LG_ECO !== 'undefined' ? LG_ECO[ecoKey(c)].vis : 0.7;
  const left = p.ctr - G.season; const sh = ymd(G.day)[1] < 7;
  v *= left >= 2 ? 1 : left === 1 ? (sh ? 0.85 : 0.92) : (sh ? 0.55 : 0.7);
  if (p.st && p.st.rn >= 6) v *= 1 + clamp((p.st.rt / p.st.rn - 6.7) * 0.15, -0.15, 0.2);
  if (p.injD > 60) v *= 0.85;
  if (v < 25e3) return Math.max(5e3, Math.round(v / 5e3) * 5e3);
  const mag = v >= 1e7 ? 5e5 : v >= 1e6 ? 1e5 : 25e3;
  return Math.round(v / mag) * mag;
}
// Gehalt (brutto pro Jahr): Niveau der Liga, Stärke relativ zur Liga, Finanzkraft des Vereins
function wageFor(p, club) {
  if (typeof LG_ECO === 'undefined') return 100e3;
  const k = ecoKey(club); const L = LG_ECO[k];
  const o = ovrAt(p, p.pos), ag = age(p, G.season);
  const e = o + (ag <= 21 ? Math.max(0, p.pot - o) * 0.15 : 0);
  let w = L.wref * Math.exp(0.14 * (e - L.ref));
  if (club) w *= wealthOf(club);
  if (club && club.league && G.lp && typeof lpF === 'function') w *= Math.pow(lpF(club.land), 0.6);
  if (k === 'EU' && club) w *= EU_NAT[club.land] || 0.75;
  if (ag <= 18) w *= 0.5; else if (ag <= 20) w *= 0.8;
  w = clamp(w, L.min * (ag <= 19 ? 0.4 : 1), 45e6);
  const m = w >= 1e6 ? 5e4 : w >= 1e5 ? 5e3 : 1e3;
  return Math.round(w / m) * m;
}

function addClub(def, league, extra) {
  const [name, short, c1, c2, str, flag] = def;
  const id = 'c' + (G.nextClub++);
  const fe = extra && extra.fe != null ? extra.fe : def.fe;
  const lg = league ? LEAGUES.find(l => l.id === league) : null;
  const land = extra && extra.land ? extra.land : lg ? lg.land : 'DE';
  const c = {
    id, name, short, c1, c2, str, land, league, tier: lg ? lg.tier : 0, ii: flag === 'II', region: (extra && extra.region) || REGION_OF[name] || (lg && lg.region) || null,
    players: [], money: Math.round(1e6 * Math.exp((str - 50) * 0.105) / 1e5) * 1e5, mor: 60, tac: 40,
    nation: extra && extra.nation || null,
  };
  if (fe != null) c.fe = fe;
  G.clubs[id] = c;
  if (fe != null && typeof feFuellen === 'function') { _fv = null; feFuellen(c); fillSquad(c, false); } else fillSquad(c, true);
  if (G.v4) linkII();
  if (G.v3) { econClub(c); c.players.forEach(pid => G.players[pid].wage = wageFor(G.players[pid], c)); c.opr = oprBase(c, expRev(c).tot); setBudgets(c); c.led = newLed(); }
  return c;
}

const NEED = { TW: 3, IV: 4, LV: 2, RV: 2, ZDM: 2, ZM: 3, ZOM: 2, LA: 2, RA: 2, ST: 3 };
function fillSquad(c, initial) {
  const have = {}; POS.forEach(p => have[p] = 0);
  c.players.forEach(id => have[G.players[id].pos]++);
  for (const pos of POS) {
    while (have[pos] < NEED[pos]) {
      // erst vereinslose Spieler prüfen, sonst neuen erzeugen
      let p = null;
      if (!initial) {
        const fits = G.free.map(id => G.players[id]).filter(q => q && q.pos === pos && Math.abs(ovr(q) - (c.str - 4)) <= 6);
        if (fits.length) { p = pick(fits); G.free = G.free.filter(id => id !== p.id); p.club = c.id; p.ctr = G.season + ri(1, 3); p.wage = wageFor(p, c); }
      }
      if (!p) {
        const rank = have[pos];
        const target = c.str - (rank === 0 ? 0 : rank === 1 ? 3 : 7) + gauss(0, 3) - (c.ii ? 2 : 0);
        const ag = c.ii ? ri(18, 23) : undefined;
        p = newPlayer(c, pos, clamp(target, 30, 92), ag);
      }
      c.players.push(p.id); have[pos]++;
    }
  }
}

function newWorld(opts) {
  RS = opts.seed || (Date.now() & 0x7fffffff);
  G = {
    v: 1, slot: opts.slot, season: 2026, day: dayOf(2026, 7, 1), nextId: 1, nextClub: 1,
    clubs: {}, players: {}, free: [], leagues: {}, pools: {}, europe: [], europeReserve: [],
    news: [], history: [], last: null,
    manager: { name: opts.name, years: 0, rep: 50, start: 2026 },
    jobs: [{ role: opts.role, club: null }],
    settings: { noFire: false, editor: false, conf: 'tore' },
    plan: DEFAULT_PLAN.slice(),
  };
  if (typeof edAnwenden === 'function') edAnwenden();
  for (const lg of LEAGUES.filter(l => !l.kompass && !l.ol && !l.fe)) {
    G.leagues[lg.id] = { id: lg.id, teams: [], rounds: [] };
    for (const def of CLUBS[lg.id]) G.leagues[lg.id].teams.push(addClub(def, lg.id).id);
  }
  // Pools bleiben vorerst nur Daten (Spieler werden erst beim Aufstieg erzeugt)
  for (const k in POOLS) G.pools[k] = POOLS[k].map(d => d.slice());
  for (const d of EUROPE) G.europe.push(addClub(d.slice(0, 5), null, { land: d[5], nation: d[5] }).id);
  G.europeReserve = EUROPE_RESERVE.map(d => d.slice());
  G.base = { RKN: 51, RKO: 51, RKW: 51, RKS: 51 }; for (const lg of LEAGUES.filter(l => !l.kompass && !l.ol && !l.fe)) G.base[lg.id] = CLUBS[lg.id].reduce((s, d) => s + d[4], 0) / CLUBS[lg.id].length;
  if (typeof feInit === 'function') { feInit(); G.pools = Object.fromEntries(Object.keys(G.pools).map(k => [k, []])); G.europeReserve = []; feFrost('h'); feFrost('j'); if (opts.club) feStartOl(opts.club); }
  scheduleSeason();
  G.anchor = topMean(); G.anchL = leagueMeans(); G.r10 = true; G.v2 = true;
  econInit(false);
  if (opts.club && auWach()) { const c = Object.values(G.clubs).find(x => x.name === opts.club); if (c) G.jobs[0].club = c.id; } // Auslandskarriere: Pokale brauchen den eigenen Verein
  if (typeof cupsNewWorld === 'function') cupsNewWorld();
  if (typeof vitaStand === 'function') vitaStand();
  G.rs = RS;
  return G;
}

// ---------- Spielplan ----------
function roundRobin(ids) {
  const t = ids.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
  if (t.length % 2) t.push(null);
  const n = t.length, rounds = [];
  for (let r = 0; r < n - 1; r++) {
    const m = [];
    for (let i = 0; i < n / 2; i++) {
      const a = t[i], b = t[n - 1 - i];
      if (a && b) m.push(r % 2 === 0 ? [a, b] : [b, a]);
    }
    rounds.push(m);
    t.splice(1, 0, t.pop());
  }
  return rounds.concat(rounds.map(r => r.map(([a, b]) => [b, a])));
}
function intlBreaks(y) { return [satOnOrAfter(dayOf(y, 9, 3)), satOnOrAfter(dayOf(y, 10, 8)), satOnOrAfter(dayOf(y + 1, 3, 22))]; }
function ligaTage(s, e, breaks, wb, n) { // n Spieltage zwischen s und e
  const sats = [];
  for (let d = s; d <= e; d += 7) { if (breaks.has(d)) continue; if (wb && d > wb[0] && d < wb[1]) continue; sats.push(d); }
  let days;
  if (sats.length >= n) {
    // gleichmäßig verteilen, letzter Spieltag am Saisonende
    days = []; const extra = sats.length - n; const skip = new Set();
    for (let i = 0; i < extra; i++) skip.add(Math.round((i + 1) * sats.length / (extra + 1)) - 1);
    for (let i = 0; i < sats.length; i++) if (!skip.has(i)) days.push(sats[i]);
    days = days.slice(0, n); days[days.length - 1] = sats[sats.length - 1];
  } else {
    const need = n - sats.length; days = sats.slice(); const ins = [];
    for (let i = 0; i < need; i++) { const idx = Math.round((i + 1) * sats.length / (need + 1)); ins.push(sats[Math.min(idx, sats.length - 1)] - 3); }
    days = days.concat(ins).sort((a, b) => a - b);
  }
  return days;
}
function scheduleSeason(nur) {
  const y = G.season;
  for (const lg of LEAGUES.filter(l => G.leagues[l.id] && (!nur || l.id === nur))) {
    const L = G.leagues[lg.id]; if (!lg.fe && !lg.ol && lg.tier < 4 && (AU_F[lg.id] || L.teams.length > 24)) { auPlan(lg.id, y); continue; } if (!lg.fe && L.teil !== undefined || L.pos) if (!lg.fe) { delete L.sg; delete L.teil; delete L.po; delete L.pos; delete L.abz; } if (lg.fe) { if (feKal(lg.id) === 'h' && L.teams.length > 3) auPlan(lg.id, y); continue; }
    const rr = roundRobin(L.teams);
    let s = satOnOrAfter(dayOf(y, lg.start[0], lg.start[1]));
    const e = dayOf(y + 1, lg.end[0], lg.end[1]);
    const breaks = new Set(lg.tier <= 2 || lg.land !== 'DE' ? intlBreaks(y) : []);
    let wb = null; if (lg.winter) wb = [dayOf(y, lg.winter[0][0], lg.winter[0][1]), dayOf(y + 1, lg.winter[1][0], lg.winter[1][1])];
    const days = ligaTage(s, e, breaks, wb, rr.length);
    L.rounds = rr.map((m, i) => ({ d: days[i], m: m.map(([h, a]) => [h, a, null, null, 0, 930]) }));
    L.rounds.forEach((r, i) => slotRound(lg.id, r, i === L.rounds.length - 1));
    fixGaps(L);
  }
}
// Mindestens ein freier Tag zwischen zwei Ligaspielen eines Teams
function fixGaps(L) {
  const last = {};
  for (const r of L.rounds) {
    const mid = wday(r.d) !== 5; const alts = mid ? [0, -1, 1] : [0, -1, 1, 2];
    for (const m of r.m) {
      const ok = o => [m[0], m[1]].every(id => last[id] == null || r.d + o - last[id] >= 2);
      if (!ok(m[4] || 0)) { const o = alts.find(ok); if (o != null) m[4] = o; }
      last[m[0]] = last[m[1]] = mDay(r, m);
    }
  }
}

// ---------- Aufstellung ----------
const avail = p => p.injD <= 0 && p.sus <= 0;

// ---------- Spiel ----------
// Bewertung von 1 bis 10 (10 = Weltklasse-Leistung, 6,5 = ordentlich)
const NOTE = x => Math.round(clamp(x, 1, 10) * 10) / 10;
function applyMatch(res, counts) {
  const both = [[res.RH, res.h], [res.RA, res.a]];
  for (const [R, cid] of both) {
    for (const id in R.mins) {
      const p = G.players[id], m = R.mins[id]; if (!m) continue;
      p.fit = res.fitEnd && res.fitEnd[id] != null ? clamp(res.fitEnd[id], 15, 100) : clamp(p.fit - 28 * m / 90 * (1.25 - p.a[AI.aus] / 200), 20, 100);
      if (counts) { p.st.ap++; p.st.mn += m; p.st.g += R.goalsBy[id] || 0; p.st.as += R.assBy[id] || 0; }
      if (!G.clubs[cid] || !G.clubs[cid].ii) { p.lp = G.day; if (counts) p.stp = (p.stp || 0) + 1; }
      const n = res.ratings[id]; if (n) { if (counts) { p.st.rt += n; p.st.rn++; } p.form = clamp(p.form + (n - 6.5) * 6, 5, 95); }
    }
  }
  for (const e of res.ev) {
    const p = G.players[e.p]; if (!p) continue;
    if (e.t === 'yel' && counts) { p.st.y++; p.yel++; if (p.yel % 5 === 0) p.sus = 1; }
    if (e.t === 'red') { if (counts) p.st.r++; if (!res.fitEnd) p.sus = ri(1, 3); }
    if (e.t === 'inj' && !(p.injD > 0)) { const sev = rnd(); p.injD = sev < 0.55 ? ri(3, 10) : sev < 0.85 ? ri(11, 35) : ri(36, 150); p.injT = injName(p.injD); }
  }
  const H = G.clubs[res.h], A = G.clubs[res.a];
  const d = Math.sign(res.hg - res.ag);
  H.mor = clamp(H.mor + d * 4 - (d === 0 ? 0 : 0), 10, 95); A.mor = clamp(A.mor - d * 4, 10, 95);
}
function injName(d) {
  if (d <= 7) return pick(['Prellung', 'Muskelverhärtung', 'Pferdekuss', 'leichte Zerrung']);
  if (d <= 21) return pick(['Zerrung', 'Bänderdehnung', 'Muskelfaserriss']);
  if (d <= 60) return pick(['Muskelbündelriss', 'Außenbandriss', 'Mittelfußprellung', 'Knochenödem']);
  return pick(['Kreuzbandriss', 'Achillessehnenriss', 'Mittelfußbruch', 'Knorpelschaden']);
}

// ---------- Tabelle ----------
function table(lid, upTo) {
  const L = G.leagues[lid]; const T = {}; const W3 = G.ed ? edPw(lid) : 3;
  L.teams.forEach(id => T[id] = { id, sp: 0, s: 0, u: 0, n: 0, tf: 0, tg: 0, pk: 0, form: [] });
  for (const r of L.rounds) {
    if (upTo != null && r.d > upTo) continue;
    for (const [h, a, hg, ag] of r.m) {
      if (hg == null || !T[h] || !T[a]) continue;
      const x = T[h], y = T[a];
      x.sp++; y.sp++; x.tf += hg; x.tg += ag; y.tf += ag; y.tg += hg;
      if (hg > ag) { x.s++; y.n++; x.pk += W3; x.form.push('S'); y.form.push('N'); }
      else if (hg < ag) { y.s++; x.n++; y.pk += W3; x.form.push('N'); y.form.push('S'); }
      else { x.u++; y.u++; x.pk++; y.pk++; x.form.push('U'); y.form.push('U'); }
    }
  }
  if (L.pa) for (const id in L.pa) if (T[id]) T[id].pk -= L.pa[id];
  if (L.abz) for (const id in L.abz) if (T[id]) T[id].pk -= L.abz[id];
  const gr = L.sg ? id => L.sg.findIndex(g => g.includes(id)) : () => 0; // nach der Teilung bleibt jede Gruppe unter sich
  return Object.values(T).sort((a, b) => gr(a.id) - gr(b.id) || b.pk - a.pk || (b.tf - b.tg) - (a.tf - a.tg) || b.tf - a.tf || G.clubs[a.id].name.localeCompare(G.clubs[b.id].name));
}
function scorers(lid, n = 20) {
  const L = G.leagues[lid]; const out = [];
  for (const cid of L.teams) for (const id of G.clubs[cid].players) { const p = G.players[id]; if (p.st.g || p.st.as) out.push(p); }
  return out.sort((a, b) => b.st.g - a.st.g || b.st.as - a.st.as).slice(0, n);
}

// ---------- Tagesablauf ----------
function myClub() { return G.clubs[G.jobs[0].club]; }
function myRole() { return G.jobs[0].role; }
function news(t, txt, extra) { txt = String(txt).replace(/(\d\d\.)\.(?!\.)/g, '$1'); /* „16.01..“ am Satzende */ G.news.unshift(Object.assign({ d: G.day, t, txt, rd: false }, extra || {})); if (G.news.length > 120) G.news.length = 120; }

// ---------- Anstoßzeiten ----------
// [Tag relativ zum Samstag, Uhrzeit in Minuten, Anzahl Spiele]; 0 = alle übrigen
const SLOT_DEF = {
  BL1: { w: [[-1, 1230, 1], [0, 930, 5], [0, 1110, 1], [1, 930, 1], [1, 1050, 1]], top: 2, last: [0, 930], mid: [[-1, 1110, 0], [-1, 1230, 2], [0, 1110, 2], [0, 1230, 2]] },
  BL2: { w: [[-1, 1110, 2], [0, 780, 3], [0, 1230, 1], [1, 810, 3]], top: 2, last: [1, 930], mid: [[-1, 1110, 0], [0, 1110, 2], [0, 1230, 2]] },
  BL3: { w: [[-1, 1140, 1], [0, 840, 5], [0, 990, 1], [1, 810, 1], [1, 990, 1], [1, 1170, 1]], top: 2, last: [0, 810], mid: [[-1, 1140, 5], [0, 1140, 0]] },
  RL: { w: [[-1, 1140, 1], [0, 840, 0], [1, 840, 1]], top: 0, last: [0, 840], mid: [[0, 1140, 0]] },
  PL: { w: [[0, 810, 1], [0, 960, 5], [0, 1110, 1], [1, 900, 2], [1, 1050, 1]], top: 2, last: [1, 1020], mid: [[-1, 1245, 5], [0, 1245, 0]] },
  LL: { w: [[-1, 1260, 1], [0, 840, 1], [0, 975, 1], [0, 1110, 1], [0, 1260, 1], [1, 840, 1], [1, 975, 1], [1, 1110, 1], [1, 1260, 1], [2, 1260, 1]], top: 4, last: [1, 1260], mid: [[-1, 1260, 5], [0, 1260, 0]] },
  SA: { w: [[0, 900, 1], [0, 1080, 1], [0, 1245, 1], [1, 750, 1], [1, 900, 2], [1, 1080, 1], [1, 1245, 1], [2, 1110, 1], [2, 1245, 1]], top: 6, last: [1, 1245], mid: [[-1, 1245, 5], [0, 1245, 0]] },
  L1: { w: [[-1, 1245, 1], [0, 1020, 1], [0, 1140, 1], [0, 1265, 1], [1, 900, 3], [1, 1035, 1], [1, 1245, 1]], top: 6, last: [1, 1245], mid: [[-1, 1260, 4], [0, 1260, 0]] },
};
const timeTxt = t => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
function slotRound(lid, r, isLast) {
  const def = SLOT_DEF[lid] || SLOT_DEF.RL; const n = r.m.length;
  if (isLast) { r.m.forEach(m => { m[4] = def.last[0]; m[5] = def.last[1]; }); return; }
  const midweek = wday(r.d) !== 5;
  const w = midweek ? def.mid : def.w;
  const fixedN = w.reduce((t, x) => t + x[2], 0);
  const slots = [];
  w.forEach(x => { const k = x[2] || Math.max(0, n - fixedN); for (let i = 0; i < k; i++) slots.push([x[0], x[1]]); });
  while (slots.length < n) slots.push(w[1] ? [w[1][0], w[1][1]] : [0, 930]);
  slots.length = n;
  const order = r.m.map((m, i) => i).sort(() => rnd() - 0.5);
  if (!midweek && def.top != null && n > 2) {
    const att = i => { const a = G.clubs[r.m[i][0]], b = G.clubs[r.m[i][1]]; return (a ? a.str : 50) + (b ? b.str : 50) + rnd() * 6; };
    const top = r.m.map((m, i) => i).sort((a, b) => att(b) - att(a))[0];
    const k = order.indexOf(top); order.splice(k, 1); order.splice(def.top, 0, top);
  }
  order.forEach((mi, k) => { r.m[mi][4] = slots[k][0]; r.m[mi][5] = slots[k][1]; });
}
const mDay = (r, m) => r.d + (m[4] || 0);
// Alle Spiele eines Tages (optional nur bis zu einer Uhrzeit)
function matchesOn(day, maxTime) {
  const out = [];
  const scan = (lid, L) => L.rounds.forEach((r, ri_) => { if (Math.abs(r.d - day) > 6) return; r.m.forEach(m => { if (mDay(r, m) === day && (maxTime == null || m[5] <= maxTime)) out.push({ lid, ri: ri_, m, t: m[5] }); }); });
  for (const lid in G.leagues) scan(lid, G.leagues[lid]);
  if (G.cups) for (const k in G.cups) scan(k, G.cups[k]);
  return out.sort((a, b) => a.t - b.t);
}
function recordResult(lid, rIdx, m, res, out) {
  m[2] = res.hg; m[3] = res.ag;
  if (typeof txRec === 'function') txRec(lid, rIdx, m, res);
  if (typeof brRec === 'function') { try { brRec(lid, rIdx, m, res); } catch (e) { console.error(e); } }
  for (const cid of [m[0], m[1]]) for (const pid of G.clubs[cid].players) { const p = G.players[pid]; if (p.sus > 0 && !(pid in res.RH.mins) && !(pid in res.RA.mins)) p.sus--; }
  const cup = G.cups && G.cups[lid];
  applyMatch(res, !cup);
  if (cup && cup.rounds[rIdx] && cup.rounds[rIdx].test) res.test = true;
  else if (cup && typeof cupResult === 'function') { const k = cupResult(lid, rIdx, m); if (k && k.x) { res.ko = k; } }
  if (res.koPre && cup) { m[6] = res.koPre; res.ko = res.koPre; } // in der Engine ausgespielt: Verlängerung / Elfmeterschießen
  if (typeof storeMini === 'function') { try { storeMini(lid, rIdx, m, res); } catch (e) { console.error(e); } }
  if (!myClub()) { try { zmSpiel(lid, m, res); zmTipps(lid, m); } catch (e) { console.error(e); } }
  const my = myClub(); const mine = my && (m[0] === my.id || m[1] === my.id);
  if (mine) { try { chGegner(m, res); } catch (e) { console.error(e); } res.lid = lid; res.round = rIdx + 1; G.last = slimRes(res); afterMyMatch(res); if (out) out.mine = res; }
  if (out) out.matches.push({ lid, round: rIdx + 1, h: m[0], a: m[1], hg: res.hg, ag: res.ag, t: m[5], ev: mine ? null : res.ev.filter(e => e.t === 'goal' || e.t === 'red') });
  return mine;
}
function playUnplayed(day, out, maxTime) {
  for (const x of matchesOn(day, maxTime)) { if (x.m[2] != null) continue; const res = playAuto(x.m[0], x.m[1], x.lid, x.m[7] === 1, x.ri); recordResult(x.lid, x.ri, x.m, res, out); }
}

function nextMatchOf(cid, from) {
  const c = G.clubs[cid]; if (!c) return null;
  let best = null;
  const scan = (lid, L) => { for (let i = 0; i < L.rounds.length; i++) { const r = L.rounds[i]; if (r.d + 6 < from) continue; for (const m of r.m) if ((m[0] === cid || m[1] === cid) && m[2] == null && mDay(r, m) >= from) { const d = mDay(r, m); if (!best || d < best.d || (d === best.d && m[5] < best.t)) best = { r: i, d, t: m[5], m, lid }; return; } } };
  if (c.league && G.leagues[c.league]) scan(c.league, G.leagues[c.league]);
  if (G.cups) for (const k in G.cups) scan(k, G.cups[k]);
  return best;
}

function advanceDay() {
  const out = { matches: [], mine: null, events: [] };
  const day = G.day;
  const [y, mo, dd] = ymd(day);
  // Training & Erholung
  const wd = wday(day);
  const my = myClub();
  for (const id in G.clubs) {
    const c = G.clubs[id]; if (c.nt) continue;
    const unit = c === my ? G.plan[wd] : 'auto';
    const rec = { Regeneration: 16, Frei: 13, Taktik: 8, Standards: 8, Spielform: 6, Fitness: 4, Spiel: 10, auto: 11 }[unit] || 10;
    for (const pid of c.players) {
      const p = G.players[pid]; if (!p) continue;
      p.fit = clamp(p.fit + rec * (0.7 + p.a[AI.aus] / 200), 0, 100);
      if (p.injD > 0) { p.injD--; if (p.injD === 0 && c === my) news('verletzung', `${p.fn} ${p.ln} ist wieder fit und steht zur Verfügung.`); }
      p.form += (50 - p.form) * 0.01;
    }
    if (c === my) {
      if (unit === 'Taktik') { c.tac = clamp(c.tac + 1.2, 0, 100); for (const pid of c.players) { const p = G.players[pid]; if (p.einC === p.club) p.einG = Math.min(40, (p.einG || 0) + 0.25); } }
      else if (unit === 'Spielform') { c.tac = clamp(c.tac + 0.5, 0, 100); for (const pid of c.players) G.players[pid].form = clamp(G.players[pid].form + 0.6, 0, 100); }
      else if (unit === 'Standards') c.tac = clamp(c.tac + 0.4, 0, 100);
      else if (unit === 'Fitness') for (const pid of c.players) { const p = G.players[pid]; if (rnd() < 0.03) p.a[AI.aus] = r1(Math.min(99, p.a[AI.aus] + 0.2)); }
      c.tac = clamp(c.tac - 0.15, 0, 100);
    } else c.tac = clamp(c.tac + (55 - c.tac) * 0.02, 0, 100);
  }
  // Spiele des Tages (sofern nicht schon live gespielt)
  playUnplayed(day, out);
  econDay();
  if (G.v3 && typeof umDay === 'function') umDay();
  if (G.v3 && typeof mdDay === 'function') { try { mdDay(); } catch (e) { console.error(e); } }
  if (G.v3 && typeof vbDay === 'function') { try { vbDay(); } catch (e) { console.error(e); } }
  if (G.cups && typeof cupsDay === 'function') cupsDay();
  if (G.v3 && typeof erDay === 'function') erDay();
  if (G.v3 && typeof tiefeDay === 'function') tiefeDay();
  if (G.v4) yPlayDay();

  // Monatswechsel: Entwicklung
  G.day++;
  const [y2, m2, d2] = ymd(G.day);
  if (d2 === 1) heileKader();
  if (d2 === 1) { try { menMonat(); } catch (e) { console.error(e); } develop(); if (m2 === 4) youthIntake(); }
  if (m2 === 6 && d2 === 1) endSeason(out);
  if (m2 === 7 && d2 === 1) newSeason(out);
  if (d2 === 1) econMonthHook(m2);
  try { if (d2 === 1) { notMonat(m2); fsMonat(); } notTag(); schTag(); fsTag(); } catch (e) { console.error(e); }
  if (d2 === 12 && G.v4 && typeof jwMonat === 'function') { try { jwMonat(); } catch (e) { console.error(e); } }
  if (typeof feTag === 'function') { try { feTag(); } catch (e) { console.error(e); } }
  G.rs = RS;
  return out;
}
function slimRes(r) { return { h: r.h, a: r.a, hg: r.hg, ag: r.ag, ev: r.ev, ratings: r.ratings, mh: r.RH.mins, ma: r.RA.mins, ph: r.RH.posOf, pa: r.RA.posOf, lid: r.lid, round: r.round, d: G.day, stats: r.stats || null, tk: r.tk || null, ko: r.ko || null, an: r.an || null }; }
function afterMyMatch(res) {
  if (typeof umAfterMatch === 'function' && G.v3 && !res.test) umAfterMatch(res);
  if (G.v3 && !res.test && typeof rivAfterMatch === 'function') { try { rivAfterMatch(res); chronAfterMatch(res); } catch (e) { console.error(e); } }
  if (typeof mdAfterMatch === 'function' && G.v3 && !res.test) { try { mdAfterMatch(res); } catch (e) { console.error(e); } }
  const my = myClub(); const home = res.h === my.id; const og = home ? res.hg : res.ag, tg = home ? res.ag : res.hg;
  const opp = G.clubs[home ? res.a : res.h];
  const word = og > tg ? 'Sieg' : og < tg ? 'Niederlage' : 'Remis';
  const tb = table(my.league); const pl = tb.findIndex(t => t.id === my.id) + 1;
  news('spiel', `${word} ${home ? 'gegen' : 'bei'} ${opp.name}: ${og}:${tg}. ${my.name} steht nach dem ${res.round}. Spieltag auf Platz ${pl}.`);
  for (const e of res.ev) {
    const p = G.players[e.p]; if (!p || p.club !== my.id) continue;
    if (e.t === 'inj') news('verletzung', `${p.fn} ${p.ln} hat sich verletzt: ${p.injT}. Ausfallzeit etwa ${weeksTxt(p.injD)}.`);
    if (e.t === 'red') news('sperre', `${p.fn} ${p.ln} sah die Rote Karte und fehlt ${p.sus} Spiel${p.sus > 1 ? 'e' : ''}.`);
  }
  for (const id of my.players) { const p = G.players[id]; if (p.sus === 1 && p.yel % 5 === 0 && p.yel > 0 && res.ev.some(e => e.t === 'yel' && e.p == id)) news('sperre', `${p.fn} ${p.ln} sah die 5. Gelbe Karte und ist im nächsten Spiel gesperrt.`); }
}
const weeksTxt = d => d < 7 ? `${d} Tage` : d < 14 ? 'eine Woche' : `${Math.round(d / 7)} Wochen`;

// ---------- Entwicklung (monatlich) ----------
function develop() {
  const season = G.season;
  const [, mo] = ymd(G.day);
  const monthsPlayed = ((mo + 12 - 8) % 12) || 1; // seit August
  for (const id in G.players) {
    const p = G.players[id]; const ag = age(p, season); const c = p.club ? G.clubs[p.club] : null;
    const o = ovrAt(p, p.pos);
    // Spielzeit-Anteil der Saison
    let share;
    if (p.yt) share = youthShare(p);
    else if (c && c.league) { const poss = Math.max(1, (auJ(c.league) ? ((mo + 12 - 2) % 12) || 1 : monthsPlayed) * 4 * 90); share = clamp(p.st.mn / poss, 0, 1); }
    else if (c) { const sorted = c.players.map(i => G.players[i]).sort((a, b) => ovr(b) - ovr(a)); share = sorted.indexOf(p) < 14 ? 0.75 : 0.3; }
    else share = 0.05;
    const avgN = p.st.rn ? p.st.rt / p.st.rn : 6.5;
    const perf = clamp((avgN - 6.5) * 0.2, -0.2, 0.35);
    let g;
    if (ag <= 29) {
      const rate = ag <= 19 ? 0.032 : ag <= 22 ? 0.03 : ag <= 25 ? 0.021 : ag <= 27 ? 0.011 : 0.005;
      const gap = Math.max(0, p.pot - o);
      g = gap * rate * (0.35 + 0.95 * share + perf) * (ag <= 19 && c && c.nlz ? nlzF(c) : ag <= 21 && c && orgOf(c).nlz ? 0.5 + nlzF(orgOf(c)) / 2 : 1) + gauss(0, 0.08);
      if (p.amb > 70) g *= 1.08;
      if (c && typeof trainF === 'function' && G.vb) g *= trainF(c, ag);
      if (typeof persDev === 'function' && g > 0) g *= persDev(p, true);
      if (gap <= 0) g = Math.min(g, 0.02);
    } else {
      // Altersabbau: langsam ab 30, deutlicher ab 33 (pro Monat; Jahreswerte etwa −1 / −1,6 / −2,3 / −3 / −3,7 / −4,3)
      g = -[0.08, 0.13, 0.19, 0.25, 0.31, 0.36, 0.4][Math.min(ag - 30, 6)] * (typeof persDev === 'function' ? persDev(p, false) : 1) + gauss(0, 0.05) + perf * 0.15;
    }
    if (Math.abs(g) < 0.005) continue;
    const w = W[p.pos];
    for (let i = 0; i < p.a.length; i++) {
      const k = ATTR[i][0];
      let f = w[i] ? 1 : 0.45;
      if (g < 0) f *= PHYS.has(k) ? 1.7 : (k === 'ueb' || k === 'ent' || k === 'tak' || k === 'ner') ? 0.25 : 0.8;
      else if (PHYS.has(k) && ag >= 25) f *= 0.4;
      if (p.pos !== 'TW' && GK_ATTR.has(k)) f = 0;
      p.a[i] = r1(clamp(p.a[i] + g * f * (0.6 + rnd() * 0.8), 1, 99));
    }
  }
}

function youthIntake() {
  for (const id in G.clubs) {
    const c = G.clubs[id]; if (!c.league && !c.nation) continue;
    if (G.v4 && (hasNLZ(c) || c.par)) continue;
    const n = c.ii ? ri(1, 2) : ri(2, 4);
    const added = [];
    for (let i = 0; i < n; i++) {
      const pos = pick(['TW', 'IV', 'IV', 'LV', 'RV', 'ZDM', 'ZM', 'ZM', 'ZOM', 'LA', 'RA', 'ST', 'ST']);
      const target = clamp(c.str - 24 + gauss(0, 5), 25, 70);
      const p = newPlayer(c, pos, target, ri(16, 17));
      p.pot = Math.round(clamp(c.str + gauss(-7, 7) + (rnd() < 0.03 ? ri(8, 15) : 0), target + 5, 97));
      p.ctr = G.season + 3; p.wage = wageFor(p, c) * 0.3; p.eig = 1; if (typeof dnaJugend === 'function') { dnaJugend(c, p); dnaStil(c, p); }
      c.players.push(p.id); added.push(p);
    }
    if (c === myClub()) news('jugend', `Der neue Jugendjahrgang ist da: ${added.map(p => `${p.fn} ${p.ln} (${p.pos})`).join(', ')}.`);
  }
}

// ---------- Saisonende (1. Juni) ----------
function finalTable(lid) { return notLetzte(lid, auRang(lid, table(lid).map(t => t.id))); }
function playoff(a, b) { // Hin- und Rückspiel
  const rel = typeof relErgebnis === 'function' && relErgebnis(a, b); if (rel) return rel;
  const r1 = playQuick(a, b), r2 = playQuick(b, a);
  const ga = r1.hg + r2.ag, gb = r1.ag + r2.hg;
  let win = ga > gb ? a : gb > ga ? b : (rnd() < 0.5 ? a : b);
  return { win, lose: win === a ? b : a, txt: `${G.clubs[a].name} – ${G.clubs[b].name} ${r1.hg}:${r1.ag} und ${r2.ag}:${r2.hg}` };
}
const eligibleUp = (cid, toTier) => !(G.clubs[cid].ii && toTier <= 2);

function endSeason(out) {
  const s = G.season; const moves = []; const T = {}; try { notLizenz(); } catch (e) { console.error(e); }
  for (const lid in G.leagues) if (!auJ(lid)) T[lid] = finalTable(lid);
  try { imSaison(T); } catch (e) { console.error(e); }
  try { kaSaison(T); schRuf(T); schSaison(); kaSommer(); } catch (e) { console.error(e); }
  try { edPraemien(T); } catch (e) { console.error(e); }
  if (typeof cupsEndSeason === 'function') { try { cupsEndSeason(T); } catch (e) { console.error(e); } }
  if (typeof seasonReview === 'function') { try { seasonReview(T); } catch (e) { console.error(e); } }
  if (typeof trSeasonEnd === 'function') { try { trSeasonEnd(); } catch (e) { console.error(e); } }
  if (typeof chronSeason === 'function') { try { chronSeason(T); } catch (e) { console.error(e); } }
  if (typeof vsSave === 'function') { try { vsSave(); } catch (e) { console.error(e); } }
  // Historie festhalten
  const h = { s, leagues: {} };
  for (const lid in G.leagues) {
    if (auJ(lid)) continue; const tb = table(lid); if (T[lid][0] !== (tb[0] || {}).id) tb.sort((a, b) => T[lid].indexOf(a.id) - T[lid].indexOf(b.id));
    h.leagues[lid] = { t: tb.map(x => [G.clubs[x.id].name, x.pk, x.tf, x.tg, x.s, x.u, x.n]), top: scorers(lid, 5).map(p => [`${p.fn} ${p.ln}`, G.clubs[p.club].name, p.st.g]) };
  }
  if (G.fe && G.fe.jh) { h.leagues[G.fe.jh.id] = G.fe.jh.x; delete G.fe.jh; }
  G.history.unshift(h); if (G.history.length > 30) G.history.length = 30;
  // Älter als 5 Saisons: nur noch Eckdaten; älter als 20: weg
  G.history.forEach((x, i) => { if (i >= 5 && !x.lite) { for (const lid in x.leagues) { const L = x.leagues[lid]; x.leagues[lid] = { t: L.t.map(r => [r[0], r[1]]), top: L.top.slice(0, 1) }; } x.lite = true; } });
  G.history = G.history.filter(x => s - x.s < 20);

  const champ = id => G.clubs[T[id][0]].name;
  const my = myClub();
  const up = (cid, to) => moves.push({ cid, to });
  // 1./2. Bundesliga
  const bl1 = T.BL1, bl2 = T.BL2, bl3 = T.BL3;
  const a1 = edAb('BL1'), a2 = edAb('BL2'), a3 = edAb('BL3'), p1 = edWert('BL1', 'rp', 'a'), p2 = edWert('BL2', 'rp', 'a'), n1 = bl1.length, n2 = bl2.length;
  for (const c of bl1.slice(n1 - a1)) up(c, 'BL2');
  const e2 = bl2.filter(c => eligibleUp(c, 1));
  for (const c of e2.slice(0, a1)) up(c, 'BL1');
  const r1_ = bl1[n1 - a1 - 1], r2_ = bl2[n2 - a2 - 1];
  if (p1 && e2[a1]) { const po1 = playoff(r1_, e2[a1]); if (po1.win !== r1_) { up(e2[a1], 'BL1'); up(r1_, 'BL2'); }
    news('liga', `Relegation ${lgN('BL1')}: ${po1.txt}. ${G.clubs[po1.win].name} spielt nächste Saison in der ${lgN('BL1')}.`); }
  const schon = new Set(moves.map(m => m.cid)); for (const c of bl2.slice(n2 - a2)) if (!schon.has(c)) up(c, 'BL3');
  const e3 = bl3.filter(c => eligibleUp(c, 2));
  for (const c of e3.slice(0, a2)) up(c, 'BL2');
  if (p2 && e3[a2] && !schon.has(r2_)) { const po2 = playoff(r2_, e3[a2]); if (po2.win !== r2_) { up(e3[a2], 'BL2'); up(r2_, 'BL3'); }
    news('liga', `Relegation ${lgN('BL2')}: ${po2.txt}. ${G.clubs[po2.win].name} spielt nächste Saison in der ${lgN('BL2')}.`); }
  const kom = !!G.kompass; const reformNow = !kom && G.settings.kompass !== false && s === 2027;
  const sch3 = new Set(moves.map(m => m.cid)); for (const cid of bl3.slice(bl3.length - a3)) { if (sch3.has(cid)) continue; up(cid, kom ? 'RKN' : RL_OF[G.clubs[cid].region] || 'RLW'); }
  const rlChamp = r => T[r].find(c => eligibleUp(c, 3) && !(G.clubs[c].ii && parentIn(c, ['BL3'])));
  if (kom) {
    const ch = KOMP.map(rlChamp).filter(Boolean); ch.forEach(c => up(c, 'BL3'));
    news('liga', `Die vier Regionalliga-Meister steigen direkt in die 3. Liga auf: ${ch.map(c => G.clubs[c].name).join(', ')}.`);
  } else {
    // Bisherige Regel: West und Südwest direkt, von Nord/Nordost/Bayern einer direkt (rotierend), die anderen beiden spielen den letzten Platz aus
    up(rlChamp('RLW'), 'BL3'); up(rlChamp('RLSW'), 'BL3');
    const rot = [['RLN', 'RLNO', 'RLB'], ['RLNO', 'RLB', 'RLN'], ['RLB', 'RLN', 'RLNO']][s % 3];
    up(rlChamp(rot[0]), 'BL3');
    const po3 = playoff(rlChamp(rot[1]), rlChamp(rot[2])); up(po3.win, 'BL3');
    news('liga', `Aufstiegsspiele zur 3. Liga: ${po3.txt}. ${G.clubs[po3.win].name} steigt auf.`);
  }
  // Ausland: die letzten drei (Ligue 1: zwei) steigen ab und verlassen die Spielwelt
  const leaving = [];
  const myC = myClub();
  for (const lid of ['PL', 'LL', 'SA', 'L1']) {
    const N_ = feSoll(lid), a_ = edAb(lid), n = Math.max(a_, T[lid].length + a_ - N_); if (!n) continue; const bottom = T[lid].slice(-(n + 1));
    let down = T[lid].slice(-n);
    if (myC && down.includes(myC.id) && !G.fe) { down = bottom.filter(id => id !== myC.id).slice(-n); news('wichtig', `Glück im Unglück: ${myC.name} wäre abgestiegen, bleibt aber in der Liga, weil ${G.clubs[bottom[0]].name} keine Lizenz erhält. Das passiert kein zweites Mal so leicht…`); }
    for (const cid of down) leaving.push({ cid, pool: lid });
  }
  if (typeof feOlEnde === 'function') feOlEnde(T);
  try { edNotiz(); } catch (e) { console.error(e); }
  // Bewegungen anwenden
  for (const mv of moves) { const c = G.clubs[mv.cid]; const L = G.leagues[c.league]; L.teams = L.teams.filter(x => x !== c.id); }
  for (const mv of moves) { const c = G.clubs[mv.cid]; const t0 = c.tier; c.league = mv.to; c.tier = LEAGUES.find(l => l.id === mv.to).tier; if (c.tier > t0) c._down = true; G.leagues[mv.to].teams.push(c.id); }
  try { edGroesse(T); } catch (e) { console.error(e); }
  if (kom) {
    // Kompassmodell: vier feste Absteiger pro Staffel
    for (const lid of KOMP) { const L = G.leagues[lid]; const down = T[lid].filter(c => L.teams.includes(c)).slice(-4); for (const cid of down) leaving.push({ cid, pool: G.clubs[cid].region || 'W' }); }
  } else if (reformNow) {
    // Qualifikationssaison 2027/28: nur die besten Teams jeder alten Staffel kommen in die neue Regionalliga
    for (const reg in RL_OF) { const lid = RL_OF[reg]; const L = G.leagues[lid]; const order = T[lid].filter(c => L.teams.includes(c)); for (const cid of order.slice(KOMPASS_QUOTA[reg])) leaving.push({ cid, pool: reg }); }
  } else {
    // Regionalligen auf 18 Teams bringen: Schlusslichter in die Oberliga (verlassen die Spielwelt), Nachrücker aus dem Pool
    for (const reg in RL_OF) {
      const lid = RL_OF[reg]; const L = G.leagues[lid];
      const order = T[lid].filter(c => L.teams.includes(c));
      const k = Math.max(2, L.teams.length + 2 - 18);
      const down = order.slice(-k);
      for (const cid of down) leaving.push({ cid, pool: reg });
    }
  }
  if (G.v4) iiSeasonRules(leaving);
  for (const lv of leaving) {
    const c = G.clubs[lv.cid];
    if (c === my && G.fe && c.land === 'DE') { feOberliga(c, lv.pool); continue; }
    if (c === my && G.fe && FE_POOL[lv.pool]) { auAbstieg(c, lv.pool); continue; }
    if (G.fe) feAb(c, lv.pool);
    if (c === my) news('wichtig', `${c.name} muss in die Oberliga und verlässt damit die Spielwelt. Für dich heißt das: neuer Verein gesucht!`);
    const L = G.leagues[c.league]; if (L) L.teams = L.teams.filter(x => x !== c.id);
    removeClub(c, lv.pool);
  }
  if (kom) {
    const all = KOMP.flatMap(lid => G.leagues[lid].teams);
    const keys = G.fe ? FE_QUOTE.concat(s % 2 ? 'B' : 'NO') : ['N', 'NO', 'W', 'SW', 'B']; let k = G.fe ? 0 : ri(0, 4); let guard = 0;
    while (all.length < 80 && guard++ < 200) { const reg = keys[k++ % keys.length]; const d = takeFromPool(reg); if (!d) continue; const c = feEin(d, 'RKN', { region: reg }); all.push(c.id); news('liga', `${c.name} steigt aus der Oberliga in die Regionalliga auf.`); }
    kompassAssign(all);
  } else if (reformNow) {
    const all = Object.keys(RL_OF).flatMap(reg => G.leagues[RL_OF[reg]].teams);
    for (let k = 0; G.fe && all.length < 80 && k < 20; k++) { const reg = FE_QUOTE[k % FE_QUOTE.length]; const d = takeFromPool(reg); if (d) all.push(feEin(d, RL_OF[reg], { region: reg }).id); }
    for (const reg in RL_OF) delete G.leagues[RL_OF[reg]];
    kompassAssign(all); G.kompass = true;
    news('wichtig', `Die Regionalliga-Reform ist da! Ab sofort spielen 80 Teams in vier Staffeln (Nord, Ost, West, Süd), eingeteilt nach den kürzesten Wegen. Alle vier Meister steigen direkt auf.`);
  } else {
    for (const reg in RL_OF) {
      const L = G.leagues[RL_OF[reg]];
      while (L.teams.length < 18) { const d = takeFromPool(reg); if (!d) break; const c = feEin(d, RL_OF[reg], { region: reg }); L.teams.push(c.id); news('liga', `${c.name} rückt in die ${LEAGUES.find(l => l.id === RL_OF[reg]).name} auf.`); }
    }
  }
  if (my && G.clubs[my.id] && my.tier === 4 && (kom || reformNow) && !my._neu) news('liga', `${my.name} spielt nächste Saison in der ${LEAGUES.find(l => l.id === my.league).name}.`);
  for (const lid of ['PL', 'LL', 'SA', 'L1']) {
    const L = G.leagues[lid]; const size = feSoll(lid);
    while (L.teams.length < size) { const d = takeFromPool(lid); if (!d) break; L.teams.push(feEin(d, lid).id); }
    if (size !== T[lid].length) { G.base[lid] = r1(L.teams.reduce((s, c) => s + G.clubs[c].str, 0) / L.teams.length); if (G.anchL) delete G.anchL[lid]; news('liga', `Reform: ${lgN(lid)} mit ${L.teams.length} statt ${T[lid].length} Vereinen.`); }
  }
  // Europa-Vereine rotieren
  for (let i = 0; i < 3 && !G.fe && G.europeReserve.length; i++) {
    const outId = pick(G.europe); const c = G.clubs[outId]; G.europe = G.europe.filter(x => x !== outId);
    G.europeReserve.push([c.name, c.short, c.c1, c.c2, c.str, c.nation]); removeClub(c, null);
    const j = ri(0, G.europeReserve.length - 2); const d = G.europeReserve.splice(j, 1)[0];
    G.europe.push(addClub(d.slice(0, 5), null, { land: d[5], nation: d[5] }).id);
  }
  if (G.v3) { processLoans(); for (const id in G.clubs) delete G.clubs[id]._down; }
  // Vereinsstärke langsam an die Liga angleichen
  for (const id in G.clubs) { const c = G.clubs[id]; if (!c.league) continue; const b = G.base[c.league] || (c.tier === 4 ? 51 : 60); c.str = typeof gdStr === 'function' && G.v3 ? gdStr(c, b) : Math.round(clamp(c.str + (b - c.str) * 0.12 + gauss(0, 0.8), Math.min(40, b - 9), 90)); }
  news('saison', `Saison ${s}/${String(s + 1).slice(2)} beendet. Meister: ${champ('BL1')} (Bundesliga), ${champ('PL')} (England), ${champ('LL')} (Spanien), ${champ('SA')} (Italien), ${champ('L1')} (Frankreich).`);
  out.seasonEnd = true;
}
const KOMP = ['RKN', 'RKO', 'RKW', 'RKS'];
function coordOf(c) { const f = !COORD[c.name] && typeof FEN !== 'undefined' && FEN[c.name] != null ? FEL[FEC[FEN[c.name]].l] : null; return COORD[c.name] || (f && f.xy) || REGION_CENTER[c.region] || [51, 10]; }
function kmDist(a, b) { const dy = (a[0] - b[0]) * 111, dx = (a[1] - b[1]) * 111 * Math.cos((a[0] + b[0]) / 2 * Math.PI / 180); return Math.hypot(dx, dy); }
// Kompassmodell: Teams nach kürzesten Wegen auf vier gleich große Staffeln verteilen (höchstens 7 zweite Mannschaften je Staffel)
function kompassAssign(ids) {
  for (const k of KOMP) G.leagues[k] = G.leagues[k] || { id: k, teams: [], rounds: [] };
  const pts = ids.map(id => ({ id, ii: G.clubs[id].ii, xy: coordOf(G.clubs[id]) }));
  let centers = [[53.3, 9.8], [51.6, 12.9], [51.3, 7.3], [48.7, 10.5]];
  const cap = Math.ceil(ids.length / 4); let groups = [];
  for (let it = 0; it < 25; it++) {
    groups = [[], [], [], []]; const iiN = [0, 0, 0, 0];
    const order = pts.map(p => { const d = centers.map(c => kmDist(p.xy, c)); const sd = d.slice().sort((a, b) => a - b); return { p, d, reg: sd[1] - sd[0] }; }).sort((a, b) => b.reg - a.reg);
    for (const o of order) {
      const ranked = [0, 1, 2, 3].sort((a, b) => o.d[a] - o.d[b]);
      let g = ranked.find(k => groups[k].length < cap && (!o.p.ii || iiN[k] < 7));
      if (g === undefined) g = ranked.find(k => groups[k].length < cap);
      groups[g].push(o.p); if (o.p.ii) iiN[g]++;
    }
    centers = groups.map((g, i) => g.length ? [g.reduce((t, p) => t + p.xy[0], 0) / g.length, g.reduce((t, p) => t + p.xy[1], 0) / g.length] : centers[i]);
  }
  // Feinschliff: Teams zwischen Staffeln tauschen, solange die Wege kürzer werden
  const cen = g => [g.reduce((t, p) => t + p.xy[0], 0) / g.length, g.reduce((t, p) => t + p.xy[1], 0) / g.length];
  const iiOk = (g, out, inn) => g.filter(p => p.ii).length - (out.ii ? 1 : 0) + (inn.ii ? 1 : 0) <= 7;
  for (let pass = 0; pass < 6; pass++) {
    let changed = false; const cs = groups.map(cen);
    for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) {
      for (let i = 0; i < groups[a].length; i++) for (let j = 0; j < groups[b].length; j++) {
        const x = groups[a][i], y = groups[b][j];
        const gain = kmDist(x.xy, cs[a]) + kmDist(y.xy, cs[b]) - kmDist(x.xy, cs[b]) - kmDist(y.xy, cs[a]);
        if (gain > 1 && iiOk(groups[a], x, y) && iiOk(groups[b], y, x)) { groups[a][i] = y; groups[b][j] = x; changed = true; }
      }
    }
    centers = groups.map(cen);
    if (!changed) break;
  }
  const idx = [0, 1, 2, 3];
  const north = idx.reduce((a, b) => centers[a][0] > centers[b][0] ? a : b);
  const south = idx.filter(i => i !== north).reduce((a, b) => centers[a][0] < centers[b][0] ? a : b);
  const rest = idx.filter(i => i !== north && i !== south);
  const east = centers[rest[0]][1] > centers[rest[1]][1] ? rest[0] : rest[1], west = rest.find(i => i !== east);
  const name = { [north]: 'RKN', [east]: 'RKO', [west]: 'RKW', [south]: 'RKS' };
  for (const k of KOMP) G.leagues[k].teams = [];
  groups.forEach((g, i) => { for (const p of g) { const c = G.clubs[p.id]; c.league = name[i]; c.tier = 4; G.leagues[name[i]].teams.push(p.id); } });
}
function parentIn(cid, leagues) { const c = G.clubs[cid]; const pn = c.name.replace(/ I{2,3}$/, ''); return Object.values(G.clubs).some(x => x.name === pn && leagues.includes(x.league)); }
function takeFromPool(k) {
  if (typeof feAuf === 'function' && G.fe) { const d = feAuf(k); if (d) return d; }
  const P = G.pools[k]; if (!P || !P.length) return null; P.sort((a, b) => b[4] - a[4]);
  const ok = P.map((d, i) => i).filter(i => P[i][6] !== G.season); // wer gerade abgestiegen ist, kommt nicht sofort zurück
  const cand = ok.length ? ok : P.map((d, i) => i);
  const i = cand[Math.floor(rnd() * Math.min(4, cand.length))];
  return P.splice(i, 1)[0].slice(0, 6);
}
function removeClub(c, pool) {
  if (typeof vtMerk === 'function' && !c.amat) vtMerk(c);
  if (G.vb) for (const [o, P, a] of [[c.coach, G.vb.cpool, 'Verein nicht mehr dabei'], [c.sdir, G.vb.spool, 'Verein nicht mehr dabei']]) if (o && !o.me && (o.cs || o.ps || o.sch)) { o.out = G.day; if (o.cc) { vtAdd(o, 'E', vtC(c)); o.cc = null; } kaWechsel(o, c.name, '', 0, 'geht'); P.push(o); }
  for (const pid of c.players.slice()) { const p = G.players[pid]; if (p && p.loan) endLoan(p, true); }
  for (const pid of (c.lout || []).slice()) { const p = G.players[pid]; if (p && p.loan) { const b = G.clubs[p.club]; if (b) b.players = b.players.filter(i => i !== pid); delete p.loan; p.club = null; p.freeSince = G.season; G.free.push(pid); } }
  for (const k of ['u19', 'u17']) for (const pid of (c[k] || [])) delete G.players[pid];
  if (pool) { const d = [c.name, c.short, c.c1, c.c2, Math.round(clamp(c.str - 2, 40, 90)), c.ii ? 'II' : '', G.season]; G.pools[pool].push(d); }
  for (const pid of c.players) delete G.players[pid];
  delete G.clubs[c.id];
  for (const j of G.jobs) if (j.club === c.id) j.club = null;
}

// ---------- Neue Saison (1. Juli) ----------
function newSeason(out) {
  G.season++;
  const s = G.season;
  const my = myClub();
  auJuliVor();
  if (typeof vitaSeason === 'function') { try { vitaSeason(); } catch (e) { console.error(e); } }
  // Statistiken archivieren (nur 5 Saisons), Verträge, Karriereende
  for (const id in G.players) {
    const p = G.players[id];
    if (p.st.ap || p.st.mn) p.hist.unshift({ s: s - 1, c: p.club && G.clubs[p.club] ? G.clubs[p.club].short : '–', ...p.st, mv: Math.round(marketValue(p) / 1e4) });
    kaSpeich(p);
    p.st = newStats(); p.yel = 0; p.sus = 0; p.stp = 0;
  }
  const retired = [];
  for (const id in G.players) {
    const p = G.players[id]; if (auMitteSaison(p) && !p.yt) continue; const ag = age(p, s); const o = ovr(p);
    let pr = ag >= 40 ? 1 : ag >= 34 ? 0.2 + (ag - 34) * 0.14 + (o < 60 ? 0.2 : 0) : ag >= 31 && o < 45 ? 0.3 : 0;
    if (ag >= 34 && ag < 40 && p.club && G.clubs[p.club] && o >= (G.clubs[p.club].str || 60)) pr *= 0.55; // wer noch gut genug ist, hängt noch ein Jahr dran
    if (rnd() < pr) { retired.push(p); }
  }
  for (const p of retired) {
    if (typeof farewell === 'function') { try { farewell(p); } catch (e) { console.error(e); } }
    if (my && p.club === my.id) news('karriere', `${p.fn} ${p.ln} (${age(p, s)}) beendet seine Karriere.`);
    if (p.club && G.clubs[p.club]) G.clubs[p.club].players = G.clubs[p.club].players.filter(x => x !== p.id);
    G.free = G.free.filter(x => x !== p.id);
    delete G.players[p.id];
  }
  if (typeof tiefeNewSeason === 'function') { try { tiefeNewSeason(); } catch (e) { console.error(e); } }
  if (G.v3) applyPending();
  auJuliNach();
  // Vereinslose ohne neuen Klub nach einer Saison: Karriereende
  G.free = G.free.filter(id => { const p = G.players[id]; if (!p) return false; if (p.freeSince != null && p.freeSince < s - 1) { if (p.um && age(p, s) >= 31 && typeof farewell === 'function') { try { farewell(p); } catch (e) { console.error(e); } } delete G.players[id]; return false; } return true; });
  for (const cid in G.clubs) {
    const c = G.clubs[cid];
    const sq = c.players.map(i => G.players[i]);
    const med = sq.map(ovr).sort((a, b) => b - a)[Math.min(15, sq.length - 1)] || 50;
    for (const p of sq) {
      if (p.ctr >= s) continue;
      if (c === my && G.v3 && (myRole() === 'sd' || myRole() === 'both')) { c.players = c.players.filter(x => x !== p.id); p.club = null; p.freeSince = s; p.tl = false; G.free.push(p.id); news('vertrag', `Der Vertrag von ${p.fn} ${p.ln} ist ausgelaufen. Er verlässt den Verein ablösefrei.`); continue; }
      const o = ovr(p), ag = age(p, s);
      const rank = sq.filter(q => q !== p && ovr(q) > o).length;
      const keep = (rank < 20 && ag <= 31) || (o >= med - 2 && ag <= 34) || (o >= med + 1 && ag <= 37) || (ag <= 21 && p.pot >= c.str - 3) || rnd() < 0.15;
      if (keep) { p.ctr = s + (ag <= 24 ? ri(2, 4) : ag <= 30 ? ri(1, 3) : 1); p.wage = wageFor(p, c); if (c === my) news('vertrag', `${p.fn} ${p.ln} hat seinen Vertrag bis ${p.ctr} verlängert.`); }
      else { c.players = c.players.filter(x => x !== p.id); p.club = null; p.freeSince = s; G.free.push(p.id); if (c === my) news('vertrag', `Der Vertrag von ${p.fn} ${p.ln} ist ausgelaufen. Er verlässt den Verein.`); }
    }
    // zu große Kader verkleinern
    while (c.players.length > 27) { const worst = c.players.map(i => G.players[i]).sort((a, b) => (ovr(a) + Math.max(0, a.pot - ovr(a)) * 0.5 - Math.max(0, age(a, s) - 30) * 2) - (ovr(b) + Math.max(0, b.pot - ovr(b)) * 0.5 - Math.max(0, age(b, s) - 30) * 2))[0]; c.players = c.players.filter(x => x !== worst.id); worst.club = null; worst.freeSince = s; G.free.push(worst.id); }
    fillSquad(c, false);
    // neue Spieler im eigenen Verein melden
  }
  if (typeof feSaison === 'function') { try { feSaison('h'); } catch (e) { console.error(e); } }
  try { zsNachSaison(); } catch (e) { console.error(e); }
  try { edAktiv('h'); edSaison(); } catch (e) { console.error(e); }
  anchorWorld();
  if (G.v3 && typeof geldSeason === 'function') { try { geldSeason(); } catch (e) { console.error(e); } }
  if (G.v3) econSeason();
  try { if (G.v3) notSaison(); menSaison(); } catch (e) { console.error(e); }
  if (typeof persSeason === 'function') { try { persSeason(); } catch (e) { console.error(e); } }
  if (G.v3 && typeof vbSeason === 'function') { try { vbSeason(); } catch (e) { console.error(e); } }
  if (G.v4) { linkII(); youthSeason(); if (typeof jwSaison === 'function') { try { jwSaison(); } catch (e) { console.error(e); } } for (const id in G.clubs) { const c = G.clubs[id]; if (c.ii2 && c !== my) iiShuffle(c); } }
  if (G.free.length > 400) { G.free.sort((a, b) => ovr(G.players[a]) - ovr(G.players[b])); const drop = G.free.splice(0, G.free.length - 400); drop.forEach(id => delete G.players[id]); }
  G.manager.years++;
  scheduleSeason();
  if (typeof cupsNewSeason === 'function') { try { cupsNewSeason(); } catch (e) { console.error(e); } }
  if (typeof storageGuard === 'function') { try { storageGuard(); } catch (e) { console.error(e); } }
  if (typeof allNumbers === 'function') allNumbers();
  if (typeof natSeason === 'function') { try { ntState(); G.nt.sy = G.season; natSeason(); } catch (e) { console.error(e); } }
  if (typeof vitaStand === 'function') { vitaStand(); vitaMonat(); }
  try { imKurs(); imRegenJahr(); } catch (e) { console.error(e); }
  if (typeof abTag === 'function') abTag(true);
  news('saison', `Die Saison ${s}/${String(s + 1).slice(2)} beginnt. Die Vorbereitung läuft!`);
  out.newSeason = true;
}

// Damit die Welt auf Dauer nicht stärker oder schwächer wird: Durchschnitt der Stammspieler bleibt beim Startwert
function topMean() {
  let s = 0, n = 0;
  for (const id in G.clubs) { const c = G.clubs[id]; if (!c.league) continue; const o = c.players.map(i => ovr(G.players[i])).sort((a, b) => b - a).slice(0, 11); o.forEach(x => { s += x - c.str; n++; }); }
  return n ? s / n : 0;
}
// Stärke je Liga (Mittel der besten Elf aller Vereine) – damit das Gefüge der Ligen über Jahrzehnte gleich bleibt
function leagueMeans() {
  const m = {};
  for (const id in G.clubs) { const c = G.clubs[id]; if (!c.league || c.par) continue; const o = c.players.map(i => G.players[i]).filter(Boolean).map(ovr).sort((a, b) => b - a).slice(0, 11); if (o.length < 11) continue; const x = m[c.league] = m[c.league] || [0, 0]; x[0] += o.reduce((s, v) => s + v, 0) / 11; x[1]++; }
  const r = {}; for (const k in m) r[k] = Math.round(m[k][0] / m[k][1] * 100) / 100; return r;
}
function anchorLeagues() {
  const now = leagueMeans(); if (!G.anchL) { G.anchL = now; return; }
  const sh = {}; for (const k in now) { if (G.anchL[k] == null) { G.anchL[k] = now[k]; continue; } const d = now[k] - G.anchL[k]; if (Math.abs(d) >= 0.1) sh[k] = -d; }
  if (!Object.keys(sh).length) return;
  for (const id in G.clubs) { const c = G.clubs[id]; const s = c.league && sh[c.league]; if (!s) continue;
    for (const pid of c.players) { const p = G.players[pid]; if (!p) continue; for (let i = 0; i < p.a.length; i++) if (p.pos === 'TW' || !GK_ATTR.has(ATTR[i][0])) p.a[i] = r1(clamp(p.a[i] + s, 1, 99)); p.pot = Math.round(clamp(p.pot + s, 1, 99)); } }
}
function anchorWorld() {
  try { anchorLeagues(); } catch (e) { console.error(e); }
  if (G.anchor == null || G.anchL) return; // die Liga-Anker ersetzen den alten, relativen Anker
  const d = topMean() - G.anchor; if (Math.abs(d) < 0.2) return;
  const sh = -d * 0.8;
  for (const id in G.players) { const p = G.players[id]; for (let i = 0; i < p.a.length; i++) if (p.pos === 'TW' || !GK_ATTR.has(ATTR[i][0])) p.a[i] = r1(clamp(p.a[i] + sh, 1, 99)); p.pot = Math.round(clamp(p.pot + sh, 1, 99)); }
}

// ---------- Hilfen für die Oberfläche ----------
function money(v) { const a = Math.abs(v); const s = v < 0 ? '−' : ''; if (a >= 1e6) return s + (a / 1e6).toLocaleString('de-DE', { maximumFractionDigits: a >= 1e8 ? 0 : 1 }) + ' Mio. €'; if (a >= 1e3) return s + Math.round(a / 1e3).toLocaleString('de-DE') + ' Tsd. €'; return s + a + ' €'; }
function potRange(p) { const o = ovr(p); const spread = 4 + Math.round((100 - (p.cha || 50)) / 25); const lo = Math.max(o, p.pot - spread - ri(0, 2)), hi = Math.min(99, p.pot + spread); return [lo, hi]; }

// Kaderlisten prüfen: verlorene Spieler wieder ihrem Verein zuordnen (Fehler bis Version 1.99.31)
function heileKader() {
  const da = {}; let kaputt = false; for (const id in G.clubs) { const c = G.clubs[id]; for (const k of ['players', 'u19', 'u17']) if (c[k]) { const n = c.nt ? c[k] : c[k].filter((i, q, A) => { const p = G.players[i]; return p && (p.club === id || p.club == null || !G.clubs[p.club]) && A.indexOf(i) === q; }); if (n.length !== c[k].length) { kaputt = true; c[k] = n; } n.forEach(i => { da[i] = 1; }); } }
  if (!kaputt) return; for (const id in G.players) { const p = G.players[id]; const c = p.club && G.clubs[p.club]; if (!c || da[id]) continue; if (p.yt) { if (c[p.yt]) c[p.yt].push(p.id); } else c.players.push(p.id); }
}
function setWorld(g) {
  G = g; RS = g.rs || 1; edAnwenden();
  heileKader();
  if (!G.r10) { // alte Noten (1 = beste, 6 = schlechteste) auf 1–10 umrechnen
    const conv = (rt, rn) => Math.round((11.6 * rn - 1.6 * rt) * 10) / 10;
    for (const id in G.players) { const p = G.players[id]; p.st.rt = conv(p.st.rt, p.st.rn); p.hist.forEach(h => h.rt = conv(h.rt, h.rn)); }
    if (G.last && G.last.ratings) for (const k in G.last.ratings) G.last.ratings[k] = NOTE(11.6 - 1.6 * G.last.ratings[k]);
    G.r10 = true;
  }
  if (!G.v2) { // Etappe 2: Anstoßzeiten und Taktiken nachrüsten
    for (const lid in G.leagues) { const L = G.leagues[lid]; L.rounds.forEach((r, i) => { r.m.forEach(m => { if (m.length < 6) { m[4] = 0; m[5] = 930; } }); slotRound(lid, r, i === L.rounds.length - 1); }); }
    for (const id in G.clubs) ensureTactic(G.clubs[id]);
    G.v2 = true;
  }
  if (!G.v3) econInit(true);
  if (!G.v4) youthInit();
  if (!G.v5 && typeof cupsMigrate === 'function') cupsMigrate();
  if (typeof vitaStand === 'function' && !G.v6) { vitaStand(); G.v6 = true; }
  if (typeof feNachtrag === 'function' && G.fe) feNachtrag();
  if (typeof feInit === 'function' && !G.fe) { feInit(); for (const k in G.pools) G.pools[k] = []; G.europeReserve = []; feFrost('h'); feFrost('j'); }
}
const ENGINE = { setWorld, newWorld, advanceDay, table, scorers, nextMatchOf, ovr, ovrAt, age, marketValue, money, fmtDate, ymd, wday, dayOf, myClub, myRole, potRange };
if (typeof module !== 'undefined') module.exports = { ENGINE, setG: g => { G = g; RS = g.rs; }, getG: () => G };
