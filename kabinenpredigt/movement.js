const TUNE = typeof process !== 'undefined' && process.env ? (k, d) => (process.env[k] != null ? +process.env[k] : d) : (k, d) => d; /* Messschalter nur in Node, im Spiel kostet die Abfrage so keine Zeit */
// Kabinenpredigt – Laufwege: Wo steht jeder Spieler, abhängig von Rolle, Auftrag, Spielphase und Ball?
// Die Spielsimulation und die 2D-Ansicht benutzen dieselben Positionen.
// Koordinaten im Bezugssystem des jeweiligen Teams: x 0–100 (links → rechts), y 0 = eigenes Tor, 100 = gegnerisches Tor.
'use strict';

const sideOf = m => m.g[0] < 42 ? -1 : m.g[0] > 58 ? 1 : 0;
const isDefP = m => m.pos === 'IV' || m.pos === 'LV' || m.pos === 'RV';

// Grundposition im Ballbesitz (mit Breite und Positionsrotation)
function baseB(T, m) {
  let src = m;
  if (T.rot && T.rot.map[m.id]) { const o = T.pl.find(q => q.id === T.rot.map[m.id] && q.on); if (o) src = o; }
  let [x, y] = src.b; x = 50 + (x - 50) * (0.72 + T.ins.width / 180);
  return [x, y];
}
// Abwehrlinie des verteidigenden Teams (eigenes Bezugssystem), abhängig von Einstellung und Ballposition
// Vermessen an echten Positionsdaten: die Kette steht etwa auf halbem Weg zwischen eigenem Tor und Ball (Ball an der Mittellinie → Kette gut 30 m vor dem Tor)
function defLine(T, by) { const k = (T.ins.line - 50) * (by > 30 ? 0.46 : 0.2); /* die Taktik bestimmt die Blockhöhe deutlich: tief stehen heißt wirklich tief */ return clamp(TUNE('DL0', 1) + by * TUNE('DLS', 0.5) + k, clamp(by * 0.75 - 1, 6, 15.5), Math.min(51, 27 + T.ins.line * 0.4)); /* auch der tiefste Block hält die Strafraumgrenze, solange der Ball noch gut 23 m vom Tor weg ist */ /* wie hoch die Kette höchstens steht, bestimmt die Taktik: ein tiefer Block rückt auch dann nicht bis zur Mittellinie, wenn der Gegner hinten herumspielt */ }

// Position eines Spielers im Ballbesitz
function attPos(T, m, bx, by, offY, counter) {
  if (m.pos === 'TW') {
    const r = m.role; let y = m.b[1];
    if (r === 'atw') y = by < 45 ? m.b[1] : Math.min(m.b[1] + 4, 30);
    return [50 + (bx - 50) * 0.08, y];
  }
  let [x, y] = baseB(T, m);
  const sd = sideOf(m), ballSide = bx < 40 ? -1 : bx > 60 ? 1 : 0;
  const ph = by < 38 ? 0 : by < 64 ? 1 : 2; // Aufbau, Mittelfeld, Angriff
  const off = m.duty === 'off' ? 1 : m.duty === 'def' ? -1 : 0;
  // Die ganze Mannschaft schiebt mit dem Ball
  x += (bx - 50) * 0.2;
  y += (by - 50) * (isDefP(m) ? 0.3 : (by > 50 ? TUNE('APUSH', 0.26) : 0.26)) + (counter ? (isDefP(m) ? 4 : 12) : 0);
  switch (m.role) {
    case 'ksh': if (ph === 0) { x = 50; y = Math.min(y, by + 2); } else y += 10; break;
    case 'tsp': case 'reg': if (ph === 0) y = Math.min(y, by + 8); x = 50 + (bx - 50) * 0.3; break;
    case 'lib': if (ph >= 1) y += 8; break;
    case 'auf': if (ph >= 1) y += 14; if (ph === 2) { y = Math.max(y, 74); x = 50 + (x - 50) * 0.6; } break;
    case 'hiv': if (ph >= 1) { y += 8; x += sd * 4; } break;
    case 'iv': case 'kiv': case 'biv': if (ph === 0 && T.pl.some(q => q.on && (q.role === 'ksh' || q.role === 'atw'))) x += (sd || (x < 50 ? -1 : 1)) * 9; break;
    case 'iav': if (ph <= 1) { x = 50 + (x - 50) * 0.55; y += 4; } break;
    case 'fv': case 'kav': if (sd === ballSide && by > 45) { y = Math.max(y, by + 8 + off * 4); x = sd < 0 ? 5 : 95; } break;
    case 'av': if (sd === ballSide && by > 55 && off >= 0) { y = Math.max(y, by - 4 + off * 8); x = sd < 0 ? 8 : 92; } break;
    case 'mez': x = 50 + sd * 17 + (bx - 50) * 0.1; if (ph === 2) y = Math.max(y, 76 + off * 4); break;
    case 'b2b': case 'sev': if (ph === 2) y = Math.max(y, 72 + off * 6); break;
    case 'car': x += sd * 8; break;
    case 'asp': case 'zeh': case 'eng': x = 50 + (bx - 50) * 0.35; if (ph === 2) y = Math.max(y, 70); break;
    case 'tre': x = 50 + (bx - 50) * 0.5; y = Math.max(y, by + 6); break;
    case 'sst': if (ph >= 1) y = Math.max(y, by + 14); break;
    case 'fl': x = sd < 0 ? 5 : sd > 0 ? 95 : x; if (sd === ballSide && by > 50) y = Math.max(y, Math.min(92, by + 12)); break;
    case 'ifl': if (ph === 2) x = 50 + sd * 22; break;
    case 'ist': if (ph === 2) { x = 50 + sd * 13; y = Math.max(y, 86); } else if (ph === 1) x = 50 + sd * 24; break;
    case 'rd': x = 50 + sd * 18; y = Math.max(y, by + 12); break;
    case 'fst': if (ph === 2) { x = 50 + sd * 18; y = Math.max(y, 84); } break;
    case 'dfl': y -= 4; break;
    case 'fsp': if (ph >= 1) x = 50 + sd * 28; break;
    case 'f9': if (ph <= 1) y = Math.min(y, by + 10); else y = Math.max(y, 82); break;
    case 'hsp': if (ph <= 1) y = Math.min(y, by + 16); else y = Math.max(y, 80); break;
    case 'ms': case 'kn': y = Math.max(y, offY - 2); x = 50 + (bx - 50) * 0.25; break;
    case 'zsp': if (ph === 2) { y = Math.max(y, 86); x = 50; } break;
    case 'pst': case 'kst': y = Math.max(y, offY - 5); x = 50 + (bx - 50) * 0.3; break;
  }
  if (isDefP(m) && !counter) y = Math.max(y, Math.min(50, 14 + by * 0.46 + (T.ins.line - 50) * 0.08)); /* die eigene Kette schiebt mit dem Ball nach – echte Teams sind im Ballbesitz nur gut 35 m lang */
  // Abseits: niemand steht hinter der letzten Abwehrlinie
  y = Math.min(y, offY - 0.5);
  return [clamp(x, 3, 97), clamp(y, 3, 97)];
}

// Position eines Spielers gegen den Ball (ohne Pressing und Deckung, die kommen danach)
function defPos(T, m, bx, by, lineY) {
  if (m.pos === 'TW') {
    let y = 3.5 + Math.max(0, lineY - 14) * 0.27; /* der Torwart rückt mit der Kette auf und sichert den Raum dahinter */ y += clamp((by - 30) * 0.08, 0, 5.5);
    return [50 + (bx - 50) * 0.12, clamp(y, 2, 22)];
  }
  let [x, y] = m.g;
  const def = isDefP(m);
  x = 50 + (x - 50) * 0.82 + (bx - 50) * 0.32;
  if (def) y = lineY + (m.pos === 'IV' ? 0 : 2);
  else y += (T.ins.press - 50) * 0.3 + clamp((by - 40) * 0.44, -14, 20);
  if (m.role === 'dfl' || m.role === 'abr' || m.role === 'ksh') y -= 3;
  if (m.role === 'kn' || m.role === 'ms' || m.role === 'tre') y += 4; // vorne bleiben
  if (!def) y = Math.max(y, lineY + 6);
  return [clamp(x, 3, 97), clamp(y, 3, 92)];
}

// Komplette Aufstellung beider Teams für eine Ballposition
// A = ballführendes Team, D = verteidigendes Team; bx/by im Bezugssystem von A
function teamCtx(A, D, bx, by, car, counter) {
  const pA = new Map(), pD = new Map();
  const dbx = 100 - bx, dby = 100 - by;
  const lineY = defLine(D, dby);
  const offY = 100 - lineY; // Abseitslinie im Bezugssystem von A
  const cap = Math.max(offY, by + 1);
  const aL = [], dL = [];
  for (const m of A.pl) if (m.on) { const p = attPos(A, m, bx, by, cap, counter); pA.set(m, p); aL.push(m); }
  // Anspielstationen: die zwei nächsten Mitspieler kommen dem Ballführenden entgegen
  if (car) {
    pA.set(car, [bx, by]);
    let n1 = null, d1 = 1e9, n2 = null, d2 = 1e9;
    for (const m of aL) { if (m === car || m.pos === 'TW') continue; const p = pA.get(m); const d = Math.hypot(p[0] - bx, p[1] - by); if (d < d1) { n2 = n1; d2 = d1; n1 = m; d1 = d; } else if (d < d2) { n2 = m; d2 = d; } }
    [[n1, d1, 0.55, -2], [n2, d2, 0.35, 4]].forEach(([m, d, f, dy]) => { if (m && d > 11) { const [x, y] = pA.get(m); const k = (d - 11) / d * f; pA.set(m, [x + (bx - x) * k, Math.min(y + (by - y) * k + dy, cap)]); } });
  }
  for (const m of D.pl) if (m.on) { pD.set(m, defPos(D, m, dbx, dby, lineY)); dL.push(m); }
  if (A.brain && typeof brainSpace === 'function') brainSpace(A, aL, pA, pD, dL, car, offY);
  // Deckung: Feldspieler übernehmen Gegner in ihrem Raum (zwischen Gegner und eigenem Tor)
  const ax = [], ay = [];
  for (const m of aL) if (m.pos !== 'TW') { const p = pA.get(m); ax.push(100 - p[0]); ay.push(100 - p[1]); }
  for (const m of dL) {
    if (m.pos === 'TW') continue; const p = pD.get(m);
    let bi = -1, bd = 18;
    for (let i = 0; i < ax.length; i++) { const d = Math.abs(ax[i] - p[0]) + Math.abs(ay[i] - p[1]); if (d < bd) { bd = d; bi = i; } }
    if (bi >= 0) { const def = isDefP(m); const k = def ? 0.3 : 0.42; const tx = ax[bi], ty = ay[bi] - 3; const ny = p[1] + (ty - p[1]) * k; pD.set(m, [p[0] + (tx - p[0]) * k, def ? Math.min(ny, lineY + 6) : ny]); }
  }
  // Pressing: die Nächsten laufen den Ballführenden an
  const pressN = D.ins.press >= 70 ? 2 : 1;
  let q1 = null, e1 = 1e9, q2 = null, e2 = 1e9;
  for (const m of dL) { if (m.pos === 'TW') continue; const p = pD.get(m); const d = Math.hypot(p[0] - dbx, p[1] - dby); if (d < e1) { q2 = q1; e2 = e1; q1 = m; e1 = d; } else if (d < e2) { q2 = m; e2 = d; } }
  const pressOk = dby <= 62 || D.ins.press > 55;
  [[q1, e1, 0.8], [q2, e2, 0.45]].slice(0, pressN).forEach(([m, d, k]) => { if (!m || d > 30 || (!pressOk && m.role !== 'pst')) return; const [x, y] = pD.get(m); pD.set(m, [x + (dbx - x) * k, y + (dby + 2 - y) * k]); });
  // Wie frei ist jeder Angreifer? (Abstand zum nächsten Gegenspieler)
  const free = new Map(); const dx = [], dy2 = [];
  for (const m of dL) if (m.pos !== 'TW') { const p = pD.get(m); dx.push(100 - p[0]); dy2.push(100 - p[1]); }
  for (const m of aL) { const p = pA.get(m); let dm = 99; for (let i = 0; i < dx.length; i++) { const d = Math.abs(dx[i] - p[0]) + Math.abs(dy2[i] - p[1]); if (d < dm) dm = d; } free.set(m, dm); }
  return { A: pA, D: pD, lineY, offY, byAt: by, free };
}
// Rotation im Ballbesitz: Spieler tauschen zeitweise ihre Räume
function updateRotation(M, T) {
  if (T.ins.rot < 15) { T.rot = null; return; }
  if (T.rot && M.clock < T.rot.until) return;
  if (rnd() > T.ins.rot / 100 * 0.7) { T.rot = null; return; }
  const field = T.pl.filter(m => m.on && m.pos !== 'TW');
  const pairs = 1 + Math.floor(T.ins.rot / 30); const map = {};
  for (let i = 0; i < pairs; i++) {
    const a = pick(field); const cand = field.filter(b => b !== a && !map[b.id] && !map[a.id] && Math.hypot(a.b[0] - b.b[0], a.b[1] - b.b[1]) < 45);
    if (!cand.length) continue; const b = pick(cand); map[a.id] = b.id; map[b.id] = a.id;
  }
  T.rot = { map, until: M.clock + ri(40, 120) };
}
