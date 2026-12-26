// Kabinenpredigt – Karriere im Ausland: Jede der über hundert fernen Ligen kann voll gespielt werden. Die eigene Liga „erwacht“
// mit echten Kadern, Spielplan, Pokal, Play-offs und Startplätzen für die Kontinentalpokale. Alle anderen laufen weiter aus der Formel.
'use strict';
// ---------- Formate ----------
/* b = Grunddurchgänge (jeder gegen jeden), g = Gruppen nach der Teilung, r = Durchgänge in den Gruppen, h = Punkte werden halbiert, po = Teilnehmer der Play-offs um den Titel */
const AU_F = {
  SC1: { b: 3, g: [6, 6], r: 1 }, CH1: { b: 3, g: [6, 6], r: 1 }, NI1: { b: 3, g: [6, 6], r: 1 }, DK1: { b: 2, g: [6, 6], r: 2 }, AT1: { b: 2, g: [6, 6], r: 2, h: 1 }, SK1: { b: 2, g: [6, 6], r: 2 }, WA1: { b: 2, g: [6, 6], r: 2 },
  CZ1: { b: 2, g: [6, 4, 6], r: 1 }, GR1: { b: 2, g: [4, 4, 6], r: 2 }, RS1: { b: 2, g: [8, 8], r: 1 }, RO1: { b: 2, g: [6, 10], r: 1, h: 1 }, CY1: { b: 2, g: [6, 8], r: 1 }, IL1: { b: 2, g: [6, 8], r: 1 }, BG1: { b: 2, g: [8, 8], r: 1 }, KR1: { b: 3, g: [6, 6], r: 1, j: 1 },
  CD1: { konf: 1, kn: ['Gruppe A', 'Gruppe B'], b: 2, po: 8, pn: 'Linafoot-Play-offs' }, JO1: { b: 2 }, KW1: { b: 2 }, BH1: { b: 2 }, HK1: { b: 2 }, SG1: { b: 3 }, JM1: { b: 3, po: 6, pn: 'JPL-Play-offs' }, OZ1: { b: 2, po: 8, leiter: 1, pn: 'OFC-Finalserie' }, US1: { konf: 1, po: 16, pn: 'MLS Cup' }, MX1: { po: 8, pn: 'Liguilla' }, AU1: { b: 2, po: 6, pn: 'A-League Finals' }, CA1: { po: 4, pn: 'CPL-Play-offs' }, CO1: { po: 8, pn: 'Play-offs der Liga BetPlay' }, AR1: { po: 16, pn: 'Play-offs der Liga Profesional' },
  CR1: { po: 4, pn: 'Play-offs' }, GT1: { po: 8, pn: 'Play-offs' }, HN1: { po: 4, pn: 'Play-offs' }, VE1: { po: 4, pn: 'Play-offs' }, IN1: { po: 6, pn: 'ISL-Play-offs' },
};
const AU_CDA = new Set('Saint-Éloi Lupopo;TP Mazembe;CS Manika;FC Blessing;AS Simba Kolwezi;Malole FC;Don Bosco;AS Saint-Luc;Butras;Sanga Balende;New Soger;Lubumbashi Sport;US Tanganyika'.split(';'));
const AU_OST = new Set('Inter Miami;Columbus Crew;FC Cincinnati;Philadelphia Union;New York City FC;Orlando City;Charlotte FC;Atlanta United;New York Red Bulls;Nashville SC;Chicago Fire;New England Revolution;Toronto FC;D.C. United;CF Montréal'.split(';'));
/* Zeitfenster: Kalenderjahr-Ligen und Winterpausen */
const AU_WJ = { ZM: [2, 7, 11, 28], OZ: [1, 22, 5, 8], SE: [4, 4, 11, 14], NO: [3, 28, 11, 28], FI: [4, 4, 11, 7], IS: [4, 6, 10, 25], IE: [2, 14, 11, 7], FO: [3, 8, 10, 25], EE: [3, 7, 11, 14], LV: [3, 7, 11, 14], LT: [3, 7, 11, 14], KZ: [3, 7, 11, 8], BY: [3, 14, 11, 28], GE: [2, 28, 12, 5], CN: [3, 7, 11, 14], CA: [4, 4, 10, 24], KR: [2, 28, 11, 28] };
const AU_KALT = new Set(['PL', 'CZ', 'SK', 'AT', 'DK', 'HU', 'RO', 'BG', 'RS', 'UA', 'RU', 'HR', 'SI', 'BA', 'MK', 'XK', 'ME', 'MD', 'CH', 'AM', 'AZ', 'LU']);
const AU_WARM = new Set([...Object.keys(FE_LIGA).map(x => x.slice(0, 2)), 'MX', 'AU', 'ZA', 'EG', 'MA', 'TN', 'DZ', 'NG', 'GH', 'SN', 'CI', 'CM', 'CR', 'HN', 'GT', 'IN', 'ID', 'TH', 'VN', 'MY', 'SA', 'QA', 'AE', 'IR', 'EN', 'SC', 'NI', 'WA', 'MT', 'GI', 'CY', 'IL']);
const auL = l => l.replace(/ \(.*\)$/, '');
for (const id in FEL) if (!FEL[id].ol) LEAGUES.push({ id, name: auL(FEL[id].n), short: auL(FEL[id].n), land: FEL[id].land, tier: FEL[id].tier, fe: true, start: [8, 8], end: [5, 23], winter: null });

// ---------- Geld: Kennzahlen aus Spielstärke und Wirtschaftskraft des Landes ----------
const AU_GELD = { TZ: 0.4, AO: 0.5, CD: 0.2, IQ: 0.8, JO: 0.35, KW: 0.9, BH: 0.5, OM: 0.45, SG: 0.8, HK: 0.7, ZM: 0.18, KE: 0.15, UG: 0.12, ML: 0.12, JM: 0.25, OZ: 0.5, EN: 1.4, ES: 0.95, IT: 1, FR: 0.9, NL: 0.85, BE: 0.85, PT: 0.75, TR: 1.3, SC: 0.8, AT: 0.75, CH: 0.9, DK: 0.8, SE: 0.65, NO: 0.75, PL: 0.8, CZ: 0.55, GR: 0.7, HR: 0.45, RS: 0.4, UA: 0.45, RU: 1.2, RO: 0.6, HU: 0.8, BG: 0.4, CY: 0.7, IL: 0.7, IE: 0.5, FI: 0.5, IS: 0.5, LU: 0.6, BR: 1.1, AR: 0.55, UY: 0.3, CL: 0.6, CO: 0.45, EC: 0.4, PE: 0.4, PY: 0.35, BO: 0.3, VE: 0.25, MX: 1.5, US: 1.6, CA: 0.7, CR: 0.35, HN: 0.25, GT: 0.25, JP: 1.1, KR: 0.9, CN: 1, SA: 3, QA: 2, AE: 1.9, IR: 0.4, UZ: 0.3, AU: 0.9, IN: 0.6, ID: 0.4, TH: 0.45, VN: 0.35, MY: 0.45, EG: 0.55, MA: 0.4, TN: 0.3, DZ: 0.4, ZA: 0.55, NG: 0.13, GH: 0.12, SN: 0.12, CI: 0.13, CM: 0.12, KZ: 0.5, AZ: 0.6 };
const AU_FANS = { TZ: 1.8, CD: 1.6, IQ: 1.6, AO: 1.3, ZM: 1.3, KE: 1.2, UG: 1.2, SG: 0.7, HK: 0.7, BH: 0.7, KW: 0.9, OZ: 0.5, EN: 1.5, MX: 1.6, BR: 1.7, AR: 1.8, TR: 1.5, US: 1.35, ID: 1.7, EG: 1.8, MA: 1.7, DZ: 1.6, TN: 1.4, IR: 1.8, IN: 1.8, CN: 1.8, SA: 1.1, SC: 1.2, PL: 1.2, ES: 1.2, IT: 1.2, FR: 1.2, CO: 1.5, PE: 1.4, EC: 1.4, CL: 1.2, UY: 1.2, NG: 1.4, CM: 1.3, JP: 1.2, KR: 1.2, GR: 1.2, UA: 1.2, RU: 1.3, RO: 1.2, ZA: 1.6, IS: 0.4, FO: 0.4, LU: 0.5, AD: 0.3, SM: 0.3, GI: 0.4, MT: 0.6, EE: 0.5, LV: 0.5, LT: 0.6, WA: 0.4, NI: 0.6, IE: 0.7, ME: 0.7, XK: 0.8, FI: 0.7, SI: 0.7 };
const AU_STUFE = [ // Spielstärke, Gehalt, Mindestgehalt, Fernsehen Sockel/Leistung, Ticket, Sponsoren, Sonstiges, Betrieb, Auslastung, Sichtbarkeit, Abschlag, Stadion
  [30, 1.5e3, 600, 0, 0.01e6, 4, 0.05e6, 0.05e6, 0.4, 0.3, 0.3, -20, 0.8], [40, 5e3, 1500, 0, 0.03e6, 6, 0.14e6, 0.12e6, 0.4, 0.32, 0.35, -17, 1.8], [46, 11e3, 3e3, 0.02e6, 0.06e6, 8, 0.32e6, 0.25e6, 0.42, 0.36, 0.42, -15, 3.8], [50, 24e3, 6e3, 0.06e6, 0.12e6, 9, 0.7e6, 0.5e6, 0.44, 0.4, 0.48, -13, 5.5],
  [55, 75e3, 14e3, 0.35e6, 0.3e6, 12, 1.7e6, 1.3e6, 0.5, 0.5, 0.55, -10, 8], [59, 180e3, 30e3, 1.2e6, 0.7e6, 15, 3.6e6, 2.8e6, 0.55, 0.58, 0.62, -8, 11], [63, 370e3, 45e3, 4e6, 4e6, 20, 7e6, 4e6, 0.52, 0.62, 0.72, -5, 15], [66, 620e3, 65e3, 7.5e6, 11e6, 25, 11.5e6, 5e6, 0.5, 0.68, 0.8, -3, 19], [70, 1e6, 85e3, 10e6, 22e6, 28, 19e6, 7e6, 0.45, 0.74, 0.88, -2, 25], [74, 1.5e6, 100e3, 13e6, 42e6, 31, 30e6, 10e6, 0.42, 0.78, 0.95, -1, 32]];
function auStufe(x) { const S = AU_STUFE; if (x <= S[0][0]) return S[0]; for (let i = 1; i < S.length; i++) if (x <= S[i][0]) { const a = S[i - 1], b = S[i], t = (x - a[0]) / (b[0] - a[0]); return a.map((v, k) => v > 0 && b[k] > 0 ? Math.exp(Math.log(v) + t * (Math.log(b[k]) - Math.log(v))) : v + t * (b[k] - v)); } return S[S.length - 1]; }
const auMitteStk = id => FEL[id].lo + (FEL[id].hi - FEL[id].lo) * 0.44;
for (const id in FEL) { if (FEL[id].ol) continue; const D = FEL[id], s = auStufe(auMitteStk(id)), f = AU_GELD[D.land] || 0.4; LG_ECO[id] = { adj: s[11], ref: auMitteStk(id) + 0.5, wref: s[1] * f, min: s[2] * Math.min(1, f), vis: s[10], tv: [s[3] * f, s[4] * f, 1.4], price: s[5] * Math.pow(f, 0.6), spo: s[6] * f, son: s[7] * f, ops: s[8], fill: Math.min(0.92, s[9] * (['EN', 'SC', 'NL', 'US'].includes(D.land) ? 1.15 : 1)), games: 17 }; }
function auPlaetze(c) { const x = Math.max(28, c.str); const s = auStufe(Math.min(74, x))[12] * (x > 74 ? 1 + (x - 74) * 0.09 : 1) * (AU_FANS[c.land] || 1); return s >= 10 ? Math.round(s) : Math.max(0.5, Math.round(s * 10) / 10); }

// ---------- Kalender ----------
// Die MLS spielt bis 2026 im Kalenderjahr, im Frühjahr 2027 eine kurze Übergangsrunde und ab Juli 2027 von Sommer bis Frühling
const AU_US0 = 2027;
function feKal(id, day) { if (id !== 'US1') return FEL[id].cal; return (day == null ? G.day : day) >= dayOf(AU_US0, 7, 1) ? 'h' : 'j'; }
const feJahrTxt = (id, s) => s % 1 ? `${Math.ceil(s)} (Übergang)` : FEL[id].cal === 'j' && !(id === 'US1' && s >= AU_US0) ? String(s) : `${s}/${String(s + 1).slice(2)}`;
const saisonTxt = (lid, s) => FEL[lid] ? feJahrTxt(lid, s == null ? (auJ(lid) || (lid === 'US1' && feKal(lid) === 'j') ? feJahr(lid) : G.season) : s) : `${s == null ? G.season : s}/${String((s == null ? G.season : s) + 1).slice(2)}`;
const auWach = () => (G && G.fe && G.fe.wach && G.leagues[G.fe.wach.id] ? G.fe.wach.id : null);
// Läuft diese volle Liga gerade im Kalenderjahr und endet im Winter? (Die Übergangsrunde der MLS endet im Mai und zählt nicht dazu)
function auJ(lid, day) { return !!(lid && FEL[lid] && !FEL[lid].ol && feKal(lid, day) === 'j' && feJahr(lid, day) % 1 === 0); }
const auJp = p => !!(p.club && G.clubs[p.club] && auJ(G.clubs[p.club].league)); // Spieler in einer Kalenderjahr-Liga
function auFenster(id, s) { // [Beginn, Ende, Winterpause] der Punkterunde
  const R = auFenster0(id, s), z = FEL[id] && G.ed && s % 1 === 0 && edZeit(id); if (!z || feKal(id, dayOf(s, 9, 1)) === 'j') return R; const e = z.e ? dayOf(s + 1, z.e[0], z.e[1]) : R[1]; return [z.s ? dayOf(s, z.s[0], z.s[1]) : R[0], AU_F[id] && AU_F[id].po ? Math.min(e, dayOf(s + 1, 4, 26)) : e, z.w !== undefined ? (z.w ? [dayOf(s, z.w[0][0], z.w[0][1]), dayOf(s + 1, z.w[1][0], z.w[1][1])] : null) : R[2]];
}
function auFenster0(id, s) {
  const D = FEL[id], po = !!(AU_F[id] && AU_F[id].po); if (!D) { const L = waLiga(id); return [dayOf(s, L.start[0], L.start[1]), po ? dayOf(s + 1, 4, 26) : dayOf(s + 1, L.end[0], L.end[1]), L.winter ? [dayOf(s, L.winter[0][0], L.winter[0][1]), dayOf(s + 1, L.winter[1][0], L.winter[1][1])] : null]; } const l = D.land;
  if (s % 1) return [dayOf(AU_US0, 2, 6), dayOf(AU_US0, 4, 24), null];
  if (feKal(id, dayOf(s, 9, 1)) === 'j' || (id !== 'US1' && D.cal === 'j')) { const w = AU_WJ[l] || (l === 'BR' ? [1, 28, 12, 2] : [2, 14, 11, 28]); return [dayOf(s, w[0], w[1]), po ? Math.min(dayOf(s, w[2], w[3]), dayOf(s, 11, 4)) : dayOf(s, w[2], w[3]), null]; }
  if (id === 'US1') return [dayOf(s, 7, 17), dayOf(s + 1, 4, 22), [dayOf(s, 12, 13), dayOf(s + 1, 2, 5)]];
  const kalt = AU_KALT.has(l), warm = AU_WARM.has(l); return [dayOf(s, kalt ? 7 : 8, kalt ? 24 : D.n.startsWith('EFL') ? 7 : 8), dayOf(s + 1, po ? 4 : 5, po ? 26 : 23), warm ? null : kalt ? [dayOf(s, 12, 12), dayOf(s + 1, 2, 6)] : [dayOf(s, 12, 21), dayOf(s + 1, 1, 9)]];
}
// ---------- Spielplan der erwachten Liga ----------
function auRunden(id, ids, kurz) {
  const F = AU_F[id] || {}, n = ids.length; const misch = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const spiegel = R => R.map(r => r.map(([a, b]) => [b, a])); const halb = a => { const rr = roundRobin(a); return rr.slice(0, rr.length / 2); };
  if (F.konf && n === 30) { // MLS: zweimal gegen jeden aus der eigenen Conference, dazu sechs Spiele gegen die andere
    const K = auKonf(ids); if (K[0].length !== 15) return roundRobin(ids).slice(0, 29);
    const a = halb(K[0]), b = halb(K[1]); const eins = a.map((r, i) => r.concat(b[i])); if (kurz) return eins; const A = misch(K[0]), B = misch(K[1]); const quer = [0, 1, 2, 3, 4, 5].map(q => A.map((x, i) => { const y = B[(i + q * 2) % 15]; return q % 2 ? [y, x] : [x, y]; }));
    return misch(eins).concat(quer.slice(0, 3), spiegel(misch(eins)), quer.slice(3));
  }
  if (F.konf) { const [a, b] = auKonf(ids).map(roundRobin); const L = a.length > b.length ? a : b; return L.map((_, i) => (a[i] || []).concat(b[i] || [])); }
  const b = F.b || (n > 24 ? 1 : n > 12 ? 2 : n > 10 ? 3 : 4); let R = []; const H = halb(ids); for (let k = 0; k < b; k++) R = R.concat(k % 2 ? spiegel(H) : k > 1 ? misch(H) : H); return R;
}
const auKonf = ids => { const o = [], w = []; if (ids.length && G.clubs[ids[0]] && G.clubs[ids[0]].land === 'CD') { for (const id of ids) (AU_CDA.has(G.clubs[id].name) ? o : w).push(id); return [o, w]; } for (const id of ids) (AU_OST.has(G.clubs[id].name) ? o : w).push(id); return [o, w]; };
function auPlan(id, s, ab) { // ab: Mitten in der Saison übernommen, bisherige Spiele stehen schon fest
  const L = G.leagues[id], F = AU_F[id] || {}; const [von, bis, wp] = auFenster(id, s); delete L.sg; delete L.abz; delete L.po; delete L.pos; delete L.teil; delete L.konf; if (F.konf) L.konf = 1;
  const alt = ab ? ab.R : [], neu = ab ? ab.N : auRunden(id, L.teams, s % 1 !== 0); const n = L.teams.length; const teil = F.g && F.g.reduce((a, b) => a + b, 0) === n && (!ab || F.j); const nT = teil ? Math.max(...F.g) - 1 : 0; const nz = nT * (F.r || 0);
  const start = ab ? G.day + 9 : von; const y = Math.floor(s); const br = new Set(waLiga(id).tier <= 2 ? intlBreaks(y).concat(intlBreaks(y - 1)) : []);
  const days = ligaTage(satOnOrAfter(start), bis, br, wp, neu.length + nz); const D = days.slice(0, neu.length);
  L.rounds = alt.concat(neu.map((m, i) => ({ d: D[i], m: m.map(([h, a]) => [h, a, null, null, 0, 930]) })), days.slice(neu.length).map(d => ({ d, m: [], t: 1 }))); if (nz) L.teil = alt.length + neu.length;
  const letzte = L.rounds.length - 1; L.rounds.forEach((r, i) => { if (i >= alt.length && r.m.length) slotRound(id, r, !nz && i === letzte); }); fixGaps(L); L.js = s;
}
function auTeilen(id) { // Nach der Grundrunde: Meister- und Abstiegsgruppe
  const L = G.leagues[id], F = AU_F[id]; if (!L || L.teil == null || L.sg || !F) return; const R = L.rounds; for (let i = 0; i < L.teil; i++) if (R[i].m.some(m => m[2] == null)) return;
  const T = table(id); if (F.h) { L.abz = {}; for (const t of T) L.abz[t.id] = Math.floor(t.pk / 2); } const G0 = []; let k = 0; for (const g of F.g) { G0.push(T.slice(k, k + g).map(t => t.id)); k += g; } L.sg = G0;
  for (const g of G0) { let rr = roundRobin(g); if (F.r === 1) rr = rr.slice(0, rr.length / 2); rr.forEach((m, i) => { const r = R[L.teil + i]; if (r) r.m.push(...m.map(([h, a]) => [h, a, null, null, 0, 930])); }); }
  for (let i = L.teil; i < R.length; i++) slotRound(id, R[i], i === R.length - 1); fixGaps(L);
  const my = myClub(); if (my && my.league === id) { const g = G0.findIndex(x => x.includes(my.id)); const n = G0.length === 2 ? ['Meistergruppe', 'Abstiegsgruppe'] : ['Meistergruppe', 'mittlere Gruppe', 'Abstiegsgruppe']; news('wichtig', `Die Grundrunde ist gespielt, jetzt teilt sich die Liga. Wir sind in der ${n[g]} mit ${g0Namen(G0[g], my)}.${F.h ? ' Die Punkte werden halbiert.' : ''}`); }
}
const g0Namen = (g, my) => g.filter(x => x !== my.id).map(x => G.clubs[x].name).join(', ').replace(/, ([^,]*)$/, ' und $1');

// ---------- Neue Karriere / Übernahme mitten im Jahr ----------
function auStart(name) {
  const i = FEN[name]; if (i == null || !FEL[FEC[i].l]) return false; const id = FEC[i].l; if (FEL[id].ol) return false; auWecke(id, i); return true;
}
function auWecke(id, mein) { // die ganze Liga wird voll; mein = Nummer des eigenen Vereins
  const F = G.fe; let snap = null;
  { const s = feJahr(id), P = fePlan(id, s); if (P.D[0] < G.day) snap = { s, P, E: P.R.map((r, q) => P.D[q] < G.day ? r.map(([h, a]) => feErg(id, s, q, h, a)) : null) }; }
  F.wach = { id }; G.leagues[id] = { id, teams: [], rounds: [] }; G.base[id] = r1(F.L[id].reduce((s, x) => s + feStr(x), 0) / F.L[id].length); feOlStart(mein);
  const my = feVoll(mein); if (my && my.fe == null) my.fe = mein;
  if (snap) { const c = x => feVoll(x).id; const R = [], N = []; snap.P.R.forEach((r, q) => { const m = r.map(([h, a], k) => snap.E[q] ? [c(h), c(a), snap.E[q][k][0], snap.E[q][k][1], 0, 930] : [c(h), c(a)]); if (snap.E[q]) R.push({ d: snap.P.D[q], m }); else N.push(m); }); auPlan(id, snap.s, { R, N }); G.fe.wach.mitte = 1; auHalbzeit(id); }
  else if (G.leagues[id].teams.length && feKal(id) === 'j') auPlan(id, feJahr(id));
  if (id === 'OZ1' && G.leagues[id].rounds.length && G.leagues[id].rounds.every(roundDone) && G.day > dayOf(ymd(G.day)[0], 6, 6)) { const L = G.leagues[id], e = G.et && G.et.OZ1 && G.et.OZ1[0]; L.pos = 1; const c = Object.values(G.clubs).find(c => c.name === (e ? e[1] : FE_OZ[0][0])); L.po = c ? c.id : null; } /* die Finalserie ist im Sommer schon vorbei */
  F.L[id] = F.L[id].filter(x => x !== mein);
  if (G.cups && !G.leagues[id].rounds.length && ymd(G.day)[1] >= 7) { scheduleSeason(id); if (ymd(G.day)[1] === 7 && G.v5s === G.season) auPokale(ymd(G.day)[0]); } // mitten im Spiel geweckt, bevor die Saison begonnen hat
}
function auHalbzeit(id) { // Einsätze und Tore der schon gespielten Runden auf die Kader verteilen
  const T = table(id); for (const t of T) { if (!t.sp) continue; const K = G.clubs[t.id].players.map(q => G.players[q]).filter(Boolean).sort((a, b) => ovr(b) - ovr(a)); const xi = [], cnt = {}; for (const p of K) { if ((cnt[p.pos] || 0) < (START_N[p.pos] || 1)) { cnt[p.pos] = (cnt[p.pos] || 0) + 1; xi.push(p); } }
    for (const p of K) { const s = xi.includes(p); const ap = Math.round(t.sp * (s ? 0.75 + rnd() * 0.25 : p.pos === 'TW' ? 0 : rnd() * 0.5)); if (!ap) continue; p.st.ap = ap; p.st.mn = Math.round(ap * (s ? 82 : 32)); p.st.rn = ap; p.st.rt = r1(ap * clamp(gauss(6.6, 0.25), 5.8, 7.6)); p.st.y = Math.round(ap * rnd() * 0.2); }
    const w = K.map(p => p.st.mn * (p.pos === 'ST' ? 10 : p.pos === 'LA' || p.pos === 'RA' ? 5.5 : p.pos === 'ZOM' ? 5 : p.pos === 'ZM' ? 2.4 : p.pos === 'TW' ? 0 : 1)); const W = w.reduce((a, b) => a + b, 0); const zieh = () => { let x = rnd() * W; for (let j = 0; j < w.length; j++) { x -= w[j]; if (x <= 0) return K[j]; } return K[0]; };
    for (let g = 0; g < t.tf; g++) { const p = zieh(); p.st.g++; if (rnd() < 0.72) { const q = zieh(); if (q !== p) q.st.as++; } } }
}
// Eigene Liga am Saisonende nicht mehr gebraucht: Vereine schlafen legen
function auAufloesen(lid, bleibt) { const L = G.leagues[lid]; if (!L) return; const my = myClub(); for (const id of L.teams.slice()) { const c = G.clubs[id]; if (!c || c === my || (bleibt && bleibt.has(id)) || c.league !== lid) continue; c.league = null; c.nation = c.nation || c.land; if (feSchlafen(c)) L.teams = L.teams.filter(x => x !== id); } if (!bleibt) delete G.leagues[lid]; }
// Abstieg aus einer großen Auslandsliga (PL, LaLiga, Serie A, Ligue 1): eine Liga tiefer geht es voll weiter
function auAbstieg(my, pool) {
  const lid = FE_POOL[pool]; feAb(my, pool); const O = G.leagues[my.league]; if (O) O.teams = O.teams.filter(x => x !== my.id); my.fe = my.fe != null ? my.fe : feIdx(my.name); if (G.fe.wach && G.leagues[G.fe.wach.id]) auAufloesen(G.fe.wach.id);
  G.leagues[lid] = { id: lid, teams: [my.id], rounds: [] }; my.league = lid; my.tier = FEL[lid].tier; my._down = true; G.base[lid] = r1(G.fe.L[lid].reduce((s, x) => s + feStr(x), 0) / G.fe.L[lid].length); G.fe.wach = { id: lid, neu: 1 };
  news('wichtig', `Abstieg! ${my.name} spielt nächste Saison in der ${FEL[lid].n}. Jetzt heißt es: Mund abputzen, wieder aufsteigen.`); if (typeof chronMoment === 'function') chronMoment(`Abstieg in die ${FEL[lid].n}`);
}
// Nach dem Saisonwechsel der fernen Welt: Wo spielt der eigene Verein jetzt?
function auEinordnen(W0, T) {
  const F = G.fe, my = myClub(); if (!my) { if (zsAn() && W0) { const x = W0.id; const da = new Set(F.L[x]); const b = new Set(G.leagues[x].teams.filter(id => { const c = G.clubs[id]; return c && da.has(c.fe != null ? c.fe : feIdx(c.name)); })); auAufloesen(x, b); G.leagues[x].teams = G.leagues[x].teams.filter(id => b.has(id)); F.wach = { id: x, vr: T[x] }; } return; } const i = my.fe; if (i == null || !W0) return; let x = null; for (const id in F.L) if (F.L[id].includes(i)) { x = id; break; } if (!x) return;
  const alt = my.league; F.L[x] = F.L[x].filter(q => q !== i); const da = new Set(F.L[x]);
  if (x !== alt) { const hoch = FEL[x].tier < FEL[alt].tier; auAufloesen(alt); G.leagues[x] = { id: x, teams: [my.id], rounds: [] }; my.league = x; my.tier = FEL[x].tier; if (!hoch) my._down = true; G.base[x] = r1((F.L[x].reduce((s, q) => s + feStr(q), 0) + my.str) / (F.L[x].length + 1)); if (hoch) my.str = r1(Math.max(my.str, FEL[x].lo - 1)); F.wach = { id: x, vr: T[x] }; }
  else { const b = new Set(G.leagues[x].teams.filter(id => { const c = G.clubs[id]; const n = c && (c.fe != null ? c.fe : feIdx(c.name)); return c && (c === my || da.has(n)); })); auAufloesen(x, b); G.leagues[x].teams = G.leagues[x].teams.filter(id => b.has(id)); F.wach = { id: x, vr: T[x] }; }
}

// ---------- Endstand ----------
function auRang(id, R) { const L = G.leagues[id]; if (L && L.po && R.includes(L.po)) return [L.po].concat(R.filter(x => x !== L.po)); return R; }
function auMeldung(id, r) { // r: Vereinsnummern in der Reihenfolge des Endstands
  const my = myClub(), D = FEL[id]; if (zsAn()) { news('liga', `${feC(r[0]).n} ist Meister (${lgN(id)}).`); return; } if (!my || my.league !== id) return; const p = r.indexOf(my.fe) + 1, n = r.length; const auf = edAuf(id); const ab = D.un ? D.dn : 0;
  const m = feC(r[0]).n; if (p !== 1) news('liga', `Die Saison in der ${auL(D.n)} ist vorbei. ${m} ist Meister, wir werden ${p}.`);
  if (auf && p <= auf && !FE_UP[id]) { news('wichtig', `AUFSTIEG! ${my.name} spielt nächste Saison in der ${auL(FEL[D.land + (D.tier - 1)].n)}. Bierdusche inklusive.`); if (typeof chronMoment === 'function') chronMoment(`Aufstieg in die ${auL(FEL[D.land + (D.tier - 1)].n)}! 🍺`); }
  else if (ab && p > n - ab) { news('wichtig', `Abstieg! Platz ${p} reicht nicht. Nächste Saison geht es in der ${auL(FEL[D.un].n)} weiter.`); if (typeof chronMoment === 'function') chronMoment(`Abstieg in die ${auL(FEL[D.un].n)}`); }
  else if (D.dn && !D.un && p > n - D.dn) news('wichtig', `Platz ${p} wäre in echt ein Abstiegsplatz. Unter der ${auL(D.n)} gibt es in dieser Welt keine Liga, deshalb bleiben wir drin. Ein zweites Mal möchte der Vorstand das nicht erleben.`);
}
// Kalenderjahr-Liga: Abschluss Mitte Dezember
function auJahresende() {
  const id = auWach(); if (!id || !auJ(id)) return; const W = G.fe.wach, L = G.leagues[id]; if (W.r || L.rounds.some(r => r.m.some(m => m[2] == null))) return;
  const T = { [id]: finalTable(id) }; W.r = T[id].map(c => { const x = G.clubs[c]; return x.fe != null ? x.fe : feIdx(x.name); });
  try { if (typeof seasonReview === 'function') seasonReview(T); } catch (e) { console.error(e); } try { if (typeof chronSeason === 'function') chronSeason(T); } catch (e) { console.error(e); } auMeldung(id, W.r);
  const tb = table(id); G.fe.jh = { id, x: { t: tb.map(x => [G.clubs[x.id].name, x.pk, x.tf, x.tg, x.s, x.u, x.n]), top: scorers(id, 5).map(p => [`${p.fn} ${p.ln}`, G.clubs[p.club].name, p.st.g]) } };
}
// 1. Januar: Statistik der Kalenderjahr-Liga abschließen
function auNeujahr() {
  const id = auWach(); if (!id || !auJ(id, G.day - 1)) return false; auJahresende(); const s = G.season; const set = new Set(G.leagues[id].teams);
  for (const pid in G.players) { const p = G.players[pid]; if (!set.has(p.club) || p.yt) continue; const st = p.st; if (st.ap || st.mn) { p.hist.unshift({ s, c: G.clubs[p.club].short, ...st, mv: Math.round(marketValue(p) / 1e4) }); kaSpeich(p); const t = p.ct || [0, 0, 0, 0]; p.ct = [t[0] + st.ap, t[1] + (st.g || 0), t[2] + (st.as || 0), t[3] + (st.r || 0)]; } p.st = newStats(); p.yel = 0; p.sus = 0; p.stp = 0; }
  return true;
}
// Der 1. Juli liegt für Kalenderjahr-Ligen mitten in der Saison: Statistik und Sperren überstehen den Tag
let _auS = null;
function auJuliVor() { _auS = []; const id = auWach(); if (!id || !auJ(id)) return; for (const pid in G.players) { const p = G.players[pid]; if (auJp(p) && !p.yt) { _auS.push([p, p.st, p.yel, p.sus, p.stp]); p.st = newStats(); } } }
function auJuliNach() { for (const [p, st, y, s, q] of _auS || []) { p.st = st; p.yel = y; p.sus = s; p.stp = q; } _auS = null; }
const auMitteSaison = p => !!(_auS && _auS.length && auJp(p));

// ---------- Play-offs um den Titel ----------
for (const id in AU_F) if (AU_F[id].po) CUPS[id + '_PO'] = { n: AU_F[id].pn, short: AU_F[id].pn, ic: '🏆', au: 'po', lid: id, f: /Finals|Play-offs|Liguilla/.test(AU_F[id].pn) ? 1 : 0 };
function auPlayoffs(id) {
  const L = G.leagues[id], F = AU_F[id]; if (!L || !F || !F.po || L.pos || !L.rounds.length || L.rounds.some(r => r.m.some(m => m[2] == null))) return; L.pos = 1;
  const T = table(id).map(t => t.id); const k = id + '_PO'; const C = G.cups[k] = { id: k, rounds: [], win: null, jk: auJ(id) ? 1 : 0, alive: [] }; let paare; const n = Math.min(F.po, T.length);
  C.rk = {}; T.forEach((t, i) => C.rk[t] = i); const setz = a => a.length === 8 ? [[a[0], a[7]], [a[3], a[4]], [a[1], a[6]], [a[2], a[5]]] : a.length === 4 ? [[a[0], a[3]], [a[1], a[2]]] : a.length === 16 ? [[0, 15], [7, 8], [3, 12], [4, 11], [1, 14], [6, 9], [2, 13], [5, 10]].map(([x, y]) => [a[x], a[y]]) : [];
  if (F.konf) { const K = auKonf(L.teams).map(g => g.sort((a, b) => C.rk[a] - C.rk[b]).slice(0, F.po / 2)); paare = setz(K[0]).concat(setz(K[1])); } else if (F.leiter) { C.leiter = 1; C.frei = T.slice(0, 4); paare = [[T[4], T[7]], [T[5], T[6]]]; } else if (n === 6) { C.frei = [T[0], T[1]]; paare = [[T[3], T[4]], [T[2], T[5]]]; } else paare = setz(T.slice(0, n));
  C.alive = paare.flat().concat(C.frei || []); auRunde(C, paare); const my = myClub(); if (my && my.league === id) news('wichtig', C.alive.includes(my.id) ? `Wir sind in den Play-offs! ${F.pn}: ${C.frei && C.frei.includes(my.id) ? 'In der ersten Runde haben wir ein Freilos.' : 'Ab jetzt zählt jedes Spiel.'}` : `Die Play-offs finden ohne uns statt. Platz ${C.rk[my.id] + 1} reicht nicht.`);
}
function auLeiter(C, st, paare) { const [y] = ymd(G.day), d = Math.max(G.day + 2, dayOf(y, ...{ r16: [5, 25], qf: [5, 29], sf: [6, 2], f: [6, 6] }[st])); const R = { d, n: st === 'r16' ? 'Play-off-Runde' : st === 'f' ? 'Finale' : ROUND_N[st], ko: st, final: st === 'f', m: [] }; placeRound(R, paare, [0], [1080, 1230], { neutral: true }); C.rounds.push(R); }
function auRunde(C, paare) { if (C.leiter) return auLeiter(C, paare.length === 1 ? 'f' : { 4: 'r16', 2: 'qf' }[(C.frei || []).length] || 'sf', paare); const st = paare.length === 1 ? 'f' : paare.length === 2 && !(C.frei && C.frei.length) ? 'sf' : paare.length === 4 || C.frei ? 'qf' : 'r16'; const R = { d: satOnOrAfter(G.day + 4), n: st === 'f' ? 'Finale' : ROUND_N[st], ko: st, final: st === 'f', m: [] }; placeRound(R, paare, st === 'f' ? [0] : [0, 0, 1, 1], st === 'f' ? [1200] : [1080, 1230, 1020, 1200], { shifts: [0, 1] }); C.rounds.push(R); }
function auPoWeiter(k, C) {
  const R = C.rounds[C.rounds.length - 1]; if (!R || !roundDone(R)) return; let w = R.m.map(koWinner).filter(Boolean); const my = myClub(), id = CUPS[k].lid;
  if (R.final) { C.win = w[0]; G.leagues[id].po = C.win; const lo = R.m[0][0] === C.win ? R.m[0][1] : R.m[0][0]; cupPay(G.clubs[C.win], Math.round((LG_ECO[id].spo + LG_ECO[id].tv[1]) * 0.12), 'pokal'); news('liga', `${G.clubs[C.win].name} gewinnt das Finale gegen ${G.clubs[lo].name} und ist Meister (${lgN(id)})!`); return; }
  if (C.leiter && C.frei && C.frei.length) { w.sort((a, b) => C.rk[b] - C.rk[a]); const n = C.frei.length, o = C.frei.slice(n - 2); C.frei = C.frei.slice(0, n - 2); const P = [[o[0], w[0]], [o[1], w[1]]]; auLeiter(C, n === 4 ? 'qf' : 'sf', P); if (my && P.some(p => p.includes(my.id))) news('spiel', `${CUPS[k].n}: ${n === 4 ? 'Viertelfinale' : 'Halbfinale'} gegen ${G.clubs[P.find(p => p.includes(my.id)).find(x => x !== my.id)].name}.`); return; }
  if (C.frei && C.frei.length) { w = [C.frei[0], w[0], C.frei[1], w[1]]; C.frei = null; } const P = []; for (let i = 0; i + 1 < w.length; i += 2) P.push(C.rk[w[i]] <= C.rk[w[i + 1]] ? [w[i], w[i + 1]] : [w[i + 1], w[i]]); auRunde(C, P);
  if (my && P.some(p => p.includes(my.id))) news('spiel', `Play-offs: Weiter! ${P.length === 1 ? 'Das Finale wartet.' : `Nächster Gegner: ${G.clubs[P.find(p => p.includes(my.id)).find(x => x !== my.id)].name}.`}`); else if (my && R.m.some(m => m[0] === my.id || m[1] === my.id)) news('spiel', 'Aus in den Play-offs. Die Titelträume sind für dieses Jahr geplatzt.');
}

// ---------- Nationale Pokale ----------
const AU_POKAL = { TZ: 'CRDB Federation Cup', AO: 'Taça de Angola', CD: 'Coupe du Congo', IQ: 'Irakischer Pokal', JO: 'Jordanischer Pokal', KW: 'Emir-Pokal', BH: 'King’s Cup (Bahrain)', OM: 'Sultan-Qaboos-Pokal', SG: 'Singapore Cup', HK: 'Hong Kong FA Cup', ZM: 'ABSA Cup', KE: 'FKF Cup', UG: 'Uganda Cup', ML: 'Coupe du Mali', JM: 'Lynk Cup', EN: 'FA Cup', ES: 'Copa del Rey', IT: 'Coppa Italia', FR: 'Coupe de France', NL: 'KNVB-Pokal', BE: 'Belgischer Pokal', PT: 'Taça de Portugal', TR: 'Türkischer Pokal', SC: 'Scottish Cup', AT: 'ÖFB-Cup', CH: 'Schweizer Cup', DK: 'Dänischer Pokal', SE: 'Svenska Cupen', NO: 'Norwegischer Pokal', FI: 'Suomen Cup', IS: 'Isländischer Pokal', IE: 'FAI Cup', NI: 'Irish Cup', WA: 'Welsh Cup', PL: 'Polnischer Pokal', CZ: 'Tschechischer Pokal', SK: 'Slowakischer Pokal', HU: 'Magyar Kupa', RO: 'Cupa României', BG: 'Bulgarischer Pokal', GR: 'Griechischer Pokal', CY: 'Zyprischer Pokal', HR: 'Kroatischer Pokal', RS: 'Serbischer Pokal', SI: 'Slowenischer Pokal', UA: 'Ukrainischer Pokal', RU: 'Russischer Pokal', IL: 'Israelischer Pokal', BR: 'Copa do Brasil', AR: 'Copa Argentina', UY: 'Copa Uruguay', CL: 'Copa Chile', CO: 'Copa Colombia', EC: 'Copa Ecuador', PY: 'Copa Paraguay', US: 'US Open Cup', CA: 'Canadian Championship', JP: 'Kaiserpokal', KR: 'Korea Cup', CN: 'Chinesischer FA Cup', SA: 'King’s Cup', QA: 'Emir of Qatar Cup', AE: 'President’s Cup', IR: 'Hazfi-Pokal', AU: 'Australia Cup', TH: 'Thai FA Cup', MY: 'Malaysia Cup', VN: 'Vietnamesischer Pokal', EG: 'Ägyptischer Pokal', MA: 'Coupe du Trône', TN: 'Tunesischer Pokal', DZ: 'Algerischer Pokal', ZA: 'Nedbank Cup' };
for (const l in FERN_N) if (!NAT_CUP[l] && l !== 'MX' && l !== 'OZ' && (!(l in FE_EX) || FEL[l + '1'])) { const n = AU_POKAL[l] || `Pokal (${FERN_N[l][2]})`; CUPS['NP_' + l] = { n, short: n, land: l, ic: '🏆', nat: true, f: /^(Copa|Taça|Coupe|Coppa|Cupa)/.test(n) ? 1 : 0 }; NAT_CUP[l] = 'NP_' + l; }
const auArt = k => CUPS[k].f || CUPS[k].eu ? 'die' : 'den';
function auPokal(land, y) {
  const lid = auWach(); if (!lid || FEL[lid].land !== land || !NAT_CUP[land] || land === 'DE') return false; const k = NAT_CUP[land], D = FEL[lid], my = myClub(); const T = [];
  for (const id in G.leagues) { const l = LEAGUES.find(x => x.id === id); if (l && l.land === land) T.push(...G.leagues[id].teams.filter(c => !G.clubs[c].ii && !/ (II|III|B)$|^Jong /.test(G.clubs[c].name))); }
  const n0 = T.length; if (n0 < 4) return false; const j = auJ(lid), mitte = j && ymd(G.day)[1] >= 6; const st = c => G.clubs[c].str + rnd() * 4;
  if (mitte) { T.sort((a, b) => st(b) - st(a)); T.length = Math.min(T.length, 8); if (my && my.league === lid && !T.includes(my.id)) T[T.length - 1] = my.id; }
  else { // Vereine aus den Ligen darunter füllen das Feld
    const z = n0 <= 12 ? 16 : n0 < 24 ? 24 : n0; const un = [D.un, D.un && FEL[D.un].un].filter(Boolean); let fehlt = z - n0; for (const u of un) { const L = G.fe.L[u].filter(i => !feVoll(i) && !/ (II|III|B)$|^Jong /.test(feC(i).n)).sort((a, b) => feStr(b) + rnd() * 8 - feStr(a) - rnd() * 8); while (fehlt > 0 && L.length) { const c = feWecken(L.shift()); c.amat = true; c.pk = 1; T.push(c.id); fehlt--; } } _fv = null; }
  let P = 1; while (P * 2 <= T.length) P *= 2; const vor = T.length - P; T.sort((a, b) => st(b) - st(a)); const pre = vor ? T.slice(T.length - 2 * vor) : [], bye = T.slice(0, T.length - pre.length); const nR = (vor ? 1 : 0) + Math.log2(P);
  const F = auFenster(lid, feJahr(lid)); const po = AU_F[lid] && AU_F[lid].po; const jj = Math.floor(feJahr(lid)) + (feJahr(lid) % 1 ? 1 : 0); let dt = j ? [[4, 15], [5, 20], [6, 24], [8, 19], [9, 23]].map(([m, d]) => wdOnOrAfter(dayOf(jj, m, d), 2)) : [[y, 9, 23], [y, 10, 28], [y + 1, 1, 20], [y + 1, 2, 24], [y + 1, 4, 14]].map(([a, m, d]) => wdOnOrAfter(dayOf(a, m, d), 2));
  if (feJahr(lid) % 1) dt = [[2, 17], [3, 3], [3, 17], [4, 7], [4, 21]].map(([m, d]) => wdOnOrAfter(dayOf(AU_US0, m, d), 2)); const fin = po ? satOnOrAfter(F[1] - 13) + 4 : j ? satOnOrAfter(Math.min(F[1] - 6, dayOf(jj, 11, 14))) : Math.min(satOnOrAfter(Math.max(F[1], dayOf(y + 1, 5, 15))) + 7, dayOf(y + 1, 5, 30)); dt = dt.filter(d => d > G.day + 12 && d < fin - 8).slice(-(nR - 1)); while (dt.length < nR - 1) dt.unshift((dt[0] || fin - 14) - 14); dt.push(fin);
  const N = ['1. Runde', 'Achtelfinale', 'Viertelfinale', 'Halbfinale', 'Finale']; while (N.length < nR) N.splice(1, 0, 'Sechzehntelfinale'); const C = { id: k, rounds: [], alive: T.slice(), st: 0, win: null, bye: null, dates: dt, names: N.slice(N.length - nR), jk: j ? 1 : 0, pf: clamp((LG_ECO[lid].spo + LG_ECO[lid].tv[1]) / 70e6, 0.01, 2) }; if (vor) C.names[0] = '1. Runde'; G.cups[k] = C;
  if (vor) { pre.sort(() => rnd() - 0.5); const ps = []; while (pre.length >= 2) { let a = pre.pop(), b = pre.pop(); if (cupLow(G.clubs[b]) > cupLow(G.clubs[a])) [a, b] = [b, a]; ps.push([a, b]); } C.bye = bye; const R = { d: dt[0], n: C.names[0], m: [] }; placeRound(R, ps, [0, 0, 1], [1125, 1230, 1230], { shifts: [0, 7, -7, 1, -1] }); C.rounds.push(R); C.st = 1; const p = my && ps.find(q => q.includes(my.id)); if (p) news('spiel', `${CUPS[k].n}, 1. Runde: ${p[0] === my.id ? 'Heimspiel gegen' : 'Auswärtsspiel bei'} ${G.clubs[p[0] === my.id ? p[1] : p[0]].name} (${fmtDate(mDay(R, R.m[ps.indexOf(p)]))}).`); }
  else C.bye = bye; return true;
}

// ---------- Startplätze im Europapokal ----------
/* [Wettbewerb, nötige Qualifikationsrunden] je Tabellenplatz, nach Rang des Landes in der Fünfjahreswertung; der Pokalsieger bekommt den Platz mit p */
function auPlaetzeEU(land) {
  const ep = edPlatz(land); if (ep) { const o = []; ['UCL', 'UEL', 'UECL'].forEach((k, z) => { for (let i = 0; i < ep[z]; i++) o.push(k === 'UEL' && !i ? [k, 0, 1] : [k, 0]); }); return o; }
  const r = coefRank().indexOf(land); const R = r < 0 ? 99 : r;
  if (R <= 5) return [['UCL', 0], ['UCL', 0], ['UCL', 2], ['UEL', 0, 1], ['UECL', 1]]; if (R <= 9) return [['UCL', 0], ['UCL', 2], ['UEL', 1, 1], ['UECL', 2]]; if (R <= 14) return [['UCL', 1], ['UCL', 2], ['UEL', 2, 1], ['UECL', 2]];
  if (R <= 22) return [['UCL', 2], ['UECL', 2, 1], ['UECL', 2]]; return [['UCL', 3], ['UECL', 3, 1], ['UECL', 3]];
}
function auEuropa(T) { // ergänzt die Qualifikation um die eigene Liga
  const id = auWach(); if (!id) return null; const D = FEL[id]; if (D.tier !== 1 || FERN_N[D.land][1] !== 'EU' || D.ol || ['RU', 'BY'].includes(D.land)) return null; const W = G.fe.wach; let o = T && T[id] ? T[id] : W.vr ? W.vr.map(i => feVoll(i)).filter(Boolean).map(c => c.id) : G.leagues[id].teams.slice().sort((a, b) => G.clubs[b].str - G.clubs[a].str); o = o.filter(x => G.clubs[x]);
  const S = auPlaetzeEU(D.land); const cw = G.cupWin && G.cupWin[NAT_CUP[D.land]]; const out = []; const q = o.slice(); const pi = S.findIndex(s => s[2]); const vor = pi > 0 ? q.slice(0, pi) : []; if (cw && q.includes(cw) && !vor.includes(cw)) { q.splice(q.indexOf(cw), 1); q.splice(pi, 0, cw); } S.forEach((s, i) => { if (q[i]) out.push([q[i], s[0], s[1]]); }); return out;
}
function auQuali(q) { // verteilt die Vereine der eigenen Liga; der eigene Verein spielt seine Qualifikation selbst
  const L = auEuropa(q && q.T); G._auq = null; if (!L) return; const my = myClub(); const frei = { UCL: 'UEL', UEL: 'UECL' };
  for (const [id, k, n] of L) { if (!n) { q[k].push(id); continue; } if (my && id === my.id) { G._auq = { k, n }; continue; } const c = G.clubs[id]; const p = clamp(0.5 + (c.str - (k === 'UCL' ? 73 : k === 'UEL' ? 69 : 65)) * 0.045, 0.06, 0.92); let ok = true, i = 0; for (; i < n; i++) if (rnd() > p) { ok = false; break; } if (ok) q[k].push(id); else if (i === n - 1 && frei[k]) q[frei[k]].push(id); }
}
const auImPool = c => !(c.league && c.league === auWach()) && c !== myClub(); // Vereine der eigenen Liga qualifizieren sich nur über die Tabelle
function auNachruecker(n) { const L = []; for (const id in FEL) { const D = FEL[id]; if (D.tier !== 1 || FERN_N[D.land][1] !== 'EU' || ['RU', 'BY'].includes(D.land) || id === auWach() || (G.ed && G.ed.w.e.sl && G.ed.w.e.sl[D.land])) continue; for (const i of G.fe.L[id].slice()) if (!feVoll(i)) L.push([i, feStr(i)]); } return L.sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]); }
CUPS.QUAL = { n: 'Europapokal-Qualifikation', short: 'Qualifikation', ic: '🎟️', au: 'q', f: 1 };
function auQualiStart(y) {
  const Q = G._auq; delete G._auq; const my = myClub(); if (!Q || !my) return; const C = G.cups.QUAL = { id: 'QUAL', rounds: [], alive: [my.id], win: null, k: Q.k, rest: Q.n, von: Q.n }; news('wichtig', `Europa ruft! Für die ${CUPS[Q.k].n} müssen wir noch ${Q.n === 1 ? 'eine Qualifikationsrunde' : Q.n + ' Qualifikationsrunden'} überstehen.`); auQualiRunde(C, y);
}
function auQualiRunde(C, y) {
  const my = myClub(), r = C.rest; const [d1, d2] = r === 1 ? [[8, 18], [8, 25]] : r === 2 ? [[8, 4], [8, 11]] : [[7, 21], [7, 28]]; let g;
  if (r === 1) { const E = G.cups[C.k]; const L = E.teams.map(id => G.clubs[id]).filter(c => c && !(c.league && BIG5.includes(c.land)) && auImPool(c)); L.sort((a, b) => Math.abs(a.str - my.str) - Math.abs(b.str - my.str)); g = L[Math.floor(rnd() * Math.min(5, L.length))]; C.tausch = g && g.id; }
  else { const im = new Set(['UCL', 'UEL', 'UECL'].flatMap(k => (G.cups[k] && G.cups[k].teams) || [])); const L = []; for (const id in FEL) { const D = FEL[id]; if (D.tier !== 1 || D.land === my.land || FERN_N[D.land][1] !== 'EU' || ['RU', 'BY', 'SM', 'GI', 'AD'].includes(D.land)) continue; for (const i of G.fe.L[id].slice(0, 6)) { const v = feVoll(i); if (v && im.has(v.id)) continue; if (C.weg && C.weg.includes(i)) continue; L.push([i, Math.abs(feStr(i) - my.str + (r === 3 ? 3 : 0)) + rnd() * 3]); } } L.sort((a, b) => a[1] - b[1]); if (L.length) { g = feWecken(L[0][0], true); (C.weg = C.weg || []).push(L[0][0]); } }
  if (!g) { C.win = my.id; return; } C.alive = [my.id, g.id]; const heim = rnd() < 0.5; const p = heim ? [[my.id, g.id]] : [[g.id, my.id]]; const wd = C.k === 'UCL' ? 1 : 3; const n = r === 1 ? 'Play-offs' : `${4 - r}. Qualifikationsrunde`;
  const R1 = { d: wdOnOrAfter(dayOf(y, d1[0], d1[1]), wd), n: `${n} zur ${CUPS[C.k].n}, Hinspiel`, ko: 'q' + r, leg: 1, m: [] }; placeRound(R1, p, [0], [1200]); const R2 = { d: wdOnOrAfter(dayOf(y, d2[0], d2[1]), wd), n: `${n} zur ${CUPS[C.k].n}, Rückspiel`, ko: 'q' + r, leg: 2, m: [] }; placeRound(R2, [[p[0][1], p[0][0]]], [0], [1200]); C.rounds.push(R1, R2);
  news('spiel', `${n} zur ${CUPS[C.k].n}: Es geht gegen ${g.name} (${(FERN_N[g.land] || ['', '', g.land])[2]}).`); auFreiraum(my.id, [R1, R2]);
}
function auQualiWeiter(k, C) {
  if (C.rounds.some(r => !roundDone(r))) return; const my = myClub(); const w = koWinner(C.rounds[C.rounds.length - 1].m[0]); const [y] = ymd(G.day);
  if (!my || !C.alive.includes(my.id)) { C.win = w; return; }
  if (w === my.id) { cupPay(my, (C.k === 'UCL' ? 0.7e6 : 0.35e6), 'intl'); if (C.rest > 1) { C.rest--; auQualiRunde(C, y); return; } C.win = my.id; auTausch(C.k, C.tausch); return; }
  const tr = { UCL: 'UEL', UEL: 'UECL' }[C.k]; C.win = w;
  if (C.rest === 1 && tr) { const E = G.cups[tr]; const L = E.teams.map(id => G.clubs[id]).filter(c => c && !(c.league && BIG5.includes(c.land)) && auImPool(c)).sort((a, b) => a.str - b.str); news('spiel', `Knapp gescheitert. Trostpflaster: Wir spielen in der ${CUPS[tr].n}.`); auTausch(tr, L[0] && L[0].id); return; }
  if (C.rest === 2 && C.k !== 'UECL') { C.win = null; C.k = 'UECL'; C.rest = 1; news('spiel', 'Ausgeschieden, aber es gibt eine zweite Chance: die Play-offs zur Conference League.'); auQualiRunde(C, y); return; }
  news('spiel', 'Das Abenteuer Europa ist schon in der Qualifikation vorbei. Kopf hoch, Konzentration auf die Liga.');
}
function auTausch(k, raus) { // den Platz des Unterlegenen in der Ligaphase übernehmen
  const C = G.cups[k], my = myClub(); if (!C || !raus || !C.teams.includes(raus)) return; const x = my.id, f = a => a === raus ? x : a; C.teams = C.teams.map(f); C.alive = C.alive.map(f); C.tab[x] = C.tab[raus]; delete C.tab[raus]; if (C.pot) { C.pot[x] = C.pot[raus]; delete C.pot[raus]; } for (const R of C.rounds) for (const m of R.m) { m[0] = f(m[0]); m[1] = f(m[1]); }
  cupPay(my, prz(k).start, 'intl'); coefAdd(my, k === 'UCL' ? 6 : k === 'UEL' ? 1 : 0); auFreiraum(x, C.rounds.filter(r => r.lp)); news('wichtig', `WIR SIND DABEI! ${my.name} spielt in der Ligaphase der ${CUPS[k].n}. ${k === 'UCL' ? 'Holt schon mal die Hymne raus.' : 'Reisepässe bitte bereithalten.'}`); if (typeof chronMoment === 'function') chronMoment(`Für die ${CUPS[k].n} qualifiziert! ✈️`);
}
function auFreiraum(cid, RR) { // Ligaspiele rund um neue Termine verschieben, damit mindestens ein Tag Pause bleibt
  const c = G.clubs[cid], L = c && G.leagues[c.league]; if (!L) return; for (const R of RR) for (const m of R.m) { if (m[0] !== cid && m[1] !== cid) continue; const d = mDay(R, m); for (const r of L.rounds) { if (Math.abs(r.d - d) > 5) continue; for (const q of r.m) { if ((q[0] !== cid && q[1] !== cid) || q[2] != null || Math.abs(mDay(r, q) - d) >= 2) continue; const alt = q[4]; const o = [1, 2, -1, 3, -2, 4, -3].find(o => { q[4] = -99; const t = r.d + o; const ok = t > G.day && !busy(q[0], t, 2) && !busy(q[1], t, 2); q[4] = alt; return ok; }); if (o != null) q[4] = o; } } }
}

// ---------- Kontinentalpokale außerhalb Europas ----------
const AU_KON = { SA: ['KSA', 'Copa Libertadores', 'Libertadores', 3e6, 2.2e6, 17e6], NA: ['KNA', 'CONCACAF Champions Cup', 'Champions Cup', 0.5e6, 0.4e6, 5e6], AS: ['KAS', 'AFC Champions League', 'AFC CL', 0.8e6, 0.6e6, 9e6], AF: ['KAF', 'CAF Champions League', 'CAF CL', 0.7e6, 0.5e6, 4e6] };
const AU_KPL = { BR: 5, AR: 4, US: 4, MX: 5, SA: 3, JP: 3, KR: 3, CN: 2, QA: 2, AE: 2, IR: 2, EG: 2, MA: 2, TN: 2, DZ: 2, ZA: 2 };
for (const k in AU_KON) CUPS[AU_KON[k][0]] = { n: AU_KON[k][1], short: AU_KON[k][2], ic: '🌎', au: 'k', kon: k, f: k === 'NA' ? 0 : 1 };
function auKon(y) {
  const id = auWach(); if (!id || FEL[id].tier !== 1) return; const D = FEL[id], kk = FERN_N[D.land][1]; const K = AU_KON[kk]; const my = myClub(); if (!K || (my ? my.league !== id : !zsAn())) return; const W = G.fe.wach; const nP = AU_KPL[D.land] || 2; const cw = G.cupWin && G.cupWin[NAT_CUP[D.land]];
  let o = W.vr; o = o ? o.map(i => feVoll(i)).filter(Boolean).map(c => c.id) : G.leagues[id].teams.slice().sort((a, b) => G.clubs[b].str - G.clubs[a].str); let Q = o.slice(0, nP); if (cw && o.includes(cw) && !Q.includes(cw)) Q[Q.length - 1] = cw; if (my && !Q.includes(my.id)) return;
  const j = auJ(id), mitte = j && ymd(G.day)[1] >= 6; if (feJahr(id) % 1) return; const T = Q.slice(); const L = []; const lc = { [D.land]: 99 }; for (const f in FEL) { const E = FEL[f]; if (E.tier !== 1 || E.land === D.land || FERN_N[E.land][1] !== kk) continue; G.fe.L[f].forEach(i => L.push([i, feStr(i) + gauss(0, 2), E.land])); } L.sort((a, b) => b[1] - a[1]);
  for (const [i, , l] of L) { if (T.length >= 16) break; if ((lc[l] || 0) >= (AU_KPL[l] || 2)) continue; lc[l] = (lc[l] || 0) + 1; T.push(feWecken(i, true).id); } if (T.length < 16) return;
  const C = G.cups[K[0]] = { id: K[0], rounds: [], tab: {}, alive: T.slice(), win: null, jk: j ? 1 : 0, st: 'lp' }; const s = T.slice().sort((a, b) => G.clubs[b].str - G.clubs[a].str); T.forEach(t => { C.tab[t] = [0, 0, 0, 0, 0]; cupPay(G.clubs[t], K[3], 'intl'); }); const Y = j ? Math.floor(feJahr(id)) : y;
  const dd = (a, m, d) => wdOnOrAfter(dayOf(a, m, d), 2); C.ko = j ? { r16: [dd(Y, 7, 22), dd(Y, 7, 29)], qf: [dd(Y, 8, 26), dd(Y, 9, 2)], sf: [dd(Y, 9, 30), dd(Y, 10, 7)], f: [dayOf(Y, 10, 31)] } : { qf: [dd(Y + 1, 2, 17), dd(Y + 1, 3, 3)], sf: [dd(Y + 1, 4, 7), dd(Y + 1, 4, 21)], f: [satOnOrAfter(dayOf(Y + 1, 5, 9))] };
  if (mitte) { C.st = 'r16'; const p = s.slice(0, 8), q = s.slice(8).sort(() => rnd() - 0.5); auKonKo(C, 'r16', p.map((a, i) => [q[i], a])); C.gr = null; }
  else { const T4 = [0, 1, 2, 3].map(p => s.slice(p * 4, p * 4 + 4).sort(() => rnd() - 0.5)); C.gr = [0, 1, 2, 3].map(i => T4.map(p => p[i])); const ds = j ? [[4, 8], [4, 22], [5, 6], [5, 13], [5, 27], [6, 10]].map(([m, d]) => dd(Y, m, d)) : [[Y, 9, 16], [Y, 9, 30], [Y, 10, 21], [Y, 11, 4], [Y, 11, 25], [Y, 12, 9]].map(([a, m, d]) => dd(a, m, d)); const M = [[[0, 3], [1, 2]], [[2, 0], [3, 1]], [[0, 1], [2, 3]], [[1, 0], [3, 2]], [[3, 0], [2, 1]], [[0, 2], [1, 3]]];
    M.forEach((P, i) => { const R = { d: ds[i], n: `Gruppenphase, ${i + 1}. Spieltag`, lp: 1, m: [] }; placeRound(R, C.gr.flatMap(g => P.map(([a, b]) => [g[a], g[b]])), [0, 0, 1, 1], [1140, 1290], { shifts: [0, -1, 1] }); C.rounds.push(R); }); }
  if (my) news('wichtig', `Wir spielen ${kk === 'NA' ? 'im' : 'in der'} ${K[1]}! ${mitte ? `Achtelfinale: ${G.clubs[C.rounds[0].m.find(m => m.includes(my.id)).slice(0, 2).find(x => x !== my.id)].name}.` : `Unsere Gruppe: ${C.gr.find(g => g.includes(my.id)).filter(x => x !== my.id).map(x => G.clubs[x].name).join(', ')}.`}`);
}
function auKonKo(C, st, P) { if (st === 'f') { const R = { d: C.ko.f[0], n: 'Finale', ko: 'f', final: true, m: [] }; placeRound(R, P, [0], [1260], { neutral: true, shifts: [0, 1, -1, 7] }); C.rounds.push(R); return; } const [a, b] = C.ko[st]; const R1 = { d: a, n: ROUND_N[st] + ', Hinspiel', ko: st, leg: 1, m: [] }; placeRound(R1, P, [0, 0, 1, 1], [1140, 1290]); C.rounds.push(R1); const R2 = { d: b, n: ROUND_N[st] + ', Rückspiel', ko: st, leg: 2, m: [] }; placeRound(R2, P.map(([x, y]) => [y, x]), [0, 0, 1, 1], [1140, 1290]); C.rounds.push(R2); }
function auLp(C, m) { const K = [0, 0, 0].concat(kpGeld(C.id)); const h = C.tab[m[0]], a = C.tab[m[1]]; h[1] += m[2]; h[2] += m[3]; a[1] += m[3]; a[2] += m[2]; h[4]++; a[4]++; const [x, y] = m[2] > m[3] ? [3, 0] : m[2] < m[3] ? [0, 3] : [1, 1]; h[0] += x; a[0] += y; if (x === 3) { h[3]++; cupPay(G.clubs[m[0]], K[3] * 0.12, 'intl'); } if (y === 3) { a[3]++; cupPay(G.clubs[m[1]], K[3] * 0.12, 'intl'); } return null; }
function auKonWeiter(k, C) {
  const my = myClub(), K = AU_KON[CUPS[k].kon]; let W;
  if (C.st === 'lp') { if (C.rounds.some(r => !roundDone(r))) return; const g = C.gr.map(x => wpTab(C, x).slice(0, 2).map(t => t.id)); const P = [[g[1][1], g[0][0]], [g[3][1], g[2][0]], [g[0][1], g[1][0]], [g[2][1], g[3][0]]]; g.flat().forEach(t => cupPay(G.clubs[t], K[4], 'intl')); if (my && C.tab[my.id]) news('spiel', g.flat().includes(my.id) ? `${K[1]}: Viertelfinale! Gegner: ${G.clubs[P.find(p => p.includes(my.id)).find(x => x !== my.id)].name}.` : `${K[1]}: Das Aus in der Gruppenphase.`); C.st = 'qf'; auKonKo(C, 'qf', P); return; }
  const R = C.rounds.filter(r => r.ko === C.st); if (!R.length || R.some(r => !roundDone(r))) return; W = R[R.length - 1].m.map(koWinner).filter(Boolean); const war = my && R[0].m.some(m => m[0] === my.id || m[1] === my.id);
  if (C.st === 'f') { C.win = W[0]; G.cupWin = G.cupWin || {}; G.cupWin[k] = W[0]; cupPay(G.clubs[W[0]], K[5], 'intl'); news('liga', `${G.clubs[W[0]].name} gewinnt ${CUPS[k].f ? 'die' : 'den'} ${K[1]}!`); if (my && W[0] === my.id) cupWinMedia(k); return; }
  const nx = { r16: 'qf', qf: 'sf', sf: 'f' }[C.st]; W.forEach(t => cupPay(G.clubs[t], K[4] * (nx === 'f' ? 3 : 1.4), 'intl')); if (war) news('spiel', W.includes(my.id) ? `${K[1]}: Weiter! ${ROUND_N[nx]} erreicht.` : `${K[1]}: Das Aus im ${ROUND_N[C.st]}.`); const P = []; const w = W.slice(); if (C.st === 'r16') w.sort(() => rnd() - 0.5); while (w.length >= 2) P.push([w.shift(), w.shift()]); C.st = nx; auKonKo(C, nx, P);
}

// ---------- Einhängen in den Tagesablauf ----------
function auWeiter(k, C) { const a = CUPS[k].au; return a === 'po' ? auPoWeiter(k, C) : a === 'q' ? auQualiWeiter(k, C) : a === 'rel' ? relWeiter(k, C) : C.v2 ? kpWeiter(k, C) : auKonWeiter(k, C); }
function auTag() { // täglich
  for (const q in G.leagues) { if (FEL[q]) continue; const L = G.leagues[q]; if (L.teil != null && !L.sg) auTeilen(q); if (AU_F[q] && AU_F[q].po && !L.pos) auPlayoffs(q); }
  const id = auWach(); if (!id || FEL[id].ol) return; const L = G.leagues[id]; if (L.teil != null && !L.sg) auTeilen(id); if (AU_F[id] && AU_F[id].po && !L.pos) auPlayoffs(id); const [, m, d] = ymd(G.day); if ((m === 12 && d >= 12) || (id === 'OZ1' && m >= 6 && L.po && G.cups.OZ1_PO && G.cups.OZ1_PO.win)) auJahresende();
}
function auPokale(y) { const id = auWach(); if (!id || FEL[id].ol) return; const l = FEL[id].land; try { auPokal(l, y); } catch (e) { console.error(e); } }
function auNeuesJahr() { // nach dem Wechsel der Kalenderjahr-Ligen am 1. Januar
  const id = auWach(); if (!id || feKal(id) !== 'j') return; for (const k in G.cups) if (G.cups[k].jk) { for (const c of Object.values(G.clubs)) if (c.pk && G.cups[k].alive.includes(c.id)) removeClub(c, null); delete G.cups[k]; } auPlan(id, feJahr(id)); auPokale(ymd(G.day)[0]); if (G.cupWin) for (const k in G.cupWin) if (/^NP_|^K[SNAF]/.test(k)) delete G.cupWin[k]; news('saison', `Die Saison ${feJahrTxt(id, feJahr(id))} der ${auL(FEL[id].n)} beginnt bald. Zeit für die Vorbereitung!`);
}
// ---------- Namen und Herkunft neuer Spieler ----------
function auName(club) { const l = club && club.land, N = l && FERN_N[l]; if (!N || NAT_MIX[l] || l === 'DE') return null; const fremd = rnd() < clamp((N[0] - 28) / 110, 0.03, 0.4) && club.tier !== 0; if (fremd) return null; const oz = l === 'OZ' && club.fe != null && FEC[club.fe]; const [fn, ln] = feName(oz ? oz.np || N[3] : N[3], rnd); return { fn, ln, nat: oz ? oz.nt : l === 'WA' || l === 'NI' ? 'EN' : l }; }
// ---------- Anzeige ----------
function auZone(id, i, n) { const D = FEL[id]; if (!D || D.ol) return null; const F = AU_F[id] || {}; const auf = edAuf(id); if (auf) return i < auf ? '#2ee59d' : D.un && i >= n - D.dn ? '#ff6b6b' : 'transparent'; if (D.un && i >= n - D.dn) return '#ff6b6b'; if (F.konf) return i === 0 ? '#2ee59d' : 'transparent'; if (F.po) return i < F.po ? '#2ee59d' : 'transparent'; if (FERN_N[D.land][1] === 'EU' && G.coef && !['RU', 'BY'].includes(D.land)) { const S = auPlaetzeEU(D.land)[i]; return S ? { UCL: '#2ee59d', UEL: '#5aa9ff', UECL: '#b58cff' }[S[0]] : 'transparent'; } return i < kpPlaetze(D.land) && D.tier === 1 && AU_KON[FERN_N[D.land][1]] ? '#5aa9ff' : i === 0 ? '#2ee59d' : 'transparent'; }
function auZiel(id, r, n) { const D = FEL[id]; if (!D || D.ol) return null; const F = AU_F[id] || {}; const auf = edAuf(id); const ab = D.un ? D.dn : 0; if (r === 1 && D.tier === 1) return 'Meisterschaft'; if (auf) return r <= auf ? 'Aufstieg' : r <= n * 0.4 ? 'Oberes Drittel' : ab && r > n - ab - 3 ? 'Klassenerhalt' : 'Mittelfeld'; if (F.po) return r <= Math.ceil(F.po / 3) ? 'Titelkampf' : r <= F.po ? 'Play-offs' : 'Anschluss halten'; if (D.tier === 1) { const e = FERN_N[D.land][1] === 'EU'; const k = e ? (G && G.coef ? auPlaetzeEU(D.land).length : 4) : kpPlaetze(D.land); if (r <= k) return e ? 'Europapokal' : AU_KON[FERN_N[D.land][1]][2]; } return r > n - Math.max(ab, 1) - Math.ceil(n * 0.15) ? (ab ? 'Klassenerhalt' : 'Nicht Letzter werden') : 'Mittelfeld'; }

// ---------- Vereinswechsel über Ligagrenzen ----------
function auRuhe() { // die bisher erwachte Liga schläft wieder ein, auch der alte eigene Verein (nachdem er freigegeben ist)
  const F = G.fe, W = F && F.wach; if (!W) return; const L = G.leagues[W.id]; const n = new Set(F.L[W.id]); for (const id of L ? L.teams : []) { const c = G.clubs[id]; if (!c) continue; const i = c.fe != null ? c.fe : feIdx(c.name); if (i >= 0 && !n.has(i)) { F.L[W.id].push(i); n.add(i); } }
  for (const k in G.cups) if (k === W.id + '_PO' || (k.startsWith('NP_') && FEL[W.id] && k === NAT_CUP[FEL[W.id].land]) || k === 'QUAL') delete G.cups[k]; else if (KP[k]) kpZurueck(k);
  const eu = new Set(); for (const k in G.cups) { const C = G.cups[k]; (C.alive || []).concat(C.teams || []).forEach(x => eu.add(x)); for (const r of C.rounds || []) for (const m of r.m) if (m[2] == null) { eu.add(m[0]); eu.add(m[1]); } }
  if (L) for (const id of L.teams.slice()) { const c = G.clubs[id]; if (c && eu.has(id)) { c.league = null; c.nation = c.nation || c.land; if (!G.europe.includes(id)) G.europe.push(id); } }
  auAufloesen(W.id); delete F.wach; _ft = {}; _fp = {}; _fv = null;
}
const auPause = () => { const [, m, d] = ymd(G.day); return m === 6 || (m === 5 && d > 24); };
function auWechsel(v, lid, role) { // v: Vereins-ID oder #Nummer eines schlafenden Vereins; gibt bei Ablehnung einen Text zurück
  let c = v[0] === '#' ? null : G.clubs[v]; const fern = !c || !c.league; const i = c ? (c.fe != null ? c.fe : feIdx(c.name)) : +v.slice(1);
  if (fern) { if (auPause()) return 'Die Saison ist gerade vorbei. Ab dem 1. Juli kannst du hier anfangen.'; const W = G.fe.wach; const alt = G.jobs[0].club; G.jobs[0].club = null; if (W && W.id !== lid) auRuhe(); G.jobs[0].club = alt && G.clubs[alt] ? alt : null; auWecke(lid, i); c = feVoll(i); }
  if (!c) return 'Dieser Verein ist gerade nicht zu haben.'; if (!G.vb && typeof vbInit === 'function') { G.jobs[0].club = c.id; vbInit(); G.jobs[0].club = null; }
  const V = G.vb; if (V && typeof takeJob === 'function') { V.jobs = [{ club: c.id, role: role || myRole(), d: G.day, exp: G.day + 12 }]; takeJob(0); } else { G.jobs[0].club = c.id; welcome(c); } return c;
}
function auAngebot(my) { // Jobangebot aus einer anderen Ecke der Welt
  const L = Object.keys(FEL).filter(id => !FEL[id].ol && FEL[id].tier <= 2 && !(G.fe.wach && G.fe.wach.id === id)); for (let q = 0; q < 40; q++) { const id = pick(L), i = pick(G.fe.L[id] || []); if (i == null || feVoll(i)) continue; const s = feStr(i); if (s < my.str - 4 || s > my.str + 5) continue; return [i, id]; } return null;
}
