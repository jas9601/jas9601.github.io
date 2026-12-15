// Kabinenpredigt 3D (Etappe 1): Stadion, Spieler, Ball, Schiedsrichter, TV-Kamera, Querformat-TV-Modus.
// Die 3D-Ansicht zeigt nur, was die Simulation rechnet (M.sf). Sie entscheidet nichts.
// Quelle hier, gebaut mit esbuild zu ../l3d.js (siehe src3d/build.sh).
import * as THREE from 'three';

const PL = 105, PW = 68; // Spielfeld in Metern
const TAU = Math.PI * 2;
const cl = (x, a, b) => x < a ? a : x > b ? b : x;
const lerp = (a, b, k) => a + (b - a) * k;
const hsh = s => { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rnd01 = (seed, k) => (hsh(seed + ':' + k) % 10000) / 10000;
const lumHex = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return 0.5; const n = parseInt(m[1], 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
// Simulation (x = Breite 0..68, y = Länge 0..105) -> Welt (X = Länge, Z = Breite, Y = Höhe)
const WX = y => y - PL / 2, WZ = x => x - PW / 2;

// ---------- Grafikstufen ----------
const TIERS = {
  low: { n: 'Niedrig', pr: 1, aa: false, shadows: false, crowd: 2500, tex: 1024, mat: 'lambert', seg: 6 },
  mid: { n: 'Mittel', pr: 1.35, aa: true, shadows: false, crowd: 6000, tex: 2048, mat: 'standard', seg: 8 },
  high: { n: 'Hoch', pr: 1.75, aa: true, shadows: true, smap: 2048, crowd: 13000, tex: 2048, mat: 'standard', seg: 10 },
  ultra: { n: 'Ultra', pr: 2, aa: true, shadows: true, smap: 4096, crowd: 24000, tex: 4096, mat: 'standard', seg: 12 },
};
function autoTier() {
  const mob = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  let gpu = '';
  try { const c = document.createElement('canvas'); const gl = c.getContext('webgl2') || c.getContext('webgl'); const d = gl && gl.getExtension('WEBGL_debug_renderer_info'); gpu = d ? String(gl.getParameter(d.UNMASKED_RENDERER_WEBGL)) : ''; } catch (e) { }
  if (mob) return /Adreno \(TM\) (6[4-9]\d|7\d\d|8\d\d)|Mali-G7[1-9]|Mali-G[7-9]\d\d|Apple/i.test(gpu) ? 'high' : 'mid';
  if (/RTX|RX [6-9]\d\d\d|Radeon RX 7|Arc A7/i.test(gpu)) return 'ultra';
  if (/GTX|Radeon|Iris Xe|Apple M/i.test(gpu)) return 'high';
  return 'mid';
}
const gfxKey = () => { const s = (typeof G !== 'undefined' && G.settings); const k = s && s.gfx3d || 'auto'; return k === 'auto' ? autoTier() : k; };

// ---------- Texturen ----------
function canvasTex(w, h, draw, opts = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } t.anisotropy = opts.aniso || 1; return t;
}
// Rasen mit Mähstreifen und Linien. Die Textur deckt Spielfeld + 6 m Auslauf (117 x 80 m).
const RUN = 6, TW_ = PL + 2 * RUN, TH_ = PW + 2 * RUN;
function pitchTex(size, aniso, night) {
  const W = size, H = Math.round(size * TH_ / TW_);
  return canvasTex(W, H, (g) => {
    const s = W / TW_; const X = m => (m + RUN) * s, Y = m => (m + RUN) * s;
    // Grundfarbe und Streifen (längs zum Spielfeld, 18 Bahnen)
    const base = night ? [38, 112, 52] : [52, 128, 58];
    g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, W, H);
    const nS = 18, sw = PL / nS;
    for (let i = -1; i <= nS; i++) { if (i % 2) continue; g.fillStyle = 'rgba(255,255,255,0.055)'; g.fillRect(X(i * sw), 0, sw * s, H); }
    // feine Unruhe im Rasen
    const n = Math.round(W * H / 90); for (let i = 0; i < n; i++) { const x = Math.random() * W, y = Math.random() * H; g.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.03)'; g.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2); }
    // abgenutzte Torräume
    for (const gx of [0, PL]) { const gr = g.createRadialGradient(X(gx), Y(PW / 2), 0, X(gx), Y(PW / 2), 9 * s); gr.addColorStop(0, 'rgba(120,95,60,0.22)'); gr.addColorStop(1, 'rgba(120,95,60,0)'); g.fillStyle = gr; g.fillRect(X(gx) - 10 * s, Y(PW / 2) - 10 * s, 20 * s, 20 * s); }
    // Linien
    g.strokeStyle = 'rgba(255,255,255,0.92)'; g.lineWidth = Math.max(1.5, 0.12 * s); g.lineJoin = 'miter';
    const R = (x1, y1, x2, y2) => g.strokeRect(X(x1), Y(y1), (x2 - x1) * s, (y2 - y1) * s);
    R(0, 0, PL, PW); g.beginPath(); g.moveTo(X(PL / 2), Y(0)); g.lineTo(X(PL / 2), Y(PW)); g.stroke();
    g.beginPath(); g.arc(X(PL / 2), Y(PW / 2), 9.15 * s, 0, TAU); g.stroke();
    const pa = 40.32 / 2, ga = 18.32 / 2;
    R(0, PW / 2 - pa, 16.5, PW / 2 + pa); R(PL - 16.5, PW / 2 - pa, PL, PW / 2 + pa);
    R(0, PW / 2 - ga, 5.5, PW / 2 + ga); R(PL - 5.5, PW / 2 - ga, PL, PW / 2 + ga);
    const arcA = Math.acos(5.5 / 9.15);
    g.beginPath(); g.arc(X(11), Y(PW / 2), 9.15 * s, -arcA, arcA); g.stroke();
    g.beginPath(); g.arc(X(PL - 11), Y(PW / 2), 9.15 * s, Math.PI - arcA, Math.PI + arcA); g.stroke();
    for (const [cx, cy, a0] of [[0, 0, 0], [PL, 0, Math.PI / 2], [PL, PW, Math.PI], [0, PW, Math.PI * 1.5]]) { g.beginPath(); g.arc(X(cx), Y(cy), 1 * s, a0, a0 + Math.PI / 2); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.95)'; for (const [x, y] of [[11, PW / 2], [PL - 11, PW / 2], [PL / 2, PW / 2]]) { g.beginPath(); g.arc(X(x), Y(y), 0.15 * s, 0, TAU); g.fill(); }
  }, { aniso });
}
function adTex(words, cols) {
  return canvasTex(1024, 64, (g, w, h) => {
    let x = 0, i = 0;
    while (x < w * 2) { const c = cols[i % cols.length]; g.fillStyle = c[0]; g.fillRect(x, 0, 256, h); g.fillStyle = c[1]; let fs = 40; const wd = words[i % words.length]; do { g.font = `900 ${fs}px system-ui, sans-serif`; fs -= 2; } while (fs > 14 && g.measureText(wd).width > 236); g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(wd, x + 128, h / 2 + 2); x += 256; i++; }
  }, { repeat: true });
}
function ballTex() {
  return canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#f4f4f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1b1f';
    const pts = [[20, 30], [84, 70], [148, 30], [212, 70], [52, 100], [116, 104], [180, 100], [244, 104], [0, 70], [116, 12]];
    for (const [x, y] of pts) { g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU - Math.PI / 2; g.lineTo(x + Math.cos(a) * 13, y + Math.sin(a) * 11); } g.closePath(); g.fill(); } });
}
function blobTex() {
  return canvasTex(64, 64, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
}
function skyTex(night) {
  return canvasTex(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h);
    if (night) { gr.addColorStop(0, '#05070d'); gr.addColorStop(0.55, '#0d1424'); gr.addColorStop(1, '#2a3346'); } else { gr.addColorStop(0, '#5b8fd1'); gr.addColorStop(0.6, '#a9c7e8'); gr.addColorStop(1, '#dfe8ef'); }
    g.fillStyle = gr; g.fillRect(0, 0, w, h); });
}

// ---------- Heimtrikots im Stil der Vereine (nur Farben und Muster, keine Logos) ----------
// s = Trikot, h = Hose, st = Stutzen, n = Rückennummer, pat = Muster (ring = Brustring, hoops = Querstreifen, stripes = Längsstreifen), pc = Musterfarbe
const KITSTYLE = {
  'VfB Stuttgart': { s: '#ffffff', h: '#ffffff', st: '#ffffff', n: '#111111', pat: 'ring', pc: '#e32219' },
  'VfB Stuttgart II': { s: '#ffffff', h: '#ffffff', st: '#ffffff', n: '#111111', pat: 'ring', pc: '#e32219' },
  '1. FC Köln': { s: '#ffffff', h: '#ffffff', st: '#ffffff', n: '#ed1c24' },
  'FC Bayern München': { s: '#dc052d', h: '#dc052d', st: '#dc052d', n: '#ffffff' },
  'Borussia Dortmund': { s: '#fde100', h: '#111111', st: '#fde100', n: '#111111' },
  'FC Schalke 04': { s: '#004d9d', h: '#ffffff', st: '#004d9d', n: '#ffffff' },
  'FC St. Pauli': { s: '#6b4c3b', h: '#6b4c3b', st: '#6b4c3b', n: '#ffffff' },
};
// Trikot-Flächen: Brust vorne, Rücken mit Nummer, Seiten
function shirtTex(col, pat, pc, no, nc, face) {
  return canvasTex(128, 160, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    if (pat === 'ring') { g.fillStyle = pc; g.fillRect(0, h * 0.3, w, h * 0.17); }
    else if (pat === 'hoops') { g.fillStyle = pc; for (let y = 0; y < h; y += h / 6) g.fillRect(0, y, w, h / 12); }
    else if (pat === 'stripes') { g.fillStyle = pc; for (let x = w / 10; x < w; x += w / 5) g.fillRect(x, 0, w / 10, h); }
    if (face === 'back' && no != null) { g.fillStyle = nc; g.font = '900 80px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; if (pat === 'ring') { g.strokeStyle = col; g.strokeText(String(no), w / 2, h * 0.47); } g.fillText(String(no), w / 2, h * 0.47); }
    if (face === 'front' && no != null) { g.fillStyle = nc; g.font = '900 26px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(String(no), w * 0.5, h * 0.8); }
  });
}

// ---------- Zustand ----------
let R = null;

export function open3D() {
  if (R) return;
  const L = (typeof UI !== 'undefined' && UI.live); if (!L) return;
  const M = L.Ms[L.focus]; if (!M || !M.sim) return;
  const tierK = gfxKey(); const T = TIERS[tierK] || TIERS.mid;
  const hour = M.fx && M.fx.m && M.fx.m[5] != null ? M.fx.m[5] / 60 : 15.5;
  const night = hour >= 18 || hour < 7;

  // DOM: Vollbild-Ebene mit TV-Einblendungen
  const root = document.createElement('div'); root.id = 'l3d';
  root.innerHTML = `<style>
#l3d{position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:9000;background:#000;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
#l3d .stage{position:absolute;left:0;top:0;transform-origin:0 0}
#l3d canvas{display:block;width:100%;height:100%}
#l3d .bug{position:absolute;left:2.2%;top:4%;display:flex;align-items:stretch;height:30px;font-weight:800;font-size:15px;color:#fff;filter:drop-shadow(0 2px 6px rgba(0,0,0,.45))}
#l3d .bug .clk{background:#0d1118;padding:0 10px;display:flex;align-items:center;font-variant-numeric:tabular-nums;border-radius:6px 0 0 6px;min-width:58px;justify-content:center}
#l3d .bug .tm{display:flex;align-items:center;gap:7px;padding:0 9px;background:rgba(22,28,38,.94)}
#l3d .bug .chip{width:6px;height:20px;border-radius:2px}
#l3d .bug .sc{background:#f2f2f2;color:#0d1118;padding:0 9px;display:flex;align-items:center;font-variant-numeric:tabular-nums;font-size:17px}
#l3d .bug .last{border-radius:0 6px 6px 0}
#l3d .bug .add{background:#e8212b;color:#fff;padding:0 7px;display:none;align-items:center;margin-left:4px;border-radius:5px;font-size:13px}
#l3d .ban{position:absolute;left:50%;bottom:8%;transform:translateX(-50%);display:none;align-items:center;gap:10px;background:rgba(13,17,24,.93);color:#fff;padding:9px 18px;border-radius:8px;font-weight:700;font-size:15px;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,.4)}
#l3d .ban.goal{background:linear-gradient(90deg,#0d1118,#13251c);border-left:6px solid #2ee59d}
#l3d .ban .big{font-size:22px;font-weight:900;letter-spacing:.5px;color:#2ee59d}
#l3d .ban .card{width:12px;height:17px;border-radius:2px}
#l3d .tag{position:absolute;right:2.2%;top:4%;background:rgba(13,17,24,.86);color:#ffd34d;font-weight:800;font-size:12px;padding:6px 10px;border-radius:6px;display:none;letter-spacing:.4px}
#l3d .msg{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);background:rgba(13,17,24,.9);color:#fff;padding:16px 24px;border-radius:12px;text-align:center;display:none;font-weight:700}
#l3d .msg b{display:block;font-size:30px;margin-top:4px}
#l3d .menu{position:absolute;left:0;right:0;bottom:0;padding:10px 12px 14px;background:linear-gradient(0deg,rgba(0,0,0,.85),rgba(0,0,0,.55) 70%,rgba(0,0,0,0));display:none;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center}
#l3d .menu button{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.22);border-radius:16px;padding:7px 12px;font-weight:700;font-size:13px}
#l3d .menu button.on{background:#2ee59d;color:#0b0f14;border-color:#2ee59d}
#l3d .menu .sep{width:1px;height:22px;background:rgba(255,255,255,.2);margin:0 4px}
#l3d .hint{position:absolute;left:50%;top:10%;transform:translateX(-50%);color:rgba(255,255,255,.85);font-size:12px;background:rgba(0,0,0,.45);padding:5px 10px;border-radius:12px;transition:opacity 1s}
#l3d .load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700}
</style><div class="stage"><canvas></canvas>
<div class="bug"><span class="clk">00:00</span><span class="tm"><span class="chip h"></span><span class="hn">HEI</span></span><span class="sc">0:0</span><span class="tm last"><span class="an">GAS</span><span class="chip a"></span></span><span class="add"></span></div>
<div class="ban"></div><div class="tag"></div><div class="msg"></div><div class="hint">Tippen für Menü</div><div class="menu"></div></div>`;
  document.body.appendChild(root);
  const stage = root.querySelector('.stage'), canvas = root.querySelector('canvas');
  const $q = s => root.querySelector(s);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: T.aa, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = night ? 1.05 : 0.95;
  renderer.shadowMap.enabled = !!T.shadows; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const aniso = Math.min(T.tex >= 4096 ? 16 : 8, renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  scene.background = skyTex(night);
  scene.fog = new THREE.Fog(night ? 0x0b111c : 0xc7d6e4, 140, 420);
  const camera = new THREE.PerspectiveCamera(24, 16 / 9, 0.5, 900);

  // Licht: Sonne oder Flutlicht
  const hemi = new THREE.HemisphereLight(night ? 0xbcd2ff : 0xdfefff, night ? 0x1a2a18 : 0x3d5a2c, night ? 0.75 : 1.0); scene.add(hemi);
  const sun = new THREE.DirectionalLight(night ? 0xfff4e6 : 0xfff1dc, night ? 2.4 : 2.7);
  sun.position.set(night ? -40 : -60, night ? 90 : 70, night ? -55 : 45); scene.add(sun); scene.add(sun.target);
  if (T.shadows) { sun.castShadow = true; const sc = sun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 50; sc.bottom = -50; sc.near = 10; sc.far = 260; sun.shadow.mapSize.set(T.smap, T.smap); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; }
  if (night) { const fill = new THREE.DirectionalLight(0xe8f0ff, 0.9); fill.position.set(60, 80, 50); scene.add(fill); }

  const MAT = (col, o = {}) => T.mat === 'lambert' ? new THREE.MeshLambertMaterial(Object.assign({ color: col }, o)) : new THREE.MeshStandardMaterial(Object.assign({ color: col, roughness: 0.82, metalness: 0 }, o));

  // ---------- Stadion ----------
  const world = new THREE.Group(); scene.add(world);
  { // Rasen
    const tex = pitchTex(T.tex, aniso, night);
    const g = new THREE.PlaneGeometry(TW_, TH_); g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, MAT(0xffffff, { map: tex, roughness: 0.95 })); m.receiveShadow = true; world.add(m);
    const g2 = new THREE.PlaneGeometry(TW_ + 60, TH_ + 60); g2.rotateX(-Math.PI / 2); const m2 = new THREE.Mesh(g2, MAT(night ? 0x22532c : 0x2f6a35, { roughness: 1 })); m2.position.y = -0.02; m2.receiveShadow = true; world.add(m2);
  }
  // Tore mit Netz (Federnetz)
  const nets = [];
  const postMat = MAT(0xffffff, { roughness: 0.4 });
  const mkGoal = (sx) => {
    const g = new THREE.Group(); const x0 = sx < 0 ? 0 : PL; g.position.set(WX(x0), 0, 0);
    const r = 0.06, hw = 7.32 / 2, gh = 2.44, dep = 2.0 * sx;
    const cyl = (len) => new THREE.CylinderGeometry(r, r, len, T.seg);
    for (const z of [-hw - r, hw + r]) { const p = new THREE.Mesh(cyl(gh + r), postMat); p.position.set(0, (gh + r) / 2, z); p.castShadow = true; g.add(p); }
    const cb = new THREE.Mesh(cyl(7.32 + 4 * r), postMat); cb.rotation.x = Math.PI / 2; cb.position.set(0, gh + r / 2, 0); cb.castShadow = true; g.add(cb);
    const sup = MAT(0xdddddd); for (const z of [-hw - r, hw + r]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, Math.hypot(Math.abs(dep), gh)), sup); b.position.set(dep / 2, gh / 2, z); b.rotation.z = Math.atan2(dep, gh) * -1; g.add(b); const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, Math.abs(dep)), sup); b2.rotation.z = Math.PI / 2; b2.position.set(dep / 2, 0.03, z); g.add(b2); }
    // Netz: Gitter aus Linien, jeder Knoten federt
    const nx = 26, ny = 10, nd = 7; const pts = [], lines = [];
    const addGrid = (fn, a, b) => { const off = pts.length / 3; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const p = fn(i / a, j / b); pts.push(p[0], p[1], p[2]); } for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const k = off + j * (a + 1) + i; if (i < a) lines.push(k, k + 1); if (j < b) lines.push(k, k + a + 1); } };
    addGrid((u, v) => [dep * (0.55 + 0.45 * v), gh * (1 - v), -hw + 7.32 * u], nx, ny); // Rückwand (oben schräg)
    addGrid((u, v) => [dep * 0.55 * v, gh, -hw + 7.32 * u], nx, 4); // Dach
    for (const z of [-hw, hw]) addGrid((u, v) => [dep * (u * (0.55 + 0.45 * v)), gh * (1 - v), z], nd, ny); // Seiten
    const pos = new Float32Array(pts); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(lines);
    const net = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: night ? 0.55 : 0.7 })); g.add(net);
    nets.push({ g, geo, base: Float32Array.from(pts), d: new Float32Array(pts.length), v: new Float32Array(pts.length), x0, sx });
    world.add(g);
  };
  mkGoal(-1); mkGoal(1);
  // Eckfahnen (flattern)
  const flags = [];
  for (const [x, y] of [[0, 0], [PL, 0], [0, PW], [PL, PW]]) {
    const g = new THREE.Group(); g.position.set(WX(x), 0, WZ(y));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 6), MAT(0xf2f2f2)); pole.position.y = 0.75; pole.castShadow = true; g.add(pole);
    const fg = new THREE.PlaneGeometry(0.45, 0.32, 6, 2); fg.translate(0.225, 0, 0);
    const f = new THREE.Mesh(fg, MAT(0xffd400, { side: THREE.DoubleSide })); f.position.y = 1.34; g.add(f);
    flags.push({ f, base: Float32Array.from(fg.attributes.position.array), ph: Math.random() * 6 }); world.add(g);
  }
  // Werbebanden (LED, laufen bei höheren Stufen)
  const H = typeof club === 'function' ? club(M.h) : null, A = typeof club === 'function' ? club(M.a) : null;
  const adT = adTex(['KABINENPREDIGT', (H && H.name || '').toUpperCase().slice(0, 14), 'FAIR PLAY', (A && A.name || '').toUpperCase().slice(0, 14), 'TOOOR!', 'NACHWUCHS'], [[H && H.c1 || '#c8102e', lumHex(H && H.c1) > 0.6 ? '#111' : '#fff'], ['#0d1118', '#2ee59d'], [A && A.c1 || '#003da5', lumHex(A && A.c1) > 0.6 ? '#111' : '#fff'], ['#f2f2f2', '#0d1118']]);
  adT.repeat.set(8, 1);
  const boards = [];
  const addBoard = (cx, cz, len, rotY) => { const g = new THREE.BoxGeometry(len, 0.9, 0.12); const t = adT.clone(); t.needsUpdate = true; t.repeat.set(len / 12, 1); const m = new THREE.Mesh(g, [MAT(0x111111), MAT(0x111111), MAT(0x111111), MAT(0x111111), MAT(0xffffff, { map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: night ? 0.75 : 0.35 }), MAT(0x111111)]); m.position.set(cx, 0.45, cz); m.rotation.y = rotY; m.castShadow = true; world.add(m); boards.push(t); };
  addBoard(0, WZ(PW) + 4.2, PL + 8, Math.PI); addBoard(0, WZ(0) - 4.2, PL + 8, 0);
  addBoard(WX(0) - 5, -16, 24, Math.PI / 2); addBoard(WX(0) - 5, 16, 24, Math.PI / 2); addBoard(WX(PL) + 5, -16, 24, -Math.PI / 2); addBoard(WX(PL) + 5, 16, 24, -Math.PI / 2);
  // Trainerbänke (gegenüber der Kamera)
  for (const x of [-11, 11]) { const g = new THREE.Group(); g.position.set(x, 0, WZ(PW) + 6.5); const shell = new THREE.Mesh(new THREE.BoxGeometry(7, 2.1, 2), MAT(0x1c2433, { transparent: true, opacity: 0.9 })); shell.position.y = 1.05; g.add(shell); const seat = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.5, 0.8), MAT(x < 0 ? (H && H.c1 || '#c00') : (A && A.c1 || '#03a'))); seat.position.set(0, 0.5, 0.3); g.add(seat); world.add(g); }
  // Tribünen + Zuschauer (Punkte, die beim Tor springen)
  const crowdU = { time: { value: 0 }, excite: { value: 0 }, psize: { value: (renderer.getPixelRatio ? 1 : 1) * 210 } };
  {
    const conc = MAT(night ? 0x2a2f38 : 0x8a8f98, { roughness: 1 }), dark = MAT(0x161a22, { roughness: 1 });
    const stands = [ // [Mitte X, Mitte Z, Länge, Richtung nach außen (dx,dz)]
      [0, WZ(0) - 9, PL + 20, 0, -1], [0, WZ(PW) + 10, PL + 20, 0, 1], [WX(0) - 10, 0, PW + 18, -1, 0], [WX(PL) + 10, 0, PW + 18, 1, 0]];
    const depth = 34, rise = 19;
    const pos = [], col = [], ph = [];
    const total = T.crowd; const per = [0.3, 0.3, 0.2, 0.2];
    const hc = new THREE.Color(H && H.c1 || '#c8102e'), ac = new THREE.Color(A && A.c1 || '#003da5'), tmp = new THREE.Color();
    stands.forEach(([cx, cz, len, dx, dz], si) => {
      const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = Math.atan2(dx, dz); // Tiefe zeigt nach außen
      // Ränge als schräge Fläche, dazu Rückwand und Dach
      const slope = new THREE.Mesh(new THREE.BoxGeometry(len, 0.4, Math.hypot(depth, rise)), conc); slope.rotation.x = -Math.atan2(rise, depth); slope.position.set(0, rise / 2 + 0.6, depth / 2); slope.receiveShadow = true; g.add(slope);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(len, rise + 10, 1), dark); wall.position.set(0, (rise + 10) / 2, depth + 0.5); g.add(wall);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(len + 2, 0.6, depth * 0.85), MAT(night ? 0x141922 : 0x9aa1aa, { roughness: 0.7 })); roof.position.set(0, rise + 9.5, depth * 0.55); roof.rotation.x = -0.06; g.add(roof);
      const front = new THREE.Mesh(new THREE.BoxGeometry(len, 1.4, 0.3), dark); front.position.set(0, 0.7, 0.2); g.add(front);
      g.updateMatrixWorld(true);
      const n = Math.round(total * per[si]); const v = new THREE.Vector3();
      // Heimkurve hinter dem einen Tor, Gästeblock in einer Ecke
      for (let i = 0; i < n; i++) {
        const u = Math.random(), w = Math.random(); const d = 1.5 + w * (depth - 3); const y = 1.4 + d / depth * rise + 0.35;
        v.set((u - 0.5) * (len - 3), y, d).applyMatrix4(g.matrixWorld); pos.push(v.x, v.y, v.z);
        const away = si === 3 && u > 0.62; const fan = si === 2 || (si < 2 && Math.random() < 0.35);
        if (away) tmp.copy(ac).offsetHSL(0, 0, (Math.random() - 0.5) * 0.15); else if (fan && Math.random() < 0.7) tmp.copy(hc).offsetHSL(0, 0, (Math.random() - 0.5) * 0.2); else tmp.setHSL(Math.random(), 0.15 + Math.random() * 0.3, 0.2 + Math.random() * 0.45);
        col.push(tmp.r, tmp.g, tmp.b); ph.push(Math.random() * 6.28, away ? 1 : si === 2 ? 1.6 : 0.6 + Math.random() * 0.6);
      }
      world.add(g);
    });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('ph', new THREE.Float32BufferAttribute(ph, 2));
    const mat = new THREE.ShaderMaterial({ uniforms: Object.assign({ night: { value: night ? 1 : 0 } }, crowdU), transparent: false, vertexColors: true,
      vertexShader: `attribute vec2 ph; uniform float time; uniform float excite; uniform float psize; varying vec3 vC; void main(){ vec3 p = position; float e = excite * ph.y; p.y += abs(sin(time * (5.0 + ph.y * 2.0) + ph.x)) * 0.45 * e + sin(time * 1.3 + ph.x) * 0.03; vC = color; vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_PointSize = psize / -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float night; varying vec3 vC; void main(){ vec2 c = gl_PointCoord - vec2(0.5); float head = length(c - vec2(0.0, -0.28)) - 0.16; float body = max(abs(c.x) - 0.24, abs(c.y - 0.14) - 0.3); if (min(head, body) > 0.0) discard; vec3 skin = vec3(0.86, 0.68, 0.55); vec3 col = head < 0.0 ? skin : vC; gl_FragColor = vec4(col * (night > 0.5 ? 0.62 : 0.95), 1.0); }` });
    const crowd = new THREE.Points(geo, mat); crowd.frustumCulled = false; world.add(crowd);
  }
  // Flutlichtmasten
  for (const [x, z] of [[-70, -50], [70, -50], [-70, 52], [70, 52]]) { const g = new THREE.Group(); g.position.set(x, 0, z); const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.1, 46, 8), MAT(0x7a818c)); mast.position.y = 23; g.add(mast); const panel = new THREE.Mesh(new THREE.BoxGeometry(9, 5, 1), MAT(0x222222, { emissive: night ? 0xfff6e0 : 0x333333, emissiveIntensity: night ? 2.2 : 0.2 })); panel.position.set(0, 47, 0); panel.lookAt(0, 0, 0); g.add(panel); world.add(g); }

  // ---------- Spieler ----------
  const K = M.kit || { h: H && H.c1 || '#c00', a: A && A.c2 || '#03a', gh: '#f6c453', ga: '#b58cff', ref: '#111111' };
  const shortsOf = (shirt, C) => { if (!C) return '#ffffff'; const s = (shirt || '').toLowerCase(); if (s === (C.c1 || '').toLowerCase()) return C.c2; if (s === (C.c2 || '').toLowerCase()) return C.c1; return lumHex(shirt) > 0.6 ? '#1a1a1a' : '#f2f2f2'; };
  const kitOf = (shirt, C, gkc) => { const ks = C && KITSTYLE[C.name]; if (ks && (shirt || '').toLowerCase() === (C.c1 || '').toLowerCase()) return { shirt: ks.s, shorts: ks.h, socks: ks.st, gk: gkc, ks }; return { shirt, shorts: shortsOf(shirt, C), socks: shirt, gk: gkc }; };
  const KIT = [kitOf(K.h, H, K.gh), kitOf(K.a, A, K.ga)];
  const SKIN = ['#f1c9a5', '#e0ac85', '#c68a62', '#a8704b', '#8a5636', '#5f3a25', '#f6d7bd'];
  const HAIR = ['#1b1410', '#3a2618', '#6b4426', '#a87a46', '#d8b77a', '#111111', '#55402f'];
  const geoCache = {};
  const cap = (r, len) => { const k = r + ':' + len; if (!geoCache[k]) { const g = new THREE.CapsuleGeometry(r, len, 3, T.seg); g.translate(0, -(len / 2 + r), 0); geoCache[k] = g; } return geoCache[k]; };
  const matCache = {}; const mat = (c) => matCache[c] || (matCache[c] = MAT(c));
  const blobT = T.shadows ? null : blobTex(); const blobG = new THREE.PlaneGeometry(1, 1); blobG.rotateX(-Math.PI / 2);
  const blobM = blobT ? new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false }) : null;
  const heightFor = (pos, seed) => { const base = { TW: 1.91, IV: 1.88, ZDM: 1.84, ST: 1.84, ZM: 1.8, LV: 1.78, RV: 1.78, ZOM: 1.77, LA: 1.76, RA: 1.76, LM: 1.77, RM: 1.77 }[pos] || 1.8; return base + (rnd01(seed, 'h') - 0.5) * 0.12; };

  function makeFigure(o) { // o: {shirt, shorts, socks, skin, hair, num, h, gk, ref, flag}
    const s = o.h / 1.8; const root = new THREE.Group();
    const legL = 0.88 * s, thighL = 0.44 * s, shinL = 0.4 * s;
    const hips = new THREE.Group(); hips.position.y = legL + 0.02; root.add(hips);
    const shorts = new THREE.Mesh(new THREE.BoxGeometry(0.36 * s, 0.2 * s, 0.22 * s), mat(o.shorts)); shorts.position.y = 0.02; hips.add(shorts);
    const torso = new THREE.Group(); torso.position.y = 0.1 * s; hips.add(torso);
    const side_ = o.pat ? MAT(0xffffff, { map: shirtTex(o.shirt, o.pat, o.pc, null, null, 'side') }) : mat(o.shirt);
    const front_ = o.pat || o.num != null ? MAT(0xffffff, { map: shirtTex(o.shirt, o.pat, o.pc, o.num, o.nc || '#fff', 'front') }) : mat(o.shirt);
    const back_ = o.num != null ? MAT(0xffffff, { map: shirtTex(o.shirt, o.pat, o.pc, o.num, o.nc || '#fff', 'back') }) : o.pat ? side_ : mat(o.shirt);
    const shirtMats = [side_, side_, mat(o.shirt), mat(o.shirt), front_, back_];
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.42 * s, 0.56 * s, 0.24 * s), shirtMats); chest.position.y = 0.28 * s; torso.add(chest);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.055 * s, 0.1 * s, 6), mat(o.skin)); neck.position.y = 0.6 * s; torso.add(neck);
    const head = new THREE.Group(); head.position.y = 0.73 * s; torso.add(head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.115 * s, T.seg + 2, T.seg), mat(o.skin)); skull.scale.set(0.92, 1.08, 1); head.add(skull);
    if (o.hair) { const hair = new THREE.Mesh(new THREE.SphereGeometry(0.121 * s, T.seg + 2, T.seg, 0, TAU, 0, Math.PI * (o.hairLen || 0.45)), mat(o.hair)); hair.scale.set(0.95, 1.1, 1.04); hair.position.set(0, 0.012 * s, -0.008 * s); head.add(hair); }
    const arms = [], legs = [];
    for (const sd of [-1, 1]) {
      const sh = new THREE.Group(); sh.position.set(sd * 0.26 * s, 0.5 * s, 0); torso.add(sh);
      const up = new THREE.Mesh(cap(0.058 * s, 0.2 * s), mat(o.ref ? o.shirt : o.shirt)); sh.add(up);
      const el = new THREE.Group(); el.position.y = -0.31 * s; sh.add(el);
      const fo = new THREE.Mesh(cap(0.045 * s, 0.19 * s), mat(o.gk ? o.shirt : o.skin)); el.add(fo);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(o.gk ? 0.065 * s : 0.048 * s, 6, 5), mat(o.gk ? (o.glove || '#f5f5f5') : o.skin)); hand.position.y = -0.31 * s; el.add(hand);
      arms.push({ sh, el, sd });
      const hip = new THREE.Group(); hip.position.set(sd * 0.1 * s, 0, 0); hips.add(hip);
      const th = new THREE.Mesh(cap(0.075 * s, thighL - 0.12 * s), mat(o.skin)); hip.add(th);
      const thc = new THREE.Mesh(cap(0.08 * s, 0.1 * s), mat(o.shorts)); hip.add(thc);
      const kn = new THREE.Group(); kn.position.y = -thighL; hip.add(kn);
      const shn = new THREE.Mesh(cap(0.06 * s, shinL - 0.1 * s), mat(o.socks)); kn.add(shn);
      const ft = new THREE.Mesh(new THREE.BoxGeometry(0.1 * s, 0.07 * s, 0.26 * s), mat(o.boot || '#111111')); ft.position.set(0, -shinL + 0.02, 0.06 * s); kn.add(ft);
      legs.push({ hip, kn, sd });
    }
    if (o.flag) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.3), new THREE.MeshLambertMaterial({ color: o.flag, side: THREE.DoubleSide })); f.position.set(0.2, -0.38 * s, 0); arms[1].el.add(f); }
    root.traverse(c => { if (c.isMesh) { c.castShadow = true; } });
    let blob = null; if (blobM) { blob = new THREE.Mesh(blobG, blobM); blob.scale.set(0.9, 1, 0.9); blob.position.y = 0.02; root.add(blob); }
    return { root, hips, torso, head, arms, legs, s, legL, ph: Math.random() * 6, yaw: 0, kick: -9, head_: -9, vx: 0, vz: 0, blob };
  }
  const figs = new Map(); // m.id -> Figur
  const mkPlayer = (m, side, idx) => {
    const T0 = M.T[side]; const seed = (m.p && m.p.id) || m.id; const kit = KIT[side]; const gk = m.pos === 'TW';
    const no = typeof shirtNo === 'function' ? shirtNo(T0, m) : (idx + 1);
    const shirt = gk ? kit.gk : kit.shirt; const ks = !gk && kit.ks; const fg = ks ? ks.n : lumHex(shirt) > 0.6 ? '#111111' : '#ffffff';
    const skin = SKIN[hsh(seed + 's') % SKIN.length]; const hair = rnd01(seed, 'b') < 0.06 ? null : HAIR[hsh(seed + 'hc') % HAIR.length];
    const f = makeFigure({ shirt, shorts: gk ? shirt : kit.shorts, socks: gk ? shirt : kit.socks, skin, hair, hairLen: 0.35 + rnd01(seed, 'hl') * 0.25, num: no, nc: fg, pat: ks && ks.pat, pc: ks && ks.pc, h: heightFor(m.pos, seed), gk, glove: gk ? '#f0f0f0' : null, boot: ['#111111', '#f2f2f2', '#ff4f2e', '#1fb6ff', '#ffd400'][hsh(seed + 'bt') % 5] });
    f.gk = gk; f.side = side; f.m = m; scene.add(f.root); return f;
  };
  const refs = [makeFigure({ shirt: K.ref || '#111111', shorts: '#111111', socks: '#111111', skin: SKIN[2], hair: HAIR[0], h: 1.82, ref: true }),
    makeFigure({ shirt: K.ref || '#111111', shorts: '#111111', socks: '#111111', skin: SKIN[0], hair: HAIR[2], h: 1.78, ref: true, flag: 0xffd400 }),
    makeFigure({ shirt: K.ref || '#111111', shorts: '#111111', socks: '#111111', skin: SKIN[4], hair: HAIR[5], h: 1.8, ref: true, flag: 0xffd400 })];
  refs.forEach(r => scene.add(r.root));
  // Mehrballsystem: Hütchen mit Ersatzbällen an den Seitenlinien und hinter den Toren, dazu Balljungen und -mädchen an der Bande
  { const coneG = new THREE.CylinderGeometry(0.06, 0.17, 0.32, 10), coneM = MAT('#ff6a00'), spare = new THREE.SphereGeometry(0.11, 14, 10), spareM = MAT(0xffffff, { map: ballTex(), roughness: 0.45 });
    const spots = []; for (const x of [-36, -18, 0, 18, 36]) for (const z of [WZ(0) - 2.4, WZ(PW) + 2.4]) spots.push([x, z]);
    for (const x of [WX(0) - 3, WX(PL) + 3]) for (const z of [-13, 13]) spots.push([x, z]);
    for (const [x, z] of spots) { const c = new THREE.Mesh(coneG, coneM); c.position.set(x, 0.16, z); c.castShadow = true; scene.add(c); const bb = new THREE.Mesh(spare, spareM); bb.position.set(x, 0.39, z); bb.castShadow = true; scene.add(bb); }
    const kidCols = ['#2b3a55', '#2b3a55']; const kids = [[-27, WZ(0) - 3.6], [27, WZ(0) - 3.6], [-27, WZ(PW) + 3.6], [27, WZ(PW) + 3.6], [WX(0) - 4.2, -22], [WX(0) - 4.2, 22], [WX(PL) + 4.2, -22], [WX(PL) + 4.2, 22]];
    kids.forEach(([x, z], i) => { const k = makeFigure({ shirt: kidCols[0], shorts: kidCols[1], socks: '#111111', skin: SKIN[i % SKIN.length], hair: HAIR[i % HAIR.length], h: 1.45 }); k.root.position.set(x, 0, z); k.root.rotation.y = Math.atan2(-x, -z); k.legs.forEach(L => { L.hip.rotation.x = -1.45; L.kn.rotation.x = 1.5; }); k.hips.position.y = 0.42; k.arms.forEach(A2 => { A2.sh.rotation.x = -0.5; }); scene.add(k.root); }); }

  // Ball
  const ballT = ballTex(); const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 12), MAT(0xffffff, { map: ballT, roughness: 0.45 })); ball.castShadow = true; scene.add(ball);
  const bshadow = new THREE.Mesh(blobG, new THREE.MeshBasicMaterial({ map: blobT || blobTex(), transparent: true, depthWrite: false, opacity: 0.8 })); bshadow.scale.set(0.35, 1, 0.35); scene.add(bshadow);

  // ---------- Kamera ----------
  const S0 = (typeof G !== 'undefined' && G.settings) || {}; let camMode = S0.cam3d || 'tv';
  const CAMS = { tv: 'TV', nah: 'Nah', hinter: 'Hinter dem Tor', hoch: 'Taktik' };
  const cam = { x: 0, y: 25, z: -66, tx: 0, ty: 0, tz: 0, hf: 38 };
  // Größe/Drehung der Bühne (Querformat erzwingen, wenn das Handy hochkant bleibt)
  let rot = false, W = 0, Hh = 0;
  const layout = () => {
    const vw = window.innerWidth, vh = window.innerHeight; rot = vh > vw * 1.05;
    W = rot ? vh : vw; Hh = rot ? vw : vh;
    stage.style.width = W + 'px'; stage.style.height = Hh + 'px';
    stage.style.transform = rot ? `translate(${vw}px,0) rotate(90deg)` : 'none';
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, T.pr)); renderer.setSize(W, Hh, false);
    camera.aspect = W / Hh; camera.updateProjectionMatrix();
  };
  layout(); window.addEventListener('resize', layout);
  if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', layout);

  // ---------- Menü ----------
  let menuOn = false; const menu = $q('.menu');
  const SP = [['Echtzeit', 1], ['3×', 3], ['10×', 10], ['Normal', 45]];
  const drawMenu = () => {
    const L2 = UI.live; if (!L2) return; const sp = L2.mode === 'hl' ? L2.hlSpeed : L2.speed;
    menu.innerHTML = `<button data-a="2d">◧ 2D</button><span class="sep"></span><button data-a="play">${L2.playing ? '⏸' : '▶'}</button>${SP.map(([n, v]) => `<button data-sp="${v}" class="${sp === v ? 'on' : ''}">${n}</button>`).join('')}<span class="sep"></span><button data-a="cam">🎥 ${CAMS[camMode]}</button><button data-a="gfx">⚙️ Grafik: ${(S0.gfx3d || 'auto') === 'auto' ? 'Auto (' + TIERS[tierK].n + ')' : TIERS[tierK].n}</button><span class="sep"></span><button data-a="x">✕ Schließen</button>`;
  };
  menu.addEventListener('click', ev => { ev.stopPropagation(); const b = ev.target.closest('button'); if (!b) return; const L2 = UI.live; if (!L2) return;
    if (b.dataset.sp) { const v = +b.dataset.sp; if (L2.mode === 'hl') L2.hlSpeed = v; else { L2.speed = v; if (G.settings) G.settings.speed3d = v; } }
    const a = b.dataset.a;
    if (a === 'play') { L2.playing = !L2.playing; L2.tickT = performance.now(); }
    if (a === 'cam') { const ks = Object.keys(CAMS); camMode = ks[(ks.indexOf(camMode) + 1) % ks.length]; G.settings.cam3d = camMode; }
    if (a === 'gfx') { const ks = ['auto', 'low', 'mid', 'high', 'ultra']; const cur = G.settings.gfx3d || 'auto'; G.settings.gfx3d = ks[(ks.indexOf(cur) + 1) % ks.length]; if (typeof save === 'function') save(); close3D(true); open3D(); return; }
    if (a === '2d' || a === 'x') { L2.tab = '2d'; close3D(); if (typeof renderLive === 'function') renderLive(true); return; }
    if (typeof save === 'function') save(); drawMenu(); });
  root.addEventListener('click', () => { menuOn = !menuOn; menu.style.display = menuOn ? 'flex' : 'none'; if (menuOn) drawMenu(); $q('.hint').style.opacity = 0; });
  setTimeout(() => { const h = $q('.hint'); if (h) h.style.opacity = 0; }, 3500);
  { const hc = $q('.bug .chip.h'), ac = $q('.bug .chip.a'); hc.style.background = K.h; ac.style.background = K.a; $q('.hn').textContent = (H && H.short || 'HEIM').slice(0, 3).toUpperCase(); $q('.an').textContent = (A && A.short || 'GAST').slice(0, 3).toUpperCase(); }

  // ---------- Animation ----------
  const tmpV = new THREE.Vector3();
  function pose(f, sp, dt, now) {
    const a = cl(sp / 7.5, 0, 1); const stride = 0.95 + sp * 0.13;
    f.ph += sp * dt / stride * Math.PI; const p = f.ph;
    const kickT = now - f.kick; const kicking = kickT >= 0 && kickT < 0.42;
    const hdT = now - f.head_; const heading = hdT >= 0 && hdT < 0.55;
    // Beine
    for (const L of f.legs) {
      const q = p + (L.sd > 0 ? 0 : Math.PI); const sw = Math.sin(q);
      let hx = -sw * (0.15 + 0.8 * a), kx = Math.max(0, Math.cos(q)) * (0.25 + 1.25 * a) + 0.05;
      if (sp < 0.25) { hx = 0; kx = f.gk ? 0.35 : 0.05; }
      if (kicking && L.sd > 0) { const k = kickT / 0.42; hx = k < 0.45 ? lerp(0, 0.9, k / 0.45) : lerp(0.9, -1.25, Math.min(1, (k - 0.45) / 0.3)); kx = k < 0.45 ? lerp(0.2, 1.4, k / 0.45) : lerp(1.4, 0.15, Math.min(1, (k - 0.45) / 0.25)); }
      L.hip.rotation.x = hx; L.kn.rotation.x = kx;
    }
    // Arme gegengleich
    for (const R2 of f.arms) { const q = p + (R2.sd > 0 ? Math.PI : 0); R2.sh.rotation.x = Math.sin(q) * (0.1 + 0.75 * a); R2.sh.rotation.z = R2.sd * (0.08 + (f.gk && sp < 2 ? 0.35 : 0)); R2.el.rotation.x = -(0.35 + 1.0 * a); if (kicking) R2.sh.rotation.z = R2.sd * 0.55; }
    // Oberkörper, Federn
    const lean = 0.04 + 0.2 * a + (f.gk && sp < 1 ? 0.18 : 0) + (kicking ? -0.15 : 0) + (heading ? 0.2 * Math.sin(hdT / 0.55 * Math.PI) : 0);
    f.torso.rotation.x = lean;
    const bob = Math.abs(Math.sin(p)) * 0.06 * a; const crouch = f.gk && sp < 1 ? -0.12 * f.s : 0;
    const jump = heading ? Math.sin(hdT / 0.55 * Math.PI) * 0.45 : 0;
    f.hips.position.y = f.legL + 0.02 + bob + crouch + jump;
    if (f.blob) { f.blob.position.y = 0.02 - jump; f.blob.scale.setScalar(0.9 - jump * 0.6); }
  }

  // ---------- Hauptschleife ----------
  const frameAt = (F, half, now) => { let i1 = F.length - 1; while (i1 > 0 && (F[i1].h > half || (F[i1].h === half && F[i1].c > now))) i1--; return i1; };
  let lastI = -1, lastT = performance.now(), excite = 0, banKey = '', spinX = 0, spinZ = 0, prevB = null;
  const prevCar = new Map();
  function tick() {
    if (!R) return; R.raf = requestAnimationFrame(tick);
    const L2 = (typeof UI !== 'undefined' && UI.live);
    if (!L2 || UI.view !== viewLive || L2.tab !== '3d') { close3D(); return; }
    const M2 = L2.Ms[L2.focus]; if (M2 !== M) { close3D(true); open3D(); return; }
    const tNow = performance.now(); const dtR = Math.min(0.1, (tNow - lastT) / 1000); lastT = tNow;
    let now = L2.clock;
    if (L2.rp) { now = L2.rp.from + (tNow - L2.rp.t0) / 1000 * L2.rp.sp; if (now > L2.rp.to) { L2.rp = null; now = L2.clock; L2.tickT = tNow; } }
    else if (L2.playing && L2.tickT && (L2.mode === 'full' || L2.inScene)) now = L2.clock + Math.min(0.1, (tNow - L2.tickT) / 1000) * (L2.mode === 'full' ? L2.speed : L2.hlSpeed);
    const F = M.sf; if (!F || !F.length) { renderer.render(scene, camera); return; }
    const i1 = frameAt(F, L2.half, now); const f0 = F[i1], f1 = F[Math.min(F.length - 1, i1 + 1)];
    const span = f1 !== f0 && f1.h === f0.h ? Math.max(0.01, f1.c - f0.c) : 1; const k = f1 !== f0 && f1.h === f0.h ? cl((now - f0.c) / span, 0, 1) : 0;
    const gameDt = Math.max(0, Math.min(1, (L2.rp ? L2.rp.sp : (L2.playing ? (L2.mode === 'full' ? L2.speed : L2.hlSpeed) : 0)) * dtR));
    // Schuss/Pass erkennen: Ballführender verliert den Ball -> Schussbewegung
    if (i1 !== lastI) { for (let j = Math.max(1, i1 - 3); j <= i1; j++) { const a = F[j - 1], b = F[j]; if (a && b && a.car && a.car !== b.car) { const f = figs.get(a.car); if (f) f.kick = b.c - 0.12; } } lastI = i1; }
    // Spieler
    const seen = new Set();
    for (let s = 0; s < 2; s++) { const Tt = M.T[s]; Tt.pl.forEach((m, j) => {
      if (j >= f0.n[s] || j >= f1.n[s]) return; const o0 = 2 * (s ? f0.n[0] + j : j), o1 = 2 * (s ? f1.n[0] + j : j);
      const x0 = f0.p[o0], y0 = f0.p[o0 + 1], x1 = f1.p[o1], y1 = f1.p[o1 + 1]; if (x0 !== x0 || x1 !== x1) return;
      let f = figs.get(m.id); if (!f) { f = mkPlayer(m, s, j); figs.set(m.id, f); }
      seen.add(m.id);
      const X = WX(lerp(y0, y1, k)), Z = WZ(lerp(x0, x1, k));
      const vx = (y1 - y0) / span, vz = (x1 - x0) / span; const sp = Math.hypot(vx, vz);
      f.root.position.set(X, 0, Z); f.root.visible = true;
      // Blickrichtung: in Laufrichtung, im Stehen zum Ball
      const bxw = WX(f0.b[1]), bzw = WZ(f0.b[0]); const toBall = Math.atan2(bxw - X, bzw - Z); let yawT = sp > 3.2 || f0.car === m.id ? Math.atan2(vx, vz) : sp > 0.7 ? (() => { const mv = Math.atan2(vx, vz); let d = ((toBall - mv + Math.PI) % TAU + TAU) % TAU - Math.PI; return Math.abs(d) < 1.9 ? mv + d * 0.5 : toBall; })() : toBall; /* wer langsam läuft, behält den Ball im Blick (auch rückwärts/seitwärts) */
      let dy = ((yawT - f.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI; f.yaw += dy * Math.min(1, gameDt * 6 + dtR * 2); f.root.rotation.y = f.yaw;
      // Kopfball: hoher Ball am Kopf
      const bz0 = f0.b[2] || 0; if (bz0 > 1.4 && bz0 < 3 && Math.hypot(WX(f0.b[1]) - X, WZ(f0.b[0]) - Z) < 1.2 && now - f.head_ > 0.8) f.head_ = now;
      pose(f, f.m && f0.car === m.id ? Math.max(sp, 1.5) : sp, gameDt, now);
    }); }
    for (const [id, f] of figs) if (!seen.has(id)) f.root.visible = false;
    // Schiedsrichter und Assistenten
    if (f0.r && f1.r) { const rr = [0, 1, 2, 3].map(i => lerp(f0.r[i], f1.r[i], k)); const pr = R.refPrev || rr; const rvx = (rr[1] - pr[1]) / Math.max(1e-3, gameDt), rvz = (rr[0] - pr[0]) / Math.max(1e-3, gameDt); R.refPrev = rr;
      const ps = [[WX(rr[1]), WZ(rr[0])], [WX(rr[2]), WZ(0) - 1.0], [WX(rr[3]), WZ(PW) + 1.0]];
      refs.forEach((f, i) => { const [X, Z] = ps[i]; const ox = f.root.position.x, oz = f.root.position.z; f.root.position.set(X, 0, Z); const sp = gameDt > 0 ? Math.min(9, Math.hypot(X - ox, Z - oz) / gameDt) : 0;
        const yawT = i === 0 ? (sp > 0.8 ? Math.atan2(X - ox, Z - oz) : Math.atan2(WX(f0.b[1]) - X, WZ(f0.b[0]) - Z)) : (i === 1 ? 0 : Math.PI); let dy = ((yawT - f.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI; f.yaw += dy * Math.min(1, dtR * 5); f.root.rotation.y = f.yaw; pose(f, sp, gameDt, now);
        if (i > 0) { const off = f0.call && /Abseits/i.test(f0.call); f.arms[1].sh.rotation.x = off ? -1.45 : f.arms[1].sh.rotation.x; } }); }
    // Ball
    const bx = lerp(f0.b[0], f1.b[0], k), by = lerp(f0.b[1], f1.b[1], k), bz = Math.max(0, lerp(f0.b[2] || 0, f1.b[2] || 0, k));
    const BX = WX(by), BZ = WZ(bx);
    if (prevB) { const dx = BX - prevB[0], dz = BZ - prevB[1]; spinX += dz / 0.11; spinZ -= dx / 0.11; }
    prevB = [BX, BZ]; ball.position.set(BX, 0.11 + bz, BZ); ball.rotation.set(spinX, 0, spinZ);
    bshadow.position.set(BX + bz * 0.25, 0.025, BZ + bz * 0.1); bshadow.scale.setScalar(Math.max(0.15, 0.38 - bz * 0.03)); bshadow.material.opacity = Math.max(0.15, 0.8 - bz * 0.08);
    // Netz: der Ball drückt das Netz nach hinten, danach schwingt es aus
    for (const N of nets) { const inG = N.sx < 0 ? BX < WX(0) + 0.3 : BX > WX(PL) - 0.3; const P = N.geo.attributes.position.array; const B = N.base;
      const lx = BX - WX(N.x0), ly = 0.11 + bz, lz = BZ;
      for (let i = 0; i < P.length; i += 3) {
        if (inG && Math.abs(lz) < 4.2 && ly < 2.8) { const dd = Math.hypot(B[i] + N.d[i] - lx, B[i + 1] - ly, B[i + 2] - lz); if (dd < 0.9) { const push = (0.9 - dd) * 1.4; N.v[i] += push * N.sx * 3 * dtR * 20; } }
        N.v[i] += (-N.d[i] * 60 - N.v[i] * 4.5) * dtR; N.d[i] += N.v[i] * dtR; P[i] = B[i] + N.d[i];
      }
      N.geo.attributes.position.needsUpdate = true; }
    // Eckfahnen flattern
    const tS = tNow / 1000; for (const fl of flags) { const P = fl.f.geometry.attributes.position.array; for (let i = 0; i < P.length; i += 3) { const u = fl.base[i] / 0.45; P[i + 2] = Math.sin(tS * 6 + fl.ph + u * 4) * 0.06 * u; } fl.f.geometry.attributes.position.needsUpdate = true; }
    // LED-Banden laufen (ab „Mittel“)
    if (tierK !== 'low') for (const t of boards) t.offset.x = (tS * 0.02) % 1;
    // Stimmung: Tor = Jubel, Großchance = Aufstehen
    const goalNow = M.ev.find(e => e.t === 'goal' && e.h === L2.half && now >= e.c && now - e.c < 9);
    const chance = M.ev.find(e => (e.t === 'save' || e.t === 'post' || e.t === 'miss') && e.h === L2.half && now >= e.c && now - e.c < 2.5 && (e.xg || 0) > 0.2);
    excite = lerp(excite, goalNow ? 1 : chance ? 0.45 : 0.04, Math.min(1, dtR * 3)); crowdU.excite.value = excite; crowdU.time.value = tS;
    // Kamera
    const mode = L2.rp ? 'nah' : camMode; const att = f0.car ? (M.T[0].pl.some(m => m.id === f0.car) ? 0 : 1) : (R.att != null ? R.att : 0); R.att = att;
    let px, py, pz, tx = BX, ty = 0.4 + bz * 0.35, tz = BZ * 0.55, hf = 38;
    if (mode === 'tv') { px = cl(BX * 0.12, -6, 6); py = 21; pz = WZ(0) - 30; hf = 34 - Math.min(6, Math.abs(BX) * 0.1); tz = BZ * 0.6 + 1; } /* Führungskamera auf der Haupttribüne an der Mittellinie: schwenkt nur und zoomt ein wenig, wie im Fernsehen */
    else if (mode === 'nah') { px = cl(BX * 0.95, -48, 48); py = 10; pz = WZ(0) - 14; hf = 24; tz = BZ * 0.75; }
    else if (mode === 'hoch') { px = cl(BX * 0.6, -30, 30); py = 45; pz = WZ(0) - 30; hf = 62; tz = 0; tx = BX * 0.7; }
    else { const dir = att === 0 ? 1 : -1; px = WX(dir > 0 ? PL : 0) + dir * 22; py = 9; pz = BZ * 0.45; tx = BX + dir * 6; tz = BZ; hf = 48; }
    const sm = Math.min(1, dtR * (L2.rp ? 4 : 2.2));
    cam.x = lerp(cam.x, px, sm); cam.y = lerp(cam.y, py, sm); cam.z = lerp(cam.z, pz, sm); cam.tx = lerp(cam.tx, tx, sm * 1.3); cam.ty = lerp(cam.ty, ty, sm); cam.tz = lerp(cam.tz, tz, sm); cam.hf = lerp(cam.hf, hf, sm * 0.6);
    camera.position.set(cam.x, cam.y, cam.z); camera.lookAt(cam.tx, cam.ty, cam.tz);
    const vf = 2 * Math.atan(Math.tan(cam.hf * Math.PI / 360) / camera.aspect) * 180 / Math.PI; if (Math.abs(camera.fov - vf) > 0.01) { camera.fov = vf; camera.updateProjectionMatrix(); }
    crowdU.psize.value = 1.15 * Hh * renderer.getPixelRatio() / (2 * Math.tan(camera.fov * Math.PI / 360)); /* ein Zuschauer ist gut einen Meter groß im Bild */
    if (T.shadows) { sun.target.position.set(cam.tx, 0, cam.tz * 0.5); sun.position.set(cam.tx + (night ? -40 : -60), night ? 90 : 70, (night ? -55 : 45)); }
    // Einblendungen
    hud(L2, now, f0);
    renderer.render(scene, camera);
  }
  function hud(L2, now, f0) {
    const sc = typeof liveScoreTxt === 'function' ? liveScoreTxt(M, L2) : M.sc; $q('.sc').textContent = `${sc[0]}:${sc[1]}`;
    const st = L2.ht ? 'HZ' : L2.done ? 'Ende' : (typeof clockTxt === 'function' ? clockTxt(L2.half, Math.min(now, M.clock + 0.1)) : '');
    const m = /^(\d+:\d+)(?:\s*\+(.*))?$/.exec(st); $q('.clk').textContent = m ? m[1] : st; const add = $q('.add'); if (m && m[2]) { add.style.display = 'flex'; add.textContent = '+' + m[2]; } else add.style.display = 'none';
    // Bauchbinde: Tor oder Karte
    let ban = '', cls = '';
    const g = M.ev.find(e => e.t === 'goal' && e.h === L2.half && now >= e.c + 1.5 && now - e.c < 9);
    if (g) { const p = G.players[g.p]; const C = g.side === 0 ? H : A; ban = `<span class="big">TOR</span><span>${esc0(p ? (p.fn ? p.fn[0] + '. ' : '') + p.ln : '')}</span><span style="opacity:.7">${esc0(C ? C.short : '')} · ${typeof minuteTxt === 'function' ? minuteTxt(L2.half, g.c) : ''}</span>`; cls = 'goal'; }
    else { const c = M.ev.find(e => (e.t === 'yel' || e.t === 'red' || e.t === 'gelbrot') && e.h === L2.half && now >= e.c + 2.2 && now <= e.c + 7);
      if (c) { const p = G.players[c.p]; const cols = c.t === 'yel' ? ['#ffd400'] : c.t === 'red' ? ['#e8212b'] : ['#ffd400', '#e8212b']; ban = cols.map(x => `<span class="card" style="background:${x}"></span>`).join('') + `<span>${esc0(p ? p.ln : '')}</span><span style="opacity:.7">${esc0((c.side === 0 ? H : A) ? (c.side === 0 ? H : A).short : '')}</span>`; } }
    const key = ban; if (key !== banKey) { banKey = key; const b = $q('.ban'); b.className = 'ban ' + cls; b.innerHTML = ban; b.style.display = ban ? 'flex' : 'none'; }
    const tag = $q('.tag'); const tt = L2.rp ? '🔁 WIEDERHOLUNG' : (L2.mode === 'hl' && !L2.inScene && L2.playing ? '⏩ VORSPULEN' : ''); if (tag.textContent !== tt) { tag.textContent = tt; tag.style.display = tt ? 'block' : 'none'; }
    const msg = $q('.msg'); const mt = L2.ht ? `Halbzeit<b>${sc[0]} : ${sc[1]}</b>` : L2.done ? `Abpfiff<b>${sc[0]} : ${sc[1]}</b>` : '';
    if (msg.dataset.k !== mt) { msg.dataset.k = mt; msg.innerHTML = mt ? mt + '<div style="font-size:12px;font-weight:600;margin-top:8px;opacity:.8">Tippen → Menü → ✕ Schließen, um weiterzumachen</div>' : ''; msg.style.display = mt ? 'block' : 'none'; }
  }
  const esc0 = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  if (L.spd2d == null) { L.spd2d = L.speed; L.speed = ((typeof G !== 'undefined' && G.settings) && G.settings.speed3d) || 1; } /* 3D läuft standardmäßig in Echtzeit wie im Fernsehen */
  R = { root, renderer, scene, layout, raf: 0, refPrev: null, att: null };
  R.raf = requestAnimationFrame(tick);
  window.KP3D_R = R;
}

export function close3D(keepFs) {
  if (!R) return; cancelAnimationFrame(R.raf);
  window.removeEventListener('resize', R.layout);
  try { R.renderer.dispose(); R.renderer.forceContextLoss && R.renderer.forceContextLoss(); } catch (e) { }
  R.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); } });
  R.root.remove(); R = null; window.KP3D_R = null;
  if (!keepFs) { try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) { } try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen(); } catch (e) { } }
  if (!keepFs && (typeof UI !== 'undefined' && UI.live) && UI.live.spd2d != null) { UI.live.speed = UI.live.spd2d; UI.live.spd2d = null; }
}

window.KP3D = { open3D, close3D };
