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
  'Real Madrid': { s: '#ffffff', h: '#ffffff', st: '#ffffff', n: '#1c1c1c' },
};
// Trikot-Flächen: Brust vorne, Rücken mit Nummer, Seiten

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
#l3d .wipe{position:absolute;inset:0;pointer-events:none;overflow:hidden;visibility:hidden}
#l3d .wipe i{position:absolute;top:-10%;height:120%;width:60%;left:-70%;transform:skewX(-18deg);background:var(--wc,#2ee59d)}
#l3d .wipe i:nth-child(2){background:#0d1118;width:50%}#l3d .wipe i:nth-child(3){background:var(--wc2,#f2f2f2);width:8%}
#l3d .wipe b{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);color:#fff;font-weight:900;font-size:26px;letter-spacing:3px;opacity:0}
#l3d .wipe.go{visibility:visible}#l3d .wipe.go i{animation:kpw .62s cubic-bezier(.6,0,.4,1) forwards}#l3d .wipe.go i:nth-child(2){animation-delay:.05s}#l3d .wipe.go i:nth-child(3){animation-delay:.1s}#l3d .wipe.go b{animation:kpwb .62s forwards}
@keyframes kpw{0%{left:-70%}100%{left:130%}}@keyframes kpwb{0%,25%{opacity:0}45%,60%{opacity:1}80%,100%{opacity:0}}
#l3d .var{position:absolute;right:2.2%;bottom:8%;display:none;align-items:center;gap:10px;max-width:55%;background:rgba(13,17,24,.94);color:#fff;padding:8px 14px;border-radius:8px;font-size:13px;font-weight:600;border-left:5px solid #7b5cff}#l3d .var b{background:#7b5cff;color:#fff;padding:3px 7px;border-radius:4px;font-size:13px;letter-spacing:1px}
#l3d .pso{position:absolute;left:50%;top:4%;transform:translateX(-50%);display:none;align-items:center;gap:8px;background:rgba(13,17,24,.94);color:#fff;padding:6px 12px;border-radius:8px;font-weight:800;font-size:13px}#l3d .pso .r{display:flex;gap:3px}#l3d .pso i{width:11px;height:11px;border-radius:50%;border:1.5px solid rgba(255,255,255,.5);display:inline-block}#l3d .pso .n{font-size:16px;padding:0 6px}
#l3d .lineup{position:absolute;right:2.5%;top:12%;display:none;gap:8px}#l3d .lineup .col{background:rgba(13,17,24,.92);color:#fff;padding:8px 12px;border-radius:8px;font-size:11.5px;line-height:1.5;min-width:130px}#l3d .lineup .hd{font-weight:800;font-size:12.5px;border-left:4px solid;padding-left:6px;margin-bottom:4px}#l3d .lineup b{display:inline-block;width:20px;color:#2ee59d}
#l3d .load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700}
</style><div class="stage"><canvas></canvas>
<div class="bug"><span class="clk">00:00</span><span class="tm"><span class="chip h"></span><span class="hn">HEI</span></span><span class="sc">0:0</span><span class="tm last"><span class="an">GAS</span><span class="chip a"></span></span><span class="add"></span></div>
<div class="wipe"><i></i><i></i><i></i><b>KABINENPREDIGT</b></div><div class="ban"></div><div class="var"></div><div class="pso"></div><div class="lineup"></div><div class="tag"></div><div class="msg"></div><div class="hint">Tippen für Menü</div><div class="menu"></div></div>`;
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
  const buildOf = p => p && p.a && typeof AI !== 'undefined' ? cl(0.93 + ((p.a[AI.kra] || 60) - 60) / 380, 0.88, 1.1) : 1;
  const heightOf = (m, seed) => { if (m && m.p && typeof pHeight === 'function') return pHeight(m.p) / 100; const base = { TW: 1.9, IV: 1.88, ZDM: 1.84, ST: 1.84, ZM: 1.8, LV: 1.79, RV: 1.79, ZOM: 1.77, LA: 1.76, RA: 1.76, LM: 1.77, RM: 1.77 }[m && m.pos] || 1.8; return base + (rnd01(seed, 'h') - 0.5) * 0.12; };
  // Trikot als Rundum-Textur für einen ovalen Oberkörper: Mitte = Rücken mit Nummer, Ränder = Brust mit kleiner Nummer
  function shirtWrap(col, pat, pc, no, nc) {
    return canvasTex(256, 128, (g, w, h) => {
      g.fillStyle = col; g.fillRect(0, 0, w, h);
      if (pat === 'ring') { g.fillStyle = pc; g.fillRect(0, h * 0.3, w, h * 0.16); }
      else if (pat === 'hoops') { g.fillStyle = pc; for (let y = 0; y < h; y += h / 6) g.fillRect(0, y, w, h / 12); }
      else if (pat === 'stripes') { g.fillStyle = pc; for (let x = w / 20; x < w; x += w / 10) g.fillRect(x, 0, w / 20, h); }
      // Seitennähte leicht dunkler – wirkt plastischer
      const sh = g.createLinearGradient(0, 0, w, 0); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(0.25, 'rgba(0,0,0,0.13)'); sh.addColorStop(0.5, 'rgba(0,0,0,0)'); sh.addColorStop(0.75, 'rgba(0,0,0,0.13)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, 0, w, h);
      if (no != null) { g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = nc; g.font = '900 64px system-ui, sans-serif'; if (pat === 'ring') { g.strokeStyle = col; g.lineWidth = 5; g.strokeText(String(no), w / 2, h * 0.5); } g.fillText(String(no), w / 2, h * 0.5);
        g.font = '900 17px system-ui, sans-serif'; g.fillText(String(no), 0, h * 0.62); g.fillText(String(no), w, h * 0.62); }
    });
  }
  // Gesicht als Textur auf dem Kopf (Augen, Brauen, Mund) – kostet keine zusätzlichen Zeichenaufrufe
  const faceCache = {};
  const faceMat = skin => faceCache[skin] || (faceCache[skin] = MAT(0xffffff, { map: canvasTex(128, 64, (g, w, h) => {
    g.fillStyle = skin; g.fillRect(0, 0, w, h); const cx = w * 0.25, dark = lumHex(skin) < 0.45;
    g.fillStyle = dark ? '#1a1210' : '#3a2a22'; for (const sd of [-1, 1]) { g.fillRect(cx + sd * 6.5 - 3.5, h * 0.4, 7, 1.6); }
    for (const sd of [-1, 1]) { g.fillStyle = '#f4f1ec'; g.beginPath(); g.ellipse(cx + sd * 6.5, h * 0.47, 3, 1.7, 0, 0, TAU); g.fill(); g.fillStyle = '#2a1c14'; g.beginPath(); g.arc(cx + sd * 6.5, h * 0.47, 1.5, 0, TAU); g.fill(); }
    g.fillStyle = dark ? 'rgba(0,0,0,0.35)' : 'rgba(120,40,40,0.45)'; g.fillRect(cx - 4, h * 0.64, 8, 1.6);
  }) }));
  const bootG = (() => { const g = new THREE.CapsuleGeometry(0.045, 0.15, 3, 8); g.rotateX(Math.PI / 2); g.scale(1, 0.75, 1); return g; })();
  function makeFigure(o) { // o: {shirt, shorts, socks, skin, hair, num, nc, pat, pc, h, w, gk, ref, flag}
    const s = o.h / 1.8, w = o.w || 1; const root = new THREE.Group(); const sg = T.seg;
    const thighL = 0.45 * s, shinL = 0.42 * s, legL = thighL + shinL + 0.06 * s;
    const hips = new THREE.Group(); hips.position.y = legL; root.add(hips);
    const shG = new THREE.CylinderGeometry(0.16 * s * w, 0.175 * s * w, 0.24 * s, sg * 2); shG.scale(1, 1, 0.72);
    const shorts = new THREE.Mesh(shG, mat(o.shorts)); shorts.position.y = 0.03 * s; hips.add(shorts);
    const torso = new THREE.Group(); torso.position.y = 0.12 * s; hips.add(torso);
    const tG = new THREE.CylinderGeometry(0.2 * s * w, 0.158 * s * w, 0.5 * s, sg * 2, 1); tG.scale(1, 1, 0.62);
    const wrap = o.num != null || o.pat ? MAT(0xffffff, { map: shirtWrap(o.shirt, o.pat, o.pc, o.num, o.nc || '#fff') }) : mat(o.shirt);
    const chest = new THREE.Mesh(tG, [wrap, mat(o.shirt), mat(o.shirt)]); chest.position.y = 0.26 * s; torso.add(chest);
    for (const sd of [-1, 1]) { const sp = new THREE.Mesh(new THREE.SphereGeometry(0.08 * s * w, sg, sg - 2), mat(o.shirt)); sp.scale.set(1, 0.8, 0.85); sp.position.set(sd * 0.195 * s * w, 0.49 * s, 0); torso.add(sp); }
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.058 * s, 0.11 * s, 8), mat(o.skin)); neck.position.y = 0.56 * s; torso.add(neck);
    const head = new THREE.Group(); head.position.y = 0.69 * s; torso.add(head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.108 * s, sg + 2, sg), faceMat(o.skin)); skull.scale.set(0.9, 1.06, 1); head.add(skull);
    const fine = T.seg >= 10; /* Gesichtsdetails nur ab „Hoch“ – spart auf dem Handy Zeichenaufrufe */
    if (fine) { const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.08 * s, sg, sg - 2), mat(o.skin)); jaw.scale.set(0.95, 0.75, 1); jaw.position.set(0, -0.055 * s, 0.018 * s); head.add(jaw);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.017 * s, 0.045 * s, 5), mat(o.skin)); nose.rotation.x = Math.PI / 2; nose.position.set(0, -0.01 * s, 0.11 * s); head.add(nose);
    for (const sd of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.022 * s, 6, 5), mat(o.skin)); ear.scale.set(0.5, 1, 0.8); ear.position.set(sd * 0.097 * s, -0.005 * s, -0.005 * s); head.add(ear); } }
    if (o.hair) { const hair = new THREE.Mesh(new THREE.SphereGeometry(0.115 * s, sg + 2, sg, 0, TAU, 0, Math.PI * (o.hairLen || 0.45)), mat(o.hair)); hair.scale.set(0.94, 1.06, 1.04); hair.position.set(0, 0.012 * s, -0.01 * s); hair.rotation.x = -0.25; head.add(hair); }
    const arms = [], legs = [];
    for (const sd of [-1, 1]) {
      const sh = new THREE.Group(); sh.position.set(sd * 0.225 * s * w, 0.47 * s, 0); torso.add(sh);
      sh.add(new THREE.Mesh(cap(0.06 * s * w, 0.07 * s), mat(o.shirt))); // Ärmel
      const up = new THREE.Mesh(cap(0.048 * s * w, 0.19 * s), mat(o.gk || o.long ? o.shirt : o.skin)); sh.add(up);
      const el = new THREE.Group(); el.position.y = -0.29 * s; sh.add(el);
      el.add(new THREE.Mesh(cap(0.04 * s * w, 0.18 * s), mat(o.gk || o.long ? o.shirt : o.skin)));
      const hand = new THREE.Mesh(new THREE.SphereGeometry(o.gk ? 0.06 * s : 0.045 * s, 7, 6), mat(o.gk ? (o.glove || '#f5f5f5') : o.skin)); hand.scale.set(0.8, 1.15, 0.6); hand.position.y = -0.275 * s; el.add(hand);
      arms.push({ sh, el, sd, hand });
      const hip = new THREE.Group(); hip.position.set(sd * 0.092 * s * w, 0, 0); hips.add(hip);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.088 * s * w, 0.082 * s * w, 0.2 * s, sg), mat(o.shorts)); leg.position.y = -0.06 * s; hip.add(leg); // Hosenbein
      hip.add(new THREE.Mesh(cap(0.068 * s * w, thighL - 0.12 * s), mat(o.skin)));
      const kn = new THREE.Group(); kn.position.y = -thighL; hip.add(kn);
      kn.add(new THREE.Mesh(cap(0.054 * s, 0.05 * s), mat(o.skin)));
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.056 * s, 0.04 * s, shinL - 0.08 * s, sg), mat(o.socks)); sock.position.y = -0.07 * s - (shinL - 0.08 * s) / 2; kn.add(sock);
      const an = new THREE.Group(); an.position.y = -shinL; kn.add(an);
      const boot = new THREE.Mesh(bootG, mat(o.boot || '#111111')); boot.scale.setScalar(s); boot.position.set(0, 0.03 * s, 0.05 * s); an.add(boot);
      legs.push({ hip, kn, an, sd });
    }
    let flagM = null, cardM = null;
    if (o.flag) { flagM = new THREE.Group(); const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.55, 5), mat('#222222')); stick.position.y = -0.2; flagM.add(stick); const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.28), new THREE.MeshLambertMaterial({ color: o.flag, side: THREE.DoubleSide })); cloth.position.set(0.0, -0.33, 0.18); cloth.rotation.y = Math.PI / 2; flagM.add(cloth); flagM.position.y = -0.27 * s; arms[0].el.add(flagM); }
    if (o.ref) { cardM = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.18), new THREE.MeshBasicMaterial({ color: 0xffd400, side: THREE.DoubleSide, toneMapped: false })); /* etwas größer als echt, damit man sie in der Totalen erkennt */ cardM.position.set(0, -0.33 * s, 0.03); cardM.visible = false; arms[0].el.add(cardM); }
    root.rotation.order = 'YXZ'; /* Blickrichtung zuerst, dann Kippen (Fallen, Grätschen) um die eigene Achse */
    root.traverse(c => { if (c.isMesh) c.castShadow = true; });
    let blob = null; if (blobM) { blob = new THREE.Mesh(blobG, blobM); blob.scale.set(0.9, 1, 0.9); blob.position.y = 0.02; root.add(blob); }
    return { root, hips, torso, head, arms, legs, s, legL, ph: Math.random() * 6, yaw: 0, kick: -9, kpow: 0.7, recv: -9, head_: -9, kf: o.left ? 1 : -1, vx: 0, vz: 0, blob, flagM, flagArm: 0, cardM };
  }
  // Fahne in die andere Hand nehmen (Assistenten zeigen immer mit dem Arm auf der Seite, in die es geht)
  const flagTo = (f, ai) => { if (!f.flagM || f.flagArm === ai) return; f.arms[ai].el.add(f.flagM); f.flagArm = ai; };
  const figs = new Map(); // m.id -> Figur
  const mkPlayer = (m, side, idx) => {
    const T0 = M.T[side]; const seed = (m.p && m.p.id) || m.id; const kit = KIT[side]; const gk = m.pos === 'TW';
    const no = typeof shirtNo === 'function' ? shirtNo(T0, m) : (idx + 1);
    const shirt = gk ? kit.gk : kit.shirt; const ks = !gk && kit.ks; const fg = ks ? ks.n : lumHex(shirt) > 0.6 ? '#111111' : '#ffffff';
    const skin = SKIN[hsh(seed + 's') % SKIN.length]; const hair = rnd01(seed, 'b') < 0.06 ? null : HAIR[hsh(seed + 'hc') % HAIR.length];
    const f = makeFigure({ shirt, shorts: gk ? shirt : kit.shorts, socks: gk ? shirt : kit.socks, skin, hair, hairLen: 0.35 + rnd01(seed, 'hl') * 0.25, num: no, nc: fg, pat: ks && ks.pat, pc: ks && ks.pc, h: heightOf(m, seed), w: buildOf(m.p), left: m.p && m.p.ft === 'L', gk, glove: gk ? '#f0f0f0' : null, boot: ['#111111', '#f2f2f2', '#ff4f2e', '#1fb6ff', '#ffd400'][hsh(seed + 'bt') % 5] });
    f.gk = gk; f.side = side; f.m = m; f.jmp = m.p && m.p.a && typeof AI !== 'undefined' ? (m.p.a[AI.spr] || 60) / 100 : 0.6; scene.add(f.root); return f;
  };
  const refs = [makeFigure({ shirt: K.ref || '#111111', shorts: '#111111', socks: '#111111', skin: SKIN[2], hair: HAIR[0], h: 1.82, ref: true, boot: '#111111' }),
    makeFigure({ shirt: K.ref || '#111111', shorts: '#111111', socks: '#111111', skin: SKIN[0], hair: HAIR[2], h: 1.78, ref: true, flag: 0xffd400 }),
    makeFigure({ shirt: K.ref || '#111111', shorts: '#111111', socks: '#111111', skin: SKIN[4], hair: HAIR[5], h: 1.8, ref: true, flag: 0xffd400 })];
  refs.forEach(r => scene.add(r.root));
  const ballKids = [];
  // Mehrballsystem: Hütchen mit Ersatzbällen an den Seitenlinien und hinter den Toren, dazu Balljungen und -mädchen an der Bande
  { const coneG = new THREE.CylinderGeometry(0.06, 0.17, 0.32, 10), coneM = MAT('#ff6a00'), spare = new THREE.SphereGeometry(0.11, 14, 10), spareM = MAT(0xffffff, { map: ballTex(), roughness: 0.45 });
    const spots = []; for (const x of [-36, -18, 0, 18, 36]) for (const z of [WZ(0) - 2.4, WZ(PW) + 2.4]) spots.push([x, z]);
    for (const x of [WX(0) - 3, WX(PL) + 3]) for (const z of [-13, 13]) spots.push([x, z]);
    for (const [x, z] of spots) { const c = new THREE.Mesh(coneG, coneM); c.position.set(x, 0.16, z); c.castShadow = true; scene.add(c); const bb = new THREE.Mesh(spare, spareM); bb.position.set(x, 0.39, z); bb.castShadow = true; scene.add(bb); }
    const kidCols = ['#2b3a55', '#2b3a55']; const kids = [[-27, WZ(0) - 3.6], [27, WZ(0) - 3.6], [-27, WZ(PW) + 3.6], [27, WZ(PW) + 3.6], [WX(0) - 4.2, -22], [WX(0) - 4.2, 22], [WX(PL) + 4.2, -22], [WX(PL) + 4.2, 22]];
    kids.forEach(([x, z], i) => { const k = makeFigure({ shirt: kidCols[0], shorts: kidCols[1], socks: '#111111', skin: SKIN[i % SKIN.length], hair: HAIR[i % HAIR.length], h: 1.45 }); k.root.position.set(x, 0, z); k.root.rotation.y = Math.atan2(-x, -z); k.legs.forEach(L => { L.hip.rotation.x = -1.45; L.kn.rotation.x = 1.5; }); k.hips.position.y = 0.42; k.arms.forEach(A2 => { A2.sh.rotation.x = -0.5; }); scene.add(k.root); ballKids.push({ k, x, z, busy: -99 }); }); }

  // VAR-Abseitslinien (rot = Angreifer, blau = vorletzter Verteidiger)
  const varLines = [0xe8212b, 0x2f8cff].map(c => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.04, PW + 4), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, depthTest: false })); m.position.y = 0.03; m.renderOrder = 5; m.visible = false; scene.add(m); return m; });
  // Trainer in der Coaching-Zone und Ersatzspieler auf der Bank
  const coaches = [];
  for (const sd of [0, 1]) { const x = sd === 0 ? -11 : 11; const C = sd === 0 ? H : A; const jc = C && C.c1 || '#333333';
    const co = makeFigure({ shirt: '#1d222b', shorts: '#1d222b', socks: '#1d222b', skin: SKIN[(sd * 3 + 1) % SKIN.length], hair: HAIR[(sd + 3) % HAIR.length], h: 1.8, long: true, ref: true, boot: '#111111' });
    co.root.position.set(x + (sd ? -3 : 3), 0, WZ(PW) + 2.2); co.root.rotation.y = Math.PI; scene.add(co.root); coaches.push(co);
    for (let i = 0; i < 6; i++) { const k = makeFigure({ shirt: jc, shorts: '#1d222b', socks: '#1d222b', skin: SKIN[(i + sd * 2) % SKIN.length], hair: HAIR[(i * 3 + sd) % HAIR.length], h: 1.78 + (i % 3) * 0.04, long: true }); k.root.position.set(x - 2.6 + i * 1.05, 0, WZ(PW) + 6.75); k.root.rotation.y = Math.PI; k.legs.forEach(L => { L.hip.rotation.x = -1.45; L.kn.rotation.x = 1.45; }); k.hips.position.y = 0.52; k.arms.forEach(A2 => { A2.sh.rotation.x = -0.4; A2.el.rotation.x = -0.8; }); scene.add(k.root); } }

  // Ball
  const ballT = ballTex(); const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 12), MAT(0xffffff, { map: ballT, roughness: 0.45 })); ball.castShadow = true; scene.add(ball);
  const bshadow = new THREE.Mesh(blobG, new THREE.MeshBasicMaterial({ map: blobT || blobTex(), transparent: true, depthWrite: false, opacity: 0.8 })); bshadow.scale.set(0.35, 1, 0.35); scene.add(bshadow);

  // ---------- Kamera ----------
  const S0 = (typeof G !== 'undefined' && G.settings) || {}; let camMode = S0.cam3d || 'tv';
  const CAMS = { tv: 'TV-Regie', nah: 'Nah', hinter: 'Hinter dem Tor', hoch: 'Taktik' };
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
    menu.innerHTML = `<button data-a="2d">◧ 2D</button><span class="sep"></span><button data-a="play">${L2.playing ? '⏸' : '▶'}</button>${SP.map(([n, v]) => `<button data-sp="${v}" class="${sp === v ? 'on' : ''}">${n}</button>`).join('')}<span class="sep"></span><button data-a="cam">🎥 ${CAMS[camMode]}</button><button data-a="gfx">⚙️ Grafik: ${(S0.gfx3d || 'auto') === 'auto' ? 'Auto (' + TIERS[tierK].n + ')' : TIERS[tierK].n}</button><span class="sep"></span><button data-a="x">✕ Schließen</button>${intro ? '<button data-a="skip">⏭ Einlaufen überspringen</button>' : ''}`;
  };
  menu.addEventListener('click', ev => { ev.stopPropagation(); const b = ev.target.closest('button'); if (!b) return; const L2 = UI.live; if (!L2) return;
    if (b.dataset.sp) { const v = +b.dataset.sp; if (L2.mode === 'hl') L2.hlSpeed = v; else { L2.speed = v; if (G.settings) G.settings.speed3d = v; } }
    const a = b.dataset.a;
    if (a === 'skip') { introEnd(L2); }
    if (a === 'play') { L2.playing = !L2.playing; L2.tickT = performance.now(); }
    if (a === 'cam') { const ks = Object.keys(CAMS); camMode = ks[(ks.indexOf(camMode) + 1) % ks.length]; G.settings.cam3d = camMode; }
    if (a === 'gfx') { const ks = ['auto', 'low', 'mid', 'high', 'ultra']; const cur = G.settings.gfx3d || 'auto'; G.settings.gfx3d = ks[(ks.indexOf(cur) + 1) % ks.length]; if (typeof save === 'function') save(); close3D(true); open3D(); return; }
    if (a === '2d' || a === 'x') { L2.tab = '2d'; close3D(); if (typeof renderLive === 'function') renderLive(true); return; }
    if (typeof save === 'function') save(); drawMenu(); });
  root.addEventListener('click', () => { menuOn = !menuOn; menu.style.display = menuOn ? 'flex' : 'none'; if (menuOn) drawMenu(); $q('.hint').style.opacity = 0; });
  setTimeout(() => { const h = $q('.hint'); if (h) h.style.opacity = 0; }, 3500);
  { const wp = $q('.wipe'); wp.style.setProperty('--wc', K.h); wp.style.setProperty('--wc2', K.a); }
  { const hc = $q('.bug .chip.h'), ac = $q('.bug .chip.a'); hc.style.background = K.h; ac.style.background = K.a; $q('.hn').textContent = (H && H.short || 'HEIM').slice(0, 3).toUpperCase(); $q('.an').textContent = (A && A.short || 'GAST').slice(0, 3).toUpperCase(); }

  // ---------- Animation ----------
  const tmpV = new THREE.Vector3();
  function pose(f, sp, dt, now) {
    const a = cl(sp / 7.5, 0, 1); const stride = 0.95 + sp * 0.13;
    f.ph += sp * dt / stride * Math.PI; const p = f.ph;
    const KD = 0.3 + f.kpow * 0.18; const kickT = now - f.kick; const kicking = kickT >= 0 && kickT < KD; const kk = kicking ? kickT / KD : 0;
    const rcT = now - f.recv; const recv = rcT >= 0 && rcT < 0.32 && !kicking; const rk = recv ? Math.sin(rcT / 0.32 * Math.PI) : 0;
    const hdT = now - f.head_; const heading = hdT >= 0 && hdT < 0.6; const jump = heading ? Math.sin(hdT / 0.6 * Math.PI) * (0.3 + 0.25 * f.jmp) : 0;
    const idle = sp < 0.25; const breathe = Math.sin(now * 2.2 + f.ph) * 0.006;
    // Beine: Laufzyklus mit Kniebeuge in der Schwungphase, Schuss mit Ausholen und Durchschwingen, Ballannahme mit angehobenem Fuß
    for (const L of f.legs) {
      const q = p + (L.sd > 0 ? 0 : Math.PI); const sw = Math.sin(q);
      let hx = -sw * (0.12 + 0.85 * a), kx = Math.max(0, Math.cos(q)) * (0.2 + 1.35 * a) + 0.08 + 0.15 * a, ax = Math.max(0, -Math.cos(q)) * 0.3 * a;
      if (idle) { hx = f.gk ? -0.25 : -0.04; kx = f.gk ? 0.5 : 0.1; ax = 0; }
      const kl = L.sd === (f.kleg || f.kf);
      if (kicking) { const pw = f.kpow;
        if (kl) { hx = kk < 0.42 ? lerp(-0.1, 0.55 + 0.45 * pw, kk / 0.42) : lerp(0.55 + 0.45 * pw, -0.7 - 0.8 * pw, Math.min(1, (kk - 0.42) / 0.3)); kx = kk < 0.42 ? lerp(0.3, 1.2 + 0.4 * pw, kk / 0.42) : lerp(1.2 + 0.4 * pw, 0.1, Math.min(1, (kk - 0.42) / 0.22)); ax = 0.25; }
        else { hx = -0.12; kx = 0.35; ax = 0; } }
      else if (recv && kl) { hx = -0.55 * rk; kx = 0.55 * rk + 0.1; ax = 0.2 * rk; }
      if (heading) { hx = -0.35 * jump; kx = 0.9 * jump + kx * (1 - jump); }
      L.hip.rotation.x = hx; L.kn.rotation.x = kx; L.an.rotation.x = ax; L.hip.rotation.z = 0;
    }
    // Arme gegengleich, beim Schuss zur Balance seitlich ausgestreckt, beim Sprung nach oben
    for (const R2 of f.arms) { const q = p + (R2.sd > 0 ? Math.PI : 0);
      R2.sh.rotation.set(Math.sin(q) * (0.1 + 0.8 * a), 0, R2.sd * (0.1 + 0.06 * a)); R2.el.rotation.set(-(0.3 + 1.05 * a), 0, 0);
      if (idle) { R2.sh.rotation.x = f.gk ? -0.55 : 0.05; R2.sh.rotation.z = R2.sd * (f.gk ? 0.45 : 0.1); R2.el.rotation.x = f.gk ? -0.7 : -0.2; }
      if (kicking) { R2.sh.rotation.z = R2.sd * (R2.sd === (f.kleg || f.kf) ? 0.35 : 0.95) * f.kpow + R2.sd * 0.2; R2.sh.rotation.x = R2.sd === (f.kleg || f.kf) ? -0.4 : 0.3; }
      if (heading) { R2.sh.rotation.x = lerp(R2.sh.rotation.x, -1.2, jump); R2.sh.rotation.z = R2.sd * 0.5 * jump; }
      if (f.catchA) { R2.sh.rotation.x = -2.7; R2.sh.rotation.z = R2.sd * 0.25; R2.el.rotation.x = -0.25; } }
    // Oberkörper: Vorlage beim Sprint, Drehung im Lauf, Rücklage beim Schuss
    const lean = 0.03 + 0.24 * a + (f.gk && idle ? 0.25 : 0) + (kicking ? (kk < 0.42 ? -0.1 : 0.12 * f.kpow) : 0) + (heading ? 0.35 * Math.sin(hdT / 0.6 * Math.PI * 2 - 0.6) * jump : 0) + rk * 0.12;
    f.torso.rotation.set(lean, Math.sin(p) * 0.13 * a + (kicking ? (f.kleg || f.kf) * -0.35 * Math.sin(kk * Math.PI) : 0), 0);
    f.head.rotation.x = -lean * 0.6;
    const bob = Math.abs(Math.sin(p)) * 0.055 * a - 0.02 * a; const crouch = f.gk && idle ? -0.16 * f.s : idle ? breathe : 0;
    f.hips.position.y = f.legL + bob + crouch + jump - rk * 0.05 - (kicking && kk > 0.35 && kk < 0.7 ? 0.04 : 0);
    if (f.blob) { f.blob.position.y = 0.02 - jump; f.blob.scale.setScalar(0.9 - jump * 0.5); }
  }
  // Signale der Unparteiischen. dir = Richtung in Welt-X (+1/-1), lokal umgerechnet über die Blickrichtung
  const armOut = (f, sd, ang, ai = sd > 0 ? 1 : 0) => { const A2 = f.arms[ai]; A2.sh.rotation.set(0, 0, sd * ang); A2.el.rotation.set(0, 0, 0); return ai; };
  const armFwd = (f, ai, ang) => { const A2 = f.arms[ai]; A2.sh.rotation.set(-ang, 0, A2.sd * 0.05); A2.el.rotation.set(0, 0, 0); };

  // ---------- TV-Regie ----------
  // Ablauf nach den vermessenen Übertragungen: im Spiel ~80 % Führungskamera, in Unterbrechungen 3–6 Großaufnahmen, erst kurz vor der Ausführung zurück zur Totale
  const figByPid = pid => { for (const f of figs.values()) if (f.m && f.m.p && f.m.p.id === pid && f.root.visible) return f; return null; };
  const nearestFig = (X, Z, side) => { let bf = null, bd = 1e9; for (const f of figs.values()) { if (!f.root.visible || (side != null && f.side !== side)) continue; const d = Math.hypot(f.root.position.x - X, f.root.position.z - Z); if (d < bd) { bd = d; bf = f; } } return bf; };
  const gkFig = side => { for (const f of figs.values()) if (f.gk && f.side === side && f.root.visible) return f; return null; };
  const boxFig = (end, side) => { const c = []; for (const f of figs.values()) if (f.root.visible && !f.gk && (side == null || f.side === side) && f.root.position.x * end > PL / 2 - 17 && Math.abs(f.root.position.z) < 20) c.push(f); return c.length ? c[(hsh(c.length + ':' + Math.floor(R.ctxT || 0)) % c.length)] : null; };
  function director(L2, F, i1, now, f0, BX, BZ) {
    // Was ist gerade los? Tor > Karte > Wechsel > Unterbrechung > Spiel
    const goal = M.ev.find(e => e.t === 'goal' && e.h === L2.half && now >= e.c + 1.2 && now < e.c + 26);
    const card = !goal && M.ev.find(e => (e.t === 'yel' || e.t === 'red' || e.t === 'gelbrot') && e.h === L2.half && now >= e.c + 0.3 && now < e.c + 9);
    const sub = !goal && !card && M.ev.find(e => e.t === 'sub' && e.h === L2.half && now >= e.c && now < e.c + 5);
    const call = f0.call || '';
    let key = goal ? 'g' + goal.c : card ? 'k' + card.c : sub ? 's' + sub.c : call ? 'c' + call + (R.callT || 0) : (L2.ht || L2.done) ? 'end' : 'live';
    if (key === 'live') { if (R.ctxK !== 'live') { R.ctxK = 'live'; R.lv = { sh: null, t0: now, mainT: now - 3 }; } return liveDir(L2, now, f0, BX, BZ); }
    // kurz vor der Ausführung zurück zur Führungskamera
    if (!goal && call) { for (let j = i1 + 1; j < F.length && F[j].c - now < 2.5; j++) if (F[j].h === f0.h && !F[j].call) return null; }
    if (key !== R.ctxK) { R.ctxK = key; R.ctxT = now; const seq = []; const add = (k, d, o) => seq.push(Object.assign({ k, d }, o || {}));
      const endOf = side => side === 0 ? 1 : -1;
      if (goal) { const sc = figByPid(goal.p); add('main', 1.4); if (sc) add('close', 5, { f: sc, ang: 0.3 }); add('crowd', 3, { end: goal.side === 0 ? -1 : 1 }); if (sc) add('half', 3.5, { f: sc, ang: -0.4 }); add('bench', 3, { side: goal.side }); const gk = gkFig(1 - goal.side); if (gk) add('close', 3, { f: gk }); add('main', 99); }
      else if (card) { add('close', 2.2, { f: figs.get(card.v) || refs[0] }); add('close', 3.8, { f: refs[0], ang: 0.5 }); const pf = figByPid(card.p); if (pf) add('close', 3, { f: pf }); add('main', 99); }
      else if (sub) { add('main', 0.5); const pf = figByPid(sub.inn); if (pf) add('half', 3.5, { f: pf }); add('bench', 3, { side: sub.side }); add('main', 99); }
      else if (key === 'end') { add('stadium', 99); }
      else if (/Ecke/.test(call)) { const e = BX >= 0 ? 1 : -1; const tk = nearestFig(BX, BZ); add('main', 2.2); if (tk) add('close', 3.5, { f: tk }); add('goalcam', 3.5, { end: e }); const b1 = boxFig(e); if (b1) add('close', 3, { f: b1, ang: 0.6 }); const gk = gkFig(e > 0 ? 1 : 0); if (gk) add('close', 2.5, { f: gk }); add('main', 99); }
      else if (/🎯|Elfmeter/.test(call)) { const e = BX >= 0 ? 1 : -1; const tk = nearestFig(BX, BZ); add('main', 2.5); if (tk) add('close', 4, { f: tk }); const gk = gkFig(e > 0 ? 1 : 0); if (gk) add('close', 3.5, { f: gk }); add('crowd', 3, { end: -e }); if (tk) add('half', 3, { f: tk, ang: 0.5 }); add('bench', 2.5, { side: e > 0 ? 0 : 1 }); add('main', 99); }
      else if (/🦶/.test(call) && !/Abseits/.test(call)) { const tk = nearestFig(BX, BZ); add('main', 2.5); if (tk) add('close', 3.2, { f: tk }); add('close', 2.6, { f: refs[0], ang: -0.4 }); add('main', 99); }
      else add('main', 99);
      R.seq = seq; R.seqI = 0; R.seqT = now; }
    // aktuelle Einstellung
    while (R.seqI < R.seq.length - 1 && now - R.seqT > R.seq[R.seqI].d) { R.seqT += R.seq[R.seqI].d; R.seqI++; }
    const sh = R.seq[R.seqI]; if (!sh || sh.k === 'main') return null; sh.t0 = R.ctxK + R.seqI; return sh;
  }
  // Regie im laufenden Spiel (Messung: ~78 % Führungskamera, ~14 % halbnah, ~8 % nah): Dribblings und Zweikämpfe halbnah, Konter enger, nach Chancen kurz der Schütze, sonst ab und zu enger gezoomt
  function liveDir(L2, now, f0, BX, BZ) {
    const V = R.lv; const cf = f0.car ? figs.get(f0.car) : null; const dur = now - V.t0;
    const keep = V.sh && dur < V.sh.max && (V.sh.f ? V.sh.f.root.visible : true) && (!V.sh.needCar || (cf && cf === V.sh.f));
    if (V.sh && !keep && dur < (V.sh.min || 0)) return V.sh;
    if (V.sh && keep) return V.sh;
    if (V.sh) { V.sh = null; V.mainT = now; }
    if (now - V.mainT < 4) return null; // nach jedem Schnitt mindestens 4 s Totale
    const start = (sh) => { sh.t0 = 'L' + now.toFixed(1); V.sh = sh; V.t0 = now; return sh; };
    // nach einer Chance (Ball tot oder beim Torwart): Großaufnahme des Schützen
    const ch = M.ev.find(e => (e.t === 'save' || e.t === 'miss' || e.t === 'post') && e.h === L2.half && now >= e.c + 0.8 && now < e.c + 3 && (e.xg || 0) > 0.07);
    if (ch && (!cf || cf.gk || f0.call)) { const sf = figByPid(ch.p); if (sf) return start({ k: 'close', f: sf, min: 2.2, max: 2.8 }); }
    if (cf && !cf.gk) { const dir = cf.side === 0 ? 1 : -1; const P = cf.root.position; const inAtt = P.x * dir > 5;
      let opp = 99; for (const f of figs.values()) if (f.side !== cf.side && f.root.visible) opp = Math.min(opp, Math.hypot(f.root.position.x - P.x, f.root.position.z - P.z));
      if (inAtt && opp < 3 && (cf.spd || 0) > 2.5 && P.x * dir < PL / 2 - 14) return start({ k: 'follow', f: cf, min: 2.5, max: 6, needCar: true }); // Dribbling/Eins-gegen-eins
      if ((cf.spd || 0) > 6.2 && (cf.dirX || 0) * dir > 4.5) return start({ k: 'tight', f: cf, min: 3, max: 7, needCar: false }); // Konter: enger mitziehen
    }
    if (now - V.mainT > 22 && (hsh(Math.floor(now / 7) + 'z') % 4) === 0 && Math.abs(BX) < 30) return start({ k: 'tight', min: 5, max: 7 }); // ruhige Phase: halbnah von der Hauptkamera
    return null;
  }
  function wipe() { const w = $q('.wipe'); if (!w) return; w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); }

  // ---------- Torhüter: Paraden, Fangen, Fausten ----------
  // Typen nach den Videos: Fangen vor dem Körper (flach/hoch), Ausfallschritt, Flugparade mit gestreckten Armen (Ball wird um den Pfosten gelenkt oder festgehalten), Fausten und Fangen von Flanken mit Sprung. Danach liegt er kurz und steht wieder auf.
  function gkAnim(f, F, now, X, Z) {
    const id = f.m.id; const hf_ = UI.live && UI.live.half; let e = null;
    // Ereignisse entstehen beim Schuss (nicht bei der Ankunft) – Tore tragen keinen Torwart, also über die Seite zuordnen
    for (let i = M.ev.length - 1; i >= 0; i--) { const q = M.ev[i]; if (q.h !== hf_) continue; if (q.c < now - 4) break; if (q.c > now + 0.7) continue;
      if (((q.t === 'save' || q.t === 'pensave') && q.k === id) || (q.t === 'goal' && !q.pen && f.side === 1 - q.side) || (q.t === 'cross' && q.cl === id)) { e = q; break; } }
    if (!e) { f.dv = null; return; }
    if (!f.dv || f.dv.e !== e) {
      // Ankunft des Balls suchen: erstes Bild, in dem der Ball auf der Torlinie oder beim Torwart ist
      // Die Simulation löst den Schuss bei Ankunft auf (Ereigniszeit = Ankunft); das Bild davor zeigt den Ball kurz vor dem Tor – von dort hochrechnen
      const jb = frameAt(F, e.h, e.c - 0.01), ja0 = Math.max(0, jb - 1); if (!F[jb] || F[jb].h !== e.h) return;
      const p1 = F[jb].b, p0 = F[ja0].b, dtp = Math.max(0.05, F[jb].c - F[ja0].c), dta = Math.max(0, e.c - F[jb].c);
      const fb = [p1[0] + (p1[0] - p0[0]) / dtp * dta, p1[1] + (p1[1] - p0[1]) / dtp * dta, Math.max(0, (p1[2] || 0) + ((p1[2] || 0) - (p0[2] || 0)) / dtp * dta)];
      const bxw = WX(fb[1]), bzw = WZ(fb[0]), bh = fb[2] || 0; f.dv0 = { x: bxw, z: bzw, y: bh }; /* seitlicher Abstand quer zur Blickrichtung */
      const ax = { x: Math.cos(f.yaw), z: -Math.sin(f.yaw) }; const dl = (bxw - X) * ax.x + (bzw - Z) * ax.z;
      const cross = e.t === 'cross'; const hi = bh > 1.5; const goal = e.t === 'goal';
      let type = cross ? (e.fa ? 'faust' : 'fang') : Math.abs(dl) < 0.7 ? (hi ? 'fangH' : 'fangL') : Math.abs(dl) < 1.8 && !hi ? 'schritt' : 'flug';
      // Tor: er fliegt rechtzeitig, kommt aber nicht ran – Reichweite endet vor dem Ball; aus kurzer Distanz bleibt oft nur ein Zucken
      let reach = null; if (goal && (e.d || 0) >= 17 && Math.abs(dl) > 1.3) { type = 'flug'; reach = Math.max(0.6, Math.min(Math.abs(dl) - 0.22, 2.7)); } /* Distanzschuss in den Winkel: voll gestreckt, die Fingerspitzen fehlen nur knapp */
      else if (goal) { if ((e.d || 20) < 9 && Math.abs(dl) > 0.6) { type = 'schritt'; reach = 0.45; } else if (Math.abs(dl) < 0.7) { type = 'schritt'; reach = 0.6; } else reach = Math.max(0.3, Math.min(Math.abs(dl) - 0.5, 2.3)); }
      const ta = e.c; f.dv = { e, type, dl: cl(dl, -3, 3), bh: cl(bh, 0, 2.6), t0: ta - (cross ? 0.45 : type === 'flug' ? 0.42 : 0.3), ax, goal, reach, at: { x: bxw, z: bzw, y: bh } }; R.lastSave = (e.t === 'save' || e.t === 'pensave') ? { c: e.c, h: e.h, at: f.dv.at } : R.lastSave; }
    if (f.dv.none) return;
    diveApply(f, f.dv, now - f.dv.t0);
  }
  function diveApply(f, D, t) {
    if (t < 0) return; const sx = Math.sign(D.dl) || 1;
    const A0 = f.arms[0], A1 = f.arms[1];
    if (D.type === 'flug' || D.type === 'schritt') {
      const fly = D.type === 'flug'; const T1 = fly ? 0.55 : 0.4; const k = cl(t / T1, 0, 1); const air = Math.sin(Math.min(1, t / T1) * Math.PI);
      const reach = D.reach != null ? D.reach : fly ? Math.min(Math.abs(D.dl), 2.4) : Math.min(Math.abs(D.dl), 1.2); const off = reach * (t < T1 ? k : 1) * sx;
      f.root.position.x += D.ax.x * off; f.root.position.z += D.ax.z * off;
      const roll = (fly ? 1.25 + Math.min(0.3, D.bh * 0.1) : 0.45) * (t < T1 + 0.9 ? Math.min(1, t / (T1 * 0.7)) : Math.max(0, 1 - (t - T1 - 0.9) / 0.6));
      f.root.rotation.z = -sx * roll; /* zur Seite in die Luft legen */
      f.hips.position.y = f.legL * (fly ? 0.55 : 0.85) + air * (fly ? 0.25 + D.bh * 0.42 : 0.1) - (t > T1 ? 0.35 * Math.min(1, (t - T1) / 0.3) * (t < T1 + 1.2 ? 1 : Math.max(0, 1 - (t - T1 - 1.2) / 0.5)) : 0);
      for (const A2 of [A0, A1]) { A2.sh.rotation.set(-2.6 - (A2.sd === sx ? 0.25 : 0), 0, A2.sd * 0.15); A2.el.rotation.set(-0.15, 0, 0); } /* Arme gestreckt zum Ball */
      for (const L of f.legs) { L.hip.rotation.x = L.sd === sx ? -0.2 : 0.3; L.kn.rotation.x = L.sd === sx ? 0.3 : 0.9; }
      if (D.goal && t > T1) { f.head.rotation.x = 0.4; }
    } else if (D.type === 'fangL') {
      const k = Math.sin(cl(t / 0.5, 0, 1) * Math.PI / 2); f.hips.position.y -= 0.32 * k; f.torso.rotation.x = 0.55 * k;
      for (const A2 of [A0, A1]) { A2.sh.rotation.set(-0.9 * k, 0, -A2.sd * 0.15 * k); A2.el.rotation.set(-0.5 * k, 0, 0); }
      for (const L of f.legs) { L.hip.rotation.x = -0.8 * k; L.kn.rotation.x = 1.3 * k; }
    } else if (D.type === 'fangH') {
      const k = cl(t / 0.35, 0, 1); for (const A2 of [A0, A1]) { A2.sh.rotation.set(-2.5 * k, 0, -A2.sd * 0.1); A2.el.rotation.set(-0.35, 0, 0); } f.hips.position.y += Math.sin(cl(t / 0.6, 0, 1) * Math.PI) * 0.2;
    } else { // Flanke: hochspringen, Knie hoch, fangen oder fausten
      const k = cl(t / 0.45, 0, 1); const air = Math.sin(cl(t / 0.75, 0, 1) * Math.PI);
      f.hips.position.y += air * 0.55; f.legs.forEach(L => { if (L.sd === f.kf) { L.hip.rotation.x = -1.1 * air; L.kn.rotation.x = 1.4 * air; } });
      if (D.type === 'faust') { const pk = t > 0.35 && t < 0.6; for (const A2 of [A0, A1]) { A2.sh.rotation.set(pk ? -2.9 : -2.2 * k, 0, -A2.sd * 0.12); A2.el.rotation.set(pk ? 0 : -1.2, 0, 0); } }
      else { for (const A2 of [A0, A1]) { A2.sh.rotation.set(-2.7 * k + (t > 0.55 ? Math.min(1.5, (t - 0.55) * 4) : 0), 0, -A2.sd * 0.2); A2.el.rotation.set(t > 0.55 ? -1.4 : -0.3, 0, 0); } } /* danach den Ball an die Brust ziehen */
    }
  }

  // ---------- Fouls: Grätsche/Tritt des Foulspielers, der Gefoulte fällt, liegt und steht wieder auf ----------
  function foulAnim(f, now) {
    const pid = f.m.id, half = UI.live && UI.live.half; let e = null, role = 0;
    for (let i = M.ev.length - 1; i >= 0; i--) { const q = M.ev[i]; if (q.h !== half) continue; if (q.c < now - 6) break; if (q.c > now + 0.3) continue;
      if (q.t === 'foul' || q.t === 'yel' || q.t === 'red' || q.t === 'gelbrot' || q.t === 'pen') { if (q.p === pid && q.t !== 'pen') { e = q; role = 1; break; } if (q.v === pid) { e = q; role = 2; break; } } }
    if (!e) return; const t = now - e.c + 0.25; if (t < 0) return;
    const hard = e.t === 'red' || e.t === 'gelbrot' || e.tac || e.fk === 'hart' || e.fk === 'hinten';
    if (role === 1) { // Foulspieler: harte Fouls als Grätsche, sonst Tritt/Ziehen
      if (hard && t < 1.6) { const k = Math.min(1, t / 0.25), up = t > 1 ? Math.min(1, (t - 1) / 0.6) : 0; f.root.rotation.x = -1.15 * k * (1 - up); f.hips.position.y = lerp(f.hips.position.y, 0.35, k * (1 - up));
        f.legs.forEach(L => { L.hip.rotation.x = L.sd === f.kf ? -1.5 * k : -0.4 * k; L.kn.rotation.x = L.sd === f.kf ? 0.1 : 1.6 * k; }); f.arms.forEach(A2 => { A2.sh.rotation.set(-0.6, 0, A2.sd * 1.1 * k); }); const fw = [Math.sin(f.yaw), Math.cos(f.yaw)]; f.root.position.x += fw[0] * 1.2 * k * (1 - up); f.root.position.z += fw[1] * 1.2 * k * (1 - up); }
      else if (t < 0.5) { const L = f.legs.find(L2 => L2.sd === f.kf); L.hip.rotation.x = -0.9 * Math.sin(t / 0.5 * Math.PI); f.arms[1].sh.rotation.set(-1.4, 0, 0.3); } }
    else { // Gefoulter: fällt nach vorn, liegt (bei harten Fouls und Karten länger, hält sich das Bein), steht wieder auf
      const lie = e.t === 'red' ? 5 : hard || e.t === 'yel' ? 3.2 : 1.6; const T1 = 0.45;
      if (t < T1 + lie + 0.8) { const fall = Math.min(1, t / T1), up = t > T1 + lie ? (t - T1 - lie) / 0.8 : 0; f.root.rotation.x = 1.45 * fall * (1 - up); f.hips.position.y = lerp(f.hips.position.y, f.legL * 0.9, fall);
        f.arms.forEach(A2 => { A2.sh.rotation.set(-2.4 * fall * (1 - up), 0, A2.sd * 0.4); A2.el.rotation.set(-0.6, 0, 0); });
        if (t > T1 + 0.4 && up === 0) { f.legs.forEach(L => { if (L.sd === f.kf) { L.hip.rotation.x = -0.9; L.kn.rotation.x = 1.6 + Math.sin(now * 3) * 0.2; } }); f.arms[0].sh.rotation.set(-0.9, 0, 0.2); f.arms[0].el.rotation.set(-1.3, 0, 0); } } }
  }
  // ---------- Momente: Torjubel, Enttäuschung, Elfmeter ----------
  // Jubel-Repertoire je Spieler (fest über die Spieler-ID, wie ein Markenzeichen): Arme ausbreiten, Knierutscher, Becker-Faust, Luftsprung, aufs Wappen klopfen, Flieger
  const CELEB = ['arme', 'knie', 'faust', 'sprung', 'wappen', 'flieger'];
  function momentAnim(f, now, f0) {
    const g = M.ev.find(e => e.t === 'goal' && e.h === (UI.live && UI.live.half) && now >= e.c && now < e.c + 20);
    const A0 = f.arms[0], A1 = f.arms[1];
    if (g) { const t = now - g.c; const pid = f.m.p && f.m.p.id;
      if (pid === g.p && t < 9) { const typ = CELEB[hsh(pid + 'jubel') % CELEB.length]; const k = Math.min(1, t / 0.6);
        if (typ === 'arme' || typ === 'flieger') { A0.sh.rotation.set(-0.2, 0, -1.45 * k); A1.sh.rotation.set(-0.2, 0, 1.45 * k); A0.el.rotation.set(0, 0, 0); A1.el.rotation.set(0, 0, 0); if (typ === 'flieger') f.root.rotation.z = Math.sin(t * 2.2) * 0.3; }
        else if (typ === 'knie') { if (t > 1.6 && t < 4.5) { const kk = Math.min(1, (t - 1.6) / 0.3); f.hips.position.y = lerp(f.hips.position.y, f.legL * 0.42, kk); f.legs.forEach(L => { L.hip.rotation.x = -0.15; L.kn.rotation.x = 2.3 * kk; }); f.torso.rotation.x = -0.45 * kk; }
          A0.sh.rotation.set(-0.4, 0, -2.2 * k); A1.sh.rotation.set(-0.4, 0, 2.2 * k); A0.el.rotation.set(-0.3, 0, 0); A1.el.rotation.set(-0.3, 0, 0); }
        else if (typ === 'faust') { const pump = Math.abs(Math.sin(t * 5)); A1.sh.rotation.set(-0.6 - pump * 0.8, 0, 0.4); A1.el.rotation.set(-1.9 + pump * 0.6, 0, 0); f.torso.rotation.x = 0.25; }
        else if (typ === 'sprung') { const j = t > 1.8 && t < 2.5 ? Math.sin((t - 1.8) / 0.7 * Math.PI) : 0; f.hips.position.y += j * 0.6; A1.sh.rotation.set(-3.0, 0, 0.2); A1.el.rotation.set(-0.4, 0, 0); f.legs.forEach(L => { L.kn.rotation.x += j * 1.2; }); }
        else { A0.sh.rotation.set(-1.25, 0, 0.35); A0.el.rotation.set(-1.9, 0, 0); A1.sh.rotation.set(-0.3, 0, 0.6 * k); A1.el.rotation.set(-0.6, 0, 0); } /* aufs Wappen */
        return; }
      if (f.side === g.side) { if (t > 2.5 && t < 16) { const near = Math.hypot(f.root.position.x - WX(f0.b[1]), 0) < 999; if (near) { const up = (hsh(f.m.id + 'j') % 2) === 0; if (up && !f.gk) { A0.sh.rotation.set(-2.7, 0, -0.3); A1.sh.rotation.set(-2.7, 0, 0.3); A0.el.rotation.set(-0.3, 0, 0); A1.el.rotation.set(-0.3, 0, 0); f.hips.position.y += Math.abs(Math.sin(now * 6 + f.m.id)) * 0.12; } else { A0.sh.rotation.set(-1.4, 0, 0.5); A1.sh.rotation.set(-1.4, 0, -0.5); A0.el.rotation.set(-0.8, 0, 0); A1.el.rotation.set(-0.8, 0, 0); } } } } /* Traube um den Torschützen: Arme hoch oder umarmen */
      else if (t > 1 && t < 14) { if (f.gk && t < 5) { f.hips.position.y = f.legL * 0.55; f.legs.forEach(L => { L.hip.rotation.x = 0.2; L.kn.rotation.x = 1.9; }); f.torso.rotation.x = 0.5; A0.sh.rotation.set(-0.2, 0, -0.2); A1.sh.rotation.set(-0.2, 0, 0.2); } /* Torwart kniet geschlagen */
        else if ((hsh(f.m.id + 'e') % 3) !== 0) { A0.sh.rotation.set(0.1, 0, -0.55); A1.sh.rotation.set(0.1, 0, 0.55); A0.el.rotation.set(-1.8, 0, 0.3); A1.el.rotation.set(-1.8, 0, -0.3); f.head.rotation.x = 0.35; } /* Hände in die Hüften, Kopf runter */
        else { A0.sh.rotation.set(-2.5, 0, -0.1); A1.sh.rotation.set(-2.5, 0, 0.1); A0.el.rotation.set(-2.2, 0, 0); A1.el.rotation.set(-2.2, 0, 0); } } /* Hände über dem Kopf */
      return; }
    // Elfmeter: Torwart tänzelt auf der Linie, macht sich breit (wie Bounou)
    if (f.gk && f0.call && /Elfmeter/.test(f0.call)) { const awardHome = H && f0.call.endsWith(' ' + H.short); if ((awardHome && f.side === 1) || (!awardHome && f.side === 0)) { f.hips.position.y += Math.abs(Math.sin(now * 5.5)) * 0.14; A0.sh.rotation.set(-0.3, 0, -1.0 - Math.sin(now * 3) * 0.2); A1.sh.rotation.set(-0.3, 0, 1.0 + Math.sin(now * 3) * 0.2); A0.el.rotation.set(-0.2, 0, 0); A1.el.rotation.set(-0.2, 0, 0); } }
  }

  // ---------- Elfmeterschießen (die Simulation würfelt es ohne Bewegungsdaten aus – hier wird es inszeniert) ----------
  // Ablauf nach den Videos: Mannschaften Arm in Arm im Mittelkreis, der Schütze geht allein zum Punkt, legt sich den Ball zurecht, Torwart tänzelt auf der Linie, Anlauf, Schuss, Jubel oder Verzweiflung
  function psoScene(L2, now, dtR, gameDt) {
    const pe = M.ev.filter(e => e.t === 'pso' && e.h === L2.half); if (!pe.length) return false;
    if (now < pe[0].c - 30 || now > pe[pe.length - 1].c + 40) return false;
    let cur = pe[0]; for (const e of pe) if (e.c - 20 <= now) cur = e;
    const t = now - cur.c; const spot = PL / 2 - 11, gx = PL / 2 - 0.3;
    const shooter = figByPid(cur.p); const gkF = gkFig(1 - cur.side), gkO = gkFig(cur.side);
    let line = [0, 0];
    for (const f of figs.values()) { if (!f.root.visible || f === shooter || f.gk) continue; const i = line[f.side]++; const z = (f.side === 0 ? -1.2 - i * 0.85 : 1.2 + i * 0.85);
      f.root.position.set(0, 0, z); f.yaw = Math.PI / 2; f.root.rotation.set(0, f.yaw, 0); pose(f, 0, gameDt, now); f.arms[0].sh.rotation.set(0, 0, -1.25); f.arms[1].sh.rotation.set(0, 0, 1.25); f.arms[0].el.rotation.set(0, 0, 0); f.arms[1].el.rotation.set(0, 0, 0); } /* Arm in Arm */
    if (gkO) { gkO.root.position.set(PL / 2 - 17, 0, 9); gkO.yaw = -Math.PI / 2 - 0.5; gkO.root.rotation.set(0, gkO.yaw, 0); pose(gkO, 0, gameDt, now); }
    let bx = spot, bz = 0, by = 0;
    if (shooter) { let x, z = -0.8, sp = 0, yaw = Math.PI / 2;
      if (t < -12) { const k = cl((t + 20) / 8, 0, 1); x = lerp(1, spot - 1, k); z = lerp(0, -0.8, k); sp = k < 1 ? 1.5 : 0; bx = x + 0.3; by = 0; }
      else if (t < -6) { x = t < -9 ? spot - 0.6 : lerp(spot - 0.6, spot - 4.2, cl((t + 9) / 2, 0, 1)); sp = t > -9 && t < -7 ? 1.2 : 0; yaw = t < -9 ? Math.PI / 2 : -Math.PI / 2 + (t > -7 ? Math.PI : 0); }
      else if (t < -0.9) { x = spot - 4.2; z = -1.6; yaw = Math.PI / 2 - 0.3; }
      else if (t < 0) { const k = (t + 0.9) / 0.9; x = lerp(spot - 4.2, spot - 0.5, k); z = lerp(-1.6, -0.35, k); sp = 5; }
      else if (t < 4) { x = spot - 0.5 + Math.min(t, 1) * 0.6; z = -0.35; sp = t < 0.6 ? 1.5 : 0; }
      else { const k = cl((t - 4) / 9, 0, 1); x = lerp(spot, 1.5, k); z = lerp(-0.4, -1.2 - (line[cur.side] * 0.85), k); sp = k < 1 ? 1.6 : 0; yaw = -Math.PI / 2; }
      shooter.root.position.set(x, 0, z); shooter.yaw = yaw; shooter.root.rotation.set(0, yaw, 0); if (t >= -0.15 && shooter.kickAt !== cur.c) { shooter.kickAt = cur.c; shooter.kick = cur.c - 0.1; shooter.kpow = 1; shooter.kleg = shooter.kf; } pose(shooter, sp, gameDt, now);
      if (t >= 4 && cur.ok) { const A0 = shooter.arms[0], A1 = shooter.arms[1]; if (t < 8) { A0.sh.rotation.set(-2.8, 0, -0.3); A1.sh.rotation.set(-2.8, 0, 0.3); } } }
    // Schussziel aus dem Ergebnis: rein = Ecke, gehalten = der Torwart ahnt die Ecke, Pfosten, drüber/vorbei
    const r = (hsh(cur.c + ':' + cur.p) % 1000) / 1000; const sideZ = r < 0.5 ? -1 : 1; const hiB = (hsh(cur.p + 'h') % 3) === 0;
    let tz = sideZ * (2.3 + r * 0.8), th = hiB ? 1.6 : 0.35; if (cur.how === 'post') { tz = sideZ * 3.62; th = 1.1; } else if (cur.how === 'miss') { tz = sideZ * 4.4; th = r > 0.5 ? 2.9 : 0.6; } else if (cur.how === 'save') { tz = sideZ * (1.6 + r * 0.8); }
    if (t >= 0 && t < 0.45) { const k = t / 0.45; bx = lerp(spot, gx, k); bz = lerp(0, tz, k); by = Math.sin(k * Math.PI) * 0.3 + th * k; }
    else if (t >= 0.45) { if (cur.ok) { const k = cl((t - 0.45) / 0.2, 0, 1); bx = gx + 1.4 * k; bz = tz; by = Math.max(0, th - k * th); }
      else if (cur.how === 'save' || cur.how === 'post') { const k = cl((t - 0.45) / 1.2, 0, 1); bx = gx - 9 * k; bz = tz + sideZ * 3 * k; by = Math.max(0, Math.sin(k * Math.PI) * 1.4); }
      else { const k = cl((t - 0.45) / 0.6, 0, 1); bx = gx + 6 * k; bz = tz * (1 + 0.3 * k); by = th + k; } }
    else if (t < -12) { bx = shooter ? shooter.root.position.x + 0.35 : spot; by = 0.9; bz = -0.5; } /* unter dem Arm */
    ball.position.set(bx, 0.11 + by, bz); bshadow.position.set(bx, 0.025, bz);
    if (gkF) { gkF.root.position.set(gx - 0.2, 0, 0); gkF.yaw = -Math.PI / 2; gkF.root.rotation.set(0, gkF.yaw, 0); pose(gkF, 0, gameDt, now);
      if (t < -0.2) { gkF.hips.position.y += Math.abs(Math.sin(now * 5.5)) * 0.14; gkF.arms[0].sh.rotation.set(-0.3, 0, -1.0); gkF.arms[1].sh.rotation.set(-0.3, 0, 1.0); }
      else { const guess = cur.how === 'save' ? sideZ : (hsh(cur.c + 'g') % 10) < 6 ? -sideZ : sideZ; const ax = { x: Math.cos(gkF.yaw), z: -Math.sin(gkF.yaw) }; const dl = guess * 2.2 * (ax.z || 1) * Math.sign(ax.z || 1);
        diveApply(gkF, { type: 'flug', dl: guess * 2.2 * Math.sign(ax.z), bh: hiB ? 1.5 : 0.4, ax }, t + 0.2); } }
    refs[0].root.position.set(spot - 2, 0, 7); refs[0].yaw = -2.6; refs[0].root.rotation.set(0, refs[0].yaw, 0); pose(refs[0], 0, gameDt, now);
    // Kamera: hinter dem Schützen, beim Anlauf flach, sonst Totale aufs Tor
    const cx = t < -12 ? 0 : spot - 9; camera.position.set(t < -12 ? -6 : spot - 13, t < -12 ? 5 : 3.2, t < -12 ? -9 : -1.5); camera.lookAt(t < -12 ? (shooter ? shooter.root.position.x : 0) : gx, 1.2, 0);
    const vf = 2 * Math.atan(Math.tan((t < -12 ? 40 : 34) * Math.PI / 360) / camera.aspect) * 180 / Math.PI; camera.fov = vf; camera.updateProjectionMatrix();
    // Einblendung: Stand des Elfmeterschießens
    const done = pe.filter(e => e.c <= now - 0.6); const row = sd => done.filter(e => e.side === sd).map(e => `<i style="background:${e.ok ? '#2ee59d' : '#e8212b'}"></i>`).join('') + '<i></i>'.repeat(Math.max(0, 5 - done.filter(e => e.side === sd).length));
    const sc = [0, 1].map(sd => done.filter(e => e.side === sd && e.ok).length);
    const html = `<div>${esc0(H ? H.short : '')}</div><div class="r">${row(0)}</div><div class="n">${sc[0]}:${sc[1]}</div><div class="r">${row(1)}</div><div>${esc0(A ? A.short : '')}</div>`;
    const ps = $q('.pso'); if (ps.dataset.k !== html) { ps.dataset.k = html; ps.innerHTML = html; } ps.style.display = 'flex';
    return true;
  }

  // ---------- Einlaufen (normaler Ligaspieltag, wie vom Nutzer beschrieben) ----------
  // Stadion-Totale → Spieler kommen mit Einlaufkindern aus dem Tunnel → Aufstellung an der Mittellinie, nach vorn und nach hinten winken → Kinder laufen weg → Abklatschen → Kapitäne zur Platzwahl → Positionen. Aufstellungen werden eingeblendet.
  let intro = null;
  function introStart(L2) {
    const kids = []; for (let i = 0; i < 22; i++) { const k = makeFigure({ shirt: i % 2 ? '#f2f2f2' : '#f2f2f2', shorts: '#1d222b', socks: '#f2f2f2', skin: SKIN[(i * 5) % SKIN.length], hair: HAIR[(i * 3) % HAIR.length], h: 1.22 + (i % 4) * 0.04, hairLen: i % 3 ? 0.4 : 0.62 }); k.root.visible = false; scene.add(k.root); kids.push(k); }
    intro = { t0: performance.now(), kids, wasPlaying: L2.playing }; L2.playing = false; drawMenu && menuOn && drawMenu();
  }
  function introEnd(L2) { if (!intro) return; intro.kids.forEach(k => { scene.remove(k.root); }); L2.playing = intro.wasPlaying !== false; L2.tickT = performance.now(); intro = null; const li = $q('.lineup'); li.style.display = 'none'; }
  function introScene(L2, dtR) {
    const t = (performance.now() - intro.t0) / 1000; if (t > 33) { introEnd(L2); return false; }
    const sides = [0, 1].map(sd => [...figs.values()].filter(f => f.side === sd && f.root.visible).sort((a, b) => (a.gk ? -1 : 0) - (b.gk ? -1 : 0)));
    const target = f => ({ x: f.root.position.x, z: f.root.position.z }); /* Anstoßposition aus der Simulation */
    const tunnel = { x: 0, z: WZ(0) - 3 };
    sides.forEach((pl, sd) => pl.forEach((f, i) => { if (!f._ko) f._ko = target(f); const n = pl.length; let x, z, yaw = 0, sp = 0, wave = 0;
      const lineX = (sd === 0 ? -1 : 1) * (2.2 + i * 1.05); /* Aufstellung neben dem Schiri-Gespann, Blick zur Haupttribüne */
      const walkS = 3 + i * 0.55; const walkE = walkS + 7;
      if (t < walkS) { x = tunnel.x + (sd ? 0.9 : -0.9); z = tunnel.z - 2; f.root.visible = false; }
      else if (t < walkE) { f.root.visible = true; const k = (t - walkS) / 7; x = lerp(tunnel.x + (sd ? 0.9 : -0.9), tunnel.x + (sd ? 0.9 : -0.9), k); z = lerp(tunnel.z, -4, Math.min(1, k * 1.4)); if (k > 0.7) { const k2 = (k - 0.7) / 0.3; x = lerp(x, lineX, k2); z = -4; } yaw = k > 0.7 ? (lineX > x ? Math.PI / 2 : -Math.PI / 2) : 0; sp = 1.4; }
      else if (t < 21) { x = lineX; z = -4; yaw = Math.PI; if (t > 14.5 && t < 16.5) wave = 1; if (t > 17 && t < 19) { yaw = 0; wave = 1; } }
      else if (t < 25) { x = lineX; z = -4; yaw = Math.PI; if (sd === 1) { const k = cl((t - 21) / 4, 0, 1); x = lerp(lineX, -lineX - 0.6, k); z = -3.2; yaw = -Math.PI / 2; sp = 1.2; } }
      else { const k = cl((t - 25) / 6, 0, 1); const sx = sd === 1 ? -lineX - 0.6 : lineX; x = lerp(sx, f._ko.x, k); z = lerp(sd === 1 ? -3.2 : -4, f._ko.z, k); yaw = Math.atan2(f._ko.x - sx, f._ko.z - (sd ? -3.2 : -4)); sp = k < 1 ? 3 : 0; }
      f.root.position.set(x, 0, z); f.yaw = yaw; f.root.rotation.set(0, yaw, 0); pose(f, sp, sp ? 0.05 : 0, t);
      if (wave) { const A2 = f.arms[1]; A2.sh.rotation.set(-2.6, 0, 0.4 + Math.sin(t * 9) * 0.25); A2.el.rotation.set(-0.2, 0, 0); }
      if (t >= 21 && t < 25 && sd === 1) { const A2 = f.arms[0]; A2.sh.rotation.set(-1.2, 0, -0.5); A2.el.rotation.set(-0.3, 0, 0); } /* abklatschen */
      // Einlaufkind an der Hand
      const kid = intro.kids[sd * 11 + i]; if (kid) { if (t >= walkS && t < 19.5 + (i % 3) * 0.3) { kid.root.visible = true; kid.root.position.set(x + Math.cos(yaw) * 0.55 * (sd ? 1 : -1), 0, z + (t < 21 && t >= walkE ? -0.7 : -Math.sin(yaw) * 0.55)); kid.yaw = yaw; kid.root.rotation.set(0, yaw, 0); pose(kid, sp, sp ? 0.05 : 0, t); }
        else if (t >= 19.5 && t < 26) { kid.root.visible = true; const k = cl((t - 19.5) / 4, 0, 1); kid.root.position.set(lerp(x, sd ? 20 : -20, k), 0, lerp(-4.7, -37, k)); kid.yaw = Math.atan2((sd ? 20 : -20) - x, -33); kid.root.rotation.set(0, kid.yaw, 0); pose(kid, 4, 0.05, t); }
        else kid.root.visible = false; }
    }));
    // Schiri-Gespann vorneweg, Kapitäne zur Platzwahl
    refs.forEach((r, i) => { const x = (i - 1) * 0.9; if (t < 3) { r.root.visible = false; return; } r.root.visible = true; let z = t < 10 ? lerp(tunnel.z, -4, cl((t - 3) / 5, 0, 1)) : -4; let xx = x, yaw = t < 8 ? 0 : Math.PI;
      if (t > 25 && i === 0) { const k = cl((t - 25) / 3, 0, 1); z = lerp(-4, 0, k); xx = lerp(x, 0, k); yaw = Math.PI / 2; } else if (t > 25) { const k = cl((t - 25) / 5, 0, 1); z = lerp(-4, i === 1 ? -35 : 35, k); }
      r.root.position.set(xx, 0, z); r.yaw = yaw; r.root.rotation.set(0, yaw, 0); pose(r, t > 3 && t < 8 ? 1.4 : 0, 0.05, t); });
    // Kamera
    let cp, ct, hf;
    if (t < 3) { cp = [-30, 55, -95]; ct = [0, 0, 0]; hf = 70; }
    else if (t < 13) { cp = [6, 1.7, 2]; ct = [0, 1.3, -10]; hf = 46; }
    else if (t < 21) { cp = [0, 4, -19]; ct = [0, 1.2, -4]; hf = 58; }
    else if (t < 25) { cp = [-14, 2.5, 3]; ct = [0, 1.3, -3.6]; hf = 40; }
    else { cp = [0, 21, WZ(0) - 30]; ct = [0, 0.4, 1]; hf = 40; }
    camera.position.set(...cp); camera.lookAt(...ct); camera.fov = 2 * Math.atan(Math.tan(hf * Math.PI / 360) / camera.aspect) * 180 / Math.PI; camera.updateProjectionMatrix();
    crowdU.excite.value = t > 3 && t < 20 ? 0.6 : 0.15;
    // Aufstellungen einblenden
    const li = $q('.lineup'); const show = t > 13 && t < 24.5; if (show && !li.dataset.k) { li.dataset.k = 1; li.innerHTML = [0, 1].map(sd => { const T0 = M.T[sd]; const C = sd ? A : H; return `<div class="col"><div class="hd" style="border-color:${sd ? K.a : K.h}">${esc0(C ? C.name : '')}</div>${T0.pl.slice(0, 11).map(m => `<div><b>${typeof shirtNo === 'function' ? shirtNo(T0, m) : ''}</b> ${esc0(m.p ? m.p.ln : '')}</div>`).join('')}</div>`; }).join(''); }
    li.style.display = show ? 'flex' : 'none';
    return true;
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
    if (L2.rp && L2.rp.n == null) { const g = /Tor/.test(L2.rp.lab || ''); L2.rp.n = g ? 2 : 1; L2.rp.pass = 1; const ev0 = M.ev.find(e => e.h === L2.rp.h && Math.abs(e.c - (L2.rp.to - 1.2)) < 0.05); L2.rp.end = ev0 ? (ev0.side === 0 ? 1 : -1) : null; }
    if (L2.rp) { now = L2.rp.from + (tNow - L2.rp.t0) / 1000 * L2.rp.sp; if (now > L2.rp.to) { if (L2.rp.pass < L2.rp.n) { L2.rp.pass++; L2.rp.t0 = tNow; L2.rp.from = L2.rp.to - 4.5; now = L2.rp.from; } else { L2.rp = null; now = L2.clock; L2.tickT = tNow; } } } /* Tore: zwei Perspektiven, die zweite kürzer */
    else if (L2.playing && L2.tickT && (L2.mode === 'full' || L2.inScene)) now = L2.clock + Math.min(0.1, (tNow - L2.tickT) / 1000) * (L2.mode === 'full' ? L2.speed : L2.hlSpeed);
    const F = M.sf; if (!F || !F.length) { renderer.render(scene, camera); return; }
    const realNow = now; const fLive = F[frameAt(F, L2.half, realNow)];
    // VAR-Abseits: Standbild im Moment der Ballabgabe, kalibrierte Linien
    let hv = L2.half, vo = null;
    if (!L2.rp && fLive && fLive.call === '📺 VAR-Check') { const ne = M.ev.find(e => e.t === 'note' && e.vo && e.h === L2.half && realNow >= e.c + 5 && realNow < e.c + 220); if (ne && ne.vo.c != null) { vo = ne.vo; now = vo.c; hv = vo.h || L2.half; } }
    const i1 = frameAt(F, hv, now); const f0 = F[i1], f1 = F[Math.min(F.length - 1, i1 + 1)];
    const span = f1 !== f0 && f1.h === f0.h ? Math.max(0.01, f1.c - f0.c) : 1; const k = f1 !== f0 && f1.h === f0.h ? cl((now - f0.c) / span, 0, 1) : 0;
    const gameDt = vo ? 0 : Math.max(0, Math.min(1, (L2.rp ? L2.rp.sp : (L2.playing ? (L2.mode === 'full' ? L2.speed : L2.hlSpeed) : 0)) * dtR));
    // Schuss/Pass erkennen (Ballführender verliert den Ball) und Ballannahme (neuer Ballführender)
    if (i1 !== lastI) { for (let j = Math.max(1, lastI < 0 ? i1 - 3 : Math.max(i1 - 3, lastI)); j <= Math.min(F.length - 1, i1 + 1); j++) { const a = F[j - 1], b = F[j]; if (!a || !b || a.car === b.car) continue;
        if (a.car) { const f = figs.get(a.car); if (f && f.kickAt !== b.c && /Einwurf/.test(a.call || '')) { f.kickAt = b.c; f.throwT = b.c - 0.1; R.thrF = f; } else if (f && f.kickAt !== b.c) { f.kickAt = b.c; f.kick = b.c - 0.12; f.kleg = (b.wf === a.car || a.wf === a.car || (F[j + 1] && F[j + 1].wf === a.car)) ? -f.kf : f.kf; /* schwacher Fuß */ const nb = F[j + 1]; const v = nb && nb.h === b.h ? Math.hypot(nb.b[0] - b.b[0], nb.b[1] - b.b[1]) / Math.max(0.05, nb.c - b.c) : 15; f.kpow = cl(v / 24, 0.45, 1.15); } }
        if (b.car) { const f = figs.get(b.car); if (f && f.recvAt !== b.c) { f.recvAt = b.c; f.recv = b.c - 0.12; } } }
      lastI = i1; }
    // Spieler
    const seen = new Set();
    const bz0 = f0.b[2] || 0, bxw0 = WX(f0.b[1]), bzw0 = WZ(f0.b[0]);
    for (let s = 0; s < 2; s++) { const Tt = M.T[s]; Tt.pl.forEach((m, j) => {
      if (j >= f0.n[s] || j >= f1.n[s]) return; const o0 = 2 * (s ? f0.n[0] + j : j), o1 = 2 * (s ? f1.n[0] + j : j);
      const x0 = f0.p[o0], y0 = f0.p[o0 + 1], x1 = f1.p[o1], y1 = f1.p[o1 + 1]; if (x0 !== x0 || x1 !== x1) return;
      let f = figs.get(m.id); if (!f) { f = mkPlayer(m, s, j); figs.set(m.id, f); }
      seen.add(m.id);
      const X = WX(lerp(y0, y1, k)), Z = WZ(lerp(x0, x1, k));
      const vx = (y1 - y0) / span, vz = (x1 - x0) / span; const sp = Math.hypot(vx, vz);
      f.root.position.set(X, 0, Z); f.root.visible = true; f.spd = sp; f.dirX = vx;
      const toBall = Math.atan2(bxw0 - X, bzw0 - Z); let yawT = sp > 3.2 || f0.car === m.id ? Math.atan2(vx, vz) : sp > 0.7 ? (() => { const mv = Math.atan2(vx, vz); let d = ((toBall - mv + Math.PI) % TAU + TAU) % TAU - Math.PI; return Math.abs(d) < 1.9 ? mv + d * 0.5 : toBall; })() : toBall; /* wer langsam läuft, behält den Ball im Blick (auch rückwärts/seitwärts) */
      if (f0.car === m.id && sp < 0.7) yawT = f.yaw;
      let dy = ((yawT - f.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI; f.yaw += dy * Math.min(1, gameDt * 6 + dtR * 2); f.root.rotation.y = f.yaw;
      // Kopfballduell: alle, die nah genug am hohen Ball sind, springen – nicht nur einer
      const dB = Math.hypot(bxw0 - X, bzw0 - Z);
      if (bz0 > 1.3 && bz0 < 3.3 && dB < 1.9 && !f.gk && now - f.head_ > 0.9) f.head_ = now - (dB > 1.2 ? 0.05 : 0);
      f.catchA = f.gk && dB < 1.8 && bz0 > 0.9 && bz0 < 2.9;
      pose(f, f0.car === m.id ? Math.max(sp, 1.2) : sp, gameDt, now);
      f.root.rotation.z = 0; f.root.rotation.x = 0; if (f.gk) gkAnim(f, F, now, X, Z); momentAnim(f, now, f0); foulAnim(f, now);
    }); }
    for (const [id, f] of figs) if (!seen.has(id)) { // Platzverweis: geht mit gesenktem Kopf vom Platz, statt zu verschwinden
      const rc = M.ev.find(e => (e.t === 'red' || e.t === 'gelbrot') && e.p === id && e.h === L2.half && now >= e.c && now < e.c + 30);
      if (rc && f.root.visible !== false) { const t = now - rc.c; if (t > 6) { const P = f.root.position; const tx = 0, tz = WZ(0) - 4; const d = Math.hypot(tx - P.x, tz - P.z); if (d > 0.8) { const st = Math.min(d, 1.3 * gameDt); P.x += (tx - P.x) / d * st; P.z += (tz - P.z) / d * st; f.yaw = Math.atan2(tx - P.x, tz - P.z); f.root.rotation.set(0, f.yaw, 0); pose(f, 1.3, gameDt, now); f.head.rotation.x = 0.5; } else f.root.visible = false; } else { pose(f, 0, gameDt, now); foulAnim(f, now); } continue; }
      f.root.visible = false; }
    // Ball: weiche Flugkurve durch vier Stützpunkte (Catmull-Rom), am Fuß beim Dribbling
    const fm = F[i1 - 1], f2 = F[i1 + 2];
    const okN = (a2, b2) => a2 && b2 && a2.h === b2.h && Math.hypot(a2.b[0] - b2.b[0], a2.b[1] - b2.b[1]) < 9;
    const cr = (i) => { const P1 = f0.b[i], P2 = f1.b[i]; if (!okN(f0, f1)) return lerp(P1, P2, k); const P0 = okN(fm, f0) ? fm.b[i] : 2 * P1 - P2, P3 = okN(f1, f2) ? f2.b[i] : 2 * P2 - P1; const t = k, t2 = t * t, t3 = t2 * t; return 0.5 * (2 * P1 + (-P0 + P2) * t + (2 * P0 - 5 * P1 + 4 * P2 - P3) * t2 + (-P0 + 3 * P1 - 3 * P2 + P3) * t3); };
    let bx = cr(0), by = cr(1), bz = Math.max(0, cr(2) || 0); const hidB = (f0.b[2] || 0) < -0.5 && (f1.b[2] || 0) < -0.5; /* alter Ball ist auf der Tribüne – der neue kommt vom Balljungen */
    let BX = WX(by), BZ = WZ(bx);
    { const rs2 = R.lastSave; if (rs2 && rs2.h === hv && now >= rs2.c && now < rs2.c + 0.55 && !vo) { const k2 = (now - rs2.c) / 0.55; const fr = F[frameAt(F, hv, rs2.c + 0.6)]; if (fr) { const ex = WX(fr.b[1]), ez = WZ(fr.b[0]); if (Math.hypot(ex - rs2.at.x, ez - rs2.at.z) > 2) { BX = lerp(rs2.at.x, ex, k2); BZ = lerp(rs2.at.z, ez, k2); bz = lerp(rs2.at.y, 0, k2) + Math.sin(k2 * Math.PI) * 1.2; } } } } /* Abpraller: der Ball fliegt sichtbar vom Torwart weg statt zu springen */
    const cf = f0.car && f0.car === f1.car ? figs.get(f0.car) : null;
    R.carK = lerp(R.carK || 0, cf ? 1 : 0, Math.min(1, gameDt * 8 + (cf ? 0 : 1) * (R.carK < 0.05 ? 1 : 0)));
    if (cf && R.carK > 0.01) { const touch = 0.42 + 0.38 * Math.abs(Math.sin(cf.ph * 0.5)); const side = cf.kf * -0.06; const fx = cf.root.position.x + Math.sin(cf.yaw) * touch + Math.cos(cf.yaw) * side, fz = cf.root.position.z + Math.cos(cf.yaw) * touch - Math.sin(cf.yaw) * side;
      BX = lerp(BX, fx, R.carK); BZ = lerp(BZ, fz, R.carK); bz = lerp(bz, 0, R.carK); }
    // Ruhender Ball – so wie es die Simulation vorgibt: der Torwart holt sich hinter dem Tor einen Ball vom Hütchen und trägt ihn zum Fünfer, Balljungen werfen beim Einwurf/Ecke einen neuen Ball zu, prallt er von der Bande zurück, holt ihn ein Spieler oder passt ihn dem Ausführenden zu. Beim Einwurf hält der Spieler den Ball über den Kopf.
    { const dc = f0.call || ''; const m3 = /Einwurf|Abstoß|Ecke|Freistoß/.exec(dc);
      if (m3 && !cf && !vo) { const aw = H && dc.endsWith(' ' + H.short) ? 0 : 1; const tk = m3[0] === 'Abstoß' ? (gkFig(aw) || nearestFig(BX, BZ, aw)) : nearestFig(BX, BZ, aw);
        if (tk) { const P = tk.root.position; const d = Math.hypot(P.x - BX, P.z - BZ); const fw = [Math.sin(tk.yaw), Math.cos(tk.yaw)]; const A0 = tk.arms[0], A1 = tk.arms[1];
          if (d < 1.4 && bz > 0.5 && m3[0] === 'Abstoß') { BX = P.x + fw[0] * 0.32; BZ = P.z + fw[1] * 0.32; bz = tk.legL + 0.12 * tk.s; for (const A2 of [A0, A1]) { A2.sh.rotation.set(-0.95, 0, -A2.sd * 0.28); A2.el.rotation.set(-0.7, 0, 0); } } /* trägt den Ball vor der Brust */
          else if (m3[0] === 'Einwurf' && d < 1.3 && bz < 0.4) { BX = P.x - fw[0] * 0.05; BZ = P.z - fw[1] * 0.05; bz = tk.legL + 0.95 * tk.s; for (const A2 of [A0, A1]) { A2.sh.rotation.set(-2.85, 0, -A2.sd * 0.25); A2.el.rotation.set(-1.25, 0, 0); } }
          else if (m3[0] === 'Einwurf' && d < 3 && bz > 0.4) { for (const A2 of [A0, A1]) { A2.sh.rotation.set(-1.6, 0, -A2.sd * 0.2); A2.el.rotation.set(-0.3, 0, 0); } } } } /* fängt den zugeworfenen Ball */
      // Balljunge: kommt der neue Ball von außerhalb, steht der nächste Balljunge dort und wirft
      const outside = Math.abs(BZ) > PW / 2 + 0.6 || Math.abs(BX) > PL / 2 + 0.6;
      if (f0.call && !hidB && outside && bz > 0.2 && (R.prevHid || R.kidT > now - 1.2)) { if (R.prevHid) { let bk = null, bd = 1e9; for (const q of ballKids) { const dd = Math.hypot(q.x - BX, q.z - BZ); if (dd < bd) { bd = dd; bk = q; } } if (bk) { R.kidB = bk; R.kidT = now; R.kidP = [BX, BZ]; } } }
      R.prevHid = hidB && !!f0.call;
      for (const q of ballKids) { const act = q === R.kidB && now - R.kidT < 3.5 && now >= R.kidT; const k = q.k;
        if (act) { const tt = now - R.kidT; const [ox, oz] = R.kidP; const px = ox + Math.sign(ox) * (Math.abs(ox) > PL / 2 ? 0.6 : 0), pz = oz + Math.sign(oz) * (Math.abs(oz) > PW / 2 ? 0.6 : 0); k.root.position.set(px, 0, pz); k.yaw = Math.atan2(-px, -pz); k.root.rotation.set(0, k.yaw, 0); pose(k, 0, 0, now);
          const kk = Math.min(1, tt / 0.6); for (const A2 of k.arms) { A2.sh.rotation.set(lerp(-2.9, -1.3, kk), 0, -A2.sd * 0.2); A2.el.rotation.set(lerp(-1.3, 0, kk), 0, 0); } }
        else if (q.k.root.position.x !== q.x || q.k.root.position.z !== q.z) { k.root.position.set(q.x, 0, q.z); k.root.rotation.set(0, Math.atan2(-q.x, -q.z), 0); k.legs.forEach(L => { L.hip.rotation.x = -1.45; L.kn.rotation.x = 1.5; }); k.hips.position.y = 0.42; k.arms.forEach(A2 => { A2.sh.rotation.set(-0.5, 0, 0); A2.el.rotation.set(0, 0, 0); }); k.torso.rotation.set(0, 0, 0); } }
      // Abpraller von der Bande: wer den Ball zum Ausführenden spielt, macht eine Passbewegung
      if (f0.call && !cf && R.deadB) { const mv = Math.hypot(BX - R.deadB[0], BZ - R.deadB[1]); if (gameDt > 0 && mv / Math.max(dtR, 1e-3) > 3 && !R.deadMv && !outside && bz < 1.2) { const pf = nearestFig(R.deadB[0], R.deadB[1]); if (pf && Math.hypot(pf.root.position.x - R.deadB[0], pf.root.position.z - R.deadB[1]) < 2.5) { pf.kick = now - 0.15; pf.kpow = 0.5; pf.kleg = pf.kf; } R.deadMv = 1; } if (mv / Math.max(dtR, 1e-3) < 0.3) R.deadMv = 0; }
      R.deadB = f0.call ? [BX, BZ] : null; }
    ball.visible = !hidB; bshadow.visible = !hidB;
    const tf = R.thrF; if (tf && now - (tf.throwT || -9) < 0.5 && now >= tf.throwT) { const k3 = (now - tf.throwT) / 0.5; for (const A2 of tf.arms) { A2.sh.rotation.set(lerp(-2.85, -1.2, k3), 0, -A2.sd * 0.2); A2.el.rotation.set(lerp(-1.25, 0, k3), 0, 0); } tf.torso.rotation.x = lerp(-0.25, 0.35, k3); } /* Einwurf: über den Kopf nach vorn */
    if (prevB) { const dx = BX - prevB[0], dz = BZ - prevB[1]; spinX += dz / 0.11; spinZ -= dx / 0.11; }
    prevB = [BX, BZ]; ball.position.set(BX, 0.11 + bz, BZ); ball.rotation.set(spinX, 0, spinZ);
    bshadow.position.set(BX + bz * 0.25, 0.025, BZ + bz * 0.1); bshadow.scale.setScalar(Math.max(0.15, 0.38 - bz * 0.03)); bshadow.material.opacity = Math.max(0.15, 0.8 - bz * 0.08);
    // Schiedsrichter und Assistenten mit Handzeichen und Fahnenzeichen
    if (f0.r && f1.r) { const rr = [0, 1, 2, 3].map(i => lerp(f0.r[i], f1.r[i], k));
      const call = f0.call || ''; if (call !== R.callK) { R.callK = call; R.callT = now; } const cT = now - (R.callT || 0);
      const awardDir = /Freistoß|Einwurf|Ecke|Abstoß|Elfmeter/.test(call) ? (H && call.endsWith(' ' + H.short) ? 1 : -1) : 0; /* Heim spielt immer in +X */
      const ps = [[WX(rr[1]), WZ(rr[0])], [WX(rr[2]), WZ(0) - 1.0], [WX(rr[3]), WZ(PW) + 1.0]];
      refs.forEach((f, i) => { const [X, Z] = ps[i]; const ox = f.root.position.x, oz = f.root.position.z; f.root.position.set(X, 0, Z); const sp = gameDt > 0 ? Math.min(9, Math.hypot(X - ox, Z - oz) / gameDt) : 0;
        let yawT = i === 0 ? (sp > 0.8 ? Math.atan2(X - ox, Z - oz) : Math.atan2(BX - X, BZ - Z)) : (i === 1 ? 0 : Math.PI);
        let sig = null;
        if (i === 0) {
          const card = M.ev.find(e => (e.t === 'yel' || e.t === 'red' || e.t === 'gelbrot') && e.h === L2.half && now >= e.c + 2.6 && now <= e.c + 6.5);
          if (call === '📺 VAR-Check') sig = () => { const A2 = f.arms[0]; A2.sh.rotation.set(-0.3, 0, -2.6); A2.el.rotation.set(0, 0, -2.0); }; /* Hand am Ohr: hört dem Video-Assistenten zu */
          else if (card) sig = () => { armFwd(f, 0, 3.0); f.arms[0].sh.rotation.z = -0.12; f.cardM.visible = true; f.cardM.material.color.set(card.t === 'yel' ? 0xffd400 : 0xe8212b); };
          else if (call && cT < 3.2) {
            if (/^⚽/.test(call)) { yawT = Math.atan2(0 - X, 0 - Z); sig = () => armFwd(f, 1, 1.25); }
            else if (/Elfmeter/.test(call)) { const sx = WX(awardDir > 0 ? PL - 11 : 11); yawT = Math.atan2(sx - X, 0 - Z); sig = () => armFwd(f, 1, 1.3); }
            else if (/Ecke|Abstoß/.test(call) && !(Math.abs(BX) > 40)) { yawT = Math.atan2(BX - X, BZ - Z); sig = () => armFwd(f, 1, 2.0); }
            else if (awardDir && !/Anstoß|Abstoß|Ecke/.test(call)) { yawT = Math.PI; const sd = -awardDir; sig = () => armOut(f, sd, 2.3); } } /* Richtung anzeigen, frontal zur Kamera */
        } else {
          const myHalf = i === 1 ? BX < 0 : BX >= 0; const loc = i === 1 ? 1 : -1; const nearLine = i === 1 ? BZ < -28 : BZ > 28;
          const sub = i === 2 && M.ev.find(e => e.t === 'sub' && e.h === L2.half && now >= e.c && now <= e.c + 4);
          if (sub) sig = () => { armFwd(f, 0, 2.9); armFwd(f, 1, 2.9); f.arms[0].sh.rotation.z = 0.3; f.arms[1].sh.rotation.z = -0.3; flagTo(f, 0); };
          else if (call && cT < 3.5 && myHalf) {
            if (/Abseits/.test(call)) sig = () => { flagTo(f, 0); if (cT < 1.6) armFwd(f, 0, 3.05); else armFwd(f, 0, 2.15); }; /* erst hochhalten, nach dem Pfiff ins Feld zeigen */
            else if (/Ecke/.test(call)) { const sd = Math.sign(BX) * loc; sig = () => { const ai = armOut(f, sd, 0.8); flagTo(f, ai); }; }
            else if (/Abstoß/.test(call)) { const sd = Math.sign(BX) * loc; sig = () => { const ai = armOut(f, sd, 1.57); flagTo(f, ai); }; }
            else if (/Einwurf/.test(call) && nearLine && awardDir) { const sd = awardDir * loc; sig = () => { const ai = armOut(f, sd, 2.3); flagTo(f, ai); }; } }
        }
        let dy = ((yawT - f.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI; f.yaw += dy * Math.min(1, dtR * 5); f.root.rotation.y = f.yaw;
        if (f.cardM) f.cardM.visible = false;
        pose(f, sig ? Math.min(sp, 0.2) : sp, gameDt, now); if (sig) sig(); }); }
    // Trainer: tigert durch die Coaching-Zone, jubelt bei Toren
    { const gl = M.ev.find(e => e.t === 'goal' && e.h === L2.half && now >= e.c && now < e.c + 12); coaches.forEach((co, sd) => { const t = now * 0.35 + sd * 2; const x = (sd === 0 ? -11 : 11) + (sd ? -3 : 3) + Math.sin(t) * 1.6; const ox = co.root.position.x; co.root.position.x = x; pose(co, Math.abs(x - ox) / Math.max(1e-3, gameDt) * 0.6, gameDt, now); co.root.rotation.y = Math.PI + Math.atan2(BX - x, -40) * 0.6;
      if (gl && gl.side === sd) { co.arms.forEach(A2 => { A2.sh.rotation.set(-2.9, 0, A2.sd * 0.3); A2.el.rotation.set(-0.3, 0, 0); }); co.hips.position.y = co.legL + Math.abs(Math.sin(now * 7)) * 0.25; }
      else if (gl) { co.arms.forEach(A2 => { A2.sh.rotation.set(-0.3, 0, A2.sd * 0.6); A2.el.rotation.set(-1.9, 0, 0); }); } }); } /* der eine reißt die Arme hoch, der andere stemmt die Hände in die Hüften */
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
    // Kamera – im TV-Modus führt die Regie: Führungskamera im Spiel, in Unterbrechungen Großaufnahmen, nach Toren Jubel, Fans, Bank und Zeitlupen
    const att = f0.car ? (M.T[0].pl.some(m => m.id === f0.car) ? 0 : 1) : (R.att != null ? R.att : 0); R.att = att;
    let mode = camMode, shot = null;
    if (L2.rp) mode = 'rp';
    else if (camMode === 'tv' && !vo) shot = director(L2, F, i1, now, f0, BX, BZ);
    let px, py, pz, tx = BX, ty = 0.4 + bz * 0.35, tz = BZ * 0.55, hf = 38, cut = false;
    if (shot && shot.k !== 'main') {
      const sk = shot.k + ':' + (shot.id || '') + ':' + shot.t0; if (sk !== R.shotK) { R.shotK = sk; cut = true; }
      const sf = shot.f; const P = sf ? sf.root.position : null;
      if ((shot.k === 'close' || shot.k === 'half') && P) { const near = shot.k === 'close'; const hgt = sf.s * 1.8; const ang = shot.ang || 0;
        const yw = sf.yaw + ang, dd = near ? 4.6 : 9.5; px = P.x + Math.sin(yw) * dd; pz = cl(P.z + Math.cos(yw) * dd, -37.5, 37.5); py = hgt * (near ? 0.85 : 1.25); tx = P.x; ty = hgt * (near ? 0.74 : 0.55); tz = P.z; hf = near ? 30 : 40; } /* von vorn, damit man das Gesicht sieht */
      else if (shot.k === 'follow' && P) { const dir = sf.side === 0 ? 1 : -1; px = P.x - dir * 6; py = 6.5; pz = Math.max(WZ(0) - 9, P.z - 22); tx = P.x + dir * 2; ty = 1; tz = P.z; hf = 30; } /* halbnah von der Seite, zieht mit */
      else if (shot.k === 'tight') { const T2 = P || { x: BX, z: BZ }; px = cl(T2.x * 0.12, -6, 6); py = 21; pz = WZ(0) - 30; tx = T2.x; ty = 0.5; tz = T2.z * 0.8; hf = 20; } /* Führungskamera, aber eng gezoomt */
      else if (shot.k === 'goalcam') { const e = shot.end; px = e * (PL / 2 + 6.5); py = 1.9; pz = cl(BZ * 0.25, -5, 5); tx = BX * 0.6; ty = 1.1; tz = BZ * 0.6; hf = 58; }
      else if (shot.k === 'crowd') { const e = shot.end; px = e * 40; py = 4.5; pz = e > 0 ? -12 : 0; tx = e * 75; ty = 14; tz = e > 0 ? -26 : 0; hf = 46; } /* Heim: Kurve hinter dem linken Tor, Gäste: Block in der rechten Ecke */
      else if (shot.k === 'bench') { const x = shot.side === 0 ? -11 : 11; px = x + (x < 0 ? 9 : -9); py = 2.3; pz = 39; tx = x; ty = 1.1; tz = WZ(PW) + 6.6; hf = 44; } /* seitlich an der Bank entlang, hinter der Bande */
      else if (shot.k === 'stadium') { px = -20; py = 70; pz = -120; tx = 0; ty = 0; tz = 0; hf = 70; }
      else shot = null;
    }
    if (!shot || shot.k === 'main') {
      if (R.shotK !== 'main') { if (R.shotK) cut = true; R.shotK = 'main'; }
      if (mode === 'tv') { px = cl(BX * 0.12, -6, 6); py = 21; pz = WZ(0) - 30; hf = 34 - Math.min(6, Math.abs(BX) * 0.1) + (BZ < -20 ? 3 : 0); tz = BZ < 0 ? BZ * 0.97 + 1 : BZ * 0.6 + 1; } /* am nahen Rand weiter runterschwenken, damit Einwürfe unten im Bild sind */ /* Führungskamera auf der Haupttribüne an der Mittellinie: schwenkt nur und zoomt ein wenig, wie im Fernsehen */
      else if (mode === 'nah') { px = cl(BX * 0.95, -48, 48); py = 10; pz = WZ(0) - 14; hf = 24; tz = BZ * 0.95; }
      else if (mode === 'hoch') { px = cl(BX * 0.6, -30, 30); py = 45; pz = WZ(0) - 30; hf = 62; tz = 0; tx = BX * 0.7; }
      else if (mode === 'rp') { const ps = L2.rp.pass || 1; const e = L2.rp.end || (BX >= 0 ? 1 : -1);
        if (ps === 1 && L2.rp.n > 1) { px = e * (PL / 2 + 9); py = 4.2; pz = BZ * 0.35; tx = BX; ty = 0.6 + bz * 0.5; tz = BZ; hf = 44; } /* hinter dem Tor, leicht erhöht */
        else if (L2.rp.n > 1) { px = cl(BX - e * 10, -50, 50); py = 9; pz = WZ(PW) + 12; tx = BX; tz = BZ * 0.8; hf = 26; } /* Gegenschuss von der anderen Seite */
        else { px = cl(BX * 0.95, -48, 48); py = 10; pz = WZ(0) - 14; hf = 24; tz = BZ * 0.75; } }
      else { const dir = att === 0 ? 1 : -1; px = WX(dir > 0 ? PL : 0) + dir * 22; py = 9; pz = BZ * 0.45; tx = BX + dir * 6; tz = BZ; hf = 48; }
    }
    if (R.rpK !== (L2.rp ? L2.rp.t0 + ':' + (L2.rp.pass || 1) : '')) { R.rpK = L2.rp ? L2.rp.t0 + ':' + (L2.rp.pass || 1) : ''; cut = true; wipe(); }
    const sm = cut ? 1 : Math.min(1, dtR * (L2.rp ? 4 : shot ? 3 : 2.2));
    cam.x = lerp(cam.x, px, sm); cam.y = lerp(cam.y, py, sm); cam.z = lerp(cam.z, pz, sm); cam.tx = lerp(cam.tx, tx, cut ? 1 : sm * 1.3); cam.ty = lerp(cam.ty, ty, sm); cam.tz = lerp(cam.tz, tz, sm); cam.hf = lerp(cam.hf, hf, cut ? 1 : sm * 0.6);
    camera.position.set(cam.x, cam.y, cam.z); camera.lookAt(cam.tx, cam.ty, cam.tz);
    const vf = 2 * Math.atan(Math.tan(cam.hf * Math.PI / 360) / camera.aspect) * 180 / Math.PI; if (Math.abs(camera.fov - vf) > 0.01) { camera.fov = vf; camera.updateProjectionMatrix(); }
    crowdU.psize.value = 1.15 * Hh * renderer.getPixelRatio() / (2 * Math.tan(camera.fov * Math.PI / 360)); /* ein Zuschauer ist gut einen Meter groß im Bild */
    if (T.shadows) { sun.target.position.set(cam.tx, 0, cam.tz * 0.5); sun.position.set(cam.tx + (night ? -40 : -60), night ? 90 : 70, (night ? -55 : 45)); }
    // Einblendungen
    // VAR-Linien und Kamera quer zur Linie
    varLines.forEach(l => l.visible = !!vo);
    if (vo) { const yOf = v => vo.side === 0 ? v : PL - v; const xd = WX(yOf(vo.ov)), xa = WX(yOf(vo.av)); varLines[0].position.x = xa; varLines[1].position.x = xd; const dir = vo.side === 0 ? 1 : -1;
      camera.position.set(xd - dir * 7, 15, WZ(0) - 12); camera.lookAt(xd + dir * 1.5, 0, 6); camera.fov = 2 * Math.atan(Math.tan(44 * Math.PI / 360) / camera.aspect) * 180 / Math.PI; camera.updateProjectionMatrix(); }
    R.vo = vo;
    hud(L2, realNow, fLive);
    if (!R.introChk) { R.introChk = 1; if (L2.half === 1 && L2.clock < 10 && !L2.rp && !M._intro3d) { M._intro3d = 1; introStart(L2); } }
    if (intro) { if (!introScene(L2, dtR)) {} }
    if (!psoScene(L2, now, dtR, gameDt)) $q('.pso').style.display = 'none';
    renderer.render(scene, camera);
  }
  function hud(L2, now, f0) {
    const sc = typeof liveScoreTxt === 'function' ? liveScoreTxt(M, L2) : M.sc; $q('.sc').textContent = `${sc[0]}:${sc[1]}`;
    const st = L2.ht ? 'HZ' : L2.done ? 'Ende' : (typeof clockTxt === 'function' ? clockTxt(L2.half, Math.min(now, M.clock + 0.1)) : '');
    const m = /^(\d+:\d+)(?:\s*\+(.*))?$/.exec(st); $q('.clk').textContent = m ? m[1] : st; const add = $q('.add'); const htL = (typeof HALF !== 'undefined' ? HALF : 2700) * (L2.half === 2 ? 2 : 1); const stA = L2.half === 1 ? M.st1 : L2.half === 2 ? M.st2 : null;
    const annT = stA != null && L2.half <= 2 && now >= htL - 15 ? '+' + Math.max(1, Math.round(stA / 60)) : ''; /* angezeigte Nachspielzeit wie die Tafel des vierten Offiziellen */
    const addT = annT || (m && m[2] ? '+' + m[2] : ''); if (addT) { add.style.display = 'flex'; add.textContent = addT; } else add.style.display = 'none';
    // Bauchbinde: Tor oder Karte
    let ban = '', cls = '';
    const g = M.ev.find(e => e.t === 'goal' && e.h === L2.half && now >= e.c + 1.5 && now - e.c < 9);
    if (g) { const p = G.players[g.p]; const C = g.side === 0 ? H : A; ban = `<span class="big">TOR</span><span>${esc0(p ? (p.fn ? p.fn[0] + '. ' : '') + p.ln : '')}</span><span style="opacity:.7">${esc0(C ? C.short : '')} · ${typeof minuteTxt === 'function' ? minuteTxt(L2.half, g.c) : ''}</span>`; cls = 'goal'; }
    else { const c = M.ev.find(e => (e.t === 'yel' || e.t === 'red' || e.t === 'gelbrot') && e.h === L2.half && now >= e.c + 2.2 && now <= e.c + 7);
      const sb = !c && M.ev.find(e => e.t === 'sub' && e.h === L2.half && now >= e.c + 0.5 && now <= e.c + 6);
      const ht = (typeof HALF !== 'undefined' ? HALF : 2700) * (L2.half === 2 ? 2 : 1); const st = L2.half === 1 ? M.st1 : L2.half === 2 ? M.st2 : null;
      if (sb) { const pi = G.players[sb.inn], po = G.players[sb.out]; ban = `<span style="color:#2ee59d">⬆ ${esc0(pi ? pi.ln : '')}</span><span style="color:#ff6b6b">⬇ ${esc0(po ? po.ln : '')}</span><span style="opacity:.7">${esc0((sb.side === 0 ? H : A) ? (sb.side === 0 ? H : A).short : '')}</span>`; }
      else if (!c && st != null && L2.half <= 2 && now >= ht - 20 && now < ht + 4) ban = `<span>⏱ Nachspielzeit</span><span class="big" style="color:#fff">+${Math.max(1, Math.round(st / 60))}</span>`;
      if (c) { const p = G.players[c.p]; const cols = c.t === 'yel' ? ['#ffd400'] : c.t === 'red' ? ['#e8212b'] : ['#ffd400', '#e8212b']; ban = cols.map(x => `<span class="card" style="background:${x}"></span>`).join('') + `<span>${esc0(p ? p.ln : '')}</span><span style="opacity:.7">${esc0((c.side === 0 ? H : A) ? (c.side === 0 ? H : A).short : '')}</span>`; } }
    const key = ban; if (key !== banKey) { banKey = key; const b = $q('.ban'); b.className = 'ban ' + cls; b.innerHTML = ban; b.style.display = ban ? 'flex' : 'none'; }
    { const vb = $q('.var'); const chk = f0 && f0.call === '📺 VAR-Check'; const note = !chk && M.ev.find(e => e.t === 'note' && e.ic === '📺' && e.h === L2.half && now >= e.c && now < e.c + 5);
      const vt = chk && R.vo ? `<b>VAR</b><span>Abseitsüberprüfung · ${(Math.max(0, R.vo.av - R.vo.ov) * 100).toFixed(0)} cm</span>` : chk ? '<b>VAR</b><span>Überprüfung läuft …</span>' : note ? '<b>VAR</b><span>' + esc0(note.txt) + '</span>' : ''; if (vb.dataset.k !== vt) { vb.dataset.k = vt; vb.innerHTML = vt; vb.style.display = vt ? 'flex' : 'none'; } }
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
