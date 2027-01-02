// Kabinenpredigt – durchgehende Spielsimulation (Gehirn-Modell 2) für das eigene Spiel
// 22 Spieler bewegen sich frei (5 Schritte pro Sekunde), der Ball ist ein echtes Objekt mit Flugzeit.
// Jeder Spieler entscheidet laufend selbst: am Ball (Pass, Dribbling, Schuss, Flanke), ohne Ball (anbieten,
// in die Tiefe starten, Breite geben) und gegen den Ball (pressen, Linie halten, decken, Läufe verfolgen).
// Koordinaten: Meter im Bezugssystem der Heimmannschaft, X 0–68 (Breite), Y 0–105 (Heimtor bei Y = 0).
'use strict';
const PW = 68, PLEN = 105, SDT = 0.2;
// Ballgeschwindigkeit wie in echt: ein 20-m-Pass braucht gut 1,3 s, ein 40-m-Ball rund 2,3 s
const passSpd = (d, lofted) => lofted ? 12.5 + d * 0.11 : clamp(7.5 + d * 0.33, 8.5, 19);
const SIM_T = { lowD: 1.05, boxV: 2.05, out: 0.95, dT: { ti: 1.7, gk: 2.7, fk: 2.5, corner: 2.0, fkd: 1.4 }, lng: 0.016, hd: 1.25, prog: 0.12, cone: 0.74, boxT: 1.55, boxI: 0.6, ls: 4, cmp: 1.3, reb: 1, dc: 0.02, ctl: 1.3, dec: 9.6, pass: 0.8, shot: 1.18, drib: 0.85, tack: 0.92, int: 1.7, foul: 0.96, cross: 1.5, xg: 2.7, fin: 1.66, run: 0.66, risk: 1.35, tau: 1, rat: 0.55, offE: 0.5 };

// Umrechnung Team-Sicht (u = Breite, v = Weg zum gegnerischen Tor) <-> Heim-Meter
const toT = (s, X, Y) => s === 0 ? [X, Y] : [PW - X, PLEN - Y];
const frT = (s, u, v) => s === 0 ? [u, v] : [PW - u, PLEN - v];

const onL = T => { const a = []; for (const m of T.pl) if (m.on) a.push(m); return a; };
const onS = T => T._on || onL(T);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function sprintOf(m) { return (6.3 + (m.ae || m.p.a)[AI.spd] * 0.033) * (0.8 + 0.2 * m.fit / 100) * (m.pos === 'TW' ? 0.85 : 1) * (m.wxs || 1) * (m.inj ? 0.5 : m.kr ? 0.92 : 1); }

// Eingewöhnung: wie gut ein Spieler im System seiner Mannschaft angekommen ist (0–100)
function famOf(p) {
  if (!p) return 70;
  if (p.einC !== p.club) {
    const first = p.einC === undefined; const old = !first && G.clubs[p.einC]; const nw = G.clubs[p.club];
    const same = old && nw && old.coach && nw.coach && old.coach.style === nw.coach.style;
    p.einC = p.club; p.einG = 0; p.einD = G.day - (first ? 600 : (same ? 160 : 20) + Math.max(0, p.a[AI.tak] - 50) * 3);
  }
  return clamp(30 + (G.day - p.einD) * 0.12 + (p.einG || 0) * 2.5, 15, 100);
}
function simPlace(M, T, m, X, Y) {
  m._side = T.side; m.fam = famOf(m.p) * (0.85 + 0.15 * clamp((T.c.tac || 50) / 70, 0, 1.2));
  if (X == null) { const [u, v] = [(m.g[0] / 100) * PW, Math.min(50, m.g[1]) / 100 * PLEN]; [X, Y] = frT(T.side, u, v); }
  m.x = X; m.y = Y; m.vx = 0; m.vy = 0; m.tx = X; m.ty = Y; m.urg = 0; m.run = null; m.recv = 0; m.beat = 0;
}
function simInit(M) {
  M.S = { tw: twNew(), nextPulse: 75 + rnd() * 40, sceneT: [-99, -99], lastScene: -99, k: 0, b: { x: 34, y: 52.5, z: 0, vx: 0, vy: 0, st: 'dead' }, pos: M.att, car: null, dead: 0, rs: null, nextDec: 0, chain: [], frames: [], lossAt: -99, lossV: 0, posAt: 0, lastTouch: null, fl: null, offs: 0 };
  M.sf = []; M.nextFlow = 1e9; M.st1 = ri(15, 110); M.st2 = ri(50, 190); // Nachspielzeit wächst mit Unterbrechungen
  for (const T of M.T) for (const m of T.pl) simPlace(M, T, m);
  simKickoff(M, M.att); if (M.live) simFrame(M); // Anstoßbild sofort da (2D/3D zeigen sonst kurz nichts Echtes)
}
// ---------- Neustarts ----------
function setPos(M, side, m, how) {
  const S = M.S; const prev = S.pos; S.inHand = false; const wasCnt = S.counter > M.clock;
  if (side !== prev) {
    // Ballgewinn: Gegenpressing oder Konter?
    if (how === 'win' && m) {
      const [, v] = toT(side, m.x, m.y);
      if (S.lossSide === side && M.clock - S.lossAt < 6 && v > 52) ev(M, 'gegenpress', side, { p: m.id });
      if (v > 64 && M.T[side].ins.gew !== 'aufbau') S.blitz = { side, until: M.clock + 6 }; /* hoher Ballgewinn: der Gegner ist ungeordnet – sofort zum Tor, Abschluss in fünf, sechs Sekunden */
      // Konter? Lage lesen: Wie viele können mitgehen, wie viele Gegner stehen noch torseitig, wie viel Raum ist da?
      const T = M.T[side]; const L0 = counterEval(M, side, m); const kon = T.ins.gew === 'konter' && (T.ins.stil === 'vertikal' || T.ins.tempo >= 65 || T.ins.press <= 40); /* echte Umschaltteams – nicht jede Mannschaft, die nach Ballgewinn nach vorn schaut */
      const deepC = v < 42 && L0.space > 30 && L0.out >= 1 && L0.nDf <= Math.min(L0.nAf + (kon && T.ins.press <= 42 ? 2 : 1), 4) && rnd() < (kon && T.ins.press <= 42 ? 0.5 : 0.07); /* der Konter aus der Tiefe ist die Waffe der Teams, die wirklich tief stehen und auf Konter spielen */ /* Konter aus der Tiefe: Ball am eigenen Strafraum erobert, der Gegner ist aufgerückt, vorn wartet ein Zielspieler gegen zwei, drei Absicherer */
      const kL = restK(M.T[1 - side].ins); /* Absicherung des Gegners: 1 gegen 1 öffnet Räume für Konter, +2 erstickt sie */
      if (deepC || (v < 72 && L0.space > 16 && L0.nOut >= (kon ? 5 : 6) - (kL === 0 ? 1 : 0) && L0.nD <= Math.min(L0.nA, 4) + (kon ? 0 : -1) + (kL === 0 ? 1 : 0) - (kL === 2 ? 1 : 0) && (kon || rnd() < [0.6, 0.36, 0.2][kL]))) { S.counter = M.clock + 11; S.cn = { side, t0: M.clock, nA: L0.nA, nD: L0.nD }; ev(M, 'counter', side, { p: m.id, nA: L0.nA, nD: L0.nD }); counterRuns(M, side, m); if (M.T[1 - side].ins.verl === 'gegenpress') S.tacF = { t: M.clock + 0.8 + rnd(), side }; } else S.counter = 0;
    } else S.counter = 0;
    if (S.dbg) { (S.dbg.seqs = S.dbg.seqs || []).push(S.dbg.cur || 0); S.dbg.cur = 0; }
    if (prev != null && S.tw) { S.tw.to[prev]++; if (m) { const [, wv] = toT(side, m.x, m.y); if (wv > 60) S.tw.hi[side]++; } if (how === 'win' && wasCnt && m) scene(M, prev, 'cstop', { o: m.id }); }
    S.lastV = 0; S.cmb = 0; S.cmbDone = false;
    S.lossSide = prev; S.lossAt = M.clock; S.lossXY = [S.b.x, S.b.y]; S.chain = []; S.posAt = M.clock; S.winAt = M.clock;
    for (const T of M.T) for (const q of T.pl) q.fr = null;
    if (S.dbg && prev != null) { const [, lv] = toT(prev, S.b.x, S.b.y); const z = lv < 35 ? 'hinten' : lv < 70 ? 'mitte' : 'vorne'; S.dbg.loss = S.dbg.loss || [{}, {}]; S.dbg.loss[prev][z] = (S.dbg.loss[prev][z] || 0) + 1; }
    if (S.dbg && prev != null) { const k = S.dbg.la || '?'; S.dbg.lw = S.dbg.lw || [{}, {}]; S.dbg.lw[prev][k] = (S.dbg.lw[prev][k] || 0) + 1; }
    if (S.dbg) { S.dbg.pc = (S.dbg.pc || 0) + 1; S.dbg.how = S.dbg.how || {}; S.dbg.how[how] = (S.dbg.how[how] || 0) + 1; }
    M.lastErr = null;
  }
  S.pos = side; M.att = side;
  S.car = m || null; if (m) { S.b.st = 'car'; S.lastTouch = m; }
}
// Konter: die vordersten Mitspieler starten sofort in die Tiefe, jeder in seinem Korridor
// Lage im Umschaltmoment: Angreifer, die mitgehen können, gegen Verteidiger, die noch torseitig stehen
function counterEval(M, side, car) {
  const [, cv] = toT(side, car.x, car.y); let nD = 0, nA = 1, nOut = 0; const line = cv + 4; /* torseitig ist, wer hinter dem Ball steht – wer nur knapp daneben steht, ist mit dem ersten Pass überspielt */
  for (const o of onS(M.T[1 - side])) { if (o.pos === 'TW') continue; const ov = toT(side, o.x, o.y)[1]; if (ov > line) nD++; else if (ov < cv - 5) nOut++; /* überspielt: war mit im Angriff und steht jetzt hinter dem Ball */ }
  let nDf = 0, nAf = 0, out = 0; /* tiefer Ballgewinn: zählt, wie viele Gegner weit hinten absichern und ob vorn ein freier Zielspieler wartet */
  for (const o of onS(M.T[1 - side])) { if (o.pos !== 'TW' && toT(side, o.x, o.y)[1] > cv + 22) nDf++; }
  for (const q of onS(M.T[side])) { if (q === car || q.pos === 'TW') continue; const qv = toT(side, q.x, q.y)[1]; if (qv > cv - 6) nA++; if (qv > cv + 14) { nAf++; if (nearestOpp(M, side, q.x, q.y) > 3.5) out++; } }
  return { nDf, nAf, out, nA: Math.min(nA, 5), nD, nOut, space: 105 - Math.max(offsideV(M, side), cv), cv };
}
// Abgestimmte Konterläufe: einer in die Tiefe, einer gibt Breite auf der ballfernen Seite, einer rückt als Anspielstation nach
function counterRuns(M, side, car) {
  const offV = offsideV(M, side); const [cu, cv] = toT(side, car.x, car.y); const far = cu < 34 ? 1 : -1;
  const C = onS(M.T[side]).filter(q => q !== car && q.pos !== 'TW').map(q => [q, toT(side, q.x, q.y)]).filter(([, [, v]]) => v > cv - 10).sort((a, b) => b[1][1] - a[1][1]).slice(0, 3);
  const lanes = [[clamp(34 + far * 6, 20, 48), 'tief'], [34 + far * 24, 'breit'], [clamp(cu - far * 9, 6, 62), 'nach']]; const used = new Set();
  C.forEach(([q, [u, v]], i) => { let bi = -1, bd = 99; lanes.forEach(([lu], k) => { if (used.has(k)) return; const d = Math.abs(lu - u) + (k === 2 ? 6 : 0); if (d < bd) { bd = d; bi = k; } }); if (bi < 0) return; used.add(bi); const [lu, kind] = lanes[bi];
    const tv = kind === 'nach' ? Math.min(cv + 14, offV - 1) : Math.min(offV > 74 ? offV + 4 : 96, Math.max(v + 16, offV + (kind === 'tief' ? 9 : 4)));
    const [X, Y] = frT(side, clamp(u + (lu - u) * 0.7, 4, 64), tv); q.run = { x: X, y: Y, until: M.clock + 5.5, kind: 'tief', st: M.clock + i * 0.25 }; q.job = null; q.runCD = M.clock + 9; });
}
// Entscheidung im Konter: Abschluss suchen, den besser Postierten bedienen, sonst mit Tempo auf die Abwehr zugehen – und abbrechen, wenn die Überzahl weg ist
function counterPick(M, car, opts) {
  const S = M.S, side = car._side; const [cu, cv] = toT(side, car.x, car.y); const pr = nearestOpp(M, side, car.x, car.y);
  const opp = onS(M.T[1 - side]).filter(o => o.pos !== 'TW'); const gs = v => { let n = 0; for (const o of opp) if (toT(side, o.x, o.y)[1] > v + 1) n++; return n; };
  const L0 = counterEval(M, side, car); const kon = M.T[side].ins.gew === 'konter' && (M.T[side].ins.stil === 'vertikal' || M.T[side].ins.tempo >= 65 || M.T[side].ins.press <= 40);
  if (cv > 66 && cv < 90 && L0.nD > L0.nA + (kon ? 1 : 0)) { const sh0 = opts.find(o => o.a === 'shot'); if (sh0) { const dG0 = Math.hypot(cu - 34, 105 - cv); if (dG0 < 25 && pr > 1.8 && shotGeo(M, car).xg >= ((kon && M.T[side].ins.press <= 42) ? 0.035 : 0.07)) return sh0; } } /* der Konter läuft sich fest: lieber den Abschluss nehmen, als den Angriff abzubrechen */
  const kon2 = kon && M.T[side].ins.press <= 42;
  if (cv < 45 ? (L0.nDf > L0.nAf + (kon2 ? 3 : 2)) : (cv < 80 && L0.nD > L0.nA + 1 + (kon ? 1 : 0))) { S.counter = 0; return null; } // Gegner hat sich sortiert (tief in der eigenen Hälfte zählt nur, wer weit hinten absichert – die Gegner um den Ball herum werden mit dem ersten Pass überspielt): abbrechen, Ball sichern
  const g0 = gs(cv); const dG = Math.hypot(cu - 34, 105 - cv);
  if (cv > 68) S.counter = Math.max(S.counter, M.clock + 3); // der Angriff wird zu Ende gespielt
  const shot = opts.find(o => o.a === 'shot'); const sx = shot ? shotGeo(M, car).xg : 0; if (shot && (sx >= 0.15 || (g0 === 0 && dG < 12.5) || (dG < 16 && pr < 2.2 && sx >= 0.07))) return shot; // gute Schussposition nutzen, sonst weiterspielen
  if (cv > 89 && Math.abs(cu - 34) > 9) { // im Strafraum aus spitzem Winkel: querlegen auf den Mitspieler in der Mitte, sonst abschließen
    let cb = null, cs = 0; for (const o of opts) { if (o.a !== 'pass' || !o.to) continue; const [tu, tv] = toT(side, o.X, o.Y); if (tv < 84 || Math.abs(tu - 34) > 11) continue; const fr = nearestOpp(M, side, o.X, o.Y); const sc = (o.p != null ? o.p : 0.6) * Math.min(fr, 5); if (fr > 1.5 && sc > cs) { cs = sc; cb = o; } }
    if (cb) return cb; if (shot && sx >= 0.1) return shot; }
  let best = null, bs = -9;
  for (const o of opts) { if (o.a !== 'pass' || !o.to || o.to.pos === 'TW') continue; const [tu, tv] = toT(side, o.X, o.Y); const adv = tv - cv; const free = nearestOpp(M, side, o.X, o.Y); const p = o.p != null ? o.p : 0.65;
    if (p < 0.55 || free < 3 || (adv < 3 && pr > 3)) continue;
    const sc = Math.min(adv, 30) * 0.02 + (g0 - gs(tv)) * 0.22 + Math.min(free, 10) * 0.03 + (p - 0.7) * 0.9 - Math.abs(tu - 34) * 0.004 + (adv < 3 ? -0.25 : 0);
    if (sc > bs) { bs = sc; best = o; } }
  let bd = null, ds = -9;
  for (const o of opts) { if (o.a !== 'drib') continue; const [nu, nv] = toT(side, o.X, o.Y); const sp = nearestOpp(M, side, o.X, o.Y); const gain = dG - Math.hypot(nu - 34, 105 - nv); if (gain < 1.5 || sp < 2.5) continue; const sc = gain * 0.035 + Math.min(sp, 10) * 0.04; /* zum Tor ziehen, nicht zur Grundlinie */ if (sc > ds) { ds = sc; bd = o; } }
  const need = pr < 3 ? -0.1 : bd ? (g0 >= 2 && cv > 60 ? 0.2 : 0.42) : 0.1; /* vor zwei Verteidigern wird der besser postierte Mitspieler gesucht, nicht ins Dribbling gegangen */ // freie Bahn: selbst gehen und einen Verteidiger binden; unter Druck: sofort abspielen
  if (g0 === 0 && bd && pr > 2.5) return bd; // frei durch: weiter aufs Tor zulaufen, erst vor dem Torwart abschließen
  if (best && bs > need) return best;
  if (shot && cv > 70 && g0 >= 2 && dG < 23 && pr > 1.5 && sx >= (kon2 ? 0.04 : 0.07)) return shot; /* Konter zu Ende spielen: Abschluss aus der zweiten Reihe statt Ballverlust im Dribbling */
  if (bd) return bd;
  if (shot && ((g0 === 0 && dG < 18) || cv > 86)) return shot;
  if (best) return best;
  S.counter = 0; // kein Weg nach vorn: Ball sichern
  let safe = null, sp = 0.7; for (const o of opts) if (o.a === 'pass' && o.to && o.p != null && o.p > sp && o.kind !== 'through') { sp = o.p; safe = o; }
  return safe;
}
function deadBall(M, side, X, Y, kind, delay, taker, call) {
  const S = M.S; if (delay < 200 && delay > 7 && SIM_T.dT[kind]) delay = Math.round(delay * (kind === 'fk' ? (toT(side, X, Y)[1] > 66 ? 2.6 : 1.8) : SIM_T.dT[kind])); /* Freistoß in der eigenen Hälfte: Ball hinlegen und weiter – nur vorn wird gestellt und gewartet */ // echte Unterbrechungen dauern: Ball holen, aufstellen, ausführen
  const sn = G.clubs[side === 0 ? M.h : M.a].short;
  S.call = call || ({ fk: '🦶 Freistoß ', fkd: '🎯 Freistoß ', pen: '❗ Elfmeter ', ti: '🙌 Einwurf ', corner: '🚩 Ecke ', gk: '🧤 Abstoß ', ko: '⚪ Anstoß ' }[kind] || '') + sn;
  const ob = S.b; S.outV = (ob.x < -0.1 || ob.x > PW + 0.1 || ob.y < -0.1 || ob.y > PLEN + 0.1) ? { x: ob.x, y: ob.y, vx: ob.vx || 0, vy: ob.vy || 0, t: ob.te != null ? ob.te : M.clock, mode: ob.oz > 1.5 ? 'boy' : (rnd(), 'boy'), p3: null, fx: ob.fx || null, fb: ob.fb || null, z: ob.oz || 0, vz: ob.ovz || 0 } : null; ob.fx = ob.fb = ob.te = null; ob.oz = 0; ob.ovz = 0;
  if (!S.outV && kind !== 'ko' && kind !== 'pen' && Math.hypot(ob.x - clamp(X, 0, PW), ob.y - clamp(Y, 0, PLEN)) > 3) S.outV = { x: ob.x, y: ob.y, vx: ob.vx || 0, vy: ob.vy || 0, t: M.clock, mode: 'far', p3: null }; /* Ball liegt woanders (z. B. Abseits): er wird zum Tatort zurückgespielt */
  S.penB = kind === 'pen' && TUNE('PENB', 1) && !M.pso ? { x: ob.x, y: ob.y, z: ob.z || 0, vx: ob.vx || 0, vy: ob.vy || 0, t: M.clock } : null; /* Elfmeter: der Ball bleibt liegen, bis der Schütze ihn holt und auf den Punkt legt */
  const dl0 = delay, spec = (S.rudel && M.clock < S.rudel.until) || (S.treat && M.clock < S.treat.until) || (S.drink && M.clock < S.drink.until);
  // Zeitspiel: die führende Mannschaft lässt sich in der Schlussphase Zeit (der Schiedsrichter lässt nachspielen)
  { const lead = M.sc[side] - M.sc[1 - side]; const mn = minuteOf(M.half, M.clock); const T0 = M.T[side];
    if (kind !== 'ko' && kind !== 'pen' && delay < 200 && ((lead > 0 && mn >= 75) || (T0.shout && SHOUTS[T0.shout.k] && SHOUTS[T0.shout.k].zeit))) { const ord = T0.shout && SHOUTS[T0.shout.k] && SHOUTS[T0.shout.k].zeit; let f = 1; if (!ord && lead > 0) { const av = T => { const L = onS(T); return L.reduce((a, m) => a + ovr(m.p), 0) / Math.max(1, L.length); }; const diff = av(T0) - av(M.T[1 - side]), dom = (M.st.xg[side] || 0) - (M.st.xg[1 - side] || 0); f = diff > 2 ? clamp(1 - (diff - 2) / 7, 0.15, 1) : diff < -2 ? 1 + clamp((-diff - 2) / 10, 0, 0.6) : 1; if (dom > 0.8) f *= 0.7; else if (dom < -0.8) f *= 1.25; if (lead >= 2) f *= diff > 0 ? 0.5 : 0.8; if (mn >= 87) f = Math.max(f, diff > 2 ? 0.3 : 0.6); } /* Zeitspiel hängt vom Anspruch ab: der klar überlegene Favorit spielt weiter, der Außenseiter mit knapper Führung zieht alles in die Länge */
      const add = delay * (ord ? 0.6 : 0.35 * f); delay += add; if (M.half === 2) M.st2 = Math.min(720, M.st2 + add * 0.4); } }
  if (S.rudel && M.clock < S.rudel.until && kind !== 'pen') delay += S.rudel.until - M.clock;
  if (S.treat && M.clock < S.treat.until) delay = Math.max(delay, S.treat.until - M.clock + 4);
  { const mn = minuteOf(M.half, M.clock); const mo = typeof ymd === 'function' && G.day != null ? ymd(G.day)[1] : 3; // Trinkpause bei Hitze (Sommermonate)
    if ((mo >= 6 && mo <= 8) && !M.drink) M.drink = {}; if (M.drink && !M.drink[M.half] && (kind === 'ti' || kind === 'gk' || kind === 'fk') && ((M.half === 1 && mn >= 28 && mn < 40) || (M.half === 2 && mn >= 72 && mn < 85))) { M.drink[M.half] = 1; S.drink = { until: M.clock + 75 }; delay += 85; ev(M, 'drink', side, {}); if (M.half === 1) M.st1 = Math.min(M.st1 + 75, 600); else M.st2 = Math.min(M.st2 + 75, 720); } }
  if (kind === 'corner') { X = X < 34 ? 0.55 : PW - 0.55; Y = Y < 52.5 ? 0.55 : PLEN - 0.55; } /* Ball liegt im Viertelkreis neben der Eckfahne, nicht in ihr */
  S.b.st = 'dead'; S.b.x = clamp(X, 0, PW); S.b.y = clamp(Y, 0, PLEN); S.b.z = 0; S.b.vx = S.b.vy = 0;
  S.car = null; S.pos = side; M.att = side; S.dead = M.clock + delay;
  if (S.dbg) { S.dbg.dead = S.dbg.dead || {}; S.dbg.dead[kind] = (S.dbg.dead[kind] || 0) + 1; S.dbg.deadT = (S.dbg.deadT || 0) + delay; }
  const Iv = M.T[side].ins; const ltw = kind === 'ti' && Iv.einwurf === 'lang' && toT(side, S.b.x, S.b.y)[1] > 70 && !taker; // langer Einwurf in den Strafraum
  const tk = ltw ? takerFor(M, side, 'lt') : taker || takerFor(M, side, kind === 'gk' ? 'gk' : kind === 'corner' || (kind === 'fk' && toT(side, S.b.x, S.b.y)[1] > 60) ? 'corner' : kind === 'fkd' ? 'fkd' : kind === 'pen' ? 'pen' : kind === 'ko' ? 'ko' : 'near', S.b.x, S.b.y);
  if (kind === 'gk' && tk && tk.pos !== 'TW' && TUNE('GKIV', 1)) { const [u] = toT(side, tk.bx != null ? tk.bx : tk.x, 0), [X2, Y2] = frT(side, 34 + (u < 34 ? -8.3 : 8.3), 5.2); S.b.x = X2; S.b.y = Y2; } /* Innenverteidiger führt aus: Ball an die seitliche Kante des Fünfmeterraums, der Torwart steht zentral als Anspielstation */
  if ((kind === 'corner' || kind === 'ti') && tk && !spec && delay < 90 && dl0 > 7 && TUNE('DTA', 1)) { /* Dauer aus dem, was wirklich passieren muss: Weg des Schützen, Ball holen, bei Ecken der Weg der Innenverteidiger nach vorn – statt herumzustehen, bis eine Uhr abläuft */
    const dT = Math.hypot(tk.x - S.b.x, tk.y - S.b.y); let nb; if (kind === 'ti') nb = clamp(dT / 2.1 + 8 + rnd() * 7, 10, 24); else { let far = 0; for (const m of onS(M.T[side])) if (m.pos === 'IV') { const [mu, mv] = toT(side, m.x, m.y); far = Math.max(far, Math.hypot(mu - 34, mv - 94)); } nb = clamp(Math.max(dT / 2.7 + 11, far / 3.6 + 7) + rnd() * 5, 19, 40); }
    S.dead = M.clock + nb * delay / dl0; }
  if ((kind === 'gk' || kind === 'fk') && tk && !spec && delay < 90 && dl0 > 7 && TUNE('DTB', 1)) { const dT = Math.hypot(tk.x - S.b.x, tk.y - S.b.y), bvK = toT(side, S.b.x, S.b.y)[1]; let nb; /* ebenso Abstoß (Ball holen, hinlegen, aufrücken lassen) und Freistoß (vorn: Mauer stellen und Innenverteidiger abwarten) */
    if (kind === 'gk') nb = clamp(17 + rnd() * 9 + dT / 3, 17, 32); else if (bvK > 66) { let far = 0; for (const m of onS(M.T[side])) if (m.pos === 'IV') { const [mu, mv] = toT(side, m.x, m.y); far = Math.max(far, Math.hypot(mu - 34, mv - 90)); } nb = clamp(Math.max(dT / 3 + 14, far / 3.6 + 8) + rnd() * 5, 22, 38); } else nb = clamp(dT / 2.6 + 12 + rnd() * 10, 13, 28);
    if (nb < dl0) S.dead = M.clock + nb * delay / dl0; }
  if (!spec && delay < 200 && dl0 > 5 && kind !== 'ko') S.dead = M.clock + (S.dead - M.clock) * TUNE('DTX', 1.15); /* echte Unterbrechungen: Einwurf rund 16 s, Ecke, Abstoß und Freistoß rund 30 s und mehr */
  S.rs = { kind, side, taker: tk, t0: M.clock }; S.wall = null; if (ltw) S.rs.lt = true;
  if (S.outV && S.outV.mode !== 'goal') outPlan(M, kind, S.outV);
  for (const T of M.T) for (const m of T.pl) m.cTgt = null;
  if (kind === 'fkd' && (Iv.fkv === 'trick' || (Iv.fkv !== 'direkt' && rnd() < 0.14))) { // einstudiert: kurz ablegen, der Zweite schießt
    let best = null, bd = 99; for (const m of onS(M.T[side])) { if (m === tk || m.pos === 'TW' || m.pos === 'IV') continue; const d = Math.hypot(m.x - X, m.y - Y) - attr(m, 'dis') / 20; if (d < bd) { bd = d; best = m; } } if (best) S.rs.trick = best; }
  for (const T of M.T) for (const m of T.pl) { m.recv = 0; m.run = null; }
  liegenbleiben(M, side, kind, S.rs.taker);
}
// Ohne Foul am Boden: Wer sich verletzt hat, setzt sich bei der nächsten Unterbrechung hin und wird behandelt, erst dann kommt der Wechsel.
// Spät im Spiel bekommen müde Spieler Krämpfe, ein Mitspieler drückt ihnen das Bein durch (Vorbild Bayern gegen Stuttgart, 1. Spieltag, 438 s).
function liegenbleiben(M, side, kind, tk) {
  const S = M.S; if (M.pso || kind === 'pen' || kind === 'ko' || S.treat && M.clock < S.treat.until || S.drink && M.clock < S.drink.until) return;
  let m = null, dur = 0, kr = 0;
  for (const T of M.T) for (const q of onS(T)) if (q.inj && !q.beh) { m = q; dur = 40 + rnd() * 35; }
  if (!m && minuteOf(M.half, M.clock) >= 70) { let s = 0; const L = []; for (const T of M.T) for (const q of onS(T)) { if (q.pos === 'TW' || q.kr || q.inj || q === tk) continue; const w = Math.pow(Math.max(0, TUNE('KRF', 80) - q.fit) / 10, 2) * (1.3 - (q.ae || q.p.a)[AI.aus] / 100); if (w > 0) { L.push([q, w]); s += w; } }
    if (s > 0 && rnd() < Math.min(0.05, s * TUNE('KRK', 0.002))) { let z = rnd() * s; for (const [q, w] of L) if ((z -= w) <= 0) { m = q; break; } if (m) { kr = 1; dur = 34 + rnd() * 16; } } }
  if (!m) return; m.beh = 1; if (m === tk) S.rs.taker = takerFor(M, side, kind === 'gk' ? 'gk' : 'near', S.b.x, S.b.y) || tk; if (S.rs.taker === m) { let b = null, bd = 99; for (const q of onS(M.T[side])) if (q !== m && q.pos !== 'TW') { const d = Math.hypot(q.x - S.b.x, q.y - S.b.y); if (d < bd) { bd = d; b = q; } } if (b) S.rs.taker = b; } tk = S.rs.taker; const T = M.T[m._side]; let h = null, hd = 45; for (const q of onS(T)) { if (q === m || q === tk) continue; const d = dist(q, m) + (q.pos === 'TW' ? 6 : 0); if (d < hd) { hd = d; h = q; } }
  S.treat = { m, h: kr ? h : null, until: M.clock + dur, kr, nf: 1 }; m.vx = m.vy = 0; S.dead = Math.max(S.dead, S.treat.until + 4); ev(M, 'treat', m._side, { p: m.id, d: Math.round(dur), kr, hf: kr && h ? h.id : 0, nf: 1 });
  if (M.half === 1) M.st1 = Math.min(M.st1 + dur * 0.8, 600); else M.st2 = Math.min(M.st2 + dur * 0.8, 720);
  if (kr) { m.kr = 1; if (T.subs < 5 && (!T.user || !M.live) && !m.subOut && rnd() < 0.6) autoSub(M, T, m, false, 'krampf'); } }
// Schnell ausgeführte Standards: Ball beim Ausführenden, freie Anspielstation, Gegner unsortiert
function quickRestart(M) {
  if (M.S.drink && M.clock < M.S.drink.until || M.S.treat && M.clock < M.S.treat.until || M.S.rudel && M.clock < M.S.rudel.until) return false; /* in der Trinkpause, bei Behandlung oder Rudelbildung keine schnelle Ausführung */
  const S = M.S, rs = S.rs, b = S.b; if (!rs || !['ti', 'gk', 'fk'].includes(rs.kind)) return false;
  if (M.clock - rs.t0 < 2.2 || (S.outV && !S.outV.p3 && !S.outV.got)) return false;
  const tk = rs.taker; if (!tk || Math.hypot(tk.x - b.x, tk.y - b.y) > (rs.kind === 'gk' ? 3.6 : 1.5)) return false;
  if (rs.kind === 'fk') { const [bu, bv] = toT(rs.side, b.x, b.y); if (bv > 65) return false; }
  if (rs.kind === 'ti' && TUNE('HLD', 1) && !(rs.held != null && M.clock - rs.held > 1.1)) return false; /* erst muss er den Ball in den Händen haben */
  const opp = onS(M.T[1 - rs.side]); let unsorted = 0; for (const o of opp) if (o.tx != null && Math.hypot((o._gx != null ? o._gx : o.tx) - o.x, (o._gy != null ? o._gy : o.ty) - o.y) > 5) unsorted++; /* gezählt wird der eigentliche Platz, nicht das Zurückweichen auf den Abstand */
  let free = false; for (const m of onS(M.T[rs.side])) { if (m === tk || m.pos === 'TW') continue; const d = Math.hypot(m.x - b.x, m.y - b.y); if (d > 26 || d < 5) continue; let nd = 99; for (const o of opp) nd = Math.min(nd, Math.hypot(o.x - m.x, o.y - m.y)); if (nd > 7) { free = true; break; } }
  if (gapBad(M, rs.kind === 'fk' ? 5 : 0)) return false; /* schnelle Freistöße sind auch ohne vollen Abstand erlaubt – aber nicht, wenn einer direkt davor steht */
  if (free && (rs.kind === 'fk' || rs.kind === 'gk' || rs.kind === 'ti')) { if (rs.qk == null) rs.qk = rnd() < (rs.kind === 'ti' ? 0.22 : TUNE('FKQ', 0.3)) ? 1 : 0; if (!rs.qk) return false; } /* meist wird der Ball zurechtgelegt und sortiert – nur etwa jeder dritte Freistoß geht schnell */
  if (free && unsorted >= 3 && rnd() < 0.25) { rs.quick = 1; return true; } return false;
}
// Elfmeterschießen: fünf Schützen je Team, danach K.-o.-Modus; Nerven, Abschluss und der Torwart entscheiden
function pso(M) {
  const t0 = M.clock + 75; const sq = M.T.map(T => onS(T).filter(m => m.pos !== 'TW').sort((a, b) => (attr(b, 'abs') + attr(b, 'ner') * 1.2) - (attr(a, 'abs') + attr(a, 'ner') * 1.2)));
  const gk = M.T.map(T => onS(T).find(m => m.pos === 'TW') || onS(T)[0]); const s = [0, 0], n = [0, 0]; const first = rnd() < 0.5 ? 0 : 1; const seq = []; let k = 0;
  while (k < 60) { const side = k % 2 === 0 ? first : 1 - first; const i = n[side]; const L = sq[side]; const sh = L[i % L.length]; const g = gk[1 - side];
    const q = attr(sh, 'abs') * 0.45 + attr(sh, 'ner') * 0.55 - (n[side] >= 5 ? 3 : 0) - Math.max(0, 50 - sh.fit) * 0.1; const pr = clamp(0.76 + (q - 70) / 240 - (attr(g, 'ref') - 70) / 420, 0.55, 0.93);
    const r = rnd(); const ok = r < pr; const how = ok ? '' : r < pr + (1 - pr) * 0.6 ? 'save' : rnd() < 0.5 ? 'post' : 'miss'; n[side]++; if (ok) s[side]++;
    seq.push({ side, p: sh.id, ok, how }); ev(M, 'pso', side, { p: sh.id, gk: g.id, ok, how, s: s.slice(), i: n[side] }).c = t0 + k * 24; k++;
    const rem = side => Math.max(0, 5 - n[side]);
    if (n[0] <= 5 && n[1] <= 5) { if (s[0] + rem(0) < s[1] || s[1] + rem(1) < s[0]) break; if (n[0] === 5 && n[1] === 5 && s[0] !== s[1]) break; }
    else if (n[0] === n[1] && s[0] !== s[1]) break; }
  const w = s[0] > s[1] ? 0 : 1; M.pso = { s, w, seq, t0, end: t0 + k * 24 }; ev(M, 'psoEnd', w, { s: s.slice() }).c = t0 + k * 24 + 4; M.clock = t0 + k * 24 + 6;
  for (const e of M.ev) if (e.t === 'pso' || e.t === 'psoEnd') e.h = 2;
}
function simKickoff(M, side, goal) {
  const S = M.S;
  // Aufstellung zum Anstoß: alle in der eigenen Hälfte, die Gegner außerhalb des Anstoßkreises
  for (const T of M.T) for (const m of onS(T)) {
    let u = m.g[0] / 100 * PW, v = Math.min(46, m.g[1]) / 100 * PLEN; v = Math.min(v, 51.5);
    if (T.side !== side) { const dd = Math.hypot(u - 34, v - 52.5); if (dd < 10) { const k = 10 / (dd || 1); u = 34 + (u - 34) * k; v = Math.min(51.5, 52.5 + (v - 52.5) * k); if (Math.hypot(u - 34, v - 52.5) < 9.6) v = 52.5 - Math.sqrt(Math.max(0, 96 - (u - 34) * (u - 34))); } }
    const [X, Y] = frT(T.side, u, v); m.tx = X; m.ty = Y; m.koX = X; m.koY = Y;
  }
  const b0 = { x: S.b.x, y: S.b.y };
  S.b.x = 34; S.b.y = 52.5;
  deadBall(M, side, 34, 52.5, 'ko', goal ? 95 : M.clock < 5 || (M.half === 2 && M.clock - HALF < 5) ? 2 : 40);
  S.chain = []; S.counter = 0; S.celeb = null;
  if (goal) { // Torjubel: Torschütze läuft Richtung Eckfahne, die Mitspieler hinterher; danach zurück zum Anstoß
    const sc = goal.sc; const [su] = toT(goal.side, sc.x, sc.y); const [cx, cy] = frT(goal.side, su < 34 ? 4 : 64, 101);
    const [px, py] = frT(goal.side, su < 34 ? 3.5 : 64.5, 99.5); /* Jubeltraube an der Eckfahne – dort, wo auch die 3D-Choreografie hinläuft */ void cx; void cy;
    S.celeb = { side: goal.side, sc, t0: M.clock, until: M.clock + 17 + rnd() * 10, pt: [px, py] };
    S.outV = { x: b0.x, y: b0.y, vx: 0, vy: 0, t: M.clock - 5, mode: 'goal', p3: null };
    { const df = M.sc[goal.side] - M.sc[1 - goal.side], mn = minuteOf(M.half, M.clock); if (TUNE('HOL', 1) && (df < 0 && mn > 30 || df === 0 && mn > 60)) { let h = null, hd = 26; for (const q of onS(M.T[goal.side])) { if (q.pos === 'TW') continue; const d = Math.hypot(q.x - b0.x, q.y - b0.y) - (q === sc ? 3 : 0); if (d < hd) { hd = d; h = q; } } if (h) { S.outV.hol = h.id; S.celeb.until = M.clock + 8 + rnd() * 3; } } } /* es eilt: einer rennt ins Netz, schnappt sich den Ball und trägt ihn zum Mittelpunkt (Vorbild Frankfurt gegen HSV, 8. Spieltag, 383 s) */
    S.call = '⚽ TOR ' + G.clubs[goal.side === 0 ? M.h : M.a].short + '!';
  }
}
// Anstoß erst, wenn alle auf ihrer Position stehen (und der Jubel vorbei ist)
function koReady(M) {
  const S = M.S; if (S.var || (S.celeb && M.clock < S.celeb.until)) return false;
  for (const T of M.T) for (const m of onS(T)) { if (m === (S.rs && S.rs.taker)) continue; if (m.koX != null && Math.hypot(m.x - m.koX, m.y - m.koY) > 2.5) return false; }
  return true;
}
function takerFor(M, side, kind, X, Y) {
  const T = M.T[side]; const L = onS(T);
  const std = T.tc.std || {};
  if (kind === 'gk') { const gk = L.find(m => m.pos === 'TW'); if (gk && T.ins.aufbau === 'kurz' && rnd() < 0.18) { const iv = L.filter(m => m.pos === 'IV').sort((a, c) => Math.hypot(a.x - X, a.y - Y) - Math.hypot(c.x - X, c.y - Y))[0]; if (iv) return iv; } return gk || L[0]; } /* manchmal führt ein Innenverteidiger den Abstoß auf den Torwart aus */
  if (kind === 'corner') { const k = std.ek && L.find(m => m.id === std.ek); if (k) return k; const B = bestFor(T, ['fla', 'ueb']); if (!B || X == null || toT(side, X, Y)[1] < 100 || zumTor(side, B, X, Y) || !TUNE('ECF', 1)) return B; const w = m => attr(m, 'fla') + attr(m, 'ueb'); let e = null; for (const m of L) if (m.pos !== 'TW' && m.pos !== 'IV' && zumTor(side, m, X, Y) && (!e || w(m) > w(e))) e = m; return e && w(e) > w(B) - TUNE('ECFD', 16) ? e : B; } /* rund zwei Drittel aller Ecken drehen zum Tor: auf jeder Seite tritt moeglichst der passende Fuss */
  if (kind === 'lt') return L.filter(m => m.pos !== 'TW').sort((a, c) => (attr(c, 'kra') * 1.4 + attr(c, 'fla') * 0.6) - (attr(a, 'kra') * 1.4 + attr(a, 'fla') * 0.6))[0];
  if (kind === 'fkd') { const k = std.fk && L.find(m => m.id === std.fk); return k || bestFor(T, ['dis', 'abs']); }
  if (kind === 'pen') { const k = std.elf && L.find(m => m.id === std.elf); return k || bestFor(T, ['abs', 'ner']); }
  if (kind === 'ko') return L.filter(m => m.pos !== 'TW').sort((a, b) => Math.hypot(a.x - 34, a.y - 52.5) - Math.hypot(b.x - 34, b.y - 52.5))[0];
  let best = null, bd = 1e9; for (const m of L) { if (m.pos === 'TW') continue; const d = Math.hypot(m.x - X, m.y - Y); if (d < bd) { bd = d; best = m; } }
  if (best && TUNE('TIAV', 1) && (X < 1 || X > PW - 1) && !(M.S.counter > M.clock) && rnd() < 0.7) { const [u, v] = toT(side, X, Y); const av = L.find(m => m.pos === (u < 34 ? 'LV' : 'RV')) || L.find(m => m.pos === (u < 34 ? 'RV' : 'LV') && Math.hypot(m.x - X, m.y - Y) < 25); if (av && v > 22 && Math.hypot(av.x - X, av.y - Y) < 30) return av; } /* Einwürfe macht meist der Außenverteidiger dieser Seite, nicht der zufällig Nächste */
  return best;
}
// ---------- Mindestabstände bei Standards (Regeln 8, 13–17) ----------
// Ecke 9,15 m vom Viertelkreis (10,15 m von der Fahne), Freistoß und Anstoß 9,15 m, Einwurf 2 m, Abstoß und Freistoß im eigenen Strafraum: Gegner raus aus dem Strafraum,
// Elfmeter: alle außer Schütze und Torwart raus aus dem Strafraum und 9,15 m weg
const GAP_R = { corner: 10.15, fk: 9.15, fkd: 9.15, ko: 9.15, pen: 9.15, ti: 2 };
function gapZone(M) { const S = M.S, rs = S.rs, b = S.b; if (!rs || b.st !== 'dead' || !TUNE('GAP', 1)) return null; if (S.gapZ && S.gapZ.rs === rs) return S.gapZ;
  const k = rs.kind, cor = k === 'corner'; const [bu, bv] = toT(rs.side, b.x, b.y); const own = k === 'gk' || ((k === 'fk' || k === 'fkd') && bv < 16.5 && Math.abs(bu - 34) < 20.15);
  return S.gapZ = { rs, x: cor ? (b.x < 34 ? 0 : PW) : b.x, y: cor ? (b.y < 52.5 ? 0 : PLEN) : b.y, R: GAP_R[k] || 0, box: own ? 1 : k === 'pen' ? 2 : 0 }; }
function gapFree(M, m, Z) { const S = M.S, rs = Z.rs; /* für wen gilt der Abstand nicht? */
  if (m === rs.taker || (rs.kind !== 'pen' && m._side === rs.side) || (rs.kind === 'pen' && m.pos === 'TW')) return true;
  if ((S.treat && M.clock < S.treat.until && S.treat.m === m) || (S.drink && M.clock < S.drink.until) || (S.rudel && M.clock < S.rudel.until) || (S.celeb && M.clock < S.celeb.until)) return true;
  if (S.outV && S.outV.k2 === m.id && !S.outV.k2t) return true;
  if (rs.kind === 'fk' || rs.kind === 'fkd') { const [u, v] = toT(m._side, m.x, m.y); if (v < 1.6 && Math.abs(u - 34) < 3.7 && toT(m._side, Z.x, Z.y)[1] < 10.5) return true; } /* auf der eigenen Torlinie zwischen den Pfosten erlaubt */
  return false; }
function gapIn(Z, x, y, e) { if (Z.R && Math.hypot(x - Z.x, y - Z.y) < Z.R - e) return true; if (!Z.box) return false; const [u, v] = toT(Z.rs.side, x, y); return Math.abs(u - 34) < 20.15 - e && (Z.box === 1 ? v < 16.5 - e : v > 88.5 + e); }
function gapOut(Z, x, y, pad) { /* nächster erlaubter Punkt im Feld */
  if (Z.box) { let [u, v] = toT(Z.rs.side, x, y); const s = Z.box === 1 ? 16.5 - v : v - 88.5, l = 20.15 - Math.abs(u - 34); if (s > -pad && l > -pad) { if (s < l || Z.box === 2) v = Z.box === 1 ? 16.5 + pad : 88.5 - pad; else u = 34 + (u < 34 ? -1 : 1) * (20.15 + pad); [x, y] = frT(Z.rs.side, u, v); } }
  if (Z.R) { const r = Z.R + pad; let dx = x - Z.x, dy = y - Z.y, d = Math.hypot(dx, dy); if (d < r) { if (d < 0.3) { dx = 34 - Z.x; dy = 52.5 - Z.y; d = Math.hypot(dx, dy); if (d < 0.3) { dx = 0; dy = 1; d = 1; } } x = Z.x + dx / d * r; y = Z.y + dy / d * r;
      if (x < 0.3 || x > PW - 0.3) { x = clamp(x, 0.3, PW - 0.3); const h = Math.sqrt(Math.max(0, r * r - (x - Z.x) * (x - Z.x))); y = Z.y + (dy < 0 && Z.y - h > 0.3 || Z.y + h > PLEN - 0.3 ? -h : h); }
      if (y < 0.3 || y > PLEN - 0.3) { y = clamp(y, 0.3, PLEN - 0.3); const h = Math.sqrt(Math.max(0, r * r - (y - Z.y) * (y - Z.y))); x = Z.x + (dx < 0 && Z.x - h > 0.3 || Z.x + h > PW - 0.3 ? -h : h); } } }
  return [x, y]; }
function gapTarget(M, m, Z) {
  const S = M.S, rs = Z.rs; if (S.outV && S.outV.hol === m.id && !S.outV.pl) return false; /* trägt den Ball zum Mittelpunkt */
  if (rs.kind === 'ko' && m !== rs.taker && !(S.celeb && M.clock < S.celeb.until) && m.pos !== 'TW') { const [u, v] = toT(m._side, m.tx, m.ty); if (v > 52) { const t = frT(m._side, u, 52); m.tx = t[0]; m.ty = t[1]; } } /* Anstoß: jeder in der eigenen Hälfte */
  if (S.wall && S.wall.t0 === rs.t0 && S.wall.ids.length >= 3 && m._side === rs.side && m !== rs.taker) { for (const o of onS(M.T[1 - rs.side])) { if (!S.wall.ids.includes(o.id)) continue; const dx = m.tx - o.x, dy = m.ty - o.y, d = Math.hypot(dx, dy) || 0.1; if (d < 1.2) { m.tx = o.x + dx / d * 1.2; m.ty = o.y + dy / d * 1.2; } } } /* Angreifer mindestens 1 m neben der Mauer */
  if (gapFree(M, m, Z)) return false;
  const rem = S.dead - M.clock;
  if (gapIn(Z, m.x, m.y, 0)) { const [x, y] = gapOut(Z, m.x, m.y, 0.8); const need = Math.hypot(x - m.x, y - m.y) / Math.max(0.8, rem - 1.5); m.tx = x; m.ty = y; m.urg = Math.max(m.urg || 0, need > 3.5 ? 0.9 : need > 2 ? 0.6 : 0.35); return false; } /* steht zu nah: zurück auf den Abstand */
  const t = gapOut(Z, m.tx, m.ty, 0.2); m.tx = t[0]; m.ty = t[1];
  if (Z.R > 3) { const dx = m.tx - m.x, dy = m.ty - m.y, L = Math.hypot(dx, dy); if (L > 1) { const k = clamp(((Z.x - m.x) * dx + (Z.y - m.y) * dy) / (L * L), 0, 1); if (Math.hypot(m.x + dx * k - Z.x, m.y + dy * k - Z.y) < Z.R - 0.2) { /* der Weg führt durch die Sperrzone: außen herum */
        const a = Math.atan2(m.y - Z.y, m.x - Z.x), a1 = Math.atan2(m.ty - Z.y, m.tx - Z.x); let da = a1 - a; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; const r = Z.R + 0.8, st = s => { const q = a + s * Math.min(0.7, Math.abs(da)); return [Z.x + Math.cos(q) * r, Z.y + Math.sin(q) * r]; }, ok = p => p[0] > -0.5 && p[0] < PW + 0.5 && p[1] > -0.5 && p[1] < PLEN + 0.5; let p = st(Math.sign(da) || 1); if (!ok(p)) p = st(-(Math.sign(da) || 1)); m.tx = p[0]; m.ty = p[1]; } } }
  return true; }
function gapHold(m, Z, ox, oy) { if (!gapIn(Z, m.x, m.y, 0)) return; const [x, y] = gapOut(Z, m.x, m.y, 0); if (Math.hypot(x - m.x, y - m.y) > 1.2) return; m.x = x; m.y = y; m.vx = (x - ox) / SDT; m.vy = (y - oy) / SDT; } /* läuft nicht über die Grenze, sondern an ihr entlang */
function gapBad(M, min) { const Z = gapZone(M); if (!Z) return false; for (const T of M.T) for (const m of onS(T)) { if (gapFree(M, m, Z)) continue; if (min ? Math.hypot(m.x - Z.x, m.y - Z.y) < min : gapIn(Z, m.x, m.y, 0.05)) return true; } return false; }
function doRestart(M) {
  const S = M.S; const rs = S.rs;
  if (S.treat && S.treat.m.on && M.clock < S.treat.until && rs.kind !== 'ko') { S.dead = Math.max(S.dead, S.treat.until + 4); return; } /* solange einer behandelt wird, geht es nicht weiter */
  if (S.drink && M.clock < S.drink.until && rs.kind !== 'ko') { S.dead = Math.max(S.dead, S.drink.until + 8); return; } /* Trinkpause: erst weiter, wenn alle wieder da sind */
  if (rs.w0 == null) rs.w0 = M.clock; /* Wartezeit ab dem ersten Versuch – sonst kann ein fehlender Schütze das Spiel einfrieren */
  if (rs.kind === 'ko' && (!koReady(M) || koBallPend(M)) && M.clock < rs.w0 + 20) { S.dead = M.clock + 0.4; return; }
  if ((rs.kind === 'ti' || rs.kind === 'corner') && TUNE('HLD', 1) && M.clock < rs.w0 + 9 && !(rs.kind === 'ti' ? rs.held != null && M.clock - rs.held > 1.3 : rs.plc != null && M.clock - rs.plc > 3.5)) { S.dead = M.clock + 0.2; return; } /* ohne Ball in der Hand kein Einwurf, ohne hingelegten Ball keine Ecke */
  if (rs.kind === 'pen' && S.penB && !(S.penB.plc != null && M.clock - S.penB.plc > 4.2) && M.clock < rs.w0 + 25) { S.dead = M.clock + 0.3; return; } /* erst liegt der Ball auf dem Punkt, dann der Anlauf */
  if (!rs.quick && M.clock < rs.w0 + 5 && gapBad(M)) { S.dead = M.clock + 0.2; return; } /* der Schiedsrichter gibt erst frei, wenn der Abstand stimmt */
  if (rs.kind === 'ko' && S.celeb) { S.celeb = null; S.outV = null; }
  S.rs = null; const side = rs.side; const T = M.T[side];
  const tk = rs.taker && rs.taker.on ? rs.taker : takerFor(M, side, 'near', S.b.x, S.b.y);
  if (!tk) return;
  rs.taker = tk; /* ausgewechselter Schütze: der Ersatz muss auch wirklich zum Ball laufen */
  if ((fetchPend(S) || Math.hypot(tk.x - S.b.x, tk.y - S.b.y) > 2) && M.clock < rs.w0 + (rs.w1 || 26)) { S.rs = rs; S.dead = M.clock + 0.4; return; }
  tk.x = S.b.x; tk.y = S.b.y; tk.vx = tk.vy = 0;
  setPos(M, side, tk, 'restart'); S.forced = rs.kind; S.nextDec = M.clock + 0.2;
  if (rs.kind === 'pen') { simShot(M, tk, { pen: true, via: 'pen' }); return; }
  if (rs.kind === 'fkd' && rs.trick && rs.trick.on && dist(rs.trick, tk) < 9) { const m2 = rs.trick; ev(M, 'svar', side, { p: tk.id, m: m2.id, k: 'trick' }); simPass(M, tk, m2, m2.x, m2.y, 'short', true); S.rebShot = m2; S.rebVia = 'fkv'; return; }
  if (rs.kind === 'fkd') { simShot(M, tk, { fk: true, via: 'fk' }); return; }
  if (rs.kind === 'ti') tk.down = M.clock + 1.1; /* nach dem Einwurf erst einmal stehen: Arme runter, dann ins Feld */
  if (rs.kind === 'ti' && rs.lt) { const tgt = crossTarget(M, side, tk); if (tgt.m) { ev(M, 'svar', side, { p: tk.id, k: 'lang' }); simPass(M, tk, tgt.m, tgt.x, tgt.y, 'cross', true); S.cornerTk = null; return; } }
  if (rs.kind === 'fk' && S.fkP && S.fkP.t0 === rs.t0 && S.fkP.cross && rnd() < 0.8) { // Flanke aus dem Halbfeld: die Kopfballspieler starten mit der Ausführung
    const box = S.fkP.box.filter(m => m.on); if (box.length) {
      for (const m of box) { const [u, v] = toT(side, m.x, m.y); let zu = clamp(u + (rnd() - 0.5) * 5, 24, 44), zv = Math.min(101.5, v + 9 + rnd() * 4); if (TUNE('LWR', 1)) { const dF = Math.hypot(m.x - tk.x, m.y - tk.y) + 3; [zu, zv] = erreichbar(M, side, m, zu, zv, dF / passSpd(dF, true)); } const [X, Y] = frT(side, zu, zv); m.run = { x: X, y: Y, until: M.clock + 2.6, kind: 'tief', st: M.clock }; }
      const tm = pickW(box.map(m => [m, attr(m, 'kop') + attr(m, 'spr') * 0.4]), x => Math.pow(x[1] / 60, 3))[0];
      simPass(M, tk, tm, tm.run.x, tm.run.y, 'cross', true); return; } }
  if (rs.kind === 'gk' && tk.pos !== 'TW' && TUNE('GKIV', 1)) { const gk = onS(T).find(m => m.pos === 'TW'); if (gk && dist(gk, tk) < 16 && nearestOpp(M, side, gk.x, gk.y) > 10 && rnd() < 0.85) { simPass(M, tk, gk, gk.x, gk.y, 'short', true); return; } } /* meist quer auf den Torwart */
  if (rs.kind === 'corner') { const vr = cornerVar(M, rs); ev(M, 'corner', side, { p: tk.id, k: vr.k });
    if (vr.k === 'kurz' && vr.m && vr.m.on && dist(vr.m, tk) < 16) { simPass(M, tk, vr.m, vr.m.x, vr.m.y, 'short', true); S.cornerTk = null; return; }
    if (vr.k === 'rueck' && vr.m && vr.m.on) { simPass(M, tk, vr.m, vr.m.x, vr.m.y, 'short', true); S.rebShot = vr.m; S.rebVia = 'corner'; S.cornerTk = tk; return; }
    if (vr.k === 'tor' && TUNE('ECTO', 1)) return eckeAufsTor(M, side, tk);
    const tgt = crossTarget(M, side, tk, vr.k); simPass(M, tk, tgt.m, tgt.x, tgt.y, 'cross', true); S.cornerTk = tk; return; }
}
// Einstudierte Ecken: nah, fern, kurz oder flach in den Rückraum
function eckPlan(M, rs, side) { if (rs.ep) return rs.ep; const cv = cornerVar(M, rs), T = M.T[side], sc = m => ((m.ae || m.p.a)[AI.kop] + (m.ae || m.p.a)[AI.spr]) / 2 + (m.pos === 'IV' ? 14 : m.pos === 'ST' ? 12 : m.pos === 'LV' || m.pos === 'RV' ? -10 : 0);
  const eil = M.clock > 4500 && M.sc[side] < M.sc[1 - side] ? 1 : 0, L = onS(T).filter(m => m !== rs.taker && m !== cv.m && m.pos !== 'TW').sort((a, c) => sc(c) - sc(a)).slice(0, TUNE('ECN', 5) + eil + (rnd() < 0.35 ? 1 : 0)); return rs.ep = { L, tw: cv.k !== 'kurz' && cv.k !== 'rueck' && L.length >= 5 && rnd() < TUNE('ECT', 0.42) }; }
/* dreht die Ecke zum Tor? Rechtsfuss von links, Linksfuss von rechts */
function zumTor(side, tk, x, y) { const [u] = toT(side, x, y); return (u < 34) === ((tk.p && tk.p.ft) !== 'L'); }
function cornerVar(M, rs) {
  if (rs.cv) return rs.cv; const side = rs.side, T = M.T[side], I = T.ins, b = M.S.b; const [bu] = toT(side, b.x, b.y); const sg = bu < 34 ? -1 : 1;
  const rein = !!(rs.taker && zumTor(side, rs.taker, b.x, b.y)); /* scharf aufs Tor gezogen geht nur mit Effet zum Tor */
  const k = I.ecke === 'tor' && !rein ? 'nah' : I.ecke && I.ecke !== 'mix' ? I.ecke : pickW([['nah', 3.2], ['fern', 3.8], ['kurz', I.geduld >= 70 ? 3.6 : 2.0], ['rueck', 0.9], ['tor', rein ? TUNE('ECTO', 1.5) * clamp((attr(rs.taker, 'fla') - 50) / 25, 0.15, 1.6) : 0]], x => x[1])[0];
  const pool = onS(T).filter(m => m !== rs.taker && m.pos !== 'TW' && m.pos !== 'IV' && ((m.ae || m.p.a)[AI.kop] + (m.ae || m.p.a)[AI.spr]) / 2 < 66);
  let m = null;
  if (k === 'kurz') { m = pool.sort((a, c) => dist(a, b) - dist(c, b))[0]; if (m) { m.cTgt = frT(side, 34 + sg * 26, 99); } }
  if (k === 'rueck') { m = pool.sort((a, c) => attr(c, 'abs') + attr(c, 'dis') - attr(a, 'abs') - attr(a, 'dis'))[0]; if (m) { m.cTgt = frT(side, 34 + sg * 4, 86.5); } }
  return rs.cv = { k, m };
}

// ---------- Strategische Ziele: Rollenmodell (teamCtx) mit echter Ballposition ----------
function simTargets(M) {
  const S = M.S; const As = S.pos; const A = M.T[As], D = M.T[1 - As];
  const ant = TUNE('ANT', 1) && S.b.st === 'air' && S.b.x1 != null; const BX = ant ? S.b.x + (S.b.x1 - S.b.x) * TUNE('ANT', 1) : S.b.x, BY = ant ? S.b.y + (S.b.y1 - S.b.y) * TUNE('ANT', 1) : S.b.y; /* Ball unterwegs: die Mannschaft richtet sich schon nach dem Zielpunkt aus – wie echte Spieler, die den Pass lesen */
  const [bu, bv] = toT(As, BX, BY);
  const car = S.car && S.car._side === As ? S.car : null;
  const ctx = teamCtx(A, D, clamp(bu / 0.68, 2, 98), clamp(bv / 1.05, 2, 98), car, S.counter > M.clock);
  for (const [m, p] of ctx.A) { const [X, Y] = frT(As, p[0] * 0.68, p[1] * 1.05); m.bx = X; m.by = Y; }
  for (const [m, p] of ctx.D) { const [X, Y] = frT(1 - As, p[0] * 0.68, p[1] * 1.05); m.bx = X; m.by = Y; }
  S.lineV = ctx.lineY * 1.05; // Abwehrlinie des Verteidigers (eigenes Bezugssystem)
  // Kompaktheit gegen den Ball: hinter den Ball zurückfallen, zur Ballseite verschieben
  const Ds = 1 - As; const [bu2, bv2] = toT(Ds, BX, BY);
  const settled = M.clock - (S.posAt || 0) > 5 && !(S.counter > M.clock); // Gegner hat sich im Ballbesitz eingerichtet
  const int = Math.max(clamp((70 - bv2) / 45, 0, 1), settled ? 0.9 : 0) * SIM_T.cmp * (0.6 + D.ins.kompakt / 125);
  // Wie viele bleiben vorn? Je nach Taktik: Mauern keiner, Konterfußball zwei, sonst einer als erste Pressinglinie
  { const I0 = D.ins; let n = TUNE('RST', 0) && I0.kompakt < 70 ? 2 : 1; /* Bundesliga-Daten (Forcher 2023): im Schnitt lauern 2 Angreifer gegen 3,7 Absichernde */ if (D.mode === 'park' || D.mode === 'hold10') n = 0; else if (I0.gew === 'konter' && I0.press <= 42) n = I0.kompakt >= 75 ? 1 : 2; /* wer kontern will, braucht vorn einen Zielspieler – auch im kompakten Block */ else if (I0.kompakt >= 75) n = I0.aufbau === 'lang' ? 1 : 0; /* wer den Ball lang herausschlägt, braucht vorn einen Abnehmer */ else if (I0.press <= 42 && I0.tempo >= 62) n = 2;
    if (!D._stayT || M.clock - D._stayT > 4) { D._stayT = M.clock; const fw = onS(D).filter(m => ['ST', 'LA', 'RA', 'ZOM'].includes(m.pos)).sort((a, b) => (a.pos === 'ST' ? 0 : a.pos === 'ZOM' ? 2 : 1) - (b.pos === 'ST' ? 0 : b.pos === 'ZOM' ? 2 : 1)); D._stays = new Set(fw.slice(0, n)); } }
  if (int > 0) for (const m of D.pl) {
    if (!m.on || m.pos === 'TW' || m.bx == null) continue;
    let [u, v] = toT(Ds, m.bx, m.by);
    const dF = clamp((42 - bv2) / 20, 0, 1) * (0.5 + D.ins.kompakt / 100); // vor dem eigenen Strafraum: eng zum Ball schieben und hinter den Ball kommen
    { const cmp = Math.min(1, int) * (0.14 + 0.12 * dF + D.ins.kompakt * 0.001), sh = Math.min(1, int) * (0.34 + 0.08 * dF); u = 34 + (u - 34) * (1 - cmp) + (bu2 - 34) * sh; } /* der Block verschiebt als Ganzes zur Ballseite und rückt etwas zusammen – er läuft nicht Mann für Mann auf den Ball zu */
    const deepT = D.ins.press < 45, zBlk = deepT ? 42 : 34, stay0 = D._stays && D._stays.has(m);
    if (bv2 < zBlk && (m.pos === 'ZDM' || m.pos === 'ZM' || m.pos === 'LM' || m.pos === 'RM') && Math.abs(u - bu2) < (deepT ? 34 : 24)) v = Math.min(v, Math.max(bv2 - 3.5, 9));
    if (bv2 < zBlk && settled && !stay0 && (m.pos === 'LA' || m.pos === 'RA' || m.pos === 'ZOM')) v = Math.min(v, Math.max(bv2 - (m.pos === 'ZOM' ? 0.5 : 2.5), 10)); /* zwei Viererreihen vor dem Strafraum: auch die Flügelstürmer und der Zehner arbeiten hinter den Ball – vorn bleibt nur, wer laut Taktik vorn bleiben soll */ /* Ball vor dem eigenen Strafraum: die Sechser und Achter kommen zwischen Ball und Tor und stellen Schüsse zu */
    const lim = bv2 + 10 - 7 * Math.min(1, dF); if (v > lim && m.pos !== 'ST') v -= (v - lim) * Math.min(1, (0.6 + 0.4 * dF) * int);
    // Niemand steht viel weiter vorn als der Ball – nur beim hohen Anlaufen in der gegnerischen Hälfte
    // Gegen den Ball: niemand hängt hinter dem Ball beim gegnerischen Torwart herum (höchstens ein Stürmer als Konteranspiel)
    const stay = D._stays && D._stays.has(m);
    // Gegen den Ball arbeiten alle hinter den Ball zurück – außer denen, die laut Taktik vorn bleiben (und dem hohen Anlaufen im gegnerischen Aufbau)
    const lowB = D.ins.press < 35 && !stay0, fwd = m.pos === 'ST' ? (lowB ? 3 : 9) : (m.pos === 'LA' || m.pos === 'RA' || m.pos === 'ZOM') ? (lowB ? 1 : 5) : 0; /* der tiefe Block bleibt auch vorn kompakt: der Stürmer steht auf Höhe des Balls, nicht davor */ /* echte Teams lassen 2–3 Spieler vor dem Ball: erste Linie und Konteranspiel */
    const maxA = stay ? 14 : fwd && bv2 < 70 ? Math.max(fwd, 1) : (bv2 > 60 && !settled) ? 6 + D.ins.press * 0.1 : (bv2 > 62 && D.ins.press >= 65) ? 6 : 1;
    if (v > bv2 + maxA) v = bv2 + maxA + (v - bv2 - maxA) * 0.1;
    if (D.trigU > M.clock && bv2 > 30 && !['IV', 'LV', 'RV'].includes(m.pos)) v += (3 + D.ins.press * 0.05) * (0.6 + (m.ae || m.p.a)[AI.tak] / 250); // gemeinsam herausrücken (die Kette regelt sich selbst)
    const Lp = 37 + D.ins.press * 0.62 + 3, gpW = S.lossSide === Ds && M.clock - S.lossAt < 6 && D.ins.verl !== 'ordnen'; /* Pressinglinie: wer tief steht, läuft dem Ball nicht in die gegnerische Hälfte hinterher – der Block wartet dort, wo er anlaufen will */
    // Abstand zur eigenen Pressinglinie halten: die Kette rückt nach
    if (bv2 > 50) { const span = 24 + (100 - D.ins.kompakt) * 0.18 + (100 - D.ins.line) * 0.12 + Math.max(0, 40 - D.ins.press) * 0.8; /* wer tief verteidigt, lässt den Gegner hinten in Ruhe – die Kette rückt nicht bis zur Mittellinie nach */ if (v < bv2 - span) v = bv2 - span; }
    if (!stay && !gpW && settled && v > Lp) v = Lp + (v - Lp) * 0.12;
    const [X, Y] = frT(Ds, u, v); m.bx = X; m.by = Y;
  }
  backLine(M, D, Ds, bu2, bv2);
  // Gegen den Ball: Stürmer stehen nicht im Abseits, sondern knapp vor der gegnerischen Abwehrlinie – anspielbar beim Ballgewinn
  { const offD = offsideV(M, Ds); for (const m of D.pl) { if (!m.on || m.pos === 'TW' || m.bx == null) continue; const [u, v] = toT(Ds, m.bx, m.by); if (v > offD - 1.2 && v > 50) { const [X, Y] = frT(Ds, u, Math.max(50, offD - 1.2)); m.bx = X; m.by = Y; } } }
  attackShape(M, A);
}
// ---------- Die Abwehrkette: eine Linie, gemeinsame Höhe. Ball ohne Druck: Kette fällt. Ball unter Druck: Kette schiebt (Abseitsfalle) ----------
const SOFT_T = new Set(['Block', 'Decken', 'Absichern', 'Kette', 'Rest', 'Sicher', 'kurz', 'Zwischen', 'Breite', 'Raum', 'Ring', 'vorn']);
const ZT_TAGS = new Set(['Rest', 'Sicher', 'kurz', 'Zwischen', 'Breite', 'Raum', 'Ring', 'vorn', 'Tiefe', 'Freigeist', 'rückt ein', 'Lauf 8', 'nach innen', 'fächert auf']);
const SBL_TAGS = new Set(['Kette', 'Block', 'Absichern', 'zurück!']);
const DM_ROLLE = { abr: [-1.6, -0.3, 3], ksh: [-1.6, -0.8, 3], tsp: [-0.9, -1.3, 2], reg: [0.2, -1.8, 0.8], bgw: [-0.3, 0.3, 0.8], sev: [2, 0.4, -2.2], dm: [-0.4, 0, 0.8] }; // Aufschlag je Aufgabe: absichern, anbieten, vorstoßen
const RO_TAGS = new Set(['Rest', 'Sicher', 'Zwischen', 'Breite', 'Raum', 'Lauf 8', 'Freigeist', 'rückt ein', 'vorn', 'Tiefe']), RO_MIT = { IV: [0, 6], AV: [-3, 19], DM: [0, 6], ZM: [-3, 13], OM: [0, 11], FL: [6, 13], ST: [0, 4] };
const AUD_B = { DM: { def: -2, bal: 3, off: 4 }, ZM: { def: -1, bal: 0, off: 1 }, OM: { def: -6, bal: -4, off: 0 }, FL: { def: -4, bal: -2, off: 0 }, ST: { def: -8, bal: -4, off: 0 } }, AUD_G = { DM: { def: 0, bal: 1, off: 2 }, ZM: { def: -1.5, bal: 0, off: 1.5 }, OM: { def: -4, bal: -2.5, off: 0 }, FL: { def: -5, bal: -2.5, off: 0 }, ST: { def: -7, bal: -3.5, off: 0 } }; /* Auftrag (Verteidigen, Unterstützen, Angreifen): Meter vor oder zurück, mit Ball und gegen den Ball. 0 ist der übliche Auftrag der Position */
const ATV_TAGS = new Set(['Zwischen', 'Breite', 'Raum', 'Lauf 8', 'Freigeist', 'rückt ein']);
const CMT_TAGS = new Set(['Rest', 'Sicher', 'kurz', 'Zwischen', 'Breite', 'Raum', 'Block', 'Ring', 'vorn', 'Decken']);
function backLine(M, D, Ds, bu2, bv2) {
  const S = M.S; const I = D.ins; const backs = onS(D).filter(m => (m.pos === 'IV' || m.pos === 'LV' || m.pos === 'RV') && m.bx != null);
  for (const m of D.pl) m.inLine = false;
  if (backs.length < 2) return;
  const car = S.car && S.car._side !== Ds ? S.car : null;
  let base = 0; for (const m of backs) base += toT(Ds, m.bx, m.by)[1]; base /= backs.length; if (bv2 > 30) base += TUNE('LIH', 5) * clamp((bv2 - 30) / 15, 0, 1) * clamp((I.line - 8) / 45, 0, 1.1); /* echte Ketten stehen im Mittelfeld 3 bis 4 m höher */
  let pressured = false, back = false;
  if (car) { let nd = 99; for (const q of onS(D)) nd = Math.min(nd, dist(q, car)); const [, cvD] = toT(Ds, car.x, car.y); back = (Ds === 0 ? car.vy : -car.vy) > 1.2; // läuft Richtung eigenes Tor (Sicht Verteidiger: weg)
    pressured = nd < 3.2 || (back && nd < 6) || S.backPass > M.clock || (TUNE('HVP', 1) && S.heavy > M.clock); } /* schlechte Ballmitnahme: die Kette schiebt sofort heraus */
  const loose = S.b.st === 'loose' || (S.b.st === 'air' && !S.b.to);
  let tgt;
  const bb = S.b;
  if (bb.st === 'air' && bb.from && bb.from._side !== Ds) { const [, lv] = toT(Ds, bb.x1, bb.y1); tgt = Math.min(base, lv - 2, bv2 - 6); } // Ball fliegt: die Kette läuft zurück zum Zielpunkt
  else if (!car && !loose) tgt = Math.min(base, bv2 - 8);
  else if (!pressured || loose) tgt = Math.min(base, bv2 - (12 + (100 - I.line) * 0.08)); // ohne Druck: fallen lassen, Raum hinter der Kette schließen
  else { const step = I.falle === 'aggressiv' ? 7 : I.falle === 'aus' ? 1 : 4; tgt = Math.min(base + step, bv2 - 7); } // unter Druck: herausschieben
  if (S.counter > M.clock && S.pos !== Ds) tgt = Math.min(tgt, bv2 - 13); /* Konter gegen uns: nicht herausrücken, sondern fallen, Tiefe sichern und verzögern, bis die Mitspieler zurück sind */
  if (bv2 > 26 && !(bb.st === 'air' && bb.from && bb.from._side !== Ds) && !(S.counter > M.clock && S.pos !== Ds)) tgt = Math.max(tgt, Math.min(base, 15.5)); /* Ball noch vor dem Strafraum: die Kette bleibt an der Strafraumgrenze stehen */
  if (bv2 < 22) tgt = Math.min(tgt, bv2 - 4.5);
  else if (bv2 < 30 && car && TUNE('KMF', 1) && (Ds === 0 ? -car.vy : car.vy) > 3) tgt = Math.min(tgt, bv2 - 7.5); /* einer geht im Tempo auf den Strafraum zu: die Kette fällt mit, statt an der Linie auf ihn zu warten */ /* Ball im oder am eigenen Strafraum: keine Abseitslinie mehr halten, sondern zwischen Ball und Tor kommen */
  if (TUNE('DRP', 1) && car && !pressured && !loose) { let nd2 = 99; for (const q of onS(D)) nd2 = Math.min(nd2, dist(q, car)); const [, cvD2] = toT(Ds, car.x, car.y); const fw = (Ds === 0 ? -car.vy : car.vy) > 0.5 || S.openBody; if (nd2 > 3.5 && fw && cvD2 > 30 && cvD2 < 75) tgt -= TUNE('DRPM', 2); } /* freier Ballführer mit Blick zum Tor: Kette fällt 4–5 m gegen den Steilpass */
  tgt = clamp(tgt, bv2 < 16 ? 3.5 : 7, TUNE('LCAP', 1) ? Math.min(51, 36 + I.line * 0.13) : 51); /* Profi: hohe Linie 45–48 m, nie dauerhaft über 50 m */ // die Kette verteidigt den Strafraum und lässt sich nicht bis an den Fünfer drücken – und steht nie jenseits der Mittellinie (dort gibt es kein Abseits)
  /* Raus! Nach jeder Klärung schiebt die ganze Kette sofort bis an die Strafraumgrenze (Vorbild Köln gegen Leverkusen, 9. Spieltag, 47 bis 50 s: rund fünf Meter in drei Sekunden). Wer trödelt, hebt das Abseits auf. */
  if (TUNE('RAUS', 1)) { if ((loose && /clear|header/.test(bb.src || '') && S.lastTouch && S.lastTouch._side === Ds || bb.st === 'air' && bb.clr && bb.from && bb.from._side === Ds) && base < 17) D.rausT = M.clock; }
  const raus = D.rausT > M.clock - 4.6 && D.rausT <= M.clock && bv2 > 21 && !(car && !pressured && bv2 < 30) && !(S.counter > M.clock && S.pos !== Ds); if (raus) tgt = Math.max(tgt, Math.min(17, bv2 - 8)); D.rausU = raus ? M.clock + 0.4 : 0;
  if (D.lineDrop && D.lineDrop[1] > M.clock) tgt = Math.min(tgt, D.lineDrop[0]); // ein Läufer hinter die Kette: die ganze Linie fällt mit
  const sp = 0.18 + (backs.reduce((a, m) => a + (m.ae || m.p.a)[AI.ant] + (m.ae || m.p.a)[AI.tak], 0) / backs.length - 100) / 900; // gut organisierte Ketten reagieren schneller
  const fat75 = M.half === 2 && M.clock > 75 * 60 && TUNE('FAT', 1) ? 0.86 : 1; /* ab der 75.: die Kette verschiebt langsamer */
  D.lineS = D.lineS == null ? tgt : D.lineS + (tgt - D.lineS) * (raus ? 0.7 : clamp(sp * fat75 * (tgt < D.lineS ? 1.7 : 1), 0.08, 0.5)); // zurückfallen geht schneller als herausschieben
  const n = backs.length; const deepF = clamp((40 - bv2) / 20, 0, 1); const W = clamp(28 + I.width * 0.08 + (n - 4) * 6, 24, 40) * (1 - 0.28 * deepF * (0.6 + I.kompakt / 250)); /* vor dem eigenen Strafraum rückt die Kette zusammen */ const cen = clamp(34 + (bu2 - 34) * 0.42, 34 - (34 - W / 2) + 4, 34 + (34 - W / 2) - 4);
  const ord = backs.slice().sort((a, b) => toT(Ds, a.bx, a.by)[0] - toT(Ds, b.bx, b.by)[0]);
  // Mittelfeld hält Abstand zur Kette: kompakt, nicht zerrissen
  const gap = 30 - I.kompakt * 0.11; /* Abstand Mittelfeld–Kette: kompakte Teams stehen eng gestaffelt */ for (const m of onS(D)) { if (m.pos === 'TW' || m.bx == null || backs.includes(m) || (D._stays && D._stays.has(m))) continue; const [u, v] = toT(Ds, m.bx, m.by); const v2 = clamp(v, D.lineS + (bv2 < 33 ? 1.5 : 5), D.lineS + gap); if (v2 !== v) { const [X, Y] = frT(Ds, u, v2); m.bx = X; m.by = Y; } }
  ord.forEach((m, i) => { const u = cen + (i - (n - 1) / 2) * (W / (n - 1)); const jit = (100 - (m.ae || m.p.a)[AI.ste]) / 100 * 1.2; const [X, Y] = frT(Ds, clamp(u, 3, 65), D.lineS + (rnd() - 0.5) * jit); m.bx = X; m.by = Y; m.inLine = true; });
}
// ---------- Mit Ball: Spielaufbau, Positionsfreiheit und Dreiecke ----------
function placeT(m, u, v) { const [X, Y] = frT(m._side, clamp(u, 1, 67), clamp(v, 1, 104)); m.bx = X; m.by = Y; }
function attackShape(M, A) {
  const S = M.S; const I = A.ins; const side = A.side;
  const car = S.car && S.car._side === side ? S.car : null;
  const [, bv] = toT(side, S.b.x, S.b.y);
  const L = onS(A);
  // Ruhiger Aufbau: Torwart wird Anspielstation, Innenverteidiger fächern auf, ein Sechser kippt ab, Außenverteidiger schieben hoch
  const gk0 = L.find(m => m.pos === 'TW'); const atw = !!(gk0 && gk0.role === 'atw' && I.aufbau !== 'lang'); /* spielmachender Torwart: elfter Feldspieler im Aufbau */
  if ((I.aufbau === 'kurz' || atw) && bv < 38 && S.b.st !== 'loose') {
    const ivs = L.filter(m => m.pos === 'IV' && m !== car).sort((a, b) => toT(side, a.bx, a.by)[0] - toT(side, b.bx, b.by)[0]);
    const spread = 11 + I.width * 0.1, depth = atw ? 14 + I.line * 0.06 : 7 + I.line * 0.05;
    if (ivs.length >= 2) { placeT(ivs[0], 34 - spread, depth); placeT(ivs[ivs.length - 1], 34 + spread, depth); if (ivs.length === 3) placeT(ivs[1], 34, depth + 5); }
    const gk = gk0;
    if (gk && gk !== car) { let gu = 34, gvv = 3 + (I.frei > 60 ? 3 : 1); if (TUNE('GKSUP', 1)) { const rb = S.b.st === 'air' && S.b.to ? S.b.x1 : S.b.x, ry = S.b.st === 'air' && S.b.to ? S.b.y1 : S.b.y; gu = 34 + clamp((toT(side, rb, ry)[0] - 34) * 0.3, -7, 7); } /* auch der klassische Torwart schiebt ein Stück zur Ballseite mit */
      if (atw) { /* fast auf einer Linie mit den Innenverteidigern; läuft sich seitlich in den freien Passweg, weg vom Anläufer */
        gvv = clamp(Math.min(depth - 1.5, bv + 3), 7, 23);
        const qs = TUNE('GKSUP', 1) ? gkSup(M, A, gk, gvv - 2) : null; if (qs) { gu = gk.gkU = qs[0]; gvv = qs[1]; } else if (car) { const [cu0] = toT(side, car.x, car.y); let bs = -9; for (const u of [16, 22, 28, 34, 40, 46, 52]) { const [X, Y] = frT(side, u, gvv); const dc = Math.hypot(X - car.x, Y - car.y); if (dc < 9 || dc > 30) continue; const sc = passRisk(M, side, car.x, car.y, X, Y, 14) + Math.min(nearestOpp(M, side, X, Y), 12) * 0.03 - Math.abs(u - 34) * 0.004 - (gk.gkU != null && Math.abs(gk.gkU - u) > 1 ? 0.05 : 0) - (Math.abs(u - cu0) < 10 ? 0.1 : 0); if (sc > bs) { bs = sc; gu = u; } } gk.gkU = gu; } }
      placeT(gk, gu, gvv); gk.gkPlay = M.clock + 0.6; }
    if (atw && ivs.length === 3) { /* Titz: Torwart und Dreierkette bilden eine Viererkette – der Torwart ist einer der beiden Zentralen */
      const gu1 = gk && gk !== car && gk.gkU != null ? gk.gkU : 34; const sl = [34 - 25, 34 - 8.5, 34 + 8.5, 34 + 25]; let gi = 1; sl.forEach((x, i) => { if (Math.abs(x - gu1) < Math.abs(sl[gi] - gu1)) gi = i; }); if (gi === 0) gi = 1; if (gi === 3) gi = 2;
      const rest3 = sl.filter((x, i) => i !== gi); ivs.forEach((iv, i) => placeT(iv, rest3[i], depth + 1)); if (gk && gk !== car) { gk.gkU = sl[gi]; placeT(gk, sl[gi], clamp(Math.min(depth - 1.5, bv + 3), 7, 23)); } }
    else if (atw && ivs.length >= 2) { const gu1 = gk && gk !== car && gk.gkU != null ? gk.gkU : 34; placeT(ivs[0], Math.min(34 - spread - 5, gu1 - 12), depth + 1); placeT(ivs[ivs.length - 1], Math.max(34 + spread + 5, gu1 + 12), depth + 1); } /* die Innenverteidiger fächern weit auf, der Torwart ist der Mann dazwischen */
    const dm = L.find(m => m.role === 'ksh' && m !== car);
    if (dm && ivs.length === 2 && !atw) placeT(dm, 34, depth + 1); // nur der abkippende Sechser lässt sich fallen
    const reg = L.find(m => (m.role === 'reg' || m.role === 'tsp') && m !== car); if (reg) { const [u, v] = toT(side, reg.bx, reg.by); placeT(reg, u, Math.max(v, depth + 18)); }
    for (const fb of L.filter(m => (m.pos === 'LV' || m.pos === 'RV') && m !== car)) { const [u] = toT(side, fb.bx, fb.by); placeT(fb, u < 34 ? 3 + (100 - I.width) * 0.05 : 65 - (100 - I.width) * 0.05, 28 + I.line * 0.1); }
  }
  // Rotation: Positionswechsel auf dem Flügel und im Zentrum (je nach Anweisung)
  if (I.rot > 40 && bv > 30) {
    if (!A.sw || A.sw.until < M.clock) {
      A.sw = null;
      if (rnd() < (I.rot - 40) / 60 * (TUNE('TAC2', 1) ? 0.14 : 0.05)) {
        const P2 = ps => L.find(m => m.on && m.pos === ps && m !== car);
        const cand = [['LA', 'LV'], ['RA', 'RV'], ['ST', 'ZOM'], ['LA', 'ST'], ['RA', 'ST'], ['ZM', 'ZOM'], ['LM', 'LV'], ['RM', 'RV'], ['LA', 'RA'], ...(TUNE('TAC2', 1) && I.rot > 65 ? [['IV', 'ZDM'], ['LV', 'ZM'], ['RV', 'ZM'], ['ZDM', 'ZOM'], ['ST', 'ZM']] : [])].map(([x, y]) => [P2(x), P2(y)]).filter(([x, y]) => x && y);
        if (cand.length) { const [x, y] = pick(cand); A.sw = { a: x, b: y, until: M.clock + 8 + rnd() * 9 }; }
      }
    }
    const w = A.sw; if (w && w.a.on && w.b.on && w.a !== car && w.b !== car && w.a.bx != null && w.b.bx != null) { const tx = w.a.bx, ty = w.a.by; w.a.bx = w.b.bx; w.a.by = w.b.by; w.b.bx = tx; w.b.by = ty; }
  }
  // Mitspielender Torwart als Feldspieler: rückt mit auf, bietet sich an, ist Spielmacher
  const gk2 = L.find(m => m.pos === 'TW');
  // Torwart-Höhe im eigenen Ballbesitz: Einstellung + Fähigkeiten (Herauslaufen, Spielaufbau); nie vor den eigenen Innenverteidigern
  if (gk2 && gk2 !== car && S.b.st !== 'loose' && bv > (atw ? 38 : 30) && !(S.inHand && car === gk2)) {
    const [bu] = toT(side, S.b.x, S.b.y);
    const ivv = L.filter(m => (m.pos === 'IV' || (m.job && m.job.k === 'rest')) && m.on && m !== car).map(m => Math.min(toT(side, m.bx != null ? m.bx : m.x, m.by != null ? m.by : m.y)[1], toT(side, m.x, m.y)[1] + 2)); /* auch wer gerade einem Stürmer torseitig folgt, bleibt vor dem Torwart */
    const ivMin = ivv.length ? Math.min(...ivv) : 30;
    const sk = (attr(gk2, 'her') - 60) * 0.1 + (attr(gk2, 'spa') - 60) * 0.06 + 3;
    let vv = clamp(4 + (bv - 30) * (0.34 + (I.twh != null ? I.twh : 50) / 250) + ((I.twh != null ? I.twh : 50) - 50) * 0.12 + sk, 4, (I.twh || 50) >= 80 && I.geduld > 60 ? 47 : 40); // bei viel Ballbesitz bis fast zur Mittellinie
    if (atw) vv = Math.max(vv, clamp(bv - 17, 14, 44)); /* bleibt als Anspielstation hinter dem Ball */
    { const oF = Math.min(105, ...onS(M.T[1 - side]).filter(o => o.pos !== 'TW').map(o => toT(side, o.x, o.y)[1])); if (oF < vv + 16) vv = Math.min(vv, Math.max(6, oF - 12)); } /* lauert ein Stürmer an der Mittellinie, steht der Torwart einen Tick tiefer – er muss bei einem Ballverlust vor ihm am Ball sein */
    vv = Math.min(vv, ivMin - (atw ? 1.5 : 4));
    placeT(gk2, 34 + (bu - 34) * (atw ? 0.3 : 0.15), Math.max(4, vv)); gk2.gkPlay = M.clock + 0.6;
  }
  if (car) { rotations(M, A, car); kiAttack(M, A, car); pinFront(M, A, car); }
  else if (S.b.st === 'air' && S.b.to && S.b.to._side === side && S.b.from && S.b.from._side === side && S.b.kind !== 'cross') { // vorausdenken: schon während des Passes für den Empfänger freilaufen
    const r = S.b.to; const ox = r.x, oy = r.y; r.x = S.b.x1; r.y = S.b.y1; kiAttack(M, A, r); pinFront(M, A, r); r.x = ox; r.y = oy; }
  if (TUNE('ROLL', 1) && !S.rs) roleLayer(M, A, car);
}
// ---------- Rotationen: Überlappen, Unterlaufen, einrückende AV, abkippender Sechser, Flügel nach innen ----------
/* Handschrift der Rollen: im geordneten Ballbesitz zieht jede Rolle ihren Mann an den Ort, der sie ausmacht – der Abräumer bleibt hinter dem Ball, der Regista sucht ihn, der Mezzala geht in den Halbraum, der Knipser klebt an der letzten Linie.
   [seitlich, Höhe, Gewicht]: u und v aus Balllage (cu, cv), Seite des Spielers (L = links) und letzter Linie (of). Unter 38 m gilt allein die Aufbaustruktur. */
const ROLESIG = {
  abr: (q) => [34 + (q.cu - 34) * 0.25, q.cv - 13, 0.7], bgw: (q) => [34 + (q.cu - 34) * 0.55, q.cv - 6, 0.6], dm: (q) => [34 + (q.cu - 34) * 0.35, q.cv - 9, 0.4], tsp: (q) => [34 + (q.cu - 34) * 0.3, q.cv - 11, 0.6], reg: (q) => [q.cu + (34 - q.cu) * 0.35, q.cv - 6, 0.7], ksh: (q) => [34, q.cv - 16, 0.6], sev: (q) => q.cv > 62 ? [34 + (34 - q.cu) * 0.2, Math.min(q.of - 1, q.cv + 11), 0.75] : [34, q.cv - 6, 0.4],
  b2b: (q) => q.cv > 66 ? [q.L ? 27 : 41, Math.min(q.of, 93), 0.75] : [q.L ? 26 : 42, q.cv - 7, 0.4], mez: (q) => [q.L ? 15 : 53, Math.min(q.of - 1, q.cv + 9), 0.75], asp: (q) => [q.cu + (34 - q.cu) * 0.4, q.cv + 5, 0.65], car: (q) => [q.L ? 13 : 55, q.cv - 9, 0.7], zm: (q) => [q.L ? 25 : 43, q.cv + 1, 0.3],
  zeh: (q) => [34 + (q.cu - 34) * 0.4, Math.min(q.of - 5, q.cv + 10), 0.6], sst: (q) => [34 + (q.cu - 34) * -0.15, q.of - 0.5, 0.75], tre: (q) => [q.cu + (q.cu < 34 ? 5 : -5), q.cv + 7, 0.7], eng: (q) => [34, Math.min(q.of - 7, q.cv + 8), 0.75],
  fl: (q) => [q.L ? 3.5 : 64.5, Math.min(q.of, q.cv + 9), 0.7], ifl: (q) => q.near ? [q.L ? 17 : 51, Math.min(q.of, q.cv + 6), 0.65] : [q.L ? 20 : 48, q.of - 1, 0.6], ist: (q) => [q.L ? 23 : 45, q.of - 0.3, 0.75], rd: (q) => q.near ? [q.L ? 22 : 46, q.of - 2, 0.6] : [q.L ? 27 : 41, q.of, 0.85], fst: (q) => [q.L ? 13 : 55, q.of - 0.5, 0.65], dfl: (q) => [q.L ? 7 : 61, q.cv - 4, 0.65], fsp: (q) => [q.L ? 21 : 47, q.cv + 3, 0.7],
  av: (q) => [q.L ? 6 : 62, q.near ? q.cv - 1 : q.cv - 10, 0.35], fv: (q) => [q.L ? 3 : 65, q.near ? q.cv + 6 : q.cv - 1, 0.65], kav: (q) => [q.L ? 5 : 63, Math.min(q.of, q.cv + 13), 0.75], kfav: (q) => [q.L ? 14 : 54, Math.min(48, q.cv - 14), 0.8], iav: (q) => [q.L ? 26 : 42, q.cv - 7, 0.7],
  auf: (q) => q.cv > 55 ? [q.L ? 26 : 42, q.cv - 2, 0.6] : [q.L ? 27 : 41, q.cv - 10, 0.3], lib: (q) => [34, q.cv - 11, 0.5], biv: (q) => [q.L ? 24 : 44, q.cv - 15, 0.3], hiv: (q) => [q.L ? 15 : 53, q.cv - 11, 0.5], kiv: (q) => [q.L ? 27 : 41, Math.min(46, q.cv - 21), 0.6],
  ms: (q) => [34 + (q.cu - 34) * 0.2, q.of, 0.4], kn: (q) => [34 + (34 - q.cu) * 0.12, q.of + 0.2, 0.8], zsp: (q) => [34 + (q.cu - 34) * 0.12, q.of - 1.5, 0.75], f9: (q) => [34 + (q.cu - 34) * 0.35, Math.min(q.of - 9, q.cv + 7), 0.8], hsp: (q) => [34 + (q.cu - 34) * 0.4, Math.min(q.of - 6, q.cv + 11), 0.65], pst: (q) => [34 + (q.cu - 34) * 0.5, q.of - 1, 0.45], kst: (q) => [34 + (q.cu - 34) * 0.55, q.of - 2, 0.35] };
function roleLayer(M, A, car) { const S = M.S, side = A.side, b = S.b, I = A.ins, bx = b.st === 'air' && b.x1 != null ? b.x1 : b.x, by = b.st === 'air' && b.y1 != null ? b.y1 : b.y, [cu, cv] = toT(side, bx, by), c = M.clock; if (S.counter > c || S.inHand) return; const k0 = clamp((cv - 37) / 12, 0, 1); if (k0 <= 0) return;
  const of = Math.min(104, offsideV(M, side)), L = onS(A), A0 = TUNE('TAC2', 1) ? Math.max(0, (I.frei - 45) / 55) : 0, fix = clamp(1.15 - Math.max(0, I.frei - 50) / 120 - Math.max(0, I.rot - 50) / 140, 0.5, 1.15);
  for (const m of L) { if (m === car || m === b.to || m.pos === 'TW' || m.bx == null || (m.run && m.run.until > c) || (m.rot && m.rot.until > c)) continue; let [u, v] = toT(side, m.bx, m.by); const gu = m.b ? m.b[0] : 50, left = m.pos === 'LV' || m.pos === 'LA' || m.pos === 'LM' ? 1 : m.pos === 'RV' || m.pos === 'RA' || m.pos === 'RM' ? 0 : Math.abs(gu - 50) > 3 ? (gu < 50 ? 1 : 0) : u < 34 ? 1 : 0, f = ROLESIG[m.role];
    const rest = m.job && m.job.k === 'rest'; if (f && !(rest && m.pos !== 'IV' && !['abr', 'kfav', 'ksh', 'tsp'].includes(m.role))) { const [su, sv, w0] = f({ cu, cv, of, L: left, near: left === (cu < 34 ? 1 : 0) }); const w = w0 * k0 * fix * (rest ? 0.4 : 1), du = clamp(su - u, -17, 17) * w, dv = clamp(sv - v, -17, 17) * w; u += du; v += dv; }
    if (A0 > 0) { const k = (m.pos === 'IV' ? 0.35 : m.pos === 'LV' || m.pos === 'RV' || m.pos === 'ZDM' ? 0.7 : 1) * A0 * k0, ph = m.id * 2.17; u += (Math.sin(c * 0.19 + ph) * 8.5 + clamp(cu - u, -14, 14) * 0.3 * (0.5 + 0.5 * Math.sin(c * 0.11 + ph * 2))) * k; v += Math.sin(c * 0.23 + ph * 1.7) * 6 * k; } /* Positionsfreiheit: jeder löst sich in seinem eigenen Takt */
    if (of > 40) v = Math.min(v, of + 0.3); placeT(m, clamp(u, 2, 66), clamp(v, 6, 103)); } }
function rotations(M, A, car) {
  const S = M.S, I = A.ins, side = A.side; if (S.rs || !car) return;
  const [cu, cv] = toT(side, car.x, car.y); const L = onS(A).filter(m => m.pos !== 'TW'); const offV = offsideV(M, side);
  const rotF = ((I.rot || 0) + (I.frei || 0)) / 200; const now = M.clock; const pa = S.posAt;
  const live = m => m.rot && m.rot.until > now && m.rot.pa === pa;
  const isFB = m => m.pos === 'LV' || m.pos === 'RV'; const isW = m => m.pos === 'LA' || m.pos === 'RA' || m.pos === 'LM' || m.pos === 'RM';
  const lft = m => toT(side, m.bx != null ? m.bx : m.x, m.by != null ? m.by : m.y)[0] < 34;
  const setR = (m, u, v, dur, k) => { if (TUNE('BUR', 1) && TUNE('BUS', 1) && cv < TUNE('BUV', 35) && !(M.S.counter > M.clock) && v < cv + 18) return; m.rot = { u, v, until: now + dur, k, pa }; }; /* im eigenen Drittel bestimmt die Aufbaustruktur die Plätze hinten – keine zusätzlichen Rotationen hinein */
  const rkf = (k, base) => I[k] === 'aus' ? 0 : I[k] === 'an' ? Math.max(1.5, base) : base; /* Rotationsketten: aus / auto (nach Rotation) / oft */
  const sgn = cu < 34 ? -1 : 1; const opp = onS(M.T[1 - side]).filter(o => o.pos !== 'TW');
  const oppV = opp.map(o => toT(side, o.x, o.y)[1]);
  // 1. Aufbau: inverse Außenverteidiger rücken neben den Sechser, ein Sechser kippt gegen zwei Anläufer ab
  if (cv < 55) {
    const dm0 = L.find(m => m.pos === 'ZDM' && m !== car); const marked = dm0 && opp.some(o => Math.hypot(o.x - dm0.x, o.y - dm0.y) < 3.6); /* der Sechser wird manngedeckt */
    if (marked) A.dmMark = (A.dmMark || 0) + 1; else A.dmMark = Math.max(0, (A.dmMark || 0) - 2);
    const fAv = rkf('rkAv', Math.max(0, rotF - 0.2) * 1.3);
    for (const fb of L.filter(isFB)) { if (fb === car || live(fb)) continue; const R = PROLES[fb.role] || {};
      if (fb.role === 'iav' && I.rkAv !== 'aus') setR(fb, lft(fb) ? 24 : 44, clamp(cv + 4, 28, 52), 3, 'rückt ein');
      else if (dm0 && A.dmMark > 10 && fAv > 0 && lft(fb) === (cu < 34) && !(A.avT > now) && rnd() < 0.06 * fAv * (0.6 + (R.inv || 0.3))) { /* Guardiola/Zinchenko: wird der Sechser manngedeckt, rückt der Außenverteidiger daneben – 2 gegen 1, und der Flügel hält außen die Bahn offen */
        const [, dv] = toT(side, dm0.x, dm0.y); setR(fb, lft(fb) ? 25 : 43, clamp(dv + 1, 24, 52), 5, 'rückt ein'); A.avT = now + 7;
        const w = L.find(m => isW(m) && m !== car && !live(m) && lft(m) === lft(fb)); if (w) setR(w, lft(fb) ? 3 : 65, clamp(cv + 22, 40, 70), 5, 'hält die Breite'); } }
    const ivs = L.filter(m => m.pos === 'IV');
    const fK = rkf('rkK', 0.6 + rotF);
    if (ivs.length === 2 && cv < 42 && !(A.dropT > now) && fK > 0) { const pressN = oppV.filter(v => v < 32).length; const dm = L.find(m => m.pos === 'ZDM' && m !== car && !live(m));
      if (dm && pressN >= (I.rkK === 'an' ? 1 : 2) && rnd() < 0.04 * fK) { setR(dm, 34, Math.max(7, cv - 5), 6, 'kippt ab'); A.dropT = now + 9;
        const chain = I.rkK === 'an' || rotF > 0.45 + rnd() * 0.3; /* Walter-Kette: der Sechser geht in die Kette, der ballnahe Innenverteidiger auf den Flügel, der Außenverteidiger auf die frei gewordene 6 */
        const ivB = chain ? ivs.filter(iv => iv !== car).sort((a, b) => Math.abs(toT(side, a.x, a.y)[0] - cu) - Math.abs(toT(side, b.x, b.y)[0] - cu))[0] : null;
        for (const iv of ivs) if (iv !== car) { if (iv === ivB) setR(iv, lft(iv) ? 5 : 63, clamp(cv + 9, 18, 46), 6, 'geht auf den Flügel'); else setR(iv, lft(iv) ? 14 : 54, Math.max(6, cv - 2), 6, 'fächert auf'); }
        if (ivB) { const fb = L.find(m => isFB(m) && m !== car && !live(m) && lft(m) === lft(ivB)); if (fb) setR(fb, lft(fb) ? 27 : 41, clamp(cv + 15, 26, 54), 6, 'rückt auf die 6'); } } }
    // Titz/Tomiak: ein Innenverteidiger schiebt ins Mittelfeld, die anderen bleiben mit dem Torwart hinten (3 gegen 2)
    const gkA = onS(A).find(m => m.pos === 'TW'); const fIv = rkf('rkIv', ivs.length >= 3 ? 0.35 + rotF : (gkA && gkA.role === 'atw' ? 0.2 + rotF * 0.6 : rotF * 0.4));
    if (fIv > 0 && cv < 48 && ivs.length >= 2 && !(A.ivT > now) && oppV.filter(v => v < 40).length <= ivs.length + (gkA && gkA.role === 'atw' ? 0 : -1) && rnd() < 0.018 * fIv) {
      const cand = ivs.filter(iv => iv !== car && !live(iv)).sort((a, b) => nearestOpp(M, side, b.x, b.y) - nearestOpp(M, side, a.x, a.y))[0];
      if (cand) { const cu2 = toT(side, cand.x, cand.y)[0]; setR(cand, clamp(34 + (cu2 - 34) * 0.4, 22, 46), clamp(cv + 20, 34, 56), 6, 'schiebt ins Mittelfeld'); A.ivT = now + 12;
        for (const iv of ivs) if (iv !== cand && iv !== car && !live(iv)) setR(iv, lft(iv) ? 17 : 51, Math.max(8, Math.min(cv, 30)), 6, 'fächert auf'); } }
    // De Bruyne: gegen hohes Pressing lässt sich ein Achter hinter die erste Linie fallen – bekommt den Ball, legt direkt ab
    const fA = rkf('rkAcht', 0.1 + rotF * 0.8); const hiN = oppV.filter(v => v < 42).length;
    if (fA > 0 && cv < 40 && hiN >= 4 && !(A.achtT > now) && rnd() < 0.03 * fA) {
      const first = oppV.slice().sort((a, b) => a - b).slice(0, 3); const fl = first.reduce((a, b) => a + b, 0) / Math.max(1, first.length);
      const z = L.filter(m => (m.pos === 'ZM' || m.pos === 'ZOM') && m !== car && !live(m)).sort((a, b) => dist(a, car) - dist(b, car))[0];
      if (z && fl > cv + 2) { setR(z, clamp(cu + (34 - cu) * 0.45, 14, 54), clamp(fl + 4.5, cv + 6, 52), 3.5, 'hinter die Linie'); A.achtT = now + 6; } }
  }
  // 2. Ball auf dem Flügel: Außenverteidiger überlappt, Achter unterläuft
  if (cv > 40 && cv < 88 && (cu < 19 || cu > 49) && now > (A.rotRunT || 0)) {
    const left = cu < 34; const atLine = cu < 7 || cu > 61;
    const fb = L.find(m => isFB(m) && m !== car && lft(m) === left && !(m.run && m.run.until > now));
    if (fb && !atLine) { const [, fv] = toT(side, fb.x, fb.y); const R = PROLES[fb.role] || {};
      if (fv < cv - 1 && fv > cv - 28 && fb.fit > 45 && rnd() < 0.05 * (0.5 + I.width / 100) * (0.6 + (R.wid || 1) * 0.4) * (fb.role === 'iav' ? 0.25 : 1) * (0.7 + rotF)) {
        const [X, Y] = frT(side, left ? 3 : 65, Math.min(cv + 14, offV - 0.3, 99)); fb.run = { x: X, y: Y, until: now + 3.2, kind: 'ov', st: now }; fb.rot = null; A.rotRunT = now + 4; } }
    if (now > (A.rotRunT || 0)) { const mz = L.filter(m => m !== car && (m.pos === 'ZM' || m.pos === 'ZOM' || (atLine && isFB(m) && lft(m) === left)) && !(m.run && m.run.until > now)).sort((a, c) => dist(a, car) - dist(c, car))[0];
      if (mz && dist(mz, car) < 24 && rnd() < (atLine ? 0.05 : 0.025) * (0.7 + rotF)) { const [X, Y] = frT(side, left ? 21 : 47, Math.min(cv + 12, offV - 0.3, 99)); mz.run = { x: X, y: Y, until: now + 3, kind: 'ul', st: now }; mz.rot = null; A.rotRunT = now + 4; } }
  }
  // 3. Letztes Drittel: Flügelspieler ziehen in den Halbraum, der Außenverteidiger gibt die Breite
  if (cv > 48) for (const w of L.filter(isW)) { if (w === car || live(w) || (w.run && w.run.until > now)) continue; const R = PROLES[w.role] || {};
    if ((w.role === 'ifl' || I.frei > 60) && rnd() < 0.012 * (0.5 + rotF) * (w.role === 'fl' ? 0.3 : 1)) { const left = lft(w); setR(w, left ? 21 : 47, clamp(cv + 8, 55, 94), 4.5, 'nach innen');
      const fb = L.find(m => isFB(m) && lft(m) === left && m !== car && !live(m) && m.role !== 'iav'); if (fb) setR(fb, left ? 4 : 64, clamp(cv - 3, 42, 84), 4.5, 'gibt Breite'); } }
  // AV in den Strafraum (ballfern an den zweiten Pfosten), der Flügel zieht nach innen, ein Achter hält außen die Breite
  const fB = rkf('rkBox', Math.max(0, rotF - 0.15) * 1.2);
  if (fB > 0 && cv > 64 && Math.abs(cu - 34) > 13 && !(A.boxT > now) && rnd() < 0.02 * fB) {
    const fb = L.find(m => isFB(m) && m !== car && !live(m) && !(m.run && m.run.until > now) && lft(m) !== (cu < 34));
    if (fb) { setR(fb, 34 - sgn * 7, 97, 4, 'in den Strafraum'); A.boxT = now + 8;
      const w = L.find(m => isW(m) && m !== car && !live(m) && lft(m) === lft(fb)); if (w) setR(w, 34 - sgn * 14, clamp(cv + 4, 78, 92), 4, 'nach innen');
      const z = L.filter(m => (m.pos === 'ZM' || m.pos === 'ZOM') && m !== car && !live(m)).sort((a, c) => Math.abs(toT(side, a.x, a.y)[0] - (34 - sgn * 30)) - Math.abs(toT(side, c.x, c.y)[0] - (34 - sgn * 30)))[0]; if (z) setR(z, 34 - sgn * 29, clamp(cv - 4, 60, 84), 4, 'nach außen'); } }
  // Stürmer lässt sich fallen (zieht den Verteidiger mit), ein Achter startet in die Spitze
  const fS = rkf('rkSt', 0.1 + rotF * 0.8);
  if (fS > 0 && cv > 38 && cv < 78 && !(A.stT > now) && rnd() < 0.014 * fS) {
    const st = L.find(m => m.pos === 'ST' && m !== car && !live(m) && !(m.run && m.run.until > now));
    if (st) { const [su, sv] = toT(side, st.x, st.y); if (sv > cv + 12) { setR(st, clamp(su + (cu - su) * 0.3, 18, 50), clamp(cv + 11, 48, offV - 6), 3.5, 'lässt sich fallen'); A.stT = now + 9;
      const z = L.filter(m => (m.pos === 'ZM' || m.pos === 'ZOM' || isW(m)) && m !== car && !live(m) && !(m.run && m.run.until > now)).sort((a, c) => Math.hypot(toT(side, a.x, a.y)[0] - su, toT(side, a.x, a.y)[1] - sv) - Math.hypot(toT(side, c.x, c.y)[0] - su, toT(side, c.x, c.y)[1] - sv))[0];
      if (z) { const [X, Y] = frT(side, clamp(su + (su < 34 ? 4 : -4), 14, 54), Math.min(offV - 0.3, 99)); z.run = { x: X, y: Y, until: now + 3, kind: 'tief', st: now + 0.4 }; z.rot = null; } } } }
  // Positionen übernehmen (nie im Abseits)
  for (const m of L) if (m !== car && live(m) && !(m.run && m.run.until > now)) { const [X, Y] = frT(side, clamp(m.rot.u, 2, 66), Math.min(m.rot.v, offV - 0.8)); m.bx = X; m.by = Y; }
}
// Absicherung: 2 = Mann gegen Mann (1:1), 3 = +1 (Standard), 4 = +2 (sehr sicher) – gezählt werden die Gegner, die vorne bleiben
const restK = I => clamp((I.rest || 3) - 2, 0, 2);
function restCount(M, A, vLim) {
  const side = A.side; const [, cv] = toT(side, M.S.b.x, M.S.b.y);
  const high = onS(M.T[1 - side]).filter(o => o.pos !== 'TW').filter(o => { const v = toT(side, o.x, o.y)[1]; return v < cv - 8 && v < (vLim || 62); }).length;
  const k = restK(A.ins); return clamp(high + k, k === 0 ? 1 : k + 1, k + 2);
}
function freeRoam(M, A, car) {
  const I = A.ins; const side = A.side; const fr = I.frei / 100;
  const opp = onS(M.T[1 - side]); const offV = offsideV(M, side);
  const outs = onS(A).filter(m => m.pos !== 'TW' && m !== car);
  const byV = outs.map(m => [m, toT(side, m.bx, m.by)[1]]).sort((a, b) => a[1] - b[1]);
  const rest = new Set(byV.slice(0, restCount(M, A, 50)).map(x => x[0])); // Absicherung bleibt hinten
  const R = 2 + fr * 13;
  const direct = clamp(I.pass / 100 + (M.S.counter > M.clock ? 0.35 : 0), 0, 1); // lang/Konter: vertikal; kurz: entgegenkommen
  const [, cvC] = toT(side, car.x, car.y);
  const near = outs.slice().sort((a, b) => Math.hypot(a.bx - car.x, a.by - car.y) - Math.hypot(b.bx - car.x, b.by - car.y)).slice(0, 3);
  for (const m of outs) {
    if (rest.has(m) || (m.run && m.run.until > M.clock)) continue;
    if (m.fr && m.fr.until > M.clock) { m.bx = m.fr.x; m.by = m.fr.y; continue; }
    const iq = ((m.ae || m.p.a)[AI.tak] + (m.ae || m.p.a)[AI.ant] + (m.ae || m.p.a)[AI.ueb]) / 3;
    const myR = R * (0.45 + iq / 130);
    let best = [m.bx, m.by], bs = -1e9;
    for (let k = 0; k < 7; k++) {
      const a = k * 1.047 + rnd() * 0.4, rr = k === 0 ? 0 : myR * (k % 2 ? 1 : 0.55);
      const X = clamp(m.bx + Math.cos(a) * rr, 2, 66), Y = clamp(m.by + Math.sin(a) * rr, 2, 103);
      const [, v] = toT(side, X, Y); if (v > offV - 0.6 && v > 52) continue;
      let sp = 12; for (const o of opp) { const d = Math.hypot(o.x - X, o.y - Y); if (d < sp) sp = d; }
      let crowd = 0; for (const q of onS(A)) { if (q === m) continue; const qx = q.fr && q.fr.until > M.clock ? q.fr.x : q.bx, qy = q.fr && q.fr.until > M.clock ? q.fr.y : q.by; const d = Math.hypot(qx - X, qy - Y); if (d < 8) crowd += 8 - d; }
      const dc = Math.hypot(X - car.x, Y - car.y);
      const lane = dc > 5 && dc < 34 ? passRisk(M, side, car.x, car.y, X, Y, 15) : 0.25;
      const prog = (v - toT(side, m.bx, m.by)[1]) * SIM_T.prog * (0.5 + I.tempo / 100) * (0.6 + direct * 1.4);
      const sup = near.includes(m) ? (1 - direct) * 2.2 * (dc >= 7 && dc <= 16 ? 1 : dc < 7 ? 0.3 : Math.max(0, 1 - (dc - 16) / 12)) : 0;
      const dev = Math.hypot(X - m.bx, Y - m.by) * (1 - fr) * 0.3;
      const [uu] = toT(side, X, Y); const att = m.pos === 'ST' || m.pos === 'ZOM' || m.pos === 'LA' || m.pos === 'RA' || PROLES[m.role].sh > 0.5;
      const boxB = cvC > 62 && att && v > 86 && Math.abs(uu - 34) < 15 ? 2.5 : 0;
      const sc = Math.min(sp, 10) * 0.45 + lane * 4.2 + prog + sup + boxB - crowd * 0.32 - dev;
      if (sc > bs) { bs = sc; best = [X, Y]; }
    }
    m.fr = { x: best[0], y: best[1], until: M.clock + 1.4 + rnd() * 1.0 }; m.bx = best[0]; m.by = best[1];
  }
}
// Entgegenkommen: die Nächsten bieten sich in unterschiedlichen Winkeln an (bei kurzem Spiel mehr Spieler)
function supportShape(M, A, car) {
  const I = A.ins; const side = A.side; const short = 1 - I.pass / 100;
  const nSup = short > 0.6 ? 3 : short > 0.35 ? 2 : 1;
  const [cu, cv] = toT(side, car.x, car.y);
  const opp = onS(M.T[1 - side]); const offV = offsideV(M, side);
  const pts = [];
  const D0 = 9 + (1 - short) * 6;
  for (const ang of [-0.5, 0.5, -1.1, 1.1, -1.75, 1.75, 2.6, -2.6, 0]) {
    const dd = D0 + (Math.abs(ang) > 1.5 ? -1 : 2);
    const u = clamp(cu + Math.sin(ang) * dd, 2, 66), v = clamp(cv + Math.cos(ang) * dd, 2, 102);
    if (v > offV - 0.6 && v > 52) continue;
    const [X, Y] = frT(side, u, v); let sp = 12; for (const o of opp) { const e = Math.hypot(o.x - X, o.y - Y); if (e < sp) sp = e; }
    const lane = passRisk(M, side, car.x, car.y, X, Y, 14);
    pts.push({ X, Y, sc: lane * 3 + Math.min(sp, 8) * 0.3 + (Math.cos(ang) > 0 ? 0.6 : 0) });
  }
  pts.sort((a, b) => b.sc - a.sc);
  const used = new Set(); let n = 0;
  for (const pt of pts) {
    if (n >= nSup) break;
    let best = null, bd = 22;
    for (const m of onS(A)) { if (m === car || used.has(m) || (m.pos === 'TW' && cv > (m.role === 'atw' ? 52 : 22)) || (m.run && m.run.until > M.clock)) continue; const d = Math.hypot(m.x - pt.X, m.y - pt.Y); if (d < bd) { bd = d; best = m; } }
    if (!best) continue;
    if (pts.some(q => q !== pt && used.has(q.m) && Math.hypot(q.X - pt.X, q.Y - pt.Y) < 6)) continue;
    used.add(best); pt.m = best; n++;
    best.bx = pt.X; best.by = pt.Y; best.fr = { x: pt.X, y: pt.Y, until: M.clock + 0.8 }; best.frK = 'sup';
  }
}
// Positionsspiel: feste Aufgaben rund um den Ball und gestaffelte Raumbesetzung statt Linien
function shapeBrain(M, A, car) {
  const side = A.side; const I = A.ins; const [cu, cv] = toT(side, car.x, car.y);
  const mates = onS(A).filter(m => m !== car && m.pos !== 'TW');
  const opp = onS(M.T[1 - side]); const offV = offsideV(M, side);
  const busy = new Set(mates.filter(m => m.fr && m.fr.until > M.clock + 0.3 && m.frK === 'sup'));
  const tgt = m => toT(side, m.bx != null ? m.bx : m.x, m.by != null ? m.by : m.y);
  const freeAt = (u, v) => { const [X, Y] = frT(side, u, v); let d = 99; for (const o of opp) d = Math.min(d, Math.hypot(o.x - X, o.y - Y)); return d; };
  const assign = (u, v, filt, k) => {
    u = clamp(u, 2, 66); v = clamp(v, 3, Math.min(103, offV - 0.8 + (k === 'tiefe' ? 6 : 0)));
    let best = null, bd = 30; for (const m of mates) { if (busy.has(m) || (filt && !filt(m))) continue; const [mu, mv] = tgt(m); const d = Math.hypot(mu - u, mv - v); if (d < bd) { bd = d; best = m; } }
    if (!best) return null; busy.add(best); const [X, Y] = frT(side, u, v); best.bx = X; best.by = Y; best.fr = { x: X, y: Y, until: M.clock + 1.2 }; best.frK = k; return best;
  };
  const fw = m => ['ST', 'LA', 'RA', 'ZOM', 'LM', 'RM'].includes(m.pos);
  const df = m => ['IV', 'ZDM', 'LV', 'RV', 'ZM'].includes(m.pos);
  // 1. Absicherung hinter dem Ball (Rückpass-Option, diagonal versetzt)
  if (cv > 18) assign(cu + (cu < 34 ? 7 : -7), cv - 11, df, 'sicher');
  // 2. Zwischen den Linien im ballnahen Halbraum
  if (cv > 30 && cv < 80) { const mids = opp.filter(o => o.pos !== 'TW').map(o => toT(side, o.x, o.y)[1]).sort((a, b) => a - b); const ml = mids.length > 6 ? mids[Math.floor(mids.length / 2)] : cv + 10; const vB = clamp((ml + offV) / 2, cv + 6, offV - 2); const uB = cu < 34 ? 24 : 44; if (freeAt(uB, vB) > 3) assign(uB, vB, fw, 'zwischen'); }
  // 3. Breite auf der ballfernen Seite (für die Verlagerung)
  assign(cu < 34 ? 63 : 5, Math.max(cv - 2, 25), m => ['LA', 'RA', 'LM', 'RM', 'LV', 'RV'].includes(m.pos), 'breite');
  // 4. Tiefe: einer läuft hinter die Kette, wenn der Ballführende Zeit hat
  if (cv > 35 && nearestOpp(M, side, car.x, car.y) > 3.5 && !mates.some(m => m.run && m.run.until > M.clock)) { const st = assign(cu < 34 ? 30 : 38, offV + 4, m => fw(m) && m.pos !== 'ZOM', 'tiefe'); if (st && M.clock > (st.runCD || 0) && rnd() < 0.2) { st.run = { kind: 'hinter', until: M.clock + 2.2 }; st.runCD = M.clock + 8; } }
  // 5. Staffelung: keine vier Spieler auf einer Höhe, nicht zwei im selben Raum
  const rest = mates.filter(m => !busy.has(m) && !(m.run && m.run.until > M.clock));
  const cells = new Map(); for (const m of mates) { if (!busy.has(m)) continue; const [u, v] = tgt(m); cells.set(Math.floor(u / 13.6) + ':' + Math.floor(v / 11), m); }
  for (const m of rest) {
    let [u, v] = tgt(m); let key = Math.floor(u / 13.6) + ':' + Math.floor(v / 11);
    const sameLine = mates.filter(q => q !== m && Math.abs(tgt(q)[1] - v) < 2.5).length;
    if (cells.has(key) || sameLine >= 3) {
      const tries = [[0, 9], [0, -9], [9, 4], [-9, 4], [0, 15], [9, -6], [-9, -6]];
      for (const [du, dv] of tries) { const nu = clamp(u + du, 3, 65), nv = clamp(v + dv, 4, offV - 0.8); const k2 = Math.floor(nu / 13.6) + ':' + Math.floor(nv / 11); if (!cells.has(k2)) { u = nu; v = nv; key = k2; break; } }
      const [X, Y] = frT(side, u, v); m.bx = X; m.by = Y; m.fr = { x: X, y: Y, until: M.clock + 1.5 }; m.frK = 'staff';
    }
    cells.set(key, m);
  }
}
// ---------- Spieler-KI mit Ball: offene Aufgaben, jeder Spieler übernimmt die, die er am besten erfüllen kann ----------
// Rollen-Eignung (Strafkosten) je Aufgabe
const KI_FIT = {
  rest: { IV: 0, LV: 0.6, RV: 0.6, ZDM: 0.4, ZM: 2.2, ZOM: 6, LA: 7, RA: 7, LM: 5, RM: 5, ST: 11 },
  sicher: { ZDM: 0, ZM: 0.4, IV: 1.2, LV: 1.2, RV: 1.2, ZOM: 2, LA: 3.5, RA: 3.5, LM: 3, RM: 3, ST: 5 },
  kurz: { IV: 0.8, LV: 0.3, RV: 0.3, ZDM: 0, ZM: 0, ZOM: 0, LA: 0.3, RA: 0.3, LM: 0.3, RM: 0.3, ST: 0.8 },
  tiefe: { ST: 0, LA: 1, RA: 1, ZOM: 1.6, LM: 2, RM: 2, ZM: 4, ZDM: 8, LV: 7, RV: 7, IV: 10 },
  box: { ST: 0, LA: 0.6, RA: 0.6, ZOM: 0.8, LM: 1, RM: 1, ZM: 1.6, ZDM: 4.5, LV: 5, RV: 5, IV: 7 },
  rueck: { ZOM: 0, ZM: 0, ZDM: 1, ST: 1.6, LA: 1.2, RA: 1.2, LM: 1, RM: 1, LV: 4, RV: 4, IV: 7 },
  frei: { ST: 0, ZOM: 0, LA: 0, RA: 0, ZM: 0, LM: 0, RM: 0, ZDM: 0, LV: 0, RV: 0, IV: 0 },
  breiteH: { LA: 0, RA: 0, LM: 0.3, RM: 0.3, ST: 5, ZOM: 6, ZM: 12, ZDM: 14, LV: 12, RV: 12, IV: 14 },
  breite: { LA: 0, RA: 0, LM: 0, RM: 0, LV: 0.6, RV: 0.6, ZM: 3, ZOM: 3, ST: 4, ZDM: 5, IV: 8 },
  zwischen: { ZOM: 0, ZM: 0.5, LA: 0.8, RA: 0.8, LM: 1, RM: 1, ST: 1.5, ZDM: 3, LV: 5, RV: 5, IV: 8 },
  ring: { ZDM: 0, ZM: 0.3, LV: 0.7, RV: 0.7, ZOM: 1.2, IV: 1.6, LA: 3, RA: 3, LM: 2, RM: 2, ST: 5 },
};
// Reaktionszeit: wie schnell erkennt ein Spieler eine neue Lage (Entscheidungen, Taktikverständnis, Antizipation)
function kiReact(m, M) { const a = m.ae || m.p.a; return 0.3 - (M && M.half === 1 && M.clock < 1200 ? TUNE('ABT', 0) * (1 - M.clock / 1200) : 0) + Math.max(0, TUNE('KRM', 86) - m.fit) * TUNE('KRS', 0.0015) + /* wer müde ist, reagiert später, das reißt in der Schlussphase Lücken */ (100 - (m.fam || 70)) * 0.005 + (100 - a[AI.ent]) * 0.006 + (100 - a[AI.tak]) * 0.003 + (100 - a[AI.ant]) * 0.002 + rnd() * 0.25; }
// Vorne binden: im geordneten Ballbesitz stehen Spitze und Flügel an der Abseitslinie, der Zehner zwischen den Linien – auch wenn der Ball noch in der eigenen Hälfte ist.
// Vorbild: PSG-Taktikkamera (Lens 0:2 PSG, 1. HZ): Ball bei v 29–46 → 6–8 Mitspieler vor dem Ball, 3–6 davon mehr als 20 m davor
function pinFront(M, A, car) {
  const S = M.S, side = A.side; if (!TUNE('PIN', 1) || S.counter > M.clock || !car) return;
  const [cu, cv] = toT(side, car.x, car.y); if (cv < 14 || cv > 66) return;
  const on = clamp((M.clock - (S.posAt || 0) - 2) / 4, 0, 1) * clamp((66 - cv) / 10, 0, 1); if (on <= 0) return;
  const lim = Math.max(offsideV(M, side), cv) - 1.3; let near = 0;
  const F = onS(A).filter(m => m !== car && ['ST', 'LA', 'RA', 'ZOM', 'LM', 'RM', 'ZM'].includes(m.pos) && m.bx != null && !(m.run && m.run.until > M.clock) && !(m.rot && m.rot.until > M.clock));
  const back = m => (m.role === 'f9' || m.role === 'hsp' ? 9 : m.pos === 'ST' ? 1 : m.pos === 'LA' || m.pos === 'RA' ? 3 : m.pos === 'ZOM' ? 9 : m.pos === 'ZM' ? 14 : 7);
  F.sort((a, b) => Math.hypot(a.x - car.x, a.y - car.y) - Math.hypot(b.x - car.x, b.y - car.y));
  let nzm = 0; for (const m of F) { const jk = m.job && m.job.k; if (m.pos === 'ZM' && (m.duty === 'def' || jk === 'rest' || jk === 'sicher' || nzm++ >= 1)) continue;
    if ((jk === 'kurz' || jk === 'sicher') && near < 1) { near++; continue; } /* einer darf immer kurz kommen */
    const [u, v] = toT(side, m.bx, m.by); const want = Math.min(lim - back(m), cv + TUNE('PINR', 38)); if (v >= want) continue;
    const [X, Y] = frT(side, u, v + (want - v) * on * TUNE('PINK', 0.85)); m.bx = X; m.by = Y; }
}
function kiAttack(M, A, car) {
  const S = M.S; const side = A.side; const I = A.ins;
  const [cu, cv] = toT(side, car.x, car.y);
  const opp = onS(M.T[1 - side]); const offV = offsideV(M, side);
  const onLim = Math.max(offV, cv) - TUNE('OFL', 1.1); // nicht im Abseits stehen
  const mates = onS(A).filter(m => m !== car && m.pos !== 'TW' && !(m.rot && m.rot.until > M.clock && m.rot.pa === S.posAt));
  const sgn = cu < 34 ? -1 : 1; // Ballseite
  const oT = opp.filter(o => o.pos !== 'TW').map(o => { const [u, v] = toT(side, o.x, o.y); return { o, u, v }; });
  const freeAt = (u, v) => { const [X, Y] = frT(side, u, v); let d = 99; for (const o of opp) d = Math.min(d, Math.hypot(o.x - X, o.y - Y)); return d; };
  if ((I.stil === 'frei') && (!A._fg || M.clock > (A._fgT || 0))) { A._fgT = M.clock + 60; A._fg = onS(A).filter(m => ['ST', 'ZOM', 'LA', 'RA', 'ZM', 'LM', 'RM'].includes(m.pos)).sort((x, y) => (attr(y, 'ueb') + attr(y, 'kpa') + attr(y, 'bal')) - (attr(x, 'ueb') + attr(x, 'kpa') + attr(x, 'bal'))).slice(0, 2).map(m => m.id); }
  const stil = I.stil || 'position'; const tilt = stil === 'kippen' && cv > 30 ? 0.32 : 0; /* Spielanlage: zur Ballseite kippen = Überzahl am Ball, die ballferne Seite bleibt offen */
  const jobs = []; const J = (k, u, v, pri, fit, extra) => jobs.push(Object.assign({ k, u: clamp(tilt && k !== 'rest' && k !== 'box' && k !== 'rueck' && !(TUNE('TW8', 1) && (k === 'breite' || k === 'lane')) ? u + (cu - u) * tilt : u, 2, 66), v: clamp(v, 2, k === 'tiefe' ? Math.min(103, onLim + (extra && extra.run ? 7 : 0)) : Math.min(103, onLim)), pri, fit: fit || k }, extra || {}));
  // 1. Restverteidigung: jeder vorn gebliebene Gegner wird gesichert, dazu einer mehr als Absicherung
  const high = oT.filter(x => x.v < cv - 8 && x.v < TUNE('RMH', 68)).sort((a, b) => a.v - b.v);
  const behind = oT.filter(x => x.v > Math.min(cv - 3, 66)).length; const low = behind >= 7 && cv > 56; // Gegner im tiefen Block (fast alle im letzten Drittel): einschnüren
  A.low = low ? M.clock : A.low;
  const kAbs = restK(I); const fl = kAbs === 0 ? 1 : kAbs + 1 + (cv > 72 ? 0 : 1); let nRest = low ? clamp(high.length + kAbs, Math.max(1, kAbs + 1), 2 + kAbs) : clamp(Math.max(fl, high.length + kAbs), 1, Math.min(6, mates.length - 4 + (kAbs === 2 ? 1 : 0))); /* Absicherung: so viele hinten, wie der Gegner Angreifer vorne lässt (+0 / +1 / +2) */ if (TUNE('CR3', 1) && S.counter > M.clock && cv > 45) nRest = Math.max(nRest, 3); /* Konter: mindestens drei bleiben hinten */ /* im letzten Drittel rückt einer mehr mit auf (echte Teams: rund fünf hinter dem Ball, nicht sieben) */
  const oMin = oT.length ? Math.min(...oT.map(x => x.v)) : 50; /* der vorderste Gegner bestimmt, wie weit die Absicherung aufrücken darf */
  const restLine = low ? clamp(Math.min(cv - 15, oMin - 4), 52, 78) : clamp(15.5 + cv * 0.47 + (I.line - 50) * 0.1 + (cv > 60 ? (cv - 60) * 0.25 : 0), 6, Math.max(54, Math.min(66, oMin - 5))); /* Einschnüren: steht der Gegner tief, rückt die Absicherung bis weit in die gegnerische Hälfte nach – niemand wartet an der Mittellinie */ /* Restverteidigung rückt mit auf: gemessen an echten Spielen */
  const crossing = (cv > 70 && Math.abs(cu - 34) > 15) || (cv > 86 && Math.abs(cu - 34) > 9);
  if (crossing) { /* Strafraumbesetzung zuerst: wenn die Hereingabe droht, gehören drei Mann in den Strafraum und einer in den Rückraum – nicht in den Ring davor */
    const fl = I.flanke; const late = (I.flanke === 'frueh') ? -2 : 0; const byl = cv > 88;
    const hl = onLim < 95; /* steht die Abwehrkette noch hoch, verteilen sich die Angreifer über die Breite des Strafraums statt sich am Elfmeterpunkt zu stapeln */
    if (fl === 'flach' || byl) { J('box', 34 + sgn * (hl ? 9 : 3.5), 99.5, 93, 'box', { slot: 'np' }); J('box', 34 - sgn * (hl ? 10 : 4.5), byl ? 99 : 97.5, 92, 'box', { slot: 'fp' }); J('box', 34 - sgn * 1, 93 + late, 89, 'box', { slot: 'em' }); J('rueck', 34 + sgn * 3, 87, 85, 'rueck'); }
    else { J('box', 34 + sgn * (hl ? 9 : 4), 99 + late, 93, 'box', { slot: 'np' }); J('box', 34 - sgn * (hl ? 10 : 5), 98.5 + late, 92, 'box', { slot: 'fp' }); J('box', 34 - sgn * 1, 93 + late, 89, 'box', { slot: 'em' }); J('rueck', 34 + sgn * 2, 86, 85, 'rueck'); }
  }
  // Das Netz: Ring um den Strafraum für zweite Bälle und sofortiges Gegenpressing
  if (low && cv > 58) { const vR = clamp(cv - 7, 66, 80); if (crossing) { J('ring', 34 - sgn * 13, Math.min(vR, 82), 87, 'ring'); J('ring', 34 + sgn * 12, vR - 5, 86, 'ring'); } else { J('ring', 34 - 15, vR, 87, 'ring'); J('ring', 34 + 15, vR, 87, 'ring'); J('ring', 34, vR - 5, 86, 'ring'); J('ring', 34 - sgn * 22, vR - 10, 79, 'ring'); } }
  const crowd = opp.filter(o => Math.hypot(o.x - car.x, o.y - car.y) < 20).length; if (crowd >= 4 + (A.ins.geduld > 60 ? 0 : 1)) A.verlU = M.clock + 2.5;
  if (cv >= 38) { // Restverteidigung als Form: gestaffelt (nie auf einer Linie, nie als Klumpen), zur Ballseite verschoben
    const rc = clamp(34 + (cu - 34) * 0.25, 24, 44), rL = Math.max(6, restLine);
    const SH = { 1: [[0, 0]], 2: [[-10, 0], [10, 2.5]], 3: [[-12, 0], [12, 0], [0, 8]], 4: [[-14, 0], [14, 0], [-6, 9], [6, 9]], 5: [[-16, 0], [0, -2], [16, 0], [-7, 9], [7, 9]] };
    const gkH = onS(A).find(m => m.pos === 'TW'); const gkSpare = gkH && (gkH.role === 'atw' || (I.twh || 50) >= 70) && cv > 45 ? 1 : 0; // hoch stehender Torwart ist der freie Mann hinten
    const scr = kAbs === 2 ? clamp(cv - rL - 12, 0, 9) : 0; /* +2: die vorderen Absicherer stehen als Schirm kurz hinter dem Ball und fangen Konter früh ab */
    const nS = clamp(nRest - (nRest > 2 ? gkSpare : 0), 1, 5); const shp = gkSpare && nS <= 2 ? (nS === 1 ? [[sgn * 9, 0]] : [[-11, 0], [11, 0]]) : (SH[nS] || SH[3]); /* hoch stehender Torwart sichert die Mitte: die Absicherer stehen daneben in den Halbräumen, nicht direkt vor ihm */
    const sl = shp.map(([du, dv]) => ({ u: rc + du * (dv >= 8 && scr ? 0.7 : 1), v: rL + dv + (dv >= 8 ? scr : 0), mark: null, f: dv >= 8 ? 1 : 0 }));
    for (const h of high) { let bi = -1, bd = 99; sl.forEach((q, i) => { if (q.mark) return; const d = Math.hypot(q.u - h.u, q.v - h.v); if (d < bd) { bd = d; bi = i; } }); if (bi < 0 || bd > 22) continue; const q = sl[bi];
      const nu = q.u + clamp(h.u - q.u, -TUNE('RMU', 10), TUNE('RMU', 10)), nv = Math.min(q.v + clamp(h.v - 2.2 - q.v, -5, q.f ? TUNE('RMF', 11) : TUNE('RMV', 6)), h.v - 2.2);
      if (!sl.some((o, i) => i !== bi && Math.hypot(o.u - nu, o.v - nv) < 9)) { q.u = nu; q.v = nv; } q.mark = h.o; }
    sl.forEach((q, i) => J('rest', q.u, Math.max(4, q.v), 100 - i, 'rest', q.mark ? { mark: q.mark, front: q.f } : { front: q.f }));
  } else { let nr = 0; for (const h of high) { if (nr >= nRest - 1) break; J('rest', h.u + (34 - h.u) * 0.18, Math.max(4, Math.min(h.v - 2.2, restLine + 6)), 100 - nr, 'rest', { mark: h.o }); nr++; } }
  // 2. Absicherung hinter dem Ball / Anspielstation im Rückraum (wird bei geduldigem Spiel mitgenommen)
  const lastL = car.pos === 'TW' || (car.pos === 'IV' && cv < 50 && nearestOpp(M, side, car.x, car.y) > 7); /* Torwart oder unbedrängter Innenverteidiger am Ball: niemand bietet sich in deren Rücken an – das lädt nur das Pressing ein */
  { const gkS = onS(A).find(m => m.pos === 'TW' && m !== car); const gS = gkS ? toT(side, gkS.x, gkS.y) : null; /* steht der Torwart schon knapp hinter dem Ball, ist er selbst die Anspielstation nach hinten – keiner stellt sich direkt vor ihn */
    if (cv > 16 && !lastL && !(TUNE('NS2', 1) ? cv >= 30 && !(S.counter > M.clock) && (low || nRest >= (cv >= 75 ? 2 : 3)) : TUNE('NSI', 1) && cv >= 38 && cv < 75 && nRest >= 3 && !low)) { let su = cu - sgn * 8; /* im Mittelfeld sichern schon drei hinten ab – dann keine zusätzliche Rückpassstation, sondern einer mehr vor dem Ball */ if (gS && gS[1] > cv - 22) { if (gS[1] > cv - 15) su = null; else if (Math.abs(su - gS[0]) < 10) su = gS[0] + (su >= gS[0] ? 10 : -10); } if (su != null) J('sicher', su, cv - 10, 90); } }
  // 3. Kurze Anspielstationen in unterschiedlichen Winkeln
  const short = 1 - I.pass / 100; const nSup = car.pos === 'TW' ? 2 : (short > 0.7 && cv >= 50) || (cv < 38 && !(S.counter > M.clock)) ? 3 : short > 0.45 || cv < 50 ? 2 : 1; /* im Mittelfeld reichen zwei kurze Stationen – der Rest besetzt Flügel und Halbräume vor dem Ball */ // Kurzpassteams: immer ein Dreieck um den Ball
  { const pts = []; const D0 = 9 + (1 - short) * 6;
    for (const ang of (lastL ? [-0.5, 0.5, -1.1, 1.1] : [-0.5, 0.5, -1.1, 1.1, -1.7, 1.7])) { const dd = D0 + (Math.abs(ang) > 1.5 ? -1 : 2); const u = clamp(cu + Math.sin(ang) * dd, 2, 66), v = clamp(cv + Math.cos(ang) * dd, 2, onLim); const [X, Y] = frT(side, u, v); pts.push({ u, v, sc: passRisk(M, side, car.x, car.y, X, Y, 14) * 3 + Math.min(freeAt(u, v), 8) * 0.3 + (Math.cos(ang) > 0 ? 1.1 : 0) }); } /* lieber vor dem Ball anbieten als dahinter */
    pts.sort((a, b) => b.sc - a.sc); const used = [];
    for (const p of pts) { if (used.length >= nSup) break; if (used.some(q => Math.hypot(q.u - p.u, q.v - p.v) < 7)) continue; used.push(p); J('kurz', p.u, p.v, 88 - used.length * 6, 'kurz'); } }
  // 4. Tiefe: ein Spieler auf der letzten Linie (nicht im Abseits), bereit für den Lauf
  const bu = cv < 38 && !(S.counter > M.clock); /* Aufbau: das Feld groß machen – einer bindet die letzte Linie, die Flügel stehen hoch und breit, dazwischen entsteht der Raum */
  if (cv > 28 || bu) J('tiefe', 34 + sgn * 4 + (cu - 34) * 0.25, onLim - (cv > 28 ? TUNE('BUT2', 2.4) : TUNE('BUT', 4)), 86, 'tiefe');
  if (bu) { const vW = Math.min(onLim - TUNE('BUW', 4), cv + TUNE('BUWR', 38)); J('breite', 4, vW, 84, 'breiteH'); J('breite', 64, vW, 84, 'breiteH'); J('zwischen', 34 - sgn * 9, clamp(cv + 24, 30, onLim - 8), 76, 'zwischen'); }
  if (cv > 64 && !low) J('tiefe', 34 - sgn * 10, onLim - 3, 81, 'tiefe'); /* zweiter Mann auf der letzten Linie im ballfernen Halbraum: mehr Präsenz vor dem Ball */
  // 5. Strafraumbesetzung, sobald eine Flanke droht – je nach Flankenart
  const wide = Math.abs(cu - 34) > 13;
  // 6. Breite auf der ballfernen Seite (Verlagerung) und ballnah, wenn der Ball zentral ist
  const hiW = cv > 50 && !(S.counter > M.clock) ? Math.min(onLim - 1.2, Math.max(cv + 6, onLim - 7)) : null; /* Flügel als Köder: ganz außen auf Höhe der gegnerischen Kette */
  if (!(tilt && cv > 38) || I.width >= 75 || TUNE('TW8', 1)) J('breite', TUNE('WSC', 1) ? 34 + (sgn < 0 ? 30 : -30) * (0.62 + 0.38 * I.width / 100) : sgn < 0 ? 64 : 4, hiW != null && !crossing ? Math.max(hiW, cv < 60 ? cv + 12 : 0) : Math.max(cv - (crossing ? -4 : cv < 60 ? -12 : 3), 26), (tilt && cv > 38 && TUNE('TW8', 1) && !(A.verlU > M.clock)) ? TUNE('TWP', 89) : crossing ? 74 : A.verlU > M.clock || low ? 91 : cv > 28 ? 89 : 82, 'breite'); /* auch beim Kippen bleibt einer auf dem ballfernen Flügel – sonst gibt es keine Verlagerung */ /* im letzten Drittel werden beide Flügel besetzt: fünf Korridore, das Feld bleibt breit */
  if (tilt && cv > 38) J('kurz', cu - sgn * 7, cv + 6, 85, 'kurz'); /* ein Mann mehr in Ballnähe statt auf dem ballfernen Flügel */
  if (stil === 'frei' && cv > 30 && !(S.counter > M.clock)) { /* feste Zonen plus Freigeister: zwei Kreative dürfen überall hin – einer bietet sich am Ball an, einer sucht den Raum vor der Abwehr */
    J('frei', clamp(cu + (34 - cu) * 0.35, 8, 60), Math.min(onLim - 2, cv + 8), 92, 'frei', { fg: 0 }); J('frei', 34 - sgn * 6, Math.min(onLim - 3, Math.max(cv + 15, cv > 52 ? 80 : 0)), 91, 'frei', { fg: 1 }); }
  if (!wide && cv > 28) J('breite', sgn < 0 ? 4 : 64, hiW != null ? hiW : Math.max(cv + 5, cv < 52 ? Math.max(cv + 16, Math.min(onLim - TUNE('MW', 99), cv + 40)) : 0), !tilt ? 87 : TUNE('TW8', 1) ? TUNE('TWN', 88) : 74, 'breite'); /* auch im Aufbau aus der eigenen Hälfte: beide Flügel besetzt und hoch – das Feld groß machen */
  // Zweiter Achter: Lauf in den ballfernen Halbraum, während der andere kurz kommt
  if (cv > 38 && cv < 85) J('tiefe2', 34 - sgn * 11, Math.min(onLim - 2.5, cv + 22), cv < 72 ? TUNE('T2P', 86) : 78, 'zwischen'); /* zweiter Läufer vor den Ball: im Mittelfeld vor der Rückpassstation */
  // 7. Zwischen den Linien im ballnahen Halbraum
  if (cv > 30 && cv < 84) { const mids = oT.map(x => x.v).sort((a, b) => a - b); const ml = mids.length > 6 ? mids[Math.floor(mids.length / 2)] : cv + 10; const vB = clamp((ml + offV) / 2, cv + 6, onLim - 1.5);
    for (const [uB0, pri] of [[cu < 34 ? 21 : 47, 87], [cu < 34 ? 46 : 22, 80]]) { let bu2 = uB0, bv2 = vB, bf = -1; for (const du of [0, -3, 3]) for (const dv of [0, -3, 3]) { const f = freeAt(uB0 + du, clamp(vB + dv, cv + 4, onLim - 1.5)); if (f > bf) { bf = f; bu2 = uB0 + du; bv2 = clamp(vB + dv, cv + 4, onLim - 1.5); } } J('zwischen', bu2, bv2, pri, 'zwischen'); } } /* Halbräume zwischen den Linien besetzen: der Achter/Zehner in der Lücke hinter dem gegnerischen Mittelfeld, auf beiden Seiten – dort entsteht das Spiel nach vorn */
  if (kAbs === 0 && cv > 45 && !(S.counter > M.clock)) { /* 1 gegen 1: wer nicht absichern muss, geht mit nach vorne */
    J('tiefe', 34 + sgn * 13, onLim - 2.6, 84, 'tiefe');
    if (cv > 62) J('rueck', 34 - sgn * 5, clamp(cv - 3, 72, 85), 83, 'rueck');
    if (crossing) J('box', 34 - sgn * 3, 101, 88, 'box', { slot: 'kp' }); }
  if (TUNE('ZST', 1) && car.pos === 'IV' && cv > 28 && cv < 66 && !(S.counter > M.clock)) J('rest', clamp(cu + (34 - cu) * 0.3, 14, 54), clamp(cv - 14, 16, 42), 99, 'rest', { bus: 1 }); /* Innenverteidiger dribbelt an: der Sechser kippt auf seinen Platz */
  const gkB = car.pos === 'TW' && TUNE('BUTW', 1); let busVmax = 0; /* Torwart hat den Ball (Abstoß, nach Rückpass, nach Fang): genau dann entsteht die Aufbaustruktur – vorher fehlte sie, alle zogen sich zum Strafraum zusammen */
  if (TUNE('BUS', 1) && cv < TUNE('BUV', 35) && !(S.counter > M.clock) && (car.pos !== 'TW' || gkB)) { /* Aufbaustruktur: wechselnde Formen (2-3, 3-2, 3-1, 2-2, 4-1, 2-1-2) – gebildet von den Nächsten, egal welche Position. Alle anderen besetzen vorne die Korridore */
    if (A.buH !== M.half + ':' + Math.floor(M.clock / 900)) { A.buH = M.half + ':' + Math.floor(M.clock / 900); const W = { '2-3': 1 + (I.pass < 45 ? 1.5 : 0), '3-2': 1 + restK(I) * 0.6 + (I.pass < 50 ? 0.8 : 0), '3-1': 0.8 + (stil === 'kippen' ? 1.5 : 0) + restK(I) * 0.4, '2-2': 0.8 + (stil === 'kippen' || stil === 'frei' ? 1 : 0), '4-1': 0.4 + (I.aufbau === 'lang' ? 1.5 : 0) + restK(I) * 0.5, '2-1-2': 0.6 + (I.pass > 60 ? 1 : 0) }; { const gkA = onS(A).find(m => m.pos === 'TW'); const tw = (I.twh || 50) < 45 ? 0 : ((gkA && gkA.role === 'atw') ? 1.2 : 0) + (I.twLock === 'an' ? 0.8 : 0) + ((I.twh || 50) >= 65 ? 0.9 : 0) + (stil === 'kippen' ? 0.4 : 0) + (gkA ? (attr(gkA, 'spa') - 60) / 40 : 0); A.buTWok = tw > 0.6; if (tw > 0) { W['3-2T'] = tw; W['3-1T'] = tw * 0.8; W['3-3T'] = tw * 0.5; } } /* Torwart als Teil der Aufbaulinie – nur bei Trainern, die das wollen, und mit spielstarkem Keeper */ let tot = 0; for (const k in W) tot += W[k]; let r = rnd() * tot; A.buS = '2-3'; for (const k in W) { r -= W[k]; if (r <= 0) { A.buS = k; break; } } A.buB = A.buS; }
    if (TUNE('P1R', 1) && (!I.bus || I.bus === 'auto') && A.buB) { /* +1-Regel: erste Aufbaulinie = Zahl der Anläufer + 1 (mit 4,5 s Sperre gegen Flattern) */
      let np = 0; for (const o of onS(M.T[1 - side])) if (o.pos !== 'TW' && toT(side, o.x, o.y)[1] < 42) np++; const want = clamp(np + 1, 2, 4); const fam = k => +k[0];
      if (!(A.p1T > M.clock - 4.5)) { const cur = fam(A.buS); if (cur !== want) { A.buS = fam(A.buB) === want ? A.buB : want === 2 ? '2-3' : want === 3 ? (A.buTWok ? '3-2T' : '3-2') : (A.buTWok ? '3-2T' : '4-2'); A.p1T = M.clock; A.p1N = np; } } }
    if (I.bus && I.bus !== 'auto') A.buS = I.bus; /* als Trainer fest eingestellt */
    const tw = /T$/.test(A.buS); const SHP = { '3-2T': [[13, 55], [25, 43]], '3-1T': [[13, 55], [34]], '3-3T': [[13, 55], [16, 34, 52]], '2-3': [[20, 48], [16, 34, 52]], '3-2': [[12, 34, 56], [25, 43]], '3-1': [[12, 34, 56], [34]], '2-2': [[20, 48], [26, 42]], '4-1': [[6, 24, 44, 62], [34]], '4-2': [[6, 24, 44, 62], [26, 42]], '2-1-2': [[20, 48], [34], [22, 46]] }[A.buS];
    const v1 = clamp(Math.min(cv, 30) - 1, gkB ? 10 : 5, 30); const rows = SHP.map((r, i) => r.map(u => [u, v1 + i * 10])); const all = [].concat(...rows); let ci = -1, cd = 99; all.forEach(([u, v], i) => { const d = Math.hypot(u - cu, v - cv); if (d < cd) { cd = d; ci = i; } }); /* der Ballführende ist schon eine Station der Struktur */
    if (tw) { const gkv = clamp(v1 - 4, 6, 16), [X, Y] = frT(side, 34 + (cu - 34) * (TUNE('GKSUP', 1) ? 0.3 : 0.1), gkv); A.buTW = [X, Y]; A.buTWT = M.clock; } /* der Torwart ist die mittlere Station der hinteren Linie */
    busVmax = v1 + (SHP.length - 1) * 10 + 4;
    if (TUNE('BUF', 1)) { let np2 = 0, nNear = 0; for (const o of onS(M.T[1 - side])) { if (o.pos === 'TW') continue; const [ou, ov] = toT(side, o.x, o.y); if (ov < v1 + 14) np2++; if (Math.hypot(ou - cu, ov - cv) < 9) nNear++; } const first = SHP[0].length + (tw ? 1 : 0); if (np2 >= first + 1 || nNear >= 2) { const sgD = cu < 34 ? 1 : -1; J('kurz', clamp(cu + sgD * 11, 8, 60), Math.min(v1 + 13 + (nNear >= 2 ? -3 : 0), onLim - 3), 96.5, 'kurz', { bus: 2, drop: 1 }); if (np2 >= first + 3) J('kurz', clamp(cu - sgD * 14, 8, 60), Math.min(v1 + 16, onLim - 3), 96, 'kurz', { bus: 2, drop: 1 }); } } /* Gegner presst hoch (mehr Anläufer als Spieler in der ersten Linie) oder doppelt den Ballführenden: einer von vorn kommt entgegen und bietet sich zwischen den Linien an – die Struktur wird fluide */
    all.forEach(([u, v], i) => { if (i === ci && cd < 14 && !gkB) return; /* hat der Torwart den Ball, gehört er nicht zur Struktur (außer T-Varianten) – keine Station auslassen */ J(v === v1 ? 'rest' : 'kurz', clamp(u + (cu - 34) * 0.15, 4, 64), Math.min(v, onLim - 3), 97 - i * 0.3, v === v1 ? 'rest' : 'kurz', { bus: v === v1 ? 1 : 2 }); }); }
  { const cvL = gkB ? Math.max(cv, 24) : cv; /* beim Torwart: vorne trotzdem die Korridore besetzen (Breite und Tiefe), nicht alle hinten */ if (TUNE('LANE', 1) && (cvL > 18 || gkB) && cvL < 90 && !(S.counter > M.clock)) { /* fünf Korridore vorne besetzt – egal mit welcher Struktur und welchem Spieler: Flügel, Halbräume, Mitte. So gibt es immer eine Verlagerung und immer eine Anspielstation zwischen den Linien */
    const LN = [[0, 13.6, 5], [13.6, 27.2, 20.4], [27.2, 40.8, 34], [40.8, 54.4, 47.6], [54.4, 68, 63]]; const front = jobs.filter(j => !['rest', 'sicher', 'ring', 'rueck'].includes(j.k) && j.v >= cvL + 3);
    LN.forEach(([a0, a1, uc], i) => { if (front.some(j => j.u >= a0 && j.u < a1)) return; const wideL = i === 0 || i === 4, far = (i < 2) !== (cu < 34); const v = wideL ? Math.min(onLim - 1.5, Math.max(cvL + 10, onLim - 8)) : i === 2 ? Math.min(onLim - 1.5, cvL + 16) : Math.min(onLim - 2, cvL + 13); if (v < cvL + 3) return; { const kk = wideL ? 'breite' : i === 2 ? 'tiefe' : 'zwischen'; J(kk, TUNE('WSC', 1) ? 34 + (uc - 34) * (0.62 + 0.38 * I.width / 100) : uc, v, wideL && far ? TUNE('LNF', 90) : TUNE('LNP', 88.5), kk, { lane: 1 }); } }); } }
  if (busVmax && TUNE('BUX', 1)) for (let q = jobs.length - 1; q >= 0; q--) { const j = jobs[q]; if (!j.bus && (j.k === 'kurz' || j.k === 'sicher' || j.k === 'rest') && j.v < busVmax) jobs.splice(q, 1); } /* die Aufbaustruktur ist die Ordnung hinten: keine zusätzlichen Kurz-/Sicherungsstationen dazwischen, sonst wird aus einem 2-3 ein 4-3 */
  jobs.sort((a, b) => b.pri - a.pri);
  if (cv > 50) { /* Raumaufteilung: auch bei Positionsfreiheit klumpt niemand am Ball – zu enge Ziele werden in den freien Korridor geschoben */
    const placed = [[cu, cv, 'ball']];
    for (const j of jobs) { if (j.k === 'rest' || j.k === 'box') { placed.push([j.u, j.v, j.k]); continue; }
      for (let it = 0; it < 3; it++) { let near = null, nd = 99; for (const q of placed) { const d = Math.hypot(q[0] - j.u, q[1] - j.v); const lim = q[2] === 'ball' ? 6.5 : 7; if (d < lim && d < nd) { nd = d; near = q; } } if (!near) break;
        const dir = j.u === near[0] ? (j.u < 34 ? 1 : -1) : Math.sign(j.u - near[0]); const lim = near[2] === 'ball' ? 6.5 : 7; j.u = clamp(j.u + dir * (lim - nd + 1.5), 3, 65); }
      placed.push([j.u, j.v, j.k]); } }
  // Verteilung: jede Aufgabe an den Spieler mit den geringsten Kosten (Weg, Eignung, bisherige Aufgabe)
  const free = new Set(mates.filter(m => !(m.run && m.run.until > M.clock)));
  const asg = new Map();
  const fitMul = clamp(1.15 - (((I.rot || 0) + (I.frei || 0)) / 200) * 0.5, 0.7, 1.15); /* Raumbelegung: bei hoher Rotation besetzt jeder jeden Raum (IV auf dem Flügel, AV auf der 6) – positionstreu bleiben die Spezialisten auf ihren Plätzen */
  const base = m => toT(side, m.bx != null ? m.bx : m.x, m.by != null ? m.by : m.y);
  for (const j of jobs) {
    let best = null, bc = j.lane || j.bus ? 40 : 9.5;
    for (const m of free) {
      const [mu, mv] = toT(side, m.x, m.y); const [gu] = base(m);
      let c = Math.hypot(mu - j.u, mv - j.v) / 7 + ((KI_FIT[j.fit] || {})[m.pos] != null ? KI_FIT[j.fit][m.pos] : 3) * (j.k === 'rest' ? Math.max(0.85, fitMul) : fitMul);
      if (j.k === 'breite' || j.k === 'rest') c += Math.abs(gu - j.u) / 14; // Seite der Grundposition
      if (j.k === 'breite' && TUNE('FLR', 1) && (m.pos === 'LA' || m.pos === 'RA' || m.pos === 'LM' || m.pos === 'RM')) c += (m.role === 'ifl' || m.role === 'ist' || m.role === 'rd') ? 3 : (m.role === 'fl' || m.role === 'fsp' || m.role === 'dfl') ? -1 : 0; /* die Breite gibt der klassische Flügel – der inverse überlässt sie dem Außenverteidiger */
      if (j.k === 'frei') c = (A._fg && A._fg[j.fg] === m.id) ? 0 : 99;
      if (j.lane) c = Math.hypot(mu - j.u, mv - j.v) / 7 + (m.job && m.job.au != null && Math.hypot(m.job.au - j.u, m.job.av - j.v) < 6 ? -1 : 0); if (j.lane && (m.pos === 'LV' || m.pos === 'RV')) { const wl = j.u < 13.6 || j.u >= 54.4, av = I.avStil || 'auto'; if (av === 'breit') c += wl ? -2 : 1; else if (av === 'ein') c += wl ? 4 : -1.5; } /* Außenverteidiger: breit an der Linie oder einrücken – je nach Trainer */ if (TUNE('AVR', 1) && (m.pos === 'LV' || m.pos === 'RV')) { const avW = m.role === 'fv' || m.role === 'kav' ? 1 : m.role === 'iav' ? -1 : 0; if (j.lane) { const wl = j.u < 13.6 || j.u >= 54.4; c += avW * (wl ? -1.2 : 1); if (m.role === 'kfav' && j.v > cv + 4) c += 2.5; } if (j.k === 'breite') c += avW > 0 ? -1.5 : avW < 0 ? 3 : m.role === 'kfav' ? 3 : 0; if (j.k === 'rest') c += m.role === 'kfav' ? -1.5 : avW > 0 ? 1.2 : 0; } /* Rollen der Außenverteidiger: Flügelverteidiger geben die Breite und gehen mit nach vorn, der inverse rückt ein, der kompromisslose bleibt hinten */
      if (j.lane && TUNE('FLR', 1) && (m.pos === 'LA' || m.pos === 'RA' || m.pos === 'LM' || m.pos === 'RM')) { const wl = j.u < 13.6 || j.u >= 54.4, inn = m.role === 'ifl' || m.role === 'ist' || m.role === 'rd', wide = m.role === 'fl' || m.role === 'fsp' || m.role === 'dfl'; c += wl ? (inn ? 2.2 : wide ? -0.8 : 0) : (inn ? -0.9 : wide ? 0.9 : 0); } /* Flügel-Rollen: inverse Flügel/Inside Forward/Raumdeuter ziehen in den Halbraum, klassische Flügelspieler bleiben an der Linie */
      if (j.bus) c = Math.hypot(mu - j.u, mv - j.v) / 7 + (['ST', 'LA', 'RA', 'LM', 'RM', 'ZOM'].includes(m.pos) ? 4 : j.bus === 1 ? (['IV', 'LV', 'RV', 'ZDM'].includes(m.pos) ? 0 : 1.5) : (['ZDM', 'ZM'].includes(m.pos) ? 0 : 1)) + (m.job && m.job.au != null && Math.hypot(m.job.au - j.u, m.job.av - j.v) < 6 ? -1 : 0); /* die Aufbaustruktur bilden bevorzugt Verteidiger und Sechser – die Offensiven bleiben vorne */ /* Korridor/Aufbaustruktur: wer am nächsten ist, egal welche Position */
      if (j.drop) c = Math.hypot(mu - j.u, mv - j.v) / 7 + (['ZM', 'ZOM', 'LM', 'RM'].includes(m.pos) ? 0 : ['ST', 'LA', 'RA'].includes(m.pos) ? 0.6 : 3); /* zum Entgegenkommen: einer der vorderen fünf (Achter, Zehner, Flügel, Spitze) */
      if (bu && j.k === 'kurz' && m.pos === 'IV') c += 6; /* die Innenverteidiger halten im Aufbau ihre Breite */
      if (j.k === 'rest') { const six = m.pos === 'ZDM' || m.role === 'reg' || m.role === 'tsp'; c += six ? (j.front ? -1.2 : 2.2) : m.pos === 'IV' ? (j.front ? 0.9 : -0.6) : 0; } // der Sechser sichert vor den Innenverteidigern, nicht dahinter
      if (j.k === 'box' && j.slot !== 'em') c -= (attr(m, 'kop') - 60) / 40 * (I.flanke === 'flach' ? 0 : 1);
      if ((j.k === 'kurz' || j.k === 'sicher') && m.duty === 'off' && (m.pos === 'ZM' || m.pos === 'ZOM') && cv > 50) c += 1.2; // Halbraum-Achter bleiben vorn
      if (j.k === 'rest' || j.k === 'sicher') c += m.duty === 'off' ? 1.2 : m.duty === 'def' ? -0.8 : 0; else if (j.k === 'box' || j.k === 'tiefe') c += m.duty === 'def' ? 1.5 : m.duty === 'off' ? -0.5 : 0;
      if (m.job && m.job.k === j.k && (m.job.t > M.clock - 6 || TUNE('STK', 0))) c -= 1.4 + TUNE('STK', 0) * (m.job.au != null && Math.hypot(m.job.au - j.u, m.job.av - j.v) < 10 ? 1 : 0.5); // bei der Aufgabe bleiben
      if (j.mark && m.job && m.job.mark === j.mark) c -= 1;
      if (m.fit < 40 && (j.k === 'tiefe' || j.k === 'box')) c += 1.5;
      { const R = PROLES[m.role] || {}; const mid = m.pos === 'ZM' || m.pos === 'ZOM' || m.pos === 'ZDM'; const pmk = mid && R.cr >= 0.6, runR = mid && R.sh >= 0.45 && R.cr < 0.6; // Spielmacher kommen kurz, Läufer gehen in die Tiefe
        if (j.k === 'kurz' || j.k === 'sicher') c += pmk ? -1 : runR ? 0.6 : 0; else if (j.k === 'zwischen' || j.k === 'tiefe2' || j.k === 'tiefe') c += runR ? -(TUNE('RRK', 1) ? 1.4 : 0.9) : pmk ? 0.7 : 0; else if (j.k === 'box' && TUNE('RRK', 1) && cv > 60) c += runR ? -0.8 : pmk ? 0.5 : 0; } /* Läufer-Rollen (Mezzala, Box-to-Box, Schattenstürmer) gehen deutlich öfter in die Tiefe und in den Strafraum */
      if (TUNE('DMR', 1) && m.pos === 'ZDM' && !j.bus && !j.drop) { const D = DM_ROLLE[m.role]; if (D) c += TUNE('DMR', 1) * (j.k === 'rest' ? D[0] : j.k === 'kurz' || j.k === 'sicher' ? D[1] : j.k === 'zwischen' || j.k === 'tiefe' || j.k === 'tiefe2' || j.k === 'box' || j.k === 'breite' || j.lane ? D[2] : 0); } /* Sechser-Rollen: Abräumer und Abkippender bleiben hinter dem Ball, Spielmacher fordern ihn, der Segundo Volante stößt vor */
      if (TUNE('OMR', 1) && m.pos === 'ZOM') { const k = TUNE('OMRK', 3), r = m.role, dp = r === 'sst' ? 1 : r === 'eng' ? -1 : 0; if (dp && (j.k === 'tiefe' || j.k === 'box' || j.k === 'tiefe2')) c -= k * 0.5 * dp; else if (dp && (j.k === 'kurz' || j.k === 'sicher' || j.drop)) c += k * 0.45 * dp; } /* Zehner-Rollen: der Schattenstürmer stößt in die Spitze, der Enganche bleibt als Anspielstation davor */
      if (TUNE('STR', 1) && m.pos === 'ST') { const sk = TUNE('STRK', 3); const dr = m.role === 'f9' || m.role === 'hsp', pk = m.role === 'ms' || m.role === 'kn' || m.role === 'zsp'; if (j.drop) c += sk * (dr ? -1 : pk ? 0.8 : 0); else if (j.k === 'kurz' || j.k === 'zwischen' || j.k === 'sicher') c += sk * (dr ? -1.3 : pk ? 0.8 : 0); else if (j.k === 'tiefe' || j.k === 'box' || j.k === 'tiefe2') c += sk * (dr ? 1.1 : pk ? -0.6 : 0); } /* Stürmer-Rollen: Falsche Neun und Hängende Spitze lassen sich fallen, Mittelstürmer/Knipser/Zielspieler bleiben vorn an der Kette */
      if (c < bc) { bc = c; best = m; }
    }
    if (best) { free.delete(best); asg.set(best, j); }
  }
  if (TUNE('LANE', 1) && cv > 18 && cv < 90 && !(S.counter > M.clock)) { /* Kontrolle nach der Verteilung: ist ein Korridor vorne leer, geht ein verzichtbarer Spieler hinein – egal wer */
    const LB = [0, 13.6, 27.2, 40.8, 54.4, 68], laneOf = u => Math.min(4, Math.max(0, Math.floor(u / 13.6))), isFront = j => j && !['rest', 'sicher', 'ring', 'rueck', 'staff'].includes(j.k) && !(j.bus) && j.v >= cv + 3;
    const cov = [0, 0, 0, 0, 0]; for (const [m, j] of asg) if (isFront(j)) cov[laneOf(j.u)]++;
    const order = [0, 1, 2, 3, 4].sort((a, b) => { const far = i => (i <= 1) !== (cu < 34) ? 0 : 1; return (a === 0 || a === 4 ? 0 : 1) - (b === 0 || b === 4 ? 0 : 1) || far(a) - far(b); }); /* zuerst die Flügel, ballfern zuerst (Verlagerung) */
    for (const i of order) { if (cov[i]) continue; const uc = (LB[i] + LB[i + 1]) / 2 + (i === 0 ? -2 : i === 4 ? 2 : 0), wideL = i === 0 || i === 4; const v = wideL ? Math.min(onLim - 1.5, Math.max(cv + 10, onLim - 8)) : i === 2 ? Math.min(onLim - 1.5, cv + 16) : Math.min(onLim - 2, cv + 13); if (v < cv + 3) continue;
      let best = null, bc = 99; for (const m of mates) { if (m.run && m.run.until > M.clock) continue; const j = asg.get(m); if (j && (j.k === 'rest' || j.bus === 1 || j.mark || j.k === 'box')) continue; if (j && isFront(j) && cov[laneOf(j.u)] <= 1) continue; const [mu, mv] = toT(side, m.x, m.y); const c = Math.hypot(mu - uc, mv - v) / 7 + (j ? (j.k === 'kurz' ? 0.5 : j.k === 'sicher' ? 0.8 : 0) : -1) + (m.pos === 'ZDM' && DM_ROLLE[m.role] ? Math.max(0, DM_ROLLE[m.role][2]) * 1.5 * TUNE('DMR', 1) : 0) + ((m.pos === 'LV' || m.pos === 'RV') ? ((I.avStil || 'auto') === 'breit' ? (wideL ? -2 : 1) : (I.avStil || 'auto') === 'ein' ? (wideL ? 4 : -1.5) : 0) : 0); if (c < bc) { bc = c; best = m; } }
      if (best) { const oj = asg.get(best); if (oj && isFront(oj)) cov[laneOf(oj.u)]--; const kk = wideL ? 'breite' : i === 2 ? 'tiefe' : 'zwischen'; asg.set(best, { k: kk, u: uc, v, pri: 89, fit: kk, lane: 1 }); free.delete(best); cov[i]++; } } }
  // Übernehmen – mit eigener Reaktionszeit, gelegentlich mit Fehleinschätzung; jeder sucht sich nahe seiner Aufgabe den besten Platz
  const chosen = [];
  const order = mates.slice().sort((a, b) => ((asg.get(b) || {}).pri || 0) - ((asg.get(a) || {}).pri || 0));
  for (const m of order) {
    if (m.run && m.run.until > M.clock) continue;
    const j = asg.get(m);
    if (M.clock >= (m.kiNext || 0) || !m.job) {
      m.kiNext = M.clock + kiReact(m, M);
      const err = rnd() < (0.02 + (100 - (m.ae || m.p.a)[AI.ent]) * 0.0012 + (100 - (m.fam || 70)) * 0.001) * TUNE('ERRK', 1);
      if (j && !err) { const sp = kiSpot(M, side, car, m, j, chosen, onLim, freeAt); if (TUNE('OMR', 1) && m.pos === 'ZOM' && cv > 40 && (j.k === 'zwischen' || j.k === 'kurz' || j.k === 'sicher') && (m.role === 'sst' || m.role === 'eng')) sp[1] = m.role === 'sst' ? Math.min(onLim, sp[1] + 7) : Math.max(cv - 4, sp[1] - 4); /* Schattenstürmer sucht die Linie, Enganche bleibt etwas tiefer anspielbar */ m.job = { k: j.k, u: sp[0], v: sp[1], au: j.u, av: j.v, mark: j.mark || null, lane: j.lane || 0, t: m.job && m.job.k === j.k ? m.job.t : M.clock }; }
      else if (j && err) m.job = { k: j.k, u: j.u + (rnd() - 0.5) * 12, v: j.v - rnd() * 8, mark: null, t: M.clock };
      else m.job = { k: 'staff', t: M.clock };
    } else if (j && m.job.k === j.k) { const du = j.u - (m.job.au != null ? m.job.au : j.u), dv = j.v - (m.job.av != null ? m.job.av : j.v); m.job.u += du * 0.5; m.job.v += dv * 0.5; m.job.au = j.u; m.job.av = j.v; } // Aufgabe bleibt, Ziel wandert mit dem Ball
    if (m.job && m.job.k !== 'staff') chosen.push([m.job.u, m.job.v]);
    if (m.job.k !== 'staff') { const [X, Y] = frT(side, m.job.u, Math.min(m.job.v, onLim + (m.job.k === 'tiefe' ? 0.5 : 0))); m.bx = X; m.by = Y; m.frK = m.job.k; m.fr = null; }
  }
  // Raumplan (Positionsspiel): Wer keine feste Aufgabe hat, besetzt den wertvollsten freien Raum – Korridore füllen, Abstände halten, Linien staffeln
  const tgt = m => toT(side, m.bx != null ? m.bx : m.x, m.by != null ? m.by : m.y);
  const plan = [[cu, cv]]; for (const m of mates) if (m.job && m.job.k !== 'staff') plan.push([m.job.u, m.job.v]); else if (m.run && m.run.until > M.clock) { const [ru, rv] = toT(side, m.run.x, m.run.y); plan.push([ru, rv]); }
  for (const m of onS(A)) if (m !== car && !mates.includes(m) && m.pos !== 'TW' || (m.pos === 'TW' && m !== car && toT(side, m.x, m.y)[1] > 12)) plan.push(tgt(m)); // Rotierende und mitspielender Torwart zählen mit
  const fr = (I.frei || 0) / 100; const vLo = Math.max(restLine + 5, cv - 24), vHi = onLim - 0.8;
  const staff = mates.filter(m => m.job && m.job.k === 'staff' && !(m.run && m.run.until > M.clock)).sort((a, b) => ((b.ae || b.p.a)[AI.ent] + (b.ae || b.p.a)[AI.ant]) - ((a.ae || a.p.a)[AI.ent] + (a.ae || a.p.a)[AI.ant]));
  A.rp = []; // für die Anzeige
  for (const m of staff) {
    const [gu, gv] = tgt(m); const [mu, mv] = toT(side, m.x, m.y); const iq = ((m.ae || m.p.a)[AI.ent] + (m.ae || m.p.a)[AI.ant] + (m.ae || m.p.a)[AI.ueb]) / 3; const deep = m.pos === 'IV' || m.pos === 'TW';
    if (bu && m.pos === 'IV') { plan.push([gu, gv]); continue; } /* Aufbau: Innenverteidiger bleiben auf ihrer Aufbauposition (aufgefächert neben dem Torwart) */
    const score = (u, v) => { let sc = 0, md = 99, nL = 0, nH = 0, lastL = false;
      for (const c of plan) { const d = Math.hypot(c[0] - u, c[1] - v); md = Math.min(md, d); if (laneOf(c[0]) === laneOf(u) && Math.abs(c[1] - v) < 14) nL++; if (Math.abs(c[1] - v) < 3.5) nH++; if (laneOf(c[0]) === laneOf(u) && c[1] > vHi - 7) lastL = true; }
      sc -= md < 10 ? (10 - md) * 0.45 : 0; sc += Math.min(md, 16) * 0.05; sc -= (nL >= 2 ? 1.6 : nL * 0.3) + (nH >= 3 ? 1.2 : 0);
      const [X, Y] = frT(side, u, v); sc += passRisk(M, side, car.x, car.y, X, Y, 14) * 1.6 + zVm(u, v) * 9 + Math.min(freeAt(u, v), 8) * 0.18;
      if (cv > 55 && v > vHi - 4 && !lastL) sc += 1.1; // letzte Linie: alle fünf Korridore besetzen und die Kette auseinanderziehen
      if (low && v > vHi - 4 && laneOf(u) !== 2) sc += 0.4;
      if (m.duty === 'off' && (m.pos === 'ZM' || m.pos === 'ZOM') && cv > 45 && v > vHi - 6 && (laneOf(u) === 1 || laneOf(u) === 3)) sc += 1.4; // Halbraum-Achter: besetzen die letzte Linie im Halbraum (2-3-5)
      const dg = Math.hypot(u - gu, v - gv), dm = Math.hypot(u - mu, v - mv); sc -= dg / 12 * (1.1 - fr) + dm / 30; // ohne Freiheit nahe der Grundposition
      if (deep && fr < 0.8 && v > cv + 5) sc -= (v - cv) * 0.04 * (1 - fr); // Verteidiger bleiben eher hinter dem Ball (außer bei voller Freiheit)
      return sc + (rnd() - 0.5) * (100 - iq) / 60; };
    if (!m.rsp || M.clock >= (m.rpNext || 0)) {
      m.rpNext = M.clock + kiReact(m, M) * 1.3; let best = m.rsp && m.rsp.pa === S.posAt ? [m.rsp[0], m.rsp[1]] : [gu, Math.min(gv, vHi)], bs = score(best[0], best[1]) + 0.6; // bei seinem Platz bleiben, wenn nichts klar besser ist
      for (const u of LANE_U) for (let v = vLo; v <= vHi + 0.01; v += Math.max(5, (vHi - vLo) / 7)) { const uu = clamp(u + (m.id % 3 - 1) * 1.5, 3, 65); const sc = score(uu, v); if (sc > bs) { bs = sc; best = [uu, v]; } }
      m.rsp = [best[0], Math.min(best[1], vHi)]; m.rsp.pa = S.posAt;
    }
    let [u, v] = m.rsp; v = Math.min(v, vHi); plan.push([u, v]); A.rp.push([u, v]);
    const [X, Y] = frT(side, u, v); m.bx = X; m.by = Y; m.frK = 'raum';
  }
}
// Platzbewertung: nahe der Aufgabe den Platz suchen, der frei ist, eine offene Passlinie hat und Raum gewinnt – mit Abstand zu den Mitspielern
const KI_W = { kurz: [0.35, 3, 0.6], sicher: [0.3, 2.2, 0.2], zwischen: [0.45, 3, 1], tiefe: [0.4, 1.2, 0.5], tiefe2: [0.4, 2, 1], breite: [0.3, 1.6, 0.4], ring: [0.3, 1, 0.4], rueck: [0.35, 2, 0.6], box: [0.25, 0.6, 0.5], rest: [0.1, 0.3, 0] };
const KI_OFF = [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4], [3, 3], [-3, 3], [3, -3], [-3, -3], [7, 0], [-7, 0], [0, 7], [0, -6]];
function kiSpot(M, side, car, m, j, chosen, onLim, freeAt) {
  const W = j.bus && TUNE('BUW8', 1) ? [0.3, 2.4, 0.15] : KI_W[j.k] || [0.35, 1.5, 0.5]; let au = j.u, av = j.v; /* Aufbaulinie: freien Winkel zum Ballführenden suchen */
  // Freilaufen: eng gedeckt? Dann kurz vom Gegenspieler absetzen oder entgegenkommen
  if (j.k !== 'rest' && j.k !== 'box') { let nd = 99, ox = 0, oy = 0; for (const o of onS(M.T[1 - side])) { const d = Math.hypot(o.x - m.x, o.y - m.y); if (d < nd) { nd = d; ox = o.x; oy = o.y; } }
    if (nd < 2.6) { m.chk = !m.chk; const [ou, ov] = toT(side, ox, oy); const [mu, mv] = toT(side, m.x, m.y); const l = Math.hypot(mu - ou, mv - ov) || 1; const k = m.chk ? 5 : -2; au += (mu - ou) / l * k; av += (mv - ov) / l * k; } }
  let best = [au, av], bs = -1e9;
  for (const [du, dv] of KI_OFF) {
    if (j.k === 'rest' && du * du + dv * dv > (j.bus ? 30 : 20)) continue; if (j.k === 'tiefe' && dv !== 0) continue;
    const u = clamp(au + du, 2, 66), v = clamp(av + dv, 2, onLim); const [X, Y] = frT(side, u, v);
    let sc = Math.min(freeAt(u, v), 9) * W[0] + passRisk(M, side, car.x, car.y, X, Y, 14) * W[1] + zVm(u, v) * W[2] * 10 - Math.hypot(du, dv) * 0.08;
    let nL = 0, nH = 0; for (const c of chosen) { const d = Math.hypot(c[0] - u, c[1] - v); if (d < 9) sc -= (9 - d) * 0.35; if (laneOf(c[0]) === laneOf(u) && Math.abs(c[1] - v) < 14) nL++; if (Math.abs(c[1] - v) < 3) nH++; }
    if (j.k !== 'rest' && j.k !== 'box') sc -= (nL >= 2 ? 1.2 : nL * 0.25) + (nH >= 3 ? 0.9 : 0); // Positionsspiel: max. 2 pro Korridor, max. 3 auf einer Höhe
    if (sc > bs) { bs = sc; best = [u, v]; }
  }
  return best;
}
// Analyse für nach dem Spiel: Laufleistung, Sprints, Heatmap, Durchschnittspositionen
function anStep(M) {
  const A = M.an, S = M.S, dt = SDT * 2;
  for (const T of M.T) for (const m of T.pl) { if (!m.on) continue; let r = A.p[m.id]; if (!r) r = A.p[m.id] = { s: T.side, d: 0, sp: 0, sq: 0, h: new Array(54).fill(0), ax: 0, ay: 0, an: 0, lx: m.x, ly: m.y };
    const dd = Math.hypot(m.x - r.lx, m.y - r.ly); if (dd < 25) r.d += dd; r.lx = m.x; r.ly = m.y;
    const fast = dd / dt > 7.45; r.fc = fast ? (r.fc || 0) + 1 : 0; if (r.fc === 2) r.sp++; // Sprint: mindestens gut eine Sekunde über 25 km/h
    const [u, v] = toT(T.side, m.x, m.y); const ci = clamp(Math.floor(u / 68 * 6), 0, 5) * 9 + clamp(Math.floor(v / 105 * 9), 0, 8); r.h[ci]++;
    if (S.pos === T.side && S.b.st !== 'dead') { r.ax += u; r.ay += v; r.an++; } }
}
function anSummary(M) {
  if (!M.an) return null; const P = {}; for (const id in M.an.p) { const r = M.an.p[id]; P[id] = { s: r.s, km: Math.round(r.d / 100) / 10 * (M.sim ? 1 : 1), sp: r.sp, h: r.h, u: r.an ? Math.round(r.ax / r.an) : null, v: r.an ? Math.round(r.ay / r.an) : null }; }
  return { p: P, pass: M.an.pass };
}
// Korridore: Flügel links, Halbraum links, Zentrum, Halbraum rechts, Flügel rechts
const LANES = [0, 11, 24, 44, 57, 68]; const LANE_U = [5, 17.5, 34, 50.5, 63];
function laneOf(u) { return u < 11 ? 0 : u < 24 ? 1 : u < 44 ? 2 : u < 57 ? 3 : 4; }
// Abseitslinie aus Sicht des angreifenden Teams (v-Wert des vorletzten Verteidigers)
function offsideV(M, side) {
  const D = M.T[1 - side]; let a = 0, b = 0;
  for (const o of onS(D)) { const [, v] = toT(side, o.x, o.y); if (v > a) { b = a; a = v; } else if (v > b) b = v; }
  return b;
}

// ---------- Bewegung ----------
const ALL_OUT = { 'holen': 1, 'Ball': 1, 'zurück!': 1, 'Läufer': 1, 'Tiefe!': 1, 'Lücke!': 1, 'Duell': 1, 'abfangen': 1, 'raus': 1, 'Jagen': 1, 'hinter': 1, 'Weg ab!': 1 };
function M_S_all(m) { return !!ALL_OUT[m.tk] || m._ao > 0; }
/* Steht ein Gegner im Laufweg des Ballführenden, muss der abbremsen – vorbei kommt er nur über einen gewonnenen Zweikampf oder einen Haken */
function blockV(M, m) {
  const dx = m.tx - m.x, dy = m.ty - m.y, L = Math.hypot(dx, dy); if (L < 0.5) return 0; const ux = dx / L, uy = dy / L; let v = 0;
  for (const q of M.T[1 - m._side].pl) { if (!q.on || q.pos === 'TW' || q.beat > M.clock || q.down > M.clock) continue; const ax = q.x - m.x, ay = q.y - m.y, f = ax * ux + ay * uy; if (f < 0.25 || f > TUNE('BLF', 2.7)) continue; const l = Math.abs(ax * uy - ay * ux); if (l > TUNE('BLL', 0.75) + f * 0.1) continue; const w = TUNE('BLV', 3) + (f - 0.6) * 1.9 + Math.max(0, q.vx * ux + q.vy * uy) * 0.25; if (!v || w < v) v = Math.max(1.6, w); }
  return v;
}
/* Tor mit Netz ist ein Hindernis: niemand geht durch Pfosten oder Maschen, er geht außen herum */
const TOR_B = 3.8, TOR_T = -2.1;
function torWand(u, v, tu, tv) { for (const s of [-TOR_B, TOR_B]) if ((u - s) * (tu - s) < 0) { const q = v + (tv - v) * (s - u) / (tu - u); if (q < 0.2 && q > TOR_T) return true; } if ((v - TOR_T) * (tv - TOR_T) < 0) { const q = u + (tu - u) * (TOR_T - v) / (tv - v); if (Math.abs(q) < TOR_B) return true; } return false; }
function torUm(m) { const o = m.y > PLEN / 2, v = o ? PLEN - m.y : m.y, u = m.x - PW / 2, tv = o ? PLEN - m.ty : m.ty, tu = m.tx - PW / 2; if (v > 0.2 && tv > 0.2 || !torWand(u, v, tu, tv)) return null;
  const inn = Math.abs(u) < TOR_B && v > TOR_T, tin = Math.abs(tu) < TOR_B && tv > TOR_T, su = Math.sign(u) || Math.sign(tu) || 1, B8 = TOR_B + 0.8, HT = TOR_T - 0.5; let w;
  if (inn && v < 0.35) w = [clamp(u, -3, 3), 0.9]; // aus dem Tor nach vorn heraus
  else if (v < TOR_T + 0.1 && Math.abs(u) < TOR_B + 0.3) w = [su * B8, HT]; // steht hinter dem Netz: erst seitlich am Tor vorbei
  else if (tv <= TOR_T) { const s = Math.abs(tu) < TOR_B || !inn && v < 0.35 ? su : Math.sign(tu); w = !inn && Math.abs(u) >= TOR_B + 0.3 && Math.sign(u) === s ? [s * B8, HT] : [s * B8, 0.5]; } // will hinter das Netz: am Pfosten vorbei und außen herum
  else if (!inn && v < 0.35) w = [su * 4.7, 0.9];
  else w = tin ? inn ? [clamp(tu, -3, 3), 0.6] : [clamp(tu, -3, 3), 0.9] : [Math.sign(tu) * B8, 0.3];
  return [w[0] + PW / 2, o ? PLEN - w[1] : w[1]]; }
function steer(m, dt) {
  const spr = sprintOf(m);
  const tired = m.fit < 45 ? 0.9 + m.fit / 450 : 1; // müde: der letzte Antritt fehlt
  const allOut = m.recv || m._gkb || m._stl || m.tk === 'Schussbahn' || M_S_all(m); /* Vollsprint nur, wenn es wirklich brennt – sonst zügiges Laufen (echte Profis sprinten 6–12-mal pro Spiel, nicht 40-mal) */
  const vmax = m.urg >= 1 ? spr * tired * (m._cb === 3 ? 0.95 : m._cb === 2 ? TUNE('CB2', 0.87) : m._cb ? 0.78 : allOut ? 1 : m.run || m._rsp != null && m._oek === 0 && m._rspN ? 0.92 : 0.77) : /* mit Ball am Fuß ist niemand so schnell wie ohne */ m.urg > 0 ? spr * (TUNE('VA', 0.22) + m.urg * TUNE('VB', 0.45)) : spr * TUNE('V0', 0.24); // Gehen/Traben ohne Not, Sprint nur bei Dringlichkeit
  let ex = m.tx - m.x, ey = m.ty - m.y, d = Math.hypot(ex, ey); const nahT = (m.y < 9 || m.y > PLEN - 9) && Math.abs(m.x - PW / 2) < 26 && TUNE('TNZ', 1), umT = nahT && (m.ty < 0.3 || m.ty > PLEN - 0.3 || m.y < 0.3 || m.y > PLEN - 0.3) ? torUm(m) : null, x0 = m.x, y0 = m.y;
  if (umT) { const wx = umT[0] - m.x, wy = umT[1] - m.y, wl = Math.hypot(wx, wy) || 0.01; d = wl + Math.hypot(m.tx - umT[0], m.ty - umT[1]); ex = wx / wl * d; ey = wy / wl * d; }
  const vcp = m._vc; m._vc = 0;
  const vmx = vcp ? Math.min(vmax, vcp) : m.urg >= 1 ? vmax : Math.max(vmax, spr * Math.min(TUNE('FARV', 0.42), TUNE('V0', 0.24) + Math.max(0, d - TUNE('FARD', 16)) * 0.025)); /* weit weg vom eigenen Platz: zügig hin statt gemütlich hinterher */
  const kW = vcp ? 1.2 : m.recv && TUNE('RCP', 1) ? 2.4 : m.urg >= 0.8 ? 1.4 : m._cb || m.recv ? 0.8 : m.urg >= 0.5 ? TUNE('KWM', 0.6) : TUNE('KWL', 0.45); /* Laufökonomie: kleine Stellungskorrekturen werden gegangen, nicht gerannt */
  const gkw = m._gkw || 0; let want = gkw ? Math.min(Math.max(vmx, spr * (gkw === 2 ? TUNE('GKF2', 0.55) : 0.4)), d * (gkw === 2 ? TUNE('GKFK2', 2.6) : 1.6)) : Math.min(vmx * (m.urg < 0.5 && !m._cb && !m.recv ? TUNE('VWL', 1) : 1), d * kW);
  if (TUNE('OEK', 1.5) && m._oek && !gkw && !m.run && !m.recv && !m._cb && !m._stl && !vcp && m.urg < 0.95 && m.pos !== 'TW') want = Math.min(want, m._oek === 2 ? TUNE('OEV', 2.2) + Math.max(0, d - 2) * TUNE('OEVS', 0.35) : TUNE('OEK', 1.5) + Math.max(0, d - TUNE('OEKD', 2)) * TUNE('OEKS', 0.2)); /* Laufökonomie nach echten Trackingdaten: kurze Stellungswege gehen oder traben, erst wer weit weg ist, zieht an */
  let dvx = d > 0.05 ? ex / d * want : 0, dvy = d > 0.05 ? ey / d * want : 0;
  if (m._bt) { const k = 0.5 * vmax, l = Math.hypot(dvx, dvy); if (l > k) { dvx *= k / l; dvy *= k / l; } } else if (m._stl === 1 && m._stV) { dvx = ex * 1.9 + m._stV[0]; dvy = ey * 1.9 + m._stV[1]; const l = Math.hypot(dvx, dvy); if (l > vmax) { dvx *= vmax / l; dvy *= vmax / l; } } /* Ballführenden stellen: sein Tempo mitgehen, statt dem Punkt hinterherzulaufen, an dem er gerade war */
  { const FF = gkw ? TUNE('GKFF', 0.7) : typeof TUNE === 'function' ? TUNE('FF', 0) : 0; if (FF > 0 && m._ptx != null) { let tvx = (m.tx - m._ptx) / dt, tvy = (m.ty - m._pty) / dt; const tv = Math.hypot(tvx, tvy); if (tv < 9) { dvx += tvx * FF; dvy += tvy * FF; const cap = Math.max(vmax, Math.min(spr * 0.8, tv * FF + 0.5)), dl = Math.hypot(dvx, dvy); if (dl > cap) { dvx *= cap / dl; dvy *= cap / dl; } } } m._ptx = m.tx; m._pty = m.ty; } /* mitdenken: bewegt sich der Zielpunkt (die Mannschaft verschiebt), läuft der Spieler gleich mit, statt hinterherzuhinken */
  let ax = dvx - m.vx, ay = dvy - m.vy; const al = Math.hypot(ax, ay);
  const amax = (3.2 + (m.ae || m.p.a)[AI.ant] * 0.02) * dt * (want < Math.hypot(m.vx, m.vy) ? 1.6 : 1);
  if (al > amax) { ax *= amax / al; ay *= amax / al; }
  m.vx += ax; m.vy += ay; { const fx = m._fO ? 4.6 : 2; m._fO = 0; m.x = clamp(m.x + m.vx * dt, Math.min(-fx, m.x), Math.max(PW + fx, m.x)); m.y = clamp(m.y + m.vy * dt, Math.min(-fx, m.y), Math.max(PLEN + fx, m.y)); } /* wer den Ball holt, darf bis zur Bande */
  if (nahT && (m.y < 0.3 || m.y > PLEN - 0.3)) { const o = m.y > PLEN / 2, f = y => o ? PLEN - y : y; if (torWand(x0 - PW / 2, f(y0), m.x - PW / 2, f(m.y))) { m._wz = (m._wz || 0) + dt; if (m._wz < 1.5) { m.x = x0; m.y = y0; m.vx *= 0.3; m.vy *= 0.3; } else m._wz = 0; } else if (m._wz) m._wz = Math.max(0, m._wz - dt * 0.2); } /* am Netz ist Schluss, aber niemand bleibt dort hängen */
  const sp = Math.hypot(m.vx, m.vy); if (sp > spr * 0.78) m.fit = Math.max(5, m.fit - 0.0035 * dt * (1.25 - (m.ae || m.p.a)[AI.aus] / 200) * 10 * (m.tk === 'Attacke' || m.tk === 'Stellen' || m.tk === 'Jagen' || m.tk === 'Doppeln' || m.tk === 'Anlaufen' ? 1.5 : 1)); /* Pressing kostet Kraft: wer 90 Minuten jagt, bezahlt am Ende */
}

// Freier Ball: Jeder schätzt, wer ihn zuerst hat. Der Schnellste geht hin (zum Punkt, an dem er den rollenden Ball trifft), ein Zweiter nur, wenn es eng wird.
// Ist der Ball sicher, bieten sich die Nächsten an, statt mitzulaufen.
function looseRoles(M, chase, chP, stat) {
  const S = M.S, b = S.b; const Q = S._lbQ && S._lbQ.t === M.clock ? S._lbQ.P : (() => { const P = []; let x = b.x, y = b.y, vx = b.vx || 0, vy = b.vy || 0; const air = b.st === 'air'; if (air) { const r = Math.max(0, b.T - (M.clock - b.t0)); return [[b.x1, b.y1, r]]; } let z = b.z || 0, vz = b.vz || 0; if (BP2()) { const w = b.w || (z > 0.1 || vz > 0.4 ? [0, 0, 0] : [-vy / BP.r, vx / BP.r, 0]), q = [x, y, z, vx, vy, vz, w[0], w[1], w[2]]; for (let t = 0; t <= 7; t += 0.25) { P.push([q[0], q[1], t, q[2]]); for (let i = 0; i < 10; i++) bpSchritt(q, 0.025, BPR); if (q[0] < 0 || q[0] > PW || q[1] < 0 || q[1] > PLEN || q[2] === 0 && q[5] === 0 && Math.hypot(q[3], q[4]) < 0.05) break; } return P; } for (let t = 0; t <= 5; t += 0.25) { P.push([x, y, t, z]); x += vx * 0.25; y += vy * 0.25; if (z > 0 || vz > 0.5) { vz -= 9.81 * 0.25; z = Math.max(0, z + vz * 0.25); if (!z) vz = 0; } const k = z > 0.2 ? 0.98 : 0.79; const sp = Math.hypot(vx, vy), ns = Math.max(0, sp * k - (z > 0.2 ? 0 : 0.25)); const q = sp > 0 ? ns / sp : 0; vx *= q; vy *= q; if (x < 0 || x > PW || y < 0 || y > PLEN) break; } return P; })(); S._lbQ = { t: M.clock, P: Q };
  const eta = m => { const v = sprintOf(m) * 0.94, r = 0.12 + (100 - (m.ae || m.p.a)[AI.ant]) / 500; const Q1 = Q[Q.length - 1]; for (const p of Q) { if (p[3] > 2.1) continue; const e = Math.max(0, Math.hypot(m.x - p[0], m.y - p[1]) - 0.7) / v + r; if (e <= p[2] + 0.12) return [Math.max(p[2], e), p[0], p[1]]; } return [Math.max(0, Math.hypot(m.x - Q1[0], m.y - Q1[1]) - 0.7) / v + r, Q1[0], Q1[1]]; };
  const C = S.lbC || {}, E = M.T.map(T => onS(T).filter(m => m.pos !== 'TW').map(m => { const e = eta(m); return [m, e[0] - (C[T.side] === m ? 0.3 : 0), e[1], e[2], e[0]]; }).sort((a, c) => a[1] - c[1])); S.lbC = { [M.T[0].side]: E[0][0] && E[0][0][0], [M.T[1].side]: E[1][0] && E[1][0][0] };
  M.T.forEach((T, k) => {
    const L = E[k], O = E[1 - k][0]; if (!L[0]) return; const [m, , x, y, t1] = L[0]; const vor = (O ? O[4] : 9) - t1; /* Vorsprung in Sekunden */ chase.add(m); chP.set(m, [x, y]); const own = toT(T.side, x, y)[1];
    const eng = vor < TUNE('LBE', 0.55) && vor > -1.1; if (L[1] && eng && L[1][4] < (O ? O[4] : 9) + (own < 30 ? 1.2 : 0.7)) { chase.add(L[1][0]); chP.set(L[1][0], [L[1][2], L[1][3]]); return; }
    if (vor < TUNE('LBE', 0.55)) return; /* der Ball gehört uns: zwei Stationen, eine kurz zur Seite oder zurück, eine nach vorn */
    const F = L.slice(1, 6).map(q => q[0]).filter(q => !(q.run && q.run.until > M.clock) && !q.inLine && Math.hypot(q.x - x, q.y - y) < 20).slice(0, 2); const G = M.T[1 - k];
    F.forEach((q, n) => { const A = q._an; if (A && A.t > M.clock && Math.hypot(A.b[0] - x, A.b[1] - y) < 4) { stat.set(q, [A.x, A.y, A.u]); return; } const [bu, bv] = toT(T.side, x, y), [qu, qv] = toT(T.side, q.x, q.y); let best = null, bs = -99; for (let w = 0; w < 12; w++) for (const r of [8, 12]) { const u = bu + Math.cos(w * Math.PI / 6) * r, v = bv + Math.sin(w * Math.PI / 6) * r; if (u < 2 || u > 66 || v < 3 || v > 102) continue; const [X, Y] = frT(T.side, u, v); let fr = 9; for (const o of onS(G)) fr = Math.min(fr, Math.hypot(o.x - X, o.y - Y)); let nah = 0; for (const p of onS(T)) if (p !== q && p !== m && Math.hypot(p.x - X, p.y - Y) < 6) nah++; for (const p of stat.values()) if (Math.hypot(p[0] - X, p[1] - Y) < 8) nah += 2; const sc = Math.min(fr, 7) * 0.5 - Math.hypot(u - qu, v - qv) * 0.22 - nah * 1.2 + (n ? (v - bv) * 0.09 : (bv - v) * 0.03); if (sc > bs) { bs = sc; best = [X, Y]; } }
      if (!best) return; const u = clamp(0.45 + Math.hypot(best[0] - q.x, best[1] - q.y) * 0.04, 0.5, 0.85); q._an = { t: M.clock + 0.9, x: best[0], y: best[1], u, b: [x, y] }; stat.set(q, [best[0], best[1], u]); });
  });
}
// Weg abschneiden: Punkt auf dem Laufweg des Gegners (Richtung z), den der Verteidiger zuerst erreicht. Reicht es nirgends, der Punkt mit dem kleinsten Rückstand vor dem Tor.
function cutOff(q, o, zx, zy, vo, mx) {
  const dx = zx - o.x, dy = zy - o.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, vq = sprintOf(q) * 0.95, Z = Math.min(L, mx || 32); let best = null, bl = 9; for (let z = 0.8; z <= Z; z += 1.2) { const X = o.x + ux * z, Y = o.y + uy * z, late = Math.max(0, Math.hypot(X - q.x, Y - q.y) - 0.8) / vq + 0.15 - z / vo; if (late <= 0) return [X, Y, 0, z]; if (late < bl) { bl = late; best = [X, Y, late, z]; } } return best;
}
// Ziele aller Spieler für diesen Schritt
function simAgents(M) {
  const S = M.S; const b = S.b; const As = S.pos;
  const dead = b.st === 'dead';
  const loose = b.st === 'loose' || (b.st === 'air' && !b.to);
  // Ballgeschwindigkeit vorausberechnen (wo ist der Ball in 0,6 s?)
  const px = b.st === 'air' ? b.x1 : b.x + b.vx * 0.6, py = b.st === 'air' ? b.y1 : b.y + b.vy * 0.6;
  // freier Ball: die zwei Nächsten jedes Teams laufen hin
  const chase = new Set();
  const rbW = S.reb && M.clock - S.reb.t < 0.8 && (b.src === 'parry' || b.src === 'post'); // nach dem Abpraller: wer ist Ballgucker, wer setzt nach?
  if (loose && !dead && (rbW || !TUNE('LB1', 1))) for (const T of M.T) { const L = onS(T).filter(m => m.pos !== 'TW' && !(rbW && T.side !== S.reb.side && (m.id + Math.floor(S.reb.t)) % 5 < 2 + ((m.ae || m.p.a)[AI.aty] < 60 ? 1 : 0))).sort((a, c) => Math.hypot(a.x - px, a.y - py) - Math.hypot(c.x - px, c.y - py)); L.slice(0, rbW && T.side === S.reb.side ? 3 : 2).forEach(m => chase.add(m)); }
  const chP = new Map(), stat = new Map(); /* Wer wo auf den Ball trifft; wer sich stattdessen anbietet */
  if (loose && !dead && !rbW && TUNE('LB1', 1)) looseRoles(M, chase, chP, stat); else S.lbC = null;
  // Bälle in der Luft lesen: Wer kann den Pass abfangen oder ins Duell gehen?
  const airT = new Map();
  if (b.st === 'air' && b.to && b.from && !dead) {
    const D = M.T[1 - b.from._side]; const kNow = clamp((M.clock - b.t0) / b.T, 0, 1); const remT = (1 - kNow) * b.T;
    const cand = [];
    for (const o of onS(D)) {
      if (o.pos === 'TW') continue; const react = 0.25 + (100 - (o.ae || o.p.a)[AI.ant]) / 280; const spd = sprintOf(o);
      if (b.h) { const d = Math.hypot(o.x - b.x1, o.y - b.y1); const t = d / spd + react; if (t < remT + 0.35) cand.push([o, b.x1, b.y1, t - remT]); }
      else for (let k = kNow + 0.08; k <= 1.001; k += 0.08) { const kk = 1 - Math.pow(1 - k, 1.35); const X = b.x0 + (b.x1 - b.x0) * kk, Y = b.y0 + (b.y1 - b.y0) * kk; const t = Math.hypot(o.x - X, o.y - Y) / spd + react; if (t < (k - kNow) * b.T - 0.02) { cand.push([o, X, Y, t - (k - kNow) * b.T]); break; } }
    }
    cand.sort((a, c) => a[3] - c[3]); cand.slice(0, b.h ? 1 : 2).forEach(([o, X, Y]) => airT.set(o, [X, Y]));
  }
  // Schulterblick: wer nicht am Ball ist, schaut sich regelmäßig um (Übersicht, Antizipation)
  if (!dead && S.k % 2 === 0) for (const T of M.T) for (const m of onS(T)) { if (m === S.car) continue; const iv = 2.1 - (attr(m, 'ueb') + attr(m, 'ant')) / 140; if (M.clock - (m.scanT || -9) > iv) m.scanT = M.clock; }
  // Pressing: wer läuft den Ballführenden an?
  let p1 = null, p2 = null, gp3 = null;
  if (S.car && !dead) {
    const D = M.T[1 - As]; const car = S.car;
    const [, cv] = toT(As, car.x, car.y); // Wie weit ist der Ball vorn (Sicht Angreifer)?
    const pressLine = 105 - (37 + D.ins.press * 0.62); // ab hier presst der Verteidiger (Sicht Angreifer)
    const HY = TUNE('HYS', 1), prevP = HY ? [S.p1, S.p2s, S.gp3s] : []; const kd = m => dist(m, car) - (prevP.includes(m) ? 2.5 * HY : 0); /* wer schon presst/doppelt, bleibt dran – kein ständiges Hin- und Herwechseln */
    const L = onS(D).filter(m => m.pos !== 'TW').sort((a, c) => kd(a) - kd(c));
    const d1 = L[0] ? dist(L[0], car) : 99;
    if (L[0] && (cv >= pressLine || d1 < 7 || cv > 70)) p1 = L[0];
    if (L[1] && D.ins.pint >= 55 && cv >= pressLine && dist(L[1], car) < 16) p2 = L[1];
    // Pressing-Auslöser: Rückpass, schlechte Ballmitnahme, Ball an der Seitenlinie, Ballführender mit dem Rücken zum Tor – die ganze Mannschaft rückt heraus
    const [cu0] = toT(As, car.x, car.y); const back = (As === 0 ? car.vy : -car.vy) < -1.5;
    const trig = (S.backPass > M.clock || S.badTouch > M.clock) && d1 < 9 || (Math.abs(cu0 - 34) > 28 && d1 < 4 && cv < 70) || (back && d1 < 3.5 && cv < 65);
    const near = onS(D).filter(q => q.pos !== 'TW' && dist(q, car) < 24).length; // nur geschlossen herausrücken, wenn genug Spieler in Ballnähe sind
    if (trig && near >= 4 && cv >= pressLine - 12 && D.ins.press >= 35) { D.trigU = M.clock + 2.5; if (L[1] && dist(L[1], car) < 18) p2 = L[1]; if (L[2] && D.ins.press >= 60 && dist(L[2], car) < 14) gp3 = L[2]; }
    if (L[1] && !p2 && Math.abs(cu0 - 34) > 22 && dist(L[1], car) < 15 && cv > 35) p2 = L[1]; // auf dem Flügel doppeln
    if (L[1] && !p2 && cv > 74 && Math.abs(cu0 - 34) <= 22 && dist(L[1], car) < 10) p2 = L[1]; // vor dem eigenen Strafraum hilft der Nächste sofort
    if (L[2] && D.ins.press >= 72 && D.ins.pint >= 70 && cv >= pressLine && cv < 40 && dist(L[2], car) < 14) gp3 = L[2]; // Pressingfalle im gegnerischen Aufbau
    // Gegenpressing direkt nach Ballverlust: die Nächsten jagen den Ball
    const gpN = (() => { if (!TUNE('GPC', 1) || !S.lossXY) return 9; const R = D.ins.verl === 'gegenpress' ? 13 : 10; let n = 0; for (const q of onS(D)) if (q.pos !== 'TW' && Math.hypot(q.x - S.lossXY[0], q.y - S.lossXY[1]) < R) n++; return n; })(); /* Gegenpressing nur mit mindestens 3 Mann um den Ballverlust – sonst zurück */
    if (S.lossSide === D.side && M.clock - S.lossAt < TUNE('GPW', 4) + (TUNE('TAC2', 1) ? (D.ins.verl === 'gegenpress' ? 1.5 : D.ins.verl === 'ordnen' ? -1.5 : 0) : 0) && gpN >= 3 && !(D.ins.press < 25 && D.ins.line < 30)) { if (D.ins.verl === 'gegenpress' || (D.low && M.clock - D.low < 6)) { D.gpT = M.clock; p1 = L[0]; if (L[1] && dist(L[1], car) < 18) p2 = L[1]; if (L[2] && dist(L[2], car) < TUNE('GPR', 9)) gp3 = L[2]; } else if (D.ins.verl === 'kalkuliert') { p1 = L[0]; p2 = L[1] && dist(L[1], car) < 12 ? L[1] : null; } else if (cv < 70) { p1 = d1 < 4 ? L[0] : null; p2 = null; } }
  }
  /* Konter und freie Läufe aufs Tor: Kommt der Presser nur von hinten, stellt der nächste torseitige Verteidiger den Ballführenden (läuft ihm den Weg ab), der zweite schließt den Weg zum Tor */
  let stell = null, stell2 = null; for (const T of M.T) for (const q of T.pl) q._stl = 0;
  if (S.car && !dead && TUNE('KST', 1) && S.car.pos !== 'TW') {
    const D = M.T[1 - As], car = S.car, [gx, gy] = frT(1 - As, 34, 0), dg = Math.hypot(gx - car.x, gy - car.y) || 1, ux = (gx - car.x) / dg, uy = (gy - car.y) / dg, gv = car.vx * ux + car.vy * uy, [, cv] = toT(As, car.x, car.y);
    const pr = q => (q.x - car.x) * ux + (q.y - car.y) * uy;
    let lx = ux, ly = uy; if (TUNE('CUT', 1)) { const v = Math.hypot(car.vx, car.vy); if (v > 3) { const w = TUNE('CUTW', 0.6); lx = car.vx / v * w + ux * (1 - w); ly = car.vy / v * w + uy * (1 - w); const l = Math.hypot(lx, ly) || 1; lx /= l; ly /= l; } } S.stU = [lx, ly]; /* wohin er wirklich läuft, nicht nur wo das Tor steht */
    if (cv > TUNE('CUTV', 40) && dg > 9 && (gv > 2.2 || S.stS && M.clock - S.stT < 0.8) && !(p1 && pr(p1) > 0.4 && !(p1.beat > M.clock))) {
      const vc = Math.max(gv, 3) + 0.4, C = []; /* Wo kreuzt der Verteidiger den Laufweg zuerst? */
      for (const q of onS(D)) { if (q.pos === 'TW' || q === p1 || q.beat > M.clock) continue; const f = pr(q), l = Math.abs((q.x - car.x) * uy - (q.y - car.y) * ux); if (f < -1 || f > 34 || l > 24) continue; const vq = sprintOf(q) * 0.93; let hit = null, late = 9, at = 0;
        for (let z = 1.5; z < Math.min(dg - 3, 36); z += 1.5) { const w = Math.max(0, Math.hypot(car.x + lx * z - q.x, car.y + ly * z - q.y) - 1) / vq + 0.25 - z / vc; if (w <= 0) { hit = z; break; } if (w < late) { late = w; at = z; } }
        C.push([q, hit != null ? hit : at + 12 + late * 9, hit != null ? hit : at]); }
      for (const c of C) c[1] -= c[0] === S.stS ? 3 : 0; C.sort((x, y) => x[1] - y[1]); if (C[0]) S.stZ = C[0][2];
      if (C[0]) { stell = C[0][0]; if (gv > 2.2) S.stT = M.clock; if (p2 === stell) p2 = null; if (gp3 === stell) gp3 = null; } if (C[1]) { stell2 = C[1][0]; if (stell2 === p2 || stell2 === gp3) stell2 = null; }
    }
    S.stS = stell; if (cv > 46 && gv > 3.5) { if (stell) stell._stl = 1; if (p1 && pr(p1) < 0.4) p1._stl = 1; } else if (cv > 46 && stell && Math.hypot(stell.x - car.x, stell.y - car.y) < 5) stell._stl = 1; if (p1 && !p1._stl && cv > 46 && gv > 1.5 && pr(p1) > -1.5 && Math.hypot(p1.x - car.x, p1.y - car.y) < 6) p1._stl = 1; for (const q of [stell, p1]) if (q && q._stl) q._stV = [car.vx, car.vy]; /* Konter: jetzt wird wirklich gesprintet, auch vom Verfolger */
  } else S.stS = null;
  if (TUNE('HYS', 1) && S.car && !dead) { const car = S.car; if (!p2 && S.p2s && S.p2s.on && M.clock - (S.p2t || 0) < 0.9 && dist(S.p2s, car) < 18 && S.p2s !== p1) p2 = S.p2s; if (p2 && p2 !== S.p2s) S.p2t = M.clock; else if (p2) S.p2t = S.p2t || M.clock; } S.p2s = p2; S.gp3s = gp3; if (p2 && !S.p2t) S.p2t = M.clock; /* Doppeln: kurz an der Aufgabe festhalten */
  /* Gefahr vor dem eigenen Tor: die zwei torseitigen Verteidiger, die am schnellsten in der Schussbahn sind, lassen alles andere liegen und stellen zu – der Erste nah am Ball, der Zweite versetzt dahinter. Echte Schüsse aus der Strafraummitte haben im Schnitt einen Verteidiger zwischen Ball und Tor */
  const sbn = new Map();
  /* Auch solange der flache Pass noch rollt: Verteidiger lesen ihn und laufen schon in die Schussbahn des Empfängers, nicht erst wenn er den Ball hat */
  const sbR = !S.car && TUNE('SBP', 1) && b.st === 'air' && b.to && b.from && b.to._side === b.from._side && b.to.pos !== 'TW' && !(b.h > 1.4 && !b.low) ? { x: b.x1, y: b.y1, vx: b.to.vx * 0.6, vy: b.to.vy * 0.6, rem: Math.max(0, b.T - (M.clock - b.t0)), _side: b.to._side } : null;
  if ((S.car && S.car.pos !== 'TW' || sbR) && !dead && TUNE('SBN', 1)) {
    const car = S.car || sbR, As = car._side, D = M.T[1 - As], rem = car.rem || 0, [gx, gy] = frT(1 - As, 34, 0), dg = Math.hypot(gx - car.x, gy - car.y) || 1, [cu, cv] = toT(As, car.x, car.y);
    if (dg < TUNE('SBND', 27) && dg > 3 && Math.abs(cu - 34) < TUNE('SBNU', 17)) {
      const ux = (gx - car.x) / dg, uy = (gy - car.y) / dg, gv = Math.max(0, car.vx * ux + car.vy * uy), V = [TUNE('SBN1', 2.6), TUNE('SBN2', 5.5), TUNE('SBN3', 8.5)], used = new Set(), p1g = p1 && (p1.x - car.x) * ux + (p1.y - car.y) * uy > 0.3 && dist(p1, car) < 2.5;
      for (let i = p1g ? 1 : 0; i < TUNE('SBNN', 3); i++) {
        const T0 = 0.55, gT = i && TUNE('SBG', 1) ? onS(D).find(q => q.pos === 'TW') : null, gz = gT ? (gT.x - car.x) * ux + (gT.y - car.y) * uy : 99, z = Math.max(1.2, Math.min(dg - 1.8, V[i] + gv * T0, gz - 2.2)), /* nie bis in den eigenen Torwart hinein */ sd = i ? (cu < 34 ? 0.9 : -0.9) * (i > 1 ? -1.3 : 1) : 0, qx = car.x + ux * z - uy * sd, qy = car.y + uy * z + ux * sd; let best = null, bt = 1.5 + rem;
        for (const q of onS(D)) { if (q.pos === 'TW' || q === p1 || q === stell || used.has(q) || airT.has(q) || q.beat > M.clock) continue; const f = (q.x - car.x) * ux + (q.y - car.y) * uy; if (f < (rem ? -1.5 : 0)) continue; let t = Math.max(0, Math.hypot(qx - q.x, qy - q.y) - 0.6) / sprintOf(q) + 0.15 - (q._sbn === S.k - 1 ? 0.3 : 0); if (q.mkO && dist(q, q.mkO) < 3 && dist(q.mkO, car) > 5) t += 0.35; if (t < bt) { bt = t; best = q; } }
        if (best) { used.add(best); best._sbn = S.k; sbn.set(best, [qx, qy, gv]); if (p2 === best) p2 = null; if (gp3 === best) gp3 = null; if (stell2 === best) stell2 = null; }
      }
    }
  }
  const offV = !dead ? offsideV(M, As) : 99;
  // Manndeckung in der Gefahrenzone: Angreifer im/am Strafraum werden eng gedeckt (torseitig)
  const mark = new Map();
  if (!dead) {
    const A = M.T[As], D = M.T[1 - As]; const [gx, gy] = frT(1 - As, 34, 0);
    const [, bvD] = toT(1 - As, b.x, b.y);
    const dk = D.ins.deck; const zB = 80, zV = dk === 'mann' ? 62 : dk === 'gemischt' ? 57 : 52, zR = dk === 'mann' ? 24 : dk === 'gemischt' ? 23 : 22; // auch Raumdeckung nimmt in der Gefahrenzone den Mann auf
    if (bvD < zB) {
      const lineD = D.lineS != null ? D.lineS : 0; const falle = D.ins.falle !== 'aus';
      const danger = onS(A).filter(o => o !== S.car && o.pos !== 'TW').map(o => { const [u, v] = toT(1 - As, o.x, o.y); return [o, u, v]; }).filter(([o, u, v]) => v < Math.min(zV, bvD + 9) + (TUNE('HYS', 1) && onS(D).some(q => q.mkO === o) ? 4 : 0) && Math.abs(u - 34) < 34 && !(bvD > 32 && v < lineD - 1.5)).sort((a, c) => a[2] - c[2]); // wer hinter der Kette im Abseits steht, wird nicht verfolgt
      const free = onS(D).filter(m => m.pos !== 'TW' && m !== p1 && m !== p2 && m !== gp3 && !sbn.has(m) && (!m.inLine || bvD < 30) && !(m.pos === 'ST' && bvD > 28)); /* Stürmer decken nicht im Mittelfeld mit: sie bleiben als erste Linie vor dem Ball */
      for (const [o, , ov] of danger) {
        let best = null, bd = zR; for (const m of free) { if (mark.has(m)) continue; if (!m.inLine && bvD > 30 && ov < lineD + 3) continue; /* Angreifer auf der letzten Linie gehören der Kette – kein Mittelfeldspieler läuft ihnen bis vors eigene Tor nach */ const d = Math.hypot(m.x - o.x, m.y - o.y) - (TUNE('HYS', 1) && m.mkO === o ? 5 : 0); if (d < bd) { bd = d; best = m; } }
        if (best && best.inLine && bvD > 30 && TUNE('IVF', 1) && ov > lineD + TUNE('IVFM', 7)) { let alt = null, ad = zR; for (const m of free) { if (mark.has(m) || m.inLine) continue; const d = Math.hypot(m.x - o.x, m.y - o.y); if (d < ad) { ad = d; alt = m; } } best = alt; } /* Innenverteidiger folgt dem abkippenden Stürmer höchstens ~7 m vor die Kette – danach Übergabe an den Sechser */
        if (!best) continue;
        const dg = Math.hypot(o.x - gx, o.y - gy) || 1; const k = 1.1 + (100 - (best.ae || best.p.a)[AI.ste]) / 80;
        let mx = o.x + (gx - o.x) / dg * k + o.vx * 0.25, my = o.y + (gy - o.y) / dg * k + o.vy * 0.25; if (TUNE('CUT', 1)) { const v = Math.hypot(o.vx, o.vy); if (v > 4.2 && dist(best, o) > 4) { const w = 0.6, c = cutOff(best, o, o.x + (o.vx / v * w + (gx - o.x) / dg * (1 - w)) * 24, o.y + (o.vy / v * w + (gy - o.y) / dg * (1 - w)) * 24, v, Math.min(20, dg - 1)); if (c && c[3] > 1.5) { mx = c[0] + (gx - o.x) / dg * k * 0.6; my = c[1] + (gy - o.y) / dg * k * 0.6; } } }
        if (best.inLine && bvD > 30) { const [mu, mv] = toT(1 - As, mx, my); if (mv < lineD - 3) { const [X, Y] = frT(1 - As, mu, lineD - 3); mx = X; my = Y; } } // aus der Kette nur ein paar Meter herauslösen
        if (!best.inLine && bvD > 30) { let la = 99; for (const q of onS(D)) if (q.inLine) la = Math.min(la, toT(1 - As, q.x, q.y)[1]); if (la < 99) { const [mu, mv] = toT(1 - As, mx, my); const lo = Math.max(lineD, la) - 1; if (mv < lo) { const [X, Y] = frT(1 - As, mu, lo); mx = X; my = Y; } } } /* kein Mittelfeldspieler deckt hinter der eigenen Kette Mann gegen Mann – dort regelt es die Abseitslinie */
        mark.set(best, [mx, my, o.run && o.run.until > M.clock && bvD < 45 ? 1 : 0]); best.mkO2 = o;
      }
    }
  }
  for (const T2 of M.T) for (const q of onS(T2)) { q.mkO = q.mkO2 || null; q.mkO2 = null; } /* Deckungs-Zuordnung merken (für die nächste Runde) */
  // Hohes Pressing: kurze Anspielstationen im gegnerischen Aufbau werden zugestellt (ballseitig, eng)
  if (S.car && !dead) {
    const D = M.T[1 - As], A = M.T[As]; const car = S.car; const [, cv] = toT(As, car.x, car.y);
    const lim = 105 - (30 + D.ins.press * 0.62) - 5;
    if (D.ins.press >= 60 && cv < 55 && cv >= lim) {
      const k = Math.round(1 + (D.ins.press - 60) / 20 + (D.ins.pint - 50) / 40);
      const opts = onS(A).filter(o => o !== car && o.pos !== 'TW' && dist(o, car) < 28).sort((a, c) => dist(a, car) - dist(c, car)).slice(0, k);
      const free = onS(D).filter(m => m.pos !== 'TW' && m !== p1 && m !== p2 && m !== gp3 && !mark.has(m) && !['IV', 'LV', 'RV', 'ZDM'].includes(m.pos));
      for (const o of opts) {
        let best = null, bd = 11; for (const m of free) { if (mark.has(m)) continue; const d = Math.hypot(m.x - o.x, m.y - o.y); if (d < bd) { bd = d; best = m; } }
        if (!best) continue; const dx = car.x - o.x, dy = car.y - o.y, dl = Math.hypot(dx, dy) || 1; const kk = 1.6 + (100 - (best.ae || best.p.a)[AI.ant]) / 90;
        mark.set(best, [o.x + dx / dl * kk + o.vx * 0.3, o.y + dy / dl * kk + o.vy * 0.3]);
      }
    }
  }
  // Zustellen: weitere Verteidiger zwischen Ballführendem und Tor schieben sich zusammen
  const cover = new Map();
  if (p1 && p1.bx != null && !dead) { // läuft einer an, schließt der Nebenmann seine Lücke
    const D = M.T[1 - As]; let cm = null, cd = 16; for (const q of onS(D)) { if (q === p1 || q === p2 || q === gp3 || q.pos === 'TW' || mark.has(q) || sbn.has(q)) continue; const d = Math.hypot(q.x - p1.bx, q.y - p1.by) - (p1.inLine && (q.pos === 'ZDM' || q.pos === 'ZM') ? 5 : 0); if (d < cd) { cd = d; cm = q; } } // rückt ein Verteidiger heraus, kippt der Sechser in die Lücke
    if (cm) cover.set(cm, [p1.bx + (b.x - p1.bx) * 0.2, p1.by + (b.y - p1.by) * 0.2]);
  }
  if (S.car && !dead) {
    const car = S.car; const D = M.T[1 - As]; const [gx, gy] = frT(1 - As, 34, 0);
    const dg = Math.hypot(car.x - gx, car.y - gy) || 1; const ux = (gx - car.x) / dg, uy = (gy - car.y) / dg;
    const rad = 10 + (100 - Math.min(dg, 60)) * 0.08;
    const L = onS(D).filter(m => m !== p1 && m !== p2 && !mark.has(m) && !sbn.has(m) && m.pos !== 'TW' && m.bx != null && (!m.inLine || dg < 32) && Math.hypot(m.bx - car.x, m.by - car.y) < rad + 4).sort((a, c) => Math.hypot(a.bx - car.x, a.by - car.y) - Math.hypot(c.bx - car.x, c.by - car.y));
    const nC = dg < 35 ? 3 : 2;
    L.slice(0, nC).forEach((m, i) => { const k = 3.5 + i * 2.2; const side = (i % 2 ? 1 : -1) * (1.5 + i); cover.set(m, [car.x + ux * k - uy * side, car.y + uy * k + ux * side]); });
  }
  let pAir = null, pAir2 = null, airBox = false; const [gxA, gyA] = frT(1 - As, 34, 0);
  if (!dead && b.st === 'air' && b.to && b.to._side === As && b.kind !== 'cross') { const D = M.T[1 - As]; const [, rv] = toT(As, b.x1, b.y1); const pl2 = 105 - (37 + D.ins.press * 0.62);
    if (rv >= pl2) { let bd = 12; for (const q of onS(D)) { if (q.pos === 'TW' || q.inLine && toT(1 - As, b.x1, b.y1)[1] > (D.lineS || 0) + 9) continue; const d = Math.hypot(q.x - b.x1, q.y - b.y1); if (d < bd) { bd = d; pAir = q; } } }
    if (rv > 87 && Math.abs(toT(As, b.x1, b.y1)[0] - 34) < 21) { /* Pass in die Gefahrenzone: zwei Verteidiger sprinten sofort torseitig zum Zielpunkt – der Empfänger soll den Ball nie frei vor dem Torwart annehmen */ airBox = true; const c = onS(D).filter(q => q.pos !== 'TW').map(q => [q, Math.hypot(q.x - b.x1, q.y - b.y1)]).filter(x => x[1] < 15).sort((x, y) => x[1] - y[1]); if (c[0]) pAir = c[0][0]; if (c[1]) pAir2 = c[1][0]; } }
  for (const T of M.T) {
    const att = T.side === As;
    let lz = null; /* letzter Mann: keiner steht allein weit hinter seinen Mitspielern, solange der Ball vor ihm ist und ihn kein Gegner dort bindet */
    if (!dead && TUNE('LZM', 1)) { let a = null, av = 999, b2 = 999; for (const q of onS(T)) { if (q.pos === 'TW' || q === S.car) continue; const v = toT(T.side, q.x, q.y)[1]; if (v < av) { b2 = av; av = v; a = q; } else if (v < b2) b2 = v; }
      const bv = toT(T.side, b.x, b.y)[1]; if (a && b2 < 900 && b2 - av > TUNE('LZG', 4) && bv > av + 6 && !(S.counter > M.clock && !att)) { let ov = 999; for (const o of onS(M.T[1 - T.side])) if (o.pos !== 'TW') ov = Math.min(ov, toT(T.side, o.x, o.y)[1]); lz = { m: a, v: Math.min(b2 - TUNE('LZG', 4), ov - 2, bv - 6), g: b2 - av }; } }
    for (const m of onS(T)) {
      if (m === S.car) continue;
      let tx = m.bx != null ? m.bx : m.x, ty = m.by != null ? m.by : m.y, urg = 0, tag = '';
      const kT = dead && S.rs && m === S.rs.taker ? koTake(M, m) : null; if (kT) { tx = kT[0]; ty = kT[1]; urg = kT[2]; }
      else if (dead && S.rs && m === S.rs.taker && !fetchPend(S)) { tx = b.x; ty = b.y; urg = 0.7; const t = deadLife(M, m, att, tx, ty, urg); tx = t[0]; ty = t[1]; urg = t[2]; }
      else if (dead) { if (S.rs && S.rs.kind === 'ko') {
          const C = S.celeb; tx = m.koX != null ? m.koX : m.tx; ty = m.koY != null ? m.koY : m.ty; urg = M.clock > S.dead - 60 ? 0.35 : 0;
          const lv = C ? (m === C.sc ? C.until - 1 : C.until - 9 + (m.id % 8) * 1.1) : 0; /* die Traube löst sich nach und nach auf, der Torschütze geht als einer der Letzten */
          if (C && M.clock < lv && m._side === C.side && m.pos !== 'TW') { const c = M.clock, i = (m.id % 7) / 7 * 6.28 + 0.4 * Math.sin(c * 0.45 + m.id), r = m === C.sc ? 0.3 + 0.3 * Math.sin(c * 0.7) : 1.4 + (m.id % 3) * 0.45 + 0.35 * Math.sin(c * 0.8 + m.id * 2.1); tx = C.pt[0] + Math.cos(i) * r; ty = C.pt[1] + Math.sin(i) * r; const far = Math.hypot(m.x - tx, m.y - ty) > 3; urg = far ? (m === C.sc ? 0.9 : 0.75) : 0; } /* in der Traube wird geschoben, gedrückt, umarmt */
          else if (C && m._side === C.side) urg = M.clock < C.until + 4 ? (m.id % 3 === 0 ? 0.42 : 0.28) : 0.4; /* zurück: die meisten gehen, manche traben, abklatschend */
          else if (C) urg = 0; // die anderen trotten zurück
          if (!C || m._side !== C.side || M.clock >= lv) { const ph = m.id * 1.37, c = M.clock; tx += Math.sin(c * 0.31 + ph) * 1.1; ty += Math.cos(c * 0.23 + ph * 1.7) * 0.8; } /* an der Position: nicht starr stehen – ein paar Schritte, Hände in die Hüften, Blick zum Mitspieler */
          { const g = holFetch(M, m) || koGkFetch(M, m) || koTake(M, m); if (g) { tx = g[0]; ty = g[1]; urg = g[2]; } }
        } else { let t = deadTarget(M, m, att); t = deadLife(M, m, att, t[0], t[1], t[2] || 0); tx = t[0]; ty = t[1]; urg = t[2]; } }
      else if (m.pos === 'TW') { const t = keeperTarget(M, m, T); tx = t[0]; ty = t[1]; urg = t[2]; m._gkw = 0; if (TUNE('GKF', 1) && (S.car && S.car._side !== T.side && b.st === 'car' || b.st === 'air' && b.from && b.from._side !== T.side && b.to !== m)) { const bv = toT(T.side, b.x, b.y)[1]; if (bv < 40) m._gkw = bv < 25 ? 2 : 1; } /* Gegner in Schussnähe: Stellung mit schnellen kleinen Schritten halten, nicht hinterhertrotten */ tag = urg >= 1 ? 'raus' : m._wk === M.clock ? 'Winkel' : 'Tor'; }
      else if (b.st === 'air' && b.h > 1.4 && !b.low && (b.kind === 'cross' || b.ze) && m.pos !== 'TW' && hiGo(M, m) && TUNE('HGO', 1)) { tx = b.x1; ty = b.y1; urg = 1; tag = 'Kopfball'; }
      else if (m.recv && b.st === 'air' && b.to === m) { tx = b.x1; ty = b.y1; urg = 1; tag = 'Ball'; }
      else if (airT.has(m)) { const c = airT.get(m); tx = c[0]; ty = c[1]; urg = 1; tag = b.h ? 'Duell' : 'abfangen'; }
      else if (chase.has(m)) { const c = chP.get(m); tx = c ? c[0] : px; ty = c ? c[1] : py; urg = 1; tag = 'holen'; }
      else if (stat.has(m)) { const c = stat.get(m); tx = c[0]; ty = c[1]; urg = c[2]; tag = 'anbieten'; }
      else if (att) {
        if (m.run && m.run.until > M.clock) { tx = m.run.x; ty = m.run.y; urg = (m.run.kind === 'pm' || m.run.kind === 'kurz') ? 0.8 : 1; /* nachrücken und entgegenkommen im Lauftempo, gesprintet wird in die Tiefe */ tag = { pm: 'weiter', dritter: '3. Mann', tief: 'Tiefe!', hinter: 'hinter', luecke: 'Lücke!', kurz: 'kommt', nach: 'nachsetzen', ov: 'überlappt', ul: 'unterläuft' }[m.run.kind] || 'Lauf'; }
        else { m.run = null; urg = S.counter > M.clock ? 0.8 : 0; const jd = Math.hypot(tx - m.x, ty - m.y), tc = M.clock - (S.carSince || 0); if (TUNE('BSP', 1) && jd > 1.8 && toT(m._side, b.x, b.y)[1] < 36 && toT(m._side, tx, ty)[1] < 48 && m.job && m.job.k !== 'staff') urg = Math.max(urg, jd > 5 ? 0.6 : 0.5); /* Aufbau: die Stationen der Struktur werden zügig besetzt – so ist das Muster auch zu sehen */ if (m.job && ['kurz', 'zwischen', 'sicher'].includes(m.job.k) && (tc < 3.5 || jd > 6)) urg = Math.max(urg, jd > 7 ? 0.5 : 0.35); if (TUNE('RSU', 1) && m.job && m.job.k === 'rest' && jd > 8) { const [, mv1] = toT(m._side, m.x, m.y), [, tv1] = toT(m._side, tx, ty); if (mv1 > tv1 + 6) urg = Math.max(urg, jd > 15 ? 0.75 : 0.55); } /* Absicherung zügig einnehmen, wenn man weit davor steht */ /* aktiv anbieten statt traben */ else if (m.job && (m.job.k === 'breite' || m.job.k === 'tiefe2' || m.job.k === 'staff') && jd > 8) urg = Math.max(urg, 0.35); if (m.rot && m.rot.until > M.clock && jd > 9) urg = Math.max(urg, 0.3); if (m.job && (m.job.k === 'box' || m.job.k === 'rueck') && jd > 3) urg = Math.max(urg, jd > 9 ? 0.92 : 0.75); /* in den Strafraum wird gesprintet, nicht getrabt */ if (m.job && (m.job.k === 'tiefe' || (m.job.k === 'tiefe2' && TUNE('FWU', 1))) && jd > 4) urg = Math.max(urg, jd > 10 ? 0.7 : 0.5); if (TUNE('FWU', 1) && m.job && m.job.k === 'breite' && jd > 6) urg = Math.max(urg, 0.45); { const FR = TUNE('FRU', 0.6); if (FR && m.job && ['tiefe', 'tiefe2', 'zwischen', 'breite', 'kurz', 'frei'].includes(m.job.k)) { const bvR = toT(T.side, b.x, b.y)[1], mvR = toT(T.side, m.x, m.y)[1], tvR = toT(T.side, tx, ty)[1]; if (mvR < bvR + 1 && tvR > bvR + 3 && tvR - mvR > 5) urg = Math.max(urg, FR); } } /* nach vorne in den Raum wird gelaufen, nicht getrabt – sonst steht vor dem Ball niemand */ if (m.job && m.job.lane && jd > 5) urg = Math.max(urg, jd > 12 ? TUNE('LNU', 0.75) : 0.55); /* leerer Korridor: zügig hin */ /* der Stürmer klebt an der letzten Linie und bindet sie */ if (m.job && m.job.k === 'rest' && jd > 10) urg = Math.max(urg, 0.45); /* Absicherung steht schnell, bevor ein Konter kommt */ } // im richtigen Moment anbieten
        if (TUNE('SEP', 1) && S.car && S.b.st === 'car' && S.car._side === m._side && m.pos !== 'TW' && urg < 0.8 && !/tiefe|lauf|hinter|dritter/.test(tag || '') && dist(m, S.car) < 32) { let o = null, od = 3.6; for (const q of onS(M.T[1 - m._side])) { const e = Math.hypot(q.x - tx, q.y - ty); if (e < od) { od = e; o = q; } } if (o) { const ax = tx - o.x, ay = ty - o.y, al = Math.hypot(ax, ay) || 1, push = (4.2 - od) * TUNE('SEPK', 0.8); tx += ax / al * push; ty += ay / al * push; } } /* Anspielstation löst sich vom Gegenspieler: 3,5–5 m Abstand */
        if (S.gkB && S.car && S.car.pos === 'TW' && S.car._side === m._side && M.clock - S.gkB > 1.2 && M.clock - S.gkB < 6 && TUNE('GKCA', 1)) { const [mu, mv] = toT(m._side, m.x, m.y); if (mv < 40) { let o = null, od = 5; for (const q of onS(M.T[1 - m._side])) { const e = dist(q, m); if (e < od) { od = e; o = q; } } if (o) { const k = (m.id + Math.floor(S.gkB)) % 2; if (k) { const ax = m.x - o.x, ay = m.y - o.y, al = Math.hypot(ax, ay) || 1; tx = m.x + ax / al * 4; ty = m.y + ay / al * 4; } else { const gx = S.car.x - m.x, gy = S.car.y - m.y, gl = Math.hypot(gx, gy) || 1; tx = m.x + gx / gl * 3; ty = m.y + gy / gl * 3; } urg = 0.95; tag = k ? 'absetzen' : 'entgegen'; } } } /* Torwart hält den Ball gegen Mann-gegen-Mann-Pressing: kurze Gegenbewegung, um sich freizulaufen */
        // Abseits vermeiden (außer im Lauf, der gerade startet)
        const bvA = toT(T.side, b.x, b.y)[1]; const lim = Math.max(offV, bvA); const [u, v] = toT(T.side, tx, ty); if (v > lim - 0.5 && v > 52 && !(m.run && m.run.until > M.clock)) { const [X, Y] = frT(T.side, u, Math.max(52, lim - 0.8)); tx = X; ty = Y; }
      } else {
        tag = m.inLine ? 'Kette' : (T._stays && T._stays.has(m)) ? 'vorn' : 'Block';
        if (m.chaseT && m.chaseT[2] > M.clock && !S.car) { tx = m.chaseT[0]; ty = m.chaseT[1]; urg = 1; tag = 'holen'; }
        else if (sbn.has(m)) { const c = sbn.get(m); tx = c[0]; ty = c[1]; urg = 1; tag = 'Schussbahn'; }
        else if (m === p1) { // anlaufen mit Deckungsschatten: zwischen Ball, Tor und dem gefährlichsten Passweg
          const car = S.car; const [gx, gy] = frT(T.side, 34, 0); const d = Math.hypot(car.x - gx, car.y - gy) || 1; let ux = (gx - car.x) / d, uy = (gy - car.y) / d;
          let kr = null, kv = 0; for (const q of onS(M.T[As])) { if (q === car || q.pos === 'TW') continue; const e = dist(q, car); if (e < 5 || e > 25) continue; const [qu, qv] = toT(As, q.x, q.y); const z = zVm(qu, qv); if (z > kv) { kv = z; kr = q; } }
          let arc = 0.4; { const [cuA, cvA] = toT(As, car.x, car.y); if (cvA < 52 && (m.pos === 'ST' || m.pos === 'LA' || m.pos === 'RA' || m.pos === 'LM' || m.pos === 'RM' || m.pos === 'ZOM')) { /* Bogenlauf der vorderen Reihe: der Flügel läuft von außen nach innen an und nimmt den Außenverteidiger in den Deckungsschatten, der Stürmer trennt die Innenverteidiger – der Ball soll ins dichte Zentrum */
            const [muA] = toT(As, m.x, m.y); const wing = m.pos !== 'ST' && m.pos !== 'ZOM'; const sd0 = muA < cuA ? -1 : 1; let bq = null, be = 30;
            for (const q of onS(M.T[As])) { if (q === car) continue; const [qu, qv] = toT(As, q.x, q.y); const e = dist(q, car); if (e < 5 || e > 30) continue; if (wing ? ((qu - cuA) * sd0 > 5 && Math.abs(qu - 34) > 18 && qv > cvA - 12) : ((q.pos === 'IV' || q.pos === 'TW') && (qu - cuA) * sd0 > 3 && qv < cvA + 8)) { if (e < be) { be = e; bq = q; } } }
            if (bq && dist(m, car) > 6) { kr = bq; arc = 0.5; } } } /* der Bogen gehört zum Anlauf – auf den letzten Metern steht der Presser wieder torseitig */
          if (toT(T.side, car.x, car.y)[1] < 27) arc = 0.12; /* vor dem eigenen Strafraum zählt nur eins: zwischen Ball und Tor stehen */
          if (kr && (m.ae || m.p.a)[AI.ant] > 45) { const e = dist(kr, car) || 1; ux = ux * (1 - arc) + (kr.x - car.x) / e * arc; uy = uy * (1 - arc) + (kr.y - car.y) / e * arc; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l; }
          // Stellen statt grätschen: auf Abstand bleiben, nach innen zustellen und zur Seitenlinie lenken – erst im richtigen Moment attackieren
          const [cuu] = toT(As, car.x, car.y); const inside = cuu < 34 ? 1 : -1; const [ix, iy] = (() => { const [a1, b1] = frT(As, cuu + inside * 0.8, 0); const [a0, b0] = frT(As, cuu, 0); return [a1 - a0, b1 - b0]; })();
          if (dist(m, car) < 3.2) { if (m._stC !== car) { m._stC = car; m._stT = M.clock; } } else m._stC = null; const stLim = TUNE('STL', 2.0) - (T.ins.pint - 50) / 120 - (T.ins.hart - 50) / 200 - (attr(m, 'zwk') - 60) / 150 + ({ stellen: 1.4, attacke: -1.1 }[T.ins.duell] || 0); const waited = m._stC === car && M.clock - m._stT > stLim;
          const go = S.heavy > M.clock || (As === 0 ? car.vy : -car.vy) < -1 || onS(T).some(q => q !== m && q.pos !== 'TW' && dist(q, car) < 4.5) || (toT(T.side, car.x, car.y)[1] < 30 && T.ins.duell !== 'stellen') || (T.ins.duell === 'attacke' && dist(m, car) < 4) || (TUNE('STG', 1) && (waited || (car.pos === 'TW' && !S.inHand))); /* nicht ewig davor stehen: nach kurzem Stellen wird attackiert, den Torwart läuft man direkt an */
          const delay = S.counter > M.clock && toT(T.side, car.x, car.y)[1] > 24 && !onS(T).some(q => q !== m && q.pos !== 'TW' && dist(q, car) < 7); // im Konter allein gegen den Ball: verzögern, nicht stechen
          const gpw = S.lossSide === T.side && M.clock - S.lossAt < 4; const sd = delay ? 3 : go ? 0.9 : (TUNE('JSD', 1) && !gpw ? 2.4 + (60 - T.ins.hart) / 150 : 1.6 + (100 - T.ins.hart) / 120); /* Stellen: auf ~2,5 m abbremsen (außer im Gegenpressing-Fenster) */
          tx = car.x + ux * sd + ix; ty = car.y + uy * sd + iy; urg = !go && !delay && TUNE('JSD', 1) && dist(m, car) < 5 ? 0.6 : 1; tag = delay ? 'verzögern' : go ? 'Attacke' : 'Stellen'; if (car.pos === 'TW' && S.inHand) { tx = car.x + ux * 9; ty = car.y + uy * 9; urg = 0.4; tag = 'Abstand'; }
          else if (TUNE('CUT', 1)) { const v = Math.hypot(car.vx, car.vy), f = (m.x - car.x) * (gx - car.x) / d + (m.y - car.y) * (gy - car.y) / d, gv = (car.vx * (gx - car.x) + car.vy * (gy - car.y)) / d; if (gv > 3 && v > 3.8 && dist(m, car) > 2.6 && f < 2.5) { const w = 0.55, c = cutOff(m, car, car.x + (car.vx / v * w + (gx - car.x) / d * (1 - w)) * 30, car.y + (car.vy / v * w + (gy - car.y) / d * (1 - w)) * 30, v + 0.2, Math.min(28, d - 2)); if (c && c[3] > 1.5) { tx = c[0]; ty = c[1]; urg = 1; tag = 'Weg ab!'; } } } } /* überlaufen oder von der Seite: nicht im Bogen hinterher, sondern dorthin, wo sich die Wege treffen */
        else if (m === stell) { const car = S.car, [gx, gy] = frT(T.side, 34, 0), dg = Math.hypot(gx - car.x, gy - car.y) || 1, ux = (gx - car.x) / dg, uy = (gy - car.y) / dg, dz = toT(T.side, car.x, car.y)[1], e = dist(m, car), f = (m.x - car.x) * ux + (m.y - car.y) * uy;
          const hart = dz < TUNE('KSTZ', 32) || (p1 && dist(p1, car) < 3.5) || (stell2 && dist(stell2, car) < 7), sd = hart ? 0.9 : 2.4; /* weit weg: zum Kreuzungspunkt sprinten; nah dran: torseitig vor dem Ballführenden stellen bzw. attackieren */
          const z = e > 6 ? clamp(S.stZ || 4, 2, dg - 2) : Math.min(dg - 1.5, sd + (f < 0.8 ? 0.8 : 0)); if (e > 6) m._stl = m._stl ? 2 : 0; else if (m._stl === 2) m._stl = 1; const [lx, ly] = e > 6 && S.stU ? S.stU : [ux, uy]; tx = car.x + lx * z; ty = car.y + ly * z; urg = 1; tag = hart || f < 0.5 ? 'Attacke' : 'Stellen'; }
        else if (m === stell2) { const car = S.car, [gx, gy] = frT(T.side, 34, 0), dg = Math.hypot(gx - car.x, gy - car.y) || 1, k = clamp(dg * 0.28, 3.4, 8); tx = car.x + car.vx * 0.5 + (gx - car.x) / dg * k; ty = car.y + car.vy * 0.5 + (gy - car.y) / dg * k; urg = 0.95; tag = 'Absichern'; }
        else if (m === p2) { const car = S.car; tx = (car.x + m.bx) / 2; ty = (car.y + m.by) / 2; urg = 0.8; tag = 'Doppeln'; if (S.lossSide === T.side && M.clock - S.lossAt < 5 && T.ins.verl === 'gegenpress') { tx = car.x + (m.x - car.x) * 0.15; ty = car.y + (m.y - car.y) * 0.15; urg = 1; tag = 'Jagen'; } /* Gegenpressing: der Zweite geht mit auf den Ball, nicht in die Absicherung */ if (toT(T.side, car.x, car.y)[1] < 27) { const [gx2, gy2] = frT(T.side, 34, 0); const dg2 = Math.hypot(car.x - gx2, car.y - gy2) || 1; tx = car.x + (gx2 - car.x) / dg2 * 3.4; ty = car.y + (gy2 - car.y) / dg2 * 3.4; urg = 1; tag = 'Schussbahn'; } /* der Zweite stellt die Schussbahn zu */ }
        else if (m === pAir) { const k = airBox ? 1.6 : 2.6; const dg = Math.hypot(b.x1 - gxA, b.y1 - gyA) || 1; tx = b.x1 + (gxA - b.x1) / dg * k; ty = b.y1 + (gyA - b.y1) / dg * k; urg = airBox ? 1 : 0.7; tag = airBox && TUNE('SBA', 1) ? 'Schussbahn' : 'Anlaufen'; }
        else if (m === pAir2) { const k = 4.5; const dg = Math.hypot(b.x1 - gxA, b.y1 - gyA) || 1; tx = b.x1 + (gxA - b.x1) / dg * k; ty = b.y1 + (gyA - b.y1) / dg * k; urg = airBox && TUNE('SBA', 1) ? 1 : 0.85; tag = airBox && TUNE('SBA', 1) ? 'Schussbahn' : 'Absichern'; } /* Pressing auf den Pass: der Nächste läuft schon an, während der Ball unterwegs ist */
        else if (m === gp3) { const car = S.car; tx = car.x + (rnd() - 0.5) * 3; ty = car.y + (rnd() - 0.5) * 3; urg = 1; tag = 'Jagen'; }
        else if (mark.has(m)) { const c = mark.get(m); tx = c[0]; ty = c[1]; urg = c[2] ? 1 : 0.85; tag = c[2] ? 'Läufer' : 'Decken'; } /* startet der Gegenspieler in die Tiefe, sprintet sein Bewacher mit */
        else if (cover.has(m)) { const c = cover.get(m); tx = c[0]; ty = c[1]; urg = 0.75; tag = 'Absichern'; }
        else {
          // Läufe in die Tiefe verfolgen
          const run = trackRunner(M, m, T);
          if (run) { tx = run[0]; ty = run[1]; urg = 1; tag = 'Läufer'; }
          else if (S.car && !m.inLine && b.st === 'car') { // Passweg lesen: sich in die Linie zum gefährlichsten Gegenspieler im eigenen Rücken schieben
            const c = S.car; const [, mv] = toT(T.side, tx, ty); let kr = null, kd = 11; for (const q of onS(M.T[As])) { if (q === c || q.pos === 'TW') continue; const d = Math.hypot(q.x - tx, q.y - ty); if (d < kd && toT(T.side, q.x, q.y)[1] < mv + 1) { kd = d; kr = q; } }
            if (kr && dist(c, kr) > 7) { const w = 0.15 + (m.ae || m.p.a)[AI.ant] / 400; tx += (c.x + (kr.x - c.x) * 0.72 - tx) * w; ty += (c.y + (kr.y - c.y) * 0.72 - ty) * w; } }
          if (!run && M.clock - S.posAt < 4 && S.lossSide === T.side) { const ahead = toT(T.side, m.x, m.y)[1] > toT(T.side, b.x, b.y)[1] - 3; urg = ahead ? (T.ins.verl === 'gegenpress' ? 0.75 : 0.9) : 0.25; } // Umschalten nach Ballverlust: wer vor dem Ball ist, sprintet zurück
          if (!run && m.inLine && TUNE('KRU', 1)) { const zv = toT(T.side, m.x, m.y)[1] - toT(T.side, tx, ty)[1]; if (zv > 3) urg = Math.max(urg, clamp(0.3 + (zv - 3) * TUNE('KRUS', 0.05), 0.3, TUNE('KRUM', 0.8))); } /* die Kette läuft zurück auf ihre Höhe, statt zu gehen */
        }
        // Rücklauf: bricht einer durch (z. B. außen), wird neben dem Ball her zurückgesprintet statt getrabt
        if (urg < 1 && b.st !== 'air') { const [, mv] = toT(T.side, m.x, m.y); const [, bvD] = toT(T.side, b.x, b.y); const [, tvD] = toT(T.side, tx, ty);
          const car = S.car; const fwd = car ? -(T.side === 0 ? car.vy : -car.vy) : 0; // Tempo des Ballführenden Richtung unser Tor
          const gap = Math.hypot(tx - m.x, ty - m.y);
          if (bvD < 55 && (fwd > 3 || S.counter > M.clock) && (mv > bvD - 4 || (m.inLine && tvD < mv - 4)) && gap > 3) { urg = mv > bvD || TUNE('RSP', 1) && (S.counter > M.clock || fwd > 4.5) && mv > bvD - 9 ? 1 : Math.max(urg, 0.85); m._rsp = M.clock; if (tag === 'Kette' || tag === 'Block') tag = 'zurück!'; }
          else if (bvD < 45 && mv > bvD + 1.5 && tvD < mv - 3 && gap > 3 && !(T._stays && T._stays.has(m))) urg = Math.max(urg, 0.82); /* überspielt und der Ball liegt vor dem eigenen Strafraum: zügig hinter den Ball zurück, nicht traben */ }
      }
      if (!tag && att && !dead && m.rot && m.rot.until > M.clock && m.rot.pa === S.posAt) tag = m.rot.k;
      if (!tag && att && !dead) tag = m.job ? ({ kurz: 'kurz', sicher: 'Sicher', zwischen: 'Zwischen', tiefe: 'Tiefe', tiefe2: 'Lauf 8', breite: 'Breite', ring: 'Ring', rueck: 'Rückraum', box: 'Box', rest: 'Rest', staff: 'Raum', frei: 'Freigeist' }[m.job.k] || '') : 'Raum';
      { const DB = TUNE('DEB', 0.6); if (DB && !dead && urg < 0.75 && SOFT_T.has(tag) && SOFT_T.has(m.tk) && m.tk !== tag && m.lastT && !(S.lossAt && M.clock - S.lossAt < 0.6) && !(S.posAt && M.clock - S.posAt < 0.6)) { if (!m.pend || m.pend.tag !== tag) m.pend = { tag, t: M.clock }; if (M.clock - m.pend.t < DB) { tx = m.lastT[0]; ty = m.lastT[1]; urg = Math.min(urg, m.lastT[2]); tag = m.tk; } } else m.pend = null; m.lastT = [tx, ty, urg]; } /* Rollen nicht flackern lassen: ein Wechsel zwischen ruhigen Aufgaben muss sich erst kurz bestätigen */
      m.tk = tag;
      if (!dead && urg < 0.3 && !(m.pos === 'TW' && m._gkw) && m.tx != null && m !== S.car && Math.hypot(tx - m.tx, ty - m.ty) < 3.5 && Math.hypot(m.x - m.tx, m.y - m.ty) < 5) { tx = m.tx; ty = m.ty; } // kleine Zielverschiebungen ignorieren: nicht ständig nachjustieren
      if (!dead && m._side !== As && m.pos !== 'TW' && urg < 0.8) { const gp = Math.hypot(tx - m.x, ty - m.y); const bvB = toT(m._side, b.x, b.y)[1]; if (bvB < 45 && gp > 11) urg = Math.max(urg, gp > 17 ? 0.6 : 0.4); } // gegen den Ball wird in die Ordnung gelaufen, nicht getrabt
      if (!dead && m._side !== As && S.lossSide === m._side && T.ins.verl === 'gegenpress' && M.clock - S.lossAt < 3.5 + (TUNE('GPX', 1) ? clamp((T.ins.press - 60) / 25, 0, 1) * 1.5 : 0) && m !== p1 && m !== p2 && m !== gp3 && m.pos !== 'TW' && !m.inLine && Math.hypot(m.x - b.x, m.y - b.y) < (TUNE('TAC2', 1) ? 17 : 14) + (TUNE('GPX', 1) ? clamp((T.ins.press - 60) / 25, 0, 1) * 5 : 0)) { const gk2 = TUNE('TAC2', 1) ? 0.32 : TUNE('GPX', 1) ? 0.55 - clamp((T.ins.press - 60) / 25, 0, 1) * 0.12 : 0.55; tx = b.x + (m.x - b.x) * gk2; ty = b.y + (m.y - b.y) * gk2; urg = 0.78 + (TUNE('GPX', 1) ? clamp((T.ins.press - 60) / 25, 0, 1) * 0.12 : 0); /* je höher das Pressing eingestellt ist, desto länger, weiter und enger wird nach Ballverlust zugestellt */ tag = 'Zustellen'; } /* Gegenpressing: wer in Ballnähe ist, zieht den Raum um den Ball zu – drei, vier Mann im Umkreis von zehn Metern */
      else if (!dead && m._side !== As && S.lossSide === m._side && m !== p1 && m !== p2 && m !== gp3 && m !== stell && m.pos !== 'TW' && M.clock - S.posAt < (0.5 + (100 - (m.ae || m.p.a)[AI.ant]) / 70 + (100 - (m.ae || m.p.a)[AI.ent]) / 140) * (T.ins.verl === 'gegenpress' ? 1.9 : T.ins.verl === 'kalkuliert' ? 1.35 : 1) * (TUNE('SSB', 1) && toT(m._side, b.x, b.y)[1] < 32 ? 0.35 : 1)) urg = Math.min(urg, 0.3); /* vor dem eigenen Tor ist jeder sofort wach */ /* wer auf Gegenpressing gepolt ist, schaltet später auf Rückzug um */ // Schrecksekunde nach dem Ballverlust: Umschalten braucht einen Moment
      { const CM = TUNE('CMT', 0); if (CM && !dead && urg < 0.6 && CMT_TAGS.has(tag) && m.cmt && m.cmt.tag === tag && Math.hypot(tx - m.cmt.x, ty - m.cmt.y) < CM && M.clock - m.cmt.t < TUNE('CMTT', 1.4)) { tx = m.cmt.x; ty = m.cmt.y; } else m.cmt = { x: tx, y: ty, t: M.clock, tag }; } /* Spieler entscheiden sich für einen Platz und gehen hin, statt jedem halben Meter Ballbewegung hinterherzuzucken */
      if (TUNE('GKSEP', 1) && S.car && S.car.pos === 'TW' && !S.inHand && m._side === S.car._side && m !== S.car && Math.hypot(S.car.vx || 0, S.car.vy || 0) > 1.4) { const g = S.car, e = Math.hypot(tx - g.x, ty - g.y); if (e < 8) { const ax = tx - g.x, ay = ty - g.y, l = Math.hypot(ax, ay) || 1; tx = g.x + ax / l * 8; ty = g.y + ay / l * 8; } } /* Torwart dribbelt an: Mitspieler machen Platz statt entgegenzulaufen */
      if (S.inHand && S.car && S.car.pos === 'TW' && m._side !== S.car._side) { const g = S.car, e = Math.hypot(tx - g.x, ty - g.y), en = Math.hypot(m.x - g.x, m.y - g.y); if (e < 6 || en < 4) { const ax = (en > 0.3 ? m.x - g.x : tx - g.x), ay = (en > 0.3 ? m.y - g.y : ty - g.y), l = Math.hypot(ax, ay) || 1; tx = g.x + ax / l * 6.5; ty = g.y + ay / l * 6.5; urg = Math.max(urg, 0.35); tag = 'Abstand'; } } /* Torwart mit dem Ball in den Händen: niemand bleibt bei ihm stehen */
      if (TUNE('SHD', 1) && !dead && m._side === As && S.car && S.car._side === As && m !== S.car && m.pos !== 'TW' && !(m.run && m.run.until > M.clock) && urg < 0.85) { const c = S.car, lx = tx - c.x, ly = ty - c.y, L2 = lx * lx + ly * ly, Ld = Math.sqrt(L2); if (Ld > 6 && Ld < 32) { for (const o of onS(M.T[1 - As])) { let t = ((o.x - c.x) * lx + (o.y - c.y) * ly) / L2; if (t < 0.25 || t > 0.92) continue; const px = c.x + lx * t, py = c.y + ly * t, dd = Math.hypot(o.x - px, o.y - py); if (dd > 1.3) continue; const nx = -ly / Ld, ny = lx / Ld, sg = ((o.x - px) * nx + (o.y - py) * ny) > 0 ? -1 : 1, sh = (TUNE('SHDK', 2.8) - dd) * (0.6 + 0.4 * t); tx += nx * sg * sh; ty += ny * sg * sh; m.shd = M.clock; break; } } } /* aus dem Deckungsschatten: steht ein Gegner genau auf der Passlinie zum Ballführenden, verschiebt sich der Mitspieler seitlich, bis die Linie frei ist (Dreieck statt Versteckspiel) */
      const fc = TUNE('FRL', 0) && !dead && m._side === As ? S.car && S.car._side === As ? S.car : b.st === 'air' && b.to && b.to._side === As && b.from && b.from._side === As ? { id: b.to.id, x: b.x1, y: b.y1, m: b.to } : null : null; /* schon waehrend der Pass rollt: frei sein fuer den, der ihn gleich hat */ if (fc && m !== fc && m !== fc.m && m.pos !== 'TW' && !(m.run && m.run.until > M.clock) && urg < 0.95) { const c = fc, d0 = Math.hypot(tx - c.x, ty - c.y); const fv = toT(As, c.x, c.y)[1], mv = toT(As, tx, ty)[1]; if (d0 > 5 && d0 < TUNE('FRW', 27) && fv < TUNE('FRV', 64) && mv < TUNE('FRZ', 78)) { /* im letzten Drittel zählen Strafraum und Tiefe, nicht die bequeme Anspielstation */ const F = m.frl; if (!F || F.c !== c.id || M.clock - F.t > 0.7) m.frl = frlOrt(M, m, c, tx, ty, F && F.c === c.id ? F : null); const f = m.frl; tx = clamp(tx + f.x, 1, 67); ty = clamp(ty + f.y, 1, 104); if (f.x || f.y) urg = Math.max(urg, f.g); } }
      if (lz && lz.m === m && urg < 0.95 && !(m.recv && b.to === m)) { const [u, v] = toT(T.side, tx, ty); if (v < lz.v) { const [X, Y] = frT(T.side, u, lz.v); tx = X; ty = Y; } const w = toT(T.side, m.x, m.y)[1]; if (lz.v > w + 3) urg = Math.max(urg, clamp(0.4 + (lz.g - 6) * 0.05, 0.4, 0.75)); }
      if (!dead && m._side === As && S.car && S.car._side === As && m !== S.car && !(m.run && m.run.until > M.clock) && !m.recv && m.pos !== 'TW' && RO_TAGS.has(tag)) { const bv = toT(As, b.x, b.y)[1], w = clamp((bv - 18) / 15, 0, 1) * clamp((84 - bv) / 12, 0, 1); if (w > 0) { let [u, v] = toT(As, tx, ty); if (S._ovT !== M.clock) { S._ovT = M.clock; S._ov = offsideV(M, As); } const R = PROLES[m.role], rb = R && R.b && (R.b[m.duty] || R.b[R.d[0]]), mt = RO_MIT[GROUP[m.pos]] || [0, 10], r1 = rb ? rb[1] - mt[1] : 0, r0 = rb ? rb[0] - mt[0] : 0;
        const dv = (ATV_TAGS.has(tag) ? TUNE('ATV', 4) * clamp(1 + r1 / 14, 0, 2) : 0) + clamp(r1, -16, 16) * TUNE('RHO', 0.4) + ((AUD_B[GROUP[m.pos]] || {})[m.duty] || 0) * TUNE('AUD', 1), v2 = dv > 0 ? Math.max(v, Math.min(S._ov - 0.8, v + dv * w)) : Math.max(Math.min(v, 12), v + dv * w); const sg = u < 34 ? -1 : 1, du = -r0 * TUNE('RBO', 0.3) * w * (Math.abs(u - 34) > 4 || r0 < 0 ? 1 : 0), wf = 1 + TUNE('WBR', 0.3) * (M.T[As].ins.width - 52) / 100 * w; const u2 = clamp(34 + sg * Math.max(0, Math.abs(u - 34) * wf + du), 2, 66); if (v2 !== v || u2 !== u) { const q = frT(As, u2, v2); tx = q[0]; ty = q[1]; } } } /* mehr Leute vor den Ball (echte Teams haben im Mittelfeld ein bis anderthalb Anspielstationen mehr), aber je nach Rolle und Auftrag: der Abräumer bleibt, der Schattenstürmer geht. Breite folgt der Mannschaftstaktik */
      if (!dead && m._side !== As && (tag === 'Block' || tag === 'vorn' || tag === 'Konter') && m !== p1 && m !== p2 && S.car && !(S.counter > M.clock)) { const d = ((AUD_G[GROUP[m.pos]] || {})[m.duty] || 0) * TUNE('AUDG', 1); if (d) { const [u, v] = toT(m._side, tx, ty), q = frT(m._side, u, clamp(v + d * clamp((v - 14) / 16, 0, 1), 6, 90)); tx = q[0]; ty = q[1]; } } /* gegen den Ball: wer verteidigen soll, arbeitet tiefer mit nach hinten */
      { const ZT = TUNE('ZT', 3); if (ZT && !dead && m._side === As && !(m.run && m.run.until > M.clock) && !m.recv && m !== S.car && ZT_TAGS.has(tag)) { const z = m._zt; if (z && z[2] === S.posAt && M.clock - z[3] < 0.7) { const k = 1 - Math.exp(-(M.clock - z[3]) / ZT); z[0] += (tx - z[0]) * k; z[1] += (ty - z[1]) * k; z[3] = M.clock; tx = z[0]; ty = z[1]; } else m._zt = [tx, ty, S.posAt, M.clock]; } else m._zt = null; } /* Zielträgheit: Mitspieler ohne Ball suchen sich einen Platz und bleiben dabei. Vorher sprang das Laufziel fast jede Sekunde um mehr als vier Meter, alle rannten hin und her (echte Trackingdaten: weniger als halb so viele schnelle Läufe) */
      if (TUNE('SBL', 1) && !dead && m._side !== As && m.pos !== 'TW' && S.car && b.st === 'car' && SBL_TAGS.has(tag)) { const [bu, bv3] = toT(m._side, b.x, b.y); if (bv3 < TUNE('SBLD', 27) && Math.abs(bu - 34) < 24) { if (S._sbT !== M.clock) { S._sbT = M.clock; S._sbN = [0, 0]; } const [mu, mv3] = toT(m._side, m.x, m.y), lu = y => 34 + (bu - 34) * y / Math.max(1, bv3), y = clamp(mv3, Math.min(3, bv3 * 0.35), bv3 * 0.75), e = Math.hypot(mu - lu(y), mv3 - y); if (mv3 < bv3 + 1 && e < TUNE('SBLW', 7) && S._sbN[m._side] < 2) { const k = S._sbN[m._side]++, q = frT(m._side, lu(y) + (k ? (mu > lu(y) ? 1.1 : -1.1) : 0), y); tx = q[0]; ty = q[1]; urg = Math.max(urg, e > 1.2 ? 1 : 0.6); tag = 'Schussbahn'; } } } /* vor dem eigenen Tor stellen sich die zwei Nächsten in die Linie zwischen Ball und Tor */
      if (!dead && m._side !== As && S.car && b.st === 'car' && m.pos !== 'TW' && S.car.pos !== 'TW' && TUNE('ZWA', 2.9)) { if (S._nvT !== M.clock) { S._nvT = M.clock; let bd = 99; S._nv = null; for (const q of onS(T)) if (q.pos !== 'TW') { const d = dist(q, S.car) - (q === S._nvA ? 0.5 : 0); if (d < bd) { bd = d; S._nv = q; } } S._nvA = S._nv; } const c = S.car, R = TUNE('ZWA', 2.9); if (m !== S._nv && (S._nv && dist(S._nv, c) < 2.4) && toT(m._side, c.x, c.y)[1] > 15) { const dx = tx - c.x, dy = ty - c.y, e = Math.hypot(dx, dy); if (e < R) { const g = frT(m._side, 34, 0); let ux = m.x - c.x, uy = m.y - c.y, l = Math.hypot(ux, uy) || 1; ux = ux / l * 0.6; uy = uy / l * 0.6; const k = Math.hypot(g[0] - c.x, g[1] - c.y) || 1; ux += (g[0] - c.x) / k * 0.4; uy += (g[1] - c.y) / k * 0.4; l = Math.hypot(ux, uy) || 1; tx = c.x + ux / l * R; ty = c.y + uy / l * R; } } } /* einer greift an, der zweite sichert mit Abstand und macht den Passweg zu. Echte Trackingdaten: zweiter Mann näher als 2 m nur in 4 Prozent der Zweikämpfe */
      if (b.st === 'shot') { S._shT = M.clock; S._shS = b.side; } else if (S._shT != null && M.clock - S._shT < 3.4 && m.pos !== 'TW' && (dead || S.inHand) && !(S.rs && (S.rs.kind === 'ko' || S.rs.taker === m)) && TUNE('NSC', 1)) { const e = M.clock - S._shT, q = (m.id * 37 % 100) / 125, at = m._side === S._shS, L = (at ? 2.3 : 1.5) * TUNE('NSL', 1); if (e > q && e < q + L && toT(S._shS, m.x, m.y)[1] > 66) { if (m.id * 13 % 100 < TUNE('NSA', 40)) { tx = m.x + (m.vx || 0) * 0.6; ty = m.y + (m.vy || 0) * 0.6; urg = Math.min(urg, 0.08); } else { const l = Math.hypot(tx - m.x, ty - m.y); if (l > 2.5) { tx = m.x + (tx - m.x) / l * 2.5; ty = m.y + (ty - m.y) / l * 2.5; } urg = Math.min(urg, 0.2); } } } /* nach dem vergebenen Schuss läuft jeder erst aus und sackt kurz durch, jeder mit eigener Verzögerung. Echte Trackingdaten (583 Messungen): 2,3 m/s beim Schuss, 1,4 nach zwei Sekunden, danach wird zurückgetrabt */
      m._rspN = !dead && TUNE('RSP', 1) && m._rsp === M.clock; m._oek = dead || m._side !== As && TUNE('ORU', 1) && (S.counter > M.clock || toT(m._side, m.x, m.y)[1] > toT(m._side, b.x, b.y)[1] - 2 && urg > 0.4) ? 0 : m._side !== As && (urg > 0.65 || tag !== 'Block' && tag !== 'Kette') ? 2 : 1; /* wer deckt, absichert oder zurückläuft, zieht schneller an */ m.tx = tx; m.ty = ty; m.urg = (!dead && m._side !== As && Math.hypot(m.x - b.x, m.y - b.y) < 13) ? Math.max(urg, 0.15) : urg; if (!dead && m._side !== As && m.pos !== 'TW' && M.T[m._side].rausU > M.clock) { const v0 = toT(m._side, m.x, m.y)[1], v1 = toT(m._side, tx, ty)[1]; if (v0 < 19 && v1 > v0 + 1) m.urg = Math.max(m.urg, 0.92); }
      if (TUNE('AHU', 1) && !dead && m._side === As && S.car && S.car._side === As && m !== S.car && m.pos !== 'TW' && m.urg < 0.6) { const cvA = toT(As, S.car.x, S.car.y)[1], mv0 = toT(As, m.x, m.y)[1], tv0 = toT(As, tx, ty)[1]; if (tv0 > cvA + 3 && mv0 < tv0 - 5) m.urg = Math.max(m.urg, clamp(0.35 + (tv0 - mv0 - 5) * 0.03, 0.35, 0.6)); } /* wer vorn eine Aufgabe hat, aber noch hinter dem Ball hängt, schiebt zügig nach – nicht hinterhertraben */ // nur in Ballnähe immer auf Spannung
    }
  }
  // Nicht alle auf den Ballführenden: höchstens zwei (bei Pressing-Auslöser drei) gehen drauf, der Rest hält die Ordnung
  if (S.car && !dead) {
    const car = S.car; const D = M.T[1 - As]; const lim = D.trigU > M.clock ? 3 : 2;
    const near = onS(D).filter(m => m.pos !== 'TW' && m !== p1 && m !== stell && m !== stell2 && !sbn.has(m) && Math.hypot(m.tx - car.x, m.ty - car.y) < 7).sort((a, c) => dist(a, car) - dist(c, car));
    near.slice(Math.max(0, (p1 ? lim - 1 : lim) - (stell ? 1 : 0))).forEach(m => { if (m.bx != null) { m.tx = m.bx; m.ty = m.by; m.urg = Math.min(m.urg, 0.4); m.tk = m.inLine ? 'Kette' : 'Block'; } });
  }
  S.p1 = p1;
  // Abstände: Mitspieler stehen sich nicht auf den Füßen (außer direkt am Ball)
  if (!dead) for (const T of M.T) {
    const L = onS(T).filter(m => m.pos !== 'TW' && m !== S.car && m !== p1 && m !== p2 && m !== gp3 && m !== stell && m !== stell2 && !sbn.has(m) && !chase.has(m) && !(m.recv && b.st === 'air'));
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], c = L[j]; const dx = c.tx - a.tx, dy = c.ty - a.ty; const d = Math.hypot(dx, dy); const minD = T.side === As ? 7 : (Math.abs(S.b.y - (T.side === 0 ? 0 : PLEN)) > 26 ? 5.5 : 3.5); /* gegen den Ball: keine Dreierhaufen im Mittelfeld, nur vor dem eigenen Tor wird es eng */
      if (d < minD) { const k = (minD - d) / 2 / (d || 1); const ex = d ? dx * k : 1.5, ey = d ? dy * k : 0; a.tx = clamp(a.tx - ex, 1, 67); a.ty = clamp(a.ty - ey, 1, 104); c.tx = clamp(c.tx + ex, 1, 67); c.ty = clamp(c.ty + ey, 1, 104); }
    }
  }
}
function trackRunner(M, m, T) {
  const wing = m.pos === 'LA' || m.pos === 'RA' || (m.pos === 'ZM' && m.duty !== 'off');
  if (!(m.pos === 'IV' || m.pos === 'LV' || m.pos === 'RV' || m.pos === 'ZDM' || wing)) return null;
  if (wing && m.duty === 'off' && rnd() < 0.5) return null;
  const A = M.T[1 - T.side]; let best = null, bd = wing ? 20 : 12;
  for (const o of onS(A)) { if (!o.run || o.run.until < M.clock) continue; if (wing && o.run.kind !== 'hinter') continue; const d = dist(o, m); if (d < bd) { bd = d; best = o; } }
  if (!best) return null;
  if (m.inLine) { // Kettenspieler: Läufe vor der Linie bleiben im Abseits; nur wer hinter die Kette startet, wird begleitet – und die ganze Linie fällt mit
    const [, rv] = toT(T.side, best.run.x, best.run.y); const [, ov] = toT(T.side, best.x, best.y);
    if (T.lineS != null && ov > T.lineS + 0.5 && T.ins.falle !== 'aus') return null; // steht/startet im Abseits
    if (T.lineS != null && rv < T.lineS - 2) { const car = M.S.car; const pressed = car && car._side !== T.side && nearestOpp(M, car._side, car.x, car.y) < 2.5; // Ballführender unter Druck: Linie darf halten
      if (!pressed) T.lineDrop = [Math.max(7, rv - 1, T.lineS - 12), M.clock + 1.4]; if (ov > T.lineS - 3) return null; } // die ganze Kette fällt gemeinsam; mitlaufen nur, wenn er schon durch ist
  }
  if (!wing) { // Übergeben/Übernehmen: nur der Verteidiger, in dessen Raum der Lauf geht, verfolgt ihn
    const rx = best.run.x, ry = best.run.y; const dm = Math.hypot(m.x - rx, m.y - ry);
    for (const q of onS(T)) { if (q === m || !(q.pos === 'IV' || q.pos === 'LV' || q.pos === 'RV' || q.pos === 'ZDM')) continue; if (Math.hypot(q.x - rx, q.y - ry) < dm - 3) return null; }
  }
  const re = ((m.ae || m.p.a)[AI.aty] + (m.ae || m.p.a)[AI.ste]) / 2; if (rnd() < 0.02 && re < 55) return null;
  const [gx, gy] = frT(T.side, 34, 0); const d = Math.hypot(best.x - gx, best.y - gy) || 1;
  let rx2 = best.x + (gx - best.x) / d * 1.5 + best.vx * 0.3, ry2 = best.y + (gy - best.y) / d * 1.5 + best.vy * 0.3;
  if (TUNE('CUT', 1)) { const v = Math.hypot(best.vx, best.vy); if (v > 4 && dist(m, best) > 3 && best.run) { const c = cutOff(m, best, best.run.x, best.run.y, v, 26); if (c && c[3] > 2) { rx2 = c[0] + (gx - best.x) / d * 0.8; ry2 = c[1] + (gy - best.y) / d * 0.8; } } } /* dem Läufer den Weg abschneiden, nicht hinterherlaufen */
  { const bb = M.S.b; const played = bb.st === 'air' && bb.to === best; /* ohne Zuspiel folgt niemand allein bis vors eigene Tor: höchstens ein paar Meter unter die Linie, den Rest regelt die Kette gemeinsam */
    if (!played && T.lineS != null) { const [u2, v2] = toT(T.side, rx2, ry2); const lim = T.lineS - (m.inLine ? 5 : 2); if (v2 < lim && toT(T.side, bb.x, bb.y)[1] > 30) { const [X, Y] = frT(T.side, u2, lim); rx2 = X; ry2 = Y; } } }
  return [rx2, ry2];
}
function gkOppCap(T, m, bv) { const base = (() => { const tw = T.ins.twh != null ? T.ins.twh : 50, lib = T.ins.twLib === 'mutig' ? 1 : T.ins.twLib === 'vor' ? -1 : 0; return clamp(9 + tw * 0.06 + lib * 3 + (attr(m, 'her') - 60) * 0.05 + (m.role === 'atw' ? 1 : 0), 6, 20); })(); if (bv == null) return base; /* Gegner noch in seiner Hälfte: 5–10 m höher erlaubt – kommt er über die Mittellinie und kann abschließen, geht der Torwart zurück */
  return bv > 52 ? Math.min(base + (bv - 52) * 0.4, base + 10) : clamp(base - (52 - bv) * 0.6, 5, base); }
function gkMut(T, m) { const I = T.ins, a = I.twAuf || 'auto'; if (a === 'klassisch') return 0; if (a === 'mit') return 0.6; if (a === 'libero') return 1; const cst = !T.user && T.c && T.c.coach ? T.c.coach.style : null; /* KI-Trainer: der Trainerstil bestimmt die Torwartrolle */ const sty = !TUNE('GKS', 1) ? 0 : cst ? ({ chaos: 0.9, ballbesitz: 0.5, gegenpress: 0.3 }[cst] || 0) : I.stil === 'kippen' ? 0.85 : I.aufbau === 'kurz' && I.geduld >= 65 ? 0.55 : I.aufbau === 'lang' || (I.line < 32 && I.press < 35) ? 0 : I.press >= 75 && I.line >= 60 ? 0.3 : 0; /* Auto: der Spielstil bestimmt, wie viel der Torwart mitspielt */ return clamp(Math.max(sty, clamp(((I.twh || 50) - 55) / 35, 0, 1) * 0.8) + (m && m.role === 'atw' ? 0.3 : 0) + (I.twLock === 'an' ? 0.1 : 0), 0, 1); } /* wie stark spielt der Torwart im Aufbau mit (0 = bleibt hinten, 1 = Libero bis 48 m) */
/* Torwart als sichere Station nach hinten: schiebt mit zur Ballseite, bleibt hinter dem Ball und sucht dort den freien Passweg.
   Schon während der Ball zum Mitspieler unterwegs ist, läuft er dorthin, wo der ihn gleich braucht. */
function gkSup(M, T, m, vI) {
  const S = M.S, b = S.b, side = T.side; let r = null; if (b.st === 'car' && S.car && S.car !== m && S.car._side === side) r = [S.car.x, S.car.y]; else if (b.st === 'air' && b.to && b.to !== m && b.to._side === side) r = [b.x1, b.y1]; if (!r) return null;
  const [ru, rv] = toT(side, r[0], r[1]); if (rv > 55) return null; const C = m.gks; if (C && M.clock >= C.t && M.clock - C.t < 0.35 && Math.hypot(C.r[0] - r[0], C.r[1] - r[1]) < 2.5) return C.p;
  const vM = Math.max(2.5, rv - 2.5), vT = clamp(vI, 2.5, vM), uI = 34 + clamp((ru - 34) * 0.5, -12, 12), [mu, mv] = toT(side, m.x, m.y); let best = null, bs = -99;
  for (const du of [0, -3, 3, -6, 6, -10, 10, -14, 14]) for (const dv of [0, -3, 3, -6]) { const u = clamp(uI + du, 12, 56), v = clamp(vT + dv, 2.5, vM), [X, Y] = frT(side, u, v), d = Math.hypot(X - r[0], Y - r[1]); if (d < 7 || d > 34) continue;
    const sc = passRisk(M, side, r[0], r[1], X, Y, 15) + Math.min(nearestOpp(M, side, X, Y), 12) * 0.035 - Math.abs(u - uI) * 0.016 - Math.abs(v - vT) * 0.02 - Math.hypot(u - mu, v - mv) * 0.008 - (C && C.p && Math.hypot(u - C.p[0], v - C.p[1]) > 3 ? 0.06 : 0); if (sc > bs) { bs = sc; best = [u, v]; } }
  m.gks = { t: M.clock, r, p: best }; return best; }
function keeperTarget(M, m, T) { const t = keeperTarget0(M, m, T); const S = M.S, b = S.b; const mut = TUNE('GKM', 1) ? gkMut(T, m) : 0;
  if (mut > 0 && (b.st === 'car' && S.car && S.car._side === T.side && S.car !== m || TUNE('GKSUP', 1) && b.st === 'air' && b.to && b.to._side === T.side) && !(S.posAt != null && M.clock - S.posAt < 3) && !(b.st === 'air' && b.to === m)) { /* eigener Ballbesitz: der Torwart ist Aufbauspieler – Höhe nach Drittel, seitlich mitpendeln, raus aus dem Deckungsschatten */
    const [bu, bv] = toT(T.side, b.x, b.y); let v = bv < 35 ? clamp(bv - 4, 6, 14) : bv <= 70 ? bv - 22 : clamp(bv - 32, 35, 48), u = bv < 35 && TUNE('GKTR', 1) && Math.abs(bu - 34) > 6 ? 34 - Math.sign(bu - 34) * clamp(Math.abs(bu - 34) * 0.3, 4, 7) : 34 + (bu - 34) * (bv < 35 ? 0.35 : bv <= 70 ? 0.55 : 0.4); /* IV am Ball im ersten Drittel: Torwart 4–7 m zur ballfernen Seite – echtes Passdreieck mit beiden IV */
    if (TUNE('GKSUP', 1)) { const t1 = toT(T.side, t[0], t[1]), vb = t1[1] + (v - t1[1]) * mut, q = gkSup(M, T, m, vb); if (q) { const w = Math.min(1, mut * 1.7), uu = q[0] * w + t1[0] * (1 - w), vv = q[1] * w + vb * (1 - w), [mu, mv] = toT(T.side, m.x, m.y), e = Math.hypot(uu - mu, vv - mv), [X, Y] = frT(T.side, uu, Math.max(0.5, vv)); return [X, Y, Math.max(t[2] || 0, e > 7 ? 0.9 : e > 3 ? 0.75 : e > 1.2 ? 0.5 : 0.3)]; } if (b.st === 'air') return t; }
    { const [cx, cy] = [S.car.x, S.car.y], [X0, Y0] = frT(T.side, u, v); for (const o of onS(M.T[1 - T.side])) { const dx = X0 - cx, dy = Y0 - cy, L = Math.hypot(dx, dy) || 1, k = ((o.x - cx) * dx + (o.y - cy) * dy) / (L * L); if (k < 0.1 || k > 0.95) continue; const lat = Math.abs((o.x - cx) * dy - (o.y - cy) * dx) / L; if (lat < 1.5) { const [ou] = toT(T.side, o.x, o.y); u = clamp(u + (ou > u ? -4 : 4), 10, 58); break; } } }
    const [, tv0] = toT(T.side, t[0], t[1]); v = tv0 + (v - tv0) * mut; const [, mv] = toT(T.side, m.x, m.y); const [X, Y] = frT(T.side, u * mut + toT(T.side, t[0], t[1])[0] * (1 - mut), Math.max(0.5, v)); return [X, Y, Math.max(t[2], Math.abs(mv - v) > 10 ? 0.85 : Math.abs(mv - v) > 4 ? 0.6 : 0.35)]; }
  return t; }
/* Flanke: der Torwart entscheidet beim Abflug, ob er herauskommt. Er kommt nur, wenn er rechtzeitig am Ball sein kann, sonst bleibt er auf der Linie. Danach läuft er wirklich hin, der Ball springt nicht mehr zu ihm */
function gkFlanke(M, m, T) {
  if (M.S.b.eck) { const n = onS(M.T[1 - T.side]).filter(q => dist(q, m) < 1.8).length; return M.S.b.eck === 2 || rnd() < clamp(0.80 + (attr(m, 'sbh') - 65) * 0.006 - n * 0.07, 0.35, 0.95) ? m : 0; }
  const S = M.S, b = S.b, [gu, gv] = toT(1 - T.side, b.x1, b.y1), D = Math.hypot(b.x1 - m.x, b.y1 - m.y), rem = b.T - (M.clock - b.t0), sbh = attr(m, 'sbh'); if (gv < TUNE('GKCV', 92.5) || Math.abs(gu - 34) > 12) return 0;
  const t = Math.max(0, D - 0.9) / (sprintOf(m) * 0.92) + 0.3 - (attr(m, 'her') - 60) / 400; if (t > rem) return 0;
  let eng = 0; if (S.cornerTk && TUNE('ECP', 1)) for (const q of onS(M.T[1 - T.side])) if (dist(q, m) < 2) eng++; /* Traube vor dem Torwart: er kommt schwerer heraus */
  return rnd() < (1 - 0.22 * Math.min(2, eng)) * (TUNE('GKCP', 0.2) + (sbh - 60) / 200 + clamp((rem - t) * 0.25, 0, 0.15)) * (b.low ? 0.6 : 1) * (S.cornerTk ? 0.75 : 1) ? m : 0;
}
function keeperTarget0(M, m, T) {
  const S = M.S; const b = S.b;
  if (TUNE('GKC', 1) && b.st === 'air' && b.kind === 'cross' && b.from && b.from._side !== T.side) { if (b.gkc == null) b.gkc = gkFlanke(M, m, T); if (b.gkc === m) return [b.x1, b.y1, 1]; }
  if (m.saveAt && m.saveAt.until > M.clock && b.st === 'shot') return [m.saveAt.x, m.saveAt.y, 1]; /* Parade: zum Ball */
  if (b.st === 'air' && b.to === m) return [b.x1, b.y1, 1]; // Zuspiel auf den Torwart: dem Ball entgegen
  const ownB = S.pos === T.side && !(S.car && S.car._side !== T.side); const fresh = ownB && S.posAt != null && M.clock - S.posAt < 6 && S.b.st !== 'dead'; /* Ball gerade erst gewonnen: noch nicht sicher – der Torwart rückt zögerlich nach */
  if (m.gkPlay > M.clock && ownB && b.st !== 'loose' && !fresh) return [m.bx, m.by, m.role === 'atw' ? 0.7 : 0.4];
  if (ownB && !fresh && b.st === 'car' && S.car !== m && T.buTW && M.clock - (T.buTWT || -9) < 0.6) return [T.buTW[0], T.buTW[1], 0.6]; /* Torwart rückt in die Aufbaulinie */
  // Ball hinter die Kette: Jeder Torwart läuft heraus, wenn er vor dem Angreifer am Ball ist
  if ((b.st === 'air' && b.from && b.from._side !== T.side && b.kind !== 'cross') || b.st === 'loose') {
    const Lx = b.st === 'air' ? b.x1 : b.x + b.vx * 0.7, Ly = b.st === 'air' ? b.y1 : b.y + b.vy * 0.7;
    const [lu, lv] = toT(T.side, Lx, Ly);
    const libF = T.ins.twLib === 'mutig' ? 1 : T.ins.twLib === 'vor' ? -1 : 0; const gvNow = toT(T.side, m.x, m.y)[1];
    const zone = Math.max((m.role === 'atw' ? 36 : 31) + libF * 4, libF > 0 ? gvNow + 15 : 0) - (b.st === 'loose' ? 6 : 0); /* mutig wie Neuer: der Radius wächst mit der Startposition – wer hoch steht, läuft auch weit vor dem Strafraum ab */
    if (lv < zone && lv > -1 && Math.abs(lu - 34) < 30) {
      const tG = Math.hypot(m.x - Lx, m.y - Ly) / (sprintOf(m) * 0.92) + 0.15 - ((m.ae || m.p.a)[AI.her] - 60) / 200;
      let tA = 99; for (const o of onS(M.T[1 - T.side])) { const t = Math.hypot(o.x - Lx, o.y - Ly) / sprintOf(o); if (t < tA) tA = t; }
      let tD = 99, qD = null; for (const q of onS(T)) { if (q === m) continue; const t = Math.hypot(q.x - Lx, q.y - Ly) / sprintOf(q) + (100 - (q.ae || q.p.a)[AI.ant]) / 400; if (t < tD) { tD = t; qD = q; } }
      const key = b.st === 'air' ? b.t0 : 'L' + Math.round(M.clock / 3);
      if (m.swKey !== key) { m.swKey = key; m.swErr = rnd() < (0.015 + Math.max(0, 75 - (m.ae || m.p.a)[AI.her]) / 900 + Math.max(0, 70 - (m.ae || m.p.a)[AI.ent]) / 1400) * (1 + libF * 0.4); } // Fehleinschätzung
      const defFirst = tD < tG - 0.2 && tD < tA - 0.1; // ein Verteidiger ist sicher vorher dran: zurück ins Tor, der Verteidiger geht hin
      if (defFirst && qD) qD.chaseT = [Lx, Ly, M.clock + 0.5];
      if (!defFirst && (tG < tA + 0.1 + libF * 0.12 + ((T.ins.twh != null ? T.ins.twh : 50) - 50) / 300 + (T.ins.line - 50) / 300 || (m.swErr && tG < tA + 0.9))) return [Lx, Ly, 1];
    }
  }
  let [bu, bv] = toT(T.side, b.x, b.y);
  if (TUNE('GKX', 1) && b.st === 'air' && b.from && b.from._side !== T.side && b.x1 != null) { const [eu, ev] = toT(T.side, b.x1, b.y1); if (ev < 30 && ev > 0) { const w = 0.6; bu += (eu - bu) * w; bv += (ev - bv) * w; } } /* Ball fliegt durch den Strafraum: schon während des Flugs dorthin schieben, wo er ankommt */
  // Auf der Winkelhalbierenden: aus Sicht des Schützen steht der Torwart immer in der Mitte des Tores (nicht der Tormitte) – je nach Ballnähe weiter heraus
  const dPl = Math.hypot(bu - 30.34, bv), dPr = Math.hypot(bu - 37.66, bv);
  const gu = 30.34 + 7.32 * dPl / Math.max(0.1, dPl + dPr), gv = 0; const d = Math.hypot(bu - gu, bv - gv);
  let out = clamp(1 + (60 - Math.min(d, 60)) * 0.02 + (T.ins.line - 50) * 0.03, 0.5, 5);
  if (bv > 40) out = Math.max(out, Math.max(0, T.ins.line - 55) * 0.2);
  const twh = T.ins.twh != null ? T.ins.twh : 50;
  if (bv > 50) out = Math.max(out, clamp(4 + (bv - 50) * (0.1 + twh / 600) + (twh - 50) * 0.12 + (T.ins.line - 50) * 0.06 + (m.role === 'atw' ? 5 : 2.5) + (attr(m, 'her') - 60) * 0.05, 2, 24));
  { /* Startposition: der Torwart bestimmt die Höhe der Mannschaft – steht die Kette hoch, steht er mit (Zone hinter der Kette) */
    let dL = 105; for (const q of onS(T)) { if (q === m) continue; const qv = toT(T.side, q.x, q.y)[1]; if (qv < dL) dL = qv; }
    const libF2 = T.ins.twLib === 'mutig' ? 1 : T.ins.twLib === 'vor' ? -1 : 0;
    if (dL > 30 && bv > dL - 6) { const gap = clamp(30 - twh * 0.12 - libF2 * 4 - (attr(m, 'her') - 60) * 0.08 - (m.role === 'atw' ? 2 : 0), 11, 30); out = Math.max(out, Math.min(dL - gap, 38 + libF2 * 6)); } }
  if (S.pos !== T.side || (S.car && S.car._side !== T.side)) { const cap0 = gkOppCap(T, m, bv); out = Math.min(Math.max(out, bv > 55 ? cap0 * (0.4 + twh / 250) : 0), cap0); } /* Gegner am Ball: nur so weit vor dem Tor, dass er bei einem Schuss – auch aus der Distanz – rechtzeitig zurück ist */
  let urg = 0;
  if (S.car && S.car._side !== T.side && bv < 22 && Math.abs(bu - 34) < 16) { // echtes Eins-gegen-eins: rauskommen und den Winkel verkürzen
    const c = S.car; const free = !onS(T).some(q => { if (q === m || q.beat > M.clock) return false; const [qu, qv] = toT(T.side, q.x, q.y); const dc = dist(q, c); if (dc < TUNE('GKFR', 1.4) && qv < bv + TUNE('GKFV', -0.2)) return true; /* der Verteidiger ist gleich am Ball: drinbleiben */ return qv < bv - 1 && Math.abs(qu - (gu + (bu - gu) * qv / Math.max(bv, 1))) < 3.5 && dc < 9; }); /* nur wer zwischen Ball und Tor steht, greift noch ein – wer nebenher läuft, nicht: dann kommt der Torwart raus und verkürzt den Winkel */
    const nahT = TUNE('GKE', 1) && m._gkr != null && M.clock - m._gkr < 0.9 && dist(m, c) < 4.5 && !b.vg; /* er hat den Stürmer gestellt: dranbleiben, bis geschossen ist, auch wenn der ihn umkurven will */
    if (nahT) { out = Math.max(0.5, d - 1.25); urg = 1; m._gkr = M.clock; m._wk = M.clock; }
    else if (free) { out = Math.max(out, Math.min(d - 6, clamp(d * 0.3 * (0.7 + attr(m, 'her') / 200), 2, 5.5))); urg = 0.8; m._wk = M.clock;
      if (TUNE('GKH', 1) && !b.vg) { /* Ball eng am Fuß: stehen bleiben, Grundstellung. Nur seitlich in der Schusslinie mitschieben, nicht wieder zurück und nicht weiter heraus */ const [mu, mv] = toT(T.side, m.x, m.y), da = Math.hypot(mu - gu, mv - gv); const z1 = Math.abs(bu - 34) > 1.67 * bv; /* DFB-Leitfaden S. 84–87. Zone 1 (spitzer Winkel): kurz vor dem Pfosten stehen, höchstens 0,5 m davor herauslocken lassen. Zone 2/3: schnell verkürzen, 2–3 m vor dem Angreifer zum Stehen kommen */
        if (TUNE('GKZ', 1) && z1) { out = Math.min(out, 1); urg = 0.8; }
        else if (TUNE('GKZ', 1) && d - da > TUNE('GKA', 3.4) && d < TUNE('GKRD', 13.5)) /* Premier-League-Auswertung: erst innerhalb von 14 Yards (12,8 m) herauskommen, sonst am Fünfer warten und reagieren */ { out = Math.max(out, d - TUNE('GKST', 2.2)); urg = 1; m._gkr = M.clock; }
        else if (da > out - 1.5 && da < d - 1.2) { out = Math.min(da, d - 2.3); urg = 0.35; m._set = M.clock; } } } }
  let u = gu + (bu - gu) * out / Math.max(d, 1), v = gv + (bv - gv) * out / Math.max(d, 1);
  // Herauslaufen bei freiem Ball im Strafraum
  if ((b.st === 'loose' || (b.st === 'air' && b.kind !== 'cross')) && bv < 18 && Math.abs(bu - 34) < 22) {
    const [lu, lv] = b.st === 'air' ? toT(T.side, b.x1, b.y1) : [bu, bv]; const [LX, LY] = frT(T.side, lu, lv);
    const tG = Math.hypot(m.x - LX, m.y - LY) / sprintOf(m); let tD = 99; for (const q of onS(T)) { if (q === m) continue; tD = Math.min(tD, Math.hypot(q.x - LX, q.y - LY) / sprintOf(q)); }
    if (lv < 16 && (lv < 6 || tD > tG - 0.25)) { u = lu; v = lv; urg = 1; } }
  if (urg < 1 && (S.car ? S.car._side !== T.side : S.pos !== T.side)) { const cap = gkOppCap(T, m, bv); if (v > cap) { const k = cap / Math.max(v, 0.1); u = gu + (u - gu) * k; v = cap; } const mvNow = toT(T.side, m.x, m.y)[1]; if (mvNow > cap + 3) urg = Math.max(urg, mvNow > cap + 9 ? 0.95 : 0.75); } /* letzte Sicherung: Gegner am Ball – egal was vorher galt, der Torwart steht nicht weiter vor als erlaubt */
  // Ballverlust, Torwart steht weit vor seinem Tor: Jetzt wird gesprintet, nicht getrabt
  m._gkb = false;
  { const [, mv] = toT(T.side, m.x, m.y); const back = mv - Math.max(0.3, v); const lost = (S.car && S.car._side !== T.side) || (S.pos !== T.side && b.st !== 'air');
    if (lost && back > 5 && urg < 1) { urg = back > 9 ? 1 : 0.9; if (back > 9) m._gkb = true; } }
  if (fresh && urg < 1) { /* frisch gewonnener Ball: hinter den Verteidigern bleiben, erst nach ein paar Sekunden mit nach vorne – erst dann bietet er sich vor den Innenverteidigern an */
    let dLo = 105; for (const q of onS(T)) { if (q === m) continue; const qv = toT(T.side, q.x, q.y)[1]; if (qv < dLo) dLo = qv; }
    const age = M.clock - S.posAt; const cap = Math.max(dLo - 4 + Math.max(0, age - 3) * 2, 2);
    if (v > cap) { const k = cap / Math.max(v, 0.1); u = gu + (u - gu) * k; v = cap; } }
  const [X, Y] = frT(T.side, u, Math.max(0.3, v)); return [X, Y, urg];
}
// Leben in der Unterbrechung: Die Pause dauert gleich lang, aber niemand steht wie eingefroren herum.
// Der Schütze legt sich den Ball zurecht und nimmt Anlauf, im Strafraum wird geschoben und gehalten, Verteidiger kleben an ihren Gegenspielern,
// der Torwart dirigiert auf der Linie, alle anderen traben gemächlich auf ihre Positionen. In der letzten Sekunde steht jeder wieder exakt da, wo die Simulation ihn braucht.
function deadLife(M, m, att, tx, ty, urg) { const r = deadLife0(M, m, att, tx, ty, urg), S = M.S, rs = S.rs;
  if (!TUNE('UMH', 4.5) || !rs || rs.kind === 'ko' || rs.kind === 'pen' || m === rs.taker || m.pos === 'TW' || r[2] > 0.45 || (S.treat && M.clock < S.treat.until && (S.treat.m === m || S.treat.h === m)) || (S.drink && M.clock < S.drink.until) || (S.wall && S.wall.ids.includes(m.id)) || (S.rudel && M.clock < S.rudel.until)) return r;
  const rem = S.dead - M.clock; if (rem < 2.5 || Math.hypot(r[0] - m.x, r[1] - m.y) > 4) return r;
  const [, v] = toT(rs.side, r[0], r[1]); if (v > 86 && (rs.kind === 'corner' || rs.kind === 'fk' || rs.kind === 'fkd')) { if (rs.kind !== 'corner' || Math.hypot(r[0] - m.x, r[1] - m.y) > 1.8) return r; const c = M.clock - (m._side === rs.side ? 0 : 0.45), g = Math.floor(r[1] / 3) * 1.9 + Math.floor(r[0] / 3) * 2.7; return [r[0] + 0.3 * Math.sin(c * 1.2 + g) + 0.16 * Math.sin(c * 2.7 + m.id), r[1] + 0.25 * Math.sin(c * 0.9 + g * 1.3), Math.max(r[2], 0.2)]; } /* im Strafraum wird gerangelt, nicht spaziert: schieben, lösen, kleine Schritte; der Gegenspieler macht es einen Wimpernschlag später nach (BZ, 1.1. 20:42) */
  const f = clamp((rem - 2.5) / 3, 0, 1), c = M.clock, p = m.id * 2.17, g = 0.3 + (m.id * 7 % 10) / 45, A = TUNE('UMH', 4.5) * (0.75 + (m.id % 5) / 8); /* in der Unterbrechung steht kaum einer still (echte Trackingdaten: nur ein Viertel der Zeit): alle gehen ein paar Schritte auf und ab, mit Pausen */
  return [clamp(r[0] + Math.sin(c * g + p) * A * f, 0.6, PW - 0.6), clamp(r[1] + Math.sin(c * g * 0.73 + p * 1.9) * A * 1.2 * f, 0.6, PLEN - 0.6), Math.max(r[2], 0.2)]; }
function deadLife0(M, m, att, tx, ty, urg) {
  const S = M.S, rs = S.rs; if (rs && rs.kind === 'pen' && S.penB && m === rs.taker && !(S.treat && M.clock < S.treat.until && S.treat.m === m)) { const q = penHolen(M, m); if (q) return q; }
  if (!rs || rs.kind === 'ko' || (S.treat && M.clock < S.treat.until && S.treat.m === m) || (S.drink && M.clock < S.drink.until)) return [tx, ty, urg];
  const tot = S.dead - rs.t0, rem = S.dead - M.clock; if (tot < 7 || rem < 0) return [tx, ty, urg];
  const b = S.b, fade = clamp((rem - 1) / 3, 0, 1), ph = m.id * 1.37, c = M.clock;
  if (TUNE('MOB', 0) && S.cardTo && c < S.cardTo.until && m !== rs.taker && S.ref && m.id % 2 === 0) { const d = Math.hypot(m.x - S.cardTo.x, m.y - S.cardTo.y); if (d < 12 && d > 1.5) { const a = m.id * 2.4; return [S.ref.x + Math.cos(a) * 2.7, S.ref.y + Math.sin(a) * 2.7, 0.5]; } } /* Karte: ein paar Spieler aus der Nähe kommen zum Schiri und reden mit */
  const setPiece = rs.kind === 'corner' || rs.kind === 'fkd' || (rs.kind === 'fk' && toT(rs.side, b.x, b.y)[1] > 60);
  if (m === rs.taker) {
    if (rs.kind === 'gk' && rs.gq == null) { const ld = M.sc[rs.side] - M.sc[1 - rs.side], mn = minuteOf(M.half, M.clock); rs.gq = TUNE('GKS', 1) && !(ld > 0 && mn >= 60) && rnd() < (ld < 0 ? 0.9 : ld > 0 ? 0.4 : 0.65) ? 1 : 0; }
    if (fetchPend(S)) return [tx, ty, urg]; /* erst den Ball holen */
    /* Abstoß: meist schleudert er den Ball mit beiden Händen an die Fünferkante und spielt schnell. Hinlegen, Rasen treten, Stollen abklopfen nur bei Führung, wenn er Zeit schindet (Jascha, 30.12.) */
    if (rs.kind === 'gk' && rs.gq && S.outV && S.outV.got && rs.gpl == null) { const tf = S.bb && S.bb[2] >= rs.t0 ? S.bb[2] + S.bb[3] : S.outV.got + PICKT + 0.45, dg = Math.hypot(m.x - b.x, m.y - b.y), wt = S.outV.f === 'fetch' && M.clock > tf ? umTor(rs.side, m, b.x, b.y) : null; if (wt) { m._vc = 2.6; if (S.dead < M.clock + 6) S.dead = M.clock + 6; return [wt[0], wt[1], 0.4]; } if (M.clock > tf + 0.7 && dg < 14) { if (rs.gsl == null) { rs.gsl = M.clock; rs.gsv = [m.x, m.y]; { const w = rnd(); rs.gva = 0; void w; } const [mu] = toT(rs.side, m.x, m.y), [gx, gy] = frT(rs.side, clamp(mu + (mu < 34 ? 1 : -1) * (0.4 + rnd() * 2), 25.5, 42.5), rnd() < 0.45 ? 5.45 : 3.9 + rnd() * 1.5); b.x = gx; b.y = gy; } /* irgendwo in den Fünfer, oft genau auf die Linie */ if (S.dead < rs.gsl + 3.4) S.dead = rs.gsl + 3.4; if (rs.bahn && S.dead < rs.gsl + rs.bahn.T + 2.2) S.dead = rs.gsl + rs.bahn.T + 2.2; if (M.clock - rs.gsl >= (rs.bahn ? Math.max(1.4, rs.bahn.T + 0.3) : 1.4)) { rs.gpl = M.clock; S.dead = Math.min(S.dead, M.clock + 3.6 + rnd() * 2.6); } return [m.x, m.y, 0]; } }
    if (rs.kind === 'gk' && S.outV && S.outV.got && TUNE('BOY', 1)) { const need = rs.gq && rs.gpl != null ? 0 : rs.gpl == null ? 2.4 + Math.hypot(m.x - b.x, m.y - b.y) / 2.2 : rs.gpl + 2.3 - M.clock; if (S.dead - M.clock < need) S.dead = M.clock + need; } /* er trägt den Ball in Ruhe zum Fünfer und legt ihn hin – vorher geht es nicht weiter */
    if (rs.kind === 'gk' && S.outV && S.outV.got && M.clock - S.outV.got < PICKT + 0.35 && TUNE('BOY', 1)) return [m.x, m.y, 0]; /* bückt sich gerade nach dem Ball */
    if (rs.kind === 'gk' && S.outV && S.outV.got && rs.gpl == null) { if (Math.hypot(m.x - b.x, m.y - b.y) < 0.75) rs.gpl = M.clock; return [b.x, b.y, 0.3]; } if (rs.gpl != null && !rs.gq && M.clock - rs.gpl < 1.6) return [m.x, m.y, 0]; /* hintragen, in Ruhe hinlegen – erst dann Anlauf nehmen */
    const d = Math.hypot(m.x - b.x, m.y - b.y);
    if (d > 2.5) { const arr = rs.kind === 'corner' ? 10 : rs.kind === 'ti' ? 4.5 : 0; if (arr && TUNE('VCP', 1) && !fetchPend(S)) m._vc = clamp(d / Math.max(1, rem - arr) * 1.1, 1.35, 8); return [tx, ty, rem > 9 ? Math.min(urg, 0.35) : urg]; } // gemächlich zum Ball: so ankommen, dass danach kein langes Herumstehen bleibt
    if (rs.kind === 'corner' && rs.held != null && rem >= 4.6 && rem < 9) { const [gx, gy] = frT(rs.side, 34, 94), L = Math.hypot(gx - b.x, gy - b.y) || 1; return [b.x - (gx - b.x) / L * 0.62, b.y - (gy - b.y) / L * 0.62, 0.2]; } /* zum Hinlegen direkt hinter den Ball stellen */
    if (['corner', 'fk', 'fkd', 'gk', 'pen'].includes(rs.kind) && rem < (rs.kind === 'corner' ? 4.6 : 5.5) && rem > 0.7) { // Ball liegt – ein paar Schritte zurück für den Anlauf
      const [gx, gy] = frT(rs.side, 34, rs.kind === 'gk' ? 40 : 94); const L = Math.hypot(gx - b.x, gy - b.y) || 1;
      return [b.x - (gx - b.x) / L * 1.7 + Math.sin(ph) * 0.4, b.y - (gy - b.y) / L * 1.7, 0.25]; }
    if (TUNE('DLV2', 1) && rs.kind === 'ti' && rem > 2.5) { const along = b.x < 1 || b.x > PW - 1; const sw = Math.sin(c * 0.35 + ph) * 1.2 * fade; return along ? [b.x, b.y + sw, 0.2] : [b.x + sw, b.y, 0.2]; } /* Einwerfer geht mit dem Ball an der Linie auf und ab und sucht eine Anspielstation */
    if (TUNE('DLV2', 1) && rs.kind === 'gk' && rem > 6) { const [gx, gy] = frT(rs.side, 34, 30); const L = Math.hypot(gx - b.x, gy - b.y) || 1; return [b.x - (gx - b.x) / L * 3 + Math.sin(c * 0.3 + ph) * 1.5 * fade, b.y - (gy - b.y) / L * 3, 0.2]; } /* Torwart: Ball hingelegt, ein paar Schritte zurück, Blick nach vorn, dirigiert */
    return [b.x + Math.sin(c * 0.8 + ph) * 0.25 * fade, b.y + Math.cos(c * 0.6 + ph) * 0.2 * fade, 0.25]; // Ball zurechtlegen, Rasen glattklopfen
  }
  const d = Math.hypot(m.x - tx, m.y - ty);
  if (d > 3) { if (rs.kind === 'ti' || (rs.kind === 'fk' && !setPiece)) return [tx, ty, urg]; const need = d / Math.max(1, rem - 2); if (setPiece && TUNE('VCP', 1)) m._vc = clamp(need * 1.15, 1.4, 9); return [tx, ty, need < 2.2 ? Math.min(urg || 0.25, 0.25) : need < 4 ? Math.max(urg, 0.45) : Math.max(urg, 0.7)]; } // je nach Restzeit gehen, traben oder laufen
  if (m.pos === 'TW') { // Torwart dirigiert: kleine Schritte auf der Linie, Blick zu den Vorderleuten
    if (!att && setPiece) return [tx + Math.sin(c * 0.45 + ph) * 1.1 * fade, ty, 0.25];
    return [tx + Math.sin(c * 0.3 + ph) * 0.6 * fade, ty + Math.cos(c * 0.25 + ph) * 0.4 * fade, 0.15];
  }
  if (setPiece) {
    const [, v] = toT(rs.side, tx, ty); const inBox = v > 86;
    if (!att && inBox && !(S.wall && S.wall.ids.includes(m.id))) { // Verteidiger kleben am Gegenspieler, torseitig
      let best = null, bd = 3.8; for (const a of onS(M.T[rs.side])) { if (a === rs.taker || a.pos === 'TW') continue; const dd = Math.hypot(a.x - tx, a.y - ty); if (dd < bd) { bd = dd; best = a; } }
      if (best && fade > 0) { const [gx, gy] = frT(rs.side, 34, 105); const L = Math.hypot(gx - best.x, gy - best.y) || 1; const mx = best.x + (gx - best.x) / L * 0.9, my = best.y + (gy - best.y) / L * 0.9; return [tx + (mx - tx) * 0.7 * fade, ty + (my - ty) * 0.7 * fade, 0.35]; }
    }
    if (S.wall && S.wall.ids.includes(m.id)) return [tx + Math.sin(c * 1.1 + ph) * 0.22 * fade, ty, 0.2]; // Mauer ruckelt sich zurecht
    const A = (inBox ? 1.1 : 0.6) * fade; // Gerangel im Strafraum, Positionswechsel, kurze Antritte
    return [tx + Math.sin(c * 0.9 + ph) * A, ty + Math.cos(c * 0.7 + ph * 0.6) * A * 0.75, inBox ? 0.4 : 0.2];
  }
  if (TUNE('DLV2', 1) && m.pos !== 'TW' && (rs.kind === 'ti' || rs.kind === 'gk' || rs.kind === 'fk')) { const db = Math.hypot(tx - b.x, ty - b.y);
    if (att && db < 32 && db > 4) { const cyc = 6.5 + (m.id % 4) * 1.3, u = ((c + ph * 4.1) % cyc) / cyc; /* Anspielstationen bieten sich an: erst weg vom Ball (den Gegenspieler mitziehen), dann kurz entgegenkommen */
      if (u > 0.5) { const dx = b.x - tx, dy = b.y - ty, L = Math.hypot(dx, dy) || 1, sd = (m.id % 2 ? 1 : -1); const away = u < 0.7, k = away ? -2.2 : 4.5, lat = away ? 1.6 * sd : -0.8 * sd; return [tx + (dx / L * k - dy / L * lat) * fade, ty + (dy / L * k + dx / L * lat) * fade, away ? 0.45 : 0.75]; } }
    if (!att && db < 34) { let a = null, ad = 8; for (const q of onS(M.T[rs.side])) { if (q === rs.taker || q.pos === 'TW') continue; const e = Math.hypot(q.x - tx, q.y - ty); if (e < ad) { ad = e; a = q; } } /* Gegenspieler geht mit – torseitig, mit kleinem Abstand */
      if (a && fade > 0) { const [gx, gy] = frT(m._side, 34, 0); const L = Math.hypot(gx - a.x, gy - a.y) || 1; const mx = a.x + (gx - a.x) / L * 1.6, my = a.y + (gy - a.y) / L * 1.6; return [tx + (mx - tx) * 0.75 * fade, ty + (my - ty) * 0.75 * fade, Math.hypot(m.x - mx, m.y - my) > 3 ? 0.6 : 0.3]; } } }
  const A = 0.5 * fade; return [tx + Math.sin(c * 0.4 + ph) * A, ty + Math.cos(c * 0.35 + ph) * A, Math.min(urg || 0.15, 0.2)]; // locker auf der Stelle, Arme schütteln, Stutzen hochziehen
}
function holFetch(M, m) { const S = M.S, o = S.outV; if (!o || o.mode !== 'goal' || !o.hol || o.hol !== m.id || o.pl) return null; const c = M.clock, t0 = o.t + 5, gx = clamp(o.x, 31, 37), gy = o.y < 52 ? -0.35 : PLEN + 0.35;
  if (!o.hg) { if (Math.hypot(m.x - gx, m.y - gy) < 0.7) { o.hg = c; S.pk = [gx, o.y < 52 ? -0.9 : PLEN + 0.9, c, m.id]; return [m.x, m.y, 0]; } if (c > t0 + 11) { o.hol = 0; return null; } m._fO = 1; const vor = o.y < 52 ? 1.2 : PLEN - 1.2, drin = Math.abs(m.x - 34) < 3.3 || Math.abs(m.y - vor) < 0.4; return c < t0 + 0.6 ? null : drin ? [gx, gy, 0.95] : [clamp(m.x, 31.2, 36.8), vor, 0.95]; } /* erst vors Tor, dann hinein, nie durchs Seitennetz */
  if (c < o.hg + 0.95) { m._fO = 1; return [m.x, m.y, 0]; }
  if (o.hl) { if (c > o.hl + 0.6) { o.pl = 1; } return [m.x, m.y, 0]; } if (Math.hypot(m.x - 34, m.y - 52.5) < 0.6) { o.hl = c; S.pk = [34, 52.5, c, m.id]; return [m.x, m.y, 0]; } return [34, 52.5, 0.9]; }
function koGkFetch(M, m) { const S = M.S, rs = S.rs; if (S.outV && S.outV.hol) return null;
  if (rs && rs.kind === 'ko' && S.outV && S.outV.mode === 'goal' && !S.outV.late && m.pos === 'TW' && m._side === rs.side) { const o = S.outV; const hurry = M.sc[rs.side] < M.sc[1 - rs.side] && minuteOf(M.half, M.clock) >= 60; if (o.tA == null) o.tA = o.t + 5 + (hurry ? 3 : 6 + rnd() * 6); /* nach ein paar Sekunden holt der Torwart den Ball aus dem Netz – in Rückstand und spät sofort */
    const gx = clamp(o.x, 31, 37), gl = o.y < 52 ? 0 : PLEN, gy = o.y < 52 ? -0.35 : PLEN + 0.35; /* ins Tor hinein, bis direkt an den Ball */
    if (!o.got) { if (M.clock >= o.tA) { if (Math.hypot(m.x - gx, m.y - gy) < 0.7) { o.got = M.clock; S.pk = [gx, o.y < 52 ? -0.9 : PLEN + 0.9, M.clock, m.id]; o.kd = 1.6 + rnd() * 1.2 - (hurry ? 0.8 : 0); } else if (M.clock > o.tA + 12) o.late = M.clock; else return [gx, gy, hurry ? 0.8 : 0.5]; } return null; }
    if (!o.kt) { const sx = gl ? -1 : 1; if (M.clock < o.got + 0.9) return [m.x, m.y, 0]; /* bückt sich und hebt ihn auf */ if (M.clock >= o.got + 0.9 + o.kd) { o.kt = M.clock; o.kx = m.x; o.ky = m.y; const lat = (rnd() - 0.5) * 14, sh = 6 + rnd() * 8; o.L = [clamp(34 + lat, 8, 60), 52.5 - sx * sh]; o.FT = 2.3 + rnd() * 0.5; o.H = 9 + rnd() * 5; const dx = 34 - o.L[0], dy = 52.5 - o.L[1], dl = Math.hypot(dx, dy) || 1, rr = 2 + rnd() * 3; o.R = [o.L[0] + dx / dl * rr, o.L[1] + dy / dl * rr]; return [m.x, m.y, 0]; } return [gx, gl + sx * 6, 0.3]; } /* mit dem Ball in den Händen ein paar Schritte raus, dann weit nach vorn zur Mitte */
  } return null; } /* Torwart holt den Ball aus dem Netz */
const KO_ROLL = 1.4;
function koTake(M, m) { const S = M.S, rs = S.rs, o = S.outV; /* nach dem Abschlag: ein Feldspieler holt den Ball und legt ihn auf den Anstoßpunkt */
  if (!rs || rs.kind !== 'ko' || !o || o.mode !== 'goal' || !o.kt || o.pl || m !== rs.taker) return null; const tl = o.kt + o.FT + KO_ROLL;
  if (!o.ct) { if (M.clock >= o.kt + o.FT * 0.5) { if (M.clock >= tl && Math.hypot(m.x - o.R[0], m.y - o.R[1]) < 1.0) { o.ct = M.clock; return [m.x, m.y, 0]; } return [o.R[0], o.R[1], 0.55]; } return null; }
  if (Math.hypot(m.x - S.b.x, m.y - S.b.y) < 0.7) { o.pl = M.clock; return [S.b.x, S.b.y, 0]; } return [S.b.x, S.b.y, 0.3]; }

function deadTarget(M, m, att) { const t = deadTarget0(M, m, att); const rs = M.S.rs;
  if (rs && rs.kind === 'gk' && !att && m.pos !== 'TW' && t) { /* Abstoß des Gegners: es gibt kein Abseits – niemand aus der eigenen Abwehr steht vor dem tiefsten Gegenspieler, sonst ist der lange Ball sofort durch */
    let minV = 105; for (const o of onS(M.T[rs.side])) if (o.pos !== 'TW') { const v = Math.min(toT(m._side, o.x, o.y)[1], o.by != null ? toT(m._side, o.bx, o.by)[1] : 105); if (v < minV) minV = v; }
    if (['IV', 'LV', 'RV'].includes(m.pos)) { const [u, v] = toT(m._side, t[0], t[1]); if (v > minV - 3) { const [X, Y] = frT(m._side, u, Math.max(6, minV - 3)); return [X, Y, t[2]]; } } }
  return t; }
function deadTarget0(M, m, att) {
  if (M.S.rs && M.S.rs.kind === 'pen' && m.pos === 'TW' && !att && m._side !== M.S.rs.side) { const near = M.S.dead - M.clock < 5, c = M.clock; const [X, Y] = frT(m._side, 34 + (near ? Math.sin(c * 2.6) * 0.35 : Math.sin(c * 0.8) * 0.9), near ? 0.25 : 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(c * 0.5))); return [X, Y, 0.6]; } /* Elfmeter: der Torwart steht auf der Linie, tänzelt ein wenig – und bleibt dort bis zum Schuss */
  const S = M.S; const rs = S.rs; const b = S.b; const T = M.T[m._side];
  if (S.treat && M.clock < S.treat.until && S.treat.m === m) return [m.x, m.y, 0]; // liegt und wird behandelt
  if (S.treat && M.clock < S.treat.until && S.treat.h === m && m !== (rs && rs.taker)) return [S.treat.m.x + (S.treat.hx || (S.treat.hx = m.x < S.treat.m.x ? -0.9 : 0.9)), S.treat.m.y, 0.6]; // Mitspieler hilft beim Krampf
  if (S.drink && M.clock < S.drink.until) { const bx = -0.6, by = 52.5 + (m._side === 0 ? -8 : 8) + (m.id % 5 - 2) * 1.6; return [bx + (m.id % 3) * 1.2 + 1.5, by, 0.2]; } // Trinkpause an der Seitenlinie
  if (S.rudel && M.clock < S.rudel.until && m.pos !== 'TW' && m !== (rs && rs.taker)) { const d = Math.hypot(m.x - S.rudel.x, m.y - S.rudel.y); // Diskussionen mit dem Schiedsrichter
    if (d < 24 && (m._side === S.rudel.side ? m.id % 3 !== 0 : m.id % 4 === 0)) { const a = (m.id * 2.39) % 6.28; return [S.rudel.x + Math.cos(a) * 2.4, S.rudel.y + Math.sin(a) * 2.4, 0.3]; } }
  if (rs && rs.kind === 'pen' && m.pos !== 'TW') {
    // Nur Schütze und Torwart im Strafraum, alle anderen am Strafraumrand
    const as = rs.side; const [u, v] = toT(as, m.bx != null ? m.bx : m.x, m.by != null ? m.by : m.y);
    if (!m.cTgt) { const k = (m.id * 7919) % 100 / 100; const uu = 18 + k * 32; const [X, Y] = frT(as, uu, 85.5 - (att ? 0 : 1.5) - ((m.id >> 3) % 3)); m.cTgt = [X, Y]; }
    return [m.cTgt[0], m.cTgt[1], 0.6];
  }
  if (rs && rs.kind !== 'gk' && S.outV && S.outV.f === 'fetch' && m === rs.taker && !(S.outV.got && M.clock - S.outV.got > PICKT + 0.3)) { const fp = [clamp(S.outV.E[0], -BANQ[0] + 0.3, PW + BANQ[0] - 0.3), clamp(S.outV.E[1], -BANQ[1] + 0.3, PLEN + BANQ[1] - 0.3)]; m._fO = 1; if (S.outV.got) return [m.x, m.y, 0]; const d = Math.hypot(m.x - fp[0], m.y - fp[1]); if (M.clock - S.outV.t > Math.max(1.1, fxT(S.outV) + ausT(S.outV) - 0.4) && d < 0.62) S.outV.got = M.clock; else if (d < 0.5) return [m.x, m.y, 0]; else { const L = d || 1, zx = fp[0] + (m.x - fp[0]) / L * 0.45, zy = fp[1] + (m.y - fp[1]) / L * 0.45; m._vc = Math.min(clamp(d / Math.max(1, S.dead - M.clock - 5), 1.7, 6.5), Math.max(0.7, (d - 0.3) * 1.5)); return [zx, zy, 0.6]; } } /* Schütze holt den Ball */
  if (rs && rs.kind === 'gk' && m === rs.taker && S.outV && S.outV.got && M.clock - S.outV.got < PICKT + 0.35 && TUNE('BOY', 1)) return [m.x, m.y, 0];
  if (rs && S.outV && S.outV.k2 === m.id && !S.outV.k2t) { const fp = S.outV.E; if (M.clock - S.outV.t > 2 && (Math.hypot(m.x - fp[0], m.y - fp[1]) < 1.2 || M.clock > S.dead - 1.5)) S.outV.k2t = M.clock; else if (M.clock - S.outV.t > 1.2) return [fp[0], fp[1], 0.6]; } /* spielt den zweiten Ball ins Aus */
  if (rs && rs.kind === 'gk' && m === rs.taker && S.outV && S.outV.got && S.outV.sp && M.clock < rs.gsl + 0.9) { m._fO = 1; m._vc = 1.6; return [S.outV.sp[0], S.outV.sp[1], 0.4]; } /* stellt sich mit dem Rücken zum Feld genau vor den Ball, damit er zwischen den Beinen durchgeht */
  if (rs && rs.kind === 'gk' && m === rs.taker && S.outV && !S.outV.got) { // Torwart holt den Ball
    const o = S.outV; const fp = o.mode === 'bande' ? [clamp(o.x, 1.5, PW - 1.5), clamp(o.y, 1, PLEN - 1)] : (() => { const [u] = toT(rs.side, o.x, o.y); const k = (rs.t0 * 7 | 0) % 10 / 10; if (rs.gq && k < 0.65) return frT(rs.side, u < 34 ? 25.2 - k * 3.5 : 42.8 + k * 3.5, -1.5 - k * 2.2); /* meist neben dem Tor hinter der Torauslinie: der Balljunge wirft ihm den Ball aus zwei, drei Metern zu (Jascha, 30.12. 23:05) */ return frT(rs.side, (u < 34 ? 27.5 : 40.5) + (u < 34 ? -1 : 1) * k * 1.6, rs.gq ? 2.6 - k * 4.2 : 3); })(); /* er geht zum Fünfereck, der Balljunge hinter dem Tor wirft ihm den Ball zu */
    if (o.f === 'fetch' || rs.gq) m._fO = 1; /* darf hinter die Torauslinie */
    if (o.f === 'fetch') { const ef = o.E, d = Math.hypot(m.x - ef[0], m.y - ef[1]), w = umTor(rs.side, m, ef[0], ef[1]); if (w) { m._vc = 3.2; return [w[0], w[1], 0.5]; } if (d < 0.62 && M.clock - o.t > fxT(o) + ausT(o) - 0.3) { o.got = M.clock; const [eu, ev2] = toT(rs.side, ef[0], ef[1]), au = Math.abs(eu - 34); if (rs.gq && au > 4.3 && au < 13 && rnd() < TUNE('SNP', 0.5)) { o.snap = 1; rs.gva = 3; rs.gsl = M.clock + PICKT - 0.2; rs.gsv = [ef[0], ef[1]]; const [gx, gy] = frT(rs.side, 34 + (eu < 34 ? -1 : 1) * clamp(Math.max(au, 5.4) + rnd() * 1.6, 5.4, 8.6), rnd() < 0.45 ? 5.45 : 3.9 + rnd() * 1.5); b.x = gx; b.y = gy; if (S.dead < rs.gsl + 3.4) S.dead = rs.gsl + 3.4; const sl = Math.hypot(gx - ef[0], gy - ef[1]) || 1; o.sp = [ef[0] + (gx - ef[0]) / sl * 0.4, ef[1] + (gy - ef[1]) / sl * 0.4]; } /* mit dem Rücken zum Feld: er stupst den Ball zwischen den Beinen nach hinten in den Fünfer (Jascha, 30.12. 23:30) */ return [m.x, m.y, 0]; } if (d < 0.5) return [m.x, m.y, 0]; const L = d || 1; m._vc = Math.min(3.4, Math.max(0.7, (d - 0.3) * 1.5)); return [ef[0] + (m.x - ef[0]) / L * 0.45, ef[1] + (m.y - ef[1]) / L * 0.45, 0.5]; }
    if (Math.hypot(m.x - fp[0], m.y - fp[1]) < 0.8) { if (M.clock - o.t - fxT(o) > 1.2) o.got = M.clock; return [m.x, m.y, 0]; } else return [fp[0], fp[1], 0.3];
  }
  if (rs && (rs.kind === 'ti' || (rs.kind === 'fk' && toT(rs.side, b.x, b.y)[1] < 50)) && att && m !== rs.taker && m.pos !== 'TW') { // Einwurf / Freistoß in der eigenen Hälfte: Anspielstationen
    if (!S.tiOpt || S.tiOpt.t0 !== rs.t0) {
      const T2 = M.T[rs.side]; const cand = onS(T2).filter(q => q !== rs.taker && q.pos !== 'TW').sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y)).slice(0, 3);
      const [bu, bv] = toT(rs.side, b.x, b.y); const inn = bu < 34 ? 1 : -1; const ln = bu < 34 ? 2.5 : 65.5;
      const spots = (rs.kind === 'fk' ? [[bu - 11, bv + 3], [bu + 11, bv + 3], [bu + (bu < 34 ? 6 : -6), bv + 15]] : [[ln, bv - 6], [ln + inn * 1, bv + 11], [bu + inn * 10, bv + 3]]).map(([u, v]) => frT(rs.side, clamp(u, 1.5, 66.5), clamp(v, 2, 103)));
      S.tiOpt = { t0: rs.t0, map: new Map(cand.map((q, i) => [q, spots[i]])) };
    }
    const sp = S.tiOpt.map.get(m); if (sp) return [sp[0], sp[1], 0.6];
  }
  if (rs && rs.kind === 'gk' && att && m !== rs.taker) { /* eigener Abstoß: IV links und rechts am Fünfmeterraum, dahinter gestaffelt – oder alles lang */
    const P = S.gkOwn && S.gkOwn.t0 === rs.t0 ? S.gkOwn : (S.gkOwn = gkOwnPlan(M, rs)); const t = P.map.get(m); if (t) return [t[0], t[1], 0.55]; }
  if (rs && rs.kind === 'gk' && !att && m.pos !== 'TW' && !['IV', 'LV', 'RV'].includes(m.pos)) { /* Abstoß des Gegners: wer hoch presst, läuft die kurzen Anspielstationen an und deckt das Mittelfeld eng */
    if (!S.gkPr || S.gkPr.t0 !== rs.t0 || M.clock > S.gkPr.t) S.gkPr = gkPressPlan(M, rs); const t = S.gkPr.map.get(m); if (t) return [t[0], t[1], 0.6]; }
  if (rs && rs.kind === 'gk' && !att && m.pos !== 'TW') { // Abstoß des Gegners: kein Abseits – die Abwehr nimmt die Offensivspieler auf, um lange Bälle abzufangen
    const P = S.gkMark && S.gkMark.t0 === rs.t0 ? S.gkMark : (S.gkMark = gkMarkPlan(M, rs)); const o = P.map.get(m);
    if (o) { const [ou, ov] = toT(m._side, o.bx != null ? o.bx : o.x, o.by != null ? o.by : o.y); const [mu, mv] = toT(m._side, m.bx != null ? m.bx : m.x, m.by != null ? m.by : m.y); /* nie höher als die eigene Grundposition – nur seitlich anlehnen und torseitig absichern */ const [X, Y] = frT(m._side, clamp(mu + (ou - mu) * 0.6, 2, 66), clamp(Math.min(mv, ov - 2.5), 7, 51)); return [X, Y, 0.5]; }
  }
  if (rs && rs.kind === 'gk' && !att) { // Abstoß: Gegner außerhalb des Strafraums
    const [u, v] = toT(rs.side, m.bx != null ? m.bx : m.x, m.by != null ? m.by : m.y);
    if (v < 18.5 && Math.abs(u - 34) < 22) { const [X, Y] = frT(rs.side, u, 18.5); return [X, Y, 0.5]; }
  }
  if (rs && rs.kind === 'fk' && m.pos !== 'TW' && toT(rs.side, b.x, b.y)[1] >= 55) { // Freistoß im Halbfeld: beide Teams stellen sich wie echte Mannschaften auf
    const P = fkPlan(M); const t = P.map.get(m); if (t) return [t[0], t[1], 0.55];
  }
  if (rs && (rs.kind === 'fkd' || rs.kind === 'fk') && !att && m.pos !== 'TW') {
    const [bu, bv] = toT(m._side, b.x, b.y);
    const d = Math.hypot(bu - 34, bv);
    if (d < 36 && !m.cTgt) {
      // Mauer: je näher am Tor, desto mehr Spieler; 9,15 m vor dem Ball auf der Linie zum Tor
      const n = rs.kind === 'fkd' ? (d < 20 ? 5 : d < 26 ? 4 : 3) : 2;
      const wall = S.wall = S.wall && S.wall.t0 === rs.t0 ? S.wall : { t0: rs.t0, ids: [] };
      if (wall.ids.length < n && m.pos !== 'TW' && ['IV', 'ZDM', 'ZM', 'ST', 'LA', 'RA', 'ZOM'].includes(m.pos)) wall.ids.push(m.id);
      const i = wall.ids.indexOf(m.id);
      if (i >= 0) { const ux = (34 - bu) / d, uy = (0 - bv) / d; const cu = bu + ux * 9.15, cv = bv + uy * 9.15; const off = (i - (n - 1) / 2) * 0.65; const [X, Y] = frT(m._side, cu - uy * off, cv + ux * off); m.cTgt = [X, Y]; }
    }
    if (m.cTgt) return [m.cTgt[0], m.cTgt[1], 0.7];
    let tx = m.bx != null ? m.bx : m.x, ty = m.by != null ? m.by : m.y; const dd = Math.hypot(tx - b.x, ty - b.y);
    if (dd < 9.6) { tx = b.x + (tx - b.x) / (dd || 1) * 9.6; ty = b.y + (ty - b.y) / (dd || 1) * 9.6; }
    return [tx, ty, 0];
  }
  if (rs && rs.kind === 'fkd' && att && rs.trick === m) { const [bu, bv] = toT(m._side, b.x, b.y); const [X, Y] = frT(m._side, bu + (bu < 34 ? 3 : -3), bv - 1.5); return [X, Y, 0.4]; }
  if (rs && rs.kind === 'corner') {
    const [, bv] = toT(m._side, b.x, b.y); const inBox = att ? bv > 90 : bv < 15;
    const tl = (S.dead || 0) - M.clock, wig = k => Math.sin(M.clock * 0.6 + m.id * 1.7 + k) * 1.3; /* vor der Ecke: Gedränge, Schieben, Positionskampf statt Stillstand */
    if (att) {
      cornerVar(M, rs);
      if (TUNE('ECP', 1)) { const P = eckPlan(M, rs, m._side), i = P.L.indexOf(m); /* fuenf bis sechs Angreifer im Strafraum, oft drei davon als Traube um den Torwart (Vorbild Gladbach gegen Dortmund, 309 bis 316 s) */
        if (i < 0 && m.pos !== 'TW' && !(rs.cv && rs.cv.m === m)) m.cTgt = null; else if (i >= 0) { if (P.tw && i > P.L.length - 4) { const g = onS(M.T[1 - m._side]).find(q => q.pos === 'TW'), [gu, gv] = g ? toT(m._side, g.x, g.y) : [34, 103], w = (P.L.length - 1 - i) * 2.1 + 0.6, r = 0.95 + 0.25 * Math.sin(M.clock * 0.9 + i * 2); m.ebl = M.clock; const [X, Y] = frT(m._side, gu + Math.cos(w) * r * 1.15, Math.min(103.6, gv - Math.abs(Math.sin(w)) * r - 0.1)); m.cTgt = [X, Y]; return [X, Y, tl > 3 ? 0.5 : 0.35]; }
          if (!m.cTgt || m.cpt !== rs.t0) { m.cpt = rs.t0; const [X, Y] = frT(m._side, 26 + rnd() * 16, 94 + rnd() * 6); m.cTgt = [X, Y]; } } }
      if (m.cTgt && TUNE('CLV', 1)) { const [cu0, cv0] = toT(m._side, m.cTgt[0], m.cTgt[1]); if (cv0 > 88 && tl > 1.0) { const cy = 5.2 + (m.id % 5) * 0.9, q = ((M.clock + m.id * 2.3) % cy) / cy, dt0 = q > 0.72 ? Math.sin((q - 0.72) / 0.28 * Math.PI) : 0, da = m.id * 1.9 + Math.floor((M.clock + m.id * 2.3) / cy) * 2.1; /* kurze Antritte und Finten, um den Gegenspieler abzuschütteln */ const [X, Y] = frT(m._side, 34 + (cu0 - 34) * 0.9 + ((m.id * 7) % 5 - 2) * 1.1 + wig(0) + Math.cos(da) * 2.8 * dt0, 92.6 + ((m.id * 3) % 4) * 1.5 + wig(2) * 0.8 + Math.sin(da) * 2.0 * dt0); return [X, Y, dt0 > 0.1 ? 0.6 : 0.35]; } if (cv0 > 88) return [m.cTgt[0], m.cTgt[1], 1]; } /* Traube am Elfmeterpunkt, erst kurz vor dem Anlauf starten die Läufe an die Pfosten */
      if (m.cTgt) return [m.cTgt[0], m.cTgt[1], 0.5];
      const tall = ((m.ae || m.p.a)[AI.kop] + (m.ae || m.p.a)[AI.spr]) / 2;
      if ((m.pos === 'IV' || m.pos === 'ST' || tall > 62) && m.pos !== 'TW') { const [X, Y] = frT(m._side, 26 + rnd() * 16, 94 + rnd() * 6); m.cTgt = [X, Y]; return [X, Y, 0.5]; }
    } else if (m.pos !== 'TW') {
      if (m.cTgt && TUNE('CLV', 1)) { const [, dv0] = toT(m._side, m.cTgt[0], m.cTgt[1]); if (dv0 < 16) { let o = null, od = 4.5; for (const q of onS(M.T[1 - m._side])) { const e = Math.hypot(q.x - m.x, q.y - m.y); if (e < od && !(TUNE('CMM', 1) && onS(M.T[m._side]).some(z => z !== m && z.pos !== 'TW' && z.cTgt && Math.hypot(z.x - q.x, z.y - q.y) < e - 0.05))) { od = e; o = q; } } /* jeder nimmt seinen Mann – nicht fünf denselben */ if (o) { const [ou, ov] = toT(m._side, o.x, o.y); const [X, Y] = frT(m._side, ou + (34 - ou) * 0.05, Math.max(1, ov - 0.8)); return [X, Y, tl > 1.0 ? 0.5 : 0.9]; } const [X, Y] = frT(m._side, toT(m._side, m.cTgt[0], 0)[0] + wig(1) * 0.5, dv0 + wig(3) * 0.4); return [X, Y, 0.3]; } } /* Manndecker kleben am Gegenspieler und gehen jede Bewegung mit */
      if (m.cTgt) return [m.cTgt[0], m.cTgt[1], 0.5];
      if (m.pos === 'IV' || m.pos === 'ZDM' || m.pos === 'ST' || m.pos === 'LV' || m.pos === 'RV' || rnd() < 0.5) { const [X, Y] = frT(m._side, 24 + rnd() * 20, 1.5 + rnd() * 9); m.cTgt = [X, Y]; return [X, Y, 0.5]; }
    }
  }
  if (m.pos === 'TW' && rs && rs.kind !== 'pen' && rs.kind !== 'gk') { /* Torwart bei Unterbrechungen: eigener Standard – hinter der letzten Reihe, Gegner-Standard – nah genug am Tor */
    const T0 = M.T[m._side]; let [u, v] = toT(m._side, m.bx != null ? m.bx : m.x, m.by != null ? m.by : m.y);
    if (!att && rs.kind === 'corner' && TUNE('GKEC', 1)) { /* Ecke gegen uns: nah an der Linie, fast mittig, leicht zum Ball. Dreht der Ball zum Tor, noch tiefer (FIFA Training Centre, Zuberbuehler); Jascha, 2.1.27 */ const [bu0] = toT(m._side, b.x, b.y), her = clamp((attr(m, 'her') - 60) * 0.008, -0.2, 0.25), rein = !rs.taker || zumTor(rs.side, rs.taker, b.x, b.y), t = M.clock * 0.9 + m.id; const [X, Y] = frT(m._side, 34 + Math.sign(bu0 - 34) * (rein ? 0.35 : 0.7) + Math.sin(t) * 0.12, (rein ? 1.15 : 1.9) + her + Math.sin(t * 0.7) * 0.1); return [X, Y, 0.3]; }
    if (!att) { const [bu0, bv0] = toT(m._side, b.x, b.y); v = Math.min(v, gkOppCap(T0, m, bv0)); if ((rs.kind === 'fk' || rs.kind === 'fkd') && bv0 < 34 && Math.abs(bu0 - 34) < 18 && M.S.b.st === 'dead' && TUNE('GKFK', 1)) { v = Math.min(v, 0.6 + bv0 * 0.025); u = 34 - Math.sign(bu0 - 34) * Math.min(1.2, Math.abs(bu0 - 34) * 0.08); const [X, Y] = frT(m._side, u, Math.max(0.5, v)); return [X, Y, 0]; } } /* direkter Freistoß in Tornähe: Torwart steht knapp vor der Linie (0,6–1,5 m), leicht zur Seite, die die Mauer nicht abdeckt – sonst wäre der Lupfer über die Mauer drin */
    else { const P = rs.kind === 'fk' && toT(rs.side, b.x, b.y)[1] >= 55 ? fkPlan(M) : null; let dL = 105;
      for (const q of onS(T0)) { if (q === m) continue; const t = P && P.map.get(q); const qv = toT(m._side, t ? t[0] : q.x, t ? t[1] : q.y)[1]; if (qv < dL) dL = qv; }
      v = Math.min(v, dL - 6); }
    const [X, Y] = frT(m._side, u + (34 - u) * 0.5, Math.max(0.5, v)); return [X, Y, 0]; }
  if (TUNE('DLV', 1) && M.S.b.st === 'dead') { const t = M.clock * 0.35 + m.id * 2.3; return [(m.bx != null ? m.bx : m.x) + Math.sin(t) * 1.6, (m.by != null ? m.by : m.y) + Math.cos(t * 0.8) * 1.6, 0]; } /* in der Unterbrechung: ein paar Schritte, Positionen korrigieren, nicht festgefroren */
  return [m.bx != null ? m.bx : m.x, m.by != null ? m.by : m.y, 0];
}
// Eigener Abstoß: kurz (IV an den Ecken des Fünfmeterraums, Sechser davor, AV breit, Achter in den Halbräumen) oder lang (alles schiebt nach vorn auf die zweiten Bälle)
function gkOwnPlan(M, rs) {
  const A = M.T[rs.side], I = A.ins; const map = new Map(); const L = onS(A).filter(m => m !== rs.taker);
  const pressHi = onS(M.T[1 - rs.side]).filter(o => o.pos !== 'TW' && toT(rs.side, o.x, o.y)[1] < 40).length;
  const lang = I.aufbau === 'lang' || (I.aufbau === 'gemischt' && (pressHi >= 5 || rnd() < 0.35)) || (I.aufbau !== 'kurz' && pressHi >= 6);
  const put = (m, u, v) => { const [X, Y] = frT(rs.side, clamp(u + (rnd() - 0.5) * 2, 2, 66), clamp(v + (rnd() - 0.5) * (v < 8 ? 0.8 : 2), 1.5, 70)); map.set(m, [X, Y]); };
  const byU = arr => arr.sort((a, c) => toT(rs.side, a.bx != null ? a.bx : a.x, 0)[0] - toT(rs.side, c.bx != null ? c.bx : c.x, 0)[0]);
  const g = k => byU(L.filter(m => k.includes(m.pos)));
  const ivs = g(['IV']); const ivT = rs.taker.pos !== 'TW', sT = ivT && toT(rs.side, M.S.b.x, 0)[0] < 34 ? -1 : 1; if (ivT) { const gk = L.find(m => m.pos === 'TW'); if (gk) map.set(gk, frT(rs.side, 34 - sT * 0.8, 3.6)); }
  if (ivT && TUNE('GKIV', 1)) { ivs.forEach((m, i) => { const far = sT < 0 ? i === ivs.length - 1 : i === 0; if (far) put(m, 34 - sT * 14, 6); else put(m, 34 + sT * 3, 19); }); } /* Innenverteidiger führt aus: der andere breit auf der Gegenseite, ein dritter vor dem Strafraum – niemand vor dem Schützen */
  else if (ivs.length === 2) { put(ivs[0], lang ? 17 : 23.5, lang ? 6.5 : 4.5); put(ivs[1], lang ? 51 : 44.5, lang ? 6.5 : 4.5); } /* auch beim langen Abstoß tief und breit an den Strafraumecken, nicht weit vorne */
  else if (ivs.length === 3) { put(ivs[0], lang ? 15 : 21, lang ? 6.5 : 5); put(ivs[1], 34, lang ? 14 : 13); put(ivs[2], lang ? 53 : 47, lang ? 6.5 : 5); }
  else ivs.forEach((m, i) => put(m, 34 + (i - (ivs.length - 1) / 2) * 20, lang ? 6.5 : 5));
  const fbs = g(['LV', 'RV']); fbs.forEach(m => { const l = toT(rs.side, m.bx != null ? m.bx : m.x, 0)[0] < 34; put(m, l ? 4 : 64, lang ? 34 : (I.width > 60 ? 15 : 19)); });
  const dms = g(['ZDM']); dms.forEach((m, i) => put(m, dms.length === 1 ? 34 + (rnd() - 0.5) * 6 : (i ? 41 : 27), lang ? 40 : 21));
  const zms = g(['ZM', 'LM', 'RM']).filter(m => m.pos === 'ZM'); zms.forEach((m, i) => put(m, zms.length === 1 ? 34 : (i ? 46 : 22), lang ? 50 : 31 + i * 3));
  const wms = g(['LM', 'RM', 'LA', 'RA']); wms.forEach(m => { const l = toT(rs.side, m.bx != null ? m.bx : m.x, 0)[0] < 34; put(m, l ? 5 : 63, lang ? 60 : 47); });
  g(['ZOM']).forEach(m => put(m, 34, lang ? 56 : 42));
  const sts = g(['ST']); sts.forEach((m, i) => put(m, sts.length === 1 ? 34 : (i ? 41 : 27), lang ? 61 : 58));
  return { t0: rs.t0, map, lang };
}
// Abstoß des Gegners: hoch pressende Teams laufen die Innenverteidiger an der Strafraumkante an und decken die kurzen Anspielstationen im Mittelfeld eng
function gkPressPlan(M, rs) {
  const D = M.T[1 - rs.side], A = M.T[rs.side], I = D.ins; const map = new Map();
  const res = { t0: rs.t0, t: M.clock + 1, map }; if ((I.press || 50) < 52) return res;
  const at = onS(A).filter(o => o.pos !== 'TW').map(o => { const [u, v] = toT(D.side, o.bx != null ? o.bx : o.x, o.by != null ? o.by : o.y); return { o, u, v }; });
  const used = new Set();
  const fws = onS(D).filter(m => ['ST', 'LA', 'RA', 'ZOM', 'LM', 'RM'].includes(m.pos)).sort((a, c) => (c.pos === 'ST') - (a.pos === 'ST'));
  const deep = at.filter(x => x.v > 78).sort((a, c) => c.v - a.v); /* die kurzen Anspielstationen: Innenverteidiger und Sechser am eigenen Strafraum */
  let nF = 0; const maxF = I.press >= 75 ? 3 : 2;
  for (const m of fws) { if (nF >= maxF) break; let best = null, bd = 1e9; const [mu, mv] = toT(D.side, m.x, m.y);
    for (const x of deep) { if (used.has(x.o)) continue; const d = Math.hypot(x.u - mu, x.v - mv); if (d < bd) { bd = d; best = x; } }
    if (!best) break; used.add(best.o); nF++;
    let v = best.v - 4, u = best.u + (34 - best.u) * 0.25; if (v > 87.8 && Math.abs(u - 34) < 21) v = 87.8; /* bis der Ball rollt, außerhalb des Strafraums – aber sprungbereit */
    const [X, Y] = frT(D.side, u, v); map.set(m, [X, Y]); }
  const pint = (I.pint != null ? I.pint : I.press) / 100;
  const mids = onS(D).filter(m => ['ZM', 'ZDM', 'ZOM', 'LM', 'RM', 'LA', 'RA'].includes(m.pos) && !map.has(m));
  for (const m of mids) { const [mu, mv] = toT(D.side, m.x, m.y); let best = null, bd = 34; /* wer hoch presst, presst Mann gegen Mann: jeder freie Gegner im Aufbau wird aufgenommen – keine Lücke zwischen den Ketten */
    for (const x of at) { if (used.has(x.o) || x.v < 40) continue; const d = Math.hypot(x.u - mu, x.v - mv); if (d < bd) { bd = d; best = x; } }
    if (!best) continue; used.add(best.o); let v = best.v - 2.2, u = best.u + (34 - best.u) * 0.08; if (v > 87.8 && Math.abs(u - 34) < 21) v = 87.8; /* torseitig, eng am Mann */
    const [X, Y] = frT(D.side, u, v); map.set(m, [X, Y]); }
  return res;
}
function gkMarkPlan(M, rs) {
  const D = M.T[1 - rs.side], A = M.T[rs.side]; const map = new Map();
  const fw = onS(A).filter(o => ['ST', 'LA', 'RA', 'ZOM', 'HS'].includes(o.pos)).map(o => { const [u, v] = toT(D.side, o.bx != null ? o.bx : o.x, o.by != null ? o.by : o.y); return [o, u, v]; }).filter(x => x[2] < 62).sort((a, b) => a[2] - b[2]);
  const defs = onS(D).filter(m => ['IV', 'LV', 'RV', 'ZDM'].includes(m.pos));
  for (const [o, u, v] of fw) { let best = null, bd = 1e9; for (const m of defs) { if ([...map.keys()].includes(m)) continue; const [mu, mv] = toT(D.side, m.bx != null ? m.bx : m.x, m.by != null ? m.by : m.y); const d = Math.hypot(mu - u, mv - v) + (m.pos === 'ZDM' ? 6 : 0); if (d < bd) { bd = d; best = m; } } if (best) map.set(best, o); }
  return { t0: rs.t0, map };
}
function fkPlan(M) {
  const S = M.S, rs = S.rs, b = S.b; if (S.fkP && S.fkP.t0 === rs.t0) return S.fkP;
  const as = rs.side, A = M.T[as], D = M.T[1 - as]; const [bu, bv] = toT(as, b.x, b.y); const sgn = bu < 34 ? -1 : 1;
  const map = new Map(); const put = (m, u, v) => map.set(m, frT(as, clamp(u, 1.5, 66.5), clamp(v, 1, 104)));
  const line = clamp(Math.max(bv + 12, 80), 80, 89.5); const cross = bv > 60;
  // Angreifer: Kopfballstarke an der Abseitslinie, zwei kurze Optionen, Absicherung hinten
  const att = onS(A).filter(m => m !== rs.taker && m.pos !== 'TW');
  const head = m => attr(m, 'kop') + attr(m, 'spr') * 0.5 + (m.pos === 'ST' || m.pos === 'IV' ? 25 : 0) - (m.pos === 'LV' || m.pos === 'RV' ? 20 : 0);
  const nBox = cross ? (bv > 66 ? 5 : 4) : 3;
  const box = att.slice().sort((a, c) => head(c) - head(a)).slice(0, nBox);
  box.forEach((m, i) => put(m, 34 + (i - (nBox - 1) / 2) * 5.5 + sgn * 2, line - 0.9 - (i % 2) * 1.4));
  let rest = att.filter(m => !box.includes(m));
  const shortOpt = rest.sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y));
  if (shortOpt[0]) put(shortOpt[0], bu - sgn * 8, bv - 2);
  if (shortOpt[1]) put(shortOpt[1], bu + (34 - bu) * 0.45, bv - 12);
  rest = rest.slice(2).sort((a, c) => (KI_FIT.rest[a.pos] || 3) - (KI_FIT.rest[c.pos] || 3));
  const rv = clamp(bv - 13, 48, 62); rest.forEach((m, i) => put(m, [24, 44, 34, 12, 56][i % 5], rv - (i === 2 ? 3 : 0) + (i >= 3 ? 6 : 0))); /* Restverteidigung an der Mittellinie oder höher, nicht tief in der eigenen Hälfte */
  // Verteidiger: Mauer nur bei Schussgefahr, einer gegen den kurzen Ball, Manndeckung an der Linie, Raumdeckung, Konterspieler
  const dl = onS(D).filter(m => m.pos !== 'TW'); const used = new Set();
  const dGoal = Math.hypot(bu - 34, 105 - bv); const nWall = dGoal < 34 && Math.abs(bu - 34) < 22 ? 2 : 1;
  const toGoal = [(34 - bu) / (dGoal || 1), (105 - bv) / (dGoal || 1)];
  const near = dl.slice().sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y));
  for (let i = 0; i < nWall && near[i]; i++) { const off = (i - (nWall - 1) / 2) * 0.7; used.add(near[i]); put(near[i], bu + toGoal[0] * 9.3 - toGoal[1] * off, bv + toGoal[1] * 9.3 + toGoal[0] * off); }
  const dHead = m => attr(m, 'kop') + attr(m, 'zwk') * 0.5 + (m.pos === 'IV' ? 20 : 0);
  for (const a of box) { let best = null, bs = -1e9; for (const m of dl) { if (used.has(m)) continue; const sc = dHead(m) - Math.hypot(m.x - a.x, m.y - a.y) * 0.8; if (sc > bs) { bs = sc; best = m; } } if (!best) break; used.add(best); const [au, av] = toT(as, map.get(a)[0], map.get(a)[1]); put(best, au + (34 - au) * 0.08, Math.max(line + 0.6, av + 1.2)); }
  // Alle übrigen halten die Abwehrlinie (keiner bleibt tiefer stehen und hebt das Abseits auf), einer davor gegen den zweiten Ball, ein bis zwei Konterspieler
  const rem = dl.filter(m => !used.has(m)).sort((a, c) => (c.pos === 'ST' ? 1 : 0) - (a.pos === 'ST' ? 1 : 0) || (KI_FIT.rest[c.pos] || 3) - (KI_FIT.rest[a.pos] || 3));
  const nCtr = Math.min(rem.length, bv < 72 && rem.length >= 4 ? 2 : 1); const ctr = rem.slice(0, nCtr);
  ctr.forEach((m, i) => put(m, 34 + (i ? sgn * 14 : -sgn * 4), rv + 2.5 + i * 4)); /* bleibt auf Höhe der Restverteidigung, nicht im Abseits */
  const zones = [[34, line - 6], [34 + sgn * 11, line + 0.6], [34 - sgn * 11, line + 0.6], [34 + sgn * 17, line + 0.6], [34 - sgn * 17, line + 0.6], [34 + sgn * 4, line - 10]];
  rem.slice(nCtr).forEach((m, i) => { const z = zones[i % zones.length]; put(m, z[0], z[1]); });
  S.fkP = { t0: rs.t0, map, cross, box }; return S.fkP;
}
// Der Kern des Positionsspiels: Wird ein Verteidiger aus der Kette gelockt (oder klafft die Kette auseinander), startet ein Spieler aus der zweiten Reihe genau in diese Lücke.
function gapFind(M, side, car, cu, cv) {
  const D = M.T[1 - side]; const line = onS(D).filter(q => q.inLine).map(q => { const [u, v] = toT(side, q.x, q.y); return { q, u, v }; }).sort((a, b) => a.u - b.u);
  if (line.length < 3) return null;
  const vs = line.map(x => x.v).sort((a, b) => a - b); const lv = vs[Math.floor(vs.length / 2)]; /* Höhe der Kette aus Sicht des Angreifers */
  if (lv < cv + 4 || lv > 100) return null;
  let best = null;
  for (let i = 0; i < line.length; i++) { const x = line[i];
    if (x.v < lv - 3.2) { /* herausgerückt: dahinter ist die Gasse frei */
      const edge = i === 0 || i === line.length - 1; const nb = edge ? line[i === 0 ? 1 : i - 1] : null;
      const gu = edge ? x.u + (nb.u - x.u) * 0.3 : x.u; const w = 9 + (lv - x.v) + (edge ? 2 : 0);
      if (!best || w > best.w) best = { u: gu, v: lv, w, out: x.q }; }
    if (i > 0) { const gapW = x.u - line[i - 1].u; if (gapW > 12.5) { const w = gapW - 4; if (!best || w > best.w) best = { u: (x.u + line[i - 1].u) / 2, v: lv, w, out: null }; } } }
  return best;
}
function gapRun(M, side, car, cu, cv, offV) {
  const S = M.S; const T = M.T[side]; if (cv < 45 || S.counter > M.clock || (T._gapCD || 0) > M.clock || nearestOpp(M, side, car.x, car.y) < 1.8) return;
  if (rnd() > 0.075 * (0.6 + T.ins.frei / 160)) return;
  const g = gapFind(M, side, car, cu, cv); if (!g || Math.hypot(g.u - cu, g.v - cv) > 34) return;
  let best = null, bd = 20;
  for (const m of onS(T)) { if (m === car || m.pos === 'TW' || m.pos === 'IV' || (m.run && m.run.until > M.clock) || (m.job && m.job.k === 'rest')) continue;
    const [u, v] = toT(side, m.x, m.y); if (v > g.v + 0.5 || v < cv - 10) continue; /* nicht aus dem Abseits, nicht von ganz hinten */
    const d = Math.hypot(u - g.u, v - (g.v - 2)) - ((m.ae || m.p.a)[AI.ant] - 60) / 12 + (['ZM', 'ZOM', 'LA', 'RA', 'ST', 'LM', 'RM'].includes(m.pos) ? 0 : 4); if (d < bd) { bd = d; best = m; } }
  if (!best) return;
  const [X, Y] = frT(side, clamp(g.u, 4, 64), Math.min(102, g.v + 9)); best.run = { x: X, y: Y, until: M.clock + 3.2, kind: 'luecke', st: M.clock }; best.runCD = M.clock + 5; best.job = null; T._gapCD = M.clock + 5;
}
// Läufe ohne Ball starten (Tiefe, Hinterlaufen, Entgegenkommen)
// Gegenläufige Bewegung: geht einer in die Tiefe, kommt ein Mitspieler entgegen (und umgekehrt) – so wird die Kette auseinandergezogen
function pairRun(M, side, m, kind, cu, cv, offV) { const T = M.T[side], I = T.ins, S = M.S; if (!TUNE('PAIR', 1)) return;
  const pc = clamp(0.45 + ((I.tempo || 50) - 50) / 200 + (I.stil === 'vertikal' ? 0.15 : 0) - ((I.line || 50) < 40 ? 0.2 : 0), 0.2, 0.85) * TUNE('PAIRK', 1); if (rnd() >= pc) return;
  const [mu, mv] = toT(side, m.x, m.y); let best = null, bd = 99;
  for (const q of onS(T)) { if (q === m || q === S.car || q.pos === 'TW' || ['IV', 'LV', 'RV', 'ZDM'].includes(q.pos) || (q.run && q.run.until > M.clock)) continue; const [qu, qv] = toT(side, q.x, q.y); const d = Math.hypot(qu - mu, qv - mv); if (d > 24 || d < 4) continue;
    if (kind === 'kurz' && qv < cv + 12) continue; if (kind === 'tief' && qv < offV - 14) continue; const c = d + (kind === 'kurz' ? (['ST', 'ZOM'].includes(q.pos) ? -4 : 0) : (['ST', 'LA', 'RA'].includes(q.pos) ? -4 : 0)); if (c < bd) { bd = c; best = q; } }
  if (!best) return; const [bu, bv] = toT(side, best.x, best.y);
  if (kind === 'kurz') { const [X, Y] = frT(side, bu + (cu - bu) * 0.3, Math.max(cv + 8, bv - 12 - rnd() * 5)); best.run = { x: X, y: Y, until: M.clock + 2.4, kind: 'kurz', st: M.clock + 0.25, pair: m.id }; }
  else { const tu = clamp(bu + (34 - bu) * 0.2 + (rnd() - 0.5) * 6, 6, 62), tv = Math.min(101, offV + 9 + rnd() * 7); const [X, Y] = frT(side, tu, tv); best.run = { x: X, y: Y, until: M.clock + 3 + rnd(), kind: 'tief', st: M.clock + 0.35, pair: m.id }; best.runCD = M.clock + 6; }
  best.job = null; S.pairN = (S.pairN || 0) + 1; }
function startRuns(M) {
  const S = M.S; if (!S.car || S.b.st !== 'car') return;
  const side = S.pos; const T = M.T[side]; const car = S.car;
  const [cu, cv] = toT(side, car.x, car.y);
  const offV = offsideV(M, side);
  const space = 105 - offV; // Raum hinter der Kette
  gapRun(M, side, car, cu, cv, offV);
  for (const m of onS(T)) {
    if (m === car || m.pos === 'TW' || (m.run && m.run.until > M.clock)) continue;
    const r = PROLES[m.role]; const [u, v] = toT(side, m.x, m.y);
    // Positionslos: auch Verteidiger rücken mit auf, wenn es Raum öffnet – nur wenn hinten genug abgesichert ist
    if ((m.pos === 'IV' || m.pos === 'LV' || m.pos === 'RV' || m.pos === 'ZDM') && (T.ins.frei > 55 || restK(T.ins) === 0) && cv > 40 && v < cv && rnd() < 0.006 * (Math.max(T.ins.frei, restK(T.ins) === 0 ? 72 : 0) - 50) / 50 * (0.5 + attr(m, 'ant') / 100) * ((m.fam || 70) / 80)) {
      const opp = onS(M.T[1 - side]); const high = opp.filter(o => o.pos !== 'TW' && toT(side, o.x, o.y)[1] < cv - 8).length;
      const restN = onS(T).filter(q => q !== m && q.job && q.job.k === 'rest').length;
      if (restN >= high + (restK(T.ins) === 0 ? 0 : 1) && nearestOpp(M, side, m.x, m.y) > 6) { const [X, Y] = frT(side, clamp(u + (34 - u) * 0.3, 8, 60), Math.min(offV - 0.6, cv + 12 + rnd() * 8)); m.run = { x: X, y: Y, until: M.clock + 3.5, kind: 'tief', st: M.clock }; m.job = null; continue; }
    }
    const runner = r.sh > 0.55 || ['ms', 'kn', 'ist', 'rd', 'sst', 'pst', 'kst', 'fl', 'fv', 'kav', 'mez', 'auf', 'iav', 'oav'].includes(m.role);
    const ant = (m.ae || m.p.a)[AI.ant], tak = (m.ae || m.p.a)[AI.tak];
    // Tiefenlauf: Ballführender hat Zeit und Blick nach vorn, Spieler steht an der Kette
    // Tiefenlauf nur mit Timing: Ballführender offen und unbedrängt, Passweg da, nicht direkt nach dem letzten Lauf (Knipser lauern lieber an der Kette)
    const timing = S.counter > M.clock || (!(!S.openBody && M.clock - (S.carSince || 0) < 1.1) && nearestOpp(M, side, car.x, car.y) > 3 + (100 - tak) / 40 && M.clock > (m.runCD || 0));
    const buR = TUNE('BUR', 1) && cv <= 25 && cv > 10 && !(S.counter > M.clock); /* auch im Aufbau: die Vorderen laufen den Raum hinter der Kette an und ziehen sie auseinander */
    if (runner && timing && space > 12 && v > offV - (buR ? 15 : 9) && (cv > 25 || buR) && v > cv - 5 && rnd() < (buR ? TUNE('BURK', 0.55) : 1) * 0.042 * SIM_T.run * (T.ins.stil === 'vertikal' ? 1.35 : 1) * (0.5 + ant / 100) * (0.6 + T.ins.tempo / 125) * (0.8 + T.ins.pass / 200 + (S.counter > M.clock ? 0.8 : 0)) * (m.role === 'kn' || m.role === 'pst' ? 0.7 : 1) * (1 + Math.max(0, space - 28) / 18 * (0.5 + T.ins.pass / 100))) { // hohe Kette des Gegners: der Raum dahinter lädt zum Lauf ein, vor allem bei direktem Spiel
      m.runCD = M.clock + 5 + rnd() * 4 - tak / 30;
      const tu = clamp(u + (34 - u) * 0.25 + (rnd() - 0.5) * 8, 6, 62), tv = Math.min(101, offV + 10 + rnd() * 8);
      const [X, Y] = frT(side, tu, tv); m.run = { x: X, y: Y, until: M.clock + 3 + rnd() * 1.5, kind: 'tief', st: M.clock }; pairRun(M, side, m, 'kurz', cu, cv, offV); continue;
    }
    // Hinterlaufen: Außenverteidiger überholt den Flügelspieler am Ball
    if ((m.pos === 'LV' || m.pos === 'RV') && (car.pos === 'LA' || car.pos === 'RA' || car.pos === 'ZM') && Math.abs(u - cu) < 20 && v < cv && cv > 45 && rnd() < 0.05 * (0.5 + T.ins.width / 100) * (m.duty === 'off' ? 1.5 : m.duty === 'def' ? 0.4 : 1)) {
      const tu = cu < 34 ? 3 + rnd() * 3 : 62 + rnd() * 3; const [X, Y] = frT(side, tu, Math.min(offV - 1, cv + 15 + rnd() * 8)); m.run = { x: X, y: Y, until: M.clock + 3.5, kind: 'hinter', st: M.clock }; continue;
    }
    // Rückraum besetzen, wenn flach zurückgelegt werden soll
    if (T.ins.flanke === 'flach' && cv > 78 && (cu < 18 || cu > 50) && (m.pos === 'ZOM' || m.pos === 'ZM' || m.pos === 'ST') && v < 88 && rnd() < 0.08) {
      const [X, Y] = frT(side, 34 + (cu < 34 ? -3 : 3) + (rnd() - 0.5) * 4, 88 + rnd() * 3); m.run = { x: X, y: Y, until: M.clock + 2.5, kind: 'rueck', st: M.clock }; continue;
    }
    // Entgegenkommen: Stürmer/Zehner bieten sich zwischen den Linien an
    if ((m.pos === 'ST' || m.pos === 'ZOM') && cv < 60 && v - cv > 25 && rnd() < 0.02 * (m.role === 'f9' || m.role === 'zst' || m.role === 'ast' ? 2.5 : 1)) {
      const [X, Y] = frT(side, u + (cu - u) * 0.3, cv + 14 + rnd() * 6); m.run = { x: X, y: Y, until: M.clock + 2.2, kind: 'kurz', st: M.clock }; pairRun(M, side, m, 'tief', cu, cv, offV);
    }
  }
}

// ---------- Ball ----------
function gkThird(M, car, to, X1, Y1) { const side = car._side, T = M.T[side]; const [ru, rv] = toT(side, X1, Y1);
  if (TUNE('GK3', 1) && to && to.pos !== 'TW' && rv < 40 && rnd() < 0.6) { let bm = null, bd = 22, bt = null; for (const m of onS(T)) { if (m === car || m === to || m.pos === 'TW' || (m.run && m.run.until > M.clock) || m.pos === 'IV') continue; const [u, v] = toT(side, m.x, m.y); const d = Math.hypot(u - ru, v - rv); if (d > bd || d < 4) continue; const tu = clamp(ru + (34 - ru) * 0.35 + (ru < 34 ? 3 : -3), 6, 62), tv = Math.min(60, rv + 9); const [tX, tY] = frT(side, tu, tv); if (passRisk(M, side, X1, Y1, tX, tY, 15) < 0.6) continue; bd = d - (['ZDM', 'ZM'].includes(m.pos) ? 4 : 0); bm = m; bt = [tX, tY]; } if (bm) { bm.run = { x: bt[0], y: bt[1], until: M.clock + 2.6, kind: 'dritter', st: M.clock + 0.15 }; bm.job = null; } } /* Torwart spielt den Verteidiger an: der Sechser/Außenverteidiger läuft sofort ins Dreieck – direkte Weiterleitung möglich */
}
// Statistik wie bei den offiziellen Anbietern: Flanken zählen nicht als Pass, sondern extra
function passV(M, m, kind) { const st = M.st; if (kind === 'cross') { st.fl = st.fl || [0, 0]; st.flo = st.flo || [0, 0]; st.fl[m._side]++; m.s.fl = (m.s.fl || 0) + 1; } else { m.s.pa++; st.pa[m._side]++; } }
function passOk(M, m) { const st = M.st; if (M.S.b && M.S.b.kind === 'cross') { st.flo = st.flo || [0, 0]; st.flo[m._side]++; m.s.flo = (m.s.flo || 0) + 1; } else { m.s.po++; st.po[m._side]++; } }
function simPass(M, car, to, X, Y, kind, setpiece) {
  M.S.inHand = false; if (to) { to._pf = car.id; to._pfT = M.clock; }
  const S = M.S; const side = car._side; const T = M.T[side];
  const d = Math.hypot(X - car.x, Y - car.y);
  const lofted = kind === 'cross' || kind === 'long' || (kind === 'through' && d > 30);
  const sk = lofted ? (kind === 'cross' ? attr(car, 'fla') : attr(car, 'lpa')) : attr(car, 'kpa');
  const [, cv] = toT(side, car.x, car.y);
  // Druck: wie nah ist der nächste Gegner?
  let pr = 99; for (const o of onS(M.T[1 - side])) { const e = dist(o, car); if (e < pr) pr = e; }
  const resist = clamp(1 + (70 - (attr(car, 'bal') * 0.5 + attr(car, 'ner') * 0.25 + attr(car, 'kpa') * 0.25)) / 30, 0.5, 2); /* Pressingresistenz: unter Druck trennt sich die Klasse – Topspieler spielen den Pass trotzdem sauber, schwächere verlieren die Genauigkeit */
  const pressF = 1 + ((pr < 2 ? TUNE('PRF2', 2.1) : pr < 4 ? TUNE('PRF4', 1.25) : 1) - 1) * (cv < 52 && kind === 'short' ? resist : 1); /* gilt für den flachen Aufbau in der eigenen Hälfte: wer ihn spielen will, braucht die Spieler dafür */
  { const [, tv] = toT(side, X, Y); if (tv < cv - 5) S.backPass = M.clock + 2; }
  const I = T.ins; const drill = lofted ? 1 : 1.08 - (100 - I.pass) * 0.0012 - I.geduld * 0.0008; // eingespieltes Kurzpassspiel
  const famF = 1 + (200 - (car.fam || 70) - ((to && to.fam) || 70)) / 700; // eingespielte Spieler finden sich blind
  const wk = !setpiece && kind !== 'ko' && d > 6 && weakFoot(M, car, X, Y, false); if (wk) M.S.wfId = car.id;
  const sig = (TUNE('BBP', 1) && I0g(T) >= 70 && d < 25 && !lofted ? 0.82 : 1) * (TUNE('FSP', 1) && pr > 4 && d < 20 && !lofted ? 0.85 : 1) * (side === 0 && !M.neutral && pr < 4 && TUNE('HADV', 1) ? 0.95 : 1) * (0.3 + d * Math.max(7, TUNE('PB0', 40) + (72 - sk) * TUNE('PSK', 1.4)) / 1150) * pressF * drill * famF * (setpiece ? 0.8 : 1) * SIM_T.pass * (M.wxP || 1) * (wk ? 1 + (1 - wfOf(car.p) / 100) * (lofted ? 0.6 : 0.4) : 1) + (lofted ? 0 : RASP * (M.ras || 0) * d); /* ein Huppel fragt nicht nach dem Marktwert */
  const ex = gauss(0, sig), ey = gauss(0, sig);
  let X1 = X + ex, Y1 = Y + ey;
  if (to && to.pos === 'TW' && !setpiece && TUNE('GKBP', 1)) { /* Rückpass: nie auf die Torlinie, sondern dem Torwart entgegen – er kommt dem Ball ein paar Schritte vor das Tor entgegen */ const [u1, v1] = toT(side, X1, Y1), [, pv1] = toT(side, car.x, car.y), vm = Math.min(5.5, Math.max(3.2, pv1 - 3)); if (v1 < vm) { const [nx, ny] = frT(side, u1, vm); X1 = nx; Y1 = ny; } }
  if (!lofted && pr > 4) { X1 = clamp(X1, 0.8, 67.2); Y1 = clamp(Y1, 0.8, 104.2); } // unbedrängt spielt keiner ins Aus
  if (kind === 'cross' && !setpiece && !S._lowx && rnd() < TUNE('XOV', 0.12) * clamp(1.9 - sk / 75, 0.5, 1.5) * (pr < 2 ? 1.3 : 1)) { /* verzogen: die Flanke segelt über alle hinweg ins Toraus – Abstoß */
    const [cu0, cv0] = toT(side, car.x, car.y), dir = cu0 < 34 ? 1 : -1; const [ox, oy] = frT(side, clamp(cu0 + dir * (24 + rnd() * 16), 6, 62), Math.max(109, cv0 + 7) + rnd() * 3); X1 = ox; Y1 = oy; to = null; S.xov = (S.xov || 0) + 1; }
  let misTo = null; // Missverständnis: Passgeber spielt in den Lauf, der Mitspieler kommt aber entgegen (oder umgekehrt)
  if (to && !setpiece && kind !== 'ko' && kind !== 'cross' && d > 9 && rnd() < (0.004 + (200 - (car.fam || 70) - (to.fam || 70)) * 0.0003 + (200 - attr(car, 'ent') - attr(to, 'ent')) * 0.00007) * (1 + (M.mom ? M.mom[1 - side] : 0) * 0.04)) {
    const [tu, tv] = toT(side, X1, Y1); const [nx, ny] = frT(side, tu + (rnd() - 0.5) * 6, tv + 5 + rnd() * 4); X1 = clamp(nx, 0.5, 67.5); Y1 = clamp(ny, 0.5, 104.5); misTo = to; }
  const v = lofted ? passSpd(d, true) : passSpd(d, false);
  if (!setpiece && kind !== 'ko') { // Pass wird direkt geblockt: Gegner steht in der Passlinie direkt vor dem Passgeber
    const ux = (X - car.x) / (d || 1), uy = (Y - car.y) / (d || 1);
    if (kind === 'cross') for (const o of onS(M.T[1 - side])) { if (o.pos === 'TW') continue; const ox = o.x - car.x, oy = o.y - car.y; const along = ox * ux + oy * uy, lat = Math.abs(ox * uy - oy * ux); // Flanke wird geblockt: Ecke oder Einwurf
      if (along > 0.4 && along < 3.4 && lat < 1.3 && rnd() < TUNE('BLF', 0.22) * SIM_T.out * (S._lowx ? 0.5 : 1) * (0.6 + attr(o, 'aty') / 150)) { passV(M, car, kind); S.car = null; o.s.in++; o.sc += 0.04; S.b.st = 'loose'; S.b.x = o.x; S.b.y = o.y; knockOut(M, o, 'deflect'); return; } }
    for (const o of onS(M.T[1 - side])) { const ox = o.x - car.x, oy = o.y - car.y; const along = ox * ux + oy * uy, lat = Math.abs(ox * uy - oy * ux); if (along > 0.5 && along < (pr < 2 && TUNE('PBL', 1) ? 2.3 : 1.9) && lat < (pr < 2 && TUNE('PBL', 1) ? TUNE('PBLW', 1.0) : 0.55) && rnd() < (lofted ? 0.12 : TUNE('PBLP', 0.05)) * (0.6 + attr(o, 'aty') / 150) * clamp(1.3 - sk / 100, 0.35, 1)) {
      passV(M, car, kind); S.car = null; S.lastTouch = o; o.s.in++; o.sc += 0.04; const ang = Math.atan2(-uy, -ux) + (rnd() - 0.5) * 2.2; const sp = 4 + rnd() * 5; S.b.st = 'loose'; looseBall(M, Math.cos(ang) * sp, Math.sin(ang) * sp, 'deflect', lofted ? 3 + rnd() * 3 : 0.5 + rnd()); return; } }
  }
  const D = Math.hypot(X1 - car.x, Y1 - car.y);
  S.b = { st: 'air', x: car.x, y: car.y, z: 0, x0: car.x, y0: car.y, x1: X1, y1: Y1, t0: M.clock, T: Math.max(0.25, D / v), h: lofted ? clamp(D * 0.12, 2.2, 9) : car.pos === 'TW' && S.gkT === 2 && S.gkTt === M.clock ? clamp(D * 0.085, 1.9, 4) : 0, gt: car.pos === 'TW' && S.gkTt === M.clock ? S.gkT : 0, to: misTo ? null : to, from: car, kind, vx: 0, vy: 0, err: Math.hypot(ex, ey) };
  if (misTo) { S.b.mis = misTo.id; ev(M, 'mis', side, { p: car.id, m: misTo.id }); }
  const clr = TUNE('CLR', 1) && !setpiece && lofted && kind !== 'cross' && car.pos !== 'TW' && cv < 30 && pr < 2 && D > 25 && !onS(T).some(q => q !== car && Math.hypot(q.x - X1, q.y - Y1) < 5); /* Befreiungsschlag: unter Druck aus dem ersten Drittel weit weg, kein Mitspieler im Zielraum – zählt wie bei Opta nicht als Pass */
  if (clr) { S.b.clr = 1; car.s.cl++; } else { passV(M, car, kind); } if (kind === 'cross' && S.tw) S.tw.cr[side]++;
  S.car = null; S.lastTouch = car;
  if (to) { to.recv = 1; }
  if (to && (kind === 'short' || kind === 'through') && !setpiece && car.pos !== 'TW') kiAfterPass(M, car, to, X1, Y1);
  else if (to && car.pos === 'TW' && !setpiece) gkThird(M, car, to, X1, Y1);
  S.chain.push(car.id); if (S.chain.length > 8) S.chain.shift();
  // Abseits wird im Moment der Ballabgabe bewertet
  if (to && kind !== 'ko') {
    const [, tv] = toT(side, to.x, to.y); const offV = offsideV(M, side); const q = M.refQ || 80;
    if (tv > 52.5 && tv > offV + 0.15 && tv > cv) {
      // Abseits: der Linienrichter sieht knappe Stellungen nicht immer (Qualität des Gespanns)
      const clear = tv - offV; const pMiss = clear > 1.5 ? 0.01 + (100 - q) * 0.0004 : clear > 0.6 ? 0.04 + (100 - q) * 0.003 : 0.12 + (100 - q) * 0.005;
      if (rnd() >= pMiss) S.b.off = to; else refErr(M, 'off', side, { p: to.id, ov: offV, av: tv });
    }
    else if (tv > 52.5 && tv > cv + 1 && tv > offV - 2.5 && to.run && M.clock - to.run.st < TUNE('OFT', 2.2) && rnd() < (0.22 - (to.ae || to.p.a)[AI.ant] / 600) * SIM_T.offE * TUNE('OFM', 4)) S.b.off = to; // zu früh gestartet
    else if (tv > 52.5 && tv > cv && tv > offV - 0.4 && rnd() < (100 - q) * 0.0014) { S.b.off = to; S.b.offW = true; } // Fahne geht fälschlich hoch
  }
}
// Teamwork nach dem Pass: der Passgeber geht weiter (Doppelpass-Option), ein dritter Mann startet in den Raum
function kiAfterPass(M, car, to, X1, Y1) {
  const side = car._side, T = M.T[side], I = T.ins; const offV = offsideV(M, side);
  const [pu, pv] = toT(side, car.x, car.y), [ru, rv] = toT(side, X1, Y1);
  const iq = m => (attr(m, 'tak') + attr(m, 'ent') + attr(m, 'ant')) / 3;
  const lowB = T.low && M.clock - T.low < 3;
  if (rv > 30 && !(car.job && car.job.k === 'rest' && pv < 50) && rnd() < (0.18 + iq(car) / 300) * (0.55 + (car.fam || 70) / 220) * (0.75 + I.tempo / 250) * (lowB ? 1.3 : 1)) {
    const fwd = Math.min(offV - 0.4, Math.max(pv + 6, rv + (rv > 70 ? 5 : 8)));
    const lat = clamp(pu + (pu < ru ? 1 : -1) * Math.min(8, Math.abs(ru - pu) * 0.6 + 3) * (rnd() < 0.5 ? 1 : -0.4), 4, 64);
    const [X, Y] = frT(side, lat, fwd); car.run = { x: X, y: Y, until: M.clock + 2.3, kind: 'pm', st: M.clock }; car.job = null;
  }
  const dropT = to && to.rot && to.rot.k === 'hinter die Linie' && to.rot.until > M.clock; /* der Achter hinter der ersten Linie: der Dritte Mann startet sofort */
  if (rv < 35 && !dropT) return;
  let best = null, bs = 0;
  for (const m of onS(T)) {
    if (m === car || m === to || m.pos === 'TW' || (m.run && m.run.until > M.clock) || (m.job && m.job.k === 'rest')) continue;
    const [u, v] = toT(side, m.x, m.y); const d = Math.hypot(u - ru, v - rv); if (d < 8 || d > 28 || v < rv - 10) continue;
    const [tX, tY] = frT(side, clamp(u + (ru - u) * 0.15, 5, 63), Math.min(103, Math.max(v, rv) + 11));
    const sp = Math.min(10, nearestOpp(M, side, tX, tY)); const ln = passRisk(M, side, X1, Y1, tX, tY, 15); if (ln < 0.5) continue; /* der dritte Mann läuft dorthin, wo ihn der Wandspieler auch wirklich anspielen kann */
    const sc = sp * ln * (0.4 + iq(m) / 120) * ((m.fam || 70) / 80) * (0.6 + PROLES[m.role].sh);
    if (sc > bs) { bs = sc; best = [m, tX, tY]; }
  }
  if (best && rnd() < (0.045 + bs / 90) * (T.ins.stil === 'vertikal' ? 1.7 : 1) * (dropT ? 4 : 1)) { /* der dritte Mann startet seltener, wird dafür aber gesucht */ const [m, tX, tY] = best; m.run = { x: tX, y: tY, until: M.clock + 2.8, kind: 'dritter', st: M.clock + 0.3 }; m.job = null; }
}
// Wie gut ist ein Mitspieler angebunden? (beste Weiterleitung von seinem Platz aus)
function onward(M, side, car, m, X, Y) {
  const T = M.T[side]; const offV = offsideV(M, side); let best = 0;
  for (const q of onS(T)) {
    if (q === m || q === car || q.pos === 'TW') continue;
    const qx = q.run && q.run.until > M.clock ? q.run.x : q.x + q.vx * 0.8, qy = q.run && q.run.until > M.clock ? q.run.y : q.y + q.vy * 0.8;
    const d = Math.hypot(qx - X, qy - Y); if (d < 6 || d > 28) continue;
    const [qu, qv] = toT(side, qx, qy); if (qv > offV + 0.3 && qv > 52.5 && !(q.run && q.run.until > M.clock)) continue;
    const v = passRisk(M, side, X, Y, qx, qy, passSpd(d, false)) * zVm(qu, qv); if (v > best) best = v;
  }
  return best;
}
/* Ecke direkt aufs Tor gezogen: meist einen halben bis anderthalb Meter vor die Linie ins Gedraenge, ganz selten wirklich hinein. Alles faellt beim Tritt, danach aendert niemand mehr die Bahn (Leitsatz 1) */
function eckeAufsTor(M, side, tk) {
  const S = M.S, [cu] = toT(side, tk.x, tk.y), sg = cu < 34 ? -1 : 1, gk = onS(M.T[1 - side]).find(m => m.pos === 'TW'), fla = attr(tk, 'fla');
  const dicht = gk ? onS(M.T[side]).filter(q => Math.hypot(q.x - gk.x, q.y - gk.y) < 2).length : 0;
  const p = clamp(0.012 + (fla - 72) * 0.0012 - ((gk ? attr(gk, 'sbh') : 40) - 66) * 0.0008 + dicht * 0.006, 0.002, 0.06), rein = rnd() < p * TUNE('ECTP', 1);
  const [X, Y] = frT(side, 34 + (rein ? (rnd() < 0.7 ? -sg : sg) * (2.3 + rnd() * 1) : sg * (rnd() * 4.2 - 1.2)), rein ? 104.9 : 103.1 + rnd() * 0.9);
  simPass(M, tk, null, X, Y, 'cross', true); const b = S.b; S.cornerTk = tk; if (b.st !== 'air' || b.from !== tk) return;
  const [u1, v1] = toT(side, b.x1, b.y1); let u2 = clamp(u1, 30.9, 37.1), v2 = rein ? 104.9 : clamp(v1, 101.5, 104.3); [b.x1, b.y1] = frT(side, u2, v2); b.T = Math.max(1.15, Math.hypot(b.x1 - b.x0, b.y1 - b.y0) / 23); b.eck = rein ? 2 : 1; b.et = tk; }
function crossTarget(M, side, car, vk) {
  const T = M.T[side]; let best = null, bw = 0;
  for (const m of onS(T)) { if (m === car || m.pos === 'TW') continue; const [u, v] = toT(side, m.tx, m.ty); if (v < 84 || Math.abs(u - 34) > 16) continue; const w = ((m.ae || m.p.a)[AI.kop] + (m.ae || m.p.a)[AI.spr]) * (m.ebl != null && M.clock - m.ebl < 2 ? 0.3 : 1) * (0.5 + PROLES[m.role].sh) * (0.5 + rnd()) * (TUNE('LWR', 1) ? 1 / (1 + Math.pow(Math.hypot(m.tx - m.x, m.ty - m.y) / 7, 2)) : 1); if (w > bw) { bw = w; best = m; } } /* wer schon in Reichweite ist, wird eher gesucht */
  const tgt = best ? toT(side, best.tx, best.ty) : [34 + (rnd() - 0.5) * 14, 95];
  if (vk === 'nah' || vk === 'fern') { const [cu] = toT(side, car.x, car.y); const sg = cu < 34 ? -1 : 1; tgt[0] = vk === 'nah' ? 34 + sg * 3.5 : 34 - sg * 5; tgt[1] = vk === 'nah' ? 100 : 97; }
  const [X, Y] = frT(side, clamp(tgt[0], 22, 46), clamp(tgt[1], 91, 101));
  return { m: best, x: X, y: Y };
}
/* Abstoß an den Fünfer schleudern (Jascha, 2.1.27): schnell aus beiden Händen, mit Rückdrall. Am Boden dreht er sich gegen die Laufrichtung, deshalb rollt er nicht, sondern rutscht, und Gleitreibung bremst viel stärker als Rollen. Passen Drall und Tempo (Drall rund das 1,5-Fache), sind beide zugleich aufgebraucht und er bleibt liegen. Auf nassem Rasen ist die Reibung kleiner: er rutscht länger */
function schleuderBahn(M, L) {
  const R = rasenVon(M), k = 1.32 + rnd() * 0.14, wurf = v => { const B = bpBahn([0, 0, 0.35, v, 0, -0.5, 0, -k * v / BP.r, 0], 6, R), e = B[B.length - 1]; return [e[0], B]; }; let lo = 0.5, hi = 16, w = null; for (let i = 0; i < 18; i++) { const md = (lo + hi) / 2; w = wurf(md); if (w[0] < L) lo = md; else hi = md; } const B = w[1], f = L / Math.max(0.1, w[0]); return { P: B.map(q => [q[0] * f, Math.max(0, q[2])]), T: (B.length - 1) * BP.dt, v0: hi };
}
/* Ballphysik 2.0, Schritt 2: flache Pässe. Ziel und Ankunftszeit legen nur den Tritt fest (einmal, beim Abspiel). Danach rollt der Ball nach seiner eigenen Bahn, auch über den Zielpunkt hinaus, und niemand ändert sie mehr. */
const BPASS = new WeakMap(); let BPR = BP_RASEN.trocken; /* Rasen des laufenden Spiels: Regen macht ihn glatt und schnell, Schnee stumpf */
const RASP = 0.018, RASA = 0.05; /* schlechter Rasen: flache Pässe streuen mehr, der Ball verspringt öfter bei der Annahme. Trifft beide Mannschaften, aber wer viel flach passt, merkt es öfter */
const rasenVon = M => { const k = M.wx && TUNE('BPW', 1) ? M.wx.k : '', R = k === 'schnee' ? BP_RASEN.schnee : k === 'regen' || k === 'starkregen' ? BP_RASEN.nass : BP_RASEN.trocken, a = M.ras || 0; if (a < 0.2) return R; if (!M.bpR || M.bpR.von !== R || M.bpR.a !== a) M.bpR = { von: R, a, e: R.e, mu: R.mu, roll: R.roll + 0.3 * a }; return M.bpR; };
function bpPass(b) { const c = BPASS.get(b); if (c && c.t0 === b.t0 && c.x0 === b.x0 && c.y0 === b.y0) return c; const D = Math.hypot(b.x1 - b.x0, b.y1 - b.y0) || 0.01, N = Math.max(1, Math.round(b.T / 0.02)); const lauf = (v, n) => { const q = [0, 0, 0, v, 0, 0, 0, v * 0.35 / BP.r, 0], P = [0]; for (let i = 0; i < n; i++) { bpSchritt(q, 0.02, BPR); P.push(q[0]); } return P; };
  let lo = 0.5, hi = 60; for (let i = 0; i < 15; i++) { const md = (lo + hi) / 2, P = lauf(md, N); if (P[N] < D) lo = md; else hi = md; } const e = { t0: b.t0, x0: b.x0, y0: b.y0, nx: (b.x1 - b.x0) / D, ny: (b.y1 - b.y0) / D, v0: hi, P: lauf(hi, N + 100) }; BPASS.set(b, e); return e; }
function bpS(e, t) { const u = clamp(t / 0.02, 0, e.P.length - 1.001), i = Math.floor(u); return e.P[i] + (e.P[i + 1] - e.P[i]) * (u - i); }
/* Schritt 3: hohe Pässe und Flanken. Beim Tritt werden Tempo, Winkel und Drall so gewählt, dass er zur geplanten Zeit in Fuß- oder Kopfhöhe ankommt. Danach nur noch Luftwiderstand, Drall und Schwerkraft. */
function bpHoch(b, zE) { const c = BPASS.get(b); if (c && c.t0 === b.t0 && c.x0 === b.x0 && c.y0 === b.y0 && c.zE === zE) return c; const D = Math.hypot(b.x1 - b.x0, b.y1 - b.y0) || 0.01, T = Math.max(0.3, b.T), N = Math.round(T / 0.02), sh = b.st === 'shot', z0 = b.z0 != null ? b.z0 : b.kind === 'kopf' && sh ? 1.9 : 0, sg = (sh ? b.sh : b.from) && (sh ? b.sh : b.from).p && (sh ? b.sh : b.from).p.ft === 'L' ? 1 : -1, seit = sh ? ({ schlenzer: 48, heber: 6, lupfer: 4, kopf: 0, spitz: 0 }[b.kind] ?? (b.o && b.o.fk ? 45 : 14)) : b.kind === 'cross' ? 42 : D > 18 ? 22 : 6, rueck = sh ? ({ heber: 26, lupfer: 34, kopf: 0, spitz: 0, volley: -12 }[b.kind] ?? 10) : b.kind === 'cross' ? 8 : 24;
  let vx = D / T * 1.15, vz = (zE - z0) / T + 4.9 * T, vq = 0, P = null; for (let i = 0; i < 14; i++) { const v = Math.hypot(vx, vq) || 1, q = [0, 0, z0, vx, vq, vz, vq / v * rueck, -vx / v * rueck, -sg * seit]; P = [[0, 0, z0]]; for (let j = 0; j < N; j++) { const k = bpKraft(q); for (let a = 0; a < 3; a++) { q[a] += q[a + 3] * 0.02 + k[a] * 0.0002; q[a + 3] += k[a] * 0.02; } P.push([q[0], q[1], q[2]]); } const eD = D - q[0], eQ = -q[1], eZ = zE - q[2]; P.e = [q[3], q[4], q[5]]; if (Math.abs(eD) < 0.03 && Math.abs(eQ) < 0.03 && Math.abs(eZ) < 0.03) break; vx = Math.max(0.5, vx + eD / T * 1.25); vq += eQ / T * 1.1; vz += eZ / T * 1.1; }
  { const l = P[N], dx = D - l[0], dy = -l[1], dz = zE - l[2]; for (let j = 1; j <= N; j++) { P[j][0] += dx * j / N; P[j][1] += dy * j / N; P[j][2] += dz * j / N; } } /* Rest der Zielsuche (wenige Zentimeter) gleichmäßig über den Flug verteilt */
  const e = { t0: b.t0, x0: b.x0, y0: b.y0, zE, nx: (b.x1 - b.x0) / D, ny: (b.y1 - b.y0) / D, P, T }; BPASS.set(b, e); return e; }
function bpHochOrt(e, t) { const u = clamp(t / 0.02, 0, e.P.length - 1.001), i = Math.floor(u), w = u - i, A = e.P[i], B = e.P[i + 1], s = A[0] + (B[0] - A[0]) * w, q = A[1] + (B[1] - A[1]) * w; return [e.x0 + e.nx * s - e.ny * q, e.y0 + e.ny * s + e.nx * q, Math.max(0, A[2] + (B[2] - A[2]) * w)]; }
const hochBP = b => b.h && !b.low && TUNE('BP5', 1) && BP2();
const flachBP = b => !b.h && TUNE('BP3', 1) && BP2();
function airLam(b) { return b.h ? 0.3 : 0.45; } /* Luftwiderstand bzw. Rasenreibung: der Ball wird gleichmäßig langsamer, statt am Ziel plötzlich zu stehen */
function ballPosAir(M) {
  const b = M.S.b; const k = clamp((M.clock - b.t0) / b.T, 0, 1);
  let kk; if (TUNE('BPH', 1)) { const L = airLam(b), den = 1 - Math.exp(-L * b.T); kk = den > 1e-4 ? (1 - Math.exp(-L * k * b.T)) / den : k; } else kk = b.h ? k : 1 - Math.pow(1 - k, 1.35);
  if (hochBP(b) && !(b.h > 1.4 && b.kind !== 'cross')) { [b.x, b.y, b.z] = bpHochOrt(bpHoch(b, b.h > 1.4 ? 2.05 : 0), Math.max(0, Math.min(b.T, M.clock - b.t0))); return k; }
  b.x = b.x0 + (b.x1 - b.x0) * kk; b.y = b.y0 + (b.y1 - b.y0) * kk; b.z = b.h ? 4 * b.h * k * (1 - k) : 0; if (b.h > 1.4 && !b.low && TUNE('KBH', 1)) { if (b.kind === 'cross') b.z += 2.05 * k; else if (TUNE('BP4', 1)) { if (b.zt !== b.t0) { b.zt = b.t0; b.ze = 0; let q = 9; if (b.from && b.to) for (const o of onS(M.T[1 - b.from._side])) if (o.pos !== 'TW') q = Math.min(q, Math.hypot(o.x + (o.vx || 0) * b.T * 0.5 - b.x1, o.y + (o.vy || 0) * b.T * 0.5 - b.y1)); if (q < TUNE('BPZ', 5)) b.ze = 2.05; else if (b.kind === 'long' && b.to && b.to.pos !== 'TW' && rnd() < TUNE('BRU', 0.3) + TUNE('KOU', 0.16)) { if (rnd() < TUNE('KOU', 0.16) / (TUNE('BRU', 0.3) + TUNE('KOU', 0.16))) { b.ze = 1.66; b.kopfan = 1; } else { b.ze = 1.28; b.brust = 1; } } } b.z += (b.ze || 0) * k; if (hochBP(b)) { [b.x, b.y, b.z] = bpHochOrt(bpHoch(b, b.ze || 0), Math.max(0, Math.min(b.T, M.clock - b.t0))); return k; } } /* der Passgeber entscheidet beim Abspiel: ist der Mitspieler bewacht, spielt er ihn auf den Kopf. Danach ändert niemand mehr die Höhe (Leitsatz 1) */
    else { if (!b.ze && k >= 0.5 && k < 0.8) { let q = 9; if (b.from && b.to) for (const o of onS(M.T[1 - b.from._side])) if (o.pos !== 'TW') q = Math.min(q, Math.hypot(o.x - b.x1, o.y - b.y1)); if (q < 3.2) { b.ze = 2.05; b.zk = k; } } if (b.ze) { const w = clamp((k - b.zk) / (1 - b.zk), 0, 1); b.z += b.ze * w * w; } } } /* Flanken und umkämpfte lange Bälle kommen auf Kopfhöhe an – da wird geköpft, nicht gestoppt */
  if (flachBP(b)) { const e = bpPass(b), s = bpS(e, Math.max(0, M.clock - b.t0)); b.x = b.x0 + e.nx * s; b.y = b.y0 + e.ny * s; b.z = 0; return k; }
  if (!b.h && TUNE('BEX', 1) && M.clock - b.t0 > b.T) { const [vx, vy] = airEndVel(b), e = Math.min(0.2, M.clock - b.t0 - b.T); b.x += vx * e; b.y += vy * e; } /* am Ziel rollt er weiter, bis ihn jemand annimmt – er bleibt nicht davor stehen */
  if (b.h && TUNE('BPH', 1)) { const D = Math.hypot(b.x1 - b.x0, b.y1 - b.y0); if (D > 18) { const sg = (b.from && b.from.p && b.from.p.ft === 'L' ? 1 : -1) * (b.kind === 'cross' ? 1 : 0.6), cv = sg * Math.min(2.6, D * 0.05) * Math.sin(Math.PI * k), nx = -(b.y1 - b.y0) / D, ny = (b.x1 - b.x0) / D; b.x += nx * cv; b.y += ny * cv; } } /* Effet: Flanken und weite Bälle ziehen im Bogen – Rechtsfüße anders herum als Linksfüße */
  return k;
}
/* Schritt 5: Abpraller am Körper. Der Ball kommt mit seinem echten Tempo an, trifft eine schräge Fläche (Bein, Rücken, Kopf), verliert mehr als die Hälfte und springt nach dem Einfallswinkel weg, nicht in irgendeine Richtung. */
function ballTempo(M) { const b = M.S.b, t = Math.max(0.02, Math.min(M.clock - b.t0, b.T || 9)); let A, B; if (b.st === 'shot' || b.st === 'air' && hochBP(b)) { const e = BPASS.get(b); if (!e || !e.P || !e.P[0].length) return null; A = bpHochOrt(e, t - 0.02); B = bpHochOrt(e, t); return [(B[0] - A[0]) / 0.02, (B[1] - A[1]) / 0.02]; } if (b.st === 'air' && flachBP(b)) { const e = bpPass(b), v = (bpS(e, t) - bpS(e, t - 0.02)) / 0.02; return [e.nx * v, e.ny * v]; } return b.st === 'loose' ? [b.vx, b.vy] : null; }
function abprall(M, src, v) { v = v || BP2() && TUNE('BP8', 1) && ballTempo(M); if (!v || Math.hypot(v[0], v[1]) < 2) return false; const g = Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.283 * rnd()) * 0.62, s = Math.hypot(v[0], v[1]), ux = -v[0] / s, uy = -v[1] / s, c = Math.cos(g), z = Math.sin(g), nx = ux * c - uy * z, ny = ux * z + uy * c, vn = v[0] * nx + v[1] * ny, tx = v[0] - vn * nx, ty = v[1] - vn * ny, e = 0.3 + rnd() * 0.2, q = vn < 0 ? -e * vn : vn, h = rnd() < 0.55 ? rnd() * 1.2 : Math.min(6.5, s * (0.08 + rnd() * 0.2)); M.S.b.st = 'loose'; looseBall(M, nx * q + tx * 0.72, ny * q + ty * 0.72, src, h, 1); return true; }
function airEndVel(b) { if (flachBP(b)) { const e = bpPass(b), v = (bpS(e, b.T + 0.02) - bpS(e, b.T - 0.02)) / 0.04; return [e.nx * v, e.ny * v]; } if (hochBP(b)) { const e = BPASS.get(b); if (e && e.t0 === b.t0 && e.P && e.P.e) return [e.nx * e.P.e[0] - e.ny * e.P.e[1], e.ny * e.P.e[0] + e.nx * e.P.e[1]]; } const D = Math.hypot(b.x1 - b.x0, b.y1 - b.y0) || 0.01, L = airLam(b), den = 1 - Math.exp(-L * b.T); const v = den > 1e-4 ? D * L * Math.exp(-L * b.T) / den : D / b.T; return [(b.x1 - b.x0) / D * v, (b.y1 - b.y0) / D * v]; } /* Tempo des Balls am Ziel */
const FTM = 9.7;
/* Misslungene Ballannahme: der Ball kommt mit seinem Tempo an und bekommt vom Fuß nur, was der Fuß ihm gibt. Er rutscht unter der Sohle durch, springt seitlich weg oder wird in Laufrichtung zu weit vorgelegt */
function verspringt(M, m, v) { const s = Math.max(2.5, Math.hypot(v[0], v[1])), ux = v[0] / s, uy = v[1] / s, r = rnd(), sg = rnd() < 0.5 ? -1 : 1; let w, k, h = 0; if (r < 0.22) { w = (rnd() - 0.5) * 0.5; k = s * (0.6 + rnd() * 0.2); } else if (r < 0.62) { w = sg * (0.6 + rnd() * 0.8); k = s * (0.3 + rnd() * 0.25); h = rnd() < 0.4 ? 1 + rnd() * 2 : 0; } else { const mv = Math.hypot(m.vx, m.vy), a = mv > 1.5 ? Math.atan2(m.vy, m.vx) - Math.atan2(uy, ux) : Math.PI * (0.75 + rnd() * 0.5); w = a + (rnd() - 0.5) * 0.7; k = (mv > 1.5 ? mv + 1.5 + rnd() * 2 : s * (0.22 + rnd() * 0.18)); h = rnd() < 0.3 ? 0.8 + rnd() * 1.6 : 0; } k = clamp(k, 1.8, 8.5); const c = Math.cos(w), z = Math.sin(w); looseBall(M, (ux * c - uy * z) * k, (ux * z + uy * c) * k, 'miscontrol', h || 0.001, 1); }
function controlBall(M, m, viaAir) {
  const S = M.S; const side = m._side; const b = S.b;
  if (b.st === 'loose' && b.pf) { if (b.pf._side === m._side && b.pf !== m) { passOk(M, b.pf); } b.pf = null; } /* der Pass war ungenau, aber ein Mitspieler ist zuerst am Ball: angekommen */
  const b0st = b.st, b0v = Math.hypot(b.vx || 0, b.vy || 0); const from = b.from; const pass = b.kind; const wasPass = b.st === 'air' && (!b.h || TUNE('BPH2', 1)); /* auch der hohe Rückpass mit dem Fuß darf nicht in die Hand */ const backK = TUNE('BPK', 1) && b.st === 'loose' && (b.src === 'nobody' || b.src === 'clear' || b.src === 'miscontrol' || b.src === 'carlost' || !b.src) && S.lastTouch && S.lastTouch !== m && S.lastTouch._side === side; /* auch der zu kurz geratene Rückpass oder der Befreiungsschlag des Mitspielers: mit dem Fuß */
  if (S.dbg && S.dbg.pp && pass === 'short') { const [pp, ps, pv] = S.dbg.pp; (S.dbg.pc2 = S.dbg.pc2 || []).push([pp, ps === side ? 1 : 0, ps, pv]); S.dbg.pp = null; }
  if (TUNE('TFO', 1) && wasPass && from && from._side === side && S.lossSide === 1 - side && M.clock - S.lossAt < 2.5 && S.lossXY && M.phase === 'live') { const [, fv0] = toT(side, from.x, from.y), [, mv0] = toT(side, m.x, m.y); if (mv0 > fv0 + 10 && mv0 > 30 && mv0 < 75) { let behind = 0; for (const q of onS(M.T[1 - side])) if (q.pos !== 'TW' && toT(side, q.x, q.y)[1] > mv0) behind++; if (behind < 4) { let o = null, od = 3.2; for (const q of onS(M.T[1 - side])) { if (q.pos === 'TW' || q.pos === 'IV') continue; const e = dist(q, m); if (e < od) { od = e; o = q; } } if (o && rnd() < TUNE('TFOP', 0.18)) { S.counter = M.clock + 2; b.st = 'car'; b.x = m.x; b.y = m.y; S.car = m; simFoul(M, m, o, false); return; } } } } /* Gegenpressing überspielt, zu wenige hinten: taktisches Foul im Mittelfeld */
  b.st = 'car'; b.vx = b.vy = 0; b.z = 0; m.recv = 0;
  for (const T of M.T) for (const q of T.pl) q.recv = 0;
  if (from && from._side === side && from !== m) {
    if (!S.b.clr) { passOk(M, from); } if (M.an) { const k = from.id + '-' + m.id; M.an.pass[k] = (M.an.pass[k] || 0) + 1; } if (S.dbg) S.dbg.cur = (S.dbg.cur || 0) + 1;
    if (S.tw) { S.tw.ps[side]++; S.cmb = (S.cmb || 0) + 1; const [u0, vv0] = toT(side, b.x0, b.y0), [u1, vv1] = toT(side, b.x, b.y);
      if (S.cmb >= 9 && vv1 > 64 && !S.cmbDone) { S.cmbDone = true; scene(M, side, 'combo', { n: S.cmb, ids: S.chain.slice(-3), p: m.id }); }
      else if (Math.abs(u1 - u0) > 30 && b.h) scene(M, side, 'switch', { p: from.id, r: m.id }); }
    const [, v0] = toT(side, b.x0, b.y0), [, v1] = toT(side, b.x, b.y);
    from.sc += v1 - v0 > 15 ? 0.045 : 0.012; if (v1 > 80 && v1 - v0 > 8) from.sc += 0.03;
    S.lastPass = from; S.lastPassKind = pass; S.lastPassT = M.clock;
  } else if (from && from._side !== side) {
    // abgefangen
    if (b.kind === 'cross' || (b.icp && b.icp.has(m))) { /* schon gezählt bzw. Klärung */ } else if (rnd() < 0.4) m.s.in++; m.sc += 0.1; M.st.tk[side]++;
    const [, fv] = toT(from._side, b.x, b.y);
    if (fv > 68 && S.tw) { S.tw.lp[from._side]++; if (pass === 'through' || pass === 'short') scene(M, from._side, 'lp', { p: from.id, r: b.to ? b.to.id : 0, o: m.id, th: pass === 'through' ? 1 : 0 }); } if (fv < 35) { from.sc -= 0.12; S.errM = from; S.errAt = M.clock; }
    else from.sc -= 0.04;
  }
  if (S.pos !== side) setPos(M, side, m, 'win'); else { S.car = m; S.lastTouch = m; }
  S.recvAir = !!viaAir || (b.h ? 1 : 0);
  // Pressing überspielt? Wer nach einem Pass plötzlich nur noch die Restverteidigung vor sich hat, schaltet auf Schnellangriff
  if (m.pos !== 'TW' && !(S.counter > M.clock) && M.clock - (S.fbChk || -9) > 2 && from && from._side === side) { S.fbChk = M.clock; const [, fv] = toT(side, m.x, m.y);
    if (fv > 26 && fv < 70) { const L0 = counterEval(M, side, m); if (L0.space > 20 && L0.nOut >= 5 && L0.nD <= Math.min(L0.nA, 4) - (M.T[side].ins.gew === 'konter' ? 0 : 1) && L0.nD <= 3 && !(TUNE('DRC', 1) && M.half === 2 && M.clock > 78 * 60 && M.sc[0] === M.sc[1] && L0.nD > 2)) { S.counter = M.clock + 9; S.cn = { side, t0: M.clock, nA: L0.nA, nD: L0.nD, fb: 1 }; ev(M, 'fastbreak', side, { p: m.id }); counterRuns(M, side, m); } } }
  // Nachschuss: Abpraller im Strafraum wird direkt verwertet
  if (S.reb && m.pos !== 'TW') { const rb = S.reb; S.reb = null; const [ru, rv] = toT(side, m.x, m.y); if (rb.side === side && M.clock - rb.t < 4 && rv > 85 && Math.abs(ru - 34) < 20) { S.rebShot = m; S.nextDec = M.clock + 0.15 + rnd() * 0.2; } }
  // Schulterblick und Körperstellung: Wer sich vorher umgesehen hat, nimmt offen an und entscheidet schneller
  const scanned = M.clock - (m.scanT || -9) < 1.3;
  S.openBody = scanned && rnd() < 0.45 + (attr(m, 'ueb') + attr(m, 'bal')) / 280; S.carSince = M.clock;
  /* Aufdrehen: kommt der Ball von hinten und er steht, muss er sich mit Ball erst umdrehen (rund 0,5 bis 1 s, wer halb offen annimmt oder wendig ist schneller). Bis dahin geht es kaum nach vorn, dafür liegt das Klatschenlassen nahe */
  S.auf = null; if (TUNE('AUF', 1) && m.pos !== 'TW' && wasPass && from && from._side === side) { const [, q0] = toT(side, b.x0, b.y0), [, q1] = toT(side, m.x, m.y), L0 = Math.hypot(m.x - b.x0, m.y - b.y0) || 1, cs = (q1 - q0) / L0, vf = side === 0 ? m.vy : -m.vy; if (cs > 0.35 && vf < 2.2) { const dr = (cs - 0.35) / 0.65, t = (0.45 + 0.55 * dr) * (S.openBody ? 0.45 : 1) * (1.25 - (attr(m, 'bal') + attr(m, 'dri')) / 400); S.auf = { m, t: M.clock + t, open: S.openBody }; } }
  { let prc = 99; for (const o of onS(M.T[1 - side])) prc = Math.min(prc, Math.hypot(o.x - m.x, o.y - m.y)); S.oneT = from && from._side === side && (prc < 2.6 || (m.rot && m.rot.k === 'hinter die Linie' && prc < 6)) && m.pos !== 'TW' && rnd() < 0.3 + (attr(m, 'kpa') + attr(m, 'ant')) / 260 + (m.rot && m.rot.k === 'hinter die Linie' ? 0.25 : 0); } // unter Druck direkt weiterspielen
  S.nextDec = M.clock + (0.25 + (100 - (m.ae || m.p.a)[AI.bal]) / 400 + rnd() * 0.25 + (scanned ? -0.08 : 0.22)) * decK(M, m);
  S.carryFrom = [m.x, m.y];
  if (S.oneT) S.nextDec = M.clock + 0.3;
  if (TUNE('OTP', 1) && wasPass && m.pos !== 'TW' && !S.oneT) { const od = nearestOpp(M, side, m.x, m.y); if (od < 5 && od > 1 && rnd() < 0.55 + (attr(m, 'kpa') - 60) / 150 + (attr(m, 'ant') - 60) / 250) { const f = gkFree(M, m); if (f > 0) S.nextDec = Math.min(S.nextDec, M.clock + 0.18 + rnd() * 0.15); } } /* Pre-Scan: Gegner kommt, Mitspieler frei – direkt weiterspielen */
  if (m.pos === 'TW' && !S.inHand && TUNE('GKQ', 1)) { const f = gkFree(M, m); if (f > 0) S.nextDec = Math.min(S.nextDec, M.clock + (TUNE('GKD', 1) ? (wasPass && from && from._side === side && f >= 6 && rnd() < clamp(0.22 + (attr(m, 'kpa') - 60) / 130, 0.08, 0.5) ? 0.3 : f >= 10 ? 0.5 + rnd() * 0.7 : 0.8 + rnd() * 0.8) : f >= 10 ? 0.8 + rnd() * 1.0 : 1.2 + rnd() * 0.8) * (M.T[side].ins.tempo > 70 ? 0.8 : 1)); } /* Torwart am Fuß: ist jemand frei, wird schnell gespielt (1–2 Kontakte) – nur gegen Mann-gegen-Mann wird gelockt */
  if (S.openBody && m.pos !== 'TW' && from && from._side === side) { // erste Ballmitnahme in den freien Raum
    const [mu, mv] = toT(side, m.x, m.y); const [fx, fy] = frT(side, mu, mv + 6);
    if (nearestOpp(M, side, fx, fy) > 5) { const dx = fx - m.x, dy = fy - m.y, l = Math.hypot(dx, dy) || 1; m.vx += dx / l * 0.8; m.vy += dy / l * 0.8; m.tx = fx; m.ty = fy; m.urg = 0.6; }
  }
  // Torwart mit dem Ball in der Hand: Spiel beruhigen oder schnell umschalten (max. 6 Sekunden)
  S.inHand = false; const rueckP = (wasPass && from && from._side === side) || backK || (TUNE('BPS', 1) && S.rpG === m && (!S.lastTouch || S.lastTouch._side === side)); /* verspringt ihm der Rückpass, bleibt die Hand verboten, bis ein Gegner am Ball war */
  S.rpG = m.pos === 'TW' && rueckP ? m : null;
    const amFuss = m.pos === 'TW' && TUNE('GKD', 1) && b0st === 'loose' && b0v < 11 && nearestOpp(M, side, m.x, m.y) > 13 && (twEile(M, side) > 0 || gkFree(M, m) > 0) && rnd() < (twEile(M, side) > 0 ? 0.85 : clamp(0.4 + (attr(m, 'kpa') - 60) / 120, 0.2, 0.7)); S.zsG = amFuss && twEile(M, side) > 0 ? m : null; /* Zeitspiel: erst mit dem Fuß annehmen */ /* darf zugreifen, muss aber nicht: ohne Druck bleibt der Ball am Fuß und läuft schneller weiter */
    if (m.pos === 'TW' && inOwnBox(m) && !rueckP && !amFuss) { // nur der flache Rückpass des Mitspielers darf nicht aufgenommen werden
    S.heavy = 0; S.badTouch = 0;
    S.inHand = true; const opp = onS(M.T[1 - side]);
    const back = opp.filter(o => toT(side, o.x, o.y)[1] > 60).length; const near = opp.filter(o => Math.hypot(o.x - m.x, o.y - m.y) < 28).length;
    const T = M.T[side]; const freeFwd = onS(T).filter(q => q !== m && toT(side, q.x, q.y)[1] > 45 && nearestOpp(M, side, q.x, q.y) > 11).length; // freie Mitspieler vorne für den schnellen Abwurf
    const zl = twEile(M, side), hold = back <= 3 && freeFwd >= 1 && zl < 1 ? 0.8 + rnd() * 0.7 : zl < 0 ? 1.1 + rnd() * 1.2 : zl > 0 ? 5.2 + rnd() * 2.2 : 3.2 + rnd() * 2.6; /* bei Rückstand sofort weiter, bei Führung kurz vor Schluss fast die erlaubten acht Sekunden */ // Konterchance sofort nutzen, sonst in Ruhe nach vorne gehen und die Mitspieler freilaufen lassen (max. 6 s)
    S.handUntil = M.clock + hold; S.nextDec = M.clock + Math.min(hold, 1.2); S.handMin = M.clock + (hold < 2.4 ? 0.6 : zl > 0 ? 4.2 + rnd() * 1.2 : 2.2 + rnd() * 1.4); /* erst aufstehen, sortieren, umschauen – nur der schnelle Konterabwurf kommt sofort */
  }
  if (S.dbg) { const [u, v] = toT(side, m.x, m.y); if (v > 88.5 && Math.abs(u - 34) < 20.2) { const k = 'box:' + (pass && from && from._side === side ? pass : from && from._side !== side ? 'int' : 'loose'); S.dbg.rc = S.dbg.rc || {}; S.dbg.rc[k] = (S.dbg.rc[k] || 0) + 1; } }
}
// Befreiungsschlag: Ball weg vom eigenen Tor
// Ball ins Aus: im Zweikampf an der Linie, beim Klären unter Druck, bei abgefälschten Bällen (Einwürfe und Ecken wie im echten Spiel)
function knockOut(M, m, src) {
  const dL = m.x, dR = PW - m.x; const [, v] = toT(m._side, m.x, m.y); const own = m._side === 0 ? m.y : PLEN - m.y; // Abstand zur eigenen Grundlinie
  let vx, vy; if (own < 9 && Math.min(dL, dR) > 7 && rnd() < 0.6) { const D = own + 1.5; vy = (m._side === 0 ? -1 : 1) * Math.max(7, D * 2.6); vx = (rnd() - 0.5) * 5 + (m.x < 34 ? -2 : 2); } // hinter das eigene Tor: Ecke
  else { const left = dL < dR; const D = Math.min(dL, dR) + 1.5; vx = (left ? -1 : 1) * Math.max(6, D * 2.6); vy = (rnd() - 0.5) * 6 + (m._side === 0 ? 1.5 : -1.5); }
  const vz0 = src === 'clear' ? 3 + rnd() * 3 : rnd() * 1.2;
  if (TUNE('BKO', 1)) { const L0 = Math.hypot(vx, vy) || 1, need = L0 / 2.6 + 4 + rnd() * 5; let lo = 1, hi = 34; for (let i = 0; i < 20; i++) { const md = (lo + hi) / 2; if (rollDist(md, vz0) < need) lo = md; else hi = md; } const v = Math.min(30, hi); vx = vx / L0 * v; vy = vy / L0 * v; } /* nur so fest, dass er sicher über die Linie geht – kein 50-km/h-Strich über den Platz */
  looseBall(M, vx, vy, src || 'tackle', vz0, TUNE('BKO', 1)); M.S.lastTouch = m; M.S.outBy = M.clock; M.S.b.free = M.clock + 1;
}
const nearLine = (m, d) => Math.min(m.x, PW - m.x) < d;
// Entscheidungstempo: im Aufbau hat man Zeit am Ball, im letzten Drittel wird schnell und instinktiv gehandelt
/* Wie eilig hat es der Torwart? -1 Rückstand oder Angriff um jeden Preis, 1 Zeitspiel, 0 normal */
function twEile(M, side) { if (!TUNE('TWE', 1)) return 0; const ld = M.sc[side] - M.sc[1 - side], mn = minuteOf(M.half, M.clock), T = M.T[side], sh = T.shout && SHOUTS[T.shout.k]; if (sh && sh.zeit) return 1; if (ld < 0 && (mn >= 55 || ld < -1)) return -1; if (ld === 1 && mn >= 72 || ld === 2 && mn >= 80) return 1; return ld <= 0 && mn >= 82 && T.ins.tempo >= 65 ? -1 : 0; }
function decK(M, m) { const v = toT(m._side, m.x, m.y)[1]; const I = M.T[m._side].ins; const pr0 = nearestOpp(M, m._side, m.x, m.y); /* unter Druck muss es schnell gehen */ return SIM_T.dec * (v > 86 ? 0.5 : v > 72 ? 0.75 : v > 55 ? 0.92 : 1) * (M.S.counter > M.clock ? 0.3 : 1) * (pr0 < 2.5 ? 0.46 : pr0 < 4.5 ? 0.75 : 1) * (1.45 - I.tempo / 110) * (I.verlU > M.clock ? 0.8 : 1) * (onS(M.T[m._side]).some(q => q !== m && q.run && q.run.until > M.clock && (q.run.kind === 'dritter' || q.run.kind === 'luecke')) ? 0.35 : 1); /* läuft ein Mitspieler den einstudierten Weg, wird direkt gespielt */ } // Konter und Tempofußball: schnell spielen
// Am Ball steht niemand still: solange er eine Anspielstation sucht, treibt er den Ball mit kleinen Schritten in den freien Raum, weg vom nächsten Gegner, gern etwas nach vorn
function treiben(M, m) {
  const S = M.S; if (S.trb === m && Math.hypot(m.tx - m.x, m.ty - m.y) > 1.3 && M.clock - S.trbT < 1.6) return;
  const O = onS(M.T[1 - m._side]), R = onS(M.T[m._side]), [u, v] = toT(m._side, m.x, m.y), la = Math.atan2(m.vy, m.vx), lv = Math.hypot(m.vx, m.vy); let best = null, bs = -1e9;
  for (let i = 0; i < 10; i++) { const w = i * 0.6283, X = m.x + Math.cos(w) * 2.8, Y = m.y + Math.sin(w) * 2.8; if (X < 2 || X > PW - 2 || Y < 2 || Y > PLEN - 2) continue; const [cu, cv] = toT(m._side, X, Y); let od = 9, rd = 5; for (const o of O) od = Math.min(od, Math.hypot(o.x - X, o.y - Y)); for (const q of R) if (q !== m) rd = Math.min(rd, Math.hypot(q.x - X, q.y - Y));
    const s = Math.min(od, 7) * 0.5 + (cv - v) * TUNE('TRBV', 0.16) + Math.min(rd, 4) * 0.12 - (lv > 0.6 ? (1 - Math.cos(w - la)) * 0.45 : 0) - (v > 88 ? Math.abs(cu - 34) * 0.03 : 0); if (s > bs) { bs = s; best = [X, Y]; } }
  if (best) { m.tx = best[0]; m.ty = best[1]; S.trb = m; S.trbT = M.clock; }
}
function clearBall(M, m) {
  if (rnd() < 0.24 * SIM_T.out && nearLine(m, 16)) { m.s.cl++; m.sc += 0.03; return knockOut(M, m, 'clear'); } // sicher ist sicher: ins Seitenaus
  const [gx, gy] = frT(m._side, 34, 0); const d = Math.hypot(m.x - gx, m.y - gy) || 1;
  const sp = 11 + rnd() * 7; const lat = (rnd() - 0.5) * 1.2;
  const ux = (m.x - gx) / d, uy = (m.y - gy) / d;
  looseBall(M, (ux + lat * uy) * sp, (uy - lat * ux) * sp, 'clear'); M.S.lastTouch = m; m.s.cl++; m.sc += 0.04;
}
/* Ballphysik 2.0, Schritt 1: lose Bälle fliegen, springen, rutschen und rollen nach ballphysik.js. bpWeit: wie weit kommt er (upTo: wie lange braucht er bis dahin)? */
const BP2 = () => TUNE('BP2', 1) && typeof bpSchritt === 'function';
function bpWeit(v, vz, upTo) { const q = [0, 0, 0, v, 0, vz || 0, 0, (vz || 0) > 0.4 ? 0 : v / BP.r, 0]; for (let i = 0; i < 600; i++) { bpSchritt(q, 0.02, BPR); if (upTo != null && q[0] >= upTo) return (i + 1) * 0.02; if (q[2] === 0 && q[5] === 0 && q[3] < 0.05) break; } return upTo != null ? 12 : q[0]; }
/* gleiche Reichweite wie bisher, aber echter Verlauf: ein Tritt von 4 m Weite bleibt ein Tritt von 4 m Weite, er kommt nur langsamer weg und rollt länger aus */
function bpTempo(v, vz) { if (v < 0.3) return v; const R0 = BPR; BPR = BP_RASEN.trocken; const D = rollAlt(v, vz); let lo = 0.2, hi = v * 1.4 + 1; for (let i = 0; i < 12; i++) { const md = (lo + hi) / 2; if (bpWeit(md, vz) < D) lo = md; else hi = md; } BPR = R0; return (lo + hi) / 2; }
function rollDist(v0, vz, upTo) { return BP2() ? bpWeit(v0, vz, upTo) : rollAlt(v0, vz, upTo); }
function rollAlt(v0, vz, upTo) { let x = 0, v = v0, z = vz > 0 ? 0.01 : 0, w = vz || 0; for (let i = 0; i < 80 && v > 0.05; i++) { if (upTo != null && x >= upTo) return i * SDT; x += v * SDT; if (z > 0 || w > 0) { z += w * SDT; w -= 9.81 * SDT; if (z <= 0) { z = 0; w = Math.abs(w) > 1.5 ? -w * 0.42 : 0; v *= 0.82; } } if (!(z > 0.2)) v = Math.max(0, v * Math.exp(-0.75 * SDT) - 1.1 * SDT); else v *= Math.max(0, 1 - 0.5 * SDT); } return upTo != null ? 80 * SDT : x; } /* wie weit kommt ein Ball mit diesem Tempo nach den Regeln von simBall? */
function looseTo(M, X, Y, src, vz) { const b = M.S.b, dx = X - b.x, dy = Y - b.y, D = Math.hypot(dx, dy) || 0.1; let lo = 0.5, hi = 40; for (let i = 0; i < 22; i++) { const md = (lo + hi) / 2; if (rollDist(md, vz) < D) lo = md; else hi = md; } const v = (lo + hi) / 2; looseBall(M, dx / D * v, dy / D * v, src, vz, 1); b.z = 0.6; b.free = M.clock + 0.9; return Math.min(3, rollDist(v, vz, D * 0.85)); } /* Ball mit echtem Tempo dorthin schicken, wo er liegen bleiben soll */
/* Kopfball: wer köpft, gegen wen er hochsteigt – die 3D-Ansicht zeigt genau dieses Duell */
function hdr(M, p, o, k) { M.S.hdL = { t: M.clock, p: p.id, o: o ? o.id : 0, k }; }
function hdRival(M, m, r) { let best = null, bd = r || 2.6; for (const o of onS(M.T[1 - m._side])) { const d = Math.hypot(o.x - m.x, o.y - m.y); if (d < bd && o.pos !== 'TW') { bd = d; best = o; } } return best; }
/* Freilaufen (Jascha, 2.1.27): raus aus dem Deckungsschatten in den Raum, der etwas bringt. Der Mitspieler vergleicht Plätze rund um seine Position: Ist die Linie zum Ball frei, wie weit ist der Gegner weg, und hätte er dort selbst schon den übernächsten Pass? Antizipation entscheidet, wie gut er wählt */
const FRL_R = [[0, 0], [1, 0], [0.7, 0.7], [0, 1], [-0.7, 0.7], [-1, 0], [-0.7, -0.7], [0, -1], [0.7, -0.7]];
function frlOrt(M, m, c, tx, ty, alt) {
  const O = onS(M.T[1 - m._side]).filter(o => Math.hypot(o.x - tx, o.y - ty) < 32), dir = frT(m._side, 34, 60)[1] > frT(m._side, 34, 50)[1] ? 1 : -1, cx = c.x + (c.vx || 0) * 0.5, cy = c.y + (c.vy || 0) * 0.5, vorn = onS(M.T[m._side]).filter(q => q !== m && q !== c && q.pos !== 'TW' && (q.y - ty) * dir > 3 && Math.hypot(q.x - tx, q.y - ty) < 26).slice(0, 4), W = ['IV', 'LIB'].includes(m.pos) ? TUNE('FRI', 2.2) : TUNE('FRM', 3.8);
  const linie = (ax, ay, bx, by, K) => { const lx = bx - ax, ly = by - ay, L2 = lx * lx + ly * ly || 1, L = Math.sqrt(L2); let r = K; for (const o of O) { const ox = o.x + (o.vx || 0) * 0.4, oy = o.y + (o.vy || 0) * 0.4, t = ((ox - ax) * lx + (oy - ay) * ly) / L2; if (t < 0.06 || t > 0.96) continue; r = Math.min(r, Math.hypot(ax + lx * t - ox, ay + ly * t - oy) / (0.6 + 0.09 * t * L)); } return r; };
  let b = null, bw = -99, w0 = 0; for (const [rx, ry] of FRL_R) for (const k of rx || ry ? [0.5, 1] : [1]) { const x = tx + rx * W * k, y = ty + ry * W * k; if (x < 1.5 || x > 66.5 || y < 1.5 || y > 103.5) continue; let n = 9; for (const o of O) n = Math.min(n, Math.hypot(o.x + (o.vx || 0) * 0.4 - x, o.y + (o.vy || 0) * 0.4 - y)); let w = Math.min(1.7, linie(cx, cy, x, y, 2)) * 1.6 + Math.min(n, 6) * 0.28 - Math.hypot(rx, ry) * W * k * 0.2; for (const q of vorn) if (linie(x, y, q.x, q.y, 2) > 1.2) { w += 0.5; break; } if (alt && Math.hypot(alt.x - rx * W * k, alt.y - ry * W * k) < 1) w += 0.35; w += (rnd() - 0.5) * clamp((85 - attr(m, 'ant')) / 50, 0, 1) * 0.9; if (!rx && !ry) w0 = w; if (w > bw) { bw = w; b = [rx * W * k, ry * W * k]; } }
  return { t: M.clock, c: c.id, x: bw > w0 + 0.3 ? b[0] : 0, y: bw > w0 + 0.3 ? b[1] : 0, g: clamp(0.35 + (bw - w0) * 0.12, 0.35, 0.7) };
}
/* Brustpass wie Lewis Dunk (Jascha, 2.1.27): Kommt der hohe Ball ohne Gegner an, lässt er ihn von der Brust zum freien Nebenmann oder zum eigenen Torwart tropfen. Eine Berührung, danach fällt und rollt der Ball allein */
function brustPass(M, m) {
  const side = m._side, [, v0] = toT(side, m.x, m.y); let best = null, bw = 2.2; for (const q of onS(M.T[side])) { if (q === m) continue; const d = dist(q, m); if (d < 4 || d > (q.pos === 'TW' ? 14 : 11) || q.pos === 'TW' && v0 > 30) continue; const od = nearestOpp(M, side, q.x, q.y); if (od < 4.5) continue; const w = Math.min(od, 9) * 0.5 - Math.abs(d - 7) * 0.15 + (q.pos === 'TW' ? 0.4 : 0); if (w > bw) { bw = w; best = q; } }
  if (!best) return false; const S = M.S, b = S.b; if (b.from && b.from !== m) passOk(M, b.from); b.x = b.x1; b.y = b.y1; passV(M, m, 'short'); const e = (1.1 - attr(m, 'bal') / 120) * 1.6; looseTo(M, best.x + (best.vx || 0) * 0.7 + (rnd() - 0.5) * e, best.y + (best.vy || 0) * 0.7 + (rnd() - 0.5) * e, 'knockdown', 0.7); S.brL = { t: M.clock, p: m.id, k: 2 }; S.b.z = 1.28; S.b.free = M.clock + 0.25; S.b.pf = m; S.lastTouch = m; S.car = null; return true;
}
/* Annahme mit dem Kopf (Jascha, 2.1.27): Ist ein Mitspieler frei, legt er ab. Sonst nickt er sich den Ball weich in den Lauf und holt ihn sich selbst. Technik schwach: der Ball springt weiter weg */
function kopfAnnahme(M, m, pr) {
  const S = M.S, b = S.b, von = b.from; b.x = b.x1; b.y = b.y1; b.z = 1.66; if (rnd() < TUNE('KOP', 0.5) && headTo(M, m, 'knockdown')) { if (von && von !== m) passOk(M, von); passV(M, m, 'short'); hdr(M, m, null, 'ab'); S.b.z = 1.66; S.b.pf = m; S.car = null; return true; }
  const tec = attr(m, 'bal') * 0.6 + attr(m, 'kop') * 0.4, o = onS(M.T[1 - m._side]).reduce((a, x) => x.pos !== 'TW' && (!a || dist(x, m) < dist(a, m)) ? x : a, null), sp = Math.hypot(m.vx, m.vy); let rx = sp > 1 ? m.vx / sp : 0, ry = sp > 1 ? m.vy / sp : 0; if (sp <= 1) { const [nx, ny] = frT(m._side, ...(p => [p[0], p[1] + 1])(toT(m._side, m.x, m.y))); rx = nx - m.x; ry = ny - m.y; } if (o) { const ox = m.x - o.x, oy = m.y - o.y, od = Math.hypot(ox, oy) || 1, g = clamp(1.6 - od / 5, 0, 1.2); rx += ox / od * g; ry += oy / od * g; } const rl = Math.hypot(rx, ry) || 1, w = 1.0 + sp * 0.55 + clamp((75 - tec) / 22, 0, 2.2) * rnd(), q = (rnd() - 0.5) * (1.3 - tec / 130);
  if (von && von !== m) passOk(M, von); looseTo(M, clamp(m.x + (rx / rl - ry / rl * q) * w, 1, 67), clamp(m.y + (ry / rl + rx / rl * q) * w, 1, 104), 'knockdown', 0.9); S.b.z = 1.66; S.b.free = M.clock + 0.3; S.b.pf = m; S.lastTouch = m; S.car = null; hdr(M, m, null, 'ab'); if (S.dbg) S.dbg.kopfan = (S.dbg.kopfan || 0) + 1; return true;
}
function headTo(M, m, src) { /* Kopfball zum freien Mitspieler – gelingt nach Können; sonst segelt er ungefähr dorthin */
  const side = m._side, [, v0] = toT(side, m.x, m.y); let best = null, bw = -1; for (const q of onS(M.T[side])) { if (q === m || q.pos === 'TW') continue; const d = dist(q, m); if (d < 3.5 || d > 17) continue; const od = nearestOpp(M, side, q.x, q.y), [, v] = toT(side, q.x, q.y); if (v0 < 30 && v < v0 - 3) continue; const w = Math.min(od, 6) + clamp((v - v0) * 0.12, -1, 1.2) - Math.abs(d - 8) * 0.12; if (w > bw) { bw = w; best = q; } }
  if (!best || bw < 1.5) return false; const d = dist(best, m), vz = 1.2 + d * 0.14, T = (vz + Math.sqrt(vz * vz + 2 * 9.81 * 2)) / 9.81, e = (1.2 - attr(m, 'kop') / 120) * d * 0.35; const X = best.x + (best.vx || 0) * T * 0.7 + (rnd() - 0.5) * 2 * e, Y = best.y + (best.vy || 0) * T * 0.7 + (rnd() - 0.5) * 2 * e; const k = 1.12 / T; looseBall(M, (X - M.S.b.x) * k, (Y - M.S.b.y) * k, src || 'knockdown', vz); M.S.b.z = 2; M.S.b.free = M.clock + 0.25; M.S.lastTouch = m; return true; }
function looseBall(M, vx, vy, src, vz, roh) { const b = M.S.b; b.w = null; b.src = src || ''; b.vz = vz || ({ clear: 6 + rnd() * 4, header: 2.5 + rnd() * 3, crossclear: 4.5 + rnd() * 3, deflect: 1 + rnd() * 3, knockdown: 1.5, tackle: rnd() * 1.5 }[src] || 0); if (M.S.dbg) { M.S.dbg.ls = M.S.dbg.ls || {}; M.S.dbg.ls[src || '?'] = (M.S.dbg.ls[src || '?'] || 0) + 1; } b.pf = null; b.from = null; b.to = null; const z0 = b.st === 'shot' && b.kind === 'kopf' ? Math.min(1.6, b.z || 0) : BP2() && TUNE('BP7', 1) && ['header', 'crossclear', 'knockdown'].includes(b.src) ? clamp(b.z || 0, 1.4, 2.3) : 0; /* ein Kopfball startet am Kopf, nicht am Boden */ b.st = 'loose'; if (BP2() && !roh && src !== 'nobody' && src !== 'carlost') { const v0 = Math.hypot(vx, vy), k = v0 > 0.3 ? bpTempo(v0, b.vz) / v0 : 1; vx *= k; vy *= k; } b.vx = vx; b.vy = vy; b.z = z0; M.S.car = null; for (const T of M.T) for (const q of T.pl) q.recv = 0; }

function simBall(M) {
  const S = M.S; const b = S.b; const dt = SDT;
  if (b.st === 'car') {
    const m = S.car; if (!m || !m.on) { looseBall(M, 0, 0, 'carlost'); return; }
    if (vorlage(M, m)) return;
    const sp = Math.hypot(m.vx, m.vy) || 1; let fx = m.x + m.vx / sp * 0.6, fy = m.y + m.vy / sp * 0.6; if (TUNE('ABS', 1)) [fx, fy] = abschirmen(M, m, fx, fy); if (TUNE('GLU', 1) && b.cid !== m.id) { b.cid = m.id; b.glue = 1; } const ex = fx - b.x, ey = fy - b.y, el = Math.hypot(ex, ey); if (b.glue && el > 1.5) { b.x += ex / el * 1.5; b.y += ey / el * 1.5; } else { b.x = fx; b.y = fy; b.glue = 0; } b.z = 0; if (m.pos === 'TW') { const [bu, bv] = toT(m._side, b.x, b.y); if (bv < 0.7) { const [nx, ny] = frT(m._side, bu, 0.7); b.x = nx; b.y = ny; } } /* der Torwart trägt oder führt den Ball nie über die eigene Linie */ else { const [bu, bv] = toT(m._side, b.x, b.y); if (bv > 103.8 && Math.abs(bu - 34) < 3.9) { const [nx, ny] = frT(m._side, bu, 103.8); b.x = nx; b.y = ny; S.nextDec = Math.min(S.nextDec || 0, M.clock); } } /* vor dem leeren Tor: einschieben statt mit dem Ball über die Linie laufen */ /* angenommen: der Ball kommt zum Fuß – er springt nicht dorthin */
  } else if (b.st === 'air') {
    const k = ballPosAir(M);
    // Abseits: Pfiff, sobald der Ball beim Spieler ankommt
    if (b.off && k >= 0.95) { const o = b.off; const side = o._side; M.st.off[side]++; ev(M, 'off', side, { p: o.id, wrong: b.offW ? 1 : 0 }); if (b.offW) refErr(M, 'offW', side, { p: o.id }, true); deadBall(M, 1 - side, o.x, o.y, 'fk', ri(8, 15), null, '🚩 Abseits – Freistoß ' + G.clubs[side === 0 ? M.a : M.h].short); return; }
    /* Zielspieler: kommt der flache Ball auf Fußnähe vorbei, nimmt er ihn genau dort an – er lässt ihn nicht erst vorbeilaufen und holt ihn zurück */
    let recT = 9, recP = null; if (TUNE('RCP', 1) && b.to && b.to.on && !b.h && b._px != null && k > 0.3) { const r = b.to, dx = b.x - b._px, dy = b.y - b._py, L2 = dx * dx + dy * dy; if (L2 > 1e-6) { const t = clamp(((r.x - b._px) * dx + (r.y - b._py) * dy) / L2, 0, 1), cx = b._px + dx * t, cy = b._py + dy * t; if (t < 0.999 && Math.hypot(r.x - cx, r.y - cy) < 0.85) { recT = t; recP = [cx, cy]; } } }
    // Abfangen unterwegs: geprüft wird die ganze Strecke seit dem letzten Schritt – ein scharfer Pass „springt“ nicht mehr über einen Gegner hinweg
    if (TUNE('ICP', 1)) { const px = b._px != null ? b._px : b.x0, py = b._py != null ? b._py : b.y0, pz = b._pz || 0; b._px = b.x; b._py = b.y; b._pz = b.z; if (k > 0.02) { const dx = b.x - px, dy = b.y - py, L2 = dx * dx + dy * dy, v = Math.sqrt(L2) / dt, side = b.from._side, tk = M.clock - b.t0; let hit = null, ht = 2, hd = 9;
        for (const o of onS(M.T[1 - side])) { if (b.icp && b.icp.has(o)) continue; if (b.eck === 2 || b.eck && o.pos === 'TW') continue; /* die Ecke aufs Tor entscheidet sich im Gedränge vor ihm */ const t = L2 > 1e-6 ? clamp(((o.x - px) * dx + (o.y - py) * dy) / L2, 0, 1) : 0, cx = px + dx * t, cy = py + dy * t, d = Math.hypot(o.x - cx, o.y - cy), z = pz + (b.z - pz) * t; const gk = o.pos === 'TW' && inOwnBox(o), top = gk ? 2.5 : 1.7; if (z > top) continue; const reach = 0.95 + (o.ae || o.p.a)[AI.aty] / 260 + (gk ? 0.9 : 0); if (d > reach) continue; if (t >= 0.999 && k < 0.98 && d > 0.5) continue; /* erst prüfen, wenn der Ball auf seiner Höhe ist */
          (b.icp = b.icp || new Set()).add(o); const fr = Math.hypot(cx - b.x0, cy - b.y0); if (b.to && Math.hypot(cx - b.x1, cy - b.y1) < (b.kind === 'cross' && !gk ? TUNE('CXR', 1.6) : 1.6)) continue; /* Duell am Empfänger regelt arrive() */ if (fr < 1.0) continue;
          const react = clamp((tk - 0.08 + fr * 0.01) / 0.38, 0, 1), body = d < 0.42; let p = body ? 0.80 + 0.18 * react : (1.05 - (d - 0.42) / (reach - 0.42) * 0.65) * (0.66 + (o.ae || o.p.a)[AI.aty] / 260) * (0.35 + 0.65 * react) * clamp(1.25 - v / 60, 0.7, 1); p *= z > 1.0 && !gk ? 0.75 : 1; if (b.kind === 'cross' && fr < 8 && !gk) p *= TUNE('CXS', 0.3) * (b.low ? 1.7 : 1); p = clamp(p * TUNE('ICK', 1), 0, 0.98);
          if (rnd() < p && t < ht) { ht = t; hit = o; hd = d; } }
        if (hit && ht > recT) hit = null;
        if (hit) { S.dfL = { t: M.clock, p: hit.id }; const o = hit, cx = px + dx * ht, cy = py + dy * ht; b.x = cx; b.y = cy; o.sc += 0.04; M.icN = (M.icN || 0) + 1; const clean = o.pos === 'TW' ? 0.9 : clamp(1.0 - v / 34 - hd * 0.22 + ((o.ae || o.p.a)[AI.bal] - 60) / 200, 0.12, 0.85); /* sauber abgefangen oder nur abgelenkt? hängt von Tempo, Abstand und Technik ab */
          if (rnd() < clean) { if (hd > 0.45 && o.pos !== 'TW') o.s.in++; /* abgefangen im Sinn der Statistik: hingegangen und den Ball behalten */ controlBall(M, o); } else if (o.pos !== 'TW' && rnd() < (nearLine(o, 7) ? 0.36 : nearLine(o, 14) ? 0.13 : 0.03) * SIM_T.out) knockOut(M, o, 'deflect'); else if (toT(o._side, o.x, o.y)[1] < 26 && nearestOpp(M, o._side, o.x, o.y) < 4 && rnd() < 0.55) clearBall(M, o); else { const a0 = Math.atan2(dy, dx), ang = a0 + (rnd() - 0.5) * (hd < 0.42 ? 4.2 : 1.5), sp = v * (hd < 0.42 ? 0.22 + rnd() * 0.15 : 0.3 + rnd() * 0.18); looseBall(M, Math.cos(ang) * sp, Math.sin(ang) * sp, 'deflect', 0.4 + rnd() * 1.6); S.lastTouch = o; } return; } } }
    else if (b.z < 1.9 && k > 0.08 && k < 0.97) {
      const side = b.from._side;
      for (const o of onS(M.T[1 - side])) {
        const d = Math.hypot(o.x - b.x, o.y - b.y); const reach = 0.9 + (o.ae || o.p.a)[AI.aty] / 220 + (o.pos === 'TW' && inOwnBox(o) ? 0.8 : 0) + (toT(o._side, o.x, o.y)[1] < 22 ? SIM_T.boxI : 0);
        if (d < reach) {
          const p = 0.42 * SIM_T.int * (0.55 + (o.ae || o.p.a)[AI.aty] / 220) * (1 - d / reach * 0.6) * (b.h ? 0.7 : 1) * (toT(o._side, o.x, o.y)[1] < 30 ? 1 + (M.T[o._side].ins.kompakt - 50) / 160 : 1) * (TUNE('CIRI', 1) && !b.h ? (() => { const [, v0] = toT(side, b.x0, b.y0), [, v1] = toT(side, b.x1, b.y1); return v0 > 68 && v1 <= v0 + 3 ? TUNE('CIRK', 0.55) : 1; })() : 1); /* Zirkulation vor dem Block: Quer- und Rückpässe am Sechzehner läuft der tiefe Block nicht jedes Mal an */ /* Kompaktheit: im engen Block vor dem eigenen Tor sind die Passwege zu */
          if (rnd() < p) { if (o.pos !== 'TW' && rnd() < (nearLine(o, 7) ? 0.36 : nearLine(o, 14) ? 0.13 : 0.03) * SIM_T.out) { o.s.in++; o.sc += 0.04; knockOut(M, o, 'deflect'); } else if (rnd() < 0.62 || o.pos === 'TW') { b.x = o.x; b.y = o.y; controlBall(M, o); } else if (toT(o._side, o.x, o.y)[1] < 30) { o.s.in++; clearBall(M, o); } else { const ang = rnd() * 6.28; if (!abprall(M, 'deflect')) looseBall(M, Math.cos(ang) * 6, Math.sin(ang) * 6, 'deflect'); S.lastTouch = o; o.s.in++; o.sc += 0.05; } return; }
        }
      }
    }
    if (recP) { b.x = recP[0]; b.y = recP[1]; b.x1 = b.x; b.y1 = b.y; arrive(M); return; }
    if (k >= 1 && TUNE('RCP', 1) && b.to && b.to.on && !b.h && (b.ex || 0) < 3) { const r = b.to, dT = Math.hypot(r.x - b.x, r.y - b.y); if (dT > 0.95 && dT < 3.6) { let oc = false; for (const o of onS(M.T[1 - r._side])) if (Math.hypot(o.x - b.x, o.y - b.y) < Math.max(1.3, dT)) { oc = true; break; } if (!oc) { const [vx, vy] = airEndVel(b), q = 0.82 - (b.ex || 0) * 0.12; b.ex = (b.ex || 0) + 1; if (flachBP(b)) { const e = bpPass(b); b.T += dt; const s = bpS(e, b.T); b.x1 = b.x0 + e.nx * s; b.y1 = b.y0 + e.ny * s; } else { b.x1 += vx * dt * q; b.y1 += vy * dt * q; } return; } } } /* noch nicht am Mann: der Ball rollt weiter, der Mitspieler geht hin */
    if (k >= 1) arrive(M);
  } else if (b.st === 'loose') {
    // Ballphysik: Flugkurve, Aufsetzer, Rollreibung
    if (BP2()) { const w = b.w || (b.z > 0.1 || b.vz > 0.4 ? [0, 0, 0] : [-b.vy / BP.r, b.vx / BP.r, 0]), q = [b.x, b.y, b.z || 0, b.vx, b.vy, b.vz || 0, w[0], w[1], w[2]]; for (let i = 0; i < 20; i++) bpSchritt(q, dt / 20, BPR); [b.x, b.y, b.z, b.vx, b.vy, b.vz] = q; b.w = [q[6], q[7], q[8]]; }
    else {
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.z > 0 || b.vz > 0) { b.z = (b.z || 0) + (b.vz || 0) * dt; b.vz = (b.vz || 0) - 9.81 * dt; if (b.z <= 0) { b.z = 0; const B = TUNE('BPH', 1); b.vz = Math.abs(b.vz) > (B ? 0.9 : 1.5) ? -b.vz * (B ? 0.55 : 0.42) : 0; b.vx *= B ? 0.78 : 0.82; b.vy *= B ? 0.78 : 0.82; } } /* Aufsetzer: springt wie ein echter Ball auf Rasen, wird dabei flacher und langsamer */
    if (TUNE('BFR', 1) && !(b.z > 0.2)) { const sp = Math.hypot(b.vx, b.vy); const ns = Math.max(0, sp * Math.exp(-TUNE('BFK', 0.75) * dt) - TUNE('BFL', 1.1) * dt); const k = sp > 0 ? ns / sp : 0; b.vx *= k; b.vy *= k; } else { const f = Math.max(0, 1 - (b.z > 0.2 ? 0.5 : 1.8) * dt); b.vx *= f; b.vy *= f; } } /* Rasen: der Ball rollt aus statt abrupt liegen zu bleiben */
    let best = null, bd = 1.1, riv = null, rd = 1.8;
    if (!(b.free > M.clock)) for (const T of M.T) for (const m of onS(T)) { const keep = m.pos === 'TW' && inOwnBox(m); if (b.z > (keep ? 2.6 : 1.9)) continue; const d = Math.hypot(m.x - b.x, m.y - b.y) - (keep ? 0.9 : 0); if (d < bd) { bd = d; best = m; } }
    if (best && best.pos === 'TW' && inOwnBox(best) && b.z < 2.4) { controlBall(M, best); } // Torwart nimmt den Ball auf
    else if (best) {
      for (const m of onS(M.T[1 - best._side])) { const d = Math.hypot(m.x - b.x, m.y - b.y); if (d < rd) { rd = d; riv = m; } }
      if (riv && rnd() < 0.45 * (attr(riv, 'zwk') + attr(riv, 'kra')) / (attr(best, 'bal') + attr(best, 'kra') + 1) * (1.8 - rd) / 1.8 * 2) best = riv;
      if (S.zb && S.zb.q === best && M.clock < S.zb.t) { const z = S.zb; S.zb = null; S.car = best; b.st = 'car'; S.pos = z.side; S.lastTouch = best; return simShot(M, best, { via: 'corner', reb: 1 }); }
      if (toT(best._side, best.x, best.y)[1] < 22 && rnd() < 0.5 && best.pos !== 'TW' && nearestOpp(M, best._side, best.x, best.y) < 4) clearBall(M, best); else controlBall(M, best); // nur unter Druck befreien
    }
  } else if (b.st === 'shot') {
    const k = clamp((M.clock - b.t0) / b.T, 0, 1); b.x = b.x0 + (b.x1 - b.x0) * k; b.y = b.y0 + (b.y1 - b.y0) * k; b.z = (b.zE || 0) * k + b.hz * Math.sin(Math.PI * k * 0.9) * (b.zE > 2.6 ? 1 - 0.6 * k : 1) + (b.kind === 'kopf' ? 1.9 * (1 - k) : 0);
    if (TUNE('BP6', 1) && BP2()) [b.x, b.y, b.z] = bpHochOrt(bpHoch(b, b.zE || 0), Math.min(b.T, M.clock - b.t0)); /* Schritt 4: auch der Schuss fliegt nur noch nach Tempo, Drall, Luft und Schwerkraft */
    if (k >= 1) shotResolve(M);
    return;
  }
  if (b.st !== 'dead' && b.st !== 'shot') outCheck(M);
}
function inOwnBox(m) { const [u, v] = toT(m._side, m.x, m.y); return v < 16.5 && Math.abs(u - 34) < 20.2; }
function arrive(M) {
  const S = M.S; const b = S.b;
  // Wer kommt an den Ball? (Empfänger, Gegner, Torwart)
  let best = null, bd = 99, sec = null;
  for (const T of M.T) for (const m of onS(T)) { const d = Math.hypot(m.x - b.x, m.y - b.y); if (d < bd) { sec = best; bd = d; best = m; } }
  if (b.kind === 'cross') return crossArrive(M);
  const reach = 1.7;
  const tgt = b.to && b.to.on ? b.to : null;
  const dT = tgt ? Math.hypot(tgt.x - b.x, tgt.y - b.y) : 99; let oppCloser = false, duo = null;
  if (tgt) for (const o of onS(M.T[1 - tgt._side])) { const e = Math.hypot(o.x - b.x, o.y - b.y); if (o.pos !== 'TW' && e < (b.h ? 2.4 : TUNE('DUR', 1.8)) && dT < 2.6) { if (!duo || e < Math.hypot(duo.x - b.x, duo.y - b.y)) duo = o; } else if (e < dT + 0.3 && e < (o.pos === 'TW' ? 3.5 : 2.2)) { oppCloser = true; break; } }
  if (tgt && duo && !oppCloser) return duel(M, tgt, duo);
  if (tgt && !oppCloser && dT < (TUNE('RCP', 1) ? (b.h ? 2.4 : 1.4) + attr(tgt, 'ant') / 200 : 3.2 + attr(tgt, 'ant') / 60)) { best = tgt; bd = Math.min(1.6, Math.hypot(tgt.x - b.x, tgt.y - b.y) / 2); }
  if (!best || bd > reach) { if (TUNE('BPH', 1)) { const [vx, vy] = airEndVel(b), hh = hochBP(b) && BPASS.get(b), hz = hh && hh.P && hh.P.e ? Math.max(0, -hh.P.e[2]) * 1.15 : b.h ? 4 * b.h / b.T : 0, pf = b.clr ? null : b.from; looseBall(M, vx * (b.h ? 0.7 : 1), vy * (b.h ? 0.7 : 1), 'nobody', hz * 0.5); b.pf = pf; return; } const ux = (b.x1 - b.x0) / (b.T || 1), uy = (b.y1 - b.y0) / (b.T || 1); looseBall(M, ux * 0.35, uy * 0.35, 'nobody'); return; } /* keiner dran: der Ball läuft mit seinem Tempo weiter bzw. springt auf */
  if (best._side === b.from._side) {
    // Ballannahme unter Druck
    let pr = 99; for (const o of onS(M.T[1 - best._side])) { const e = Math.hypot(o.x - b.x, o.y - b.y); if (e < pr) pr = e; }
    const [fvx, fvy] = airEndVel(b), fts = TUNE('FTB', 1) ? clamp((Math.hypot(fvx - best.vx * 0.5, fvy - best.vy * 0.5) - FTM) * 0.004, -0.02, 0.05) : 0; if (S.dbg) (S.dbg.ft = S.dbg.ft || []).push(Math.hypot(fvx - best.vx * 0.5, fvy - best.vy * 0.5)); /* scharf angespielt ist schwerer zu verarbeiten als ein Zubringerball */
    const pc = -fts + 1 - ((TUNE('CTF', 1) ? (pr >= 3 && !b.h ? 0.013 : 0.034) : 0.045) * SIM_T.ctl) + (attr(best, 'bal') - 60) / 450 - (pr < 1.5 ? 0.2 : pr < 3 ? 0.08 : 0) * clamp(1 + (70 - (attr(best, 'bal') * 0.6 + attr(best, 'ner') * 0.4)) / 30, 0.5, 2) * ((() => { const [bu0, bv0] = toT(best._side, b.x, b.y); return bv0 > 88.5 && Math.abs(bu0 - 34) < 20 ? 1.9 : 1; })()) /* Ballannahme unter Druck ist eine Frage der Klasse */ - (b.h ? 0.06 : 0) - Math.max(0, bd - 1) * 0.08 - Math.min(0.12, b.err * 0.02) - (b.h ? 0 : RASA * (M.ras || 0) * clamp(1 + (70 - attr(best, 'bal')) / 90, 0.75, 1.3)) /* auf holprigem Platz springt der flache Ball kurz vor dem Fuß hoch */;
    if (b.brust && best === b.to && pr > 3.5 && rnd() < TUNE('BRP', 0.35) && brustPass(M, best)) return;
    if (b.brust) S.brL = { t: M.clock, p: best.id, k: 1 };
    if (b.kopfan && best === b.to && best.pos !== 'TW' && pr > 2.2 && kopfAnnahme(M, best, pr)) return;
    if (rnd() < pc || (best.pos === 'TW' && inOwnBox(best) && b.h)) { controlBall(M, best); return; }
    const ang = rnd() * 6.28, ftb = TUNE('FTB', 1) ? airEndVel(b) : null; if (b.from !== best) { passOk(M, b.from); } /* Pass kam an, die Annahme ist misslungen */ if (best.pos === 'TW') S.rpG = b.from && b.from !== best && b.from._side === best._side ? best : null; if (ftb) verspringt(M, best, ftb); else looseBall(M, Math.cos(ang) * 4, Math.sin(ang) * 4, 'miscontrol'); S.lastTouch = best; S.badTouch = M.clock + 1.5; return;
  }
  controlBall(M, best);
}
// Zweikampf um den ankommenden Ball: Kopfballduell bei hohen Bällen, sonst Laufduell um den Ball
function duel(M, att, def) {
  const S = M.S; const b = S.b; const air = b.h > 1.4 && (!!b.ze || !TUNE('KBH', 1));
  const da = Math.hypot(att.x - b.x, att.y - b.y), dd = Math.hypot(def.x - b.x, def.y - b.y);
  const sa = air ? attr(att, 'kop') * 0.5 + attr(att, 'spr') * 0.3 + attr(att, 'kra') * 0.2 + (pHeight(att.p) - 182) * 0.45 : attr(att, 'bal') * 0.4 + attr(att, 'kra') * 0.3 + attr(att, 'spd') * 0.3;
  const sd = air ? attr(def, 'kop') * 0.5 + attr(def, 'spr') * 0.3 + attr(def, 'kra') * 0.2 + (pHeight(def.p) - 182) * 0.45 : attr(def, 'zwk') * 0.4 + attr(def, 'aty') * 0.3 + attr(def, 'kra') * 0.3; /* in der Luft zählt auch die Körpergröße */
  const wa = Math.pow(sa / 60, 4) * (1.25 - da * 0.15), wd = Math.pow(sd / 60, 4) * (1.25 - dd * 0.15) * (air ? 1.08 : 1);
  const attWins = rnd() < wa / (wa + wd);
  M.st.tk[attWins ? att._side : def._side]++;
  if (attWins) {
    att.sc += 0.04; def.sc -= 0.02;
    if (air && rnd() < TUNE('KDP', 0.78)) { hdr(M, att, def, 'knock'); if (b.from && b.from._side === att._side && b.from !== att) { passOk(M, b.from); } /* der lange Ball ist beim Mitspieler angekommen – er leitet ihn per Kopf weiter */ if (TUNE('HTM', 1) && headTo(M, att)) return; const [u, v] = toT(att._side, att.x, att.y); const [X, Y] = frT(att._side, u + (rnd() - 0.5) * 8, v + 4 + rnd() * 5); looseBall(M, (X - att.x) * 1.2, (Y - att.y) * 1.2, 'knockdown'); b.z = 2; b.free = M.clock + 0.25; S.lastTouch = att; return; } // abgelegt / verlängert
    controlBall(M, att); return;
  }
  def.sc += 0.06; att.sc -= 0.02;
  if (air || toT(def._side, def.x, def.y)[1] < 30) { const [gx, gy] = frT(def._side, 34, 0); const d = Math.hypot(def.x - gx, def.y - gy) || 1; const sp = air ? 7 + rnd() * 5 : 10 + rnd() * 6; looseBall(M, (def.x - gx) / d * sp + (rnd() - 0.5) * 6, (def.y - gy) / d * sp, 'header'); if (air) { hdr(M, def, att, 'clear'); b.z = 2; b.free = M.clock + 0.3; } S.lastTouch = def; if (air && rnd() < 0.25) scene(M, def._side, 'hd', { p: def.id, o: att.id }); return; } // weggeköpft: zweiter Ball
  b.x = def.x; b.y = def.y; controlBall(M, def);
}
function hiGo(M, m) { /* hoher Ball: die zwei nächsten Angreifer und Verteidiger gehen zum Landepunkt und steigen hoch */ const b = M.S.b; if (!b.hg || b.hgT !== M.clock) { b.hgT = M.clock; b.hg = new Set(); if (b.T - (M.clock - b.t0) < 1.6) for (const T of M.T) { const L = onS(T).filter(q => q.pos !== 'TW').map(q => [Math.hypot(q.x - b.x1, q.y - b.y1), q]).sort((a, c) => a[0] - c[0]); if (L[0] && L[0][0] < 9) b.hg.add(L[0][1]); if (b.kind === 'cross' && L[1] && L[1][0] < 4) b.hg.add(L[1][1]); } } return b.hg.has(m); }
// Wohin kommt der Mitspieler bis zur Ankunft des Balls? Wunschpunkt so weit zurücknehmen, dass er ihn erlaufen kann (Schwung + Antritt)
function erreichbar(M, side, m, zu, zv, T) {
  const [u, v] = toT(side, m.x, m.y); const [u2, v2] = toT(side, m.x + (m.vx || 0) * T * 0.8, m.y + (m.vy || 0) * T * 0.8); const t = Math.max(0, T - 0.15), w = Math.min(0.5 * (3.2 + (m.ae || m.p.a)[AI.ant] * 0.02) * t * t, sprintOf(m) * t * 0.8) + 0.6;
  const dx = zu - u2, dy = zv - v2, d = Math.hypot(dx, dy); if (d <= w) return [zu, zv]; return [clamp(u2 + dx / d * w, 4, 64), clamp(v2 + dy / d * w, v - 1, 100.5)];
}
function crossArrive(M) {
  const S = M.S; const b = S.b; const side = b.from._side; const A = M.T[side], D = M.T[1 - side];
  const gk = onS(D).find(m => m.pos === 'TW');
  if (b.eck === 2) { /* direkt verwandelte Ecke: er streckt sich und kommt nicht mehr dran */ Object.assign(b, { sh: b.et, res: 'goal', xg: 0.03, o: {}, d: 34, assist: null, gk, side, via: 'eckdir', hz: 2.05, zE: 2.05, kind: 'eckdir' }); M.st.sh[side]++; M.st.xg[side] += 0.03; b.et.s.sh++; b.et.s.xg += 0.03; return shotResolve(M); }
  // Torwart pflückt die Flanke?
  if (gk) { const [gu, gv] = toT(side, b.x1, b.y1); const dg = Math.hypot(gk.x - b.x1, gk.y - b.y1); const sbh = attr(gk, 'sbh');
    if (TUNE('GKC', 1) ? b.gkc === gk && dg < TUNE('GKCD', 1.9) : gv > 98.5 - 5 && dg < (b.low ? 4.5 : 7) && rnd() < (0.35 + (sbh - 60) / 200) * (b.low ? 0.6 : 1) * (S.cornerTk ? 0.75 : 1)) {
      const crowd = onS(A).filter(q => Math.hypot(q.x - b.x1, q.y - b.y1) < 3).length; const ownIV = onS(D).find(q => q !== gk && Math.hypot(q.x - b.x1, q.y - b.y1) < 2.5);
      // Missverständnis: Torwart kommt, Verteidiger geht auch hin – keiner hat den Ball
      if (ownIV && rnd() < 0.05 + Math.max(0, 70 - sbh) / 400 + (gk.fam != null ? (100 - gk.fam) / 600 : 0)) { gk.sc -= 0.15; ev(M, 'cross', side, { p: b.from.id, cl: gk.id, mx: ownIV.id }); S.errM = gk; S.errAt = M.clock; looseBall(M, (rnd() - 0.5) * 5, (rnd() - 0.5) * 5, 'crossnone'); S.lastTouch = ownIV; return; }
      if (crowd >= 1 && rnd() < 0.25 + crowd * 0.15 - (sbh - 60) / 250) { // fausten statt fangen, wenn es eng wird
        gk.sc += 0.05; ev(M, 'cross', side, { p: b.from.id, cl: gk.id, fa: 1 }); const [gx, gy] = frT(side, 34, 105); const dx = b.x1 - gx, dy = b.y1 - gy, l = Math.hypot(dx, dy) || 1; looseBall(M, dx / l * (13 + rnd() * 5) + (rnd() - 0.5) * 5, dy / l * (13 + rnd() * 5), 'crossclear', 3); S.lastTouch = gk; S.gkF = { t: M.clock, p: gk.id, k: crowd > 1 || Math.hypot(gk.x - b.x1, gk.y - b.y1) > 1 ? 1 : 2 }; return; }
      gk.sc += 0.08; ev(M, 'cross', side, { p: b.from.id, cl: gk.id, ca: 1 }); if (TUNE('GKC', 1)) { b.x = b.x1; b.y = b.y1; S.gkF = { t: M.clock, p: gk.id, k: 3 }; } else { b.x = gk.x; b.y = gk.y; } controlBall(M, gk); return; } }
  const cand = []; for (const T of M.T) for (const m of onS(T)) { if (m.pos === 'TW') continue; const d = Math.hypot(m.x - b.x1, m.y - b.y1); if (d < 3.2) cand.push([m, d]); }
  if (!cand.length) { looseBall(M, (b.x1 - b.x0) * 0.08, (b.y1 - b.y0) * 0.08, 'crossnone'); return; }
  const w = cand.map(([m, d]) => [m, (b.low ? (attr(m, 'ant') * 0.5 + attr(m, 'spr') * 0.3 + attr(m, m._side === side ? 'abs' : 'ste') * 0.2) : (attr(m, 'kop') * 0.55 + attr(m, 'spr') * 0.25 + attr(m, 'kra') * 0.2 + (pHeight(m.p) - 182) * 0.45)) * (1.4 - d / 3.2) * (m._side === side ? 1 : SIM_T.hd * (b.low ? SIM_T.lowD : 1) * (S.cornerTk ? 0.8 : 1))]);
  const win = pickW(w, x => Math.pow(x[1] / 50, 4))[0];
  if (win._side === side) {
    const [, v] = toT(side, win.x, win.y);
    if (v > 86 && !b.low && TUNE('HLO', 1)) { const [wu, wv] = toT(side, win.x, win.y); const dg = Math.hypot(wu - 34, 105 - wv); const pr1 = nearestOpp(M, side, win.x, win.y); if (dg > TUNE('HLOD', 11) && pr1 < TUNE('HLOR', 1.0) && rnd() < TUNE('HLOP', 0.6)) { let mt = null, md = 13; for (const q of onS(M.T[side])) { if (q === win || q.pos === 'TW') continue; const e = dist(q, win); if (e < md && e > 3) { md = e; mt = q; } } if (mt) { passOk(M, b.from); b.x = win.x; b.y = win.y; S.lastTouch = win; const k = 1.6; looseBall(M, (mt.x - win.x) * k, (mt.y - win.y) * k, 'header'); hdr(M, win, hdRival(M, win), 'lay'); b.z = 2; b.free = M.clock + 0.25; return; } } } /* Kopfball unter Druck aus über 11 m: ablegen statt aufs Tor */
    if (v > 86 && rnd() < TUNE('CRC', 0) && nearestOpp(M, side, win.x, win.y) > 0.8) { b.x = win.x; b.y = win.y; controlBall(M, win); return; } /* angenommen statt direkt verwertet */
    if (v > 86) { passOk(M, b.from); S.lastPass = b.from; S.lastPassKind = 'cross'; S.lastPassT = M.clock; S.car = win; S.b.st = 'car'; if (!b.low) hdr(M, win, hdRival(M, win), 'shot'); return simShot(M, win, { header: !b.low, via: S.cornerTk ? 'corner' : 'cross', assist: b.from }); }
    if (!b.low && nearestOpp(M, side, win.x, win.y) < 3 && TUNE('HTM', 1)) { hdr(M, win, hdRival(M, win), 'lay'); passOk(M, b.from); if (headTo(M, win)) return; }
    controlBall(M, win); return;
  }
  // Klärung
  if (!b.low) hdr(M, win, hdRival(M, win), 'clear'); const hiC = !b.low; win.s.cl++; win.sc += 0.06; ev(M, 'cross', side, { p: b.from.id, cl: win.id });
  const wasSP = !!S.cornerTk; S.cornerTk = null;
  if (wasSP && rnd() < 0.28) { /* zweiter Ball nach der Ecke: die Klärung fällt dem Mann im Rückraum vor die Füße – Abschluss aus der zweiten Reihe */
    let sb = null, sd = 99; for (const q of onS(A)) { if (q.pos === 'TW') continue; const [qu, qv] = toT(side, q.x, q.y); if (qv < 76 || qv > 90 || Math.abs(qu - 34) > 18) continue; const e = nearestOpp(M, side, q.x, q.y); if (e > 2.5 && Math.abs(qu - 34) < sd) { sd = Math.abs(qu - 34); sb = q; } }
    if (sb) { b.x = win.x; b.y = win.y; S.lastTouch = win; { const kh = Math.min(1.6, 20 / Math.max(1, Math.hypot(sb.x - win.x, sb.y - win.y))); looseBall(M, (sb.x - win.x) * kh, (sb.y - win.y) * kh, 'header'); } /* höchstens 20 m/s, härter köpft niemand */ b.z = 2; b.free = M.clock + 0.3; S.zb = { q: sb, side, t: M.clock + 3 }; sb.run = { x: sb.x, y: sb.y, until: M.clock + 1, kind: 'nach' }; return; } } /* der Ball fliegt wirklich dorthin, geschossen wird, wenn er ankommt */
  if (rnd() < TUNE('FLCO', 0.36)) { M.st.ec[side]++; const [X, Y] = TUNE('COU', 1) ? cornerOut(M, side, toT(side, b.x1, b.y1)[0] < 34) : frT(side, b.x1 < 34 ? 0.3 : 67.7, 104.7); deadBall(M, side, X, Y, 'corner', ri(12, 22)); return; }
  const [ux, uy] = (() => { const [gx, gy] = frT(side, 34, 0); const d = Math.hypot(gx - win.x, gy - win.y) || 1; return [(gx - win.x) / d, (gy - win.y) / d]; })();
  looseBall(M, ux * (11 + rnd() * 6) + (rnd() - 0.5) * 8, uy * (11 + rnd() * 6), 'crossclear'); if (hiC) { S.b.z = 2; S.b.free = M.clock + 0.35; } S.lastTouch = win;
}
function outCheck(M) {
  const S = M.S; const b = S.b; const lt = S.lastTouch; const lts = lt ? lt._side : S.pos;
  if (b.x < -0.2 || b.x > PW + 0.2) { // Einwurf
    deadBall(M, 1 - lts, clamp(b.x, 0, PW), clamp(b.y, 1, PLEN - 1), 'ti', ri(6, 12)); return;
  }
  if (b.y < -0.2 || b.y > PLEN + 0.2) {
    const goalSideOwner = b.y < 0 ? 0 : 1; // welches Team verteidigt dieses Tor
    if (lts === goalSideOwner && b.x > 30.34 && b.x < 37.66 && (b.z || 0) < 2.44) { const tw = onS(M.T[goalSideOwner]).find(m => m.pos === 'TW'); if (tw && Math.hypot(tw.x - b.x, tw.y - b.y) < 6) { b.y = goalSideOwner ? PLEN - 0.5 : 0.5; b.vx = b.vy = 0; controlBall(M, tw); return; } b.x = b.x < 34 ? 29.8 : 38.2; } /* Kullerball vom eigenen Mann: der Torwart hält ihn auf der Linie fest */
    if (lts === goalSideOwner) { // Verteidiger zuletzt dran: Ecke
      const att = 1 - goalSideOwner; M.st.ec[att]++;
      const [X, Y] = [b.x < 34 ? 0.3 : 67.7, b.y < 0 ? 0.3 : 104.7]; deadBall(M, att, X, Y, 'corner', ri(14, 24));
    } else { const [X, Y] = frT(goalSideOwner, 34, 5.5); deadBall(M, goalSideOwner, X, Y, 'gk', ri(10, 22)); }
  }
}

// ---------- Schuss ----------
// Torgeometrie: Entfernung, Winkel, Bedrängnis und Gegenspieler im Schussweg
function shotGeo(M, sh, header) {
  const side = sh._side; const D = M.T[1 - side];
  const [u, v] = toT(side, sh.x, sh.y);
  const dxm = u - 34, dym = 105 - v; const d = Math.hypot(dxm, dym);
  let xg = 0.75 * Math.exp(-d / 6) * SIM_T.xg * (d > 9 ? Math.exp(-(d - 9) / 13) : 1); /* an 306 Bundesliga-Spielen geeicht: aus 13–18 m ist die Chance deutlich kleiner als bisher angenommen */
  const ang = Math.abs(Math.atan2(dxm, Math.max(0.5, dym))); if (ang > 0.9) xg *= clamp(1.5 - ang * 0.6, 0.35, 1);
  if (header) xg *= TUNE('HDX', 0.75) * (d > 8 ? Math.exp(-(d - 8) / 11) : 1); /* Kopfbälle sind viel seltener drin als Schüsse aus gleicher Lage, und jenseits des Fünfers kaum noch */
  let n = 0, nBox = 0, nBeh = 0; const blockers = [];
  for (const q of onS(D)) {
    if (q.pos === 'TW') continue; const [qu, qv] = toT(side, q.x, q.y);
    if (qv > v - 2) nBeh++; /* wie viele Verteidiger stehen hinter dem Ball? Gegen die geordnete Abwehr ist jeder Abschluss schwerer als im Umschaltmoment */
    if (Math.hypot(qu - u, qv - v) < 9 && qv > v - 4) nBox++; // Verteidiger im Umkreis des Schützen: je dichter der Block, desto schwerer der Abschluss
    const dq = Math.hypot(qu - u, qv - v); if (dq < 2.5) n += 1; else if (dq < 4.5) n += 0.4;
    if (qv > v - 0.5 && qv < 105) { const t = (qv - v) / Math.max(1, 105 - v); const cu = u + (34 - u) * t; const half = 3.66 * t + 0.5; if (Math.abs(qu - cu) < half + 0.5 && qv - v < 14) blockers.push(q); }
  }
  xg *= clamp(1.47 - nBeh * 0.078, 0.7, 1.16);
  xg *= Math.max(0.3, 1 - n * 0.24) * Math.pow(SIM_T.cone, blockers.length) * (!header ? clamp(1.24 - nBox * 0.088, 0.6, 1.15) : clamp(1.12 - nBox * 0.045, 0.74, 1.05)) /* je voller der Strafraum, desto schwerer der saubere Abschluss – das ist der Lohn des tiefen Blocks */ * (M.S.posAt != null && M.S.pos === side ? (M.clock - M.S.posAt < 9 ? (M.T[side].ins.gew === 'konter' ? 1.3 : 1.15) : M.clock - M.S.posAt > 16 ? 0.95 : 1) : 1); // Umschaltmoment: die Abwehr ist unsortiert; gegen die geordnete Abwehr ist es schwerer
  let close = 0; for (const q of blockers) { const [qu, qv] = toT(side, q.x, q.y); const t = (qv - v) / Math.max(1, 105 - v), cu = u + (34 - u) * t; if (Math.hypot(qu - u, qv - v) < 3.2 && Math.abs(qu - cu) < 0.9 + 0.4) close++; } /* Verteidiger direkt in der Schussbahn vor dem Schützen */
  return { u, v, d, xg: clamp(xg, 0.005, 0.95), n, blockers, nBox, close };
}
// Nimmt der Spieler den schwachen Fuß? Lage zum Tor/Ziel, Gegnerdruck und die Anweisung des Gegners („auf den schwachen Fuß drängen“)
function weakFoot(M, m, X, Y, shot) {
  const wf = wfOf(m.p); if (wf >= 90) return false; const side = m._side; const [u, v] = toT(side, m.x, m.y); const [tu] = toT(side, X, Y);
  const left = m.p.ft === 'L'; let p = 0.13;
  if (shot) { if (!left && u < 28) p += 0.2; if (left && u > 40) p += 0.2; } /* steht er auf der „falschen“ Seite, liegt der Ball auf dem schwachen Fuß */
  else { const lat = tu - u; if ((!left && lat < -8) || (left && lat > 8)) p += 0.12; }
  let pr = 99, dq = null; for (const o of onS(M.T[1 - side])) { if (o.pos === 'TW') continue; const e = dist(o, m); if (e < pr) { pr = e; dq = o; } }
  if (pr < 3.5) { p += 0.05; const D = M.T[1 - side]; if (D.ins && D.ins.fuss === 'an') p += 0.08 + (attr(dq, 'ste') + attr(dq, 'zwk') - 120) / 600; }
  return rnd() < p * (1.15 - wf / 100);
}
/* So weit kommt der Torwart seitlich bis zum Ball: Reaktion rund 0,21 s (Ibrahim u. a. 2019), der Auftaktsprung nimmt ihm gut 0,1 s davon ab, dann Zwischenschritt, Absprung und Hechtsprung. Ein Hechtsprung an den Pfosten dauert rund eine Sekunde. Aus kurzer Distanz bleibt nur, was er mit Armen und Beinen abdeckt (Jascha, 2.1.27) */
function twReich(gk, T, hoch) {
  const t = T - (0.215 - (attr(gk, 'ref') - 65) * 0.0016) + 0.11, k = 0.92 + (attr(gk, 'spr') - 60) * 0.0022 + (pHeight(gk.p) - 190) * 0.004;
  return clamp(0.78 + 2.35 * Math.pow(clamp(t / 0.95, 0, 1.12), 1.15), 0.78, 3.15) * k * (hoch > 1.7 ? 0.93 : 1);
}
const SCHNELL = { kopf: 14, lupfer: 11, schlenzer: 21, volley: 25, spitz: 24, voll: 26 };
function simShot(M, sh, o) {
  o = o || {}; const S = M.S; const side = sh._side; const A = M.T[side], D = M.T[1 - side];
  const geo = shotGeo(M, sh, o.header); const { u, v, d, n, blockers } = geo; let xg = geo.xg;
  if (!o.fk && !o.pen && !o.header && TUNE('SHB', 1)) { const sp = Math.hypot(sh.vx || 0, sh.vy || 0); const [gx, gy] = frT(side, 34, 105); const gd = Math.hypot(gx - sh.x, gy - sh.y) || 1; const cosT = sp > 1 ? ((sh.vx || 0) * (gx - sh.x) + (sh.vy || 0) * (gy - sh.y)) / (sp * gd) : 1; xg *= (sp > 6.5 ? clamp(1 - (sp - 6.5) * 0.06, 0.82, 1) : 1) * (sp > 3 && cosT < 0.2 ? clamp(0.8 + attr(sh, 'bal') / 500, 0.8, 0.98) : 1); } /* Schuss aus dem Vollsprint oder aus der Drehung: weniger Balance, weniger Präzision */
  if (!o.fk && !o.pen && S.counter > M.clock && M.half === 2 && M.clock > 78 * 60 && M.sc[side] > M.sc[1 - side] && TUNE('LCX', 1)) xg *= 1.3; /* späte Konter gegen eine aufgemachte Abwehr */
  if (o.header && o.via === 'corner') xg = Math.min(0.5, xg * TUNE('HDC', 1.42)); /* Ecken: Anlauf und Timing sind einstudiert */
  if (o.fk) xg = 0.055 + rnd() * 0.03; if (o.pen) xg = 0.76;
  const gk = onS(D).find(m => m.pos === 'TW');
  let oneOnOne = false;
  if (!o.pen && !o.fk && gk) { const [ku, kv] = toT(side, gk.x, gk.y); if (blockers.length === 0 && n < 0.5 && d < 20) { let gs = 0; for (const q of onS(D)) { if (q === gk || q.pos === 'TW') continue; const [qu, qv] = toT(side, q.x, q.y); if (qv > v + 0.5 && Math.abs(qu - u) < 14) gs++; } /* echtes Eins-gegen-eins: kein Verteidiger mehr torseitig – sonst ist es nur ein freier Schuss */ if (gs === 0 && d < 20) { oneOnOne = true; xg = Math.max(xg, 0.17 + (18 - d) * 0.01); } else if (d < 16) xg = Math.max(xg, 0.055 + (16 - d) * 0.011); } if (kv > 6 && Math.hypot(ku - u, kv - v) > 5 && kv < v) xg = Math.max(xg, 0.4); }
  // Schussart wählen (wie ein echter Spieler: Situation + Können)
  let kind = o.header ? 'kopf' : o.pen ? 'elf' : o.fk ? 'fk' : 'flach'; let gkNear = false;
  if (gk && !o.pen && !o.fk) { const [ku, kv] = toT(side, gk.x, gk.y); gkNear = kv < 102 && kv > v && Math.hypot(ku - u, kv - v) < 9; } /* Torwart steht zwischen Schütze und Tor und ist herausgekommen */
  if (!o.header && !o.pen && !o.fk) {
    const tec = attr(sh, 'bal') * 0.5 + attr(sh, 'abs') * 0.5; const air = S.lastPassKind && ['cross', 'long', 'through'].includes(S.lastPassKind) && M.clock - (S.lastPassT || -9) < 1.0 && S.recvAir;
    if (gkNear && d < 18 && n < 1 && rnd() < TUNE('LUP', 0.05) + Math.max(0, tec - 60) / 260) kind = 'lupfer';
    else if (air || (o.reb && rnd() < 0.4)) kind = 'volley';
    else if (n >= 0.8 && d < 14 && rnd() < 0.45) kind = 'spitz';
    else if (d >= 15 && Math.abs(u - 34) > 5 && rnd() < 0.25 + (attr(sh, 'dis') - 60) / 150) kind = 'schlenzer';
    else if (d >= 18) kind = 'voll';
  }
  // Torwart verkürzt den Winkel: im Eins-gegen-eins kommt er heraus und macht das Tor klein
  /* Technik wie im echten Torwarttraining: schräg = K-Block (Knie zu, Brust zum Ball), zentral = Spagat im Moment des Schusses, zu weit weg = stehen und reagieren. Wer beim Schuss noch läuft, reagiert schlechter. */
  if (oneOnOne && gkNear) { const gd = Math.hypot(gk.x - sh.x, gk.y - sh.y), schr = Math.abs(u - 34) > (105 - v) * 0.7, nah = gd < 4.5, lauf = Math.hypot(gk.vx || 0, gk.vy || 0) > 2.6; S.gkT = nah ? (schr ? 'k' : 'spagat') : 'stand';
    if (kind !== 'lupfer') { xg *= 0.92 + (100 - attr(gk, 'her')) / 500; if (nah) { xg *= schr ? TUNE('BLKK', 0.78) : TUNE('BLKX', 0.86); S.gkBlk = M.clock; } else if (lauf) xg *= 1.1; } else xg *= nah ? 0.8 : 1.05; }
  if (!o.pen) xg *= TUNE('XGK', 0.96); xg = clamp(xg, 0.01, 0.95);
  const q = o.header ? attr(sh, 'kop') * 0.7 + attr(sh, 'spr') * 0.3 : (o.fk || d > 19) ? attr(sh, 'dis') * 0.7 + attr(sh, 'ner') * 0.3 : attr(sh, 'abs') * 0.75 + attr(sh, 'ner') * 0.25;
  const gq = gk ? attr(gk, 'ref') * 0.55 + attr(gk, 'sbh') * 0.25 + attr(gk, 'her') * 0.2 : 20;
  let pGoal = xg * (1.037 + (q - 72) * TUNE('FQS', 0.0055)) * (gk ? 0.93 - (gq - 70) * TUNE('GQS', 0.0085) : 1.19) * TUNE('FIN', SIM_T.fin) * TUNE('FINK', 0.92);
  { let fs = 0, fn = 0; for (const y of M.T[1 - side].pl) if (y.on && y.pos !== 'TW') { fs += y.fit; fn++; } if (fn) pGoal *= clamp(1 + TUNE('MGT', 1.8) * (TUNE('MGB', 86) - fs / fn) / 100, 0.82, 1.35); } /* eine müde Abwehr steht nicht mehr so eng am Schützen: darum fallen nach der Pause mehr Tore */
  if (o.pen) pGoal = TUNE('PENB', 0.77) + (q - 60) / 300 - (gq - 60) / 450; /* Profi: 76–79 % verwandelt */
  const wk = !o.pen && !o.header && weakFoot(M, sh, ...frT(side, 34, 105), true); /* schwacher Fuß: unsauberer getroffen */
  if (wk) { const wf = wfOf(sh.p); pGoal *= 0.6 + 0.4 * wf / 100; if (kind === 'schlenzer' && wf < 60) kind = 'flach'; M.S.wfId = sh.id; }
  const KMOD = { flach: [1, 1.03], schlenzer: [1.14, 0.88], volley: [0.86, 0.8], spitz: [0.93, 0.95], voll: [1.02, 0.92], lupfer: [1.05, 0.8], kopf: [1.45, 1.12] }[kind] || [1, 1];
  if (!o.pen) pGoal *= KMOD[0];
  /* Gedankenspiel Schütze gegen Torwart (Jascha, 2.1.27): Aus der Nähe muss der Torwart sich festlegen, und der gute Schütze wartet darauf und schießt am Block vorbei oder durch die Beine. Wer das Duell öfter gewinnt, entscheiden Können und Nerven. Ein Verteidiger im Nacken nimmt dem Schützen Ruhe und Zeit, wer allein zuläuft, hat alle Zeit der Welt */
  let duell = '';
  if (gk && gkNear && !o.pen && !o.fk && !o.header && kind !== 'lupfer' && TUNE('DUE', 1)) { const gd = Math.hypot(gk.x - sh.x, gk.y - sh.y);
    if (gd < 7.5) { const no = nearestOppF(M, side, sh.x, sh.y), druck = clamp((3 - no) / 2.4, 0, 1), frei = no > 4.5 ? 1 : 0, sk = attr(sh, 'abs') * 0.35 + attr(sh, 'ner') * 0.25 + attr(sh, 'bal') * 0.2 + attr(sh, 'dri') * 0.2, tw = attr(gk, 'her') * 0.4 + attr(gk, 'ref') * 0.35 + attr(gk, 'ner') * 0.25;
      const e = clamp((sk - tw) * 0.011 - druck * 0.34 + frei * 0.16 + TUNE('DUEB', 0.14), -0.7, 0.5); pGoal *= Math.exp(e); S.duellE = e; duell = gd < 5.2 && rnd() < 0.16 + Math.max(0, sk - 62) / 170 ? 'bein' : 'vorbei'; } }
  if (TUNE('CHD', 1) && o.header && o.via === 'corner' && nearestOpp(M, side, sh.x, sh.y) < 1.5) pGoal *= 0.85; /* bedrängter Kopfball nach Ecke: seltener platziert */
  if (!o.pen && gk && d > 11 && TUNE('SCR', 1)) { let sc = 0; const dx = gk.x - sh.x, dy = gk.y - sh.y, L = Math.hypot(dx, dy) || 1; for (const q of onS(A).concat(onS(D))) { if (q === sh || q === gk || blockers.includes(q)) continue; const t = ((q.x - sh.x) * dx + (q.y - sh.y) * dy) / (L * L); if (t < 0.15 || t > 0.9) continue; if (Math.abs((q.x - sh.x) * dy - (q.y - sh.y) * dx) / L < 1.1) sc++; } if (sc) pGoal *= 1 + Math.min(2, sc) * TUNE('SCRK', 0.1); } /* verdeckter Schuss: der Torwart sieht den Ball spät */
  if (!o.pen && gk && gk.down > M.clock) pGoal *= 1 + Math.min(1, gk.down - M.clock) * TUNE('TWL', 0.35); /* Nachschuss, während der Torwart noch am Boden ist */
  pGoal = clamp(pGoal, 0.005, 0.96);
  M.st.sh[side]++; M.st.xg[side] += xg; sh.s.sh++; sh.s.xg += xg; if (S.tw) { S.tw.sh[side]++; S.tw.xg[side] += xg; }
  if (M.S.dbg) { let na = 0, nd = 0; for (const q of onS(A)) { const [qu, qv] = toT(side, q.x, q.y); if (qv > 88.5 && Math.abs(qu - 34) < 20.2) na++; } for (const q of onS(D)) { const [qu, qv] = toT(side, q.x, q.y); if (qv > 88.5 && Math.abs(qu - 34) < 20.2) nd++; } M.S.dbg.box = M.S.dbg.box || []; M.S.dbg.box.push(na + 'v' + nd); }
  if (M.S.dbg) M.S.dbg.sh.push([Math.round(d), oneOnOne ? 1 : 0, Math.round(n * 10) / 10, Math.round(xg * 100) / 100, S.lastPassKind || '', o.header ? 'H' : '']);
  let pBlock = o.pen || o.fk || oneOnOne ? 0 : TUNE('BLK', 1) ? Math.min(0.8, (geo.close ? TUNE('BLKC', 0.33) : 0) + (blockers.length - (geo.close ? 1 : 0)) * TUNE('BLKO', 0.12) + (geo.n > 0 ? 0.04 : 0) + Math.max(0, (geo.nBox || 0) - 4) * 0.03) : Math.min(0.75, blockers.length * 0.26 + Math.max(0, (geo.nBox || 0) - 4) * 0.05); /* Profi: direkt davor ~50 % Block, sonst ~12 % */
  const latB = []; if (pBlock > 0 || (!o.pen && !o.fk && !oneOnOne)) { if (!o.pen && !o.fk && !oneOnOne && !o.header && d > 14 && d < 22 && TUNE('LBK', 0.32)) { const [gx, gy] = frT(side, 34, 105); const dx = gx - sh.x, dy = gy - sh.y, L = Math.hypot(dx, dy) || 1; for (const q of onS(D)) { if (q.pos === 'TW' || blockers.includes(q)) continue; const t = ((q.x - sh.x) * dx + (q.y - sh.y) * dy) / (L * L); if (t <= 0.03 || t * L > 12) continue; const lat = Math.abs((q.x - sh.x) * dy - (q.y - sh.y) * dx) / L; if (lat >= 1.5 && lat <= 2.4) latB.push(q); } if (latB.length) pBlock = 1 - (1 - pBlock) * Math.pow(1 - TUNE('LBK', 0.32), Math.min(2, latB.length)); } } /* später Block: der Verteidiger neben der Schusslinie wirft sich noch hinein */
  const freeC = TUNE('SOT', 1) && !o.pen && !o.fk && d < 14 && Math.abs(geo.u - 34) < 10 && nearestOpp(M, side, sh.x, sh.y) > 1.5;
  const pOn = o.pen && TUNE('PENO', 1) ? Math.max(pGoal + 0.02, 0.945) : clamp((freeC ? 0.08 : 0) + (TUNE('SOTB', 0.185) + q / 330 + xg * 0.5) * KMOD[1] * (wk ? 0.82 + 0.18 * wfOf(sh.p) / 100 : 1), pGoal + 0.02, 0.85);
  const r = rnd();
  let res = r < pGoal ? 'goal' : r < pOn ? 'save' : rnd() < 0.07 ? 'post' : 'miss';
  let blk = null; if (res !== 'goal' && rnd() < pBlock) { res = 'block'; blk = blockers[0] || latB[0] || blkNear(M, D, sh); } else if (res === 'goal' && rnd() < pBlock * 0.35) { res = 'block'; blk = blockers[0] || latB[0] || blkNear(M, D, sh); }
  // Torpunkt
  let tu = res === 'goal' || res === 'save' ? 34 + (rnd() - 0.5) * 6.4 : res === 'post' ? (rnd() < 0.5 ? 30.15 : 37.85) : 34 + (rnd() < 0.5 ? -1 : 1) * (4.5 + rnd() * 6);
  let zE = 0; if (res === 'miss' && TUNE('OVB', 1)) { if (rnd() < (kind === 'kopf' ? 0.5 : kind === 'spitz' ? 0.15 : 0.55)) { tu = 34 + (rnd() - 0.5) * 9; zE = 2.75 + rnd() * rnd() * 4; } else zE = rnd() * 1.9; } /* gut die Hälfte der Fehlschüsse geht drüber, der Rest vorbei */
  if (res === 'goal' && TUNE('GPL', 1)) { /* Tore gehen am Torwart vorbei, nicht durch ihn hindurch: gemessen wird auf seiner Höhe, denn er steht oft mehrere Meter vor der Linie */
    zE = rnd() < 0.6 ? rnd() * 0.45 : 0.5 + rnd() * 1.45; if (gk && !o.pen) { const [gu, gv] = toT(side, gk.x, gk.y), t = clamp((gv - v) / Math.max(0.5, 105.3 - v), 0, 1), Rw = TUNE('TWR', 1) ? Math.min(3.2, twReich(gk, Math.max(0.2, Math.hypot(gu - u, gv - v) / (SCHNELL[kind] || 23)), zE)) : 0.95; let bt = tu, bl = -1; if (gv > v + 0.5) for (let i = 0; i < 14; i++) { const c = i ? 34 + (rnd() < 0.5 ? -1 : 1) * 3.35 * Math.sqrt(rnd()) : tu, l = Math.abs(u + (c - u) * t - gu); if (l > bl) { bl = l; bt = c; } if (l >= Math.max(0.7, Rw) && l < Rw + 1.5) { bt = c; break; } } tu = bt; if (duell === 'bein' && t > 0.03) { const c = u + (gu - u) / t; if (Math.abs(c - 34) < 3.4) { tu = c; zE = 0.04; } else duell = 'vorbei'; } } } /* ins Tor geht, was er mit Schritt und Hechtsprung nicht mehr erreicht, oder es fehlt ein Stück */
  if (res === 'save' && TUNE('SVH', 1)) { const w = rnd(); zE = w < 0.5 ? rnd() * 0.35 : w < 0.8 ? 0.45 + rnd() * 0.75 : 1.2 + rnd() * 0.95; }
  const reich = gk && TUNE('TWR', 1) ? (gv, h) => twReich(gk, Math.max(0.2, Math.hypot(toT(side, gk.x, gk.y)[0] - u, gv - v) / (SCHNELL[kind] || 23)), h) : null; /* gehaltene Schüsse kommen nicht nur flach: gut die Hälfte am Boden, der Rest in Hüft- bis Kopfhöhe */
  /* Rettung auf der Linie: Der Torwart ist geschlagen, aber ein Verteidiger steht dahinter oder kommt noch hin (in echt etwa alle vier bis fünf Spiele) */
  let lin = null; if (res === 'goal' && !o.pen && TUNE('LIN', 1)) { const Tb = Math.hypot(u - tu, v - 104.5) / 22; for (const q of onS(D)) { if (q.pos === 'TW' || q.down > M.clock) continue; const [qu, qv] = toT(side, q.x, q.y), w = Math.hypot(qu - tu, qv - 104.5) - 1.6 - Tb * 6.5; /* so weit reicht ein gestrecktes Bein plus der Lauf während der Flugzeit */ if (qv > 97 && qv > v - 1 && w < 0.3 && (!lin || w < lin.w)) lin = { q, w }; } if (lin && rnd() < TUNE('LINP', 0.4)) { res = 'block'; blk = lin.q; zE = Math.min(zE, 0.5); } else lin = null; }
  let [X1, Y1] = lin ? frT(side, tu, 104.55) : res === 'block' && blk ? [blk.x, blk.y] : frT(side, tu, 105.3);
  if (lin) blk.run = { x: X1, y: Y1, until: M.clock + 1.2, kind: 'nach' };
  if (res === 'save' && gk && TUNE('SVP', 1)) { /* Parade: der Ball endet beim Torwart, und der Torwart geht zum Ball (Hechtsprung höchstens ~2,6 m) */
    const [gu, gv] = toT(side, gk.x, gk.y), R0 = (a, b) => TUNE('TWR', 1) ? Math.min(2.9, twReich(gk, Math.max(0.2, Math.hypot(a - u, b - v) / (SCHNELL[kind] || 23)), zE)) * 0.95 : 2.6;
    /* der Punkt der Schussbahn, der ihm am nächsten liegt; liegt er weiter weg, als er kommt, ging der Schuss eben näher an ihn heran */
    const dx = tu - u, dy = 105.3 - v, L2 = dx * dx + dy * dy || 1, tt = clamp(((gu - u) * dx + (gv - v) * dy) / L2, 0.12, 0.97); let pu = u + dx * tt, sv = Math.min(104.6, v + dy * tt); const dd = Math.hypot(pu - gu, sv - gv), R = R0(pu, sv);
    if (dd > R) { const k = R / dd; pu = gu + (pu - gu) * k; sv = Math.min(104.6, gv + (sv - gv) * k); }
    [X1, Y1] = frT(side, pu, sv); gk.saveAt = { x: X1, y: Y1, until: M.clock + 1.5 }; }
  const D2 = Math.hypot(X1 - sh.x, Y1 - sh.y);
  const assist = o.assist !== undefined ? o.assist : (S.lastPass && S.lastPass !== sh && S.lastPass._side === side && M.clock - S.lastPassT < 6 ? S.lastPass : null);
  const viaK = o.via || (o.reb ? 'rebound' : S.counter > M.clock ? 'counter' : S.lastPassKind === 'through' && assist ? 'through' : S.lastPassKind === 'cross' && assist ? 'cross' : S.carryFrom && Math.hypot(sh.x - S.carryFrom[0], sh.y - S.carryFrom[1]) > 9 ? 'dribble' : S.lastPassKind === 'long' && assist ? 'long' : S.chain.length >= 3 ? 'combo' : 'pass');
  let sx0 = sh.x, sy0 = sh.y; if (TUNE('SBX', 1) && kind !== 'kopf' && S.b && (S.b.st === 'car' || S.b.st === 'air' || S.b.st === 'loose') && Math.hypot(S.b.x - sh.x, S.b.y - sh.y) < 1.4) { sx0 = S.b.x; sy0 = S.b.y; } /* der Ball fliegt dort los, wo er liegt, nicht in der Körpermitte des Schützen */
  S.b = { st: 'shot', x: sx0, y: sy0, z: kind === 'kopf' ? 1.9 : 0, x0: sx0, y0: sy0, x1: X1, y1: Y1, t0: M.clock, T: Math.max(0.2, D2 / ({ kopf: 14, lupfer: 11, schlenzer: 21, volley: 25, spitz: 24, voll: 26 }[kind] || 23)), zE, hz: kind === 'kopf' ? 1.2 : kind === 'lupfer' ? 3.2 : res === 'miss' && rnd() < 0.4 && !TUNE('OVB', 1) ? 2.6 : kind === 'schlenzer' ? 1.6 : 0.8, kind, vx: 0, vy: 0,
    sh, res, blk, xg, o, d, assist, via: viaK, oneOnOne, gk, side, wk, lin: lin ? 1 : 0, due: duell };
  if (!o.pen && !o.fk && TUNE('BVS', 1)) S.b.bv = blockVersuch(M, D, sh, lin ? null : blk, sx0, sy0, side);
  if (o.pen && gk && !(gk.saveAt && gk.saveAt.until > M.clock)) gk.saveAt = { x: gk.x, y: gk.y, until: M.clock + 0.9 }; /* Elfmeter: er springt zur Seite, läuft aber nicht heraus */
  S.car = null; S.lastTouch = sh;
}
/* Weiter Heber: Der Spieler sieht, dass der Torwart weit vor dem Tor steht, und versucht es aus 38 bis 60 Metern (Vorbild Fábio Silva gegen Elversberg, 9. Spieltag). Ob er trifft, entscheiden Streuung, Flugzeit und der Weg des Torwarts. */
function hebChance(M, car, side, cu, cv) {
  const S = M.S; if (!TUNE('HEB', 1) || car.pos === 'TW' || cv < 45 || cv > 69 || Math.abs(cu - 34) > 25 || S.b.st !== 'car') return false;
  const gk = onS(M.T[1 - side]).find(m => m.pos === 'TW'); if (!gk) return false; const [, kv] = toT(side, gk.x, gk.y), D = Math.hypot(cu - 34, 105 - cv), T = D / 19;
  if (105 - kv < 6 * (T - 0.7) + 4 || nearestOpp(M, side, car.x, car.y) < 2.5) return false; /* er muss mit dem Zurücklaufen zu spät kommen */
  if (S.heb && M.clock - S.heb < 4) return false; S.heb = M.clock; return rnd() < TUNE('HEBP', 0.035) * clamp(0.5 + (attr(car, 'dis') - 60) / 25, 0.1, 2.2);
}
function simHeber(M, car) {
  const S = M.S, side = car._side; simShot(M, car, { heb: 1 }); const b = S.b, gk = b.gk; if (!gk || b.st !== 'shot') return;
  const gs = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.283 * rnd()), [u, v] = toT(side, b.x0, b.y0), D = Math.hypot(34 - u, 105 - v), T = D / 19, k = clamp(1.25 - (attr(car, 'dis') - 60) / 100, 0.75, 1.5);
  const tu = clamp(34 + gs() * D * 0.12 * k, 18, 50), z = 2 + gs() * 7 * k, [gu, gv] = toT(side, gk.x, gk.y), du = clamp(tu, 30.6, 37.4), da = Math.hypot(du - gu, 104.2 - gv) <= 6 * (T - 0.7) + 2.4, drin = Math.abs(tu - 34) < 3.5 && z < 2.3;
  b.res = z > 2.3 || Math.abs(tu - 34) >= 3.5 ? 'miss' : da || z < -3 ? 'save' : 'goal'; b.kind = 'heber'; b.blk = null; b.lin = 0; b.bv = null; b.oneOnOne = false; b.zE = b.res === 'miss' ? clamp(z, 0.1, 9) : drin && z > 0.3 ? z : 0.3;
  [b.x1, b.y1] = frT(side, tu, b.res === 'save' ? 104.2 : 105.3); b.T = T; b.hz = 9.81 * T * T / 8; const [X, Y] = frT(side, du, 104); gk.saveAt = { x: X, y: Y, until: M.clock + T + 0.4 };
}
/* Blockversuche: wer beim Schuss nah genug an der Schussbahn ist, wirft sich hinein. Steht er davor, macht er sich breit ('st'), sonst Grätsche ('gr'). Ob der Ball wirklich geblockt wird, ist da schon entschieden (blk). */
function blockVersuch(M, D, sh, blk, x0, y0, side) { const S = M.S; /* gegen Kopfbälle grätscht niemand, da wird mitgesprungen */
  const [gx, gy] = frT(side, 34, 105), dx = gx - x0, dy = gy - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, out = [];
  for (const q of onS(D)) {
    if (q.pos === 'TW' || q.down > M.clock || S.b.lin && q === S.b.blk) continue; const ax = q.x - x0, ay = q.y - y0, f = ax * ux + ay * uy, l = Math.abs(ax * uy - ay * ux), e = Math.hypot(ax, ay);
    if (q !== blk && !(f > -0.4 && f < 5 && l < 1 + f * 0.32 && e < 5)) continue; /* sonst käme er gar nicht mehr hin */
    const mut = (q.ae || q.p.a)[AI.ent] / 2 + (q.ae || q.p.a)[AI.zwk] / 2; if (q !== blk && rnd() > 0.35 + mut / 200) continue;
    out.push({ q, k: S.b.kind !== 'kopf' && (l > 0.7 || e < 1.1) ? 'gr' : 'st', e });
  }
  out.sort((a, c) => (c.q === blk) - (a.q === blk) || a.e - c.e); const R = out.slice(0, 2);
  for (const b of R) { const q = b.q, f = Math.max(0.5, Math.min(b.e, 3)); q.tx = x0 + ux * f; q.ty = y0 + uy * f; q.urg = 1; if (b.k === 'gr') q.down = Math.max(q.down || 0, M.clock + 0.9); }
  return R.map(b => [b.q.id, b.k]);
}
/* Aufstehen nach der Parade (Jascha): Prallt der Ball zum Gegner, springt der Torwart so schnell wie möglich hoch (Kick Push oder Drehung). Kommt ein Mitspieler zuerst dran, steht er in Ruhe auf. */
function twHoch(M, gk, X, Y) {
  if (!gk || !TUNE('TWH', 1)) return; const sp = gk.saveAt; if (!sp || Math.hypot(sp.x - gk.x, sp.y - gk.y) < 0.7) return; /* stehend abgewehrt: er liegt gar nicht */
  let g = 99, f = 99; for (const T of M.T) for (const q of onS(T)) { if (q === gk) continue; const e = Math.hypot(q.x - X, q.y - Y); if (q._side === gk._side) f = Math.min(f, e); else g = Math.min(g, e); }
  const eilig = g < f + 2; gk.down = M.clock + (eilig ? 1.65 - (attr(gk, 'ref') * 0.6 + attr(gk, 'spr') * 0.4) * 0.007 : 2.5); gk._auf = eilig ? 1 : 2;
}
// Nachsetzen: Stürmer, die mitgegangen sind, reagieren auf den Abpraller (Antizipation entscheidet)
function nachsetzen(M, side, X, Y) {
  for (const q of onS(M.T[side])) { if (q.pos === 'TW') continue; const [, qv] = toT(side, q.x, q.y); const dq = Math.hypot(q.x - X, q.y - Y); if (qv > 80 && dq < 16 && rnd() < 0.35 + attr(q, 'aty') / 200) q.run = { x: X, y: Y, until: M.clock + 2.2 + Math.max(0, (M.S.reb ? M.S.reb.t : M.clock) - M.clock), kind: 'nach' }; }
}
function shotResolve(M) {
  const S = M.S; const b = S.b; const { sh, res, xg, o, d, assist, gk, side } = b; const A = M.T[side], D = M.T[1 - side];
  const [u] = toT(side, b.x0, b.y0);
  const info = { via: b.via, lat: u < 26 ? 'links' : u > 42 ? 'rechts' : 'zentral', wk: b.wk ? 1 : 0, prev: S.chain.filter(id => id !== sh.id && (!assist || id !== assist.id)).slice(-2), as: assist ? assist.id : 0, k: gk ? gk.id : 0, ecke: TUNE('OVB', 1) && b.x1 != null ? (toT(side, b.x1, b.y1)[0] < 34 ? 'linke' : 'rechte') : rnd() < 0.5 ? 'linke' : 'rechte', hoch: b.hz > 1.5, ov: b.zE > 2.6 ? 1 : 0, sk: b.kind, due: b.due || '' };
  const kp = assist;
  if (kp && kp !== sh) { kp.s.kp++; kp.sc += 0.18; }
  S.cornerTk = null;
  if (res === 'block') {
    const bl = b.blk; if (bl) { bl.s.bl++; bl.sc += 0.14; }
    ev(M, 'block', side, { p: sh.id, b: bl ? bl.id : 0, xg, lin: b.lin });
    if (bl && TUNE('HBP', 0.01) && !o.header) { const [hu, hv] = toT(side, bl.x, bl.y); if (hv > 88.5 && Math.abs(hu - 34) < 20.2 && rnd() < TUNE('HBP', 0.01) * (0.6 + (M.refQ || 80) / 200)) { /* Handspiel beim Blocken: Arm vom Körper weg – Elfmeter */ bl.s.fo++; M.st.fo[bl._side]++; if (rnd() < 0.3) card(M, M.T[bl._side], bl, 'yel', { v: sh.id, y: 5, zone: 'im Strafraum', hand: 1 }); if (M.half === 1) M.st1 = Math.min(M.st1 + 60, 600); else M.st2 = Math.min(M.st2 + 60, 600); ev(M, 'pen', side, { p: takerFor(M, side, 'pen').id, v: sh.id, hand: 1 }); const [X, Y] = frT(side, 34, 94); deadBall(M, side, X, Y, 'pen', ri(60, 110)); return; } }
    if (rnd() < (b.lin ? 0.25 : TUNE('BLCO', 0.36))) { M.st.ec[side]++; const [X, Y] = TUNE('COU', 1) ? cornerOut(M, side, rnd() < 0.5) : frT(side, rnd() < 0.5 ? 0.3 : 67.7, 104.7); deadBall(M, side, X, Y, 'corner', ri(14, 24)); return; }
    if (b.lin) { const [fx, fy] = frT(side, u + (34 - u) * 2 + (rnd() - 0.5) * 24, 84), l = Math.hypot(fx - b.x1, fy - b.y1) || 1, w = 13 + rnd() * 5; b.st = 'loose'; looseBall(M, (fx - b.x1) / l * w, (fy - b.y1) / l * w, 'clear'); S.lastTouch = bl || sh; return; } /* von der Linie weggeschlagen, nicht abgeprallt */
    const ang = rnd() * 6.28; if (!abprall(M, 'block')) { b.st = 'loose'; looseBall(M, Math.cos(ang) * 8, Math.sin(ang) * 8 - (side === 0 ? 4 : -4), 'block'); } S.lastTouch = bl || sh; return;
  }
  if (res === 'goal') {
    M.sc[side]++; sh.s.g++; sh.s.sot++; M.st.sot[side]++;
    sh.sc += 1.0 + (xg < 0.1 ? 0.3 : 0);
    if (assist && assist !== sh) { assist.s.a++; assist.sc += 0.55; }
    if (gk) gk.sc -= Math.max(0.05, 0.32 - xg * 0.3);
    onS(D).filter(m => m.pos === 'IV' || m.pos === 'LV' || m.pos === 'RV' || m.pos === 'ZDM').forEach(m => m.sc -= 0.07);
    if (S.errM && S.errM._side === 1 - side && M.clock - S.errAt < 30) { S.errM.sc -= 0.5; S.errM.s.err++; }
    S.errM = null;
    ev(M, 'goal', side, Object.assign({}, info, { p: sh.id, as: assist && assist !== sh ? assist.id : 0, xg, pen: !!o.pen, fk: !!o.fk, head: !!o.header, cnt: b.via === 'counter', oo: b.oneOnOne, d: Math.round(d), sc: M.sc.slice() }));
    simKickoff(M, 1 - side, { side, sc: sh }); if (typeof refGoal === 'function') refGoal(M, side, sh, b);
    return;
  }
  if (res === 'save') {
    sh.s.sot++; M.st.sot[side]++; sh.sc += 0.08;
    if (gk) { gk.s.sv++; gk.sc += 0.15 + xg * 0.9; }
    ev(M, o.pen ? 'pensave' : 'save', side, Object.assign({}, info, { p: sh.id, k: gk ? gk.id : 0, xg, head: !!o.header, d: Math.round(d), oo: b.oneOnOne, fk: !!o.fk }));
    const r = rnd();
    if (gk && r < 0.42 + (attr(gk, 'sbh') - 60) / 200) { b.x = gk.x; b.y = gk.y; controlBall(M, gk); S.nextDec = M.clock + 3 + rnd() * 4; return; }
    if (r < 0.8) { const lr = rnd() < 0.5 ? -1 : 1; const [X, Y] = frT(side, 34 + lr * (4 + rnd() * 12) * SIM_T.reb, 98 - rnd() * 10); if (!TUNE('PRY', 1)) { b.x = X; b.y = Y; looseBall(M, (rnd() - 0.5) * 3, 0, 'parry'); S.lastTouch = gk; S.reb = { side, t: M.clock }; nachsetzen(M, side, X, Y); return; } const sp0 = gk && gk.saveAt ? [gk.saveAt.x, gk.saveAt.y] : [b.x, b.y]; b.x = sp0[0]; b.y = sp0[1]; const tr = looseTo(M, X, Y, 'parry', 1.2 + rnd() * 2.5); /* abgewehrt: der Ball fliegt sichtbar von den Händen weg dorthin, wo er liegen bleibt – kein Sprung */ S.lastTouch = gk; S.reb = { side, t: M.clock + tr }; /* Ballgucker und Nachsetzen gelten ab der Ankunft am Abprallort */ nachsetzen(M, side, X, Y); twHoch(M, gk, X, Y); return; }
    M.st.ec[side]++; const [X, Y] = TUNE('COU', 1) ? cornerOut(M, side, rnd() < 0.5) : frT(side, rnd() < 0.5 ? 0.3 : 67.7, 104.7); deadBall(M, side, X, Y, 'corner', ri(14, 24)); return;
  }
  sh.sc -= xg > 0.3 ? 0.18 : 0.02;
  if (res !== 'post' && b.T > 0 && b.x1 != null && TUNE('MSV', 1)) { const ov = b.zE > 2.6, k = (ov ? 0.88 : 0.62) / b.T, mx = ov ? 23 : 17; let vx = (b.x1 - b.x0) * k, vy = (b.y1 - b.y0) * k; const L = Math.hypot(vx, vy); if (L > mx) { vx *= mx / L; vy *= mx / L; } b.vx = vx; b.vy = vy; b.oz = (b.zE || 0) + b.hz * 0.309 * (b.zE > 2.6 ? 0.4 : 1); b.ovz = (b.zE || 0) / b.T - b.hz * 2.69 * (b.zE > 2.6 ? 0.4 : 1) / b.T; } /* vorbei: der Ball fliegt weiter hinter das Tor – er bleibt nicht auf der Linie liegen */
  if (res !== 'post' && TUNE('BP6', 1) && BP2()) { const e = BPASS.get(b); if (e && e.t0 === b.t0 && e.P.e) { b.vx = e.nx * e.P.e[0] - e.ny * e.P.e[1]; b.vy = e.ny * e.P.e[0] + e.nx * e.P.e[1]; b.oz = b.zE || 0; b.ovz = e.P.e[2]; b.te = b.t0 + b.T; } } /* er behält genau das Tempo, das er an der Linie hatte */
  ev(M, res === 'post' ? 'post' : o.pen ? 'penmiss' : 'miss', side, Object.assign({}, info, { p: sh.id, xg, head: !!o.header, d: Math.round(d), oo: b.oneOnOne, fk: !!o.fk }));
  if (res === 'post' && rnd() < 0.6) { const [X, Y] = frT(side, 34 + (rnd() - 0.5) * 14, 99 - rnd() * 6); { const [pu] = toT(side, b.x1 != null ? b.x1 : b.x, 0); const [PX, PY] = frT(side, pu < 34 ? 30.34 : 37.66, 104.6); b.x = PX; b.y = PY; } const tr = looseTo(M, X, Y, 'post', 0.5 + rnd() * 2); /* vom Pfosten zurück ins Feld */ S.lastTouch = gk || sh; S.reb = { side, t: M.clock + tr }; nachsetzen(M, side, X, Y); return; }
  if (res === 'post' && TUNE('MSV', 1)) { const sg = b.y > PLEN / 2 ? 1 : -1; b.vx = (b.x < PW / 2 ? -1 : 1) * (3 + rnd() * 3); b.vy = sg * (5 + rnd() * 4); if (Math.abs(b.y - (sg > 0 ? PLEN : 0)) < 1) b.y = sg > 0 ? PLEN + 0.4 : -0.4; } /* vom Pfosten ins Aus */
  const [X, Y] = frT(1 - side, 34, 5.5); deadBall(M, 1 - side, X, Y, 'gk', ri(10, 22));
}

/* Vorlegen: Je schneller einer mit Ball rennt, desto weiter legt er ihn sich vor – weniger Kontakte, mehr Tempo. Solange der Ball unterwegs ist, gehört er niemandem:
   Verteidiger und Torwart, die eher da sind, holen ihn. Gute Techniker dosieren genauer. */
const VLA = 5; /* Bremsung des rollenden Balls (m/s²) */
function vorlage(M, m) {
  const S = M.S, b = S.b; if (!TUNE('VLG', 1) || m.pos === 'TW' || b.glue || b.cid !== m.id) { b.vg = 0; return false; }
  const D = M.T[1 - m._side], sp = Math.hypot(m.vx, m.vy);
  if (!b.vg) {
    const kn = S._kn > M.clock; if (sp < (kn ? 3 : 4.8) || (!kn && m.urg < 0.8) || M.clock < (b.vN || 0)) return false;
    const dx = m.tx - m.x, dy = m.ty - m.y, dl = Math.hypot(dx, dy); if (dl < 2.5) return false; let nx = dx / dl, ny = dy / dl; if ((nx * m.vx + ny * m.vy) / sp < 0.8) return false; /* erst drehen, dann vorlegen */
    let frei = 30; for (const o of onS(D)) { if (o.beat > M.clock) continue; const ox = o.x - m.x, oy = o.y - m.y, l = ox * nx + oy * ny, q = Math.abs(ox * ny - oy * nx); if (l > -1 && q < 1.5 + l * 0.45) frei = Math.min(frei, Math.max(l, 0) + q * 0.5); }
    for (const [p, v, mx] of [[m.x, nx, PW], [m.y, ny, PLEN]]) if (Math.abs(v) > 0.1) frei = Math.min(frei, (v > 0 ? mx - p : p) / Math.abs(v)); /* nicht über die Linie */
    const tec = attr(m, 'dri') * 0.7 + attr(m, 'bal') * 0.3; let L = kn ? clamp(frei * 0.35, 1.6, 4.5) * (S._knk || 1) : clamp((frei - 4) * TUNE('VLK', 0.17), 0, 3.4) * clamp(sp / 7.5, 0.5, 1.1);
    L *= Math.exp((rnd() + rnd() - 1) * clamp((112 - tec) / 55, 0.2, 1.1)); if (L < 0.9) return false; /* eng am Fuß */
    if (rnd() < clamp((96 - tec) / 170, 0.04, 0.28) * TUNE('VLF', 1)) { L = Math.min(L * 1.7 + 0.4, 6); S.heavy = M.clock + 0.9; } /* zu weit vorgelegt */
    const dv = Math.sqrt(2 * VLA * (L - 0.5)); b.vg = { vx: nx * (sp + dv), vy: ny * (sp + dv), t: M.clock, L }; S._kn = 0; m._vl = [m.tx, m.ty];
  }
  const g = b.vg; b.x += g.vx * SDT; b.y += g.vy * SDT; b.z = 0; { const v = Math.hypot(g.vx, g.vy), n = Math.max(0, v - VLA * SDT); if (v > 0) { g.vx *= n / v; g.vy *= n / v; } }
  const dm = Math.hypot(b.x - m.x, b.y - m.y);
  if (b.x < 0.3 || b.x > PW - 0.3 || b.y < 0.3 || b.y > PLEN - 0.3) { b.vg = 0; looseBall(M, g.vx, g.vy, 'miscontrol'); S.lastTouch = m; return true; }
  for (const o of onS(D)) { if (o.beat > M.clock || o.down > M.clock) continue; const e = Math.hypot(b.x - o.x, b.y - o.y), gk = o.pos === 'TW' && inOwnBox(o); if (e < (gk ? 1.5 : 1.05) && e < dm - 0.25 && rnd() < (gk ? 0.85 : 0.45 + attr(o, 'ant') / 250)) { /* zu weit vorgelegt: er ist eher dran */
    b.vg = 0; o.s.in++; o.sc += 0.1; m.sc -= 0.05; S.tkL = { t: M.clock, o: o.id, v: m.id, f: 0 }; S.lastTouch = o; controlBall(M, o); return true; } }
  if ((M.clock - g.t > 0.35 && dm < 0.95) || M.clock - g.t > 3.2) { b.vg = 0; b.vN = M.clock + 0.35; if (dm > 1.5) b.glue = 1; if (m._vl) { m.tx = m._vl[0]; m.ty = m._vl[1]; } return false; }
  return true;
}
/* Wer kann den vorgelegten Ball vor dem Stürmer erreichen? Der geht hin (Torwart: erst wenn der Ball weg vom Fuß ist, höchstens 2–3 schnelle Schritte bis zum Ball) */
function vorlageJagd(M) {
  const S = M.S, b = S.b, m = S.car, g = b.vg; if (!g || !m) return; const dm = Math.hypot(b.x - m.x, b.y - m.y); { const X = b.x + g.vx * 0.3 - m.x, Y = b.y + g.vy * 0.3 - m.y, l = Math.hypot(X, Y) || 1; m.tx = m.x + X / l * 8; m.ty = m.y + Y / l * 8; m.urg = 1; } /* voll durchziehen, nicht vor dem Ball abbremsen */ if (dm < 1) return;
  for (const o of onS(M.T[1 - m._side])) { if (o.beat > M.clock || o.down > M.clock) continue; const e = Math.hypot(b.x - o.x, b.y - o.y), tw = o.pos === 'TW'; if (e > (tw ? 9 : 7) || (tw && !inOwnBox(o))) continue;
    for (let t = 0.2; t < 1.5; t += 0.2) { const k = Math.max(0, 1 - VLA * t / 2 / Math.max(0.1, Math.hypot(g.vx, g.vy))), X = b.x + g.vx * t * k, Y = b.y + g.vy * t * k, v0 = (sprintOf(o) + Math.hypot(o.vx, o.vy)) / 2;
      if (Math.hypot(X - o.x, Y - o.y) - (tw ? 1.1 : 0.7) < v0 * t && Math.hypot(X - m.x, Y - m.y) - 0.5 > Math.hypot(m.vx, m.vy) * t - 0.4) { if (tw && !inOwnBox({ ...o, x: X, y: Y })) break; o.tx = X; o.ty = Y; o.urg = 1; o._stl = 0; o.recv = 0; o._vj = M.clock; break; } } }
  /* Eins gegen eins (Jascha): Der Torwart nutzt jedes Vorlegen zum Herauskommen. Solange der Ball weg vom Fuß ist, schiebt er mit vollem Tempo auf den Ball und verkürzt den Winkel; ist der Stürmer wieder dran, steht er. Beim letzten Vorlegen (nächster Kontakt in Schussweite) geht er durch bis kurz vor den Ball und setzt den Block. */
  if (!TUNE('GKV', 1)) return; const tw = onS(M.T[1 - m._side]).find(q => q.pos === 'TW'); if (!tw || tw._vj === M.clock || tw.down > M.clock) return;
  const s = tw._side, v0 = Math.hypot(g.vx, g.vy), sp = Math.max(4, Math.hypot(m.vx, m.vy)); let t = 0.2; for (; t < 2.4; t += 0.2) { const k = Math.max(0, 1 - VLA * t / 2 / Math.max(0.1, v0)); if (Math.hypot(b.x + g.vx * t * k - m.x, b.y + g.vy * t * k - m.y) < sp * t + 0.7) break; }
  const k = Math.max(0, 1 - VLA * t / 2 / Math.max(0.1, v0)), NX = b.x + g.vx * t * k, NY = b.y + g.vy * t * k, [nu, nv] = toT(s, NX, NY), [, bv] = toT(s, b.x, b.y), dg = Math.hypot(nu - 34, nv); if (bv > 34 || dg > 26 || Math.abs(nu - 34) > nv + 6) return;
  for (const q of onS(M.T[s])) { if (q === tw || q.beat > M.clock) continue; const [qu, qv] = toT(s, q.x, q.y); if (qv < nv && Math.hypot(qu - nu, qv - nv) < 6 || Math.hypot(q.x - m.x, q.y - m.y) < 1.6 && qv < bv) return; } /* Verteidiger greift noch ein: hinten bleiben */
  const letzt = dg < 17, ab = letzt ? 2.4 : 6.5, dT = clamp(dg - ab, 0.5, letzt ? 14 : 9), tu = 34 + (nu - 34) * dT / dg, tv = nv * dT / dg, [X, Y] = frT(s, tu, tv), [, wv] = toT(s, tw.x, tw.y); if (wv > tv + 0.5) return;
  tw.tx = X; tw.ty = Y; tw.urg = 1; tw._gkb = true; tw._wk = M.clock; if (letzt) tw._blk = M.clock + t + 1.4;
}

// ---------- Zweikampf / Foul ----------
/* Womit kommt er vorbei? Einfache Leute über Tempo und Körper, gute Dribbler mit Übersteiger, echte Künstler auch mit der Roulette. Der Ausgespielte fällt auf die falsche Seite herein. */
function trick(M, car, o) {
  const S = M.S, k = attr(car, 'dri') * 0.6 + attr(car, 'bal') * 0.4, sp = Math.hypot(car.vx, car.vy), L = [['tempo', 1 + Math.max(0, attr(car, 'ant') - attr(o, 'ant')) / 12], ['koerper', 1.6 + Math.max(0, k - 50) / 25], ['haken', 0.8 + Math.max(0, k - 55) / 18], ['ueber', Math.max(0, k - 64) / 9], ['roulette', sp < 6 ? Math.max(0, k - 80) / 14 : 0]];
  let r = rnd() * L.reduce((a, x) => a + x[1], 0), t = 'koerper'; for (const x of L) { r -= x[1]; if (r <= 0) { t = x[0]; break; } }
  const dx = car.tx - car.x, dy = car.ty - car.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, side = (o.x - car.x) * nx + (o.y - car.y) * ny > 0 ? -1 : 1, w = t === 'tempo' ? 0.7 : t === 'koerper' ? 1.5 : 2.1;
  car.vx += nx * side * w; car.vy += ny * side * w; if (t !== 'tempo') { o.vx = o.vx * 0.45 - nx * side * 1.5; o.vy = o.vy * 0.45 - ny * side * 1.5; }
  S._kn = M.clock + 0.6; S._knk = t === 'tempo' ? 1 : 0.6; /* nach der Finte: Ball am Gegner vorbei in den Raum legen und hinterher */
  S.trk = { t: M.clock, c: car.id, o: o.id, k: t, d: side };
}
const cvH = c => toT(c._side, c.x, c.y)[1];
function simTackles(M) {
  const S = M.S; const car = S.car; if (!car || S.b.st !== 'car' || (S.inHand && car.pos === 'TW')) return;
  const D = M.T[1 - car._side]; const A = M.T[car._side];
  { let n1 = 0, n2 = 0; for (const o of onS(D)) { if (o.pos === 'TW') continue; const e = dist(o, car); if (e < 2.6) n1++; if (e < 4) n2++; } if (S._drC !== car) { S._drC = car; S.drz = 0; } S.drz = Math.max(0, (S.drz || 0) + (n1 ? SDT * (n2 > 1 ? 1.5 : 1) : -SDT * 1.5)); if (n1 && n2 > 1 && S.drz > 0.35 && S.nextDec > M.clock + 0.25 && TUNE('DUO', 1)) S.nextDec = M.clock + 0.25; } /* zwei Gegner im Anlauf: er sucht sofort den Mitspieler, bevor er in Unterzahl gerät */
  for (const o of onS(D)) {
    if (o.pos === 'TW' && !inOwnBox(o)) continue;
    if (o.beat > M.clock) continue;
    const d = dist(o, car); if (d > 1.7) continue; if (S.b.vg && Math.hypot(S.b.x - car.x, S.b.y - car.y) > 1.2) continue; /* Ball ist vorgelegt: jetzt zählt nur, wer zuerst am Ball ist */
    const ib = inOwnBox(o) || toT(o._side, o.x, o.y)[1] < 25;
    let rate = (0.95 + D.ins.hart / 140 + D.ins.pint / 300) * SIM_T.tack * (ib ? SIM_T.boxT : 1); // Versuche pro Sekunde
    const moment = S.heavy > M.clock || onS(D).some(q => q !== o && q.pos !== 'TW' && dist(q, car) < 4.5); // schlechte Ballmitnahme oder Unterstützung da
    if (o.yel) rate *= 0.65; // vorbelastet: vorsichtiger in den Zweikampf
    if (o === S.p1 && !ib) rate *= moment || (TUNE('STG', 1) && o._stC === car && M.clock - o._stT > 1.2) ? 1.3 : 0.45 + ((o.ae || o.p.a)[AI.ent] < 55 ? 0.35 : 0); /* wer schon eine Weile davorsteht, greift jetzt zu */ // geduldig stellen, im richtigen Moment zugreifen (Ungeduldige grätschen früher)
    let trg = 0; if (TUNE('TRG', 1)) { const [cu0, cv0] = toT(car._side, car.x, car.y); const hvy = S.heavy > M.clock; const back = !S.openBody && M.clock - (S.carSince || 0) < 1.4 && cv0 < 88; const pin = nearLine(car, 3); const cov = onS(D).some(q => q !== o && q.pos !== 'TW' && dist(q, car) < 3); const last = cv0 > 86 && Math.abs(cu0 - 34) < 14 && !onS(D).some(q => q !== o && q.pos !== 'TW' && toT(car._side, q.x, q.y)[1] > cv0 + 1);
      trg = hvy ? 2 : (back || pin || cov || last || (o === S.stS && cv0 > 60)) ? 1 : 0; rate *= trg ? TUNE('TRGH', 1.5) : (S.prC === car && M.clock - S.prT0 > 3.2 ? 0.6 : TUNE('TRGJ', 0.28)); } /* Stellen nach Lage: ohne Auslöser (schlechte Annahme, Rücken zum Tor, an der Linie festgenagelt, Nebenmann deckt, letzter Mann) wird gestellt, nicht reingegangen */
    if (TUNE('DUO', 1)) { /* Regeln von Jascha (2.1.27): laufen zwei an, geht einer in den Zweikampf, und zwar der nähere. Eins gegen eins ist Einstellungssache. Wer den Ball unter Druck hält, verliert ihn von Sekunde zu Sekunde eher */
      let zw = 99, wer = o; for (const q of onS(D)) { if (q === o || q.pos === 'TW' || q.beat > M.clock) continue; const e = dist(q, car); if (e < zw) zw = e; if (e < d) wer = q; }
      if (zw < 3.6) rate *= wer === o ? 1.55 : 0.8; else rate *= { stellen: 0.6, attacke: 1.5 }[D.ins.duell] || 1;
      rate *= 1 + Math.min(1, Math.max(0, (S.drz || 0) - 1) * 0.28); }
    if (inOwnBox(o) && TUNE('BXT', 1)) rate *= 0.85; /* im eigenen Strafraum noch konsequenter stellen */
    if (TUNE('ROLD', 1)) { const R = PROLES[o.role] || {}; rate *= clamp(R.dw != null ? R.dw : 1, 0.6, 1.3); } /* Defensivarbeit der Rolle: der Abräumer geht dazwischen, der Regista stellt nur */
    const nach = M.clock - (car._drT == null ? -99 : car._drT) < 4.5, wieder = o._btC === car && M.clock - o._btT < 12; rate *= TUNE('ZWR', 0.25); /* wer gerade einen ausgespielt hat, hat den Ball weit vorgelegt und kommt am Nächsten viel schwerer vorbei; und derselbe Verteidiger fällt nicht gleich noch einmal darauf herein */
    if (TUNE('KST', 1) && d < 1.7 && cvH(car) > 46 && !wieder && rnd() < TUNE('HAK', 0.06) * (nach ? TUNE('HAK2', 0.3) : 1) * SDT * clamp(1 + (attr(car, 'dri') * 0.6 + attr(car, 'ant') * 0.4 - attr(o, 'zwk') * 0.6 - attr(o, 'ant') * 0.4) * 0.035, 0.25, 2.6)) { o.beat = M.clock + 0.9; car.s.dr++; car.s.drw++; car.sc += 0.05; car._drT = o._btT = M.clock; o._btC = car; trick(M, car, o); continue; } /* Haken oder Finte: der Dribbler nimmt die Initiative und lässt ihn stehen */
    if (rnd() > rate * SDT) continue;
    const att = attr(car, 'dri') * 0.45 + attr(car, 'bal') * 0.3 + attr(car, 'kra') * 0.1 + attr(car, 'ant') * 0.15;
    const def = attr(o, 'zwk') * 0.6 + attr(o, 'ant') * 0.15 + attr(o, 'kra') * 0.15 + attr(o, 'aty') * 0.1;
    const [, cvT] = toT(car._side, car.x, car.y);
    const shield = S.shield > M.clock ? (attr(car, 'kra') + attr(car, 'bal') - 110) / 300 : 0; // Abschirmen
    const pW = clamp((trg === 2 ? TUNE('TRGW', 0.26) : 0) + 0.48 + (cvT > 75 ? (D.ins.kompakt - 50) / 300 + Math.min(2, onS(D).filter(q => q !== o && q.pos !== 'TW' && dist(q, car) < 5).length) * 0.05 : 0) /* enger Block: der Nebenmann ist da, der Zweikampf wird gewonnen */ + (def - att) * 0.013 + (cvT < 40 ? (D.ins.pint - 50) / 900 + (D.ins.press - 50) / 1300 : 0) + (S.heavy > M.clock ? 0.15 : 0) - shield + (nach ? TUNE('DR2', 0.16) : 0) + (wieder ? 0.1 : 0) + Math.min(0.14, Math.max(0, (S.drz || 0) - 1.2) * 0.045) + (!trg && D.ins.duell === 'attacke' ? -0.04 : 0) + TUNE('PWB', 0.03) - 0.02, 0.12, 0.88); // Pressing im Aufbau des Gegners
    // Foul?
    const behind = (() => { const [, ov] = toT(car._side, o.x, o.y), [, cv] = toT(car._side, car.x, car.y); return ov > cv + 0.5; })();
    const inBox = (() => { const [u, v] = toT(car._side, car.x, car.y); return v > 88.5 && Math.abs(u - 34) < 20.2; })();
    const pF = (M.neutral || !TUNE('HADV', 1) ? 1 : o._side === 1 ? 1.03 : 0.97) * (TUNE('FOB', 0.095) + (D.ins.hart - 50) / 420 + ((o.ae || o.p.a)[AI.zwk] < 50 ? 0.04 : 0) + (behind ? TUNE('FOBH', 0.12) : 0) + (shield > 0 ? shield * 0.25 : 0)) * (inBox ? TUNE('FOI', 0.05) : 1) * SIM_T.foul / TUNE('ZWR', 0.25) * (o.yel ? 0.6 : 1) * (1 + Math.max(0, (M.mom ? M.mom[1 - car._side] : 0) - (M.mom ? M.mom[car._side] : 0)) * 0.02); // wer abschirmt, zieht Fouls; wer unter Druck steht, foult eher
    const q = M.refQ || 80;
    if (rnd() < pF) {
      const see = inBox ? 0.58 + q * 0.0036 : 0.84 + q * 0.0014; // übersieht der Schiedsrichter das Foul?
      if (rnd() < see) { simFoul(M, car, o, inBox); return; }
      o.s.tk++; o.s.tkw++; M.st.tk[o._side]++; S.b.x = o.x; S.b.y = o.y; controlBall(M, o);
      refErr(M, inBox ? 'penMiss' : 'foulMiss', car._side, { p: o.id, v: car.id, x: car.x, y: car.y }, inBox); return;
    }
    o.s.tk++; car.s.dr++; /* wie in echten Statistiken: ein Foul ist weder Tackling noch Dribbling */
    if (rnd() < pW) {
      if (rnd() < (100 - q) * (inBox ? 0.00012 : 0.0006)) { simFoul(M, car, o, inBox, true); return; } // Fehlpfiff: sauberer Zweikampf wird abgepfiffen
      o.s.tkw++; o.sc += 0.12; M.st.tk[o._side]++; car.sc -= 0.05; S.tkL = { t: M.clock, o: o.id, v: car.id, f: 0 }; /* für die 3D-Ansicht: wer hat wem den Ball abgenommen */
      const deep = toT(o._side, o.x, o.y)[1] < 30;
      if (rnd() < (nearLine(o, 6) ? 0.6 : nearLine(o, 12) ? 0.3 : 0.07) * SIM_T.out) knockOut(M, o, 'tackle'); // an der Linie wird der Ball oft ins Aus gespitzelt
      else if (rnd() < (deep ? 0.55 : 0.62)) { S.b.x = o.x; S.b.y = o.y; controlBall(M, o); } else if (deep) clearBall(M, o); else { const ang = rnd() * 6.28; looseBall(M, Math.cos(ang) * 3.4, Math.sin(ang) * 3.4, 'tackle'); S.lastTouch = o; }
      return;
    }
    // Spieler setzt sich durch
    car.s.drw++; car.sc += 0.08; car._drT = o._btT = M.clock; o._btC = car; o.beat = M.clock + 1.0 + D.ins.pint / 90; // wer aggressiv draufgeht und ins Leere läuft, ist länger aus dem Spiel M.st.tk[1 - o._side]++;
    if (cvT > 66) scene(M, car._side, 'drib', { p: car.id, o: o.id });
    return;
  }
}
function simFoul(M, victim, off, inBox, wrong) {
  const S = M.S; const side = victim._side; const D = M.T[off._side]; const q = M.refQ || 80;
  S.tkL = { t: M.clock, o: off.id, v: victim.id, f: 1 }; victim.down = M.clock + 2.7; victim.vx = victim.vy = 0; /* der Gefoulte liegt erst einmal am Boden – in der 3D-Ansicht genauso lange wie hier */
  off.s.fo++; off.sc -= 0.05; M.st.fo[off._side]++; if (S.tw) S.tw.fo[off._side]++;
  const [u, v] = toT(side, victim.x, victim.y);
  { const hard = D.ins.hart > 65 || (rnd() < 0.25); if (rnd() < (hard ? 0.13 : 0.05)) { const dur = 35 + rnd() * 70; S.treat = { m: victim, until: M.clock + dur }; ev(M, 'treat', side, { p: victim.id, d: Math.round(dur) }); if (M.half === 1) M.st1 = Math.min(M.st1 + dur * 0.8, 600); else M.st2 = Math.min(M.st2 + dur * 0.8, 720); if (rnd() < 0.06) injure(M, M.T[side], victim); } }
  const tac = (S.counter > M.clock && rnd() < 0.4) || (v > 55 && rnd() < 0.3);
  const ci = { v: victim.id, y: 100 - v / 1.05, tac, zone: v > 70 ? 'vor dem Strafraum' : v > 42 ? 'im Mittelfeld' : 'in der gegnerischen Hälfte' };
  const r = rnd(); let carded = true;
  if (wrong) { ci.wrong = 1; refErr(M, inBox ? 'penX' : 'foulX', off._side, { p: off.id, v: victim.id, x: victim.x, y: victim.y }, inBox); }
  if (!wrong && r < 0.004 + (tac && v > 80 ? 0.05 : 0)) {
    if (rnd() < (100 - q) * 0.004) { ci.soft = 1; card(M, D, off, 'yel', ci); refErr(M, 'redMiss', off._side, { p: off.id, yel: 1 }, true); } // Rot verdient, nur Gelb gezeigt
    else card(M, D, off, 'red', ci);
  }
  else if (r < (0.105 + (D.ins.hart - 50) / 300 + (tac ? 0.25 : 0)) * (off.yel ? 0.45 : 1) * (wrong ? 0.4 : 1)) {
    if (!off.yel && rnd() < (100 - q) * 0.00025) { card(M, D, off, 'red', ci); refErr(M, 'redX', off._side, { p: off.id }, true); } // zu harte Strafe
    else card(M, D, off, 'yel', ci);
  }
  else { carded = false; if (M.S && M.sim && !inBox && r < 0.3) { M.S.cardTo = { x: off.x, y: off.y, until: M.clock + 6, warn: 1 }; if (M.S.tkL && M.clock - M.S.tkL.t < 0.3) M.S.tkL.f = 4; } } /* Ermahnung: der Schiri geht zum Spieler und redet ihm ins Gewissen (für die 3D-Ansicht: 4) */
  if (inBox) { ev(M, 'pen', side, { p: takerFor(M, side, 'pen').id, v: victim.id }); const [X, Y] = frT(side, 34, 94); deadBall(M, side, X, Y, 'pen', ri(40, 80)); return; }
  const fk = tac ? 'tac' : (() => { const [, ov] = toT(side, off.x, off.y); return ov > v + 0.5 ? 'hinten' : D.ins.hart > 65 ? 'hart' : 'std'; })();
  if (!carded) ev(M, 'foul', off._side, { p: off.id, v: victim.id, y: v / 1.05, u: u / 0.68, tac, fk });
  const fkv = M.T[side].ins.fkv; const direct = v > 77 && Math.abs(u - 34) < 18 && rnd() < (fkv === 'direkt' ? 0.85 : fkv === 'flanke' ? 0.15 : 0.55);
  if (direct) { const tk = takerFor(M, side, 'fkd'); ev(M, 'fk', side, { p: tk.id }); deadBall(M, side, victim.x, victim.y, 'fkd', ri(30, 55), tk); return; }
  deadBall(M, side, victim.x, victim.y, 'fk', ri(8, 20));
  { const e = M.ev[M.ev.length - 1]; if (e && (e.t === 'foul' || e.t === 'yel') && S.rs && S.rs.taker) e.tk = S.rs.taker.id; }
}

// ---------- Entscheidungen am Ball ----------
const zVm = (u, v) => zoneV(u / 0.68, v / 1.05);
const lossM = (u, v) => loseCost(u / 0.68, v / 1.05);
function passRisk(M, side, X0, Y0, X1, Y1, spd) {
  const D = M.T[1 - side]; const L = Math.hypot(X1 - X0, Y1 - Y0) || 1; let p = 1;
  for (const o of onS(D)) {
    const tr = ((o.x - X0) * (X1 - X0) + (o.y - Y0) * (Y1 - Y0)) / (L * L); const t = clamp(tr, 0, 1);
    if (t < 0.05) continue;
    const cx = X0 + (X1 - X0) * t, cy = Y0 + (Y1 - Y0) * t; const d = Math.hypot(o.x - cx, o.y - cy);
    const tb = t * L / spd, to = Math.max(0, d - 1) / 6.5 + 0.22;
    if (to < tb + 0.15) { const thr = TUNE('ICP', 1) ? (d < 0.8 ? 0.95 : d < 1.4 ? 0.95 - (d - 0.8) * 0.45 : clamp(0.62 * (1 - (to - tb) / 0.45), 0, 0.62)) : d < 1.2 ? 0.6 : clamp(0.5 * (1 - (to - tb) / 0.5), 0, 0.5); p *= 1 - Math.min(0.97, thr * (0.6 + (o.ae || o.p.a)[AI.aty] / 250)) * (tr > 1.02 ? 0.3 : 1); } /* Gegenspieler im Rücken des Empfängers: der Pass in den Fuß kommt meist an – er kann ihn nur stören, nicht abfangen */
  }
  return p;
}
function gkFree(M, car) { /* Torwart am Fuß: freie Anspielstationen (≥4,5 m Platz, Passweg offen) und Mann-gegen-Mann-Lage */
  const side = car._side; const O = onS(M.T[1 - side]); let n = 0, n25 = 0, tight = 0;
  for (const m of onS(M.T[side])) { if (m === car || m.pos === 'TW') continue; const dx = m.x - car.x, dy = m.y - car.y, L = Math.hypot(dx, dy); const od = nearestOpp(M, side, m.x, m.y);
    if (L < 25) { n25++; if (od < 3.5) tight++; } if (L < 6 || L > 45 || od < TUNE('GKFD', 4.5)) continue;
    let ok = true; for (const o of O) { const t = clamp(((o.x - car.x) * dx + (o.y - car.y) * dy) / (L * L), 0, 1); if (t > 0.05 && t < 0.95 && Math.hypot(car.x + dx * t - o.x, car.y + dy * t - o.y) < 2.6) { ok = false; break; } } if (ok) n++; }
  const mm = n25 > 0 && tight >= n25 - (n25 >= 4 ? 1 : 0); /* Mann-gegen-Mann: (fast) jeder in 25 m ist eng gedeckt */
  return mm && n < 2 ? 0 : Math.max(n, 1) + (mm ? 0 : 10); /* 0 = Köder-Modus erlaubt, sonst schnell spielen */
}
function I0g(T) { return (T.ins && T.ins.geduld) || 50; } /* Geduld der Mannschaft (Ballbesitz-Teams: hoch) */
function isClr(M) { return !!(M.S.b && M.S.b.clr); }
function blkNear(M, D, sh) { let r = null, rd = 6; for (const q of onS(D)) { if (q.pos === 'TW') continue; const e = dist(q, sh); if (e < rd) { rd = e; r = q; } } return r; }
function cornerOut(M, side, left) { /* abgefälscht oder pariert zur Ecke: der Ball rollt wirklich über die Torauslinie, nicht im Feld liegen bleiben */
  const b = M.S.b; b.fx = [b.x, b.y]; const u = left ? 34 - 4 - rnd() * 9 : 34 + 4 + rnd() * 9; const [X, Y] = frT(side, u, 105.6); const [X2, Y2] = frT(side, u + (left ? -3 : 3), 108); if (TUNE('BP7', 1) && BP2()) { const z0 = Math.min(2.6, b.st === 'air' && b.kind === 'cross' && !b.low ? 2.05 : b.z || 0.1), D = Math.hypot(X - b.x, Y - b.y), T = clamp(D / (12 + rnd() * 5), 0.3, 1.2), zE = z0 > 1 ? 0.3 + rnd() * 1.6 : rnd() * 0.7, f = { st: 'fx', kind: 'ab', z0, x0: b.x, y0: b.y, x1: X, y1: Y, t0: M.clock, T, zE }, e = bpHoch(f, zE); b.fb = f; b.x = X; b.y = Y; b.z = 0; b.vx = e.nx * e.P.e[0] - e.ny * e.P.e[1]; b.vy = e.ny * e.P.e[0] + e.nx * e.P.e[1]; b.oz = zE; b.ovz = e.P.e[2]; return frT(side, left ? 0.3 : 67.7, 104.7); } /* abgelenkt: vom Kopf, vom Bein oder von der Hand weg fliegt er in einem Stück über die Linie */
  b.x = X; b.y = Y; b.vx = (X2 - X) * 1.4; b.vy = (Y2 - Y) * 1.4; b.z = 0; return frT(side, left ? 0.3 : 67.7, 104.7); }
function nearestOppF(M, side, X, Y) { let r = 99; for (const o of onS(M.T[1 - side])) { if (o.pos === 'TW') continue; const e = Math.hypot(o.x - X, o.y - Y); if (e < r) r = e; } return r; } /* ohne den Torwart */
function nearestOpp(M, side, X, Y) { let r = 99; for (const o of onS(M.T[1 - side])) { const e = Math.hypot(o.x - X, o.y - Y); if (e < r) r = e; } return r; }
function decide(M) {
  const S = M.S; const car = S.car; const side = car._side; const T = M.T[side];
  const [cu, cv] = toT(side, car.x, car.y);
  const forced = S.forced; S.forced = null;
  if (S.rebShot === car) { S.rebShot = null; const rv = S.rebVia; S.rebVia = null; return simShot(M, car, rv ? { via: rv === 'fkv' ? 'fk' : rv, assist: S.lastPass } : { reb: true }); } S.rebShot = null; S.rebVia = null;
  if (S.inHand && car.pos === 'TW') { const [u, v] = toT(side, car.x, car.y); const [X, Y] = frT(side, clamp(u + (34 - u) * 0.3, 16, 52), Math.min(14.5, v + 3)); car.tx = X; car.ty = Y; car.urg = 0.25; } /* geht mit dem Ball in den Händen ruhig nach vorne bis an die Strafraumgrenze */
  if (S.zsG === car && !S.inHand && !forced && car.pos === 'TW') { const tL = M.clock - (S.carSince || M.clock), po = nearestOpp(M, side, car.x, car.y); if (tL < 9 && po > 6.5) { car.tk = 'wartet'; car.tx = car.x; car.ty = car.y; car.urg = 0; S.nextDec = M.clock + 0.2; return; } S.zsG = null; if (inOwnBox(car)) { S.inHand = true; const h = 4.5 + rnd() * 2.5; S.handUntil = M.clock + h; S.handMin = M.clock + 3; S.nextDec = M.clock + 1; car.tk = ''; return; } } /* Idee Jascha: bei Führung wartet der Torwart mit dem Ball am Fuß, bis ein Stürmer anläuft, und nimmt ihn erst dann in die Hand */
  const opts = [];
  const pr = nearestOpp(M, side, car.x, car.y);
  let byp = 0, oHi = 0, oNear = 0, oPress = 0; for (const o of onS(M.T[1 - side])) { if (o.pos === 'TW') continue; const ov = toT(side, o.x, o.y)[1]; if (ov < cv - 2) byp++; if (ov < 50) oHi++; if (ov < 38) oPress++; if (Math.hypot(o.x - car.x, o.y - car.y) < 30) oNear++; } /* oPress: wie viele pressen wirklich hoch (im ersten Drittel), oNear: wie viele sind nah genug, um anzulaufen */ /* überspielte Gegner (erste Pressinglinie geknackt?) und Pressinghöhe */
  const I = T.ins; const tempo = I.tempo / 100; let direct = I.pass / 100;
  /* Locken (Titz/Ederson): der Torwart wartet mit dem Ball, bis einer anläuft – dann ist hinter dem Anläufer ein Mitspieler frei */
  const gkF = car.pos === 'TW' && !S.inHand && TUNE('GKQ', 1) ? gkFree(M, car) : -1; /* schnell spielen statt verzögern: Locken nur, wenn keiner frei ist (Mann-gegen-Mann) */
  if (car.pos === 'TW' && !S.inHand && !forced && cv < 22 && I.twLock !== 'aus' && (gkF <= 0 || (I.twLock === 'an' && gkF < 10)) && (I.twLock === 'an' || car.role === 'atw' || (attr(car, 'kpa') >= 66 && (I.twh || 50) >= 65))) {
    const tL = M.clock - (S.carSince || M.clock);
    if (oNear >= 2 && pr > (TUNE('GKQ', 1) ? 7 : 8.5) && tL < (I.twLock === 'an' ? 4.5 : TUNE('GKQ', 1) ? 3.2 : 2.2) + (attr(car, 'ent') - 60) / 40) { S.gkB = S.gkB && M.clock - S.gkB < 6 ? S.gkB : M.clock; car.tk = 'lockt'; S.nextDec = M.clock + 0.35; return; }
    if (TUNE('GKL', 1) && pr > TUNE('GKLD', 6) && pr < 14 && tL < 6 && onS(M.T[1 - side]).some(o => { const d = Math.hypot(o.x - car.x, o.y - car.y); return d < 14 && ((car.x - o.x) * (o.vx || 0) + (car.y - o.y) * (o.vy || 0)) / (d || 1) > 2.2; })) { car.tk = 'lockt'; S.nextDec = M.clock + 0.12; S.gkBait = M.clock; return; } } /* Locken mit Auslöser: der Presser läuft an – warten, bis er auf ~4 m dran ist, dann sofort auf den frei gewordenen Mann */
  const [, cv0] = toT(side, car.x, car.y);
  let g = Math.max(I.geduld / 100, I.gew === 'aufbau' && M.clock - (S.winAt || -99) < 6 ? 0.85 : 0) * (cv0 < 46 ? 1 : cv0 < 58 ? 0.55 : cv0 < 75 ? 0.25 : 0.08); // Geduld im Aufbau, Mut im letzten Drittel
  /* Stillstand im Aufbau: kommt der Ball lange nicht in die nächste Ebene, wird der Pass nach vorn gesucht – Geduld heißt nicht Ballgeschiebe mit dem Torwart */
  const Tst = M.T[side]; if (Tst._progP !== S.posAt) { Tst._progP = S.posAt; Tst._progV = cv0; Tst._progT = M.clock; } else if (cv0 > Tst._progV + 6) { Tst._progV = cv0; Tst._progT = M.clock; }
  const stagK = cv0 < 50 ? clamp((M.clock - Tst._progT - (9 + I.geduld * 0.06)) / 10, 0, 1) : 0;
  const blitz = !!(S.blitz && S.blitz.side === side && S.blitz.until > M.clock); if (blitz) g *= 0.5;
  const vert = I.stil === 'vertikal'; if (vert) g *= 0.55; /* vertikal: jeder Pass soll Raum gewinnen – steil, klatschen, steil */
  const lead = M.sc[side] - M.sc[1 - side], mnow = minuteOf(M.half, M.clock); const late = M.half === 2 && mnow >= 75;
  if (late && lead < 0) { g *= 0.35; direct = Math.min(1, direct + 0.15 + (mnow - 75) * 0.01); } // Rückstand: mehr Risiko, schneller nach vorn
  else if (late && lead > 0 && cv0 < 75) g = Math.max(g, 0.75); // Führung: Ball laufen lassen
  // Führung kurz vor Schluss: Ball an die Eckfahne tragen und abschirmen
  if (late && mnow >= 86 && lead > 0 && lead <= 2 && cv0 > 82 && !forced && !(S.flagNo > M.clock)) { const [cu0] = toT(side, car.x, car.y); if (Math.abs(cu0 - 34) > 12) { const [fx, fy] = frT(side, cu0 < 34 ? 1.2 : 66.8, 103.8); const dF = Math.hypot(fx - car.x, fy - car.y);
    if (!(S.flagT > M.clock - 60)) { S.flagT = M.clock; ev(M, 'flag', side, { p: car.id }); }
    if (dF < 3.5) { if (!(S.flagLast > M.clock - 3)) S.flagHold = M.clock + 5 + rnd() * 9; S.flagLast = M.clock; /* an der Eckfahne hält man den Ball ein paar Sekunden, nicht minutenlang: irgendwann spitzelt ihn der Gegner ins Aus */
      if (M.clock > S.flagHold) { S.flagNo = M.clock + 45; let o = null, od = 6; for (const q of onS(M.T[1 - side])) { const d = dist(q, car); if (q.pos !== 'TW' && d < od) { od = d; o = q; } } if (o) { knockOut(M, o, 'tackle'); return; } }
      else { S.shield = M.clock + 1.2; S.nextDec = M.clock + 0.6; return; } }
    else { car.tx = fx; car.ty = fy; S.dribUntil = M.clock + 0.8; S.nextDec = M.clock + 0.5; return; } } }
  let lossMul = (1.25 - I.risiko / 100 * 0.5) * (1 + Math.max(0, I.geduld - 50) / 100 * 0.9 * (cv0 < 60 ? 1 : 0.2)); // geduldige Teams riskieren weniger Ballverluste
  const lc = lossM(cu, cv);
  if (cv < 38 && I.aufbau !== 'kurz') lossMul = Math.max(lossMul, 1.3); // vor dem eigenen Tor geht keiner ins Risiko – außer wer bewusst flach herausspielt
  const ent = attr(car, 'ent'), ueb = attr(car, 'ueb');
  const gk = car.pos === 'TW';
  const offV = offsideV(M, side);
  const closed = !S.openBody && M.clock - (S.carSince || 0) < 1.1; // mit dem Rücken zum Spiel angenommen: erst klatschen lassen oder drehen
  // Schuss
  if (!forced && !gk && cv > 70 && Math.abs(cu - 34) < 26) {
    const geo = shotGeo(M, car); const d = geo.d; const xg = geo.xg * (1 - Math.min(0.7, geo.blockers.length * 0.26));
    const q = attr(car, d > 19 ? 'dis' : 'abs');
    const gkO = onS(M.T[1 - side]).find(q => q.pos === 'TW'); const gv = gkO ? toT(side, gkO.x, gkO.y) : [34, 105];
    const empty = d < 22 && (!gkO || gv[1] < cv - 0.5 || (105 - gv[1] > 11 && Math.hypot(gv[0] - cu, gv[1] - cv) > 7)) && geo.blockers.length === 0; // Tor wirklich verwaist: Torwart überlaufen oder weit draußen
    if (empty) { opts.push({ a: 'shot', u: 1 }); }
    const distK = TUNE('TAC2', 1) ? Math.pow(2.3, (I.dist - 50) / 40) : 1; /* Regler Distanzschüsse: 10 → 0,3-fach, 90 → 3,4-fach */
    const late = minuteOf(M.half, M.clock) >= 75 && M.sc[side] < M.sc[1 - side]; const hmF = M.neutral || !TUNE('HADV', 1) ? 1 : side === 0 ? 1.08 : 0.94; /* Heimteam schießt mutiger, Gäste spielen noch einmal quer */ const shK = (TUNE('BBS', 1) && I.geduld >= 70 && d > 18 && !(S.counter > M.clock) ? 0.8 : 1) * (TUNE('MSH', 1) && I.press < 30 && I.line < 30 && d >= 12 ? 0.75 : 1) * (TUNE('SH75', 1) && minuteOf(M.half, M.clock) <= 75 && d >= 11 && !(S.counter > M.clock) ? TUNE('SH75K', 0.62) : 1) * hmF * (TUNE('SHD', 1) && !(S.counter > M.clock) && !late ? (geo.close ? TUNE('SHC', 0.5) : 1) * (TUNE('SH2B', 1) && d >= 10 && d <= 16 && geo.blockers.length >= 2 ? TUNE('SH2BK', 1) : 1) * (TUNE('SHA', 1) && cv > 88.5 && d > 4 && Math.abs(Math.atan2(37.66 - cu, 105 - cv) - Math.atan2(30.34 - cu, 105 - cv)) < 0.314 ? TUNE('SHAK', 0.35) : 1) * (d >= 22 && TUNE('SH22', 1) ? (geo.blockers.length || geo.n > 0 || attr(car, 'dis') < 65 ? TUNE('SH22K', 0.12) * distK : 0.6 * Math.min(1.5, distK)) : d >= 16 ? Math.min(1.1, TUNE('SH16', 0.65) * distK) : 1) : 1); /* Schuss nur, wenn das Fenster offen ist: Verteidiger direkt davor oder vom Strafraumrand wird lieber abgespielt (außer im Konter oder spät bei Rückstand) */
    const lsR = car.pos === 'ST' ? TUNE('LSST', 0.6) : /^(ZOM|ZM|ZDM|LA|RA|LM|RM)$/.test(car.pos) ? TUNE('LSMF', 2.4) : 1; /* Distanzschüsse kommen vor allem aus dem Mittelfeld und von den Flügeln */
    opts.push({ a: 'shot', u: shK * ((d < 18 && d > 4 && geo.blockers.length > 0 && geo.blockers.length < 3 + TUNE('SMN', 2) && Math.abs(geo.u - 34) < 15 ? TUNE('SMU', 0.14) * (0.5 + attr(car, 'abs') / 140) * (geo.blockers.length > 1 ? TUNE('SM2', 0.9) : 1) * (d > 11 && M.clock - S.posAt < 8 ? TUNE('SMZ', 1.6) : 1) : 0) /* echte Stürmer ziehen auch ab, wenn einer davorsteht: durch die Beine, abgefälscht, geblockt */ + (d > 11 && d < 27 && pr > 1.1 ? TUNE('FSU', 0.021) * (attr(car, 'dis') / 65) * (0.6 + I.dist / 125) * Math.pow(0.85, geo.blockers.length) * clamp((29 - d) / 8, 0, 1) : 0) /* steht die Schussbahn zu, wird aus der zweiten Reihe abgezogen statt sich festzulaufen */ + SIM_T.shot * xg * (0.75 + q / 300) * (0.8 + PROLES[car.role].sh * 0.4) - TUNE('SH0', 0.012) + (d < 8 ? 0.08 : d < 12 ? 0.004 : d < 17.5 ? 0.02 : 0) * Math.pow(0.78, geo.blockers.length) + (d < 16 && !geo.blockers.length && pr > 2.2 && geo.xg > 0.1 ? 0.022 : 0) + (d > 15 && d < 28 && pr > 2 && !(S.counter > M.clock) ? SIM_T.ls * 0.012 * lsR * (attr(car, 'dis') / 65) * (I.dist / 50) * Math.pow(0.82, geo.blockers.length) - g * 0.006 : 0) - TUNE('SHR', 0.03) * Math.pow(Math.max(0, (car.s.sh || 0) - 3), 1.5) * (d > 9 ? 1 : 0.4) /* wer schon viel geschossen hat, wird enger gestellt und spielt öfter ab */ ) + (TUNE('TAC2', 1) && d > 16.5 && d < 30 && pr > 1.6 ? (I.dist - 50) / 50 * (I.dist > 50 ? 0.024 : 0.03) * (attr(car, 'dis') / 65) * Math.pow(0.6, geo.blockers.length) * clamp((32 - d) / 10, 0, 1) : 0) });
  }
  // Flanke
  const crossOk = I.flanke === 'frueh' ? (cu < 19 || cu > 49) && cv > 62 : I.flanke === 'flach' ? (cu < 21 || cu > 47) && cv > 74 : (cu < 15 || cu > 53) && cv > 78;
  if (!forced && !gk && crossOk) {
    let nb = 0; for (const m of onS(T)) { if (m === car || m.pos === 'TW') continue; const [u, v] = toT(side, m.x, m.y); if (v > 86 && Math.abs(u - 34) < 18) nb++; }
    opts.push({ a: 'cross', u: TUNE('CRB', 1) && nb < 2 && !(nb === 1 && minuteOf(M.half, M.clock) >= 78 && M.sc[side] < M.sc[1 - side]) ? (nb ? -0.04 : -1) : nb ? (0.014 + nb * 0.009) * (0.6 + attr(car, 'fla') / 150) * (0.6 + I.width / 120) * SIM_T.cross * TUNE('CRU', 0.3) * (I.flanke === 'flach' ? 0.3 : I.flanke === 'frueh' ? (cv < 84 ? 1.9 : 1) : 1) - lc * 0.3 : -1 });
  }
  // Flach in den Rückraum (Cutback)
  if (!forced && !gk && cv > 89 && Math.abs(cu - 34) > 7 && Math.abs(cu - 34) < 30) { /* scharfe Hereingabe von der Grundlinie: flach zwischen Kette und Torwart, vorn wird eingeschoben */
    let nb = 0; for (const m of onS(T)) { if (m === car || m.pos === 'TW') continue; const [u, v] = toT(side, m.x, m.y); if (v > 87.5 && Math.abs(u - 34) < 12 && Math.hypot(m.x - car.x, m.y - car.y) > 5) nb++; }
    if (nb) opts.push({ a: 'lowx', u: (0.085 + nb * 0.03) * TUNE('LXU', 1) * (0.6 + attr(car, 'fla') / 150) * (I.flanke === 'flach' ? 1.9 : I.flanke === 'frueh' ? 0.7 : 1) - lc * 0.3 }); }
  if (!forced && !gk && crossOk && I.flanke === 'flach') {
    let best = null, bd = 99; const [kx, ky] = frT(side, 34 + (cu < 34 ? -3 : 3), 89);
    for (const m of onS(T)) { if (m === car || m.pos === 'TW') continue; const d = Math.hypot(m.x - kx, m.y - ky); if (d < bd) { bd = d; best = m; } }
    if (best && bd < 12) { const pc = passRisk(M, side, car.x, car.y, kx, ky, 15) * 0.92; opts.push({ a: 'pass', to: best, X: kx, Y: ky, kind: 'short', u: pc * zVm(34, 89) * 1.15 - (1 - pc) * lc * 0.5 }); }
  }
  // Pässe
  const vis = 24 + ueb * 0.45;
  for (const m of onS(T)) {
    if (m === car || (m.pos === 'TW' && cv > (m.role === 'atw' ? 52 : 40))) continue;
    if (forced === 'ti' && Math.hypot(m.x - car.x, m.y - car.y) > 24) continue; // Einwürfe gehen nicht über den halben Platz
    const lead = 0.5; let X = clamp(m.x + m.vx * lead, 1.5, 66.5), Y = clamp(m.y + m.vy * lead, 1.5, 103.5);
    const d = Math.hypot(X - car.x, Y - car.y); if (d < 4) continue;
    if (d > vis && rnd() > 0.2) continue;
    const [u, v] = toT(side, X, Y);
    if (v > offV + 0.3 && v > 52.5 && v > cv) continue; // steht im Abseits
    const long = d > 32; const spd = long ? passSpd(d, true) : passSpd(d, false);
    const sw = long && Math.abs(u - cu) > 22 && v - cv < 14 && v > cv - 14; // Seitenverlagerung
    let p = long ? 0.85 : passRisk(M, side, car.x, car.y, X, Y, spd);
    if (!long && p < 0.8 && d > 6 && TUNE('ICL', 1)) { const nx = -(Y - car.y) / d, ny = (X - car.x) / d; for (const o of [-1.4, 1.4, -2.6, 2.6]) { const X2 = X + nx * o, Y2 = Y + ny * o; if (X2 < 1.5 || X2 > 66.5 || Y2 < 1.5 || Y2 > 103.5) continue; const q = passRisk(M, side, car.x, car.y, X2, Y2, spd) - Math.abs(o) * 0.035; if (q > p + 0.05) { p = q; X = X2; Y = Y2; } } } /* am Gegner vorbei: der Pass geht in den Fuß oder den Schritt daneben, der dem Gegner abgewandt ist */
    const laneX = !long && p < 0.45 ? (0.45 - p) * TUNE('ICU', 0.3) : 0; /* im Deckungsschatten: da spielt keiner hin */
    if (long) { const r2 = nearestOpp(M, side, X, Y); p *= r2 < 2.5 ? 0.45 : r2 < 5 ? 0.7 : 0.88; if (S.counter > M.clock && r2 > 6 && v > cv + 10) p = Math.min(0.93, p * 1.2); } // Konter: der lange Ball in den freien Raum ist die Waffe
    const sk = long ? attr(car, 'lpa') : attr(car, 'kpa');
    p *= clamp(0.95 + (sk - 60) / 500 - d * 0.0025 - (pr < 2 ? 0.06 : 0), 0.4, 0.99);
    const rr = nearestOpp(M, side, X, Y); p *= rr < 1.5 ? 0.82 : rr < 3 ? 0.93 : 1;
    let val = zVm(u, v) * (1 + Math.min(1, rr / 8) * 0.2) * (v > 88.5 && Math.abs(u - 34) < 20 && cv > 60 ? SIM_T.boxV : 1); // den Strafraum suchen
    if (I.fokus === 'fluegel' && (u < 16 || u > 52) && v > 40) val *= 1.15; else if (I.fokus === 'mitte' && u > 20 && u < 48) val *= 1.1;
    if (I.flanke === 'flach' && (cu < 18 || cu > 50) && cv > 80 && v > 83 && v < 95 && Math.abs(u - 34) < 13) val *= 1.25; // flach in den Rückraum
    if (byp >= 3 && cv < 62 && cv > 22 && v > cv + 8 && !long && p > 0.72) val *= 1.04; /* erste Linie geknackt: jetzt zügig vertikal */
    if (v > cv + 8) val *= 1 + tempo * 0.15 + (S.counter > M.clock ? 0.45 : blitz ? 0.15 : 0) + (vert ? 0.12 : 0);
    if (v < cv - 6) val *= 0.9;
    if (closed && v > cv + 4) { p *= 0.86; } // ohne offene Stellung ist der Pass nach vorn schwerer
    if (closed && v < cv && d < 16) val *= S.auf && S.auf.m === car ? 1.12 + TUNE('KLA', 0.14) : 1.12; // klatschen lassen (Steil-Klatsch: wer nicht aufdrehen kann, legt auf den ab, der schon richtig steht)
    if (S.oneT && M.clock - (S.carSince || 0) < 0.3) { if (d < 16) val *= 1.18; else p *= 0.85; } // Direktspiel: kurz und klatschen
    let ut = p * val - (1 - p) * lossM(u, v) * 1.1 * SIM_T.risk * lossMul + (long ? (direct - 0.5) * TUNE('LBC', 0.015) + (cv < 35 ? 0.0135 : 0) : (0.5 - direct) * 0.004); /* direkte Teams suchen den langen Ball, Ballbesitzteams meiden ihn */
    if (TUNE('GKS2', 1) && gk && long && pr > 6 && !S.inHand) ut -= TUNE('GKS2K', 0.025); /* Torwart frei am Fuß: erst kurz auf den freien Verteidiger, nicht gleich weit */
    if (TUNE('LB3', 1) && long && cv < 35 && pr > 2 && (S.chain || []).length < 3 && (I.aufbau === 'lang' || I.line < 35)) ut -= 0.02; /* Mauern: erst 3–4 flache Pässe hinten, dann lang */
    if (TUNE('LBT', 1) && long && cv < 35 && pr > 2.5 && !gk) ut -= TUNE('LBTK', 0.06) * (I.aufbau === 'lang' ? ((S.chain || []).length >= 3 ? 0.12 : 1) : 0.6); /* hinten nur lang, wenn wirklich Druck da ist – sonst erst ruhig quer */
    if (TUNE('GKB', 1) && m.pos === 'TW' && cv < 35 && rr > 5 && pr < 4 && (I.aufbau === 'lang' || I.line < 35) && p > 0.85) ut += 0.012; /* Mauern: erst sicher zurück zum Torwart, der verlagert – statt sofort lang */
    if (TUNE('BBN', 1) && I.geduld >= 60 && pr < 3.5 && cv > 30 && !long) { const gk2 = (I.geduld - 50) / 50; if (v < cv - 3 && rr > 4 && p > 0.85) ut += 0.014 * gk2; else if (v > cv + 4 && p < 0.75) ut -= 0.02 * gk2; } /* Ballbesitz-Team unter Druck: nicht hineinspielen, sondern zurück, neu aufbauen und verlagern */
    if (TUNE('BBF', 1) && I.geduld >= 70 && cv > 70 && !long && !(S.counter > M.clock)) { const gk3 = (I.geduld - 50) / 50; if (v < cv - 10 && v > 42 && rr > 4 && p > 0.85) ut += 0.01 * gk3; else if (v > cv + 3 && rr < 3 && p < 0.6) ut -= 0.015 * gk3; } /* Ballbesitz am Strafraum: lieber zurück zum Sechser und neu aufbauen als der 50/50-Pass */
    if (TUNE('BBR', 1) && I.geduld >= 70 && cv < 70 && !long && v > cv + 8 && p < 0.45) ut -= 0.05; /* Ballbesitz-Teams: keine Hoffnungs-Steilpässe im Mittelfeld */
    if (!long && d < 30) ut += p * onward(M, side, car, m, X, Y) * (0.14 + ueb / 450) * ((car.fam || 70) / 85); // zwei Pässe vorausdenken
    let prs2 = false; if (m.pos === 'TW') { let nCl = 0; for (const o of onS(M.T[1 - side])) { const dd = Math.hypot(o.x - car.x, o.y - car.y); if (dd < 9 && dd > 0.5 && ((car.x - o.x) * (o.vx || 0) + (car.y - o.y) * (o.vy || 0)) / dd > 2.5) nCl++; } prs2 = pr < 2.5 || nCl >= 2 || (m.role === 'atw' && nCl >= 1 && pr < 7); }
    let hiF = 1; if (m.pos === 'TW') { let nHi = 0; for (const o of onS(M.T[1 - side])) if (o.pos !== 'TW' && toT(side, o.x, o.y)[1] < 50) nHi++; hiF = clamp((nHi - 1) / 3, 0, 1); } /* wie hoch steht der Gegner? Gegen einen tiefen Block braucht niemand den Torwart */ /* echtes Pressing: jemand läuft den Ballführenden an – ein wartender Block vor ihm ist keins */
    if (cv > 55 && m.s.sh > 2) ut -= TUNE('PSR', 0.012) * Math.min(6, m.s.sh - 2); /* der Gegner achtet auf den Vielschützen: Anspiele auf ihn sind riskanter */
    if (m.pos === 'TW' && cv < 55 && rr > 9) ut += p * (prs2 ? 0.018 : 0.012) * (cv > 45 ? 0.4 : m.role === 'atw' ? (prs2 ? 4 : cv < 38 ? 1.2 : 0.3) : (prs2 ? 2.2 : 1)) * (0.6 + g * 0.8) * (1 - stagK) * hiF;
    if (m.pos === 'TW' && !prs2) ut -= (0.022 + clamp(pr - 4, 0, 8) * 0.003) * (m.role === 'atw' && cv < 38 ? 1 - hiF : 1) * (1 - TUNE('GKFM', 0.6) * gkMut(T, m) * (cv < 45 ? 1 : 0.3)); /* mitspielender Torwart: ein ganz normaler elfter Anspielpunkt, nicht nur der Notausgang */
    if (m.pos === 'TW' && hiF < 1) ut -= (1 - hiF) * 0.028; /* ohne Druck gibt es keinen Grund, den Torwart einzubinden – er ist die Lösung gegen Pressing, nicht gegen einen tiefen Block */
    if (stagK > 0) { if (v > cv + 7) ut += stagK * 0.01 * p; else if (v < cv - 3) ut -= stagK * 0.03; }
    if (car._pf === m.id && M.clock - car._pfT < 6 && pr > 4 && v < cv + 5) ut -= 0.02; if (TUNE('FTP', 1) && cv > 70 && !long && !(S.counter > M.clock)) { if (v > cv + 3 && v > 86 && rr < 1.2) ut -= TUNE('FTPK', 0.045); else if (v <= cv + 3 && rr > 3 && p > 0.85 && !(late && lead < 0)) ut += TUNE('FTPC', 0.015) * (0.6 + g); } /* letztes Drittel: kein Steilpass auf den eng gedeckten Mann, lieber geduldig in U-Form zirkulieren */ /* kein Ping-Pong mit dem, von dem der Ball gerade kam */ /* der Torwart ist die elfte Anspielstation: unter Druck und im Aufbau wird er eingebunden */
    if (cv > 91 && Math.abs(cu - 34) > 8 && !long && v > 84 && v < 101 && Math.abs(u - 34) < 13) ut += p * (v < 93 ? 0.055 : 0.04); /* von der Grundlinie: flach in den Rückraum oder scharf vor den Fünfer */
    if (T.verlU > M.clock && Math.abs(u - cu) > 24) ut += p * (0.012 + Math.max(0, g - 0.6) * 0.01); // Verlagerung, wenn es auf der Ballseite eng wird
    if (sw && rr > 9 && g > 0.6) ut += p * (g - 0.6) * 0.012 * Math.min(1.2, rr / 12); // drüben ist Platz: verlagern
    if (long && !sw && v > cv + 15 && !(S.counter > M.clock) && g > 0.6) ut -= (g - 0.6) * 0.06 * (1.2 - direct); // Ballbesitzteams dreschen nicht nach vorn
    if (p > 0.88) ut += g * 0.013 * (1.2 - direct) * (v < cv - 3 ? (1 - stagK) * (pr < 4 || cv > 72 ? 0.5 : 0.15) : v > cv + 3 ? 1.3 : 1); /* sicher heißt nicht rückwärts: ohne Druck wird der Ball nach vorn getragen, zurück nur, wenn es eng wird */ // Geduld: sichere Pässe halten den Ball (gepflegter Ballbesitz)
    if (p < 0.78 && v > cv + 5) ut -= g * 0.08 * (0.78 - p) * (1.4 - I.risiko / 100) * (cv > 70 ? 0.35 : cv > 45 ? 0.6 : 1); /* im letzten Drittel muss auch ein Ballbesitzteam den riskanten Ball spielen – dafür hat es den Ball dorthin getragen */ // keine Harakiri-Bälle nach vorn
    if (p < 0.82) ut -= g * g * 0.03 * (0.82 - p) * (cv > 70 ? 0.35 : cv > 45 ? 0.6 : 1);
    if (I.geduld > 60 && p < 0.6 + I.geduld / 400 && cv < 46 && !(sw && rr > 9 && p > 0.55)) ut -= 0.03; /* Geduld gilt im Aufbau – ab der Mittellinie darf auch ein Ballbesitzteam den Pass zwischen die Linien wagen */ // Ballbesitzteams spielen keine Harakiri-Pässe
    if (cv < 35) { if (I.aufbau === 'kurz') ut += long ? -0.03 : 0.004; else if (I.aufbau === 'lang' && long) ut += 0.015; }
    if (cv < 76 && v > cv + 6 && !long) ut += clamp((M.clock - S.posAt - (3 + I.geduld * 0.05) * (M.T[1 - side].ins.press < 35 ? TUNE('LOWW', 6) : 1)) / 8, 0, 1) * 0.045 * p; /* nicht ewig querspielen: Lücke suchen – gegen einen tiefen Block, der nicht presst, darf der Ball länger laufen */
    if (cv > 35 && cv < 70 && v >= 70 && !long) ut += p * p * 0.013 * (0.9 + g * 0.5); /* ins letzte Drittel: gerade Ballbesitzteams wollen dorthin – Geduld heißt, den Ball nicht zu verlieren, nicht, vor dem Strafraum umzudrehen */
    if (cv > 72 && v < 66 && !(S.counter > M.clock)) ut -= 0.012;
    if (cv > 68 && long && !(S.counter > M.clock)) ut -= 0.014; /* vorn wird kombiniert; die weite Verlagerung ist dort die Ausnahme */ /* im letzten Drittel bleibt der Ball vorn – der Rückpass ins Mittelfeld ist die Notlösung */ /* der Pass ins letzte Drittel ist das Ziel des Mittelfeldspiels */
    if (forced === 'gk' && long) ut += (direct - 0.4) * 0.07 + 0.03;
    if (10 - byp >= 8 && cv > 40 && cv < 80 && pr > 4 && !(S.counter > M.clock)) { if (p > 0.9 && !long) ut += 0.012 * p; if (p < 0.75 && v > cv + 5) ut -= 0.12 * (0.75 - p); } /* gegen den tiefen Block: Ball laufen lassen und auf die Lücke warten – nicht in die Wand spielen */
    if (I.pass >= 60 && cv < 70 && !(S.counter > M.clock) && forced !== 'gk') { const dk = (I.pass - 55) / 45; if (long && v > cv + 15) ut += dk * 0.05 * (0.5 + p); else if (!long && v < cv + 3) ut -= dk * 0.012; } /* direkte Teams (Mauern, Konter): aus der eigenen Hälfte schnell und weit nach vorn – kein gepflegtes Hin- und Herschieben */
    if (long && !(sw && rr > 8 && g > 0.6) && !(S.counter > M.clock) && !(I.aufbau === 'lang' && cv < 40) && forced !== 'gk') ut -= (SIM_T.lng * (0.6 + (1 - direct) * 1.2 + (vert ? g / 0.55 : g) * 0.8) + (vert ? 0.006 : 0)) * (I.pass >= 60 && cv < 70 && v > cv + 15 ? 1 - (I.pass - 55) / 45 * 0.7 : 1); /* wer direkt spielen soll, schlägt ihn auch: der lange Ball ist für Mauer-/Konterteams die erste Wahl */ /* vertikal heißt flach und steil, nicht hoch und weit */ // lange Bälle nur, wenn sie sich lohnen
    if (gk && long && (u < 18 || u > 50) && oPress >= 4 && rr > 6 && v > cv + 18 && (I.twChip === 'an' || (I.twChip !== 'aus' && attr(car, 'lpa') >= 64))) ut += p * 0.04 * (I.twChip === 'an' ? 1.6 : clamp((attr(car, 'lpa') - 60) / 20, 0.2, 1)); /* Chip über das Pressing: fünf, sechs Gegner vorn – außen ist Platz */
    if (gk && TUNE('GKV', 1)) { const mt = gkMut(T, car); if (mt > 0.3) { const [tu] = toT(side, X, Y); let dN = 0, dF = 0; for (const o of onS(M.T[1 - side])) { const [ou, ov] = toT(side, o.x, o.y); if (ov > 45) continue; if ((ou < 34) === (cu < 34)) dN++; else dF++; } if ((tu < 34) !== (cu < 34) && dN >= dF + 2 && !long) ut += 0.012 * mt * Math.min(3, dN - dF); /* Torwart als Verlagerungsstation */ if (S.gkBait && M.clock - S.gkBait < 0.6 && !long) { let pd = 99; for (const o of onS(M.T[1 - side])) pd = Math.min(pd, Math.hypot(o.x - X, o.y - Y)); if (pd > 5) ut += 0.02 * mt; } /* frei gewordener Mann nach dem Locken */ if (long && (I.twKlar === 'nie' || (I.twKlar !== 'frei' && mt >= 0.6)) && opts.some(o => o.a === 'pass' && !(o.kind === 'long') && o.p > 0.65)) ut -= 0.03; } } /* mitspielender Torwart: flach, solange ein sicherer Pass da ist */
    if (TUNE('ROLEP', 1)) { const Rr = PROLES[m.role] || {}, Rc = PROLES[car.role] || {}, ri = Rr.inv != null ? Rr.inv : 0.8, cc = Rc.cr != null ? Rc.cr : 0.3; ut += TUNE('ROLI', 0.02) * (ri - 0.8) * p; if (v > cv + 8) ut += TUNE('ROLC', 0.02) * (cc - 0.3) * p * (long ? 1.3 : 1); } /* Rollen wirken: über den Regista läuft das Spiel, der Spielmacher sucht den Pass nach vorn, der Abräumer gibt ab */
    ut -= laneX; if (d < 10 && pr > 2.5) ut -= (10 - d) * 0.0016; /* ohne Druck keine Fünf-Meter-Pässe */ if (TUNE('TAC2', 1) && !long && v > cv + 5) { const rk = (I.risiko - 50) / 50, q = clamp((0.9 - p) / 0.35, 0, 1); ut += rk * (rk > 0 ? 0.034 : 0.042) * q * (p > 0.3 ? 1 : 0.2) + rk * 0.006; } /* Regler Risiko: riskant sucht den engen Steil- und Vertikalpass, sicher lässt ihn weg */
    opts.push({ a: 'pass', to: m, X, Y, kind: long ? 'long' : 'short', u: ut, p });
    // Steilpass in den Lauf
    if (m.run && m.run.until > M.clock && m.run.kind !== 'kurz') {
      // Der Pass wird so dosiert, dass der Läufer ihn erreicht: Zielpunkt = wo er bei Ankunft des Balls sein kann
      let tX = m.run.x, tY = m.run.y; { const rl = Math.hypot(tX - m.x, tY - m.y) || 1, ex = (tX - m.x) / rl, ey = (tY - m.y) / rl; let reach = Math.min(rl, 12);
        for (let it = 0; it < 2; it++) { const d0 = Math.hypot(m.x + ex * reach - car.x, m.y + ey * reach - car.y); reach = Math.min(rl, 2 + sprintOf(m) * 0.9 * (d0 / passSpd(d0, d0 > 30) + 0.2)); }
        tX = clamp(m.x + ex * reach, 1, 67); tY = clamp(m.y + ey * reach, 1, 104); }
      const [ru, rv] = toT(side, tX, tY); const dd = Math.hypot(tX - car.x, tY - car.y);
      const onside = v <= offV + 0.3 || v <= cv;
      if (onside && dd > 8) {
        const sp2 = passSpd(dd, dd > 30);
        let pt = (dd > 30 ? 0.7 + Math.min(0.14, Math.max(0, 105 - offV - 28) * 0.006) : passRisk(M, side, car.x, car.y, tX, tY, sp2)) * clamp(0.82 + (ueb - 60) / 300 + (attr(car, dd > 30 ? 'lpa' : 'kpa') - 60) / 400, 0.4, 0.95);
        const gkD = M.T[1 - side].pl.find(q => q.on && q.pos === 'TW'); if (gkD && Math.hypot(gkD.x - tX, gkD.y - tY) < 8) pt *= 0.6;
        { const tFl = dd / sp2, tRun = Math.hypot(tX - m.x, tY - m.y) / (sprintOf(m) * 0.9); let dFirst = false; for (const o of onS(M.T[1 - side])) { if (o.pos === 'TW') continue; if (Math.hypot(o.x - tX, o.y - tY) / sprintOf(o) + 0.25 < Math.max(tFl, tRun)) { dFirst = true; break; } } if (dFirst) pt *= (m.run.kind === 'luecke' || m.run.kind === 'dritter') ? 0.62 : 0.4; } // ein Verteidiger wäre eher am Ball: schlechter Steilpass
        const patt = m.run.kind === 'luecke' || m.run.kind === 'dritter'; const gapB = patt ? (pt > 0.42 ? 0.075 * pt + g * (cv < 70 ? 0.03 : 0.012) : -0.02) : 0; /* aber nur, wenn der Pass auch ankommen kann – kein Hoffnungsball */ /* einstudierte Abläufe: der Lauf in die Lücke und der dritte Mann werden gesucht – auch von geduldigen Mannschaften */ /* der Lauf in die geöffnete Lücke wird gesucht */
        opts.push({ a: 'pass', to: m, X: tX, Y: tY, kind: 'through', p: pt, gb: gapB, u: pt * zVm(ru, rv) * 1.1 * (rv > 88.5 && Math.abs(ru - 34) < 20 ? SIM_T.boxV : 1) - (1 - pt) * lossM(ru, rv) * SIM_T.risk * lossMul - g * (cv < 70 ? 0.03 : 0.012) + (S.counter > M.clock ? (dd <= 28 ? 0.025 : dd > 38 ? -0.035 : -0.01) : 0) - (dd > 30 && !(S.counter > M.clock) && !(I.aufbau === 'lang' && cv < 40) ? SIM_T.lng * 0.4 * (0.6 + (1 - direct) * 1.2 + g * 0.8) + Math.max(0, g - 0.6) * 0.07 * (1.2 - direct) + (cv < 75 ? Math.max(0, I.geduld / 100 - 0.62) * 0.12 * (1.2 - direct) * (nearestOpp(M, side, tX, tY) < 7 ? 1.6 : 0.7) : 0) : 0) }); opts[opts.length - 1].u += gapB;
      }
    }
  }
  // Dribbling / Ball führen
  if (!forced || forced === 'none') {
    const dsk = attr(car, 'dri') * 0.5 + attr(car, 'bal') * 0.2 + attr(car, 'spd') * 0.15 + attr(car, 'ant') * 0.15;
    let prs = null; { let bd = 7.5; for (const o of onS(M.T[1 - side])) { const d = Math.hypot(o.x - car.x, o.y - car.y); if (d < bd && d > 1.5) { const cl = ((car.x - o.x) * (o.vx || 0) + (car.y - o.y) * (o.vy || 0)) / d; if (cl > 5) { bd = d; prs = o; } } } } /* ein Gegner sprintet an: sein Tempo ist seine Schwäche – quer zu seinem Laufweg vorbeigehen */
    for (const a of [0, -0.6, 0.6, -1.3, 1.3]) {
      const du = Math.sin(a) * 7, dv = Math.cos(a) * 7; const nu = clamp(cu + du, 2, 66), nv = clamp(cv + dv, 2, 103);
      const [X, Y] = frT(side, nu, nv); const sp = nearestOpp(M, side, X, Y);
      const pk = clamp(0.5 + (dsk - 60) * 0.006 + (sp - 3) * 0.07 * (gk ? 0.3 : 1), 0.08, 0.97) * SIM_T.drib;
      let pkB = 0, utB = 0; if (prs && !gk && cv < 68) { const ax = car.x - prs.x, ay = car.y - prs.y, al = Math.hypot(ax, ay) || 1, dx = X - car.x, dy = Y - car.y, dl = Math.hypot(dx, dy) || 1; const cs = (ax * dx + ay * dy) / (al * dl); if (Math.abs(cs) < 0.65 && Math.hypot(X - prs.x, Y - prs.y) > 3.5) { pkB = 0.14; utB = 0.012 * (dsk / 70) * (0.7 + I.frei / 160); } }
      let ut = Math.min(0.97, pk + pkB) * zVm(nu, nv) * (nv > 88.5 && Math.abs(nu - 34) < 20 ? 1.3 : 1) - (1 - Math.min(0.97, pk + pkB)) * lc * 1.2 + utB + (dv > 4 && sp > 7 ? stagK * 0.02 : 0) + (gk && car.role === 'atw' && dv > 5 && sp > 12 && pr > 10 && cv < 30 ? 0.058 : 0) /* in den Strafraum kommt man eher mit dem Pass als mit dem Dribbling */ + (PROLES[car.role].dr - 0.5) * 0.006 - (gk ? 0.05 : 0) - SIM_T.dc;
      if (TUNE('DWL', 1) && !gk) { let w = 0; for (const o of onS(M.T[1 - side])) { if (o.pos === 'TW') continue; const ox = o.x - car.x, oy = o.y - car.y, od = Math.hypot(ox, oy); if (od > 8.5 || od < 0.5) continue; const dx = X - car.x, dy = Y - car.y; if ((ox * dx + oy * dy) / (od * 7) > 0.75) w++; } if (w >= 2) ut -= TUNE('DWLK', 0.03) * (w - 1) * (S.counter > M.clock ? 0.5 : 1); } /* Dribbling-Wand: nicht in zwei, drei Verteidiger hineinlaufen */
      if ((car.pos === 'IV' || car.pos === 'ZDM') && I.frei > 55 && dv > 5 && sp > 9 && cv < 62) ut += 0.006 * (I.frei - 50) / 50; // andribbeln, wenn vorn Platz ist
      if (dv > 5 && cv < 80 && !gk) { const [X2, Y2] = frT(side, nu, Math.min(103, nv + 5)); const sp2 = nearestOpp(M, side, X2, Y2); if (sp > 6 && sp2 > 7) ut += (0.008 + Math.min(10, sp2 - 7) * 0.0012) * (dsk / 70) * (closed ? 0.3 : 1); } // freien Raum vor sich: Ball treiben, Raum gewinnen
      if (car.pos === 'IV' && dv > 4 && cv > 15 && cv < 62 && sp > 9 && pr > 7 && !(S.counter > M.clock)) ut += 0.062 * (0.6 + I.frei / 150); /* freier Innenverteidiger: andribbeln, bis einer herausrückt */ /* andribbeln: der freie Innenverteidiger trägt den Ball, bis ein Gegner herausrückt – erst das öffnet die Lücke */
      if (S.counter > M.clock && dv > 3 && sp > 5) ut += 0.02 + Math.min(sp, 12) * 0.0015; // Konter: mit Tempo in den freien Raum
      opts.push({ a: 'drib', X, Y, u: ut - (TUNE('BBD', 1) && I.geduld >= 70 && cv > 30 && cv < 70 && pr < 4 ? 0.012 : 0) - (cv < 65 && sp < 8 ? Math.max(0, I.geduld - 55) * 0.00035 : 0) - (S.oneT && M.clock - (S.carSince || 0) < 0.3 ? 0.01 : 0) });
    }
    // Ball halten (abschirmen, auf Anspielstation warten)
    const prT = S.prC === car ? M.clock - S.prT0 : 0, prK = TUNE('PRK', 1);
    opts.push({ a: 'hold', u: (gkF > 0 ? -TUNE('GKQH', 0.2) : 0) + zVm(cu, cv) * (pr < 2 ? 0.55 : pr > 6 ? 0.84 : 0.92) - (pr < 2 ? lc * 0.3 : 0) - (S.counter > M.clock ? 0.05 : 0) - prK * clamp((prT - 0.5) * 0.12, 0, 0.3) });
    if (prK && pr < 2.4 && prT > 0.4 && cv < 40 && (['IV', 'LV', 'RV', 'ZDM', 'TW'].includes(car.pos)) && !(car.pos === 'TW' && (I.twKlar === 'nie' || (I.twKlar !== 'frei' && gkMut(T, car) >= 0.6)) && opts.some(o => o.a === 'pass' && o.p > 0.65))) opts.push({ a: 'clear', u: zVm(cu, cv) * 0.5 + clamp((prT - 0.4) * 0.05, 0, 0.06) - (car.pos === 'TW' ? 0 : 0.01) }); /* angelaufen, keine Anspielstation: weghauen */
  }
  if (forced === 'ti') { // Einwurf: nur kurze Würfe, notfalls zum Nächsten
    for (let i = opts.length - 1; i >= 0; i--) { const o = opts[i]; if (o.a !== 'pass' || Math.hypot(o.X - car.x, o.Y - car.y) > 26) opts.splice(i, 1); }
    if (!opts.length) { let best = null, bd = 99; for (const m of onS(T)) { if (m === car || m.pos === 'TW') continue; const d = dist(m, car); if (d < bd) { bd = d; best = m; } } if (best) opts.push({ a: 'pass', to: best, X: best.x, Y: best.y, kind: 'short', u: 0 }); }
  }
  if (!opts.length) return;
  if (forced && !opts.some(o => o.a === 'pass')) return;
  if (TUNE('HLT', 0.01) && !forced && !gk && !(S.counter > M.clock) && cv < 84) { const z = Math.min(4, M.clock - (S.carSince || 0) - TUNE('HLS', 1)); if (z > 0) for (const o of opts) if (o.a === 'hold' || o.a === 'drib') o.u -= z * TUNE('HLT', 0.01); } /* je länger einer den Ball führt, desto eher spielt er ab (echte Spieler: im Mittel 1,6 s am Ball, neun von zehn unter 4 s) */
  const tau = (0.0025 + (100 - ent) / 100 * 0.012) * SIM_T.tau * (1 + (100 - (car.fam || 70)) / 160);
  let mx = -1e9; for (const o of opts) if (o.u > mx) mx = o.u;
  let s = 0; for (const o of opts) { o.w = Math.exp((o.u - mx) / tau); s += o.w; }
  let r = rnd() * s, ch = opts[opts.length - 1]; for (const o of opts) { r -= o.w; if (r <= 0) { ch = o; break; } }
  if (S.counter > M.clock && !forced && !gk) { const c2 = counterPick(M, car, opts); if (c2) ch = c2; }
  if (globalThis.__dec) globalThis.__dec(M, car, ch, pr);
    if (S.inHand && car.pos === 'TW') {
    const passes = opts.filter(o => o.a === 'pass');
    if (M.clock < (S.handMin || 0)) { S.nextDec = Math.min(S.handMin, M.clock + 0.5); return; }
    if (M.clock < S.handUntil) { const best = passes.sort((a, b) => b.u - a.u)[0]; const shortOk = best && M.clock >= (S.handMin || 0) && best.kind !== 'long' && I.aufbau !== 'lang' && best.u >= mx - 0.004 && best.to && nearestOpp(M, side, best.to.x, best.to.y) > 9 && dist(best.to, car) < 40;
      if (!best || (!shortOk && (best.u < mx || best.kind !== 'long' || rnd() < 0.5))) { S.nextDec = M.clock + 0.5; return; } ch = best; }
    else if (passes.length) ch = passes.sort((a, b) => b.u - a.u)[0];
    if (ch.a === 'pass' && ch.kind !== 'long') { const tX = ch.X, tY = ch.Y, dx = tX - car.x, dy = tY - car.y, L = Math.hypot(dx, dy) || 1; let lane = 99; for (const o of onS(M.T[1 - side])) { const t = clamp(((o.x - car.x) * dx + (o.y - car.y) * dy) / (L * L), 0, 1); lane = Math.min(lane, Math.hypot(o.x - car.x - dx * t, o.y - car.y - dy * t)); } S.gkT = L > 27 || lane < 4.5 ? 2 : 1; S.gkTt = M.clock; } else S.gkT = 0; /* freier Mitspieler in der Nähe: der Ball wird gerollt. Weiter weg oder ein Gegner im Weg: Abwurf im Bogen über ihn hinweg */
    S.inHand = false; S.gkDist = ch.a === 'pass' ? (ch.kind === 'long' ? 'Abschlag' : dist(ch.to || car, car) > 22 ? 'Abwurf' : 'flach') : null; if (S.gkDist) car.tk = S.gkDist;
  }
  // Ausführen
  if (S.dbg) S.dbg.la = ch.a + ':' + (ch.kind || '') + ':' + (cv < 35 ? 'h' : cv < 70 ? 'm' : 'v');
  if (S.dbg && ch.p != null) S.dbg.pp = [ch.p, side, cv];
  if (S.dbg) S.dbg.dec[ch.a + (ch.kind ? ':' + ch.kind : '')] = (S.dbg.dec[ch.a + (ch.kind ? ':' + ch.kind : '')] || 0) + 1;
  if (ch.a !== 'shot' && !S.inHand && hebChance(M, car, side, cu, cv)) return simHeber(M, car);
  if (ch.a === 'shot') return simShot(M, car, {});
  if (ch.a === 'lowx') { let best = null, bw = 0; const sg = cu < 34 ? -1 : 1;
    for (const m of onS(T)) { if (m === car || m.pos === 'TW') continue; const [u, v] = toT(side, m.x, m.y); if (v < 87.5 || Math.abs(u - 34) > 12 || Math.hypot(m.x - car.x, m.y - car.y) < 5) continue; const w = (attr(m, 'ant') + attr(m, 'spr')) * (0.5 + PROLES[m.role].sh) * (0.5 + rnd()); if (w > bw) { bw = w; best = m; } }
    if (best) { const [bu0, bv0] = toT(side, best.x, best.y); let zu = clamp(bu0 + (34 - bu0) * 0.25, 27, 41), zv = clamp(Math.max(bv0 + 2.5, 98), 97, 100.5);
      if (TUNE('LWR', 1)) { [zu, zv] = erreichbar(M, side, best, zu, zv, Math.hypot(best.x - car.x, best.y - car.y) / TUNE('LOV', 18)); } /* nur so weit in den Lauf, wie er bis zur Ankunft des Balls wirklich kommt */
      const [X, Y] = frT(side, zu, zv);
      best.run = { x: X, y: Y, until: M.clock + 1.8, kind: 'tief', st: M.clock }; best.job = null;
      for (const q of onS(T)) { if (q === car || q === best || q.pos === 'TW') continue; const [qu, qv] = toT(side, q.x, q.y); if (qv < 88 || Math.abs(qu - 34) > 14) continue; const [QX, QY] = frT(side, clamp(34 + (qu - 34) * 0.6 - sg * 1.5, 25, 43), Math.min(100, qv + 3)); q.run = { x: QX, y: QY, until: M.clock + 1.8, kind: 'tief', st: M.clock }; q.job = null; }
      M.S._lowx = 1; simPass(M, car, best, X, Y, 'cross'); M.S._lowx = 0; const b2 = M.S.b; if (b2.st === 'air' && b2.kind === 'cross' && b2.from === car) { b2.low = true; b2.h = 0.4; b2.T = Math.max(0.3, Math.hypot(b2.x1 - b2.x0, b2.y1 - b2.y0) / TUNE('LOV', 18)); } return; } }
  if (ch.a === 'cross') { const t = crossTarget(M, side, car);
    if (t.m) { /* die Flanke kommt in den Lauf: zwischen Kette und Torwart, der Abnehmer startet mit dem Ball */
      const [tu, tv] = toT(side, t.x, t.y); let nv = Math.min(100.5, tv + 3.5), nu = tu + (34 - tu) * 0.15; const dF = Math.hypot(t.x - car.x, t.y - car.y); if (TUNE('LWR', 1)) [nu, nv] = erreichbar(M, side, t.m, nu, nv, dF / passSpd(dF, true)); if (nv > tv + 0.5 || TUNE('LWR', 1)) { const [X, Y] = frT(side, nu, nv); t.x = X; t.y = Y; t.m.run = { x: X, y: Y, until: M.clock + 2.4, kind: 'tief', st: M.clock }; t.m.job = null; }
      for (const q of onS(T)) { if (q === car || q === t.m || !q.job || q.job.k !== 'box') continue; const [qu, qv] = toT(side, q.x, q.y); if (qv < 84) continue; const [X, Y] = frT(side, clamp(qu + (34 - qu) * 0.2, 24, 44), Math.min(100.5, qv + 4)); q.run = { x: X, y: Y, until: M.clock + 2.4, kind: 'tief', st: M.clock }; q.job = null; } }
    return simPass(M, car, t.m, t.x, t.y, 'cross'); }
  if (ch.a === 'clear') { car.tk = 'weghauen'; return clearBall(M, car); }
  if (ch.a === 'pass') return simPass(M, car, ch.to, ch.X, ch.Y, ch.kind);
  if (ch.a === 'drib') { const spc = nearestOpp(M, side, ch.X, ch.Y); car.tx = ch.X; car.ty = ch.Y; car.urg = spc > 7 ? 0.95 : 0.85; // Tempowechsel: in den freien Raum mit Antritt
    if (rnd() < (100 - attr(car, 'bal')) / 450 * (car.urg >= 1 ? 1.4 : 1)) S.heavy = M.clock + 0.7; /* zu weit vorgelegt */ S.dribUntil = M.clock + 0.8 * decK(M, car); S.nextDec = M.clock + (0.5 + rnd() * 0.4) * decK(M, car);
    if (S.counter > M.clock) { car.urg = 1; S.dribUntil = M.clock + 1.3; S.nextDec = M.clock + 0.7 + rnd() * 0.4; } return; }
  if (pr < 2.2) S.shield = M.clock + 1.2; // Ball halten unter Druck: Körper dazwischen, abschirmen
  { // Ball treiben: weg vom nächsten Gegner, leicht nach vorn, Körper öffnen
    let ox = 0, oy = 0, nd = 99; for (const o of onS(M.T[1 - side])) { const e = dist(o, car); if (e < nd) { nd = e; ox = o.x; oy = o.y; } }
    const [fx, fy] = frT(side, cu, cv + 3); let dx = fx - car.x, dy = fy - car.y;
    if (nd < 8) { const ax = car.x - ox, ay = car.y - oy, al = Math.hypot(ax, ay) || 1; dx += ax / al * 3; dy += ay / al * 3; }
    const dl = Math.hypot(dx, dy) || 1; car.tx = clamp(car.x + dx / dl * 3, 1, 67); car.ty = clamp(car.y + dy / dl * 3, 1, 104); car.urg = 0.15;
    S.nextDec = M.clock + (0.3 + rnd() * 0.3) * decK(M, car); }
}

// ---------- Hauptschleife ----------
function simStepTo(M, half, clock) {
  if (!M.S) simInit(M);
  let guard = 0;
  while (M.phase === 'live' && guard++ < 45000) {
    if (M.half > half || (M.half === half && M.clock >= clock)) break;
    if (M.clock >= halfEnd(M) && M.S.b.st !== 'shot' && !simDanger(M)) {
      if (M.half === 1) { M.phase = 'ht'; ev(M, 'ht', 0, { sc: M.sc.slice() }); aiTalk(M); break; }
      if (!M.et && koTie(M)) { M.etGap = [M.clock + 20, ET0 - 25]; ev(M, 'et', 0, { sc: M.sc.slice() }); M.et = 1; M.clock = ET0; for (const T of M.T) for (const m of T.pl) if (m.on) m.fit = Math.min(100, m.fit + 3); simKickoff(M, M.kick2 != null ? 1 - M.kick2 : 0); continue; } // Verlängerung
      if (M.et === 1) { M.et = 2; ev(M, 'et2', 0, { sc: M.sc.slice() }); M.clock = ET0 + 905; simKickoff(M, M.kick2 != null ? M.kick2 : 1); continue; }
      if (M.et === 2 && koTie(M)) pso(M); // Elfmeterschießen
      M.phase = 'ft'; for (const T of M.T) for (const m of T.pl) m.sc *= SIM_T.rat; ev(M, 'ft', 0, { sc: M.sc.slice() }); break;
    }
    simStep(M);
  }
}
// ---------- Material für den Ticker: was passiert gerade auf dem Platz ----------
function twNew() { return { e: [0, 0], cr: [0, 0], sh: [0, 0], xg: [0, 0], fo: [0, 0], ps: [0, 0], to: [0, 0], hi: [0, 0], lp: [0, 0], po: [0, 0], dv: [0, 0], n: 0, t0: 0 }; }
function scene(M, side, k, d) {
  const S = M.S; if (!S || M.clock - S.sceneT[side] < 110 || M.clock - S.lastScene < 60) return;
  S.sceneT[side] = M.clock; S.lastScene = M.clock; ev(M, 'scene', side, Object.assign({ k, y: toT(side, S.b.x, S.b.y)[1] / 1.05 }, d));
}
function tickWin(M) {
  const S = M.S; const b = S.b; const W = S.tw; if (!W) return;
  if (b.st === 'car' || (b.st === 'air' && b.to)) W.po[S.pos] += SDT;
  if (b.st === 'car' && S.car) { const v = toT(S.pos, b.x, b.y)[1]; if (v > 70 && (S.lastV || 0) <= 70) W.e[S.pos]++; S.lastV = v; }
  if (S.k % 5 === 0) { for (const T of M.T) { let sv = 0, n = 0; for (const m of onS(T)) { if (m.pos === 'TW') continue; sv += toT(T.side, m.x, m.y)[1]; n++; } W.dv[T.side] += n ? sv / n : 50; } W.n++; }
  if (M.clock >= S.nextPulse && b.st !== 'shot' && !(S.celeb && M.clock < S.celeb.until)) {
    const [bu, bv] = toT(S.pos, b.x, b.y); const st = M.st;
    ev(M, 'pulse', S.pos, { w: { e: W.e.slice(), cr: W.cr.slice(), sh: W.sh.slice(), xg: W.xg.map(x => Math.round(x * 100) / 100), fo: W.fo.slice(), ps: W.ps.slice(), to: W.to.slice(), hi: W.hi.slice(), lp: W.lp.slice(), po: W.po.map(Math.round), dv: W.dv.map(x => Math.round(x / Math.max(1, W.n))), len: Math.round(M.clock - W.t0) },
      cur: { car: S.car ? S.car.id : 0, u: Math.round(bu), v: Math.round(bv), dead: b.st === 'dead' ? (S.rs ? S.rs.kind : 'x') : '' },
      st: { poss: st.poss.map(Math.round), sh: st.sh.slice(), sot: st.sot.slice(), ec: st.ec.slice(), fo: st.fo.slice(), pa: st.pa.slice(), po: st.po.slice(), xg: st.xg.map(x => Math.round(x * 10) / 10), off: st.off.slice(), tk: st.tk.slice() },
      sc: M.sc.slice(), top: (() => { let best = null; for (const T of M.T) for (const m of T.pl) if (m.on && (!best || m.sc > best.sc)) best = m; return best ? { p: best.id, side: best._side, sh: best.s.sh, g: best.s.g, kp: best.s.kp, dr: best.s.drw } : null; })(),
      low: M.T.map(T => T.low && M.clock - T.low < 20 ? 1 : 0), press: M.T.map(T => T.ins.press), shout: M.T.map(T => T.shout ? T.shout.k : '') });
    S.tw = twNew(); S.tw.t0 = M.clock; S.nextPulse = M.clock + 80 + rnd() * 70;
  }
}
// ---------- Schiedsrichter, Linienrichter, Videoassistent ----------
const REF_COLS = ['#111111', '#f5e100', '#ff4fa3', '#2fd3ff', '#ff8c1a', '#9be15d', '#7d3cff', '#e8e8e8', '#c8102e'];
function varDefault(lid, ri) {
  if (!lid) return false;
  if (lid === 'BL1' || lid === 'BL2' || lid === 'PL' || lid === 'LL' || lid === 'SA' || lid === 'L1') return true;
  if (lid === 'DFB') return (ri || 0) >= 1; // ab der 2. Runde
  if (lid === 'UCL' || lid === 'UEL' || lid === 'UECL' || lid === 'NAT') return true;
  if (lid === 'FAC' || lid === 'CDR' || lid === 'CIT' || lid === 'CDF') return (ri || 0) >= 2;
  return false;
}
function varKey(lid) { return lid && /^RL/.test(lid) ? 'RL' : lid; }
function varOn(lid, ri) { const o = G.settings && G.settings.var; const k = varKey(lid); if (o && o[k] != null) return !!o[k]; return varDefault(lid, ri); }
function refSetup(M, opt) {
  const lid = opt && opt.lid; const H = G.clubs[M.h], A = G.clubs[M.a];
  const tierOf = c => c && c.league ? (LEAGUES.find(l => l.id === c.league) || {}).tier || 4 : 3;
  const t = Math.min(tierOf(H), tierOf(A));
  let base = { 1: 85, 2: 79, 3: 73, 4: 63 }[t] || 70;
  if (lid === 'UCL') base = 88; else if (lid === 'UEL') base = 85; else if (lid === 'UECL') base = 82; else if (lid === 'NAT') base = 88; else if (lid === 'DFB') base = (opt.ri || 0) >= 1 ? Math.max(base, 82) : Math.max(base - 2, 72); else if (lid === 'TEST') base = Math.min(base, 66);
  M.refQ = Math.round(clamp(gauss(base, 5), 45, 97)); M.var = varOn(lid, opt && opt.ri); M.refE = [];
  const nm = NAMES.DE; M.refN = pick(nm.l).replace(/_/g, ' ');
}
function refErr(M, k, side, d, varable) {
  const S = M.S; const e = Object.assign({ k, side, c: M.clock, h: M.half }, d || {}); (M.refE = M.refE || []).push(e); if (M.refE.length > 30) M.refE.shift();
  if (k === 'off') S.err = { k, side, pos: S.posAt, t: M.clock, h: M.half, ov: d && d.ov, av: d && d.av, ap: d && d.p };
  if (k === 'foulMiss') S.err = { k: 'foul', side: 1 - side, pos: S.posAt, t: M.clock };
  const pn = id => { for (const T of M.T) { const m = T.pl.find(q => q.id === id); if (m) return m.p.ln; } return ''; };
  const Tn = s2 => G.clubs[s2 === 0 ? M.h : M.a].short;
  if (k === 'penMiss') varNote(M, side, '😤', `Elfmeter?! ${pn(d.v)} wird im Strafraum von ${pn(d.p)} gelegt – doch Schiedsrichter ${M.refN} lässt weiterspielen! ${Tn(side)} tobt.`, true);
  else if (k === 'foulMiss' && rnd() < 0.35 && M.clock - (M._fm || -999) > 240) { M._fm = M.clock; varNote(M, side, '😤', pick([`Da hätte es Freistoß geben müssen: ${pn(d.p)} trifft ${pn(d.v)} klar, die Pfeife bleibt stumm.`, `${pn(d.v)} geht nach einem Kontakt mit ${pn(d.p)} zu Boden – Schiedsrichter ${M.refN} winkt ab. Die Bank von ${Tn(side)} ist empört.`, `Übersehen? ${pn(d.p)} hält ${pn(d.v)} deutlich fest, das Spiel läuft weiter.`])); }
  else if (k === 'penX') varNote(M, 1 - side, '🤨', `Eine sehr harte Entscheidung – die Zeitlupe zeigt kaum Kontakt.`, true);
  else if (k === 'foulX' && rnd() < 0.3) varNote(M, side, '🤨', `Ein sehr kleinlicher Pfiff gegen ${pn(d.p)}, das war eigentlich ein sauberer Zweikampf.`);
  else if (k === 'redMiss') varNote(M, side, '😳', `Nur Gelb? Das war eigentlich eine glatte Rote Karte für ${pn(d.p)}!`, true);
  else if (k === 'redX') varNote(M, side, '🤨', `Rot für ${pn(d.p)} – eine sehr harte Entscheidung.`, true);
  else if (k === 'goalIrr') varNote(M, side, '😳', `Das Tor zählt – doch die Wiederholung zeigt: ${d.why === 'off' ? 'In der Entstehung war es Abseits!' : 'Vorher hätte es Foul geben müssen!'}`, true);
  if (varable && M.var && !S.var) S.varCand = { k: { penMiss: 'pen', penX: 'penX', redMiss: 'red', redX: 'redX', goal: 'goal' }[k] || k, side, t: M.clock, d: d || {}, e };
}
// Positionen: Schiedsrichter läuft diagonal hinter dem Spiel, die Linienrichter auf Höhe des vorletzten Verteidigers
function refMove(M) {
  const S = M.S; const b = S.b; if (!S.ref) S.ref = { x: 24, y: 46, vx: 0, vy: 0 };
  const R = S.ref; const dir = S.pos === 0 ? 1 : -1;
  // Spiel lesen: dorthin, wo der Ball gleich ist (Landepunkt eines Passes, Laufrichtung des Ballführenden), und zwar auf der Diagonalen
  let px = b.x, py = b.y;
  if (b.st === 'air' && b.x1 != null) { px = b.x + (b.x1 - b.x) * 0.7; py = b.y + (b.y1 - b.y) * 0.7; }
  else if (b.st === 'car' && S.car) { px = b.x + (S.car.vx || 0) * 1.2; py = b.y + (S.car.vy || 0) * 1.2; }
  else if (b.st === 'loose') { px = b.x + (b.vx || 0) * 0.8; py = b.y + (b.vy || 0) * 0.8; }
  // Diagonale: immer im linken Halbraum des Angriffs, der Assistent steht rechts. Im Aufbau läuft er dem Ball voraus in die Hälfte, in die es gleich geht; vor dem Strafraum bleibt er dahinter
  const [pu, pv] = toT(S.pos === 1 ? 1 : 0, px, py), vor = pv < 35 ? 17 : pv < 60 ? 17 - (pv - 35) * 0.52 : Math.max(-11, 4 - (pv - 60) * 0.6), [tx0, ty0] = frT(S.pos === 1 ? 1 : 0, clamp(22 + (pu - 34) * 0.33, 9, 36), clamp(pv + vor, 18, 88));
  let tx = tx0, ty = ty0; { const dd = Math.hypot(tx - px, ty - py); if (dd < 11) { const k = 11 / (dd || 1); tx = clamp(px + (tx - px) * k, 4, 64); ty = clamp(py + (ty - py) * k, 4, PLEN - 4); } } /* nie mitten im Spiel: mindestens elf Meter Abstand, seitlich versetzt auf der Diagonalen */
  if (b.st === 'car' && S.car) { const c = S.car, T = M.T[c._side != null ? c._side : S.pos]; if (T) for (const m of onS(T)) { if (m === c) continue; const mx = m.x - c.x, my = m.y - c.y, md = Math.hypot(mx, my); if (md > 20 || md < 3) continue; const rx = tx - c.x, ry = ty - c.y, rd = Math.hypot(rx, ry); if (rd > md || rd < 1) continue; const cs = (mx * rx + my * ry) / (md * rd); if (cs > 0.966) { const nx = -my / md, ny = mx / md, sd = nx * rx + ny * ry >= 0 ? 1 : -1; tx += nx * sd * 2.8; ty += ny * sd * 2.8; } } } /* Passweg frei halten: steht der Schiri in der Linie zu einem Anspielpartner (15°-Kegel), weicht er quer aus */
  for (const T of M.T) for (const m of onS(T)) { const d = Math.hypot(m.x - tx, m.y - ty); if (d < 3) { tx += (tx - m.x) / (d || 1) * (3 - d); ty += (ty - m.y) / (d || 1) * (3 - d); } }
  if (b.st === 'dead' && S.rs && S.rs.kind === 'pen') { const [X, Y] = frT(S.rs.side, 50, 92); tx = X; ty = Y; }
  if (b.st === 'dead' && S.rs && S.rs.kind === 'gk') { const [X, Y] = frT(S.rs.side, 25, 47); tx = X; ty = Y; } /* Abstoß: der Schiri wartet links kurz vor der Mittellinie, dort, wo der Ball hinkommt */
  if (b.st === 'dead' && S.rs && S.rs.kind === 'corner') { const [bu] = toT(S.rs.side, b.x, b.y); const [X, Y] = frT(S.rs.side, bu < 34 ? 52 : 16, 86); tx = X; ty = Y; } /* Ecke: an der Strafraumkante auf der anderen Seite, Blick in den Strafraum */
  if (S.cardTo && M.clock < S.cardTo.until) { tx = S.cardTo.x + 1.4; ty = S.cardTo.y + 0.8; }
  const ex = tx - R.x, ey = ty - R.y, d = Math.hypot(ex, ey); const calm = b.st === 'dead' && !(S.cardTo && M.clock < S.cardTo.until), vmax = calm ? (d > 5 ? 3.2 : 1.6) : S.cardTo && M.clock < S.cardTo.until ? (d > 5 ? 5.2 : 2) : d > 15 ? 7 : d > 5 ? 4.5 : 2; /* Freistoß: in Ruhe hingehen; Karte: zügig zum Spieler, aber kein Sprint */
  const want = Math.min(vmax, d * 1.2); const dvx = d > 0.05 ? ex / d * want : 0, dvy = d > 0.05 ? ey / d * want : 0;
  let ax = dvx - R.vx, ay = dvy - R.vy; const al = Math.hypot(ax, ay), am = 3.5 * SDT; if (al > am) { ax *= am / al; ay *= am / al; }
  R.vx += ax; R.vy += ay; R.x += R.vx * SDT; R.y += R.vy * SDT;
  const sec = (side) => { let a = -1, c = -1; for (const o of onS(M.T[side])) { const [, v] = toT(1 - side, o.x, o.y); if (v > a) { c = a; a = v; } else if (v > c) c = v; } return c; };
  const l0 = sec(0), l1 = sec(1); // vorletzter Verteidiger (Sicht des jeweiligen Angreifers)
  const y1 = clamp(Math.min(PLEN - l0, b.y), 0, 52.5), y2 = clamp(Math.max(l1, b.y), 52.5, PLEN);
  S.ar = [S.ar ? S.ar[0] + clamp(y1 - S.ar[0], -1.4, 1.4) : y1, S.ar ? S.ar[1] + clamp(y2 - S.ar[1], -1.4, 1.4) : y2];
}
function varNote(M, side, ic, txt, big) { ev(M, 'note', side, { ic, txt, big: !!big }); }
function varStep(M) {
  const S = M.S; const b = S.b;
  if (S.var) { if (M.clock >= S.var.until) varEnd(M); return; }
  const c = S.varCand; if (!c || !M.var) return;
  if (M.clock - c.t > 30) { S.varCand = null; return; }
  if (b.st === 'shot' || b.st === 'air') return;
  if (b.st !== 'dead' && M.clock - c.t < 2.5) return;
  S.varCand = null;
  const dur = 45 + rnd() * 80; S.var = { c, until: M.clock + dur, t0: M.clock };
  if (b.st !== 'dead') deadBall(M, S.pos, b.x, b.y, 'fk', 999, null, '📺 VAR-Check');
  else S.call = '📺 VAR-Check';
  if (M.half === 1) M.st1 = Math.min(M.st1 + dur, 600); else M.st2 = Math.min(M.st2 + dur, 720);
  const what = { goal: 'das Tor', pen: 'eine mögliche Elfmeterszene', penX: 'den Elfmeterpfiff', red: 'ein mögliches Rot-Vergehen', redX: 'die Rote Karte' }[c.k] || 'eine Szene';
  varNote(M, c.side, '📺', `Der Videoassistent meldet sich, Schiedsrichter ${M.refN} hält die Hand ans Ohr. Geprüft wird ${what}.`, true);
  const dd = c.d || {}; if (dd.why === 'off' && dd.ov != null) M.ev[M.ev.length - 1].vo = { c: dd.oc, h: dd.oh, ov: dd.ov, av: dd.av, side: c.side, p: dd.ap }; /* für die 3D-Abseitslinie */
}
function varEnd(M) {
  const S = M.S; const V = S.var; S.var = null; const c = V.c; const d = c.d || {};
  const ok = rnd() < 0.9; // klare Fehlentscheidung wird meist korrigiert
  const Tn = side => G.clubs[side === 0 ? M.h : M.a].short;
  if (!ok) { varNote(M, c.side, '📺', `Nach Ansicht der Bilder bleibt es bei der Entscheidung auf dem Platz.`); if (S.rs && S.rs.kind === 'fk' && S.dead > M.clock + 900) S.dead = M.clock + 3; if (S.call === '📺 VAR-Check') S.call = null; return; }
  c.e.fixed = 1;
  if (c.k === 'goal') {
    const side = c.side; M.sc[side] = Math.max(0, M.sc[side] - 1);
    const ge = d.ge; if (ge) { ge.dis = 1; const sh = M.T[side].pl.find(m => m.id === ge.p); if (sh) sh.s.g = Math.max(0, sh.s.g - 1); const as = ge.as && M.T[side].pl.find(m => m.id === ge.as); if (as) as.s.a = Math.max(0, as.s.a - 1); }
    ev(M, 'nogoal', side, { why: d.why });
    varNote(M, side, '❌', `KEIN TOR! Nach Videobeweis wird der Treffer von ${Tn(side)} aberkannt – ${d.why === 'off' ? 'in der Entstehung stand ein Spieler im Abseits' : 'vorher gab es ein Foul'}.`, true);
    S.celeb = null; S.outV = null; const [X, Y] = d.x != null ? [d.x, d.y] : frT(1 - side, 34, 20); deadBall(M, 1 - side, X, Y, 'fk', 6); return;
  }
  if (c.k === 'pen') { const side = c.side; const tk = takerFor(M, side, 'pen'); varNote(M, side, '📺', `Nach Ansicht der Bilder: ELFMETER für ${Tn(side)}! Der Schiedsrichter nimmt seine Entscheidung zurück und zeigt auf den Punkt.`, true); ev(M, 'pen', side, { p: tk.id, v: d.v, var: 1 }); const [X, Y] = frT(side, 34, 94); deadBall(M, side, X, Y, 'pen', 25); return; }
  if (c.k === 'penX') { const side = c.side; varNote(M, side, '📺', `Elfmeter zurückgenommen! Die Bilder zeigen keinen Kontakt – Glück für ${Tn(side)}.`, true); const [X, Y] = d.x != null ? [d.x, d.y] : frT(side, 34, 12); deadBall(M, side, X, Y, 'fk', 6, null, '🤝 Schiedsrichterball ' + Tn(side)); return; }
  const T = M.T[c.side]; const m = T.pl.find(q => q.id === d.p);
  if (c.k === 'red' && m && m.on) { if (d.yel && m.yel > 0) { m.yel--; const ye = M.ev.slice().reverse().find(e => e.t === 'yel' && e.p === m.id); if (ye) ye.dis = 1; } varNote(M, c.side, '📺', `Nach Videobeweis: Die Gelbe Karte wird in ROT umgewandelt!`, true); { const y0 = M.ev.slice().reverse().find(e => e.p === m.id && e.v && (e.t === 'yel' || e.t === 'foul')); card(M, T, m, 'red', { var: 1, v: d.v || (y0 && y0.v) }); } }
  else if (c.k === 'redX' && m && m.red) { const re = M.ev.slice().reverse().find(e => e.t === 'red' && e.p === m.id); if (re) re.dis = 1; m.red = false; m.on = true; m.to = null; m.p.sus = 0; m.sc += 1.2; varNote(M, c.side, '📺', `Rote Karte zurückgenommen! Nach Ansicht der Bilder bleibt es bei Gelb für ${m.p.ln}.`, true); m.yel++; }
  if (S.rs && S.dead > M.clock + 900) S.dead = M.clock + 3;
  if (S.call === '📺 VAR-Check') S.call = null;
}
function refGoal(M, side, sh, b) {
  const S = M.S; const E = S.err; const ge = M.ev.slice().reverse().find(e => e.t === 'goal' && e.side === side);
  if (E && E.side === side && E.pos === S.posAt && M.clock - E.t < 35) {
    if (ge) ge.irr = 1;
    refErr(M, 'goal', side, { ge, why: E.k, x: null, y: null, oc: E.t, oh: E.h, ov: E.ov, av: E.av, ap: E.ap }, true);
    if (!M.var) { const last = M.refE.pop(); refErr(M, 'goalIrr', side, { why: E.k }); }
  }
  S.err = null;
}
// Halbzeit- und Schlusspfiff nie in einer Situation, die gleich gefährlich werden kann (Elfmeter wird immer noch ausgeführt)
function simDanger(M) {
  const S = M.S; if (!S) return false; const b = S.b; const over = M.clock - halfEnd(M);
  if (S.rs && S.rs.kind === 'pen') return over < 240;
  if (S.var) return true;
  if (over > 70) return false;
  if (b.st === 'air' || b.st === 'shot') return true;
  if (S.rs && (S.rs.kind === 'fkd' || S.rs.kind === 'corner')) return true;
  if (S.rs && S.rs.kind === 'fk' && toT(S.rs.side, b.x, b.y)[1] > 62) return true;
  if (S.counter > M.clock) return true;
  if (b.st !== 'dead' && toT(S.pos, b.x, b.y)[1] > 66) return true;
  return false;
}
/* Körper sind keine Geister: zwei Spieler laufen nicht durcheinander hindurch, sie drücken sich Schulter an Schulter zur Seite. Der Stärkere gibt weniger nach */
function koerper(M) {
  const L = onS(M.T[0]).concat(onS(M.T[1])), ruht = M.S.b.st === 'dead', tk = ruht && M.S.rs ? M.S.rs.taker : null, R = ruht ? 0.58 : TUNE('KOLR', 0.62), c = M.clock;
  for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) {
    const a = L[i], q = L[j], dx = a.x - q.x, dy = a.y - q.y; if (dx > R || dx < -R || dy > R || dy < -R || a.down > c || q.down > c) continue; const d = Math.hypot(dx, dy); if (d >= R || d < 1e-3) continue;
    const ka = attr(a, 'bal') + attr(a, 'zwk'), kq = attr(q, 'bal') + attr(q, 'zwk'), w = a === tk ? 0 : q === tk ? 1 : kq / (ka + kq), h = (R - d) / d * (ruht ? 0.5 : 1); a.x += dx * h * w; a.y += dy * h * w; q.x -= dx * h * (1 - w); q.y -= dy * h * (1 - w);
    const vn = ((a.vx - q.vx) * dx + (a.vy - q.vy) * dy) / d; if (vn < 0) { const e = vn / d * 0.8; a.vx -= dx * e * w; a.vy -= dy * e * w; q.vx += dx * e * (1 - w); q.vy += dy * e * (1 - w); }
  }
}
/* Ball abschirmen: ist ein Gegner auf Tuchfühlung, führt man den Ball am gegnerfernen Fuß */
function abschirmen(M, m, fx, fy) {
  let o = null, e = 1.9; for (const q of onS(M.T[1 - m._side])) { const d = Math.hypot(q.x - m.x, q.y - m.y); if (d < e) { e = d; o = q; } } if (!o) { m._abs = (m._abs || 0) * 0.6; } else {
    const dx = fx - m.x, dy = fy - m.y, l = Math.hypot(dx, dy) || 1, s = ((o.x - m.x) * -dy + (o.y - m.y) * dx) / l; const z = (Math.abs(s) < 0.15 && m._abs ? Math.sign(m._abs) : s > 0 ? -1 : 1) * clamp((1.9 - e) / 0.9, 0, 1) * (0.35 + attr(m, 'dri') / 250); m._abs = (m._abs || 0) * 0.45 + z * 0.55; }
  if (Math.abs(m._abs) < 0.02) return [fx, fy]; const c = Math.cos(m._abs), k = Math.sin(m._abs), dx = fx - m.x, dy = fy - m.y; return [m.x + dx * c - dy * k, m.y + dx * k + dy * c];
}
function simStep(M) { BPR = rasenVon(M);
  const S = M.S; S.k++;
  for (const T of M.T) T._on = null;
  aiSubs(M); aiCoach(M); shoutStep(M);
  if (S.tacF && M.clock >= S.tacF.t) { // Gegenpressing „alles rein“: taktisches Foul gegen den Konter
    const tf = S.tacF; S.tacF = null; const car = S.car;
    if (car && car._side === tf.side && S.b.st === 'car') { const D = M.T[1 - tf.side]; let o = null, od = 2.8; for (const q of onS(D)) { if (q.pos === 'TW') continue; const e = dist(q, car); if (e < od) { od = e; o = q; } } if (o && !inOwnBox(o) && rnd() < 0.45 * (0.6 + D.ins.hart / 120)) simFoul(M, car, o, false); }
  }
  { const p0 = M.st.poss[0], p1 = M.st.poss[1]; tick(M, SDT); const st = M.S.b.st; if (st === 'dead' || st === 'loose' || (st === 'air' && !M.S.b.to)) { M.st.poss[0] = p0; M.st.poss[1] = p1; } } // Ballbesitz nur bei Ball im Spiel und kontrolliert
  for (const T of M.T) T._on = onL(T);
  // neue Spieler (Einwechslungen) an die Seitenlinie setzen
  for (const T of M.T) for (const m of T.pl) if (m.on && m.x == null) simPlace(M, T, m, T.side === 0 ? -1 : PW + 1, 52.5);
  const b = S.b;
  M.by = toT(S.pos, b.x, b.y)[1] / 1.05;
  if (S.k % 2 === 1 || b.st === 'dead') simTargets(M);
  if (b.st === 'car' && S.k % 2 === 0) startRuns(M);
  simAgents(M);
  if (TUNE('KOL', 1)) koerper(M);
  if (M.an === undefined) M.an = M.T.some(T => T.user) ? { p: {}, pass: {} } : null;
  if (M.an && S.k % 2 === 0) anStep(M);
  // Ballführender
  const car = S.car;
  if (b.st === 'car' && car) {
    { const prN = nearestOpp(M, car._side, car.x, car.y); if (prN < 2.6 && !(S.inHand && car.pos === 'TW')) { if (S.prC !== car) { S.prC = car; S.prT0 = M.clock; } const prT = M.clock - S.prT0, lim = TUNE('PRL', 0.9) + (attr(car, 'bal') + attr(car, 'dri') - 120) / 260 + (car.pos === 'TW' ? -0.2 : 0); if (prT > lim && S.nextDec > M.clock + 0.15 && !(S.dribUntil > M.clock && attr(car, 'dri') >= 78)) S.nextDec = M.clock; } else S.prC = null; } /* bedrängt: lange halten geht nicht – der Ball muss weg (außer ein echter Dribbler setzt sich durch) */
    if (TUNE('ERL', 1) && !S.inHand && car.pos !== 'TW' && S.nextDec - M.clock > 0.3) { const od = nearestOpp(M, car._side, car.x, car.y); if (od < 3.5 && S.erl !== car.id) { S.erl = car.id; const I0 = M.T[car._side].ins; if (rnd() < 0.55 + (I0.geduld - 50) / 200 + (attr(car, 'ant') - 60) / 200) S.nextDec = M.clock + 0.3; } else if (od > 4.5 && S.erl === car.id) S.erl = 0; } /* Presser kommt auf 3,5 m: früh abspielen statt auf den Kontakt warten */
    if (M.clock >= S.nextDec && !(b.vg && Math.hypot(b.x - car.x, b.y - car.y) > 1.1)) { decide(M); if (S.b.st === 'car' && S.car === car && S.nextDec <= M.clock) S.nextDec = M.clock + (0.5 + rnd() * 0.5) * decK(M, car); }
    else if (S.b.st === 'car' && nearestOpp(M, car._side, car.x, car.y) < 2.2 && S.nextDec - M.clock > 0.3) S.nextDec = M.clock + 0.2; // unter Druck schneller entscheiden
    else if (S.b.st === 'car' && toT(car._side, car.x, car.y)[1] > 84 && Math.abs(toT(car._side, car.x, car.y)[0] - 34) < 20 && S.nextDec - M.clock > 0.25) S.nextDec = M.clock + 0.2; // vor dem Tor nicht trödeln
    if (S.car === car && S.b.st === 'car') { if (!(S.dribUntil > M.clock)) { car.urg = 0; if (TUNE('TRB', 1) && car.pos !== 'TW' && !(S.auf && S.auf.m === car && M.clock < S.auf.t)) treiben(M, car); } }
  }
  const gz = gapZone(M);
  if (b.st === 'car') { if (S.car && b.vg) vorlageJagd(M); } else b.vg = 0;
  for (const T of M.T) for (const m of T.pl) if (m.on) { m._cb = S.car === m && b.st === 'car' ? b.vg ? 3 : (S.counter > M.clock && T.ins.gew === 'konter' ? 2 : 1) : 0; if (m._cb && TUNE('KST', 1) && m.pos !== 'TW') { const w = blockV(M, m); if (w) m._vc = m._vc ? Math.min(m._vc, w) : w; } if (m._cb && S.auf && S.auf.m === m && M.clock < S.auf.t) { const vz = m._side === 0 ? m.ty - m.y : m.y - m.ty; if (vz > 0.3) m._vc = Math.min(m._vc || 9, 1.5); } m._bt = TUNE('KST', 1) && m.beat > M.clock && S.car && S.car._side !== m._side; if (m.down > M.clock) { m.vx = m.vy = 0; } else { m._gx = gz ? m.tx : null; m._gy = gz ? m.ty : null; const hold = gz && gapTarget(M, m, gz), ox = m.x, oy = m.y; steer(m, SDT); if (hold) gapHold(m, gz, ox, oy); } }
  refMove(M); varStep(M); tickWin(M);
  if (b.st === 'dead') {
    if (!S.var && S.rs && S.rs.kind !== 'pen') subFlush(M);
    if (S.celeb && M.clock >= S.celeb.until && S.call && S.call.startsWith('⚽')) S.call = '⚪ Anstoß ' + G.clubs[S.pos === 0 ? M.h : M.a].short;
    if (S.rs && S.rs.kind === 'ko' && (!S.celeb || M.clock >= S.celeb.until) && M.clock > S.dead - TUNE('JUB', 28) && koReady(M) && !koBallPend(M)) S.dead = Math.min(S.dead, M.clock);
    if (!S.var && S.rs && M.clock < S.dead && !(S.rs.gsl != null && M.clock < S.rs.gsl + Math.max(3.4, S.rs.bahn ? S.rs.bahn.T + 2.2 : 0)) && quickRestart(M)) S.dead = M.clock; if (!S.var && S.rs && M.clock >= S.dead) doRestart(M); }
  else { simTackles(M); simBall(M); }
  if (M.live) simFrame(M); else if (b.st === 'dead' && S.rs && HOLDK[S.rs.kind]) deadPos(M); /* Ballbesitz bei Einwurf und Ecke auch ohne Übertragung mitführen – sonst liefe das Spiel dort anders */
}
// Wie kommt der Ball zur Ausführung? Nah dran: der Schütze holt ihn selbst. Weit weg oder hinter der Bande: ein neuer Ball vom Balljungen.
// Springt der alte Ball zurück aufs Feld, spielt ihn ein Spieler schnell ins Aus. Liegt er nach Abseits/Foul woanders im Feld, wird er zurückgespielt.
/* Ball im Aus: eine einzige Flugbahn, einmal ausgerechnet. Er rollt mit Reibung aus, prallt höchstens an der Bande ab und bleibt draußen liegen; ins Feld zurück kommt er nie von selbst (Jascha, 30.12.) */
let BANQ = [6.8, 8.8]; /* so weit stehen die Banden neben und hinter dem Feld (am PC näher) */
const AUSB = new WeakMap();
/* Womit der Ball außerhalb zusammenstoßen kann (Jascha, 1.1.27: alles im Stadion bedenken). [quer, längs, Radius, Höhe, Rückprall, Reibung] je Tor und Ecke: Pfosten aus Alu hart, freie Netzstangen etwas weicher, Eckfahnen biegen sich weg */
const AUSH = (() => { const L = []; for (const e of [0, 1]) { const y = v => e ? PLEN - v : v; for (const s of [-1, 1]) { L.push([34 + s * 3.72, y(0), 0.06, 2.5, 0.62, 0.9], [34 + s * 4.18, y(-2.74), 0.03, 2.8, 0.5, 0.85], [34 + s * 34, y(0), 0.025, 1.5, 0.12, 0.7]); } } return L; })();
function ausPrall(xa, ya, za, q) { let t0 = 2, H = null; const r0 = 0.11, dx = q[0] - xa, dy = q[1] - ya, A = dx * dx + dy * dy; if (A < 1e-8) return; for (const h of AUSH) { const fx = xa - h[0], fy = ya - h[1], R = r0 + h[2], C = fx * fx + fy * fy - R * R, Bq = fx * dx + fy * dy; if (C < 0 || Bq >= 0) continue; const D = Bq * Bq - A * C; if (D < 0) continue; const t = (-Bq - Math.sqrt(D)) / A; if (t < 0 || t > 1 || t >= t0 || za + (q[2] - za) * t > h[3]) continue; t0 = t; H = h; }
  if (!H) return; const x = xa + dx * t0, y = ya + dy * t0, nx = (x - H[0]) / (r0 + H[2]), ny = (y - H[1]) / (r0 + H[2]), vn = q[3] * nx + q[4] * ny; if (vn >= 0) return; const tx = q[3] - vn * nx, ty = q[4] - vn * ny; q[0] = x + nx * 0.005; q[1] = y + ny * 0.005; q[3] = tx * H[5] - vn * H[4] * nx; q[4] = ty * H[5] - vn * H[4] * ny; return 1; }
function ausB(o) { let B = AUSB.get(o); if (B) return B; B = []; let x = o.x, y = o.y, z = o.z || 0, vx = o.vx || 0, vy = o.vy || 0, vz = o.vz || 0; const h = 0.05, off = () => Math.max(-x, x - PW, -y, y - PLEN), quer = Math.max(-x, x - PW) >= Math.max(-y, y - PLEN), s = quer ? (x < 34 ? -1 : 1) : (y < 52 ? -1 : 1);
  if (quer) { if (vx * s < 1.4) vx = 1.4 * s; } else if (vy * s < 1.4) vy = 1.4 * s; B.push([x, y, z]);
  const netz = (X, Y, Z) => Math.abs(X - 34) < 3.75 && (Y < 0 ? Y > -2.1 : Y > PLEN && Y < PLEN + 2.1) && Z < 2.4;
  let drall = z > 0.1 || vz > 0.4 ? [0, 0, 0] : [-vy / 0.11, vx / 0.11, 0]; for (let i = 0; i < 220; i++) { const xa = x, ya = y, p2 = BP2(); if (p2) { const q = [x, y, z, vx, vy, vz, drall[0], drall[1], drall[2]]; for (let j = 0; j < 5; j++) bpSchritt(q, h / 5, BPR); [x, y, z, vx, vy, vz] = q; drall = [q[6], q[7], q[8]]; } else { x += vx * h; y += vy * h; } { const q = [x, y, z, vx, vy]; if (ausPrall(xa, ya, B[B.length - 1][2], q)) { [x, y, , vx, vy] = q; drall = [0, 0, 0]; B.pr = (B.pr || 0) + 1; } } if (netz(x, y, z) && !netz(xa, ya, z)) { x = xa; y = ya; if (Math.abs(xa - 34) >= 3.75) vx *= -0.12; else vy *= -0.12; vx *= 0.6; vy *= 0.6; } /* das Tornetz hält ihn von außen auf */ if (!p2) { vz -= 9.81 * h; z += vz * h; if (z < 0) { z = 0; if (vz < -1.2) { vz *= -0.5; vx *= 0.8; vy *= 0.8; } else vz = 0; } const v = Math.hypot(vx, vy); if (z < 0.02) { const k = v > 0.12 ? Math.max(0, 1 - 1.7 * h / Math.max(0.3, v) - 0.3 * h) : 0; vx *= k; vy *= k; } }
    for (const q of [0, 1]) { const w = q ? y : x, L = q ? PLEN : PW, g = BANQ[q], o1 = Math.max(-w, w - L), sg = w < L / 2 ? -1 : 1; if (B.ueb || o1 < g) continue; if (z > 1) { B.ueb = 1; continue; } if (q) { y = sg < 0 ? -g : L + g; vy = -sg * Math.min(2.2, Math.abs(vy) * 0.3); vx *= 0.7; } else { x = sg < 0 ? -g : L + g; vx = -sg * Math.min(2.2, Math.abs(vx) * 0.3); vy *= 0.7; } }
    if (off() < 0.7 && (quer ? vx : vy) * s < 0) vx = vy = 0; x = clamp(x, -15, PW + 15); y = clamp(y, -15, PLEN + 15); B.push([x, y, z]); if (z < 0.02 && vz === 0 && Math.hypot(vx, vy) < 0.05) break; }
  AUSB.set(o, B); return B; }
function ausBahn(o, dt) { const B = ausB(o), u = clamp(dt / 0.05, 0, B.length - 1), i = Math.min(B.length - 2, Math.floor(u)); if (i < 0) return B[0]; const k = u - i, a = B[i], b = B[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
const ausT = o => (ausB(o).length - 1) * 0.05; /* so lange rollt er */
/* außen um das Tornetz herum, nie hindurch */
function umTor(side, m, X, Y) { const [mu, mv] = toT(side, m.x, m.y), [tu, tv] = toT(side, X, Y), a = mu - 34, z = tu - 34, bx = q => Math.abs(q) < 4.7; if (tv < -0.2 && bx(z)) { const s = (Math.abs(a) > 1 ? a : z) < 0 ? -1 : 1; if (mv > -0.1 && bx(a)) return frT(side, 34 + s * 5.2, 0.5); if (mv > -2.8) return frT(side, 34 + s * 5.2, -3.1); return null; } if (mv < 0.1 && bx(a) && tv > -0.2) { const s = a < 0 ? -1 : 1; return mv < -2.5 ? frT(side, 34 + s * 5.3, -3.1) : null; } if (mv < 0.3 && tv > 0 && Math.abs(a) < 6 && Math.sign(z) !== Math.sign(a)) return frT(side, 34 + Math.sign(a) * 5.3, 0.6); return null; }
function outRest(o) { if (o.mode !== 'far') { const B = ausB(o), e = B[B.length - 1]; return [e[0], e[1]]; } const run = 1.1, ex = clamp(o.x + o.vx * run * (1 - run / 2.4), -7, PW + 7), ey = clamp(o.y + o.vy * run * (1 - run / 2.4), -7, PLEN + 7); return o.mode === 'bande' || o.mode === 'far' ? [clamp(ex, 1.2, PW - 1.2), clamp(ey, 1.2, PLEN - 1.2)] : [ex, ey]; }
function outPlan(M, kind, o) { const S = M.S, b = S.b, [ex, ey] = outRest(o); o.E = [ex, ey]; const d = Math.hypot(ex - b.x, ey - b.y);
  const k2 = () => { let best = null, bd = 30; for (const T of M.T) for (const m of onS(T)) { if (m === S.rs.taker || m.pos === 'TW') continue; const q = Math.hypot(m.x - ex, m.y - ey); if (q < bd) { bd = q; best = m; } } if (best) o.k2 = best.id; };
  if (o.mode === 'far') { if (kind === 'fk' || kind === 'fkd') { if (d <= 25) { o.f = 'pass'; return; } o.f = 'boy'; k2(); return; } if (kind !== 'gk') o.f = 'boy'; k2(); return; } /* Standard, aber der Ball liegt noch im Feld: der wird ins Aus gespielt, der Schütze bekommt einen neuen */
  if (kind === 'gk') { const [gu, gv] = toT(S.rs.side, ex, ey); if (!ausB(o).ueb && Math.abs(gu - 34) < 15 && gv > -BANQ[1] - 0.1 && gv < 0.5) o.f = 'fetch'; return; } /* liegt er neben oder hinter dem Tor: der Torwart holt ihn selbst und hebt ihn auf (Jascha, 30.12. 23:21) */
  const offL = Math.max(-ex, ex - PW, -ey, ey - PLEN, 0); /* wie weit hinter der Linie liegt er? */
  if ((kind === 'corner' || kind === 'ti') && d <= 9 && !ausB(o).ueb && offL <= BANQ[ex < 0 || ex > PW ? 0 : 1] + 0.1) { o.f = 'fetch'; return; } /* liegt er in der Nähe vor der Bande: selbst hingehen, bücken, aufheben */
  o.f = 'boy';
  if (o.mode === 'bande') k2(); }
const koBallPend = M => { const o = M.S.outV; return !!(o && o.mode === 'goal' && M.S.b.st === 'dead' && !o.pl && !(o.kt && M.clock > o.kt + 25) && !(o.late && M.clock > o.late + 4)); }; /* Anstoß erst, wenn der Ball am Mittelpunkt liegt */
function deadIdle(M) { const S = M.S, b = S.b; if (b.st !== 'dead' || !S.rs || S.var) return false; if (M.clock - S.rs.t0 < 3 || S.dead - M.clock < 4) return false; if (S.celeb && M.clock < S.celeb.until) return false;
  const o = S.outV; if (o) { if (fetchPend(S) || (o.k2 && !(o.k2t && M.clock > o.k2t + 1.3))) return false; if (o.mode === 'goal' && koBallPend(M)) return false; const p = outBallPos(M); if (Math.abs(p[2]) > 0.05 || Math.hypot(p[0] - b.x, p[1] - b.y) > 0.5) return false; }
  const tk = S.rs.taker; if (S.rs.kind !== 'ko' && tk && Math.hypot(tk.x - b.x, tk.y - b.y) > 3) return false; return true; } /* Unterbrechung ohne Geschehen: Ball liegt, Schütze steht dran, alle warten */
const fetchPend = S => !!(S.rs && S.outV && (!S.outV.got && (S.rs.kind === 'gk' || S.outV.f === 'fetch') || S.outV.got && S.outV.f === 'fetch' && HOLDK[S.rs.kind] && (S.rs.held == null || S.rs.held > S.outV.jetzt - 0.35))); /* auch solange er sich nach dem Ball bückt */
const fxT = o => o && o.fb ? o.fb.T : o && o.fx ? clamp(Math.hypot(o.x - o.fx[0], o.y - o.fx[1]) / 21, 0.3, 1.2) : 0; /* so lange rollt ein abgefälschter Ball über die Linie */
function outBall2(M) { const S = M.S, o = S.outV; if (!o || S.b.st !== 'dead' || o.mode === 'goal') return null; const dt = M.clock - o.t - fxT(o);
  if (S.rs && S.rs.kind === 'corner' && S.rs.held != null && M.clock - S.rs.held > 1.2) return null; /* hat der Schütze den neuen Ball, räumt der Balljunge den alten weg: bei der Ecke liegt kein zweiter (Jascha, 2.1.27) */
  if (o.mode !== 'far') return TUNE('BOY', 1) && (o.f === 'boy' || (S.rs && S.rs.kind === 'gk' && o.f !== 'fetch')) && dt >= 1.1 && S.rs ? ausBahn(o, dt) : null; /* der alte Ball rollt aus und bleibt liegen, während der Schütze den neuen bekommt */
  if (!o.k2) return null; if (dt < (o.mode === 'bande' ? 2 : 1.1)) return null; const [x, y] = o.E;
  if (!o.k2t) return [x, y, 0]; const u = M.clock - o.k2t; if (u > 1.3) return null; const dl = [x, PW - x, y, PLEN - y], i = dl.indexOf(Math.min(...dl)), dir = [[-1, 0], [1, 0], [0, -1], [0, 1]][i]; return [x + dir[0] * 14 * u, y + dir[1] * 14 * u, Math.sin(Math.min(1, u / 1.2) * Math.PI) * 2.2]; } /* der zweite Ball wird ins Aus gespielt */
// Darstellung nach einem Aus: Ball rollt raus, Balljunge bringt einen neuen oder er prallt von der Bande zurück
const HOLDK = { ti: 1, corner: 1 };
/* Balljungen: sechs je Seitenlinie und zwei hinter jedem Tor, jeder hält einen Ball (gleiche Plätze in der 3D-Ansicht). Hütchen gibt es nicht mehr (Jascha, 30.12.) */
const BOYY = [10.5, 24.5, 36.5, 68.5, 80.5, 94.5];
let BOYX = 3.7; /* so weit stehen sie neben dem Feld (am PC hinter der Bande) */
function boyPos(b) { const x = b.x < 34 ? -BOYX : PW + BOYX; let y = BOYY[0]; for (const v of BOYY) if (Math.abs(v - b.y) < Math.abs(y - b.y)) y = v; return [x, y]; }
const PICKT = 0.95; /* so lange dauert das Bücken nach dem Ball */
/* Einwurf und Ecke: hat der Schütze den Ball einmal in den Händen, bleibt er dort – bis zum Wurf bzw. bis er ihn an der Eckfahne hinlegt */
// Elfmeter: Ball rollt aus, der Schütze hebt ihn auf, trägt ihn zum Punkt und legt ihn hin
function penRoll(o, c) { const k = (1 - Math.exp(-1.4 * (c - o.t))) / 1.4; return [clamp(o.x + o.vx * k, -3.2, PW + 3.2), clamp(o.y + o.vy * k, -3.4, PLEN + 3.4)]; }
function penPos(M) {
  const S = M.S, b = S.b, rs = S.rs, o = S.penB, tk = rs.taker, c = M.clock; const p = penRoll(o, c); rs.hd = 0;
  if (o.plc != null) { const u = clamp((c - o.plc) / 0.6, 0, 1); return [o.hx + (b.x - o.hx) * u, o.hy + (b.y - o.hy) * u, 0.95 * (1 - u)]; }
  if (o.got != null) { const u = clamp((c - o.got) / 0.6, 0, 1); rs.hd = u >= 1 ? 1 : 0; return [p[0] + (tk.x - p[0]) * u, p[1] + (tk.y - p[1]) * u, 0.95 * u]; }
  return [p[0], p[1], Math.max(0, o.z * (1 - (c - o.t) * 2))];
}
function penHolen(M, m) { // Weg des Schützen; null = Ball liegt, normaler Anlauf
  const S = M.S, b = S.b, o = S.penB, c = M.clock; if (!o) return null;
  if (o.plc != null) return c - o.plc < 1.7 ? [m.x, m.y, 0] : null;
  const muss = (d, r) => { const need = d / 1.9 + r; if (S.dead - c < need) S.dead = c + need; };
  if (o.got == null) { const p = penRoll(o, c); const d = Math.hypot(m.x - p[0], m.y - p[1]); if (c - o.t > 1.5 && d < 0.8) { o.got = c; return [m.x, m.y, 0]; } muss(d + Math.hypot(p[0] - b.x, p[1] - b.y), 8); m._vc = clamp(d / 6, 1.6, 4.5); return [p[0], p[1], 0.4]; }
  if (c - o.got < 0.8) return [m.x, m.y, 0]; const [gx, gy] = frT(S.rs.side, 34, 105), L = Math.hypot(gx - b.x, gy - b.y) || 1, zx = b.x - (gx - b.x) / L * 0.5, zy = b.y - (gy - b.y) / L * 0.5; const d = Math.hypot(m.x - zx, m.y - zy); if (d < 0.55) { o.plc = c; o.hx = m.x; o.hy = m.y; return [m.x, m.y, 0]; } muss(d, 7); m._vc = clamp(d / 5, 1.5, 2.4); return [zx, zy, 0.3];
}
function deadPos(M) { if (M.S.penB && M.S.rs && M.S.rs.kind === 'pen' && M.S.rs.taker && M.S.rs.taker.on) return penPos(M); const S = M.S, b = S.b, rs = S.rs, tk = rs && rs.taker; const base = S.outV ? outBallPos(M) : [b.x, b.y, b.z || 0]; if (rs && rs.kind === 'gk') rs.hd = tk && S.outV && S.outV.got && base[2] > 0.5 ? 1 : 0; /* Abstoß: der Torwart trägt den Ball zum Fünfer */ if (!tk || !tk.on || !HOLDK[rs.kind] || (S.outV && S.outV.mode === 'goal') || !TUNE('HLD', 1)) return base; const c = M.clock, db = Math.hypot(tk.x - b.x, tk.y - b.y);
  if (rs.held == null) { const o = S.outV, dd = Math.hypot(tk.x - base[0], tk.y - base[1]); if (o && o.f === 'fetch' ? o.got && c - o.got > (TUNE('BOY', 1) ? PICKT : 0) : S.dead - c < (rs.kind === 'ti' ? 7 : 13) && (o ? c - o.t > 1.3 + fxT(o) && db < 2.6 : dd < 1.4)) { rs.held = c; const bp = o && o.f === 'boy' && TUNE('BOY', 1) ? boyPos(b) : null; rs.from = bp ? [bp[0], bp[1], 1.3] : base[2] < 0 ? [clamp(b.x < 34 && b.x < 3 ? -3.2 : b.x > PW - 3 ? PW + 3.2 : b.x, -3.2, PW + 3.2), b.y < 3 ? -3.2 : b.y > PLEN - 3 ? PLEN + 3.2 : b.y, 1.1] : base; { const D = Math.hypot(rs.from[0] - tk.x, rs.from[1] - tk.y); rs.hT = bp ? 0.55 + D / 14 : D > 2.2 ? 0.8 : 0.45; if (bp) S.bb = [bp[0], bp[1], c, rs.hT]; else if (o) S.pk = [rs.from[0], rs.from[1], c, tk.id]; }  if (rs.kind === 'ti' && !(M.sc[rs.side] > M.sc[1 - rs.side] && minuteOf(M.half, M.clock) >= 75)) S.dead = Math.min(S.dead, c + 6 + tk.id % 4); /* Ball da: ein paar Sekunden schauen, dann wird geworfen */ } else return base; }
  const u = clamp((c - rs.held) / rs.hT, 0, 1), H = 0.95; const hp = [rs.from[0] + (tk.x - rs.from[0]) * u, rs.from[1] + (tk.y - rs.from[1]) * u, rs.from[2] + (H - rs.from[2]) * u + (rs.hT > 0.5 ? Math.sin(u * Math.PI) * 0.8 : 0)];
  if (rs.kind === 'corner') { if (rs.plc == null && u >= 1 && db < 1.3 && S.dead - c < 6.4) rs.plc = c; if (rs.plc != null) { const k = clamp((c - rs.plc) / 0.4, 0, 1); rs.hd = 0; return [hp[0] + (b.x - hp[0]) * k, hp[1] + (b.y - hp[1]) * k, H * (1 - k)]; } if (S.dead - c < 0.6) { rs.hd = 0; return [b.x, b.y, 0]; } }
  rs.hd = u >= 1 || (S.outV && S.outV.f !== 'boy' && TUNE('BOY', 1)) ? 1 : 0; return hp; }
function gkBoy(S, o) { const [u] = toT(S.rs.side, o.x, o.y); return frT(S.rs.side, u < 34 ? 21 : 47, -BOYX); } /* je zwei Balljungen hinter den Toren */
function outBallPos(M) {
  const S = M.S, b = S.b, o = S.outV; o.jetzt = M.clock; const fT = fxT(o), dt0 = M.clock - o.t, dt = dt0 - fT;
  if (o.mode === 'goal') { // Ball liegt im Netz, bis der Jubel vorbei ist – dann wird er zum Anstoßpunkt gebracht
    const gx = clamp(o.x, 31, 37), gy = o.y < 52 ? -0.9 : PLEN + 0.9;
    const gk = S.rs && onS(M.T[S.rs.side]).find(m => m.pos === 'TW');
    if (o.pl) return [b.x, b.y, 0];
    if (o.hol) { const q = M.T[0].pl.concat(M.T[1].pl).find(x => x.id === o.hol), h = M.clock - o.hg; if (!q || !o.hg) return [gx, gy, 0]; if (o.hl) { const u = clamp((M.clock - o.hl) / 0.6, 0, 1); return [q.x + (b.x - q.x) * u, q.y + (b.y - q.y) * u, 0.95 * (1 - u)]; } return h < 0.45 ? [gx, gy, 0] : h < 0.9 ? [gx + (q.x - gx) * (h - 0.45) / 0.45, gy + (q.y - gy) * (h - 0.45) / 0.45, 0.95 * (h - 0.45) / 0.45] : [q.x, q.y, 0.95]; }
    if (o.got && gk && !o.kt) { const h = M.clock - o.got; return h < 0.45 ? [gx, gy, 0] : h < 0.9 ? [gx + (gk.x - gx) * (h - 0.45) / 0.45, gy + (gk.y - gy) * (h - 0.45) / 0.45, 0.95 * (h - 0.45) / 0.45] : [gk.x, gk.y, 0.95]; } /* aufheben und in den Händen tragen */
    if (o.kt) { const h = M.clock - o.kt, tk = S.rs && S.rs.taker;
      if (h < o.FT) { const k = h / o.FT; return [o.kx + (o.L[0] - o.kx) * k, o.ky + (o.L[1] - o.ky) * k, 0.95 * (1 - k) + 4 * o.H * k * (1 - k)]; } /* Abschlag: echter Bogen */
      if (!o.ct) { const u = clamp((h - o.FT) / KO_ROLL, 0, 1), e = 1 - (1 - u) * (1 - u); const z = u < 0.45 ? Math.abs(Math.sin(u / 0.45 * Math.PI)) * 1.4 * (1 - u / 0.45) : 0; return [o.L[0] + (o.R[0] - o.L[0]) * e, o.L[1] + (o.R[1] - o.L[1]) * e, z]; } /* aufspringen, ausrollen */
      if (tk) { const dx = b.x - tk.x, dy = b.y - tk.y, dl = Math.hypot(dx, dy); const f = Math.min(0.45, dl); return dl > 0.01 ? [tk.x + dx / dl * f, tk.y + dy / dl * f, 0] : [b.x, b.y, 0]; } return [b.x, b.y, 0]; } /* am Fuß zum Anstoßpunkt geführt */
    const C = S.celeb; if (!o.late || (C && M.clock < C.until)) return [gx, gy, 0];
    const t1 = o.late; const k = clamp((M.clock - t1) / 4, 0, 1); return [gx + (b.x - gx) * k, gy + (b.y - gy) * k, Math.sin(k * Math.PI) * 6];
  }
  if (o.fb && dt0 < fT) return bpHochOrt(bpHoch(o.fb, o.fb.zE), Math.max(0, dt0)); if (o.fx && dt0 < fT) { const k = dt0 / fT; return [o.fx[0] + (o.x - o.fx[0]) * k, o.fx[1] + (o.y - o.fx[1]) * k, 0]; } /* abgefälscht: erst über die Linie rollen */
  const sp = Math.hypot(o.vx, o.vy) || 1; const run = Math.min(Math.max(0, dt), 1.1);
  const lim = o.z > 1.5 ? 15 : 7, bahn = o.mode !== 'far' ? ausBahn(o, Math.max(0, dt)) : null; const ex = bahn ? bahn[0] : clamp(o.x + o.vx * run * (1 - run / 2.4), -lim, PW + lim), ey = bahn ? bahn[1] : clamp(o.y + o.vy * run * (1 - run / 2.4), -lim, PLEN + lim);
  if (bahn && (dt < 1.1 || o.f === 'fetch' && !o.got || S.rs && S.rs.kind === 'gk' && !o.got && dt < ausT(o))) return bahn;
  if (dt < 1.1) return [ex, ey, o.z > 0.05 ? Math.max(0, o.z + o.vz * run - 4.905 * run * run) : 0]; /* über das Tor: weiter im Bogen in die Kurve */
  const tk = S.rs && S.rs.taker; const near = tk && Math.hypot(tk.x - b.x, tk.y - b.y) < 6 && !(HOLDK[S.rs.kind] && TUNE('HLD', 1)); /* Einwurf/Ecke: der Balljunge wirft den Ball direkt in die Hände (deadPos) */
  if (o.f === 'pass') { const [x, y] = o.E, t1 = 1.6, T = Math.max(0.6, Math.hypot(x - b.x, y - b.y) / 12); if (dt < t1) return [x, y, 0]; const k = Math.min(1, (dt - t1) / T); return [x + (b.x - x) * k, y + (b.y - y) * k, 0]; } /* zurückgespielt */
  if (o.f === 'fetch' && tk && S.rs.kind !== 'gk') { const [x, y] = o.E, ti = S.rs.kind === 'ti'; if (!o.got) return o.mode === 'bande' && dt < 2 ? [ex + (x - ex) * (dt - 1.1) / 0.9, ey + (y - ey) * (dt - 1.1) / 0.9, 0] : [x, y, 0]; if (TUNE('BOY', 1) && (HOLDK[S.rs.kind] || M.clock - o.got < PICKT)) return [x, y, 0]; return Math.hypot(tk.x - b.x, tk.y - b.y) < 1 ? [b.x, b.y, 0] : [tk.x, tk.y, ti ? 0.9 : 0.15]; } /* der Schütze holt ihn selbst und trägt ihn hin */
  if (S.rs && S.rs.kind === 'gk' && tk) { if (o.got && TUNE('BOY', 1)) { const h = M.clock - o.got; if (o.f === 'fetch' && !(o.snap && h >= PICKT)) { if (h < PICKT) return [o.E[0], o.E[1], 0]; if (!o.pk) { o.pk = 1; const c0 = o.E; S.pk = [c0[0], c0[1], M.clock, tk.id]; o.pc = [c0[0], c0[1], 0]; } if (h < PICKT + 0.45 && o.pc) { const u = (h - PICKT) / 0.45, e = u * u * (3 - 2 * u); return [o.pc[0] + (tk.x - o.pc[0]) * e, o.pc[1] + (tk.y - o.pc[1]) * e, 0.95 * e]; } }
      else if (!o.snap) { const g = gkBoy(S, o), D = Math.hypot(g[0] - tk.x, g[1] - tk.y), T = 0.5 + D / 14; if (!o.pk) { o.pk = 1; S.bb = [g[0], g[1], M.clock, T]; } if (h < T) { const u = h / T; return [g[0] + (tk.x - g[0]) * u, g[1] + (tk.y - g[1]) * u, 1.3 + (0.95 - 1.3) * u + Math.sin(u * Math.PI) * 1.1]; } } } if (o.got && !o.snap && !S.rs.gva && S.rs.gsl != null && S.rs.gpl == null && TUNE('SLB', 1)) { const h = M.clock - S.rs.gsl - 0.2, g = S.rs.gsv, L = Math.hypot(b.x - g[0], b.y - g[1]) || 1, a0 = Math.min(0.75, L * 0.5), nx = (b.x - g[0]) / L, ny = (b.y - g[1]) / L; const W = S.rs.bahn || (S.rs.bahn = schleuderBahn(M, L - a0)); let d, z; if (h < 0) { const u = clamp((h + 0.2) / 0.2, 0, 1); d = a0 * u; z = 0.95 - 0.6 * u; } else { const i = Math.min(W.P.length - 1, h / BP.dt), j = Math.floor(i), p = W.P[j], q = W.P[Math.min(W.P.length - 1, j + 1)]; d = a0 + p[0] + (q[0] - p[0]) * (i - j); z = p[1] + (q[1] - p[1]) * (i - j); } return [g[0] + nx * d, g[1] + ny * d, z]; } if (o.got && S.rs.gsl != null && S.rs.gpl == null) { const h = M.clock - S.rs.gsl - 0.2, u = clamp(h / 1.15, 0, 1), e = 1 - (1 - u) * (1 - u), g = S.rs.gsv, L = Math.hypot(b.x - g[0], b.y - g[1]) || 1, a0 = o.snap ? 0 : Math.min(0.75, L) / L, k = h < 0 ? a0 * clamp((h + 0.2) / 0.2, 0, 1) : a0 + (1 - a0) * e; return [g[0] + (b.x - g[0]) * k, g[1] + (b.y - g[1]) * k, S.rs.gva === 3 ? 0 : S.rs.gva === 2 ? (h < 0 ? 0.95 + 0.7 * (h + 0.2) / 0.2 : u < 0.3 ? 1.65 * (1 - u * u / 0.09) : u < 0.62 ? Math.sin((u - 0.3) / 0.32 * Math.PI) * 0.34 : u < 0.8 ? Math.sin((u - 0.62) / 0.18 * Math.PI) * 0.08 : 0) : h < 0 ? 0.95 - 0.6 * (h + 0.2) / 0.2 : u < 0.22 ? 0.35 * (1 - u / 0.22) : u < 0.45 ? Math.sin((u - 0.22) / 0.23 * Math.PI) * 0.09 : 0]; } /* flach mit beiden Händen und Rückdrall: rutscht, wird schnell langsam und bleibt liegen (Vorbild eFootball, 7:55) */ if (o.got) return S.rs.gpl != null ? [b.x, b.y, 0] : [tk.x, tk.y, 0.9]; if (o.mode === 'bande' && dt >= 1.1) { const ix2 = clamp(ex, 1.5, PW - 1.5), iy2 = clamp(ey, 1, PLEN - 1); return dt < 2 ? [ex + (ix2 - ex) * (dt - 1.1) / 0.9, ey + (iy2 - ey) * (dt - 1.1) / 0.9, 0] : [ix2, iy2, 0]; } return [ex, ey, -1]; }
  const ix = clamp(ex, 1.2, PW - 1.2), iy = clamp(ey, 1.2, PLEN - 1.2);
  if (o.mode === 'bande' && !(o.k2 && dt >= 2)) {
    if (dt < 2) { const k = (dt - 1.1) / 0.9; return [ex + (ix - ex) * k, ey + (iy - ey) * k, 0]; }
    if (!o.p3 && (near || M.clock > S.dead - 0.8)) o.p3 = M.clock;
    if (!o.p3) return [ix, iy, 0];
    const k = Math.min(1, (M.clock - o.p3) / 0.8); return [ix + (b.x - ix) * k, iy + (b.y - iy) * k, Math.sin(k * Math.PI) * 0.8];
  }
  if (o.f === 'boy' && TUNE('BOY', 1)) { const P = boyPos(b), D = Math.hypot(P[0] - b.x, P[1] - b.y), T = 0.6 + D / 15; if (S.rs && HOLDK[S.rs.kind]) return [P[0], P[1], -1]; if (!o.p3 && dt > 1.7 && (near || M.clock > S.dead - T - 1.6)) { o.p3 = M.clock; S.bb = [P[0], P[1], M.clock, T]; } if (!o.p3) return [P[0], P[1], -1]; const k = Math.min(1, (M.clock - o.p3) / T), kz = Math.min(1, k / 0.72), z = k < 0.72 ? 1.3 * (1 - kz) + (0.4 + D * 0.07) * 4 * kz * (1 - kz) : Math.abs(Math.sin((k - 0.72) / 0.28 * Math.PI)) * 0.5 * (1 - (k - 0.72) / 0.28); return [P[0] + (b.x - P[0]) * k, P[1] + (b.y - P[1]) * k, z]; } /* der Balljunge wirft ihn zur Stelle – ein Aufsetzer, dann liegt er da */
  if (!o.p3 && (near || M.clock > S.dead - 0.8)) o.p3 = M.clock;
  if (!o.p3) return [ex, ey, -1];
  const ox = b.x < 2 ? -3 : b.x > PW - 2 ? PW + 3 : b.x, oy = b.y < 2 ? -3 : b.y > PLEN - 2 ? PLEN + 3 : b.y;
  const sx = ox === b.x && oy === b.y ? (b.x < 34 ? -3 : PW + 3) : ox;
  const k = Math.min(1, (M.clock - o.p3) / 0.7); return [sx + (b.x - sx) * k, oy + (b.y - oy) * k, Math.sin(k * Math.PI) * 2];
}
function simFrame(M) {
  const S = M.S; const b = S.b; const pl = [];
  for (const T of M.T) for (const m of T.pl) pl.push(m.on ? m.x : NaN, m.on ? m.y : NaN);
  M.sf.push({ h: M.half, c: M.clock, vl: b.st === 'car' && b.vg ? 1 : 0, tr: S.trk && M.clock - S.trk.t < 0.21 ? S.trk : 0, call: b.st === 'dead' ? S.call : null, gs: b.st === 'dead' && S.rs && S.rs.gsl != null ? S.rs.gsl + 0.2 : 0, gv: S.rs && S.rs.gva || 0, b: b.st === 'dead' && (S.outV || S.rs) ? deadPos(M) : [b.x, b.y, b.z || 0], rt: b.st === 'dead' && S.rs && S.rs.taker ? S.rs.taker.id : 0, hd: b.st === 'dead' && S.rs && S.rs.hd ? 1 : 0, de: b.st === 'dead' && S.rs ? S.dead : 0, rb: b.st === 'dead' && S.rs ? [b.x, b.y] : null, b2: b.st === 'dead' && S.outV ? outBall2(M) : null, t: b.st === 'air' ? [b.x1, b.y1] : null, s: b.st === 'shot' ? [b.x0, b.y0, b.x1, b.y1, b.hz, b.t0, b.T, b.sh ? b.sh.id : 0, b.o && b.o.header ? 1 : 0, b.o && b.o.pen ? 1 : 0, b.zE || 0, b.res || 0, b.bv && b.bv.length ? b.bv : 0, b.lin && b.blk ? b.blk.id : 0, b.due === 'bein' && b.res === 'goal' ? 1 : 0] : null, /* Schussbahn für die 3D-Ansicht: Start, Ziel, Bogenhöhe, Zeit – dort muss nichts mehr erraten werden */ car: b.st === 'car' && S.car ? S.car.id : 0, n: [M.T[0].pl.length, M.T[1].pl.length], p: Float32Array.from(pl), a: M.ana ? M.T.flatMap(T => T.pl.map(m => [m.tk || '', Math.round(m.tx * 10) / 10, Math.round(m.ty * 10) / 10, Math.round(m.fit)])) : null, r: S.ref && S.ar ? [S.ref.x, S.ref.y, S.ar[0], S.ar[1]] : null, wf: S.wfId || 0, gt: b.st === 'air' && b.gt || 0, df: S.dfL && M.clock >= S.dfL.t && M.clock - S.dfL.t < 0.2 - 1e-6 ? S.dfL.p : 0, bb: b.st === 'dead' && S.bb && S.rs && S.bb[2] >= S.rs.t0 ? S.bb : 0, by: b.st === 'dead' && S.outV && S.outV.f === 'boy' ? boyPos(b) : 0, kh: b.st === 'dead' && S.outV && S.outV.mode === 'goal' && !S.outV.pl ? (S.outV.hol && S.outV.hg ? S.outV.hol : S.outV.got && !S.outV.kt && S.rs ? (onS(M.T[S.rs.side]).find(q => q.pos === 'TW') || {}).id || 0 : 0) : 0, pk: b.st === 'dead' && S.pk && S.rs && S.pk[2] >= S.rs.t0 ? S.pk : 0, br: S.brL && M.clock - S.brL.t < 0.2 - 1e-6 && M.clock >= S.brL.t ? [S.brL.p, S.brL.k] : 0, kf: S.hdL && M.clock - S.hdL.t < 0.2 - 1e-6 && M.clock >= S.hdL.t ? [S.hdL.p, S.hdL.o, S.hdL.k] : 0, ih: S.inHand && b.st === 'car' && S.car && S.car.pos === 'TW' ? 1 : 0, tk: S.tkL && M.clock - S.tkL.t < 0.2 + 1e-6 ? [S.tkL.o, S.tkL.v, S.tkL.f] : 0 }); S.wfId = 0;
  if (M.sf.length > 1600) M.sf.splice(0, 400);
}
