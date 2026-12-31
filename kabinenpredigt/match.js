// Kabinenpredigt – Spielsimulation aus einzelnen Aktionen (Pässe, Dribblings, Zweikämpfe, Schüsse, Paraden)
'use strict';

const HALF = 2700; // Sekunden pro Halbzeit

function mkMP(x) {
  const p = x.p;
  return {
    p, id: p.id, pos: x.pos, role: x.role, duty: x.duty, g: x.g.slice(), b: (x.b || autoPosB(x.pos, x.g[0], x.g[1], x.role, x.duty)).slice(),
    on: true, from: 0, to: null, fit: p.fit, sc: 0, mor: 0, yel: 0, red: false, inj: false,
    s: { pa: 0, po: 0, kp: 0, dr: 0, drw: 0, tk: 0, tkw: 0, in: 0, cl: 0, bl: 0, sv: 0, sh: 0, sot: 0, g: 0, a: 0, fo: 0, err: 0, xg: 0 },
  };
}
function teamState(c, side, user, neutral) {
  const tc = ensureTactic(c);
  const lu = buildLineup(c, user ? { fixed: tc.xi, bench: tc.bench } : null);
  const ins = insFull(Object.assign({}, tc.ins));
  const pl = lu.xi.map(mkMP); const hb = side === 0 && !neutral ? 1.03 : 1; pl.forEach(m => m.hb = hb);
  const tak = pl.reduce((s, m) => s + m.p.a[AI.tak], 0) / Math.max(1, pl.length);
  return { c, side, ins, tc, pl, bench: lu.bench.map(p => p.id), subs: 0, win: 0, fam: clamp(c.tac / 100, 0, 1), tak, user: !!user, form: c.tc.f };
}
const onP = T => T.pl.filter(m => m.on);
// Stärken und Schwächen treten auf dem Platz deutlicher hervor: Abstand zum Schnitt der eigenen Mannschaft wird gespreizt.
// Der Schnitt bleibt gleich, deshalb verändert sich das Kräfteverhältnis der Teams nicht.
function aeTeam(T, k) {
  const feld = T.pl.filter(m => m.pos !== 'TW'); const n = Math.max(1, feld.length); T.am = ATTR.map((_, i) => feld.reduce((s, m) => s + m.p.a[i], 0) / n); T.ak = k; T.pl.forEach(m => aeSet(T, m));
}
function aeSet(T, m) { if (!T.am) return; if (m.pos === 'TW') { m.ae = m.p.a.map((v, i) => GK_ATTR.has(ATTR[i][0]) ? clamp(v + (v - 70) * T.ak * 0.6, 5, 99) : v); return; } m.ae = m.p.a.map((v, i) => clamp(v + (v - T.am[i]) * T.ak, 8, 99)); }
const FITK = { abs: 0.5, ner: 0.5, dis: 0.6 }; /* der Torwart ermüdet kaum: Müdigkeit kostet Laufwege und Zweikämpfe, den Abschluss nur halb so stark, sonst fallen in der Schlussphase zu wenige Tore */
function attr(m, k) { const p = m.p; return (m.ae || p.a)[AI[k]] * (1 - 0.26 * (FITK[k] || 1) * (1 - m.fit / 100)) * (0.97 + 0.06 * p.form / 100) * (1 + m.mor * 0.035) * (m.hb || 1); }

// Positionen auf dem Feld (eigenes Koordinatensystem des Teams)
function shapeG(T, m) {
  let [x, y] = m.g;
  if (m.pos === 'TW') return [50, 5 + (T.ins.line - 50) * 0.08];
  const def = m.pos === 'IV' || m.pos === 'LV' || m.pos === 'RV';
  y += def ? (T.ins.line - 50) * 0.28 : (T.ins.press - 50) * 0.32;
  x = 50 + (x - 50) * 0.9;
  return [x, y];
}
function shapeB(T, m) { let [x, y] = m.b; x = 50 + (x - 50) * (0.72 + T.ins.width / 180); return [x, y]; }

// Druck der verteidigenden Mannschaft an einem Punkt (im Koordinatensystem der Verteidiger)
function pressure(D, X, Y, bx, by, counter, A) {
  let n = 0, sk = 0, wsum = 0, best = null, bw = 0;
  const shiftX = (bx - 50) * 0.28, shiftY = (by - 50) * 0.18;
  for (const m of D.pl) {
    if (!m.on || m.pos === 'TW') continue;
    const [gx, gy] = shapeG(D, m);
    const dx = gx + shiftX - X, dy = gy + shiftY - Y;
    const d = Math.sqrt(dx * dx + dy * dy);
    let w = d < 8 ? 1 : d < 15 ? 0.55 : d < 22 ? 0.18 : 0;
    if (!w) continue;
    w *= m._dw || (m._dw = 0.6 + 0.4 * PROLES[m.role].dw);
    const k = m._dsk != null && m._dskT === M_TICK ? m._dsk : dskOf(m);
    n += w; sk += k * w; wsum += w;
    if (w * k > bw) { bw = w * k; best = m; }
  }
  if (counter) n *= 0.55;
  if (A && A.ins.rot > 20) n *= 1 - (A.ins.rot / 100) * 0.28 * clamp((A.tak - 40) / 40, 0.2, 1.2) * (0.5 + A.fam * 0.5);
  if (D.brain) n *= BR_T.dp;
  return { n, sk: wsum ? sk / wsum : 50, best };
}
function pickW(list, wf) { let s = 0; const w = list.map(x => { const v = Math.max(0, wf(x)); s += v; return v; }); if (!s) return list[0]; let r = rnd() * s; for (let i = 0; i < list.length; i++) { r -= w[i]; if (r <= 0) return list[i]; } return list[list.length - 1]; }
function nearest(T, x, y, own, exclude) {
  return pickW(onP(T).filter(m => m !== exclude && m.pos !== 'TW'), m => { const [px, py] = own ? shapeB(T, m) : shapeG(T, m); const d = Math.hypot(px - x, py - y); return Math.exp(-d / 12) * (own ? PROLES[m.role].inv : 1); });
}

let M_TICK = 0; // Zwischenspeicher der Abwehrwerte, wird jede Kette erneuert
function dskOf(m) { m._dskT = M_TICK; return m._dsk = attr(m, 'zwk') * 0.4 + attr(m, 'ste') * 0.35 + attr(m, 'aty') * 0.25; }
// ---------- Spiel anlegen ----------
// Trikots: Heim in Vereinsfarbe, Gäste wählen das Trikot mit dem größten Farbabstand; Torhüter und Schiedsrichter weichen allen aus
function hexRgb(h) { const n = parseInt((h || '#888888').slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
function colDist(a, b) { const [r1, g1, b1] = hexRgb(a), [r2, g2, b2] = hexRgb(b); const rm = (r1 + r2) / 2; const dr = r1 - r2, dg = g1 - g2, db = b1 - b2; return Math.sqrt((2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db); }
// Tornetz: ab der 3. Liga in Vereinsfarben, darunter weiss. Muster 0 einfarbig, 1 Brustring, 2 Streifen, 3 zwei Haelften. c.nz nur, wenn selbst gewaehlt
const NETZ_ART = ['Einfarbig', 'Brustring', 'Streifen', 'Hälften'];
function netzVon(c) {
  if (c.nz) { const q = c.nz.split(','); return [q[0], q[1], +q[2]]; }
  if (/^VfB Stuttgart/.test(c.name)) return ['#ffffff', '#e32219', 1];
  const a = c.c1 || '#ffffff', b = c.c2 || '#ffffff'; if (!c.nt && (c.land || 'DE') === 'DE' && (c.tier || 9) > 3) return ['#ffffff', '#ffffff', 0];
  let q = 0; for (const z of c.name) q = (q * 31 + z.charCodeAt(0)) % 9973; q %= 10; const w = colDist(a, b) < 120 ? '#ffffff' : b;
  return q < 4 ? [a, w, 0] : q < 7 ? [a, w, 2] : q < 9 ? [colDist(a, '#ffffff') < 120 ? a : '#ffffff', colDist(a, '#ffffff') < 120 ? w : a, 1] : [a, w, 3];
}
function kitSetup(M) {
  const H = G.clubs[M.h], A = G.clubs[M.a]; const lumH = h => { const [r, g, b] = hexRgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
  const home = H.c1 || '#ffffff';
  const awayOpts = [A.c1, A.c2, lumH(A.c1) > 0.6 ? '#1b2a4a' : '#f4f4f4', '#7a1e3a', '#0b6e4f', '#f4f4f4', '#111111'].filter(Boolean);
  let away = awayOpts.find(c => colDist(c, home) > 260) || awayOpts.sort((x, y) => colDist(y, home) - colDist(x, home))[0];
  const gkC = ['#f6c453', '#b58cff', '#ff7a00', '#2fd3ff', '#ff4fa3', '#9be15d', '#222222', '#d9d9d9'];
  const best = (avoid, pool) => pool.slice().sort((x, y) => Math.min(...avoid.map(a => colDist(y, a))) - Math.min(...avoid.map(a => colDist(x, a))))[0];
  const gh = best([home, away], gkC), ga = best([home, away, gh], gkC);
  const ref = best([home, away, gh, ga], typeof REF_COLS !== 'undefined' ? REF_COLS : ['#111111', '#f5e100', '#ff4fa3', '#2fd3ff']);
  M.kit = { h: home, a: away, gh, ga, ref, awayAlt: away !== A.c1 };
}
function createMatch(hId, aId, opt) {
  opt = opt || {};
  const H = G.clubs[hId], A = G.clubs[aId];
  const myId = G.jobs[0].club; const userCoach = myRole() === 'trainer' || myRole() === 'both';
  const ntMe = G.nt && G.nt.coach ? 'N_' + G.nt.coach.nat : null;
  const M = {
    h: hId, a: aId, T: [teamState(H, 0, (userCoach && hId === myId) || hId === ntMe, opt.neutral), teamState(A, 1, (userCoach && aId === myId) || aId === ntMe)],
    half: 1, clock: 0, st1: ri(20, 200), st2: ri(80, 380), st3: ri(20, 100), st4: ri(40, 180), lid: opt.lid, ri: opt.ri, phase: 'live', sc: [0, 0], ev: [], live: !!opt.live, neutral: !!opt.neutral,
    st: { poss: [0, 0], sh: [0, 0], sot: [0, 0], xg: [0, 0], ec: [0, 0], fo: [0, 0], off: [0, 0], pa: [0, 0], po: [0, 0], tk: [0, 0] },
    att: rnd() < 0.5 ? 0 : 1, bx: 50, by: 50, car: null, counter: false, lastErr: null, trk: [], nextFlow: ri(240, 420), kick2: 0,
  };
  const natMe = G.nt && G.nt.coach && G.nt.coach.nat ? 'N_' + G.nt.coach.nat : null; const mineM = (myId && (hId === myId || aId === myId)) || (natMe && (hId === natMe || aId === natMe));
  if (opt.brain || (mineM && opt.brain !== false)) M.T.forEach(T => T.brain = true);
  for (const T of M.T) { const O = M.T[1 - T.side]; if (!T.user && (O.ins.geduld >= 70 || O.ins.stil === 'kippen' || (O.c.coach && ['ballbesitz', 'chaos'].includes(O.c.coach.style)))) T.ins.press = Math.max(5, T.ins.press - 7); } /* Respekt vor dem Ballbesitz-Team: der Gegner presst erst später */
  M.T.forEach(T => { try { schKonter(T, M.T[1 - T.side]); } catch (e) { console.error(e); } });
  if (opt.sim || (mineM && opt.sim !== false && opt.brain !== false && typeof simStepTo === 'function')) M.sim = true;
  if (M.sim) M.T.forEach(T => aeTeam(T, TUNE('AEK', 0.5)));
  if (typeof refSetup === 'function') refSetup(M, opt);
  kitSetup(M);
  if (typeof umMatchMods === 'function') umMatchMods(M);
  if (typeof ensureNumbers === 'function') { ensureNumbers(H); ensureNumbers(A); }
  if (typeof matchAtmo === 'function') { try { matchAtmo(M, opt); } catch (e) { console.error(e); } }
  M.kick2 = 1 - M.att;
  ev(M, 'ko', M.att, {});
  return M;
}
const MOM_W = { goal: 2, save: 1.2, miss: 0.9, post: 1.4, block: 0.7, corner: 0.6, cross: 0.25, fk: 0.5, pen: 1.5, counter: 0.5, off: 0.15 };
function ev(M, t, side, d) { const e = Object.assign({ c: M.clock, h: M.half, t, side }, d); M.ev.push(e); if (M.mom && MOM_W[t] && side != null) M.mom[side] += MOM_W[t] + (d && d.xg ? d.xg * 4 : 0); return e; }
const minuteOf = (h, c) => h === 1 ? (c < HALF ? Math.floor(c / 60) + 1 : 45) : (c < 2 * HALF ? Math.floor(c / 60) + 1 : c >= ET0 ? Math.min(120, 90 + Math.floor((c - ET0) / 60) + 1) : 90);
const minuteTxt = (h, c) => { if (h === 2 && c >= 2 * HALF + 700) { if (c < ET0) return "90'"; const k = Math.floor((c - ET0) / 60) + 1; return k <= 15 ? `${90 + k}'` : c < ET0 + 900 + 200 && k <= 16 ? `105+'` : k <= 30 ? `${90 + k}'` : `120+${k - 30}'`; } const lim = h === 1 ? HALF : 2 * HALF; return c < lim ? `${Math.floor(c / 60) + 1}'` : `${lim / 60}+${Math.floor((c - lim) / 60) + 1}'`; };
const ET0 = 2 * HALF + 800; // Anpfiff der Verlängerung (Uhrzeit-Sprung nach dem Abpfiff der regulären Spielzeit)
const halfEnd = M => M.half === 1 ? HALF + M.st1 : M.et === 1 ? ET0 + 900 + M.st3 : M.et === 2 ? ET0 + 1800 + M.st4 : 2 * HALF + M.st2;
// K.-o.-Spiel? Dann gibt es bei Gleichstand (auch über Hin- und Rückspiel) Verlängerung und Elfmeterschießen
function koAgg(M) { if (M.koA !== undefined) return M.koA; M.koA = null; const C = G.cups && M.lid && G.cups[M.lid]; const R = C && C.rounds && C.rounds[M.ri];
  if (!R || R.lp || R.leg === 1 || !(R.ko || (M.lid !== 'NAT' && typeof CUPS !== 'undefined' && CUPS[M.lid] && CUPS[M.lid].nat))) return null;
  const m = R.m.find(x => x[0] === M.h && x[1] === M.a); if (!m) return null; if (R.leg === 2) { const L1 = C.rounds[M.ri - 1] && C.rounds[M.ri - 1].m[R.m.indexOf(m)]; M.koA = L1 ? [L1[3] || 0, L1[2] || 0] : [0, 0]; } else M.koA = [0, 0]; return M.koA; }
const koTie = M => { const a = koAgg(M); return !!a && M.sc[0] + a[0] === M.sc[1] + a[1]; };

function frame(M, x, y, car) {
  if (!M.live) return;
  const hx = M.att === 0 ? x : 100 - x, hy = M.att === 0 ? y : 100 - y;
  M.trk.push([M.half, M.clock, hx, hy, M.att, car ? car.id : 0]);
  if (M.trk.length > 900) M.trk.splice(0, 300);
}

// Zeit läuft: Ballbesitz, Müdigkeit, Verletzungen, Wechsel der KI
function tick(M, s) {
  const lim = halfEnd(M); if (!M.sim) s = Math.min(s, lim - M.clock + 1);
  M.clock += s; M.st.poss[M.att] += s;
  if (M.sim) { if (!M.mom) { M.mom = [0, 0]; M.momH = []; } const f = Math.exp(-s / 150); M.mom[0] *= f; M.mom[1] *= f; if (M.S && M.S.b.st === 'car' && M.S.car) { const [, cv] = toT(M.S.pos, M.S.car.x, M.S.car.y); if (cv > 70) M.mom[M.S.pos] += 0.004 * s * (cv - 70) / 10; } // Druckphasen
    const mn = Math.min(120, minuteOf(M.half, M.clock)); if (mn >= 1) M.momH[mn - 1] = Math.round((M.mom[0] - M.mom[1]) * 10) / 10; }
  for (const T of M.T) {
    const k = (0.14 + T.ins.press * 0.0014 + (T.ins.pint || 50) * 0.0014 + T.ins.tempo * 0.0006 + T.ins.rot * 0.0012) / 60 * s; // hohes, intensives Pressing kostet Kraft
    for (const m of T.pl) if (m.on) {
      m.fit = Math.max(5, m.fit - k * (1.25 - m.p.a[AI.aus] / 200) * (m.pos === 'TW' ? 0.3 : 1));
      if (rnd() < 8e-7 * s * (0.5 + m.p.inj / 60) * (m.fit < 45 ? 1.8 : 1)) injure(M, T, m);
    }
  }
  if (M.clock >= M.nextFlow) { M.nextFlow = M.clock + ri(320, 560); ev(M, 'flow', M.att, { y: M.by, snap: { poss: M.st.poss.slice(), sh: M.st.sh.slice(), sc: M.sc.slice() } }); }
}
function injure(M, T, m) {
  if (m.inj) return; m.inj = true; const foul = M.S && M.S.treat && M.S.treat.m === m && M.clock < M.S.treat.until; if (foul) m.beh = 1; if (T.user && M.live) m.fit = Math.min(m.fit, 25); const sev = rnd(); m.p.injD = sev < 0.55 ? ri(3, 10) : sev < 0.85 ? ri(11, 35) : ri(36, 150); m.p.injT = injName(m.p.injD);
  ev(M, 'inj', T.side, foul || !M.S ? { p: m.id } : { p: m.id, nf: 1 });
  if (T.subs < 5 && (!T.user || !M.live)) autoSub(M, T, m, true);
  else if (!T.user || !M.live) rausOhne(M, m);
  if (M.S && M.S.b && M.S.b.st === 'dead' && M.S.rs && typeof liegenbleiben === 'function') liegenbleiben(M, M.S.rs.side, M.S.rs.kind, M.S.rs.taker);
}
/* Verletzt und kein Wechsel mehr möglich: er humpelt bis zur nächsten Unterbrechung und geht dann vom Feld, statt einfach zu verschwinden */
function rausOhne(M, m) { if (M.sim && M.S && M.phase === 'live') m.raus = 1; else { m.on = false; m.to = M.clock; } }
function subIn(M, T, out, inId, reason, now) {
  const p = G.players[inId]; if (!p) return false;
  if (!now && M.sim && M.S && M.phase === 'live' && (reason === 'inj' || M.S.b.st !== 'dead')) { subQueue(M, T, out, inId, reason); return true; }
  const nm = mkMP({ p, pos: out.pos, role: out.role, duty: out.duty, g: out.g, b: out.b }); aeSet(T, nm);
  nm.from = M.clock; nm.half = M.half; nm.hb = out.hb; out.on = false; out.to = M.clock; out.outHalf = M.half;
  T.pl.push(nm); T.bench = T.bench.filter(x => x !== inId); T.subs++;
  ev(M, 'sub', T.side, { inn: inId, out: out.id, why: reason || '' });
  if (M.S && M.S.b && M.S.b.st === 'dead' && M.S.dead < M.clock + 900 && M.S._subT !== Math.floor(M.clock)) { M.S._subT = Math.floor(M.clock); M.S.dead = Math.max(M.S.dead, M.clock) + 24; } /* ein Wechsel kostet Zeit: der Spieler geht vom Feld, der neue kommt */
  return true;
}
function autoSub(M, T, out, inj, why) {
  const cand = T.bench.map(id => G.players[id]).filter(Boolean);
  if (!cand.length) { if (inj) rausOhne(M, out); return; }
  const best = cand.map(p => [p, roleOvr(p, out.pos, out.role) - (p.pos === out.pos ? 0 : (out.pos === 'TW' || p.pos === 'TW') ? 50 : 4)]).sort((a, b) => b[1] - a[1])[0][0];
  subIn(M, T, out, best.id, inj ? 'inj' : (why || ''));
}
/* Wer geht raus? Müde zuerst, aber Innenverteidiger spielen fast immer durch, vorne wird am meisten gewechselt. Gelb zählt mit, ist aber kein automatischer Wechsel. */
const WBIAS = { IV: 11, LV: 4, RV: 4, ZDM: 1, ZM: -2, ZOM: -4, LM: -5, RM: -5, LA: -5, RA: -5, ST: -4 };
function auMud(m) { return m.fit + (WBIAS[m.pos] || 0) - (m.yel ? (m.pos === 'IV' || m.pos === 'ZDM' ? 10 : 6) : 0); }
function aiSubs(M) {
  const minute = minuteOf(M.half, M.clock);
  for (const T of M.T) {
    if (T.user && M.live) continue;
    if (T.subs >= 5) continue;
    const plan = [61, 73, 85]; /* Profi: drei Wechselfenster (58.–64., 70.–76., 82.–88.) */
    if (!T.nextSub) T.nextSub = plan[0] + ri(-3, 3);
    if (M.half === 2 && !T.htSub && minute <= 47) { T.htSub = 1; const d0 = M.sc[T.side] - M.sc[1 - T.side]; if (rnd() < (d0 <= -2 ? 0.38 : 0.08)) { const outs = onP(T).filter(m => m.pos !== 'TW' && !m.subOut && (d0 <= -2 ? ['IV', 'ZDM', 'LV', 'RV', 'ZM'].includes(m.pos) : true)).sort((a, b) => (a.sc || 0) - (b.sc || 0)); const n = d0 <= -2 ? ri(1, 2) : 1; for (let i = 0; i < n && outs[i] && T.subs < 5; i++) autoSub(M, T, outs[i], false, d0 <= -2 ? 'offensiv' : 'taktisch'); } } /* Halbzeit: bei zwei Toren Rückstand oft frische Offensivkräfte */
    if (M.half === 2 && minute >= T.nextSub) {
      T.win++; const idx = Math.min(T.win, plan.length - 1); T.nextSub = T.win >= 3 ? 999 : plan[idx] + ri(-3, 3);
      const diff = M.sc[T.side] - M.sc[1 - T.side];
      if (diff <= -2 && minute >= 70 && T.subs < 5) { const yr = (G.season || 2026); const vets = onP(T).filter(m => m.pos !== 'TW' && !m.subOut && yr - (m.p.born || yr) > 29).sort((a, b) => ovr(b.p) - ovr(a.p)); if (vets[0]) { autoSub(M, T, vets[0], false, 'schonen'); if (T.subs >= 5) continue; } } /* klar hinten: Leistungsträger schonen */
      if (diff === 1 && minute >= 84 && T.subs < 5) { const out = onP(T).filter(m => ['ST', 'LA', 'RA', 'ZOM', 'LM', 'RM'].includes(m.pos) && !m.subOut).sort((a, b) => a.fit - b.fit)[0]; if (out) { autoSub(M, T, out, false, 'zeit'); if (M.st2 != null) M.st2 = Math.min(720, M.st2 + 20); continue; } } /* knapp vorn, Schlussphase: Zeitspiel-Wechsel */
      if ((T.mode === 'all' && diff < 0) || (T.mode === 'park' && diff > 0)) { // taktischer Wechsel: Stürmer für Verteidiger oder umgekehrt
        const off = ['ST', 'LA', 'RA', 'ZOM'], def = ['IV', 'ZDM', 'LV', 'RV'];
        const wantIn = T.mode === 'all' ? off : def, outPos = T.mode === 'all' ? def : off;
        const out = onP(T).filter(m => outPos.includes(m.pos) && !m.subOut).sort((a, b) => a.fit - b.fit)[0];
        const inn = T.bench.map(id => G.players[id]).filter(p => p && wantIn.includes(p.pos)).sort((a, b) => ovr(b) - ovr(a))[0];
        if (out && inn) { subIn(M, T, out, inn.id, T.mode === 'all' ? 'offensiv' : 'sichern'); T.reForm = true; if (!(T.subQ && T.subQ.length)) { liveFormation(M, T, T.form || T.tc.f); T.reForm = false; } continue; }
      }
      const outs = onP(T).filter(m => m.pos !== 'TW' && !m.subOut).sort((a, b) => auMud(a) - auMud(b));
      const n = Math.min(5 - T.subs, T.win === 1 ? ri(1, 2) : T.win === 2 ? 2 : 1);
      for (let i = 0; i < n && outs[i]; i++) { if (outs[i].fit > (T.win >= 3 ? 80 : 84) && !outs[i].yel && diff >= 0) continue; autoSub(M, T, outs[i], false, outs[i].fit < 68 ? 'muede' : outs[i].yel && rnd() < 0.6 ? 'gelb' : diff < 0 ? 'offensiv' : diff > 0 ? 'sichern' : 'taktisch'); }
    }
  }
}

function liveFormation(M, T, f) {
  const F = FORMATIONS[f]; if (!F) return;
  const ons = T.pl.filter(m => m.on); const S = STYLES[(T.c.coach && T.c.coach.style) || 'pragmatisch'] || STYLES.pragmatisch;
  let slots = F.map((s, i) => i);
  while (slots.length > ons.length) { const cand = slots.filter(i => F[i][0] !== 'TW' && !(F[i][0] === 'ST' && slots.filter(j => F[j][0] === 'ST').length === 1)); cand.sort((a, b) => F[b][2] - F[a][2]); slots = slots.filter(i => i !== cand[0]); }
  const free = new Set(ons); const asg = [];
  const order = slots.slice().sort((a, b) => (F[a][0] === 'TW' ? -1 : 0) - (F[b][0] === 'TW' ? -1 : 0));
  for (const i of order) {
    const [pos, x, y] = F[i]; const role = S.roles[pos] || DEFAULT_ROLE[pos][0];
    let best = null, bv = -1e9;
    for (const m of free) { const v = (pos === 'TW') !== (m.pos === 'TW' || m.p.pos === 'TW') ? -999 : roleOvr(m.p, pos, role) + (m.pos === pos ? 3 : 0); if (v > bv) { bv = v; best = m; } }
    if (!best) continue; free.delete(best);
    const duty = DEFAULT_ROLE[pos][1]; const r = PROLES[role]; const d = r.d.includes(duty) ? duty : r.d[Math.floor(r.d.length / 2)];
    best.pos = pos; best.role = role; best.duty = d; best.g = [x, y]; best.b = autoPosB(pos, x, y, role, d);
  }
  T.form = f; T.rot = null;
  ev(M, 'form', T.side, { f });
}

// ---------- Trainer an der Seitenlinie: Umstellungen, Wechsel bei Unterbrechung, Zurufe ----------
const SHOUTS = {
  druck: { n: '💪 Mehr Druck!', d: { press: 15, pint: 15, tempo: 10, line: 5 } },
  ruhe: { n: '🧘 Ruhe, Ball halten!', d: { tempo: -15, geduld: 20, risiko: -15, pass: -10 } },
  zeit: { n: '⏱️ Zeit von der Uhr nehmen!', d: { tempo: -25, geduld: 30, risiko: -25 }, zeit: 1 },
  aussen: { n: '↔️ Über außen spielen!', d: { width: 15 }, set: { fokus: 'fluegel' } },
  risiko: { n: '🚀 Mehr Risiko!', d: { risiko: 20, tempo: 10, dist: 15 } },
  hinten: { n: '🛡️ Hinten konzentrieren!', d: { line: -8, kompakt: 15 }, set: { rest: 4 } },
};
function shoutEnd(T) { const S0 = T.shout; if (!S0) return; for (const k in S0.undo) T.ins[k] = S0.undo[k]; T.shout = null; }
function applyShout(M, T, k, quiet) {
  const D = SHOUTS[k]; if (!D) return; shoutEnd(T);
  const ons = T.pl.filter(m => m.on); const iq = ons.reduce((s, m) => s + m.p.a[AI.tak] * 0.6 + m.p.a[AI.ent] * 0.4, 0) / Math.max(1, ons.length);
  const auth = T.user ? clamp((G.manager.rep || 50), 20, 95) : clamp((T.c.coach && T.c.coach.rep) || 60, 20, 95);
  const eff = clamp(0.45 + (iq - 55) / 90 + (auth - 50) / 160, 0.3, 1.15);
  const undo = {};
  for (const key in D.d) { undo[key] = T.ins[key]; T.ins[key] = clamp(Math.round((T.ins[key] != null ? T.ins[key] : 50) + D.d[key] * eff), 0, 100); }
  for (const key in (D.set || {})) { undo[key] = T.ins[key]; T.ins[key] = D.set[key]; }
  T.shout = { k, until: M.clock + 300, undo, eff };
  if (!quiet) ev(M, 'note', T.side, { ic: '📣', txt: `${T.user ? 'Von der Seitenlinie' : 'Der Trainer von ' + (typeof SHORTN === 'function' ? SHORTN(T.c.id) : T.c.short)} ruft: „${D.n.replace(/^\S+\s/, '')}“${eff > 0.9 ? ' – die Mannschaft setzt es sofort um.' : eff < 0.55 ? ' – so richtig kommt die Botschaft nicht an.' : ''}` });
}
function shoutStep(M) { for (const T of M.T) if (T.shout && M.clock > T.shout.until) shoutEnd(T); }
const MODE_D = {
  off: { press: 10, line: 8, tempo: 12, risiko: 12, geduld: -15 },
  all: { press: 18, line: 15, tempo: 20, risiko: 25, geduld: -30, set: { flanke: 'frueh', rest: 2 } },
  hold: { press: -8, line: -6, tempo: -10, geduld: 15, risiko: -10 },
  park: { press: -18, line: -15, tempo: -20, geduld: 30, risiko: -20, kompakt: 15, set: { rest: 4 } },
  hold10: { line: -8, press: -10, kompakt: 12 },
  punkt: { press: -10, line: -8, tempo: -8, risiko: -15, geduld: 10, kompakt: 10, set: { rest: 4 } },
  safer: { line: -8, kompakt: 10, press: -6 },
  push: { risiko: 8, tempo: 6, set: { rest: 3 } },
  verw: { press: -10, tempo: -10, geduld: 15, risiko: -8 },
  deckel: { press: -20, tempo: -20, geduld: 30, risiko: -18, line: -6 },
  under: { kompakt: 18, line: -3 },
};
const MODE_TXT = { off: 'öffnet das Spiel und geht mehr ins Risiko', all: 'wirft jetzt alles nach vorne', hold: 'zieht sich etwas zurück und verwaltet die Führung', park: 'mauert jetzt – alle hinter den Ball', hold10: 'ordnet sich nach dem Platzverweis neu und steht tiefer', punkt: 'gibt sich mit dem Punkt zufrieden und geht kein Risiko mehr', safer: 'reagiert auf den Druck und steht kompakter', push: 'will den Heimsieg und erhöht vorsichtig das Risiko', verw: 'verwaltet die Führung und spart Kräfte', deckel: 'lässt den Ball nur noch laufen – das Spiel ist entschieden', under: 'steht als Außenseiter besonders kompakt', normal: 'kehrt zum ursprünglichen Plan zurück' };
function aiCoach(M) {
  const mn = minuteOf(M.half, M.clock);
  for (const T of M.T) {
    if (T.user && M.live) continue;
    if (M.clock < (T.coachAt || 0)) continue; T.coachAt = M.clock + 60 + rnd() * 30;
    const d = M.sc[T.side] - M.sc[1 - T.side]; const style = (T.c.coach && T.c.coach.style) || 'pragmatisch';
    const nOn = onP(T).length, nOpp = onP(M.T[1 - T.side]).length;
    if (!T.base) { T.base = Object.assign({}, T.ins); T.baseF = T.form || T.tc.f; }
    let mode = 'normal';
    if (d < 0 && mn >= 50) mode = mn >= 77 || d <= -2 ? 'all' : 'off';
    else if (d >= 3) mode = 'deckel'; /* drei Tore vorn: Ball laufen lassen, nicht mehr nachsetzen */
    else if (d > 0 && mn >= 68) mode = (d === 1 && mn >= TUNE('PRK', 80)) ? 'park' : 'hold';
    else if (d >= 2 && mn >= 30) mode = 'verw'; /* zwei Tore vorn: Kräfte sparen, Spiel verwalten */
    else if (nOn < nOpp) mode = 'hold10';
    else if (d === 0 && !koAgg(M) && ((mn >= TUNE('PKA', 80) && T.c.str - M.T[1 - T.side].c.str <= -3) || (mn >= TUNE('PKB', 75) && T.side === 1 && !M.neutral && T.c.str - M.T[1 - T.side].c.str <= 3))) mode = 'punkt';
    else if (d === 0 && mn >= 80 && !koAgg(M) && T.side === 0 && !M.neutral) mode = 'push'; /* Heimteam bei Remis: etwas mehr Risiko, aber die Restverteidigung bleibt */ /* Remis in der Schlussphase: der Außenseiter und das Auswärtsteam nehmen den Punkt mit */
    else if (d >= 0 && mn > 25 && M.st.xg[1 - T.side] - M.st.xg[T.side] > 1.2) mode = 'safer';
    else if ((T.c.str || 0) - (M.T[1 - T.side].c.str || 0) <= -7) mode = 'under'; /* klarer Außenseiter: Ketten enger zusammen */
    if (style === 'mauern' && mode === 'hold') mode = 'park';
    if (mode === (T.mode || 'normal')) continue;
    T.mode = mode; const B = T.base; const I = T.ins; const sh = T.shout; shoutEnd(T);
    for (const k in B) I[k] = B[k];
    const D = MODE_D[mode]; if (D) { for (const k in D) if (k !== 'set') I[k] = clamp((I[k] != null ? I[k] : 50) + D[k], 0, 100); for (const k in (D.set || {})) I[k] = D.set[k]; }
    if (mode === 'punkt' && T.side === 1) { I.press = Math.min(I.press, 45); I.tempo = Math.round(I.tempo * 0.85); } else if (mode === 'push') I.press = Math.round(I.press * 0.85); /* Remis spät: die Kräfte nach 75 Minuten Pressing sind weg – kompakter, kontrollierter */
    // Formation: Brechstange mit zweitem Stürmer, Mauern mit Fünferkette
    const F = T.form || T.tc.f; const nST = (FORMATIONS[F] || []).filter(x => x[0] === 'ST').length;
    let nf = null;
    if (mode === 'all' && nST < 2) nf = style === 'ballbesitz' ? '4-3-1-2' : '4-4-2';
    else if (mode === 'park' && !/^5/.test(F) && style !== 'gegenpress' && style !== 'ballbesitz') nf = nST >= 2 ? '5-3-2' : '5-4-1';
    else if (mode === 'normal' && T.baseF && F !== T.baseF) nf = T.baseF;
    ev(M, 'note', T.side, { ic: '📋', txt: `${typeof SHORTN === 'function' ? SHORTN(T.c.id) : T.c.short} ${MODE_TXT[mode]}${nf ? ` – Umstellung auf ${nf}.` : '.'}` });
    if (nf && FORMATIONS[nf]) { liveFormation(M, T, nf); if (M.S) for (const m of T.pl) m.job = null; }
    if (mode === 'all' || mode === 'off') { if (rnd() < 0.5) applyShout(M, T, mode === 'all' ? 'risiko' : 'druck', false); }
    else if (mode === 'park' && mn >= 85) applyShout(M, T, 'zeit', false);
  }
}
// Wechsel im durchgehenden Spiel: Der Spieler wartet an der Seitenlinie, bis der Ball ruht
function subQueue(M, T, out, inId, reason) {
  T.subQ = T.subQ || []; T.subQ.push({ out, inId, reason }); out.subOut = true; T.bench = T.bench.filter(x => x !== inId); T.subs++;
}
function subFlush(M) {
  const S = M.S; let n = 0; const txt = [], liegt = S && S.treat && M.clock < S.treat.until ? S.treat.m : null; /* wer behandelt wird, geht erst danach vom Feld */
  for (const T of M.T) {
    for (const m of T.pl) if (m.raus && m.on && m !== liegt) { m.on = false; m.to = M.clock; m.outHalf = M.half; m.raus = 0; }
    if (!T.subQ || !T.subQ.length) continue;
    const rest = []; for (const q of T.subQ) {
      const out = q.out; if (out === liegt) { rest.push(q); continue; } out.subOut = false; if (!out.on) { T.bench.push(q.inId); T.subs--; continue; }
      T.bench.push(q.inId); T.subs--; subIn(M, T, out, q.inId, q.reason, true); n++;
      const nm = T.pl[T.pl.length - 1]; if (S && out.x != null) { nm.x = out.x < 34 ? -1 : PW + 1; nm.y = 52.5; nm.vx = nm.vy = 0; nm._side = T.side; nm.tx = nm.x; nm.ty = nm.y; nm.urg = 0; nm.run = null; nm.recv = 0; nm.beat = 0; }
      txt.push(`${T.c.short}: ${q.inId && G.players[q.inId] ? (G.players[q.inId].no || '') : ''} ⇄ ${out.p.no || ''}`);
    }
    T.subQ = rest;
    if (T.reForm) { T.reForm = false; liveFormation(M, T, T.form || T.tc.f); for (const m of T.pl) m.job = null; }
  }
  if (n && S) {
    const lead = M.sc[0] === M.sc[1] ? -1 : M.sc[0] > M.sc[1] ? 0 : 1; const late = minuteOf(M.half, M.clock) >= 80;
    const extra = 6 * n + (late && lead >= 0 ? 10 * n : 0); S.dead = Math.max(S.dead, M.clock + extra); S.call = '🔁 Wechsel ' + txt.join(' · ');
    if (M.half === 1) M.st1 = Math.min(480, M.st1 + 10 * n); else M.st2 = Math.min(600, M.st2 + 12 * n);
  }
}
// ---------- Ballbesitzkette ----------
// Druck an einem Punkt (Bezugssystem der Verteidiger) aus den echten Positionen der Laufwege
function pressureCtx(ctx, D, X, Y, counter, A) {
  let n = 0, sk = 0, wsum = 0, best = null, bw = 0;
  for (const [m, p] of ctx.D) {
    if (m.pos === 'TW') continue;
    const d = Math.hypot(p[0] - X, p[1] - Y);
    let w = d < 6 ? 1 : d < 11 ? 0.6 : d < 17 ? 0.22 : 0;
    if (!w) continue;
    w *= m._dw || (m._dw = 0.6 + 0.4 * PROLES[m.role].dw);
    const k = m._dsk != null && m._dskT === M_TICK ? m._dsk : dskOf(m);
    n += w; sk += k * w; wsum += w;
    if (w * k > bw) { bw = w * k; best = m; }
  }
  if (counter) n *= 0.6;
  if (A && A.rot) n *= 1 - (A.ins.rot / 100) * 0.22 * clamp((A.tak - 40) / 40, 0.2, 1.2) * (0.5 + A.fam * 0.5);
  if (D.brain) n *= BR_T.dp;
  return { n, sk: wsum ? sk / wsum : 50, best };
}
function pickCarrier(T, x, y) { return pickW(onP(T), m => { const [px, py] = shapeB(T, m); const d = Math.hypot(px - x, py - y); return Math.exp(-d / 13) * PROLES[m.role].inv; }); }
function runChain(M) {
  const A = M.T[M.att], D = M.T[1 - M.att];
  M_TICK++;
  updateRotation(M, A);
  let x = M.bx, y = M.by, car = M.car && M.car.on ? M.car : pickCarrier(A, x, y);
  let counter = M.counter; M.counter = false;
  let lastPass = null, keyPasser = null, prevCtx = null; const path = []; let drib = 0, longLast = false; M.chainStart = { x, y, counter };
  const tempoF = 1.15 - A.ins.tempo / 260;
  if (counter) ev(M, 'counter', M.att, { p: car.id });
  for (let step = 0; step < 24; step++) {
    // Ballführender behauptet den Ball und trägt ihn in freie Räume (Druck aus der letzten Lage geschätzt)
    if (car.pos !== 'TW' && prevCtx) { const n0 = pressureCtx(prevCtx, D, 100 - x, 100 - y, counter, A).n; if (n0 < 0.9) { const dr = (1 + rnd() * 4) * (1 - n0) * (counter ? 1.6 : 1); y = clamp(y + dr, 2, Math.max(prevCtx.offY, y)); } }
    const ctx = teamCtx(A, D, x, y, car, counter); prevCtx = ctx;
    const prC = pressureCtx(ctx, D, 100 - x, 100 - y, counter, A);
    tick(M, (1.2 + rnd() * 3.4) * tempoF * (counter ? 0.6 : 1));
    if (M.clock >= halfEnd(M)) { M.bx = x; M.by = y; M.car = car; return; }
    frame(M, x, y, car);
    M.lastCtx = ctx; M.lastCtxSide = A.side;
    const r = PROLES[car.role];
    if (car.pos !== 'TW' && rnd() < 0.0105 * (D.ins.hart / 55) * (0.6 + y / 100)) { const of = prC.best || nearest(D, 100 - x, 100 - y, false); if (of && foul(M, A, D, car, of, x, y, true)) return; }
    const cx = Math.abs(x - 50);
    const inBox = y > 83 && cx < 22;
    let pShot = 0;
    if (car.pos !== 'TW' && y > 68 && cx < 32) pShot = (inBox ? 0.115 : y > 76 ? 0.034 : 0.015) * (0.6 + r.sh * 0.45) * (1 + (car.p.a[AI.abs] - 60) / 200) * (prC.n < 0.6 ? 1.08 : 1);
    const wideOk = (x < 20 || x > 80) && y > 62 && car.pos !== 'TW'; const pCr = wideOk ? 0.26 * (0.55 + A.ins.width / 110) * (0.7 + (r.wid || 0.8) * 0.3) : 0;
    const pDr0 = car.pos === 'TW' ? 0.01 : 0.1 + r.dr * 0.32 + (car.p.a[AI.dri] - 60) / 320;
    const longP0 = clamp(A.ins.pass / 100 * 0.42 + (car.pos === 'TW' ? 0.2 + A.ins.pass / 200 - (car.role === 'atw' ? 0.25 : 0) : 0) + (counter ? 0.12 : 0) + (D.ins.line > 65 && y > 35 ? 0.06 : 0), 0.02, 0.85);
    const act = A.brain ? brainDecide(M, A, D, car, x, y, ctx, prC, counter, { sh: pShot, cr: pCr, dr: pDr0, longP: longP0 }) : null;
    if (act ? act.a === 'shot' : rnd() < pShot) return shot(M, A, D, car, x, y, { assist: lastPass, counter, kp: keyPasser, ctx, via: counter ? 'counter' : drib >= 1 ? 'dribble' : longLast ? 'long' : path.length >= 3 ? 'combo' : 'pass', prev: path.slice(-4, -1) });
    if (act ? act.a === 'cross' : (x < 20 || x > 80) && y > 62 && car.pos !== 'TW' && rnd() < 0.26 * (0.55 + A.ins.width / 110) * (0.7 + (r.wid || 0.8) * 0.3)) return cross(M, A, D, car, x, y, ctx, { counter, prev: path.slice(-3) });
    let pDr = car.pos === 'TW' ? 0.01 : 0.1 + r.dr * 0.32 + (car.p.a[AI.dri] - 60) / 320;
    if (act ? act.a === 'drib' : rnd() < pDr) {
      const pr = prC;
      const att = attr(car, 'dri') * 0.5 + attr(car, 'bal') * 0.2 + attr(car, 'ant') * 0.2 + attr(car, 'spd') * 0.1;
      const p = 0.66 + (att - pr.sk) * 0.006 - pr.n * 0.085 + (counter ? 0.08 : 0);
      car.s.dr++;
      if (rnd() < clamp(p, 0.15, 0.92)) { drib++; car.s.drw++; car.sc += 0.08; M.st.tk[1 - M.att]++; y = clamp(y + 6 + rnd() * 10, 2, 97); x = clamp(x + (rnd() - 0.5) * 14 + (r === PROLES.ist || r === PROLES.ifl ? (50 - x) * 0.15 : 0), 3, 97); tick(M, 1.5); frame(M, x, y, car); continue; }
      const tk = pr.best || nearest(D, 100 - x, 100 - y, false);
      if (tk) { tk.s.tk++; tk.s.tkw++; M.st.tk[D.side]++; }
      car.sc -= 0.05;
      if (foul(M, A, D, car, tk, x, y)) return;
      if (tk) tk.sc += 0.12;
      return turnover(M, A, D, car, x, y, tk);
    }
    // Pass
    const longP = clamp(A.ins.pass / 100 * 0.42 + (car.pos === 'TW' ? 0.2 + A.ins.pass / 200 - (car.role === 'atw' ? 0.25 : 0) : 0) + (counter ? 0.12 : 0) + (D.ins.line > 65 && y > 35 ? 0.06 : 0), 0.02, 0.85);
    const long = act ? !!act.long : rnd() < longP;
    const res = pass(M, A, D, car, x, y, long, counter, ctx, act);
    M.st.pa[A.side]++;
    if (!res.ok) {
      if (res.offside) { M.st.off[A.side]++; tick(M, 1); frame(M, res.x, res.y, null); ev(M, 'off', A.side, { p: res.to.id }); return restart(M, D, 100 - res.y, 100 - res.x, 'fk'); }
      if (res.by) { res.by.s.in++; res.by.sc += 0.1; }
      car.sc -= y < 30 ? 0.14 : 0.05; car.s.err += y < 30 ? 1 : 0;
      tick(M, 0.8);
      return turnover(M, A, D, car, res.y, res.x, res.by, y < 30);
    }
    M.st.po[A.side]++;
    keyPasser = (res.y > 70 || res.through) ? car : null;
    tick(M, 0.5 + Math.hypot(res.x - x, res.y - y) * 0.025);
    path.push(car.id); longLast = long; drib = 0; lastPass = car; car = res.to; x = res.x; y = res.y;
    frame(M, x, y, car);
    if (res.through) return shot(M, A, D, car, x, y, { assist: lastPass, oneOnOne: true, kp: lastPass, via: counter ? 'counter' : 'through', prev: path.slice(-4, -1) });
  }
  M.bx = x; M.by = y; M.car = car;
}
function pass(M, A, D, car, x, y, long, counter, ctx, act) {
  const tempo = A.ins.tempo / 100;
  const dy = long ? 18 + rnd() * 26 : (rnd() < 0.3 ? -8 + rnd() * 7 : 2 + rnd() * 10 * (0.6 + tempo));
  const ty = clamp(y + dy, 3, 97);
  const rot = A.ins.rot / 100;
  const cand = [...ctx.A.keys()].filter(m => m !== car && (m.pos !== 'TW' || ty < 30));
  // Anspielstation: wer steht in der Nähe des Zielraums und ist frei?
  const rec = act && act.to && act.to.on ? act.to : pickW(cand, m => { const [px, py] = ctx.A.get(m); const d = Math.abs(py - ty) + Math.abs(px - x) * (long ? 0.18 : 0.33); const fr = ctx.free.get(m) || 20; return Math.exp(-d / 11) * PROLES[m.role].inv * (0.75 + Math.min(1, fr / 16) * 0.5); });
  let [rx, ry] = ctx.A.get(rec); rx = clamp(rx + (rnd() - 0.5) * 6, 3, 97); ry = clamp(ry + (rnd() - 0.5) * 5, 2, 97);
  const pr = pressureCtx(ctx, D, 100 - rx, 100 - ry, counter, A);
  const passSk = long ? attr(car, 'lpa') * 0.6 + attr(car, 'ueb') * 0.2 + attr(car, 'kpa') * 0.2 : attr(car, 'kpa') * 0.65 + attr(car, 'ueb') * 0.15 + attr(car, 'ent') * 0.2;
  const recSk = attr(rec, 'bal') * 0.6 + attr(rec, 'ant') * 0.2 + attr(rec, 'kra') * 0.2;
  // Passweg: Gegenspieler zwischen Ball und Empfänger
  let lane = 0; const ax = 100 - x, ay = 100 - y, bx = 100 - rx, by = 100 - ry; const L2 = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
  for (const [m, p] of ctx.D) { if (m.pos === 'TW') continue; const t = clamp(((p[0] - ax) * (bx - ax) + (p[1] - ay) * (by - ay)) / L2, 0, 1); const d = Math.hypot(ax + t * (bx - ax) - p[0], ay + t * (by - ay) - p[1]); if (t > 0.1 && t < 0.9 && d < 4) lane += (4 - d) / 4; }
  let p = 0.955 - pr.n * 0.078 - lane * (long ? 0.05 : 0.09) - (long ? 0.15 : 0) - Math.max(0, ry - 58) * 0.0072 + (passSk - 60) * 0.003 + (recSk - 60) * 0.0015 - (pr.sk - 60) * 0.0025 * Math.min(pr.n, 2) + (A.fam - 0.5) * 0.06;
  if (rot > 0.3) p -= (rot - 0.3) * 0.12 * clamp((60 - A.tak) / 30, 0, 1.2);
  if (!long) p += (1 - A.ins.pass / 100) * 0.035 * (0.6 + A.fam * 0.6);
  if (D.brain) p -= Math.max(0, ry - 66) * 0.01 * BR_T.box;
  if (A.brain) p += BR_T.pq;
  let through = false, offside = false;
  const runner = ['ms', 'kn', 'ist', 'rd', 'sst', 'pst', 'kst', 'fl', 'fv', 'kav', 'mez', 'auf'].includes(rec.role);
  if (long && ry > ctx.offY - 8 && car.pos !== 'TW') {
    const space = ctx.lineY; const defSpd = avgAttr(D, ['IV', 'LV', 'RV'], 'spd');
    const pTh = 0.3 * (0.02 + (space - 14) / 130 + (attr(rec, 'spd') - defSpd) / 260 + PROLES[car.role].cr * 0.06 + (attr(car, 'ueb') - 60) / 400) * (runner ? 1.3 : 0.6);
    if (rnd() < (act && act.th ? clamp(pTh * 3 + 0.25, 0.2, 0.8) : act && act.to ? clamp(pTh * 0.5, 0.005, 0.2) : clamp(pTh, 0.01, 0.4))) {
      if (rnd() < 0.24 - (attr(rec, 'ant') - 60) / 300) offside = true; else { through = true; p += 0.04; ry = Math.max(ry, 82); rx = clamp(50 + (rx - 50) * 0.5, 25, 75); }
    }
  }
  if (!offside && !through && long && ry > 70 && car.pos !== 'TW' && rnd() < 0.045 - (attr(rec, "ant") - 60) / 900) offside = true;
  car.s.pa++;
  if (offside) return { ok: false, offside: true, to: rec, x: rx, y: Math.min(97, ry + 4) };
  const ok = rnd() < clamp(p, 0.1, 0.975);
  if (ok) { car.s.po++; car.sc += ry - y > 15 ? 0.045 : 0.012; if (ry > 75 && ry - y > 8) { car.sc += 0.03; } }
  return { ok, to: rec, x: rx, y: ok ? ry : (y + ry) / 2, through, by: ok ? null : (pr.best || nearest(D, 100 - rx, 100 - ry, false)) };
}
function avgAttr(T, poss, k) { const l = onP(T).filter(m => poss.includes(m.pos)); return l.length ? l.reduce((s, m) => s + attr(m, k), 0) / l.length : 55; }

function turnover(M, A, D, car, x, y, winner, ownThird) {
  // Gegenpressing: sofortige Rückeroberung
  const nearN = M.lastCtx && M.lastCtxSide === A.side ? [...M.lastCtx.A.values()].filter(p => Math.hypot(p[0] - x, p[1] - y) < 14).length : 2;
  if (A.ins.verl === 'gegenpress' && y > 40 && rnd() < 0.045 * nearN * (A.ins.press / 75) * (0.8 + A.fam * 0.4)) {
    const pr = nearest(A, x, y, true); if (pr) { pr.s.tkw++; pr.sc += 0.1; M.st.tk[A.side]++; ev(M, 'gegenpress', A.side, { p: pr.id }); M.bx = clamp(x, 3, 97); M.by = clamp(y + 3, 3, 97); M.car = pr; tick(M, 3); return; }
  }
  M.lastErr = ownThird ? { m: car, c: M.clock, side: A.side } : null;
  // Konter, wenn der Gegner hoch steht
  const high = M.lastCtx && M.lastCtxSide === A.side ? [...M.lastCtx.A.values()].filter(p => p[1] > Math.max(60, y)).length : onP(A).filter(m => shapeB(A, m)[1] > 58).length;
  const gkHigh = onP(A).find(m => m.pos === 'TW' && shapeB(A, m)[1] > 14);
  M.counter = y > 45 && rnd() < (D.ins.gew === 'konter' ? 1 : 0.4) * (0.02 + high * 0.008 + Math.max(0, A.ins.line - 50) / 600);
  M.att = D.side; M.bx = 100 - x; M.by = 100 - y; M.car = winner && winner.on ? winner : null; tick(M, 1.5); frame(M, M.bx, M.by, M.car);
  if (gkHigh && M.by > 45 && rnd() < 0.05 + (shapeB(A, gkHigh)[1] - 14) / 120) M.emptyNet = true;
}
function restart(M, T, y, x, kind) { M.att = T.side; M.bx = clamp(x, 3, 97); M.by = clamp(y, 2, 97); M.car = null; tick(M, ri(8, 20)); }

function foul(M, A, D, victim, offender, x, y, sure) {
  if (!offender) return false;
  const pF = 0.1 + (D.ins.hart - 50) / 380 + (offender.p.a[AI.zwk] < 50 ? 0.03 : 0);
  if (!sure && rnd() > pF) return false;
  offender.s.fo++; offender.sc -= 0.05; M.st.fo[D.side]++;
  const r = rnd();
  const ci = { v: victim.id, y: 100 - y, tac: !!(M.chainStart && M.chainStart.counter) || y > 55 && rnd() < 0.3, zone: y > 66 ? 'vor dem Strafraum' : y > 40 ? 'im Mittelfeld' : 'in der gegnerischen Hälfte' };
  let carded = true; if (r < 0.004) card(M, D, offender, 'red', ci); else if (r < (0.17 + (D.ins.hart - 50) / 300) * (offender.yel ? 0.45 : 1)) card(M, D, offender, 'yel', ci); else carded = false;
  const inBox = y > 84 && Math.abs(x - 50) < 22;
  if (inBox && rnd() < 0.25) { penalty(M, A, D, victim); return true; }
  if (!carded) ev(M, 'foul', D.side, { p: offender.id, v: victim.id, y, tac: !!M.chainStart && M.chainStart.counter });
  if (y > 70 && Math.abs(x - 50) < 30 && rnd() < 0.5) { freeKickShot(M, A, D, x, y); return true; }
  M.att = A.side; M.bx = x; M.by = Math.min(y, 90); M.car = null; tick(M, ri(10, 25));
  return true;
}
function card(M, T, m, kind, info) {
  if (M.S && M.sim) M.S.cardTo = { x: m.x, y: m.y, until: M.clock + 7 }; if (M.S && M.S.tkL && M.clock - M.S.tkL.t < 0.3) M.S.tkL.f = kind === 'red' || (kind === 'yel' && m.yel >= 1) ? 3 : 2; /* für die 3D-Ansicht: Gelb (2) oder Rot (3) */ // der Schiedsrichter geht zum Spieler und zeigt die Karte
  if (kind === 'yel') { m.yel++; m.sc -= 0.2; if (m.yel >= 2) { ev(M, 'gelbrot', T.side, Object.assign({ p: m.id }, info || {})); m.red = true; m.on = false; m.to = M.clock; m.p.sus = 1; return; } ev(M, 'yel', T.side, Object.assign({ p: m.id }, info || {})); }
  else { m.red = true; m.on = false; m.to = M.clock; m.sc -= 1.4; m.p.sus = ri(1, 3); ev(M, 'red', T.side, Object.assign({ p: m.id }, info || {})); }
  if (M.S && M.sim && (kind !== 'yel' || m.red || rnd() < 0.3)) { M.S.rudel = { until: M.clock + 6 + rnd() * (kind === 'yel' && !m.red ? 6 : 14), side: T.side, x: m.x, y: m.y }; ev(M, 'rudel', T.side, { p: m.id, red: kind !== 'yel' || m.red }); } // Diskussionen mit dem Schiedsrichter
}
function bestFor(T, keys, pref) { if (pref) { const m = onP(T).find(x => x.id === pref); if (m) return m; } return onP(T).filter(m => m.pos !== 'TW').sort((a, b) => keys.reduce((s, k) => s + b.p.a[AI[k]], 0) - keys.reduce((s, k) => s + a.p.a[AI[k]], 0))[0]; }
function keeper(T) { return onP(T).find(m => m.pos === 'TW') || onP(T)[0]; }

function shot(M, A, D, sh, x, y, o) {
  o = o || {};
  const dxm = (x - 50) * 0.68, dym = (100 - y) * 1.05; const d = Math.hypot(dxm, dym);
  let xg = 0.75 * Math.exp(-d / 6);
  if (o.header) xg *= 0.6; if (o.oneOnOne) xg = Math.max(xg, 0.2 + rnd() * 0.14); if (o.fk) xg = 0.055 + rnd() * 0.03; if (o.pen) xg = 0.76;
  const pr = (o.pen || o.fk) ? { n: 0, best: null } : pressure(D, 100 - x, 100 - y, 100 - x, 100 - y, o.counter, A);
  if (!o.oneOnOne) xg *= Math.max(0.35, 1 - pr.n * 0.13);
  if (M.emptyNet) { xg = Math.max(xg, 0.45); M.emptyNet = false; }
  xg = clamp(xg, 0.01, 0.95);
  const q = o.header ? attr(sh, 'kop') * 0.7 + attr(sh, 'spr') * 0.3 : (o.fk || d > 19) ? attr(sh, 'dis') * 0.7 + attr(sh, 'ner') * 0.3 : attr(sh, 'abs') * 0.75 + attr(sh, 'ner') * 0.25;
  const gk = keeper(D); const gq = gk ? attr(gk, 'ref') * 0.55 + attr(gk, 'sbh') * 0.25 + attr(gk, 'her') * 0.2 : 20;
  let pGoal = xg * (0.78 + q / 280) * (1.3 - gq / 190);
  if (o.pen) pGoal = 0.62 + (q - 60) / 250 - (gq - 60) / 400;
  if (A.brain && !o.pen) pGoal *= BR_T.fin;
  if (!M.sim && !o.pen) { const lv = Math.max(0, (M.T[0].c.str + M.T[1].c.str) / 2 - 67); pGoal *= 0.92 / (1 + 0.0018 * lv * lv); } // Spitzenteams spielen mehr Chancen heraus, ohne dass die Liga zum Torfestival wird
  pGoal = clamp(pGoal, 0.005, 0.96);
  M.st.sh[A.side]++; { const xa = M.sim || o.pen ? xg : xg * 0.72; M.st.xg[A.side] += xa; sh.s.sh++; sh.s.xg += xa; } /* Minutenrechnung: angezeigte xG passen zu den Toren */
  const pBlock = o.pen || o.fk || o.oneOnOne ? 0 : Math.min(0.35, pr.n * 0.1);
  if (rnd() < pBlock) {
    const bl = pr.best || nearest(D, 100 - x, 100 - y, false); if (bl) { bl.s.bl++; bl.sc += 0.14; }
    ev(M, 'block', A.side, { p: sh.id, b: bl ? bl.id : 0, xg });
    return rnd() < 0.3 ? corner(M, A, D) : turnover(M, A, D, sh, x, y, bl);
  }
  const pOn = clamp(0.15 + q / 330 + xg * 0.5, pGoal + 0.02, 0.85);
  const r = rnd();
  frame(M, x, y, sh); tick(M, 1.2);
  const assist = o.assist && o.assist !== sh ? o.assist : null;
  const info = { via: o.via || 'pass', lat: o.lat || (x < 38 ? 'links' : x > 62 ? 'rechts' : 'zentral'), prev: (o.prev || []).filter(id => id !== sh.id && (!assist || id !== assist.id)).slice(-2), as: assist ? assist.id : 0, k: gk ? gk.id : 0, ecke: rnd() < 0.5 ? 'linke' : 'rechte', hoch: rnd() < 0.4 };
  if (o.kp && o.kp !== sh) { o.kp.s.kp++; o.kp.sc += 0.18; }
  if (r < pGoal) {
    frame(M, 47 + rnd() * 6, 100, null);
    M.sc[A.side]++; sh.s.g++; sh.s.sot++; M.st.sot[A.side]++;
    sh.sc += 1.0 + (xg < 0.1 ? 0.3 : 0);
    if (assist) { assist.s.a++; assist.sc += 0.55; }
    if (gk) gk.sc -= Math.max(0.05, 0.32 - xg * 0.3);
    onP(D).filter(m => m.pos === 'IV' || m.pos === 'LV' || m.pos === 'RV' || m.pos === 'ZDM').forEach(m => m.sc -= 0.07);
    if (M.lastErr && M.lastErr.side === D.side && M.clock - M.lastErr.c < 30) { M.lastErr.m.sc -= 0.5; M.lastErr.m.s.err++; }
    ev(M, 'goal', A.side, Object.assign({}, info, { p: sh.id, as: assist ? assist.id : 0, xg, pen: !!o.pen, fk: !!o.fk, head: !!o.header, cnt: !!o.counter, oo: !!o.oneOnOne, d: Math.round(d), sc: M.sc.slice() }));
    M.lastErr = null;
    return kickoff(M, D);
  }
  if (r < pOn) {
    frame(M, 47 + rnd() * 6, 97, gk || null);
    sh.s.sot++; M.st.sot[A.side]++; sh.sc += 0.08;
    if (gk) { gk.s.sv++; gk.sc += 0.15 + xg * 0.9; }
    ev(M, o.pen ? 'pensave' : 'save', A.side, Object.assign({}, info, { p: sh.id, k: gk ? gk.id : 0, xg, head: !!o.header, d: Math.round(d), oo: !!o.oneOnOne, fk: !!o.fk }));
    if (!o.pen && rnd() < 0.14) { const rb = nearest(A, 50, 88, true, null); if (rb) { tick(M, 2); return shot(M, A, D, rb, 50 + (rnd() - 0.5) * 16, 89, { assist: null, via: 'rebound' }); } }
    return rnd() < 0.25 ? corner(M, A, D) : goalKick(M, D);
  }
  const post = rnd() < 0.07;
  frame(M, post ? (rnd() < 0.5 ? 44 : 56) : (rnd() < 0.5 ? 30 + rnd() * 12 : 58 + rnd() * 12), 100, null);
  sh.sc -= xg > 0.3 ? 0.18 : 0.02;
  ev(M, post ? 'post' : o.pen ? 'penmiss' : 'miss', A.side, Object.assign({}, info, { p: sh.id, xg, head: !!o.header, d: Math.round(d), oo: !!o.oneOnOne, fk: !!o.fk }));
  return goalKick(M, D);
}
function kickoff(M, T) { M.att = T.side; M.bx = 50; M.by = 50; M.car = null; M.counter = false; tick(M, ri(30, 60)); frame(M, 50, 50, null); }
function goalKick(M, T) { M.att = T.side; M.bx = 50; M.by = 6; M.car = keeper(T); M.counter = false; tick(M, 3); frame(M, 50, 6, M.car); tick(M, ri(9, 25)); }
function cross(M, A, D, car, x, y, ctx, info) {
  const fq = attr(car, 'fla') * 0.8 + attr(car, 'ueb') * 0.2;
  const tg = ctx ? [...ctx.A.entries()].filter(([m, p]) => m !== car && m.pos !== 'TW' && p[1] > 72 && Math.abs(p[0] - 50) < 26).map(([m]) => m) : onP(A).filter(m => m !== car && m.pos !== 'TW' && shapeB(A, m)[1] > 62);
  car.s.pa++; M.st.pa[A.side]++;
  if (!tg.length) { tick(M, 1); return turnover(M, A, D, car, 90, x, null); }
  const head = pickW(tg, m => (m.p.a[AI.kop] + m.p.a[AI.spr]) / 2 * (0.5 + PROLES[m.role].sh));
  const defs = ctx ? [...ctx.D.entries()].filter(([m, p]) => m.pos !== 'TW' && p[1] < 24 && Math.abs(p[0] - 50) < 28).map(([m]) => m) : onP(D).filter(m => m.pos === 'IV' || m.pos === 'LV' || m.pos === 'RV' || m.pos === 'ZDM');
  const dk = defs.length ? defs.reduce((s, m) => s + attr(m, 'kop') * 0.6 + attr(m, 'spr') * 0.2 + attr(m, 'ste') * 0.2, 0) / defs.length : 50;
  const hk = attr(head, 'kop') * 0.6 + attr(head, 'spr') * 0.2 + attr(head, 'ant') * 0.2;
  const p = 0.1 + (fq - 60) * 0.005 + (hk - dk) * 0.005 - Math.max(0, defs.length - 4) * 0.02 + Math.max(0, tg.length - 2) * 0.015;
  tick(M, 1.2);
  if (rnd() < clamp(p, 0.08, 0.7)) { car.s.po++; M.st.po[A.side]++; frame(M, clamp(50 + (rnd() - 0.5) * 16, 3, 97), 90, head); return shot(M, A, D, head, 50 + (rnd() - 0.5) * 18, 89 + rnd() * 5, { assist: car, header: rnd() < 0.7, kp: car, via: 'cross', lat: x < 50 ? 'links' : 'rechts', prev: info ? info.prev : [] }); }
  const cl = pickW(defs.length ? defs : onP(D), m => m.p.a[AI.kop]); if (cl) { cl.s.cl++; cl.sc += 0.06; }
  ev(M, 'cross', A.side, { p: car.id, cl: cl ? cl.id : 0 });
  return rnd() < 0.2 ? corner(M, A, D) : turnover(M, A, D, car, 88, 50, cl);
}
function corner(M, A, D) {
  M.st.ec[A.side]++; tick(M, 4); frame(M, rnd() < 0.5 ? 1 : 99, 99.5, null); tick(M, ri(12, 25));
  const tk = bestFor(A, ['fla', 'ueb'], A.tc.std && A.tc.std.ek);
  ev(M, 'corner', A.side, { p: tk ? tk.id : 0 });
  const tg = onP(A).filter(m => m !== tk && m.pos !== 'TW');
  const head = pickW(tg, m => Math.pow((m.p.a[AI.kop] + m.p.a[AI.spr] + m.p.a[AI.kra]) / 3 / 50, 3));
  const defs = onP(D).filter(m => m.pos !== 'TW');
  const dk = defs.sort((a, b) => b.p.a[AI.kop] - a.p.a[AI.kop]).slice(0, 4).reduce((s, m) => s + attr(m, 'kop'), 0) / 4;
  const p = 0.24 + (attr(head, 'kop') - dk) * 0.006 + (tk ? (attr(tk, 'fla') - 60) * 0.003 : 0);
  if (rnd() < clamp(p, 0.06, 0.5)) return shot(M, A, D, head, 50 + (rnd() - 0.5) * 14, 91 + rnd() * 4, { assist: tk, header: rnd() < 0.8, via: 'corner' });
  const cl = defs[0]; if (cl) { cl.s.cl++; cl.sc += 0.05; }
  return turnover(M, A, D, tk || head, 85, 50, cl);
}
function freeKickShot(M, A, D, x, y) {
  tick(M, 4); frame(M, x, y, null); tick(M, ri(25, 50));
  const sh = bestFor(A, ['dis', 'abs'], A.tc.std && A.tc.std.fk);
  ev(M, 'fk', A.side, { p: sh ? sh.id : 0 });
  if (sh) shot(M, A, D, sh, x, y, { fk: true, via: 'fk' });
}
function penalty(M, A, D, victim) {
  tick(M, 5); frame(M, 50, 89, null); tick(M, ri(35, 80));
  const sh = bestFor(A, ['abs', 'ner'], A.tc.std && A.tc.std.elf);
  ev(M, 'pen', A.side, { p: sh.id, v: victim.id });
  shot(M, A, D, sh, 50, 89, { pen: true, via: 'pen' });
}

// ---------- Ablauf ----------
// Läuft bis zur angegebenen Spieluhr (Sekunden) in der aktuellen Halbzeit
function stepTo(M, half, clock) {
  if (M.sim && typeof simStepTo === 'function') return simStepTo(M, half, clock);
  let guard = 0;
  while (M.phase === 'live' && guard++ < 400) {
    if (M.half > half || (M.half === half && M.clock >= clock)) break;
    if (M.clock >= halfEnd(M)) {
      if (M.half === 1) { M.phase = 'ht'; ev(M, 'ht', 0, { sc: M.sc.slice() }); aiTalk(M); break; }
      // live verfolgte K.-o.-Spiele: Verlängerung und Elfmeterschießen auch ohne volle Simulation
      if (M.live && typeof koTie === 'function') {
        if (!M.et && koTie(M)) { M.etGap = [M.clock + 20, ET0 - 25]; ev(M, 'et', 0, { sc: M.sc.slice() }); M.et = 1; M.clock = ET0; M.att = M.kick2 != null ? 1 - M.kick2 : 0; continue; }
        if (M.et === 1) { M.et = 2; ev(M, 'et2', 0, { sc: M.sc.slice() }); M.clock = ET0 + 905; M.att = M.kick2 != null ? M.kick2 : 1; continue; }
        if (M.et === 2 && koTie(M) && typeof pso === 'function') pso(M);
      }
      M.phase = 'ft'; ev(M, 'ft', 0, { sc: M.sc.slice() }); break;
    }
    aiSubs(M); aiCoach(M); shoutStep(M);
    runChain(M);
  }
}
/* Nach der Nachspielzeit springt die Uhr zurück. Alle gemerkten Zeitpunkte (nächste Entscheidung, Laufpause, liegt am Boden, letzter Kopfball …) springen mit –
   sonst liegen sie bis zu fünf Minuten in der Zukunft und Spieler und Trainer reagieren zu Beginn der zweiten Halbzeit träge oder gar nicht. */
function shiftTimes(M, d) {
  if (!M.S || !(d > 0)) return; const top = M.clock + 400, low = HALF - 600, ids = new Set(M.T.flatMap(T => T.pl.map(m => m.id))), seen = new Set(M.T.flatMap(T => T.pl));
  const walk = (o, dep) => { if (!o || typeof o !== 'object' || dep > 3 || seen.has(o) || o instanceof Set || o instanceof Map) return; seen.add(o);
    for (const k in o) { const v = o[k]; if (typeof v === 'number') { if (v > low && v < top && !ids.has(v) && k !== 'id' && k !== 'from' && k !== 'to') o[k] = v - d; } else if (v && typeof v === 'object' && k !== 'p' && k !== 's' && k !== 'st' && k !== 'dbg' && k !== 'pl' && k !== 'c' && k !== 'bench' && k !== 'club' && k !== 'xi') walk(v, dep + 1); } };
  for (const T of M.T) { walk(T, 1); for (const m of T.pl) { seen.delete(m); walk(m, 1); } }
  walk(M.S, 0);
}
function secondHalf(M) {
  if (M.phase !== 'ht') return;
  shiftTimes(M, M.clock - HALF); /* die Uhr springt von 45+x zurück auf 45:00 */
  M.half = 2; M.clock = HALF; M.phase = 'live'; M.att = M.kick2; M.bx = 50; M.by = 50; M.car = null; M.nextFlow = M.sim ? 1e9 : HALF + ri(200, 400);
  for (const T of M.T) for (const m of T.pl) if (m.on) m.fit = Math.min(100, m.fit + 4);
  ev(M, 'ko2', M.att, {});
  if (M.sim && M.S) simKickoff(M, M.att);
}
function runToEnd(M) { stepTo(M, 1, 99999); secondHalf(M); stepTo(M, 2, 99999); }

// Halbzeitansprache
const TALKS = { ruhig: 'Ruhig und sachlich', loben: 'Loben', fordern: 'Mehr fordern', laut: 'Laut werden', locker: 'Druck rausnehmen' };
function halftimeTalk(M, side, kind) {
  const T = M.T[side]; const d = M.sc[side] - M.sc[1 - side];
  const base = { ruhig: d < 0 ? 0.25 : 0.15, loben: d > 0 ? 0.5 : d === 0 ? 0.1 : -0.35, fordern: d <= 0 ? 0.4 : 0.15, laut: d < 0 ? 0.55 : d === 0 ? 0 : -0.4, locker: d < -1 ? 0.3 : d < 0 ? 0.2 : 0.05 }[kind] || 0;
  let sum = 0; const res = [];
  for (const m of onP(T)) {
    const ch = (m.p.cha - 50) / 100, am = (m.p.amb - 50) / 100, nerv = (m.p.a[AI.ner] - 50) / 100;
    let v = base + gauss(0, 0.2);
    if (kind === 'laut') v += am * 0.6 - (nerv < 0 ? 0.4 : 0) + ch * 0.3;
    if (kind === 'locker') v += nerv < 0 ? 0.3 : -0.1;
    if (kind === 'loben') v += ch * 0.2;
    m.mor = clamp(m.mor + v, -1, 1); sum += v; res.push([m, v]);
  }
  const avg = sum / Math.max(1, res.length);
  T.talk = kind;
  return { avg, best: res.sort((a, b) => b[1] - a[1])[0], worst: res[res.length - 1] };
}
function aiTalk(M) { for (const T of M.T) { if (T.user && M.live) continue; const d = M.sc[T.side] - M.sc[1 - T.side]; halftimeTalk(M, T.side, d > 0 ? 'loben' : d < 0 ? (rnd() < 0.5 ? 'laut' : 'fordern') : 'fordern'); } }

// Ergebnis in das bisherige Format übertragen
function finishMatch(M) {
  const R = [], ratings = {}, fitEnd = {};
  const winS = Math.sign(M.sc[0] - M.sc[1]);
  M.T.forEach((T, i) => {
    const mins = {}, posOf = {}, goalsBy = {}, assBy = {};
    for (const m of T.pl) {
      const end = m.to == null ? (M.half === 2 ? 5400 : 2700) : m.to;
      const mn = Math.max(1, Math.round((Math.min(end, 5400) - Math.min(m.from, 5400)) / 60));
      mins[m.id] = (mins[m.id] || 0) + mn; posOf[m.id] = m.pos;
      if (m.s.g) goalsBy[m.id] = m.s.g; if (m.s.a) assBy[m.id] = m.s.a;
      fitEnd[m.id] = m.fit; if (mn >= 20 && m.p.einC === m.p.club) m.p.einG = Math.min(40, (m.p.einG || 0) + 1);
      if (mn >= 15 || m.s.g || m.red) {
        const res = (i === 0 ? winS : -winS) * 0.22;
        const share = Math.min(1, mn / 70);
        let n = 5.85 + m.sc * 0.72 + res * share;
        n = 6.4 + (n - 6.4) * (0.55 + 0.45 * share);
        ratings[m.id] = NOTE(n + gauss(0, 0.18));
      }
    }
    R.push({ mins, posOf, goalsBy, assBy, goals: M.sc[i], conc: M.sc[1 - i] });
    if (T.c) T.c.xl = T.pl.slice(0, 11).map(m => m.id); /* Startelf merken: die Aufstellungstafel zeigt beim nächsten Spiel, wer neu ist */
  });
  const old = [];
  for (const e of M.ev) {
    const m = minuteOf(e.h, e.c);
    if (e.dis) continue;
    if (e.t === 'goal') old.push({ m, t: 'goal', side: e.side, p: e.p, as: e.as || null, pen: e.pen });
    else if (e.t === 'yel') old.push({ m, t: 'yel', side: e.side, p: e.p });
    else if (e.t === 'red' || e.t === 'gelbrot') old.push({ m, t: 'red', side: e.side, p: e.p, gr: e.t === 'gelbrot' });
    else if (e.t === 'inj') old.push({ m, t: 'inj', side: e.side, p: e.p });
    else if (e.t === 'sub') old.push({ m, t: 'sub', side: e.side, inn: e.inn, out: e.out });
  }
  const st = M.st; const tot = st.poss[0] + st.poss[1] || 1;
  const koPre = M.pso ? { w: M.pso.w ? M.a : M.h, x: 'i.E.', ps: M.pso.s[0] + ':' + M.pso.s[1] } : M.et ? { w: M.sc[0] + (M.koA ? M.koA[0] : 0) > M.sc[1] + (M.koA ? M.koA[1] : 0) ? M.h : M.a, x: 'n.V.' } : null;
  return { refN: M.refN || null, att: M.wx ? M.wx.att : null, sold: M.wx ? !!M.wx.sold : false, wxk: M.wx ? M.wx.k : null, koPre, an: M.user || M.T.some(T => T.user) ? anSummary(M) : null, refE: M.refE || [], kit: M.kit, tk: M.ev, h: M.h, a: M.a, hg: M.sc[0], ag: M.sc[1], ev: old, RH: R[0], RA: R[1], ratings, fitEnd, stats: { poss: [Math.round(st.poss[0] / tot * 100), Math.round(st.poss[1] / tot * 100)], sh: st.sh, sot: st.sot, xg: st.xg.map(v => Math.round(v * 100) / 100), ec: st.ec, fo: st.fo, off: st.off, pa: st.pa, po: st.po, fl: st.fl, flo: st.flo } };
}
function playMatch(hId, aId, neutral, lid, ri) { const M = createMatch(hId, aId, { neutral, lid, ri }); runToEnd(M); return finishMatch(M); }

// Schnelle Simulation für Ligen, die gerade niemand verfolgt (spart Rechenzeit auf dem Handy)
function playQuick(hId, aId, neutral) {
  const H = G.clubs[hId], A = G.clubs[aId];
  const lh = buildLineup(H), la = buildLineup(A);
  const str = lu => { const g = { d: [], m: [], a: [] }; for (const x of lu.xi) { const v = roleOvr(x.p, x.pos, x.role) * (0.86 + 0.14 * x.p.fit / 100) * (0.97 + 0.06 * x.p.form / 100); const grp = GROUP[x.pos]; (grp === 'TW' || grp === 'IV' || grp === 'AV' ? g.d : grp === 'DM' || grp === 'ZM' ? g.m : g.a).push(v); } const mm = a => a.length ? a.reduce((s, v) => s + v, 0) / a.length : 40; return { d: mm(g.d) - (11 - lu.xi.length) * 4, m: mm(g.m), a: mm(g.a) }; };
  const sh = str(lh), sa = str(la); const adv = neutral ? 0 : 1;
  const lamH = (1.22 + 0.16 * adv) * Math.exp(((sh.a * 0.55 + sh.m * 0.45) - (sa.d * 0.6 + sa.m * 0.4)) * 0.036);
  const lamA = (1.22 - 0.1 * adv) * Math.exp(((sa.a * 0.55 + sa.m * 0.45) - (sh.d * 0.6 + sh.m * 0.4)) * 0.036);
  const hg = poisson(lamH), ag = poisson(lamA);
  const ev = [], ratings = {}, fitEnd = {}, R = [];
  const gw = { ST: 4, LA: 3, RA: 3, ZOM: 3, ZM: 1.5, ZDM: 0.7, LV: 0.5, RV: 0.5, IV: 0.6, TW: 0 };
  [[lh, hg, ag, 0], [la, ag, hg, 1]].forEach(([lu, goals, conc, side]) => {
    (side ? A : H).xl = lu.xi.map(x => x.p.id);
    const mins = {}, posOf = {}, goalsBy = {}, assBy = {}; const xi = lu.xi;
    xi.forEach(x => { mins[x.p.id] = 90; posOf[x.p.id] = x.pos; });
    const subs = ri(3, 5); for (let i = 0; i < subs && lu.bench[i]; i++) { const out = xi[ri(1, xi.length - 1)]; if (!out || mins[out.p.id] < 90) continue; const m = ri(55, 85); mins[out.p.id] = m; const b = lu.bench.find(p => p.pos !== 'TW' && !(p.id in mins)); if (b) { mins[b.id] = 90 - m; posOf[b.id] = out.pos; ev.push({ m, t: 'sub', side, inn: b.id, out: out.p.id }); } }
    for (let i = 0; i < goals; i++) { const sc = pickW(xi, x => gw[x.pos] * Math.pow(x.p.a[AI.abs] / 60, 1.5) + 0.01).p; goalsBy[sc.id] = (goalsBy[sc.id] || 0) + 1; let as = null; if (rnd() < 0.72) { as = pickW(xi.filter(x => x.p !== sc), x => (x.pos === 'TW' ? 0.05 : 1) * Math.pow(x.p.a[AI.kpa] / 60, 2)).p; assBy[as.id] = (assBy[as.id] || 0) + 1; } ev.push({ m: ri(1, 90), t: 'goal', side, p: sc.id, as: as ? as.id : null }); }
    const ny = poisson(2); for (let i = 0; i < ny; i++) ev.push({ m: ri(5, 90), t: 'yel', side, p: pick(xi).p.id });
    if (rnd() < 0.07) { const p = pick(xi.filter(x => x.pos !== 'TW')).p; ev.push({ m: ri(20, 89), t: 'red', side, p: p.id }); p.sus = Math.max(p.sus, ri(1, 3)); }
    for (const id in mins) { const p = G.players[id]; if (rnd() < 0.005 * (0.5 + p.inj / 60) * mins[id] / 90) { ev.push({ m: ri(5, 89), t: 'inj', side, p: p.id }); } fitEnd[id] = clamp(p.fit - 26 * mins[id] / 90 * (1.25 - p.a[AI.aus] / 200), 15, 100); }
    const win = Math.sign(goals - conc);
    for (const id in mins) if (mins[id] >= 15) { const p = G.players[id]; ratings[id] = NOTE(6.45 + win * 0.35 + (goalsBy[id] || 0) * 0.9 + (assBy[id] || 0) * 0.5 + (ovr(p) - G.clubs[p.club].str) * 0.03 + gauss(0, 0.55) - ((posOf[id] === 'TW' || posOf[id] === 'IV') ? (conc - 1.3) * 0.3 : 0)); }
    R.push({ mins, posOf, goalsBy, assBy, goals, conc });
  });
  ev.sort((a, b) => a.m - b.m);
  return { h: hId, a: aId, hg, ag, ev, RH: R[0], RA: R[1], ratings, fitEnd, quick: true };
}
// Volle Simulation nur dort, wo es zählt: deutsche Profiligen und die eigene Liga
let KP_EILIG = false; // Saison am Stück: überall die schnelle Rechnung
function playAuto(hId, aId, lid, neutral, ri) {
  if (KP_EILIG) return playQuick(hId, aId, neutral);
  const my = myClub(); const full = lid === 'BL1' || lid === 'BL2' || lid === 'BL3' || (my && my.league === lid) || hId === (my && my.id) || aId === (my && my.id);
  const w = hId === (my && my.id) || aId === (my && my.id) ? null : tiefeVon(lid);
  if (w === 'v') { const M = createMatch(hId, aId, { neutral, lid, ri, sim: true, brain: true }); runToEnd(M); return finishMatch(M); }
  return (w ? w === 'm' : full) ? playMatch(hId, aId, neutral, lid, ri) : playQuick(hId, aId, neutral);
}
// Rechentiefe je Wettbewerb: s = Ergebnisformel, m = Spielzüge in der Ereignis-Engine, v = volle 2D-Simulation. Gilt je Gerät, nicht je Spielstand.
let _tf = null;
function tiefeAlle() { if (!_tf) { try { _tf = JSON.parse(localStorage.getItem('kp-tiefe') || '{}') || {}; } catch (e) { _tf = {}; } } return _tf; }
const tiefeVon = lid => tiefeAlle()[lid] || null;
function tiefeSetz(lid, w) { const T = tiefeAlle(); if (w) T[lid] = w; else delete T[lid]; try { localStorage.setItem('kp-tiefe', JSON.stringify(T)); } catch (e) { /* dann eben nur bis zum Neuladen */ } }
