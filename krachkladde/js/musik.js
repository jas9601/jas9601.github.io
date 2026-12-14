// Krachkladde – Musik: Tonart & Tempo, Akkorde pro Takt, Vorschläge mit Erklärung, Sounds, Beat-Editor, Melodie, Einspielen
'use strict';
const MU = (() => {
  const flatsOf = s => useFlats(s.key.root, s.key.minor);
  function patOptions(sel, list, labelOf) { return list.map(([k, v]) => `<option value="${k}" ${sel === k ? 'selected' : ''}>${esc(labelOf ? labelOf(k, v) : v)}</option>`).join(''); }
  function drumSelect(s, p) {
    const cur = (p.drum && p.drum.pat) || 'punk1'; const groups = {};
    Object.entries(AU.DP).forEach(([k, v]) => { const g = v.g || 'x'; (groups[g] = groups[g] || []).push([k, v.n]); });
    const order = [s.genre, ...Object.keys(GENRES).filter(g => g !== s.genre), 'x'];
    const own = LS.get('beats', []);
    return order.filter(g => groups[g]).map(g => `<optgroup label="${esc(GENRES[g] || 'Sonstiges')}">${patOptions(cur, groups[g])}</optgroup>`).join('') + (own.length ? `<optgroup label="Eigene Beats">${own.map(b => `<option value="u:${b.id}" ${cur === 'u:' + b.id ? 'selected' : ''}>${esc(b.n)}</option>`).join('')}</optgroup>` : '');
  }
  function gtrSelect(s, p) {
    const cur = (p.gtr && p.gtr.pat) || 'achtel'; const rec = AU.GP_FOR[s.genre] || [];
    const L = Object.entries(AU.GP).map(([k, v]) => [k, v.n]); const top = L.filter(x => rec.includes(x[0])), rest = L.filter(x => !rec.includes(x[0]));
    return `<optgroup label="Passt zu ${esc(GENRES[s.genre] || '')}">${patOptions(cur, top)}</optgroup><optgroup label="Alle">${patOptions(cur, rest)}</optgroup>`;
  }
  function view() {
    const el = $('#view'); if (needSong(el)) return; const s = song(); const p = curPart(s);
    if (!p) { el.innerHTML = '<div class="empty">Keine Teile.</div>'; return; }
    const cls = PART_CLASS[p.type] || ''; const mute = s.mute || {};
    el.innerHTML = partChips(s) + `
    <details class="card" id="songSet"><summary>🎚 ${esc(keyName(s.key))} · ${s.bpm} BPM · ${esc(GENRES[s.genre] || '')} · ${esc(s.tuning)}</summary>
      <div class="g2"><div><label class="l">Grundton</label><select id="kR">${SH.map((n, i) => `<option value="${i}" ${s.key.root === i ? 'selected' : ''}>${nn(i, useFlats(i, s.key.minor))}</option>`).join('')}</select></div>
      <div><label class="l">Tongeschlecht</label><select id="kM"><option value="0">Dur</option><option value="1" ${s.key.minor ? 'selected' : ''}>Moll</option></select></div></div>
      <p class="mini" style="margin:4px 0">Ändern = alle Akkorde und Melodien werden mitverschoben (transponiert).</p>
      <label class="l">Tempo</label><div class="row nw"><input type="range" id="bpm" min="40" max="260" value="${s.bpm}" class="sp"><b id="bpmV" style="min-width:64px;text-align:right">${s.bpm}</b><button class="sm" id="tap">TAP</button></div>
      <div class="g2"><div><label class="l">Genre</label><select id="gen">${Object.entries(GENRES).map(([k, v]) => `<option value="${k}" ${s.genre === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div><label class="l">Gitarren-Stimmung</label><select id="tun">${Object.keys(TUNINGS).map(t => `<option ${s.tuning === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
      <div class="g2"><div><label class="l">Melodie klingt wie</label><select id="mInst"><option value="voice">Stimme (Platzhalter)</option><option value="gtr" ${s.melInst === 'gtr' ? 'selected' : ''}>Clean-Gitarre</option></select></div>
      <div><label class="l">Akkord-Standard</label><select id="pw"><option value="1">Powerchords</option><option value="0" ${s.power ? '' : 'selected'}>Volle Akkorde</option></select></div></div>
      <div class="hint why small" style="margin-top:8px">${s.key.minor ? 'Moll' : 'Dur'}: ${esc(diatonic(s.key).map(d => d.r + ' ' + d.c).join(' · '))}</div>
    </details>
    <div class="part ${cls}">
      <div class="row nw"><span class="tape ${cls === 'c' ? 'y' : cls === 'o' || cls === 'b' ? 'g' : ''}">${esc(p.name)}</span><span class="sp mini">${p.bars} Takte</span><button class="sm gh" id="toText">✍️ Text</button><button class="ic" id="pPlay">${AU.playing() ? '■' : '▶'}</button><button class="ic gh" id="pMenu">⋯</button></div>
      ${p.key ? `<div class="hint why small" style="margin-top:8px">Dieser Teil steht in <b>${esc(keyName(p.key))}</b> (Tonart-Sprung). Vorschläge und Erklärungen richten sich danach.</div>` : ''}
      <div class="bars" id="bars" style="margin-top:10px">${p.chords.map((c, b) => `<button class="bar" data-part="${p.id}" data-bar="${b}"><small>${b + 1}${c && c.trim() ? ' · ' + esc(AU.barChords(c).map(x => romanOf(x, keyOf(s, p))).join(' ')) : ''}</small>${esc(c || '·')}</button>`).join('')}</div>
      <div class="row" style="margin-top:8px"><button class="sm" id="prog">💡 Folgen</button><button class="sm" id="recCh">🎸 Einspielen</button><button class="sm" id="pwT">${p.chords.some(c => /5(\s|$)/.test(c)) ? 'Volle Akkorde' : 'Powerchords'}</button><button class="sm" id="dia">✋ Griffe</button><button class="sm" id="tcheck">🔎 Theorie-Check</button></div>
      <div class="g2" id="soundSet" style="margin-top:10px">
        <div><label class="l">Drums</label><select id="dPat">${drumSelect(s, p)}</select></div>
        <div><label class="l">Fills</label><select id="dFill"><option value="aus">keine</option><option value="teil">am Ende</option><option value="oft">alle 4 Takte</option><option value="manuell">nur meine (Arranger)</option></select></div>
        <div><label class="l">Gitarre spielt</label><select id="gPat">${gtrSelect(s, p)}</select></div>
        <div><label class="l">Gitarren-Klang</label><select id="gTone">${Object.entries(AU.TONES).map(([k, v]) => `<option value="${k}" ${(p.gtr && p.gtr.tone) === k ? 'selected' : ''}>${v.n}</option>`).join('')}</select></div>
        <div><label class="l">Bass</label><select id="bPat">${Object.entries(AU.BP).map(([k, v]) => `<option value="${k}" ${p.bass === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
        <div><label class="l">&nbsp;</label><button style="width:100%" id="beatEd">🥁 Beat-Editor</button></div>
      </div>
    </div>
    ${ARR.partCard(s, p)}
    <div class="card" id="melCard"><div class="row"><span class="tape g">Melodie</span><span class="sp mini">${(p.mel || []).length} Töne</span></div>
      <div id="roll" style="margin-top:8px"></div><div id="rollTools" class="row" style="margin-top:6px"></div>
      <div class="row" style="margin-top:8px"><button class="sm" id="mGen">✨ Skizzen</button><button class="sm" id="mMot">🧩 Bausteine</button><button class="sm" id="mHum">🎤 Einsummen</button><button class="sm" id="mPlay">▶ Mit Band</button><button class="sm" id="mSolo">▶ Solo</button><button class="sm" id="mAdd">✚ Zeichnen</button><button class="sm gh" id="mClr">Leeren</button></div>
      <p class="mini">Antippen = Ton auswählen und verschieben. „Zeichnen“ = ins Raster tippen setzt Töne. Unter den Balken stehen die Silben aus deinem Text.</p>
    </div>
    <details class="card" id="riffD"><summary>🎸 Riff / Tabs</summary><textarea id="riff" rows="7" class="tabtxt" style="width:100%" placeholder="e|----------------|\nB|----------------|\n…">${esc(p.riff || '')}</textarea><button class="sm" id="recRiff" style="margin-top:6px">🎸 Riff einspielen → Tabs</button></details>
    <div class="card" id="muteCard"><div class="row"><span class="small">Stumm:</span>${[['gtr', 'Gitarre'], ['bass', 'Bass'], ['drums', 'Drums'], ['mel', 'Melodie']].map(([k, n]) => `<button class="chip ${mute[k] ? 'on' : ''}" data-mute="${k}">${n}</button>`).join('')}</div></div>`;
    bindChips(el, s, view);
    $('#dFill').value = (p.drum && p.drum.fill) || 'teil';
    // Song-Einstellungen
    const transpose = (root, minor) => { const d = md(root - s.key.root); const dd = d > 6 ? d - 12 : d; const fl = useFlats(root, minor); s.parts.forEach(q => { q.chords = q.chords.map(c => AU.barChords(c).map(x => transposeChord(x, dd, fl)).join(' ')); q.mel = (q.mel || []).map(n => ({ ...n, m: n.m + dd })); }); s.key = { root, minor }; touch(s); view(); };
    $('#kR').addEventListener('change', e => transpose(+e.target.value, s.key.minor));
    $('#kM').addEventListener('change', async e => { const minor = e.target.value === '1'; if (await ask('Tongeschlecht wechseln?', minor ? 'Nach Moll: Akkorde bleiben, nur Vorschläge und Erklärungen richten sich nach Moll. Willst du stattdessen die Akkorde automatisch auf Moll umbauen?' : 'Nach Dur: Akkorde bleiben, nur Vorschläge richten sich nach Dur. Akkorde automatisch umbauen?', 'Umbauen', 'Nur umstellen')) { const old = s.key; const nk = { root: s.key.root, minor }; s.parts.forEach(q => { q.chords = q.chords.map(c => AU.barChords(c).map(x => { const r = romanOf(x, old).replace(/[57°]$/, ''); const map = minor ? { I: 'i', IV: 'iv', V: 'v', vi: 'bVI', ii: 'iv', iii: 'bIII', bVII: 'bVII' } : { i: 'I', iv: 'IV', v: 'V', bVI: 'vi', bIII: 'iii', bVII: 'bVII', bII: 'IV' }; const nr = map[r]; return nr ? romanToChord(nr, nk, parseChord(x).q === '5') : x; }).join(' ')); }); } s.key = { root: s.key.root, minor }; touch(s); view(); });
    const bpmR = $('#bpm'); bpmR.addEventListener('input', () => { $('#bpmV').textContent = bpmR.value; }); bpmR.addEventListener('change', () => { s.bpm = +bpmR.value; touch(s); renderHeader(); });
    const taps = []; $('#tap').addEventListener('click', () => { const n = performance.now(); taps.push(n); while (taps.length > 6) taps.shift(); if (taps.length >= 3) { s.bpm = clamp(Math.round(60000 / ((taps[taps.length - 1] - taps[0]) / (taps.length - 1))), 40, 260); bpmR.value = s.bpm; $('#bpmV').textContent = s.bpm; touch(s); renderHeader(); } });
    $('#gen').addEventListener('change', async e => { s.genre = e.target.value; if (await ask('Sounds anpassen?', `Sollen Beats, Gitarrenspiel und Bass aller Teile auf ${esc(GENRES[s.genre])} umgestellt werden?`, 'Ja, anpassen', 'Nein')) s.parts.forEach(q => Object.assign(q, partDefaults(q.type, s.genre), { bpl: q.bpl })); touch(s); view(); });
    $('#tun').addEventListener('change', e => { s.tuning = e.target.value; touch(s); toast('Stimmung: ' + s.tuning); });
    $('#mInst').addEventListener('change', e => { s.melInst = e.target.value; touch(s, false); });
    $('#pw').addEventListener('change', e => { s.power = e.target.value === '1'; touch(s, false); });
    // Teil
    $('#pMenu').addEventListener('click', () => partMenu(s, p, view));
    $('#toText').addEventListener('click', () => go('texten'));
    $('#pPlay').addEventListener('click', () => playPart(s, p));
    $$('#bars .bar').forEach(b => b.addEventListener('click', () => chordPicker(s, p, +b.dataset.bar)));
    $('#prog').addEventListener('click', () => progSheet(s, p));
    $('#recCh').addEventListener('click', () => recordSheet(s, p, 'chords'));
    $('#recRiff').addEventListener('click', () => recordSheet(s, p, 'riff'));
    $('#pwT').addEventListener('click', () => { const toP = !p.chords.some(c => /5(\s|$)/.test(c)); p.chords = p.chords.map(c => AU.barChords(c).map(x => toP ? toPower(x) : unPower(x, s.key)).join(' ')); touch(s); view(); });
    $('#dia').addEventListener('click', () => diagrams(s, p));
    $('#tcheck').addEventListener('click', () => checkSheet(s));
    $('#dPat').addEventListener('change', e => { p.drum = { ...(p.drum || {}), pat: e.target.value }; touch(s); restartIfPlaying(s, p); });
    $('#dFill').addEventListener('change', e => { p.drum = { ...(p.drum || {}), fill: e.target.value }; touch(s); view(); });
    $('#gPat').addEventListener('change', e => { p.gtr = { ...(p.gtr || {}), pat: e.target.value }; touch(s); restartIfPlaying(s, p); });
    $('#gTone').addEventListener('change', e => { p.gtr = { ...(p.gtr || {}), tone: e.target.value }; touch(s); restartIfPlaying(s, p); });
    $('#bPat').addEventListener('change', e => { p.bass = e.target.value; touch(s); restartIfPlaying(s, p); });
    $('#beatEd').addEventListener('click', () => beatEditor(s, p));
    $('#riff').addEventListener('input', e => { p.riff = e.target.value; touch(s); });
    $$('[data-mute]').forEach(b => b.addEventListener('click', () => { s.mute = s.mute || {}; s.mute[b.dataset.mute] = !s.mute[b.dataset.mute]; b.classList.toggle('on'); touch(s, false); }));
    ARR.bindPart(s, p, view);
    // Melodie
    Roll.draw(s, p);
    $('#mGen').addEventListener('click', () => melSketch(s, p));
    $('#mMot').addEventListener('click', () => motifSheet(s, p));
    $('#mHum').addEventListener('click', () => recordSheet(s, p, 'hum'));
    $('#mPlay').addEventListener('click', () => playPart(s, p));
    $('#mSolo').addEventListener('click', () => { const t = JSON.parse(JSON.stringify(s)); t.mute = { gtr: true, bass: true, drums: false }; t.parts.forEach(q => q.drum = { pat: 'none' }); AU.play(t, { mode: 'part', partId: p.id, loop: false, click: true }); });
    $('#mAdd').addEventListener('click', e => { Roll.add = !Roll.add; e.target.classList.toggle('on', Roll.add); e.target.style.background = Roll.add ? 'var(--tape)' : ''; });
    $('#mClr').addEventListener('click', async () => { if (!(p.mel || []).length) return; if (!(await ask('Melodie leeren?', 'Alle Töne dieses Teils löschen?', 'Leeren'))) return; p.mel = []; touch(s); Roll.draw(s, p); });
  }
  async function playPart(s, p) {
    if (AU.playing()) { AU.stop(); const b = $('#pPlay'); if (b) b.textContent = '▶'; renderHeader(); return; }
    const b = $('#pPlay'); if (b) b.innerHTML = '<span class="spin" style="display:inline-block"></span>';
    await AU.play(s, { mode: 'part', partId: p.id, loop: true, onBar: m => { barMark(m); Roll.mark(m); ARR.mark(m); if (m.stop) { const x = $('#pPlay'); if (x) x.textContent = '▶'; } } });
    const x = $('#pPlay'); if (x) x.textContent = '■'; renderHeader();
  }
  function restartIfPlaying(s, p) { if (AU.playing()) { AU.stop(); playPart(s, p); } }

  // ---------- Akkord-Auswahl für einen Takt ----------
  function chordPicker(s, p, b) {
    const K = keyOf(s, p); let slot = 0; let parts = AU.barChords(p.chords[b]); let split = parts.length > 1;
    const prevChord = () => { const L = slot === 1 ? [parts[0]] : b > 0 ? AU.barChords(p.chords[b - 1]) : []; return L[L.length - 1] || null; };
    const sh = sheet('<div id="cpB"></div>'); const box = $('#cpB', sh.el);
    const draw = () => {
      const power = s.power; const cur = parts[slot] || '';
      const nxt = suggestNext(prevChord(), K, power).slice(0, 6);
      const dia = diatonic(K).map(d => ({ r: d.r, c: power && !d.r.includes('°') ? toPower(d.c) : d.c }));
      const ext = ROCK_EXTRA[K.minor ? 'minor' : 'major'].map(r => ({ r, c: romanToChord(r, K, power) })).filter(x => !dia.some(d => d.c === x.c));
      box.innerHTML = `<div class="row nw"><button class="ic" id="cpP" ${b === 0 ? 'disabled' : ''}>‹</button><h2 class="sp" style="text-align:center;margin:0">Takt ${b + 1}</h2><button class="ic" id="cpN" ${b >= p.bars - 1 ? 'disabled' : ''}>›</button></div>
       <div class="row" style="margin:8px 0"><button class="chip ${!split ? 'on' : ''}" id="cpW">Ganzer Takt</button><button class="chip ${split && slot === 0 ? 'on' : ''}" id="cpH1">1. Hälfte</button><button class="chip ${split && slot === 1 ? 'on' : ''}" id="cpH2">2. Hälfte</button><span class="sp"></span><b class="chord" style="font-size:22px">${esc(parts.filter(Boolean).join(' ') || '·')}</b></div>
       ${cur ? `<div class="hint why small">${explainChord(cur, K)}</div>` : ''}
       <h3 class="st">Passt als Nächstes${prevChord() ? ' nach ' + esc(prevChord()) : ''}</h3>
       <div class="list">${nxt.map(x => `<div class="item" data-c="${esc(x.c)}"><b class="chord" style="min-width:54px">${esc(x.c)}</b><span class="mini" style="min-width:42px">${esc(x.r)}</span><span class="small sp">${esc(x.w)}</span></div>`).join('')}</div>
       ${cur ? `<h3 class="st" style="margin-top:10px">🌶 Würze für ${esc(cur)}</h3><div class="list">${spiceFor(cur, K).map(x => `<div class="item" data-c="${esc(x.c)}"><b class="chord" style="min-width:66px">${esc(x.c)}</b><span class="small sp">${esc(x.w)}</span></div>`).join('')}</div>` : ''}
       <h3 class="st" style="margin-top:10px">Akkorde der Tonart (${esc(keyName(K))})</h3><div class="chips">${dia.map(x => `<button class="chip y" data-c="${esc(x.c)}">${esc(x.c)} <span class="mini">${esc(x.r)}</span></button>`).join('')}</div>
       <h3 class="st" style="margin-top:10px">Rock-Extras (geliehen)</h3><div class="chips">${ext.map(x => `<button class="chip y" data-c="${esc(x.c)}">${esc(x.c)} <span class="mini">${esc(x.r)}</span></button>`).join('')}</div>
       <div class="row nw" style="margin-top:10px"><input id="cpI" placeholder="Eigener Akkord, z. B. F#5, Bbm, Asus4" value="${esc(cur)}"><button class="ic" id="cpOk">✓</button></div>
       <div class="row" style="margin-top:8px"><button class="sm" id="cpE">Leer lassen (Akkord klingt weiter)</button><button class="sm" id="cpCopy">Wie Takt davor</button><span class="sp"></span><button class="pri" data-close>Fertig</button></div>`;
      const set = c => { if (c && !parseChord(c)) { toast('Den Akkord kenne ich nicht.'); return; } parts[slot] = c; if (!split) parts = [c]; p.chords[b] = parts.filter(Boolean).join(' '); touch(s); if (c) AU.chordPreview(c, s.tuning, (p.gtr && p.gtr.tone) || 'dist'); if (split && slot === 0) slot = 1; draw(); };
      $$('[data-c]', box).forEach(x => x.addEventListener('click', () => set(x.dataset.c)));
      $('#cpOk', box).addEventListener('click', () => set($('#cpI', box).value.trim()));
      $('#cpI', box).addEventListener('keydown', e => { if (e.key === 'Enter') set(e.target.value.trim()); });
      $('#cpE', box).addEventListener('click', () => { parts = []; p.chords[b] = ''; touch(s); draw(); });
      $('#cpCopy', box).addEventListener('click', () => { if (b > 0) { p.chords[b] = p.chords[b - 1]; parts = AU.barChords(p.chords[b]); split = parts.length > 1; touch(s); draw(); } });
      $('#cpW', box).addEventListener('click', () => { split = false; slot = 0; parts = parts.slice(0, 1); p.chords[b] = parts.join(' '); touch(s); draw(); });
      $('#cpH1', box).addEventListener('click', () => { split = true; slot = 0; if (parts.length < 2) parts = [parts[0] || '', parts[0] || '']; draw(); });
      $('#cpH2', box).addEventListener('click', () => { split = true; slot = 1; if (parts.length < 2) parts = [parts[0] || '', parts[0] || '']; draw(); });
      $('#cpP', box).addEventListener('click', () => { b--; parts = AU.barChords(p.chords[b]); split = parts.length > 1; slot = 0; draw(); });
      $('#cpN', box).addEventListener('click', () => { b++; parts = AU.barChords(p.chords[b]); split = parts.length > 1; slot = 0; draw(); });
    };
    sh.onclose = () => view();
    draw();
  }
  // ---------- Folgen-Vorschläge ----------
  function progSheet(s, p) {
    let minor = s.key.minor;
    const sh = sheet('<div id="psB"></div>'); const box = $('#psB', sh.el);
    const draw = () => {
      const key = { root: s.key.root, minor }; const L = progsFor(p.type, s.genre, minor).slice(0, 12);
      box.innerHTML = `<h2>Akkordfolgen für „${esc(p.name)}“</h2><div class="row" style="margin-bottom:8px"><button class="chip ${!minor ? 'on' : ''}" id="psD">Dur-Farben</button><button class="chip ${minor ? 'on' : ''}" id="psM">Moll-Farben</button></div>
      ${L.map((x, i) => { const ch = x.s.split(' ').map(r => romanToChord(r, key, s.power)); return `<div class="card in"><div class="row nw"><b class="sp">${esc(x.n)}</b>${x.sc >= 5 ? '<span class="pill" style="color:var(--ok)">passt gut</span>' : ''}</div><div class="chord" style="font-size:20px;margin:4px 0">${ch.map(esc).join(' – ')}</div><div class="mini">${esc(x.s.replace(/ /g, ' – '))}</div><div class="small" style="margin:6px 0">${esc(x.w)}</div><div class="row"><button class="sm" data-pl="${i}">▶ Anhören</button><button class="sm pri" data-use="${i}">Übernehmen</button></div></div>`; }).join('')}
      <p class="mini">Die römischen Zahlen zeigen die Stufe in der Tonart. Mehr dazu unter 🎓 Lernen.</p>`;
      $('#psD', box).addEventListener('click', () => { minor = false; draw(); }); $('#psM', box).addEventListener('click', () => { minor = true; draw(); });
      $$('[data-pl]', box).forEach(b => b.addEventListener('click', () => { const x = L[+b.dataset.pl]; const ch = x.s.split(' ').map(r => romanToChord(r, key, s.power)); AU.preview(ch, { bpm: s.bpm, genre: s.genre, tone: (p.gtr && p.gtr.tone) || 'dist', gtr: (p.gtr && p.gtr.pat) || 'achtel', drums: (p.drum && p.drum.pat) || 'rock1', bass: p.bass || 'achtel', tuning: s.tuning }); }));
      $$('[data-use]', box).forEach(b => b.addEventListener('click', () => { const x = L[+b.dataset.use]; const ch = x.s.split(' ').map(r => romanToChord(r, key, s.power)); if (minor !== s.key.minor) { s.key = key; } p.chords = Array.from({ length: p.bars }, (_, i) => p.bars < ch.length ? ch.slice(i * 2, i * 2 + 2).join(' ') : ch[i % ch.length]); touch(s); AU.stop(); sh.close(); toast('Übernommen: ' + x.n); }));
    };
    sh.onclose = () => { AU.stop(); view(); };
    draw();
  }
  function diagrams(s, p) {
    const used = [...new Set(p.chords.flatMap(AU.barChords))];
    sheet(`<h2>Griffbilder (${esc(s.tuning)})</h2>${used.length ? used.map(c => `<button class="diag gh" data-c="${esc(c)}" style="min-height:auto;padding:4px"><b>${esc(c)}</b>${diagramSVG(c, s.tuning)}</button>`).join('') : '<p class="mini">Noch keine Akkorde.</p>'}<p class="mini">Antippen = anhören. ○ = leere Saite, × = nicht anschlagen. Powerchords: nur die drei tiefen Saiten, Rest abdämpfen.</p>`, el => $$('[data-c]', el).forEach(b => b.addEventListener('click', () => AU.chordPreview(b.dataset.c, s.tuning, (p.gtr && p.gtr.tone) || 'dist'))));
  }
  // ---------- Beat-Editor ----------
  function beatEditor(s, p) {
    const cur = (p.drum && p.drum.pat) || 'punk1'; const own = cur.startsWith('u:') ? LS.get('beats', []).find(b => b.id === cur.slice(2)) : null;
    const base = AU.drumPattern(cur); const B = {}; AU.ROWS.forEach(r => B[r] = (base[r] || '').padEnd(16, '.').slice(0, 16).split(''));
    let name = own ? own.n : 'Mein Beat'; let playing = false;
    const sh = sheet(`<h2>Beat-Editor</h2><p class="small mute">Antippen schaltet durch: aus → normal → Akzent${''} (Snare: → Ghost). Start: ${esc(base.n)}.</p><div id="beG"></div>
      <div class="row" style="margin-top:10px"><button class="pri" id="beP">▶ Loop</button><button id="beC">Leeren</button><span class="sp"></span><button id="beS">💾 Speichern</button></div>`, (el, api) => {
      const grid = $('#beG', el);
      const draw = () => {
        grid.innerHTML = AU.ROWS.map(r => `<div class="row nw" style="margin-bottom:3px"><span class="mini" style="width:66px;flex:none">${AU.ROWN[r]}</span><div class="grid16 sp" style="grid-template-columns:repeat(16,minmax(0,1fr))">${B[r].map((c, i) => `<button class="cell ${i % 4 === 0 ? 'b4' : ''} ${c === 'X' || c === 'b' ? 'v3' : c === 'x' || c === 'o' ? 'v2' : c === 'g' ? 'v1' : ''}" data-r="${r}" data-i="${i}" aria-label="${AU.ROWN[r]} ${i + 1}"></button>`).join('')}</div></div>`).join('');
        $$('.cell', grid).forEach(c => c.addEventListener('click', () => { const r = c.dataset.r, i = +c.dataset.i; const cyc = r === 's' ? ['.', 'x', 'X', 'g'] : r === 'r' ? ['.', 'x', 'b'] : ['.', 'x', 'X']; const v = B[r][i]; B[r][i] = cyc[(cyc.indexOf(v) + 1) % cyc.length] || '.'; if (B[r][i] !== '.') AU.drumPreview({ k: 'kick', s: B[r][i] === 'X' ? 'rim' : 'snare', h: 'hhc', o: 'hho', p: 'hhp', c: 'crash', r: B[r][i] === 'b' ? 'bell' : 'ride', t1: 'htom', t2: 'mtom', t3: 'ftom' }[r]); draw(); if (playing) loop(); }));
      };
      const pat = () => { const o = { n: name, g: s.genre }; AU.ROWS.forEach(r => { const x = B[r].join(''); if (/[^.]/.test(x)) o[r] = x; }); return o; };
      const loop = () => { const id = '__tmp'; const L = LS.get('beats', []).filter(b => b.id !== id); L.push({ id, ...pat() }); LS.set('beats', L); const t = { bpm: s.bpm, genre: s.genre, tuning: s.tuning, parts: [{ id: 'be', type: 'strophe', name: 'Beat', bars: 1, chords: [''], gtr: { pat: 'pause', tone: 'clean' }, bass: 'pause', drum: { pat: 'u:' + id, fill: 'aus' } }] }; AU.play(t, { mode: 'part', loop: true }); };
      $('#beP', el).addEventListener('click', e => { playing = !playing; e.target.textContent = playing ? '■ Stopp' : '▶ Loop'; if (playing) loop(); else AU.stop(); });
      $('#beC', el).addEventListener('click', () => { AU.ROWS.forEach(r => B[r] = Array(16).fill('.')); draw(); });
      $('#beS', el).addEventListener('click', async () => { const n = await prompt2('Beat speichern', 'Name', name); if (!n) return; name = n; const L = LS.get('beats', []).filter(b => b.id !== '__tmp'); let id; if (own && n === own.n) { id = own.id; Object.assign(L.find(b => b.id === id), pat()); } else { id = uid(); L.push({ id, ...pat() }); } LS.set('beats', L); p.drum = { ...(p.drum || {}), pat: 'u:' + id }; touch(s); toast('Beat gespeichert und im Teil eingesetzt'); api.close(); });
      api.onclose = () => { AU.stop(); LS.set('beats', LS.get('beats', []).filter(b => b.id !== '__tmp')); view(); };
      draw(); AU.loadDrums();
    });
  }
  // ---------- Melodie-Skizzen ----------
  function sylPerLine(s, p) { const L = (p.lyrics || '').split('\n').filter(x => x.trim()); return L.map(x => W.lineSyl(x, s.lang === 'en' ? 'en' : 'de')); }
  function melSketch(s, p) {
    if (!p.chords.some(Boolean)) { toast('Erst Akkorde setzen, dann passt die Melodie dazu.'); return; }
    const syl = sylPerLine(s, p); let seeds = [1, 2, 3].map(() => Math.floor(Math.random() * 1e6));
    const sh = sheet('<div id="msB"></div>'); const box = $('#msB', sh.el);
    const draw = () => {
      const V = seeds.map(seed => genMelody({ chords: p.chords.map(c => AU.barChords(c)[0] || ''), key: s.key, type: p.type, syl: syl.length ? syl : null, barsPerLine: p.bpl || 2, seed }));
      box.innerHTML = `<h2>Melodie-Skizzen</h2><p class="small mute">${syl.length ? 'Ein Ton pro Silbe deines Textes.' : 'Noch kein Text: die Skizzen raten die Silben.'} Akkordtöne auf den Schlägen, ${/refrain|pre/.test(p.type) ? 'im Refrain höher und mit längeren Tönen.' : 'in der Strophe eher tief und erzählend.'} Nimm eine als Startpunkt und bau sie um.</p>
      ${V.map((m, i) => `<div class="card in"><div class="row"><b class="sp">Skizze ${'ABC'[i]}</b><button class="sm" data-pl="${i}">▶ Mit Band</button><button class="sm pri" data-use="${i}">Übernehmen</button></div><div class="mini">${m.length} Töne · ${esc(m.slice(0, 8).map(n => midiName(n.m)).join(' '))}…</div></div>`).join('')}
      <button id="msN" style="width:100%">🎲 Drei neue</button>
      <div class="hint why small">Melodie-Regeln zum Mitnehmen: Auf betonten Silben einen Akkordton singen. Kleine Schritte wirken erzählend, große Sprünge emotional. Den Refrain-Anfang höher als die Strophe setzen. Die wichtigste Zeile bekommt die längsten Töne.</div>`;
      $$('[data-pl]', box).forEach(b => b.addEventListener('click', () => { const t = JSON.parse(JSON.stringify(s)); const q = t.parts.find(x => x.id === p.id); q.mel = V[+b.dataset.pl]; AU.play(t, { mode: 'part', partId: p.id, loop: false }); }));
      $$('[data-use]', box).forEach(b => b.addEventListener('click', () => { p.mel = V[+b.dataset.use]; touch(s); AU.stop(); sh.close(); toast('Melodie übernommen. Jetzt anpassen!'); }));
      $('#msN', box).addEventListener('click', () => { seeds = seeds.map(() => Math.floor(Math.random() * 1e6)); draw(); });
    };
    sh.onclose = () => { AU.stop(); view(); };
    draw();
  }
  // ---------- Aufnehmen: Akkorde, Riff, Summen ----------
  function recordSheet(s, p, mode) {
    const T = { chords: 'Akkorde einspielen', riff: 'Riff einspielen', hum: 'Melodie einsummen' }[mode];
    const bars = Math.min(p.bars, mode === 'hum' ? 8 : 8);
    const sh = sheet(`<h2>${T}</h2><p class="small mute">${mode === 'chords' ? 'Spiel deine Akkordfolge im Takt des Klicks. Jeder Akkord am besten einen ganzen oder halben Takt lang. Clean oder leicht angezerrt klappt am besten.' : mode === 'riff' ? 'Spiel das Riff einstimmig (Einzeltöne). Die App schreibt die Tabs mit.' : 'Summ oder sing (\"da-da-da\" reicht) die Melodie im Takt. Die App macht Balken draus.'}</p>
     <div class="g2"><div><label class="l">Tempo</label><input type="number" id="rcB" value="${s.bpm}" min="40" max="260"></div><div><label class="l">Takte</label><select id="rcN">${[1, 2, 4, 8, 16].filter(n => n <= Math.max(p.bars, 1)).map(n => `<option ${n === bars ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
     ${mode === 'chords' ? `<label class="l"><input type="checkbox" id="rcP" ${s.power ? 'checked' : ''} style="vertical-align:middle"> Powerchords bevorzugen</label>` : ''}
     ${mode === 'hum' ? `<label class="l"><input type="checkbox" id="rcBand" style="vertical-align:middle"> Begleitung mitspielen (nur mit Kopfhörern!)</label><label class="l"><input type="checkbox" id="rcSnap" checked style="vertical-align:middle"> Auf Töne der Tonart einrasten</label><label class="l"><input type="checkbox" id="rcMemo" checked style="vertical-align:middle"> Aufnahme auch als Memo behalten</label>` : ''}
     <div class="meter" style="margin-top:10px"><i id="rcLv"></i></div><p id="rcS" style="text-align:center;font-size:22px;margin:10px 0">Bereit</p>
     <button class="pri" id="rcGo" style="width:100%;min-height:58px">● Start (1 Takt Einzähler)</button><div id="rcO"></div>`, (el, api) => {
      let busy = false;
      $('#rcGo', el).addEventListener('click', async () => {
        if (busy) return; busy = true; $('#rcGo', el).disabled = true;
        const bpm = clamp(+$('#rcB', el).value || s.bpm, 40, 260); const nb = +$('#rcN', el).value; const beats = nb * 4;
        try { await MIC.open(); } catch (e) { toast(MIC.micErr(e)); busy = false; $('#rcGo', el).disabled = false; return; }
        const lv = $('#rcLv', el), st = $('#rcS', el);
        let pitchShow = null;
        await MIC.startRec({ track: mode === 'chords' ? 'chroma' : 'pitch', onLevel: (r, m) => { lv.style.width = Math.min(100, r * 400) + '%'; if (m) pitchShow = m; } });
        let t0 = null, endT = null; const sp = 60 / bpm;
        const finish = async () => {
          const R = await MIC.stopRec(); AU.metro(0, false); AU.stop(); st.textContent = 'Auswerten …';
          const o = $('#rcO', el);
          if (mode === 'chords') {
            const r = MIC.chordsFrom(R.chroma, t0, bpm, beats, { preferPower: $('#rcP', el).checked });
            o.innerHTML = `<div class="hint">Erkannt${r.key ? ' (Tonart vermutlich <b>' + esc(keyName(r.key)) + '</b>)' : ''}:</div><div class="bars">${r.bars.map((c, i) => `<div class="bar"><small>${i + 1}</small>${esc(c || '?')}</div>`).join('')}</div><div class="row" style="margin-top:8px"><button class="sm" id="rcPl">▶ Anhören</button><button class="pri" id="rcUse">Übernehmen</button><button class="sm" id="rcAg">Nochmal</button></div>${r.key && (r.key.root !== s.key.root || r.key.minor !== s.key.minor) ? `<label class="l"><input type="checkbox" id="rcK" checked style="vertical-align:middle"> Song-Tonart auf ${esc(keyName(r.key))} setzen</label>` : ''}<p class="mini">Falsch erkannt? Nach dem Übernehmen einfach einzelne Takte antippen und korrigieren.</p>`;
            $('#rcPl', o).addEventListener('click', () => AU.preview(r.bars.map(x => x || r.bars.find(Boolean) || 'E5'), { bpm, genre: s.genre, tone: 'dist', gtr: 'achtel', drums: (p.drum && p.drum.pat) || 'rock1', tuning: s.tuning }));
            $('#rcUse', o).addEventListener('click', () => { r.bars.forEach((c, i) => { if (c && i < p.bars) p.chords[i] = c; }); if (nb < p.bars) for (let i = nb; i < p.bars; i++) if (!p.chords[i]) p.chords[i] = r.bars[i % nb]; const k = $('#rcK', o); if (k && k.checked) s.key = r.key; touch(s); api.close(); toast('Akkorde eingetragen'); });
            $('#rcAg', o).addEventListener('click', () => { o.innerHTML = ''; st.textContent = 'Bereit'; busy = false; $('#rcGo', el).disabled = false; });
          } else {
            const notes = MIC.segment(R.frames, t0, bpm, { key: s.key, snap: mode === 'hum' && $('#rcSnap', el).checked, minDur: mode === 'riff' ? 0.05 : 0.09 }).filter(n => n.t < nb * 16);
            if (!notes.length) { o.innerHTML = '<p class="mini">Ich hab nichts gehört. Etwas lauter oder näher ans Mikro?</p><button class="sm" id="rcAg">Nochmal</button>'; $('#rcAg', o).addEventListener('click', () => { o.innerHTML = ''; busy = false; $('#rcGo', el).disabled = false; st.textContent = 'Bereit'; }); return; }
            if (mode === 'riff') {
              const tab = MIC.toTab(notes, s.tuning, nb);
              o.innerHTML = `<div class="tabtxt">${esc(tab)}</div><div class="row" style="margin-top:8px"><button class="pri" id="rcUse">In „Riff / Tabs“ übernehmen</button><button class="sm" id="rcAg">Nochmal</button></div><p class="mini">${notes.length} Töne erkannt. Die Tabs nehmen die bequemste Lage, die Saite kann aber anders sein als gespielt.</p>`;
              $('#rcUse', o).addEventListener('click', () => { p.riff = tab; touch(s); api.close(); toast('Riff gespeichert'); });
            } else {
              const key = s.key; const lo = Math.min(...notes.map(n => n.m));
              o.innerHTML = `<div class="hint">${notes.length} Töne erkannt (${esc(midiName(lo))} bis ${esc(midiName(Math.max(...notes.map(n => n.m))))}).</div><div class="row"><button class="sm" id="rcPl">▶ Mit Band</button><button class="pri" id="rcUse">Übernehmen</button><button class="sm" id="rcAg">Nochmal</button></div>`;
              $('#rcPl', o).addEventListener('click', () => { const t = JSON.parse(JSON.stringify(s)); t.parts.find(x => x.id === p.id).mel = notes; AU.play(t, { mode: 'part', partId: p.id, loop: false }); });
              $('#rcUse', o).addEventListener('click', async () => { p.mel = notes; touch(s); if ($('#rcMemo', el).checked && R.blob) await MIC.saveMemo(R.blob, { dur: R.dur, name: 'Summen ' + p.name, songId: s.id, kind: 'summen' }); api.close(); toast('Melodie übernommen'); });
            }
            const ag = $('#rcAg', o); ag && ag.addEventListener('click', () => { o.innerHTML = ''; busy = false; $('#rcGo', el).disabled = false; st.textContent = 'Bereit'; });
          }
        };
        const band = mode === 'hum' && $('#rcBand', el) && $('#rcBand', el).checked;
        if (band) {
          const t2 = JSON.parse(JSON.stringify(s)); t2.bpm = bpm; const q = t2.parts.find(x => x.id === p.id); q.bars = nb; q.chords = q.chords.slice(0, nb); q.mel = []; q.drum = { ...(q.drum || {}), fill: 'aus' };
          await AU.play(t2, { mode: 'part', partId: p.id, loop: false, countIn: true, onStart: t => { t0 = t; endT = t + beats * sp; } });
          const iv = setInterval(() => { const now = AU.ctx.currentTime; if (now < t0) st.textContent = 'Einzählen …'; else { const b = Math.floor((now - t0) / sp); st.textContent = `Takt ${Math.floor(b / 4) + 1} / ${nb}${pitchShow ? ' · ' + midiName(Math.round(pitchShow)) : ''}`; } if (now > endT + 0.15) { clearInterval(iv); finish(); } }, 50);
        } else {
          AU.metro(bpm, true, (n, time) => {
            if (n === 4) { t0 = time; endT = t0 + beats * sp; }
            if (n < 4) st.textContent = 'Einzählen: ' + (4 - n);
          });
          const iv = setInterval(() => { const now = AU.ctx.currentTime; if (t0 != null && now >= t0) { const b = Math.floor((now - t0) / sp); st.innerHTML = `<span class="recdot"></span> Takt ${Math.min(nb, Math.floor(b / 4) + 1)} / ${nb}${pitchShow && mode !== 'chords' ? ' · ' + midiName(Math.round(pitchShow)) : ''}`; } if (endT && now > endT + 0.15) { clearInterval(iv); finish(); } }, 50);
          api.onclose = () => { clearInterval(iv); AU.metro(0, false); if (MIC.recording()) MIC.stopRec(); AU.stop(); view(); };
        }
      });
      api.onclose = () => { AU.metro(0, false); if (MIC.recording()) MIC.stopRec(); AU.stop(); view(); };
    });
  }
  // ---------- Melodie-Bausteine ----------
  function motifSheet(s, p) {
    if (!p.chords.some(Boolean)) { toast('Erst Akkorde setzen, dann passen sich die Bausteine daran an.'); return; }
    const K = keyOf(s, p); const center = /refrain|prechorus/.test(p.type) ? 66 : 61;
    const used = new Set((p.mel || []).map(n => Math.floor(n.t / 16)));
    let bar = 0; while (used.has(bar) && bar < p.bars - 1) bar++;
    let beat = 0, mirror = false, oct = 0, fA = 'frage', fB = 'antwort', pat = 'ABAB';
    const len = m => Math.ceil(((m.r || 0) + m.d.reduce((a, b) => a + b, 0)) / 16);
    const real = (m, st) => realizeMotif(m, { key: K, chordAt: t => chordAtStep(p, Math.min(t, p.bars * 16 - 1)), start: st, center, mirror, oct }).filter(n => n.t < p.bars * 16).map(n => ({ ...n, d: Math.min(n.d, p.bars * 16 - n.t) }));
    const put = (notes, a, b) => { p.mel = (p.mel || []).filter(n => n.t < a || n.t >= b).concat(notes).sort((x, y) => x.t - y.t); };
    const hear = (notes, a, bars) => { const t = JSON.parse(JSON.stringify(s)); const q = t.parts.find(x => x.id === p.id); const b0 = Math.floor(a / 16); const n = Math.min(p.bars - b0, Math.max(1, bars)); q.mel = (p.mel || []).filter(x => x.t < a || x.t >= a + n * 16).concat(notes).filter(x => x.t >= b0 * 16 && x.t < (b0 + n) * 16).map(x => ({ ...x, t: x.t - b0 * 16 })); q.chords = p.chords.slice(b0, b0 + n); q.bars = n; q.ov = {}; q.drum = { ...(q.drum || {}), fill: 'aus' }; AU.play(t, { mode: 'part', partId: q.id, loop: false }); };
    const sh = sheet('<div id="moB"></div>'); const box = $('#moB', sh.el);
    const draw = () => {
      const st = bar * 16 + beat * 4;
      box.innerHTML = `<h2>🧩 Melodie-Bausteine</h2><p class="small mute">Motiv aussuchen, anhören, einsetzen. Die Töne passen sich automatisch an die Akkorde im Teil „${esc(p.name)}“ an.</p>
        <div class="row"><span class="small">Wo:</span><select id="moBar" style="width:auto">${Array.from({ length: p.bars }, (_, i) => `<option value="${i}" ${i === bar ? 'selected' : ''}>Takt ${i + 1}${used.has(i) ? ' •' : ''} (${esc(firstChord(p.chords[i]) || '·')})</option>`).join('')}</select>${[0, 1, 2, 3].map(b => `<button class="chip ${beat === b ? 'on' : ''}" data-beat="${b}">${b + 1}</button>`).join('')}</div>
        <div class="row" style="margin-top:6px"><button class="chip ${mirror ? 'on' : ''}" id="moMi">↕ Spiegeln</button><button class="chip ${oct < 0 ? 'on' : ''}" id="moLo">Oktave ↓</button><button class="chip ${oct > 0 ? 'on' : ''}" id="moHi">Oktave ↑</button></div>
        <div class="list" style="margin-top:8px">${MOTIFS.map((m, i) => `<div style="padding:10px 2px"><div class="row nw">${motifSVG(m)}<b class="sp">${esc(m.n)}</b><span class="pill">${esc(m.tag)}</span></div><div class="small mute" style="margin:4px 0 6px">${esc(m.w)}</div><div class="row"><button class="sm" data-pl="${i}">▶ Anhören</button><button class="sm pri" data-in="${i}">Einsetzen</button><span class="mini">${len(m)} Takt${len(m) > 1 ? 'e' : ''}</span></div></div>`).join('')}</div>
        <h3 class="st" style="margin-top:12px">Ganzen Teil füllen</h3><p class="small mute">Zwei Bausteine im Wechsel über alle Zeilen. Wiederholung mit Abwechslung, so funktionieren die meisten Hooks.</p>
        <div class="g2"><div><label class="l">Baustein A</label><select id="moA">${MOTIFS.map(m => `<option value="${m.id}" ${m.id === fA ? 'selected' : ''}>${esc(m.n)}</option>`).join('')}</select></div><div><label class="l">Baustein B</label><select id="moBB">${MOTIFS.map(m => `<option value="${m.id}" ${m.id === fB ? 'selected' : ''}>${esc(m.n)}</option>`).join('')}</select></div></div>
        <div class="row" style="margin-top:6px">${['ABAB', 'AABA', 'AAAB'].map(x => `<button class="chip ${pat === x ? 'on' : ''}" data-pat="${x}">${x}</button>`).join('')}<span class="sp"></span><button class="sm" id="moFP">▶</button><button class="sm pri" id="moF">Teil füllen</button></div>`;
      $('#moBar', box).addEventListener('change', e => { bar = +e.target.value; draw(); });
      $$('[data-beat]', box).forEach(b => b.addEventListener('click', () => { beat = +b.dataset.beat; draw(); }));
      $('#moMi', box).addEventListener('click', () => { mirror = !mirror; draw(); });
      $('#moLo', box).addEventListener('click', () => { oct = oct < 0 ? 0 : -1; draw(); });
      $('#moHi', box).addEventListener('click', () => { oct = oct > 0 ? 0 : 1; draw(); });
      $$('[data-pl]', box).forEach(b => b.addEventListener('click', () => { const m = MOTIFS[+b.dataset.pl]; hear(real(m, st), bar * 16, len(m) + (beat ? 1 : 0)); }));
      $$('[data-in]', box).forEach(b => b.addEventListener('click', () => { const m = MOTIFS[+b.dataset.in]; const notes = real(m, st); if (!notes.length) return; const end = notes[notes.length - 1].t + notes[notes.length - 1].d; put(notes, st, end); touch(s); notes.forEach(n => used.add(Math.floor(n.t / 16))); toast(m.n + ' in Takt ' + (bar + 1) + ' eingesetzt'); bar = Math.min(p.bars - 1, Math.floor((end + 15) / 16)); beat = 0; draw(); }));
      $('#moA', box).addEventListener('change', e => fA = e.target.value); $('#moBB', box).addEventListener('change', e => fB = e.target.value);
      $$('[data-pat]', box).forEach(b => b.addEventListener('click', () => { pat = b.dataset.pat; draw(); }));
      const fillNotes = () => { const bpl = p.bpl || 2; const lines = Math.max(1, Math.ceil(p.bars / bpl)); let out = []; for (let L = 0; L < lines; L++) { const m = MOTIFS.find(x => x.id === (pat[L % 4] === 'A' ? fA : fB)); out = out.concat(real(m, L * bpl * 16).filter(n => n.t < (L + 1) * bpl * 16)); } return out; };
      $('#moFP', box).addEventListener('click', () => hear(fillNotes(), 0, p.bars));
      $('#moF', box).addEventListener('click', async () => { if ((p.mel || []).length && !(await ask('Teil füllen?', 'Die vorhandene Melodie in diesem Teil wird ersetzt.', 'Füllen'))) return; p.mel = fillNotes(); touch(s); toast('Teil gefüllt: ' + pat); sh.close(); });
    };
    sh.onclose = () => { AU.stop(); view(); };
    draw();
  }
  function checkSheet(s) {
    const H = theoryCheck(s); const ic = { warn: '⚠️', idee: '💡', ok: '👍' };
    const hasRefr = s.parts.some(p => p.type === 'refrain'); const hasKC = s.parts.some(p => p.key);
    sheet(`<h2>🔎 Theorie-Check</h2><p class="small mute">Die App schaut sich deinen ganzen Song an. Das sind Hinweise, keine Regeln. Wenn etwas Absicht ist: Rock'n'Roll!</p>
      ${H.map((h, i) => `<div class="hint ${h.lvl === 'ok' ? '' : 'why'}" style="${h.lvl === 'warn' ? 'border-color:#8a4a42;background:#2f2220;color:#ffd0c8' : ''}">${ic[h.lvl]} ${esc(h.t)}${h.part ? `<div style="margin-top:6px"><button class="sm" data-go="${h.part.id}">Zu ${esc(h.part.name)} ›</button></div>` : ''}</div>`).join('') || '<p>Nichts zu meckern. 🤘</p>'}
      ${hasRefr ? `<h3 class="st" style="margin-top:14px">🚀 Tonart-Sprung für den letzten Refrain</h3>
      <p class="small">Der letzte Refrain wird eine Stufe höher gespielt, der Klassiker für ein großes Finale. Mit „Anlauf“ kommt davor ein Takt mit der Dominante der neuen Tonart und ein Snare-Wirbel. Der bereitet das Ohr vor, sodass der Sprung nicht holpert.</p>
      ${hasKC ? '<p class="mini">Der Song hat schon einen Tonart-Sprung. Rückgängig: in der Song-Übersicht unter „Aufbau“ den hohen Refrain antippen und wieder durch den normalen ersetzen.</p>' : `<div class="g2"><button data-kc="1">+1 Halbton</button><button data-kc="2">+1 Ganzton</button><button data-kc="1p">+1 Halbton mit Anlauf</button><button class="pri" data-kc="2p">+1 Ganzton mit Anlauf</button></div>`}` : ''}`, (el, api) => {
      $$('[data-go]', el).forEach(b => b.addEventListener('click', () => { api.close(); S.part = b.dataset.go; go('musik'); }));
      $$('[data-kc]', el).forEach(b => b.addEventListener('click', () => { const v = b.dataset.kc; const np = keyChange(s, parseInt(v), v.endsWith('p')); if (!np) { toast('Kein Refrain im Ablauf gefunden.'); return; } touch(s); api.close(); S.part = np.id; toast('Letzter Refrain jetzt in ' + keyName(np.key) + ' 🚀'); go('musik'); }));
    });
  }
  return { view, checkSheet };
})();
function chordAtStep(p, t) { const b = Math.floor(t / 16), st = t % 16; return AU.chordAt(p, Math.min(b, p.bars - 1), st) || ''; }

// ---------- Klavierrolle (Balken) ----------
const Roll = (() => {
  const SW = 14, RH = 11; let sel = -1, cur = null; const R = { add: false };
  function draw(s, p) {
    const box = $('#roll'); if (!box) return; cur = { s, p };
    const mel = p.mel || []; const steps = p.bars * 16;
    const ms = mel.map(n => n.m); const lo = Math.min(52, ...ms) - 2, hi = Math.max(71, ...ms) + 2; const rows = hi - lo + 1;
    const sylL = W.sylls((p.lyrics || '').replace(/\n/g, ' '), s.lang === 'en' ? 'en' : 'de');
    const K = keyOf(s, p); const sc = scalePCs(K);
    let h = `<div style="display:flex"><div style="flex:none;width:30px;position:relative;height:${rows * RH + 16}px">${Array.from({ length: rows }, (_, i) => { const m = hi - i; return m % 12 === K.root ? `<div class="mini" style="position:absolute;top:${i * RH - 3}px;font-size:9px">${midiName(m)}</div>` : ''; }).join('')}</div>
      <div style="overflow-x:auto;flex:1" id="rollSc"><div class="roll" id="rollG" style="width:${steps * SW}px;height:${rows * RH + 16}px">`;
    for (let i = 0; i < rows; i++) { const m = hi - i; const inS = sc.includes(m % 12); h += `<div style="position:absolute;left:0;right:0;top:${i * RH}px;height:${RH}px;background:${m % 12 === K.root ? '#2f2a22' : inS ? '#26282a' : '#1f2022'}"></div>`; }
    for (let b = 0; b < p.bars; b++) { const ch = firstChord(p.chords[b]) || (b ? firstChord(p.chords.slice(0, b).filter(Boolean).slice(-1)[0]) : ''); const pcs = ch ? chordPCs(ch) : []; for (let m = lo; m <= hi; m++) if (pcs.includes(md(m))) h += `<div style="position:absolute;left:${b * 16 * SW}px;width:${16 * SW}px;top:${(hi - m) * RH}px;height:${RH}px;background:rgba(111,207,106,.13)"></div>`; }
    for (let b = 0; b <= p.bars; b++) h += `<div style="position:absolute;top:0;bottom:16px;left:${b * 16 * SW}px;width:1px;background:#555"></div>` + (b < p.bars ? `<div class="mini" style="position:absolute;left:${b * 16 * SW + 3}px;bottom:0;font-size:10px;color:var(--chord)">${esc((p.chords[b] || '').split(' ')[0])}</div>` : '');
    for (let q = 0; q < steps; q += 4) if (q % 16) h += `<div style="position:absolute;top:0;bottom:16px;left:${q * SW}px;width:1px;background:#3a3c3f"></div>`;
    mel.forEach((n, i) => { const chN = chordAtStep(p, n.t); const role = noteRole(n.m, chN, K); h += `<div class="note ${i === sel ? 'sel' : ''}" data-n="${i}" style="${i === sel ? '' : `background:${role.cls === 'ct' ? '#4caf50' : role.cls === 'sc' ? '#d9a33a' : '#d9342b'};border-color:${role.cls === 'ct' ? '#8fe08f' : role.cls === 'sc' ? '#f2c94c' : '#ff8a7f'};`}left:${n.t * SW + 1}px;width:${n.d * SW - 2}px;top:${(hi - n.m) * RH + 1}px;height:${RH - 2}px"></div><div style="position:absolute;left:${n.t * SW}px;top:${(hi - n.m) * RH - 12}px;font-size:10px;color:#ddd;pointer-events:none;white-space:nowrap">${esc(sylL[i] ? sylL[i].txt : '')}</div>`; });
    h += `<div id="rollPos" style="position:absolute;top:0;bottom:16px;width:2px;background:var(--chord);display:none"></div></div></div></div>`;
    h += `<div class="mini" style="margin-top:4px"><span style="color:#4caf50">■</span> Akkordton (stabil) · <span style="color:#d9a33a">■</span> Tonleiterton (Durchgang) · <span style="color:#d9342b">■</span> fremd (reibt) · grüne Streifen = Töne des Akkords im Takt</div>`;
    box.innerHTML = h;
    const G = $('#rollG');
    G.addEventListener('click', e => {
      const nEl = e.target.closest('.note');
      if (nEl) { sel = +nEl.dataset.n; AU.notePreview(mel[sel].m); draw(s, p); tools(); return; }
      if (!R.add) { sel = -1; draw(s, p); tools(); return; }
      const rc = G.getBoundingClientRect(); const t = Math.floor((e.clientX - rc.left) / SW / 2) * 2; const m = hi - Math.floor((e.clientY - rc.top) / RH);
      if (t >= steps || m < lo || m > hi) return;
      p.mel = (p.mel || []).filter(n => !(n.t <= t && n.t + n.d > t)); p.mel.push({ t, d: 2, m }); p.mel.sort((a, b) => a.t - b.t); sel = p.mel.findIndex(n => n.t === t); AU.notePreview(m); touch(s); draw(s, p); tools();
    });
    tools();
    if (sel >= 0 && mel[sel]) { const sc2 = $('#rollSc'); const x = mel[sel].t * SW; if (x < sc2.scrollLeft || x > sc2.scrollLeft + sc2.clientWidth - 40) sc2.scrollLeft = x - 40; }
  }
  function tools() {
    const t = $('#rollTools'); if (!t || !cur) return; const { s, p } = cur; const n = (p.mel || [])[sel];
    if (!n) { t.innerHTML = ''; return; }
    const role = noteRole(n.m, chordAtStep(p, n.t), keyOf(s, p));
    t.innerHTML = `<div class="small" style="width:100%;color:${role.cls === 'ct' ? '#8fe08f' : role.cls === 'sc' ? '#f2c94c' : '#ff8a7f'}">${esc(role.t)}</div><span class="small"><b>${esc(midiName(n.m))}</b></span><button class="sm" data-a="up">↑</button><button class="sm" data-a="dn">↓</button><button class="sm" data-a="l">←</button><button class="sm" data-a="r">→</button><button class="sm" data-a="s">kürzer</button><button class="sm" data-a="w">länger</button><button class="sm" data-a="x" style="color:var(--bad)">✕</button>`;
    $$('[data-a]', t).forEach(b => b.addEventListener('click', () => {
      const a = b.dataset.a; const steps = p.bars * 16;
      if (a === 'up') n.m++; if (a === 'dn') n.m--; if (a === 'l') n.t = Math.max(0, n.t - 1); if (a === 'r') n.t = Math.min(steps - 1, n.t + 1);
      if (a === 's') n.d = Math.max(1, n.d - 1); if (a === 'w') n.d = Math.min(32, n.d + 1);
      if (a === 'x') { p.mel.splice(sel, 1); sel = -1; } else { p.mel.sort((x, y) => x.t - y.t); sel = p.mel.indexOf(n); AU.notePreview(n.m); }
      touch(s); draw(s, p);
    }));
  }
  function mark(m) { const x = $('#rollPos'); if (!x || !cur) return; if (m.stop || m.part !== cur.p.id) { x.style.display = 'none'; return; } x.style.display = 'block'; x.style.left = (m.bar * 16 * SW) + 'px'; }
  R.draw = draw; R.mark = mark; return R;
})();
