// Kabinenpredigt – Wer hinschaut, bekommt die volle Simulation: Fremde Spiele wechseln im laufenden Betrieb zwischen Minutenrechnung und 2D/3D-Simulation
'use strict';
const vsMine = M => typeof isMine === 'function' && isMine([M.h, M.a]);
const VS_FEST = new Set(['goal', 'own', 'yel', 'gelbrot', 'red', 'form', 'sub', 'inj', 'pen', 'penm', 'pens', 'var', 'ht', 'ft', 'et', 'et2', 'coach']);
const vsAn = () => !G.settings || G.settings.fremd !== false;
function simHoch(M) { // Minutenrechnung → volle Simulation, Stand, Karten, Wechsel, Kraft und Statistik bleiben
  if (!M || M.sim || M.phase === 'ft' || M.pso || typeof simInit !== 'function') return false; M.hoch = 1; M.T.forEach(T => { T._b0 = !!T.brain; T.brain = true; aeTeam(T, TUNE('AEK', 0.5)); for (const m of T.pl) m.sc /= SIM_T.rat; }); M.sim = true;
  if (M.phase !== 'live') return true; /* in der Halbzeit: Der Anstoß der zweiten Hälfte läuft dann schon voll */ const s1 = M.st1, s2 = M.st2, frisch = (M.half === 1 && M.clock < 20) || (M.half === 2 && M.clock < HALF + 20); simInit(M); if (M.half === 1 && M.clock > 60) M.st1 = Math.min(s1, 150); if (M.half === 2) { M.st1 = s1; M.st2 = Math.min(s2, 330); } if (frisch) return true;
  const S = M.S, side = M.att, hoch = clamp((M.by == null ? 50 : M.by), 22, 78), X = rnd() < 0.5 ? 0 : PW, [, Y] = frT(side, 34, hoch * 1.05); S.celeb = null; S.sf0 = M.clock; for (const T of M.T) for (const m of T.pl) { m.koX = m.koY = null; if (!m.on) continue; let v = m.g[1]; if (m.pos !== 'TW') { v = clamp((T.side === side ? v : v * 0.92) + ((T.side === side ? hoch : 100 - hoch) - 50) * 0.42, 6, 94); } const [x, y] = frT(T.side, m.g[0] / 100 * PW, v / 100 * PLEN); simPlace(M, T, m, x, y); }
  S.b.x = X; S.b.y = Y; S.b.st = 'dead'; M.sf = []; deadBall(M, side, X, Y, 'ti', 6); S.outV = null; if (M.live) simFrame(M); return true;
}
function simRunter(M, sofort) { // zurück zur schnellen Rechnung, sobald niemand mehr hinschaut
  if (!M || !M.sim || !M.hoch || M.phase === 'ft' || M.pso) return false; const S = M.S; if (!sofort && S && (S.b.st === 'shot' || (S.rs && S.rs.kind === 'pen') || (S.rudel && M.clock < S.rudel.until) || (S.treat && M.clock < S.treat.until))) return false;
  if (typeof subFlush === 'function') subFlush(M); else if (M.T.some(T => T.subQ && T.subQ.length)) { if (!sofort) return false; for (const T of M.T) { for (const q of T.subQ || []) { q.out.subOut = false; if (q.inId != null) T.bench.push(q.inId); T.subs = Math.max(0, T.subs - 1); } T.subQ = []; } }
  const im = M.phase === 'live'; M.sim = false; M.hoch = 0; if (S && S.pos != null) M.att = S.pos; delete M.S; delete M.sf; M.bx = 50; M.by = 50; M.car = null; M.counter = false; if (im) M.nextFlow = M.clock + ri(200, 400); M.T.forEach(T => { T.brain = T._b0; for (const m of T.pl) { delete m.ae; m.sc *= SIM_T.rat; m.run = null; } T._on = null; }); return true;
}
function vollSicht(L) { // läuft bei jedem Takt und bei jedem Umschalten
  if (!L || L.lab || L.done) return; const M = L.Ms[L.focus], schau = L.tab !== 'conf' && L.tab !== 'ck'; if (M && !M.sim && schau && vsAn()) { if (M.phase === 'live' && M.half === L.half && M.clock > L.clock) { const sp = e => e.h > L.half || (e.h === L.half && e.c > L.clock); if (!M.ev.some(e => sp(e) && VS_FEST.has(e.t))) { M.ev = M.ev.filter(e => !sp(e)); M.clock = L.clock; } } /* noch nichts Wichtiges vorausberechnet: die Figuren übernehmen sofort */ simHoch(M); }
  L.Ms.forEach((m, i) => { if (m.hoch && (i !== L.focus || !vsAn()) && !vsMine(m)) simRunter(m); });
}
function vsZeig(L, i) { // Spiel aus der Konferenz angetippt: gleiche Startansicht wie beim eigenen
  L.focus = i; L.cam = null; L.fz = null; L.bs = null; L.vc = null; const v = CS().view0 || 'ticker'; L.tab = 'ticker'; vollSicht(L); const M = L.Ms[i]; if (M.sim && v === '2d') L.tab = '2d'; if (M.sim && v === '3d' && M.phase === 'live') return go3D(); renderLive(true);
}
