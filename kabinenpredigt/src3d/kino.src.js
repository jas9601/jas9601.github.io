// Kabinenpredigt – Kino-Vorschau (PC): echte Spielerfiguren mit Skelett und eingespielten Bewegungen (Mesh2Motion, CC0),
// PBR-Licht mit Himmel und Abendsonne, Umgebungsverdeckung, Glanz, weiche Schatten. Gespielt wird eine echte Szene aus der Simulation.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { Sky } from 'three/addons/objects/Sky.js';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const PL = 105, PW = 68, TAU = Math.PI * 2;
const WX = y => y - PL / 2, WZ = x => x - PW / 2;
const cl = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, k) => a + (b - a) * k;
const hsh = s => { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const lum = h => { const n = parseInt((h || '#888888').slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
const Q = new URLSearchParams(location.search); const BASE = './kino/';
const ULTRA = !/Android|iPhone|Mobile/i.test(navigator.userAgent) && Q.get('q') !== 'mid';

const stage = document.getElementById('stage'); const info = document.getElementById('info');
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, ULTRA ? 2 : 1.25)); renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.55; renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; stage.appendChild(renderer.domElement);
const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.3, 1200);

// ---------- Himmel, Licht: Flutlicht-Abend (Standard), Abendsonne (?licht=sonne) ----------
const NACHT = Q.get('licht') !== 'sonne';
const sky = new Sky(); sky.scale.setScalar(4000); scene.add(sky);
const sunDir = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(NACHT ? 90 + 1.2 : 90 - 14), THREE.MathUtils.degToRad(-130)); // tiefe Abendsonne bzw. kurz nach Sonnenuntergang
const su = sky.material.uniforms; su.turbidity.value = NACHT ? 2 : 6; su.rayleigh.value = NACHT ? 3 : 1.6; su.mieCoefficient.value = 0.004; su.mieDirectionalG.value = 0.85; su.sunPosition.value.copy(sunDir);
const pmrem = new THREE.PMREMGenerator(renderer); const envScene = new THREE.Scene(); envScene.add(sky.clone()); if (NACHT) { envScene.add(new THREE.HemisphereLight(0xfff4e0, 0x223018, 1)); const ring = new THREE.Mesh(new THREE.TorusGeometry(60, 3, 8, 64), new THREE.MeshBasicMaterial({ color: 0xffffff })); ring.rotation.x = Math.PI / 2; ring.position.y = 36; envScene.add(ring); }
scene.environment = pmrem.fromScene(envScene, 0.02).texture; scene.environmentIntensity = NACHT ? 0.22 : 0.45;
const sun = new THREE.DirectionalLight(0xffe2bf, NACHT ? 0 : 3.2); sun.position.copy(sunDir).multiplyScalar(160); sun.castShadow = !NACHT;
sun.shadow.mapSize.set(ULTRA ? 4096 : 2048, ULTRA ? 4096 : 2048); const sc = sun.shadow.camera; sc.left = -45; sc.right = 45; sc.top = 45; sc.bottom = -45; sc.near = 20; sc.far = 400; sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
scene.add(sun); scene.add(sun.target); scene.add(new THREE.HemisphereLight(NACHT ? 0x9fb4d8 : 0xcfe0ff, 0x3a5a2a, NACHT ? 0.12 : 0.35));
scene.fog = NACHT ? new THREE.FogExp2(0x1a2230, 0.0016) : new THREE.Fog(0xcdbfa8, 380, 1100);
// Flutlicht: Lichtband unter den Dachkanten aller vier Tribünen, dazu Strahler, die das Feld von mehreren Seiten ausleuchten – daher die typischen mehrfachen, weichen Schatten
const FLUT = [];
if (NACHT) { const spots = [[-34, 49], [0, 50], [34, 49], [-34, -49], [0, -50], [34, -49], [-66, 0], [66, 0], [-60, 42], [60, 42], [-60, -42], [60, -42]];
  spots.forEach(([x, z], i) => { const L = new THREE.SpotLight(0xfff3e2, i >= 8 ? 1700 : i < 6 ? 6200 : 3000, 0, THREE.MathUtils.degToRad(i >= 8 ? 40 : 60), 0.85, 2); L.position.set(x, 36, z); L.target.position.set(i >= 8 ? x * 0.72 : x * 0.35, 0, i >= 8 ? z * 0.62 : z < 0 && i < 6 ? 6 : z > 0 && i < 6 ? -6 : 0); /* Längsseiten leuchten jeweils die andere Hälfte aus, Eckstrahler die Eckfahnen */ const sh = ULTRA ? i < 6 : i === 1 || i === 4; L.castShadow = sh; if (sh) { L.shadow.mapSize.set(ULTRA ? 2048 : 1024, ULTRA ? 2048 : 1024); L.shadow.bias = -0.0004; L.shadow.normalBias = 0.04; L.shadow.radius = 2.5; L.shadow.camera.near = 20; L.shadow.camera.far = 140; } scene.add(L); scene.add(L.target); FLUT.push(L); }); if (Q.get('dbgsh')) { FLUT.forEach(L => { if (!L.castShadow) L.intensity = 0; }); }
  renderer.toneMappingExposure = 0.62; }

// ---------- Rasen: Mähstreifen, Halmstruktur als Normalen, Linien ----------
function canvas(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
const RUN = 7, TW = PL + 2 * RUN, TH = PW + 2 * RUN;
const texW = ULTRA ? 8192 : 4096, texH = Math.round(texW * TH / TW);
const grassC = canvas(texW, texH, (g, w, h) => { const s = w / TW, X = m => (m + RUN) * s, Y = m => (m + RUN) * s;
  g.fillStyle = '#356b2c'; g.fillRect(0, 0, w, h);
  for (let i = -1; i <= 18; i++) if (!(i % 2)) { g.fillStyle = 'rgba(255,255,230,0.07)'; g.fillRect(X(i * PL / 18), 0, PL / 18 * s, h); }
  const img = g.getImageData(0, 0, w, h), d = img.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 22; d[i] += n * 0.6; d[i + 1] += n; d[i + 2] += n * 0.4; } g.putImageData(img, 0, 0);
  { let sd = 7; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { const x = rn() * PL, y = rn() * PW, r = (2 + rn() * 7) * s, lt = rn() < 0.5; const gr = g.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), r); gr.addColorStop(0, lt ? 'rgba(190,210,120,0.05)' : 'rgba(10,40,10,0.06)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(X(x) - r, Y(y) - r, 2 * r, 2 * r); } } /* Rasen ist nie ganz gleichmäßig: große, weiche Flecken heller und dunkler */
  for (const [x0, x1, y] of [[2, PL / 2, PW - 1.2], [PL / 2, PL - 2, 1.2]]) { const gr = g.createLinearGradient(0, Y(y - 1.2), 0, Y(y + 1.2)); gr.addColorStop(0, 'rgba(120,110,60,0)'); gr.addColorStop(0.5, 'rgba(120,110,60,0.10)'); gr.addColorStop(1, 'rgba(120,110,60,0)'); g.fillStyle = gr; g.fillRect(X(x0), Y(y - 1.2), (x1 - x0) * s, 2.4 * s); } /* Laufspur der Linienrichter */
  for (const gx of [11, PL - 11, PL / 2]) { const r = (gx === PL / 2 ? 4 : 5) * s, gr = g.createRadialGradient(X(gx), Y(PW / 2), 0, X(gx), Y(PW / 2), r); gr.addColorStop(0, 'rgba(120,100,60,0.12)'); gr.addColorStop(1, 'rgba(120,100,60,0)'); g.fillStyle = gr; g.fillRect(X(gx) - r, Y(PW / 2) - r, 2 * r, 2 * r); } /* abgespielter Elfmeterpunkt und Anstoßkreis */
  for (const gx of [0, PL]) { const gr = g.createRadialGradient(X(gx), Y(PW / 2), 0, X(gx), Y(PW / 2), 10 * s); gr.addColorStop(0, 'rgba(120,96,58,0.35)'); gr.addColorStop(1, 'rgba(120,96,58,0)'); g.fillStyle = gr; g.fillRect(X(gx) - 11 * s, Y(PW / 2) - 11 * s, 22 * s, 22 * s); }
  g.strokeStyle = 'rgba(250,250,245,0.95)'; g.lineWidth = 0.12 * s; const R = (x1, y1, x2, y2) => g.strokeRect(X(x1), Y(y1), (x2 - x1) * s, (y2 - y1) * s);
  R(0, 0, PL, PW); g.beginPath(); g.moveTo(X(PL / 2), Y(0)); g.lineTo(X(PL / 2), Y(PW)); g.stroke(); g.beginPath(); g.arc(X(PL / 2), Y(PW / 2), 9.15 * s, 0, TAU); g.stroke();
  R(0, PW / 2 - 20.16, 16.5, PW / 2 + 20.16); R(PL - 16.5, PW / 2 - 20.16, PL, PW / 2 + 20.16); R(0, PW / 2 - 9.16, 5.5, PW / 2 + 9.16); R(PL - 5.5, PW / 2 - 9.16, PL, PW / 2 + 9.16);
  const a = Math.acos(5.5 / 9.15); g.beginPath(); g.arc(X(11), Y(PW / 2), 9.15 * s, -a, a); g.stroke(); g.beginPath(); g.arc(X(PL - 11), Y(PW / 2), 9.15 * s, Math.PI - a, Math.PI + a); g.stroke();
  g.fillStyle = '#fff'; for (const [x, y] of [[11, PW / 2], [PL - 11, PW / 2], [PL / 2, PW / 2]]) { g.beginPath(); g.arc(X(x), Y(y), 0.15 * s, 0, TAU); g.fill(); } });
const nrmC = canvas(1024, 1024, (g, w, h) => { const img = g.createImageData(w, h), d = img.data; for (let i = 0; i < d.length; i += 4) { const a = Math.random() * TAU, r = Math.random() * 0.55; d[i] = 128 + Math.cos(a) * r * 127; d[i + 1] = 128 + Math.sin(a) * r * 127; d[i + 2] = 255; d[i + 3] = 255; } g.putImageData(img, 0, 0); });
const grassT = new THREE.CanvasTexture(grassC); grassT.colorSpace = THREE.SRGBColorSpace; grassT.anisotropy = renderer.capabilities.getMaxAnisotropy();
const nrmT = new THREE.CanvasTexture(nrmC); nrmT.wrapS = nrmT.wrapT = THREE.RepeatWrapping; nrmT.repeat.set(TW / 1.2, TH / 1.2); nrmT.anisotropy = grassT.anisotropy;
// Halme aus der Nähe: feines Muster aus kurzen Strichen, alle 1,2 m wiederholt, über die Grundtextur gelegt
const bladeC = canvas(512, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const x = Math.random() * w, y = Math.random() * h, l = 3 + Math.random() * 7, a = -Math.PI / 2 + (Math.random() - 0.5) * 0.9, v = 70 + Math.random() * 120; g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 0.8 + Math.random(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
const bladeT = new THREE.CanvasTexture(bladeC); bladeT.wrapS = bladeT.wrapT = THREE.RepeatWrapping; bladeT.anisotropy = renderer.capabilities.getMaxAnisotropy();
{ const g = new THREE.PlaneGeometry(TW, TH); g.rotateX(-Math.PI / 2); const gm = new THREE.MeshStandardMaterial({ map: grassT, normalMap: nrmT, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.93, envMapIntensity: 0.5 });
  gm.onBeforeCompile = sh => { sh.uniforms.blade = { value: bladeT }; sh.uniforms.brep = { value: new THREE.Vector2(TW / 1.2, TH / 1.2) }; sh.fragmentShader = 'uniform sampler2D blade; uniform vec2 brep;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float bl = texture2D(blade, vMapUv * brep).r; float bl2 = texture2D(blade, vMapUv * brep * 0.23 + 0.37).r; diffuseColor.rgb *= 0.62 + 0.55 * bl * (0.75 + 0.5 * bl2);'); };
  const m = new THREE.Mesh(g, gm); m.receiveShadow = true; scene.add(m);
  const g2 = new THREE.PlaneGeometry(400, 400); g2.rotateX(-Math.PI / 2); const m2 = new THREE.Mesh(g2, new THREE.MeshStandardMaterial({ color: 0x2c5a2a, roughness: 1 })); m2.position.y = -0.03; m2.receiveShadow = true; scene.add(m2); }

// ---------- Tore, Banden, Tribünen mit Zuschauern ----------
const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.1 }); const NETS = [];
for (const e of [-1, 1]) { const x = e * PL / 2, r = 0.06; const cy = (l) => new THREE.CylinderGeometry(r, r, l, 16);
  for (const z of [-3.66 - r, 3.66 + r]) { const p = new THREE.Mesh(cy(2.44 + r), white); p.position.set(x, 1.22 + r / 2, z); p.castShadow = true; scene.add(p); }
  const cb = new THREE.Mesh(cy(7.32 + 4 * r), white); cb.rotation.x = Math.PI / 2; cb.position.set(x, 2.44 + r / 2, 0); cb.castShadow = true; scene.add(cb);
  // Netz als feines Linien-Gitter (Maschen 12 cm) – eine Textur würde in der Entfernung zu grauen Flächen verschwimmen
  const pts = []; const add = (a, b) => pts.push(a.x, a.y, a.z, b.x, b.y, b.z); const V = (dx, y, z) => new THREE.Vector3(x + e * dx, y, z); const m = 0.12;
  for (let z = -3.66; z <= 3.661; z += m) { add(V(2, 0, z), V(2, 2.44 * 0.75, z)); add(V(2, 2.44 * 0.75, z), V(0.9, 2.44, z)); add(V(0.9, 2.44, z), V(0, 2.44, z)); }
  for (let y = 0; y <= 2.44 * 0.75 + 0.01; y += m) add(V(2, y, -3.66), V(2, y, 3.66));
  for (let dx = 0; dx <= 2.01; dx += m) { const top = dx < 0.9 ? 2.44 : 2.44 - (dx - 0.9) / 1.1 * 2.44 * 0.25; add(V(dx, top, -3.66), V(dx, top, 3.66)); for (const z of [-3.66, 3.66]) add(V(dx, 0, z), V(dx, top, z)); }
  for (const z of [-3.66, 3.66]) for (let y = 0; y <= 2.44; y += m) { const xb = y < 2.44 * 0.75 ? 2 : 2 - (y - 1.83) / 0.61 * 1.1; add(V(0, y, z), V(xb, y, z)); }
  const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); const nm = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }); const NU = { uHit: { value: new THREE.Vector3(x, -9, 0) }, uAmp: { value: 0 }, uX: { value: x }, uE: { value: e } };
  nm.onBeforeCompile = sh => { Object.assign(sh.uniforms, NU); sh.vertexShader = 'uniform vec3 uHit; uniform float uAmp; uniform float uX; uniform float uE;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float inG = step(0.05, uE * (position.x - uX)); float w = max(0.0, 1.0 - length(position - uHit) / 1.4); transformed.x += uE * uAmp * w * w * inG; transformed.y -= abs(uAmp) * w * w * inG * 0.25;'); };
  NETS.push({ x, e, NU, t0: -1 }); scene.add(new THREE.LineSegments(ng, nm)); } /* das Netz beult aus, wenn der Ball einschlägt, und schwingt nach */
const adC = canvas(2048, 64, (g, w, h) => { const W = ['KABINENPREDIGT', 'FAIR PLAY', 'NACHWUCHS', 'TOOOR!']; for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#0d1118' : '#1d4ed8'; g.fillRect(i * 256, 0, 256, h); g.fillStyle = i % 2 ? '#2ee59d' : '#fff'; g.font = '900 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(W[i % 4], i * 256 + 128, h / 2); } });
const adT = new THREE.CanvasTexture(adC); adT.colorSpace = THREE.SRGBColorSpace; adT.wrapS = THREE.RepeatWrapping; adT.repeat.set(5, 1);
for (const [x, z, l, ry] of [[0, WZ(0) - 4.5, PL + 10, 0], [0, WZ(PW) + 4.5, PL + 10, Math.PI], [WX(0) - 6.4, 0, PW * 0.86, Math.PI / 2], [WX(PL) + 6.4, 0, PW * 0.86, -Math.PI / 2]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(l, 0.9, 0.12), [white, white, white, white, new THREE.MeshStandardMaterial({ map: adT, emissive: 0xffffff, emissiveMap: adT, emissiveIntensity: NACHT ? 1.6 : 0.6, roughness: 0.4 }), white]); b.position.set(x, 0.45, z); b.rotation.y = ry; b.castShadow = true; scene.add(b); }
let CROWDMAT = null; const STARM = [0.05, 0.06].map(o => new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: o, depthWrite: false })), STARL = [[-60, 42], [60, 42], [-60, -42], [60, -42]]; const BLOBG = new THREE.CircleGeometry(1, 28), BLOBM = [[0.5, 0.13], [0.36, 0.16], [0.22, 0.2]].map(([r, o]) => [r, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: o, depthWrite: false })]); const crowdU = { time: { value: 0 }, excite: { value: 0 }, psize: { value: 300 } };
// ---------- Stadion: Ränge mit Stufen, Sitzschalen in Vereinsfarben, Treppenaufgänge, Dach mit Trägern und Lichtband ----------
const STAND = [];
{ const conc = new THREE.MeshStandardMaterial({ color: 0x7d828a, roughness: 0.92 }), dark = new THREE.MeshStandardMaterial({ color: 0x151920, roughness: 0.85, side: THREE.DoubleSide }), roofM = new THREE.MeshStandardMaterial({ color: 0x9aa2ad, roughness: 0.45, metalness: 0.7, side: THREE.DoubleSide }), steel = new THREE.MeshStandardMaterial({ color: 0xc9ced6, roughness: 0.35, metalness: 0.85 });
  const lampM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2dc, emissiveIntensity: NACHT ? 9 : 0.4, roughness: 0.3 });
  const seatA = new THREE.Color('#c8102e'), seatB = new THREE.Color('#e8e8ea'), stair = new THREE.Color('#8c9098'), riserC = new THREE.Color('#5a5f68');
  const ROW = 0.8, RISE = 0.42, NR = 48, D0 = 3.2;
  for (const [cx, cz, len, dx, dz, nm] of [[0, WZ(0) - 9, PL + 22, 0, -1, 'g'], [0, WZ(PW) + 9, PL + 22, 0, 1, 'h'], [WX(0) - 9, 0, PW + 16, -1, 0, 'l'], [WX(PL) + 9, 0, PW + 16, 1, 0, 'r'], ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => [sx * (PL / 2 + 14), sz * (PW / 2 + 14), 46, sx * 0.7071, sz * 0.7071, sx > 0 ? 'r' : 'e'])]) { /* vier Ecktribünen schließen das Rund */
    const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = Math.atan2(dx, dz);
    // Stufen als ein Netz: Trittfläche (Sitzfarbe bzw. Treppengrau) + Setzstufe
    const P = [], C = [], I = []; const quad = (a, b, c, d, col) => { const o = P.length / 3; P.push(...a, ...b, ...c, ...d); for (let k = 0; k < 4; k++) C.push(col.r, col.g, col.b); I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
    const SEG = 12, nSeg = Math.ceil(len / SEG);
    for (let r = 0; r < NR; r++) { const z0 = D0 + r * ROW, y0 = 1.1 + r * RISE; for (let k = 0; k < nSeg; k++) { const x0 = -len / 2 + k * SEG, x1 = Math.min(len / 2, x0 + SEG), xs = x0 + 1.3;
        const seat = (r >= 22 && r < 24) ? riserC : ((Math.floor((x0 + len / 2) / SEG) + (r < 22 ? 0 : 1)) % 3 === 0 ? seatB : seatA);
        quad([x0, y0, z0], [xs, y0, z0], [xs, y0, z0 + ROW], [x0, y0, z0 + ROW], stair); quad([xs, y0, z0], [x1, y0, z0], [x1, y0, z0 + ROW], [xs, y0, z0 + ROW], seat);
        quad([x0, y0 - RISE, z0], [x1, y0 - RISE, z0], [x1, y0, z0], [x0, y0, z0], riserC); } }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); sg.setIndex(I); sg.computeVertexNormals();
    const steps = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide })); steps.receiveShadow = true; g.add(steps);
    const top = 1.1 + NR * RISE, back = D0 + NR * ROW;
    const wh = top + 13; const wall = new THREE.Mesh(new THREE.BoxGeometry(len, wh, 1), dark); wall.position.set(0, wh / 2, back + 0.5); g.add(wall);
    const front = new THREE.Mesh(new THREE.BoxGeometry(len, 1.1, 0.3), conc); front.position.set(0, 0.55, D0 - 0.15); g.add(front);
    const ry = top + 12; const roof = new THREE.Mesh(new THREE.BoxGeometry(len + 2, 0.5, back + 2), roofM); roof.position.set(0, ry, back / 2); roof.rotation.x = -0.05; roof.castShadow = !NACHT; g.add(roof);
    for (let x = -len / 2 + 6; x < len / 2; x += 12) { const tr = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.8, back + 2), steel); tr.position.set(x, ry - 1.1, back / 2); tr.rotation.x = -0.05; g.add(tr); }
    const fas = new THREE.Mesh(new THREE.BoxGeometry(len + 2, 2.2, 0.4), dark); fas.position.set(0, ry - 0.2, -0.3); g.add(fas);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(len - 4, 0.6, 0.3), lampM); lamp.position.set(0, ry - 1.5, -0.4); lamp.rotation.x = 0.5; g.add(lamp);
    scene.add(g); g.updateMatrixWorld(true); STAND.push({ g, len, nm, ROW, RISE, NR, D0, SEG }); }
  // durchgehender Dachring über allen Tribünen samt Ecken, innen umlaufendes Lichtband
  { const ry = 1.1 + NR * RISE + 12.3, rr = (sh, hx, hz, r) => { sh.moveTo(-hx + r, -hz); sh.lineTo(hx - r, -hz); sh.quadraticCurveTo(hx, -hz, hx, -hz + r); sh.lineTo(hx, hz - r); sh.quadraticCurveTo(hx, hz, hx - r, hz); sh.lineTo(-hx + r, hz); sh.quadraticCurveTo(-hx, hz, -hx, hz - r); sh.lineTo(-hx, -hz + r); sh.quadraticCurveTo(-hx, -hz, -hx + r, -hz); return sh; };
    const ix = PL / 2 + 9.5, iz = PW / 2 + 9.5, ox = PL / 2 + 58, oz = PW / 2 + 58; const sh = rr(new THREE.Shape(), ox, oz, 30); sh.holes.push(rr(new THREE.Path(), ix, iz, 16));
    const rg = new THREE.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: false, curveSegments: 12 }); rg.rotateX(Math.PI / 2); const ring = new THREE.Mesh(rg, roofM); ring.position.y = ry + 0.6; scene.add(ring);
    const lsh = rr(new THREE.Shape(), ix + 1.4, iz + 1.4, 17); lsh.holes.push(rr(new THREE.Path(), ix + 0.2, iz + 0.2, 16)); const lg = new THREE.ExtrudeGeometry(lsh, { depth: 0.35, bevelEnabled: false, curveSegments: 12 }); lg.rotateX(Math.PI / 2); const lr = new THREE.Mesh(lg, lampM); lr.position.y = ry - 0.9; scene.add(lr);
    const fsh = rr(new THREE.Shape(), ix + 0.3, iz + 0.3, 16); fsh.holes.push(rr(new THREE.Path(), ix, iz, 16)); const fg = new THREE.ExtrudeGeometry(fsh, { depth: 2.4, bevelEnabled: false, curveSegments: 12 }); fg.rotateX(Math.PI / 2); const fr = new THREE.Mesh(fg, dark); fr.position.y = ry + 0.6; scene.add(fr);
    const bsh = rr(new THREE.Shape(), ox, oz, 30); bsh.holes.push(rr(new THREE.Path(), ox - 1, oz - 1, 29)); const bg2 = new THREE.ExtrudeGeometry(bsh, { depth: ry + 1, bevelEnabled: false, curveSegments: 12 }); bg2.rotateX(Math.PI / 2); const bw = new THREE.Mesh(bg2, new THREE.MeshStandardMaterial({ color: 0x1a1f27, roughness: 0.9, side: THREE.DoubleSide })); bw.position.y = ry + 1; scene.add(bw); } }
// ---------- Zuschauer: echte 3D-Figuren (Instanzen), stehen, sitzen, springen bei Chancen, Arme hoch beim Tor ----------
const CROWD = (() => { // einfache Figur aus wenigen Teilen; 'arm' markiert die Arme, die das Shader-Programm hochreißt
  const parts = [], add = (geo, arm, col) => { const n = geo.attributes.position.count; geo.setAttribute('arm', new THREE.Float32BufferAttribute(new Float32Array(n).fill(arm), 1)); geo.setAttribute('skin', new THREE.Float32BufferAttribute(new Float32Array(n).fill(col), 1)); parts.push(geo.toNonIndexed()); };
  const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
  const cap = (r, l, x, y, z, sx = 1, sz = 1) => new THREE.CapsuleGeometry(r, l, 3, 10).scale(sx, 1, sz).translate(x, y, z);
  add(cap(0.19, 0.3, 0, 1.13, 0, 1.08, 0.62), 0, 0); add(cap(0.075, 0.48, -0.09, 0.55, 0.02, 1, 1), 0, 2); add(cap(0.075, 0.48, 0.09, 0.55, 0.02, 1, 1), 0, 2);
  add(new THREE.CylinderGeometry(0.05, 0.055, 0.1, 8).translate(0, 1.43, 0), 0, 1); add(new THREE.SphereGeometry(0.105, 12, 10).scale(0.92, 1.08, 1).translate(0, 1.56, 0.005), 0, 1);
  add(new THREE.SphereGeometry(0.112, 12, 6, 0, TAU, 0, 1.35).scale(0.95, 1.05, 1.02).translate(0, 1.575, -0.012), 0, 3);
  add(cap(0.052, 0.42, -0.25, 1.12, 0, 1, 1), -1, 0); add(cap(0.052, 0.42, 0.25, 1.12, 0, 1, 1), 1, 0);
  return BufferGeometryUtils.mergeGeometries(parts); })();
{ const pos = [], seed = []; const dens = ULTRA ? 0.86 : 0.45; const v = new THREE.Vector3(), q = new THREE.Quaternion();
  for (const st of STAND) for (let r = 0; r < st.NR; r++) for (let x = -st.len / 2 + 1.6; x < st.len / 2 - 0.3; x += 0.55) { if (((x + st.len / 2) % st.SEG) < 1.4) continue; if (r >= 22 && r < 24) continue; if (Math.random() > dens * (r < 3 ? 0.7 : 1)) continue;
    v.set(x + (Math.random() - 0.5) * 0.08, 1.1 + r * st.RISE, st.D0 + r * st.ROW + 0.45).applyMatrix4(st.g.matrixWorld); const rot = st.g.rotation.y + Math.PI + (Math.random() - 0.5) * 0.3; pos.push([v.x, v.y, v.z, rot, st.nm === 'r' || (st.nm === 'h' && x > 25) ? 1 : 0]); }
  const N = pos.length, im = new THREE.InstancedMesh(CROWD, null, N); const ph = new Float32Array(N * 4), col = new Float32Array(N * 3); const m4 = new THREE.Matrix4(), sc3 = new THREE.Vector3(), c = new THREE.Color(), home = new THREE.Color('#e32219'), away = new THREE.Color('#2a7d3a');
  pos.forEach(([x, y, z, ry, fan], i) => { const s = 0.92 + Math.random() * 0.16; m4.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), sc3.set(s, s, s)); im.setMatrixAt(i, m4);
    if (fan && Math.random() < 0.75) c.copy(away).offsetHSL(0, -0.1, (Math.random() - 0.5) * 0.15); else if (Math.random() < 0.55) c.copy(home).offsetHSL(0, -0.1, (Math.random() - 0.5) * 0.2); else if (Math.random() < 0.3) c.setHSL(0, 0, 0.92); else c.setHSL(Math.random(), 0.25, 0.12 + Math.random() * 0.35);
    col.set([c.r, c.g, c.b], i * 3); ph.set([Math.random() * 6.28, 0.6 + Math.random() * 0.8, fan, Math.random()], i * 4); });
  CROWD.setAttribute('ph', new THREE.InstancedBufferAttribute(ph, 4)); CROWD.setAttribute('shirt', new THREE.InstancedBufferAttribute(col, 3));
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.85 });
  mat.onBeforeCompile = sh => { sh.uniforms.time = crowdU.time; sh.uniforms.excite = crowdU.excite;
    sh.vertexShader = 'attribute float arm; attribute float skin; attribute vec4 ph; attribute vec3 shirt; uniform float time; uniform float excite; varying vec3 vCol;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float ex = excite * (0.55 + 0.45 * ph.y); float jump = abs(sin(time * (5.0 + ph.y * 2.0) + ph.x)) * 0.42 * ex * step(0.35, ph.w);
      if (arm != 0.0) { float up = clamp(ex * 1.3 + step(0.93, ph.w) * (0.5 + 0.5 * sin(time * 2.0 + ph.x)) * 0.7, 0.0, 1.0); vec3 sp = vec3(arm * 0.27, 1.36, 0.0); vec3 d = transformed - sp; float a = up * 2.9 * arm; float ca = cos(a), sa = sin(a); transformed = sp + vec3(d.x * ca - d.y * sa, d.x * sa + d.y * ca, d.z); }
      transformed.y += jump + sin(time * 1.3 + ph.x) * 0.02; transformed.x += sin(time * 0.7 + ph.x * 3.0) * 0.02;
      vec3 sk = mix(vec3(0.36, 0.22, 0.14), vec3(0.86, 0.66, 0.53), fract(ph.w * 7.3)); vCol = skin == 1.0 ? sk : skin == 2.0 ? vec3(0.07, 0.08, 0.1) + vec3(0.06) * fract(ph.w * 13.1) : skin == 3.0 ? mix(vec3(0.03, 0.025, 0.02), vec3(0.45, 0.32, 0.18), fract(ph.w * 5.7) * fract(ph.w * 3.1)) : shirt;`);
    sh.fragmentShader = 'varying vec3 vCol;\n' + sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( vCol, opacity );'); };
  im.material = mat; CROWDMAT = mat; im.frustumCulled = false; scene.add(im); }
// Rund ums Feld: Fotografen (hockend, Weste) hinter den Torlinien, Ordner mit Blick zur Tribüne, Balljungen an den Banden
{ const ex = []; const add = (x, z, ry, sy, col) => ex.push([x, z, ry, sy, col]);
  for (const sd of [-1, 1]) for (const zs of [-1, 1]) for (let k = 0; k < 7; k++) add(sd * (PL / 2 + 4 + Math.random() * 1.2), zs * (8.5 + k * 1.6 + Math.random() * 0.5), sd > 0 ? -Math.PI / 2 : Math.PI / 2, 0.6, Math.random() < 0.7 ? [0.95, 0.42, 0.05] : [0.85, 0.85, 0.1]);
  for (const zs of [-1, 1]) for (let x = -48; x <= 48; x += 12) add(x + (Math.random() - 0.5) * 3, zs * (PW / 2 + 7.6), zs > 0 ? 0 : Math.PI, 1, [0.85, 0.95, 0.1]);
  for (const sd of [-1, 1]) for (let x = -10; x <= 30; x += 20) add(sd * (PL / 2 + 6.5), x * 0.6 - 4, sd > 0 ? -Math.PI / 2 : Math.PI / 2, 1, [0.6, 0.05, 0.08]);
  for (const zs of [-1, 1]) for (let x = -40; x <= 40; x += 26) add(x, zs * (PW / 2 + 6.6), zs > 0 ? Math.PI : 0, 0.72, [0.6, 0.05, 0.08]);
  const geo = CROWD.clone(); for (const k of ['ph', 'shirt']) geo.deleteAttribute(k); const im = new THREE.InstancedMesh(geo, null, ex.length), ph = new Float32Array(ex.length * 4), col = new Float32Array(ex.length * 3), m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  ex.forEach(([x, z, ry, sy, c], i) => { m4.compose(new THREE.Vector3(x, 0, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(1, sy, sy < 0.7 ? 1.25 : 1)); im.setMatrixAt(i, m4); col.set(c, i * 3); ph.set([Math.random() * 6.28, 0.2, 0, 0.5 + Math.random() * 0.4], i * 4); });
  geo.setAttribute('ph', new THREE.InstancedBufferAttribute(ph, 4)); geo.setAttribute('shirt', new THREE.InstancedBufferAttribute(col, 3)); im.material = CROWDMAT; im.castShadow = true; im.frustumCulled = false; scene.add(im);
  // Fotografen haben Kameras mit langen Objektiven
  const lens = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.07, 0.42, 10).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.4, metalness: 0.5 }), 28); let li = 0;
  ex.forEach(([x, z, ry, sy]) => { if (sy !== 0.6 || li >= 28) return; m4.compose(new THREE.Vector3(x + Math.sin(ry) * 0.3, 0.92, z + Math.cos(ry) * 0.3), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(1, 1, 1)); lens.setMatrixAt(li++, m4); }); lens.count = li; scene.add(lens); }
// Fahnen in den Kurven: Heimkurve rot-weiß, Gästeblock grün-weiß; schwingen im Wind, bei Chancen wild
{ const fl = []; for (const st of STAND) { if (st.nm !== 'l' && st.nm !== 'r') continue; const n = st.nm === 'l' ? 46 : 26; for (let k = 0; k < n; k++) { const x = (Math.random() - 0.5) * (st.nm === 'r' ? st.len * 0.55 : st.len * 0.9), r = 2 + Math.floor(Math.random() * 30); const v = new THREE.Vector3(x, 1.1 + r * st.RISE + 1.6, st.D0 + r * st.ROW + 0.5).applyMatrix4(st.g.matrixWorld); fl.push([v, st.g.rotation.y + Math.PI + (Math.random() - 0.5) * 0.8, st.nm]); } }
  const cg = new THREE.PlaneGeometry(1.5, 0.95, 10, 2).translate(0.75, 0.55, 0), pg = new THREE.CylinderGeometry(0.02, 0.02, 2.2, 5).translate(0, 0, 0);
  const cloth = new THREE.InstancedMesh(cg, null, fl.length), poles = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ color: 0x8a8a8a, metalness: 0.6, roughness: 0.4 }), fl.length);
  const fcol = new Float32Array(fl.length * 6), fph = new Float32Array(fl.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  fl.forEach(([v, ry, nm], i) => { m4.compose(v, q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), one); cloth.setMatrixAt(i, m4); poles.setMatrixAt(i, m4); const a = nm === 'l' ? (Math.random() < 0.6 ? [0.75, 0.04, 0.05] : [0.92, 0.92, 0.92]) : (Math.random() < 0.6 ? [0.05, 0.38, 0.14] : [0.92, 0.92, 0.92]); const b = nm === 'l' ? [0.92, 0.92, 0.92] : [0.05, 0.38, 0.14]; fcol.set([...a, ...b], i * 6); fph[i] = Math.random() * 6.28; });
  const fa = new Float32Array(fl.length * 3), fb = new Float32Array(fl.length * 3); for (let i = 0; i < fl.length; i++) { fa.set(fcol.subarray(i * 6, i * 6 + 3), i * 3); fb.set(fcol.subarray(i * 6 + 3, i * 6 + 6), i * 3); }
  cg.setAttribute('fa', new THREE.InstancedBufferAttribute(fa, 3)); cg.setAttribute('fb', new THREE.InstancedBufferAttribute(fb, 3)); cg.setAttribute('fp', new THREE.InstancedBufferAttribute(fph, 1));
  const fm = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 }); fm.onBeforeCompile = sh => { sh.uniforms.time = crowdU.time; sh.uniforms.excite = crowdU.excite;
    sh.vertexShader = 'attribute vec3 fa; attribute vec3 fb; attribute float fp; uniform float time; uniform float excite; varying vec3 vA; varying vec3 vB; varying float vY;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float u = position.x / 1.5; float sp = 3.0 + excite * 5.0; transformed.z += sin(time * sp - u * 5.0 + fp) * 0.22 * u * (0.6 + excite); transformed.y -= u * u * 0.12 * (1.0 - excite * 0.6);
      float sw = sin(time * (0.9 + excite * 2.2) + fp) * (0.35 + excite * 0.5); transformed.y += transformed.x * sin(sw) * 0.5; vA = fa; vB = fb; vY = position.y;`);
    sh.fragmentShader = 'varying vec3 vA; varying vec3 vB; varying float vY;\n' + sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( vY < 0.55 ? vA : vB, opacity );'); };
  cloth.material = fm; cloth.frustumCulled = poles.frustumCulled = false; scene.add(cloth); scene.add(poles); }

// ---------- Daten der Szene, Figuren ----------
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const load = u => new Promise((res, rej) => loader.load(BASE + u, res, undefined, rej));
const ANIMS = ['idle-subtle', 'walk', 'jog', 'sprint', 'strafe-left', 'strafe-right', 'walk-backwards', 'kick-front', 'kick-side', 'jump-2', 'cheer-two-arms', 'victory-fist-pump', 'idle-a'];
const SPEED = { walk: 1.45, jog: 3.3, sprint: 6.6, 'strafe-left': 2.8, 'strafe-right': 2.8, 'walk-backwards': 2.4 };
let D, base, clips = {}, players = [], ball, ballShadow, tPlay = 0, last = performance.now(), camMode = Q.get('cam') || 'tv';
const SKIN = ['#f1c9a5', '#e0ac85', '#c68a62', '#a8704b', '#8a5636', '#5f3a25'], HAIR = ['#1b1410', '#3a2618', '#6b4426', '#a87a46', '#111111'];

// Bewegungen vom Übungs-Dummy auf den echten Spieler übertragen (gleiche Knochennamen, andere Grundhaltung)
function retarget(clip, src, dst) { const sB = {}, dB = []; src.traverse(o => { if (o.isBone) sB[o.name] = sB[o.name] || o; }); dst.traverse(o => { if (o.isBone && !/_x$/.test(o.name)) dB.push(o); });
  src.updateMatrixWorld(true); dst.updateMatrixWorld(true); const sR = {}, dR = new Map(), dL = new Map(); for (const n in sB) sR[n] = sB[n].getWorldQuaternion(new THREE.Quaternion()); for (const b of dB) { dR.set(b, b.getWorldQuaternion(new THREE.Quaternion())); dL.set(b, b.quaternion.clone()); }
  const sp = sB.pelvis, dp = dB.find(b => b.name === 'pelvis'); const sP0 = sp.getWorldPosition(new THREE.Vector3()), dP0 = dp.getWorldPosition(new THREE.Vector3()), dPl = dp.position.clone(), ratio = dP0.y / Math.max(0.01, sP0.y);
  const mx = new THREE.AnimationMixer(src), a = mx.clipAction(clip); a.play(); const fps = 30, n = Math.max(2, Math.round(clip.duration * fps) + 1), times = new Float32Array(n); const Q = new Map(dB.map(b => [b, new Float32Array(n * 4)])), PV = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { times[i] = i / fps; mx.setTime(Math.min(clip.duration, times[i])); src.updateMatrixWorld(true);
    for (const b of dB) { const sb = sB[b.name]; let w; if (sb && sR[b.name]) w = sb.getWorldQuaternion(new THREE.Quaternion()).multiply(sR[b.name].clone().invert()).multiply(dR.get(b)); else continue; const pw = b.parent.getWorldQuaternion(new THREE.Quaternion()); b.quaternion.copy(pw.invert().multiply(w)); b.updateMatrixWorld(true); b.quaternion.toArray(Q.get(b), i * 4); }
    const wp = sp.getWorldPosition(new THREE.Vector3()).sub(sP0).multiplyScalar(ratio).add(dP0); dp.parent.worldToLocal(wp); wp.toArray(PV, i * 3);
    for (const b of dB) b.quaternion.copy(dL.get(b)); dst.updateMatrixWorld(true); }
  mx.stopAllAction(); const tr = []; for (const b of dB) if (sB[b.name]) tr.push(new THREE.QuaternionKeyframeTrack(b.name + '.quaternion', times, Q.get(b))); tr.push(new THREE.VectorKeyframeTrack('pelvis.position', times, PV)); return new THREE.AnimationClip(clip.name, clip.duration, tr); }
function cleanClip(c) { // nur Drehungen übernehmen, Becken-Höhe behalten, nichts wandert weg
  c.tracks = c.tracks.filter(t => !t.name.endsWith('.position') || t.name.startsWith('pelvis'));
  for (const t of c.tracks) if (t.name.startsWith('pelvis') && t.name.endsWith('.position')) { const v = t.values, x0 = v[0], z0 = v[2]; for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; } }
  return c; }

function kitGeometry(srcMesh, kit, skin, hair, gk) { // Trikot, Hose, Stutzen, Schuhe und Haut über die Knochen-Zuordnung einfärben
  const g = srcMesh.geometry.clone(); const pos = g.attributes.position; const si = g.attributes.skinIndex, sw = g.attributes.skinWeight; const bones = srcMesh.skeleton.bones.map(b => b.name);
  let maxY = -1e9, minY = 1e9; for (let i = 0; i < pos.count; i++) { maxY = Math.max(maxY, pos.getY(i)); minY = Math.min(minY, pos.getY(i)); } const H = maxY - minY;
  const C = { shirt: new THREE.Color(kit.shirt), shorts: new THREE.Color(kit.shorts), socks: new THREE.Color(kit.socks), boot: new THREE.Color(kit.boot), skin: new THREE.Color(skin), hair: new THREE.Color(hair), glove: new THREE.Color('#f0f0f0'), ring: kit.ring ? new THREE.Color(kit.ring) : null };
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { let bi = 0, bw = -1; for (let k = 0; k < 4; k++) { const w = sw.getComponent(i, k); if (w > bw) { bw = w; bi = si.getComponent(i, k); } }
    const n = bones[bi] || '', y = (pos.getY(i) - minY) / H, z = pos.getZ(i); let c;
    if (/head|neck/.test(n)) c = !MHM && (y > 0.935 || (y > 0.89 && z < -0.02)) ? C.hair : C.skin;
    else if (/spine|clavicle|upperarm/.test(n)) c = C.ring && y > 0.68 && y < 0.73 ? C.ring : C.shirt;
    else if (/lowerarm/.test(n)) c = gk ? C.shirt : C.skin; else if (/hand|thumb|index|middle|ring_0|pinky/.test(n)) c = gk ? C.glove : C.skin;
    else if (/pelvis/.test(n)) c = y > 0.56 ? C.shirt : C.shorts; else if (/thigh/.test(n)) c = y > 0.4 ? C.shorts : C.skin;
    else if (/calf/.test(n)) c = y > 0.25 ? C.skin : C.socks; else if (/foot|ball/.test(n)) c = y < 0.035 || /ball/.test(n) ? C.boot : C.socks; else c = C.shirt;
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    // Athletisch männlich formen: Becken schmaler, Schultern/Brustkorb breiter, Oberschenkel kräftiger
    if (MHM) continue; const x = pos.getX(i); let fx = 1; if (/pelvis/.test(n)) fx = 0.86; else if (/thigh/.test(n)) fx = y > 0.4 ? 0.9 : 1.04; else if (/spine_03|clavicle/.test(n)) fx = 1.1; else if (/upperarm/.test(n)) fx = 1.06; else if (/spine_02/.test(n)) fx = 1.03;
    pos.setX(i, x * fx); if (/spine_03|clavicle/.test(n)) pos.setZ(i, z * 1.06); }
  pos.needsUpdate = true; if (!MHM) g.computeVertexNormals();
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; }

function numberPlane(no, shirt, nc) { const t = new THREE.CanvasTexture(canvas(128, 128, (g) => { g.clearRect(0, 0, 128, 128); g.fillStyle = nc; g.font = '900 92px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(no), 64, 70); })); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); }

async function init() {
  info.textContent = 'Lade Szene …';
  D = await (await fetch(BASE + (Q.get('s') === '1' ? 'szene.json?v=2' : 'szene' + (Q.get('s') || '2') + '.json?v=1'))).json();
  hcSet(D.H.c1);
  const gl = await load('model.glb'); base = gl.scene; let puppe = null; if (MHM) { puppe = base; base = (await load('mh/spieler01.glb')).scene; } base.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  for (const a of ANIMS) { try { const g = await load(a + '.glb'); clips[a] = cleanClip(g.animations[0]); if (puppe) clips[a] = retarget(clips[a], puppe, base); } catch (e) { console.warn("Anim", a, e && e.message); } info.textContent = 'Lade Bewegungen … ' + a; }
  await loadMX();
  const bb = new THREE.Box3().setFromObject(base); const mh = bb.max.y - bb.min.y;
  const KITS = [{ shirt: D.kit.h, shorts: D.kit.h === '#ffffff' && /Stuttgart/.test(D.H.name) ? '#ffffff' : (lum(D.kit.h) > 0.6 ? '#1a1a1a' : '#f2f2f2'), socks: D.kit.h, ring: /Stuttgart/.test(D.H.name) && D.kit.h === '#ffffff' ? '#e32219' : null },
    { shirt: D.kit.a, shorts: /Stuttgart/.test(D.A.name) && D.kit.a.toLowerCase() === '#ffffff' ? '#ffffff' : (lum(D.kit.a) > 0.6 ? '#1a1a1a' : '#f2f2f2'), socks: D.kit.a, ring: /Stuttgart/.test(D.A.name) && D.kit.a.toLowerCase() === '#ffffff' ? '#e32219' : null }];
  const srcMesh = (() => { let m; base.traverse(o => { if (o.isSkinnedMesh && (!m || o.geometry.attributes.position.count > m.geometry.attributes.position.count)) m = o; }); return m; })(); const TL = new THREE.TextureLoader(), txH = MHM ? TL.load(BASE + 'mh/short02_diffuse.png') : null, txE = MHM ? TL.load(BASE + 'mh/brown_eye.png') : null; if (txH) { txH.colorSpace = txE.colorSpace = THREE.SRGBColorSpace; txH.flipY = true; txE.flipY = false;
    base.traverse(e => { if (!e.isSkinnedMesh || e === srcMesh || /short|hair/i.test(e.name)) return; const ps = e.geometry.attributes.position, n = ps.count, uv = new Float32Array(n * 2); /* Augen: Iris sauber nach vorne legen (die exportierten UVs zeigen ins Leere) */
      for (const sg of [-1, 1]) { const c = new THREE.Vector3(); let k = 0, r = 0; for (let i = 0; i < n; i++) if (Math.sign(ps.getX(i)) === sg) { c.x += ps.getX(i); c.y += ps.getY(i); c.z += ps.getZ(i); k++; } c.divideScalar(Math.max(1, k)); for (let i = 0; i < n; i++) if (Math.sign(ps.getX(i)) === sg) r = Math.max(r, Math.hypot(ps.getX(i) - c.x, ps.getY(i) - c.y));
        for (let i = 0; i < n; i++) if (Math.sign(ps.getX(i)) === sg) { const dx = (ps.getX(i) - c.x) / r, dy = (ps.getY(i) - c.y) / r, front = ps.getZ(i) > c.z; const f = front ? 1 : 1 / Math.max(1, Math.hypot(dx, dy)) * 1.0; uv[i * 2] = 0.705 + dx * f * 0.2; uv[i * 2 + 1] = 0.29 - dy * f * 0.2; } }
      e.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      for (const sg of [-1, 1]) { const c = new THREE.Vector3(); let k = 0; for (let i = 0; i < n; i++) if (Math.sign(ps.getX(i)) === sg) { c.x += ps.getX(i); c.y += ps.getY(i); c.z += ps.getZ(i); k++; } c.divideScalar(Math.max(1, k)); let rz = 0; for (let i = 0; i < n; i++) if (Math.sign(ps.getX(i)) === sg) rz = Math.max(rz, ps.getZ(i) - c.z);
        for (let i = 0; i < n; i++) if (Math.sign(ps.getX(i)) === sg) ps.setXYZ(i, c.x + (ps.getX(i) - c.x) * EYS, c.y + (ps.getY(i) - c.y) * EYS, c.z - rz * EYB + (ps.getZ(i) - c.z) * EYS); } ps.needsUpdate = true; }); }
  for (let s = 0; s < 2; s++) D.T[s].forEach((m, j) => {
    const o = SkeletonUtils.clone(base); const gk = m.pos === 'TW'; const kit = Object.assign({}, KITS[s], gk ? { shirt: s ? D.kit.ga : D.kit.gh, shorts: s ? D.kit.ga : D.kit.gh, socks: s ? D.kit.ga : D.kit.gh, ring: null } : {}, { boot: ['#111111', '#f2f2f2', '#ff4f2e', '#1fb6ff', '#ffd400'][hsh(m.id + 'b') % 5] });
    const skin = SKIN[hsh(m.id + 's') % SKIN.length], hair = HAIR[hsh(m.id + 'h') % HAIR.length];
    o.traverse(c => { if (c.isSkinnedMesh && MHM && c.name !== srcMesh.name) { c.castShadow = true; c.frustumCulled = false; c.material = /short|hair/i.test(c.name + c.material.name) ? new THREE.MeshStandardMaterial({ map: txH, color: new THREE.Color(hair).lerp(new THREE.Color('#ffffff'), 0.35), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8 }) : new THREE.MeshStandardMaterial({ map: txE, roughness: 0.45, envMapIntensity: 0.15 }); return; } if (c.isSkinnedMesh) { c.geometry = kitGeometry(srcMesh, kit, skin, hair, gk); c.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0, envMapIntensity: 0.9, side: THREE.FrontSide }); c.castShadow = true; c.frustumCulled = false; } });
    const sc = (m.h || 181) / 100 / mh, w = cl(0.94 + ((m.kra || 60) - 60) / 400, 0.88, 1.1); o.scale.set(sc * w, sc, sc * w);
    const root = new THREE.Group(); root.add(o); scene.add(root);
    // Rückennummer am Oberkörper-Knochen
    o.updateMatrixWorld(true); let spine; o.traverse(c => { if (c.isBone && c.name === 'spine_03') spine = c; });
    if (spine) { const np = numberPlane(m.no, kit.shirt, lum(kit.shirt) > 0.6 ? '#111111' : '#ffffff'); const wp = new THREE.Vector3(0, bb.min.y + mh * 0.72, -0.135).multiply(o.scale); np.position.copy(wp); np.rotation.y = Math.PI; root.add(np); root.updateMatrixWorld(true); spine.attach(np); }
    const mixer = new THREE.AnimationMixer(o); const act = {}; for (const k in clips) { act[k] = mixer.clipAction(clips[k]); }
    if (gk && act['mx:goalkeeper-idle']) act['idle-subtle'] = act['mx:goalkeeper-idle']; else if (!gk && act['mx:offensive-idle'] && hsh(m.id + 'i') % 3 === 0) act['idle-subtle'] = act['mx:offensive-idle']; /* nicht alle stehen gleich herum */
    for (const [k, m] of [['jog', 'mx:jog-forward'], ['strafe-left', 'mx:jog-strafe-left'], ['strafe-right', 'mx:jog-strafe-right'], ['walk-backwards', 'mx:jog-backward']]) if (act[m]) act[k] = act[m]; /* Mixamo-Laufbewegungen sind sportlicher */
    for (const k of ['idle-subtle', 'walk', 'jog', 'sprint', 'strafe-left', 'strafe-right', 'walk-backwards']) if (act[k]) { act[k].play(); act[k].setEffectiveWeight(0); act[k].time = Math.random() * clips[k].duration; }
    const blob = new THREE.Group(); BLOBM.forEach(([r, m], q) => { const d = new THREE.Mesh(BLOBG, m); d.scale.setScalar(r); d.position.z = 0.002 * q; d.renderOrder = 2 + q; blob.add(d); }); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.03; scene.add(blob); let star = null; if (NACHT) { star = new THREE.Group(); star.rotation.x = -Math.PI / 2; star.position.y = 0.028; for (let k = 0; k < 4; k++) for (const [sc, m] of [[1, STARM[0]], [0.6, STARM[1]]]) { const d = new THREE.Mesh(BLOBG, m); d.userData = { k, sc }; d.renderOrder = 1; star.add(d); } scene.add(star); } /* Flutlicht: vier weiche Schatten in alle Richtungen, wie im Stadion bei Nacht */ /* Kontaktschatten direkt unter den Füßen */
    players.push({ m, s, j, root, o, mixer, act, yaw: 0, one: null, oneT: 0, gk, kicked: -9, blob, star }); });
  // Schiedsrichter und Assistenten: neongelb, schwarze Hosen; Assistenten mit Fahne
  for (let i = 0; i < 3; i++) { const o = SkeletonUtils.clone(base); const kit = { shirt: '#d9f23a', shorts: '#111111', socks: '#111111', ring: null, boot: '#111111' }; const skin = SKIN[(i * 3 + 1) % SKIN.length], hair = HAIR[(i * 2) % HAIR.length];
    o.traverse(c => { if (c.isSkinnedMesh && MHM && c.name !== srcMesh.name) { c.visible = false; return; } if (c.isSkinnedMesh) { c.geometry = kitGeometry(srcMesh, kit, skin, hair, false); c.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, envMapIntensity: 0.9 }); c.castShadow = true; c.frustumCulled = false; } });
    const sc = 1.82 / mh; o.scale.set(sc * 0.97, sc, sc * 0.97); const root = new THREE.Group(); root.add(o); scene.add(root);
    const mixer = new THREE.AnimationMixer(o); const act = {}; for (const k in clips) act[k] = mixer.clipAction(clips[k]); for (const [k, m] of [['jog', 'mx:jog-forward'], ['strafe-left', 'mx:jog-strafe-left'], ['strafe-right', 'mx:jog-strafe-right'], ['walk-backwards', 'mx:jog-backward']]) if (act[m]) act[k] = act[m];
    for (const k of ['idle-subtle', 'walk', 'jog', 'sprint', 'strafe-left', 'strafe-right', 'walk-backwards']) if (act[k]) { act[k].play(); act[k].setEffectiveWeight(0); }
    if (i > 0) { let hand; o.traverse(c => { if (c.isBone && c.name === 'hand_r') hand = c; }); if (hand) { const fg = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 6), new THREE.MeshStandardMaterial({ color: 0x222222 })); pole.position.y = 0.2; fg.add(pole); const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26), new THREE.MeshStandardMaterial({ color: 0xffd000, side: THREE.DoubleSide, roughness: 0.6 })); cloth.position.set(0.17, 0.33, 0); fg.add(cloth); root.updateMatrixWorld(true); const hw = hand.getWorldPosition(new THREE.Vector3()); fg.position.copy(hw); root.add(fg); root.updateMatrixWorld(true); hand.attach(fg); } }
    root.visible = false; REFS.push({ root, o, mixer, act, yaw: 0, lw: {}, phase: Math.random(), px: null, pz: null }); }
  // Ball
  const bt = new THREE.CanvasTexture(canvas(512, 256, (g, w, h) => { g.fillStyle = '#f5f5f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b2a6b'; for (let i = 0; i < 14; i++) { const x = (i * 97) % w, y = (i * 53) % h; g.beginPath(); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; g.lineTo(x + Math.cos(a) * 24, y + Math.sin(a) * 20); } g.fill(); } })); bt.colorSpace = THREE.SRGBColorSpace;
  ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 20), new THREE.MeshStandardMaterial({ map: bt, roughness: 0.35, })); ball.castShadow = true; scene.add(ball);
  document.getElementById('bug').innerHTML = `<span class="clk">00:00</span><span class="tm"><i style="background:${D.kit.h}"></i>${D.H.short}</span><span class="sc">0:0</span><span class="tm">${D.A.short}<i style="background:${D.kit.a}"></i></span>`;
  info.textContent = '';
  if (Q.get('test')) { testMode(); return; }
  requestAnimationFrame(tick);
}
function testMode() { // Prüfstand: jede Figur spielt eine Bewegung in Dauerschleife
  const list = (Q.get('test') === '1' ? 'goalkeeper-diving-save,goalkeeper-diving-save-1,soccer-header,strike-foward-jog,soccer-pass,soccer-tackle,throw-in,goalkeeper-catch,chip,scissor-kick,soccer-trip,standing-up' : Q.get('test')).split(',');
  players.forEach((P, i) => { const k = list[i]; if (!k || !MX[k]) { P.root.visible = false; return; } P.root.visible = true; P.root.position.set(list.length === 1 ? 0 : (i % 6) * 3 - 7.5, 0, list.length === 1 ? 0 : Math.floor(i / 6) * 4); P.root.rotation.y = Math.PI; P.mixer.stopAllAction(); const A = P.mixer.clipAction(MX[k]); A.play(); P.lbl = k; });
  ball.visible = false; if (list.length === 1 && Q.get('portrait')) { const pz = +Q.get('portrait'); camera.position.set(pz * 0.25, 1.62, pz); camera.lookAt(0, pz > 2 ? 1.0 : 1.55, 0); camera.fov = 30; camera.updateProjectionMatrix(); } else if (list.length === 1) { camera.position.set(-1.5, 1.6, -6.5); camera.lookAt(0, 0.9, 0); } else { camera.position.set(0, 2.6, -11); camera.lookAt(0, 1, 2); } camera.fov = 50; camera.updateProjectionMatrix();
  const go = (now) => { requestAnimationFrame(go); const dt = Math.min(0.05, (now - last) / 1000); last = now; players.forEach(P => P.mixer.update(dt)); window.KINO_T = (window.KINO_T || 0) + dt; composer.render(dt); }; requestAnimationFrame(go); }
function hcSet() { }
// Mixamo-Bewegungen (vom Nutzer heruntergeladen, auf unser Skelett übertragen): Quaternionen je Knochen + Beckenverschiebung
const MX = {};
async function loadMX(mirror) {
  try { const idx = await (await fetch(BASE + (MHM ? 'mxh.json' : 'mx.json'))).json(); const bin = new Float32Array(await (await fetch(BASE + (MHM ? 'mxh.bin' : 'mx.bin'))).arrayBuffer());
    let pel; base.traverse(o => { if (o.isBone && o.name === 'pelvis') pel = o; }); base.updateMatrixWorld(true);
    const pInv = new THREE.Matrix3().setFromMatrix4(pel.parent.matrixWorld).invert(); const p0 = pel.position.clone(); const nb = idx.names.length;
    for (const c of idx.clips) { const n = c.n, times = new Float32Array(n); for (let i = 0; i < n; i++) times[i] = i / c.fps; const tracks = [];
      for (let b = 0; b < nb; b++) { const v = new Float32Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) v[i * 4 + k] = bin[c.o + (i * nb + b) * 4 + k]; tracks.push(new THREE.QuaternionKeyframeTrack(idx.names[b] + '.quaternion', times, v)); }
      const keepX = /goalkeeper-(diving|body-block|sidestep)/.test(c.k), keepZ = /^throw-in/.test(c.k); const pv = new Float32Array(n * 3), o2 = c.o + n * nb * 4, d = new THREE.Vector3(); for (let i = 0; i < n; i++) { const ci = keepX ? Math.min(i, Math.round(((cOf('mx:' + c.k) || 9) + 0.15) * c.fps)) : 0; d.set(keepX ? bin[o2 + ci * 3] : bin[o2], bin[o2 + i * 3 + 1], keepZ ? bin[o2 + i * 3 + 2] : bin[o2 + 2]).applyMatrix3(pInv); /* Mixamo bewegt die Hüfte mit – die Position kommt aber aus der Simulation, also nur Höhe (und beim Torwart die Seite) übernehmen */ pv[i * 3] = p0.x + d.x; pv[i * 3 + 1] = p0.y + d.y; pv[i * 3 + 2] = p0.z + d.z; }
      tracks.push(new THREE.VectorKeyframeTrack('pelvis.position', times, pv)); MX[c.k] = new THREE.AnimationClip(c.k, n / c.fps, tracks); clips['mx:' + c.k] = MX[c.k]; } }
  catch (e) { console.warn('MX', e); } }

// ---------- Abspielen ----------
const frameAt = t => { const F = D.F; let i = F.length - 1; while (i > 0 && F[i].c > t) i--; return i; };
const cam = { p: new THREE.Vector3(0, 21, -64), t: new THREE.Vector3() };
let kinoA = 0;
const NOREN = Q.get('noren') === '1'; const MHM = Q.get('m') === 'mh'; const EYS = +(Q.get('eys') || 0.9), EYB = +(Q.get('eyb') || 0.24); const REFS = []; let MANUAL = false, SNAP = 0, R_SHOT = null, FIX = null, TS = null;
function tick(now) {
  requestAnimationFrame(tick); const dt0 = Math.min(0.05, (now - last) / 1000); last = now; if (MANUAL) return; step(dt0, now); }
const pelvisOf = P => P.pelv || (P.pelv = (() => { let r; P.o.traverse(c => { if (c.isBone && c.name === 'pelvis') r = c; }); return r; })());
// Wo ist Fuß bzw. Hand im Treffmoment? Einmal pro Clip an einer unsichtbaren Puppe ausgemessen – damit Fuß und Ball sich genau treffen
let PRB = null; const CINFO = {};
function cInfo(name) { if (CINFO[name]) return CINFO[name]; if (!PRB) { const o = SkeletonUtils.clone(base); PRB = { o, mx: new THREE.AnimationMixer(o) }; }
  const t = cOf(name); if (t == null || !clips[name]) return (CINFO[name] = null); const smp = tt => { PRB.mx.stopAllAction(); const a = PRB.mx.clipAction(clips[name]); a.reset(); a.play(); a.time = Math.max(0, tt); a.setEffectiveWeight(1); PRB.mx.update(0); PRB.o.updateMatrixWorld(true); const r = {}; for (const n of ['ball_l', 'ball_r', 'hand_l', 'hand_r']) r[n] = PRB.o.getObjectByName(n).getWorldPosition(new THREE.Vector3()); return r; };
  const A = smp(t - 0.06), B = smp(t), C2 = smp(t + 0.08); const mv = n => C2[n].distanceTo(B[n]) + B[n].distanceTo(A[n]); const foot = mv('ball_l') > mv('ball_r') ? 'ball_l' : 'ball_r', hand = mv('hand_l') > mv('hand_r') ? 'hand_l' : 'hand_r'; /* Schussbein/Wurfhand: das Glied, das durch den Treffpunkt durchschwingt – das Standbein steht still */
  return (CINFO[name] = { foot, hand, footOff: B[foot], handOff: B[hand], midOff: B.hand_l.clone().add(B.hand_r).multiplyScalar(0.5) }); }
const offW = (P, off, pos) => new THREE.Vector3(off.x * P.o.scale.x, off.y * P.o.scale.y, off.z * P.o.scale.z).applyAxisAngle(new THREE.Vector3(0, 1, 0), P.yaw).add(pos);
function simAt(t, P) { const F = D.F, i = frameAt(t), f0 = F[i], f1 = F[Math.min(F.length - 1, i + 1)], k = cl((t - f0.c) / Math.max(0.01, f1.c - f0.c), 0, 1); if (!P) return new THREE.Vector3(WX(lerp(f0.b[1], f1.b[1], k)), 0.11 + lerp(f0.b[2] || 0, f1.b[2] || 0, k), WZ(lerp(f0.b[0], f1.b[0], k)));
  const o0 = 2 * (P.s ? f0.n[0] + P.j : P.j), o1 = 2 * (P.s ? f1.n[0] + P.j : P.j); if (f0.p[o0] == null || f1.p[o1] == null) return null; return new THREE.Vector3(WX(lerp(f0.p[o0 + 1], f1.p[o1 + 1], k)), 0, WZ(lerp(f0.p[o0], f1.p[o1], k))); }
const sp0 = P => P.spd || 0;
const crm = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };
// Haltepose des Torwarts (Ball vor der Brust) aus der Fang-Animation – wird nur auf den Oberkörper gelegt
const UPPER = ['spine_01', 'spine_02', 'spine_03', 'clavicle_l', 'clavicle_r', 'upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r', 'hand_l', 'hand_r']; let HOLDQ = null;
const POSEQ = {}; function upPose(P, w, key) { if (!POSEQ[key]) { const [cn, ct] = key === 'up' ? ['mx:goalkeeper-catch-1', 0.8] : ['mx:goalkeeper-catch', 1.25]; if (!clips[cn]) return; cInfo(cn); PRB.mx.stopAllAction(); const a = PRB.mx.clipAction(clips[cn]); a.reset(); a.play(); a.time = ct; PRB.mx.update(0); POSEQ[key] = {}; for (const n of UPPER) { const b = PRB.o.getObjectByName(n); if (b) POSEQ[key][n] = b.quaternion.clone(); } PRB.mx.stopAllAction(); }
  const Qk = POSEQ[key]; const B = P.ub || (P.ub = UPPER.map(n => [n, P.o.getObjectByName(n)]).filter(x => x[1])); for (const [n, b] of B) if (Qk[n]) b.quaternion.slerp(Qk[n], w * (/spine/.test(n) ? (key === 'up' ? 0.15 : 0.5) : 1)); }
/* Torjubel: der Torschütze sprintet zur Eckfahne, reißt die Arme hoch, die Mitspieler kommen und umarmen ihn – danach trotten alle zurück zum Anstoß. Rein zeitabhängig berechnet, damit Zeitlupe und Rücksprung passen */
function celInit(ge) { const t0 = ge.c + 0.25, sc = players.find(q => q.m.id === (ge.p || ge.k)); if (!sc) return (ge._cel = { none: 1 }); const S0 = simAt(t0, sc) || sc.root.position.clone();
  const fb = D.F[frameAt(ge.c)].b; const sx = Math.sign(WX(fb[1])) || 1, gx = WX(sx > 0 ? PL : 0); const sz = S0.z >= 0 ? 1 : -1, cz = WZ(sz > 0 ? PW : 0);
  const CP = new THREE.Vector3(gx - sx * 5.5, 0, cz - sz * 3.5); const C = { t0, sx, sz, CP, M: new Map(), tE: ge.c + 9.5 };
  const add = (P, S, T, ts, vmax) => { const L = Math.max(0.01, S.distanceTo(T)); C.M.set(P, { S, T, ts, L, Tt: 1.5 * L / vmax + 0.35 }); };
  add(sc, S0, CP, t0, 7.2); const mates = players.filter(q => q.s === sc.s && q !== sc && !q.gk).map(q => [q, simAt(t0 + 0.3, q)]).filter(x => x[1]).sort((a, b) => a[1].distanceTo(CP) - b[1].distanceTo(CP));
  const out = Math.atan2(-sx, -sz); mates.forEach(([q, S], k) => { const ang = out + (k % 2 ? 1 : -1) * (0.35 + 0.42 * Math.floor(k / 2)) + (hsh(q.m.id) % 100) / 400, r = 0.95 + 0.45 * Math.floor(k / 4); add(q, S, new THREE.Vector3(CP.x + Math.sin(ang) * r, 0, CP.z + Math.cos(ang) * r), t0 + 0.35 + k * 0.12 + (hsh(q.m.id) % 50) / 100, 6.6 - Math.min(1.5, k * 0.15)); });
  ge._cel = C; return C; }
function celAt(C, P, t) { const e = C.M.get(P); if (!e || t < e.ts) return null; const u = cl((t - e.ts) / e.Tt, 0, 1), d = u * u * (3 - 2 * u); const p = e.S.clone().lerp(e.T, d);
  if (t > C.tE) { const sp = simAt(t, P); if (!sp) return null; const dv = sp.clone().sub(p), L = dv.length(), k = Math.min(1, 3.2 * (t - C.tE) / Math.max(0.01, L)); if (k >= 1) return null; p.add(dv.multiplyScalar(k)); }
  return p; }
function holdPose(P, w) { if (!HOLDQ) { cInfo('mx:goalkeeper-catch'); PRB.mx.stopAllAction(); const a = PRB.mx.clipAction(clips['mx:goalkeeper-catch']); a.reset(); a.play(); a.time = 1.25; PRB.mx.update(0); HOLDQ = {}; for (const n of UPPER) { const b = PRB.o.getObjectByName(n); if (b) HOLDQ[n] = b.quaternion.clone(); } PRB.mx.stopAllAction(); }
  const B = P.ub || (P.ub = UPPER.map(n => [n, P.o.getObjectByName(n)]).filter(x => x[1])); for (const [n, b] of B) b.quaternion.slerp(HOLDQ[n], w * (/spine/.test(n) ? 0.5 : 1)); }
function gkBall(P) { const m = P.o.getObjectByName('hand_l').getWorldPosition(new THREE.Vector3()).add(P.o.getObjectByName('hand_r').getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5);
  if (!P.one || !/overhand-throw|goalie-throw|goalkeeper-pass/.test(P.one)) return m; const w = cl((P.oneT - (cOf(P.one) || 1) + 0.6) / 0.2, 0, 1); if (!w) return m;
  const ci = cInfo(P.one); const h = P.o.getObjectByName(ci ? ci.hand : 'hand_r').getWorldPosition(new THREE.Vector3()); return m.lerp(h, w); } /* beim Abwurf liegt der Ball in der Wurfhand, nicht zwischen den Händen */
function doSeek(t) { tPlay = t; SNAP = 1; TS = null; R_SHOT = null; D.ev.forEach(e => e._done = 0); players.forEach(P => { if (P.holdT) { P.holdT.stop(); P.holdT = null; } if (P.one) { P.act[P.one].stop(); P.one = null; } P.corr = null; P.off = null; P.anc = null; if (P.xf) { P.xf.A.stop(); P.xf = null; } P.lieT = 0; P.kickAt = P.recvAt = -1; P.sched = null; P.thrPend = 0; P.thrFl = null; P.saveE = null; P.aim = null; P.cT = null; P.relT = null; P.fl = null; }); R_SHOT = null; }
// TV-Regie: nach Toren und großen Chancen eine Wiederholung in Zeitlupe aus einem anderen Blickwinkel
let CEL = null; let REP = null, REPN = 0; const repEl = document.getElementById('rep'), wipeEl = document.getElementById('wipe'), l3El = document.getElementById('l3');
const wipe = () => { if (!wipeEl) return; wipeEl.classList.remove('go'); void wipeEl.offsetWidth; wipeEl.classList.add('go'); };
const nameOf = id => { for (const T of D.T) for (const p of T) if (p.id === id) return p; return null; };
function regie(now) {
  if (!REP && Q.get('rep') !== '0') for (const e of D.ev) if (/^(goal|save|post|miss)$/.test(e.t) && !e._rep && tPlay >= e.c + (e.t === 'goal' ? 5 : 2.0) && tPlay < e.c + 8) { e._rep = 1; const side = Math.sign(WX(D.F[frameAt(e.c)].b[1])) || 1; REP = { back: tPlay, end: e.c + (e.t === 'goal' ? 2.2 : 1.3), side, kind: REPN++ % 2, e }; wipe(); const t0r = e.c - (e.t === "goal" ? 3.6 : 2.9); if (MANUAL) doSeek(t0r); else setTimeout(() => doSeek(t0r), 230); if (repEl) repEl.style.opacity = 1;
      const pid = e.t === 'save' ? e.k : (e.p || e.k), pl = pid && nameOf(pid); /* Tor/Chance: der Schütze; Parade: der Torwart */ if (l3El && pl) { l3El.innerHTML = `<b>${e.t === 'goal' ? 'TOR' : e.t === 'save' ? 'PARADE' : 'CHANCE'}</b><span>${pl.no} · ${pl.ln}</span>`; l3El.style.opacity = 1; } break; }
  if (REP && tPlay >= REP.end) { const b = REP.back; REP = null; wipe(); doSeek(b); if (repEl) repEl.style.opacity = 0; if (l3El) l3El.style.opacity = 0; }
}
function step(dt, now) {
  regie(now); if (REP) dt *= 0.4; /* Zeitlupe: alles läuft mit 40 % */
  tPlay += dt; const F = D.F; if (tPlay > F[F.length - 1].c) { tPlay = 0; D.ev.forEach(e => { e._done = 0; e._rep = 0; }); players.forEach(P => { P.kickAt = P.recvAt = -1; P.sched = null; P.thrPend = 0; P.thrFl = null; P.saveE = null; P.aim = null; P.cT = null; P.relT = null; P.fl = null; }); R_SHOT = null; }
  const i0 = frameAt(tPlay), f0 = F[i0], f1 = F[Math.min(F.length - 1, i0 + 1)], span = Math.max(0.01, f1.c - f0.c), k = cl((tPlay - f0.c) / span, 0, 1);
  // Vorausschauend planen: Schüsse, Pässe, Ballannahmen und Paraden so starten, dass der Treffmoment der Bewegung genau auf den Ballkontakt fällt
  const nearestTo = (t, w, maxD) => { let best = null, bd = maxD; for (const P of players) { const q = simAt(t, P); if (!q) continue; const d = Math.hypot(q.x - w.x, q.z - w.z); if (d < bd) { bd = d; best = P; } } return best; };
  for (let j = i0 + 1; j < F.length && F[j].c <= tPlay + 1.4; j++) { const a = F[j - 1], b = F[j]; /* Standards: Ecke, Freistoß, Abstoß – der Ball ruht, bis ihn der Schütze tritt */
    const spC = [F[j - 1], F[j - 2], F[j - 3]].find(f => f && f.call && /Ecke|Freistoß|Abstoß|Anstoß/.test(f.call)); if (spC && !a.car && !b.car && Math.hypot(b.b[0] - a.b[0], b.b[1] - a.b[1]) > 0.3 && Math.hypot(a.b[0] - spC.b[0], a.b[1] - spC.b[1]) < 0.3) { const w = { x: WX(a.b[1]), z: WZ(a.b[0]) }; const P = nearestTo(a.c, w, 3.5); if (P && P.kickAt !== a.c) { P.kickAt = a.c; let jr = j + 1; while (jr < F.length - 1 && !F[jr].car && F[jr].c - a.c < 4) jr++; P.aim = { x: WX(F[jr].b[1]), z: WZ(F[jr].b[0]) }; const lofted = (b.b[2] || 0) > 0.5 || /Ecke/.test(spC.call); const name = lofted ? 'mx:chip' : 'mx:soccer-pass'; schedule(P, name, a.c - 0.01); P.fl = { t1: F[jr].c, x1: P.aim.x, z1: P.aim.z, air: lofted, roll: false, foot: true, on: 0 }; P.setP = w; } } }
  for (let j = i0 + 1; j < F.length && F[j].c <= tPlay + 1.4; j++) { const a = F[j - 1], b = F[j]; if (a.car === b.car) continue;
    if (b.car && /Einwurf/.test(a.call || '') && !b.call) { const P = players.find(q => q.m.id === b.car); if (P) P.thrPend = b.c; } /* die Simulation gibt dem Einwerfer den Ball – sein nächster Abspiel ist der Einwurf */
    if (a.car && (/Einwurf/.test(a.call || '') || players.some(q => q.m.id === a.car && q.thrPend))) { const P = players.find(q => q.m.id === a.car); if (P && P.kickAt !== b.c) { P.kickAt = b.c; let jr = j + 1; while (jr < F.length - 1 && !F[jr].car && F[jr].c - b.c < 4) jr++; P.aim = { x: WX(F[jr].b[1]), z: WZ(F[jr].b[0]) }; P.thrFl = { t0: b.c, t1: F[jr].c, x1: P.aim.x, z1: P.aim.z }; schedule(P, 'mx:throw-in', b.c); P.thrPend = 0; } continue; }
    if (a.car) { const P0 = players.find(q => q.m.id === a.car); const P = P0 && !(b.tk && b.tk[2]) && (P0.gk && a.ih !== 0 || simAt(a.c, P0).distanceTo(simAt(a.c).setY(0)) < 2.2) ? P0 : null; /* weit weg vom Ball (zu weit vorgelegt, abgegrätscht): das ist kein Schuss */ if (P && P.kickAt !== b.c) { P.kickAt = b.c; const nb = F[j + 1]; const v = nb ? Math.hypot(nb.b[0] - b.b[0], nb.b[1] - b.b[1]) / Math.max(0.05, nb.c - b.c) : 12; const lofted = nb && (nb.b[2] || 0) > 0.8;
      let jr = j + 1; while (jr < F.length - 1 && !F[jr].car && F[jr].c - b.c < 4) jr++; P.aim = { x: WX(F[jr].b[1]), z: WZ(F[jr].b[0]) }; /* zum Ziel ausrichten */
      { const Q = players.find(q => q.m.id === F[jr].car); const qp = Q && Q !== P && simAt(F[jr].c, Q); if (qp) { const dx = WX(b.b[1]) - qp.x, dz = WZ(b.b[0]) - qp.z, L = Math.hypot(dx, dz) || 1; const ax = qp.x + dx / L * 0.5, az = qp.z + dz / L * 0.5; if (Math.hypot(ax - P.aim.x, az - P.aim.z) < 6) { P.aim = { x: ax, z: az }; Q.rcvT = { x: ax, z: az, t: F[jr].c }; } } } /* Pass kommt beim Mitspieler an – nicht dort, wo die Simulation den Ball kurz danach hinlegt */
      const dist = Math.hypot(P.aim.x - WX(b.b[1]), P.aim.z - WZ(b.b[0]));
      const name = P.gk && a.ih !== 0 ? (lofted || dist > 35 ? 'mx:goalkeeper-drop-kick' : dist > 14 ? 'mx:goalkeeper-overhand-throw' : 'mx:goalkeeper-pass') : v > 17 ? 'mx:strike-foward-jog' : lofted ? 'mx:chip' : 'mx:soccer-pass'; schedule(P, name, (() => { const dAB = Math.hypot(b.b[0] - a.b[0], b.b[1] - a.b[1]); if (dAB < 2.5 || !nb) return b.c - 0.03; const vv = Math.max(6, Math.hypot(nb.b[0] - b.b[0], nb.b[1] - b.b[1]) / Math.max(0.05, nb.c - b.c)); return Math.max(a.c + 0.02, b.c - dAB / vv - 0.01); })()) /* harter Ball: der Fuß trifft ihn dort, wo er losfliegt – nicht dort, wo er 0,2 s später ist */; P.fl = { t1: F[jr].c, x1: P.aim.x, z1: P.aim.z, air: lofted || /drop-kick|overhand|chip/.test(name), roll: /goalkeeper-pass/.test(name), foot: !/overhand|goalkeeper-pass/.test(name), on: 0 }; } }
    if (b.tk && !(a.tk && a.tk[0] === b.tk[0] && a.tk[1] === b.tk[1])) { const [oid, vid, foul] = b.tk; const Po = players.find(q => q.m.id === oid), Pv = players.find(q => q.m.id === vid); /* Zweikampf: Grätsche (bei Foul oder jedem dritten gewonnenen Ball), der Gefoulte geht zu Boden */
      if (Po && !Po.gk && Po.tkAt !== b.c && (foul || hsh(b.c * 7 + oid) % 100 < 33)) { Po.tkAt = b.c; Po.recvAt = b.c; Po.aim = Pv ? Pv.root.position.clone() : null; schedule(Po, 'mx:soccer-tackle', b.c - 0.05); }
      if (foul && Pv && !Pv.gk && Pv.tkAt !== b.c) { Pv.tkAt = b.c; Pv.aim = null; schedule(Pv, 'mx:soccer-trip', b.c + 0.08); } }
    if (b.car && !/Einwurf/.test(a.call || '')) { const P = players.find(q => q.m.id === b.car); if (P && P.recvAt !== b.c && !P.gk) { P.recvAt = b.c; schedule(P, (simAt(b.c - 0.02).y > 0.36 && simAt(b.c - 0.02).y < 1.0 || (() => { let q = frameAt(b.c) - 1; while (q > 0 && !D.F[q].car) q--; const g = players.find(x => x.m.id === D.F[q].car); return g && g.gk && Math.hypot(D.F[q].b[0] - b.b[0], D.F[q].b[1] - b.b[1]) > 14; })()) ? 'mx:kneeing-soccerball' : 'mx:receive', b.c - 0.02); /* halbhoher Ball: mit dem Oberschenkel annehmen */ } } }
  for (const e of D.ev) if ((e.t === 'save' || e.t === 'goal') && e.c > tPlay && e.c <= tPlay + 1.6 && !e._done) { e._done = 1; const gkP = players.find(q => q.gk && (e.k ? q.m.id === e.k : q.s !== e.side)); if (!gkP) continue;
    // Schussbahn aus den Bildern: vom Abschuss bis zur Torlinie. Die Simulation löst erst auf der Linie auf – der Torwart steht aber davor, also treffen sich Ball und Torwart dort, wo die Bahn seine Höhe kreuzt
    const je = frameAt(e.c - 0.01); let js = je; /* Abschluss = letzte Ballberührung: Wechsel des Ballführenden oder ein Knick in der Flugbahn (Kopfball, Abfälscher) */
    while (js > 0 && e.c - F[js - 1].c < 2.5 && !(F[js - 1].car && !F[js].car)) { if (js < je) { const A = F[js - 1].b, B = F[js].b, C = F[js + 1].b; const u1 = B[0] - A[0], v1 = B[1] - A[1], u2 = C[0] - B[0], v2 = C[1] - B[1]; const cs = (u1 * u2 + v1 * v2) / (Math.hypot(u1, v1) * Math.hypot(u2, v2) || 1); if (cs < 0.65) break; } js--; }
    if (js > 0 && !(F[js - 1].car && !F[js].car) && (F[js].b[2] || 0) > 1.2) { const hp = nearestTo(F[js].c, { x: WX(F[js].b[1]), z: WZ(F[js].b[0]) }, 2.6); if (hp && !hp.gk && hp.kickAt !== F[js].c) { hp.kickAt = F[js].c; hp.aim = { x: WX(F[je].b[1]), z: WZ(F[je].b[0]) }; schedule(hp, 'mx:soccer-header', F[js].c); } } /* Kopfball: wer am Ball war, springt hoch und köpft */
    const fk = F[Math.max(js, je - 1)], ok = 2 * (gkP.s ? fk.n[0] + gkP.j : gkP.j); const gx = fk.p[ok + 1] != null ? WX(fk.p[ok + 1]) : gkP.root.position.x, gz = fk.p[ok] != null ? WZ(fk.p[ok]) : gkP.root.position.z, goalX = gx > 0 ? PL / 2 : -PL / 2; const depth = Math.abs(goalX - gx);
    let ic = null, bestD = 1e9; /* Parade: der Punkt der Schussbahn, der dem Torwart am nächsten liegt – dort fängt bzw. pariert er */
    if (e.t === 'save') for (let q = js; q < je; q++) { const A = F[q].b, B = F[q + 1].b; const ax = WX(A[1]), az = WZ(A[0]), bx = WX(B[1]), bz = WZ(B[0]); const ux = bx - ax, uz = bz - az, L2 = ux * ux + uz * uz || 1e-6; const u = cl(((gx - ax) * ux + (gz - az) * uz) / L2, 0, 1); const px = ax + ux * u, pz = az + uz * u, dd = Math.hypot(px - gx, pz - gz); if (dd < bestD - 0.05) { bestD = dd; ic = { t: lerp(F[q].c, F[q + 1].c, u), x: px, z: pz, y: lerp(A[2] || 0, B[2] || 0, u) }; } }
    if (!ic) for (let q = js; q < je; q++) { const A = F[q].b, B = F[q + 1].b; const ax = WX(A[1]), bx = WX(B[1]); const da = Math.abs(goalX - ax), db = Math.abs(goalX - bx);
      if (da >= depth && db <= depth) { const u = da === db ? 0 : (da - depth) / (da - db); ic = { t: lerp(F[q].c, F[q + 1].c, u), x: lerp(ax, bx, u), z: lerp(WZ(A[0]), WZ(B[0]), u), y: lerp(A[2] || 0, B[2] || 0, u) }; break; } }
    const S = F[js].b; const shot = { t: F[js].c, x: WX(S[1]), z: WZ(S[0]), y: S[2] || 0 };
    if (e.t === 'goal' || !ic) { const L = F[je].b; ic = { t: F[je].c, x: WX(L[1]), z: WZ(L[0]), y: L[2] || 0 }; }
    const lat = (ic.z - gz) * (gx > 0 ? -1 : 1); const hi = ic.y > 1.3; const al = Math.abs(lat);
    R_SHOT = { shot, ic, goal: e.t === 'goal', gk: gkP, end: e.c + 0.3, dbg: [gx, gz, lat, js, je, gkP.m.id] };
    const h = ic.y, vr = hsh(String(e.c)) % 2; /* je nach Ballhöhe und Abstand eine andere Parade: über dem Kopf fangen, vor der Brust, tief aufnehmen, abtauchen, flach oder hoch hechten */
    const SAVE = [[0.6, h > 1.85 ? 'catch-1' : h > 0.55 ? 'catch' : h > 0.25 ? 'catch-3' : 'scoop', 0], [1.35, h > 1.7 ? 'catch-1' : h < 0.65 ? 'body-block-2' : 'diving-save-1', 1], [2.4, h < 0.6 ? (vr ? 'body-block' : 'body-block-2') : 'diving-save-1', 1], [99, h < 0.55 ? 'body-block' : 'diving-save', 1]].find(r => al < r[0]);
    const minusX = { 'diving-save': true }, nm0 = SAVE[1]; const needMinus = lat > 0; const nm = 'mx:goalkeeper-' + nm0 + (SAVE[2] && (needMinus !== !!minusX[nm0]) ? '-m' : '');
    schedule(gkP, gkP.act[nm] ? nm : 'mx:goalkeeper-catch', ic.t, shot.t + 0.18, nm0 === 'catch' ? 0.1 + cl((h - 0.8) / 0.6, 0, 1) * 0.3 : null); } /* Reaktion frühestens 0,18 s nach dem Schuss/Kopfball – vorher steht er in Grundstellung */ /* rechts/links passend: Mixamo-Clips bewegen sich in eine Richtung, die andere Seite ist gespiegelt */
  for (const P of players) if (P.sched && tPlay >= P.sched.at + 0.6) P.sched = null; else if (P.sched && tPlay >= P.sched.at) { oneShot(P, P.sched.name, P.sched.ts || 1, 0); P.oneT = (tPlay - P.sched.at - dt) * (P.sched.ts || 1) + (ST0[P.one] || 0) + (P.sched.off || 0); P.act[P.one].time = Math.max(0, P.oneT); if (ST0[P.one]) P.oneW = 1; P.sched = null; }
  const kb = (f0.b[2] || 0) < 0 && (f1.b[2] || 0) >= 0 ? 1 : (f1.b[2] || 0) < 0 && (f0.b[2] || 0) >= 0 ? 0 : k; /* Ball war beim Balljungen: nicht quer übers Feld fliegen lassen, sondern direkt am Abstoßpunkt hinlegen */
  ball.visible = !((f0.b[2] || 0) < 0 && (f1.b[2] || 0) < 0); /* Ball beim Balljungen hinter der Bande */
  const bxw = WX(lerp(f0.b[1], f1.b[1], kb)), bzw = WZ(lerp(f0.b[0], f1.b[0], kb)), bh = Math.max(0, lerp(f0.b[2] || 0, f1.b[2] || 0, kb));
  if (/Einwurf/.test(f0.call || '')) { if (!TS) { let q = i0; while (q + 1 < F.length && /Einwurf/.test(F[q + 1].call || '')) q++; TS = { x: WX(F[q].b[1]), z: WZ(F[q].b[0]) }; let r = q + 2; while (r < F.length - 1 && !F[r].car && F[r].c - F[q].c < 5) r++; TS.aim = { x: WX(F[r].b[1]), z: WZ(F[r].b[0]) }; } } else if (!players.some(q => q.thrPend || q.holdT || q.one === 'mx:throw-in')) TS = null;
  const HDR = new Set(); { const bv = ball.userData.vel; if (bv && ball.position.y > 1.2 && bv.y < 2) { const T = 0.55, px = ball.position.x + bv.x * T, pz = ball.position.z + bv.z * T, py = ball.position.y + bv.y * T - 4.9 * T * T; if (py > 1.7 && py < 2.6) for (const s2 of [0, 1]) { let best = null, bd = 1.1; for (const P of players) if (P.s === s2 && !P.gk && P.root.visible) { const d = Math.hypot(P.root.position.x - px, P.root.position.z - pz); if (d < bd) { bd = d; best = P; } } if (best) HDR.add(best); } } }
  const LIE = players.filter(q => q.gk && q.one && /goalkeeper-(diving|body-block)/.test(q.one) && q.oneT > (cOf(q.one) || 1)).map(q => pelvisOf(q).getWorldPosition(new THREE.Vector3())); /* liegender Torwart: alle anderen weichen ihm aus */
  for (const A of players) { const v = A.sepT || (A.sepT = new THREE.Vector3()); v.set(0, 0, 0); if (!A.sp0p) continue; if (!A.gk) for (const L of LIE) { const dx = A.sp0p.x - L.x, dz = A.sp0p.z - L.z, d = Math.hypot(dx, dz); if (d < 1.4 && d > 1e-3) { v.x += dx / d * (1.4 - d); v.z += dz / d * (1.4 - d); } } for (const B of players) { if (A === B || !B.sp0p) continue; const dx = A.sp0p.x - B.sp0p.x, dz = A.sp0p.z - B.sp0p.z, d = Math.hypot(dx, dz); if (d < 0.9 && d > 1e-3) { v.x += dx / d * (0.9 - d) * 0.5; v.z += dz / d * (0.9 - d) * 0.5; } } } /* niemand läuft durch einen anderen hindurch */
  { const ge = D.ev.find(e => e.t === 'goal' && tPlay >= e.c + 0.25 && tPlay < e.c + 16); CEL = ge ? (ge._cel || celInit(ge)) : null; if (CEL && !CEL.none) CEL.sc = ge.p || ge.k; }
  for (const P of players) { const s = P.s, j = P.j; if (j >= f0.n[s]) { P.root.visible = false; continue; } const o0 = 2 * (s ? f0.n[0] + j : j), o1 = 2 * (s ? f1.n[0] + j : j);
    const x0 = f0.p[o0], y0 = f0.p[o0 + 1], x1 = f1.p[o1], y1 = f1.p[o1 + 1]; if (x0 == null || x1 == null) { P.root.visible = false; continue; } P.root.visible = true;
    const fm = F[Math.max(0, i0 - 1)], f2 = F[Math.min(F.length - 1, i0 + 2)], om = 2 * (s ? fm.n[0] + j : j), o2 = 2 * (s ? f2.n[0] + j : j); const xm = fm.p[om] != null && j < fm.n[s] ? fm.p[om] : x0, ym = fm.p[om] != null && j < fm.n[s] ? fm.p[om + 1] : y0, x2 = f2.p[o2] != null && j < f2.n[s] ? f2.p[o2] : x1, y2 = f2.p[o2] != null && j < f2.n[s] ? f2.p[o2 + 1] : y1;
    const X = WX(crm(ym, y0, y1, y2, k)), Z = WZ(crm(xm, x0, x1, x2, k)); /* weiche Laufwege statt Knicks alle 0,2 s */ let vx = (y1 - y0) / span, vz = (x1 - x0) / span; P.root.position.set(X, 0, Z);
    /* Treffpunkt: kurz vor dem Schuss/der Annahme/der Parade rückt der Spieler so nach, dass Fuß bzw. Hände genau am Ball sind */
    { const nm = P.one || (P.sched && P.sched.name), ci = nm && P.cT != null && tPlay > P.cT - 0.5 && tPlay < P.cT && /strike|soccer-pass|chip|receive|kneeing|soccer-tackle|goalkeeper-(diving|body-block|catch|scoop)/.test(nm) ? cInfo(nm) : null; let des = null;
      if (ci) { const sp0 = simAt(P.cT, P); const hand = P.gk && /diving|body-block|catch|scoop/.test(nm); const tg = hand ? (R_SHOT && R_SHOT.gk === P ? new THREE.Vector3(R_SHOT.ic.x, 0, R_SHOT.ic.z) : null) : /receive|kneeing/.test(nm) && P.rcvT && Math.abs(P.rcvT.t - P.cT) < 0.3 ? new THREE.Vector3(P.rcvT.x, 0, P.rcvT.z) : simAt(P.cT); if (sp0 && tg) { const lw = offW(P, hand ? ci.midOff : ci.footOff, sp0); des = new THREE.Vector3(tg.x - lw.x, 0, tg.z - lw.z); const L = des.length(), mx = hand ? 1.6 : 1.1; if (L > mx) des.multiplyScalar(mx / L); } }
      if (!P.corr) P.corr = new THREE.Vector3(); if (des) P.corr.lerp(des, Math.min(1, dt * 10)); else if (!(P.one && /goalkeeper-(diving|body-block)/.test(P.one))) { const L = P.corr.length(); if (L > 0.001) P.corr.multiplyScalar(Math.max(0, L - dt * 1.5) / L); }
      P.root.position.add(P.corr); P.sp0p = (P.sp0p || new THREE.Vector3()).copy(P.root.position); P.sep = (P.sep || new THREE.Vector3()).lerp(P.sepT || P.sep.set(0, 0, 0), Math.min(1, dt * 8)); if (!(P.one && /goalkeeper-(diving|body-block)/.test(P.one))) P.root.position.add(P.sep); } if (P.blob) { P.blob.visible = P.root.visible; }
    /* Nach einer Parade bleibt der Torwart da, wo er gelandet ist, steht dort auf und geht dann zurück – statt zur Sim-Position zurückzurutschen */
    const dive = P.gk && P.one && /goalkeeper-(diving|body-block)/.test(P.one);
    if (dive && !P.offSet && P.oneT >= (cOf(P.one) || 1)) { if (!P.anc) P.anc = P.root.position.clone(); P.root.position.copy(P.anc); } /* liegt er nach der Parade, bleibt er liegen – kein Rutschen mit der Sim-Position */
    if (!dive) P.anc = null;
    if (dive && !P.offSet) { const A = P.act[P.one], d = A.getClip().duration; if (P.oneT >= d - 0.36 || (P.sched && tPlay + 0.05 >= P.sched.at)) { const pv = pelvisOf(P).getWorldPosition(new THREE.Vector3()); P.off = new THREE.Vector3(pv.x - X, 0, pv.z - Z); P.offR = P.anc ? new THREE.Vector3(P.anc.x - X, 0, P.anc.z - Z) : P.corr.clone(); P.corr.set(0, 0, 0); P.offSet = true; } }
    if (!P.one) P.offSet = false;
    if (P.off) { if (!P.one) { const L = P.off.length(), st = Math.min(L, dt * 1.4); if (L < 0.02) P.off = null; else { P.off.multiplyScalar((L - st) / L); vx -= P.off.x / L * 1.4; vz -= P.off.z / L * 1.4; } } if (P.off) { if (dive) P.root.position.set(X, 0, Z).add(P.offR).add(P.off.clone().sub(P.offR).multiplyScalar(1 - P.oneW)); else P.root.position.add(P.off); } }
    P.celY = null; P.celUp = 0; P.celHug = 0;
    if (CEL && !CEL.none && CEL.M.has(P)) { const c0 = celAt(CEL, P, tPlay); if (c0) { const c1 = celAt(CEL, P, tPlay + 0.05) || c0; P.root.position.set(c0.x, 0, c0.z); vx = (c1.x - c0.x) / 0.05; vz = (c1.z - c0.z) / 0.05; const e = CEL.M.get(P), arr = (tPlay - e.ts) / e.Tt;
      if (P.m.id === CEL.sc && arr >= 1 && !P.one && P.celDone !== CEL && P.act['cheer-two-arms'] && tPlay < CEL.tE - 2) { P.celDone = CEL; oneShot(P, 'cheer-two-arms', 1, 0); } /* angekommen: beide Fäuste in den Himmel */
      if (P.m.id === CEL.sc) { P.celUp = cl((tPlay - CEL.t0 - 0.2) / 0.5, 0, 1) * (tPlay > CEL.tE ? cl(1 - (tPlay - CEL.tE) / 0.6, 0, 1) : 1); P.celY = Math.atan2(CEL.sx, CEL.sz * 0.6); }
      else { P.celHug = cl((arr - 0.85) / 0.25, 0, 1) * (tPlay > CEL.tE ? cl(1 - (tPlay - CEL.tE) / 0.6, 0, 1) : 1); if (arr >= 0.9) P.celY = Math.atan2(CEL.CP.x - c0.x, CEL.CP.z - c0.z); } } }
    const sp = Math.hypot(vx, vz); P.spd = sp;
    const toBall = Math.atan2(bxw - X, bzw - Z), mv = Math.atan2(vx, vz); const car = f0.car === P.m.id; let yawT = sp > 3 || car ? mv : sp > 0.6 ? mv : toBall;
    let rel = 0; if (sp > 0.6 && sp <= 3 && !car) { let d = ((toBall - mv + Math.PI) % TAU + TAU) % TAU - Math.PI; if (Math.abs(d) > 0.9) { yawT = toBall; rel = ((mv - toBall + Math.PI) % TAU + TAU) % TAU - Math.PI; } }
    if (P.aim && (P.sched || (P.one && P.oneT < (cOf(P.one) || 0.5) + 0.15))) yawT = Math.atan2(P.aim.x - X, P.aim.z - Z); /* beim Abspiel zum Ziel drehen */
    else if (P.gk && f0.car === P.m.id) yawT = (P.root.position.x > 0 ? -Math.PI / 2 : Math.PI / 2) + (P.holdB > 0.5 ? Math.sin(tPlay * 1.05 + (P.m.id % 7)) * 0.55 : 0); /* Torwart mit Ball schaut ins Feld und sucht links und rechts den freien Mann */
    if (P.celY != null && Math.hypot(vx, vz) < 1) yawT = P.celY;
    if (P.thrPend || P.holdT || (P.one === 'mx:throw-in' && !P.aim)) yawT = Z < 0 ? 0.25 * (P.s ? -1 : 1) : Math.PI - 0.25 * (P.s ? -1 : 1); /* Einwerfer schaut ins Feld */
    let dy = ((yawT - P.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI; if (!dive) P.yaw += dy * Math.min(1, dt * 7); /* beim Hechten und Liegen dreht er sich nicht – sonst schwenkt der ganze Körper über den Rasen */ P.root.rotation.y = P.yaw;
    if (TS && (P.thrPend || P.holdT || P.one === 'mx:throw-in')) { { const am = P.aim || TS.aim; const inF = Z < 0 ? 0 : Math.PI; let da = ((Math.atan2(am.x - TS.x, am.z - TS.z) - inF + Math.PI) % TAU + TAU) % TAU - Math.PI; yawT = inF + cl(da, -1.45, 1.45); } /* wirft dorthin, wohin er schaut */ P.yaw = yawT; P.root.rotation.y = P.yaw; P.root.position.set(TS.x - Math.sin(P.yaw) * 1.95, 0, TS.z - Math.cos(P.yaw) * 1.95); } /* Anlauf: steht hinter der Linie, ist beim Abwurf mit der Hüfte genau auf der Linie */
    // Bewegungsmischung nach Tempo und Richtung (vorwärts, seitwärts, rückwärts), Schrittlänge passend zum Tempo
    const W = { 'idle-subtle': 0, walk: 0, jog: 0, sprint: 0, 'strafe-left': 0, 'strafe-right': 0, 'walk-backwards': 0 };
    if (sp < 0.4) W['idle-subtle'] = 1;
    else if (Math.abs(rel) > 2.2) W['walk-backwards'] = 1; else if (Math.abs(rel) > 0.9) W[rel > 0 ? 'strafe-left' : 'strafe-right'] = 1;
    else if (sp < 1.6) { const q = (sp - 0.4) / 1.2; W['idle-subtle'] = 1 - q; W.walk = q; } else if (sp < 3.4) { const q = (sp - 1.6) / 1.8; W.walk = 1 - q; W.jog = q; } else { const q = cl((sp - 3.4) / 3, 0, 1); W.jog = 1 - q; W.sprint = q; }
    if (P.gk && !P.one && !P.sched && sp < 0.6 && Math.abs(ball.position.x - P.root.position.x) > 38 && f0.car !== P.m.id && Math.random() < dt * 0.09 && P.act['mx:goalkeeper-directing']) oneShot(P, Math.random() < 0.5 || !P.act['mx:goalkeeper-directing-1'] ? 'mx:goalkeeper-directing' : 'mx:goalkeeper-directing-1', 1, 0); /* Torwart dirigiert seine Vorderleute, wenn der Ball weit weg ist */
    const oneW = P.one ? P.oneW : P.holdT ? 1 : 0; /* Ball in der Hand: nur der Oberkörper hält ihn, die Beine laufen normal weiter */
    // Alle Laufbewegungen teilen sich eine Schrittphase – sonst überlagern sich zwei Beinrhythmen und es sieht wuselig aus
    const cyc = W.sprint > 0.5 ? 5.2 : W.walk > 0.5 ? 2.4 : 2.75; P.phase = ((P.phase || Math.random()) + dt * Math.max(sp, 0.3) / cyc) % 1;
    for (const n in W) { const A = P.act[n]; if (!A) continue; const cur = A.getEffectiveWeight(); const lw = P.lw || (P.lw = {}); lw[n] = lerp(lw[n] != null ? lw[n] : cur, W[n], Math.min(1, dt * 6)); A.setEffectiveWeight(lw[n] * (1 - oneW)); /* Laufmix weich, aber im Treffmoment ganz die Schussbewegung */ if (n === 'idle-subtle') { A.timeScale = 1; continue; } A.timeScale = 0; A.time = P.phase * A.getClip().duration; }
    if (P.one && /goalkeeper-(diving|body-block)/.test(P.one) && (P.sched || f0.car === P.m.id)) { let q = i0; if (!P.sched) while (q + 1 < F.length && F[q + 1].car === P.m.id && F[q + 1].c - tPlay < 6) q++; /* wann gibt er den Ball wieder ab? */
      const A = P.act[P.one], d = A.getClip().duration - 0.3, av = P.sched ? P.sched.at - tPlay : F[q].c - 1.4 - tPlay; if (av > 0.1 && P.oneT > (cOf(P.one) || 1) + 0.2) A.timeScale = cl((d - P.oneT) / av, 1, 2.6); } /* Nach der Parade erst aufstehen: reicht die Zeit bis zum Abwurf nicht, steht er etwas zügiger auf – aber er steht immer erst auf */
    if (P.xf) { P.xf.t += dt; const w = 1 - P.xf.t / 0.35; if (w <= 0) { P.xf.A.stop(); P.xf = null; } else P.xf.A.setEffectiveWeight(w); }
    if (P.one && /goalkeeper-(diving|body-block)|soccer-trip/.test(P.one) && P.act['mx:standing-up']) { const A = P.act[P.one], d = A.getClip().duration; if (P.oneT + dt * A.timeScale >= d - 0.4) { /* nach dem Hechtsprung liegt er – nach einem Gegentor bleibt er kurz liegen, dann steht er richtig auf (statt aus dem Liegen in den Stand zu ploppen) */
      const lost = P.one === 'mx:soccer-trip' || D.ev.some(e => e.t === 'goal' && tPlay > e.c - 1.5 && tPlay < e.c + 3); if (lost && !P.lieT) P.lieT = tPlay + (P.one === 'mx:soccer-trip' ? 1.1 : 1.4); if (!lost || tPlay >= P.lieT) { const A2 = P.act['mx:standing-up']; A2.reset(); A2.setLoop(THREE.LoopOnce, 1); A2.clampWhenFinished = true; A2.timeScale = lost ? 0.9 : P.holdB > 0.3 || f0.car === P.m.id ? 1.5 : 1.15; A2.play(); A2.setEffectiveWeight(1); P.xf = { A, t: 0 }; P.one = 'mx:standing-up'; P.oneT = 0.2; P.oneW = 1; P.oneMax = 99; P.lieT = 0; } else { P.oneT = d - 0.41; A.time = d - 0.41; } } }
    if (P.one) { const A = P.act[P.one]; P.oneT += dt * A.timeScale; const d = Math.min(A.getClip().duration, P.oneMax || 99); P.oneW = P.oneT < 0.2 ? Math.max(0, P.oneT) / 0.2 : P.oneT > d - 0.35 ? Math.max(0, (d - P.oneT) / 0.35) : 1; A.setEffectiveWeight(P.oneW); if (P.oneT >= d) { A.stop(); P.one = null; } }
    if (HDR.has(P) && !P.one && !P.gk && !P.sched) oneShot(P, P.act['mx:soccer-header'] ? 'mx:soccer-header' : 'jump-2', 1.4, 0); /* Kopfballduell: die beiden, die am nächsten am Landepunkt der Flanke stehen, springen – rechtzeitig, nicht erst wenn der Ball schon vorbei ist */
    P.mixer.update(dt); if (P.holdB > 0.01 && !P.one) holdPose(P, P.holdB); if (P.celUp > 0.01 && !P.one) upPose(P, P.celUp, 'up'); else if (P.celHug > 0.01 && !P.one) upPose(P, P.celHug, 'hold'); }
  // Ball
  const handsOf = P => P.hands || (P.hands = (() => { const h = []; P.o.traverse(c => { if (c.isBone && (c.name === 'hand_l' || c.name === 'hand_r')) h.push(c); }); return h; })());
  const midHands = P => { const h = handsOf(P); return h[0].getWorldPosition(new THREE.Vector3()).add(h[1].getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5); };
  const thr = players.find(q => q.thrPend && q.m.id === f0.car && !q.one && !q.sched) || (/Einwurf/.test(f0.call || '') ? players.find(q => q.m.id === f0.car) || (() => { let q = i0; while (q < F.length - 1 && !F[q].car) q++; const P = players.find(x => x.m.id === F[q].car); return P && Math.hypot(P.root.position.x - bxw, P.root.position.z - bzw) < 1.6 ? P : null; })() : null); /* der echte Einwerfer – erst wenn er am Ball ist, nimmt er ihn auf */
  if (thr && !thr.one && !thr.sched) { const A = thr.act['mx:throw-in']; if (A) { A.reset(); A.play(); A.timeScale = 0; A.time = 0.6; A.setEffectiveWeight(1); thr.holdT = A; } } /* wartet mit dem Ball über dem Kopf */
  for (const P of players) if (P.holdT && P !== thr && P.one !== 'mx:throw-in') { if (P.one !== 'mx:throw-in') P.holdT.stop(); P.holdT = null; }
  const gkC = players.find(q => q.gk && ((f0.car === q.m.id && f0.ih !== 0 && (f1.car === q.m.id || (q.fl && !q.fl.on))) || (q.fl && !q.fl.on && q.cT != null && tPlay < q.cT && tPlay > q.cT - 2 && /goalkeeper-(drop-kick|overhand|pass)|goalie-throw/.test(q.cName || '')))); /* Torwart hält den Ball bis zum Abwurf/Abschlag in den Händen */
  for (const P of players) { if (!P.gk) continue; const has = (f0.car === P.m.id && f1.car === P.m.id && f0.ih !== 0) || (P.fl && !P.fl.on && P.cT != null && tPlay < P.cT - (P.cName === 'mx:goalkeeper-drop-kick' ? 0.32 : 0) && f0.car === P.m.id && /goalkeeper-(drop-kick|overhand|pass)|goalie-throw/.test(P.cName || '')) || (R_SHOT && !R_SHOT.goal && R_SHOT.gk === P && tPlay >= R_SHOT.ic.t && tPlay < R_SHOT.end);
    if (has && !P.one && !P.sched) { P.holdB = Math.min(1, (P.holdB || 0) + dt * 4); P.holdT2 = 1; } /* hält den Ball vor der Brust */
    else if (P.holdB) { P.holdB = Math.max(0, P.holdB - dt * 4); if (!P.holdB) P.holdT2 = 0; } }
  { const tv = new THREE.Vector3(); for (const P of players) if (P.blob) { pelvisOf(P).getWorldPosition(tv); P.blob.position.x = tv.x; P.blob.position.z = tv.z; const lie = tv.y < 0.5; P.blob.scale.set(lie ? 1.7 : 1, lie ? 1.0 : 1, 1); P.blob.rotation.z = -P.yaw; if (P.star) { P.star.visible = P.root.visible; P.star.position.x = tv.x; P.star.position.z = tv.z; const h = lie ? 0.35 : 1.75; for (const d of P.star.children) { const [lx, lz] = STARL[d.userData.k]; let dx = tv.x - lx, dz = tv.z - lz; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L; const len = cl(h * L / 38, 0.5, 3.2) * d.userData.sc; d.scale.set(len / 2 + 0.12, 0.2 * (0.7 + 0.3 * d.userData.sc), 1); d.rotation.z = Math.atan2(-dz, dx); d.position.set(dx * len / 2, -dz * len / 2, 0.001 * d.userData.k); } } } }
  if (f0.r && f1.r) { const rr = [0, 1, 2, 3].map(q => lerp(f0.r[q], f1.r[q], k)); const ps = [[WX(rr[1]), WZ(rr[0])], [WX(rr[2]), WZ(0) - 1.0], [WX(rr[3]), WZ(PW) + 1.0]];
    REFS.forEach((R, q) => { const [X, Z] = ps[q]; R.root.visible = true; if (R.px == null || SNAP) { R.px = X; R.pz = Z; } const vx = (X - R.px) / Math.max(dt, 1e-3), vz = (Z - R.pz) / Math.max(dt, 1e-3); R.px = X; R.pz = Z; R.root.position.set(X, 0, Z); const sp = Math.min(9, Math.hypot(vx, vz));
      const bx = ball.position.x, bz = ball.position.z; const yawT = q === 0 ? (sp > 1.2 ? Math.atan2(vx, vz) * 0.5 + Math.atan2(bx - X, bz - Z) * 0.5 : Math.atan2(bx - X, bz - Z)) : (q === 1 ? 0 : Math.PI); let dy = ((yawT - R.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI; R.yaw += dy * Math.min(1, dt * 5); R.root.rotation.y = R.yaw;
      const rel = ((Math.atan2(vx, vz) - R.yaw + Math.PI) % TAU + TAU) % TAU - Math.PI; const W = { 'idle-subtle': 0, walk: 0, jog: 0, sprint: 0, 'strafe-left': 0, 'strafe-right': 0, 'walk-backwards': 0 };
      if (sp < 0.4) W['idle-subtle'] = 1; else if (Math.abs(rel) > 2.2) W['walk-backwards'] = 1; else if (Math.abs(rel) > 0.9) W[rel > 0 ? 'strafe-left' : 'strafe-right'] = 1; else if (sp < 1.6) { const u = (sp - 0.4) / 1.2; W['idle-subtle'] = 1 - u; W.walk = u; } else if (sp < 3.4) { const u = (sp - 1.6) / 1.8; W.walk = 1 - u; W.jog = u; } else { const u = cl((sp - 3.4) / 3, 0, 1); W.jog = 1 - u; W.sprint = u; }
      const cyc = W.sprint > 0.5 ? 5.2 : W.walk > 0.5 ? 2.4 : 2.75; R.phase = (R.phase + dt * Math.max(sp, 0.3) / cyc) % 1;
      for (const n in W) { const A = R.act[n]; if (!A) continue; R.lw[n] = lerp(R.lw[n] || 0, W[n], Math.min(1, dt * 6)); A.setEffectiveWeight(R.lw[n]); if (n === 'idle-subtle') continue; A.timeScale = 0; A.time = R.phase * A.getClip().duration; }
      R.mixer.update(dt); }); } /* Schiri läuft mit Blick zum Ball, die Assistenten an den Seitenlinien auf Höhe des vorletzten Verteidigers */
  const thrP = players.find(q => q.one === 'mx:throw-in' && (q.oneT < CONTACT['mx:throw-in'] || !q.thrFl || tPlay < q.thrFl.t0));
  const boneW = (P, n) => { P.bones = P.bones || {}; if (!P.bones[n]) P.o.traverse(c => { if (c.isBone && c.name === n) P.bones[n] = c; }); return P.bones[n].getWorldPosition(new THREE.Vector3()); };
  // Abspiel: Ball verlässt genau im Treffmoment den Fuß (bzw. die Hand) und fliegt von dort nach den Gesetzen der Physik zum Ziel
  for (const P of players) { const f = P.fl; if (!f || f.on || P.cT == null || tPlay < P.cT) continue; if (R_SHOT && Math.abs(R_SHOT.shot.t - P.cT) < 0.4) { P.fl = null; continue; }
    let p0; if (f.foot) { const a1 = boneW(P, 'ball_l'), a2 = boneW(P, 'ball_r'); p0 = (a1.y < a2.y ? a2 : a1); if (!P.gk) p0 = ball.position.clone(); p0.y = Math.max(0.11, p0.y); } /* Feldspieler: der Ball fliegt von dort los, wo er lag – der Fuß hat ihn genau dort getroffen */ else p0 = P.gk ? gkBall(P) : midHands(P);
    f.p0 = p0; f.t0 = tPlay; f.on = 1; }
  const flA = players.find(q => q.fl && q.fl.on && tPlay < q.fl.t1);
  const kickP = players.find(q => !q.gk && q.cT != null && /strike|pass|chip/.test(q.cName || '') && tPlay < q.cT && tPlay > q.cT - 0.7 && (q.one || q.sched));
  const dropP = players.find(q => q.gk && q.cName === 'mx:goalkeeper-drop-kick' && q.cT != null && tPlay < q.cT && tPlay > q.cT - 0.32); /* Abschlag: Ball fällt aus den Händen auf den Fuß */
  const relP = players.find(q => q.relT != null && tPlay >= q.relT && tPlay < q.relT + 0.2 && !(R_SHOT && tPlay >= R_SHOT.shot.t && tPlay < R_SHOT.end));
  ball.position.set(bxw, 0.11 + bh, bzw);
  const flP = players.find(q => q.thrFl && tPlay >= q.thrFl.t0 && tPlay < q.thrFl.t1 && !(q.one === 'mx:throw-in' && q.oneT < CONTACT['mx:throw-in']));
  const svP = null;
  if (flP) { // Einwurf: Bogen aus den Händen, Aufsetzer vor dem Mitspieler, dann rollt er zu ihm
    const fl = flP.thrFl; if (!fl.p0) fl.p0 = midHands(flP).setY(midHands(flP).y - 0.11); const T = fl.t1 - fl.t0, t = tPlay - fl.t0, tl = Math.max(0.35, T * 0.68), g = 9.81, h0 = fl.p0.y;
    const k = t / T; const x = lerp(fl.p0.x, fl.x1, Math.min(1, k)), z = lerp(fl.p0.z, fl.z1, Math.min(1, k)); let y;
    if (t < tl) { const vy = (0.5 * g * tl * tl - h0) / tl; y = h0 + vy * t - 0.5 * g * t * t; } else { const vy0 = (0.5 * g * tl * tl - h0) / tl, vl = Math.abs(vy0 - g * tl) * 0.3, tt = t - tl; y = Math.max(0, vl * tt - 0.5 * g * tt * tt); }
    ball.position.set(x, 0.11 + Math.max(0, y), z); }
  else if (R_SHOT && tPlay >= R_SHOT.shot.t && tPlay < R_SHOT.end) { const Rs = R_SHOT; const t = tPlay; // Schuss: gerade Bahn vom Fuß zum Treffpunkt, dann in den Händen (Parade) bzw. ins Netz (Tor)
    if (t < Rs.ic.t) { const k3 = (t - Rs.shot.t) / Math.max(0.05, Rs.ic.t - Rs.shot.t); const p0 = Rs.p0 || (Rs.p0 = (Rs.gk && players.find(q => q.relP && Math.abs(q.relT - Rs.shot.t) < 0.3) || {}).relP || new THREE.Vector3(Rs.shot.x, 0.11 + Rs.shot.y, Rs.shot.z)); ball.position.set(lerp(p0.x, Rs.ic.x, k3), lerp(p0.y, 0.11 + Rs.ic.y, k3) + Math.sin(k3 * Math.PI) * 0.15, lerp(p0.z, Rs.ic.z, k3));
      if (!Rs.goal && Rs.ic.t - t < 0.1) ball.position.lerp(midHands(Rs.gk), 1 - (Rs.ic.t - t) / 0.1); }
    else if (!Rs.goal) ball.position.copy(midHands(Rs.gk)); else ball.position.set(Rs.ic.x + Math.sign(Rs.ic.x) * Math.min(1.8, (t - Rs.ic.t) * 8), 0.11 + Math.max(0, Rs.ic.y - (t - Rs.ic.t) * 2), Rs.ic.z); }
  else if (svP) { const k2 = cl((tPlay - (svP.saveE.c - 0.3)) / 0.3, 0, 1); const sm = k2 * k2 * (3 - 2 * k2); ball.position.set(bxw, 0.11 + bh, bzw).lerp(midHands(svP), sm); } /* der Ball fliegt in die Hände, nicht vorbei */
  else if (flA) { const f = flA.fl, T = Math.max(0.15, f.t1 - f.t0), t = tPlay - f.t0, k = t / T, g = 9.81, y0 = f.p0.y;
    if (f.air) { const y1 = 0.11, vy = (y1 - y0 + 0.5 * g * T * T) / T; ball.position.set(lerp(f.p0.x, f.x1, k), Math.max(0.11, y0 + vy * t - 0.5 * g * t * t), lerp(f.p0.z, f.z1, k)); } /* Bogenwurf/Abschlag/Chip: ballistische Flugbahn ab Hand bzw. Fuß */
    else { const ke = 1 - Math.pow(1 - k, 1.35); const tf = Math.sqrt(Math.max(0, 2 * (y0 - 0.11) / g)); ball.position.set(lerp(f.p0.x, f.x1, ke), t < tf ? y0 - 0.5 * g * t * t : 0.11, lerp(f.p0.z, f.z1, ke)); } } /* flach: rollt mit leichtem Abbremsen; aus der Hand fällt er erst auf den Boden */
  else if (dropP) { const k5 = 1 - (dropP.cT - tPlay) / 0.32; const h = midHands(dropP), fo = boneW(dropP, 'ball_r'); ball.position.copy(h.lerp(fo, k5 * k5)); }
  else if (thr && !thrP && thr.holdT) ball.position.copy(midHands(thr));
  else if (thrP) ball.position.copy(midHands(thrP));
  else if (gkC && !(f0.call && /Abstoß/.test(f0.call))) { const hl = gkC.hands || (gkC.hands = (() => { const h = []; gkC.o.traverse(c => { if (c.isBone && (c.name === 'hand_l' || c.name === 'hand_r')) h.push(c); }); return h; })()); ball.position.copy(gkBall(gkC)); } /* Torwart hält den Ball in den Händen */
  else if (kickP) { const P = kickP; const fw = 0.5, tg = simAt(P.cT); tg.y = 0.11; const u = cl((tPlay - (P.cT - 0.7)) / 0.45, 0, 1), sm = P.setP && tPlay < P.cT + 0.2 ? 1 : u * u * (3 - 2 * u); ball.position.set(P.root.position.x + Math.sin(P.yaw) * fw, 0.11, P.root.position.z + Math.cos(P.yaw) * fw).lerp(P.setP && tPlay < P.cT + 0.2 ? new THREE.Vector3(P.setP.x, 0.11, P.setP.z) : tg, sm); P.relP = ball.position.clone(); P.relT = P.cT; } /* der Ball rollt zum Treffpunkt, der Fuß kommt genau dort an */ /* bis zum Treffmoment liegt der Ball vor dem Fuß und läuft mit */
  else if (relP) { const k4 = cl((tPlay - relP.relT) / 0.2, 0, 1); ball.position.lerp(relP.relP, 1 - k4); } /* nach dem Treffmoment weich in die Flugbahn übergehen */
  else if (f0.car && f0.car === f1.car) { const P = players.find(q => q.m.id === f0.car); if (P) { const u = ((P.phase || 0) * 2) % 1, t = sp0(P) < 0.5 ? 0.42 : 0.35 + 0.5 * (u < 0.22 ? Math.sin(u / 0.22 * Math.PI / 2) : 1 - (u - 0.22) / 0.78); /* Dribbling: Ball wird alle zwei Schritte vorgelegt und rollt langsam aus, bis der Fuß wieder dran ist */ ball.position.set(P.root.position.x + Math.sin(P.yaw) * t, 0.11, P.root.position.z + Math.cos(P.yaw) * t); const pv = ball.userData.prev; if (pv && pv.distanceTo(ball.position) < 3) { const pr = pv.clone(), dpv = ball.userData.vel || new THREE.Vector3(); const want = ball.position.clone(); const kk = Math.min(1, dt * 9); ball.position.copy(pr.add(dpv.clone().multiplyScalar(dt * 0.6)).lerp(want, kk)); } } } /* An- und Mitnahme: der Ball bremst weich ab statt zu springen */
  else ball.position.set(bxw, 0.11 + bh, bzw);
  ball.position.y = Math.max(0.11, ball.position.y); /* nie in den Rasen */
  { const pb = ball.userData.prev || ball.position.clone(), dv = ball.position.clone().sub(pb); dv.y = 0; const L = dv.length(); if (L > 1e-4 && L < 2) ball.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(dv.z, 0, -dv.x).normalize(), L / 0.11)); if (ball.userData.prev && dt > 0) ball.userData.vel = ball.position.clone().sub(ball.userData.prev).divideScalar(dt); ball.userData.prev = ball.position.clone(); } /* rollt so schnell, wie er sich bewegt */
  for (const N of NETS) { const bp = ball.position, inN = N.e * (bp.x - N.x) > 0.05 && Math.abs(bp.z) < 3.7 && bp.y < 2.5 && ball.visible; if (inN && N.t0 < 0) { N.t0 = tPlay; N.NU.uHit.value.copy(bp); } if (!inN && (N.t0 < 0 || tPlay < N.t0 - 0.05 || tPlay > N.t0 + 6)) N.t0 = -1; const tau = N.t0 < 0 ? -1 : tPlay - N.t0; N.NU.uAmp.value = tau < 0 ? 0 : 0.42 * Math.exp(-3.2 * tau) * Math.cos(10 * tau) + 0.1 * cl(1 - tau / 4, 0, 1); if (inN && tau < 0.25) N.NU.uHit.value.lerp(bp, 0.5); }
  crowdU.time.value = now / 1000; GRADE.uniforms.time.value = (now % 10000) / 1000;
  { const gd = PL / 2 - Math.abs(ball.position.x), nearG = gd < 28 && Math.abs(ball.position.z) < 26 ? (28 - gd) / 28 * 0.45 : 0; let ev = 0; for (const e of D.ev) if ((e.t === 'goal' || e.t === 'save' || e.t === 'miss' || e.t === 'post') && tPlay >= e.c - 0.2 && tPlay < e.c + (e.t === 'goal' ? 9 : 3.5)) ev = Math.max(ev, e.t === 'goal' ? 1 : 0.7);
    const tgt = Math.max(nearG, ev); crowdU.excite.value += (tgt - crowdU.excite.value) * Math.min(1, dt * (tgt > crowdU.excite.value ? 5 : 1.2)); } /* Publikum: wird unruhig, wenn es gefährlich wird, springt bei Chancen, reißt beim Tor die Arme hoch */
  adT.offset.x = (Math.floor(now / 7000) * 0.2) % 1 + Math.min(1, (now % 7000) / 600) * 0.2 - 0.2; /* LED-Banden wechseln alle 7 s das Motiv */
  // Kamera: Führungskamera wie im TV, Nah, oder Kino-Fahrt um den Ballführenden
  let B = ball.position, celW = 0; if (CEL && !CEL.none && !REP) { const sc = players.find(q => q.m.id === CEL.sc); if (sc) { celW = cl((tPlay - CEL.t0 - 0.6) / 1.2, 0, 1) * cl(1 - (tPlay - CEL.tE - 0.5) / 1.5, 0, 1); if (celW > 0) B = ball.position.clone().lerp(sc.root.position, celW); } } /* nach dem Tor folgt die Kamera dem Jubel, nicht dem Ball im Netz */
  let p, t, fovH;
  if (camMode === 'tv') { p = new THREE.Vector3(cl(B.x * 0.12, -6, 6), 22, WZ(0) - 31); t = new THREE.Vector3(B.x, 0.5, B.z < 0 ? B.z * 0.95 : B.z * 0.6); fovH = 32; const cn = cl((Math.abs(B.x) - 44) / 6, 0, 1) * cl((Math.abs(B.z) - 22) / 8, 0, 1); if (cn > 0) { t.lerp(new THREE.Vector3(Math.sign(B.x) * 46, 0.5, 0), cn * 0.55); fovH += cn * 12; } fovH -= celW * 11; } /* Ecke: Bild zeigt Schützen und Strafraum zugleich */
  else if (camMode === 'nah') { p = new THREE.Vector3(B.x - 2, 9, WZ(0) - 13); t = new THREE.Vector3(B.x, 0.8, B.z * 0.95); fovH = 24; }
  if (REP) { const sd = REP.side, gx = sd * PL / 2; const ph = tPlay < REP.e.c - 1.15 ? 0 : 1; if (REP.ph !== ph) { REP.ph = ph; SNAP = 1; } /* Schnitt mitten in der Zeitlupe: erst die Entstehung von oben, dann der entscheidende Moment ganz nah */
    if (ph === 0) { p = new THREE.Vector3(cl(B.x * 0.75, -40, 40) - sd * 8, 15, WZ(PW) + 24); t = new THREE.Vector3(B.x, 0.5, B.z); fovH = 46; } else if (REP.kind === 0) { p = new THREE.Vector3(gx + sd * 7.5, 2.6, cl(B.z * 0.4, -5, 5)); t = new THREE.Vector3(B.x, 0.9, B.z); fovH = 44; } else { p = new THREE.Vector3(gx - sd * 16, 1.7, WZ(PW) + 3); t = new THREE.Vector3(B.x, 1.0, B.z); fovH = 30; } } /* Wiederholung: hinter dem Tor bzw. flach von der Gegengeraden */
  else if (camMode === 'kino') { kinoA += dt * 0.12; p = new THREE.Vector3(B.x + Math.sin(kinoA) * 11, 2.1, B.z + Math.cos(kinoA) * 11); t = new THREE.Vector3(B.x, 1.1, B.z); fovH = 46; }
  cam.t.lerp(t, SNAP ? 1 : Math.min(1, dt * 3)); if (camMode === 'kino' && !REP) p.set(cam.t.x + Math.sin(kinoA) * 11, 2.1, cam.t.z + Math.cos(kinoA) * 11); cam.p.lerp(p, camMode === 'kino' || SNAP ? 1 : Math.min(1, dt * 2)); SNAP = 0; /* Kino-Fahrt: kreist ruhig um den Ball */ camera.position.copy(cam.p); camera.lookAt(cam.t); if (FIX) { camera.position.set(FIX[0], FIX[1], FIX[2]); camera.lookAt(FIX[3], FIX[4], FIX[5]); fovH = FIX[6] || 40; }
  const vf = 2 * Math.atan(Math.tan(fovH * Math.PI / 360) / camera.aspect) * 180 / Math.PI; if (Math.abs(camera.fov - vf) > 0.01) { camera.fov = vf; camera.updateProjectionMatrix(); }
  crowdU.psize.value = 1.15 * innerHeight * renderer.getPixelRatio() / (2 * Math.tan(camera.fov * Math.PI / 360));
  sun.target.position.set(cam.t.x, 0, cam.t.z); sun.position.copy(sunDir).multiplyScalar(160).add(sun.target.position);
  { const T0 = (D.c0 || 0) + tPlay; document.querySelector('#bug .clk').textContent = String(Math.floor(T0 / 60)).padStart(2, '0') + ':' + String(Math.floor(T0 % 60)).padStart(2, '0');
    if (!D._sc) { const gs = D.ev.filter(e => e.t === 'goal' && e.sc); D._sc = gs.length ? gs[0].sc.slice() : [0, 0]; if (gs.length) D._sc[gs[0].side] -= 1; } const sc = D._sc.slice(); for (const e of D.ev) if (e.t === 'goal' && e.sc && tPlay >= e.c + 0.4 && !REP) { sc[0] = e.sc[0]; sc[1] = e.sc[1]; } else if (e.t === 'goal' && e.sc && REP && REP.e === e) { sc[0] = e.sc[0]; sc[1] = e.sc[1]; }
    const el = document.querySelector('#bug .sc'); const tx = sc[0] + ':' + sc[1]; if (el.textContent !== tx) el.textContent = tx; } /* Spielstand und Spieluhr wie im Fernsehen */
  if (!NOREN) composer.render(dt);
}
// Treffmoment je Bewegung (Sekunden ab Start), aus den Clips abgeschätzt
const CONTACT = { 'mx:soccer-tackle': 0.6, 'mx:soccer-trip': 0.32, 'mx:throw-in': 1.52, 'mx:strike-foward-jog': 0.2, 'mx:soccer-pass': 0.24, 'mx:chip': 0.2, 'mx:receive': 0.3, 'mx:kneeing-soccerball': 0.3, 'mx:goalkeeper-diving-save': 1.0, 'mx:goalkeeper-diving-save-1': 1.0, 'mx:goalkeeper-body-block': 1.0, 'mx:goalkeeper-body-block-2': 0.95, 'mx:goalkeeper-catch-1': 0.75, 'mx:goalkeeper-catch-3': 0.75, 'mx:goalkeeper-catch': 0.45, 'mx:goalkeeper-scoop': 0.75, 'mx:goalkeeper-drop-kick': 1.7, 'mx:goalkeeper-pass': 1.22, 'mx:goalkeeper-overhand-throw': 1.42, 'mx:soccer-header': 0.85 }; /* aus den Clips gemessen: schnellster Fuß bzw. Hand relativ zur Hüfte */
const cOf = n => CONTACT[n] != null ? CONTACT[n] : CONTACT[String(n).replace(/-m$/, '')];
const ST0 = { 'mx:throw-in': 0.6 }; /* Einwurf beginnt aus der Halteposition über dem Kopf */
function schedule(P, name, contactT, minAt, cOv) { if (!P.act[name]) return; const C = cOv != null ? cOv : cOf(name) || 0.5; P.sched = { name, at: contactT - C + (ST0[name] || 0), ts: 1, off: 0 }; P.cT = contactT; P.cName = name;
  if (minAt != null && P.sched.at < minAt) { const av = Math.max(0.05, contactT - minAt); const ts = Math.min(1.8, C / av); P.sched.ts = ts; P.sched.off = Math.max(0, C - av * ts); P.sched.at = minAt; } } /* frühestens ab minAt – z. B. reagiert der Torwart erst, wenn der Ball gespielt ist: dann schneller und ohne lange Ausholbewegung */
function oneShot(P, name, ts, delay) { const A = P.act[name]; if (!A) return; if (P.one && P.one !== name && !/goalkeeper-(diving|body-block)/.test(P.one)) P.act[P.one].fadeOut(0.25); else if (P.one) P.act[P.one].stop(); A.reset(); A.setLoop(THREE.LoopOnce, 1); A.clampWhenFinished = true; A.timeScale = ts; A.play(); A.setEffectiveWeight(0); P.one = name; P.oneT = -delay; P.oneW = 0; P.oneMax = /goalkeeper-(scoop|catch)/.test(name) ? (cOf(name) || 0.5) + 0.75 : 99; }

// ---------- Nachbearbeitung wie bei einer TV-Kamera ----------
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
if (ULTRA) { const ao = new GTAOPass(scene, camera, innerWidth, innerHeight); ao.blendIntensity = 0.85; composer.addPass(ao); }
composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.1, 0.4, 2.2));
composer.addPass(new OutputPass());
// TV-Look: leichte S-Kurve, etwas Sättigung, dezente Vignette und feines Sensorrauschen
const GRADE = new ShaderPass({ uniforms: { tDiffuse: { value: null }, time: { value: 0 }, amt: { value: Q.get('look') === '0' ? 0 : 1 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time; uniform float amt; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec3 x = c.rgb; float l = dot(x, vec3(0.2126, 0.7152, 0.0722));
      vec3 g = mix(vec3(l), x, 1.06);
      vec2 d = vUv - 0.5; g *= 1.0 - dot(d, d) * 0.22; g += (h(vUv * 1000.0 + time) - 0.5) * 0.018;
      gl_FragColor = vec4(mix(x, g, amt), c.a); }` }); composer.addPass(GRADE);
composer.addPass(new SMAAPass(innerWidth * renderer.getPixelRatio(), innerHeight * renderer.getPixelRatio()));
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
document.querySelectorAll('[data-cam]').forEach(b => b.onclick = () => { camMode = b.dataset.cam; document.querySelectorAll('[data-cam]').forEach(x => x.classList.toggle('on', x === b)); });
window.KINO = { smp: (name, ts) => { cInfo(name); return ts.map(t => { PRB.mx.stopAllAction(); const a = PRB.mx.clipAction(clips[name]); a.reset(); a.play(); a.time = t; PRB.mx.update(0); PRB.o.updateMatrixWorld(true); return ['hand_l', 'hand_r', 'ball_l', 'ball_r', 'pelvis'].map(n => PRB.o.getObjectByName(n).getWorldPosition(new THREE.Vector3()).toArray().map(v => +v.toFixed(2))); }); }, fixCam: (a) => { FIX = a; }, t: () => tPlay, rs: () => R_SHOT && { shot: R_SHOT.shot, ic: R_SHOT.ic, end: R_SHOT.end, dbg: R_SHOT.dbg }, pl: () => players, ball: () => ball.position.clone(),  probe: () => players.filter(P => P.root.visible).map(P => { let pel; P.o.traverse(c => { if (c.isBone && c.name === 'pelvis') pel = c; }); const w = pel.getWorldPosition(new THREE.Vector3()); return [P.m.id, +P.root.position.x.toFixed(2), +P.root.position.z.toFixed(2), +(w.x - P.root.position.x).toFixed(2), +(w.z - P.root.position.z).toFixed(2), P.one || '']; }), manual: v => MANUAL = v, frame: (dt) => step(dt, performance.now()), cam: () => [camera.position.toArray().map(v => +v.toFixed(1)), cam.t.toArray().map(v => +v.toFixed(1)), ball.position.toArray().map(v => +v.toFixed(1))], setCam: c => camMode = c, seek: t => doSeek(t), dbg: () => { const P = players[3]; const bones = []; P.o.traverse(c => { if (c.isBone) bones.push(c.name); }); return { bones: bones.slice(0, 6), tracks: clips.jog ? clips.jog.tracks.slice(0, 6).map(t => t.name) : null, w: Object.fromEntries(Object.entries(P.act).map(([k, a]) => [k, +a.getEffectiveWeight().toFixed(2)])), nclips: Object.keys(clips) }; } };
init().catch(e => { info.textContent = 'Fehler: ' + e.message; console.error(e); });
