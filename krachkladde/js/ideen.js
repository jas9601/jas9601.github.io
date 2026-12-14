// Krachkladde – Ideen: Zettelkasten, Schnell-Erfassen (Text, Summen, Akkorde, Riff), Würfel, KI-Bausteine
'use strict';
const ID = (() => {
  const D = {
    de: {
      t: ['Die letzte U-Bahn nach Hause', 'Ein Freund, der nicht mehr anruft', 'Montagmorgen-Wut', 'Proberaum-Erinnerungen', 'Brücken anzünden', 'Ein Herz aus Beton', 'Wenn im Viertel das Licht ausgeht', 'Gegen den eigenen Schatten', 'Die Stadt gähnt, wir nicht', 'Lügen in Großbuchstaben', 'Zu laut für diese Welt', 'Kein Plan B', 'Der Pfandautomat frisst meine Würde', 'WG-Kühlschrank als Kriegsgebiet', 'Social Media als Zirkus', 'Ein Lied für die Nachbarn, die klopfen', 'Abrechnung mit dem eigenen Spiegelbild', 'Alles wird teurer, nur wir nicht', 'Sonntag, verkatert, Weltschmerz', 'Die Band, die es nie gab', 'Heimat, die man nicht mehr erkennt', 'Der Chef im Kopf'],
      a: ['Kaltes', 'Letztes', 'Lautes', 'Kaputtes', 'Ewiges', 'Graues', 'Wildes', 'Stilles', 'Falsches', 'Leeres', 'Verbranntes', 'Billiges'], n: ['Feuer', 'Echo', 'Niemandsland', 'Blaulicht', 'Stromausfall', 'Gewitter', 'Kopfkino', 'Paradies', 'Testament', 'Manifest', 'Requiem', 'Vakuum'],
      l: ['Ich hab den Wecker heut erschossen …', 'Zwischen Asphalt und Abgrund …', 'Du sagst, ich soll leiser sein …', 'Die Nacht hat keinen Notausgang …', 'Ich trag die Stadt wie eine Narbe …', 'Wir waren jung und völlig pleite …', 'Mein Spiegelbild hat heut gekündigt …', 'Im Kühlschrank wohnt nur noch das Licht …', 'Sie nennen es Fortschritt …', 'Es war einmal ein guter Plan …']
    },
    en: {
      t: ['Burning the map', 'Static on the radio', 'Last call at the end of the world', 'Paper crowns', 'Running on empty', 'Ghosts in the group chat', 'Too loud to be ignored', 'Concrete lullaby', 'Nobody saves the drummer', 'Teeth of the city', 'Rent is due, the world is ending', 'A eulogy for my old self'],
      a: ['Broken', 'Electric', 'Hollow', 'Reckless', 'Silent', 'Rusted', 'Wired', 'Restless', 'Borrowed', 'Plastic'], n: ['Signal', 'Skyline', 'Fever', 'Static', 'Riot', 'Daylight', 'Machine', 'Wildfire', 'Gospel', 'Paradox'],
      l: ['They told me not to wake the neighbours …', 'Every night the same old ceiling …', 'I swallowed the key to my own front door …', 'We were kings of a parking lot …', 'Your voice is a siren I can’t outrun …', 'Turn it up until the windows break …']
    },
    c: ['Refrain mit höchstens fünf verschiedenen Wörtern', 'Strophe 2 aus Sicht deines Gegners', 'Eine Zeile, die gerappt UND geschrien funktioniert', 'Verbot: Herz, Schmerz, Feuer (zu einfach!)', 'Wechsle die Sprache mitten im Refrain', 'Bridge im Halftime-Feeling denken', 'Jede Zeile beginnt mit einem Verb', 'Schreib den Song in 15 Minuten, nicht länger', 'Der Titel kommt im Text genau einmal vor', 'Ein Ort, eine Uhrzeit, ein Geruch: in Strophe 1 rein', 'Ein Fremdwort pro Strophe', 'Die letzte Zeile dreht alles um', 'Ein Mehrsilben-Reim über vier Zeilen', 'Nur Fragen, keine Antworten']
  };
  const diceTheme = lang => pick(D[lang === 'en' ? 'en' : 'de'].t);
  const ideas = () => LS.get('ideas', []);
  function add(i) { const L = ideas(); L.unshift({ id: uid(), ts: Date.now(), ...i }); LS.set('ideas', L); return L[0]; }
  const TYPEN = { text: '✍️ Text', summen: '🎤 Summen', akkorde: '🎸 Akkorde', riff: '🎸 Riff', titel: '🏷 Titel', memo: '🎙 Memo' };
  let filter = 'alle';
  function view() {
    const el = $('#view'); const L = ideas().filter(i => filter === 'alle' || i.type === filter);
    el.innerHTML = `<div class="row" style="margin-bottom:10px"><span class="tape">Ideen</span><span class="sp"></span></div>
    <div class="g2" id="qBtns" style="margin-bottom:12px"><button class="pri" data-q="text">✍️ Text-Idee</button><button class="pri" data-q="summen">🎤 Summen</button><button data-q="akkorde">🎸 Akkorde</button><button data-q="riff">🎸 Riff</button></div>
    <div class="card"><div class="row"><span class="tape y">Würfel</span><span class="sp"></span><select id="dL" style="width:auto"><option value="de">Deutsch</option><option value="en">Englisch</option><option value="mix">Gemischt</option></select><button class="sm" id="dGo">🎲</button></div><div id="dice" class="g2" style="margin-top:10px"></div><p class="mini">Antippen = in den Zettelkasten.</p></div>
    ${KI.ok() ? `<div class="card"><span class="tape g">KI-Bausteine</span><div class="row nw" style="margin-top:8px"><input id="kiT" placeholder="Thema, z. B. Wut auf die Bahn"><button class="ic pri" id="kiG">→</button></div><div id="kiO"></div></div>` : ''}
    <div class="row" style="margin:14px 0 8px"><span class="tape g">Zettelkasten</span><span class="sp mini">${ideas().length} Ideen</span></div>
    <div class="chips" style="margin-bottom:8px">${['alle', ...Object.keys(TYPEN)].map(f => `<button class="chip ${filter === f ? 'on' : ''}" data-f="${f}">${f === 'alle' ? 'Alle' : TYPEN[f]}</button>`).join('')}</div>
    ${L.length ? `<div class="card list">${L.map(i => `<div class="item" data-i="${i.id}"><div class="sp"><div class="mini">${TYPEN[i.type] || ''} · ${fmtDate(i.ts)}${i.songId ? ' · in „' + esc((S.songs.find(s => s.id === i.songId) || {}).title || '?') + '“' : ''}</div><div class="small">${esc(i.text || (i.chords ? i.chords.join(' | ') : '') || (i.mel ? i.mel.length + ' Töne' : '') || '…')}</div></div><span>›</span></div>`).join('')}</div>` : `<div class="empty"><b>Leer</b>${esc(leer('ideen'))}</div>`}`;
    $$('[data-q]', el).forEach(b => b.addEventListener('click', () => quick(b.dataset.q)));
    $$('[data-f]', el).forEach(b => b.addEventListener('click', () => { filter = b.dataset.f; view(); }));
    $$('[data-i]', el).forEach(b => b.addEventListener('click', () => open(b.dataset.i)));
    $('#dL').value = LS.get('set', {}).lang || 'de';
    const roll = () => {
      const lg = () => { const v = $('#dL').value; return v === 'mix' ? pick(['de', 'en']) : v; };
      const a = D[lg()], b = D[lg()], c = D[lg()]; const fw = lg();
      const items = [['Thema', pick(a.t)], ['Titel', pick(b.a) + ' ' + pick(b.n)], ['Erste Zeile', pick(c.l)], ['Challenge', pick(D.c)], ['Twist', pick(W.TWIST)], ['Fremdwort', pick(W.SCHLAU[fw === 'en' ? 'en' : 'de'])]];
      $('#dice').innerHTML = items.map(([k, v]) => `<button class="card in" style="text-align:left;min-height:84px;margin:0" data-d="${esc(v)}" data-k="${k}"><div class="mini" style="color:var(--chord)">${k}</div><div style="font-weight:700">${esc(v)}</div></button>`).join('');
      $$('[data-d]').forEach(x => x.addEventListener('click', () => { add({ type: x.dataset.k === 'Titel' ? 'titel' : 'text', text: (x.dataset.k === 'Titel' || x.dataset.k === 'Thema' ? '' : x.dataset.k + ': ') + x.dataset.d }); toast('Ab in den Zettelkasten'); view(); }));
    };
    $('#dGo').addEventListener('click', roll); $('#dL').addEventListener('change', roll); roll();
    const k = $('#kiG'); k && k.addEventListener('click', async () => { const th = $('#kiT').value.trim(); if (!th) return; const o = $('#kiO'); loading(o, 'Die KI sammelt Bausteine …'); try { const r = await KI.ideen(th, $('#dL').value); o.innerHTML = `<div class="ai"><div class="lab">BAUSTEINE (KI)</div><div class="mini">Titel</div><div class="chips">${r.titel.map(t => `<button class="chip" data-kt="${esc(t)}">${esc(t)}</button>`).join('')}</div><div class="mini" style="margin-top:6px">Bilder</div><div class="chips">${r.bilder.map(t => `<button class="chip" data-kb="${esc(t)}">${esc(t)}</button>`).join('')}</div><div class="mini" style="margin-top:6px">Herangehensweisen</div>${r.winkel.map(t => `<div class="small" style="margin:4px 0">• ${esc(t)}</div>`).join('')}<div class="mini" style="margin-top:6px">Schlüsselwörter</div><div class="small">${r.woerter.map(esc).join(' · ')}</div><button class="sm" id="kiS" style="margin-top:8px">Alles in den Zettelkasten</button></div>`; $$('[data-kt]', o).forEach(b => b.addEventListener('click', () => { add({ type: 'titel', text: b.dataset.kt }); toast('Titel gemerkt'); })); $$('[data-kb]', o).forEach(b => b.addEventListener('click', () => { add({ type: 'text', text: 'Bild: ' + b.dataset.kb }); toast('Bild gemerkt'); })); $('#kiS', o).addEventListener('click', () => { add({ type: 'text', text: `Thema: ${th}\nTitel: ${r.titel.join(' / ')}\nBilder: ${r.bilder.join(' / ')}\nWinkel: ${r.winkel.join(' / ')}\nWörter: ${r.woerter.join(', ')}` }); toast('Gemerkt'); view(); }); } catch (e) { o.innerHTML = `<p class="mini">${esc(e.message)}</p>`; } });
  }
  // ---------- Schnell erfassen ----------
  function quick(type) {
    if (type === 'text') {
      sheet(`<h2>Text-Idee</h2><textarea id="qT" rows="5" placeholder="Zeile, Bild, Titel, Gedanke … alles rein."></textarea><div class="row" style="margin-top:8px">${MIC.hasSR ? '<button class="sm" id="qD">🎤 Diktat</button>' : ''}<span class="sp"></span><button class="pri" id="qS">Merken</button></div>`, (el, api) => {
        const t = $('#qT', el); setTimeout(() => t.focus(), 80);
        const d = $('#qD', el); d && d.addEventListener('click', () => MIC.dictate(t, 'de-DE', on => { d.innerHTML = on ? '<span class="recdot"></span> Stopp' : '🎤 Diktat'; }));
        $('#qS', el).addEventListener('click', () => { if (!t.value.trim()) { api.close(); return; } add({ type: 'text', text: t.value.trim() }); toast('Idee gemerkt 💡'); api.close(); if (S.view === 'ideen') view(); });
      });
      return;
    }
    if (type === 'summen') return humIdea();
    chordIdea(type);
  }
  function humIdea() {
    let rec = false, t0w = 0, iv;
    const sh = sheet(`<h2>🎤 Summen</h2><p class="small mute">Einfach drauflos summen oder singen. Die App speichert die Aufnahme und macht Balken draus.</p><div class="meter"><i id="hLv"></i></div><p id="hS" style="text-align:center;font-size:26px;margin:10px 0">0:00</p><button class="pri" id="hGo" style="width:100%;min-height:64px">● Aufnahme starten</button><div id="hO"></div>`, (el, api) => {
      $('#hGo', el).addEventListener('click', async () => {
        if (!rec) {
          try { await MIC.startRec({ track: 'pitch', onLevel: (r, m) => { $('#hLv', el).style.width = Math.min(100, r * 400) + '%'; } }); } catch (e) { toast(MIC.micErr(e)); return; }
          rec = true; t0w = Date.now(); $('#hGo', el).innerHTML = '<span class="recdot"></span> Stopp'; iv = setInterval(() => { const s = Math.floor((Date.now() - t0w) / 1000); $('#hS', el).textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, 250);
        } else {
          clearInterval(iv); rec = false; const R = await MIC.stopRec(); $('#hGo', el).remove();
          const voiced = R.frames.find(f => f.f > 0 && f.c > 0.82 && f.rms > 0.012); const t0 = voiced ? voiced.t : (R.frames[0] || { t: 0 }).t;
          const mel = MIC.segment(R.frames, t0, 120, { snap: false });
          const memoId = R.blob ? await MIC.saveMemo(R.blob, { dur: R.dur, name: 'Summ-Idee ' + new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }), kind: 'summen' }) : null;
          const it = add({ type: 'summen', text: '', memoId, mel });
          $('#hO', el).innerHTML = `<div class="hint">Gespeichert! ${mel.length} Töne erkannt.</div><div class="row"><input id="hN" placeholder="Kurze Notiz (optional)"><button class="pri" id="hOk">OK</button></div>`;
          $('#hOk', el).addEventListener('click', () => { const L = ideas(); const x = L.find(i => i.id === it.id); x.text = $('#hN', el).value.trim(); LS.set('ideas', L); api.close(); if (S.view === 'ideen') view(); });
        }
      });
    });
    sh.onclose = () => { clearInterval(iv); if (MIC.recording()) MIC.stopRec(); };
  }
  function chordIdea(type) {
    const sh = sheet(`<h2>${type === 'riff' ? '🎸 Riff' : '🎸 Akkorde'} festhalten</h2><p class="small mute">Mit Klick zum Mitspielen. Danach steht's im Zettelkasten und kann in jeden Song.</p><div class="g2"><div><label class="l">Tempo</label><input type="number" id="cB" value="${(song() || {}).bpm || 120}"></div><div><label class="l">Takte</label><select id="cN"><option>2</option><option selected>4</option><option>8</option></select></div></div><div class="meter" style="margin-top:10px"><i id="cLv"></i></div><p id="cS" style="text-align:center;font-size:22px;margin:10px 0">Bereit</p><button class="pri" id="cGo" style="width:100%;min-height:58px">● Start (1 Takt Einzähler)</button><div id="cO"></div>`, (el, api) => {
      $('#cGo', el).addEventListener('click', async () => {
        $('#cGo', el).disabled = true; const bpm = clamp(+$('#cB', el).value || 120, 40, 260), nb = +$('#cN', el).value, sp = 60 / bpm;
        try { await MIC.startRec({ track: type === 'riff' ? 'pitch' : 'chroma', onLevel: r => { $('#cLv', el).style.width = Math.min(100, r * 400) + '%'; } }); } catch (e) { toast(MIC.micErr(e)); $('#cGo', el).disabled = false; return; }
        let t0 = null;
        AU.metro(bpm, true, (n, time) => { if (n === 4) t0 = time; if (n < 4) $('#cS', el).textContent = 'Einzählen: ' + (4 - n); });
        const iv = setInterval(async () => {
          const now = AU.ctx.currentTime; if (t0 == null || now < t0) return; const b = Math.floor((now - t0) / sp); $('#cS', el).innerHTML = `<span class="recdot"></span> Takt ${Math.min(nb, Math.floor(b / 4) + 1)} / ${nb}`;
          if (now > t0 + nb * 4 * sp + 0.15) {
            clearInterval(iv); AU.metro(0, false); const R = await MIC.stopRec(); const o = $('#cO', el);
            if (type === 'riff') { const notes = MIC.segment(R.frames, t0, bpm, { snap: false, minDur: 0.05 }); const tab = MIC.toTab(notes, (song() || {}).tuning || 'Standard (E)', nb); add({ type: 'riff', text: '', riff: tab, bpm }); o.innerHTML = `<div class="tabtxt">${esc(tab)}</div><p class="mini">Im Zettelkasten gespeichert.</p>`; }
            else { const r = MIC.chordsFrom(R.chroma, t0, bpm, nb * 4, { preferPower: true }); add({ type: 'akkorde', text: r.key ? 'Tonart vermutlich ' + keyName(r.key) : '', chords: r.bars, bpm }); o.innerHTML = `<div class="bars">${r.bars.map((c, i) => `<div class="bar"><small>${i + 1}</small>${esc(c || '?')}</div>`).join('')}</div><p class="mini">Im Zettelkasten gespeichert.</p>`; }
            $('#cS', el).textContent = 'Fertig'; if (S.view === 'ideen') view();
          }
        }, 50);
        api.onclose = () => { clearInterval(iv); AU.metro(0, false); if (MIC.recording()) MIC.stopRec(); };
      });
    });
  }
  // ---------- Idee öffnen / in Song schieben ----------
  function open(id) {
    const it = ideas().find(i => i.id === id); if (!it) return; let audio = null;
    sheet(`<h2>${TYPEN[it.type] || 'Idee'}</h2><p class="mini">${fmtDate(it.ts)}</p>
      <textarea id="oT" rows="4">${esc(it.text || '')}</textarea>
      ${it.chords ? `<div class="bars" style="margin-top:8px">${it.chords.map((c, i) => `<div class="bar"><small>${i + 1}</small>${esc(c || '?')}</div>`).join('')}</div>` : ''}
      ${it.riff ? `<div class="tabtxt" style="margin-top:8px">${esc(it.riff)}</div>` : ''}
      ${it.mel && it.mel.length ? `<p class="small">🎵 ${it.mel.length} Töne: ${esc(it.mel.slice(0, 10).map(n => midiName(n.m)).join(' '))}…</p>` : ''}
      <div class="g2" style="margin-top:10px">${it.memoId ? '<button id="oP">▶ Aufnahme</button>' : ''}${it.chords || it.mel ? '<button id="oH">▶ Anhören</button>' : ''}<button class="pri" id="oS">→ In einen Song</button><button id="oN">＋ Neuer Song daraus</button><button id="oX" style="color:var(--bad)">Löschen</button></div>`, (el, api) => {
      $('#oT', el).addEventListener('input', e => { const L = ideas(); L.find(i => i.id === id).text = e.target.value; LS.set('ideas', L); });
      const pB = $('#oP', el); pB && pB.addEventListener('click', async () => { if (audio) { audio.pause(); audio = null; pB.textContent = '▶ Aufnahme'; return; } audio = await MIC.playMemo(it.memoId); if (audio) { pB.textContent = '■ Stopp'; audio.onended = () => { audio = null; pB.textContent = '▶ Aufnahme'; }; } });
      const hB = $('#oH', el); hB && hB.addEventListener('click', () => { if (it.chords) AU.preview(it.chords.map(c => c || it.chords.find(Boolean) || 'E5'), { bpm: it.bpm || 120 }); else { const t = AU.quickSong([''], { bpm: 120, bars: Math.ceil((Math.max(...it.mel.map(n => n.t + n.d)) + 1) / 16), drums: 'none', gtr: 'pause', bass: 'pause' }); t.parts[0].mel = it.mel; t.parts[0].chords = t.parts[0].chords.map(() => ''); AU.play(t, { loop: false, click: true }); } });
      $('#oS', el).addEventListener('click', () => { api.close(); intoSong(it); });
      $('#oN', el).addEventListener('click', () => { api.close(); const s = createSong({ title: it.type === 'titel' ? it.text : 'Aus Idee', genre: LS.get('set', {}).genre || 'punk', theme: it.type === 'text' ? it.text : '' }); addSong(s); S.part = s.parts[0].id; applyIdea(it, s, s.parts.find(p => p.type === 'strophe') || s.parts[0]); go(it.chords || it.mel ? 'musik' : 'texten'); });
      $('#oX', el).addEventListener('click', async () => { if (!(await ask('Idee löschen?', 'Weg ist weg.', 'Löschen'))) return; LS.set('ideas', ideas().filter(i => i.id !== id)); if (it.memoId) await MIC.delMemo(it.memoId); api.close(); view(); });
      api.onclose = () => { if (audio) audio.pause(); AU.stop(); };
    });
  }
  function applyIdea(it, s, p) {
    if (it.type === 'titel' && it.text) s.title = it.text;
    else if (it.text && it.type !== 'akkorde') p.lyrics = (p.lyrics ? p.lyrics.replace(/\s+$/, '') + '\n' : '') + it.text.replace(/^(Erste Zeile|Challenge|Twist|Fremdwort): /, '');
    if (it.chords) it.chords.forEach((c, i) => { if (c && i < p.bars) p.chords[i] = c; });
    if (it.mel && it.mel.length) { const st = Math.min(...it.mel.map(n => n.t)); p.mel = it.mel.map(n => ({ ...n, t: n.t - st })).filter(n => n.t < p.bars * 16); }
    if (it.riff) p.riff = it.riff;
    if (it.memoId) { const L = LS.get('memos', []); const m = L.find(x => x.id === it.memoId); if (m) { m.songId = s.id; LS.set('memos', L); } }
    const L = ideas(); const x = L.find(i => i.id === it.id); if (x) { x.songId = s.id; LS.set('ideas', L); }
    touch(s);
  }
  function intoSong(it) {
    if (!S.songs.length) { toast('Noch kein Song da. Nimm „Neuer Song daraus“.'); return; }
    sheet(`<h2>In welchen Song?</h2><div class="list">${S.songs.map(s => `<div class="item" data-s="${s.id}"><b class="sp">${esc(s.title)}</b><span class="pill ${s.status}">${s.status}</span></div>`).join('')}</div>`, (el, api) => $$('[data-s]', el).forEach(i => i.addEventListener('click', () => {
      const s = S.songs.find(x => x.id === i.dataset.s); api.close();
      sheet(`<h2>Welcher Teil?</h2><div class="list">${s.parts.map(p => `<div class="item" data-p="${p.id}"><b class="sp">${esc(p.name)}</b></div>`).join('')}</div>`, (e2, a2) => $$('[data-p]', e2).forEach(j => j.addEventListener('click', () => { applyIdea(it, s, s.parts.find(p => p.id === j.dataset.p)); S.cur = s.id; LS.set('cur', s.id); S.part = j.dataset.p; a2.close(); toast('Eingebaut in „' + s.title + '“'); renderHeader(); go(it.chords || it.mel || it.riff ? 'musik' : 'texten'); })));
    })));
  }
  return { view, quick, add, diceTheme };
})();
