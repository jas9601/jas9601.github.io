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

function newPlayer(club, pos, target, ageWanted) {
  const nat = wpick(natMix(club));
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
  const ag = ageWanted || ri(18, 34);
  let pot = target;
  if (ag <= 23) pot = target + Math.max(0, (24 - ag) * 2.3 + gauss(0, 4));
  else if (ag <= 26) pot = target + Math.max(0, gauss(1.5, 2));
  if (ag <= 21 && rnd() < 0.025) pot += ri(8, 16); // Rohdiamant
  const season = G.season;
  Object.assign(p, {
    id: G.nextId++, fn: pick(nm.f), ln: pick(nm.l).replace(/_/g, ' '), nat, born: season - ag, pos, ft: rnd() < (pos === 'LV' || pos === 'LA' ? 0.75 : 0.22) ? 'L' : 'R',
    pot: Math.round(clamp(pot, target, 99)), cha: Math.round(clamp(gauss(58, 15), 10, 99)), amb: Math.round(clamp(gauss(58, 15), 10, 99)),
    loy: Math.round(clamp(gauss(55, 15), 10, 99)), inj: Math.round(clamp(gauss(45, 15), 5, 95)),
    club: club ? club.id : null, ctr: season + ri(1, 4), form: 50, fit: 100, injD: 0, injT: '', sus: 0, yel: 0,
    st: newStats(), hist: [],
  });
  p.wage = wageFor(p, club);
  G.players[p.id] = p;
  return p;
}
const newStats = () => ({ ap: 0, mn: 0, g: 0, as: 0, rt: 0, rn: 0, y: 0, r: 0 });

function marketValue(p) {
  const o = ovr(p), ag = age(p, G.season);
  let v = 80e6 * Math.exp(0.17 * (o - 85));
  const af = ag <= 21 ? 1.15 : ag <= 27 ? 1 : ag === 28 ? 0.9 : ag === 29 ? 0.8 : ag === 30 ? 0.65 : ag === 31 ? 0.5 : ag === 32 ? 0.38 : ag === 33 ? 0.28 : 0.18;
  v *= af;
  if (ag <= 23) v *= 1 + Math.max(0, p.pot - o) * 0.035;
  const ctrLeft = p.ctr - G.season;
  if (ctrLeft <= 0) v *= 0.55;
  if (v < 25e3) return Math.max(5e3, Math.round(v / 5e3) * 5e3);
  const mag = v >= 1e7 ? 1e6 : v >= 1e6 ? 1e5 : 25e3;
  return Math.round(v / mag) * mag;
}
function wageFor(p, club) {
  const tier = club && club.tier ? club.tier : 2;
  const min = [0, 300e3, 150e3, 60e3, 15e3][Math.min(tier, 4)] || 100e3;
  let w = Math.max(min, marketValue(p) * 0.12);
  if (club && club.land !== 'DE' && tier === 1) w *= 1.25;
  return Math.round(w / 5e3) * 5e3;
}

function addClub(def, league, extra) {
  const [name, short, c1, c2, str, flag] = def;
  const id = 'c' + (G.nextClub++);
  const lg = league ? LEAGUES.find(l => l.id === league) : null;
  const land = extra && extra.land ? extra.land : lg ? lg.land : 'DE';
  const c = {
    id, name, short, c1, c2, str, land, league, tier: lg ? lg.tier : 0, ii: flag === 'II', region: (extra && extra.region) || REGION_OF[name] || (lg && lg.region) || null,
    players: [], money: Math.round(1e6 * Math.exp((str - 50) * 0.105) / 1e5) * 1e5, mor: 60, tac: 40,
    nation: extra && extra.nation || null,
  };
  G.clubs[id] = c;
  fillSquad(c, true);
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
  for (const lg of LEAGUES.filter(l => !l.kompass)) {
    G.leagues[lg.id] = { id: lg.id, teams: [], rounds: [] };
    for (const def of CLUBS[lg.id]) G.leagues[lg.id].teams.push(addClub(def, lg.id).id);
  }
  // Pools bleiben vorerst nur Daten (Spieler werden erst beim Aufstieg erzeugt)
  for (const k in POOLS) G.pools[k] = POOLS[k].map(d => d.slice());
  for (const d of EUROPE) G.europe.push(addClub(d.slice(0, 5), null, { land: d[5], nation: d[5] }).id);
  G.europeReserve = EUROPE_RESERVE.map(d => d.slice());
  G.base = { RKN: 51, RKO: 51, RKW: 51, RKS: 51 }; for (const lg of LEAGUES.filter(l => !l.kompass)) G.base[lg.id] = CLUBS[lg.id].reduce((s, d) => s + d[4], 0) / CLUBS[lg.id].length;
  scheduleSeason();
  G.anchor = topMean(); G.r10 = true;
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
function scheduleSeason() {
  const y = G.season;
  for (const lg of LEAGUES.filter(l => G.leagues[l.id])) {
    const L = G.leagues[lg.id];
    const rr = roundRobin(L.teams);
    let s = satOnOrAfter(dayOf(y, lg.start[0], lg.start[1]));
    const e = dayOf(y + 1, lg.end[0], lg.end[1]);
    const breaks = new Set(lg.tier <= 2 || lg.land !== 'DE' ? intlBreaks(y) : []);
    let wb = null; if (lg.winter) wb = [dayOf(y, lg.winter[0][0], lg.winter[0][1]), dayOf(y + 1, lg.winter[1][0], lg.winter[1][1])];
    const sats = [];
    for (let d = s; d <= e; d += 7) { if (breaks.has(d)) continue; if (wb && d > wb[0] && d < wb[1]) continue; sats.push(d); }
    let days;
    if (sats.length >= rr.length) {
      // gleichmäßig verteilen, letzter Spieltag am Saisonende
      days = []; const extra = sats.length - rr.length; const skip = new Set();
      for (let i = 0; i < extra; i++) skip.add(Math.round((i + 1) * sats.length / (extra + 1)) - 1);
      for (let i = 0; i < sats.length; i++) if (!skip.has(i)) days.push(sats[i]);
      days = days.slice(0, rr.length); days[days.length - 1] = sats[sats.length - 1];
    } else {
      const need = rr.length - sats.length; days = sats.slice(); const ins = [];
      for (let i = 0; i < need; i++) { const idx = Math.round((i + 1) * sats.length / (need + 1)); ins.push(sats[Math.min(idx, sats.length - 1)] - 3); }
      days = days.concat(ins).sort((a, b) => a - b);
    }
    L.rounds = rr.map((m, i) => ({ d: days[i], m: m.map(([h, a]) => [h, a, null, null]) }));
  }
}

// ---------- Aufstellung & Stärke ----------
const SLOTS = ['TW', 'LV', 'IV', 'IV', 'RV', 'ZDM', 'ZDM', 'LA', 'ZOM', 'RA', 'ST'];
const avail = p => p.injD <= 0 && p.sus <= 0;
function eff(p, pos) { return ovrAt(p, pos) * (0.86 + 0.14 * p.fit / 100) * (0.97 + 0.06 * p.form / 100); }
function pickXI(c) {
  const pool = c.players.map(id => G.players[id]).filter(avail);
  const used = new Set(), xi = [];
  const order = [0, 8, 10, 2, 3, 5, 6, 1, 4, 7, 9];
  const res = new Array(11);
  for (const si of order) {
    const pos = SLOTS[si]; let best = null, bv = -1;
    for (const p of pool) if (!used.has(p.id)) { const v = eff(p, pos) - (p.pos === pos ? 0 : 1.5); if (v > bv) { bv = v; best = p; } }
    if (best) { used.add(best.id); res[si] = best; }
  }
  for (let i = 0; i < 11; i++) if (res[i]) xi.push({ p: res[i], pos: SLOTS[i] });
  const bench = pool.filter(p => !used.has(p.id)).sort((a, b) => ovr(b) - ovr(a)).slice(0, 9);
  return { xi, bench };
}
function teamStr(lu, c) {
  const g = { def: [], mid: [], att: [] };
  for (const { p, pos } of lu.xi) {
    const v = eff(p, pos);
    if (pos === 'TW') { g.def.push(v, v); }
    else if (pos === 'IV' || pos === 'LV' || pos === 'RV') g.def.push(v);
    else if (pos === 'ZDM' || pos === 'ZM') g.mid.push(v);
    else g.att.push(v);
  }
  const m = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 40;
  const miss = 11 - lu.xi.length;
  const k = 1 + (c.tac - 50) * 0.0006 + (c.mor - 50) * 0.0008;
  return { def: m(g.def) * k - miss * 4, mid: m(g.mid) * k - miss * 4, att: m(g.att) * k - miss * 4 };
}

// ---------- Spiel ----------
// Bewertung von 1 bis 10 (10 = Weltklasse-Leistung, 6,5 = ordentlich)
const NOTE = x => Math.round(clamp(x, 1, 10) * 10) / 10;
function playMatch(hId, aId, neutral) {
  const H = G.clubs[hId], A = G.clubs[aId];
  const lh = pickXI(H), la = pickXI(A);
  const sh = teamStr(lh, H), sa = teamStr(la, A);
  const adv = neutral ? 0 : 1;
  const lamH = (1.3 + 0.16 * adv) * Math.exp(((sh.att * 0.55 + sh.mid * 0.45) - (sa.def * 0.6 + sa.mid * 0.4)) * 0.043);
  const lamA = (1.3 - 0.1 * adv) * Math.exp(((sa.att * 0.55 + sa.mid * 0.45) - (sh.def * 0.6 + sh.mid * 0.4)) * 0.043);
  const hg = poisson(lamH), ag = poisson(lamA);
  const ev = [];
  const side = (lu, club, goals, conc, isHome) => {
    const mins = {}; lu.xi.forEach(x => mins[x.p.id] = 90);
    // Wechsel
    const subs = []; const nsub = ri(2, 5);
    const cand = lu.xi.filter(x => x.pos !== 'TW');
    for (let i = 0; i < nsub && lu.bench.length; i++) {
      const out = pick(cand.filter(x => mins[x.p.id] === 90)); if (!out) break;
      const inn = lu.bench.find(b => !(b.id in mins) && (b.pos === out.pos || rnd() < 0.3) && b.pos !== 'TW'); if (!inn) continue;
      const m = ri(55, 88); mins[out.p.id] = m; mins[inn.id] = 90 - m; subs.push({ out: out.p.id, inn: inn.id, m });
      ev.push({ m, t: 'sub', side: isHome ? 0 : 1, out: out.p.id, inn: inn.id });
    }
    const onPitch = id => mins[id] > 0;
    const players = Object.keys(mins).map(id => G.players[id]);
    const posOf = {}; lu.xi.forEach(x => posOf[x.p.id] = x.pos); subs.forEach(s => posOf[s.inn] = posOf[s.out]);
    const gw = { ST: 4, LA: 3, RA: 3, ZOM: 3, ZM: 1.5, ZDM: 0.7, LV: 0.5, RV: 0.5, IV: 0.6, TW: 0 };
    const aw = { ZOM: 4, LA: 3.5, RA: 3.5, ZM: 2.5, ST: 2, LV: 1.8, RV: 1.8, ZDM: 1.2, IV: 0.4, TW: 0.05 };
    const goalsBy = {}, assBy = {};
    for (let i = 0; i < goals; i++) {
      const m = ri(1, 90);
      const w = {}; players.forEach(p => { if (onPitch(p.id)) w[p.id] = gw[posOf[p.id]] * Math.pow(p.a[AI.abs] / 60, 1.5) * mins[p.id] / 90 + 0.001; });
      const sc = +wpick(w); goalsBy[sc] = (goalsBy[sc] || 0) + 1;
      let as = null;
      if (rnd() < 0.74) { const w2 = {}; players.forEach(p => { if (p.id !== sc && onPitch(p.id)) w2[p.id] = aw[posOf[p.id]] * Math.pow(p.a[AI.kpa] / 60, 2) * mins[p.id] / 90 + 0.001; }); as = +wpick(w2); assBy[as] = (assBy[as] || 0) + 1; }
      ev.push({ m, t: 'goal', side: isHome ? 0 : 1, p: sc, as, pen: rnd() < 0.09 });
    }
    // Karten
    const ny = poisson(1.8);
    for (let i = 0; i < ny; i++) { const p = pick(players); ev.push({ m: ri(5, 90), t: 'yel', side: isHome ? 0 : 1, p: p.id }); }
    if (rnd() < 0.05) { const p = pick(players.filter(q => posOf[q.id] !== 'TW')) || pick(players); ev.push({ m: ri(20, 89), t: 'red', side: isHome ? 0 : 1, p: p.id }); }
    // Verletzungen
    players.forEach(p => { if (rnd() < 0.006 * (0.5 + p.inj / 60) * mins[p.id] / 90) ev.push({ m: ri(5, 89), t: 'inj', side: isHome ? 0 : 1, p: p.id }); });
    return { mins, posOf, goalsBy, assBy, goals, conc };
  };
  const RH = side(lh, H, hg, ag, true), RA = side(la, A, ag, hg, false);
  ev.sort((a, b) => a.m - b.m);
  const ratings = {};
  const rate = (R, club, win) => {
    for (const id in R.mins) {
      if (R.mins[id] < 15) continue;
      const p = G.players[id]; const pos = R.posOf[id];
      let n = 6.4 + (win > 0 ? 0.4 : win < 0 ? -0.35 : 0) + gauss(0, 0.6);
      n += (R.goalsBy[id] || 0) * 0.9 + (R.assBy[id] || 0) * 0.5;
      if ((pos === 'TW' || pos === 'IV' || pos === 'LV' || pos === 'RV')) n -= (R.conc - 1.2) * 0.35;
      n += (ovrAt(p, pos) - club.str) * 0.035;
      ratings[id] = NOTE(n);
    }
  };
  rate(RH, H, Math.sign(hg - ag)); rate(RA, A, Math.sign(ag - hg));
  return { h: hId, a: aId, hg, ag, ev, RH, RA, ratings };
}

function applyMatch(res, counts) {
  const both = [[res.RH, res.h], [res.RA, res.a]];
  for (const [R, cid] of both) {
    for (const id in R.mins) {
      const p = G.players[id], m = R.mins[id]; if (!m) continue;
      p.fit = clamp(p.fit - 28 * m / 90 * (1.25 - p.a[AI.aus] / 200), 20, 100);
      if (counts) { p.st.ap++; p.st.mn += m; p.st.g += R.goalsBy[id] || 0; p.st.as += R.assBy[id] || 0; }
      const n = res.ratings[id]; if (n) { if (counts) { p.st.rt += n; p.st.rn++; } p.form = clamp(p.form + (n - 6.5) * 6, 5, 95); }
    }
  }
  for (const e of res.ev) {
    const p = G.players[e.p]; if (!p) continue;
    if (e.t === 'yel' && counts) { p.st.y++; p.yel++; if (p.yel % 5 === 0) p.sus = 1; }
    if (e.t === 'red') { if (counts) p.st.r++; p.sus = ri(1, 3); }
    if (e.t === 'inj') { const sev = rnd(); p.injD = sev < 0.55 ? ri(3, 10) : sev < 0.85 ? ri(11, 35) : ri(36, 150); p.injT = injName(p.injD); }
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
  const L = G.leagues[lid]; const T = {};
  L.teams.forEach(id => T[id] = { id, sp: 0, s: 0, u: 0, n: 0, tf: 0, tg: 0, pk: 0, form: [] });
  for (const r of L.rounds) {
    if (upTo != null && r.d > upTo) continue;
    for (const [h, a, hg, ag] of r.m) {
      if (hg == null || !T[h] || !T[a]) continue;
      const x = T[h], y = T[a];
      x.sp++; y.sp++; x.tf += hg; x.tg += ag; y.tf += ag; y.tg += hg;
      if (hg > ag) { x.s++; y.n++; x.pk += 3; x.form.push('S'); y.form.push('N'); }
      else if (hg < ag) { y.s++; x.n++; y.pk += 3; x.form.push('N'); y.form.push('S'); }
      else { x.u++; y.u++; x.pk++; y.pk++; x.form.push('U'); y.form.push('U'); }
    }
  }
  return Object.values(T).sort((a, b) => b.pk - a.pk || (b.tf - b.tg) - (a.tf - a.tg) || b.tf - a.tf || G.clubs[a.id].name.localeCompare(G.clubs[b.id].name));
}
function scorers(lid, n = 20) {
  const L = G.leagues[lid]; const out = [];
  for (const cid of L.teams) for (const id of G.clubs[cid].players) { const p = G.players[id]; if (p.st.g || p.st.as) out.push(p); }
  return out.sort((a, b) => b.st.g - a.st.g || b.st.as - a.st.as).slice(0, n);
}

// ---------- Tagesablauf ----------
function myClub() { return G.clubs[G.jobs[0].club]; }
function myRole() { return G.jobs[0].role; }
function news(t, txt, extra) { G.news.unshift(Object.assign({ d: G.day, t, txt, rd: false }, extra || {})); if (G.news.length > 120) G.news.length = 120; }

function nextMatchOf(cid, from) {
  const c = G.clubs[cid]; if (!c || !c.league) return null;
  const L = G.leagues[c.league];
  for (let i = 0; i < L.rounds.length; i++) { const r = L.rounds[i]; if (r.d < from) continue; for (const m of r.m) if ((m[0] === cid || m[1] === cid) && m[2] == null) return { r: i, d: r.d, m, lid: c.league }; }
  return null;
}

function advanceDay() {
  const out = { matches: [], mine: null, events: [] };
  const day = G.day;
  const [y, mo, dd] = ymd(day);
  // Training & Erholung
  const wd = wday(day);
  const my = myClub();
  for (const id in G.clubs) {
    const c = G.clubs[id];
    const unit = c === my ? G.plan[wd] : 'auto';
    const rec = { Regeneration: 16, Frei: 13, Taktik: 8, Standards: 8, Spielform: 6, Fitness: 4, Spiel: 10, auto: 11 }[unit] || 10;
    for (const pid of c.players) {
      const p = G.players[pid];
      p.fit = clamp(p.fit + rec * (0.7 + p.a[AI.aus] / 200), 0, 100);
      if (p.injD > 0) { p.injD--; if (p.injD === 0 && c === my) news('verletzung', `${p.fn} ${p.ln} ist wieder fit und steht zur Verfügung.`); }
      p.form += (50 - p.form) * 0.01;
    }
    if (c === my) {
      if (unit === 'Taktik') c.tac = clamp(c.tac + 1.2, 0, 100);
      else if (unit === 'Spielform') { c.tac = clamp(c.tac + 0.5, 0, 100); for (const pid of c.players) G.players[pid].form = clamp(G.players[pid].form + 0.6, 0, 100); }
      else if (unit === 'Standards') c.tac = clamp(c.tac + 0.4, 0, 100);
      else if (unit === 'Fitness') for (const pid of c.players) { const p = G.players[pid]; if (rnd() < 0.03) p.a[AI.aus] = r1(Math.min(99, p.a[AI.aus] + 0.2)); }
      c.tac = clamp(c.tac - 0.15, 0, 100);
    } else c.tac = clamp(c.tac + (55 - c.tac) * 0.02, 0, 100);
  }
  // Spiele des Tages
  for (const lid in G.leagues) {
    const L = G.leagues[lid];
    for (let ri_ = 0; ri_ < L.rounds.length; ri_++) {
      const r = L.rounds[ri_]; if (r.d !== day) continue;
      for (const m of r.m) {
        if (m[2] != null) continue;
        const res = playMatch(m[0], m[1]);
        m[2] = res.hg; m[3] = res.ag;
        // vor dem Anwenden: Sperren der Beteiligten um 1 Spiel reduzieren
        for (const cid of [m[0], m[1]]) for (const pid of G.clubs[cid].players) { const p = G.players[pid]; if (p.sus > 0 && !(pid in res.RH.mins) && !(pid in res.RA.mins)) p.sus--; }
        applyMatch(res, true);
        const mine = my && (m[0] === my.id || m[1] === my.id);
        if (mine) { res.lid = lid; res.round = ri_ + 1; out.mine = res; G.last = slimRes(res); }
        out.matches.push({ lid, round: ri_ + 1, h: m[0], a: m[1], hg: res.hg, ag: res.ag, ev: mine ? null : res.ev.filter(e => e.t === 'goal' || e.t === 'red') });
      }
    }
  }
  if (out.mine) afterMyMatch(out.mine);
  // Monatswechsel: Entwicklung
  G.day++;
  const [y2, m2, d2] = ymd(G.day);
  if (d2 === 1) { develop(); if (m2 === 4) youthIntake(); }
  if (m2 === 6 && d2 === 1) endSeason(out);
  if (m2 === 7 && d2 === 1) newSeason(out);
  G.rs = RS;
  return out;
}
function slimRes(r) { return { h: r.h, a: r.a, hg: r.hg, ag: r.ag, ev: r.ev, ratings: r.ratings, mh: r.RH.mins, ma: r.RA.mins, ph: r.RH.posOf, pa: r.RA.posOf, lid: r.lid, round: r.round, d: G.day }; }
function afterMyMatch(res) {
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
    if (c && c.league) { const poss = Math.max(1, monthsPlayed * 4 * 90); share = clamp(p.st.mn / poss, 0, 1); }
    else if (c) { const sorted = c.players.map(i => G.players[i]).sort((a, b) => ovr(b) - ovr(a)); share = sorted.indexOf(p) < 14 ? 0.75 : 0.3; }
    else share = 0.05;
    const avgN = p.st.rn ? p.st.rt / p.st.rn : 6.5;
    const perf = clamp((avgN - 6.5) * 0.2, -0.2, 0.35);
    let g;
    if (ag <= 29) {
      const rate = ag <= 19 ? 0.034 : ag <= 22 ? 0.03 : ag <= 25 ? 0.02 : ag <= 27 ? 0.011 : 0.004;
      const gap = Math.max(0, p.pot - o);
      g = gap * rate * (0.35 + 0.95 * share + perf) + gauss(0, 0.08);
      if (p.amb > 70) g *= 1.08;
      if (gap <= 0) g = Math.min(g, 0.02);
    } else {
      g = -(ag - 28) * 0.075 - (ag >= 33 ? 0.12 : 0) + gauss(0, 0.06) + perf * 0.2;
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
    const n = c.ii ? ri(1, 2) : ri(2, 4);
    const added = [];
    for (let i = 0; i < n; i++) {
      const pos = pick(['TW', 'IV', 'IV', 'LV', 'RV', 'ZDM', 'ZM', 'ZM', 'ZOM', 'LA', 'RA', 'ST', 'ST']);
      const target = clamp(c.str - 24 + gauss(0, 5), 25, 70);
      const p = newPlayer(c, pos, target, ri(16, 17));
      p.pot = Math.round(clamp(c.str + gauss(-7, 7) + (rnd() < 0.03 ? ri(8, 15) : 0), target + 5, 97));
      p.ctr = G.season + 3; p.wage = wageFor(p, c) * 0.3;
      c.players.push(p.id); added.push(p);
    }
    if (c === myClub()) news('jugend', `Der neue Jugendjahrgang ist da: ${added.map(p => `${p.fn} ${p.ln} (${p.pos})`).join(', ')}.`);
  }
}

// ---------- Saisonende (1. Juni) ----------
function finalTable(lid) { return table(lid).map(t => t.id); }
function playoff(a, b) { // Hin- und Rückspiel
  const r1 = playMatch(a, b), r2 = playMatch(b, a);
  const ga = r1.hg + r2.ag, gb = r1.ag + r2.hg;
  let win = ga > gb ? a : gb > ga ? b : (rnd() < 0.5 ? a : b);
  return { win, lose: win === a ? b : a, txt: `${G.clubs[a].name} – ${G.clubs[b].name} ${r1.hg}:${r1.ag} und ${r2.ag}:${r2.hg}` };
}
const eligibleUp = (cid, toTier) => !(G.clubs[cid].ii && toTier <= 2);

function endSeason(out) {
  const s = G.season; const moves = []; const T = {};
  for (const lid in G.leagues) T[lid] = finalTable(lid);
  // Historie festhalten
  const h = { s, leagues: {} };
  for (const lid in G.leagues) {
    const tb = table(lid);
    h.leagues[lid] = { t: tb.map(x => [G.clubs[x.id].name, x.pk, x.tf, x.tg, x.s, x.u, x.n]), top: scorers(lid, 5).map(p => [`${p.fn} ${p.ln}`, G.clubs[p.club].name, p.st.g]) };
  }
  G.history.unshift(h);
  // Älter als 5 Saisons: nur noch Eckdaten; älter als 20: weg
  G.history.forEach((x, i) => { if (i >= 5 && !x.lite) { for (const lid in x.leagues) { const L = x.leagues[lid]; x.leagues[lid] = { t: L.t.map(r => [r[0], r[1]]), top: L.top.slice(0, 1) }; } x.lite = true; } });
  G.history = G.history.filter(x => s - x.s < 20);

  const champ = id => G.clubs[T[id][0]].name;
  const my = myClub();
  const up = (cid, to) => moves.push({ cid, to });
  // 1./2. Bundesliga
  const bl1 = T.BL1, bl2 = T.BL2, bl3 = T.BL3;
  up(bl1[16], 'BL2'); up(bl1[17], 'BL2');
  const e2 = bl2.filter(c => eligibleUp(c, 1));
  up(e2[0], 'BL1'); up(e2[1], 'BL1');
  const po1 = playoff(bl1[15], e2[2]); if (po1.win !== bl1[15]) { up(e2[2], 'BL1'); up(bl1[15], 'BL2'); }
  news('liga', `Relegation Bundesliga: ${po1.txt}. ${G.clubs[po1.win].name} spielt nächste Saison in der Bundesliga.`);
  up(bl2[16], 'BL3'); up(bl2[17], 'BL3');
  const e3 = bl3.filter(c => eligibleUp(c, 2));
  up(e3[0], 'BL2'); up(e3[1], 'BL2');
  const po2 = playoff(bl2[15], e3[2]); if (po2.win !== bl2[15]) { up(e3[2], 'BL2'); up(bl2[15], 'BL3'); }
  news('liga', `Relegation 2. Bundesliga: ${po2.txt}. ${G.clubs[po2.win].name} spielt nächste Saison in der 2. Bundesliga.`);
  const kom = !!G.kompass; const reformNow = !kom && G.settings.kompass !== false && s === 2027;
  for (let i = 16; i < 20; i++) { const cid = bl3[i]; up(cid, kom ? 'RKN' : RL_OF[G.clubs[cid].region] || 'RLW'); }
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
  for (const lid of ['PL', 'LL', 'SA', 'L1']) { const n = lid === 'L1' ? 2 : 3; for (let i = 0; i < n; i++) leaving.push({ cid: T[lid][T[lid].length - 1 - i], pool: lid }); }
  // Bewegungen anwenden
  for (const mv of moves) { const c = G.clubs[mv.cid]; const L = G.leagues[c.league]; L.teams = L.teams.filter(x => x !== c.id); }
  for (const mv of moves) { const c = G.clubs[mv.cid]; c.league = mv.to; c.tier = LEAGUES.find(l => l.id === mv.to).tier; G.leagues[mv.to].teams.push(c.id); }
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
  for (const lv of leaving) {
    const c = G.clubs[lv.cid];
    if (c === my) news('wichtig', `${c.name} muss in die Oberliga und verlässt damit die Spielwelt. Für dich heißt das: neuer Verein gesucht!`);
    const L = G.leagues[c.league]; if (L) L.teams = L.teams.filter(x => x !== c.id);
    removeClub(c, lv.pool);
  }
  if (kom) {
    const all = KOMP.flatMap(lid => G.leagues[lid].teams);
    const keys = ['N', 'NO', 'W', 'SW', 'B']; let k = ri(0, 4); let guard = 0;
    while (all.length < 80 && guard++ < 200) { const reg = keys[k++ % 5]; if (!G.pools[reg].length) continue; const d = takeFromPool(reg); const c = addClub(d, 'RKN', { region: reg }); all.push(c.id); news('liga', `${c.name} steigt aus der Oberliga in die Regionalliga auf.`); }
    kompassAssign(all);
  } else if (reformNow) {
    const all = Object.keys(RL_OF).flatMap(reg => G.leagues[RL_OF[reg]].teams);
    for (const reg in RL_OF) delete G.leagues[RL_OF[reg]];
    kompassAssign(all); G.kompass = true;
    news('wichtig', `Die Regionalliga-Reform ist da! Ab sofort spielen 80 Teams in vier Staffeln (Nord, Ost, West, Süd), eingeteilt nach den kürzesten Wegen. Alle vier Meister steigen direkt auf.`);
  } else {
    for (const reg in RL_OF) {
      const L = G.leagues[RL_OF[reg]];
      while (L.teams.length < 18 && G.pools[reg].length) { const d = takeFromPool(reg); const c = addClub(d, RL_OF[reg], { region: reg }); L.teams.push(c.id); news('liga', `${c.name} rückt in die ${LEAGUES.find(l => l.id === RL_OF[reg]).name} auf.`); }
    }
  }
  if (my && G.clubs[my.id] && my.tier === 4 && (kom || reformNow)) news('liga', `${my.name} spielt nächste Saison in der ${LEAGUES.find(l => l.id === my.league).name}.`);
  for (const lid of ['PL', 'LL', 'SA', 'L1']) {
    const L = G.leagues[lid]; const size = CLUBS[lid].length;
    while (L.teams.length < size && G.pools[lid].length) { const d = takeFromPool(lid); L.teams.push(addClub(d, lid).id); }
  }
  // Europa-Vereine rotieren
  for (let i = 0; i < 3 && G.europeReserve.length; i++) {
    const outId = pick(G.europe); const c = G.clubs[outId]; G.europe = G.europe.filter(x => x !== outId);
    G.europeReserve.push([c.name, c.short, c.c1, c.c2, c.str, c.nation]); removeClub(c, null);
    const j = ri(0, G.europeReserve.length - 2); const d = G.europeReserve.splice(j, 1)[0];
    G.europe.push(addClub(d.slice(0, 5), null, { land: d[5], nation: d[5] }).id);
  }
  // Vereinsstärke langsam an die Liga angleichen
  for (const id in G.clubs) { const c = G.clubs[id]; if (!c.league) continue; const b = G.base[c.league] || (c.tier === 4 ? 51 : 60); c.str = Math.round(clamp(c.str + (b - c.str) * 0.12 + gauss(0, 0.8), 40, 90)); }
  news('saison', `Saison ${s}/${String(s + 1).slice(2)} beendet. Meister: ${champ('BL1')} (Bundesliga), ${champ('PL')} (England), ${champ('LL')} (Spanien), ${champ('SA')} (Italien), ${champ('L1')} (Frankreich).`);
  out.seasonEnd = true;
}
const KOMP = ['RKN', 'RKO', 'RKW', 'RKS'];
function coordOf(c) { return COORD[c.name] || REGION_CENTER[c.region] || [51, 10]; }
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
  const P = G.pools[k]; P.sort((a, b) => b[4] - a[4]);
  const ok = P.map((d, i) => i).filter(i => P[i][6] !== G.season); // wer gerade abgestiegen ist, kommt nicht sofort zurück
  const cand = ok.length ? ok : P.map((d, i) => i);
  const i = cand[Math.floor(rnd() * Math.min(4, cand.length))];
  return P.splice(i, 1)[0].slice(0, 6);
}
function removeClub(c, pool) {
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
  // Statistiken archivieren (nur 5 Saisons), Verträge, Karriereende
  for (const id in G.players) {
    const p = G.players[id];
    if (p.st.ap || p.st.mn) p.hist.unshift({ s: s - 1, c: p.club && G.clubs[p.club] ? G.clubs[p.club].short : '–', ...p.st });
    if (p.hist.length > 5) p.hist.length = 5;
    p.st = newStats(); p.yel = 0; p.sus = 0;
  }
  const retired = [];
  for (const id in G.players) {
    const p = G.players[id]; const ag = age(p, s); const o = ovr(p);
    const pr = ag >= 39 ? 1 : ag >= 34 ? 0.25 + (ag - 34) * 0.15 + (o < 60 ? 0.2 : 0) : ag >= 31 && o < 45 ? 0.3 : 0;
    if (rnd() < pr) { retired.push(p); }
  }
  for (const p of retired) {
    if (my && p.club === my.id) news('karriere', `${p.fn} ${p.ln} (${age(p, s)}) beendet seine Karriere.`);
    if (p.club && G.clubs[p.club]) G.clubs[p.club].players = G.clubs[p.club].players.filter(x => x !== p.id);
    G.free = G.free.filter(x => x !== p.id);
    delete G.players[p.id];
  }
  // Vereinslose ohne neuen Klub nach einer Saison: Karriereende
  G.free = G.free.filter(id => { const p = G.players[id]; if (!p) return false; if (p.freeSince != null && p.freeSince < s - 1) { delete G.players[id]; return false; } return true; });
  for (const cid in G.clubs) {
    const c = G.clubs[cid];
    const sq = c.players.map(i => G.players[i]);
    const med = sq.map(ovr).sort((a, b) => b - a)[Math.min(15, sq.length - 1)] || 50;
    for (const p of sq) {
      if (p.ctr >= s) continue;
      const o = ovr(p), ag = age(p, s);
      const keep = (o >= med - 2 && ag <= 32) || (ag <= 21 && p.pot >= c.str - 3) || rnd() < 0.15;
      if (keep) { p.ctr = s + (ag <= 24 ? ri(2, 4) : ag <= 30 ? ri(1, 3) : 1); p.wage = wageFor(p, c); if (c === my) news('vertrag', `${p.fn} ${p.ln} hat seinen Vertrag bis ${p.ctr} verlängert.`); }
      else { c.players = c.players.filter(x => x !== p.id); p.club = null; p.freeSince = s; G.free.push(p.id); if (c === my) news('vertrag', `Der Vertrag von ${p.fn} ${p.ln} ist ausgelaufen. Er verlässt den Verein.`); }
    }
    // zu große Kader verkleinern
    while (c.players.length > 27) { const worst = c.players.map(i => G.players[i]).sort((a, b) => (ovr(a) + Math.max(0, a.pot - ovr(a)) * 0.5 - Math.max(0, age(a, s) - 30) * 2) - (ovr(b) + Math.max(0, b.pot - ovr(b)) * 0.5 - Math.max(0, age(b, s) - 30) * 2))[0]; c.players = c.players.filter(x => x !== worst.id); worst.club = null; worst.freeSince = s; G.free.push(worst.id); }
    fillSquad(c, false);
    // neue Spieler im eigenen Verein melden
  }
  anchorWorld();
  if (G.free.length > 400) { G.free.sort((a, b) => ovr(G.players[a]) - ovr(G.players[b])); const drop = G.free.splice(0, G.free.length - 400); drop.forEach(id => delete G.players[id]); }
  G.manager.years++;
  scheduleSeason();
  news('saison', `Die Saison ${s}/${String(s + 1).slice(2)} beginnt. Die Vorbereitung läuft!`);
  out.newSeason = true;
}

// Damit die Welt auf Dauer nicht stärker oder schwächer wird: Durchschnitt der Stammspieler bleibt beim Startwert
function topMean() {
  let s = 0, n = 0;
  for (const id in G.clubs) { const c = G.clubs[id]; if (!c.league) continue; const o = c.players.map(i => ovr(G.players[i])).sort((a, b) => b - a).slice(0, 11); o.forEach(x => { s += x - c.str; n++; }); }
  return n ? s / n : 0;
}
function anchorWorld() {
  if (G.anchor == null) return;
  const d = topMean() - G.anchor; if (Math.abs(d) < 0.2) return;
  const sh = -d * 0.8;
  for (const id in G.players) { const p = G.players[id]; for (let i = 0; i < p.a.length; i++) if (p.pos === 'TW' || !GK_ATTR.has(ATTR[i][0])) p.a[i] = r1(clamp(p.a[i] + sh, 1, 99)); p.pot = Math.round(clamp(p.pot + sh, 1, 99)); }
}

// ---------- Hilfen für die Oberfläche ----------
function money(v) { const a = Math.abs(v); const s = v < 0 ? '−' : ''; if (a >= 1e6) return s + (a / 1e6).toLocaleString('de-DE', { maximumFractionDigits: a >= 1e8 ? 0 : 1 }) + ' Mio. €'; if (a >= 1e3) return s + Math.round(a / 1e3).toLocaleString('de-DE') + ' Tsd. €'; return s + a + ' €'; }
function potRange(p) { const o = ovr(p); const spread = 4 + Math.round((100 - (p.cha || 50)) / 25); const lo = Math.max(o, p.pot - spread - ri(0, 2)), hi = Math.min(99, p.pot + spread); return [lo, hi]; }

function setWorld(g) {
  G = g; RS = g.rs || 1;
  if (!G.r10) { // alte Noten (1 = beste, 6 = schlechteste) auf 1–10 umrechnen
    const conv = (rt, rn) => Math.round((11.6 * rn - 1.6 * rt) * 10) / 10;
    for (const id in G.players) { const p = G.players[id]; p.st.rt = conv(p.st.rt, p.st.rn); p.hist.forEach(h => h.rt = conv(h.rt, h.rn)); }
    if (G.last && G.last.ratings) for (const k in G.last.ratings) G.last.ratings[k] = NOTE(11.6 - 1.6 * G.last.ratings[k]);
    G.r10 = true;
  }
}
const ENGINE = { setWorld, newWorld, advanceDay, table, scorers, playMatch, nextMatchOf, ovr, ovrAt, age, marketValue, money, fmtDate, ymd, wday, dayOf, myClub, myRole, potRange };
if (typeof module !== 'undefined') module.exports = { ENGINE, setG: g => { G = g; RS = g.rs; }, getG: () => G };
