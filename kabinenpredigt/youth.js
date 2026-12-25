// Kabinenpredigt – Nachwuchs (NLZ, U19, U17, DFB-Nachwuchsliga) und zweite Mannschaften
'use strict';
const YK = ['u19', 'u17'];
const YNAME = { u19: 'U19', u17: 'U17' };

// ---------- Zweite Mannschaften: Verknüpfung mit dem Profiverein ----------
const parentName = c => c.name.replace(/ I{2,3}$/, '');
function linkII() {
  const byName = {}; for (const id in G.clubs) { const c = G.clubs[id]; if (!c.ii) byName[c.name] = c; }
  for (const id in G.clubs) { const c = G.clubs[id]; if (c.ii2 && !G.clubs[c.ii2]) delete c.ii2; }
  for (const id in G.clubs) {
    const c = G.clubs[id]; if (!c.ii) continue;
    const par = byName[parentName(c)]; if (!par) { delete c.par; continue; }
    c.par = par.id; if (/ II$/.test(c.name) || !par.ii2) par.ii2 = c.id;
    if (par.iiPool) delete par.iiPool;
  }
}
const hasNLZ = c => c && !c.ii && c.land === 'DE' && c.league && (c.tier <= 3 || (c.nlz && c.nlz.keep));

// ---------- NLZ einrichten ----------
function nlzInit(c) {
  const rep = repOf(c);
  const lv = clamp(Math.round((rep - 15) / 9), 1, 10);
  c.nlz = { fac: lv, coach: clamp(lv + ri(-1, 1), 1, 10), recr: clamp(lv + ri(-1, 1), 1, 10) };
  c.nlz0 = Object.assign({}, c.nlz);
  c.u19 = []; c.u17 = [];
  for (let a = 15; a <= 18; a++) for (let i = 0; i < 9; i++) youthPlayer(c, a);
}
function youthTarget(c, ag) { const n = c.nlz; return clamp(26 + n.recr * 1.1 + repOf(c) * 0.08 + (ag - 15) * 4.5 + gauss(0, 5), 22, 70); }
function youthPot(c) { const n = c.nlz; let pot = 38 + n.recr * 1.6 + n.fac * 0.6 + repOf(c) * 0.12 + gauss(0, 9); if (rnd() < 0.015 + n.recr * 0.004) pot += ri(10, 18); return Math.round(clamp(pot, 35, 97)); }
function youthPlayer(c, ag) {
  const pos = pick(['TW', 'IV', 'IV', 'LV', 'RV', 'ZDM', 'ZM', 'ZM', 'ZOM', 'LA', 'RA', 'ST', 'ST']);
  const t = youthTarget(c, ag);
  const p = newPlayer(c, pos, t, ag);
  p.pot = Math.max(Math.round(t) + 4, youthPot(c));
  p.yt = ag >= 17 ? 'u19' : 'u17'; p.wage = 0; p.ctr = G.season + Math.max(1, 19 - ag); p.ys = { ap: 0, g: 0 };
  p.eig = 1; if (typeof dnaJugend === 'function') { dnaJugend(c, p); dnaStil(c, p); }
  c[p.yt].push(p.id);
  return p;
}
const yAge = p => age(p, G.season);
function nlzF(c) { const n = c && c.nlz; return n ? 0.75 + 0.04 * n.coach + 0.02 * n.fac : 1; }
function youthShare(p) { const c = G.clubs[p.club]; const gp = c && c.ygp ? c.ygp[p.yt] || 0 : 0; return gp < 3 ? 0.6 : clamp(p.ys.ap / gp, 0, 1); }

// ---------- Saisonwechsel im Nachwuchs (1. Juli) ----------
function youthSeason() {
  const my = myClub();
  for (const id in G.clubs) {
    const c = G.clubs[id];
    if (!hasNLZ(c)) { if (c.u19 && (c.u19.length || c.u17.length)) dropYouth(c); continue; }
    if (!c.nlz) { nlzInit(c); continue; }
    // Bau abgeschlossen?
    if (c.nlz.facT && G.day >= c.nlz.facT) { c.nlz.fac = c.nlz.facTo; delete c.nlz.facT; delete c.nlz.facTo; if (c === my) news('jugend', `Der Ausbau des NLZ ist fertig: Ausstattung jetzt Stufe ${c.nlz.fac}.`); }
    // Abschlussjahrgang
    const grads = c.u19.map(i => G.players[i]).filter(p => p && yAge(p) >= 19);
    const toII = iiOf(c) || c;
    if (c === my) {
      for (const p of grads) { c.u19 = c.u19.filter(i => i !== p.id); youthLeave(p); }
      if (grads.length) news('jugend', `${grads.length} Spieler aus dem U19-Abschlussjahrgang verlassen den Verein ohne Profivertrag: ${grads.map(p => p.fn.charAt(0) + '. ' + p.ln).join(', ')}.`);
    } else {
      grads.sort((a, b) => (b.pot + ovr(b)) - (a.pot + ovr(a)));
      let kept = 0;
      for (const p of grads) {
        c.u19 = c.u19.filter(i => i !== p.id);
        if (kept < 3 && (ovr(p) >= c.str - 20 || p.pot >= c.str - 2)) { kept++; delete p.yt; toII.players.push(p.id); p.club = toII.id; p.ctr = G.season + ri(1, 3); p.wage = Math.round(wageFor(p, toII) * 0.7); }
        else youthLeave(p);
      }
    }
    // U17 → U19
    for (const pid of c.u17.slice()) { const p = G.players[pid]; if (!p) continue; if (yAge(p) >= 17) { c.u17 = c.u17.filter(i => i !== pid); c.u19.push(pid); p.yt = 'u19'; } }
    // Neuer Jahrgang
    const n = 8 + Math.floor(c.nlz.recr / 3);
    for (let i = 0; i < n; i++) youthPlayer(c, 15);
    if (c === my) news('jugend', `Der neue U17-Jahrgang ist da: ${n} Fünfzehnjährige stoßen ins NLZ. Talentsichtung Stufe ${c.nlz.recr}.`);
    // Kader-Obergrenzen
    for (const k of YK) { const L = c[k].map(i => G.players[i]).filter(Boolean); if (L.length > 26) { L.sort((a, b) => (a.pot + ovr(a)) - (b.pot + ovr(b))); for (const p of L.slice(0, L.length - 26)) { c[k] = c[k].filter(i => i !== p.id); delete G.players[p.id]; } } }
    for (const k of YK) for (const pid of c[k]) { const p = G.players[pid]; if (p) p.ys = { ap: 0, g: 0 }; }
    c.ygp = { u19: 0, u17: 0 };
  }
  yleagueNew();
}
function youthLeave(p) { if (ovr(p) >= 45 || p.pot >= 65) { delete p.yt; p.club = null; p.freeSince = G.season; p.wage = 10e3; p.ctr = G.season; G.free.push(p.id); } else delete G.players[p.id]; }
function dropYouth(c) { for (const k of YK) { for (const pid of c[k] || []) { const p = G.players[pid]; if (p) youthLeave(p); } c[k] = []; } }

// ---------- DFB-Nachwuchsliga ----------
// Vorrunde: regionale Gruppen à max. 8 (14 Spieltage), Hauptrunde: Liga A (24 Teams, Sechsergruppen, 10 Spieltage) und Liga B
// (14 Spieltage), danach K.-o.-Runde der vier Besten jeder Liga-A-Gruppe bis zum Finale.
const sunOnOrAfter = n => n + ((6 - wday(n) + 7) % 7);
function geoGroups(ids, ng) {
  const pts = ids.map(id => coordOf(G.clubs[id]));
  const cap = Math.ceil(ids.length / ng);
  const order = ids.map((id, i) => i).sort((a, b) => pts[b][0] - pts[a][0] || pts[a][1] - pts[b][1]);
  // Startzentren: über die Breite verteilt
  let cen = []; for (let g = 0; g < ng; g++) cen.push(pts[order[Math.floor((g + 0.5) * ids.length / ng)]].slice());
  let asg = [];
  for (let it = 0; it < 6; it++) {
    const cnt = new Array(ng).fill(0); asg = new Array(ids.length);
    const pairs = []; ids.forEach((id, i) => cen.forEach((c, g) => pairs.push([kmDist(pts[i], c), i, g])));
    pairs.sort((a, b) => a[0] - b[0]);
    for (const [, i, g] of pairs) if (asg[i] == null && cnt[g] < cap) { asg[i] = g; cnt[g]++; }
    cen = cen.map((c, g) => { const m = ids.map((id, i) => i).filter(i => asg[i] === g); return m.length ? [m.reduce((s, i) => s + pts[i][0], 0) / m.length, m.reduce((s, i) => s + pts[i][1], 0) / m.length] : c; });
  }
  const out = Array.from({ length: ng }, () => []); ids.forEach((id, i) => out[asg[i]].push(id));
  return out.filter(g => g.length);
}
function rrFix(teams, d0, double) {
  const r = roundRobin(teams); const rounds = double ? r : r.slice(0, r.length / 2); const f = [];
  rounds.forEach((rd, i) => rd.forEach(([h, a]) => { if (h != null && a != null) f.push([h, a, null, null, d0 + i * 7]); }));
  return f;
}
const GL = 'ABCDEFGHIJ';
function youthInit() {
  linkII();
  for (const id in G.clubs) { const c = G.clubs[id]; if (hasNLZ(c) && !c.nlz) nlzInit(c); }
  yleagueNew();
  G.v4 = true;
}
function yleagueNew() {
  G.yl = {};
  const ids = Object.keys(G.clubs).filter(id => hasNLZ(G.clubs[id]) && G.clubs[id].u19);
  const d0 = sunOnOrAfter(Math.max(dayOf(G.season, 8, 23), G.day + 1));
  for (const k of YK) {
    const ng = Math.max(1, Math.round(ids.length / 8));
    const groups = geoGroups(ids, ng).map((t, i) => ({ n: 'Gruppe ' + GL[i], t, f: rrFix(t, d0, true) }));
    G.yl[k] = { ph: 'vr', vr: groups, A: [], B: [], ko: [], champ: null };
  }
}
function ytable(g) {
  const T = {}; g.t.forEach(id => T[id] = { id, sp: 0, pk: 0, tf: 0, tg: 0 });
  for (const [h, a, hg, ag] of g.f) { if (hg == null || !T[h] || !T[a]) continue; T[h].sp++; T[a].sp++; T[h].tf += hg; T[h].tg += ag; T[a].tf += ag; T[a].tg += hg; if (hg > ag) T[h].pk += 3; else if (hg < ag) T[a].pk += 3; else { T[h].pk++; T[a].pk++; } }
  return Object.values(T).sort((a, b) => b.pk - a.pk || (b.tf - b.tg) - (a.tf - a.tg) || b.tf - a.tf);
}
function yStr(c, k) { const L = (c[k] || []).map(i => G.players[i]).filter(p => p && avail(p)).map(ovr).sort((a, b) => b - a).slice(0, 11); while (L.length < 11) L.push(30); return L.reduce((s, v) => s + v, 0) / 11; }
function ySim(h, a, k, ko) {
  const H = G.clubs[h], A = G.clubs[a]; if (!H || !A) return [0, 0];
  const sh = yStr(H, k), sa = yStr(A, k);
  let hg = poisson(1.6 * Math.exp((sh - sa) * 0.07 + 0.08)), ag = poisson(1.6 * Math.exp((sa - sh) * 0.07 - 0.08));
  for (const [c, g] of [[H, hg], [A, ag]]) {
    const L = c[k].map(i => G.players[i]).filter(p => p && avail(p)).sort((x, y) => ovr(y) + rnd() * 6 - ovr(x) - rnd() * 6).slice(0, 14);
    L.forEach(p => p.ys.ap++); c.ygp = c.ygp || { u19: 0, u17: 0 }; c.ygp[k]++;
    for (let i = 0; i < g; i++) { const s = pickW(L, p => ({ ST: 5, LA: 3, RA: 3, ZOM: 3, ZM: 1.5 })[p.pos] || 0.4); if (s) s.ys.g++; }
  }
  if (ko && hg === ag) { if (rnd() < 0.5 + (sh - sa) * 0.01) hg++; else ag++; }
  return [hg, ag];
}
function yPlayDay() {
  if (!G.yl) return;
  const my = myClub();
  for (const k of YK) {
    const Y = G.yl[k]; if (!Y) continue;
    const groups = Y.ph === 'vr' ? Y.vr : Y.ph === 'hr' ? Y.A.concat(Y.B) : [];
    for (const g of groups) for (const f of g.f) if (f[2] == null && f[4] === G.day) { const [hg, ag] = ySim(f[0], f[1], k); f[2] = hg; f[3] = ag; if (my && (f[0] === my.id || f[1] === my.id) && k === 'u19' && Y.ph !== 'vr' && false) news('jugend', ''); }
    for (const f of Y.ko) if (f[2] == null && f[4] === G.day) { const [hg, ag] = ySim(f[0], f[1], k, true); f[2] = hg; f[3] = ag; }
    yAdvance(k);
  }
}
function yAdvance(k) {
  const Y = G.yl[k]; const my = myClub();
  if (Y.ph === 'vr' && Y.vr.every(g => g.f.every(f => f[2] != null))) {
    const rows = []; Y.vr.forEach(g => ytable(g).forEach((t, i) => rows.push({ id: t.id, pos: i, ppg: t.pk / Math.max(1, t.sp), gd: t.tf - t.tg })));
    rows.sort((a, b) => a.pos - b.pos || b.ppg - a.ppg || b.gd - a.gd);
    const nA = Math.min(24, Math.floor(rows.length / 2 / 6) * 6 || 6);
    const A = rows.slice(0, nA).map(r => r.id), B = rows.slice(nA).map(r => r.id);
    const d0 = sunOnOrAfter(Math.max(dayOf(G.season + 1, 2, 6), G.day + 1));
    Y.A = geoGroups(A, Math.max(1, A.length / 6)).map((t, i) => ({ n: 'Liga A · Gruppe ' + GL[i], t, f: rrFix(t, d0, true) }));
    Y.B = B.length ? geoGroups(B, Math.max(1, Math.round(B.length / 8))).map((t, i) => ({ n: 'Liga B · Gruppe ' + GL[i], t, f: rrFix(t, d0, true) })) : [];
    Y.ph = 'hr';
    if (my && Y.vr.some(g => g.t.includes(my.id))) news('jugend', `${YNAME[k]}: Die Vorrunde ist beendet. ${A.includes(my.id) ? 'Wir spielen in der Hauptrunde in Liga A um die Deutsche Meisterschaft!' : 'Wir spielen die zweite Saisonhälfte in Liga B.'}`);
  }
  if (Y.ph === 'hr' && Y.A.every(g => g.f.every(f => f[2] != null)) && !Y.ko.length) {
    const q = Y.A.map(g => ytable(g).slice(0, 4).map(t => t.id));
    const seeds = [0, 1, 2, 3].flatMap(r => q.map(g => g[r]).filter(Boolean));
    const n = seeds.length; const d = sunOnOrAfter(G.day + 6);
    for (let i = 0; i < n / 2; i++) Y.ko.push([seeds[i], seeds[n - 1 - i], null, null, d, 0]);
    Y.kr = 0;
    if (my && seeds.includes(my.id)) news('jugend', `${YNAME[k]}: Wir haben die K.-o.-Runde um die Deutsche Meisterschaft erreicht!`);
  }
  if (Y.ko.length && !Y.champ) {
    const cur = Y.ko.filter(f => f[5] === Y.kr);
    if (cur.length && cur.every(f => f[2] != null)) {
      const win = cur.map(f => f[2] > f[3] ? f[0] : f[1]);
      if (win.length === 1) { Y.champ = win[0]; Y.ph = 'end'; const c = G.clubs[win[0]]; news('jugend', `${c ? c.name : '?'} ist Deutscher ${YNAME[k]}-Meister!`); }
      else { Y.kr++; const d = sunOnOrAfter(G.day + 6); for (let i = 0; i < win.length / 2; i++) Y.ko.push([win[i], win[win.length - 1 - i], null, null, d, Y.kr]); }
    }
  }
}
const KO_NAME = n => n === 1 ? 'Finale' : n === 2 ? 'Halbfinale' : n === 4 ? 'Viertelfinale' : n === 8 ? 'Achtelfinale' : 'K.-o.-Runde';

// ---------- Zweite Mannschaft: Einsatzregeln (nach DFB-Spielordnung, vereinfacht) ----------
// 3. Liga: höchstens drei Feldspieler über 23; in den letzten vier Spieltagen keine Stammspieler der Profis.
// Alle Ligen: Wer gerade (innerhalb von zwei Tagen) bei den Profis gespielt hat, ist für die Zweite gesperrt.
function iiPool(c, pool) {
  if (!c.par) return pool;
  const par = G.clubs[c.par];
  let L = pool.filter(p => !(p.lp != null && G.day - p.lp < 2));
  if (c.league === 'BL3') {
    const lg = G.leagues.BL3; const ri0 = lg ? lg.rounds.findIndex(r => r.m.some(m => (m[0] === c.id || m[1] === c.id) && m[2] == null)) : -1;
    if (par && lg && ri0 >= lg.rounds.length - 4) {
      const mx = Math.max(1, ...par.players.map(i => G.players[i] ? G.players[i].stp || 0 : 0));
      if (mx >= 5) L = L.filter(p => !((p.stp || 0) > mx / 2));
    }
    const over = L.filter(p => p.pos !== 'TW' && age(p, G.season) > 23).sort((a, b) => ovr(b) - ovr(a));
    const drop = new Set(over.slice(3).map(p => p.id)); L = L.filter(p => !drop.has(p.id));
  }
  return L;
}
// Spieler zwischen Profis und Zweiter verschieben
function moveII(p, toII) {
  const cur = G.clubs[p.club]; const par = orgOf(cur); const ii = iiOf(par); if (!ii) return false;
  const to = toII ? ii : par; if (cur === to) return false;
  cur.players = cur.players.filter(i => i !== p.id); if (cur.tc && cur.tc.xi) cur.tc.xi = cur.tc.xi.map(i => i === p.id ? null : i);
  to.players.push(p.id); p.club = to.id; p.jp = p.jp || par.id;
  return true;
}
// KI: junge Ergänzungsspieler runter, starke Spieler der Zweiten hoch
function iiShuffle(par) {
  const ii = iiOf(par); if (!ii) return;
  const sq = par.players.map(i => G.players[i]).filter(p => p && !p.loan).sort((a, b) => ovr(b) - ovr(a));
  for (const p of sq.slice(22)) if (age(p, G.season) <= 22 && ii.players.length < 28) moveII(p, true);
  const top = ii.players.map(i => G.players[i]).filter(Boolean).sort((a, b) => ovr(b) - ovr(a));
  const bar = sq[15] ? ovr(sq[15]) : 0; let n = 0;
  for (const p of top) { if (n >= 2 || ovr(p) < bar) break; if (moveII(p, false)) n++; }
}
// Zweite Mannschaft ab-/anmelden (Saisonende) und DFB-Regel: Zweite eines Drittligisten darf nicht in der Regionalliga spielen
function iiSeasonRules(leaving) {
  const my = myClub();
  for (const id in G.clubs) {
    const c = G.clubs[id]; if (!c.ii || !c.league || c.tier !== 4) continue;
    const par = c.par ? G.clubs[c.par] : null; if (!par) continue;
    const off = par.iiOff === c.id;
    const bad = par.tier === 3;
    if ((off || bad) && !leaving.some(l => l.cid === c.id)) {
      leaving.push({ cid: c.id, pool: c.region || 'W', ii: true });
      // Talente gehen zu den Profis, der Rest wird frei
      for (const pid of c.players.slice()) { const p = G.players[pid]; if (p && age(p, G.season) <= 21 && p.pot >= par.str - 8) { c.players = c.players.filter(i => i !== pid); par.players.push(pid); p.club = par.id; } }
      for (const pid of c.players.slice()) { const p = G.players[pid]; if (p && ovr(p) >= 48) { c.players = c.players.filter(i => i !== pid); p.club = null; p.freeSince = G.season; G.free.push(pid); } }
      delete par.iiOff; delete par.ii2;
      if (par === my) news('liga', off ? `Unsere zweite Mannschaft wurde wie gewünscht abgemeldet.` : `Weil wir in der 3. Liga spielen, darf unsere Zweite laut DFB-Statuten nicht in der Regionalliga antreten – sie muss in die Oberliga.`);
    }
  }
}
function registerII(par) {
  const reg = par.region || REGION_OF[par.name] || 'W';
  const d = [par.name + ' II', (par.short + '2').slice(0, 4), par.c1, par.c2, clamp(par.str - 20, 44, 53), 'II', G.season];
  if (G.fe) { let i = feIdx(d[0]); if (i < 0) i = feNeu(d[0], d[2], d[3], 'DE', d[4]); const lid = feNahe(coordOf(par), reg) || feNahe(coordOf(par)); G.fe.nx = G.fe.nx || { auf: {}, ab: {} }; (G.fe.nx.ab[lid] = G.fe.nx.ab[lid] || []).push(i); par.iiPool = true; return; }
  if (!G.pools[reg]) G.pools[reg] = [];
  G.pools[reg].push(d); par.iiPool = true;
}
