// Krachkladde – Hilfsfunktionen: DOM, Speicher, Dialoge, Sprüche
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const deb = (f, ms = 400) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };
const fmtDate = ts => { const d = new Date(ts); return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' }) + ' ' + d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); };

// ---------- Speicher (localStorage, Schlüssel mit kk-) ----------
let fullWarned = false;
const LS = {
  get(k, d) { try { const v = localStorage.getItem('kk-' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) {
    try { localStorage.setItem('kk-' + k, JSON.stringify(v)); return true; }
    catch (e) { if (!fullWarned) { fullWarned = true; toast('⚠️ Speicher voll! Bitte unter ⚙ eine Sicherung machen und alte Memos löschen.', 6000); } return false; }
  }
};

// ---------- IndexedDB für Aufnahmen ----------
const IDB = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open('krachkladde', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('blobs'); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction('blobs', mode); const s = t.objectStore('blobs'); const q = fn(s); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }); };
  return {
    put: (k, v) => tx('readwrite', s => s.put(v, k)),
    get: k => tx('readonly', s => s.get(k)),
    del: k => tx('readwrite', s => s.delete(k)),
    keys: () => tx('readonly', s => s.getAllKeys())
  };
})();

// ---------- Toast ----------
let toastT;
function toast(msg, ms = 2200) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }

// ---------- Bottom-Sheet ----------
const sheets = [];
function sheet(html, mount) {
  const bg = document.createElement('div'); bg.className = 'sheetbg';
  const s = document.createElement('div'); s.className = 'sheet'; s.innerHTML = html; bg.appendChild(s);
  document.body.appendChild(bg);
  const api = { el: s, closed: false, onclose: null, close() { if (api.closed) return; api.closed = true; bg.remove(); sheets.splice(sheets.indexOf(api), 1); api.onclose && api.onclose(); } };
  sheets.push(api);
  bg.addEventListener('click', e => { if (e.target === bg) api.close(); });
  $$('[data-close]', s).forEach(b => b.addEventListener('click', () => api.close()));
  mount && mount(s, api);
  return api;
}
function ask(title, text, okLabel = 'Ja', cancelLabel = 'Abbrechen') {
  return new Promise(res => {
    const sh = sheet(`<h2>${esc(title)}</h2><p>${text}</p><div class="row"><button class="sp" data-x="0">${esc(cancelLabel)}</button><button class="pri sp" data-x="1">${esc(okLabel)}</button></div>`, (el, api) => {
      $$('[data-x]', el).forEach(b => b.addEventListener('click', () => { api.onclose = null; api.close(); res(b.dataset.x === '1'); }));
    });
    sh.onclose = () => res(false);
  });
}
function prompt2(title, label, value = '', ph = '') {
  return new Promise(res => {
    const sh = sheet(`<h2>${esc(title)}</h2><label class="l">${esc(label)}</label><input id="p2" value="${esc(value)}" placeholder="${esc(ph)}"><div class="row" style="margin-top:12px"><button class="sp" data-close>Abbrechen</button><button class="pri sp" id="p2ok">OK</button></div>`, (el, api) => {
      const i = $('#p2', el); setTimeout(() => i.focus(), 50);
      const ok = () => { api.onclose = null; api.close(); res(i.value.trim()); };
      $('#p2ok', el).addEventListener('click', ok); i.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
    });
    sh.onclose = () => res(null);
  });
}

// ---------- Teilen / Speichern ----------
async function shareOrSave(blob, name, text) {
  const file = new File([blob], name, { type: blob.type });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name, text: text || '' }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  toast('Gespeichert: ' + name);
}
async function shareText(text, title) {
  try { if (navigator.share) { await navigator.share({ text, title }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  copyText(text);
}
function copyText(t) { try { navigator.clipboard.writeText(t).then(() => toast('Kopiert'), () => toast('Kopieren ging nicht')); } catch (e) { toast('Kopieren ging nicht'); } }

// ---------- Humor (sparsam) ----------
const LADE = ['Gitarre wird gestimmt … dauert länger als der Song.', 'Verstärker glüht vor …', 'Drummer sucht noch seine Sticks …', 'Kabelsalat wird entwirrt …', 'Proberaum wird gelüftet …', 'Bassist wird geweckt …', 'Plektrum fällt ins Schallloch … Moment …', 'Sänger trinkt noch Ingwertee …', 'Setlist wird mit Gaffa an den Boden geklebt …'];
const LEER = {
  songs: ['Noch kein Song. Die Bühne gehört dir.', 'Hier ist es leiser als in einer Bibliothek. Ändern wir das.'],
  ideen: ['Der Zettelkasten ist leer. Ideen kommen meistens unter der Dusche.', 'Noch keine Ideen. Kein Stress, die besten kommen um 3 Uhr nachts.'],
  memos: ['Noch keine Aufnahmen. Summen ist keine Schande.']
};
const lade = () => pick(LADE);
const leer = k => pick(LEER[k] || ['Hier ist noch nichts.']);
function loading(el, msg) { el.innerHTML = `<div class="load"><span class="spin"></span>${esc(msg || lade())}</div>`; }
