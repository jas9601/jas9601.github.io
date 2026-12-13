// Krachkladde – Arranger: Takt für Takt Bausteine setzen (Fills, Beats, Gitarre, Bass, Extras), pro Teil oder als Song-Zeitleiste
'use strict';
const ARR = (() => {
  const TR = [['chord', 'Akkord'], ['drum', 'Drums'], ['fill', 'Fill'], ['gtr', 'Gitarre'], ['bass', 'Bass'], ['x', 'Extras']];
  const POS = [[0, 'Ganzer Takt'], [8, 'Ab Schlag 3'], [12, 'Nur Schlag 4']];
  const posShort = at => at === 12 ? 'nur 4' : at === 8 ? 'ab 3' : 'ganz';
  const ovOf = (p, b) => (p.ov && p.ov[b]) || {};
  const setOv = (p, b, o) => { p.ov = p.ov || {}; const c = Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== false)); if (Object.keys(c).length) p.ov[b] = c; else delete p.ov[b]; };
  const shortN = n => String(n || '').replace(/\s*\(.*\)/, '').replace('Punk-Achtel', 'Achtel').slice(0, 14);
  function autoFill(p, b) { const m = (p.drum && p.drum.fill) || 'teil'; if (m === 'aus' || m === 'manuell' || p.bars < 2) return false; return b === p.bars - 1 || (m === 'oft' && (b + 1) % 4 === 0); }
  function label(s, p, b, tr) {
    const o = ovOf(p, b);
    if (tr === 'chord') return { t: p.chords[b] || '·', own: true, cls: 'chord' };
    if (tr === 'drum') return o.d ? { t: shortN(AU.drumPattern(o.d).n), own: true } : { t: b === 0 ? shortN(AU.drumPattern(p.drum && p.drum.pat).n) : '–', own: false };
    if (tr === 'fill') { if (o.f === 'none') return { t: 'kein', own: true }; if (o.f) return { t: shortN(AU.FILLS[o.f.id] && AU.FILLS[o.f.id].n) + ' · ' + posShort(o.f.at), own: true }; return autoFill(p, b) ? { t: 'auto', own: false } : { t: '–', own: false }; }
    if (tr === 'gtr') { const parts = []; if (o.g) parts.push(shortN(AU.GP[o.g].n)); if (o.t) parts.push(AU.TONES[o.t].n); return parts.length ? { t: parts.join(' · '), own: true } : { t: b === 0 ? shortN((AU.GP[(p.gtr && p.gtr.pat) || 'achtel'] || {}).n) : '–', own: false }; }
    if (tr === 'bass') return o.b ? { t: shortN(AU.BP[o.b]), own: true } : { t: b === 0 ? shortN(AU.BP[p.bass || 'achtel']) : '–', own: false };
    if (tr === 'x') { const L = []; if (o.x) L.push({ stop: '✋ Stopp', pause: '🤫 Pause', drums: '🥁 Break', gtr: '🎸 allein', sticks: '🥢 Sticks' }[o.x]); if (o.c) L.push('💥'); if (o.fb) L.push('〰️'); return L.length ? { t: L.join(' '), own: true } : { t: '–', own: false }; }
  }
  // Raster für eine Liste von Abschnitten [{p, si0}] (si0 = Index des ersten Takts im Song-Ablauf)
  function grid(s, segs) {
    const W = 74; const cols = segs.reduce((a, g) => a + g.p.bars, 0);
    let h = `<div style="overflow-x:auto;border-radius:10px;border:1px solid var(--line)" class="arrsc"><table style="border-collapse:separate;border-spacing:0;table-layout:fixed;width:${86 + cols * W}px">`;
    if (segs.length > 1) h += `<tr><th style="position:sticky;left:0;background:var(--bg2);z-index:2;width:86px"></th>${segs.map(g => `<th colspan="${g.p.bars}" style="text-align:left;padding:4px 6px;font-size:12px;border-left:2px solid #666;background:${PART_CLASS[g.p.type] === 'c' ? '#3b3420' : PART_CLASS[g.p.type] === 'b' ? '#22303f' : '#3b2624'}">${esc(g.p.name)}</th>`).join('')}</tr>`;
    h += `<tr><th style="position:sticky;left:0;background:var(--bg2);z-index:2;width:86px"></th>${segs.map(g => Array.from({ length: g.p.bars }, (_, b) => `<th class="mini" style="font-weight:600;padding:2px;${b === 0 ? 'border-left:2px solid #666' : ''}">T${b + 1}</th>`).join('')).join('')}</tr>`;
    for (const [tr, n] of TR) {
      h += `<tr><th style="position:sticky;left:0;background:var(--bg2);z-index:1;text-align:left;font-size:12px;padding:0 6px;width:86px">${n}</th>`;
      segs.forEach(g => { for (let b = 0; b < g.p.bars; b++) { const L = label(s, g.p, b, tr); h += `<td style="padding:2px;${b === 0 ? 'border-left:2px solid #666' : ''}"><button class="acell" data-p="${g.p.id}" data-b="${b}" data-tr="${tr}" data-si="${g.si0 + b}" style="width:100%;min-height:40px;padding:2px 3px;font-size:11px;line-height:1.15;border-radius:6px;${L.own ? (tr === 'chord' ? 'color:var(--chord);font-size:13px;' : 'background:#4a2f2b;border-color:#8a4a42;color:#fff;') : 'color:#777;'}">${esc(L.t)}</button></td>`; } });
      h += '</tr>';
    }
    return h + '</table></div>';
  }
  function bind(el, s, rerender) {
    $$('.acell', el).forEach(c => c.addEventListener('click', () => {
      const p = s.parts.find(x => x.id === c.dataset.p); const b = +c.dataset.b; const tr = c.dataset.tr;
      if (tr === 'chord') { S.part = p.id; if (S.view !== 'musik') go('musik'); setTimeout(() => { const bb = $(`#bars .bar[data-bar="${b}"]`); bb && bb.click(); }, 50); return; }
      edit(s, p, b, tr, rerender);
    }));
  }
  function mark(m) {
    $$('.acell.now').forEach(x => { x.classList.remove('now'); x.style.outline = ''; });
    if (m.stop || m.si == null) return;
    $$(`.acell[data-si="${m.si}"]`).forEach(x => { x.classList.add('now'); x.style.outline = '2px solid var(--tape)'; });
    const one = $(`.acell[data-si="${m.si}"]`); if (one) { const sc = one.closest('.arrsc'); if (sc) { const x = one.parentElement.offsetLeft - 90; if (x < sc.scrollLeft || x > sc.scrollLeft + sc.clientWidth - 80) sc.scrollLeft = Math.max(0, x - 40); } }
  }
  // Einen Ausschnitt eines Teils als Mini-Song (zum Vorhören)
  function slice(s, p, from, n, ovPatch) {
    const t = JSON.parse(JSON.stringify(s)); const q = t.parts.find(x => x.id === p.id); const ov = {};
    for (let i = 0; i < n; i++) { const src = (p.ov || {})[from + i]; if (src) ov[i] = JSON.parse(JSON.stringify(src)); }
    if (ovPatch) Object.assign(ov, ovPatch);
    q.ov = ov; q.chords = Array.from({ length: n }, (_, i) => p.chords[from + i] || p.chords[Math.max(0, Math.min(p.bars - 1, from + i))] || ''); q.mel = (p.mel || []).filter(m => m.t >= from * 16 && m.t < (from + n) * 16).map(m => ({ ...m, t: m.t - from * 16 })); q.bars = n; q.drum = { ...(q.drum || {}), fill: 'manuell' };
    return { song: t, id: q.id };
  }
  function hear(s, p, b, patch) { const from = Math.max(0, b - 1); const n = Math.min(p.bars - from, b - from + 2) || 1; const x = slice(s, p, from, n, patch ? { [b - from]: patch } : null); AU.play(x.song, { mode: 'part', partId: x.id, loop: false }); }
  function edit(s, p, b, tr, done) {
    const o = { ...ovOf(p, b) };
    const save = () => { setOv(p, b, o); touch(s); };
    const T = { drum: 'Drums', fill: 'Fill', gtr: 'Gitarre', bass: 'Bass', x: 'Extras' }[tr];
    const sh = sheet(`<div class="row nw"><h2 class="sp" style="margin:0">${esc(p.name)} · Takt ${b + 1} · ${T}</h2></div><div id="aeB"></div>
      <div class="row" style="margin-top:12px"><button class="sm" id="aeH">▶ Takt anhören</button><button class="sm gh" id="aeR">Takt zurücksetzen</button><span class="sp"></span><button class="pri" data-close>Fertig</button></div>`, (el, api) => {
      const box = $('#aeB', el);
      const opt = (key, val, txt, sel, extra = '') => `<div class="item" data-k="${key}" data-v="${esc(val)}" style="${sel ? 'background:#3a2a26;border-radius:8px' : ''}"><span style="width:20px">${sel ? '✓' : ''}</span><span class="sp small">${txt}</span>${extra}</div>`;
      const draw = () => {
        let h = '';
        if (tr === 'fill') {
          const cur = o.f === 'none' ? 'none' : o.f ? o.f.id : '';
          h += `<p class="mini">Fill = kleines Drum-Solo, das in den nächsten Takt führt. Wähle Fill und Position.</p><div class="chips" style="margin-bottom:8px">${POS.map(([a, n]) => `<button class="chip ${(o.f && o.f !== 'none' ? o.f.at : 8) === a ? 'on' : ''}" data-pos="${a}">${n}</button>`).join('')}</div>`;
          h += `<div class="list">${opt('f', '', 'Automatisch (wie im Teil eingestellt)', !cur)}${opt('f', 'none', 'Kein Fill', cur === 'none')}${Object.entries(AU.FILLS).filter(([, f]) => !f.hide).map(([k, f]) => opt('f', k, esc(f.n), cur === k, `<button class="sm" data-pv="${k}">▶</button>`)).join('')}</div>`;
        }
        if (tr === 'drum') {
          const own = LS.get('beats', []).filter(x => x.id !== '__tmp');
          h += `<div class="list">${opt('d', '', 'Wie im Teil (' + esc(AU.drumPattern(p.drum && p.drum.pat).n) + ')', !o.d)}${Object.entries(AU.DP).map(([k, d]) => opt('d', k, esc(d.n) + ` <span class="mini">${esc(GENRES[d.g] || '')}</span>`, o.d === k)).join('')}${own.map(x => opt('d', 'u:' + x.id, '⭐ ' + esc(x.n), o.d === 'u:' + x.id)).join('')}</div>`;
        }
        if (tr === 'gtr') {
          h += `<label class="l">Klang</label><div class="chips">${[['', 'Wie im Teil'], ...Object.entries(AU.TONES).map(([k, v]) => [k, v.n])].map(([k, n]) => `<button class="chip ${(o.t || '') === k ? 'on' : ''}" data-tone="${k}">${n}</button>`).join('')}</div><label class="l">Spielweise</label>`;
          h += `<div class="list">${opt('g', '', 'Wie im Teil (' + esc((AU.GP[(p.gtr && p.gtr.pat) || 'achtel'] || {}).n) + ')', !o.g)}${Object.entries(AU.GP).map(([k, g]) => opt('g', k, esc(g.n), o.g === k)).join('')}</div>`;
        }
        if (tr === 'bass') h += `<div class="list">${opt('b', '', 'Wie im Teil (' + esc(AU.BP[p.bass || 'achtel']) + ')', !o.b)}${Object.entries(AU.BP).map(([k, n]) => opt('b', k, esc(n), o.b === k)).join('')}</div>`;
        if (tr === 'x') {
          h += `<p class="mini">Besondere Momente für diesen Takt.</p><div class="list">${opt('x', '', 'Nichts Besonderes', !o.x)}${Object.entries(AU.EXTRAS).map(([k, n]) => opt('x', k, esc(n), o.x === k)).join('')}</div>
          <label class="l" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="xC" ${o.c ? 'checked' : ''}> 💥 Crash auf die 1</label>
          <label class="l" style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="xF" ${o.fb ? 'checked' : ''}> 〰️ Feedback-Quietschen (Verstärker-Pfeifen)</label>`;
        }
        box.innerHTML = h;
        $$('[data-k]', box).forEach(i => i.addEventListener('click', e => {
          if (e.target.closest('[data-pv]')) return;
          const k = i.dataset.k, v = i.dataset.v;
          if (k === 'f') o.f = v === '' ? undefined : v === 'none' ? 'none' : { id: v, at: (o.f && o.f !== 'none') ? o.f.at : 8 };
          else o[k] = v || undefined;
          save(); draw(); if (k !== 'x' || v) hear(s, p, b);
        }));
        $$('[data-pv]', box).forEach(x => x.addEventListener('click', () => hear(s, p, b, { ...o, f: { id: x.dataset.pv, at: (o.f && o.f !== 'none') ? o.f.at : 8 } })));
        $$('[data-pos]', box).forEach(x => x.addEventListener('click', () => { const a = +x.dataset.pos; if (o.f && o.f !== 'none') { o.f = { ...o.f, at: a }; save(); hear(s, p, b); } else { o.f = { id: 'tom', at: a }; save(); hear(s, p, b); } draw(); }));
        $$('[data-tone]', box).forEach(x => x.addEventListener('click', () => { o.t = x.dataset.tone || undefined; save(); draw(); hear(s, p, b); }));
        const xc = $('#xC', box); xc && xc.addEventListener('change', () => { o.c = xc.checked || undefined; save(); });
        const xf = $('#xF', box); xf && xf.addEventListener('change', () => { o.fb = xf.checked || undefined; save(); if (o.fb) hear(s, p, b); });
      };
      $('#aeH', el).addEventListener('click', () => hear(s, p, b));
      $('#aeR', el).addEventListener('click', () => { Object.keys(o).forEach(k => delete o[k]); save(); draw(); toast('Takt zurückgesetzt'); });
      api.onclose = () => { AU.stop(); done && done(); };
      draw();
    });
  }
  // Ansicht im Musik-Bereich (ein Teil)
  function partCard(s, p) {
    const n = Object.keys(p.ov || {}).length;
    return `<div class="card" id="arrCard"><div class="row"><span class="tape g">Arranger</span><span class="sp mini">${n ? n + ' Takte angepasst' : 'Takt für Takt Bausteine setzen'}</span><button class="sm" id="arrSong">🎞 Ganzer Song</button></div>
      <div id="arrG" style="margin-top:8px">${grid(s, [{ p, si0: 0 }])}</div>
      <p class="mini">Feld antippen = Baustein wählen. Grau = übernimmt die Einstellung des Teils, rot = von dir gesetzt. Kommt ein Teil mehrmals im Song vor (z. B. Refrain), gilt die Änderung überall.</p></div>`;
  }
  function bindPart(s, p, rerender) {
    const el = $('#arrCard'); if (!el) return; bind(el, s, () => { $('#arrG').innerHTML = grid(s, [{ p, si0: 0 }]); bindPart(s, p, rerender); });
    $('#arrSong', el).addEventListener('click', () => songView(s));
  }
  // Ganzer Song als Zeitleiste
  function songView(s) {
    const order = (s.arr && s.arr.length ? s.arr : s.parts.map(p => p.id)).map(id => s.parts.find(p => p.id === id)).filter(Boolean);
    const segs = []; let si = 0; order.forEach(p => { segs.push({ p, si0: si }); si += p.bars; });
    const sh = sheet(`<div class="row nw"><h2 class="sp" style="margin:0">Song-Zeitleiste</h2><button class="pri" id="svP">▶ Abspielen</button></div><p class="mini">${order.length} Teile, ${si} Takte. Nach rechts wischen für mehr.</p><div id="svG"></div><div class="row" style="margin-top:10px"><span class="sp"></span><button data-close>Schließen</button></div>`, (el, api) => {
      const draw = () => { $('#svG', el).innerHTML = grid(s, segs); bind($('#svG', el), s, draw); };
      $('#svP', el).addEventListener('click', async () => { if (AU.playing()) { AU.stop(); $('#svP', el).textContent = '▶ Abspielen'; return; } $('#svP', el).textContent = '■ Stopp'; await AU.play(s, { mode: 'song', loop: false, onBar: m => { mark(m); barMark(m); if (m.stop) { const b = $('#svP', el); if (b) b.textContent = '▶ Abspielen'; } } }); });
      api.onclose = () => { AU.stop(); if (S.view === 'musik') go('musik', null, true); };
      draw();
    });
    sh.el.style.maxHeight = '94vh';
  }
  return { partCard, bindPart, songView, mark, autoFill };
})();
