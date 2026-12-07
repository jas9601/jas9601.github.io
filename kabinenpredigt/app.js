// Kabinenpredigt – Oberfläche (Etappe 1)
'use strict';
const VERSION = '0.3.2 · Etappe 1';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const app = $('#app');
let SLOT = null;
const UI = { tab: 'buero', view: null, liga: null, ligaMode: 'tab', round: null, sort: 'pos', clubView: null, busy: false, newGame: null };

// ---------- Speicher (IndexedDB) ----------
const DB = {
  db: null,
  open() { return this.db ? Promise.resolve(this.db) : new Promise((res, rej) => { const r = indexedDB.open('kabinenpredigt', 1); r.onupgradeneeded = () => r.result.createObjectStore('slots'); r.onsuccess = () => { this.db = r.result; res(this.db); }; r.onerror = () => rej(r.error); }); },
  async tx(mode, fn) { const db = await this.open(); return new Promise((res, rej) => { const t = db.transaction('slots', mode); const st = t.objectStore('slots'); const q = fn(st); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); },
  get(k) { return this.tx('readonly', s => s.get(k)); },
  put(k, v) { return this.tx('readwrite', s => s.put(v, k)); },
  del(k) { return this.tx('readwrite', s => s.delete(k)); },
};
const META_KEY = 'kp-meta';
const getMeta = () => { try { return JSON.parse(localStorage.getItem(META_KEY)) || {}; } catch (e) { return {}; } };
function setMeta(slot, m) { const all = getMeta(); if (m) all[slot] = m; else delete all[slot]; try { localStorage.setItem(META_KEY, JSON.stringify(all)); } catch (e) { } }
let saveT = null, saving = false;
function save(now) {
  clearTimeout(saveT);
  const run = async () => {
    if (!G || !SLOT || saving) return; saving = true;
    try {
      G.rs = RS; await DB.put(SLOT, G);
      const c = myClub();
      setMeta(SLOT, { name: G.manager.name, club: c ? c.name : 'vereinslos', short: c ? c.short : '–', c1: c ? c.c1 : '#333', c2: c ? c.c2 : '#666', date: G.day, season: G.season });
    } catch (e) { toast('Speichern hat nicht geklappt'); }
    saving = false;
  };
  if (now) return run(); saveT = setTimeout(run, 1200);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) save(true); });

// ---------- Kleine Helfer ----------
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2400); }
function lum(hex) { const n = parseInt(hex.slice(1), 16); const r = n >> 16, g = n >> 8 & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
function badge(c, cls = '') { if (!c) return `<div class="badge ${cls}" style="background:#333">?</div>`; const fg = lum(c.c1) > 0.6 ? '#111' : '#fff'; return `<div class="badge ${cls}" style="background:linear-gradient(135deg,${c.c1} 0 62%,${c.c2} 62% 100%);color:${fg}">${esc(c.short)}</div>`; }
const posCls = p => p === 'TW' ? 'pTW' : ['IV', 'LV', 'RV'].includes(p) ? 'pD' : ['ZDM', 'ZM', 'ZOM'].includes(p) ? 'pM' : 'pA';
function ovrBox(v) { const bg = v >= 85 ? '#0f5b3d' : v >= 75 ? '#16402f' : v >= 65 ? '#3a3212' : v >= 55 ? '#2c2a22' : '#22272e'; const fg = v >= 75 ? '#2ee59d' : v >= 65 ? '#f6c453' : '#c9d1d9'; return `<span class="ovr" style="background:${bg};color:${fg}">${v}</span>`; }
const barCol = v => v >= 80 ? '#2ee59d' : v >= 65 ? '#9be15d' : v >= 50 ? '#f6c453' : v >= 35 ? '#ff9f43' : '#ff6b6b';
const NAT_SUB = { SL: ['HR', 'RS', 'CZ', 'PL', 'SK', 'SI', 'BA'], AF: ['SN', 'CI', 'GH', 'NG', 'ML', 'CM', 'GN'], SC: ['NO', 'SE', 'DK'], MA: ['MA', 'DZ', 'TN'], EN: ['GB'] };
const NAT_NAME = { DE: 'Deutschland', TR: 'Türkei', GB: 'England', ES: 'Spanien', IT: 'Italien', FR: 'Frankreich', PT: 'Portugal', BR: 'Brasilien', AR: 'Argentinien', NL: 'Niederlande', NO: 'Norwegen', SE: 'Schweden', DK: 'Dänemark', HR: 'Kroatien', RS: 'Serbien', CZ: 'Tschechien', PL: 'Polen', SK: 'Slowakei', SI: 'Slowenien', BA: 'Bosnien', SN: 'Senegal', CI: 'Elfenbeinküste', GH: 'Ghana', NG: 'Nigeria', ML: 'Mali', CM: 'Kamerun', GN: 'Guinea', MA: 'Marokko', DZ: 'Algerien', TN: 'Tunesien', JP: 'Japan', US: 'USA' };
function natOf(p) { const s = NAT_SUB[p.nat]; return s ? s[p.id % s.length] : p.nat; }
const flag = cc => cc.replace(/./g, ch => String.fromCodePoint(127397 + ch.charCodeAt(0)));
const pname = p => `${p.fn.charAt(0)}. ${p.ln}`;
const fullname = p => `${p.fn} ${p.ln}`;
const club = id => G.clubs[id];
const lgName = id => (LEAGUES.find(l => l.id === id) || {}).name || '';
const ord = n => n + '.';
function expectation(c) {
  const L = G.leagues[c.league]; if (!L) return '–';
  const rank = L.teams.map(id => G.clubs[id]).sort((a, b) => b.str - a.str).indexOf(c) + 1;
  const n = L.teams.length; const lg = LEAGUES.find(l => l.id === c.league);
  if (lg.tier === 1) return rank === 1 ? 'Meisterschaft' : rank <= 4 ? 'Champions League' : rank <= 7 ? 'Europapokal' : rank <= 11 ? 'Gesichertes Mittelfeld' : 'Klassenerhalt';
  if (lg.tier === 4) return rank <= 2 ? 'Aufstieg' : rank <= 7 ? 'Oberes Tabellendrittel' : rank <= 13 ? 'Mittelfeld' : 'Klassenerhalt';
  return rank <= 3 ? 'Aufstieg' : rank <= 7 ? 'Oberes Tabellendrittel' : rank <= n - 6 ? 'Mittelfeld' : 'Klassenerhalt';
}
function placeOf(cid) { const c = club(cid); if (!c || !c.league) return null; const tb = table(c.league); if (!tb.some(t => t.sp > 0)) return null; return tb.findIndex(t => t.id === cid) + 1; }
function zoneColor(lid, i, n) {
  const z = { BL1: [[1, 4, '#2ee59d'], [5, 5, '#5aa9ff'], [6, 6, '#b58cff'], [16, 16, '#f6c453'], [17, 18, '#ff6b6b']], BL2: [[1, 2, '#2ee59d'], [3, 3, '#f6c453'], [16, 16, '#f6c453'], [17, 18, '#ff6b6b']], BL3: [[1, 2, '#2ee59d'], [3, 3, '#f6c453'], [17, 20, '#ff6b6b']], PL: [[1, 4, '#2ee59d'], [5, 5, '#5aa9ff'], [18, 20, '#ff6b6b']], LL: [[1, 4, '#2ee59d'], [5, 5, '#5aa9ff'], [18, 20, '#ff6b6b']], SA: [[1, 4, '#2ee59d'], [5, 5, '#5aa9ff'], [18, 20, '#ff6b6b']], L1: [[1, 3, '#2ee59d'], [4, 4, '#5aa9ff'], [17, 18, '#ff6b6b']] }[lid];
  const p = i + 1;
  if (!z) return p === 1 ? '#2ee59d' : p > n - (lid.startsWith('RK') ? 4 : 2) ? '#ff6b6b' : 'transparent';
  for (const [a, b, c] of z) if (p >= a && p <= b) return c; return 'transparent';
}

// ---------- Hauptmenü ----------
function renderMenu() {
  G = null; SLOT = null; $('#nav').innerHTML = ''; $('#go').innerHTML = '';
  const meta = getMeta();
  app.innerHTML = `<div class="hero"><img src="icon-192.png" alt=""><h1>Kabinenpredigt</h1><div class="muted small">Fußballmanager · ${VERSION}</div></div>
  <h2>Deine Karrieren</h2>
  ${Object.entries(ROLES).map(([k, r]) => { const m = meta[k]; return `<div class="card"><div class="slot"><div class="ic">${r.icon}</div><div class="sp col"><b>${r.name}</b>${m ? `<span class="small muted">${esc(m.name)} · ${esc(m.club)}</span><span class="tiny">${fmtDate(m.date, true)}</span>` : '<span class="small muted">Noch kein Spielstand</span>'}</div></div>
    <div class="row" style="margin-top:12px">${m ? `<button class="btn acc" data-load="${k}">Weiterspielen</button><button class="btn sm ghost" data-del="${k}" style="padding:14px">🗑</button>` : `<button class="btn" data-new="${k}">Neue Karriere</button>`}</div></div>`; }).join('')}
  <h2>Sicherung</h2>
  <div class="card"><div class="small muted" style="margin-bottom:10px">Sichert alle Spielstände in eine Datei, die du aufbewahren und später wieder einspielen kannst.</div>
  <div class="grid2"><button class="btn" id="exp">💾 Sichern</button><button class="btn" id="imp">📂 Einspielen</button></div><input type="file" id="impf" accept=".kp,.json,application/octet-stream" hidden></div>`;
  app.querySelectorAll('[data-load]').forEach(b => b.onclick = () => loadSlot(b.dataset.load));
  app.querySelectorAll('[data-new]').forEach(b => b.onclick = () => { UI.newGame = { slot: b.dataset.new, step: 1, name: localStorage.getItem('kp-name') || '' }; renderNew(); });
  app.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { if (b.dataset.sure) { DB.del(b.dataset.del); setMeta(b.dataset.del, null); toast('Spielstand gelöscht'); renderMenu(); } else { b.dataset.sure = 1; b.textContent = 'Sicher?'; b.style.color = 'var(--red)'; } });
  $('#exp').onclick = exportAll; $('#imp').onclick = () => $('#impf').click(); $('#impf').onchange = e => importFile(e.target.files[0]);
}
async function exportAll() {
  const meta = getMeta(); const data = { app: 'kabinenpredigt', v: 1, meta, slots: {} };
  for (const k of Object.keys(meta)) data.slots[k] = await DB.get(k);
  let blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  try { if (window.CompressionStream) blob = await new Response(blob.stream().pipeThrough(new CompressionStream('gzip'))).blob(); } catch (e) { }
  const d = new Date(); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `Kabinenpredigt-Sicherung-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.kp`;
  document.body.appendChild(a); a.click(); a.remove(); toast('Sicherung gespeichert 💾');
}
async function importFile(f) {
  if (!f) return;
  try {
    let txt; const buf = new Uint8Array(await f.slice(0, 2).arrayBuffer());
    if (buf[0] === 0x1f && buf[1] === 0x8b) txt = await new Response(f.stream().pipeThrough(new DecompressionStream('gzip'))).text(); else txt = await f.text();
    const data = JSON.parse(txt); if (data.app !== 'kabinenpredigt') throw 0;
    for (const k in data.slots) { if (data.slots[k]) { await DB.put(k, data.slots[k]); setMeta(k, data.meta[k]); } }
    toast('Sicherung eingespielt ✅'); renderMenu();
  } catch (e) { toast('Die Datei konnte ich nicht lesen'); }
}
async function loadSlot(k) {
  loading('Lade Spielstand …');
  try { const g = await DB.get(k); if (!g) throw 0; setWorld(g); SLOT = k; UI.tab = 'buero'; UI.view = null; UI.liga = null; UI.hist = []; done(); render(); }
  catch (e) { done(); toast('Spielstand nicht gefunden'); setMeta(k, null); renderMenu(); }
}
function loading(t) { done(); const d = document.createElement('div'); d.className = 'load'; d.id = 'load'; d.innerHTML = `<div><div class="spin"></div><div id="loadt" class="muted">${esc(t)}</div></div>`; document.body.appendChild(d); }
function done() { const l = $('#load'); if (l) l.remove(); }

// ---------- Neue Karriere ----------
function renderNew() {
  setTimeout(bindBack, 0);
  const N = UI.newGame; const role = ROLES[N.slot]; $('#nav').innerHTML = ''; $('#go').innerHTML = '';
  if (N.step === 1) {
    app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1>${role.icon} Neue Karriere</h1></div>
    <div class="card"><b>${role.name}</b><div class="small muted" style="margin-top:4px">${roleText(N.slot)}</div></div>
    <h2>Wie heißt du?</h2><input id="nm" maxlength="30" placeholder="Vor- und Nachname" value="${esc(N.name)}">
    <div class="tiny" style="margin:8px 2px 16px">Statt eines Alters zählen bei dir nur die Dienstjahre. So musst du nie in Rente.</div>
    <button class="btn acc" id="nx">Weiter</button>`;
    $('#nx').onclick = () => { const v = $('#nm').value.trim(); if (!v) { toast('Gib bitte einen Namen ein'); return; } N.name = v; localStorage.setItem('kp-name', v); N.step = 2; N.lid = N.lid || 'BL1'; renderNew(); };
    return;
  }
  const lg = LEAGUES.find(l => l.id === N.lid);
  const list = CLUBS[N.lid].slice().sort((a, b) => b[4] - a[4]);
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1>Verein wählen</h1></div>
  <div class="chips">${LEAGUES.filter(l => CLUBS[l.id]).map(l => `<button class="chip ${l.id === N.lid ? 'on' : ''}" data-l="${l.id}">${esc(l.short)}</button>`).join('')}</div>
  <div class="card list">${list.map((d, i) => { const c = { short: d[1], c1: d[2], c2: d[3] }; const n = list.length; const ex = lg.tier === 1 ? (i === 0 ? 'Meisterschaft' : i < 4 ? 'Champions League' : i < 7 ? 'Europapokal' : i < 11 ? 'Mittelfeld' : 'Klassenerhalt') : (i < (lg.tier === 4 ? 2 : 3) ? 'Aufstieg' : i < 7 ? 'Oberes Drittel' : i < n - 6 ? 'Mittelfeld' : 'Klassenerhalt'); return `<button class="it tap" style="width:100%;text-align:left" data-c="${esc(d[0])}">${badge(c)}<div class="sp col"><b>${esc(d[0])}</b><span class="tiny">Ziel: ${ex}</span></div>${ovrBox(d[4])}</button>`; }).join('')}</div>
  <div class="tiny" style="margin:4px 2px">Die Zahl rechts ist die ungefähre Stärke der Stammelf (0–100).</div>`;
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { N.lid = b.dataset.l; renderNew(); window.scrollTo(0, 0); });
  app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => startCareer(b.dataset.c));
}
function roleText(r) {
  return { trainer: 'Du stellst auf, planst das Training, bestimmst die Taktik und gehst auf Pressekonferenzen. Transfers macht ein KI-Sportdirektor.', sd: 'Du kümmerst dich um Transfers, Verträge, Scouting und das Budget und holst oder entlässt den Trainer.', both: 'Du hast die volle sportliche Kontrolle und spürst den vollen Druck vom Vorstand.', board: 'Du stellst Sportdirektor und Trainer ein, gibst Geld frei und schaust aus der Vogelperspektive zu.' }[r];
}
async function startCareer(name) {
  const N = UI.newGame; loading('Die Welt wird erschaffen …');
  await new Promise(r => setTimeout(r, 50));
  newWorld({ slot: N.slot, name: N.name, role: N.slot });
  const c = Object.values(G.clubs).find(x => x.name === name);
  G.jobs[0].club = c.id; SLOT = N.slot;
  welcome(c);
  await save(true); done(); UI.tab = 'buero'; UI.view = null; UI.hist = []; UI.newGame = null; render();
}
function welcome(c) {
  const r = ROLES[myRole()].name;
  news('wichtig', `Willkommen bei ${c.name}! Der Vorstand begrüßt dich als neuen ${r}. Das Saisonziel: ${expectation(c)}.`);
}

// ---------- Spielansicht ----------
function render() {
  if (!G) return renderMenu();
  done();
  renderNav(); renderGo();
  if (UI.view) UI.view();
  else ({ buero: renderBuero, kader: renderKader, liga: renderLiga, kalender: renderKalender, mehr: renderMehr })[UI.tab]();
  const top = app.querySelector('.top');
  if (top && !app.querySelector('#back') && (UI.view || UI.tab !== 'buero')) top.insertAdjacentHTML('afterbegin', '<button class="btn sm" id="back" aria-label="Zurück">‹</button>');
  bindBack();
}
// ---------- Zurück (Pfeil und Android-Taste) ----------
function snap() { return { tab: UI.tab, view: UI.view, clubView: UI.clubView, liga: UI.liga, ligaMode: UI.ligaMode, round: UI.round }; }
function pushHist() { UI.hist = UI.hist || []; UI.hist.push(snap()); if (UI.hist.length > 60) UI.hist.shift(); }
function go(fn) { pushHist(); fn(); render(); window.scrollTo(0, 0); }
function bindBack() { const b = $('#back'); if (b) b.onclick = () => goBack(); }
function goBack() {
  const sh = document.querySelector('.sheet'); if (sh) { sh.remove(); return true; }
  if (!G) {
    if (UI.newGame) { if (UI.newGame.step > 1) { UI.newGame.step--; renderNew(); } else { UI.newGame = null; renderMenu(); } return true; }
    return false;
  }
  const prev = (UI.hist || []).pop();
  if (prev) { Object.assign(UI, prev); render(); window.scrollTo(0, 0); return true; }
  if (UI.tab !== 'buero' || UI.view) { UI.tab = 'buero'; UI.view = null; render(); window.scrollTo(0, 0); return true; }
  save(true); renderMenu(); return true;
}
let lastBack = 0;
try { history.replaceState({ kp: 0 }, ''); history.pushState({ kp: 1 }, ''); } catch (e) { }
window.addEventListener('popstate', () => {
  if (goBack()) { history.pushState({ kp: 1 }, ''); return; }
  const now = Date.now();
  if (now - lastBack < 2000) { history.back(); return; }
  lastBack = now; toast('Nochmal „Zurück“ zum Beenden'); history.pushState({ kp: 1 }, '');
});
function renderNav() {
  const t = [['buero', '🏠', 'Büro'], ['kader', '👥', 'Kader'], ['liga', '🏆', 'Liga'], ['kalender', '📅', 'Woche'], ['mehr', '☰', 'Mehr']];
  $('#nav').innerHTML = `<div class="in">${t.map(([k, i, n]) => `<button class="${UI.tab === k && !UI.view ? 'on' : ''}" data-t="${k}"><b>${i}</b>${n}</button>`).join('')}</div>`;
  $('#nav').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { if (UI.tab === b.dataset.t && !UI.view) return; go(() => { UI.tab = b.dataset.t; UI.view = null; }); });
}
function renderGo() {
  const gb = $('#go'); const my = myClub();
  if (!my) { gb.innerHTML = ''; return; }
  const nm = nextMatchOf(my.id, G.day);
  if (nm && nm.d === G.day) { gb.innerHTML = `<div class="in"><button class="btn acc" id="g1">⚽ Zum Spiel gegen ${esc(club(nm.m[0] === my.id ? nm.m[1] : nm.m[0]).name)}</button></div>`; $('#g1').onclick = () => go(() => { UI.view = viewPrematch; }); return; }
  if (myRole() === 'board') gb.innerHTML = `<div class="in"><button class="btn" id="g1">Nächster Tag</button><button class="btn acc" id="g2">⏩ Spieltag</button><button class="btn" id="g3">⏭ Monat</button></div>`;
  else gb.innerHTML = `<div class="in"><button class="btn" id="g1">Nächster Tag</button><button class="btn acc" id="g2">⏩ Bis zum Spiel</button></div>`;
  $('#g1').onclick = () => advance('day'); $('#g2').onclick = () => advance('match'); if ($('#g3')) $('#g3').onclick = () => advance('month');
}
async function advance(mode) {
  if (UI.busy) return; UI.busy = true;
  const startMonth = ymd(G.day)[1]; let n = 0; let stop = null;
  try {
    while (true) {
      const my = myClub();
      if (!my) { stop = 'noclub'; break; }
      const nm = nextMatchOf(my.id, G.day);
      if (nm && nm.d === G.day && mode !== 'month') { stop = 'match'; break; }
      const out = advanceDay(); n++;
      if (out.mine) { storeConf(out); if (mode !== 'month') stop = 'played'; }
      if (out.seasonEnd || out.newSeason) { stop = 'season'; break; }
      if (stop === 'played') break;
      if (mode === 'day') break;
      if (mode === 'month' && ymd(G.day)[2] === 1 && ymd(G.day)[1] !== startMonth) break;
      if (!nm && n > 40) break; // Sommerpause: höchstens 40 Tage am Stück
      if (n % 4 === 0) { if (!$('#load')) loading(''); $('#loadt').textContent = fmtDate(G.day, true); await new Promise(r => setTimeout(r, 0)); }
    }
  } catch (e) { console.error(e); toast('Fehler: ' + e.message); }
  UI.busy = false; done(); save();
  if (stop === 'played') { pushHist(); UI.view = viewMatch; }
  else if (stop === 'match') { pushHist(); UI.view = viewPrematch; }
  else if (stop === 'season') { pushHist(); UI.tab = 'buero'; UI.view = null; toast('Neuer Saisonabschnitt – schau in die Nachrichten 📰'); }
  render(); window.scrollTo(0, 0);
}
function storeConf(out) {
  const res = out.mine; const nm = id => { const p = G.players[id]; return p ? pname(p) : '?'; };
  G.lastConf = out.matches.filter(m => m.lid === res.lid && !(m.h === res.h && m.a === res.a)).map(m => ({ h: m.h, a: m.a, hg: m.hg, ag: m.ag, g: (m.ev || []).filter(e => e.t === 'goal').map(e => `${e.m}' ${nm(e.p)}`), r: (m.ev || []).filter(e => e.t === 'red').map(e => `🟥 ${nm(e.p)}`) }));
}

// ---------- Büro ----------
function renderBuero() {
  const my = myClub();
  const role = ROLES[myRole()];
  if (!my) {
    app.innerHTML = `<div class="top"><h1>Büro</h1></div><div class="card"><b>Du bist gerade ohne Verein.</b><div class="small muted" style="margin:6px 0 12px">Dein Verein hat die Spielwelt verlassen. Such dir einen neuen Arbeitgeber.</div><button class="btn acc" id="pick">Neuen Verein wählen</button></div>${newsHtml()}`;
    $('#pick').onclick = () => go(() => { UI.view = viewPickClub; }); bindNews(); return;
  }
  const pl = placeOf(my.id); const nm = nextMatchOf(my.id, G.day);
  let next = '<div class="small muted">Kein Spiel angesetzt – Sommerpause.</div>';
  if (nm) { const home = nm.m[0] === my.id; const opp = club(home ? nm.m[1] : nm.m[0]); const days = nm.d - G.day; next = `<div class="row">${badge(opp)}<div class="sp col"><b>${home ? 'vs.' : '@'} ${esc(opp.name)}</b><span class="tiny">${fmtDate(nm.d)} · ${nm.r + 1}. Spieltag · ${home ? 'Heim' : 'Auswärts'} · Gegner ${placeOf(opp.id) ? ord(placeOf(opp.id)) + ' Platz' : ''}</span></div><span class="pill ${days === 0 ? 'acc' : ''}">${days === 0 ? 'heute' : days === 1 ? 'morgen' : 'in ' + days + ' Tagen'}</span></div>`; }
  let last = '';
  if (G.last && (G.last.h === my.id || G.last.a === my.id)) { const L = G.last; last = `<h2>Letztes Spiel</h2><button class="card tap" id="lastm" style="width:100%;text-align:left"><div class="row">${badge(club(L.h), 'sm')}<span class="sp small">${esc(club(L.h) ? club(L.h).name : '')}</span><b>${L.hg}:${L.ag}</b><span class="sp small" style="text-align:right">${esc(club(L.a) ? club(L.a).name : '')}</span>${badge(club(L.a), 'sm')}</div><div class="tiny" style="margin-top:6px">${fmtDate(L.d)} · Details ansehen ›</div></button>`; }
  app.innerHTML = `<div class="top">${badge(my, 'lg')}<div class="sp col"><h1 style="font-size:19px">${esc(my.name)}</h1><span class="small muted">${esc(lgName(my.league))}${pl ? ' · ' + ord(pl) + ' Platz' : ''}</span></div></div>
  <div class="row" style="margin-bottom:12px;flex-wrap:wrap;gap:6px"><span class="pill">${fmtDate(G.day, true)}</span><span class="pill acc">${role.icon} ${role.name}</span><span class="pill">${esc(G.manager.name)} · ${G.manager.years + 1}. Dienstjahr</span></div>
  <h2>Nächstes Spiel</h2><div class="card">${next}</div>${last}
  <h2>Saisonziel</h2><div class="card row"><div class="sp col"><b>${expectation(my)}</b><span class="tiny">Vorgabe des Vorstands</span></div>${pl ? `<span class="pill">aktuell ${ord(pl)}</span>` : ''}</div>
  ${newsHtml()}`;
  if ($('#lastm')) $('#lastm').onclick = () => go(() => { UI.view = viewMatch; });
  bindNews();
}
const NEWS_IC = { spiel: '⚽', verletzung: '🚑', sperre: '🟥', vertrag: '✍️', jugend: '🌱', karriere: '👋', liga: '🏆', saison: '📆', wichtig: '📣' };
function newsHtml() { const n = G.news.slice(0, 25); return `<h2>Nachrichten</h2><div class="card">${n.length ? n.map((x, i) => `<div class="newsi ${x.rd ? '' : 'unread'}"><div class="row" style="align-items:flex-start"><span>${NEWS_IC[x.t] || '📰'}</span><div class="sp"><div class="small">${esc(x.txt)}</div><div class="tiny">${fmtDate(x.d)}</div></div></div></div>`).join('') : '<div class="empty">Noch keine Nachrichten</div>'}</div>`; }
function bindNews() { setTimeout(() => { if (G) G.news.forEach(n => n.rd = true); }, 1500); }

function viewPickClub() {
  const lid = UI.pickL && G.leagues[UI.pickL] ? UI.pickL : 'BL1'; const L = G.leagues[lid];
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1>Neuer Verein</h1></div>
  <div class="chips">${LEAGUES.filter(l => G.leagues[l.id]).map(l => `<button class="chip ${l.id === lid ? 'on' : ''}" data-l="${l.id}">${esc(l.short)}</button>`).join('')}</div>
  <div class="card list">${L.teams.map(id => club(id)).sort((a, b) => b.str - a.str).map(c => `<button class="it tap" style="width:100%;text-align:left" data-c="${c.id}">${badge(c)}<div class="sp col"><b>${esc(c.name)}</b><span class="tiny">Ziel: ${expectation(c)}</span></div>${ovrBox(c.str)}</button>`).join('')}</div>`;
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { UI.pickL = b.dataset.l; render(); });
  app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { G.jobs[0].club = b.dataset.c; welcome(club(b.dataset.c)); UI.view = null; save(); render(); });
}

// ---------- Spieltag ----------
function lineupHtml(c) {
  const lu = pickXI(c);
  return `<div class="list">${lu.xi.map(({ p, pos }) => `<div class="it"><span class="pos ${posCls(pos)}">${pos}</span><span class="sp">${esc(pname(p))}</span>${p.fit < 75 ? `<span class="pill amb">${Math.round(p.fit)}% fit</span>` : ''}${ovrBox(Math.round(ovrAt(p, pos)))}</div>`).join('')}</div>`;
}
function viewPrematch() {
  const my = myClub(); const nm = nextMatchOf(my.id, G.day); if (!nm || nm.d !== G.day) { UI.view = null; return render(); }
  const H = club(nm.m[0]), A = club(nm.m[1]);
  const miss = my.players.map(id => G.players[id]).filter(p => p.injD > 0 || p.sus > 0);
  $('#go').innerHTML = `<div class="in"><button class="btn acc" id="kick">▶ Anpfiff</button></div>`;
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1>Spieltag</h1></div>
  <div class="card" style="text-align:center"><div class="tiny">${esc(lgName(nm.lid))} · ${nm.r + 1}. Spieltag · ${fmtDate(G.day, true)}</div>
  <div class="row" style="justify-content:center;margin-top:12px;gap:18px"><div class="col" style="align-items:center;width:40%">${badge(H, 'lg')}<b class="small" style="margin-top:6px">${esc(H.name)}</b><span class="tiny">${placeOf(H.id) ? ord(placeOf(H.id)) + ' Platz' : ''}</span></div><b style="font-size:22px">vs.</b><div class="col" style="align-items:center;width:40%">${badge(A, 'lg')}<b class="small" style="margin-top:6px">${esc(A.name)}</b><span class="tiny">${placeOf(A.id) ? ord(placeOf(A.id)) + ' Platz' : ''}</span></div></div></div>
  <h2>Deine Startelf</h2><div class="card">${lineupHtml(my)}<div class="tiny" style="margin-top:8px">Aufstellung und Taktik stellst du ab Etappe 2 selbst ein. Bis dahin stellt das Trainerteam die beste Elf im 4-2-3-1 auf.</div></div>
  ${miss.length ? `<h2>Es fehlen</h2><div class="card list">${miss.map(p => `<div class="it"><span class="pos ${posCls(p.pos)}">${p.pos}</span><span class="sp">${esc(pname(p))}</span><span class="pill ${p.injD > 0 ? 'red' : 'amb'}">${p.injD > 0 ? '🚑 ' + esc(p.injT) : '🟥 gesperrt'}</span></div>`).join('')}</div>` : ''}`;
  $('#kick').onclick = async () => { if (UI.busy) return; UI.busy = true; const out = advanceDay(); if (out.mine) storeConf(out); UI.busy = false; save(); UI.view = viewMatch; render(); window.scrollTo(0, 0); };
}
function viewMatch() {
  const L = G.last; if (!L) { UI.view = null; return render(); }
  const H = club(L.h), A = club(L.a); const my = myClub();
  const nm = id => { const p = G.players[id]; return p ? pname(p) : 'Ehemaliger'; };
  const evs = L.ev.filter(e => e.t !== 'sub' || true);
  const evHtml = evs.map(e => {
    const ic = { goal: '⚽', yel: '🟨', red: '🟥', inj: '🚑', sub: '🔄' }[e.t];
    const txt = e.t === 'goal' ? `<b>${esc(nm(e.p))}</b>${e.pen ? ' (Elfmeter)' : ''}${e.as ? `<div class="tiny">Vorlage ${esc(nm(e.as))}</div>` : ''}` : e.t === 'sub' ? `<span class="small">${esc(nm(e.inn))} für ${esc(nm(e.out))}</span>` : e.t === 'inj' ? `<span class="small">${esc(nm(e.p))} verletzt</span>` : `<span class="small">${esc(nm(e.p))}</span>`;
    return `<div class="ev ${e.side ? 'r' : ''}"><span class="m">${e.m}'</span><span>${ic}</span><div class="sp">${txt}</div></div>`;
  }).join('');
  const mine = my && L.h === my.id ? [L.mh, L.ph] : [L.ma, L.pa];
  const rated = Object.keys(mine[0]).filter(id => L.ratings[id] && G.players[id]).sort((a, b) => L.ratings[b] - L.ratings[a]);
  const conf = (G.lastConf || []);
  const confMode = G.settings.conf;
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1>Spielbericht</h1></div>
  <div class="card" style="text-align:center"><div class="tiny">${esc(lgName(L.lid))} · ${L.round}. Spieltag</div>
  <div class="row" style="justify-content:center;margin-top:10px;gap:14px"><div class="col" style="align-items:center;width:34%">${badge(H, 'lg')}<b class="small" style="margin-top:6px">${esc(H ? H.name : '')}</b></div><div class="score">${L.hg}:${L.ag}</div><div class="col" style="align-items:center;width:34%">${badge(A, 'lg')}<b class="small" style="margin-top:6px">${esc(A ? A.name : '')}</b></div></div></div>
  <h2>Spielverlauf</h2><div class="card">${evHtml || '<div class="empty">Keine besonderen Vorkommnisse</div>'}</div>
  ${my ? `<h2>Bewertungen deiner Spieler (1–10)</h2><div class="card list">${rated.map(id => { const p = G.players[id]; const n = L.ratings[id]; return `<div class="it"><span class="pos ${posCls(mine[1][id])}">${mine[1][id]}</span><span class="sp">${esc(pname(p))} <span class="tiny">${mine[0][id]}'</span></span><b style="color:${n >= 8 ? 'var(--acc)' : n >= 6 ? 'var(--tx)' : 'var(--red)'}">${n.toFixed(1).replace('.', ',')}</b></div>`; }).join('')}</div>` : ''}
  ${confMode !== 'aus' && conf.length ? `<h2>Konferenz · andere Plätze</h2><div class="card list">${conf.map(m => `<div class="it" style="flex-direction:column;align-items:stretch"><div class="row">${badge(club(m.h), 'sm')}<span class="sp small">${esc(club(m.h) ? club(m.h).name : '')}</span><b>${m.hg}:${m.ag}</b><span class="sp small" style="text-align:right">${esc(club(m.a) ? club(m.a).name : '')}</span>${badge(club(m.a), 'sm')}</div>${confMode === 'tore' && (m.g.length || m.r.length) ? `<div class="tiny" style="margin-top:4px">${esc(m.g.concat(m.r).join(' · '))}</div>` : ''}</div>`).join('')}</div>` : ''}
  <div class="tiny" style="margin:6px 2px">Liveticker und 2D-Ansicht kommen in Etappe 2.</div>`;
}

// ---------- Kader ----------
const POS_ORDER = POS;
function squadList(c, own) {
  let ps = c.players.map(id => G.players[id]).filter(Boolean);
  const s = UI.sort;
  if (s === 'pos') ps.sort((a, b) => POS_ORDER.indexOf(a.pos) - POS_ORDER.indexOf(b.pos) || ovr(b) - ovr(a));
  else if (s === 'ovr') ps.sort((a, b) => ovr(b) - ovr(a));
  else if (s === 'age') ps.sort((a, b) => age(a, G.season) - age(b, G.season));
  else if (s === 'mw') ps.sort((a, b) => marketValue(b) - marketValue(a));
  return `<div class="seg">${[['pos', 'Position'], ['ovr', 'Stärke'], ['age', 'Alter'], ['mw', 'Marktwert']].map(([k, n]) => `<button class="${s === k ? 'on' : ''}" data-s="${k}">${n}</button>`).join('')}</div>
  <div class="card list">${ps.map(p => { const f = p.form; const fi = f >= 62 ? '▲' : f <= 38 ? '▼' : '►'; const fc = f >= 62 ? 'var(--acc)' : f <= 38 ? 'var(--red)' : 'var(--tx3)';
    return `<button class="it tap" style="width:100%;text-align:left" data-p="${p.id}"><span class="pos ${posCls(p.pos)}">${p.pos}</span><div class="sp col"><span><b>${esc(pname(p))}</b> <span class="tiny">${flag(natOf(p))}</span></span><span class="tiny">${age(p, G.season)} J. · ${s === 'mw' ? money(marketValue(p)) : 'Vertrag bis ' + p.ctr}${own ? ` · <span style="color:${fc}">${fi}</span> Form` : ''}</span></div>
    ${p.injD > 0 ? '<span title="verletzt">🚑</span>' : p.sus > 0 ? '<span>🟥</span>' : ''}${own ? `<div style="width:38px"><div class="bar"><i style="width:${p.fit}%;background:${barCol(p.fit)}"></i></div></div>` : ''}${ovrBox(ovr(p))}</button>`; }).join('')}</div>`;
}
function bindSquad() {
  app.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { UI.sort = b.dataset.s; render(); });
  app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => playerSheet(+b.dataset.p));
}
function renderKader() {
  const my = myClub(); if (!my) { app.innerHTML = '<div class="empty">Kein Verein</div>'; return; }
  const ps = my.players.map(id => G.players[id]);
  const avgAge = ps.reduce((s, p) => s + age(p, G.season), 0) / ps.length;
  const xi = pickXI(my).xi; const xiAvg = xi.reduce((s, x) => s + ovrAt(x.p, x.pos), 0) / xi.length;
  app.innerHTML = `<div class="top">${badge(my)}<h1 class="sp">Kader</h1><span class="pill">${ps.length} Spieler</span></div>
  <div class="grid2" style="margin-bottom:10px"><div class="card" style="margin:0"><div class="tiny">Ø Stammelf</div><b style="font-size:20px">${xiAvg.toFixed(1).replace('.', ',')}</b></div><div class="card" style="margin:0"><div class="tiny">Ø Alter</div><b style="font-size:20px">${avgAge.toFixed(1).replace('.', ',')}</b></div></div>
  ${squadList(my, true)}`;
  bindSquad();
}
function playerSheet(id) {
  const p = G.players[id]; if (!p) return;
  const c = p.club ? club(p.club) : null; const own = c && c === myClub(); const ed = G.settings.editor;
  const o = ovr(p); const cc = natOf(p);
  const groups = {}; ATTR.forEach((a, i) => { if (p.pos !== 'TW' && a[2] === 'Torwart') return; (groups[a[2]] = groups[a[2]] || []).push([a[1], p.a[i]]); });
  if (p.pos === 'TW') { const order = ['Torwart', 'Körper', 'Kopf', 'Technik', 'Defensive']; for (const k of Object.keys(groups)) if (!order.includes(k)) delete groups[k]; }
  const posRatings = POS.map(ps => [ps, Math.round(ovrAt(p, ps))]).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const [lo, hi] = potRange(p);
  const potTxt = ed ? `<b>${p.pot}</b>` : own ? `<b>${lo}–${hi}</b> <span class="tiny">(Einschätzung Trainerteam)</span>` : '<span class="muted">unbekannt – Scouting folgt in Etappe 3</span>';
  const st = p.st; const avgN = st.rn ? (st.rt / st.rn).toFixed(1).replace('.', ',') : '–';
  const hidden = ed ? `<h2>Versteckte Werte (Editor)</h2><div class="card">${[['Potenzial', p.pot], ['Charakter', p.cha], ['Ehrgeiz', p.amb], ['Loyalität', p.loy], ['Verletzungsanfälligkeit', p.inj]].map(([n, v]) => `<div class="att"><span>${n}</span><div class="bar"><i style="width:${v}%;background:${n.startsWith('Verl') ? barCol(100 - v) : barCol(v)}"></i></div><b>${v}</b></div>`).join('')}</div>` : '';
  const box = document.createElement('div'); box.className = 'sheet';
  box.innerHTML = `<div class="box"><div class="grab"></div>
  <div class="row"><span class="pos ${posCls(p.pos)}" style="width:48px;font-size:13px;padding:8px 0">${p.pos}</span><div class="sp col"><b style="font-size:18px">${esc(fullname(p))}</b><span class="small muted">${flag(cc)} ${esc(NAT_NAME[cc] || cc)} · ${age(p, G.season)} Jahre · ${p.ft === 'L' ? 'Linksfuß' : 'Rechtsfuß'}</span></div><span class="ovr" style="font-size:22px;padding:8px 10px;background:var(--card2)">${o}</span></div>
  <div class="row" style="margin:10px 0 4px;flex-wrap:wrap;gap:6px">${c ? `<span class="pill">${esc(c.name)}</span>` : '<span class="pill">vereinslos</span>'}<span class="pill">${esc(POS_NAME[p.pos])}</span>${p.injD > 0 ? `<span class="pill red">🚑 ${esc(p.injT)} · ${p.injD} Tage</span>` : ''}${p.sus > 0 ? `<span class="pill red">🟥 gesperrt</span>` : ''}</div>
  <div class="card" style="margin-top:10px"><div class="grid2"><div><div class="tiny">Marktwert</div><b>${money(marketValue(p))}</b></div><div><div class="tiny">Gehalt pro Jahr</div><b>${money(p.wage)}</b></div><div><div class="tiny">Vertrag bis</div><b>30.06.${p.ctr + 1}</b></div><div><div class="tiny">Potenzial</div>${potTxt}</div></div></div>
  ${own ? `<div class="card"><div class="att"><span>Fitness</span><div class="bar"><i style="width:${p.fit}%;background:${barCol(p.fit)}"></i></div><b>${Math.round(p.fit)}</b></div><div class="att"><span>Form</span><div class="bar"><i style="width:${p.form}%;background:${barCol(p.form)}"></i></div><b>${Math.round(p.form)}</b></div></div>` : ''}
  <h2>Stärke nach Position</h2><div class="card row" style="justify-content:space-around">${posRatings.map(([ps, v]) => `<div class="col" style="align-items:center;gap:6px"><span class="pos ${posCls(ps)}">${ps}</span>${ovrBox(v)}</div>`).join('')}</div>
  ${Object.entries(groups).map(([g, list]) => `<h2>${g}</h2><div class="card">${list.map(([n, v]) => `<div class="att"><span>${n}</span><div class="bar"><i style="width:${v}%;background:${barCol(v)}"></i></div><b>${Math.round(v)}</b></div>`).join('')}</div>`).join('')}
  ${hidden}
  <h2>Saison ${G.season}/${String(G.season + 1).slice(2)}</h2><div class="card"><table><tr><th class="l">Spiele</th><th>Min.</th><th>Tore</th><th>Vorl.</th><th>Ø Bew.</th><th>🟨</th><th>🟥</th></tr><tr><td class="l">${st.ap}</td><td>${st.mn}</td><td>${st.g}</td><td>${st.as}</td><td>${avgN}</td><td>${st.y}</td><td>${st.r}</td></tr></table></div>
  ${p.hist.length ? `<h2>Letzte Saisons</h2><div class="card"><table><tr><th class="l">Saison</th><th class="l">Verein</th><th>Sp.</th><th>Tore</th><th>Vorl.</th><th>Ø</th></tr>${p.hist.map(h => `<tr><td class="l">${String(h.s).slice(2)}/${String(h.s + 1).slice(2)}</td><td class="l">${esc(h.c)}</td><td>${h.ap}</td><td>${h.g}</td><td>${h.as}</td><td>${h.rn ? (h.rt / h.rn).toFixed(1).replace('.', ',') : '–'}</td></tr>`).join('')}</table></div>` : ''}
  <button class="btn" id="cls" style="margin-top:8px">Schließen</button></div>`;
  document.body.appendChild(box);
  box.onclick = e => { if (e.target === box) box.remove(); };
  box.querySelector('#cls').onclick = () => box.remove();
}

// ---------- Liga ----------
function renderLiga() {
  const my = myClub();
  const lid = (UI.liga && G.leagues[UI.liga] ? UI.liga : null) || (my && my.league) || 'BL1';
  const mode = UI.ligaMode; const L = G.leagues[lid];
  const de = LEAGUES.filter(l => l.land === 'DE' && G.leagues[l.id]), au = LEAGUES.filter(l => l.land !== 'DE' && G.leagues[l.id]);
  let body = '';
  if (mode === 'tab') {
    const tb = table(lid);
    body = `<div class="card" style="padding:6px 8px"><table><tr><th class="zone"></th><th>#</th><th class="l">Verein</th><th>Sp</th><th>Diff</th><th>Pkt</th></tr>${tb.map((t, i) => { const c = club(t.id); return `<tr class="${my && t.id === my.id ? 'me' : ''} tap" data-c="${t.id}"><td class="zone" style="background:${zoneColor(lid, i, tb.length)}"></td><td>${i + 1}</td><td class="l"><div class="row" style="gap:7px">${badge(c, 'sm')}<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px">${esc(c.name)}</span></div></td><td>${t.sp}</td><td>${t.tf - t.tg > 0 ? '+' : ''}${t.tf - t.tg}</td><td><b>${t.pk}</b></td></tr>`; }).join('')}</table></div>`;
  } else if (mode === 'plan') {
    let r = UI.round; if (r == null || r >= L.rounds.length) { r = L.rounds.findIndex(x => x.m.some(m => m[2] == null)); if (r < 0) r = L.rounds.length - 1; const pr = r > 0 && L.rounds[r].d > G.day && L.rounds[r - 1].m.every(m => m[2] != null) ? r - 1 : r; r = pr; }
    const R = L.rounds[r];
    body = `<div class="row" style="margin-bottom:8px"><button class="btn sm" id="rp" ${r === 0 ? 'disabled' : ''}>‹</button><div class="sp" style="text-align:center"><b>${r + 1}. Spieltag</b><div class="tiny">${fmtDate(R.d, true)}</div></div><button class="btn sm" id="rn" ${r === L.rounds.length - 1 ? 'disabled' : ''}>›</button></div>
    <div class="card list">${R.m.map(([h, a, hg, ag]) => `<div class="it ${my && (h === my.id || a === my.id) ? 'me' : ''}">${badge(club(h), 'sm')}<span class="sp small">${esc(club(h) ? club(h).name : '')}</span><b style="min-width:38px;text-align:center">${hg == null ? '–:–' : hg + ':' + ag}</b><span class="sp small" style="text-align:right">${esc(club(a) ? club(a).name : '')}</span>${badge(club(a), 'sm')}</div>`).join('')}</div>`;
    UI._r = r;
  } else {
    const sc = scorers(lid, 25);
    body = `<div class="card" style="padding:6px 8px">${sc.length ? `<table><tr><th>#</th><th class="l">Spieler</th><th class="l">Verein</th><th>Tore</th><th>Vorl.</th></tr>${sc.map((p, i) => `<tr class="tap" data-p="${p.id}"><td>${i + 1}</td><td class="l">${esc(pname(p))}</td><td class="l">${badge(club(p.club), 'sm')}</td><td><b>${p.st.g}</b></td><td>${p.st.as}</td></tr>`).join('')}</table>` : '<div class="empty">Noch keine Tore gefallen</div>'}</div>`;
  }
  app.innerHTML = `<div class="top"><h1 class="sp">${esc(lgName(lid))}</h1></div>
  <div class="chips">${de.map(l => `<button class="chip ${l.id === lid ? 'on' : ''}" data-l="${l.id}">${esc(l.short)}</button>`).join('')}<span style="width:8px;flex:none"></span>${au.map(l => `<button class="chip ${l.id === lid ? 'on' : ''}" data-l="${l.id}">${esc(l.short)}</button>`).join('')}</div>
  <div class="seg">${[['tab', 'Tabelle'], ['plan', 'Spieltage'], ['tore', 'Torjäger']].map(([k, n]) => `<button class="${mode === k ? 'on' : ''}" data-m="${k}">${n}</button>`).join('')}</div>${body}`;
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { UI.liga = b.dataset.l; UI.round = null; render(); });
  app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { UI.ligaMode = b.dataset.m; UI.round = null; render(); });
  app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => go(() => { UI.clubView = b.dataset.c; UI.view = viewClub; }));
  app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => playerSheet(+b.dataset.p));
  if ($('#rp')) { $('#rp').onclick = () => { UI.round = UI._r - 1; render(); }; $('#rn').onclick = () => { UI.round = UI._r + 1; render(); }; }
}
function viewClub() {
  const c = club(UI.clubView); if (!c) { UI.view = null; return render(); }
  const pl = placeOf(c.id); const xi = pickXI(c).xi; const xiAvg = xi.reduce((s, x) => s + ovrAt(x.p, x.pos), 0) / xi.length;
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button>${badge(c, 'lg')}<div class="sp col"><h1 style="font-size:19px">${esc(c.name)}</h1><span class="small muted">${esc(lgName(c.league))}${pl ? ' · ' + ord(pl) + ' Platz' : ''}</span></div></div>
  <div class="grid2" style="margin-bottom:10px"><div class="card" style="margin:0"><div class="tiny">Ø Stammelf</div><b style="font-size:20px">${xiAvg.toFixed(1).replace('.', ',')}</b></div><div class="card" style="margin:0"><div class="tiny">Saisonziel</div><b>${expectation(c)}</b></div></div>
  ${squadList(c, c === myClub())}`;
  bindSquad();
}

// ---------- Woche / Training ----------
function renderKalender() {
  const my = myClub(); if (!my) { app.innerHTML = '<div class="empty">Kein Verein</div>'; return; }
  const can = myRole() === 'trainer' || myRole() === 'both';
  const ps = my.players.map(id => G.players[id]);
  const fit = ps.reduce((s, p) => s + p.fit, 0) / ps.length, form = ps.reduce((s, p) => s + p.form, 0) / ps.length;
  const L = G.leagues[my.league]; const up = [];
  if (L) for (const r of L.rounds) { if (r.d < G.day) continue; for (const m of r.m) if (m[0] === my.id || m[1] === my.id) up.push({ d: r.d, m }); if (up.length >= 6) break; }
  const today = wday(G.day);
  app.innerHTML = `<div class="top"><h1 class="sp">Trainingswoche</h1></div>
  <div class="card"><div class="att"><span>Eingespieltheit</span><div class="bar"><i style="width:${my.tac}%;background:${barCol(my.tac)}"></i></div><b>${Math.round(my.tac)}</b></div>
  <div class="att"><span>Ø Fitness</span><div class="bar"><i style="width:${fit}%;background:${barCol(fit)}"></i></div><b>${Math.round(fit)}</b></div>
  <div class="att"><span>Ø Form</span><div class="bar"><i style="width:${form}%;background:${barCol(form)}"></i></div><b>${Math.round(form)}</b></div></div>
  <h2>Wochenplan</h2><div class="card">${WDL.map((d, i) => `<div class="day"><span class="sp">${i === today ? '<b>' + d + '</b> <span class="pill acc">heute</span>' : d}</span>${G.plan[i] === 'Spiel' ? '<span class="pill">⚽ Spieltag</span>' : can ? `<select data-d="${i}">${UNITS.map(u => `<option ${u === G.plan[i] ? 'selected' : ''}>${u}</option>`).join('')}</select>` : `<span class="pill">${G.plan[i]}</span>`}</div>`).join('')}
  <div class="tiny" style="margin-top:10px">${can ? 'Taktik und Spielform steigern die Eingespieltheit, Regeneration und freie Tage füllen die Fitness auf, Fitness stärkt langfristig die Ausdauer. Spiele unter der Woche ersetzen die Einheit an diesem Tag.' : 'Den Trainingsplan legt dein Trainer fest.'}</div></div>
  <h2>Nächste Spiele</h2><div class="card list">${up.length ? up.map(({ d, m }) => { const home = m[0] === my.id; const o = club(home ? m[1] : m[0]); return `<div class="it"><span class="tiny" style="width:72px">${fmtDate(d)}</span>${badge(o, 'sm')}<span class="sp small">${home ? 'vs.' : '@'} ${esc(o ? o.name : '')}</span><span class="pill">${home ? 'H' : 'A'}</span></div>`; }).join('') : '<div class="empty">Keine Spiele angesetzt</div>'}</div>`;
  app.querySelectorAll('[data-d]').forEach(s => s.onchange = () => { G.plan[+s.dataset.d] = s.value; save(); render(); });
}

// ---------- Mehr ----------
function renderMehr() {
  const my = myClub(); const S = G.settings;
  const wages = my ? my.players.reduce((s, id) => s + G.players[id].wage, 0) : 0;
  const hist = G.history.slice(0, 20);
  const myPlace = h => { if (!my) return ''; for (const lid in h.leagues) { const i = h.leagues[lid].t.findIndex(r => r[0] === my.name); if (i >= 0) return `${ord(i + 1)} ${LEAGUES.find(l => l.id === lid).short}`; } return ''; };
  app.innerHTML = `<div class="top"><h1>Mehr</h1></div>
  ${my ? `<h2>Verein</h2><div class="card"><div class="grid2"><div><div class="tiny">Kontostand</div><b>${money(my.money)}</b></div><div><div class="tiny">Gehälter pro Jahr</div><b>${money(wages)}</b></div></div><div class="tiny" style="margin-top:8px">Einnahmen, Ausgaben und Budgets kommen mit den Transfers in Etappe 3.</div></div>` : ''}
  <h2>Du</h2><div class="card"><div class="row"><div class="sp col"><b>${esc(G.manager.name)}</b><span class="tiny">${ROLES[myRole()].name} · ${G.manager.years + 1}. Dienstjahr · seit ${G.manager.start}</span></div></div></div>
  <h2>Einstellungen</h2><div class="card">
  <div class="day"><div class="sp col"><span>Rauswurf abschalten</span><span class="tiny">Du kannst nicht entlassen werden</span></div><button class="sw ${S.noFire ? 'on' : ''}" data-sw="noFire"><i></i></button></div>
  <div class="day"><div class="sp col"><span>Ingame-Editor</span><span class="tiny">Zeigt versteckte Werte. Bearbeiten folgt in Etappe 5.</span></div><button class="sw ${S.editor ? 'on' : ''}" data-sw="editor"><i></i></button></div>
  <div class="day"><div class="sp col"><span>Regionalliga-Reform</span><span class="tiny">${G.kompass ? 'Seit 2028/29 aktiv: vier Staffeln nach dem Kompassmodell, alle Meister steigen auf.' : 'Kompassmodell: 2027/28 ist Qualifikationssaison, ab 2028/29 vier Staffeln à 20 Teams.'}</span></div>${G.kompass ? '<span class="pill acc">aktiv</span>' : `<button class="sw ${S.kompass !== false ? 'on' : ''}" data-sw="kompass"><i></i></button>`}</div>
  <div class="day" style="border:0"><div class="sp col"><span>Konferenz</span><span class="tiny">Was du von anderen Plätzen siehst</span></div><select id="conf">${[['tore', 'Mit Torschützen'], ['ergebnisse', 'Nur Ergebnisse'], ['aus', 'Aus']].map(([k, n]) => `<option value="${k}" ${S.conf === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
  <h2>Historie</h2><div class="card list">${hist.length ? hist.map(h => `<div class="it"><b style="width:56px">${String(h.s).slice(2)}/${String(h.s + 1).slice(2)}</b><div class="sp col"><span class="small">Meister: ${esc(h.leagues.BL1.t[0][0])}</span>${h.leagues.BL1.top && h.leagues.BL1.top[0] ? `<span class="tiny">Torschützenkönig: ${esc(h.leagues.BL1.top[0][0])} (${h.leagues.BL1.top[0][2]})</span>` : ''}</div><span class="pill">${myPlace(h)}</span></div>`).join('') : '<div class="empty">Die erste Saison läuft noch</div>'}</div>
  <h2>Spielstand</h2><div class="card"><div class="grid2"><button class="btn" id="sv">💾 Speichern</button><button class="btn" id="menu">🏠 Hauptmenü</button></div></div>
  <div class="tiny" style="text-align:center;margin-top:16px">Kabinenpredigt ${VERSION}</div>`;
  app.querySelectorAll('[data-sw]').forEach(b => b.onclick = () => { const k = b.dataset.sw; S[k] = k === 'kompass' ? S[k] === false : !S[k]; save(); render(); });
  $('#conf').onchange = e => { S.conf = e.target.value; save(); };
  $('#sv').onclick = async () => { await save(true); toast('Gespeichert ✅'); };
  $('#menu').onclick = async () => { await save(true); renderMenu(); };
}

// ---------- Start ----------
window.addEventListener('error', e => { try { toast('Fehler: ' + e.message); } catch (x) { } });
renderMenu();
