// Kabinenpredigt – Gehirn-Modell (erste Version)
// Jeder Spieler am Ball bewertet seine Möglichkeiten (Schuss, jeder einzelne Pass, Steilpass, Dribbling, Flanke)
// nach Erfolgschance und Gefahr, die daraus entsteht. Wie gut er wählt, hängen von Entscheidungen, Übersicht,
// Rolle und Anweisungen ab. Ohne Ball suchen die Angreifer freie Räume.
'use strict';
const BR_T = { shot: 1, space: 1, tau: 3, lose: 1, pass: 1, th: 1, dp: 1.5, fin: 0.9, box: 2.3, sb: 3, pq: 0.06 };

// Gefahr einer Ballposition (Bezugssystem des Angreifers, y = 100 gegnerisches Tor)
function zoneV(x, y) {
  const dm = Math.hypot((x - 50) * 0.68, (100 - y) * 1.05);
  return 0.26 * Math.exp(-dm / 9) + 0.05 * Math.exp(-dm / 26) + 0.012 * y / 100;
}
// Was kostet ein Ballverlust an dieser Stelle? (Gefahr für das eigene Tor + Konter)
const loseCost = (x, y) => (0.004 + zoneV(100 - x, 100 - y) * 0.75) * BR_T.lose;
function xgEst(x, y, n) { const d = Math.hypot((x - 50) * 0.68, (100 - y) * 1.05); return 0.75 * Math.exp(-d / 6) * Math.max(0.35, 1 - n * 0.13); }

function laneBlock(ctx, x, y, rx, ry) {
  let lane = 0; const ax = 100 - x, ay = 100 - y, bx = 100 - rx, by = 100 - ry; const L2 = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
  for (const [m, p] of ctx.D) { if (m.pos === 'TW') continue; const t = clamp(((p[0] - ax) * (bx - ax) + (p[1] - ay) * (by - ay)) / L2, 0, 1); const d = Math.hypot(ax + t * (bx - ax) - p[0], ay + t * (by - ay) - p[1]); if (t > 0.1 && t < 0.9 && d < 4) lane += (4 - d) / 4; }
  return lane;
}

// Entscheidung des Ballführenden. pri = Grundwahrscheinlichkeiten aus dem Spielmodell (was ein Spieler in der Lage
// typischerweise wahrnimmt). Das Gehirn gewichtet diese Optionen nach ihrem erwarteten Nutzen um.
function brainDecide(M, A, D, car, x, y, ctx, prC, counter, pri) {
  const r = PROLES[car.role]; const opts = [];
  const ent = attr(car, 'ent'), ueb = attr(car, 'ueb');
  const tempo = A.ins.tempo / 100;
  const lc = loseCost(x, y);
  const gk = car.pos === 'TW';
  let rest = 1;
  // Schuss
  if (pri.sh > 0) {
    const q = attr(car, Math.hypot((x - 50) * 0.68, (100 - y) * 1.05) > 19 ? 'dis' : 'abs');
    const xg = xgEst(x, y, prC.n) * (0.8 + q / 260);
    opts.push({ a: 'shot', u: BR_T.shot * xg * 0.9 - 0.004 + BR_T.sb * 0.01 * (0.5 + r.sh), p0: pri.sh }); rest -= pri.sh;
  }
  // Flanke
  if (pri.cr > 0) {
    let n = 0; for (const [m, p] of ctx.A) if (m !== car && m.pos !== 'TW' && p[1] > 72 && Math.abs(p[0] - 50) < 26) n++;
    const u = n ? (0.02 + n * 0.01) * (0.6 + attr(car, 'fla') / 150) - lc * 0.3 : -0.05;
    const p0 = rest * pri.cr; opts.push({ a: 'cross', u, p0 }); rest -= p0;
  }
  // Dribbling
  if (!gk) {
    const att = attr(car, 'dri') * 0.5 + attr(car, 'bal') * 0.2 + attr(car, 'ant') * 0.2 + attr(car, 'spd') * 0.1;
    const p = clamp(0.66 + (att - prC.sk) * 0.006 - prC.n * 0.085 + (counter ? 0.08 : 0), 0.15, 0.92);
    const u = p * zoneV(x, Math.min(97, y + 11)) - (1 - p) * lc * 1.15;
    const p0 = rest * pri.dr; opts.push({ a: 'drib', u, p0 }); rest -= p0;
  }
  // Pässe: die Mitspieler, die er in der Lage wahrnimmt (nah, frei, in seiner Blickrichtung)
  const vision = 26 + ueb * 0.42;
  const cand = []; let wsum = 0;
  for (const [m, pos] of ctx.A) {
    if (m === car || (m.pos === 'TW' && y > 30)) continue;
    const [rx, ry] = pos; const fr = ctx.free.get(m) || 20;
    const dist = Math.hypot(rx - x, (ry - y) * 1.1);
    const long = dist > 27;
    const w0 = Math.exp(-(Math.abs(ry - (y + (long ? 22 : 4))) + Math.abs(rx - x) * (long ? 0.18 : 0.33)) / 11) * PROLES[m.role].inv * (0.75 + Math.min(1, fr / 16) * 0.5) * (long ? pri.longP : 1 - pri.longP) * (dist > vision ? 0.3 : 1);
    cand.push([m, rx, ry, fr, dist, long, w0]); wsum += w0;
  }
  for (const [m, rx, ry, fr, dist, long, w0] of cand) {
    const prR = clamp((11 - fr) / 11, 0, 1);
    const lane = laneBlock(ctx, x, y, rx, ry);
    const sk = long ? attr(car, 'lpa') : attr(car, 'kpa');
    const p = clamp(0.95 - prR * 0.2 - lane * (long ? 0.05 : 0.09) - (long ? 0.15 : 0) - Math.max(0, ry - 58) * 0.0072 - Math.max(0, ry - 66) * 0.01 * BR_T.box + (sk - 60) * 0.003 + BR_T.pq, 0.1, 0.98);
    let v = zoneV(rx, ry);
    if (ry > y + 8) v *= 1 + tempo * 0.15 + (counter ? 0.2 : 0);
    const u = p * v - (1 - p) * loseCost(rx, ry);
    const p0 = rest * w0 / (wsum || 1);
    opts.push({ a: 'pass', to: m, long, u, p0 });
  }
  if (!opts.length) return null;
  // Gute Entscheider folgen dem Nutzen stärker, schwächere eher dem ersten Impuls
  const tau = (0.006 + (100 - ent) / 100 * 0.03) * BR_T.tau;
  let mx = -1e9; for (const o of opts) if (o.u > mx) mx = o.u;
  let s = 0; for (const o of opts) { o.w = o.p0 * Math.exp((o.u - mx) / tau); s += o.w; }
  if (!(s > 0)) return null;
  let rr = rnd() * s; for (const o of opts) { rr -= o.w; if (rr <= 0) return o; }
  return opts[opts.length - 1];
}

// Ohne Ball: Angreifer suchen sich freie Räume (innerhalb ihrer Rolle), Abseits wird vermieden
function brainSpace(A, aL, pA, pD, dL, car, offY) {
  const dx = [], dy = [];
  for (const m of dL) if (m.pos !== 'TW') { const p = pD.get(m); dx.push(100 - p[0]); dy.push(100 - p[1]); }
  const minD = (x, y) => { let d = 99; for (let i = 0; i < dx.length; i++) { const e = Math.hypot(dx[i] - x, (dy[i] - y) * 1.1); if (e < d) d = e; } return d; };
  for (const m of aL) {
    if (m === car || m.pos === 'TW') continue;
    const [x0, y0] = pA.get(m);
    const ant = m.p.a[AI.ant], tak = m.p.a[AI.tak];
    const reach = (3 + (ant + tak) / 60) * BR_T.space; // wie weit er sich clever verschiebt
    let bx = x0, by = y0, bs = Math.min(minD(x0, y0), 12);
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4; const nx = clamp(x0 + Math.cos(a) * reach, 3, 97), ny = clamp(y0 + Math.sin(a) * reach, 3, offY - 0.8);
      const sc = Math.min(minD(nx, ny), 12) + (ny - y0) * 0.12 - Math.abs(nx - 50) * 0.01;
      if (sc > bs + 0.4) { bs = sc; bx = nx; by = ny; }
    }
    pA.set(m, [x0 + (bx - x0) * 0.75, y0 + (by - y0) * 0.75]);
  }
}
