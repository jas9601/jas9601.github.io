// Kabinenpredigt – Oberfläche (Etappe 1)
'use strict';
const VERSION = '1.99.99';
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
    if (!G || !SLOT) return; if (saving) { saveT = setTimeout(run, 300); return; } saving = true;
    try {
      G.rs = RS; await DB.put(SLOT, G);
      const c = myClub();
      setMeta(SLOT, { name: G.manager.name, club: c ? c.name : zsAn() ? 'Tribüne' : 'vereinslos', short: c ? c.short : '–', c1: c ? c.c1 : '#333', c2: c ? c.c2 : '#666', date: G.day, season: G.season });
    } catch (e) { toast('Speichern hat nicht geklappt'); }
    saving = false;
  };
  if (now) return run(); saveT = setTimeout(run, 1200);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (typeof lsSnap === 'function' && UI.live) lsSnap(); save(true); } });

// ---------- Kleine Helfer ----------
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2400); }
function lum(hex) { const n = parseInt(hex.slice(1), 16); const r = n >> 16, g = n >> 8 & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
function badge(c, cls = '') { if (!c) return `<div class="badge ${cls}" style="background:#333">?</div>`; const fg = lum(c.c1) > 0.6 ? '#111' : '#fff'; return `<div class="badge ${cls}" style="background:linear-gradient(135deg,${c.c1} 0 62%,${c.c2} 62% 100%);color:${fg}">${esc(c.short)}</div>`; }
const posCls = p => p === 'TW' ? 'pTW' : ['IV', 'LV', 'RV'].includes(p) ? 'pD' : ['ZDM', 'ZM', 'ZOM'].includes(p) ? 'pM' : 'pA';
function ovrBox(v, vag) { if (!edZahl()) return sternBox(v, vag); const bg = v >= 85 ? '#0f5b3d' : v >= 75 ? '#16402f' : v >= 65 ? '#3a3212' : v >= 55 ? '#2c2a22' : '#22272e'; const fg = v >= 75 ? '#2ee59d' : v >= 65 ? '#f6c453' : '#c9d1d9'; return `<span class="ovr" style="background:${bg};color:${fg}">${v}</span>`; }
const barCol = v => v >= 80 ? '#2ee59d' : v >= 65 ? '#9be15d' : v >= 50 ? '#f6c453' : v >= 35 ? '#ff9f43' : '#ff6b6b';
const NAT_SUB = { SL: ['HR', 'RS', 'CZ', 'PL', 'SK', 'SI', 'BA'], AF: ['SN', 'CI', 'GH', 'NG', 'ML', 'CM', 'GN'], SC: ['NO', 'SE', 'DK'], MA: ['MA', 'DZ', 'TN'], EN: ['GB'] };
const NAT_NAME = { DE: 'Deutschland', TR: 'Türkei', GB: 'England', ES: 'Spanien', IT: 'Italien', FR: 'Frankreich', PT: 'Portugal', BR: 'Brasilien', AR: 'Argentinien', NL: 'Niederlande', NO: 'Norwegen', SE: 'Schweden', DK: 'Dänemark', HR: 'Kroatien', RS: 'Serbien', CZ: 'Tschechien', PL: 'Polen', SK: 'Slowakei', SI: 'Slowenien', BA: 'Bosnien', SN: 'Senegal', CI: 'Elfenbeinküste', GH: 'Ghana', NG: 'Nigeria', ML: 'Mali', CM: 'Kamerun', GN: 'Guinea', MA: 'Marokko', DZ: 'Algerien', TN: 'Tunesien', JP: 'Japan', US: 'USA' };
function natOf(p) { const s = NAT_SUB[p.nat]; return s ? s[p.id % s.length] : p.nat; }
const flag = cc => cc.replace(/./g, ch => String.fromCodePoint(127397 + ch.charCodeAt(0)));
const pname = p => `${p.fn.charAt(0)}. ${p.ln}`;
const fullname = p => `${p.fn} ${p.ln}`;
const club = id => G.clubs[id];
const isCupL = id => typeof isCup === 'function' && isCup(id);
const lgName = id => (typeof CUPS !== 'undefined' && CUPS[id] ? CUPS[id].n : (LEAGUES.find(l => l.id === id) || {}).name || '');
const ord = n => n + '.';
function expectation(c) {
  const L = G.leagues[c.league]; if (!L) return '–';
  const rank = L.teams.map(id => G.clubs[id]).sort((a, b) => b.str - a.str).indexOf(c) + 1;
  const n = L.teams.length; const lg = LEAGUES.find(l => l.id === c.league);
  const az = lg.fe && auZiel(lg.id, rank, n); if (az) return az;
  if (lg.tier === 1) return rank === 1 ? 'Meisterschaft' : rank <= 4 ? 'Champions League' : rank <= 7 ? 'Europapokal' : rank <= 11 ? 'Gesichertes Mittelfeld' : 'Klassenerhalt';
  if (lg.tier >= 4) return rank <= 2 ? 'Aufstieg' : rank <= 7 ? 'Oberes Tabellendrittel' : rank <= 13 ? 'Mittelfeld' : 'Klassenerhalt';
  return rank <= 3 ? 'Aufstieg' : rank <= 7 ? 'Oberes Tabellendrittel' : rank <= n - 6 ? 'Mittelfeld' : 'Klassenerhalt';
}
function edFarbe(lid, i, n) { // Tabellenzonen, wenn Größe, Absteiger, Play-offs oder Startplätze verändert sind
  if (!G.ed || !ED_VOLL[lid]) return null; const x = G.ed.a.l[lid], land = waLiga(lid).land, ep = lid === LG_OF_NAT[land] ? edPlatz(land) : null; if (!ep && !(x && (x.n != null || x.ab != null || x.rp != null || x.po))) return null; const ab = edAb(lid), rp = edWert(lid, 'rp', 'a'), po = x && x.po, d = waLiga(lid).tier; if (i >= n - ab) return '#ff6b6b'; if (rp && i === n - ab - 1) return '#f6c453'; if (po && i < po) return '#2ee59d';
  if (d > 1) { const o = LEAGUES.find(l => l.land === 'DE' && l.tier === d - 1); const a = edAb(o.id); return i < a ? '#2ee59d' : i === a && edWert(o.id, 'rp', 'a') ? '#f6c453' : 'transparent'; } const s = ep || edPlatzStd(land); return i < s[0] ? '#2ee59d' : i < s[0] + s[1] ? '#5aa9ff' : i < s[0] + s[1] + s[2] ? '#b58cff' : 'transparent';
}
function placeOf(cid) { const c = club(cid); if (!c || !c.league) return null; const tb = table(c.league); if (!tb.some(t => t.sp > 0)) return null; return tb.findIndex(t => t.id === cid) + 1; }
function zoneColor(lid, i, n) {
  const z = { BL1: [[1, 4, '#2ee59d'], [5, 5, '#5aa9ff'], [6, 6, '#b58cff'], [16, 16, '#f6c453'], [17, 18, '#ff6b6b']], BL2: [[1, 2, '#2ee59d'], [3, 3, '#f6c453'], [16, 16, '#f6c453'], [17, 18, '#ff6b6b']], BL3: [[1, 2, '#2ee59d'], [3, 3, '#f6c453'], [17, 20, '#ff6b6b']], PL: [[1, 4, '#2ee59d'], [5, 5, '#5aa9ff'], [18, 20, '#ff6b6b']], LL: [[1, 4, '#2ee59d'], [5, 5, '#5aa9ff'], [18, 20, '#ff6b6b']], SA: [[1, 4, '#2ee59d'], [5, 5, '#5aa9ff'], [18, 20, '#ff6b6b']], L1: [[1, 3, '#2ee59d'], [4, 4, '#5aa9ff'], [17, 18, '#ff6b6b']] }[lid];
  const p = i + 1; const eq = edFarbe(lid, i, n); if (eq) return eq; const au = !z && FEL[lid] && auZone(lid, i, n); if (au) return au;
  if (!z) return p === 1 ? '#2ee59d' : p > n - (lid.startsWith('RK') ? 4 : 2) && !(LEAGUES.find(l => l.id === lid) || {}).ol ? '#ff6b6b' : 'transparent';
  for (const [a, b, c] of z) if (p >= a && p <= b) return c; return 'transparent';
}

// ---------- Hauptmenü ----------
function renderMenu() {
  G = null; SLOT = null; edAnwenden(); $('#nav').innerHTML = ''; $('#go').innerHTML = '';
  const meta = getMeta();
  app.innerHTML = `<div class="hero"><img src="icon-192.png" alt=""><h1>Kabinenpredigt</h1><div class="muted small">Fußballmanager · ${VERSION}</div></div>
  <h2>Deine Karrieren</h2>
  ${Object.entries(ROLES).map(([k, r]) => { const m = meta[k]; return `<div class="card"><div class="slot"><div class="ic">${r.icon}</div><div class="sp col"><b>${r.name}</b>${m ? `<span class="small muted">${esc(m.name)} · ${esc(m.club)}</span><span class="tiny">${fmtDate(m.date, true)}</span>` : '<span class="small muted">Noch kein Spielstand</span>'}</div></div>
    <div class="row" style="margin-top:12px">${m ? `<button class="btn acc" data-load="${k}">Weiterspielen</button><button class="btn sm ghost" data-del="${k}" style="padding:14px">🗑</button>` : `<button class="btn" data-new="${k}">Neue Karriere</button>`}</div>${m && localStorage.getItem('kp-bak-' + k) ? `<button class="btn sm ghost" data-bak="${k}" style="margin-top:8px;width:100%">↩️ Sicherheitskopie vor dem großen Update (${fmtDate(+localStorage.getItem('kp-bak-' + k), true)})</button>` : ''}</div>`; }).join('')}
  <h2>Sicherung</h2>
  <div class="card"><div class="small muted" style="margin-bottom:10px">Sichert alle Spielstände in eine Datei, die du aufbewahren und später wieder einspielen kannst.</div>
  <div class="grid2"><button class="btn" id="exp">💾 Sichern</button><button class="btn" id="imp">📂 Einspielen</button></div><div class="grid2" style="margin-top:8px"><button class="btn" id="shr">📤 Teilen (z. B. WhatsApp)</button><button class="btn" id="inst" ${UI.installEv ? '' : 'style="display:none"'}>💻 Als App installieren</button></div><div class="tiny muted" style="margin-top:6px">Zum Weiterspielen auf dem PC: hier teilen, auf dem PC die Datei mit „📂 Einspielen“ laden. Umgekehrt genauso – eine geteilte .kp-Datei lässt sich auch direkt mit Kabinenpredigt öffnen.</div><input type="file" id="impf" accept=".kp,.json,application/octet-stream" hidden></div>`;
  app.querySelectorAll('[data-load]').forEach(b => b.onclick = () => loadSlot(b.dataset.load));
  app.querySelectorAll('[data-new]').forEach(b => b.onclick = () => { UI.newGame = { slot: b.dataset.new, step: 1, name: localStorage.getItem('kp-name') || '' }; renderNew(); });
  app.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { if (b.dataset.sure) { DB.del(b.dataset.del); setMeta(b.dataset.del, null); toast('Spielstand gelöscht'); renderMenu(); } else { b.dataset.sure = 1; b.textContent = 'Sicher?'; b.style.color = 'var(--red)'; } });
  app.querySelectorAll('[data-bak]').forEach(b => b.onclick = async () => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Aktuellen Stand wirklich durch die Kopie ersetzen?'; return; } const k = b.dataset.bak; const g = await DB.get('bak_' + k); if (!g) return toast('Keine Kopie gefunden'); await DB.put(k, g); const c = g.clubs[g.jobs[0].club]; const m = getMeta()[k] || {}; setMeta(k, Object.assign(m, { date: g.day, season: g.season, club: c ? c.name : 'vereinslos' })); toast('Kopie wiederhergestellt'); renderMenu(); });
  $('#exp').onclick = () => exportAll(); $('#shr').onclick = () => exportAll(true); if ($('#inst')) $('#inst').onclick = async () => { const ev = UI.installEv; if (!ev) return; ev.prompt(); try { await ev.userChoice; } catch (e) { } UI.installEv = null; renderMenu(); };
  $('#imp').onclick = () => $('#impf').click(); $('#impf').onchange = e => importFile(e.target.files[0]);
}
// Installierbar als App (PC: eigenes Fenster mit Symbol im Startmenü, wie ein normales Programm)
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); UI.installEv = e; if (!G && typeof renderMenu === 'function' && !UI.view) try { renderMenu(); } catch (er) { } });
// Geteilte Datei übernehmen (Teilen-Ziel auf dem Handy, „Öffnen mit“ auf dem PC)
async function takeShared() {
  try { if (location.search.includes('shared=1')) { history.replaceState(null, '', location.pathname); const c = await caches.open('kp-share'); const r = await c.match('./shared-save'); if (r) { const b = await r.blob(); await c.delete('./shared-save'); await importFile(new File([b], decodeURIComponent(r.headers.get('x-name') || 'Spielstand.kp'))); } } } catch (e) { }
  try { if ('launchQueue' in window) launchQueue.setConsumer(async p => { for (const h of p.files || []) { const f = await h.getFile(); await importFile(f); } }); } catch (e) { }
}
setTimeout(takeShared, 600);
async function exportAll(share) {
  const meta = getMeta(); const data = { app: 'kabinenpredigt', v: 1, meta, slots: {} };
  for (const k of Object.keys(meta)) data.slots[k] = await DB.get(k);
  let blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  try { if (window.CompressionStream) blob = await new Response(blob.stream().pipeThrough(new CompressionStream('gzip'))).blob(); } catch (e) { }
  const d = new Date(); const fname = `Kabinenpredigt-Sicherung-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.kp`;
  if (share) { try { const file = new File([blob], fname, { type: 'application/octet-stream' }); if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Kabinenpredigt-Spielstand', text: 'Mein Kabinenpredigt-Spielstand – in Kabinenpredigt mit „📂 Einspielen“ öffnen.' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } toast('Teilen geht hier nicht – ich speichere die Datei stattdessen'); }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `Kabinenpredigt-Sicherung-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.kp`;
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
  let g = null; try { g = await DB.get(k); } catch (e) { }
  if (!g) { done(); toast('Spielstand nicht gefunden'); setMeta(k, null); renderMenu(); return; }
  if (!g.fe) { try { await DB.put('bak_' + k, g); localStorage.setItem('kp-bak-' + k, String(g.day)); } catch (e) { } } // Kopie vor dem großen Umbau der Spielwelt
  try { setWorld(g); SLOT = k; UI.tab = 'buero'; UI.view = null; UI.liga = null; UI.hist = []; done(); render(); if (G.liveSave && typeof lsResume === 'function') lsResume(); }
  catch (e) { console.error(e); done(); G = null; SLOT = null; toast('Der Spielstand ließ sich nicht öffnen. Er ist noch da – bitte melde den Fehler.'); renderMenu(); }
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
    $('#nx').onclick = () => { const v = $('#nm').value.trim(); if (!v) { toast('Gib bitte einen Namen ein'); return; } N.name = v; localStorage.setItem('kp-name', v); N.step = 2; renderNew(); };
    return;
  }
  if (N.slot === 'zuschauer') { const S = N.wa = N.wa || {}; const O = { liga: id => startCareer(null, id) }; app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1>Deine Lieblingsliga</h1></div><button class="btn acc" id="zs0" style="width:100%;margin-bottom:10px">Einfach loslegen (Bundesliga und Champions League)</button><div class="tiny" style="margin:0 2px 10px">Oder such dir eine Liga aus, die du von Anfang an verfolgst. Du kannst später jederzeit wechseln.</div>${waHtml(S, O)}`; $('#zs0').onclick = () => startCareer(null, 'BL1'); waBind(S, O); return; }
  const S = N.wa = N.wa || {}; const O = { verein: v => startCareer(v) };
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1>Verein wählen</h1></div>${waHtml(S, O)}`; waBind(S, O);
}
function roleText(r) {
  return { zuschauer: 'Kein Amt, kein Druck. Du schaust Spiele aus aller Welt live, verfolgst Ligen und Pokale und siehst zu, wie sich alles über die Jahre entwickelt. Mit dem Welt-Editor kannst du Experimente starten.', trainer: 'Du stellst auf, planst das Training, bestimmst die Taktik und gehst auf Pressekonferenzen. Transfers macht ein KI-Sportdirektor.', sd: 'Du kümmerst dich um Transfers, Verträge, Scouting und das Budget und holst oder entlässt den Trainer.', both: 'Du hast die volle sportliche Kontrolle und spürst den vollen Druck vom Vorstand.', board: 'Du stellst Sportdirektor und Trainer ein, gibst Geld frei und schaust aus der Vogelperspektive zu.' }[r];
}
async function startCareer(name, liga) {
  const N = UI.newGame; loading('Die Welt wird erschaffen …');
  await new Promise(r => setTimeout(r, 50));
  newWorld({ slot: N.slot, name: N.name, role: N.slot, club: name });
  const c = name && Object.values(G.clubs).find(x => x.name === name); SLOT = N.slot;
  if (c) { G.jobs[0].club = c.id; welcome(c); } else zsStart(liga);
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
  else ({ buero: renderBuero, kader: typeof renderKaderX === 'function' ? renderKaderX : renderKader, taktik: renderTaktik, markt: renderMarkt, liga: renderLiga, kalender: renderKalender, mehr: renderMehr, spiele: renderSpiele, welt: viewWelt })[UI.tab]();
  const top = app.querySelector('.top');
  if (top && !app.querySelector('#back') && (UI.view || UI.tab !== 'buero')) top.insertAdjacentHTML('afterbegin', '<button class="btn sm" id="back" aria-label="Zurück">‹</button>');
  bindBack();
}
// ---------- Zurück (Pfeil und Android-Taste) ----------
function snap() { return { tab: UI.tab, view: UI.view, clubView: UI.clubView, liga: UI.liga, ligaMode: UI.ligaMode, round: UI.round, ksq: UI.ksq, mkt: UI.mkt, sy: window.scrollY }; }
function pushHist() { UI.hist = UI.hist || []; UI.hist.push(snap()); if (UI.hist.length > 60) UI.hist.shift(); }
function go(fn) { pushHist(); fn(); render(); window.scrollTo(0, 0); }
function bindBack() { const b = $('#back'); if (b) b.onclick = () => goBack(); }
function goBack() {
  const sh = document.querySelector('.sheet'); if (sh) { sh.remove(); return true; }
  if (!G) {
    if (UI.newGame) { if (UI.newGame.step > 1) { if (!(UI.newGame.wa && waZurueck(UI.newGame.wa))) UI.newGame.step--; renderNew(); } else { UI.newGame = null; renderMenu(); } return true; }
    return false;
  }
  const wS = UI.view === viewEdLigen ? UI.edw : UI.view === viewEdVer ? UI.edV : UI.view === viewLigaWahl ? UI.wa : UI.view === viewPickClub ? UI.waP : UI.view === viewZsWahl ? UI.zsw : null; if (wS && waZurueck(wS)) { render(); window.scrollTo(0, 0); return true; }
  const prev = (UI.hist || []).pop();
  if (prev) { const sy = prev.sy || 0; delete prev.sy; Object.assign(UI, prev); render(); window.scrollTo(0, sy); return true; }
  if (UI.tab !== 'buero' || UI.view) { UI.tab = 'buero'; UI.view = null; render(); window.scrollTo(0, 0); return true; }
  save(true); renderMenu(); return true;
}
let lastBack = 0;
try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; history.replaceState({ kp: 0 }, ''); history.pushState({ kp: 1 }, ''); } catch (e) { }
window.addEventListener('popstate', () => {
  if (goBack()) { history.pushState({ kp: 1 }, ''); return; }
  const now = Date.now();
  if (now - lastBack < 2000) { history.back(); return; }
  lastBack = now; toast('Nochmal „Zurück“ zum Beenden'); history.pushState({ kp: 1 }, '');
});
function renderNav() {
  const t = zsAn() ? ZS_NAV : [['buero', '🏠', 'Büro'], ['kader', '👥', 'Kader'], ['taktik', '📋', 'Taktik'], ['markt', '💼', 'Transfers'], ['liga', '🏆', 'Liga'], ['kalender', '📅', 'Woche'], ['mehr', '☰', 'Mehr']];
  $('#nav').innerHTML = `<div class="in">${t.map(([k, i, n]) => `<button class="${UI.tab === k && !UI.view ? 'on' : ''}" data-t="${k}"><b>${i}</b>${n}</button>`).join('')}</div>`;
  $('#nav').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { if (UI.tab === b.dataset.t && !UI.view) return; go(() => { UI.tab = b.dataset.t; UI.view = null; }); });
}
function renderGo() {
  const gb = $('#go'); const my = myClub(); if (zsAn()) return zsGo(gb);
  if (!my && G.nt && G.nt.coach && !UI.view) { gb.innerHTML = `<div class="in"><button class="btn" id="g0">Nächster Tag</button><button class="btn acc" id="g1">${hubWorthy() ? '🌍 Zum Spieltag' : '⏩ Bis zum Länderspiel'}</button></div>`; $('#g0').onclick = () => advance('day'); $('#g1').onclick = () => hubWorthy() ? go(() => { UI.view = viewHub; }) : advance('match'); return; }
  if (!my || (UI.tab === 'taktik' && !UI.view)) { gb.innerHTML = ''; return; }
  if (UI.live && !UI.live.done) { gb.innerHTML = `<div class="in"><button class="btn acc" id="g1">🔴 Zurück zum Livespiel</button></div>`; $('#g1').onclick = () => go(() => { UI.view = viewLive; }); return; }
  if (hubWorthy()) {
    const mine = matchesOn(G.day).find(x => isMine(x.m) && x.m[2] == null);
    const natM = !mine && typeof isMineNat === 'function' ? matchesOn(G.day).find(x => isMineNat(x.m) && x.m[2] == null) : null;
    gb.innerHTML = `<div class="in"><button class="btn acc" id="g1">${mine ? '⚽ ' + esc(club(mine.m[0] === my.id ? mine.m[1] : mine.m[0]).short) + ' · ' + timeTxt(mine.t) : natM ? '🌍 Länderspiel · ' + timeTxt(natM.t) : '🏟️ Zum Spieltag'}</button>${myRole() === 'board' ? '<button class="btn" id="g3" style="flex:0 0 30%">⏭ Monat</button>' : ''}</div>`;
    $('#g1').onclick = () => go(() => { UI.view = viewHub; }); if ($('#g3')) $('#g3').onclick = () => advance('month'); return;
  }
  if (myRole() === 'board') gb.innerHTML = `<div class="in"><button class="btn" id="g1">Nächster Tag</button><button class="btn acc" id="g2">⏩ Spieltag</button><button class="btn" id="g3">⏭ Monat</button></div>`;
  else gb.innerHTML = `<div class="in"><button class="btn" id="g1">Nächster Tag</button><button class="btn acc" id="g2">⏩ Bis zum Spiel</button></div>`;
  $('#g1').onclick = () => advance('day'); $('#g2').onclick = () => advance('match'); if ($('#g3')) $('#g3').onclick = () => advance('month');
}
// mode: 'day' (ein Tag), 'match' (bis zum eigenen Spieltag), 'month' (Vorstand), 'dayfinish' (aktuellen Spieltag abschließen)
async function advance(mode) {
  if (UI.busy) return; UI.busy = true;
  const startMonth = ymd(G.day)[1]; let n = 0; let stop = null; const erT = [], erW = mode === 'saison' ? 'aus' : erS().w; KP_EILIG = mode === 'saison';
  try {
    while (true) {
      const my = myClub(); const natC = G.nt && G.nt.coach;
      const zs = zsAn(); if (!my && !natC && !zs) { stop = 'noclub'; break; }
      if (mode !== 'month' && mode !== 'saison' && mode !== 'dayfinish' && hubWorthy()) {
        const mineToday = matchesOn(G.day).some(x => (isMine(x.m) || (typeof isMineNat === 'function' && isMineNat(x.m))) && x.m[2] == null);
        if (mode === 'day' || mineToday || zs) { stop = 'hub'; break; }
      }
      if (my && mode !== 'saison' && n > 0 && G.frS !== G.day && !hubWorthy() && frHeute()) { G.frS = G.day; stop = 'frist'; break; }
      const nm = my ? nextMatchOf(my.id, G.day) : null;
      const tag0 = G.day, out = advanceDay(); n++; if (erW !== 'aus' && erTagDa(tag0)) erT.push(tag0);
      if (out.mine) storeConf2(out, out.mine.lid);
      if (mode === 'saison' ? out.newSeason : out.seasonEnd || out.newSeason) { stop = 'season'; break; }
      if (mode === 'day' || mode === 'dayfinish') break; if (erW === 'tag' && mode === 'match' && erT.length) break;
      if (mode === 'month' && ymd(G.day)[2] === 1 && ymd(G.day)[1] !== startMonth) break;
      if (!nm && n > 40 && my) break;
      if (!my && n > (mode === 'saison' ? 370 : 120)) break; // Sommerpause: höchstens 40 Tage am Stück
      if (n % 3 === 0) { if (!$('#load')) loading(''); $('#loadt').textContent = fmtDate(G.day, true); await new Promise(r => setTimeout(r, 0)); }
    }
  } catch (e) { console.error(e); toast('Fehler: ' + e.message); }
  UI.busy = false; KP_EILIG = false; done(); save();
  if (erT.length && stop !== 'season' && stop !== 'noclub') { if (UI.view !== viewErg) pushHist(); erNachher(erT, stop); }
  else if (stop === 'hub') { pushHist(); UI.view = viewHub; }
  else if (stop === 'frist') { pushHist(); UI.view = viewFrist; }
  else if (stop === 'season') { pushHist(); UI.tab = 'buero'; UI.view = null; toast('Neuer Saisonabschnitt – schau in die Nachrichten 📰'); }
  else if (mode === 'dayfinish') { UI.view = null; UI.tab = 'buero'; }
  render(); window.scrollTo(0, 0);
}

// ---------- Büro ----------
function renderBuero() {
  const my = myClub();
  if (my && G.v3 && !G.um && typeof umInit === 'function') umInit();
  if (my && G.v3 && typeof mdInit === 'function') mdInit();
  if (my && G.v3 && typeof vbInit === 'function') vbInit();
  const role = ROLES[myRole()]; if (zsAn()) return renderZuschauer();
  if (!my) {
    if (G.nt && G.nt.coach) { app.innerHTML = `<div class="top"><h1>Büro</h1></div><div class="row" style="margin-bottom:12px;gap:6px"><span class="pill">${fmtDate(G.day, true)}</span><span class="pill acc">🌍 Nationaltrainer ${esc(natN(G.nt.coach.nat))}</span></div>${typeof natCard === 'function' ? natCard() : ''}<div class="card"><b>Ohne Verein</b><div class="small muted" style="margin:6px 0 10px">Du konzentrierst dich ganz auf die Nationalmannschaft. Du kannst jederzeit wieder einen Verein übernehmen.</div><button class="btn" id="pick">Verein suchen</button></div>${typeof newsBueroHtml === 'function' ? newsBueroHtml() : ''}`; $('#pick').onclick = () => go(() => { UI.view = viewPickClub; }); if (typeof bindNatCard === 'function') bindNatCard(); if (typeof bindNewsTaps === 'function') bindNewsTaps(); if ($('#allnews')) $('#allnews').onclick = () => go(() => { UI.view = viewNews; }); return; }
    app.innerHTML = `<div class="top"><h1>Büro</h1></div><div class="card"><b>Du bist gerade ohne Verein.</b><div class="small muted" style="margin:6px 0 12px">Dein Verein hat die Spielwelt verlassen. Such dir einen neuen Arbeitgeber.</div><button class="btn acc" id="pick">Neuen Verein wählen</button></div>${newsHtml()}`;
    $('#pick').onclick = () => go(() => { UI.view = viewPickClub; }); bindNews(); return;
  }
  const pl = placeOf(my.id); const nm = nextMatchOf(my.id, G.day);
  let next = '<div class="small muted">Kein Spiel angesetzt – Sommerpause.</div>';
  if (nm) { const home = nm.m[0] === my.id; const opp = club(home ? nm.m[1] : nm.m[0]); const days = nm.d - G.day; next = `<div class="row">${badge(opp)}<div class="sp col"><b>${home ? 'vs.' : '@'} ${esc(opp.name)}</b><span class="tiny">${fmtDate(nm.d)} ${timeTxt(nm.t)} · ${typeof rLabel === 'function' ? rLabel(nm.lid, nm.r) : (nm.r + 1) + '. Spieltag'}${isCupL(nm.lid) ? ' · ' + esc(lgName(nm.lid)) : ''} · ${home ? 'Heim' : 'Auswärts'} · Gegner ${placeOf(opp.id) ? ord(placeOf(opp.id)) + ' Platz' : ''}</span></div><span class="pill ${days === 0 ? 'acc' : ''}">${days === 0 ? 'heute' : days === 1 ? 'morgen' : 'in ' + days + ' Tagen'}</span></div>`; }
  let last = '';
  if (G.last && (G.last.h === my.id || G.last.a === my.id)) { const L = G.last; last = `<h2>Letztes Spiel</h2><button class="card tap" id="lastm" style="width:100%;text-align:left"><div class="row">${badge(club(L.h), 'sm')}<span class="sp small">${esc(club(L.h) ? club(L.h).name : '')}</span><b>${L.hg}:${L.ag}</b><span class="sp small" style="text-align:right">${esc(club(L.a) ? club(L.a).name : '')}</span>${badge(club(L.a), 'sm')}</div><div class="tiny" style="margin-top:6px">${fmtDate(L.d)} · Details ansehen ›</div></button>`; }
  app.innerHTML = `<div class="top">${badge(my, 'lg')}<div class="sp col"><h1 style="font-size:19px">${esc(my.name)}</h1><span class="small muted">${esc(lgName(my.league))}${pl ? ' · ' + ord(pl) + ' Platz' : ''}</span></div></div>
  <div class="row" style="margin-bottom:12px;flex-wrap:wrap;gap:6px"><span class="pill">${fmtDate(G.day, true)}</span><span class="pill acc">${role.icon} ${role.name}</span><span class="pill">${esc(G.manager.name)} · ${G.manager.years + 1}. Dienstjahr</span></div>
  ${typeof homeFeedHtml === 'function' ? homeFeedHtml(my) : `<h2>Nächstes Spiel</h2><div class="card">${next}</div>${typeof moodCard === 'function' ? moodCard() : ''}`}
  ${typeof tasksHtml === 'function' ? tasksHtml() : ''}
  ${last}
  ${typeof natCard === 'function' ? natCard() : ''}
  ${typeof prepCard === 'function' ? prepCard() : ''}
  ${my && !my.nlz && my.league && my.land === 'DE' && typeof canManage === 'function' && canManage() ? `<button class="card tap" id="nlzf" style="width:100%;text-align:left"><b class="small">🌱 Nachwuchsleistungszentrum gründen</b><div class="tiny">Eigene U19 und U17, Talente aus der Region – einmalig ${money(nlzFoundCost(my))}</div></button>` : ''}
  ${my && my.nlz && typeof canManage === 'function' && canManage() ? `<button class="card tap" id="tonlz" style="width:100%;text-align:left"><b class="small">🌱 Nachwuchs (NLZ)</b><div class="tiny">Ausstattung ${my.nlz.fac}/10 · Jugendtrainer ${my.nlz.coach}/10 · Scouting ${my.nlz.recr}/10 – ausbauen, U19 und U17</div></button>` : ''}
  ${typeof vbCard === 'function' ? vbCard() : ''}
  ${typeof mediaCard === 'function' ? mediaCard() : ''}
  ${G.v3 ? `<h2>Finanzen</h2><button class="card tap" id="fin" style="width:100%;text-align:left"><div class="grid2"><div><div class="tiny">Kontostand</div><b>${money(my.money)}</b></div><div><div class="tiny">Transferbudget</div><b>${money(my.tb)}</b></div></div><div class="tiny" style="margin-top:6px">Einnahmen, Ausgaben, Gehaltsrahmen ›</div></button>` : ''}
  <h2>Saisonziel</h2><div class="card row"><div class="sp col"><b>${expectation(my)}</b><span class="tiny">Vorgabe des Vorstands</span></div>${pl ? `<span class="pill">aktuell ${ord(pl)}</span>` : ''}</div>
  ${typeof newsBueroHtml === 'function' ? newsBueroHtml() : newsHtml()}`;
  if (typeof bindTasks === 'function') bindTasks();
  if (typeof bindHome === 'function') bindHome();
  if (typeof bindNewsTaps === 'function') bindNewsTaps();
  if ($('#allnews')) $('#allnews').onclick = () => go(() => { UI.view = viewNews; });
  if ($('#lastm')) $('#lastm').onclick = () => go(() => { UI.view = viewMatch; });
  if ($('#fin')) $('#fin').onclick = () => go(() => { UI.view = viewFinanzen; });
  if (typeof bindMood === 'function') bindMood();
  if (typeof bindMediaCard === 'function') bindMediaCard();
  if (typeof bindVbCard === 'function') bindVbCard();
  if (typeof bindPrep === 'function') bindPrep();
  if (typeof bindNatCard === 'function') bindNatCard();
  if ($('#nlzf')) $('#nlzf').onclick = () => { const b = $('#nlzf'); if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.querySelector('.tiny').textContent = 'Wirklich gründen? Nochmal tippen.'; return; } const e = foundNLZ(); toast(e || 'NLZ gegründet 🌱'); save(); render(); };
  if ($('#tonlz')) $('#tonlz').onclick = () => { UI.ksq = 'u19'; UI.tab = 'kader'; UI.view = null; render(); window.scrollTo(0, 0); };
  bindNews();
}
const NEWS_IC = { gespraech: '🗣️', medien: '🎙️', fans: '🏟️', scout: '🔭', transfer: '💸', angebot: '📨', finanzen: '💶', spiel: '⚽', verletzung: '🚑', sperre: '🟥', vertrag: '✍️', jugend: '🌱', karriere: '👋', liga: '🏆', saison: '📆', wichtig: '📣' };
function newsHtml() { const n = G.news.slice(0, 25); return `<h2>Nachrichten</h2><div class="card">${n.length ? n.map((x, i) => `<div class="newsi ${x.rd ? '' : 'unread'}"><div class="row" style="align-items:flex-start"><span>${NEWS_IC[x.t] || '📰'}</span><div class="sp"><div class="small">${linkify(x.txt)}</div><div class="tiny">${fmtDate(x.d)}</div></div></div></div>`).join('') : '<div class="empty">Noch keine Nachrichten</div>'}</div>`; }
function bindNews() { setTimeout(() => { if (G) G.news.forEach(n => n.rd = true); }, 1500); }

function viewPickClub() {
  const S = UI.waP = UI.waP || {}; const O = { verein: (v, lid) => { const r = auWechsel(v, lid, UI.zsR || null); UI.zsR = null; if (typeof r === 'string') return toast(r); UI.waP = null; UI.view = null; UI.tab = 'buero'; save(); render(); } };
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1>Neuer Verein</h1></div>${waHtml(S, O)}`; waBind(S, O);
}

// ---------- Kader ----------
const POS_ORDER = POS;
function squadList(c, own) {
  if (typeof ensureNumbers === 'function') ensureNumbers(c);
  let ps = c.players.map(id => G.players[id]).filter(Boolean);
  const s = UI.sort;
  if (s === 'pos') ps.sort((a, b) => POS_ORDER.indexOf(a.pos) - POS_ORDER.indexOf(b.pos) || ovr(b) - ovr(a));
  else if (s === 'ovr') ps.sort((a, b) => ovr(b) - ovr(a));
  else if (s === 'age') ps.sort((a, b) => age(a, G.season) - age(b, G.season));
  else if (s === 'mw') ps.sort((a, b) => marketValue(b) - marketValue(a));
  return `<div class="seg">${[['pos', 'Position'], ['ovr', edZahl() ? 'Stärke' : 'Fähigkeit'], ['age', 'Alter'], ['mw', 'Marktwert']].map(([k, n]) => `<button class="${s === k ? 'on' : ''}" data-s="${k}">${n}</button>`).join('')}</div>
  ${edZahl() ? '' : '<div class="tiny" style="margin:0 4px 6px;text-align:right">Sterne: oben Fähigkeit, unten Potenzial</div>'}<div class="card list">${ps.map(p => { const f = p.form; const fi = f >= 62 ? '▲' : f <= 38 ? '▼' : '►'; const fc = f >= 62 ? 'var(--acc)' : f <= 38 ? 'var(--red)' : 'var(--tx3)';
    return `<button class="it tap" style="width:100%;text-align:left" data-p="${p.id}"><span class="pos ${posCls(p.pos)}">${p.pos}</span><div class="sp col"><span>${p.no ? `<span class="tiny" style="opacity:.7">${p.no}</span> ` : ''}<b>${esc(pname(p))}</b> <span class="tiny">${flag(natOf(p))}</span></span><span class="tiny">${age(p, G.season)} J. · ${s === 'mw' ? money(marketValue(p)) : 'Vertrag bis ' + (p.ctr + 1)}${own && p.ctr === G.season ? ' · <b style="color:var(--amb)">läuft aus</b>' : ''}${own && p.tl ? ' · 🏷️' : ''}${own ? ` · <span style="color:${fc}">${fi}</span> Form` : ''}</span></div>
    ${p.injD > 0 ? '<span title="verletzt">🚑</span>' : p.sus > 0 ? '<span>🟥</span>' : ''}${own ? `<div style="width:38px"><div class="bar"><i style="width:${p.fit}%;background:${barCol(p.fit)}"></i></div></div>` : ''}${typeof ovrShow === 'function' ? ovrShow(p) : ovrBox(ovr(p))}</button>`; }).join('')}</div>`;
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
  <div class="grid2" style="margin-bottom:10px"><div class="card" style="margin:0"><div class="tiny">Ø Stammelf</div>${elfAnzeige(my, xiAvg)}</div><div class="card" style="margin:0"><div class="tiny">Ø Alter</div><b style="font-size:20px">${avgAge.toFixed(1).replace('.', ',')}</b></div></div>
  ${canDeal() ? '<button class="btn" id="plan" style="width:100%;margin-bottom:10px">🧩 Kaderplaner</button>' : ''}
  ${squadList(my, true)}`;
  bindSquad(); if ($('#plan')) $('#plan').onclick = () => go(() => { UI.view = viewKaderplan; });
}
function playerSheet(id) {
  const p = G.players[id]; if (!p) return;
  const c = p.club ? club(p.club) : null; const own = typeof isMineOrg === 'function' ? isMineOrg(p) : c && c === myClub(); const ed = G.settings.editor; if (own && !(G.ab0 && G.ab0.p[p.id])) abTag();
  const fz = !own && !ed && typeof estVal === 'function' && knOf(p) < 98;
  const ev0 = (v, k) => fz ? estVal(p, v, k) : { e: Math.round(v), lo: Math.round(v), hi: Math.round(v), exact: true };
  const o = ev0(ovrAt(p, p.pos), 99).e; const cc = natOf(p);
  const groups = {}; ATTR.forEach((a, i) => { if (p.pos !== 'TW' && a[2] === 'Torwart') return; (groups[a[2]] = groups[a[2]] || []).push([a[1] + (keyAttr(p.pos).includes(i) ? ' 🔑' : ''), ev0(p.a[i], i), own ? abDiff(p, i) : 0]); }); for (const k in groups) groups[k].sort((a, b) => a[0].localeCompare(b[0], 'de'));
  if (p.pos === 'TW') { const order = ['Torwart', 'Körper', 'Kopf', 'Technik', 'Defensive']; for (const k of Object.keys(groups)) if (!order.includes(k)) delete groups[k]; }
  const posRatings = POS.map((ps, i) => [ps, ev0(ovrAt(p, ps), 60 + i).e]).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const [lo, hi] = potRange(p);
  const rp = G.reps && G.reps[p.id];
  const potTxt = ed ? `<b>${p.pot}</b>` : own ? `<b>${lo}–${hi}</b> <span class="tiny">(Einschätzung Trainerteam)</span>` : rp ? `<b>${rp.pot[0]}–${rp.pot[1]}</b> <span class="tiny">(Scoutbericht)</span>` : '<span class="muted">unbekannt – Scout schicken</span>';
  const st = p.st; const avgN = st.rn ? (st.rt / st.rn).toFixed(1).replace('.', ',') : '–';
  const hidden = ed ? `<h2>Versteckte Werte (Editor)</h2><div class="card">${[['Potenzial', p.pot], ['Charakter', p.cha], ['Ehrgeiz', p.amb], ['Loyalität', p.loy], ['Verletzungsanfälligkeit', p.inj]].map(([n, v]) => `<div class="att"><span>${n}</span><div class="bar"><i style="width:${v}%;background:${n.startsWith('Verl') ? barCol(100 - v) : barCol(v)}"></i></div><b>${v}</b></div>`).join('')}</div>` : '';
  const box = document.createElement('div'); box.className = 'sheet';
  box.innerHTML = `<div class="box"><div class="grab"></div>
  <div class="row"><span class="pos ${posCls(p.pos)}" style="width:48px;font-size:13px;padding:8px 0">${p.pos}</span><div class="sp col"><b style="font-size:18px">${esc(fullname(p))}</b><span class="small muted">${flag(cc)} ${esc(NAT_NAME[cc] || cc)} · ${age(p, G.season)} Jahre · ${(pHeight(p) / 100).toFixed(2).replace('.', ',')} m · ${p.ft === 'L' ? 'Linksfuß' : 'Rechtsfuß'} (${wfStars(p)})</span></div>${ed ? `<span class="ovr" style="font-size:22px;padding:8px 10px;background:var(--card2)">${o}</span>` : ''}</div>
  ${ed ? '' : sterneKarte(p, own, rp)}
  <div class="row" style="margin:10px 0 4px;flex-wrap:wrap;gap:6px">${c ? `<span class="pill">${esc(c.name)}</span>` : '<span class="pill">vereinslos</span>'}${p.no ? `<span class="pill">#${p.no}</span>` : ''}<span class="pill">${esc(POS_NAME[p.pos])}</span>${p.caps ? `<span class="pill">🌍 ${p.caps} Länderspiele${p.intG ? ', ' + p.intG + ' Tore' : ''}</span>` : ''}${p.yc >= 5 ? `<span class="pill">${p.yc} Jahre im Verein</span>` : ''}${p.injD > 0 ? `<span class="pill red">🚑 ${esc(p.injT)} · ${p.injD} Tage</span>` : ''}${p.sus > 0 ? `<span class="pill red">🟥 gesperrt</span>` : ''}</div>
  <div class="seg" style="margin-top:10px">${[['profil', 'Profil'], ['attr', 'Attribute'], ['ber', 'Bericht'], ['karr', 'Karriere'], ['trans', 'Transfers']].map(([k, n]) => `<button class="${(UI.pTab || 'profil') === k ? 'on' : ''}" data-ptab="${k}">${n}</button>`).join('')}</div>
  <div data-ps="profil">
  <div class="card" style="margin-top:10px"><div class="grid2"><div><div class="tiny">Marktwert</div><b>${money(marketValue(p))}</b></div><div><div class="tiny">Gehalt pro Jahr</div><b>${money(p.wage)}</b></div><div><div class="tiny">Vertrag bis</div><b>30.06.${p.ctr + 1}</b></div>${ed ? `<div><div class="tiny">Potenzial</div>${potTxt}</div>` : `<div><div class="tiny">Position</div><b>${esc(POS_NAME[p.pos])}</b></div>`}</div></div>
  ${own ? `<div class="card"><div class="att"><span>Fitness</span><div class="bar"><i style="width:${p.fit}%;background:${barCol(p.fit)}"></i></div><b>${Math.round(p.fit)}</b></div><div class="att"><span>Form</span><div class="bar"><i style="width:${p.form}%;background:${barCol(p.form)}"></i></div><b>${Math.round(p.form)}</b></div>${typeof hapHtml === 'function' && G.um ? hapHtml(p) : ''}</div>` : ''}
  ${!p.yt && myClub() ? '<button class="btn" id="pvgl" style="margin-bottom:10px">⚖️ Mit eigenem Spieler vergleichen</button>' : ''}
  ${typeof persHtml === 'function' ? persHtml(p, own) : ''}
  </div><div data-ps="attr">
  <h2>Positionen</h2><div class="card row" style="justify-content:space-around;flex-wrap:wrap;gap:8px 2px;align-items:flex-start">${ed ? posRatings.map(([ps, v]) => `<div class="col" style="align-items:center;gap:6px"><span class="pos ${posCls(ps)}">${ps}</span>${ovrBox(v)}</div>`).join('') : posKreise(p, ev0)}</div><div class="tiny" style="margin:-4px 4px 8px">🔑 = Schlüsselwerte für ${esc(POS_NAME[p.pos])}. Auf die kommt es mehr an als auf die Sterne.</div>
  ${Object.entries(groups).map(([g, list]) => `<h2>${g}</h2><div class="card">${list.map(([n, v, d]) => `<div class="att"><span>${n}</span><div class="bar">${v.exact ? '' : `<i style="position:absolute;left:0;top:0;width:${v.hi}%;background:${barCol(v.e)};opacity:.25"></i>`}<i style="width:${v.exact ? v.e : v.lo}%;background:${barCol(v.e)}"></i></div><b style="${v.exact ? '' : 'width:52px;font-weight:600;color:var(--tx2)'}">${v.exact ? v.e : v.lo + '–' + v.hi}</b>${own ? `<span style="flex:none;width:36px;text-align:right">${abPfeil(d)}</span>` : ''}</div>`).join('')}</div>`).join('')}${own ? `<div class="tiny" style="margin:-4px 4px 10px">Die Pfeile zeigen die Entwicklung ${G.ab0 && G.ab0.d > dayOf(G.season, 7, 3) ? 'seit ' + fmtDate(G.ab0.d) : 'seit Saisonbeginn'}.</div>` : ''}${fz ? `<div class="tiny" style="margin:-4px 4px 10px">Werte geschätzt (Kenntnis ${knOf(p)} %). Ein Scout macht sie genau.</div>` : ''}
  ${hidden}
  </div><div data-ps="profil">
  ${ed && typeof viewEditPlayer === 'function' ? '<button class="btn" id="pedit" style="width:100%;margin-bottom:8px">✏️ Spieler bearbeiten</button>' : ''}
  ${typeof trBlock === 'function' ? trBlock(p) : ''}
  <h2>Saison ${G.season}/${String(G.season + 1).slice(2)}</h2><div class="card"><table><tr><th class="l">Spiele</th><th>Min.</th><th>Tore</th><th>Vorl.</th><th>Ø Bew.</th><th>🟨</th><th>🟥</th></tr><tr><td class="l">${st.ap}</td><td>${st.mn}</td><td>${st.g}</td><td>${st.as}</td><td>${avgN}</td><td>${st.y}</td><td>${st.r}</td></tr></table></div>
  </div><div data-ps="ber">${sbHtml(p)}</div><div data-ps="karr"><div class="card" style="margin-top:10px">${vitaText(p, false).map(x => `<p class="small" style="margin:0 0 10px;line-height:1.5">${esc(x)}</p>`).join('')}</div></div>${pCareerHtml(p)}
  <button class="btn" id="cls" style="margin-top:8px">Schließen</button></div>`;
  document.body.appendChild(box);
  box.onclick = e => { if (e.target === box) box.remove(); };
  box.querySelector('#cls').onclick = () => box.remove();
  if (box.querySelector('#pedit')) box.querySelector('#pedit').onclick = () => { box.remove(); go(() => { UI.edP = p.id; UI.view = viewEditPlayer; }); };
  if (typeof bindTr === 'function') bindTr(box, p);
  if (box.querySelector('#pvgl')) box.querySelector('#pvgl').onclick = () => vergleichSheet(p);
  if (typeof persBind === 'function') persBind(box, p);
  const showT = k => { UI.pTab = k; box.querySelectorAll('[data-ps]').forEach(d => d.style.display = d.dataset.ps === k ? '' : 'none'); box.querySelectorAll('[data-ptab]').forEach(b => b.classList.toggle('on', b.dataset.ptab === k)); };
  box.querySelectorAll('[data-ptab]').forEach(b => b.onclick = () => showT(b.dataset.ptab)); showT(UI.pTab || 'profil');
  box.querySelectorAll('[data-pc]').forEach(b => b.onclick = () => { box.remove(); go(() => { UI.clubView = b.dataset.pc; UI.view = viewClub; }); });
}
// Karriere und Transferhistorie (wie bei Transfermarkt / Football Manager)
function pCareerHtml(p) {
  const nt = v => typeof mdNote === 'function' ? mdNote(v).toLocaleString('de-DE', { minimumFractionDigits: 1 }) : v.toFixed(1);
  const cur = { s: G.season, c: p.club && G.clubs[p.club] ? G.clubs[p.club].short : '–', ...p.st, mv: Math.round(marketValue(p) / 1e4), now: true };
  const rows = (p.st.ap || p.st.mn ? [cur] : []).concat(kaAlle(p));
  const tot = rows.reduce((t, h) => { t.ap += h.ap || 0; t.mn += h.mn || 0; t.g += h.g || 0; t.as += h.as || 0; t.rt += h.rt || 0; t.rn += h.rn || 0; t.y += h.y || 0; t.r += h.r || 0; return t; }, { ap: 0, mn: 0, g: 0, as: 0, rt: 0, rn: 0, y: 0, r: 0 });
  const mvT = v => v ? money(v * 1e4).replace(' Mio. €', ' Mio.').replace(' Tsd. €', ' Tsd.') : '–';
  const karr = rows.length ? `<h2>Leistungsdaten</h2><div class="card" style="padding:6px 8px;overflow-x:auto"><table style="font-size:12px"><tr><th class="l">Saison</th><th class="l">Verein</th><th>Sp</th><th>Min</th><th>T</th><th>V</th><th>Note</th><th>🟨</th><th>🟥</th><th>MW</th></tr>${rows.map(h => `<tr${h.now ? ' style="font-weight:700"' : ''}><td class="l">${String(h.s).slice(2)}/${String(h.s + 1).slice(2)}</td><td class="l">${esc(h.c)}</td><td>${h.ap || 0}</td><td>${h.mn || 0}</td><td>${h.g || 0}</td><td>${h.as || 0}</td><td>${h.rn ? nt(h.rt / h.rn) : '–'}</td><td>${h.y || 0}</td><td>${h.r || 0}</td><td>${mvT(h.mv)}</td></tr>`).join('')}
    <tr style="border-top:1px solid var(--line);font-weight:700"><td class="l" colspan="2">Gesamt</td><td>${tot.ap}</td><td>${tot.mn}</td><td>${tot.g}</td><td>${tot.as}</td><td>${tot.rn ? nt(tot.rt / tot.rn) : '–'}</td><td>${tot.y}</td><td>${tot.r}</td><td></td></tr></table></div>
    <div class="tiny muted" style="margin:4px">Note im Stil der Fachpresse (1 = sehr gut, 6 = ungenügend). Alle Saisons bleiben bis zum Karriereende erhalten.</div>` : '<div class="empty">Noch keine Pflichtspiele.</div>';
  const intl = p.caps ? `<h2>Nationalmannschaft</h2><div class="card small">${flag(natOf(p))} ${p.caps} Länderspiele, ${p.intG || 0} Tore</div>` : '';
  const T = p.trh || [];
  const kd = k => k === 'Leihe' ? 'Leihe' : k === 'Rückkauf' ? 'Rückkauf' : k === 'Tausch' ? 'Tausch' : k === 'vereinslos' ? 'ablösefrei' : '';
  const trans = `<h2>Transferhistorie</h2><div class="card list">${T.length ? T.map(t => { const [s, d, fid, fs, tid, ts, fee, k, mv] = t; return `<div class="it" style="display:block"><div class="row"><span class="tiny" style="width:58px">${typeof fmtDate === 'function' ? fmtDate(d).replace(/^\S+ /, '') : s}<br>${String(s).slice(2)}/${String(s + 1).slice(2)}</span>
      <div class="sp col"><span class="small">${fid && G.clubs[fid] ? `<button data-pc="${fid}" style="background:none;border:0;color:inherit;padding:0;font:inherit;text-decoration:underline dotted">${esc(fs)}</button>` : esc(fs || 'vereinslos')} → ${tid && G.clubs[tid] ? `<button data-pc="${tid}" style="background:none;border:0;color:inherit;padding:0;font:inherit;text-decoration:underline dotted"><b>${esc(ts)}</b></button>` : `<b>${esc(ts || 'vereinslos')}</b>`}</span><span class="tiny muted">MW damals ${mvT(mv)}</span></div>
      <b class="small" style="text-align:right">${fee ? money(fee) : kd(k) || 'ablösefrei'}${fee && kd(k) ? `<div class="tiny">${kd(k)}</div>` : ''}</b></div></div>`; }).join('') : `<div class="empty small">${p.club && G.clubs[p.club] ? 'Seit jeher bei ' + esc(G.clubs[p.club].name) + ' – oder die Wechsel liegen vor Spielbeginn.' : 'Keine Transfers bekannt.'}</div>`}</div>`;
  return `<div data-ps="karr">${karr}${intl}</div><div data-ps="trans">${trans}</div>`;
}

// ---------- Liga ----------
function renderLiga() {
  const my = myClub();
  const lid = (UI.liga && G.leagues[UI.liga] ? UI.liga : null) || (my && my.league) || 'BL1';
  const mode = UI.ligaMode; const L = G.leagues[lid];
  const de = LEAGUES.filter(l => l.land === 'DE' && G.leagues[l.id]), au = LEAGUES.filter(l => l.land !== 'DE' && G.leagues[l.id]);
  let body = '';
  if (mode === 'tab') {
    const tb = table(lid); const tab = (R, f) => `<div class="card" style="padding:6px 8px"><table><tr><th class="zone"></th><th>#</th><th class="l">Verein</th><th>Sp</th><th>Diff</th><th>Pkt</th></tr>${R.map((t, i) => { const c = club(t.id); return `<tr class="${my && t.id === my.id ? 'me' : ''} tap" data-c="${t.id}"><td class="zone" style="background:${f(i, t)}"></td><td>${t._p || i + 1}</td><td class="l"><div class="row" style="gap:7px">${badge(c, 'sm')}<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px">${esc(c.name)}</span></div></td><td>${t.sp}</td><td>${t.tf - t.tg > 0 ? '+' : ''}${t.tf - t.tg}</td><td><b>${t.pk}</b></td></tr>`; }).join('')}</table></div>`;
    tb.forEach((t, i) => t._p = i + 1); const F = typeof AU_F !== 'undefined' && AU_F[lid] || {}; const zc = (i, t) => zoneColor(lid, t._p - 1, tb.length);
    if (L.sg) { const n = L.sg.length; body = L.sg.map((g, k) => `<h2>${k === 0 ? 'Meistergruppe' : k === n - 1 ? 'Abstiegsgruppe' : 'Mittlere Gruppe'}</h2>` + tab(tb.filter(t => g.includes(t.id)), zc)).join('') + (L.abz ? '<div class="tiny" style="margin:4px">Nach der Grundrunde wurden die Punkte halbiert.</div>' : ''); }
    else if (L.konf) { const [o, w] = auKonf(L.teams); const cf = i => i < Math.min(8, (F.po || 16) / 2) ? '#2ee59d' : 'transparent'; body = [[(F.kn || ['Eastern Conference'])[0], o], [(F.kn || [0, 'Western Conference'])[1], w]].map(([n, g]) => { const R = tb.filter(t => g.includes(t.id)); R.forEach((t, i) => t._p = i + 1); return `<h2>${n}</h2>` + tab(R, cf); }).join(''); }
    else body = tab(tb, zc);
    if (L.pa && Object.keys(L.pa).length) body += `<div class="tiny" style="margin:4px">Punktabzug: ${Object.entries(L.pa).filter(([i]) => club(i)).map(([i, n]) => `${esc(club(i).name)} −${n}`).join(', ')}</div>`; if (L.teil != null && !L.sg) body += `<div class="tiny" style="margin:4px">Nach dem ${L.teil}. Spieltag teilt sich die Liga in Gruppen.</div>`; if (F.po) body += `<div class="tiny" style="margin:4px">Die besten ${F.po} spielen in den Play-offs${F.pn ? ` (${esc(F.pn)})` : ''} um den Titel.</div>`;
  } else if (mode === 'plan') {
    let r = UI.round; if (r == null || r >= L.rounds.length) { r = L.rounds.findIndex(x => x.m.some(m => m[2] == null)); if (r < 0) r = L.rounds.length - 1; const pr = r > 0 && L.rounds[r].d > G.day && L.rounds[r - 1].m.every(m => m[2] != null) ? r - 1 : r; r = pr; }
    const R = L.rounds[r];
    const byDay = {}; R.m.forEach(m => { const k = mDay(R, m) * 10000 + (m[5] || 0); (byDay[k] = byDay[k] || []).push(m); });
    body = `<div class="row" style="margin-bottom:8px"><button class="btn sm" id="rp" ${r === 0 ? 'disabled' : ''}>‹</button><div class="sp" style="text-align:center"><b>${r + 1}. Spieltag</b><div class="tiny">${fmtDate(R.d, true)}</div>${R.t && !R.m.length ? '<div class="tiny">Die Paarungen stehen nach der Grundrunde fest.</div>' : ''}</div><button class="btn sm" id="rn" ${r === L.rounds.length - 1 ? 'disabled' : ''}>›</button></div>
    ${Object.keys(byDay).sort((a, b) => a - b).map(k => `<div class="tiny" style="margin:8px 4px 4px">${fmtDate(Math.floor(k / 10000))} · ${timeTxt(k % 10000)} Uhr</div><div class="card list" style="margin-bottom:4px">${byDay[k].map(([h, a, hg, ag]) => { const mk = `${h}|${a}|${Math.floor(k / 10000)}`; const has = hg != null && G.mr && G.mr[mk]; return `<div class="it ${has ? 'tap' : ''} ${my && (h === my.id || a === my.id) ? 'me' : ''}" ${has ? `data-mr="${mk}"` : ''}>${badge(club(h), 'sm')}<span class="sp small">${esc(club(h) ? club(h).name : '')}</span><b style="min-width:38px;text-align:center">${hg == null ? '–:–' : hg + ':' + ag}</b><span class="sp small" style="text-align:right">${esc(club(a) ? club(a).name : '')}</span>${badge(club(a), 'sm')}</div>`; }).join('')}</div>`).join('')}`;
    UI._r = r;
  } else if (mode === 'zahl') { body = imZahlenHtml(lid); }
  else {
    const sc = scorers(lid, 25);
    body = `<div class="card" style="padding:6px 8px">${sc.length ? `<table><tr><th>#</th><th class="l">Spieler</th><th class="l">Verein</th><th>Tore</th><th>Vorl.</th></tr>${sc.map((p, i) => `<tr class="tap" data-p="${p.id}"><td>${i + 1}</td><td class="l">${esc(pname(p))}</td><td class="l">${badge(club(p.club), 'sm')}</td><td><b>${p.st.g}</b></td><td>${p.st.as}</td></tr>`).join('')}</table>` : '<div class="empty">Noch keine Tore gefallen</div>'}</div>${imElfHtml(lid)}`;
  }
  app.innerHTML = `<div class="top"><h1 class="sp">${esc(lgName(lid))}</h1>${G.cups ? '<button class="btn sm acc" id="tocups">🏆 Pokal & Europa</button>' : ''}</div>
  <div class="chips"><button class="chip" id="wael">🌍 Alle Ligen</button>${[...new Set([lid, my && my.league].filter(Boolean).map(x => LEAGUES.find(l => l.id === x)).concat(de, au))].map(l => `<button class="chip ${l.id === lid ? 'on' : ''}" data-l="${l.id}">${esc(l.short)}</button>`).join('')}</div>
  <div class="seg">${[['tab', 'Tabelle'], ['plan', 'Spieltage'], ['tore', 'Torjäger'], ['zahl', 'Zahlen']].map(([k, n]) => `<button class="${mode === k ? 'on' : ''}" data-m="${k}">${n}</button>`).join('')}</div>${body}`;
  imZBind(); app.querySelectorAll('[data-mr]').forEach(b => b.onclick = () => miniSheet(b.dataset.mr));
  if ($('#wael')) $('#wael').onclick = () => go(() => { UI.wa = {}; UI.view = viewLigaWahl; });
  if ($('#tocups')) $('#tocups').onclick = () => go(() => { UI.view = viewCups; });
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { UI.liga = b.dataset.l; UI.round = null; render(); });
  app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { UI.ligaMode = b.dataset.m; UI.round = null; render(); });
  app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => go(() => { UI.clubView = b.dataset.c; UI.view = viewClub; }));
  app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => playerSheet(+b.dataset.p));
  if ($('#rp')) { $('#rp').onclick = () => { UI.round = UI._r - 1; render(); }; $('#rn').onclick = () => { UI.round = UI._r + 1; render(); }; }
}
function viewClub() {
  const c = club(UI.clubView); if (!c) { UI.view = null; return render(); }
  const ct = c.nt ? 'kader' : UI.cTab || 'ueb'; const kopfTeil = `${(() => { const co = c.coach, sd = c.sdir; const k5 = typeof clubCoef5 === 'function' && G.coef ? clubCoef5(c.id) : 0, k10 = typeof clubCoef10 === 'function' && G.coef ? clubCoef10(c.id) : 0; if (!co && !sd && !k5) return ''; return `<div class="card" style="margin-bottom:10px">${co && co.ln ? `<div class="row tap" data-cst="${c.nt ? 'nt' : 'coach'}" style="padding:4px 0"><span>🧢</span><span class="sp small">${c.nt ? 'Nationaltrainer' : 'Trainer'}: <b>${esc(co.fn + ' ' + co.ln)}</b></span><span class="tiny muted">›</span></div>` : ''}${sd && sd.ln && !c.nt ? `<div class="row tap" data-cst="sd" style="padding:4px 0"><span>💼</span><span class="sp small">Sportdirektor: <b>${esc(sd.me ? G.manager.name : sd.fn + ' ' + sd.ln)}</b></span><span class="tiny muted">›</span></div>` : ''}${k5 || k10 ? `<div class="row tap" id="ccoef" style="padding:4px 0"><span>📈</span><span class="sp small">UEFA-Koeffizient: <b>${k5.toFixed(1).replace('.', ',')}</b> <span class="tiny muted">(5 J.)</span> · <b>${k10.toFixed(1).replace('.', ',')}</b> <span class="tiny muted">(10 J.)</span></span><span class="tiny muted">›</span></div>` : ''}</div>`; })()}
  ${typeof invHtml === 'function' && c.inv ? invHtml(c) : ''}`;
  const pl = placeOf(c.id); const xi = pickXI(c).xi; const xiAvg = xi.reduce((s, x) => s + ovrAt(x.p, x.pos), 0) / xi.length;
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button>${badge(c, 'lg')}<div class="sp col"><h1 style="font-size:19px">${esc(c.name)}${G.settings.editor ? ' <button class="btn sm" id="cedit">✏️</button>' : ''}</h1><span class="small muted">${esc(lgName(c.league))}${pl ? ' · ' + ord(pl) + ' Platz' : ''}</span></div></div>
  <div class="grid2" style="margin-bottom:10px"><div class="card" style="margin:0"><div class="tiny">Ø Stammelf</div>${elfAnzeige(c, xiAvg)}</div><div class="card" style="margin:0"><div class="tiny">Saisonziel</div><b>${expectation(c)}</b></div></div>
  ${c.nt ? '' : `<div class="seg">${[['ueb', 'Verein'], ['sais', 'Saison'], ['kader', 'Kader'], ['verl', 'Verlauf'], ['erf', 'Erfolge']].map(([k, n]) => `<button class="${ct === k ? 'on' : ''}" data-ct="${k}">${n}</button>`).join('')}</div>`}
  ${ct === 'ueb' ? notKarte(c) : ''}${ct === 'ueb' ? `${kopfTeil}${imProfil(c)}` : ct === 'sais' ? imSaisonTab(c) : ct === 'verl' ? imVerlauf(c) : ct === 'erf' ? imErfolge(c) : ''}
  <div class="row" style="gap:8px;margin-bottom:10px">${!myClub() && !c.nt && G.v3 ? `<button class="btn ${zmKlar(c.id) ? 'acc' : ''}" id="czfo" style="flex:1">${zmKlar(c.id) ? '⭐ Gefolgt' : '＋ Folgen'}</button>` : ''}<button class="btn" id="ctrans" style="flex:1">💸 Transfers</button>${c.nt ? '' : '<button class="btn" id="cvgl" style="flex:1">⚖️ Vergleichen</button>'}${G.settings.editor ? '<button class="btn" id="cmove" style="flex:1">🔀 Spieler verschieben</button>' : ''}</div>
  ${ct === 'kader' ? squadList(c, c === myClub()) : ''}`;
  netzKlick(c); bindSquad(); app.querySelectorAll('[data-mr]').forEach(b => b.onclick = () => miniSheet(b.dataset.mr)); app.querySelectorAll('[data-ct]').forEach(b => b.onclick = () => { UI.cTab = b.dataset.ct; render(); }); app.querySelectorAll('[data-cv]').forEach(b => b.onclick = () => { UI.cvM = b.dataset.cv; render(); });
  if ($('#czfo')) $('#czfo').onclick = () => { const an = zmFolge(c.id); toast(an ? `Du folgst ${c.name} ⭐` : 'Nicht mehr gefolgt'); const y = window.scrollY; render(); window.scrollTo(0, y); };
  if ($('#cedit')) $('#cedit').onclick = () => go(() => { UI.edC = c.id; UI.view = viewEditClub; });
  app.querySelectorAll('[data-cst]').forEach(b => b.onclick = () => { const k = b.dataset.cst; const s = k === 'sd' ? c.sdir : c.coach; if (s && !(k === 'sd' && s.me)) staffSheet(s, k, c.id); });
  if ($('#ccoef')) $('#ccoef').onclick = () => go(() => { UI.cupSel = 'coef'; UI.coefM = 'c5'; UI.view = viewCups; });
  notBind(); if ($('#cvgl')) $('#cvgl').onclick = () => go(() => { const my = myClub(); const T = c.league && G.leagues[c.league] ? G.leagues[c.league].teams : []; UI.vgA = my && my !== c ? my.id : c.id; UI.vgB = my && my !== c ? c.id : T.find(i => i !== c.id) || c.id; UI.view = viewVergleich; });
  if ($('#ctrans')) $('#ctrans').onclick = () => go(() => { UI.trT = 'verein'; UI.trC = c.id; UI.trS = G.season; UI.view = viewTrans; });
  if ($('#cmove')) $('#cmove').onclick = () => go(() => { UI.edMC = c.id; UI.edSel = []; UI.view = viewEdMove; });
}

// ---------- Woche / Training ----------
function renderKalender() {
  const my = myClub(); if (!my) { app.innerHTML = '<div class="empty">Kein Verein</div>'; return; }
  const can = myRole() === 'trainer' || myRole() === 'both';
  const ps = my.players.map(id => G.players[id]);
  const fit = ps.reduce((s, p) => s + p.fit, 0) / ps.length, form = ps.reduce((s, p) => s + p.form, 0) / ps.length;
  const L = G.leagues[my.league]; const up = [];
  const scanUp = (lid, Lx) => { for (const r of Lx.rounds) { if (r.d + 6 < G.day) continue; for (const m of r.m) if ((m[0] === my.id || m[1] === my.id) && mDay(r, m) >= G.day && m[2] == null) up.push({ d: mDay(r, m), t: m[5], m, lid }); } };
  if (L) scanUp(my.league, L); if (G.cups) for (const k in G.cups) scanUp(k, G.cups[k]);
  up.sort((a, b) => a.d - b.d || a.t - b.t); up.splice(6);
  const today = wday(G.day);
  app.innerHTML = `<div class="top"><h1 class="sp">Trainingswoche</h1></div>
  <div class="card"><div class="att"><span>Eingespieltheit</span><div class="bar"><i style="width:${my.tac}%;background:${barCol(my.tac)}"></i></div><b>${Math.round(my.tac)}</b></div>
  <div class="att"><span>Ø Fitness</span><div class="bar"><i style="width:${fit}%;background:${barCol(fit)}"></i></div><b>${Math.round(fit)}</b></div>
  <div class="att"><span>Ø Form</span><div class="bar"><i style="width:${form}%;background:${barCol(form)}"></i></div><b>${Math.round(form)}</b></div></div>
  <h2>Wochenplan</h2><div class="card">${WDL.map((d, i) => `<div class="day"><span class="sp">${i === today ? '<b>' + d + '</b> <span class="pill acc">heute</span>' : d}</span>${G.plan[i] === 'Spiel' ? '<span class="pill">⚽ Spieltag</span>' : can ? `<select data-d="${i}">${UNITS.map(u => `<option ${u === G.plan[i] ? 'selected' : ''}>${u}</option>`).join('')}</select>` : `<span class="pill">${G.plan[i]}</span>`}</div>`).join('')}
  <div class="tiny" style="margin-top:10px">${can ? 'Taktik und Spielform steigern die Eingespieltheit, Regeneration und freie Tage füllen die Fitness auf, Fitness stärkt langfristig die Ausdauer. Spiele unter der Woche ersetzen die Einheit an diesem Tag.' : 'Den Trainingsplan legt dein Trainer fest.'}</div></div>
  <h2>Nächste Spiele</h2><div class="card list">${up.length ? up.map(({ d, m, lid }) => { const home = m[0] === my.id; const o = club(home ? m[1] : m[0]); return `<div class="it"><span class="tiny" style="width:96px">${fmtDate(d)} ${timeTxt(up.find(u => u.d === d && u.m === m).t)}</span>${badge(o, 'sm')}<span class="sp small">${home ? 'vs.' : '@'} ${esc(o ? o.name : '')}${isCupL(lid) ? `<br><span class="tiny">${CUPS[lid].ic} ${esc(CUPS[lid].short)}</span>` : ''}</span><span class="pill">${home ? 'H' : 'A'}</span></div>`; }).join('') : '<div class="empty">Keine Spiele angesetzt</div>'}</div>`;
  app.querySelectorAll('[data-d]').forEach(s => s.onchange = () => { G.plan[+s.dataset.d] = s.value; save(); render(); });
}

// ---------- Mehr ----------
function renderMehr() {
  const my = myClub(); const S = G.settings;
  const wages = my ? my.players.reduce((s, id) => s + G.players[id].wage, 0) : 0;
  const hist = G.history.slice(0, 20);
  const myPlace = h => { if (!my) return ''; for (const lid in h.leagues) { const i = h.leagues[lid].t.findIndex(r => r[0] === my.name); if (i >= 0) return `${ord(i + 1)} ${LEAGUES.find(l => l.id === lid).short}`; } return ''; };
  app.innerHTML = `<div class="top"><h1>Menü</h1></div>
  ${typeof menuHtml === 'function' ? menuHtml() : ''}
  ${my ? `<h2>Verein</h2><div class="card"><div class="grid2"><div><div class="tiny">Kontostand</div><b>${money(my.money)}</b></div><div><div class="tiny">Gehälter pro Jahr</div><b>${money(wages)}</b></div></div><button class="btn" id="fin" style="margin-top:10px">💶 Finanzen ansehen</button></div>` : ''}
  <h2>Du</h2><div class="card"><div class="row"><div class="sp col"><b>${esc(G.manager.name)}</b><span class="tiny">${ROLES[myRole()].name} · ${G.manager.years + 1}. Dienstjahr · seit ${G.manager.start}</span></div></div></div>
  <h2>Einstellungen</h2><div class="card">
  <div class="day"><div class="sp col"><span>Rauswurf abschalten</span><span class="tiny">Du kannst nicht entlassen werden</span></div><button class="sw ${S.noFire ? 'on' : ''}" data-sw="noFire"><i></i></button></div>
  <div class="day"><div class="sp col"><span>Ingame-Editor</span><span class="tiny">Zeigt versteckte Werte und erlaubt das Bearbeiten von Spielern, Vereinen und dir selbst</span></div><button class="sw ${S.editor ? 'on' : ''}" data-sw="editor"><i></i></button></div>
  <div class="day"><div class="sp col"><span>Wiederholung: Tore</span><span class="tiny">Zeitlupe nach jedem Tor in der 2D-Ansicht (antippen überspringt)</span></div><button class="sw ${S.rpGoal !== false ? 'on' : ''}" data-sw="rpGoal"><i></i></button></div>
  <div class="day"><div class="sp col"><span>Wiederholung: Großchancen</span><span class="tiny">Paraden, Pfostentreffer, große Möglichkeiten</span></div><button class="sw ${S.rpChance !== false ? 'on' : ''}" data-sw="rpChance"><i></i></button></div>
  <div class="day"><div class="sp col"><span>Wiederholung: Strittige Szenen</span><span class="tiny">Elfmeter, Platzverweise</span></div><button class="sw ${S.rpDisp !== false ? 'on' : ''}" data-sw="rpDisp"><i></i></button></div>
  <div class="day"><div class="sp col"><span>Entwickler-Werkzeuge</span><span class="tiny">Denkblasen in der 2D-Ansicht und Szenen-Labor (solange die Engine entwickelt wird)</span></div><button class="sw ${S.dev ? 'on' : ''}" data-sw="dev"><i></i></button></div>
  ${S.dev && typeof viewLab === 'function' && my ? `<button class="btn" id="labb" style="width:100%;margin:8px 0">🧪 Szenen-Labor öffnen</button>` : ''}
  <div class="day"><div class="sp col"><span>Regionalliga-Reform</span><span class="tiny">${G.kompass ? 'Seit 2028/29 aktiv: vier Staffeln nach dem Kompassmodell, alle Meister steigen auf.' : 'Kompassmodell: 2027/28 ist Qualifikationssaison, ab 2028/29 vier Staffeln à 20 Teams.'}</span></div>${G.kompass ? '<span class="pill acc">aktiv</span>' : `<button class="sw ${S.kompass !== false ? 'on' : ''}" data-sw="kompass"><i></i></button>`}</div>
  <div class="day"><div class="sp col"><span>Spielbericht: andere Plätze</span><span class="tiny">Was der Bericht nach deinem Spiel zeigt</span></div><select id="conf">${[['tore', 'Mit Torschützen'], ['ergebnisse', 'Nur Ergebnisse'], ['aus', 'Aus']].map(([k, n]) => `<option value="${k}" ${S.conf === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
  ${typeof editorMehrHtml === 'function' ? editorMehrHtml() : ''}
  <div class="card"><div class="day" style="border:0"><div class="sp col"><span>Speicher</span><span class="tiny" id="memv">Historie ist auf 30 Saisons begrenzt, die Spielerzahl wird konstant gehalten.</span></div><button class="btn sm" id="memb">Prüfen</button></div></div>
  <h2>Konferenz und Livespiel</h2><div class="card">
  <div class="day"><div class="sp col"><span>Meldungen</span><span class="tiny">Was von anderen Plätzen gemeldet wird</span></div><select id="clvl">${CONF_LEVELS.map(([v, n]) => `<option value="${v}" ${CS().confLevel === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
  <div class="day"><div class="sp col"><span>Einblendung</span><span class="tiny">Jede Meldung kurz einblenden oder sammeln</span></div><select id="cmode"><option value="einzeln" ${CS().confMode === 'einzeln' ? 'selected' : ''}>Einzeln einblenden</option><option value="gesammelt" ${CS().confMode === 'gesammelt' ? 'selected' : ''}>Gesammelt (nur Tore einblenden)</option></select></div>
  <div class="day"><div class="sp col"><span>Fremde Spiele in voller Qualität</span><span class="tiny">Das Spiel, das du gerade anschaust, wird so genau gerechnet wie dein eigenes. Ausschalten spart Akku.</span></div><button class="sw ${G.settings.fremd !== false ? 'on' : ''}" id="cfremd"><i></i></button></div><div class="day"><div class="sp col"><span>Spiele starten in</span></div><select id="cview0">${[['ticker', 'Ticker'], ['2d', '2D'], ['3d', '3D (Einlaufen inklusive)']].map(([v, n]) => `<option value="${v}" ${(CS().view0 || 'ticker') === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
  <div class="day"><div class="sp col"><span>3D-Grafikqualität</span><span class="tiny muted">Ruckelt es, eine Stufe tiefer wählen</span></div><select id="ckq">${[['', 'Automatisch (erkennt die Grafikkarte)'], ['min', 'Minimal (ohne Grafikkarte, alte Laptops)'], ['low', 'Sehr niedrig (schwache Handys)'], ['phone', 'Niedrig (Handy, Büro-Laptop)'], ['mid', 'Mittel (Gaming-PC, z. B. RTX 3060)'], ['high', 'Hoch (RTX 4070 und besser)'], ['ultra', 'Ultra (RTX 4080/4090)'], ['extrem', 'Extrem (künftige Grafikkarten)']].map(([v, n]) => `<option value="${v}" ${(CS().kinoQ || '') === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
  <div class="day"><div class="sp col"><span>3D-Ansicht</span></div><select id="ckino">${[['auto', 'TV-Übertragung (Standard)'], ['off', 'Alte leichte 3D-Ansicht']].map(([v, n]) => `<option value="${v}" ${(CS().kino3d || 'auto') === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
  <div class="day"><div class="sp col"><span>Standard-Tempo</span></div><select id="cspd">${SPEEDS.map(([n, v]) => `<option value="${v}" ${CS().speed === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
  <div style="padding:9px 2px 2px"><span>Ligen am Spieltag</span><div class="tiny">Zusätzlich zu deiner eigenen Liga. Diese Spiele siehst du in der Spieltagsübersicht und in der Konferenz.</div><div class="chips" style="flex-wrap:wrap;margin-top:8px">${LEAGUES.filter(l => G.leagues[l.id]).map(l => `<button class="chip ${CS().confL.includes(l.id) || (myClub() && myClub().league === l.id) ? 'on' : ''}" data-cl="${l.id}">${esc(l.short)}</button>`).join('')}</div></div></div>
  <h2>Ergebnisse nach dem Simulieren</h2>${erSetHtml()}
  <h2>Rechentiefe der anderen Spiele</h2><div class="card"><div class="tiny" style="margin-bottom:6px">Dein eigenes Spiel läuft immer voll. „Schnell“ rechnet in Millisekunden, „Mittel“ spielt jeden Angriff durch, „Voll“ simuliert alle 22 Spieler und dauert mehrere Sekunden pro Partie (nur für schnelle PCs). Im Schnitt fallen überall gleich viele Tore. Gilt nur auf diesem Gerät.</div>
  ${LEAGUES.filter(l => G.leagues[l.id]).map(l => [l.id, l.name]).concat(G.cups ? ['DFB', 'UCL', 'UEL', 'UECL'].filter(k => G.cups[k]).map(k => [k, CUPS[k].n]) : []).map(([k, n]) => `<div class="day"><span class="sp">${esc(n)}</span><select data-rt="${k}">${[['', 'Automatisch'], ['s', 'Schnell'], ['m', 'Mittel'], ['v', 'Voll']].map(([v, t]) => `<option value="${v}" ${(tiefeVon(k) || '') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>`).join('')}</div>
  <h2>Historie</h2><div class="card list">${hist.length ? hist.map(h => `<div class="it"><b style="width:56px">${String(h.s).slice(2)}/${String(h.s + 1).slice(2)}</b><div class="sp col"><span class="small">Meister: ${esc(h.leagues.BL1.t[0][0])}</span>${h.leagues.BL1.top && h.leagues.BL1.top[0] ? `<span class="tiny">Torschützenkönig: ${esc(h.leagues.BL1.top[0][0])} (${h.leagues.BL1.top[0][2]})</span>` : ''}</div><span class="pill">${myPlace(h)}</span></div>`).join('') : '<div class="empty">Die erste Saison läuft noch</div>'}</div>
  <h2>Spielstand</h2><div class="card"><div class="grid2"><button class="btn" id="sv">💾 Speichern</button><button class="btn" id="menu">🏠 Hauptmenü</button></div></div>
  <div class="tiny" style="text-align:center;margin-top:16px">Kabinenpredigt ${VERSION}</div>`;
  app.querySelectorAll('[data-sw]').forEach(b => b.onclick = () => { const k = b.dataset.sw; S[k] = ['kompass', 'rpGoal', 'rpChance', 'rpDisp'].includes(k) ? S[k] === false : !S[k]; save(); render(); });
  if (typeof bindEditorMehr === 'function') bindEditorMehr();
  if (typeof bindMenu === 'function') bindMenu();
  app.querySelectorAll('[data-rt]').forEach(s => s.onchange = () => tiefeSetz(s.dataset.rt, s.value));
  erSetBind(false); if ($('#labb')) $('#labb').onclick = () => go(() => { UI.view = viewLab; });
  if ($('#memb')) $('#memb').onclick = () => { const n = JSON.stringify(G).length; $('#memv').textContent = `Spielstand: ${(n / 1048576).toFixed(1).replace('.', ',')} MB · ${Object.keys(G.players).length.toLocaleString('de-DE')} Spieler · ${Object.keys(G.clubs).length} Vereine`; };
  $('#conf').onchange = e => { S.conf = e.target.value; save(); };
  $('#clvl').onchange = e => { G.settings.confLevel = +e.target.value; save(); };
  $('#cmode').onchange = e => { G.settings.confMode = e.target.value; save(); };
  $('#cspd').onchange = e => { G.settings.speed = +e.target.value; save(); };
  $('#cfremd').onclick = e => { G.settings.fremd = G.settings.fremd === false; e.currentTarget.classList.toggle('on', G.settings.fremd); save(); }; $('#cview0').onchange = e => { G.settings.view0 = e.target.value; save(); };
  if ($('#ckino')) $('#ckino').onchange = e => { G.settings.kino3d = e.target.value; save(); };
  if ($('#ckq')) $('#ckq').onchange = e => { G.settings.kinoQ = e.target.value; save(); toast('Gilt ab dem nächsten Öffnen der 3D-Ansicht'); };
  app.querySelectorAll('[data-cl]').forEach(b => b.onclick = () => { const l = b.dataset.cl; if (myClub() && myClub().league === l) return; const a = CS().confL; const i = a.indexOf(l); if (i >= 0) a.splice(i, 1); else a.push(l); save(); render(); });
  if ($('#fin')) $('#fin').onclick = () => go(() => { UI.view = viewFinanzen; });
  $('#sv').onclick = async () => { await save(true); toast('Gespeichert ✅'); };
  $('#menu').onclick = async () => { await save(true); renderMenu(); };
}

// ---------- Start ----------
window.addEventListener('error', e => { try { toast('Fehler: ' + e.message); } catch (x) { } });
renderMenu();
