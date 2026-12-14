// Krachkladde – Texten: Editor, Takt-Ansicht, Silben-Ampel, Reime, Schlauer klingen, Wortspiel, Perspektive, Feedback, Notbremse, Flow
'use strict';
const RH_COL = ['#f2c94c', '#6aa9ff', '#6fcf6a', '#ff8a7f', '#c58bff', '#56d6d6', '#f2994a', '#e0e0e0'];
function curPart(s = song()) { if (!s) return null; let p = s.parts.find(x => x.id === S.part); if (!p) { p = s.parts.find(x => x.id === (s.arr || [])[0]) || s.parts[0]; S.part = p && p.id; } return p; }
function partChips(s, onPick, extra = '') {
  return `<div class="tabs" id="pchips">${s.parts.map(p => `<button class="${p.id === S.part ? 'on' : ''}" data-pid="${p.id}">${esc(p.name)}</button>`).join('')}<button data-pid="+">＋</button>${extra}</div>`;
}
function bindChips(el, s, rerender) {
  $$('#pchips [data-pid]', el).forEach(b => b.addEventListener('click', () => { if (b.dataset.pid === '+') { newPartDialog(s, () => rerender()); return; } S.part = b.dataset.pid; rerender(); }));
  const on = $('#pchips .on', el); if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
}
function sylCap(s, p) {
  const bpm = s.bpm || 120; const rap = p.type === 'rap';
  const perBar = rap ? (bpm <= 105 ? 12 : bpm <= 140 ? 9 : 7) : (bpm <= 90 ? 8 : bpm <= 130 ? 7 : bpm <= 170 ? 6 : 5);
  return perBar * (p.bpl || 2);
}
function partMenu(s, p, done) {
  sheet(`<h2>${esc(p.name)}</h2><label class="l">Name</label><input id="pmN" value="${esc(p.name)}">
   <div class="g2"><div><label class="l">Art</label><select id="pmT">${Object.entries(PART_TYPES).map(([k, v]) => `<option value="${k}" ${p.type === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
   <div><label class="l">Takte</label><select id="pmB">${[1, 2, 4, 6, 8, 12, 16, 24, 32].map(n => `<option ${p.bars === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
   <div class="g2" style="margin-top:12px"><button id="pmD">⧉ Duplizieren</button><button id="pmC">Text kopieren von …</button><button id="pmX" style="color:var(--bad)">Teil löschen</button><button class="pri" data-close>Fertig</button></div>`, (el, api) => {
    $('#pmN', el).addEventListener('input', e => { p.name = e.target.value || 'Teil'; touch(s, false); });
    $('#pmT', el).addEventListener('change', e => { p.type = e.target.value; touch(s); });
    $('#pmB', el).addEventListener('change', e => { const n = +e.target.value; p.chords = Array.from({ length: n }, (_, i) => p.chords[i] ?? p.chords[i % Math.max(1, p.bars)] ?? ''); p.bars = n; p.mel = (p.mel || []).filter(x => x.t < n * 16); touch(s); });
    $('#pmD', el).addEventListener('click', () => { const c = JSON.parse(JSON.stringify(p)); c.id = uid(); c.name = p.name + ' (Kopie)'; s.parts.splice(s.parts.indexOf(p) + 1, 0, c); if (s.arr && s.arr.length) { const i = s.arr.lastIndexOf(p.id); s.arr.splice(i + 1, 0, c.id); } S.part = c.id; touch(s); api.close(); done(); });
    $('#pmC', el).addEventListener('click', () => sheet(`<h2>Text übernehmen von</h2><div class="list">${s.parts.filter(x => x !== p && x.lyrics).map(x => `<div class="item" data-x="${x.id}"><b class="sp">${esc(x.name)}</b></div>`).join('') || '<p class="mini">Kein anderer Teil hat Text.</p>'}</div>`, (e2, a2) => $$('[data-x]', e2).forEach(i => i.addEventListener('click', () => { p.lyrics = s.parts.find(x => x.id === i.dataset.x).lyrics; touch(s); a2.close(); api.close(); done(); }))));
    $('#pmX', el).addEventListener('click', async () => { if (!(await ask('Teil löschen?', `„${esc(p.name)}“ mit Text und Akkorden löschen?`, 'Löschen'))) return; s.parts = s.parts.filter(x => x !== p); s.arr = (s.arr || []).filter(x => x !== p.id); S.part = null; touch(s); api.close(); done(); });
    api.onclose = done;
  });
}

const TX = (() => {
  let ta = null, lastSel = 0, dict = null;
  function view() {
    const el = $('#view'); if (needSong(el)) return; const s = song(); const p = curPart(s); if (!p) { el.innerHTML = '<div class="empty">Keine Teile. <button id="np">+ Teil</button></div>'; $('#np').addEventListener('click', () => newPartDialog(s, view)); return; }
    const cls = PART_CLASS[p.type] || '';
    el.innerHTML = partChips(s) + `
    <div class="part ${cls}">
      <div class="row nw"><span class="tape ${cls === 'c' ? 'y' : cls === 'o' || cls === 'b' ? 'g' : ''}">${esc(p.name)}</span><span class="sp mini">${p.bars} Takte · ${esc(PART_TYPES[p.type] || '')}</span><button class="ic gh" id="pPlay" aria-label="Teil abspielen">▶</button><button class="ic gh" id="pMenu" aria-label="Teil bearbeiten">⋯</button></div>
      <button class="gh" id="toMusik" style="width:100%;text-align:left;padding:6px 8px;margin:6px 0 4px;min-height:40px;border:1px dashed var(--line)"><span class="mini">${(p.chords || []).filter(Boolean).length ? 'Akkorde: <span class="chord">' + esc(p.chords.slice(0, 8).join(' · ')) + (p.bars > 8 ? ' …' : '') + '</span>' : 'Noch keine Akkorde'}</span><span class="mini" style="float:right;color:var(--chord)">🎵 Akkorde & Sound ›</span></button>
      <textarea id="lyr" class="lyr" rows="${Math.max(6, (p.lyrics || '').split('\n').length + 2)}" placeholder="Hier kommt dein Text hin.\nEine Zeile pro Gesangszeile.\nLeere Zeile = Pause.">${esc(p.lyrics || '')}</textarea>
      <div class="chips" id="tools" style="margin-top:8px">
        ${MIC.hasSR ? '<button class="chip" id="tDict">🎤 Diktat</button>' : ''}
        <button class="chip" id="tRh">🔤 Reime</button><button class="chip" id="tBo">🧠 Schlauer</button><button class="chip" id="tWs">🎭 Wortspiel</button>
        <button class="chip" id="tPe">👀 Perspektive</button><button class="chip" id="tFb">🩺 Feedback</button><button class="chip" id="tFl">🥁 Flow</button><button class="chip" id="tNb">🆘 Notbremse</button>${s.ramones ? '<button class="chip y" id="tRa">🤘 Ramones-Kiste</button>' : ''}
      </div>
      <div class="lines" id="ana"></div>
    </div>
    <details class="card" id="taktD"><summary>📏 Takt-Ansicht</summary><div class="row" style="margin:6px 0"><span class="small">Takte pro Zeile</span>${[1, 2, 4].map(n => `<button class="chip ${p.bpl === n ? 'on' : ''}" data-bpl="${n}">${n}</button>`).join('')}</div><div id="takt"></div></details>
    <details class="card"><summary>💬 Notizen zum Song</summary><textarea id="sNotes" rows="3" placeholder="Ideen, Bilder, Stichworte …">${esc(s.notes || '')}</textarea></details>`;
    bindChips(el, s, view);
    ta = $('#lyr');
    const upd = deb(() => analyse(s, p), 160);
    ta.addEventListener('input', () => { p.lyrics = ta.value; touch(s); upd(); ta.rows = Math.max(6, ta.value.split('\n').length + 2); });
    ['click', 'keyup', 'select', 'focus'].forEach(ev => ta.addEventListener(ev, () => { lastSel = ta.selectionStart; markLine(); }));
    $('#pMenu').addEventListener('click', () => partMenu(s, p, view));
    $('#toMusik').addEventListener('click', () => go('musik'));
    $('#pPlay').addEventListener('click', async () => { if (AU.playing()) { AU.stop(); $('#pPlay').textContent = '▶'; return; } $('#pPlay').textContent = '■'; await AU.play(s, { mode: 'part', partId: p.id, loop: true, onBar: m => { barMark(m); if (m.stop) { const b = $('#pPlay'); if (b) b.textContent = '▶'; } } }); });
    const dB = $('#tDict'); dB && dB.addEventListener('click', () => { dict = MIC.dictate(ta, s.lang === 'en' ? 'en-US' : 'de-DE', on => { dB.classList.toggle('on', on); dB.innerHTML = on ? '<span class="recdot"></span> Stopp' : '🎤 Diktat'; }); });
    $('#tRh').addEventListener('click', () => rhymeSheet(W.lastWord(line().text) || ''));
    $('#tBo').addEventListener('click', () => booster(s, p));
    $('#tWs').addEventListener('click', () => wortspiel(s));
    $('#tPe').addEventListener('click', () => perspektive(s, p));
    $('#tFb').addEventListener('click', () => feedback(s, p));
    $('#tFl').addEventListener('click', () => flow(s, p));
    $('#tNb').addEventListener('click', () => notbremse(s, p));
    const ra = $('#tRa'); ra && ra.addEventListener('click', () => RAM.kit(s));
    $$('[data-bpl]').forEach(b => b.addEventListener('click', () => { p.bpl = +b.dataset.bpl; touch(s); $$('[data-bpl]').forEach(x => x.classList.toggle('on', x === b)); analyse(s, p); }));
    $('#taktD').addEventListener('toggle', () => analyse(s, p));
    $('#sNotes').addEventListener('input', e => { s.notes = e.target.value; touch(s, false); });
    analyse(s, p);
    W.ready(s.lang === 'en' ? 'en' : s.lang === 'mix' ? 'mix' : 'de').then(() => analyse(s, p));
  }
  function line() {
    if (!ta) return { i: 0, text: '' }; const v = ta.value; const pos = lastSel ?? ta.selectionStart ?? v.length;
    const start = v.lastIndexOf('\n', pos - 1) + 1; let end = v.indexOf('\n', pos); if (end < 0) end = v.length;
    const i = v.slice(0, start).split('\n').length - 1; return { i, text: v.slice(start, end), start, end };
  }
  function markLine() { const L = line(); $$('#ana .ln').forEach(x => x.style.background = +x.dataset.i === L.i ? '#3a3326' : ''); }
  function analyse(s, p) {
    const box = $('#ana'); if (!box) return; const lang = s.lang || 'de';
    const all = (p.lyrics || '').split('\n'); const lines = all.map((t, i) => ({ t, i })).filter(x => x.t.trim());
    if (!lines.length) { box.innerHTML = `<div class="mini">Tipp: Erst mal drauflos schreiben. Silben, Reime und Takte zeigt die App hier automatisch.</div>`; renderTakt(s, p, []); return; }
    const sch = W.scheme(lines.map(x => x.t), lang === 'en' ? 'en' : lang === 'mix' ? 'mix' : 'de');
    const cap = sylCap(s, p); const bpl = p.bpl || 2;
    const syl = lines.map(x => W.lineSyl(x.t, lang === 'en' ? 'en' : lang === 'mix' ? 'mix' : 'de'));
    const colors = {}; let ci = 0;
    const rows = lines.map((x, k) => {
      const n = syl[k]; const r = n / cap; const amp = r > 1.15 ? 'bad' : r > 0.92 ? 'warn' : 'ok';
      const letter = sch[k]; if (letter && letter !== '·' && !colors[letter[0]]) colors[letter[0]] = RH_COL[ci++ % RH_COL.length];
      const bar0 = k * bpl + 1; const over = (k + 1) * bpl > p.bars;
      const partner = sch[k] && sch[k] !== '·' ? sch.findIndex((l, j) => j < k && l && l[0] === sch[k][0]) : -1;
      const diff = partner >= 0 ? n - syl[partner] : 0;
      return `<div class="ln" data-i="${x.i}"><span class="rh" style="background:${letter && letter !== '·' ? colors[letter[0]] : '#555'}">${esc(letter || '·')}</span><span class="t">${esc(x.t)}</span><span title="Silben"><span class="amp ${amp}"></span>${n}${Math.abs(diff) >= 3 ? `<span style="color:var(--warn)"> (${diff > 0 ? '+' : ''}${diff})</span>` : ''}</span><span class="mini" style="min-width:52px;text-align:right;${over ? 'color:var(--warn)' : ''}">T${bar0}${bpl > 1 ? '–' + (bar0 + bpl - 1) : ''}</span></div>`;
    });
    const tooMany = lines.length * bpl > p.bars;
    box.innerHTML = rows.join('') + `<div class="mini" style="margin-top:6px">Ampel: <span class="amp ok"></span>passt <span class="amp warn"></span>wird eng <span class="amp bad"></span>zu voll (bei ${s.bpm} BPM ca. ${cap} Silben pro Zeile). Buchstaben = Reimschema, „~“ = unreiner Reim, (+3) = Silben mehr als die Reimpartner-Zeile.${tooMany ? `<br><span style="color:var(--warn)">${lines.length} Zeilen × ${bpl} Takte = ${lines.length * bpl} Takte, der Teil hat aber nur ${p.bars}. Teil verlängern (⋯) oder Takte pro Zeile ändern.</span>` : ''}</div>`;
    $$('.ln', box).forEach(l => l.addEventListener('click', () => { const i = +l.dataset.i; const v = ta.value.split('\n'); const pos = v.slice(0, i).join('\n').length + (i ? 1 : 0) + v[i].length; ta.focus(); ta.setSelectionRange(pos, pos); lastSel = pos; markLine(); }));
    renderTakt(s, p, lines.map((x, k) => ({ t: x.t, syl: syl[k], l: sch[k], c: sch[k] && colors[sch[k][0]] })));
    markLine();
  }
  function renderTakt(s, p, L) {
    const box = $('#takt'); if (!box || !$('#taktD').open) return; const bpl = p.bpl || 2; let h = '';
    const rows = Math.ceil(p.bars / bpl);
    for (let r = 0; r < Math.max(rows, L.length); r++) {
      const ln = L[r]; const bars = []; for (let b = r * bpl; b < (r + 1) * bpl; b++) bars.push(b < p.bars ? `<div class="bar" data-part="${p.id}" data-bar="${b}"><small>T${b + 1}</small>${esc(p.chords[b] || '·')}</div>` : `<div class="bar" style="opacity:.35;color:var(--bad)"><small>T${b + 1}</small>fehlt</div>`);
      h += `<div style="margin-bottom:8px"><div class="bars" style="grid-template-columns:repeat(${Math.min(4, bpl)},minmax(0,1fr))">${bars.join('')}</div><div class="small" style="margin-top:3px">${ln ? `<span class="rh" style="background:${ln.c || '#555'}">${esc(ln.l || '·')}</span> ${esc(ln.t)} <span class="mini">(${ln.syl})</span>` : '<span class="mini">– Pause / Instrumental –</span>'}</div></div>`;
    }
    box.innerHTML = h;
  }
  function insert(txt) {
    if (!ta || !document.body.contains(ta)) { copyText(txt); return; }
    const v = ta.value; let a = lastSel ?? v.length, b = a;
    if (ta.selectionEnd > ta.selectionStart) { a = ta.selectionStart; b = ta.selectionEnd; }
    const before = v.slice(0, a), after = v.slice(b);
    const sp1 = before && !/[\s\n]$/.test(before) ? ' ' : ''; const sp2 = after && !/^[\s\n.,!?]/.test(after) ? ' ' : '';
    ta.value = before + sp1 + txt + sp2 + after; lastSel = (before + sp1 + txt).length; ta.dispatchEvent(new Event('input')); toast('„' + txt + '“ eingefügt');
  }
  function insertLine(txt) {
    if (!ta) { copyText(txt); return; } const L = line(); const v = ta.value;
    const pos = L.text.trim() ? L.end : L.start; const add = (L.text.trim() ? '\n' : '') + txt;
    ta.value = v.slice(0, pos) + add + v.slice(pos); lastSel = pos + add.length; ta.dispatchEvent(new Event('input'));
  }
  const words = (L, cls = '') => L && L.length ? `<div class="chips">${L.map(w => `<button class="chip ${cls}" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div>` : '<p class="mini">Nichts gefunden.</p>';

  // ---------- Reime ----------
  function rhymeSheet(word) {
    const s = song(); const lang0 = s ? (s.lang === 'mix' ? 'auto' : s.lang) : 'auto';
    sheet(`<h2>Reime</h2><div class="row nw"><input id="rwI" value="${esc(word)}" placeholder="Wort oder Phrase" enterkeyhint="search"><select id="rwL" style="width:auto"><option value="auto">Auto</option><option value="de">DE</option><option value="en">EN</option></select><button class="pri ic" id="rwG">→</button></div>
     <div class="tabs" style="margin-top:10px" id="rwT"><button data-t="rein" class="on">Rein</button><button data-t="unrein">Unrein</button><button data-t="mehr">Mehrsilbig</button><button data-t="schlau">★ Schlau</button>${KI.ok() ? '<button data-t="ki">✨ KI</button>' : ''}</div>
     <div id="rwO"></div><p class="mini">Antippen fügt das Wort an der Schreibstelle ein. Lange drücken: kopieren.</p>`, (el, api) => {
      $('#rwL', el).value = lang0; let R = null, tab = 'rein', kiR = null;
      const show = () => {
        const o = $('#rwO', el); if (!R) return;
        if (tab === 'ki') { if (kiR) { o.innerHTML = `<div class="ai"><div class="lab">KI-VORSCHLÄGE</div><div class="mini">Rein</div>${words(kiR.rein)}<div class="mini">Unrein</div>${words(kiR.unrein)}<div class="mini">Mehrsilbig</div>${words(kiR.mehr)}</div>`; bindW(o); } else { loading(o, 'Die KI blättert im Reimlexikon …'); KI.reime($('#rwI', el).value, R.lang).then(r => { kiR = r; show(); }).catch(e => { o.innerHTML = `<p class="mini">${esc(e.message)}</p>`; }); } return; }
        const L = R[tab]; const hint = { rein: 'Reimen ab dem letzten betonten Vokal komplett.', unrein: 'Gleiche Vokale, andere Konsonanten. Im Rock oft schöner als reine Reime.', mehr: 'Mehrere Silben mit gleichen Vokalen. Gold für Rap-Parts.', schlau: 'Seltene, lange oder kluge Wörter aus allen Listen. Bad-Religion-Schublade.' }[tab];
        o.innerHTML = `<p class="mini">${hint}</p>` + words(L.slice(0, 60), tab === 'schlau' ? 'y' : ''); bindW(o);
      };
      const bindW = o => $$('[data-w]', o).forEach(b => { let t; b.addEventListener('pointerdown', () => { t = setTimeout(() => { t = null; copyText(b.dataset.w); }, 550); }); b.addEventListener('pointerup', () => { if (t) { clearTimeout(t); insert(b.dataset.w); } }); b.addEventListener('pointerleave', () => clearTimeout(t)); });
      const go2 = async () => { const w = $('#rwI', el).value.trim(); if (!w) return; kiR = null; loading($('#rwO', el), 'Durchsuche ' + (W.hasEN ? '90.000' : '50.000') + ' Wörter …'); try { R = await W.rhymes(w, $('#rwL', el).value); if (!R) { $('#rwO', el).innerHTML = '<p class="mini">Damit kann ich nichts anfangen.</p>'; return; } show(); } catch (e) { $('#rwO', el).innerHTML = `<p class="mini">${esc(e.message)}</p>`; } };
      $('#rwG', el).addEventListener('click', go2); $('#rwI', el).addEventListener('keydown', e => { if (e.key === 'Enter') go2(); });
      $$('#rwT [data-t]', el).forEach(b => b.addEventListener('click', () => { tab = b.dataset.t; $$('#rwT button', el).forEach(x => x.classList.toggle('on', x === b)); show(); }));
      if (word) go2(); else setTimeout(() => $('#rwI', el).focus(), 60);
    });
  }
  // ---------- Schlauer klingen ----------
  function booster(s, p) {
    const L = line(); const lang = s.lang || 'de'; const text = L.text.trim() || (p.lyrics || '').split('\n').filter(Boolean).slice(-1)[0] || '';
    const li = W.lint(text, lang);
    sheet(`<h2>Schlauer klingen</h2><p class="small">Zeile: <i>${esc(text || '(keine Zeile gewählt)')}</i></p>
     ${li.length ? li.map(x => `<div class="hint why"><b>${esc(x.art)}:</b> ${esc(x.t)}</div>`).join('') : text ? '<div class="hint">Kein Klischee, kein Füllwort gefunden. Stark!</div>' : ''}
     ${KI.ok() && text ? '<button class="pri" id="boK" style="width:100%;margin:6px 0">✨ Präzisere Wörter vorschlagen (KI)</button><div id="boO"></div>' : ''}
     <h3 class="st" style="margin-top:12px">Kluge Reimwörter auf „${esc(W.lastWord(text) || '…')}“</h3><div id="boR"></div>
     <details style="margin-top:8px"><summary>🗄 Bad-Religion-Schublade (Fremdwörter mit Wumms)</summary>${words(shuffle(W.SCHLAU[lang === 'en' ? 'en' : 'de']).slice(0, 24), 'y')}<p class="mini">Ein großes Wort an der richtigen Stelle wirkt wie ein Ausrufezeichen. Eins pro Strophe reicht.</p></details>`, (el) => {
      const lw = W.lastWord(text);
      const bindW = o => $$('[data-w]', o).forEach(b => b.addEventListener('click', () => insert(b.dataset.w)));
      bindW(el);
      if (lw) W.rhymes(lw, lang === 'mix' ? 'auto' : lang).then(r => { const o = $('#boR', el); if (o) { o.innerHTML = words((r && r.schlau || []).slice(0, 24), 'y'); bindW(o); } });
      else $('#boR', el).innerHTML = '<p class="mini">Setz den Cursor in eine Zeile.</p>';
      const k = $('#boK', el); k && k.addEventListener('click', async () => { const o = $('#boO', el); loading(o, 'Die KI spitzt den Bleistift …'); try { const r = await KI.booster(text, lang, s.theme); o.innerHTML = r.length ? r.map(w => `<div class="ai"><div class="lab">STATT „${esc(w.wort)}“</div>${words(w.alt)}${w.warum ? `<div class="mini">${esc(w.warum)}</div>` : ''}</div>`).join('') : '<p class="mini">Die KI findet die Zeile schon gut so.</p>'; bindW(o); } catch (e) { o.innerHTML = `<p class="mini">${esc(e.message)}</p>`; } });
    });
  }
  // ---------- Wortspiel-Werkstatt ----------
  function wortspiel(s) {
    const lw = W.lastWord(line().text);
    sheet(`<h2>Wortspiel-Werkstatt</h2><div class="row nw"><input id="wsI" value="${esc(lw || '')}" placeholder="Begriff oder Thema"><button class="ic pri" id="wsG">→</button></div><div id="wsO"></div>`, (el) => {
      const draw = (q) => {
        q = (q || '').toLowerCase();
        const tk = q ? W.TEEKESSEL.filter(([w, b]) => w.toLowerCase().includes(q) || b.toLowerCase().includes(q)) : [];
        const tks = (tk.length ? tk : shuffle(W.TEEKESSEL).slice(0, 8));
        const rw = shuffle(W.REDEW.filter(r => !q || r.toLowerCase().includes(q))).slice(0, 4); const rws = rw.length ? rw : shuffle(W.REDEW).slice(0, 4);
        $('#wsO', el).innerHTML = `${KI.ok() && q ? '<button class="pri" id="wsK" style="width:100%;margin:8px 0">✨ Wortspiele zu „' + esc(q) + '“ (KI)</button><div id="wsKO"></div>' : ''}
          <h3 class="st" style="margin-top:10px">Teekesselchen (Doppelbedeutungen)</h3><div class="list">${tks.map(([w, b]) => `<div class="item"><b style="min-width:90px">${esc(w)}</b><span class="small mute">${esc(b)}</span></div>`).join('')}</div>
          <p class="mini">Alligatoah-Trick: Bau eine Zeile, die mit der einen Bedeutung anfängt und mit der anderen endet.</p>
          <h3 class="st" style="margin-top:10px">Redewendung verdrehen</h3>${rws.map(r => `<div class="hint why"><b>${esc(r)}</b><br><span class="small">${esc(pick(W.DREH))}</span></div>`).join('')}
          <button class="sm" id="wsM">🎲 Andere</button>`;
        $('#wsM', el).addEventListener('click', () => draw(''));
        const k = $('#wsK', el); k && k.addEventListener('click', async () => { const o = $('#wsKO', el); loading(o, 'Die KI sucht Doppelböden …'); try { const r = await KI.wortspiel(q, s.lang); o.innerHTML = `<div class="ai"><div class="lab">WORTSPIELE (KI)</div>${r.dd.map(x => `<div class="small"><b>${esc(x.w)}</b>: ${esc(x.b)}</div>`).join('')}${r.rw.map(x => `<div class="small" style="margin-top:6px"><b>${esc(x.o)}</b><br>↳ ${esc(x.d)}</div>`).join('')}${r.kl.length ? '<div class="mini" style="margin-top:6px">Klingt ähnlich</div>' + words(r.kl) : ''}</div>`; $$('[data-w]', o).forEach(b => b.addEventListener('click', () => insert(b.dataset.w))); } catch (e) { o.innerHTML = `<p class="mini">${esc(e.message)}</p>`; } });
      };
      $('#wsG', el).addEventListener('click', () => draw($('#wsI', el).value.trim())); $('#wsI', el).addEventListener('keydown', e => { if (e.key === 'Enter') draw(e.target.value.trim()); });
      draw(lw || '');
    });
  }
  // ---------- Perspektiv-Schalter ----------
  function perspektive(s, p) {
    sheet(`<h2>Perspektiv-Schalter</h2><p class="small mute">Gleiche Geschichte, anderer Erzähler. Oft entsteht genau da der Twist.</p><div id="peO"></div><button class="sm" id="peM">🎲 Andere</button>${KI.ok() && p.lyrics ? '<button class="pri" id="peK" style="width:100%;margin-top:10px">✨ Blickwinkel für diesen Teil (KI)</button><div id="peKO"></div>' : ''}`, (el) => {
      const draw = () => { $('#peO', el).innerHTML = shuffle(W.SICHT).slice(0, 4).map(x => `<div class="hint">Erzähl ${p.type === 'refrain' ? 'den Refrain' : 'diesen Teil'} aus Sicht <b>${esc(x)}</b>.</div>`).join('') + `<div class="hint why"><b>Twist-Idee:</b> ${esc(pick(W.TWIST))}</div>`; };
      $('#peM', el).addEventListener('click', draw); draw();
      const k = $('#peK', el); k && k.addEventListener('click', async () => { const o = $('#peKO', el); loading(o, 'Die KI wechselt die Brille …'); try { const r = await KI.perspektive(p.lyrics, s.lang); o.innerHTML = `<div class="ai"><div class="lab">BLICKWINKEL (KI)</div>${r.map(x => `<div class="small" style="margin:6px 0"><b>${esc(x.wer)}</b><br>${esc(x.frage)}</div>`).join('')}</div>`; } catch (e) { o.innerHTML = `<p class="mini">${esc(e.message)}</p>`; } });
    });
  }
  // ---------- Feedback ----------
  function feedback(s, p) {
    const li = W.lint(p.lyrics || '', s.lang || 'de'); const lines = (p.lyrics || '').split('\n');
    sheet(`<h2>Feedback</h2>${(p.lyrics || '').trim() ? '' : '<p class="mini">Erst etwas schreiben, dann gibt es Feedback.</p>'}
     ${li.length ? `<h3 class="st">Schnell-Check</h3>${li.map(x => `<div class="hint why"><b>Zeile ${x.i + 1} · ${esc(x.art)}:</b> ${esc(x.t)}<div class="mini">„${esc(lines[x.i])}“</div></div>`).join('')}` : (p.lyrics || '').trim() ? '<div class="hint">Schnell-Check: keine Klischees, Füllwörter oder Doppelungen gefunden.</div>' : ''}
     ${KI.ok() && (p.lyrics || '').trim() ? '<button class="pri" id="fbK" style="width:100%;margin-top:8px">✨ Ehrliche Meinung vom Bandkollegen (KI)</button><div id="fbO"></div>' : ''}`, (el) => {
      const k = $('#fbK', el); k && k.addEventListener('click', async () => { const o = $('#fbO', el); loading(o, 'Der Bandkollege liest mit gerunzelter Stirn …'); try { const r = await KI.feedback(p.lyrics, s.lang, p.name + (s.theme ? ' · Thema: ' + s.theme : '')); o.innerHTML = `<div class="ai"><div class="lab">FEEDBACK (KI)</div>${r.lob ? `<p class="small">👍 ${esc(r.lob)}</p>` : ''}${r.h.map(x => `<div class="small" style="margin:6px 0"><b>${x.z ? 'Zeile ' + x.z + ' · ' : ''}${esc(x.art)}</b><br>${esc(x.t)}${x.z && lines[x.z - 1] ? `<div class="mini">„${esc(lines[x.z - 1])}“</div>` : ''}</div>`).join('')}</div>`; } catch (e) { o.innerHTML = `<p class="mini">${esc(e.message)}</p>`; } });
    });
  }
  // ---------- Notbremse ----------
  function notbremse(s, p) {
    const L = line(); const all = (p.lyrics || '').split('\n'); const before = all.slice(0, L.text.trim() ? L.i + 1 : L.i).filter(x => x.trim());
    const prev = before[before.length - 1] || ''; const prev2 = before[before.length - 2] || '';
    const lang = s.lang || 'de'; const syl = prev ? W.lineSyl(prev, lang === 'en' ? 'en' : 'de') : Math.round(sylCap(s, p) * 0.7);
    if (!KI.ok()) { sheet(`<h2>Notbremse</h2><p>Die Notbremse braucht die KI. Trag unter ⚙ den Link-Helfer ein, dann geht's.</p><div class="hint">Bis dahin: Lies die letzte Zeile laut vor und frag dich „Und dann?“. Oder schreib die nächste Zeile absichtlich schlecht. Verbessern ist leichter als anfangen.</div>`); return; }
    const used = [];
    sheet(`<h2>🆘 Notbremse</h2><p class="small mute">Nur wenn gar nichts mehr geht: Die KI schlägt eine nächste Zeile vor. Nimm sie als Anstoß und bau sie um.</p>
     <label class="l">Worum soll's in der Zeile gehen? (optional)</label><input id="nbZ" placeholder="z. B. dass er nie zurückruft">
     <div class="g2"><div><label class="l">Reimen auf</label><select id="nbR"><option value="">egal</option>${[prev, prev2].filter(Boolean).map(x => `<option value="${esc(W.lastWord(x))}">${esc(W.lastWord(x))}</option>`).join('')}</select></div><div><label class="l">Silben ca.</label><input id="nbS" type="number" value="${syl}" min="2" max="30"></div></div>
     <button class="pri" id="nbG" style="width:100%;margin-top:10px">Vorschläge holen</button><div id="nbO"></div>`, (el) => {
      if (prev2 && W.scheme([prev2, prev], 'de')[0] !== 'A') $('#nbR', el).selectedIndex = 1;
      const get = async () => {
        const o = $('#nbO', el); loading(o, 'Die KI zieht die Notbremse …');
        try {
          const r = await KI.notbremse({ vorher: before.slice(-8).join('\n'), ziel: $('#nbZ', el).value, silben: $('#nbS', el).value, reimAuf: $('#nbR', el).value, thema: s.theme, lang, nicht: used });
          used.push(...r);
          o.innerHTML = r.map(z => `<div class="ai"><div class="lab">VORSCHLAG (KI) · ${W.lineSyl(z, lang === 'en' ? 'en' : 'de')} Silben</div><div>${esc(z)}</div><div class="row" style="margin-top:6px"><button class="sm" data-z="${esc(z)}">Übernehmen</button></div></div>`).join('') + '<button id="nbM" style="width:100%">🔁 Noch drei andere</button>';
          $$('[data-z]', o).forEach(b => b.addEventListener('click', () => { insertLine(b.dataset.z); toast('Eingefügt. Jetzt mach sie zu deiner!'); }));
          $('#nbM', o).addEventListener('click', get);
        } catch (e) { o.innerHTML = `<p class="mini">${esc(e.message)}</p>`; }
      };
      $('#nbG', el).addEventListener('click', get);
    });
  }
  // ---------- Flow-Raster ----------
  function flow(s, p) {
    const lines = (p.lyrics || '').split('\n').filter(x => x.trim()); if (!lines.length) { toast('Erst eine Zeile schreiben.'); return; }
    const L = line(); let li = Math.max(0, lines.indexOf(L.text) >= 0 ? lines.indexOf(L.text) : 0);
    let off = 0, step = s.bpm > 140 ? 2 : 1; const bpl = p.bpl || (p.type === 'rap' ? 1 : 2);
    const lang = s.lang === 'en' ? 'en' : s.lang === 'mix' ? 'mix' : 'de';
    sheet(`<h2>Flow-Raster</h2><p class="small mute">Jedes Kästchen ist eine 16tel. Rot = betonte Silbe, dunkle Spalten = Schläge 1-2-3-4. Gut klingt's meist, wenn Betonungen auf Schläge fallen.</p>
     <select id="flL">${lines.map((x, i) => `<option value="${i}" ${i === li ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>
     <div class="row" style="margin:8px 0"><button class="sm" id="flA">◀</button><button class="sm" id="flB">▶</button><button class="sm" id="flS"></button><button class="sm" id="flAuto">✨ Auto</button><span class="sp"></span><button class="pri sm" id="flP">▶ Anhören</button></div>
     <div id="flG"></div><div id="flI" class="small"></div>`, (el, api) => {
      const place = () => { const sy = W.sylls(lines[li], lang); const out = []; let pos = off; sy.forEach(x => { out.push({ ...x, pos }); pos += step; }); return out; };
      const score = pl => { const st = pl.filter(x => x.stress); if (!st.length) return 0; return st.filter(x => x.pos % 4 === 0).length * 2 + st.filter(x => x.pos % 2 === 0).length - pl.filter(x => x.pos >= bpl * 16).length * 5; };
      const draw = () => {
        $('#flS', el).textContent = step === 1 ? '16tel (dicht)' : 'Achtel (locker)';
        const pl = place(); const n = bpl * 16; const cells = Array(n).fill(null); pl.forEach(x => { if (x.pos < n) cells[x.pos] = x; });
        let h = ''; for (let b = 0; b < bpl; b++) h += `<div class="mini">Takt ${b + 1}</div><div class="flow">${cells.slice(b * 16, b * 16 + 16).map((c, i) => `<span class="${i % 4 === 0 ? 'b' : ''} ${c ? 's' : ''}" style="${c && !c.stress ? 'background:#4a3b39' : ''}">${c ? esc(c.txt) : ''}</span>`).join('')}</div>`;
        $('#flG', el).innerHTML = h;
        const st = pl.filter(x => x.stress); const on = st.filter(x => x.pos % 4 === 0).length; const over = pl.filter(x => x.pos >= n).length;
        $('#flI', el).innerHTML = `${st.length} betonte Silben, davon <b>${on}</b> auf einem Schlag.${over ? ` <span style="color:var(--bad)">${over} Silben passen nicht mehr in ${bpl} Takt${bpl > 1 ? 'e' : ''}.</span>` : ''}`;
      };
      $('#flL', el).addEventListener('change', e => { li = +e.target.value; draw(); });
      $('#flA', el).addEventListener('click', () => { off = Math.max(0, off - 1); draw(); }); $('#flB', el).addEventListener('click', () => { off = Math.min(bpl * 16 - 1, off + 1); draw(); });
      $('#flS', el).addEventListener('click', () => { step = step === 1 ? 2 : 1; draw(); });
      $('#flAuto', el).addEventListener('click', () => { let best = null; for (const st of [1, 2]) for (let o = 0; o < 8; o++) { step = st; off = o; const sc = score(place()); if (!best || sc > best.sc) best = { sc, st, o }; } step = best.st; off = best.o; draw(); });
      $('#flP', el).addEventListener('click', () => {
        const pl = place(); const mel = pl.filter(x => x.pos < bpl * 16).map(x => ({ t: x.pos, d: step, m: x.stress ? 67 : 62 }));
        const tmp = { bpm: s.bpm, genre: s.genre, tuning: s.tuning, melInst: 'voice', parts: [{ id: 'flow', type: p.type, name: 'Flow', bars: bpl, chords: p.chords.slice(0, bpl).map(c => c || ''), gtr: { pat: 'pause', tone: 'clean' }, bass: 'pause', drum: { pat: (p.drum && p.drum.pat) || 'rock1', fill: 'aus' }, mel }] };
        AU.play(tmp, { mode: 'part', loop: false, countIn: true });
      });
      api.onclose = () => AU.stop();
      draw();
    });
  }
  return { view, rhymeSheet, insert };
})();
