// Krachkladde – Klang: Samples, Gitarren-/Bass-/Drum-Engine, Pattern, Abspielen, Rendern
'use strict';
const AU = (() => {
  const RANGE = { gc: [35, 76], go: [35, 76], gd: [35, 76], gm: [35, 69], bp: [23, 60] };
  const DRUMS = { kick: 6, rim: 5, snare: 6, hhc: 6, hho: 2, hhp: 1, crash: 3, ride: 3, bell: 1, htom: 3, ltom: 3 };
  // Alle Klänge kommen aus dem unverzerrten Gitarrensignal (wie ein DI-Kabel) und laufen durch einen eigenen Verstärker
  const TONES = {
    clean: { n: 'Clean', set: 'gc', pm: 'gm', hp: 70, pre: 1, low: 1, scoop: 0, pres: 1.5, lp: 9000, lvl: 3.0, rel: 0.25, pan: 0.45 },
    crunch: { n: 'Crunch', set: 'gc', pm: 'gm', hp: 110, pre: 5, low: 3, scoop: -2, pres: 3, lp: 5800, lvl: 0.42, rel: 0.12, pan: 0.7 },
    dist: { n: 'Verzerrt', set: 'gc', pm: 'gm', hp: 160, pre: 14, low: 5, scoop: -4, pres: 3.5, lp: 5000, lvl: 0.33, rel: 0.09, pan: 0.78 },
    high: { n: 'High Gain', set: 'gc', pm: 'gm', hp: 200, pre: 30, low: 6, scoop: -6, pres: 4, lp: 4600, lvl: 0.31, rel: 0.07, pan: 0.82 }
  };
  const BUF = {}; const LOADING = {};
  let ctx = null, E = null;

  // ---------- Samples laden ----------
  function onset(b) { const d = b.getChannelData(0); let pk = 0; for (let i = 0; i < Math.min(d.length, 22050); i++) pk = Math.max(pk, Math.abs(d[i])); const th = pk * 0.04; for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > th) return Math.max(0, i / b.sampleRate - 0.002); return 0; }
  async function loadFile(key, url) {
    if (BUF[key]) return BUF[key];
    const r = await fetch(url); if (!r.ok) throw new Error('Sound fehlt: ' + url);
    const ab = await r.arrayBuffer(); const c = ctx || ensure();
    const b = await new Promise((res, rej) => c.decodeAudioData(ab, res, rej));
    return BUF[key] = { b, off: onset(b) };
  }
  async function pool(jobs, n, prog) { let i = 0, done = 0; const run = async () => { while (i < jobs.length) { const j = jobs[i++]; try { await j(); } catch (e) { console.warn(e); } done++; prog && prog(done / jobs.length); } }; await Promise.all(Array(n).fill(0).map(run)); }
  function loadSet(set, prog) {
    return LOADING[set] || (LOADING[set] = (async () => {
      const [a, b] = RANGE[set]; const jobs = []; for (let m = a; m <= b; m++) jobs.push(() => loadFile(set + m, `snd/${set}/${m}.mp3`));
      await pool(jobs, 6, prog);
    })());
  }
  function loadDrums(prog) {
    return LOADING.drums || (LOADING.drums = (async () => {
      const jobs = []; for (const [k, n] of Object.entries(DRUMS)) for (let i = 1; i <= n; i++) jobs.push(() => loadFile(k + i, `snd/drums/${k}${i}.mp3`));
      await pool(jobs, 6, prog);
    })());
  }
  async function loadFor(song, prog) {
    const sets = new Set(['bp']); (song.parts || []).forEach(p => { const t = TONES[(p.gtr && p.gtr.tone) || 'dist']; sets.add(t.set); sets.add(t.pm); });
    if (song.melInst === 'gtr') sets.add('gc');
    const L = [...sets].map(s => loadSet(s)); L.push(loadDrums());
    let n = 0; L.forEach(p => p.then(() => { n++; prog && prog(n / L.length); }));
    await Promise.all(L);
  }

  // ---------- Graph ----------
  function curve(k) { const n = 2048, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * 2 / n - 1; c[i] = k ? (1 + k) * x / (1 + k * Math.abs(x)) : x; } return c; }
  function ampCurve() { const n = 2048, k = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * 2 / n - 1; k[i] = (Math.tanh(x * 2.2 + 0.15) - Math.tanh(0.15)) / Math.tanh(2.2); } return k; }
  function irBuf(c, sec, decay) { const len = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay); } return b; }
  function makeEngine(c, raw = false) {
    const g = {};
    const master = c.createGain(); master.gain.value = 0.8;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 2; comp.knee.value = 10; comp.attack.value = 0.02; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -1.5; lim.ratio.value = 12; lim.attack.value = 0.002; lim.release.value = 0.08;
    const clip = c.createWaveShaper(); clip.curve = (() => { const n = 4096, k = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i * 2 / n - 1) * 1.5; k[i] = Math.tanh(x) / Math.tanh(1.5) * 0.98; } return k; })();
    comp.connect(lim); lim.connect(clip); clip.connect(c.destination);
    if (raw) master.connect(c.destination); else master.connect(comp);
    g.mix = comp;
    const rev = c.createConvolver(); rev.buffer = irBuf(c, 0.8, 3); const revG = c.createGain(); revG.gain.value = 0.22; rev.connect(revG); revG.connect(master);
    g.vol = {};
    const bus = (name, v) => { const x = c.createGain(); x.gain.value = v; x.connect(master); g.vol[name] = x; return x; };
    const gtrBus = bus('gtr', 0.85), bassBus = bus('bass', 0.6), drumBus0 = bus('drums', 0.62), melBus = bus('mel', 0.6), clickBus = bus('click', 0.5);
    const dComp = c.createDynamicsCompressor(); dComp.threshold.value = -14; dComp.ratio.value = 2; dComp.attack.value = 0.005; dComp.release.value = 0.12;
    dComp.connect(drumBus0); const dSend = c.createGain(); dSend.gain.value = 0.35; dComp.connect(dSend); dSend.connect(rev);
    g.drum = dComp;
    // Gitarren-Verstärker: werden erst gebaut, wenn ein Klang gebraucht wird (spart Rechenleistung am Handy)
    const amps = {};
    g.amp = tk => {
      if (amps[tk]) return amps[tk]; const T = TONES[tk] || TONES.dist; const A = {};
      for (const side of [-1, 1]) {
        const inp = c.createGain(); let node = inp;
        const chain = (n) => { node.connect(n); node = n; return n; };
        const hp = chain(c.createBiquadFilter()); hp.type = 'highpass'; hp.frequency.value = T.hp; hp.Q.value = 0.7;
        if (T.pre > 1.5) {
          const pre = chain(c.createGain()); pre.gain.value = T.pre;
          const sh = chain(c.createWaveShaper()); sh.curve = ampCurve(); sh.oversample = '2x';
          const post = chain(c.createGain()); post.gain.value = 0.9;
          const tame = chain(c.createBiquadFilter()); tame.type = 'lowpass'; tame.frequency.value = 7500; tame.Q.value = 0.5;
        }
        const lo = chain(c.createBiquadFilter()); lo.type = 'lowshelf'; lo.frequency.value = 120; lo.gain.value = T.low;
        const sc = chain(c.createBiquadFilter()); sc.type = 'peaking'; sc.frequency.value = 700; sc.gain.value = T.scoop; sc.Q.value = 0.9;
        const pr = chain(c.createBiquadFilter()); pr.type = 'peaking'; pr.frequency.value = 2800; pr.gain.value = T.pres; pr.Q.value = 1.1;
        const lp = chain(c.createBiquadFilter()); lp.type = 'lowpass'; lp.frequency.value = T.lp; lp.Q.value = 1.0;
        const out = chain(c.createGain()); out.gain.value = T.lvl;
        const pan = chain(c.createStereoPanner()); pan.pan.value = side * T.pan; pan.connect(gtrBus);
        const s2 = c.createGain(); s2.gain.value = tk === 'clean' ? 0.25 : 0.06; out.connect(s2); s2.connect(rev);
        A[side] = { n: inp, p: inp, ring: [] };
      }
      return amps[tk] = A;
    };
    // Bass
    const bhp = c.createBiquadFilter(); bhp.type = 'highpass'; bhp.frequency.value = 32;
    const bpk = c.createBiquadFilter(); bpk.type = 'peaking'; bpk.frequency.value = 90; bpk.gain.value = 3;
    const bmid = c.createBiquadFilter(); bmid.type = 'peaking'; bmid.frequency.value = 800; bmid.gain.value = 2; bmid.Q.value = 1;
    const blp = c.createBiquadFilter(); blp.type = 'lowpass'; blp.frequency.value = 4200;
    const bcomp = c.createDynamicsCompressor(); bcomp.threshold.value = -20; bcomp.ratio.value = 4; bcomp.attack.value = 0.005;
    const bsh = c.createWaveShaper(); bsh.curve = curve(0);
    g.bass = c.createGain(); g.bass.connect(bhp); bhp.connect(bsh); bsh.connect(bpk); bpk.connect(bmid); bmid.connect(blp); blp.connect(bcomp); bcomp.connect(bassBus);
    // Melodie
    const mlp = c.createBiquadFilter(); mlp.type = 'lowpass'; mlp.frequency.value = 2400;
    g.mel = c.createGain(); g.mel.connect(mlp); mlp.connect(melBus); const ms = c.createGain(); ms.gain.value = 0.3; mlp.connect(ms); ms.connect(rev);
    g.click = clickBus;
    return { c, g, openHH: [], rr: {}, live: c instanceof AudioContext ? [] : null };
  }
  function ensure() {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' }); E = makeEngine(ctx); applyVol(); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const VOL = Object.assign({ gtr: 0.85, bass: 0.6, drums: 0.62, mel: 0.6, click: 0.5 }, (typeof LS !== 'undefined' && LS.get('vol', {})) || {});
  function applyVol(en = E) { if (!en) return; for (const k in VOL) if (en.g.vol[k]) en.g.vol[k].gain.value = VOL[k]; }
  function setVol(k, v) { VOL[k] = v; applyVol(); LS.set('vol', VOL); }

  // ---------- Töne ----------
  function sample(set, m) {
    const [a, b] = RANGE[set]; let sm = clamp(m, a, b); let x = BUF[set + sm];
    if (!x) { for (let d = 1; d < 6 && !x; d++) x = BUF[set + (sm + d)] || BUF[set + (sm - d)], sm = BUF[set + (sm + d)] ? sm + d : sm - d; }
    return x ? { x, sm } : null;
  }
  function playBuf(en, x, rate, dest, t, dur, vel, rel, detune = 0) {
    const c = en.c; const src = c.createBufferSource(); src.buffer = x.b; src.playbackRate.value = rate; if (detune) src.detune.value = detune;
    const gn = c.createGain(); gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(vel, t + 0.004);
    const end = t + Math.max(0.03, dur); gn.gain.setValueAtTime(vel, end); gn.gain.setTargetAtTime(0, end, rel / 3);
    src.connect(gn); gn.connect(dest); src.start(t, x.off); src.stop(end + rel + 0.1);
    if (en.live) { en.live.push({ src, gn, end: end + rel + 0.1 }); if (en.live.length > 300) { const now = c.currentTime; en.live = en.live.filter(v => v.end > now); } }
    return gn;
  }
  function note(en, set, m, t, dur, vel, dest, rel = 0.1, detune = 0) {
    const s = sample(set, m); if (!s) return null;
    return playBuf(en, s.x, Math.pow(2, (m - s.sm) / 12), dest, t, dur, vel, rel, detune);
  }
  // Akkord anschlagen (beide Seiten leicht versetzt = gedoppelte Gitarre)
  function strum(en, notes, t, dur, { dir = 'D', vel = 0.8, tone = 'dist', pm = false, top = 0 }) {
    const T = TONES[tone] || TONES.dist; const ns = notes.filter(n => n != null).sort((a, b) => a - b);
    let list = dir === 'U' ? ns.slice().reverse() : ns; if (dir === 'U' && list.length > 4) list = list.slice(0, 4);
    if (top) list = list.slice(0, top);
    const set = pm ? T.pm : T.set; const spread = pm ? 0.003 : dir === 'U' ? 0.008 : (tone === 'clean' ? 0.015 : 0.009);
    const rel = pm ? 0.05 : T.rel; const d = pm ? Math.min(dur, 0.2) : dur;
    const A = en.g.amp(tone); const choke = list.length > 1 || pm;
    for (const side of [-1, 1]) {
      const ch = A[side];
      const tt = t + (side === 1 ? 0.011 : 0) + (Math.random() - 0.5) * 0.003;
      if (choke) { ch.ring.forEach(gn => { try { gn.gain.cancelScheduledValues(tt); gn.gain.setTargetAtTime(0, tt, 0.006); } catch (e) { } }); ch.ring = []; }
      list.forEach((m, i) => { const gn = note(en, set, m, tt + i * spread, d - i * spread, vel * (1 - i * 0.05) * (pm ? 1.2 : 1) / Math.sqrt(list.length), ch.n, rel); if (gn && choke) ch.ring.push(gn); });
    }
  }
  function bassNote(en, m, t, dur, vel = 0.9) { note(en, 'bp', m, t + 0.003, dur, vel * 1.1, en.g.bass, 0.06); }
  function drum(en, name, t, vel = 0.8) {
    let base = name, rate = 1;
    if (name === 'mtom') { base = 'htom'; rate = 0.86; } if (name === 'ftom') { base = 'ltom'; rate = 0.84; }
    const n = DRUMS[base]; if (!n) return;
    // Velocity-Schicht + Zufall (Round Robin)
    let idx = clamp(Math.round(vel * (n - 1) + (Math.random() - 0.5) * 1.2), 0, n - 1);
    const x = BUF[base + (idx + 1)]; if (!x) return;
    if (base === 'hhc' || base === 'hhp') { en.openHH.forEach(o => { try { o.gain.cancelScheduledValues(t); o.gain.setTargetAtTime(0, t, 0.02); } catch (e) { } }); en.openHH = []; }
    const tt = t + (Math.random() - 0.5) * 0.004;
    const DL = { kick: 1.9, rim: 1.25, snare: 1.4, hhc: 0.75, hho: 0.7, hhp: 0.8, crash: 0.75, ride: 0.8, bell: 0.7, htom: 1.1, ltom: 1.1 };
    const gn = playBuf(en, x, rate, en.g.drum, tt, x.b.duration, (0.3 + vel * 0.4) * (DL[base] || 1), 0.05);
    if (base === 'hho') en.openHH.push(gn);
  }
  function blip(en, t, acc) { const c = en.c, o = c.createOscillator(), gn = c.createGain(); o.frequency.value = acc ? 1650 : 1100; gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(acc ? 0.6 : 0.35, t + 0.002); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.06); o.connect(gn); gn.connect(en.g.click); o.start(t); o.stop(t + 0.08); }
  function voice(en, m, t, dur, vel = 0.5) { // „Stimme“: Platzhalter für Gesang
    const c = en.c, f = 440 * Math.pow(2, (m - 69) / 12);
    const o1 = c.createOscillator(), o2 = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), gn = c.createGain(), bp = c.createBiquadFilter();
    o1.type = 'sawtooth'; o2.type = 'triangle'; o1.frequency.value = f; o2.frequency.value = f; o2.detune.value = 6;
    lfo.frequency.value = 5.3; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.012, t + Math.min(0.5, dur)); lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
    bp.type = 'peaking'; bp.frequency.value = 900; bp.gain.value = 6; bp.Q.value = 1.2;
    const a = Math.min(0.04, dur / 3); gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(vel * 0.35, t + a); gn.gain.setValueAtTime(vel * 0.3, t + dur - 0.02); gn.gain.linearRampToValueAtTime(0, t + dur + 0.08);
    o1.connect(bp); o2.connect(bp); bp.connect(gn); gn.connect(en.g.mel);
    [o1, o2, lfo].forEach(o => { o.start(t); o.stop(t + dur + 0.12); });
  }
  function melNote(en, song, m, t, dur, vel) { if (song && song.melInst === 'gtr') note(en, 'gc', m, t, dur, vel, en.g.mel, 0.2); else voice(en, m, t, dur, vel); }

  // ---------- Drum-Pattern (16 Schritte pro Takt) ----------
  // k Kick · s Snare (X=Rimshot, x=normal, g=Ghost) · h HiHat zu · o HiHat auf · p HiHat Pedal · c Crash · r Ride (b=Glocke) · t1/t2/t3 Toms
  const DP = {
    ramones: { n: 'Ramones-Beat (Achtel-Becken)', g: 'punk', bpm: 175, k: 'x.......x.......', s: '....X.......X...', h: 'X.X.X.X.X.X.X.X.' },
    spector: { n: 'Spector-Beat (bum, ba-bum, KRACH)', g: 'ballade', bpm: 130, k: 'x.....x.x.......', s: '............X...', h: 'x.x.x.x.x.x.x.x.' },
    punk1: { n: 'Punk-Beat', g: 'punk', bpm: 170, k: 'x.......x.x.....', s: '....X.......X...', h: 'X.x.X.x.X.x.X.x.' },
    punk2: { n: 'Polka / Oi-Beat', g: 'punk', bpm: 180, k: 'x...x...x...x...', s: '..X...X...X...X.', h: 'x.x.x.x.x.x.x.x.' },
    dbeat: { n: 'D-Beat', g: 'punk', bpm: 175, k: 'x.....x.x.......', s: '....X.......X...', r: 'x.x.x.x.x.x.x.x.' },
    punkhalf: { n: 'Halftime', g: 'punk', bpm: 170, k: 'x.....x...x.....', s: '........X.......', h: 'x.x.x.x.x.x.x.x.' },
    punktom: { n: 'Stand-Tom-Treiber', g: 'punk', bpm: 165, k: 'x.......x.......', s: '....X.......X...', t3: 'x.x.x.x.x.x.x.x.' },
    skate: { n: 'Skate-Beat (Ride)', g: 'poppunk', bpm: 200, k: 'x...x...x...x...', s: '..X...X...X...X.', r: 'x.x.x.x.x.x.x.x.' },
    poppunk: { n: 'Pop-Punk Strophe', g: 'poppunk', bpm: 175, k: 'x.....x.x.x.....', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
    poppunkc: { n: 'Pop-Punk Refrain (Crash)', g: 'poppunk', bpm: 175, k: 'x.....x.x.x.....', s: '....X.......X...', c: 'x...x...x...x...' },
    rock1: { n: 'Standard-Rock', g: 'rock', bpm: 120, k: 'x.......x.x.....', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
    rock2: { n: 'Four on the Floor', g: 'rock', bpm: 125, k: 'x...x...x...x...', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
    rock3: { n: 'Hymne mit Toms', g: 'rock', bpm: 110, k: 'x.......x.......', s: '....X.......X...', t3: 'x.x.x.x.x.x.x.x.', c: 'x...............' },
    rock16: { n: '16tel-HiHat', g: 'rock', bpm: 105, k: 'x.....x...x.....', s: '....X.......X...', h: 'Xxxxxxxxxxxxxxxx' },
    rockride: { n: 'Ride-Groove', g: 'rock', bpm: 130, k: 'x.......x.x.....', s: '....X.......X...', r: 'x.x.b.x.x.x.b.x.' },
    grunge: { n: 'Grunge-Groove', g: 'grunge', bpm: 115, k: 'x.....x...x.....', s: '....X..g....X...', h: 'x.x.x.x.x.x.x.x.', o: '..............o.' },
    nu1: { n: 'Nu-Metal-Groove', g: 'numetal', bpm: 100, k: 'x.x...x..x.x....', s: '....X.......X...', h: 'x.x.x.x.x.x.x.x.' },
    nu2: { n: 'Bounce (Hip-Hop)', g: 'numetal', bpm: 95, k: 'x......x..x.....', s: '....X..g.g..X...', h: 'x.x.x.x.x.x.x.xx' },
    nu3: { n: 'Halftime-Breakdown', g: 'numetal', bpm: 100, k: 'x..x..x...x..x..', s: '........X.......', c: 'x...x...x...x...' },
    nu4: { n: 'Stampfer (Doublebass)', g: 'numetal', bpm: 100, k: 'xxxxxxxxxxxxxxxx', s: '....X.......X...', r: 'b...b...b...b...' },
    bal1: { n: 'Ballade', g: 'ballade', bpm: 72, k: 'x......x..x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
    bal2: { n: 'Ballade (Ride)', g: 'ballade', bpm: 76, k: 'x.......x.x.....', s: '....X.......X...', r: 'x.x.x.x.x.x.x.x.' },
    bal3: { n: 'Nur Becken & Kick', g: 'ballade', bpm: 70, k: 'x.......x.......', r: 'x...x...x...x...' },
    none: { n: 'Keine Drums', g: '', bpm: 120 }
  };
  const ROWS = ['c', 'r', 'o', 'h', 'p', 's', 't1', 't2', 't3', 'k'];
  const ROWN = { k: 'Kick', s: 'Snare', h: 'HiHat zu', o: 'HiHat auf', p: 'HiHat Pedal', c: 'Crash', r: 'Ride', t1: 'Tom hoch', t2: 'Tom mitte', t3: 'Stand-Tom' };
  function drumPattern(id) { if (id && id.startsWith('u:')) { const u = (LS.get('beats', []) || []).find(b => b.id === id.slice(2)); if (u) return u; } return DP[id] || DP.punk1; }
  // Fills (letzter Takt eines Abschnitts)
  // Fills: immer als ganzer Takt notiert; „at“ bestimmt, ab welchem Schritt sie einsetzen (0 = ganzer Takt, 8 = ab Schlag 3, 12 = nur Schlag 4)
  const FILLS = {
    tom: { n: 'Tom-Abgang', s: 'XxXx............', t1: '....XxXx........', t2: '........XxXx....', t3: '............XxXX', k: 'x...x...x...x...' },
    snare16: { n: 'Snare-Wirbel', s: 'xxxxxxxxXxXxXXXX' },
    snare8: { n: 'Snare-Achtel (Punk)', s: 'x.x.x.x.X.X.XXXX' },
    unison: { n: 'Unisono-Hits', k: 'x.x.x.x.x.x.x.x.', s: 'X.X.X.X.X.X.X.X.', c: '........x...x.x.' },
    tomsnare: { n: 'Snare & Toms im Wechsel', s: 'X.X.X.X.X.X.X.X.', t1: '.x...x......x...', t3: '...x...x.x...xx.' },
    nu: { n: 'Nu-Metal-Kick-Fill', k: 'x.xx..x.x.xx..x.', s: '..X..X..X..X.X.X' },
    kickroll: { n: 'Doublebass-Wirbel', k: 'xxxxxxxxxxxxxxxx', s: '....X.......X.XX' },
    crashes: { n: 'Crash-Akzente', k: 'x..x..x...x..x..', s: 'X..X..X...X..X..', c: 'x..x..x...x..x..' },
    ballade: { n: 'Sanfter Fill', s: '........g.g.x.xX', t1: '..........x.x...', t3: '..............xx' },
    stop: { n: 'Stopp-Fill', k: 'x...............', c: 'x...............', mute: 1, hide: 1 }
  };
  const FILL_FOR = { punk: ['snare8', 'snare16', 'unison', 'tom'], poppunk: ['snare8', 'tom', 'snare16'], rock: ['tom', 'snare16', 'unison'], grunge: ['tom', 'unison'], numetal: ['nu', 'unison', 'tom'], ballade: ['ballade', 'tom'], '': ['tom'] };
  function velOf(ch, row) { if (ch === 'X') return 1; if (ch === 'g') return 0.18; if (ch === 'b') return 0.85; return row === 'h' || row === 'r' ? 0.55 : 0.75; }
  function playDrumStep(en, pat, step, t, fill, accentDown) {
    for (const r of ROWS) {
      let row = pat[r];
      if (fill) { if (fill[r]) row = fill[r]; else if (fill.mute || ['h', 'o', 'r', 'c', 't1', 't2', 't3'].includes(r)) row = ''; }
      if (!row) continue; const ch = row[step % 16]; if (!ch || ch === '.') continue;
      let v = velOf(ch, r); if ((r === 'h' || r === 'r') && step % 4 === 0) v = Math.min(1, v + 0.15);
      const name = { k: 'kick', h: 'hhc', o: 'hho', p: 'hhp', c: 'crash', t1: 'htom', t2: 'mtom', t3: 'ftom' }[r] || (r === 's' ? (ch === 'X' ? 'rim' : 'snare') : r === 'r' ? (ch === 'b' ? 'bell' : 'ride') : r);
      drum(en, name, t, v);
    }
    if (accentDown) { drum(en, 'crash', t, 0.85); }
  }
  // Sticks (Einzähler) und Gitarren-Feedback
  function sticks(en, t, acc) {
    const c = en.c, len = Math.floor(c.sampleRate * 0.05), b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
    const src = c.createBufferSource(); src.buffer = b; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 3;
    const o = c.createOscillator(); o.frequency.value = 1900; const og = c.createGain(); og.gain.setValueAtTime(0.25, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    const g = c.createGain(); g.gain.value = acc ? 1.6 : 1.2; src.connect(bp); bp.connect(g); o.connect(og); og.connect(g); g.connect(en.g.drum);
    src.start(t); o.start(t); o.stop(t + 0.05);
  }
  function feedback(en, m, t, dur) {
    const c = en.c, f = 440 * Math.pow(2, (m - 69) / 12);
    const o = c.createOscillator(), o2 = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), g = c.createGain();
    o.type = 'sawtooth'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 2;
    lfo.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.01, t + dur * 0.6); lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + dur * 0.7); g.gain.setValueAtTime(0.18, t + dur - 0.05); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); o2.connect(g); const A = en.g.amp('high'); g.connect(A[1].n); const g2 = c.createGain(); g2.gain.value = 0.7; g.connect(g2); g2.connect(A[-1].n);
    [o, o2, lfo].forEach(x => { x.start(t); x.stop(t + dur + 0.05); });
  }
  const EXTRAS = { stop: 'Stopp (alle auf die 1)', pause: 'Pause (alles still)', drums: 'Break: nur Drums', gtr: 'Gitarre allein', sticks: 'Einzähler mit Sticks' };

  // ---------- Gitarren-Pattern ----------
  // Ereignisse: [step, länge, art] art: D/U Akkord, P Palm-Mute-Akkord, C Chug (Grundton gedämpft), A Arpeggio, X Akzent
  const GP = {
    achtel: { n: 'Punk-Achtel (Downstrokes)', ev: [[0, 2, 'DA'], [2, 2, 'D'], [4, 2, 'D'], [6, 2, 'D'], [8, 2, 'DA'], [10, 2, 'D'], [12, 2, 'D'], [14, 2, 'D']] },
    achtelpm: { n: 'Achtel Palm Mute', ev: [[0, 2, 'PA'], [2, 2, 'P'], [4, 2, 'P'], [6, 2, 'P'], [8, 2, 'PA'], [10, 2, 'P'], [12, 2, 'P'], [14, 2, 'P']] },
    pmauf: { n: 'Palm Mute → offen', ev: [[0, 2, 'PA'], [2, 2, 'P'], [4, 2, 'P'], [6, 2, 'P'], [8, 2, 'P'], [10, 2, 'P'], [12, 2, 'DA'], [14, 2, 'D']] },
    viertel: { n: 'Viertel', ev: [[0, 4, 'DA'], [4, 4, 'D'], [8, 4, 'DA'], [12, 4, 'D']] },
    halbe: { n: 'Halbe (klingen lassen)', ev: [[0, 8, 'DA'], [8, 8, 'D']] },
    lang: { n: 'Ganze (klingen lassen)', ev: [[0, 16, 'DA']] },
    rock: { n: 'Rock-Strum (D·DU·UDU)', ev: [[0, 4, 'DA'], [4, 2, 'D'], [6, 2, 'U'], [10, 2, 'U'], [12, 2, 'D'], [14, 2, 'U']] },
    galopp: { n: 'Galopp', ev: [[0, 2, 'PA'], [2, 1, 'P'], [3, 1, 'P'], [4, 2, 'P'], [6, 1, 'P'], [7, 1, 'P'], [8, 2, 'PA'], [10, 1, 'P'], [11, 1, 'P'], [12, 2, 'P'], [14, 1, 'P'], [15, 1, 'P']] },
    sech: { n: 'Skatepunk 16tel', ev: Array.from({ length: 16 }, (_, i) => [i, 1, i % 4 === 0 ? 'PA' : 'P']) },
    offbeat: { n: 'Offbeat (Ska-Punk)', ev: [[2, 1, 'U'], [6, 1, 'U'], [10, 1, 'U'], [14, 1, 'U']] },
    chug: { n: 'Nu-Metal Chug', ev: [[0, 2, 'C'], [3, 2, 'C'], [6, 2, 'C'], [10, 2, 'C'], [13, 2, 'C']] },
    chug2: { n: 'Chug & Akkord', ev: [[0, 1, 'C'], [1, 1, 'C'], [2, 1, 'C'], [3, 1, 'C'], [4, 4, 'DA'], [10, 1, 'C'], [11, 1, 'C'], [12, 4, 'DA']] },
    kick: { n: 'Folgt der Kick', kick: true },
    stops: { n: 'Breakdown-Stops', ev: [[0, 3, 'DA'], [6, 3, 'DA'], [12, 2, 'C'], [14, 2, 'C']] },
    arp: { n: 'Clean-Arpeggio', arp: true, ev: [[0, 4, 'A0'], [2, 4, 'A1'], [4, 4, 'A2'], [6, 4, 'A3'], [8, 4, 'A0'], [10, 4, 'A1'], [12, 4, 'A2'], [14, 4, 'A3']] },
    pause: { n: 'Gitarre pausiert', ev: [] }
  };
  const BP = { achtel: 'Achtel (Grundton)', viertel: 'Viertel', lang: 'Ganze Noten', oktave: 'Oktaven', walk: 'Punk-Walk (mit Durchgang)', kick: 'Folgt der Kick', folgt: 'Wie die Gitarre', pause: 'Bass pausiert' };
  const GP_FOR = { punk: ['achtel', 'achtelpm', 'pmauf', 'galopp'], poppunk: ['achtelpm', 'pmauf', 'sech', 'achtel', 'offbeat'], rock: ['rock', 'achtel', 'halbe', 'viertel'], grunge: ['halbe', 'achtel', 'rock'], numetal: ['chug', 'kick', 'chug2', 'stops'], ballade: ['arp', 'lang', 'halbe', 'rock'] };

  // ---------- Song-Plan: welcher Akkord, welcher Takt, welcher Teil ----------
  const barChords = s => String(s || '').trim().split(/\s+/).filter(Boolean);
  function chordAt(part, bar, step) { const L = barChords(part.chords[bar]); if (!L.length) { for (let b = bar - 1; b >= 0; b--) { const p = barChords(part.chords[b]); if (p.length) return p[p.length - 1]; } return null; } const i = Math.min(L.length - 1, Math.floor(step / (16 / L.length))); return L[i]; }
  function chordChangeSteps(part, bar) { const L = barChords(part.chords[bar]); if (L.length <= 1) return [0]; return L.map((_, i) => i * 16 / L.length); }
  function expand(song, mode, partId) {
    const parts = song.parts || []; let order;
    if (mode === 'song') order = (song.arr && song.arr.length ? song.arr : parts.map(p => p.id)).map(id => parts.find(p => p.id === id)).filter(Boolean);
    else order = [parts.find(p => p.id === partId) || parts[0]].filter(Boolean);
    const seq = []; order.forEach((p, i) => { for (let b = 0; b < (p.bars || 4); b++) seq.push({ p, b, first: b === 0, last: b === (p.bars || 4) - 1, idx: i }); });
    return seq;
  }
  function bassRoot(ch, tuning) {
    const c = parseChord(ch); if (!c) return null; const low = (TUNINGS[tuning] || TUNINGS['Standard (E)'])[0] - 12;
    let m = low + md((c.bass != null ? c.bass : c.root) - low); return m;
  }
  function gtrNotes(ch, tuning) { const v = voicing(ch, tuning); return v ? v.midi : []; }

  // Einen 16tel-Schritt eines Songs planen
  function schedStep(en, song, seq, si, step, t, sp) {
    const S = seq[si]; if (!S) return; const p = S.p; const bar = S.b; const tuning = song.tuning || 'Standard (E)';
    const ov = (p.ov && p.ov[bar]) || {};
    const pat = drumPattern(ov.d || (p.drum && p.drum.pat)); const fillMode = (p.drum && p.drum.fill) || 'teil';
    const genre = pat.g || song.genre || 'rock';
    const isFillBar = fillMode !== 'aus' && (S.last || (fillMode === 'oft' && (bar + 1) % 4 === 0)) && (p.bars || 4) > 1;
    let fill = null, at = 8;
    if (ov.f === 'none') fill = null;
    else if (ov.f && FILLS[ov.f.id]) { fill = FILLS[ov.f.id]; at = ov.f.at || 0; }
    else if (isFillBar && fillMode !== 'manuell') { const L = FILL_FOR[genre] || FILL_FOR.rock; fill = FILLS[L[(bar * 7 + si) % L.length]]; }
    const x = ov.x || '';
    const M = song.mute || {};
    const drumsOn = !M.drums && pat.n !== 'Keine Drums' && !['pause', 'gtr', 'sticks'].includes(x);
    // Extras
    if (x === 'sticks') { if (step % 4 === 0) sticks(en, t, step === 0); }
    if (ov.fb && step === 0) { const c0 = chordAt(p, bar, 0); const pc = c0 ? parseChord(c0) : null; feedback(en, 76 + (pc ? md(pc.root - 4) : 0), t, 16 * sp); }
    if (x === 'stop') {
      if (step === 0) { if (!M.drums) { drum(en, 'kick', t, 1); drum(en, 'crash', t, 1); drum(en, 'rim', t, 0.9); } const c0 = chordAt(p, bar, 0); if (c0) { if (!M.gtr) strum(en, gtrNotes(c0, tuning), t, 6 * sp, { tone: ov.t || (p.gtr && p.gtr.tone) || 'dist', vel: 1 }); if (!M.bass) bassNote(en, bassRoot(c0, tuning), t, 6 * sp, 1); } }
      if (!(M.mel) && p.mel) { const abs = bar * 16 + step; p.mel.forEach(n => { if (n.t === abs) melNote(en, song, n.m, t, n.d * sp * 0.95, 0.6); }); }
      return;
    }
    if (drumsOn && (p.drum ? p.drum.pat !== 'none' || ov.d : true)) playDrumStep(en, pat, step, t, fill && step >= at ? fill : null, step === 0 && ((S.first && (si > 0 || song._crashStart) && !(pat.c && pat.c[0] === 'x')) || ov.c));
    else if (ov.c && step === 0 && !M.drums && x !== 'pause') drum(en, 'crash', t, 0.9);
    // Melodie
    if (!(M.mel) && p.mel && p.mel.length) {
      const abs = bar * 16 + step; p.mel.forEach(n => { if (n.t === abs) melNote(en, song, n.m, t, n.d * sp * 0.95, 0.6); });
    }
    if (x === 'pause' || x === 'sticks') return;
    const ch = chordAt(p, bar, step); if (!ch) return;
    const tone = ov.t || (p.gtr && p.gtr.tone) || 'dist'; const gp = GP[ov.g || (p.gtr && p.gtr.pat) || 'achtel'] || GP.achtel;
    const changes = chordChangeSteps(p, bar);
    const stopFill = (fill === FILLS.stop && step >= 4) || x === 'drums';
    const song0 = song; song = Object.assign({}, song0, { mute: Object.assign({}, M, x === 'gtr' ? { bass: true } : {}) });
    // Gitarre
    if (!(song.mute && song.mute.gtr) && !stopFill) {
      let evs = gp.ev || [];
      if (gp.kick) { const k = (pat.k || 'x.......x.......'); evs = []; for (let i = 0; i < 16; i++) if (k[i] === 'x' || k[i] === 'X') { let n = 1; while (i + n < 16 && k[i + n] === '.' && n < 2) n++; evs.push([i, n, i === 0 ? 'DA' : 'C']); } }
      for (const [s0, len, kind] of evs) {
        if (s0 !== step) continue;
        let l = len; for (const cs of changes) if (cs > step && cs < step + l) l = cs - step; if (step + l > 16 && !S.last) l = Math.min(l, 16 - step + (len > 8 ? 16 : 0));
        const dur = l * sp; const notes = gtrNotes(ch, tuning); const acc = kind.includes('A') && kind !== 'A0' && kind !== 'A1' && kind !== 'A2' && kind !== 'A3';
        const c0 = parseChord(ch);
        if (kind[0] === 'A' && kind.length === 2) { const i = +kind[1]; const ns = notes.filter(n => n != null).sort((a, b) => a - b); const order = [0, 2, 1, 3, 4, 5]; const m = ns[order[i % order.length] % ns.length]; if (m != null) strum(en, [m], t, dur * 1.6, { tone, vel: 0.7 }); continue; }
        if (kind === 'C') { const ns = notes.filter(n => n != null).sort((a, b) => a - b); strum(en, ns.slice(0, c0 && c0.q === '5' ? 2 : 1), t, dur, { tone, pm: true, vel: 0.9 }); continue; }
        const pm = kind[0] === 'P'; const dir = kind[0] === 'U' ? 'U' : 'D';
        let ns = notes; if (pm && ns.filter(n => n != null).length > 3) ns = ns.filter(n => n != null).sort((a, b) => a - b).slice(0, 3);
        strum(en, ns, t, kind[0] === 'U' && gp === GP.offbeat ? Math.min(dur, 0.12) : dur, { dir, tone, pm, vel: (acc ? 0.95 : 0.78) });
      }
    }
    // Bass
    const bp = ov.b || p.bass || 'achtel';
    if (!(song.mute && song.mute.bass) && bp !== 'pause' && !stopFill) {
      const root = bassRoot(ch, tuning); let hit = null;
      const nextBarCh = (() => { const n = seq[si + 1]; return n ? chordAt(n.p, n.b, 0) : null; })();
      if (bp === 'achtel' && step % 2 === 0) hit = [root, 2];
      if (bp === 'viertel' && step % 4 === 0) hit = [root, 4];
      if (bp === 'lang' && changes.includes(step)) hit = [root, 16 / changes.length];
      if (bp === 'oktave' && step % 2 === 0) hit = [step % 4 === 0 ? root : root + 12, 2];
      if (bp === 'walk' && step % 2 === 0) { let m = root; if (step === 14 && nextBarCh) { const nr = bassRoot(nextBarCh, tuning); if (nr != null && nr !== root) m = nr + (nr > root ? -1 : 1); } else if (step === 12 && nextBarCh && bassRoot(nextBarCh, tuning) !== root) m = root + 7 > root + 12 ? root : root + 7; hit = [m, 2]; }
      if (bp === 'kick') { const k = pat.k || 'x.......x.......'; if (k[step] === 'x' || k[step] === 'X') { let n = 1; while (step + n < 16 && k[step + n] === '.' && n < 4) n++; hit = [root, n]; } }
      if (bp === 'folgt') { const evs = gp.ev || []; const e = evs.find(e => e[0] === step); if (e) hit = [root, e[1]]; else if (gp.kick && (pat.k || '')[step] === 'x') hit = [root, 2]; }
      if (hit && hit[0] != null) { let l = hit[1]; for (const cs of changes) if (cs > step && cs < step + l) l = cs - step; bassNote(en, hit[0], t, l * sp * 0.92, step % 4 === 0 ? 0.95 : 0.8); }
    }
  }

  // ---------- Transport (live) ----------
  // ---------- Abspielen: in kleinen Stücken vorab berechnen, dann nur noch fertige Aufnahmen abspielen ----------
  // So muss das Handy nicht live rechnen – kein Stocken, kein Knistern (genau wie beim MP3-Export).
  const TR = { on: false, token: 0, srcs: [], marks: [], raf: 0, cb: null, onEnd: null, endT: null };
  const CHUNK = 4, PRE = 0.03, TAIL = 1.6;
  // Zwischenspeicher für fertig berechnete Takte: nach einer Änderung wird nur neu berechnet, was sich geändert hat
  const RC = new Map(); let rcSec = 0; const RC_MAX = 240;
  function chunkKey(song, seq, a, b, click) {
    const items = []; for (let si = a; si < b; si++) { const x = seq[si], q = x.p, B = x.b; items.push([q.drum, q.gtr, q.bass, q.bars, q.chords[B], chordAt(q, B, 0), (q.ov || {})[B] || null, (q.mel || []).filter(n => n.t >= B * 16 && n.t < (B + 1) * 16), x.first, x.last, B]); }
    const nx = seq[b] ? chordAt(seq[b].p, seq[b].b, 0) : null; const pv = a > 0 ? seq[a - 1].last : null;
    return JSON.stringify([song.bpm, song.tuning, song.genre, song.melInst, song.mute || {}, VOL, click, nx, pv, a === 0, items, LS.get('beats', [])]);
  }
  async function renderChunk(song, seq, a, b, sp, click) {
    const key = chunkKey(song, seq, a, b, click); const hit = RC.get(key);
    if (hit) { RC.delete(key); RC.set(key, hit); return hit; }
    const barDur = 16 * sp; const len = (b - a) * barDur + PRE + TAIL;
    const oc = new OfflineAudioContext(2, Math.ceil(len * ctx.sampleRate), ctx.sampleRate);
    const en = makeEngine(oc, true); applyVol(en);
    let t = PRE;
    for (let si = a; si < b; si++) for (let st = 0; st < 16; st++) { schedStep(en, song, seq, si, st, t, sp); if (click && st % 4 === 0) blip(en, t, st === 0); t += sp; }
    const buf = await oc.startRendering();
    RC.set(key, buf); rcSec += buf.duration;
    while (rcSec > RC_MAX && RC.size > 1) { const k = RC.keys().next().value; rcSec -= RC.get(k).duration; RC.delete(k); }
    return buf;
  }
  // Fortschrittsanzeige beim Vorbereiten
  let prepEl = null;
  function prepUI(f) {
    if (typeof document === 'undefined') return;
    if (f == null || f >= 1) { if (prepEl) { prepEl.remove(); prepEl = null; } return; }
    if (!prepEl) { prepEl = document.createElement('div'); prepEl.className = 'prep'; prepEl.innerHTML = '<div class="small" id="prepT"></div><div class="meter"><i id="prepM"></i></div>'; document.body.appendChild(prepEl); }
    prepEl.querySelector('#prepT').textContent = 'Band spielt sich ein … ' + Math.round(f * 100) + ' %';
    prepEl.querySelector('#prepM').style.width = Math.round(f * 100) + '%';
  }
  async function play(song, { mode = 'part', partId = null, loop = true, countIn = false, click = false, onBar = null, onEnd = null, onStart = null, from = 0, prog } = {}) {
    stop(); ensure(); await loadFor(song, prog);
    const seq = expand(song, mode, partId); if (!seq.length) return false;
    const my = ++TR.token; Object.assign(TR, { on: true, cb: onBar, onEnd, marks: [], srcs: [] });
    const sp = 60 / (song.bpm || 120) / 4, barDur = 16 * sp;
    const chunks = []; for (let i = Math.min(from, seq.length - 1); i < seq.length; i += CHUNK) chunks.push([i, Math.min(seq.length, i + CHUNK)]);
    song._crashStart = false;
    // Alles vorab berechnen – erst danach wird abgespielt, damit nichts stockt
    const bufs = []; let shown = false; const t0 = performance.now();
    for (let k = 0; k < chunks.length; k++) {
      if (!shown && performance.now() - t0 > 250) { shown = true; }
      if (shown) prepUI(k / chunks.length);
      bufs.push(await renderChunk(song, seq, chunks[k][0], chunks[k][1], sp, click));
      if (my !== TR.token) { prepUI(null); return false; }
      if (!shown && performance.now() - t0 > 250) { shown = true; prepUI((k + 1) / chunks.length); }
    }
    prepUI(null);
    let T = ctx.currentTime + 0.1;
    if (countIn) { for (let i = 0; i < 4; i++) { sticks(E, T + i * 4 * sp, i === 0); TR.marks.push({ t: T + i * 4 * sp, count: 4 - i }); } T += barDur; }
    onStart && onStart(T);
    const total = seq.slice(chunks[0][0]).length * barDur;
    const put = (buf, startT, [a, b]) => {
      const now = ctx.currentTime; const s = ctx.createBufferSource(); s.buffer = buf; const g = ctx.createGain(); s.connect(g); g.connect(E.g.mix);
      const at = startT - PRE; if (at >= now) s.start(at); else s.start(now, now - at);
      TR.srcs.push({ s, g, end: at + buf.duration });
      for (let si = a; si < b; si++) TR.marks.push({ t: startT + (si - a) * barDur, si, bar: seq[si].b, part: seq[si].p.id });
    };
    // Durchgänge einplanen: einmal, oder in Schleife immer zwei Durchgänge im Voraus
    let passT = T;
    const schedulePass = () => { let t = passT; chunks.forEach((c, k) => { put(bufs[k], t, c); t += (c[1] - c[0]) * barDur; }); passT = t; };
    schedulePass();
    if (loop) {
      schedulePass();
      (async () => { while (my === TR.token) { await sleep(300); if (my !== TR.token) return; if (passT - ctx.currentTime < total + 1) { TR.srcs = TR.srcs.filter(x => x.end > ctx.currentTime); schedulePass(); } } })();
    } else TR.endT = setTimeout(() => { if (my === TR.token) { stop(); onEnd && onEnd(); } }, Math.max(0, (passT - ctx.currentTime) * 1000 + 400));
    const ui = () => { if (!TR.on || my !== TR.token) return; const now = ctx.currentTime; TR.marks.sort((x, y) => x.t - y.t); while (TR.marks.length && TR.marks[0].t <= now) { const m = TR.marks.shift(); TR.cb && TR.cb(m); } TR.raf = requestAnimationFrame(ui); };
    TR.raf = requestAnimationFrame(ui);
    return true;
  }
  function stop() {
    const was = TR.on; TR.on = false; TR.token++; clearTimeout(TR.endT); cancelAnimationFrame(TR.raf);
    if (ctx) { const now = ctx.currentTime; TR.srcs.forEach(x => { try { x.g.gain.setTargetAtTime(0, now, 0.015); x.s.stop(now + 0.1); } catch (e) { } }); }
    TR.srcs = []; TR.marks = []; prepUI(null); hush(); if (was || TR.cb) TR.cb && TR.cb({ stop: true });
  }
  function hush() {
    if (!E) return; const now = ctx.currentTime;
    (E.live || []).forEach(v => { if (v.end > now) { try { v.gn.gain.cancelScheduledValues(now); v.gn.gain.setTargetAtTime(0, now, 0.02); v.src.stop(now + 0.12); } catch (e) { } } });
    E.live = []; E.openHH = [];
  }
  const playing = () => TR.on;

  // Metronom (für Aufnahmen)
  const MET = { timer: null, next: 0, n: 0 };
  function metro(bpm, on = true, cb) {
    clearInterval(MET.timer); MET.timer = null; if (!on) return; ensure(); MET.next = ctx.currentTime + 0.1; MET.n = 0; const sp = 60 / bpm;
    MET.timer = setInterval(() => { while (MET.next < ctx.currentTime + 0.15) { blip(E, MET.next, MET.n % 4 === 0); cb && cb(MET.n, MET.next); MET.n++; MET.next += sp; } }, 25);
  }

  // Einzelner Akkord zum Reinhören
  async function chordPreview(ch, tuning = 'Standard (E)', tone = 'dist') {
    ensure(); const T = TONES[tone]; await loadSet(T.set); const t = ctx.currentTime + 0.03; strum(E, gtrNotes(ch, tuning), t, 1.6, { tone, vel: 0.85 });
  }
  async function notePreview(m) { ensure(); voice(E, m, ctx.currentTime + 0.02, 0.35, 0.6); }
  async function drumPreview(name) { ensure(); await loadDrums(); drum(E, name, ctx.currentTime + 0.02, 0.8); }

  // Schnelles Vorspielen einer Akkordfolge (Lernen, Vorschläge)
  function quickSong(chords, { bpm = 110, genre = 'rock', tone = 'dist', gtr = 'achtel', drums = 'rock1', bass = 'achtel', tuning = 'Standard (E)', bars } = {}) {
    const n = bars || chords.length;
    return { bpm, genre, tuning, parts: [{ id: 'q', type: 'strophe', name: 'Vorschau', bars: n, chords: Array.from({ length: n }, (_, i) => chords[i % chords.length]), gtr: { pat: gtr, tone }, bass, drum: { pat: drums, fill: 'aus' } }] };
  }
  async function preview(chords, opts = {}, onBar) { const s = quickSong(chords, opts); return play(s, { mode: 'part', loop: false, onBar }); }

  // ---------- Rendern (WAV/MP3) ----------
  async function render(song, prog) {
    ensure(); await loadFor(song);
    const seq = expand(song, 'song'); const sp = 60 / (song.bpm || 120) / 4; const len = seq.length * 16 * sp + 2.5;
    const sr = 44100; const oc = new OfflineAudioContext(2, Math.ceil(len * sr), sr);
    const en = makeEngine(oc); applyVol(en);
    let t = 0.1; for (let si = 0; si < seq.length; si++) { for (let st = 0; st < 16; st++) { schedStep(en, song, seq, si, st, t, sp); t += sp; } if (si % 8 === 0) { prog && prog(0.4 * si / seq.length); await sleep(0); } }
    prog && prog(0.45);
    const buf = await oc.startRendering(); prog && prog(0.6);
    return buf;
  }
  function wav(buf) {
    const n = buf.length, ch = 2, b = new ArrayBuffer(44 + n * ch * 2), v = new DataView(b);
    const W = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    W(0, 'RIFF'); v.setUint32(4, 36 + n * ch * 2, true); W(8, 'WAVE'); W(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true); v.setUint32(24, buf.sampleRate, true); v.setUint32(28, buf.sampleRate * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true); W(36, 'data'); v.setUint32(40, n * ch * 2, true);
    const L = buf.getChannelData(0), R = buf.getChannelData(1); let o = 44; for (let i = 0; i < n; i++) { v.setInt16(o, clamp(L[i], -1, 1) * 32767, true); v.setInt16(o + 2, clamp(R[i], -1, 1) * 32767, true); o += 4; }
    return new Blob([b], { type: 'audio/wav' });
  }
  async function mp3(buf, prog) {
    if (!window.lamejs) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'lib/lame.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    const enc = new lamejs.Mp3Encoder(2, buf.sampleRate, 160); const L = buf.getChannelData(0), R = buf.getChannelData(1); const blk = 1152 * 20; const out = [];
    const toI = (a, s, e) => { const r = new Int16Array(e - s); for (let i = s; i < e; i++) r[i - s] = clamp(a[i], -1, 1) * 32767; return r; };
    for (let i = 0; i < L.length; i += blk) { const e = Math.min(L.length, i + blk); const d = enc.encodeBuffer(toI(L, i, e), toI(R, i, e)); if (d.length) out.push(new Uint8Array(d)); if ((i / blk) % 20 === 0) { prog && prog(0.6 + 0.4 * i / L.length); await sleep(0); } }
    const d = enc.flush(); if (d.length) out.push(new Uint8Array(d));
    return new Blob(out, { type: 'audio/mpeg' });
  }

  return { ensure, get ctx() { return ctx; }, get E() { return E; }, TONES, DP, GP, BP, GP_FOR, ROWS, ROWN, FILLS, EXTRAS, loadSet, loadDrums, loadFor, play, stop, playing, metro, chordPreview, notePreview, drumPreview, preview, quickSong, render, wav, mp3, setVol, VOL, barChords, chordAt, drumPattern, voice, drum, blip, TR };
})();
