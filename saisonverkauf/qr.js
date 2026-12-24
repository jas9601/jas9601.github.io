'use strict';
/* ===== QR-Abgleich zwischen Haupthandy und Markthilfe – komplett offline =====
   Daten → JSON → komprimiert → in Stücke geteilt → mehrere QR-Codes, die sich automatisch abwechseln.
   Der Scanner sammelt alle Teile, setzt sie zusammen und meldet erst dann „fertig“. */
const QR_CHUNK = 380;           // Bytes pro QR-Code (gut scannbar vom Handybildschirm)
const QR_BASE = window.QR_LIB_BASE || 'lib/';
const QR_V = 15;
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Laden fehlgeschlagen: ' + src)); document.head.appendChild(s); }); }
async function qrLibs(which) {
  if (which === 'gen' && typeof qrcode === 'undefined') await loadScript(QR_BASE + 'qrcode.js?v=' + QR_V);
  if (which === 'scan' && typeof jsQR === 'undefined') await loadScript(QR_BASE + 'jsQR.js?v=' + QR_V);
}
async function qrPack(obj) {
  const raw = new TextEncoder().encode(JSON.stringify(obj));
  if (typeof CompressionStream !== 'undefined') {
    try { const st = new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw')); const b = new Uint8Array(await new Response(st).arrayBuffer()); if (b.length < raw.length) return { flags: 1, bytes: b }; } catch (e) { }
  }
  return { flags: 0, bytes: raw };
}
async function qrUnpack(flags, bytes) {
  let b = bytes;
  if (flags & 1) { const st = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')); b = new Uint8Array(await new Response(st).arrayBuffer()); }
  return JSON.parse(new TextDecoder().decode(b));
}
async function qrFrames(obj) {
  const { flags, bytes } = await qrPack(obj); const id = Math.floor(Math.random() * 65536);
  const total = Math.max(1, Math.ceil(bytes.length / QR_CHUNK)); if (total > 250) throw new Error('zu groß');
  const out = [];
  for (let i = 0; i < total; i++) {
    const head = [77, 72, 1, id >> 8, id & 255, i, total, flags]; const part = bytes.subarray(i * QR_CHUNK, (i + 1) * QR_CHUNK);
    let s = ''; for (const x of head) s += String.fromCharCode(x); for (const x of part) s += String.fromCharCode(x);
    out.push(s);
  }
  return out;
}
function qrDraw(canvas, str, cssPx) {
  const q = qrcode(0, 'M'); q.addData(str, 'Byte'); q.make();
  const n = q.getModuleCount(), quiet = 4, dpr = Math.max(1, window.devicePixelRatio || 1);
  const cell = Math.max(1, Math.floor(cssPx * dpr / (n + quiet * 2))); const size = cell * (n + quiet * 2);
  canvas.width = canvas.height = size; canvas.style.width = canvas.style.height = (size / dpr) + 'px';
  const g = canvas.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, size, size); g.fillStyle = '#000';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
}

/* ---------- QR-Codes anzeigen ---------- */
async function showQrSheet(title, hint, obj) {
  let frames;
  try { await qrLibs('gen'); frames = await qrFrames(obj); } catch (e) { toast('QR-Code konnte nicht erstellt werden.'); return; }
  const st = { i: 0, paused: false };
  openSheet(() => ({
    html: `<h2>${esc(title)}</h2><p class="mute small">${hint}</p>
      <div style="background:#fff;border-radius:14px;padding:6px;display:flex;justify-content:center"><canvas id="qrc" aria-label="QR-Code"></canvas></div>
      ${frames.length > 1 ? `<p style="text-align:center;margin:8px 0 2px"><b id="qrn">Teil 1 von ${frames.length}</b></p><p class="mute small" style="text-align:center;margin:0">Die Codes wechseln automatisch. Einfach draufhalten, bis alle Teile erkannt sind.</p>
      <div class="btns" style="justify-content:center;margin-top:8px"><button class="btn sm" id="qp">‹</button><button class="btn sm" id="qs">Pause</button><button class="btn sm" id="qnx">›</button></div>` : ''}
      <button class="btn g wide" data-act="close" style="margin-top:6px">Fertig</button>`,
    mount: p => {
      const cv = p.querySelector('#qrc'); const px = Math.min(window.innerWidth - 56, 380);
      const show = () => { qrDraw(cv, frames[st.i], px); const n = p.querySelector('#qrn'); if (n) n.textContent = `Teil ${st.i + 1} von ${frames.length}`; };
      show();
      if (frames.length > 1) {
        const tick = setInterval(() => { if (!cv.isConnected) { clearInterval(tick); return; } if (!st.paused) { st.i = (st.i + 1) % frames.length; show(); } }, 900);
        p.querySelector('#qp').onclick = () => { st.i = (st.i - 1 + frames.length) % frames.length; show(); };
        p.querySelector('#qnx').onclick = () => { st.i = (st.i + 1) % frames.length; show(); };
        p.querySelector('#qs').onclick = e => { st.paused = !st.paused; e.target.textContent = st.paused ? 'Weiter' : 'Pause'; };
      }
    },
  }), { full: frames.length > 1 });
}

/* ---------- QR-Codes scannen ---------- */
function qrCollector(onDone, onProgress) {
  const st = { id: null, total: 0, parts: new Map(), done: false };
  return async bytes => {
    if (st.done || !bytes || bytes.length < 8 || bytes[0] !== 77 || bytes[1] !== 72 || bytes[2] !== 1) return false;
    const id = (bytes[3] << 8) | bytes[4], idx = bytes[5], total = bytes[6], flags = bytes[7];
    if (id !== st.id) { st.id = id; st.total = total; st.parts = new Map(); }
    if (!st.parts.has(idx)) { st.parts.set(idx, bytes.slice(8)); onProgress(st.parts.size, total, [...st.parts.keys()]); }
    if (st.parts.size < total) return false;
    st.done = true;
    const len = [...st.parts.values()].reduce((a, b) => a + b.length, 0); const all = new Uint8Array(len); let o = 0;
    for (let i = 0; i < total; i++) { const b = st.parts.get(i); all.set(b, o); o += b.length; }
    try { onDone(await qrUnpack(flags, all)); } catch (e) { st.done = false; st.id = null; toast('Der Code war unvollständig. Bitte nochmal scannen.'); }
    return true;
  };
}
async function scanQr(title, hint, onData) {
  try { await qrLibs('scan'); } catch (e) { toast('Der Scanner konnte nicht geladen werden.'); return; }
  let stream = null, timer = null;
  const stop = () => { clearInterval(timer); if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; };
  openSheet(() => ({
    html: `<h2>${esc(title)}</h2><p class="mute small">${hint}</p>
      <div style="position:relative;background:#000;border-radius:14px;overflow:hidden;aspect-ratio:1/1;display:flex;align-items:center;justify-content:center"><video id="qv" playsinline muted style="width:100%;height:100%;object-fit:cover"></video><div style="position:absolute;inset:14%;border:3px solid #ffffffaa;border-radius:12px;pointer-events:none"></div></div>
      <p id="qst" style="text-align:center;font-weight:700;margin:10px 0 4px">Kamera startet …</p><div id="qdots" style="display:flex;gap:4px;justify-content:center;flex-wrap:wrap"></div>
      <label class="btn sm wide" style="margin-top:10px">Foto aufnehmen statt Kamera<input type="file" id="qf" accept="image/*" capture="environment" hidden></label>
      <button class="btn g wide" data-act="close" style="margin-top:6px">Abbrechen</button>`,
    mount: p => {
      const v = p.querySelector('#qv'), stEl = p.querySelector('#qst'), dots = p.querySelector('#qdots');
      const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true });
      const feed = qrCollector(obj => { stop(); stEl.textContent = 'Erkannt ✓'; closeSheet(); onData(obj); },
        (n, t, have) => { stEl.textContent = t > 1 ? `Teil ${n} von ${t} erkannt …` : 'Erkannt …'; dots.innerHTML = t > 1 ? Array.from({ length: t }, (_, i) => `<span style="width:14px;height:14px;border-radius:50%;background:${have.includes(i) ? 'var(--pri)' : 'var(--line)'}"></span>`).join('') : ''; if (navigator.vibrate) navigator.vibrate(30); });
      const decode = (src, w, h, both) => {
        const s = Math.min(1, 900 / Math.max(w, h)); cv.width = Math.round(w * s); cv.height = Math.round(h * s);
        g.drawImage(src, 0, 0, cv.width, cv.height); const d = g.getImageData(0, 0, cv.width, cv.height);
        const r = jsQR(d.data, cv.width, cv.height, { inversionAttempts: both ? 'attemptBoth' : 'dontInvert' });
        return r && r.binaryData ? new Uint8Array(r.binaryData) : null;
      };
      p.querySelector('#qf').onchange = e => {
        const f = e.target.files[0]; if (!f) return; const img = new Image();
        img.onload = () => { const b = decode(img, img.naturalWidth, img.naturalHeight, true); URL.revokeObjectURL(img.src); if (!b) stEl.textContent = 'Kein Code erkannt. Nochmal näher und gerade fotografieren.'; else feed(b); e.target.value = ''; };
        img.src = URL.createObjectURL(f);
      };
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { stEl.textContent = 'Keine Kamera verfügbar. Nimm „Foto aufnehmen“.'; return; }
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }).then(s => {
        stream = s; v.srcObject = s; v.play().catch(() => { }); stEl.textContent = 'QR-Code ins Bild halten …';
        timer = setInterval(() => {
          if (!v.isConnected) { stop(); return; }
          if (v.readyState < 2 || !v.videoWidth) return;
          try { const b = decode(v, v.videoWidth, v.videoHeight, false); if (b) feed(b); } catch (e) { }
        }, 140);
      }).catch(() => { stEl.textContent = 'Kamera nicht erlaubt oder nicht verfügbar. Nimm „Foto aufnehmen“.'; });
    },
  }));
}
