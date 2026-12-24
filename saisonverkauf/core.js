'use strict';
/* ===== Markt- & Saisonverkauf · Kern: Daten, Rechnen, Hilfsfunktionen ===== */
const VERSION = '1.7.4';
let PRACTICE = false; try { PRACTICE = !window.MARKTHILFE && localStorage.getItem('msv-modus') === 'uebung'; } catch (e) { }
const KEY = window.APP_KEY || (PRACTICE ? 'msv-uebung-v1' : 'msv-daten-v1'); // Übungsmodus hat einen eigenen Speicher
const HELPER = !!window.MARKTHILFE; // true in der App „Markthilfe“
const ACT = {}, INP = {};
const framed = window.self !== window.top;
const $ = s => document.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const DEFAULT_FAQ = [
  ['Sind die Weiden gefärbt?', 'Nein, hier ist nichts gefärbt. Alle Farbtöne sind natürlich.'],
  ['Wie lange halten die Sachen draußen?', 'Das hängt stark vom Standort und vom Wetter ab. Am meisten setzt der Weide der ständige Wechsel zwischen nass und trocken zu, also Regen und danach pralle Sonne. Ein Platz in voller Sonne und ein Jahr mit wechselhaftem Wetter lassen sie am schnellsten altern und verrotten. Am längsten hält sie an einem halbwegs geschützten Platz, an dem es selten zwischen heiß und nass wechselt. Ein Sichtschutz hält deshalb meist 5 bis 10 Jahre. Andere Stücke, die frei im Wetter stehen, halten eher kürzer.'],
  ['Wann finden Kurse statt, wie lange dauern sie und was kosten sie?', 'Die meisten Kurse finden samstags statt, übers Jahr verteilt, ab und zu auch abends unter der Woche. Es gibt dreistündige Workshops und Ganztageskurse, sie dauern also etwa 3 bis 9 Stunden. Die Preise liegen zwischen 35 und 100 €, das Material ist inklusive.'],
  ['Wo finde ich das Kursprogramm?', 'Online unter flechtschlag.de. Wer möchte, kann seine E-Mail-Adresse hinterlassen und bekommt das Kursprogramm dann per Mail.'],
];
const DEFAULT_EXP = ['Miete', 'Werbekosten Anzeige', 'Werbekosten Karten', 'Werbekosten Plakate', 'Fahrtkosten', 'Dekoration'];

/* ---------- Geld ---------- */
function eur(c, plain) {
  if (c === null || c === undefined || isNaN(c)) return '–';
  const neg = c < 0; let [i, d] = (Math.abs(c) / 100).toFixed(2).split('.');
  i = i.replace(/\B(?=(\d{3})+$)/g, '.');
  return (neg ? '−' : '') + i + ',' + d + (plain ? '' : ' €');
}
function parseEur(s) {
  s = String(s ?? '').trim().replace(/[€\s]/g, ''); if (!s) return null;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  const n = Number(s); if (!isFinite(n)) return null;
  return Math.round(n * 100);
}
const eurIn = c => (c === null || c === undefined) ? '' : (c / 100).toFixed(2).replace('.', ',');

/* ---------- Datum ---------- */
const pad = n => String(n).padStart(2, '0');
function dayStr(d = new Date()) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function nowTs(d = new Date()) { return `${dayStr(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; }
function toDate(day) { const [y, m, d] = day.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); }
function addDays(day, n) { const d = toDate(day); d.setDate(d.getDate() + n); return dayStr(d); }
function daysBetween(a, b) { return Math.round((toDate(b) - toDate(a)) / 864e5); }
function dShort(day) { const d = toDate(day); return `${WD[d.getDay()]}, ${pad(d.getDate())}.${pad(d.getMonth() + 1)}.`; }
function dFull(day) { const d = toDate(day); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`; }
function dLong(day) { return WD[toDate(day).getDay()] + ', ' + dFull(day); }
function range(a, b) { if (!a) return ''; if (!b || a === b) return dFull(a); return dFull(a) + '–' + dFull(b); }
const tTime = ts => ts.slice(11, 16);

/* ---------- Zustand ---------- */
function blank() {
  return {
    v: 1, products: SEED_PRODUCTS(),
    settings: { karte: false, paypal: false, marketNames: [], lastBackup: null, faq: DEFAULT_FAQ.map(([q, a]) => ({ id: uid(), q, a })), links: [{ id: uid(), name: 'Kursprogramm und Webseite', url: 'flechtschlag.de' }] },
    notes: [],
    advents: [], markets: [], moves: [], sales: [],
    ui: { tab: 'markt', sub: { markt: 'kasse', advent: 'kasse' }, cart: {}, all: {}, closing: null },
  };
}
function load() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.v) return migrate(d); } catch (e) { }
  return blank();
}
function migrate(d) {
  const b = blank();
  for (const k in b) if (d[k] === undefined) d[k] = b[k];
  d.ui = Object.assign(b.ui, d.ui || {}); d.ui.sub = Object.assign(b.ui.sub, d.ui.sub || {});
  d.settings = Object.assign(b.settings, d.settings || {});
  return d;
}
let S = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { toast('Speichern hat nicht geklappt. Ist der Speicher voll?'); }
}

/* ---------- Produkte ---------- */
const P = id => S.products.find(p => p.id === id);
const byName = (a, b) => a.name.localeCompare(b.name, 'de', { sensitivity: 'base' });
const sortDe = (a, b) => a.localeCompare(b, 'de', { sensitivity: 'base' });
const activeProducts = () => S.products.filter(p => !p.archived).sort(byName);
function keysOf(p) { return p.variants.length ? p.variants.map(v => p.id + ':' + v.id) : [p.id + ':']; }
function splitKey(k) { const i = k.indexOf(':'); return [k.slice(0, i), k.slice(i + 1)]; }
function keyLabel(k) {
  const [pid, vid] = splitKey(k); const p = P(pid); if (!p) return '(gelöschtes Produkt)';
  if (!vid) return p.name + (p.variants.length ? ' (ohne Ausführung)' : '');
  const v = p.variants.find(x => x.id === vid); return p.name + ' ' + (v ? v.name : '(alte Ausführung)');
}
function unitOf(p, vid) { if (vid) { const v = p.variants.find(x => x.id === vid); return v ? v.price : null; } return p.price; }
function priceText(p) {
  if (p.variants.length) { const ps = p.variants.map(v => v.price).filter(x => x !== null); if (!ps.length) return 'Preis offen'; const mn = Math.min(...ps), mx = Math.max(...ps); return mn === mx ? eur(mn) : 'ab ' + eur(mn); }
  if (p.price === null) return 'Preis eingeben';
  let t = eur(p.price); if (p.tiers.length) t += ' · ' + p.tiers.map(x => x.qty + ' für ' + eur(x.price)).join(' · ');
  return t;
}
// Mengenpreis: so viele Pakete wie möglich, Rest zum Stückpreis
function tierPrice(q, unit, tiers) {
  let rem = q, tot = 0;
  for (const t of [...(tiers || [])].sort((a, b) => b.qty - a.qty)) { if (t.qty < 2) continue; const n = Math.floor(rem / t.qty); tot += n * t.price; rem -= n * t.qty; }
  return tot + rem * unit;
}
function lineAmount(l) { return tierPrice(l.qty, l.unit, l.t) + (l.addP || 0) * l.qty; }

/* ---------- Kontexte: 'a:<id>' Adventsverkauf, 'm:<id>' Markt ---------- */
const openAdvent = () => S.advents.find(a => a.status === 'open');
const openMarket = () => S.markets.find(m => m.status === 'open');
function ctxObj(ctx) { const [t, id] = ctx.split(':'); return t === 'a' ? S.advents.find(a => a.id === id) : S.markets.find(m => m.id === id); }
function ctxName(ctx) { const o = ctxObj(ctx); if (!o) return '?'; return ctx[0] === 'a' ? o.title : 'Markt „' + o.name + '“'; }
const salesOf = ctx => S.sales.filter(s => s.ctx === ctx);
function curWeek(a) {
  let w = a.weeks.find(x => !x.closed);
  if (!w) { const last = a.weeks[a.weeks.length - 1]; w = { n: last ? last.n + 1 : 1, from: last ? addDays(last.to, 1) : a.start, to: null, closed: false }; a.weeks.push(w); save(); }
  return w;
}

/* ---------- Bestand ---------- */
function levels(sid) {
  const m = new Map(); const add = (k, q) => m.set(k, (m.get(k) || 0) + q);
  for (const mv of S.moves) { const k = mv.pid + ':' + (mv.vid || ''); if (mv.stock === sid) add(k, mv.qty); if (mv.from === sid) add(k, -mv.qty); }
  for (const s of S.sales) { if (s.ctx !== sid) continue; for (const l of s.lines) if (l.pid) add(l.pid + ':' + (l.vid || ''), -l.qty); }
  return m;
}
function touchedKeys(sid) {
  const set = new Set();
  for (const mv of S.moves) if (mv.stock === sid || mv.from === sid) set.add(mv.pid + ':' + (mv.vid || ''));
  for (const s of S.sales) if (s.ctx === sid) for (const l of s.lines) if (l.pid) set.add(l.pid + ':' + (l.vid || ''));
  return set;
}
const REASONS = {
  start: 'Anfangsbestand', made: 'Hergestellt', sold: 'Anderweitig verkauft', fix: 'Korrektur', other: 'Sonstiges',
  pack: 'Für Markt eingepackt', back: 'Vom Markt zurück', add: 'Eingepackt', carry: 'Vom letzten Markt übernommen',
};
function moveLabel(mv, sid) {
  if (mv.reason === 'pack') return mv.stock === sid ? 'Aus dem Adventsbestand eingepackt' : 'Mitgenommen zu ' + ctxName(mv.stock);
  if (mv.reason === 'back') return mv.stock === sid ? 'Zurück von ' + ctxName(mv.from) : 'Zurück in den Adventsbestand';
  return REASONS[mv.reason] || mv.reason;
}
function moveSign(mv, sid) { return mv.stock === sid ? mv.qty : -mv.qty; }

/* ---------- Auswertung ---------- */
function stats(sales) {
  const r = { days: new Map(), items: new Map(), list: 0, disc: 0, tip: 0, total: 0, gross: 0, pay: { bar: 0, karte: 0, paypal: 0 }, count: 0 };
  for (const s of sales) {
    const day = s.ts.slice(0, 10);
    if (!r.days.has(day)) r.days.set(day, { items: new Map(), list: 0, disc: 0, tip: 0, total: 0, gross: 0 });
    const D = r.days.get(day);
    for (const l of s.lines) {
      for (const M of [D.items, r.items]) {
        const it = M.get(l.name) || { qty: 0, amount: 0, unit: l.unit, uniform: true };
        it.qty += l.qty; it.amount += l.amount; if (it.unit !== l.unit) it.uniform = false;
        M.set(l.name, it);
      }
    }
    const disc = s.list - s.total;
    D.list += s.list; D.disc += disc; D.tip += s.tip; D.total += s.total; D.gross += s.total + s.tip;
    r.list += s.list; r.disc += disc; r.tip += s.tip; r.total += s.total; r.gross += s.total + s.tip;
    r.pay[s.pay || 'bar'] += s.total + s.tip; r.count++;
  }
  for (const M of [r.items, ...[...r.days.values()].map(d => d.items)])
    for (const it of M.values()) if (it.uniform && it.amount !== it.qty * it.unit) it.uniform = false;
  r.days = new Map([...r.days.entries()].sort((a, b) => a[0] < b[0] ? -1 : 1));
  return r;
}
const sortedItems = M => [...M.entries()].sort((a, b) => sortDe(a[0], b[0]));
function cashFloatOf(ctx) { const o = ctxObj(ctx); return o ? (o.float || 0) : 0; }
function cashNow(ctx) { return cashFloatOf(ctx) + salesOf(ctx).filter(s => (s.pay || 'bar') === 'bar').reduce((t, s) => t + s.total + s.tip, 0); }
const payMethods = () => ['bar', ...(S.settings.karte ? ['karte'] : []), ...(S.settings.paypal ? ['paypal'] : [])];
const PAYNAME = { bar: 'Bar', karte: 'Karte', paypal: 'PayPal' };
function anyNonCash(sales) { return sales.some(s => s.pay && s.pay !== 'bar'); }

/* ---------- Oberfläche: Toast, Blätter ---------- */
let toastTimer;
function toast(msg, label, fn, ms = 3800) {
  const box = $('#toastbox'); clearTimeout(toastTimer);
  box.innerHTML = `<div class="toast"><span>${esc(msg)}</span>${label ? `<button>${esc(label)}</button>` : ''}</div>`;
  if (label) box.querySelector('button').onclick = () => { box.innerHTML = ''; fn(); };
  toastTimer = setTimeout(() => box.innerHTML = '', ms);
}
const sheets = []; // Stapel von Bau-Funktionen
let ignorePop = 0; // ein Eintrag im Verlauf, solange irgendein Blatt offen ist (Zurück-Taste schließt das oberste)
function openSheet(build, opts = {}) {
  if (!sheets.length && !ignorePop) history.pushState({ sheet: 1 }, '');
  sheets.push({ build, opts }); drawSheet();
}
function drawSheet() {
  const el = $('#sheet'); const top = sheets[sheets.length - 1];
  if (!top) { el.hidden = true; el.innerHTML = ''; el.dataset.depth = ''; document.body.classList.remove('noscroll'); return; }
  const prevScroll = el.querySelector('.panel')?.scrollTop || 0; const same = el.dataset.depth == sheets.length;
  const out = top.build();
  el.innerHTML = `<div class="scrim" data-act="close"></div><div class="panel ${top.opts.full ? 'full' : ''}"><div class="grab"></div>${out.html}</div>`;
  el.dataset.depth = sheets.length; el.hidden = false; document.body.classList.add('noscroll');
  const panel = el.querySelector('.panel'); if (same) { panel.style.animation = 'none'; panel.scrollTop = prevScroll; }
  out.mount && out.mount(panel);
}
const refreshSheet = drawSheet;
function closeSheet(n = 1) {
  n = Math.min(n, sheets.length); if (!n) return;
  sheets.splice(sheets.length - n, n); $('#sheet').dataset.depth = '';
  if (!sheets.length) { ignorePop++; history.back(); }
  drawSheet(); render();
}
/* Zurück zwischen Ansichten (Tab, Unterseite, Kassensturz): Android-Zurücktaste und Pfeil oben links */
const navStack = [];
const navState = () => JSON.stringify({ tab: S.ui.tab, sub: { ...S.ui.sub }, closing: S.ui.closing });
function go(change) {
  const before = navState(); change(); save();
  if (navState() !== before) { navStack.push(before); history.pushState({ nav: navStack.length }, ''); }
  render(); window.scrollTo(0, 0);
}
window.addEventListener('popstate', () => {
  if (ignorePop) { ignorePop--; if (sheets.length) history.pushState({ sheet: 1 }, ''); return; }
  if (!sheets.length) {
    if (!navStack.length) return;
    const st = JSON.parse(navStack.pop()); S.ui.tab = st.tab; S.ui.sub = st.sub; S.ui.closing = st.closing; save(); render(); window.scrollTo(0, 0); return;
  }
  sheets.pop(); $('#sheet').dataset.depth = '';
  if (sheets.length) history.pushState({ sheet: 1 }, '');
  drawSheet(); render();
});
function closeAll() { if (sheets.length) closeSheet(sheets.length); }
function confirmSheet(title, text, okLabel, fn, danger) {
  openSheet(() => ({
    html: `<h2>${esc(title)}</h2><p class="mute">${text}</p><div class="btns" style="justify-content:flex-end"><button class="btn" data-act="close">Abbrechen</button><button class="btn ${danger ? 'r' : 'p'}" id="okb">${esc(okLabel)}</button></div>`,
    mount: p => p.querySelector('#okb').onclick = () => { closeSheet(); fn(); },
  }));
}
function askAmount(title, value, fn, { hint = '', allowEmpty = false, label = 'Übernehmen', extra } = {}) {
  openSheet(() => ({
    html: `<h2>${esc(title)}</h2>${hint ? `<p class="mute">${hint}</p>` : ''}<div class="fld"><input id="amt" ${NUM} aria-label="${esc(title)}" placeholder="0,00" value="${eurIn(value)}"></div><p class="small neg" id="aerr"></p>
      <div class="btns" style="justify-content:flex-end">${extra ? `<button class="btn g" id="ex">${esc(extra.label)}</button>` : ''}<button class="btn" data-act="close">Abbrechen</button><button class="btn p" id="okb">${esc(label)}</button></div>`,
    mount: p => {
      const i = p.querySelector('#amt'); setTimeout(() => { i.focus(); i.select(); }, 80);
      const go = () => { const v = parseEur(i.value); if (v === null && !allowEmpty) { p.querySelector('#aerr').textContent = 'Bitte einen Betrag eingeben.'; return; } if (v !== null && v < 0) { p.querySelector('#aerr').textContent = 'Der Betrag darf nicht negativ sein.'; return; } closeSheet(); fn(v); };
      p.querySelector('#okb').onclick = go; i.onkeydown = e => { if (e.key === 'Enter') go(); };
      if (extra) p.querySelector('#ex').onclick = () => { closeSheet(); extra.fn(); };
    },
  }));
}

/* ---------- Dateien speichern / teilen ---------- */
function saveFile(bytes, name, mime) {
  if (framed) { toast('In der Vorschau geht kein Download, in der App schon.'); return; }
  const blob = new Blob([bytes], { type: mime });
  openSheet(() => ({
    html: `<h2>${esc(name)}</h2><p class="mute">Die Datei ist fertig. Wie soll sie raus?</p>
      <button class="vbtn" id="dl">Herunterladen <small>landet in „Downloads“</small></button>
      ${navigator.canShare && navigator.canShare({ files: [new File([blob], name, { type: mime })] }) ? '<button class="vbtn" id="sh">Teilen <small>z. B. Mail, Drive, Drucker-App</small></button>' : ''}
      ${mime === 'application/pdf' ? '<button class="vbtn" id="op">Öffnen <small>ansehen und drucken</small></button>' : ''}
      <button class="btn g wide" data-act="close">Schließen</button>`,
    mount: p => {
      p.querySelector('#dl').onclick = () => {
        try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000); toast('Gespeichert: ' + name); }
        catch (e) { toast('Herunterladen ging nicht. Versuch „Teilen“.'); }
      };
      p.querySelector('#sh')?.addEventListener('click', async () => { try { await navigator.share({ files: [new File([blob], name, { type: mime })], title: name }); } catch (e) { if (e.name !== 'AbortError') toast('Teilen ging nicht.'); } });
      p.querySelector('#op')?.addEventListener('click', () => { const u = URL.createObjectURL(blob); const w = window.open(u, '_blank'); if (!w) location.href = u; });
    },
  }));
}
const fileSafe = s => String(s).replace(/[^\wäöüÄÖÜß .-]/g, '').replace(/\s+/g, ' ').trim();

/* ---------- Ereignisse (für beide Apps) ---------- */
ACT.tab = el => go(() => { S.ui.tab = el.dataset.tab; if (typeof EXO !== 'undefined') EXO.key = null; });
ACT.sub = el => go(() => { S.ui.sub[S.ui.tab] = el.dataset.k; if (typeof EXO !== 'undefined') EXO.key = null; });
ACT.back = () => history.back();
ACT.close = () => closeSheet();
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el) return; const f = ACT[el.dataset.act]; if (f) f(el, e); });
document.addEventListener('input', e => { const el = e.target.closest('[data-inp]'); if (el && INP[el.dataset.inp]) INP[el.dataset.inp](el, 'input'); });
document.addEventListener('change', e => { const el = e.target.closest('[data-inp]'); if (el && INP[el.dataset.inp]) INP[el.dataset.inp](el, 'change'); });
