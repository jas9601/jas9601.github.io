// Krachkladde – Kern: Songs, Navigation, Einstellungen, Versionen, Assistent, Sprachbefehle
'use strict';
const APP_VERSION = '1.6.0';
const S = { songs: LS.get('songs', []), cur: LS.get('cur', null), view: 'songs', part: null, detail: null };
const song = () => S.songs.find(s => s.id === S.cur) || null;
const saveSongs = deb(() => LS.set('songs', S.songs), 300);
function touch(s = song(), snap = true) { if (!s) return; s.updated = Date.now(); saveSongs(); if (snap) autoSnap(s); renderHeader(); }

// ---------- Song-Vorlagen ----------
const STRUKTUR = {
  punk: { n: 'Punk-Klassiker', p: [['intro', 4], ['strophe', 8], ['refrain', 8], ['strophe', 8], ['refrain', 8], ['bridge', 8], ['refrain', 8], ['outro', 4]] },
  poppunk: { n: 'Pop-Punk mit Pre-Chorus', p: [['intro', 4], ['strophe', 8], ['prechorus', 4], ['refrain', 8], ['strophe', 8], ['prechorus', 4], ['refrain', 8], ['bridge', 8], ['refrain', 8]] },
  numetal: { n: 'Nu Metal (Rap-Strophen)', p: [['intro', 4], ['rap', 8], ['prechorus', 4], ['refrain', 8], ['rap', 8], ['prechorus', 4], ['refrain', 8], ['breakdown', 8], ['refrain', 8]] },
  rock: { n: 'Rock-Hymne', p: [['intro', 4], ['strophe', 8], ['refrain', 8], ['strophe', 8], ['refrain', 8], ['solo', 8], ['bridge', 4], ['refrain', 8], ['outro', 4]] },
  grunge: { n: 'Leise Strophe, lauter Refrain', p: [['intro', 4], ['strophe', 8], ['refrain', 8], ['strophe', 8], ['refrain', 8], ['bridge', 8], ['refrain', 8], ['outro', 4]] },
  ballade: { n: 'Power-Ballade', p: [['intro', 4], ['strophe', 8], ['strophe', 8], ['refrain', 8], ['strophe', 8], ['refrain', 8], ['bridge', 8], ['refrain', 8], ['outro', 4]] },
  kurz: { n: 'Kurz & knapp (unter 2 Minuten)', p: [['strophe', 8], ['refrain', 8], ['strophe', 8], ['refrain', 8], ['refrain', 8]] }
};
const GENRE_DEF = {
  punk: { bpm: 172, minor: false, root: 4, power: true, tuning: 'Standard (E)', drum: { intro: 'punk1', strophe: 'punk1', prechorus: 'punkhalf', refrain: 'punk2', bridge: 'punkhalf', breakdown: 'punkhalf', outro: 'punk1', solo: 'punk1', rap: 'punk1' }, gtr: { strophe: 'achtelpm', refrain: 'achtel', bridge: 'halbe', prechorus: 'pmauf', breakdown: 'stops' }, tone: 'dist', bass: 'achtel' },
  poppunk: { bpm: 182, minor: false, root: 9, power: true, tuning: 'Standard (E)', drum: { intro: 'poppunkc', strophe: 'poppunk', prechorus: 'punkhalf', refrain: 'poppunkc', bridge: 'punkhalf', outro: 'poppunkc', rap: 'poppunk', solo: 'skate', breakdown: 'punkhalf' }, gtr: { strophe: 'achtelpm', prechorus: 'pmauf', refrain: 'achtel', bridge: 'offbeat', breakdown: 'stops' }, tone: 'dist', bass: 'walk' },
  rock: { bpm: 122, minor: false, root: 4, power: false, tuning: 'Standard (E)', drum: { intro: 'rock3', strophe: 'rock1', prechorus: 'rock16', refrain: 'rockride', bridge: 'rock3', solo: 'rockride', outro: 'rock3', breakdown: 'rock3', rap: 'rock1' }, gtr: { strophe: 'rock', refrain: 'achtel', bridge: 'halbe', solo: 'achtel', intro: 'halbe' }, tone: 'crunch', tones: { refrain: 'dist', solo: 'dist' }, bass: 'achtel' },
  grunge: { bpm: 112, minor: true, root: 2, power: true, tuning: 'Drop D', drum: { intro: 'grunge', strophe: 'grunge', refrain: 'rock1', bridge: 'rock3', outro: 'grunge', prechorus: 'rock16', breakdown: 'rock3', solo: 'rock1', rap: 'grunge' }, gtr: { strophe: 'halbe', refrain: 'achtel', bridge: 'halbe', intro: 'halbe' }, tone: 'dist', tones: { strophe: 'clean', intro: 'clean' }, bass: 'achtel' },
  numetal: { bpm: 100, minor: true, root: 2, power: true, tuning: 'Drop D', drum: { intro: 'nu1', rap: 'nu2', strophe: 'nu2', prechorus: 'nu1', refrain: 'rock1', breakdown: 'nu3', bridge: 'nu3', outro: 'nu1', solo: 'nu4' }, gtr: { intro: 'chug', rap: 'kick', strophe: 'kick', prechorus: 'chug2', refrain: 'lang', breakdown: 'stops', bridge: 'chug' }, tone: 'high', bass: 'kick' },
  ballade: { bpm: 72, minor: false, root: 7, power: false, tuning: 'Standard (E)', drum: { intro: 'bal3', strophe: 'bal1', refrain: 'bal2', bridge: 'bal3', outro: 'bal3', prechorus: 'bal1', solo: 'bal2', breakdown: 'bal3', rap: 'bal1' }, gtr: { intro: 'arp', strophe: 'arp', refrain: 'halbe', bridge: 'arp', outro: 'arp' }, tone: 'clean', tones: { refrain: 'crunch', solo: 'dist' }, bass: 'lang' }
};
function partDefaults(type, genre) {
  const G = GENRE_DEF[genre] || GENRE_DEF.punk;
  return { drum: { pat: G.drum[type] || G.drum.strophe, fill: 'teil' }, gtr: { pat: G.gtr[type] || G.gtr.strophe || 'achtel', tone: (G.tones && G.tones[type]) || G.tone }, bass: G.bass, bpl: type === 'rap' ? 1 : 2 };
}
function fillChords(p, key, genre, power, progIdx = 0, used = null) {
  const L = progsFor(p.type === 'intro' || p.type === 'outro' ? 'refrain' : p.type, genre, key.minor);
  const pr = used ? (L.find(x => !used.has(x.s)) || L[0]) : L[Math.min(progIdx, L.length - 1)]; const ch = pr.s.split(' ').map(r => romanToChord(r, key, power));
  p.chords = Array.from({ length: p.bars }, (_, i) => ch[i % ch.length]);
  if (p.type === 'outro') p.chords[p.bars - 1] = romanToChord(key.minor ? 'i' : 'I', key, power);
  return pr;
}
function newPart(type, bars, s, name) {
  const n = name || PART_TYPES[type] || type; const p = { id: uid(), type, name: n, bars, chords: Array(bars).fill(''), lyrics: '', mel: [], riff: '', ...partDefaults(type, s.genre) };
  return p;
}
function createSong({ title = 'Neuer Song', genre = 'punk', struct = null, key = null, bpm = null, theme = '', lang = 'de', withChords = true } = {}) {
  const G = GENRE_DEF[genre] || GENRE_DEF.punk;
  const s = { id: uid(), title, status: 'idee', tags: [], folder: '', theme, lang, genre, created: Date.now(), updated: Date.now(), key: key || { root: G.root, minor: G.minor }, bpm: bpm || G.bpm, tuning: G.tuning, power: G.power, melInst: 'voice', parts: [], arr: [], versions: [], notes: '' };
  const st = STRUKTUR[struct || genre] || STRUKTUR.punk; const once = {}; const cnt = {}; const used = new Set();
  st.p.forEach(([type, bars]) => {
    const repeatable = ['refrain', 'prechorus'].includes(type);
    if (repeatable && once[type]) { s.arr.push(once[type].id); return; }
    cnt[type] = (cnt[type] || 0) + 1;
    const nm = (PART_TYPES[type] || type) + (['strophe', 'rap'].includes(type) ? ' ' + cnt[type] : '');
    const p = newPart(type, bars, s, nm);
    if (withChords) { const sameAs = s.parts.find(x => x.type === type); if (sameAs) p.chords = Array.from({ length: bars }, (_, i) => sameAs.chords[i % sameAs.bars]); else { const pr = fillChords(p, s.key, genre, s.power, 0, type === 'intro' || type === 'outro' ? null : used); used.add(pr.s); } }
    s.parts.push(p); s.arr.push(p.id); if (repeatable) once[type] = p;
  });
  return s;
}
const firstLyricPart = s => s.parts.find(p => ['strophe', 'rap'].includes(p.type)) || s.parts[0];
function addSong(s) { S.songs.unshift(s); S.cur = s.id; LS.set('cur', S.cur); LS.set('songs', S.songs); renderHeader(); }

// ---------- Versionen ----------
let snapT = 0;
function snapshot(s, label) { if (s.status === 'fertig') return; const c = JSON.parse(JSON.stringify({ ...s, versions: undefined })); s.versions = s.versions || []; s.versions.unshift({ ts: Date.now(), label: label || '', d: c }); if (s.versions.length > 40) s.versions.length = 40; saveSongs(); }
function autoSnap(s) { const v = s.versions && s.versions[0]; if (!v || Date.now() - v.ts > 8 * 60000) { if (Date.now() - snapT > 5000) { snapT = Date.now(); snapshot(s, 'automatisch'); } } }

// ---------- Kopfzeile ----------
function renderHeader() {
  const s = song(); const h = $('#hTitle');
  if (!s) { h.innerHTML = '<b>Krachkladde</b><small>Lauter schreiben.</small>'; return; }
  h.innerHTML = `<b>${esc(s.title)}</b><small>${esc([keyName(s.key), s.bpm + ' BPM', GENRES[s.genre] || ''].join(' · '))}</small>`;
  $('#hPlay').textContent = AU.playing() ? '■' : '▶';
}
$('#hSongs').addEventListener('click', () => { if (canBack()) back(true); else { S.detail = null; go('songs'); } });
$('#hTitle').addEventListener('click', () => { if (song()) { S.detail = song().id; go('songs'); } });
$('#hPlay').addEventListener('click', async () => {
  if (AU.playing()) { AU.stop(); renderHeader(); return; }
  const s = song(); if (!s) { toast('Erst einen Song anlegen.'); return; }
  toast(lade(), 1500);
  await AU.play(s, { mode: 'song', loop: false, onBar: m => { barMark(m); if (m.stop) renderHeader(); }, onEnd: renderHeader });
  renderHeader();
});
// laufenden Takt in der Ansicht markieren
function barMark(m) {
  $$('.bar.now').forEach(b => b.classList.remove('now'));
  if (m.stop || m.part == null) return;
  const b = $(`.bar[data-part="${m.part}"][data-bar="${m.bar}"]`); if (b) b.classList.add('now');
  const pl = $(`[data-playing-part]`); if (pl) pl.textContent = (song() && song().parts.find(p => p.id === m.part) || {}).name || '';
}

// ---------- Navigation ----------
const VIEWS = { songs: () => viewSongs(), texten: () => TX.view(), musik: () => MU.view(), ideen: () => ID.view(), lernen: () => LE.view() };
const NAV = [];
function go(v, opts, fromBack) {
  if (!VIEWS[v]) v = 'songs';
  if (!fromBack && S.view && (S.view !== v || S.detail)) { NAV.push({ v: S.view, d: S.detail, p: S.part }); if (NAV.length > 30) NAV.shift(); }
  S.view = v; if (v !== 'songs') S.detail = null; $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  if (location.hash.slice(1) !== v) history.replaceState(history.state, '', '#' + v);
  window.scrollTo(0, 0); VIEWS[v](opts); backBtn();
}
$$('#nav button').forEach(b => b.addEventListener('click', () => { if (b.dataset.v === 'songs') S.detail = null; go(b.dataset.v); }));
function needSong(el) {
  if (song()) return false;
  el.innerHTML = `<div class="empty"><b>Kein Song offen</b>${esc(leer('songs'))}<div class="row" style="justify-content:center;margin-top:14px"><button class="pri" id="ns1">Neuer Song</button><button id="ns2">Songs öffnen</button></div></div>`;
  $('#ns1', el).addEventListener('click', newSongDialog); $('#ns2', el).addEventListener('click', () => go('songs'));
  return true;
}

// ---------- Songs-Ansicht ----------
let songFilter = 'alle';
function viewSongs() {
  const el = $('#view');
  if (S.detail && S.songs.find(s => s.id === S.detail)) return songDetail(S.detail);
  const tags = [...new Set(S.songs.flatMap(s => [...(s.tags || []), s.folder].filter(Boolean)))];
  const list = S.songs.filter(s => songFilter === 'alle' || s.status === songFilter || (s.tags || []).includes(songFilter) || s.folder === songFilter);
  el.innerHTML = `<div class="row" style="margin-bottom:10px"><span class="tape">Songs</span><span class="sp"></span><button class="pri" id="nsong">+ Neuer Song</button></div>
  <div class="chips" style="margin-bottom:12px">${['alle', 'idee', 'entwurf', 'fertig', ...tags].map(f => `<button class="chip ${songFilter === f ? 'on' : ''}" data-f="${esc(f)}">${esc({ alle: 'Alle', idee: 'Ideen', entwurf: 'Entwürfe', fertig: 'Fertig' }[f] || f)}</button>`).join('')}</div>
  ${list.length ? `<div class="card list">${list.map(s => `<div class="item" data-id="${s.id}"><div class="sp"><b>${esc(s.title)}</b> ${s.id === S.cur ? '<span class="pill" style="color:var(--chord)">offen</span>' : ''}<div class="mini">${esc(keyName(s.key))} · ${s.bpm} BPM · ${esc(GENRES[s.genre] || '')}${(s.tags || []).length ? ' · ' + s.tags.map(esc).join(', ') : ''}</div></div><span class="pill ${s.status}">${{ idee: 'Idee', entwurf: 'Entwurf', fertig: 'Fertig' }[s.status]}</span></div>`).join('')}</div>`
      : `<div class="empty"><b>${S.songs.length ? 'Nichts gefunden' : 'Leere Bühne'}</b>${esc(S.songs.length ? 'Kein Song passt zu diesem Filter.' : leer('songs'))}</div>`}
  <div class="card in" style="margin-top:14px"><div class="row"><span>💡</span><div class="sp small">Idee im Kopf, aber keine Zeit? Lang aufs App-Icon drücken → <b>Schnelle Idee</b> oder <b>Summen</b>.</div></div></div>`;
  $('#nsong').addEventListener('click', newSongDialog);
  $$('[data-f]', el).forEach(b => b.addEventListener('click', () => { songFilter = b.dataset.f; viewSongs(); }));
  $$('.item[data-id]', el).forEach(i => i.addEventListener('click', () => { S.cur = i.dataset.id; LS.set('cur', S.cur); S.detail = S.cur; renderHeader(); songDetail(S.cur); backBtn(); window.scrollTo(0, 0); }));
}
function songDetail(id) {
  const s = S.songs.find(x => x.id === id); if (!s) return viewSongs(); S.cur = id; LS.set('cur', id); renderHeader();
  const el = $('#view'); const memos = LS.get('memos', []).filter(m => m.songId === id);
  const ord = (s.arr && s.arr.length ? s.arr : s.parts.map(p => p.id)).map(pid => s.parts.find(p => p.id === pid)).filter(Boolean);
  const dur = ord.reduce((a, p) => a + p.bars * 4 * 60 / s.bpm, 0);
  el.innerHTML = `<button class="gh sm" id="back">← Alle Songs</button>
  <div class="card"><label class="l" for="sTitle">Titel</label><input id="sTitle" value="${esc(s.title)}">
   <div class="g2"><div><label class="l">Status</label><select id="sStat">${['idee', 'entwurf', 'fertig'].map(x => `<option value="${x}" ${s.status === x ? 'selected' : ''}>${{ idee: 'Idee', entwurf: 'Entwurf', fertig: 'Fertig' }[x]}</option>`).join('')}</select></div>
   <div><label class="l">Ordner</label><input id="sFold" value="${esc(s.folder || '')}" placeholder="z. B. Band"></div></div>
   <label class="l">Tags (mit Komma)</label><input id="sTags" value="${esc((s.tags || []).join(', '))}" placeholder="Solo, Wut, Sommer">
   <label class="l">Worum geht's?</label><textarea id="sTheme" rows="2" placeholder="Thema, Stimmung, Botschaft …">${esc(s.theme || '')}</textarea>
   <label class="l">Sprache der Texte</label><select id="sLang"><option value="de">Deutsch</option><option value="en">Englisch</option><option value="mix">Gemischt</option></select>
  </div>
  <div class="card"><div class="row"><span class="tape">Aufbau</span><span class="sp mini">${ord.length} Teile · ca. ${Math.floor(dur / 60)}:${String(Math.round(dur % 60)).padStart(2, '0')} Min</span><button class="sm" id="playAll">▶ Ganzer Song</button><button class="sm" id="tl">🎞 Zeitleiste</button><button class="sm" id="tcS">🔎 Theorie-Check</button></div>
   <div class="chips" id="arr" style="margin:10px 0">${ord.map((p, i) => `<button class="chip" data-i="${i}">${i + 1}. ${esc(p.name)}</button>`).join('')}</div>
   <div class="mini">Antippen = verschieben oder entfernen. Die Reihenfolge ist die Abspiel-Reihenfolge.</div>
   <div class="row" style="margin-top:8px"><button class="sm" id="arrAdd">+ Teil in den Ablauf</button><button class="sm" id="newPart">+ Neuer Teil</button></div>
   <details style="margin-top:8px"><summary>Alle Teile (${s.parts.length})</summary><div class="list">${s.parts.map(p => `<div class="item" data-p="${p.id}"><div class="sp"><b>${esc(p.name)}</b><div class="mini">${esc(PART_TYPES[p.type] || p.type)} · ${p.bars} Takte · ${esc((p.chords || []).filter(Boolean).slice(0, 4).join(' '))}</div></div><span>›</span></div>`).join('')}</div></details>
  </div>
  <div class="card"><div class="row"><span class="tape g">Export</span></div><div class="g2" style="margin-top:10px">
   <button id="exTxt">📋 Text + Akkorde</button><button id="exPdf">📄 Akkordblatt (PDF)</button><button id="exMp3">🎧 Demo als MP3</button><button id="exDup">⧉ Song kopieren</button></div><div id="exProg"></div></div>
  <div class="card"><div class="row"><span class="tape g">Versionen</span><span class="sp"></span><button class="sm" id="vSave">Version speichern</button></div>
   ${s.status === 'fertig' ? '<p class="mini">Der Song ist fertig. Alte Versionen wurden aufgeräumt.</p>' : (s.versions || []).length ? `<div class="list">${s.versions.slice(0, 12).map((v, i) => `<div class="item" data-v="${i}"><div class="sp small">${fmtDate(v.ts)} <span class="mini">${esc(v.label)}</span></div><span class="mini">zurückholen ›</span></div>`).join('')}</div>` : '<p class="mini">Noch keine Versionen. Die App speichert beim Arbeiten automatisch alle paar Minuten eine.</p>'}
  </div>
  <div class="card"><div class="row"><span class="tape g">Sprachmemos</span><span class="sp"></span><button class="sm" id="memoRec">● Aufnehmen</button></div><div id="memos">${memos.length ? memos.map(m => `<div class="item" data-m="${m.id}"><span>▶</span><div class="sp small">${esc(m.name)} <span class="mini">${fmtDate(m.ts)} · ${Math.round(m.dur)} s</span></div></div>`).join('') : `<p class="mini">${esc(leer('memos'))}</p>`}</div></div>
  <button class="gh" id="sDel" style="color:var(--bad)">Song löschen</button>`;
  $('#sLang').value = s.lang || 'de';
  $('#back').addEventListener('click', () => { S.detail = null; viewSongs(); backBtn(); });
  $('#sTitle').addEventListener('input', e => { s.title = e.target.value || 'Ohne Titel'; touch(s, false); });
  $('#sFold').addEventListener('change', e => { s.folder = e.target.value.trim(); touch(s, false); });
  $('#sTags').addEventListener('change', e => { s.tags = e.target.value.split(',').map(x => x.trim()).filter(Boolean); touch(s, false); });
  $('#sTheme').addEventListener('input', e => { s.theme = e.target.value; touch(s, false); });
  $('#sLang').addEventListener('change', e => { s.lang = e.target.value; touch(s, false); });
  $('#sStat').addEventListener('change', async e => {
    const v = e.target.value;
    if (v === 'fertig') {
      const yes = await ask('Song fertig? 🤘', 'Dann räumt die App die alten Versionen auf. Vorher eine letzte Sicherung als Datei speichern?', 'Sichern & fertig', 'Nur fertig');
      if (yes) { const b = await EXP.backup(); await shareOrSave(b, 'Krachkladde-Sicherung ' + new Date().toISOString().slice(0, 10) + '.json'); }
      s.versions = []; toast('Fertig! Ab in den Proberaum damit.');
    }
    s.status = v; touch(s, false); songDetail(id);
  });
  $('#playAll').addEventListener('click', () => $('#hPlay').click());
  $('#tl').addEventListener('click', () => ARR.songView(s));
  $('#tcS').addEventListener('click', () => MU.checkSheet(s));
  $$('#arr [data-i]').forEach(b => b.addEventListener('click', () => arrEdit(s, +b.dataset.i)));
  $('#arrAdd').addEventListener('click', () => sheet(`<h2>Welcher Teil?</h2><div class="list">${s.parts.map(p => `<div class="item" data-p="${p.id}"><b class="sp">${esc(p.name)}</b><span>+</span></div>`).join('')}</div>`, (el2, api) => $$('[data-p]', el2).forEach(i => i.addEventListener('click', () => { s.arr = s.arr && s.arr.length ? s.arr : s.parts.map(p => p.id); s.arr.push(i.dataset.p); touch(s); api.close(); songDetail(id); }))));
  $('#newPart').addEventListener('click', () => newPartDialog(s, () => songDetail(id)));
  $$('[data-p]', el).forEach(i => i.addEventListener('click', () => { S.part = i.dataset.p; go('texten'); }));
  $('#exTxt').addEventListener('click', () => shareText(EXP.text(s), s.title));
  $('#exPdf').addEventListener('click', () => shareOrSave(EXP.pdf(s), EXP.fname(s, 'pdf')));
  $('#exMp3').addEventListener('click', async () => {
    const pr = $('#exProg'); pr.innerHTML = `<div class="load"><span class="spin"></span><span id="pp">Band nimmt auf … 0 %</span></div>`;
    try { const b = await EXP.demo(s, f => { const x = $('#pp'); if (x) x.textContent = (f < .6 ? 'Band nimmt auf … ' : 'Wird zu MP3 gepresst … ') + Math.round(f * 100) + ' %'; }); pr.innerHTML = ''; await shareOrSave(b, EXP.fname(s, 'mp3')); }
    catch (e) { console.error(e); pr.innerHTML = `<p class="mini" style="color:var(--bad)">Export ging schief: ${esc(e.message)}</p>`; }
  });
  $('#exDup').addEventListener('click', () => { const c = JSON.parse(JSON.stringify(s)); c.id = uid(); c.title += ' (Kopie)'; c.versions = []; c.created = c.updated = Date.now(); c.status = 'entwurf'; addSong(c); toast('Kopie angelegt'); songDetail(c.id); });
  $('#vSave').addEventListener('click', async () => { const l = await prompt2('Version speichern', 'Name (optional)', '', 'z. B. vor der Bandprobe'); if (l === null) return; snapshot(s, l || 'von Hand'); toast('Version gespeichert'); songDetail(id); });
  $$('[data-v]', el).forEach(i => i.addEventListener('click', async () => { const v = s.versions[+i.dataset.v]; if (!(await ask('Version zurückholen?', `Stand vom ${fmtDate(v.ts)} wird geladen. Der jetzige Stand wird vorher als Version gesichert.`, 'Zurückholen'))) return; snapshot(s, 'vor Wiederherstellung'); const keep = s.versions; Object.assign(s, JSON.parse(JSON.stringify(v.d)), { versions: keep, id: s.id }); touch(s, false); toast('Zurückgeholt'); songDetail(id); }));
  $('#memoRec').addEventListener('click', () => memoDialog(s.id, () => songDetail(id)));
  $$('[data-m]', el).forEach(i => i.addEventListener('click', () => memoSheet(i.dataset.m, () => songDetail(id))));
  $('#sDel').addEventListener('click', async () => { if (!(await ask('Song löschen?', `„${esc(s.title)}“ ist danach weg. Wirklich?`, 'Löschen'))) return; S.songs = S.songs.filter(x => x.id !== id); if (S.cur === id) { S.cur = null; LS.set('cur', null); } LS.set('songs', S.songs); S.detail = null; renderHeader(); viewSongs(); });
}
function arrEdit(s, i) {
  s.arr = s.arr && s.arr.length ? s.arr : s.parts.map(p => p.id); const p = s.parts.find(x => x.id === s.arr[i]);
  sheet(`<h2>${esc(p ? p.name : '')}</h2><div class="g2"><button data-a="up">↑ Früher</button><button data-a="down">↓ Später</button><button data-a="dup">Nochmal danach</button><button data-a="del">Aus Ablauf entfernen</button></div><button style="width:100%;margin-top:8px" data-a="open">Teil bearbeiten</button>`, (el, api) => {
    $$('[data-a]', el).forEach(b => b.addEventListener('click', () => {
      const a = b.dataset.a, A = s.arr;
      if (a === 'up' && i > 0) [A[i - 1], A[i]] = [A[i], A[i - 1]];
      if (a === 'down' && i < A.length - 1) [A[i + 1], A[i]] = [A[i], A[i + 1]];
      if (a === 'dup') A.splice(i + 1, 0, A[i]);
      if (a === 'del') A.splice(i, 1);
      if (a === 'open') { api.close(); S.part = p.id; go('texten'); return; }
      touch(s); api.close(); songDetail(s.id);
    }));
  });
}
function newPartDialog(s, done) {
  sheet(`<h2>Neuer Teil</h2><div class="chips">${Object.entries(PART_TYPES).map(([k, v]) => `<button class="chip" data-t="${k}">${v}</button>`).join('')}</div>
   <label class="l">Takte</label><select id="npB">${[2, 4, 8, 12, 16].map(n => `<option ${n === 8 ? 'selected' : ''}>${n}</option>`).join('')}</select>
   <label class="l"><input type="checkbox" id="npC" checked style="vertical-align:middle"> Akkorde vorschlagen lassen</label>`, (el, api) => {
    $$('[data-t]', el).forEach(b => b.addEventListener('click', () => {
      const type = b.dataset.t; const n = s.parts.filter(p => p.type === type).length; const p = newPart(type, +$('#npB', el).value, s, (PART_TYPES[type]) + (n ? ' ' + (n + 1) : ''));
      if ($('#npC', el).checked) fillChords(p, s.key, s.genre, s.power, n);
      s.parts.push(p); s.arr = s.arr && s.arr.length ? s.arr : s.parts.map(x => x.id); if (!s.arr.includes(p.id)) s.arr.push(p.id);
      S.part = p.id; touch(s); api.close(); done && done(p);
    }));
  });
}

// ---------- Neuer Song: direkt oder mit Assistent ----------
function newSongDialog() {
  sheet(`<h2>Neuer Song</h2><p class="small mute">Wie willst du starten?</p>
   <button class="pri" style="width:100%;margin-bottom:8px" id="nsA">🧭 Mit Assistent (Schritt für Schritt)</button>
   <button style="width:100%;margin-bottom:8px" id="nsD">⚡ Direkt loslegen</button>
   <button style="width:100%;margin-bottom:8px" id="nsR">🤘 Ramones-Builder</button>
   <button style="width:100%" id="nsL">📄 Leeres Blatt (ohne Akkorde)</button>`, (el, api) => {
    $('#nsR', el).addEventListener('click', () => { api.close(); RAM.open(); });
    $('#nsA', el).addEventListener('click', () => { api.close(); assistant(); });
    $('#nsD', el).addEventListener('click', async () => { api.close(); const t = await prompt2('Direkt loslegen', 'Arbeitstitel', '', 'Kann man später ändern'); if (t === null) return; const g = LS.get('set', {}).genre || 'punk'; addSong(createSong({ title: t || 'Ohne Titel', genre: g })); S.part = firstLyricPart(song()).id; go('texten'); });
    $('#nsL', el).addEventListener('click', async () => { api.close(); const t = await prompt2('Leeres Blatt', 'Arbeitstitel', '', ''); if (t === null) return; const s = createSong({ title: t || 'Ohne Titel', genre: LS.get('set', {}).genre || 'punk', struct: 'kurz', withChords: false }); addSong(s); S.part = s.parts[0].id; go('texten'); });
  });
}
function assistant() {
  const A = { step: 0, title: '', theme: '', genre: LS.get('set', {}).genre || 'punk', mood: '', bpm: null, struct: null, key: null, lang: LS.get('set', {}).lang || 'de' };
  const steps = ['Thema', 'Genre', 'Tempo', 'Aufbau', 'Tonart', 'Los!'];
  const sh = sheet('<div id="asw"></div>'); const box = $('#asw', sh.el);
  const nav = (back = true, nextLbl = 'Weiter') => `<div class="row" style="margin-top:14px">${back && A.step ? '<button class="sp" id="aB">Zurück</button>' : ''}<button class="pri sp" id="aN">${nextLbl}</button></div>`;
  const draw = () => {
    const st = steps[A.step]; let h = `<div class="mini">Schritt ${A.step + 1} von ${steps.length}</div><h2>${st}</h2>`;
    if (A.step === 0) {
      h += `<label class="l">Worum soll's gehen?</label><textarea id="aT" rows="3" placeholder="z. B. Wut auf den Vermieter, aber mit Humor">${esc(A.theme)}</textarea>
      <div class="row" style="margin-top:6px"><button class="sm" id="aDice">🎲 Würfeln</button>${KI.ok() ? '<button class="sm" id="aKI">✨ Bausteine von der KI</button>' : ''}</div><div id="aOut"></div>
      <label class="l">Arbeitstitel</label><input id="aTi" value="${esc(A.title)}" placeholder="kann später kommen">
      <label class="l">Sprache</label><select id="aL"><option value="de">Deutsch</option><option value="en">Englisch</option><option value="mix">Gemischt</option></select>` + nav(false);
    }
    if (A.step === 1) h += `<p class="small mute">Bestimmt Beats, Gitarrenspiel und Tempo-Vorschlag. Kannst du pro Teil später ändern.</p><div class="chips">${Object.entries(GENRES).map(([k, v]) => `<button class="chip ${A.genre === k ? 'on' : ''}" data-g="${k}">${v}</button>`).join('')}</div>` + nav();
    if (A.step === 2) { const b = A.bpm || GENRE_DEF[A.genre].bpm; h += `<p class="small mute">Wie schnell? Als Drummer kennst du das 😉 Tipp: Tap-Knopf im Takt drücken.</p><div class="row"><input type="range" id="aBpm" min="50" max="240" value="${b}" class="sp"><b id="aBv" style="min-width:70px;text-align:right">${b} BPM</b></div><button id="aTap" style="width:100%;margin-top:10px;min-height:64px">TAP</button><button class="sm" id="aHear" style="margin-top:8px">▶ Beat anhören</button>` + nav(); }
    if (A.step === 3) h += `<p class="small mute">Welcher Aufbau? Teile kannst du später hinzufügen, löschen und umstellen.</p><div class="list">${Object.entries(STRUKTUR).map(([k, v]) => `<div class="item" data-s="${k}"><div class="sp"><b>${v.n}</b> ${(A.struct || A.genre) === k ? '✓' : ''}<div class="mini">${v.p.map(x => PART_TYPES[x[0]]).join(' → ')}</div></div></div>`).join('')}</div>` + nav();
    if (A.step === 4) { const k = A.key || { root: GENRE_DEF[A.genre].root, minor: GENRE_DEF[A.genre].minor }; A.key = k; h += `<p class="small mute">Dur klingt eher hell und nach vorn, Moll eher dunkel und ernst. Für Gitarre sind E, A, D und G besonders bequem.</p><div class="g2"><select id="aR">${SH.map((n, i) => `<option value="${i}" ${k.root === i ? 'selected' : ''}>${nn(i, useFlats(i, k.minor))}</option>`).join('')}</select><select id="aM"><option value="0">Dur</option><option value="1" ${k.minor ? 'selected' : ''}>Moll</option></select></div><div class="hint">Singst du selbst? Probier die Tonart mit „Anhören“ und summ mit. Zu hoch oder zu tief? Einfach verschieben, die App transponiert alles mit.</div><button class="sm" id="aHear2">▶ Anhören</button>` + nav(); }
    if (A.step === 5) h += `<p>Alles bereit: <b>${esc(A.title || 'Ohne Titel')}</b>, ${esc(GENRES[A.genre])}, ${A.bpm || GENRE_DEF[A.genre].bpm} BPM, ${esc(keyName(A.key))}.</p><p class="small mute">Die App legt die Teile mit passenden Akkord-Vorschlägen, Beats und Gitarrenspiel an. Den Text schreibst du. 🤘</p>` + nav(true, 'Song anlegen');
    box.innerHTML = h;
    const nb = $('#aN', box); const bb = $('#aB', box);
    bb && bb.addEventListener('click', () => { A.step--; draw(); });
    nb.addEventListener('click', () => {
      if (A.step === 0) { A.theme = $('#aT', box).value; A.title = $('#aTi', box).value; A.lang = $('#aL', box).value; }
      if (A.step === 5) { AU.stop(); const s = createSong({ title: A.title || 'Ohne Titel', genre: A.genre, struct: A.struct || A.genre, key: A.key, bpm: A.bpm, theme: A.theme, lang: A.lang }); addSong(s); sh.close(); S.part = firstLyricPart(s).id; toast('Song angelegt. Jetzt du!'); go('texten'); return; }
      AU.stop(); A.step++; draw();
    });
    if (A.step === 0) {
      $('#aL', box).value = A.lang;
      $('#aDice', box).addEventListener('click', () => { const t = ID.diceTheme(A.lang); $('#aT', box).value = t; });
      const k = $('#aKI', box); k && k.addEventListener('click', async () => { const o = $('#aOut', box); const th = $('#aT', box).value.trim(); if (!th) { toast('Erst kurz das Thema eintippen.'); return; } loading(o, 'Die KI sammelt Bausteine …'); try { const r = await KI.ideen(th, $('#aL', box).value); o.innerHTML = `<div class="ai"><div class="lab">BAUSTEINE (KI)</div><div class="mini">Titel</div><div class="chips">${r.titel.map(t => `<button class="chip" data-ti="${esc(t)}">${esc(t)}</button>`).join('')}</div><div class="mini" style="margin-top:6px">Bilder</div><div class="small">${r.bilder.map(esc).join(' · ')}</div><div class="mini" style="margin-top:6px">Herangehensweisen</div><div class="small">${r.winkel.map(esc).join('<br>')}</div></div>`; $$('[data-ti]', o).forEach(b => b.addEventListener('click', () => { $('#aTi', box).value = b.dataset.ti; })); } catch (e) { o.innerHTML = `<p class="mini">${esc(e.message)}</p>`; } });
    }
    if (A.step === 1) $$('[data-g]', box).forEach(b => b.addEventListener('click', () => { A.genre = b.dataset.g; A.bpm = null; A.key = null; A.struct = null; draw(); }));
    if (A.step === 2) {
      const r = $('#aBpm', box), v = $('#aBv', box); r.addEventListener('input', () => { A.bpm = +r.value; v.textContent = r.value + ' BPM'; });
      const taps = []; $('#aTap', box).addEventListener('click', () => { const n = performance.now(); taps.push(n); while (taps.length > 6) taps.shift(); if (taps.length >= 3) { const d = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); A.bpm = clamp(Math.round(60000 / d), 50, 240); r.value = A.bpm; v.textContent = A.bpm + ' BPM'; } });
      $('#aHear', box).addEventListener('click', () => { const G = GENRE_DEF[A.genre]; AU.preview([romanToChord(G.minor ? 'i' : 'I', { root: G.root, minor: G.minor }, G.power)], { bpm: A.bpm || G.bpm, drums: G.drum.strophe, gtr: G.gtr.strophe, tone: G.tone, bars: 2, tuning: G.tuning }); });
    }
    if (A.step === 3) $$('[data-s]', box).forEach(i => i.addEventListener('click', () => { A.struct = i.dataset.s; draw(); }));
    if (A.step === 4) {
      const upd = () => { A.key = { root: +$('#aR', box).value, minor: $('#aM', box).value === '1' }; };
      $('#aR', box).addEventListener('change', upd); $('#aM', box).addEventListener('change', upd);
      $('#aHear2', box).addEventListener('click', () => { upd(); const G = GENRE_DEF[A.genre]; const pr = progsFor('refrain', A.genre, A.key.minor)[0]; AU.preview(pr.s.split(' ').map(r => romanToChord(r, A.key, G.power)), { bpm: A.bpm || G.bpm, drums: G.drum.refrain, gtr: G.gtr.refrain || 'achtel', tone: G.tone, tuning: G.tuning }); });
    }
  };
  sh.onclose = () => AU.stop();
  draw();
}

// ---------- Memos ----------
function memoDialog(songId, done, kind = 'memo') {
  let rec = false, t0 = 0, iv;
  const sh = sheet(`<h2>Sprachmemo</h2><p class="small mute">Summen, singen, Riff vorspielen, Idee einsprechen: alles erlaubt.</p><div class="meter"><i id="mLv"></i></div><p class="center" id="mT" style="font-size:28px;text-align:center;margin:12px 0">0:00</p><button class="pri" style="width:100%;min-height:60px" id="mGo">● Aufnahme starten</button>`, (el) => {
    $('#mGo', el).addEventListener('click', async () => {
      if (!rec) {
        try { await MIC.startRec({ track: 'pitch', onLevel: r => { const x = $('#mLv', el); if (x) x.style.width = Math.min(100, r * 400) + '%'; } }); } catch (e) { toast(MIC.micErr(e)); return; }
        rec = true; t0 = Date.now(); $('#mGo', el).innerHTML = '<span class="recdot"></span> Stopp & speichern'; iv = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); const x = $('#mT', el); if (x) x.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, 250);
      } else {
        clearInterval(iv); const r = await MIC.stopRec(); rec = false;
        if (r && r.blob) { const name = await prompt2('Memo speichern', 'Name', 'Memo ' + new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })); await MIC.saveMemo(r.blob, { dur: r.dur, name: name || 'Memo', songId, kind }); toast('Memo gespeichert'); }
        sh.close(); done && done();
      }
    });
  });
  sh.onclose = () => { clearInterval(iv); if (MIC.recording()) MIC.stopRec(); };
}
function memoSheet(id, done) {
  const m = LS.get('memos', []).find(x => x.id === id); if (!m) return; let a = null;
  sheet(`<h2>${esc(m.name)}</h2><p class="mini">${fmtDate(m.ts)} · ${Math.round(m.dur)} s</p><div class="g2"><button class="pri" id="mP">▶ Abspielen</button><button id="mS">Teilen</button><button id="mR">Umbenennen</button><button id="mD" style="color:var(--bad)">Löschen</button></div>`, (el, api) => {
    $('#mP', el).addEventListener('click', async () => { if (a) { a.pause(); a = null; $('#mP', el).textContent = '▶ Abspielen'; return; } a = await MIC.playMemo(id); if (a) { $('#mP', el).textContent = '■ Stopp'; a.onended = () => { a = null; const b = $('#mP', el); if (b) b.textContent = '▶ Abspielen'; }; } });
    $('#mS', el).addEventListener('click', async () => { const b = await IDB.get('memo:' + id); if (b) shareOrSave(b, m.name.replace(/[^A-Za-zÄÖÜäöüß0-9 _-]/g, '') + (b.type.includes('mp4') ? '.m4a' : '.webm')); });
    $('#mR', el).addEventListener('click', async () => { const n = await prompt2('Umbenennen', 'Name', m.name); if (!n) return; const L = LS.get('memos', []); const x = L.find(y => y.id === id); x.name = n; LS.set('memos', L); api.close(); done && done(); });
    $('#mD', el).addEventListener('click', async () => { if (!(await ask('Memo löschen?', 'Die Aufnahme ist danach weg.', 'Löschen'))) return; await MIC.delMemo(id); api.close(); done && done(); });
    api.onclose = () => { if (a) a.pause(); };
  });
}

// ---------- Einstellungen ----------
$('#hSet').addEventListener('click', settings);
$('#hHelp').addEventListener('click', () => HELP.open());
function settings() {
  const st = LS.get('set', {}); const auto = KI.helper();
  sheet(`<h2>Einstellungen</h2>
  <label class="l">Link-Helfer (für KI-Funktionen)</label><input id="stH" type="url" value="${esc(st.helper || '')}" placeholder="${esc(auto || 'https://…workers.dev')}">
  <p class="mini">${auto && !st.helper ? '✓ Übernommen aus der Vorratskammer: ' + esc(auto) : 'Derselbe Helfer wie in der Vorratskammer. Kostenlos über Cloudflare.'}</p>
  <label class="l"><input type="checkbox" id="stK" ${st.ki !== false ? 'checked' : ''} style="vertical-align:middle"> KI-Funktionen anzeigen</label>
  <div class="g2"><div><label class="l">Lieblings-Genre</label><select id="stG">${Object.entries(GENRES).map(([k, v]) => `<option value="${k}" ${(st.genre || 'punk') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
  <div><label class="l">Textsprache</label><select id="stL"><option value="de">Deutsch</option><option value="en">Englisch</option><option value="mix">Gemischt</option></select></div></div>
  <h2 style="margin-top:16px">Lautstärken</h2>
  ${[['gtr', 'Gitarre'], ['bass', 'Bass'], ['drums', 'Drums'], ['mel', 'Melodie'], ['click', 'Klick']].map(([k, n]) => `<div class="row nw"><span style="width:80px" class="small">${n}</span><input type="range" min="0" max="1.3" step="0.05" value="${AU.VOL[k]}" data-vol="${k}" class="sp"></div>`).join('')}
  <h2 style="margin-top:16px">Sicherung</h2><div class="g2"><button id="stB">💾 Sichern</button><button id="stR">📂 Einspielen</button></div><input type="file" id="stF" accept=".json,application/json" hidden>
  <p class="mini">Alles liegt nur auf deinem Handy. Ab und zu sichern schadet nicht.</p>
  <details><summary>Über Krachkladde · ${APP_VERSION}</summary><p class="small">Gebaut für Songs mit Krach. Klänge: Gitarren und Bass aus dem Musyng-Kite-Soundfont (CC BY-SA 3.0, über midi-js-soundfonts von gleitz), Schlagzeug aus „Virtuosity Drums“ von Versilian/Austin McMahon (CC0). Wörterbücher: igerman98 (GPL), CMU Pronouncing Dictionary, FrequencyWords (Hermit Dave, MIT). MP3: LAME (LGPL).</p></details>`, (el) => {
    $('#stL', el).value = st.lang || 'de';
    const save = () => { const n = LS.get('set', {}); n.helper = $('#stH', el).value.trim(); n.ki = $('#stK', el).checked; n.genre = $('#stG', el).value; n.lang = $('#stL', el).value; LS.set('set', n); };
    $$('input,select', el).forEach(i => i.addEventListener('change', save));
    $$('[data-vol]', el).forEach(r => r.addEventListener('input', () => AU.setVol(r.dataset.vol, +r.value)));
    $('#stB', el).addEventListener('click', async () => { const b = await EXP.backup(); shareOrSave(b, 'Krachkladde-Sicherung ' + new Date().toISOString().slice(0, 10) + '.json'); });
    $('#stR', el).addEventListener('click', () => $('#stF', el).click());
    $('#stF', el).addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; try { const n = await EXP.restore(f); S.songs = LS.get('songs', []); toast(n + ' Songs eingespielt'); go(S.view); } catch (x) { toast(x.message, 4000); } });
  });
}

// ---------- Sprachbefehle ----------
$('#hMic').addEventListener('click', async () => {
  if (!MIC.hasSR) { toast('Sprachbefehle gehen in diesem Browser nicht.'); return; }
  const b = $('#hMic'); b.innerHTML = '<span class="recdot"></span>'; toast('Ich höre … z. B. „Spiel den Refrain“', 2500);
  let alts = []; try { alts = await MIC.listenOnce('de-DE'); } catch (e) { toast('Nicht verstanden (' + e.message + ')'); }
  b.textContent = '🎙'; if (alts.length) command(alts);
});
function command(alts) {
  const t = alts[0].toLowerCase(); const s = song();
  const partBy = w => s && s.parts.find(p => p.name.toLowerCase().includes(w) || (PART_TYPES[p.type] || '').toLowerCase().includes(w));
  let m;
  if (/^(stopp|stop|halt|aus|ruhe)/.test(t)) { AU.stop(); renderHeader(); toast('Ruhe im Proberaum.'); return; }
  if ((m = t.match(/(?:neue |schnelle )?idee[:,]?\s+(.+)/))) { ID.add({ type: 'text', text: m[1] }); toast('Idee notiert: ' + m[1]); return; }
  if (/neuer song/.test(t)) { newSongDialog(); return; }
  if ((m = t.match(/(?:reim|reime|reimt) (?:auf|sich auf)?\s*(.+)/))) { go('texten'); setTimeout(() => TX.rhymeSheet(m[1].trim()), 100); return; }
  if ((m = t.match(/tempo (\d+)/)) && s) { s.bpm = clamp(+m[1], 40, 260); touch(s); toast('Tempo ' + s.bpm); if (S.view === 'musik') go('musik'); return; }
  if (/schneller/.test(t) && s) { s.bpm = clamp(s.bpm + 10, 40, 260); touch(s); toast('Tempo ' + s.bpm); return; }
  if (/langsamer/.test(t) && s) { s.bpm = clamp(s.bpm - 10, 40, 260); touch(s); toast('Tempo ' + s.bpm); return; }
  if (/summen|aufnehmen|memo/.test(t)) { memoDialog(s ? s.id : null, null); return; }
  if ((m = t.match(/(?:spiel|spiele|abspielen|play)\s*(?:den|die|das)?\s*(.*)/)) && s) {
    const w = m[1].trim(); if (!w || /song|alles|ganze/.test(w)) { $('#hPlay').click(); return; }
    const p = partBy(w.split(' ')[0]); if (p) { AU.play(s, { mode: 'part', partId: p.id, loop: true, onBar: barMark }); toast('▶ ' + p.name); renderHeader(); return; }
  }
  for (const v of ['songs', 'texten', 'musik', 'ideen', 'lernen']) if (t.includes(v)) { go(v); return; }
  toast('„' + alts[0] + '“ – das kenn ich nicht. Versuch z. B. „Spiel den Refrain“, „Tempo 160“ oder „Idee: …“', 4000);
}

// ---------- Zurück (App-Knopf und Android-Zurücktaste) ----------
let backT = 0;
const canBack = () => sheets.length > 0 || !!S.detail || NAV.length > 0;
function backBtn() { const b = $('#hSongs'); if (!b) return; const c = !!S.detail || NAV.length > 0; b.textContent = c ? '←' : '🎸'; b.setAttribute('aria-label', c ? 'Zurück' : 'Songs'); }
function guard() { history.pushState({ kk: 1 }, '', location.hash || '#' + S.view); }
function back(fromButton) {
  if (sheets.length) { sheets[sheets.length - 1].close(); return true; }
  if (S.detail) { S.detail = null; if (S.view === 'songs') { viewSongs(); backBtn(); return true; } }
  if (NAV.length) { const n = NAV.pop(); S.detail = n.d; if (n.p) S.part = n.p; go(n.v, null, true); return true; }
  return false;
}
addEventListener('popstate', () => {
  if (back()) { guard(); backT = 0; return; }
  if (Date.now() - backT < 2500) { AU.stop(); history.back(); return; }
  backT = Date.now(); toast('Nochmal zurück zum Beenden 👋', 2200); guard();
});
document.addEventListener('visibilitychange', () => { if (document.hidden && AU.playing()) { AU.stop(); renderHeader(); } });

// ---------- Start ----------
(function start() {
  const q = new URLSearchParams(location.search).get('go');
  const v = location.hash.slice(1) || (song() ? 'texten' : 'songs');
  go(VIEWS[v] ? v : 'songs');
  renderHeader();
  if (q === 'idee') { go('ideen'); setTimeout(() => ID.quick('text'), 200); }
  if (q === 'summen') { go('ideen'); setTimeout(() => ID.quick('summen'), 200); }
  if (q === 'neu') newSongDialog();
  if (q) history.replaceState(history.state, '', location.pathname + location.hash);
  guard(); backBtn(); HELP.firstRun();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
  W.loadDE();
  // Alle Klänge einmal im Hintergrund holen, damit die App auch im Funkloch komplett spielt
  setTimeout(async () => {
    if (LS.get('sndCached', 0) >= 1 || !navigator.onLine || !('serviceWorker' in navigator)) return;
    const urls = []; const R = { gc: [35, 76], gm: [35, 69], bp: [23, 60] };
    for (const [k, [a, b]] of Object.entries(R)) for (let m = a; m <= b; m++) urls.push(`snd/${k}/${m}.mp3`);
    for (const [k, n] of Object.entries({ kick: 6, rim: 5, snare: 6, hhc: 6, hho: 2, hhp: 1, crash: 3, ride: 3, bell: 1, htom: 3, ltom: 3 })) for (let i = 1; i <= n; i++) urls.push(`snd/drums/${k}${i}.mp3`);
    urls.push('lib/lame.min.js');
    let i = 0, ok = 0; const run = async () => { while (i < urls.length) { const u = urls[i++]; try { const r = await fetch(u); if (r.ok) ok++; } catch (e) { } } };
    await Promise.all([run(), run(), run()]);
    if (ok === urls.length) LS.set('sndCached', 1);
  }, 6000);
})();
