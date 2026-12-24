'use strict';
/* ===== Eigener Zahlenblock für Beträge (statt Handytastatur) – Haupt-App und Markthilfe =====
   Jedes <input class="num"> bekommt beim Antippen unten den Zahlenblock. Die Handytastatur bleibt zu
   (readonly + inputmode="none"). Getippt wird wie gewohnt: „55“ = 55 €, Cent mit Komma. */
const NUM = 'class="num" inputmode="none" readonly';
function npApply(cur, key, fresh, int) {
  cur = String(cur ?? '');
  if (key === 'clr') return '';
  if (key === 'del') return fresh ? '' : cur.slice(0, -1);
  if (fresh) cur = '';
  if (key === ',') { if (int || cur.includes(',')) return cur; return (cur || '0') + ','; }
  const [a, b] = cur.split(',');
  if (b !== undefined && b.length >= 2) return cur;          // höchstens zwei Nachkommastellen
  if (b === undefined && a.replace(/^0+/, '').length >= 6) return cur;
  if (cur === '0') return key;
  return cur + key;
}
function npPad(attr = 'data-key') {
  return `<div class="npad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'del'].map(k => `<button type="button" class="k${k === 'del' ? ' kdel' : ''}" ${attr}="${k}" aria-label="${k === 'del' ? 'Löschen (lange drücken: alles löschen)' : k === ',' ? 'Komma' : k}">${k === 'del' ? '⌫' : k}</button>`).join('')}</div>`;
}
/* Tasten verbinden: kurzer Tipp = Taste, ⌫ lange gedrückt = alles löschen. Die Tasten nehmen dem Feld nicht den Fokus. */
function npBind(root, attr, onKey) {
  root.querySelectorAll(`[${attr}]`).forEach(b => {
    let t = null, long = false, armed = false; // armed: nur wenn der Finger auch AUF dieser Taste angefangen hat
    b.addEventListener('pointerdown', e => { e.preventDefault(); armed = true; long = false; if (b.getAttribute(attr) === 'del') t = setTimeout(() => { long = true; onKey('clr'); if (navigator.vibrate) navigator.vibrate(30); }, 550); });
    const up = e => { e.preventDefault(); clearTimeout(t); if (armed && !long) onKey(b.getAttribute(attr)); armed = false; long = true; };
    b.addEventListener('pointerup', up);
    b.addEventListener('pointerleave', () => { clearTimeout(t); armed = false; });
    b.addEventListener('pointercancel', () => { clearTimeout(t); armed = false; });
    b.addEventListener('click', e => e.preventDefault());
  });
}

/* ---------- Angedockter Zahlenblock für alle Betragsfelder ---------- */
const NP = { el: null, active: null };
function npEnsure() {
  if (NP.el) return NP.el;
  const el = document.createElement('div'); el.id = 'numpad'; el.hidden = true;
  el.innerHTML = `<div class="nphead"><span id="nplab"></span><button type="button" id="npok">Fertig</button></div>${npPad('data-key')}`;
  document.body.appendChild(el); NP.el = el;
  el.addEventListener('pointerdown', e => e.preventDefault());
  npBind(el, 'data-key', k => {
    const a = NP.active; if (!a || !a.isConnected) { npHide(); return; }
    a.value = npApply(a.value, k, a.dataset.fresh === '1', a.dataset.int === '1'); delete a.dataset.fresh;
    a.dispatchEvent(new Event('input', { bubbles: true }));
  });
  const ok = el.querySelector('#npok');
  let okArmed = false;
  ok.addEventListener('pointerdown', () => { okArmed = true; });
  ok.addEventListener('pointerup', e => { e.preventDefault(); if (okArmed) npDone(true); okArmed = false; });
  return el;
}
function npShow(inp) {
  const el = npEnsure(); NP.active = inp; inp.dataset.fresh = inp.value ? '1' : '';
  const lab = inp.closest('.fld')?.querySelector(':scope > span')?.textContent || inp.getAttribute('aria-label') || inp.placeholder || 'Betrag';
  el.querySelector('#nplab').textContent = lab;
  el.hidden = false; document.body.classList.add('np-open'); document.body.style.setProperty('--nph', el.offsetHeight + 'px'); document.querySelectorAll('input.num.npon').forEach(x => x.classList.remove('npon')); inp.classList.add('npon');
  setTimeout(() => { if (NP.active === inp && inp.isConnected) { const r = inp.getBoundingClientRect(); const top = window.innerHeight - el.offsetHeight; if (r.bottom > top - 10 || r.top < 60) inp.scrollIntoView({ block: 'center' }); } }, 60);
}
function npHide() { if (NP.el) NP.el.hidden = true; document.body.classList.remove('np-open'); NP.active?.classList.remove('npon'); NP.active = null; }
function npDone(enter) {
  const a = NP.active; npHide(); if (!a || !a.isConnected) return;
  if (enter) a.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  if (a.isConnected) { a.dispatchEvent(new Event('change', { bubbles: true })); a.blur(); }
}
document.addEventListener('focusin', e => { const t = e.target; if (t.matches && t.matches('input.num')) npShow(t); });
// Tippt man woanders hin, ist die Eingabe fertig (ohne Enter)
// Erst NACH dem Tipp schließen, sonst verrutscht der angetippte Knopf, wenn der Block verschwindet
document.addEventListener('pointerdown', e => {
  NP.pending = false; if (!NP.active) return; const t = e.target;
  if (t.closest('#numpad') || t === NP.active) return;
  if (t.matches && t.matches('input.num')) return; // Wechsel zum nächsten Betragsfeld
  NP.pending = true;
}, true);
// Auf dem Handy kommt der „click“ erst einen Moment NACH dem Loslassen. Deshalb schließen wir erst, wenn der Klick
// ausgewertet ist (oder spätestens nach 450 ms, falls kein Klick kommt, z. B. beim Wischen).
let npCloseT = null;
const npCloseNow = () => { clearTimeout(npCloseT); npCloseT = null; if (NP.active) npDone(false); };
document.addEventListener('pointerup', () => { if (NP.pending) { NP.pending = false; clearTimeout(npCloseT); npCloseT = setTimeout(npCloseNow, 450); } }, true);
document.addEventListener('click', () => { if (npCloseT) setTimeout(npCloseNow, 0); }); // nach allen Klick-Handlern
setInterval(() => { if (NP.active && !NP.active.isConnected) npHide(); }, 500);
