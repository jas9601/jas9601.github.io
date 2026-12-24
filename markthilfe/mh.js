'use strict';
/* ===== Markthilfe · Helfer-App fürs zweite Handy =====
   Bekommt Preisliste, Bestand und FAQ per QR-Code vom Haupthandy, verkauft offline
   und schickt Verkäufe und Notizen per QR-Code zurück. Ändern kann sie nichts. */
const MH_VERSION = '1.5.1';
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
  $('#main').innerHTML = (window.MH_PRACTICE ? `<div class="note row" style="background:#E7EEF6;border-color:#4B77A8"><span class="grow"><b>Übungsmodus</b><br><span class="small">Nichts hier ist echt.</span></span><button class="btn sm" data-act="mhPracticeEnd">Beenden</button></div>` : '') + h;
  renderCartBar(m && tab === 'verkauf' ? ctx : null);
}
function welcome() {
  return `<div class="card" style="text-align:center;padding:24px 16px"><div style="font-size:44px">🧺</div><h2 style="font-size:20px">Willkommen bei der Markthilfe</h2>
    <p class="mute">Lass dir auf dem Haupthandy im Markt den QR-Code zeigen („Markthilfe → QR zeigen“) und scanne ihn hier. Danach hast du Preisliste, Bestand, Kasse und die FAQ.</p>
    <button class="btn p wide" data-act="mhScanPkg">QR-Code vom Haupthandy scannen</button><button class="btn wide" data-act="mhGuide" style="margin-top:8px">So funktioniert die Markthilfe</button><button class="btn wide a" data-act="mhCampaign" style="margin-top:8px">Spielerisch üben 🎮</button></div>
    <p class="mute small" style="text-align:center">Markthilfe · Version ${MH_VERSION}</p>`;
}
function listeView(ctx) {
  const lv = levels(ctx);
  let rows = '';
  for (const p of activeProducts()) {
    const multi = p.variants.length > 0; const extra = [p.addons.map(a => a.name + ' +' + eur(a.price)).join(', '), p.tiers.map(t => t.qty + ' Stück ' + eur(t.price)).join(', ')].filter(Boolean).join(' · ');
    if (multi) {
      const tot = p.variants.reduce((t, v) => t + (lv.get(p.id + ':' + v.id) || 0), 0);
      rows += `<div class="li prodhead" data-row="${esc(p.name.toLowerCase())}"><div class="t"><b>${esc(p.name)}</b>${extra ? `<small>${esc(extra)}</small>` : ''}</div><span class="ptot">${tot} Stück</span></div>`;
      for (const v of p.variants) { const q = lv.get(p.id + ':' + v.id) || 0; rows += `<div class="li sub" style="cursor:default" data-row="${esc(p.name.toLowerCase())}"><div class="t"><b>${esc(v.name)}</b><small>${v.price === null ? 'Preis beim Haupthandy erfragen' : eur(v.price)}</small></div><span class="n ${q < 0 ? 'neg' : q === 0 ? 'z' : ''}">${q}</span></div>`; }
    } else {
      const q = lv.get(p.id + ':') || 0;
      rows += `<div class="li prodsingle" style="cursor:default" data-row="${esc(p.name.toLowerCase())}"><div class="t"><b>${esc(p.name)}</b><small>${p.price === null ? 'Preis wird beim Verkauf eingegeben' : eur(p.price)}${extra ? ' · ' + esc(extra) : ''}</small></div><span class="n ${q < 0 ? 'neg' : q === 0 ? 'z' : ''}">${q}</span></div>`;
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
  const hasLinks = linksOf().length; const web = /(https?:\/\/|www\.|\.de\b|\.com\b|Kursprogramm|Webseite)/i;
  return S.mh.faq.map(([q, a]) => `<div class="faq"><b>${esc(q)}</b><p>${esc(a)}</p>${hasLinks && web.test(q + ' ' + a) ? '<button class="btn sm a" data-act="custQr" style="margin-top:8px">📱 QR-Code zeigen</button>' : ''}</div>`).join('') + (hasLinks ? '<button class="btn wide" data-act="custQr">📱 QR für Kunden (Webseite, Kursprogramm …)</button>' : '');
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
      <button class="vbtn" id="mn">Dein Name <small>${S.mh.name ? esc(S.mh.name) + ' · ändern' : 'noch nicht eingetragen'} ›</small></button>
      <button class="vbtn" id="mg">Anleitung <small>so funktioniert die Markthilfe ›</small></button>
      <button class="vbtn" id="mk">Tutorial-Kampagne 🎮 <small>ausprobieren, Sterne sammeln ›</small></button>
      <p class="mute small">Ablauf: Du zeigst deinen Code, das Haupthandy scannt ihn. Danach zeigt dir das Haupthandy seinen neuen Code, und du scannst ihn. Dann sind beide auf dem gleichen Stand.</p>
      <p class="mute small" style="text-align:center">Markthilfe · Version ${MH_VERSION}</p><button class="btn sm wide" id="upd" style="margin-bottom:8px">Nach Update suchen</button>
      <button class="btn g wide" data-act="close">Schließen</button>`,
    mount: p => { p.querySelector('#upd').onclick = checkUpdate; p.querySelector('#ms')?.addEventListener('click', () => { closeSheet(); ACT.mhSend(); }); p.querySelector('#mp').onclick = () => { closeSheet(); ACT.mhScanPkg(); }; p.querySelector('#mg').onclick = () => { closeSheet(); ACT.mhGuide(); }; p.querySelector('#mn').onclick = () => { closeSheet(); askName(); }; p.querySelector('#mk').onclick = () => { closeSheet(); ACT.mhCampaign(); }; },
  }));
};
ACT.mhSend = () => {
  const m = S.markets[0]; if (!m) return;
  const payload = {
    t: 'u', v: 1, m: m.id, d: S.mh.dev, nm: S.mh.name || '',
    s: S.sales.map(s => [s.id, s.seq, s.ts, s.list, s.total, s.tip, s.pay, s.given, s.lines.map(l => [l.pid, l.vid, l.add, l.qty, l.unit, l.addP, l.amount, l.name, l.free ? 1 : 0])]),
    n: unsentNotes().map(n => [n.id, n.seq, n.ts, n.text]),
  };
  S.mh.lastSendSeq = S.mh.seq; S.mh.remindAt = null; S.mh.zero = []; save(); render();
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
    S.mh.syncEvery = o.se === undefined ? 5 : o.se; S.mh.zero = []; S.mh.remindAt = null; S.mh.links = o.lk || [];
    save(); closeAll(); render(); if (!S.mh.name) setTimeout(askName, 300);
    toast(same ? 'Stand aktualisiert ✓' : 'Verbunden mit „' + o.m.name + '“ ✓');
  };
  if (!same && pending) confirmSheet('Anderer Markt', `Hier liegen noch ${pending} nicht übertragene Einträge von „${esc(cur ? cur.name : '')}“. Wenn du weitermachst, gehen sie verloren.`, 'Trotzdem ersetzen', apply, true);
  else apply();
}

/* ---------------- Name, Erinnerung zum Abgleich, Bestand 0 ---------------- */
function askName() {
  openSheet(() => ({
    html: `<h2>Wie heißt du?</h2><p class="mute">Dein Name steht auf dem Haupthandy bei deinen Verkäufen, z. B. „📱 Anna“. So sieht man gleich, was du verkauft hast.</p>
      <div class="fld"><input id="nmi" value="${esc(S.mh.name || '')}" placeholder="Vorname"></div><p class="small neg" id="nme"></p>
      <div class="btns" style="justify-content:flex-end"><button class="btn" data-act="close">Später</button><button class="btn p" id="nmo">Speichern</button></div>`,
    mount: p => { const i = p.querySelector('#nmi'); setTimeout(() => i.focus(), 80); const go = () => { const v = i.value.trim(); if (!v) { p.querySelector('#nme').textContent = 'Bitte einen Namen eingeben.'; return; } S.mh.name = v.slice(0, 30); save(); closeSheet(); toast('Hallo ' + S.mh.name + '! 👋'); }; p.querySelector('#nmo').onclick = go; i.onkeydown = e => { if (e.key === 'Enter') go(); }; },
  }));
}
const mhEvery = () => S.mh.syncEvery === undefined ? 5 : S.mh.syncEvery;
const mhSinceSend = () => S.sales.filter(s => s.seq > (S.mh.lastSendSeq || 0)).reduce((a, s) => a + s.lines.reduce((b, l) => b + l.qty, 0), 0);
function mhAfterSale(s) {
  const lv = levels(mhCtx()); const zero = S.mh.zero || [];
  for (const l of s.lines) { if (!l.pid) continue; const q = lv.get(l.pid + ':' + (l.vid || '')) || 0; if (q <= 0 && q + l.qty > 0 && !zero.includes(l.name)) zero.push(l.name); }
  S.mh.zero = zero; save();
  if (zero.length) { toast(`„${zero[zero.length - 1]}“ ist laut Bestand ausverkauft.`); render(); }
  else if (mhEvery() && mhSinceSend() >= (S.mh.remindAt || mhEvery())) render();
}
function mhNotes() {
  let h = ''; const zero = S.mh.zero || [];
  if (zero.length) h += `<div class="note red"><b>Laut Bestand ausverkauft:</b> ${zero.map(n => '„' + esc(n) + '“').join(', ')}<br><span class="small">Vielleicht hat das Haupthandy Nachschub eingepackt. Gleicht ab: erst deinen Code senden, dann den neuen Code vom Haupthandy scannen.</span>
    <div class="btns" style="margin-top:8px"><button class="btn sm p" data-act="mhSend">An Haupthandy senden</button><button class="btn sm g" data-act="mhZeroLater">Später</button></div></div>`;
  const n = mhSinceSend(); const every = mhEvery();
  if (every && n >= (S.mh.remindAt || every)) h += `<div class="note" style="background:#E3ECF5;border-color:#2D5279"><b>📱 Zeit für einen Abgleich</b><br><span class="small">${n} verkaufte Stück sind noch nicht beim Haupthandy.</span>
    <div class="btns" style="margin-top:8px"><button class="btn sm p" data-act="mhSend">An Haupthandy senden</button><button class="btn sm g" data-act="mhRemindLater">Später</button></div></div>`;
  return h;
}
ACT.mhZeroLater = () => { S.mh.zero = []; save(); render(); };
ACT.mhRemindLater = () => { S.mh.remindAt = mhSinceSend() + mhEvery(); save(); render(); };

/* ---------------- Anleitung ---------------- */
const MH_GUIDE = [
  ['Verbinden', `<ol><li>Auf dem Haupthandy im laufenden Markt oben auf <b>„Markthilfe → QR zeigen“</b> tippen.</li><li>Hier auf <b>„QR-Code vom Haupthandy scannen“</b> tippen und die Kamera erlauben.</li><li>Die Codes wechseln automatisch. Einfach draufhalten, bis alle Punkte grün sind. Klappt die Kamera nicht: „Foto aufnehmen“ und jeden Code einmal fotografieren.</li></ol><p>Danach hast du die Preisliste, den Bestand vom Stand, die Kasse und die FAQ.</p>`],
  ['Preise und Bestand', `<ul><li>Hier steht <b>jedes Produkt mit Preis</b> in einer grünen Zeile, Ausführungen (klein/groß …) weiß und eingerückt darunter, auch das, was heute nicht am Stand ist. So kannst du bei Fragen trotzdem den Preis nennen.</li><li>Die Zahl rechts zeigt, wie viele am Stand sind. Eine graue 0 heißt: nicht dabei.</li><li>Über das Suchfeld findest du ein Produkt schnell.</li></ul>`],
  ['Verkaufen und kassieren', `<ul><li><b>Verkauf</b>: Kachel antippen legt das Produkt in den Warenkorb. Bei Größen oder Ausführungen öffnet sich eine Auswahl. Mengenpreise (z. B. 5 für 20 €) rechnet die App selbst.</li><li>Unten auf den grünen Balken <b>„Kassieren“</b> tippen.</li><li><b>Zahlentasten</b>: eigene Tasten statt Handytastatur. Sie tippen ins grün umrandete Feld, „55“ heißt 55 €, Cent mit Komma, ⌫ lange gedrückt löscht alles.</li><li><b>Gegeben</b> ist zuerst markiert: Schnellknopf oder Betrag eintippen, das Rückgeld steht groß da.</li><li><b>Summe antippen</b>: anderer Betrag, z. B. Rabatt.</li><li><b>„Aufrunden / Trinkgeld“</b>: Sagt jemand „Machen Sie 55“, gibst du 55 ein, das Trinkgeld rechnet die App aus.</li><li><b>„Stimmt so“</b> unter dem Rückgeld macht das Rückgeld zum Trinkgeld. Die Reihenfolge ist egal.</li><li><b>„Fertig · … buchen“</b>: gebucht.</li></ul><p><b>Vertippt?</b> Ändern oder stornieren geht hier nicht. Schreib es in die <b>Notizen</b> (z. B. „14:20 Engel doppelt gebucht“), dann korrigiert es das Haupthandy.</p>`],
  ['Ans Haupthandy senden', `<ol><li>Oben rechts auf das <b>QR-Symbol</b> tippen → <b>„An Haupthandy senden“</b>.</li><li>Das Haupthandy tippt im Markt auf <b>„Scannen“</b> und hält die Kamera auf deinen Code.</li><li>Danach zeigt dir das Haupthandy seinen <b>neuen Code</b>. Den scannst du über „Stand vom Haupthandy scannen“. Dann stimmt dein Bestand wieder, und die übertragenen Verkäufe verschwinden hier.</li></ol><p>Das geht jederzeit und so oft ihr wollt. Doppelt senden schadet nicht. Jeder Verkauf behält die Uhrzeit, zu der er verkauft wurde.</p>`],
  ['Dein Name und Erinnerungen', `<ul><li>Beim ersten Verbinden fragt die Markthilfe nach deinem <b>Namen</b>. Auf dem Haupthandy stehen deine Verkäufe dann mit „📱 Name“. Ändern kannst du ihn über das QR-Symbol → „Dein Name“.</li><li><b>Erinnerung zum Abgleich:</b> Nach einer bestimmten Zahl verkaufter Stück (das stellt das Haupthandy ein, meist 5) erscheint oben im Verkauf „Zeit für einen Abgleich“. Dann einfach „An Haupthandy senden“. „Später“ blendet den Hinweis bis zur nächsten Runde aus.</li><li><b>Ausverkauft:</b> Fällt ein Produkt laut Bestand auf 0, erscheint sofort ein roter Hinweis. Vielleicht hat das Haupthandy Nachschub, also gleicht ab.</li></ul>`],
  ['QR-Code für Kunden', `<p>Fragt jemand nach der Webseite oder dem Kursprogramm: Tipp im Verkauf auf <b>„📱 QR für Kunden“</b> (oder in der FAQ auf „QR-Code zeigen“), wähle den Link und dreh das Handy zur Kundin. Sie scannt den Code einfach mit ihrer Handykamera. Die Links trägt das Haupthandy ein, sie kommen beim QR-Abgleich automatisch mit.</p>`],
  ['Notizen', `<ul><li>Für alles, was das Haupthandy wissen soll: E-Mail-Adressen für das Kursprogramm, Fehlbuchungen, Wünsche von Kunden, Bestellungen.</li><li>Notizen gehen beim nächsten „An Haupthandy senden“ mit. Danach steht dort „beim Haupthandy angekommen ✓“.</li><li>Noch nicht übertragene Notizen kannst du löschen.</li></ul>`],
  ['FAQ', `<p>Antworten auf häufige Fragen von Kunden, z. B. ob die Weiden gefärbt sind oder wann Kurse stattfinden. Die Antworten kannst du so vorlesen oder sinngemäß weitergeben.</p>`],
  ['Üben und Tutorial-Kampagne', `<p>Über das QR-Symbol oben rechts (oder auf dem Startbildschirm „Spielerisch üben“) startest du die <b>Tutorial-Kampagne</b>. Sie läuft im <b>Übungsmodus</b> mit einem simulierten Markt, du brauchst dafür kein zweites Handy.</p><ul><li>Oben steht die <b>Missionskarte</b> mit der Aufgabe. Die App merkt selbst, wann du sie erledigt hast.</li><li><b>„💡 Tipp“</b> markiert die richtige Stelle. Tipps kommen nur, wenn du den Knopf drückst. Die App scrollt nur einmal dorthin, danach kannst du frei scrollen. Liegt die Stelle außerhalb des Bildschirms, zeigt ein goldener Wegweiser „💡 Tipp ist weiter unten ↓“. Antippen springt hin.</li><li>Pro Mission gibt es bis zu <b>3 Sterne</b>, am Ende eine Urkunde. 🏆</li><li>„Beenden“ im blauen Hinweis beendet die Übung. Danach ist alles wieder leer.</li></ul>`],
  ['Am Ende des Markts', `<ol><li>Einmal <b>„An Haupthandy senden“</b>, damit alles drüben ist.</li><li>Das Haupthandy macht den Kassensturz und zeigt dir den <b>Abschluss-QR</b>.</li><li>Den scannst du über „Stand vom Haupthandy scannen“. Ist alles angekommen, <b>löscht sich die Markthilfe komplett</b>. Fehlt noch etwas, sagt sie dir, was zu tun ist.</li></ol><p>Danke fürs Helfen! 🧺</p>`],
];
ACT.mhGuide = () => openSheet(() => ({
  html: `<h2>So funktioniert die Markthilfe</h2>${MH_GUIDE.map(([t, b], i) => `<details class="card" style="padding:0"${i === 0 ? ' open' : ''}><summary style="padding:14px;font-weight:700;cursor:pointer">${t}</summary><div class="guide" style="padding:0 14px 12px">${b}</div></details>`).join('')}<button class="btn g wide" data-act="close">Schließen</button>`,
}), { full: true });

/* ---------------- Übungsmodus und Tutorial-Kampagne ---------------- */
function mhStartPractice(id) {
  try { localStorage.setItem('mh-modus', 'uebung'); localStorage.removeItem('mh-uebung-v1'); localStorage.setItem('mh-kampagne-start', id || 'menu'); } catch (e) { }
  location.replace(location.pathname);
}
ACT.mhPracticeEnd = () => confirmSheet('Übung beenden?', 'Alles aus der Übung wird gelöscht. Danach ist die Markthilfe wieder so wie vorher.', 'Beenden', () => {
  Camp.stop(); try { localStorage.removeItem('mh-uebung-v1'); localStorage.removeItem('mh-modus'); localStorage.removeItem('mh-kampagne-start'); } catch (e) { }
  location.replace(location.pathname);
});
ACT.mhCampaign = () => { closeAll(); if (!window.MH_PRACTICE) confirmSheet('Spielerisch üben?', 'Die Kampagne läuft im <b>Übungsmodus</b> mit einem simulierten Markt. Echte Daten auf diesem Handy bleiben unberührt.', 'Los geht’s', () => mhStartPractice('menu')); else Camp.menu(); };
if (window.MH_PRACTICE) loadScript('../saisonverkauf/data.js?v=16').catch(() => { });
function mhUebungPkg(closed) {
  const prods = typeof SEED !== 'undefined' ? SEED_PRODUCTS() : [{ id: 'e', name: 'Engel', price: 1150, variants: [], addons: [], tiers: [] }, { id: 's', name: 'Sterne', price: null, variants: [{ id: 'v0', name: 'klein', price: 1950 }, { id: 'v1', name: 'groß', price: 2450 }], addons: [], tiers: [] }, { id: 'm', name: 'Sterne Mini', price: 450, variants: [], addons: [], tiers: [{ qty: 5, price: 2000 }] }, { id: 'k', name: 'Knödeltüte', price: 1650, variants: [], addons: [], tiers: [] }];
  const l = {}; const put = (n, vn, q) => { const p = prods.find(x => x.name === n); if (!p) return; const v = vn ? p.variants.find(x => x.name === vn) : null; l[p.id + ':' + (v ? v.id : '')] = q; };
  put('Engel', null, 5); put('Stecklinge', null, 12); put('Sterne', 'klein', 3); put('Sterne', 'groß', 2); put('Sterne Mini', null, 10); put('Knödeltüte', null, 4); put('Herzstecker', null, 3); put('Knödelhäuschen', null, 4);
  return { t: 'p', v: 1, at: nowTs(), c: closed ? 1 : 0, m: { id: 'uebungsmarkt', name: 'Übungsmarkt', from: dayStr() }, h: closed ? { [S.mh.dev]: S.mh.seq } : {}, k: 0, pp: 0, lk: [{ name: 'Kursprogramm und Webseite', url: 'flechtschlag.de' }, { name: 'Instagram', url: 'instagram.com' }], f: DEFAULT_FAQ, p: prods.map(p => [p.id, p.name, p.price, p.variants.map(x => [x.id, x.name, x.price]), p.addons.map(x => [x.id, x.name, x.price]), p.tiers.map(x => [x.qty, x.price])]), l };
}
const mhEnsure = () => { if (!S.markets.length) mhLoad(mhUebungPkg(false)); };
const mhGo = tab => { closeAll(); S.ui.tab = tab; save(); render(); window.scrollTo(0, 0); };
const mhP = (n, pred) => S.products.find(p => p.name === n) || S.products.find(pred || (() => false));
const mhSimple = () => mhP('Engel', p => !p.variants.length && p.price !== null && !p.tiers.length);
const mhVar = () => mhP('Sterne', p => p.variants.length >= 2);
const mhCtx2 = () => mhCtx();
const mhNewSale = (c, f) => S.sales.some(s => !c.before.includes(s.id) && (!f || f(s)));
const MH_MISSIONS = [
  { id: 'verbinden', no: 1, title: 'Verbinden', desc: 'Den Code vom Haupthandy scannen (simuliert)',
    setup: () => { if (S.markets.length) { const keep = { dev: S.mh.dev, seq: S.mh.seq }; S = blank(); S.products = []; S.mh = { ...keep, ack: 0, pkgAt: null, faq: [], notes: [], marketId: null }; } S.mh.name = ''; S.ui.tab = 'verkauf'; save(); render(); },
    steps: [
      { type: 'action', t: 'Auf dem Markt lässt du dir auf dem Haupthandy „Markthilfe → QR zeigen“ antippen und scannst den Code. Hier tun wir so: Tipp auf den Knopf.', button: 'Übungs-Code scannen (simuliert)', action: () => { closeAll(); mhLoad(mhUebungPkg(false)); }, check: () => S.markets.length > 0 },
      { t: 'Verbunden! Die App fragt jetzt nach deinem <b>Namen</b>. Trag ihn ein und tipp auf „Speichern“. So steht auf dem Haupthandy bei deinen Verkäufen z. B. „📱 Anna“.', check: () => !!S.mh.name, hint: ['#sheet #nmi', '[data-act=mhMenu]'] },
      { type: 'info', t: 'Oben steht jetzt der Name des Markts. Du hast die Preisliste mit Bestand, die Kasse, die FAQ und die Notizen. Deinen Namen änderst du über das QR-Symbol → „Dein Name“.', button: 'Weiter' },
    ] },
  { id: 'preise', no: 2, title: 'Preise nachschauen', desc: 'Preisliste, Bestand, Suche',
    setup: () => { mhEnsure(); S.ui.mq = ''; mhGo('verkauf'); },
    steps: [
      { t: 'Eine Kundin fragt nach einem Preis. Öffne unten <b>„Preise & Bestand“</b>.', check: () => S.ui.tab === 'liste', hint: 'nav.bottom [data-tab=liste]' },
      { t: 'Tipp ins Suchfeld und schreib <b>„Stern“</b>.', check: () => (S.ui.mq || '').toLowerCase().includes('stern'), hint: '[data-inp=mq]' },
      { type: 'quiz', t: 'Was kostet ein <b>Stern in groß</b>?', options: () => { const p = mhVar(); const g = p.variants.find(v => v.name === 'groß') || p.variants[p.variants.length - 1]; const o = p.variants.find(v => v !== g) || p.variants[0]; return shuffled([{ label: eur(g.price), ok: true }, { label: eur(o.price) }, { label: eur(g.price + 500) }]); } },
      { t: 'Richtig! Die Zahl rechts zeigt, wie viele am Stand sind. Leere jetzt das Suchfeld wieder.', check: () => !(S.ui.mq || '').trim(), hint: '[data-inp=mq]' },
      { t: 'Jemand fragt nach dem Kursprogramm. Öffne die <b>FAQ</b> und tipp bei der Frage dazu auf <b>„📱 QR-Code zeigen“</b> (bei mehreren Links einen auswählen). Die Kundin scannt ihn mit ihrer Kamera.', check: () => !!camp$('#sheet #lqr'), hint: () => [sheetIsOpen() && '#sheet [data-li]', S.ui.tab === 'faq' ? '#main [data-act=custQr]' : 'nav.bottom [data-tab=faq]'] },
    ] },
  { id: 'verkaufen', no: 3, title: 'Verkaufen und kassieren', desc: 'Verkauf, Gegeben, „Machen Sie …“, Rückgeld',
    setup: m => { mhEnsure(); const c = mhCtx2(); S.ui.cart[c] = null; m.s = mhSimple().id; m.v = mhVar().id; mhGo('verkauf'); },
    steps: [
      { t: m => `Verkaufe einen <b>„${esc(P(m.s).name)}“</b>: Kachel antippen → unten „Kassieren“ → „Fertig“.`, start: () => ({ before: S.sales.map(s => s.id) }), check: (c, m) => mhNewSale(c, s => s.lines.some(l => l.pid === m.s)), hint: m => ['#sheet #done', '#cartbar', `#main .tile[data-id="${m.s}"]`] },
      { t: m => `Nächste Kundin: „${esc(P(m.v).name)} ${esc(P(m.v).variants[0].name)}“ liegt im Warenkorb (${eur(m.T2)}). Öffne „Kassieren“, sie gibt dir <b>${eur(m.G)}</b>: „Gegeben“ ist markiert, tipp den Schnellknopf ${eur(m.G)} oder die Zahlen ein.`,
        start: m => { const c = mhCtx2(); S.ui.cart[c] = null; const p = P(m.v); addToCart(c, { pid: p.id, vid: p.variants[0].id }); const T2 = cartTotal(getCart(c)); const R = Math.ceil((T2 + 100) / 500) * 500; const G = [1000, 2000, 5000, 10000].find(x => x > R); Object.assign(m, { T2, R, G }); return {}; },
        check: (c, m) => getCart(mhCtx2()).given === m.G, hint: m => [`#sheet [data-g="${m.G}"]`, '#cartbar'] },
      { t: m => `Sie sagt: <b>„Machen Sie ${eur(m.R)}!“</b> Tipp auf „Aufrunden / Trinkgeld“ und gib <b>${eur(m.R).replace(' €', '')}</b> ein.`, check: (c, m) => getCart(mhCtx2()).tip === m.R - m.T2, hint: ['#sheet #tz', '#sheet #tip', '#cartbar'] },
      { type: 'quiz', t: 'Lies ab: Wie viel Rückgeld bekommt sie?', options: m => shuffled([{ label: eur(m.G - m.R), ok: true }, { label: eur(m.G - m.T2) }, { label: eur(m.R - m.T2) }]) },
      { t: 'Genau! Jetzt <b>„Fertig“</b> antippen. Das Trinkgeld wird mitgebucht.', start: () => ({ before: S.sales.map(s => s.id) }), check: (c, m) => mhNewSale(c, s => s.tip === m.R - m.T2), hint: ['#sheet #done', '#cartbar'] },
    ] },
  { id: 'notizen', no: 4, title: 'Notizen', desc: 'E-Mail-Adresse und Fehlbuchung notieren',
    setup: m => { mhEnsure(); m.n0 = S.mh.notes.length; mhGo('verkauf'); },
    steps: [
      { t: 'Jemand möchte das Kursprogramm per Mail. Öffne <b>„Notizen“</b>, schreib „E-Mail für Kursprogramm: test@beispiel.de“ und tipp auf „Notiz speichern“.', check: (c, m) => S.mh.notes.slice(m.n0).some(n => n.text.includes('@')), hint: () => S.ui.tab === 'notizen' ? '#nt' : 'nav.bottom [data-tab=notizen]' },
      { t: 'Vertippt? Ändern oder stornieren geht hier nicht, das macht das Haupthandy. Notier es einfach, z. B. „14:20 Engel doppelt gebucht, bitte korrigieren“.', start: () => ({ n: S.mh.notes.length }), check: c => S.mh.notes.length > c.n, hint: '#nt' },
      { type: 'info', t: 'Notizen gehen beim nächsten „An Haupthandy senden“ mit und erscheinen dort als Hinweis. Noch nicht übertragene Notizen kannst du mit × löschen.', button: 'Weiter' },
    ] },
  { id: 'senden', no: 5, title: 'Senden und Abschluss', desc: 'Ans Haupthandy senden, Abschluss-QR',
    setup: () => { mhEnsure(); if (!S.sales.length) { const p = mhSimple(); const c = mhCtx2(); S.ui.cart[c] = null; addToCart(c, { pid: p.id }); bookSaleSilent(c); } mhGo('verkauf'); },
    steps: [
      { t: 'Zwischendurch und am Ende schickst du deine Verkäufe ans Haupthandy. Tipp oben rechts auf das <b>QR-Symbol</b> → <b>„An Haupthandy senden“</b>.', check: () => sheetTitle() === 'An Haupthandy senden' && !!camp$('#sheet #qrc'), hint: ['#sheet #ms', '[data-act=mhMenu]'] },
      { type: 'action', t: 'Das Haupthandy scannt deinen Code, macht später den Kassensturz und zeigt dir dann den Abschluss-QR. Den scannst du, auch hier simuliert:', button: 'Abschluss-QR scannen (simuliert)', action: () => { closeAll(); mhLoad(mhUebungPkg(true)); }, check: () => !S.markets.length },
      { type: 'info', t: 'Übrigens: Die App erinnert dich von selbst. Nach ein paar verkauften Stück (meist 5) erscheint oben im Verkauf „Zeit für einen Abgleich“. Und fällt ein Produkt auf 0, kommt ein roter Hinweis „ausverkauft“. Dann einfach „An Haupthandy senden“.', button: 'Gut zu wissen' },
      { type: 'info', t: 'So endet jeder Markt: Wenn alles beim Haupthandy angekommen ist, löscht sich die Markthilfe komplett. Danke fürs Helfen!', button: 'Fertig' },
    ] },
];
function bookSaleSilent(c) { const k = getCart(c); const lines = k.lines.map(l => ({ pid: l.pid, vid: l.vid, add: l.add, addP: l.addP, t: l.t, unit: l.unit, name: l.name, qty: l.qty, amount: lineAmount(l), free: !!l.free })); const list = lines.reduce((t, l) => t + l.amount, 0); S.sales.push({ id: uid(), ts: nowTs(), ctx: c, week: null, lines, list, total: list, tip: 0, pay: 'bar', given: null, seq: ++S.mh.seq, dev: S.mh.dev }); S.ui.cart[c] = null; save(); }
Camp.init('mh-kampagne', MH_MISSIONS, { appName: 'Markthilfe', isPractice: () => !!window.MH_PRACTICE, startPractice: id => mhStartPractice(id) });
try { const st = localStorage.getItem('mh-kampagne-start'); if (st && window.MH_PRACTICE) { localStorage.removeItem('mh-kampagne-start'); setTimeout(() => st === 'menu' ? Camp.menu() : Camp.start(st), 700); } } catch (e) { }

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
