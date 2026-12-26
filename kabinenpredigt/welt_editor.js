// Kabinenpredigt – Welt-Editor: Ligen, Formate, Geld, Europapokale, Transferfenster und Vereinsnamen verändern.
// G.ed = { w: Wunschwerte, a: gültige Werte dieser Saison, neu: neue Ligen, fc: umbenannte Vereine, bo: Kräfteverschiebung je Liga }
'use strict';
const ED_VOLL = { BL1: { ab: 2, rp: 1 }, BL2: { ab: 2, rp: 1 }, BL3: { ab: 4, rp: 0 }, PL: { ab: 3, rp: 0 }, LL: { ab: 3, rp: 0 }, SA: { ab: 3, rp: 0 }, L1: { ab: 2, rp: 0 } };
const ED_KOPIE = x => JSON.parse(JSON.stringify(x));
const ED_0 = { lg: {}, fel: {}, auf: ED_KOPIE(AU_F), eco: {}, prize: ED_KOPIE(PRIZE), cup: {}, fec: {}, fen: [] };
for (const l of LEAGUES) ED_0.lg[l.id] = [l.name, l.short, l.start, l.end, l.winter]; for (const id in FEL) ED_0.fel[id] = [FEL[id].n, FEL[id].dn]; for (const k in LG_ECO) ED_0.eco[k] = LG_ECO[k].tv.slice(); for (const k in CUPS) ED_0.cup[k] = [CUPS[k].n, CUPS[k].short];
ED_0.n = {}; for (const l in FERN_N) ED_0.n[l] = FERN_N[l][0];
const edAns = l => (G && G.ed && G.ed.w.n && G.ed.w.n[l]) || ED_0.n[l];
const ED_LEER = () => ({ l: {}, e: {}, c: {}, t: {} });
function edG() { return G.ed = G.ed || { w: ED_LEER(), a: ED_LEER(), neu: [], fc: {}, bo: {} }; }
const edVoll = id => !!ED_VOLL[id]; // Ligen der vollen Welt, deren Größe und Auf-/Abstieg frei wählbar sind
const edForm = id => edVoll(id) || !!(FEL[id] && !FEL[id].ol); // Format wählbar (nicht: Regional- und Oberligen)
function edStd(id) { // Ausgangswerte
  const F = ED_0.auf[id] || {}, V = ED_VOLL[id], D = FEL[id]; const g = F.g || []; const E = ED_0.eco[id] || ED_0.eco[id && /^R[LK]/.test(id) ? 'RL' : 'OL'] || (LG_ECO[id] ? LG_ECO[id]._tv || LG_ECO[id].tv : [0, 0, 1]);
  return { n: V ? CLUBS[id].length : D ? D.t0.length : 18, ab: V ? V.ab : D ? (ED_0.fel[id] ? ED_0.fel[id][1] : 0) : 2, rp: V ? V.rp : 0, b: F.b || 0, gs: g.length, go: g[0] || 6, r: F.r || 1, h: F.h || 0, po: F.po || 0, pw: 3, tv0: E[0], tv1: E[1], pm: 0, sm: 0, em: 0, wp: 0 };
}
const edWert = (id, k, art = 'w') => { const x = G && G.ed && G.ed[art].l[id]; return x && x[k] != null ? x[k] : edStd(id)[k]; };
function edSetz(id, k, v) { const L = edG().w.l; const x = L[id] = L[id] || {}; if (v === edStd(id)[k]) delete x[k]; else x[k] = v; if (!Object.keys(x).length) delete L[id]; }
const feSoll = id => edWert(id, 'n'); // Zielgröße ab der nächsten Saison
const edAb = id => edWert(id, 'ab', 'a');
const edAuf = id => { const D = FEL[id]; return !D || D.tier < 2 ? 0 : FE_UP[id] ? (G ? edAb(FE_UP[id]) : ED_VOLL[FE_UP[id]].ab) : (FEL[D.land + (D.tier - 1)] || {}).dn || 0; };
const edPw = id => { const x = G.ed && G.ed.a.l[id]; return x && x.pw ? x.pw : 3; };

// ---------- Formate ----------
function edFormat(id, art = 'a') { // Beschreibung wie in AU_F; null = Standard
  const x = G.ed && G.ed[art].l[id]; const S = ED_0.auf[id]; if (!x || !['b', 'gs', 'go', 'r', 'h', 'po', 'n'].some(k => x[k] != null)) return S || null; const W = k => edWert(id, k, art); const n = W('n'); const F = {};
  if (S && S.konf && x.n == null && x.b == null && x.gs == null) F.konf = 1; if (W('b')) F.b = W('b'); const gs = W('gs'); if (gs && n >= 8) { let go = clamp(W('go'), 4, n - 4); go -= go % 2; if (gs === 2) F.g = [go, n - go]; else { let m = Math.floor((n - go) / 2); m -= m % 2; F.g = m >= 4 && n - go - m >= 4 ? [go, m, n - go - m] : [go, n - go]; } F.r = W('r') || 1; if (W('h')) F.h = 1; }
  let po = W('po'); while (po > n) po = po > 8 ? 8 : po > 6 ? 6 : po > 4 ? 4 : 0; if (po && !F.g) { F.po = po; F.pn = S && S.pn || 'Play-offs'; } if (S && S.j) F.j = S.j;
  const max = F.po ? 46 : 54; const nz = F.g ? (Math.max(...F.g) - 1) * F.r : 0; if (F.b) while (F.b > 1 && F.b * (n - 1) + nz > max) F.b--; else if (!F.b && F.g) F.b = 2; if (F.g && F.b * (n - 1) + nz > max && F.b > 1) F.b = 1; if (!F.b && !F.konf && n > 24 && edVoll(id)) F.b = 1; if (F.g && (F.b || 2) * (n - 1) + nz > max) { delete F.g; delete F.r; delete F.h; F.eng = 1; } return Object.keys(F).length ? F : null;
}
function edRunden(id, art = 'w') { const n = edWert(id, 'n', art), F = edFormat(id, art) || {}; if (F.konf) return 34; const b = F.b || (n > 24 ? 1 : n > 12 ? 2 : n > 10 ? 3 : 4); return b * (n - 1) + (F.g ? (Math.max(...F.g) - 1) * (F.r || 1) : 0); }

// Saisonbeginn, Saisonende und Winterpause (nicht für Ligen im Kalenderjahr)
const ED_SM = [[0, 'Original'], [718, 'Mitte Juli'], [801, 'Anfang August'], [815, 'Mitte August'], [829, 'Ende August'], [912, 'Mitte September']];
const ED_EM = [[0, 'Original'], [418, 'Mitte April'], [502, 'Anfang Mai'], [516, 'Mitte Mai'], [523, '23. Mai']];
const ED_WP = [[0, 'Original'], [1, 'keine'], [2, 'kurz (gut zwei Wochen)'], [3, 'lang (gut sechs Wochen)']];
function edZeit(id) { const x = G && G.ed && G.ed.a.l[id]; if (!x || !(x.sm || x.em || x.wp)) return null; const o = {}; if (x.sm) o.s = [Math.floor(x.sm / 100), x.sm % 100]; if (x.em) o.e = [Math.floor(x.em / 100), x.em % 100]; if (x.wp) o.w = x.wp === 1 ? null : x.wp === 2 ? [[12, 21], [1, 8]] : [[12, 18], [2, 3]]; return o; }

// ---------- Geld und Kräfteverhältnisse ----------
function edSchub(id) { // Ziel der Verschiebung in Stärkepunkten, wenn eine Liga dauerhaft mehr oder weniger Geld bekommt
  const E = LG_ECO[id]; const x = G.ed && G.ed.a.l[id]; if (!E || !x || (x.tv0 == null && x.tv1 == null && x.pm == null)) return 0; const S = edStd(id); const rest = (E.spo + E.son) * 1.5; const alt = S.tv0 + S.tv1 * 0.5 + rest; const neu = edWert(id, 'tv0', 'a') + edWert(id, 'tv1', 'a') * 0.5 + edWert(id, 'pm', 'a') * 0.5 + rest; return clamp(5.6 * Math.log(neu / Math.max(1, alt)), -8, 12);
}
const edPlus = id => (G.ed && G.ed.bo[id]) || 0;
function edSaison() { // einmal im Jahr, nach dem Wechsel der Ligen: Geld wirkt langsam
  if (!G.ed) return; const E = G.ed, bo = E.bo; const ids = new Set(Object.keys(bo).concat(Object.keys(E.a.l))); const sh = {}; const add = (k, d) => { sh[k] = (sh[k] || 0) + d; };
  for (const id of ids) { const z = edSchub(id), v = bo[id] || 0; if (!z && Math.abs(v) < 0.05) { if (v) add(id, -v); delete bo[id]; continue; } const d = (z - v) * 0.19; bo[id] = Math.round((v + d) * 100) / 100; add(id, d); const L = LEAGUES.find(l => l.id === id); if (L && L.tier === 1 && edVoll(id)) for (const q of ['BL1', 'PL', 'LL', 'SA', 'L1']) if (q !== id) add(q, -d * 0.1); }
  const now = Object.keys(sh).length ? leagueMeans() : null; for (const k in sh) { if (G.base[k] != null) G.base[k] = Math.round((G.base[k] + sh[k]) * 100) / 100; if (G.anchL && G.leagues[k]) G.anchL[k] = Math.round(((G.anchL[k] != null ? G.anchL[k] : now[k] || G.base[k]) + sh[k]) * 100) / 100; }
}
function edPraemien(T) { // Preisgeld der Liga nach dem letzten Spieltag: Platz 1 bekommt alles, der Letzte nichts
  if (!G.ed) return; for (const id in T) { const p = edWert(id, 'pm', 'a'); if (!p || !T[id].length) continue; const n = T[id].length; T[id].forEach((c, i) => cupPay(G.clubs[c], p * (1 - i / Math.max(1, n - 1)), 'tv')); }
}

// ---------- Größe der deutschen Ligen anpassen (1. Juni, nach Auf- und Abstieg) ----------
function edGroesse(T) {
  if (!G.ed) return; const my = myClub(); const RL = G.kompass ? KOMP : Object.values(RL_OF); const neu = new Set(); const setz = (cid, to) => { const c = G.clubs[cid]; const O = G.leagues[c.league]; const t0 = c.tier; O.teams = O.teams.filter(x => x !== cid); c.league = to; c.tier = LEAGUES.find(l => l.id === to).tier; if (c.tier > t0) c._down = true; else delete c._down; G.leagues[to].teams.push(cid); neu.add(cid); if (c === my) news('wichtig', `Ligareform: ${c.name} spielt nächste Saison in der ${lgN(to)}.`); };
  const rest = lid => (T[lid] || []).filter(c => G.clubs[c] && G.clubs[c].league === lid && !neu.has(c)); const reihe = Ls => { const out = []; const Q = Ls.map(rest); for (let i = 0; Q.some(q => q[i]); i++) out.push(...Q.map(q => q[i]).filter(Boolean).sort((a, b) => G.clubs[b].str - G.clubs[a].str)); return out; };
  [['BL1', [['BL2'], ['BL3'], RL], 1], ['BL2', [['BL3'], RL], 2], ['BL3', [RL], 3]].forEach(([a, unten, t]) => {
    const L = G.leagues[a], N = feSoll(a), n0 = T[a].length; if (L.teams.length === N) return; const alt = L.teams.length;
    for (const U of unten) { if (L.teams.length >= N) break; for (const c of reihe(U)) { if (L.teams.length >= N) break; if (!eligibleUp(c, t) || (t === 3 && G.clubs[c].ii && parentIn(c, ['BL3']))) continue; setz(c, a); } }
    while (L.teams.length > N) { const c = rest(a).pop() || L.teams[0]; const u = unten[0]; setz(c, u.length === 1 ? u[0] : G.kompass ? 'RKN' : RL_OF[G.clubs[c].region] || 'RLW'); }
    if (N !== n0) { G.base[a] = r1(L.teams.reduce((s, c) => s + G.clubs[c].str, 0) / L.teams.length); if (G.anchL) delete G.anchL[a]; news('wichtig', `Reform: Die ${lgN(a)} spielt ab der nächsten Saison mit ${L.teams.length} Vereinen (bisher ${n0}).`); }
  });
}
const lgN = id => waLiga(id).name;

// ---------- Neue Vereine und neue Ligen ----------
const ED_VOR = { EN: ['Town', 'United', 'City', 'Athletic', 'Rovers', 'Wanderers'], ES: ['CD', 'UD', 'Atlético', 'CF', 'Deportivo'], IT: ['US', 'AC', 'Virtus', 'ASD', 'Pro'], FR: ['AS', 'US', 'FC', 'Olympique', 'Stade'] };
function edVereinName(land) { const O = VT_ORT[land] || [`${waLand(land)} Nord`, `${waLand(land)} Süd`, `${waLand(land)} Ost`, `${waLand(land)} West`]; const V = ED_VOR[land] || ['FC', 'SC', 'Sporting', 'Union', 'Racing', 'Olimpia']; for (let q = 0; q < 200; q++) { const o = pick(O), v = pick(V); const n = land === 'EN' ? `${o} ${v}` : `${v} ${o}`; const m = q < 120 ? n : `${n} ${1900 + ri(0, 40)}`; if (feIdx(m) < 0 && !Object.values(G.clubs).some(c => c.name === m)) return m; } return `FC ${waLand(land)} ${ri(100, 999)}`; }
function edVerein(land, str, name) { const F = [['#e30613', '#ffffff'], ['#0057a8', '#ffffff'], ['#007a33', '#ffffff'], ['#ffd200', '#000000'], ['#000000', '#ffffff'], ['#5b2c86', '#ffffff'], ['#f37021', '#1f2a44']]; const [a, b] = pick(F); const i = feNeu(name && feIdx(name) < 0 ? name : edVereinName(land), a, b, land, Math.round(str * 10) / 10); G.fe.S[i] = Math.round(str * 10); _fv = null; return i; }
function edLigaNeu(land, name, n, namen) { // neue unterste Liga eines Landes; sie läuft sofort mit
  if (land === 'DE') return 'In Deutschland gibt es schon fünf Ligaebenen, darunter liegen die Landesverbände.'; let o = null; for (const id in FEL) if (FEL[id].land === land && !FEL[id].ol && (!o || FEL[id].tier > o.tier)) o = FEL[id]; if (!o) return 'In diesem Land gibt es noch keine Liga.'; if (o.tier >= 6) return 'Mehr als sechs Ebenen gehen nicht.';
  const E = edG(); const id = land + (o.tier + 1); if (FEL[id]) return 'Diese Ebene gibt es schon.'; const hi = r1(o.lo + (o.hi - o.lo) * 0.3), lo = r1(hi - Math.max(5, o.hi - o.lo) * 0.9); const t = []; for (let i = 0; i < n; i++) t.push(edVerein(land, lo + (hi - lo) * Math.pow(1 - i / Math.max(1, n - 1), 1.25), (namen || [])[i]));
  E.neu.push({ id, n: name || `${waLand(land)}: ${o.tier + 1}. Liga`, land, tier: o.tier + 1, hi, lo, cal: o.cal, t, o: o.id }); if (!o.dn) edSetz(o.id, 'ab', 2); edAnwenden(); G.fe.L[id] = t.slice(); feFrost(o.cal); _ft = {}; _fp = {}; return FEL[id];
}
function edLigaWeg(id) { const E = G.ed; const k = E ? E.neu.findIndex(x => x.id === id) : -1; if (k < 0) return 'Nur selbst angelegte Ligen lassen sich löschen.'; if (G.fe.wach && G.fe.wach.id === id) return 'Hier spielt gerade dein Verein.'; if (FEL[id].un) return 'Lösche zuerst die Liga darunter.'; const o = E.neu[k].o; E.neu.splice(k, 1); delete G.fe.L[id]; delete G.fe.H[id]; delete E.w.l[id]; delete E.a.l[id]; if (E.w.l[o] && !(ED_0.fel[o] || [0, 0])[1]) edSetz(o, 'ab', 0); edAnwenden(); return null; }

// ---------- Umbenennen ----------
function edTaufe(i, n, sh, c1, c2) { const E = edG(); E.fc[i] = [n, sh, c1, c2]; edAnwenden(); _fv = null; _waI = null; }

// ---------- Anwenden: feste Tabellen der App auf den Stand dieses Spielstands bringen ----------
function edAnwenden() {
  for (let k = LEAGUES.length - 1; k >= 0; k--) if (LEAGUES[k].ed) LEAGUES.splice(k, 1); for (const id in FEL) if (FEL[id].ed) { delete FEL[id]; delete LG_ECO[id]; } for (const id in FEL) { FEL[id].n = ED_0.fel[id][0]; FEL[id].dn = ED_0.fel[id][1]; const u = FEL[id].land + (FEL[id].tier + 1); if (!FEL[id].ol) { if (FEL[u]) FEL[id].un = u; else delete FEL[id].un; } }
  for (const l of LEAGUES) [l.name, l.short, l.start, l.end, l.winter] = ED_0.lg[l.id]; for (const k in ED_0.eco) LG_ECO[k].tv = ED_0.eco[k].slice(); for (const k of Object.keys(AU_F)) delete AU_F[k]; Object.assign(AU_F, ED_KOPIE(ED_0.auf)); for (const k in ED_0.prize) PRIZE[k] = ED_KOPIE(ED_0.prize[k]);
  for (const k in ED_0.cup) if (CUPS[k]) [CUPS[k].n, CUPS[k].short] = ED_0.cup[k]; for (const i in ED_0.fec) Object.assign(FEC[i], ED_0.fec[i]); for (const n of ED_0.fen) delete FEN[n]; ED_0.fen = []; ED_0.fec = {}; if (typeof _waI !== 'undefined') _waI = null;
  const E = G && G.ed; if (!E) return;
  for (const z of E.neu) { FEL[z.id] = { id: z.id, n: z.n, land: z.land, tier: z.tier, hi: z.hi, lo: z.lo, cal: z.cal, dn: 0, t0: z.t, ed: 1 }; if (FEL[z.o]) FEL[z.o].un = z.id; LEAGUES.push({ id: z.id, name: z.n, short: z.n, land: z.land, tier: z.tier, fe: true, ed: 1, start: [8, 8], end: [5, 23], winter: null }); const O = LG_ECO[z.o]; LG_ECO[z.id] = Object.assign({}, O, { ref: auMitteStk(z.id) + 0.5, adj: O.adj - 2, wref: O.wref * 0.45, min: O.min * 0.6, tv: [O.tv[0] * 0.2, O.tv[1] * 0.25, O.tv[2]], spo: O.spo * 0.4, son: O.son * 0.4, price: O.price * 0.75 }); LG_ECO[z.id]._tv = LG_ECO[z.id].tv.slice(); }
  for (const id in E.a.l) { const x = E.a.l[id]; if (FEL[id] && x.ab != null) FEL[id].dn = x.ab; const F = edFormat(id, 'a'); if (F && Object.keys(F).length) AU_F[id] = F; else delete AU_F[id]; if ((x.tv0 != null || x.tv1 != null) && LG_ECO[id]) LG_ECO[id].tv = [edWert(id, 'tv0', 'a'), edWert(id, 'tv1', 'a'), LG_ECO[id].tv[2]]; }
  for (const id in E.a.l) { const l = LEAGUES.find(q => q.id === id), f = l && !l.fe && edZeit(id); if (f) { if (f.s) l.start = f.s; if (f.e) l.end = f.e; if (f.w !== undefined) l.winter = f.w; } }
  for (const id in AU_F) if (AU_F[id].po && !CUPS[id + '_PO']) CUPS[id + '_PO'] = { n: 'Play-offs', short: 'Play-offs', ic: '🏆', au: 'po', lid: id, f: 1 };
  for (const id in E.w.l) { const m = E.w.l[id].nm; if (!m) continue; if (FEL[id]) FEL[id].n = m; const l = LEAGUES.find(q => q.id === id); if (l) { l.name = m; l.short = m; } }
  for (const k in E.a.e) { const x = E.a.e[k]; if (PRIZE[k] && x.x != null) for (const q in PRIZE[k]) PRIZE[k][q] = ED_0.prize[k][q] * x.x; } for (const k in E.w.e) if (E.w.e[k].nm && CUPS[k]) CUPS[k].n = CUPS[k].short = E.w.e[k].nm;
  for (const k of ['DFB', 'NAT']) if (E.a.c[k] != null) for (const q in PRIZE[k]) PRIZE[k][q] = Array.isArray(PRIZE[k][q]) ? ED_0.prize[k][q].map(v => v * E.a.c[k]) : ED_0.prize[k][q] * E.a.c[k];
  for (const i in E.fc) { const [n, sh, c1, c2] = E.fc[i]; if (+i < FE_N0) { ED_0.fec[i] = { n: FEC[i].n, c1: FEC[i].c1, c2: FEC[i].c2, sh: FEC[i].sh }; if (typeof COORD !== 'undefined' && COORD[FEC[i].n] && !COORD[n]) COORD[n] = COORD[FEC[i].n]; Object.assign(FEC[i], { n, sh, c1, c2 }); if (FEN[n] == null) { FEN[n] = +i; ED_0.fen.push(n); } } else if (G.fe && G.fe.X[i - FE_N0]) { Object.assign(G.fe.X[i - FE_N0], { n, sh, c1, c2 }); G.fe.XN[n] = +i; } }
}
// Wunschwerte werden gültig: 'h' am 1. Juli (alles außer Kalenderjahr-Ligen), 'j' am 1. Januar
function edAktiv(cal) {
  const E = G.ed; if (!E) return; for (const id of new Set(Object.keys(E.w.l).concat(Object.keys(E.a.l)))) { if ((FEL[id] ? feKal(id) : 'h') !== cal) continue; if (E.w.l[id]) E.a.l[id] = ED_KOPIE(E.w.l[id]); else delete E.a.l[id]; }
  if (cal === 'h') { E.a.e = ED_KOPIE(E.w.e); E.a.c = ED_KOPIE(E.w.c); } edAnwenden();
}
const edOffen = () => { const E = G.ed; return !!E && (JSON.stringify(E.w.l) !== JSON.stringify(E.a.l) || JSON.stringify(E.w.e) !== JSON.stringify(E.a.e) || JSON.stringify(E.w.c) !== JSON.stringify(E.a.c)); };

// ---------- Europapokale ----------
const ED_EU = { UCL: { n: 36, md: 8, f: 'liga', x: 1 }, UEL: { n: 36, md: 8, f: 'liga', x: 1 }, UECL: { n: 36, md: 6, f: 'liga', x: 1 } };
const edEu = (k, art = 'w') => { const x = Object.assign({}, ED_EU[k], G.ed && G.ed[art].e[k]); if (x.f === 'gruppen') { if (![16, 24, 32, 64].includes(x.n)) x.n = 32; x.md = 6; } if (x.f === 'ko' && ![16, 32].includes(x.n)) x.n = 32; return x; };
function edPlatz(land, art = 'w') { const s = G.ed && G.ed[art].e.sl; return s && s[land] ? s[land] : null; }
function edPlatzStd(land) { // übliche Startplätze [CL, EL, Conference]
  if (BIG5.includes(land)) { const rank = coefRank(), last = coefLast(); const eps = Object.keys(last).filter(n => BIG5.includes(n)).sort((a, b) => last[b] - last[a]).slice(0, 2); return [(rank.indexOf(land) < 4 ? 4 : 3) + (eps.includes(land) ? 1 : 0), 2, 1]; } const P = auPlaetzeEU(land); return ['UCL', 'UEL', 'UECL'].map(k => P.filter(p => p[0] === k).length);
}
function edGast(q) { // Länder außerhalb der großen fünf mit festen Startplätzen
  const sl = G.ed && G.ed.w.e.sl; if (!sl) return; for (const land in sl) { if (BIG5.includes(land)) continue; const top = FEL[land + 1]; if (!top) continue; const wach = auWach() === top.id; let L; if (wach) L = q.T && q.T[top.id] ? q.T[top.id].slice() : G.leagues[top.id].teams.slice().sort((a, b) => G.clubs[b].str - G.clubs[a].str); else { const h = G.fe.H[top.id]; const m = h && h[0] ? h[0][1] : -1; L = G.fe.L[top.id].slice().sort((a, b) => (b === m) - (a === m) || feStr(b) + gauss(0, 1.5) - feStr(a) - gauss(0, 1.5)); }
    let i = 0; ['UCL', 'UEL', 'UECL'].forEach((k, z) => { for (let n = 0; n < sl[land][z] && i < L.length; n++, i++) { let id = L[i]; if (!wach) { const c = feWecken(id); if (!G.europe.includes(c.id)) G.europe.push(c.id); delete c.gast; id = c.id; } if (!q[k].includes(id)) q[k].push(id); } }); }
}
function edGruppen(C, teams, pot) { // Vierergruppen mit Setzliste; möglichst kein Duell aus demselben Land
  const n = teams.length / 4; let best = null, bf = 1e9; for (let q = 0; q < 60 && bf; q++) { const P = [0, 1, 2, 3].map(p => teams.filter(t => pot[t] === p).sort(() => rnd() - 0.5)); const g = Array.from({ length: n }, (_, i) => P.map(p => p[i])); let f = 0; for (const x of g) { const L = x.map(t => cNat(G.clubs[t])); f += 4 - new Set(L).size; } if (f < bf) { bf = f; best = g; } }
  C.grp = best; const M = [[[0, 3], [1, 2]], [[2, 0], [3, 1]], [[0, 1], [2, 3]], [[1, 0], [3, 2]], [[3, 0], [2, 1]], [[0, 2], [1, 3]]]; return M.map(P => best.flatMap(g => P.map(([a, b]) => [g[a], g[b]])));
}
const edGrTab = (C, g) => lpTable(C).filter(t => g.includes(t.id));
function edGruppenEnde(C, k) {
  const my = myClub(); const T = C.grp.map(g => edGrTab(C, g)); const n = T.length; let A = T.map(t => t[0].id), B = T.map(t => t[1].id); const st = n >= 16 ? 'po' : n >= 6 ? 'r16' : 'qf'; if (n === 6) { const D = T.map(t => t[2]).sort((a, b) => b.p - a.p || b.gd - a.gd || b.gf - a.gf).slice(0, 4).map(t => t.id); B = B.concat(D); A = A.concat(B.splice(0, 2)); } const w = A.concat(B); C.final = lpTable(C).map(t => t.id);
  let P = null; for (let q = 0; q < 80 && !P; q++) { const b = B.slice().sort(() => rnd() - 0.5); const p = A.map((a, i) => [b[i], a]); if (q > 60 || p.every(([x, y]) => !C.grp.some(g => g.includes(x) && g.includes(y)))) P = p; } for (const id of w) cupPay(G.clubs[id], PRIZE[k][st], 'intl');
  if (my && C.tab[my.id]) news('spiel', w.includes(my.id) ? `${CUPS[k].n}: Gruppenphase überstanden! Jetzt geht es ins K.-o.-Spiel.` : `Aus in der ${CUPS[k].n}: Die Gruppenphase war Endstation.`); euKO(C, k, st, P); C.st = st;
}
function edGrHtml(C, my) { const n = C.grp.length; return C.grp.map((g, i) => `<div class="card" style="padding:6px 8px"><div class="tiny" style="padding:2px">Gruppe ${String.fromCharCode(65 + i)}</div><table>${edGrTab(C, g).map((t, j) => { const c = club(t.id); return c ? `<tr class="tap ${my && t.id === my.id ? 'me' : ''}" data-c="${t.id}"><td class="zone" style="background:${j < 2 ? '#2ee59d' : j === 2 && n === 6 ? '#f5b942' : 'transparent'}"></td><td class="l"><div class="row" style="gap:6px">${badge(c, 'sm')}<span>${esc(c.name)}</span></div></td><td>${t.sp}</td><td>${t.gd > 0 ? '+' : ''}${t.gd}</td><td><b>${t.p}</b></td></tr>` : ''; }).join('')}</table></div>`).join(''); }
const edRaus = c => { const l = cNat(c); return !!(G.ed && G.ed.w.e.sl && G.ed.w.e.sl[l]); }; // Land mit fester Quote rückt nicht zusätzlich nach

const edRn = (C, st) => st === 'po' && C.fo ? 'Sechzehntelfinale' : ROUND_N[st];

// ---------- Transferfenster ----------
const ED_FEN = [701, 901, 101, 202];
function edFenster(land) { const t = G.ed && G.ed.w.t[land]; return t || null; }
const _edDrin = (x, a, b) => a && b && (a <= b ? x >= a && x <= b : x >= a || x <= b);
function edOffenAm(t, d) { const [, m, dd] = ymd(d); const x = m * 100 + dd; return _edDrin(x, t[0], t[1]) ? 'Sommer' : _edDrin(x, t[2], t[3]) ? 'Winter' : ''; }

// ---------- Kräftevergleich ----------
function edNotiz() { // 1. Juni: Stand der großen Ligen festhalten
  const M = leagueMeans(); const v = {}; const ids = new Set(['BL1', 'PL', 'LL', 'SA', 'L1'].concat(G.ed ? Object.keys(G.ed.bo) : [])); for (const id of ids) { if (M[id] != null) v[id] = Math.round(M[id] * 10) / 10; else if (G.fe && G.fe.L[id] && G.fe.L[id].length) v[id] = Math.round(G.fe.L[id].reduce((s, i) => s + feStr(i), 0) / G.fe.L[id].length * 10) / 10; }
  const c = {}; for (const l of BIG5) c[l] = Math.round(coefSum(l) * 10) / 10; const w = G.cups && G.cups.UCL && G.cups.UCL.win && G.clubs[G.cups.UCL.win]; G.kv = G.kv || []; G.kv.push({ s: G.season, v, c, w: w ? [w.name, cNat(w)] : null }); if (G.kv.length > 40) G.kv.shift();
}
