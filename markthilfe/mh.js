'use strict';
/* ===== Markthilfe · Helfer-App fürs zweite Handy =====
   Bekommt Preisliste, Bestand und FAQ per QR-Code vom Haupthandy, verkauft offline
   und schickt Verkäufe und Notizen per QR-Code zurück. Ändern kann sie nichts. */
const MH_VERSION = '1.1.0';
const TABS = ['liste', 'verkauf', 'faq', 'notizen'];
function mhInit() {
  if (!S.mh) S.mh = { dev: uid(), seq: 0, ack: 0, pkgAt: null, faq: [], notes: [], marketId: null };
  if (!TABS.includes(S.ui.tab)) S.ui.tab = 'verkauf';
  save();
}
mhInit();
const mhCtx = () => S.markets[0] ? 'm:' + S.markets[0].id : null;
const unsentNotes = () => S.mh.notes.filter(n => n.seq > S.mh.ack);

/* ---------------- Ansichten ---------------- */
function render() {
  const tab = S.ui.tab; const m = S.markets[0]; const ctx = mhCtx();
  document.querySelectorAll('nav.bottom button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  $('#title').textContent = m ? m.name : 'Markthilfe';
  $('#hsub').textContent = m ? 'Markthilfe · Stand vom Haupthandy: ' + dShort(S.mh.pkgAt) + ' ' + tTime(S.mh.pkgAt) : '';
  $('#subnav').style.display = 'none';
  $('#back').hidden = !navStack.length;
  let h;
  if (!m) h = welcome();
  else if (tab === 'liste') h = listeView(ctx);
  else if (tab === 'faq') h = faqView();
  else if (tab === 'notizen') h = notesView();
  else h = kasseView(ctx);
  $('#main').innerHTML = h;
  renderCartBar(m && tab === 'verkauf' ? ctx : null);
}
function welcome() {
  return `<div class="card" style="text-align:center;padding:24px 16px"><div style="font-size:44px">🧺</div><h2 style="font-size:20px">Willkommen bei der Markthilfe</h2>
    <p class="mute">Lass dir auf dem Haupthandy im Markt den QR-Code zeigen („Markthilfe → QR zeigen“) und scanne ihn hier. Danach hast du Preisliste, Bestand, Kasse und die FAQ.</p>
    <button class="btn p wide" data-act="mhScanPkg">QR-Code vom Haupthandy scannen</button><button class="btn wide" data-act="mhGuide" style="margin-top:8px">So funktioniert die Markthilfe</button></div>
    <p class="mute small" style="text-align:center">Markthilfe · Version ${MH_VERSION}</p>`;
}
function listeView(ctx) {
  const lv = levels(ctx);
  let rows = '';
  for (const p of activeProducts()) {
    const multi = p.variants.length > 0; const extra = [p.addons.map(a => a.name + ' +' + eur(a.price)).join(', '), p.tiers.map(t => t.qty + ' Stück ' + eur(t.price)).join(', ')].filter(Boolean).join(' · ');
    if (multi) {
      rows += `<div class="li head" data-row="${esc(p.name.toLowerCase())}">${esc(p.name)}${extra ? ' · ' + esc(extra) : ''}</div>`;
      for (const v of p.variants) { const q = lv.get(p.id + ':' + v.id) || 0; rows += `<div class="li sub" style="cursor:default" data-row="${esc(p.name.toLowerCase())}"><div class="t"><b>${esc(v.name)}</b><small>${v.price === null ? 'Preis beim Haupthandy erfragen' : eur(v.price)}</small></div><span class="n ${q < 0 ? 'neg' : q === 0 ? 'z' : ''}">${q}</span></div>`; }
    } else {
      const q = lv.get(p.id + ':') || 0;
      rows += `<div class="li" style="cursor:default" data-row="${esc(p.name.toLowerCase())}"><div class="t"><b>${esc(p.name)}</b><small>${p.price === null ? 'Preis wird beim Verkauf eingegeben' : eur(p.price)}${extra ? ' · ' + esc(extra) : ''}</small></div><span class="n ${q < 0 ? 'neg' : q === 0 ? 'z' : ''}">${q}</span></div>`;
    }
  }
  setTimeout(filterList, 0);
  return `<input placeholder="Produkt suchen …" data-inp="mq" value="${esc(S.ui.mq || '')}" style="margin-bottom:10px">
    <p class="mute small" style="margin:0 2px 8px">Zahl rechts = so viele sind hier am Stand. Grau 0 = nicht dabei, der Preis gilt trotzdem.</p>
    <div class="list">${rows}</div>`;
}
function filterList() { const q = (S.ui.mq || '').toLowerCase(); document.querySelectorAll('#main [data-row]').forEach(r => r.style.display = r.dataset.row.includes(q) ? '' : 'none'); }
INP.mq = el => { S.ui.mq = el.value; filterList(); };
function faqView() {
  if (!S.mh.faq.length) return '<p class="empty">Keine Fragen hinterlegt.</p>';
  return S.mh.faq.map(([q, a]) => `<div class="faq"><b>${esc(q)}</b><p>${esc(a)}</p></div>`).join('');
}
function notesView() {
  const ns = [...S.mh.notes].sort((a, b) => a.ts < b.ts ? 1 : -1);
  return `<div class="card"><div class="fld"><span>Neue Notiz</span><textarea id="nt" rows="3" placeholder="z. B. E-Mail für Kursprogramm: name@beispiel.de · oder: 14:20 Engel aus Versehen doppelt gebucht"></textarea></div><button class="btn p wide" data-act="noteAdd">Notiz speichern</button></div>
    ${ns.length ? `<div class="list">${ns.map(n => { const sent = n.seq <= S.mh.ack; return `<div class="li" style="cursor:default;align-items:flex-start"><div class="t"><b style="font-weight:500;white-space:pre-wrap">${esc(n.text)}</b><small>${dShort(n.ts)} ${tTime(n.ts)} · ${sent ? 'beim Haupthandy angekommen ✓' : 'noch nicht übertragen'}</small></div>${sent ? '' : `<button class="x" data-act="noteDel" data-id="${n.id}" aria-label="Notiz löschen">×</button>`}</div>`; }).join('')}</div>` : '<p class="empty">Noch keine Notizen.</p>'}
    <p class="mute small">Notizen gehen beim nächsten „An Haupthandy senden“ mit.</p>`;
}
ACT.noteAdd = () => {
  const t = $('#nt').value.trim(); if (!t) { toast('Die Notiz ist leer.'); return; }
  S.mh.notes.push({ id: uid(), seq: ++S.mh.seq, ts: nowTs(), text: t }); save(); render(); toast('Notiz gespeichert');
};
ACT.noteDel = el => { const n = S.mh.notes.find(x => x.id === el.dataset.id); confirmSheet('Notiz löschen?', esc(n.text.slice(0, 120)), 'Löschen', () => { S.mh.notes = S.mh.notes.filter(x => x !== n); save(); render(); }, true); };

/* ---------------- Abgleich ---------------- */
ACT.mhMenu = () => {
  const n = S.sales.length, nn = unsentNotes().length;
  openSheet(() => ({
    html: `<h2>Abgleich mit dem Haupthandy</h2>
      ${S.markets[0] ? `<button class="vbtn" id="ms">An Haupthandy senden <small>${n || nn ? [n ? n + ' Verkäufe' : '', nn ? nn + ' Notizen' : ''].filter(Boolean).join(', ') : 'nichts Neues'}</small></button>` : ''}
      <button class="vbtn" id="mp">Stand vom Haupthandy scannen <small>Preise, Bestand, FAQ</small></button>
      <button class="vbtn" id="mg">Anleitung <small>so funktioniert die Markthilfe ›</small></button>
      <p class="mute small">Ablauf: Du zeigst deinen Code, das Haupthandy scannt ihn. Danach zeigt dir das Haupthandy seinen neuen Code, und du scannst ihn. Dann sind beide auf dem gleichen Stand.</p>
      <p class="mute small" style="text-align:center">Markthilfe · Version ${MH_VERSION}</p><button class="btn sm wide" id="upd" style="margin-bottom:8px">Nach Update suchen</button>
      <button class="btn g wide" data-act="close">Schließen</button>`,
    mount: p => { p.querySelector('#upd').onclick = checkUpdate; p.querySelector('#ms')?.addEventListener('click', () => { closeSheet(); ACT.mhSend(); }); p.querySelector('#mp').onclick = () => { closeSheet(); ACT.mhScanPkg(); }; p.querySelector('#mg').onclick = () => { closeSheet(); ACT.mhGuide(); }; },
  }));
};
ACT.mhSend = () => {
  const m = S.markets[0]; if (!m) return;
  const payload = {
    t: 'u', v: 1, m: m.id, d: S.mh.dev,
    s: S.sales.map(s => [s.id, s.seq, s.ts, s.list, s.total, s.tip, s.pay, s.given, s.lines.map(l => [l.pid, l.vid, l.add, l.qty, l.unit, l.addP, l.amount, l.name, l.free ? 1 : 0])]),
    n: unsentNotes().map(n => [n.id, n.seq, n.ts, n.text]),
  };
  const n = payload.s.length, nn = payload.n.length;
  showQrSheet('An Haupthandy senden', `${n ? n + (n === 1 ? ' Verkauf' : ' Verkäufe') : 'Keine Verkäufe'}${nn ? ' und ' + nn + (nn === 1 ? ' Notiz' : ' Notizen') : ''}. Auf dem Haupthandy im Markt „Markthilfe → Scannen“ tippen und diesen Code scannen.`, payload);
};
ACT.mhScanPkg = () => scanQr('Stand vom Haupthandy scannen', 'Auf dem Haupthandy im Markt „Markthilfe → QR zeigen“ tippen und den Code hier ins Bild halten.', mhLoad);
function mhLoad(o) {
  if (!o || o.t !== 'p') { toast('Das ist kein Code vom Haupthandy.'); return; }
  const cur = S.markets[0]; const same = cur && cur.id === o.m.id; const ack = (o.h || {})[S.mh.dev] || 0;
  const pending = same ? S.sales.filter(s => s.seq > ack).length + S.mh.notes.filter(n => n.seq > ack).length : S.sales.length + unsentNotes().length;
  if (o.c) { // Abschluss-QR
    if (!same) { toast(cur ? 'Dieser Abschluss-Code gehört zu einem anderen Markt.' : 'Hier ist gerade kein Markt geladen.'); return; }
    if (pending) { confirmSheet('Noch nicht alles übertragen', `${pending} Einträge von hier fehlen auf dem Haupthandy. Zeig zuerst deinen Code („An Haupthandy senden“). Das Haupthandy muss den Markt dazu kurz wieder öffnen, scannen und neu abschließen.`, 'Verstanden', () => { }); return; }
    const keep = { dev: S.mh.dev, seq: S.mh.seq };
    S = blank(); S.products = []; S.mh = { ...keep, ack: 0, pkgAt: null, faq: [], notes: [], marketId: null }; S.ui.tab = 'verkauf'; save(); closeAll(); render();
    openSheet(() => ({ html: `<h2>Markt abgeschlossen ✓</h2><p>Alles ist beim Haupthandy angekommen. Die Daten auf diesem Handy wurden gelöscht.</p><p class="mute">Danke fürs Helfen! 🧺</p><button class="btn p wide" data-act="close">Fertig</button>` }));
    return;
  }
  const apply = () => {
    const ctx = 'm:' + o.m.id;
    if (!same) { S.sales = []; S.mh.notes = []; S.ui.cart = {}; }
    S.products = o.p.map(([id, name, price, vs, as, ts]) => ({ id, name, price, variants: vs.map(([vid, n, pr]) => ({ id: vid, name: n, price: pr })), addons: as.map(([aid, n, pr]) => ({ id: aid, name: n, price: pr })), tiers: ts.map(([qty, pr]) => ({ qty, price: pr })), archived: false }));
    S.settings.karte = !!o.k; S.settings.paypal = !!o.pp;
    S.markets = [{ id: o.m.id, name: o.m.name, from: o.m.from, to: null, float: 0, source: 'separat', status: 'open', checked: {} }];
    S.moves = Object.entries(o.l).map(([k, q]) => { const [pid, vid] = splitKey(k); return { id: 'pk' + k, ts: o.at, stock: ctx, from: null, pid, vid, qty: q, reason: 'add', note: '' }; });
    S.sales = S.sales.filter(s => s.seq > ack); S.mh.ack = ack; S.mh.faq = o.f || []; S.mh.pkgAt = o.at; S.mh.marketId = o.m.id;
    save(); closeAll(); render();
    toast(same ? 'Stand aktualisiert ✓' : 'Verbunden mit „' + o.m.name + '“ ✓');
  };
  if (!same && pending) confirmSheet('Anderer Markt', `Hier liegen noch ${pending} nicht übertragene Einträge von „${esc(cur ? cur.name : '')}“. Wenn du weitermachst, gehen sie verloren.`, 'Trotzdem ersetzen', apply, true);
  else apply();
}

/* ---------------- Anleitung ---------------- */
const MH_GUIDE = [
  ['Verbinden', `<ol><li>Auf dem Haupthandy im laufenden Markt oben auf <b>„Markthilfe → QR zeigen“</b> tippen.</li><li>Hier auf <b>„QR-Code vom Haupthandy scannen“</b> tippen und die Kamera erlauben.</li><li>Die Codes wechseln automatisch. Einfach draufhalten, bis alle Punkte grün sind. Klappt die Kamera nicht: „Foto aufnehmen“ und jeden Code einmal fotografieren.</li></ol><p>Danach hast du die Preisliste, den Bestand vom Stand, die Kasse und die FAQ.</p>`],
  ['Preise und Bestand', `<ul><li>Hier steht <b>jedes Produkt mit Preis</b>, auch das, was heute nicht am Stand ist. So kannst du bei Fragen trotzdem den Preis nennen.</li><li>Die Zahl rechts zeigt, wie viele am Stand sind. Eine graue 0 heißt: nicht dabei.</li><li>Über das Suchfeld findest du ein Produkt schnell.</li></ul>`],
  ['Verkaufen und kassieren', `<ul><li><b>Verkauf</b>: Kachel antippen legt das Produkt in den Warenkorb. Bei Größen oder Ausführungen öffnet sich eine Auswahl. Mengenpreise (z. B. 5 für 20 €) rechnet die App selbst.</li><li>Unten auf den grünen Balken <b>„Kassieren“</b> tippen.</li><li><b>Summe antippen</b>: anderer Betrag, z. B. Rabatt.</li><li><b>„Aufrunden / Trinkgeld“</b>: Sagt jemand „Machen Sie 55“, gibst du 55 ein, das Trinkgeld rechnet die App aus.</li><li><b>Gegeben</b> antippen oder eintippen, das Rückgeld steht groß da. Die Reihenfolge ist egal.</li><li><b>„Fertig · … buchen“</b>: gebucht.</li></ul><p><b>Vertippt?</b> Ändern oder stornieren geht hier nicht. Schreib es in die <b>Notizen</b> (z. B. „14:20 Engel doppelt gebucht“), dann korrigiert es das Haupthandy.</p>`],
  ['Ans Haupthandy senden', `<ol><li>Oben rechts auf das <b>QR-Symbol</b> tippen → <b>„An Haupthandy senden“</b>.</li><li>Das Haupthandy tippt im Markt auf <b>„Scannen“</b> und hält die Kamera auf deinen Code.</li><li>Danach zeigt dir das Haupthandy seinen <b>neuen Code</b>. Den scannst du über „Stand vom Haupthandy scannen“. Dann stimmt dein Bestand wieder, und die übertragenen Verkäufe verschwinden hier.</li></ol><p>Das geht jederzeit und so oft ihr wollt. Doppelt senden schadet nicht. Jeder Verkauf behält die Uhrzeit, zu der er verkauft wurde.</p>`],
  ['Notizen', `<ul><li>Für alles, was das Haupthandy wissen soll: E-Mail-Adressen für das Kursprogramm, Fehlbuchungen, Wünsche von Kunden, Bestellungen.</li><li>Notizen gehen beim nächsten „An Haupthandy senden“ mit. Danach steht dort „beim Haupthandy angekommen ✓“.</li><li>Noch nicht übertragene Notizen kannst du löschen.</li></ul>`],
  ['FAQ', `<p>Antworten auf häufige Fragen von Kunden, z. B. ob die Weiden gefärbt sind oder wann Kurse stattfinden. Die Antworten kannst du so vorlesen oder sinngemäß weitergeben.</p>`],
  ['Am Ende des Markts', `<ol><li>Einmal <b>„An Haupthandy senden“</b>, damit alles drüben ist.</li><li>Das Haupthandy macht den Kassensturz und zeigt dir den <b>Abschluss-QR</b>.</li><li>Den scannst du über „Stand vom Haupthandy scannen“. Ist alles angekommen, <b>löscht sich die Markthilfe komplett</b>. Fehlt noch etwas, sagt sie dir, was zu tun ist.</li></ol><p>Danke fürs Helfen! 🧺</p>`],
];
ACT.mhGuide = () => openSheet(() => ({
  html: `<h2>So funktioniert die Markthilfe</h2>${MH_GUIDE.map(([t, b], i) => `<details class="card" style="padding:0"${i === 0 ? ' open' : ''}><summary style="padding:14px;font-weight:700;cursor:pointer">${t}</summary><div class="guide" style="padding:0 14px 12px">${b}</div></details>`).join('')}<button class="btn g wide" data-act="close">Schließen</button>`,
}), { full: true });

/* ---------------- Start ---------------- */
let swReg = null;
if (!framed && 'serviceWorker' in navigator) {
  const hadCtrl = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(r => { swReg = r; r.update().catch(() => { }); }).catch(() => { });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadCtrl) toast('Neue Version ist da.', 'Jetzt laden', () => location.reload(), 60000); });
}
async function checkUpdate() { if (!swReg) { location.reload(); return; } toast('Suche nach Updates …'); try { await swReg.update(); } catch (e) { } setTimeout(() => location.reload(), 1500); }
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
render();
