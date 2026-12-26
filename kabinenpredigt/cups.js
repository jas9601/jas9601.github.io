// Kabinenpredigt – Pokale und Europapokale: DFB-Pokal, nationale Pokale im Ausland, Champions League, Europa League, Conference League, Ligen-Koeffizient
'use strict';

const CUPS = {
  DFB: { n: 'DFB-Pokal', short: 'DFB-Pokal', land: 'DE', ic: '🏆', nat: true },
  FAC: { n: 'FA Cup', short: 'FA Cup', land: 'EN', ic: '🏆', nat: true, lg: 'PL' },
  CDR: { n: 'Copa del Rey', short: 'Copa del Rey', land: 'ES', ic: '🏆', nat: true, lg: 'LL' },
  CIT: { n: 'Coppa Italia', short: 'Coppa Italia', land: 'IT', ic: '🏆', nat: true, lg: 'SA' },
  CDF: { n: 'Coupe de France', short: 'Coupe de France', land: 'FR', ic: '🏆', nat: true, lg: 'L1' },
  UCL: { n: 'Champions League', short: 'Champions League', ic: '⭐', eu: 1, md: 8 },
  UEL: { n: 'Europa League', short: 'Europa League', ic: '🟠', eu: 2, md: 8 },
  UECL: { n: 'Conference League', short: 'Conference League', ic: '🟢', eu: 3, md: 6 },
  TEST: { n: 'Testspiel', short: 'Testspiel', ic: '🤝', test: true },
};
const NAT_CUP = { DE: 'DFB', EN: 'FAC', ES: 'CDR', IT: 'CIT', FR: 'CDF' };
const BIG5 = ['EN', 'IT', 'ES', 'DE', 'FR'];
const LG_OF_NAT = { DE: 'BL1', EN: 'PL', ES: 'LL', IT: 'SA', FR: 'L1' };
// Prämien (gerundet, Größenordnung der Saison 2024/25)
const PRIZE = {
  DFB: { r: [0.21e6, 0.42e6, 0.84e6, 1.68e6, 3.36e6], win: 4.3e6, fin: 2.9e6 },
  NAT: { r: [0.1e6, 0.5e6, 1e6, 2e6], win: 3e6, fin: 1.5e6 },
  UCL: { start: 18.6e6, w: 2.1e6, d: 0.7e6, po: 1e6, r16: 11e6, qf: 12.5e6, sf: 15e6, f: 18.5e6, win: 6.5e6, rank: 0.275e6 },
  UEL: { start: 4.3e6, w: 0.45e6, d: 0.15e6, po: 0.3e6, r16: 1.75e6, qf: 2.5e6, sf: 4e6, f: 6e6, win: 4e6, rank: 0.07e6 },
  UECL: { start: 3.2e6, w: 0.4e6, d: 0.13e6, po: 0.2e6, r16: 0.8e6, qf: 1.3e6, sf: 2.5e6, f: 4e6, win: 3e6, rank: 0.03e6 },
};
// Koeffizient: Startwerte (Punkte je Saison, ältestes zuerst), grob am realen Stand orientiert
const COEF0 = { EN: [21.0, 23.1, 23.0, 21.4, 26.0], IT: [15.9, 22.4, 21.0, 21.9, 19.0], ES: [18.4, 16.6, 22.0, 18.8, 19.5], DE: [16.0, 18.9, 17.9, 19.3, 18.0], FR: [11.7, 18.7, 10.5, 17.0, 15.5], PT: [10.9, 14.2, 13.7, 11.5, 12.8], NL: [13.6, 12.8, 13.0, 15.6, 11.0], BE: [9.6, 13.4, 11.9, 12.0, 10.5], TR: [8.3, 9.7, 11.0, 12.5, 10.8], CZ: [7.8, 9.9, 11.5, 9.5, 8.6], SC: [7.4, 8.8, 7.6, 8.5, 9.0], AT: [10.6, 8.9, 8.4, 6.7, 7.9], GR: [6.8, 8.0, 7.6, 13.4, 9.1], NO: [6.5, 7.4, 6.6, 9.8, 12.8], DK: [7.1, 8.4, 7.9, 6.8, 8.2], CH: [5.9, 8.5, 6.6, 8.0, 7.4], HR: [5.6, 7.4, 6.3, 6.5, 5.8], RS: [6.9, 5.8, 6.4, 4.8, 5.9], PL: [4.6, 5.9, 5.4, 8.4, 7.2], UA: [6.6, 4.4, 7.0, 4.1, 5.6], SE: [4.2, 5.8, 5.0, 4.4, 6.1], HU: [4.4, 5.6, 4.7, 5.9, 5.0], SK: [3.3, 4.3, 4.7, 5.2, 4.3] };
const LP0 = { EN: 100, ES: 88, IT: 85, DE: 82, FR: 74, PT: 66, NL: 65, TR: 62, BE: 60 };
const ROUND_N = { po: 'Play-offs', r16: 'Achtelfinale', qf: 'Viertelfinale', sf: 'Halbfinale', f: 'Finale' };
const AMAT_PRE = ['SV', 'TSV', 'FC', 'SpVgg', 'TuS', 'VfL', 'SC', 'FSV', 'Eintracht', 'Germania', 'Blau-Weiß', 'Rot-Weiß', 'SG', 'Viktoria', 'Union', 'Fortuna', 'BSV', 'VfR'];
const AMAT_ORT = ['Hinterdorf', 'Kleinbergen', 'Oberwiesen', 'Moorhausen', 'Lindenau', 'Birkenfeld', 'Wendelsheim', 'Gerstenbach', 'Altmühlen', 'Rabenstein', 'Sonnewalde', 'Kirchberg', 'Eichenried', 'Haselbach', 'Talheim', 'Brunnstadt', 'Weidenau', 'Grünhagen', 'Falkenried', 'Holzkirchen-Ost', 'Mühlbach', 'Seeberg', 'Erlenhof', 'Rosental', 'Wiesentheid', 'Schwanenfeld', 'Neustadt am Kiel', 'Bergheim-Süd', 'Hammerbrook', 'Lerchenfeld'];
// Zusätzliche Europa-Vereine (damit alle drei Wettbewerbe voll werden)
const EUROPE_EXTRA = [
  ['Vitória SC', 'VSC', '#ffffff', '#000000', 69, 'PT'], ['FC Famalicão', 'FAM', '#0033a0', '#ffffff', 65, 'PT'], ['Rio Ave', 'RAV', '#006b3f', '#ffffff', 63, 'PT'],
  ['FC Utrecht', 'UTR', '#e30613', '#ffffff', 69, 'NL'], ['Go Ahead Eagles', 'GAE', '#e30613', '#ffd200', 66, 'NL'], ['SC Heerenveen', 'HEE', '#0057a8', '#ffffff', 65, 'NL'], ['NEC Nijmegen', 'NEC', '#c8102e', '#00843d', 66, 'NL'],
  ['KRC Genk', 'GNK', '#0046ad', '#ffffff', 72, 'BE'], ['KAA Gent', 'GNT', '#003da5', '#ffffff', 70, 'BE'], ['Royal Antwerp', 'ANT', '#c8102e', '#ffffff', 69, 'BE'], ['Standard Lüttich', 'STL', '#e30613', '#ffffff', 66, 'BE'], ['Cercle Brügge', 'CER', '#007a33', '#000000', 65, 'BE'],
  ['Trabzonspor', 'TRA', '#7a1e3a', '#4fb3e8', 71, 'TR'], ['Başakşehir', 'IBFK', '#f37021', '#1f2a44', 69, 'TR'], ['Samsunspor', 'SAM', '#e30613', '#ffffff', 66, 'TR'],
  ['Panathinaikos', 'PAO', '#007a33', '#ffffff', 72, 'GR'], ['Aris Saloniki', 'ARI', '#ffd200', '#000000', 66, 'GR'],
  ['Heart of Midlothian', 'HEA', '#7a1e3a', '#ffffff', 66, 'SC'], ['Aberdeen', 'ABE', '#e30613', '#ffffff', 65, 'SC'], ['Hibernian', 'HIB', '#007a33', '#ffffff', 65, 'SC'],
  ['Rapid Wien', 'RAP', '#007a33', '#ffffff', 68, 'AT'], ['Austria Wien', 'FAK', '#5b2c86', '#ffffff', 67, 'AT'], ['Wolfsberger AC', 'WAC', '#000000', '#ffffff', 65, 'AT'],
  ['Molde FK', 'MOL', '#003da5', '#ffffff', 67, 'NO'], ['Rosenborg', 'RBK', '#000000', '#ffffff', 66, 'NO'], ['SK Brann', 'BRA', '#e30613', '#ffffff', 67, 'NO'],
  ['Brøndby IF', 'BIF', '#ffd200', '#003da5', 68, 'DK'], ['FC Nordsjælland', 'FCN', '#e30613', '#ffd200', 66, 'DK'], ['Aarhus GF', 'AGF', '#ffffff', '#003da5', 65, 'DK'],
  ['Djurgårdens IF', 'DIF', '#003da5', '#e30613', 67, 'SE'], ['Hammarby IF', 'HAM', '#007a33', '#ffffff', 66, 'SE'], ['BK Häcken', 'HAC', '#ffd200', '#000000', 66, 'SE'],
  ['Servette FC', 'SER', '#7a1e3a', '#ffffff', 67, 'CH'], ['FC Lugano', 'LUG', '#000000', '#ffffff', 67, 'CH'], ['FC St. Gallen', 'FCSG', '#007a33', '#ffffff', 65, 'CH'],
  ['Dynamo Kiew', 'DYN', '#ffffff', '#003da5', 70, 'UA'], ['Viktoria Pilsen', 'PLZ', '#e30613', '#003da5', 70, 'CZ'], ['Hajduk Split', 'HAJ', '#ffffff', '#003da5', 67, 'HR'], ['HNK Rijeka', 'RIJ', '#ffffff', '#0057a8', 66, 'HR'],
  ['Partizan Belgrad', 'PAR', '#000000', '#ffffff', 68, 'RS'], ['Lech Posen', 'LPO', '#003da5', '#ffffff', 67, 'PL'], ['Jagiellonia Białystok', 'JAG', '#ffd200', '#e30613', 66, 'PL'], ['Raków Częstochowa', 'RKC', '#e30613', '#0057a8', 66, 'PL'],
  ['Puskás Akadémia', 'PUS', '#ffd200', '#003da5', 63, 'HU'], ['DAC Dunajská Streda', 'DAC', '#ffd200', '#003da5', 63, 'SK'],
];

// ---------- Hilfen ----------
const cNat = c => c ? (BIG5.includes(c.land) && c.league ? c.land : (c.nation || c.land)) : null;
const wdOnOrAfter = (n, wd) => n + ((wd - wday(n) + 7) % 7);
const isCup = lid => !!(G.cups && G.cups[lid]);
function rLabel(lid, r) { if (isCup(lid)) { const R = G.cups[lid].rounds[r]; return R ? R.n : ''; } return `${r + 1}. Spieltag`; }
function cupName(lid) { return CUPS[lid] ? CUPS[lid].n : ''; }
function busy(cid, day, gap = 2) {
  for (const lid in G.leagues) for (const r of G.leagues[lid].rounds) { if (Math.abs(r.d - day) > 8) continue; for (const m of r.m) if ((m[0] === cid || m[1] === cid) && Math.abs(mDay(r, m) - day) < gap) return true; }
  for (const k in G.cups) for (const r of G.cups[k].rounds) { if (Math.abs(r.d - day) > 8) continue; for (const m of r.m) if ((m[0] === cid || m[1] === cid) && Math.abs(mDay(r, m) - day) < gap) return true; }
  return false;
}
// Spiele einer Runde terminieren: Tage verteilen, Kollisionen mit Ligaspielen vermeiden
function placeRound(R, pairs, offs, times, opts = {}) {
  // ganze Runde verschieben, wenn viele Teams an diesem Termin keinen Platz haben
  if (opts.shifts) {
    const d0 = R.d; let best = 0, bf = 1e9;
    for (const sh of opts.shifts) {
      let f = 0; pairs.forEach(([h, a], i) => { const base = offs[i % offs.length]; if (![0, 1, -1, 2, -2].some(t => !busy(h, d0 + sh + base + t, 2) && !busy(a, d0 + sh + base + t, 2))) f++; });
      if (f < bf) { bf = f; best = sh; } if (!f) break;
    }
    R.d = d0 + best;
  }
  R.m = [];
  pairs.forEach(([h, a], i) => {
    // mindestens ein freier Tag zwischen zwei Spielen, möglichst zwei
    const base = offs[i % offs.length]; let off = null;
    const tries = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5].map(d => base + d);
    for (const gap of [3, 2]) { for (const t of tries) { if (!busy(h, R.d + t, gap) && !busy(a, R.d + t, gap)) { off = t; break; } } if (off != null) break; }
    if (off == null) off = base;
    R.m.push([h, a, null, null, off, times[i % times.length], null, opts.neutral ? 1 : 0]);
  });
}
function cupPay(c, amt, key) {
  if (!c || !amt || !G.v3) return;
  const o = typeof orgOf === 'function' ? orgOf(c) : c;
  o.money += amt; if (typeof book === 'function') { book(o, key || 'pokal', amt); book(o, 'ops', amt * 0.3); } o.money -= amt * 0.3;
}

// ---------- Saisonstart: alle Wettbewerbe anlegen ----------
function cupsSeason(q) {
  if (!G.coef) coefInit();
  const bl = {}; for (const k in G.cups || {}) if (G.cups[k].jk) bl[k] = G.cups[k]; G.cups = bl; const nb = Object.keys(bl).length; // Pokale der Kalenderjahr-Ligen laufen über den Sommer weiter
  const y = G.season; try { pzJahr(); } catch (e) { console.error(e); }
  cupDFB(y, q);
  for (const nat of ['EN', 'ES', 'IT', 'FR']) cupNat(NAT_CUP[nat], nat, y);
  if (!q) q = cupQualify(null); auQuali(q); edGast(q);
  for (const k of ['UCL', 'UEL', 'UECL']) cupEU(k, q[k] || [], y);
  auQualiStart(y); { const w = auWach(); if (w && (!auJ(w) || (G.fe.wach.mitte && !nb))) auPokale(y); if (w) delete G.fe.wach.mitte; }
  G.v5s = G.season; try { lcSaison(y); scSaison(); tvJahr(); } catch (e) { console.error(e); }
}
// Qualifikation aus der Abschlusstabelle (oder Stärke in der ersten Saison)
function cupQualify(T) {
  const out = { UCL: [], UEL: [], UECL: [], bl3: [] };
  const order = lid => T && T[lid] ? T[lid].slice() : (G.leagues[lid] ? G.leagues[lid].teams.slice().sort((a, b) => G.clubs[b].str - G.clubs[a].str) : []);
  const rank = coefRank(); const last = coefLast();
  const eps = Object.keys(last).filter(n => BIG5.includes(n)).sort((a, b) => last[b] - last[a]).slice(0, 2);
  const taken = new Set();
  for (const nat of BIG5) {
    const lid = LG_OF_NAT[nat]; const o = order(lid).filter(id => G.clubs[id] && !G.clubs[id].ii);
    const ri_ = rank.indexOf(nat); const ncl = (ri_ < 4 ? 4 : 3) + (eps.includes(nat) ? 1 : 0);
    const ep = edPlatz(nat); let i = 0; const take = (arr) => { while (i < o.length && taken.has(o[i])) i++; if (i < o.length) { arr.push(o[i]); taken.add(o[i]); i++; } };
    if (ep) { const cw = G.cupWin && G.cupWin[NAT_CUP[nat]]; const cwOk = cw && G.clubs[cw] && G.clubs[cw].league === lid; for (let k = 0; k < ep[0]; k++) take(out.UCL); for (let k = 0; k < ep[1]; k++) { if (!k && cwOk && !taken.has(cw)) { out.UEL.push(cw); taken.add(cw); } else take(out.UEL); } for (let k = 0; k < ep[2]; k++) take(out.UECL); continue; }
    for (let k = 0; k < ncl; k++) take(out.UCL);
    take(out.UEL);
    const cw = G.cupWin && G.cupWin[NAT_CUP[nat]]; if (cw && G.clubs[cw] && !taken.has(cw) && G.clubs[cw].league === lid) { out.UEL.push(cw); taken.add(cw); } else take(out.UEL);
    const lw = nat === 'EN' && G.cupWin && G.cupWin.LC_EN; if (lw && G.clubs[lw] && G.clubs[lw].league === lid && !taken.has(lw)) { out.UECL.push(lw); taken.add(lw); } else take(out.UECL); /* der EFL-Cup-Sieger spielt Conference League */
  }
  if (T && T.BL3) out.bl3 = T.BL3.filter(id => G.clubs[id] && !G.clubs[id].ii).slice(0, 4);
  return out;
}
function euFill(k, list) {
  const N = edEu(k, 'a').n; const need = N - list.length; if (need <= 0) return list.slice(0, N);
  const used = new Set(); for (const kk of ['UCL', 'UEL', 'UECL']) for (const id of (G._euUsed || [])) used.add(id);
  const pool = G.europe.filter(id => G.clubs[id] && !used.has(id) && auImPool(G.clubs[id]) && !edRaus(G.clubs[id])).sort((a, b) => (G.clubs[b].str + gauss(0, 2.5)) - (G.clubs[a].str + gauss(0, 2.5)));
  if (G.fe && pool.length < need) for (const i of auNachruecker(need - pool.length)) { const c = feWecken(i); G.europe.push(c.id); pool.push(c.id); }
  const add = pool.slice(0, need); G._euUsed = (G._euUsed || []).concat(add);
  let res = list.concat(add);
  if (res.length < N) { // zu wenige Europa-Vereine: weitere Teams aus den großen Ligen nach Koeffizient
    const taken = new Set(); for (const k2 in G.cups) (G.cups[k2].teams || []).forEach(id => taken.add(id)); res.forEach(id => taken.add(id));
    for (const nat of coefRank().filter(n => BIG5.includes(n))) { const L = G.leagues[LG_OF_NAT[nat]]; if (!L) continue; const o = table(LG_OF_NAT[nat]).map(t => t.id).filter(id => !taken.has(id) && !G.clubs[id].ii); if (edPlatz(nat)) continue; while (res.length < N && o.length) { const id = o.shift(); res.push(id); taken.add(id); } if (res.length >= N) break; }
    for (const id in G.leagues) { if (res.length >= N) break; for (const c of G.leagues[id].teams.slice().sort((a, b) => G.clubs[b].str - G.clubs[a].str)) { if (res.length >= N) break; if (!taken.has(c) && !G.clubs[c].ii && BIG5.includes(G.clubs[c].land) && !edPlatz(G.clubs[c].land)) { res.push(c); taken.add(c); } } } /* Notnagel, damit das Feld immer voll wird */
    if (res.length % 2) res.pop();
  }
  return res.slice(0, N);
}
function cupEU(k, list, y) {
  if (k === 'UCL') G._euUsed = [];
  const teams = euFill(k, list.filter(id => G.clubs[id]));
  const C = { id: k, teams, rounds: [], st: 'lp', tab: {}, alive: teams.slice(), win: null };
  const X = edEu(k, 'a'); let md = X.md; const wd = k === 'UCL' ? 1 : 3; // Dienstag/Mittwoch oder Donnerstag
  const datesCL = [[y, 9, 15], [y, 9, 29], [y, 10, 20], [y, 11, 3], [y, 11, 24], [y, 12, 8], [y + 1, 1, 19], [y + 1, 1, 26]];
  const datesCO = [[y, 10, 1], [y, 10, 22], [y, 11, 5], [y, 11, 26], [y, 12, 10], [y, 12, 17]];
  if (md > 8) datesCL.splice(2, 0, ...[[y, 10, 6], [y, 10, 27]].slice(0, md - 8)); if (md > 6) datesCO.push([y + 1, 1, 21], [y + 1, 1, 28]);
  const ds = ((md === 6 && k === 'UECL') ? datesCO : md === 6 ? datesCL.slice(0, 6) : datesCL.slice(0, Math.max(md, 1))).map(([a, b, c]) => wdOnOrAfter(dayOf(a, b, c), wd));
  G.cups[k] = C; // vor dem Ansetzen eintragen, damit eigene Spieltage berücksichtigt werden
  coefClubInit(); const seed = teams.slice().sort((a, b) => clubCoef5(b) - clubCoef5(a)); const nPot = X.f === 'gruppen' ? 4 : md === 6 && teams.length % 6 === 0 ? 6 : md % 4 === 0 && teams.length % 4 === 0 ? 4 : md % 2 === 0 && teams.length % 2 === 0 ? 2 : 1, per = teams.length / nPot; const pot = {}; seed.forEach((id, i) => pot[id] = Math.floor(i / per)); C.pot = pot; /* Lostöpfe nach dem 5-Jahres-Koeffizienten */
  let pairs = X.f === 'liga' ? leaguePhasePairs(teams, md, nPot > 1 ? pot : null, nPot) : [];
  if (X.f === 'gruppen' && teams.length % 4 === 0) { pairs = edGruppen(C, teams, pot); C.fo = 'gr'; }
  if (X.f === 'ko') { C.fo = 'ko'; C.st = 'los'; }
  C.x = [teams.length, md];
  pairs.forEach((ps, i) => { const R = { d: ds[i], n: `${C.fo === 'gr' ? 'Gruppenphase' : 'Ligaphase'}, ${i + 1}. Spieltag`, lp: 1, m: [] }; placeRound(R, ps, k === 'UCL' ? [0, 0, 1, 1] : [0], k === 'UCL' ? [1125, 1260, 1260, 1260] : [1125, 1260]); C.rounds.push(R); });
  C.ko = { po: [[y + 1, 2, 10], [y + 1, 2, 17]], r16: [[y + 1, 3, 3], [y + 1, 3, 10]], qf: [[y + 1, 4, 7], [y + 1, 4, 14]], sf: [[y + 1, 4, 28], [y + 1, 5, 5]] };
  if (C.fo === 'ko') { C.ko.po = [[y, 9, 15], [y, 9, 29]]; C.ko.r16 = [[y, 11, 3], [y, 11, 24]]; }
  const lastBL = G.leagues.BL1 ? Math.max(dayOf(y + 1, 5, 15), G.leagues.BL1.rounds[G.leagues.BL1.rounds.length - 1].d) : dayOf(y + 1, 5, 20);
  C.fd = k === 'UCL' ? Math.min(lastBL + 14, dayOf(y + 1, 5, 31)) : wdOnOrAfter(dayOf(y + 1, 5, k === 'UEL' ? 17 : 23), 2);
  if (wday(C.fd) !== 5 && k === 'UCL') C.fd = satOnOrAfter(C.fd - 6);
  for (const id of teams) { C.tab[id] = [0, 0, 0, 0, 0]; cupPay(G.clubs[id], prz(k).start, 'intl'); coefAdd(G.clubs[id], k === 'UCL' ? 6 : k === 'UEL' ? 1 : 0); }
  coefPillar(k, teams);
  G.cups[k] = C;
}
// 8 (oder 6) Gegner je Team: keine Wiederholung, möglichst kein Duell aus demselben Land
function leaguePhasePairs(teams, md, pot, nPot) {
  if (pot) { const r = leaguePhasePairs0(teams, md, pot, nPot); if (r.length) return r; } /* mit Lostöpfen: gegen jeden Topf gleich oft */
  return leaguePhasePairs0(teams, md);
}
function leaguePhasePairs0(teams, md, pot, nPot) {
  const perPot = pot ? md / nPot : 0;
  for (let att = 0; att < (pot ? 160 : 40); att++) {
    const played = new Set(); const home = {}; teams.forEach(t => home[t] = 0); const rounds = []; let ok = true; const pc = {}; if (pot) teams.forEach(t => pc[t] = new Array(nPot).fill(0));
    for (let r = 0; r < md && ok; r++) {
      let done = false;
      for (let t2 = 0; t2 < 60 && !done; t2++) {
        const free = teams.slice().sort(() => rnd() - 0.5); const ps = []; const used = new Set(); let fail = false;
        for (const a of free) {
          if (used.has(a)) continue;
          const cands = free.filter(b => b !== a && !used.has(b) && !played.has(a + '|' + b) && (cNat(G.clubs[a]) !== cNat(G.clubs[b]) || t2 > 40) && (!pot || (pc[a][pot[b]] < perPot && pc[b][pot[a]] < perPot)));
          if (!cands.length) { fail = true; break; }
          const b = cands[0]; used.add(a); used.add(b);
          ps.push(home[a] <= home[b] ? [a, b] : [b, a]);
        }
        if (!fail && ps.length === teams.length / 2) { done = true; for (const [h, a] of ps) { played.add(h + '|' + a); played.add(a + '|' + h); home[h]++; if (pot) { pc[h][pot[a]]++; pc[a][pot[h]]++; } } rounds.push(ps); }
      }
      if (!done) ok = false;
    }
    if (ok) return rounds;
  }
  return [];
}
function lpTable(C) { return Object.keys(C.tab).map(id => ({ id, p: C.tab[id][0], gd: C.tab[id][1] - C.tab[id][2], gf: C.tab[id][1], w: C.tab[id][3], sp: C.tab[id][4] })).sort((a, b) => b.p - a.p || b.gd - a.gd || b.gf - a.gf || (G.clubs[b.id].str - G.clubs[a.id].str)); }

// DFB-Pokal: 64 Teams, Amateure mit Heimrecht
function amatClub() {
  if (G.fe) { const wach = new Set(Object.values(G.clubs).map(c => c.name)); const ids = Object.keys(FEL).filter(id => FEL[id].ol && !(G.fe.wach && G.fe.wach.id === id)); for (let q = 0; q < 12; q++) { const T = G.fe.L[pick(ids)]; const i = T[ri(0, Math.min(5, T.length - 1))]; const n = feC(i).n; if (/ I+$/.test(n) || wach.has(n)) continue; const c = addClub(feDef(i), null, { land: 'DE', fe: i }); c.amat = true; _fv = null; return c.id; } }
  const nm = `${pick(AMAT_PRE)} ${pick(AMAT_ORT)}`;
  const cols = [['#003da5', '#ffffff'], ['#e30613', '#ffffff'], ['#007a33', '#ffffff'], ['#000000', '#ffd200'], ['#ffffff', '#003da5'], ['#5b2c86', '#ffffff']];
  const [c1, c2] = pick(cols);
  const c = addClub([nm, nm.split(' ').pop().slice(0, 3).toUpperCase(), c1, c2, Math.round(clamp(gauss(43, 3), 36, 50))], null, { land: 'DE' });
  c.amat = true; return c.id;
}
function cupDFB(y, q) {
  const bl1 = (G.leagues.BL1 || { teams: [] }).teams, bl2 = (G.leagues.BL2 || { teams: [] }).teams;
  const bl3all = ((G.leagues.BL3 || { teams: [] }).teams).filter(id => !G.clubs[id].ii);
  const bl3 = (q && q.bl3 && q.bl3.length ? q.bl3 : []).filter(id => bl3all.includes(id));
  for (const id of bl3all.slice().sort((a, b) => G.clubs[b].str - G.clubs[a].str)) { if (bl3.length >= 4) break; if (!bl3.includes(id)) bl3.push(id); }
  const pros = bl1.concat(bl2.slice().sort((a, b) => G.clubs[b].str - G.clubs[a].str)).filter(id => !G.clubs[id].ii).slice(0, 60 - (bl1.length > 40 ? 0 : 0)); const nPro = pros.length;
  const amat = [];
  const others3 = bl3all.filter(id => !bl3.includes(id)).sort(() => rnd() - 0.5).slice(0, 3); amat.push(...others3);
  const rl = []; for (const lid in G.leagues) { const L = LEAGUES.find(l => l.id === lid); if (L && L.tier === 4 && L.land === 'DE') rl.push(...G.leagues[lid].teams.filter(id => !G.clubs[id].ii)); }
  rl.sort((a, b) => (G.clubs[b].str + gauss(0, 4)) - (G.clubs[a].str + gauss(0, 4)));
  amat.push(...rl.slice(0, 13));
  while (amat.length && amat.length > 64 - nPro - bl3.length) amat.pop();
  while (amat.length < 64 - nPro - bl3.length) amat.push(amatClub());
  const pot1 = pros.slice().sort(() => rnd() - 0.5), pot2 = bl3.concat(amat).sort(() => rnd() - 0.5);
  const pairs = []; while (pot2.length && pot1.length) pairs.push([pot2.pop(), pot1.pop()]);
  while (pot1.length >= 2) { const a = pot1.pop(), b = pot1.pop(); pairs.push(rnd() < 0.5 ? [a, b] : [b, a]); }
  const C = { id: 'DFB', rounds: [], alive: pairs.flat(), st: 1, win: null };
  const sat = satOnOrAfter(dayOf(y, 8, 14));
  G.cups.DFB = C;
  const R = { d: sat, n: '1. Runde', m: [] };
  placeRound(R, pairs, [-1, -1, 0, 0, 0, 0, 0, 1, 1, 1, 2], [1245, 1080, 930, 930, 930, 1110, 1245, 930, 1110, 1245, 1125]);
  C.rounds.push(R);
  const lastBL = G.leagues.BL1 ? Math.max(dayOf(y + 1, 5, 15), G.leagues.BL1.rounds[G.leagues.BL1.rounds.length - 1].d) : dayOf(y + 1, 5, 16);
  C.dates = [wdOnOrAfter(dayOf(y, 10, 27), 1), wdOnOrAfter(dayOf(y, 12, 1), 1), wdOnOrAfter(dayOf(y + 1, 2, 2), 1), wdOnOrAfter(dayOf(y + 1, 4, 20), 1), Math.min(lastBL + 7, dayOf(y + 1, 5, 30))];
  C.names = ['2. Runde', 'Achtelfinale', 'Viertelfinale', 'Halbfinale', 'Finale'];
  G.cups.DFB = C;
}
// Nationale Pokale im Ausland (vereinfacht: Erstligisten)
function cupNat(k, nat, y) {
  if (auPokal(nat, y)) return; const lid = LG_OF_NAT[nat]; if (!G.leagues[lid]) return;
  const t = G.leagues[lid].teams.slice().sort((a, b) => G.clubs[b].str - G.clubs[a].str);
  const nPre = Math.max(0, 2 * (t.length - 16)); const pre = t.slice(t.length - nPre).sort(() => rnd() - 0.5); const bye = t.slice(0, t.length - nPre);
  const C = { id: k, rounds: [], alive: t.slice(), st: 0, win: null, bye: [] };
  const lastL = Math.max(dayOf(y + 1, 5, 15), G.leagues[lid].rounds[G.leagues[lid].rounds.length - 1].d);
  C.dates = [wdOnOrAfter(dayOf(y, 10, 28), 2), wdOnOrAfter(dayOf(y + 1, 1, 13), 2), wdOnOrAfter(dayOf(y + 1, 2, 24), 2), wdOnOrAfter(dayOf(y + 1, 4, 14), 2), Math.min(lastL + 7, dayOf(y + 1, 5, 30))];
  C.names = ['1. Runde', 'Achtelfinale', 'Viertelfinale', 'Halbfinale', 'Finale'];
  if (pre.length >= 2) {
    const pairs = []; while (pre.length >= 2) pairs.push([pre.pop(), pre.pop()]);
    C.bye = bye.concat(pre);
    const R = { d: C.dates[0], n: C.names[0], m: [] }; placeRound(R, pairs, [0, 0, 1], [1125, 1260, 1260], { shifts: [0, 7, -7, 1, -1, 14] }); C.rounds.push(R); C.st = 1;
  } else { C.bye = t; C.st = 0; }
  G.cups[k] = C;
}

// ---------- Ergebnisse ----------
function koDecide(m) {
  const H = G.clubs[m[0]], A = G.clubs[m[1]];
  const ph = clamp(0.5 + ((H ? H.str : 50) - (A ? A.str : 50)) * 0.012, 0.2, 0.8);
  if (rnd() < 0.33) { const w = rnd() < ph ? m[0] : m[1]; if (w === m[0]) m[2]++; else m[3]++; return { w, x: 'n.V.' }; }
  const w = rnd() < 0.5 + (ph - 0.5) * 0.4 ? m[0] : m[1]; const a = ri(3, 5), b = Math.max(1, a - ri(1, 2));
  return { w, x: 'i.E.', ps: w === m[0] ? `${a}:${b}` : `${b}:${a}` };
}
// Wird nach jedem Pokalspiel aufgerufen (aus recordResult)
function cupResult(lid, rIdx, m) {
  const C = G.cups[lid]; const R = C.rounds[rIdx]; const k = lid;
  const H = G.clubs[m[0]], A = G.clubs[m[1]];
  if (CUPS[k].wm) return wpResult(C, R, m);
  if (CUPS[k].au && R.lp) return auLp(C, m);
  if (R.lp) { // Ligaphase
    const t = C.tab; const h = t[m[0]], a = t[m[1]];
    if (h && a) { h[1] += m[2]; h[2] += m[3]; a[1] += m[3]; a[2] += m[2]; h[4]++; a[4]++;
      if (m[2] > m[3]) { h[0] += 3; h[3]++; cupPay(H, prz(k).w, 'intl'); coefAdd(H, 2); } else if (m[2] < m[3]) { a[0] += 3; a[3]++; cupPay(A, prz(k).w, 'intl'); coefAdd(A, 2); } else { h[0]++; a[0]++; cupPay(H, prz(k).d, 'intl'); cupPay(A, prz(k).d, 'intl'); coefAdd(H, 1); coefAdd(A, 1); } }
    return null;
  }
  if (CUPS[k].eu) { if (m[2] > m[3]) coefAdd(H, 2); else if (m[2] < m[3]) coefAdd(A, 2); else { coefAdd(H, 1); coefAdd(A, 1); } }
  // K.-o.-Spiel
  if (R.leg === 1) return null;
  let w;
  if (R.leg === 2) {
    const L1 = C.rounds[rIdx - 1].m[R.m.indexOf(m)];
    const ga = m[3] + (L1 ? L1[2] : 0), gb = m[2] + (L1 ? L1[3] : 0); // a = Heimteam des Hinspiels (= m[1])
    if (ga > gb) w = m[1]; else if (gb > ga) w = m[0]; else { const d = koDecide(m); m[6] = d; return d; }
    m[6] = { w }; return m[6];
  }
  if (m[2] > m[3]) w = m[0]; else if (m[3] > m[2]) w = m[1]; else { m[6] = koDecide(m); return m[6]; }
  m[6] = { w }; return m[6];
}
const koWinner = m => m[6] && m[6].w ? m[6].w : (m[2] > m[3] ? m[0] : m[3] > m[2] ? m[1] : null);
function roundDone(R) { return R.m.every(m => m[2] != null); }

// ---------- Täglich: nächste Runden auslosen ----------
function cupsDay() {
  if (!G.cups) return;
  for (const k in G.cups) { try { cupProgress(k); } catch (e) { console.error(e); } }
  try { relTag(); } catch (e) { console.error(e); }
  cupsLater();
}
function cupProgress(k) {
  const C = G.cups[k]; if (C.win || !CUPS[k] || CUPS[k].test) return;
  if (CUPS[k].wm) return wpWeiter(k, C); if (CUPS[k].sup) return scWeiter(k, C);
  if (CUPS[k].au) return auWeiter(k, C);
  const last = C.rounds[C.rounds.length - 1];
  if (last && !roundDone(last)) return;
  const my = myClub();
  if (CUPS[k].nat) {
    // Sieger der letzten Runde
    let winners = last ? last.m.map(koWinner).filter(Boolean) : [];
    if (last && !last.paid) { last.paid = 1; const idx = C.rounds.length - 1; const pr = k === 'DFB' ? prz('DFB').r[idx] : PRIZE.NAT.r[Math.min(idx, 3)]; if (pr) for (const w of winners) cupPay(G.clubs[w], pr * (C.pf || 1), 'pokal'); }
    if (last && last.m.length === 1 && last.final && C.win) return;
    if (last && last.m.length === 1 && last.final) {
      const w = winners[0]; const lo = last.m[0][0] === w ? last.m[0][1] : last.m[0][0];
      C.win = w; G.cupWin = G.cupWin || {}; G.cupWin[k] = w;
      cupPay(G.clubs[w], k === 'DFB' ? prz('DFB').win : PRIZE.NAT.win * (C.pf || 1), 'pokal'); cupPay(G.clubs[lo], k === 'DFB' ? prz('DFB').fin : PRIZE.NAT.fin * (C.pf || 1), 'pokal');
      if (k === 'DFB' || (my && (w === my.id || lo === my.id))) news('liga', `${G.clubs[w].name} gewinnt ${CUPS[k].f ? 'die' : 'den'} ${CUPS[k].n}!`);
      if (my && w === my.id) cupWinMedia(k);
      return;
    }
    const si = k === 'DFB' ? C.rounds.length - 1 : C.rounds.length - (C.hf2 ? 1 : 0); const d = C.dates[si]; if (d == null) return;
    if (G.day < d - 25) return; // Auslosung etwa drei Wochen vorher
    if (k !== 'DFB' && C.rounds.length === 1 && C.bye) { winners = C.bye.concat(winners); C.bye = null; }
    else if (k !== 'DFB' && C.rounds.length === 0) { winners = C.bye || []; C.bye = null; }
    if (winners.length < 2) return;
    winners.sort(() => rnd() - 0.5);
    const pairs = [];
    while (winners.length >= 2) {
      let a = winners.pop(), b = winners.pop();
      const lowA = cupLow(G.clubs[a]), lowB = cupLow(G.clubs[b]);
      if ((k === 'DFB' || C.pf) && lowB > lowA) [a, b] = [b, a]; // Unterklassiger hat Heimrecht
      pairs.push([a, b]);
    }
    const fin = pairs.length === 1;
    if (k === 'LC_EN' && pairs.length === 2) { C.hf2 = 1; const a = { d, n: 'Halbfinale, Hinspiel', leg: 1, m: [] }, b = { d: d + 21, n: 'Halbfinale, Rückspiel', leg: 2, m: [] }; placeRound(a, pairs, [0, 1], [1200], { shifts: [0, 7, -7] }); placeRound(b, pairs.map(([x, y]) => [y, x]), [0, 1], [1200], { shifts: [0, 1, 7, -1] }); C.rounds.push(a, b); const p = my && pairs.find(p => p.includes(my.id)); if (p) news('spiel', `${CUPS[k].n}: Halbfinale gegen ${G.clubs[p.find(x => x !== my.id)].name}, Hinspiel ${p[0] === my.id ? 'daheim' : 'auswärts'}. Wembley ist noch zwei Spiele entfernt.`); return; }
    const R = { d, n: C.names[si], m: [], final: fin };
    placeRound(R, pairs, fin ? [0] : [0, 0, 1, 1], fin ? [1200] : [1125, 1245, 1125, 1245], { neutral: fin, shifts: fin ? [0, 1, -1] : [0, 7, -7, 1, -1, 2, 6, 8, -6, -8, 14] });
    C.rounds.push(R);
    if (my && pairs.some(p => p.includes(my.id))) { const p = pairs.find(p => p.includes(my.id)); const o = G.clubs[p[0] === my.id ? p[1] : p[0]]; news('spiel', `${CUPS[k].n}, ${R.n}: ${p[0] === my.id ? 'Heimspiel gegen' : 'Auswärtsspiel bei'} ${o.name}${fin ? ' im Finale' : ''} (${fmtDate(mDay(R, R.m[pairs.indexOf(p)]))}).`); }
    return;
  }
  // Europapokal
  if (C.st === 'los') { const n = C.teams.length; const s = Object.keys(C.pot).sort((a, b) => C.pot[a] - C.pot[b]); const A = s.slice(0, n / 2).sort(() => rnd() - 0.5), B = s.slice(n / 2).sort(() => rnd() - 0.5); const st = n >= 32 ? 'po' : 'r16'; euKO(C, k, st, B.map((b, i) => [b, A[i]])); C.st = st; return; }
  if (C.st === 'lp' && C.fo === 'gr') { if (C.rounds.some(r => r.lp && !roundDone(r))) return; edGruppenEnde(C, k); return; }
  if (C.st === 'lp') {
    if (C.rounds.some(r => r.lp && !roundDone(r))) return;
    const tb = lpTable(C); C.final = tb.map(t => t.id);
    tb.forEach((t, i) => cupPay(G.clubs[t.id], prz(k).rank * (tb.length - i), 'intl'));
    if (C.final.length < 24) { const w = C.final.slice(0, 8); for (const id of w) cupPay(G.clubs[id], prz(k).qf, 'intl'); if (my && C.tab[my.id]) news('spiel', w.includes(my.id) ? `${CUPS[k].n}: Viertelfinale erreicht!` : `Aus in der ${CUPS[k].n}: Platz ${C.final.indexOf(my.id) + 1} in der Ligaphase reicht nicht.`); euKO(C, k, 'qf', [0, 1, 2, 3].map(i => [w[7 - i], w[i]])); C.st = 'qf'; return; }
    C.direct = C.final.slice(0, 8); const po = C.final.slice(8, 24);
    for (const id of C.final.slice(24)) { if (my && id === my.id) news('spiel', `Aus in der ${CUPS[k].n}: Platz ${C.final.indexOf(id) + 1} in der Ligaphase reicht nicht.`); }
    for (const id of po) cupPay(G.clubs[id], prz(k).po, 'intl');
    const seeded = po.slice(0, 8).sort(() => rnd() - 0.5), un = po.slice(8).sort(() => rnd() - 0.5);
    euKO(C, k, 'po', un.map((u, i) => [u, seeded[i]]));
    C.st = 'po'; return;
  }
  const order = ['po', 'r16', 'qf', 'sf', 'f'];
  const i = order.indexOf(C.st);
  const legs = C.rounds.filter(r => r.ko === C.st);
  if (!legs.length || legs.some(r => !roundDone(r))) return;
  const winners = legs[legs.length - 1].m.map(koWinner).filter(Boolean);
  if (C.st === 'f') {
    const w = winners[0]; const fm = legs[0].m[0]; const lo = fm[0] === w ? fm[1] : fm[0];
    C.win = w; if (k === 'UCL') { G.clw = [[G.season, w]].concat(G.clw || []).slice(0, 4); } cupPay(G.clubs[w], prz(k).win, 'intl'); coefAdd(G.clubs[w], 2);
    news('liga', `${G.clubs[w].name} gewinnt die ${CUPS[k].n}!`);
    if (my && w === my.id) cupWinMedia(k);
    return;
  }
  const next = order[i + 1];
  for (const w of winners) { cupPay(G.clubs[w], prz(k)[next], 'intl'); coefAdd(G.clubs[w], k === 'UCL' ? 1.5 : k === 'UEL' ? 1 : 0.5); }
  let pairs;
  if (next === 'r16' && C.direct && C.direct.length === 8) { const pw = winners.sort(() => rnd() - 0.5); pairs = C.direct.slice().sort(() => rnd() - 0.5).map((s, j) => [pw[j], s]); }
  else { const w = winners.sort(() => rnd() - 0.5); pairs = []; while (w.length >= 2) pairs.push([w.pop(), w.pop()]); }
  if (my && legs[0].m.some(m => m[0] === my.id || m[1] === my.id)) { news('spiel', winners.includes(my.id) ? `${CUPS[k].n}: Weiter! ${edRn(C, next)} erreicht.` : `${CUPS[k].n}: Das Aus ${C.st === 'po' && !C.fo ? 'in den Play-offs' : 'im ' + edRn(C, C.st)}.`); }
  euKO(C, k, next, pairs);
  C.st = next;
}
function euKO(C, k, st, pairs) {
  const wd = k === 'UCL' ? 1 : 3;
  if (st === 'f') { const R = { d: C.fd, n: 'Finale', ko: 'f', final: true, m: [] }; placeRound(R, pairs, [0], [1260], { neutral: true }); const mx = dayOf(G.season + 1, 5, 31); R.m.forEach(m => { if (R.d + m[4] > mx) m[4] = mx - R.d; }); C.rounds.push(R); return; }
  const [d1, d2] = C.ko[st].map(([a, b, c]) => wdOnOrAfter(dayOf(a, b, c), wd));
  const R1 = { d: d1, n: edRn(C, st) + ', Hinspiel', ko: st, leg: 1, m: [] }; placeRound(R1, pairs, k === 'UCL' ? [0, 0, 1, 1] : [0], [1125, 1260, 1260, 1260]); C.rounds.push(R1);
  const R2 = { d: d2, n: edRn(C, st) + ', Rückspiel', ko: st, leg: 2, m: [] }; placeRound(R2, pairs.map(([a, b]) => [b, a]), k === 'UCL' ? [0, 0, 1, 1] : [0], [1125, 1260, 1260, 1260]); C.rounds.push(R2);
}
const setTimeout0 = fn => { (G._later = G._later || []).push(fn); };
function cupLow(c) { if (!c) return 0; if (c.amat) return 6; return c.tier || 5; }
function cupWinMedia(k) {
  const my = myClub();
  news('wichtig', `🏆 ${my.name} gewinnt ${CUPS[k].eu || CUPS[k].f ? 'die' : 'den'} ${CUPS[k].n}! Was für ein Triumph!`);
  if (typeof chronMoment === 'function') chronMoment(`${CUPS[k].n} gewonnen! 🏆`);
  my.fan = clamp((my.fan || 60) + 8, 3, 99); if (G.um) G.um.boardC = clamp(G.um.boardC + 12, 0, 100); if (G.vb) G.vb.mem = clamp(G.vb.mem + 10, 0, 100);
  if (typeof mdArticle === 'function') { mdArticle('Abseits-Blatt', 'boul', `POKAL-HELDEN!`, `${my.name} holt ${CUPS[k].eu || CUPS[k].f ? 'die' : 'den'} ${CUPS[k].n}`, [`Was für eine Nacht! ${my.name} krönt sich zum Sieger ${CUPS[k].eu || CUPS[k].f ? 'der' : 'des'} ${CUPS[k].n}.`, `In ${typeof mdCity === 'function' ? mdCity(my) : my.name} wird bis in die Morgenstunden gefeiert.`]); mdPost('c:' + my.id, `🏆🏆🏆 POKALSIEGER! Danke an alle! ${mdTag(my)}`, { f: 4 }); }
}

// ---------- Koeffizient ----------
function coefInit() {
  G.coef = { hist: JSON.parse(JSON.stringify(COEF0)), cur: {} };
  G.lp = Object.assign({}, LP0); G.lp0 = Object.assign({}, LP0);
}
function coefAdd(c, pts) {
  if (!c || !G.coef) return; const n = cNat(c); if (!n) return;
  const e = G.coef.cur[n] = G.coef.cur[n] || { p: 0, ids: [] };
  e.p += pts; if (!e.ids.includes(c.id)) e.ids.push(c.id);
  coefClubInit(); G.coef.cp[c.id] = Math.round(((G.coef.cp[c.id] || 0) + pts) * 100) / 100; /* Vereinskoeffizient: dieselben Punkte für den Verein selbst */
}
// ---------- Vereinskoeffizient (5 und 10 Jahre) ----------
/* je Verein die Europapokal-Punkte der letzten zehn Spielzeiten (ältestes zuerst). Beim ersten Start grob aus dem Ansehen geschätzt.
   5 Jahre: Setzliste für die Ligaphase (mindestens 20 % des Landeskoeffizienten). 10 Jahre: Koeffizienten-Säule der UEFA-Prämien. */
function coefClubInit() {
  if (!G.coef) return; if (!G.coef.cp) G.coef.cp = {}; if (G.coef.ch) return;
  const ch = G.coef.ch = {};
  for (const id in G.clubs) { const c = G.clubs[id]; if (!c || c.nt || c.amat || !cNat(c) || !(c.league || (G.europe || []).includes(id))) continue; const r = typeof repOf === 'function' ? repOf(c) : (c.rep || c.str || 50); const base = Math.max(0, (r - 62) * 0.65); if (base < 0.3) continue;
    const h = []; for (let y = 0; y < 10; y++) { const v = base * (0.55 + rnd() * 0.8) * (0.85 + y * 0.03); h.push(Math.round(v * 4) / 4); } ch[id] = h; }
}
const clubCoefN = (id, n) => { if (!G.coef) return 0; if (!G.coef.ch) coefClubInit(); const h = G.coef.ch[id] || []; let s = 0; for (let i = Math.max(0, h.length - n); i < h.length; i++) s += h[i]; return Math.round(s * 100) / 100; };
function clubCoef5(id) { const c = G.clubs[id]; const own = clubCoefN(id, 5); const n = c && cNat(c); return Math.max(own, n ? Math.round(coefSum(n) * 0.2 * 100) / 100 : 0); }
const clubCoef10 = id => clubCoefN(id, 10);
function clubCoefRank(n) { coefClubInit(); const ids = Object.keys((G.coef && G.coef.ch) || {}).concat(Object.keys((G.coef && G.coef.cp) || {})).filter((x, i, a) => a.indexOf(x) === i && G.clubs[x]); const f = n === 10 ? clubCoef10 : clubCoef5; return ids.map(id => ({ id, v: f(id), cur: (G.coef.cp && G.coef.cp[id]) || 0 })).filter(x => x.v > 0 || x.cur > 0).sort((a, b) => b.v - a.v); }
const VPILL = { UCL: 1.37e6, UEL: 0.2e6, UECL: 0.085e6 }; /* Koeffizienten-Säule (ab 2024/25): Rang im 10-Jahres-Ranking unter den 36 Teilnehmern – Letzter 1 Anteil, Erster 36 Anteile */
function coefPillar(k, teams) {
  coefClubInit(); const u = VPILL[k]; if (!u) return; const L = teams.slice().sort((a, b) => clubCoef10(b) - clubCoef10(a) || ((G.clubs[b].str || 0) - (G.clubs[a].str || 0)));
  const my = myClub(); L.forEach((id, i) => { const amt = Math.round((L.length - i) * u / 1e4) * 1e4; cupPay(G.clubs[id], amt, 'intl'); if (my && id === my.id) news('finanzen', `💶 UEFA-Koeffizientenprämie (${CUPS[k].short}): ${money(amt)} – Rang ${i + 1} von ${L.length} im 10-Jahres-Koeffizienten (${clubCoef10(id).toFixed(1).replace('.', ',')} Punkte).`); });
}
const coefSum = n => (G.coef && G.coef.hist[n] ? G.coef.hist[n].reduce((s, v) => s + v, 0) : 0);
function coefRank() { const ns = Object.keys((G.coef || { hist: COEF0 }).hist); return ns.sort((a, b) => coefSum(b) - coefSum(a)); }
function coefLast() { const o = {}; const h = (G.coef || { hist: COEF0 }).hist; for (const n in h) o[n] = h[n][h[n].length - 1]; return o; }
function coefSeasonEnd() {
  if (!G.coef) return;
  const H = G.coef.hist;
  for (const n in H) { const e = G.coef.cur[n]; const v = e && e.ids.length ? e.p / e.ids.length : H[n][H[n].length - 1] * 0.5; H[n].push(Math.round(v * 100) / 100); if (H[n].length > 5) H[n].shift(); }
  G.coef.cur = {};
  coefClubInit(); { const ch = G.coef.ch, cp = G.coef.cp || {}; for (const id of new Set(Object.keys(ch).concat(Object.keys(cp)))) { if (!G.clubs[id]) { delete ch[id]; continue; } const h = ch[id] || (ch[id] = []); h.push(Math.round((cp[id] || 0) * 100) / 100); while (h.length > 10) h.shift(); if (!h.some(v => v > 0)) delete ch[id]; } G.coef.cp = {}; } /* Vereinskoeffizient: neue Saison anhängen, nach zehn Jahren fällt die älteste heraus */
  // Ligen-Ansehen: folgt dem Koeffizienten sehr träge (Jahrzehnte)
  const mx = Math.max(...BIG5.map(coefSum));
  for (const n of Object.keys(G.lp)) { const t = 50 + 50 * coefSum(n) / mx; G.lp[n] = Math.round((G.lp[n] + (t - G.lp[n]) * 0.035) * 10) / 10; }
}
function lpOf(c) {
  if (!c || !G.lp) return 60;
  const n = cNat(c); const base = G.lp[n] != null ? G.lp[n] : 50 + coefSum(n) * 0.25;
  return base;
}
const lpF = n => G.lp && G.lp0 && G.lp0[n] ? G.lp[n] / G.lp0[n] : 1;

// ---------- Saisonwechsel ----------
function cupsEndSeason(T) {
  if (!G.cups) return;
  if (G.v5s != null) coefSeasonEnd();
  G.cupQ = cupQualify(T);
}
function cupsNewSeason() {
  try { scMerken(); } catch (e) { console.error(e); }
  // Amateurvereine entfernen
  for (const id in G.clubs) { const c = G.clubs[id]; if (c.amat && !Object.values(G.cups || {}).some(C => C.jk && C.alive && C.alive.includes(id))) removeClub(c, null); }
  if (G.europe.length < 70 && !G.fe) for (const d of EUROPE_EXTRA) { if (Object.values(G.clubs).some(c => c.name === d[0])) continue; G.europe.push(addClub(d.slice(0, 5), null, { land: d[5], nation: d[5] }).id); }
  cupsSeason(G.cupQ || null); G.cupQ = null;
}
function cupsLater() { if (G._later && G._later.length) { const L = G._later; G._later = []; for (const f of L) try { f(); } catch (e) { console.error(e); } } }
function cupsMigrate() {
  if (G.v5) return;
  coefInit(); G.cups = {}; G.v5 = true;
  if (G.europe.length < 70) for (const d of EUROPE_EXTRA) { if (Object.values(G.clubs).some(c => c.name === d[0])) continue; G.europe.push(addClub(d.slice(0, 5), null, { land: d[5], nation: d[5] }).id); }
  const [, mo, dd] = ymd(G.day);
  if (mo === 7 || (mo === 8 && dd < 10)) cupsSeason(null); // Saison noch nicht begonnen: sofort starten
}
function cupsOf(cid) { const out = []; for (const k in (G.cups || {})) { const C = G.cups[k]; if (C.rounds.some(r => r.m.some(m => m[0] === cid || m[1] === cid)) || (C.teams && C.teams.includes(cid))) out.push(k); } return out; }
function cupsNewWorld() {
  G.pcap = Math.round(Object.keys(G.players).length * 1.12);
  coefInit(); G.v5 = true; G.cups = {};
  for (const d of EUROPE_EXTRA) if (!Object.values(G.clubs).some(c => c.name === d[0])) G.europe.push(addClub(d.slice(0, 5), null, { land: d[5], nation: d[5] }).id);
  cupsSeason(null);
}
