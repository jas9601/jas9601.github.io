// Krachkladde – Mikrofon: Summen → Melodie, Akkorde/Riffs einspielen, Sprachmemos, Diktat, Sprachbefehle
'use strict';
const MIC = (() => {
  let stream = null, src = null, an = null, anF = null;
  async function open() {
    const c = AU.ensure();
    if (stream && stream.active) return true;
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    src = c.createMediaStreamSource(stream);
    an = c.createAnalyser(); an.fftSize = 2048; src.connect(an);
    anF = c.createAnalyser(); anF.fftSize = 8192; anF.smoothingTimeConstant = 0; src.connect(anF);
    return true;
  }
  function close() { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; src = null; }
  const micErr = e => e && e.name === 'NotAllowedError' ? 'Ohne Mikrofon-Erlaubnis geht das nicht. Erlaube das Mikro in den App-Einstellungen.' : 'Mikrofon nicht erreichbar.';

  // ---------- Tonhöhe (Autokorrelation, McLeod-artig) ----------
  const TB = new Float32Array(2048);
  function pitch() {
    an.getFloatTimeDomainData(TB); const n = TB.length; let rms = 0; for (let i = 0; i < n; i++) rms += TB[i] * TB[i]; rms = Math.sqrt(rms / n);
    if (rms < 0.008) return { f: 0, c: 0, rms };
    const sr = AU.ctx.sampleRate; const minL = Math.floor(sr / 1000), maxL = Math.floor(sr / 60);
    let best = -1, bestL = 0; const nsdf = new Float32Array(maxL + 1);
    for (let L = minL; L <= maxL; L++) { let ac = 0, m = 0; for (let i = 0; i < n - L; i++) { ac += TB[i] * TB[i + L]; m += TB[i] * TB[i] + TB[i + L] * TB[i + L]; } nsdf[L] = m ? 2 * ac / m : 0; }
    // erstes deutliches Maximum nach erstem Nulldurchgang
    let L = minL; while (L < maxL && nsdf[L] > 0) L++;
    let peakMax = 0; for (let i = L; i <= maxL; i++) if (nsdf[i] > peakMax) peakMax = nsdf[i];
    const th = peakMax * 0.9;
    for (let i = L + 1; i < maxL; i++) { if (nsdf[i] >= th && nsdf[i] >= nsdf[i - 1] && nsdf[i] >= nsdf[i + 1]) { bestL = i; best = nsdf[i]; break; } }
    if (bestL <= 0) return { f: 0, c: 0, rms };
    const a = nsdf[bestL - 1], b = nsdf[bestL], c2 = nsdf[bestL + 1]; const shift = (a - c2) / (2 * (a - 2 * b + c2)) || 0;
    return { f: sr / (bestL + shift), c: best, rms };
  }
  const f2m = f => 69 + 12 * Math.log2(f / 440);

  // Rohdaten → Noten (16tel-Raster)
  function segment(frames, t0, bpm, { key = null, snap = true, minDur = 0.08 } = {}) {
    const sp = 60 / bpm / 4; const notes = []; let cur = null;
    const voiced = frames.map(f => ({ ...f, m: f.f > 0 && f.c > 0.82 && f.rms > 0.012 ? f2m(f.f) : null }));
    // Median-Glättung
    for (let i = 2; i < voiced.length - 2; i++) { const w = voiced.slice(i - 2, i + 3).map(x => x.m).filter(x => x != null); if (w.length >= 3 && voiced[i].m != null) voiced[i].ms = w.sort((a, b) => a - b)[Math.floor(w.length / 2)]; else voiced[i].ms = voiced[i].m; }
    const end = () => { if (cur && cur.t1 - cur.t0 >= minDur) { const ps = cur.ps.sort((a, b) => a - b); cur.m = ps[Math.floor(ps.length / 2)]; notes.push(cur); } cur = null; };
    for (const v of voiced) {
      const m = v.ms ?? v.m;
      if (m == null) { if (cur && v.t - cur.t1 > 0.06) end(); continue; }
      if (cur && Math.abs(m - cur.ps[cur.ps.length - 1]) < 0.7) { cur.ps.push(m); cur.t1 = v.t; }
      else { end(); cur = { t0: v.t, t1: v.t, ps: [m] }; }
    }
    end();
    const out = [];
    for (const n of notes) {
      let m = Math.round(n.m); if (snap && key) m = snapToScale(m, key);
      const t = Math.max(0, Math.round((n.t0 - t0) / sp)); const d = Math.max(1, Math.round((n.t1 - n.t0 + 0.05) / sp));
      if (out.length && out[out.length - 1].t === t) continue;
      if (out.length) { const p = out[out.length - 1]; if (p.t + p.d > t) p.d = Math.max(1, t - p.t); }
      out.push({ t, d, m });
    }
    return out;
  }

  // ---------- Aufnahme (Pitch-Frames + Audio-Datei) ----------
  let REC = null;
  async function startRec({ track = 'pitch', onLevel, onFrame } = {}) {
    await open();
    const chunks = []; let mr = null;
    try { mr = new MediaRecorder(stream); mr.ondataavailable = e => e.data.size && chunks.push(e.data); mr.start(); } catch (e) { mr = null; }
    const frames = []; const chroma = []; const FB = new Float32Array(anF.frequencyBinCount); const lat = (AU.ctx.outputLatency || AU.ctx.baseLatency || 0.01) + 0.015;
    const timer = setInterval(() => {
      const t = AU.ctx.currentTime;
      if (track === 'pitch' || track === 'both') { const p = pitch(); frames.push({ t: t - 0.023 - lat, ...p }); onLevel && onLevel(p.rms, p.f && p.c > 0.82 ? f2m(p.f) : null); onFrame && onFrame(p); }
      if (track === 'chroma' || track === 'both') { anF.getFloatFrequencyData(FB); chroma.push({ t: t - 0.09 - lat, c: chromaOf(FB), e: energy(FB) }); if (track === 'chroma') { an.getFloatTimeDomainData(TB); let r = 0; for (let i = 0; i < TB.length; i++) r += TB[i] * TB[i]; onLevel && onLevel(Math.sqrt(r / TB.length), null); } }
    }, 20);
    REC = { mr, chunks, frames, chroma, timer, t0: AU.ctx.currentTime, wall: Date.now() };
    return REC;
  }
  async function stopRec() {
    const R = REC; REC = null; if (!R) return null; clearInterval(R.timer);
    let blob = null;
    if (R.mr) { await new Promise(res => { R.mr.onstop = res; try { R.mr.stop(); } catch (e) { res(); } }); blob = new Blob(R.chunks, { type: R.mr.mimeType || 'audio/webm' }); }
    return { frames: R.frames, chroma: R.chroma, blob, dur: (Date.now() - R.wall) / 1000 };
  }
  const recording = () => !!REC;

  // ---------- Akkorderkennung ----------
  function chromaOf(F) {
    const sr = AU.ctx.sampleRate, hz = sr / anF.fftSize, c = new Float32Array(12);
    const lo = Math.floor(70 / hz), hi = Math.min(F.length - 1, Math.ceil(1500 / hz));
    const low = new Float32Array(12);
    for (let i = lo; i <= hi; i++) { const db = F[i]; if (db < -75) continue; const f = i * hz; const m = 69 + 12 * Math.log2(f / 440); const pc = ((Math.round(m) % 12) + 12) % 12; const w = Math.pow(10, db / 20); c[pc] += w * (f < 300 ? 1.3 : 1); if (f < 200) low[pc] += w; }
    c.low = low; return c;
  }
  function energy(F) { let s = 0; for (let i = 10; i < 300; i++) s += Math.pow(10, F[i] / 20); return s; }
  function bassPc(F) { return null; }
  function classify(c, preferPower) {
    const n = Math.hypot(...c) || 1; const v = [...c].map(x => x / n); let best = null;
    for (let r = 0; r < 12; r++) for (const q of ['', 'm', '5']) {
      const iv = q === '5' ? [0, 7] : q === 'm' ? [0, 3, 7] : [0, 4, 7]; let s = 0; iv.forEach(i => s += v[(r + i) % 12]); s /= Math.sqrt(iv.length);
      s -= 0.15 * v.reduce((a, x, i) => a + (iv.some(k => (r + k) % 12 === i) ? 0 : x), 0) / 9;
      if (q === '5') { const third = Math.max(v[(r + 3) % 12], v[(r + 4) % 12]); const base = (v[r] + v[(r + 7) % 12]) / 2; s = third < base * (preferPower ? 0.45 : 0.28) ? s * 1.02 + 0.03 : s * 0.8; }
      if (c.low) { const lm = Math.max(...c.low) || 1; s += 0.12 * c.low[r] / lm; }
      if (!best || s > best.s) best = { r, q, s };
    }
    return best;
  }
  function chordsFrom(chroma, t0, bpm, beats, { preferPower = false } = {}) {
    const sp = 60 / bpm; const nb = beats; const acc = Array.from({ length: nb }, () => ({ c: new Float32Array(12), l: new Float32Array(12), e: 0, n: 0 }));
    for (const fr of chroma) { const b = Math.floor((fr.t - t0) / sp); if (b < 0 || b >= nb) continue; for (let i = 0; i < 12; i++) { acc[b].c[i] += fr.c[i]; acc[b].l[i] += fr.c.low ? fr.c.low[i] : 0; } acc[b].e += fr.e; acc[b].n++; }
    const maxE = Math.max(...acc.map(a => a.n ? a.e / a.n : 0)) || 1;
    // pro halbem Takt auswerten
    const sumB = bs => { const c = new Float32Array(12); c.low = new Float32Array(12); let e = 0, n = 0; for (const b of bs) { if (!acc[b]) continue; for (let i = 0; i < 12; i++) { c[i] += acc[b].c[i]; c.low[i] += acc[b].l[i]; } e += acc[b].e; n += acc[b].n; } return n && e / n > maxE * 0.08 ? classify(c, preferPower) : null; };
    const halves = []; for (let h = 0; h < nb / 2; h++) halves.push(sumB([h * 2, h * 2 + 1]));
    const wholes = []; for (let b = 0; b < nb / 4; b++) wholes.push(sumB([b * 4, b * 4 + 1, b * 4 + 2, b * 4 + 3]));
    const flats = false; const name = x => x ? chordName(x.r, x.q, flats) : '';
    const bars = []; for (let b = 0; b < halves.length / 2; b++) { const a = halves[b * 2], c = halves[b * 2 + 1], wh = wholes[b]; const A = name(a), C = name(c); let v; if (!A && !C) v = ''; else if (A === C || !C) v = A; else if (!A) v = C; else if (wh && wh.s > 0.9 * Math.min(a.s, c.s)) v = name(wh); else v = A + ' ' + C; bars.push(v); }
    const all = bars.flatMap(b => b.split(' ')).filter(Boolean); const key = guessKey(all);
    if (key) { const fl = useFlats(key.root, key.minor); for (let i = 0; i < bars.length; i++) bars[i] = bars[i].split(' ').filter(Boolean).map(x => transposeChord(x, 0, fl)).join(' '); }
    return { bars, key };
  }

  // ---------- Riff → Tabs ----------
  function toTab(notes, tuning, bars) {
    const T = TUNINGS[tuning] || TUNINGS['Standard (E)']; const lines = T.map(() => []); const steps = bars * 16; let lastF = 0;
    const cols = Array.from({ length: steps }, () => Array(6).fill(null));
    for (const n of notes) { if (n.t >= steps) continue; let best = null; for (let s = 0; s < 6; s++) { const f = n.m - T[s]; if (f < 0 || f > 17) continue; const sc = Math.abs(f - lastF) + (f > 12 ? 3 : 0) + s * 0.2; if (!best || sc < best.sc) best = { s, f, sc }; } if (best) { cols[n.t][best.s] = best.f; lastF = best.f; } }
    const names = T.map(m => nn(m % 12, false).padEnd(2, ' ')).map((x, i) => i === 5 ? x.toLowerCase() : x);
    let out = '';
    for (let s = 5; s >= 0; s--) { let l = names[s] + '|'; for (let i = 0; i < steps; i++) { const f = cols[i][s]; l += f == null ? '-' : String(f); if (String(f).length === 2) { } if ((i + 1) % 16 === 0) l += '|'; } out += l + '\n'; }
    return out;
  }

  // ---------- Sprachmemos ----------
  async function saveMemo(blob, meta) {
    const id = uid(); await IDB.put('memo:' + id, blob);
    const memos = LS.get('memos', []); memos.unshift({ id, ts: Date.now(), dur: meta.dur || 0, name: meta.name || 'Memo', songId: meta.songId || null, kind: meta.kind || 'memo' }); LS.set('memos', memos);
    return id;
  }
  async function playMemo(id) { const b = await IDB.get('memo:' + id); if (!b) { toast('Aufnahme nicht gefunden'); return null; } const a = new Audio(URL.createObjectURL(b)); a.play(); return a; }
  async function delMemo(id) { await IDB.del('memo:' + id); LS.set('memos', LS.get('memos', []).filter(m => m.id !== id)); }

  // ---------- Diktat & Sprachbefehle ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  function dictate(target, lang = 'de-DE', onState) {
    if (!SR) { toast('Diktieren klappt in diesem Browser nicht.'); return null; }
    if (rec) { rec.stop(); rec = null; onState && onState(false); return null; }
    rec = new SR(); rec.lang = lang; rec.continuous = true; rec.interimResults = true;
    const start = target.selectionStart ?? target.value.length; let base = target.value; let pos = start; let committed = '';
    rec.onresult = e => {
      let fin = '', inter = '';
      for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) fin += r[0].transcript; else inter += r[0].transcript; }
      if (fin) { committed += (committed && !committed.endsWith('\n') ? ' ' : '') + fin.trim().replace(/\s*(neue zeile|new line)\s*/gi, '\n'); }
      const ins = committed + (inter ? ' ' + inter : '');
      target.value = base.slice(0, pos) + (pos > 0 && !/\s$/.test(base.slice(0, pos)) && ins ? ' ' : '') + ins + base.slice(pos);
      target.dispatchEvent(new Event('input', { bubbles: true }));
    };
    rec.onend = () => { rec = null; onState && onState(false); };
    rec.onerror = e => { toast(e.error === 'not-allowed' ? 'Mikro für Diktat nicht erlaubt.' : 'Diktat unterbrochen.'); };
    rec.start(); onState && onState(true);
    return rec;
  }
  function listenOnce(lang = 'de-DE') {
    return new Promise((res, rej) => {
      if (!SR) { rej(new Error('Spracherkennung gibt es in diesem Browser nicht.')); return; }
      const r = new SR(); r.lang = lang; r.interimResults = false; r.maxAlternatives = 3;
      r.onresult = e => res([...e.results[0]].map(a => a.transcript)); r.onerror = e => rej(new Error(e.error)); r.onend = () => res([]); r.start();
    });
  }
  return { open, close, micErr, startRec, stopRec, recording, segment, chordsFrom, toTab, saveMemo, playMemo, delMemo, dictate, listenOnce, f2m, hasSR: !!SR, pitchNow: () => an ? pitch() : null };
})();
