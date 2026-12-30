/* Ballphysik 2.0 (Jascha, 30.12.2026): Der Ball folgt nur der Physik. Kein Spieler, kein Ziel und keine Regie ändern seine Bahn, nur eine Berührung.
   Zustand: [x, y, z, vx, vy, vz, wx, wy, wz]; x quer, y längs, z Höhe der Unterkante, w Drall in rad/s. Reine Funktionen, noch nicht im Spiel eingebunden.
   Maße: Regel 2 (410 bis 450 g, Umfang 68 bis 70 cm). Luftwiderstand mit Einbruch ab rund 12 m/s auf 0,22 (Windkanal Trionda, Asai 2026). Auftrieb durch Drall: 0,29 bei Sp 0,19 und 0,33 bei Sp 0,31 (arXiv 1710.02784).
   Rasen geeicht am FIFA-Prüfverfahren: Fall aus 2 m springt 60 bis 100 cm, Schrägaufprall behält 45 bis 70 % (nass bis 80 %), Rampe 1 m rollt 4 bis 10 m. */
const BP = { m: 0.43, r: 0.11, rho: 1.2, g: 9.81, dt: 0.01 };
BP.A = Math.PI * BP.r * BP.r;
const BP_RASEN = { trocken: { e: 0.60, mu: 0.80, roll: 0.72 }, nass: { e: 0.52, mu: 0.46, roll: 0.60 }, schnee: { e: 0.40, mu: 0.60, roll: 1.60 } };
function bpKraft(q) { const vx = q[3], vy = q[4], vz = q[5], v = Math.hypot(vx, vy, vz); if (v < 0.05) return [0, 0, -BP.g]; const w = Math.hypot(q[6], q[7], q[8]), sp = Math.min(1, w * BP.r / v);
  const cd = (0.22 + 0.25 / (1 + Math.exp((v - 12) / 1.1))) * (1 + 1.1 * sp), k = 0.5 * BP.rho * BP.A * v / BP.m, cl = w > 0.1 ? 0.36 * (1 - Math.exp(-sp / 0.105)) : 0, m = w > 0.1 ? k * cl / w : 0;
  return [-k * cd * vx + m * (q[7] * vz - q[8] * vy), -k * cd * vy + m * (q[8] * vx - q[6] * vz), -k * cd * vz + m * (q[6] * vy - q[7] * vx) - BP.g]; }
function bpSchritt(q, dt, R) { // ein Zeitschritt; gibt 1 zurück, wenn er aufspringt
  if (q[2] <= 1e-4 && Math.abs(q[5]) < 0.35) { // rollt: Rollwiderstand und Luft, Drall passt zum Tempo
    q[2] = 0; q[5] = 0; const v = Math.hypot(q[3], q[4]); if (v < 0.03) { q[3] = q[4] = q[6] = q[7] = 0; return 0; }
    const sx = q[3] - q[7] * BP.r, sy = q[4] + q[6] * BP.r, s = Math.hypot(sx, sy); if (s > 0.15) { const a = Math.min(R.mu * 0.45 * BP.g * dt, s * 0.4), nx = sx / s, ny = sy / s; q[3] -= nx * a; q[4] -= ny * a; const d = a * 1.5 / BP.r; q[7] += nx * d; q[6] -= ny * d; } /* rutscht erst, bis er rollt */
    const f = bpKraft([0, 0, 0, q[3], q[4], 0, 0, 0, 0]), n = Math.max(0, 1 - R.roll * dt / v), rs = Math.hypot(q[3], q[4]); q[3] = (q[3] + f[0] * dt) * n; q[4] = (q[4] + f[1] * dt) * n; if (s <= 0.15 && rs > 0) { q[7] = q[3] / BP.r; q[6] = -q[4] / BP.r; }
    q[8] *= 1 - 0.8 * dt; q[0] += q[3] * dt; q[1] += q[4] * dt; return 0; }
  const a = bpKraft(q), h = q.map((x, i) => i < 3 ? x + q[i + 3] * dt / 2 : i < 6 ? x + a[i - 3] * dt / 2 : x), b = bpKraft(h); for (let i = 0; i < 3; i++) { q[i] += h[i + 3] * dt; q[i + 3] += b[i] * dt; } for (let i = 6; i < 9; i++) q[i] *= 1 - 0.06 * dt;
  if (q[2] <= 0 && q[5] < 0) { bpAufprall(q, R); return 1; } return 0; }
function bpAufprall(q, R) { // Drall und Reibung bestimmen den Abprall: Einfallswinkel ist nur selten Ausfallswinkel
  const vn = -q[5], e = R.e * (vn > 6 ? Math.max(0.75, 1 - (vn - 6) * 0.018) : 1), J = (1 + e) * vn, sx = q[3] - q[7] * BP.r, sy = q[4] + q[6] * BP.r, s = Math.hypot(sx, sy), a = Math.min(R.mu * J, s * 0.4); q[2] = 0; q[5] = e * vn; if (q[5] < 0.35) q[5] = 0; if (s > 1e-6) { const nx = sx / s, ny = sy / s, d = a * 1.5 / BP.r; q[3] -= nx * a; q[4] -= ny * a; q[7] += nx * d; q[6] -= ny * d; } q[8] *= 0.8; }
function bpBahn(q0, T, R, halt) { const q = q0.slice(), B = [q.slice()]; for (let t = 0; t < T; t += BP.dt) { const p = q.slice(3, 6), auf = bpSchritt(q, BP.dt, R); B.push(q.slice()); if (halt && halt(q, t, auf, p)) { B.tempo = p; break; } if (q[2] === 0 && q[5] === 0 && Math.hypot(q[3], q[4]) < 0.03) break; } return B; }
/* Welcher Tritt trifft das Ziel? Gesucht werden Tempo und Richtung beim festen Abschusswinkel; danach ist die Bahn nicht mehr zu ändern. drall: [Vor/Rück, Seite] in rad/s */
function bpTritt(x0, y0, x1, y1, winkel, zZiel, drall, R) { let v = 6 + Math.hypot(x1 - x0, y1 - y0) * 0.55, ri = Math.atan2(y1 - y0, x1 - x0), q0 = null; const D = Math.hypot(x1 - x0, y1 - y0), soll = ri;
  const start = () => { const c = Math.cos(ri), s = Math.sin(ri), h = Math.cos(winkel) * v; return [x0, y0, 0, c * h, s * h, Math.sin(winkel) * v, -s * drall[0], c * drall[0], drall[1]]; };
  const fehler = () => { q0 = start(); const B = bpBahn(q0, 7, R, (q, t, auf) => auf || q[5] < 0 && q[2] <= zZiel || Math.hypot(q[0] - x0, q[1] - y0) > D * 2.5), e = B[B.length - 1], dx = e[0] - x0, dy = e[1] - y0; return [dx * Math.cos(soll) + dy * Math.sin(soll) - D, Math.atan2(dy, dx) - soll, B]; };
  let f = null; for (let i = 0; i < 14; i++) { f = fehler(); if (Math.abs(f[0]) < 0.05 && Math.abs(f[1]) < 0.002) break; ri -= f[1]; v *= clampBp(1 - f[0] / D * 0.62, 0.6, 1.6); } return { q: q0, v, bahn: f[2], fehler: f[0] }; }
const clampBp = (x, a, b) => Math.max(a, Math.min(b, x));
if (typeof module !== 'undefined') module.exports = { BP, BP_RASEN, bpKraft, bpSchritt, bpAufprall, bpBahn, bpTritt };
