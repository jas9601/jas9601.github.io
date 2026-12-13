'use strict';
/* ===== Markt- & Saisonverkauf · Hilfe: Anleitung, geführte Tour, Übungsmodus ===== */

/* ---------------- Übungsmodus ---------------- */
ACT.practiceStart = () => confirmSheet('Übungsmodus starten?', 'Die App wechselt in eine Übungs-Kopie mit Beispieldaten: ein laufender Adventsverkauf, ein abgeschlossener Markt und eine Notiz der Markthilfe. Dort kannst du alles ausprobieren. <b>Deine echten Daten bleiben unberührt.</b> Beim Beenden ist die Übung wieder weg.', 'Übung starten', () => startPractice(false));
function startPractice(withTour) {
  try {
    localStorage.setItem('msv-uebung-v1', JSON.stringify(demoState()));
    localStorage.setItem('msv-modus', 'uebung'); if (withTour) localStorage.setItem('msv-tour', '1');
  } catch (e) { toast('Übungsmodus konnte nicht starten.'); return; }
  location.replace(location.pathname);
}
ACT.practiceEnd = () => confirmSheet('Übungsmodus beenden?', 'Alles aus der Übung wird gelöscht. Danach siehst du wieder deine echten Daten, genau so, wie du sie verlassen hast.', 'Übung beenden', () => {
  if (typeof Camp !== 'undefined') Camp.stop();
  try { localStorage.removeItem('msv-uebung-v1'); localStorage.removeItem('msv-modus'); localStorage.removeItem('msv-tour'); localStorage.removeItem('msv-kampagne-start'); } catch (e) { }
  location.replace(location.pathname);
});
function demoState() {
  const real = JSON.parse(JSON.stringify(S)); const today = dayStr();
  const d = blank(); d.products = real.products; d.settings = { ...real.settings, lastBackup: today, marketNames: ['Weihnachtsmarkt Musterdorf'] };
  d.ui = { ...d.ui, tab: 'advent', sub: { markt: 'kasse', advent: 'kasse' } };
  const find = (pn, vn) => { const p = d.products.find(x => x.name === pn && !x.archived); if (!p) return null; const v = vn ? p.variants.find(x => x.name === vn) : null; if (vn && !v) return null; const unit = v ? v.price : p.price; return unit == null ? null : { p, v, unit }; };
  const line = (pn, vn, qty) => { const f = find(pn, vn); if (!f) return null; const l = { pid: f.p.id, vid: f.v ? f.v.id : '', add: [], addP: 0, t: f.p.tiers.map(t => ({ ...t })), unit: f.unit, name: f.p.name + (f.v ? ' ' + f.v.name : ''), qty, free: false }; l.amount = lineAmount(l); return l; };
  const sale = (ctx, ts, week, items, tip = 0, disc = 0) => { const lines = items.map(x => line(...x)).filter(Boolean); if (!lines.length) return; const list = lines.reduce((t, l) => t + l.amount, 0); d.sales.push({ id: uid(), ts, ctx, week, lines, list, total: list - disc, tip, pay: 'bar', given: null }); };
  const stock = (sid, ts, reason, items) => { for (const [pn, vn, q] of items) { const f = find(pn, vn); if (f) d.moves.push({ id: uid(), ts, stock: sid, from: null, pid: f.p.id, vid: f.v ? f.v.id : '', qty: q, reason, note: '' }); } };
  // Laufender Adventsverkauf, vor 4 Tagen gestartet
  const aStart = addDays(today, -4); const a = { id: uid(), title: 'Adventsverkauf (Übung)', start: aStart, end: null, float: 5000, weeks: [{ n: 1, from: aStart, to: null, closed: false }], status: 'open', expenses: DEFAULT_EXP.map(n => ({ id: uid(), name: n, amount: n === 'Miete' ? 15000 : n === 'Werbekosten Karten' ? 4000 : null })), counted: null };
  d.advents.push(a); const A = 'a:' + a.id;
  stock(A, aStart + 'T09:00:00', 'start', [['Engel', null, 6], ['Stecklinge', null, 15], ['Sterne', 'klein', 4], ['Sterne', 'groß', 3], ['Sterne Mini', null, 12], ['Knödeltüte', null, 5], ['Knödelhäuschen', null, 4], ['Weidenkranz', 'ohne Deko', 3], ['Dekospirale', 'mit Glas', 3], ['Vogelhaus', null, 2], ['Zarzokörbchen', null, 3]]);
  stock(A, addDays(today, -2) + 'T18:30:00', 'made', [['Engel', null, 2], ['Knödeltüte', null, 2]]);
  sale(A, aStart + 'T10:12:00', 1, [['Zarzokörbchen', null, 1], ['Engel', null, 1]]);
  sale(A, aStart + 'T11:40:00', 1, [['Sterne Mini', null, 5]], 100);
  sale(A, addDays(aStart, 1) + 'T15:05:00', 1, [['Stecklinge', null, 5]]);
  sale(A, addDays(aStart, 1) + 'T16:20:00', 1, [['Sterne', 'klein', 1], ['Dekospirale', 'mit Glas', 1]], 0, 100);
  sale(A, addDays(aStart, 3) + 'T10:45:00', 1, [['Vogelhaus', null, 1], ['Knödeltüte', null, 1]], 200);
  // Abgeschlossener Markt vor 10 Tagen
  const mDay = addDays(today, -10); const m = { id: uid(), name: 'Weihnachtsmarkt Musterdorf', from: mDay, to: mDay, float: 3000, source: 'separat', adventId: null, status: 'closed', startedAt: mDay + 'T09:00:00', closedAt: mDay + 'T18:00:00', checked: {}, counted: 9150 };
  d.markets.push(m); const M = 'm:' + m.id;
  stock(M, mDay + 'T08:30:00', 'add', [['Engel', null, 4], ['Stecklinge', null, 10], ['Knödelhäuschen', null, 3], ['Herzstecker', null, 4]]);
  sale(M, mDay + 'T11:02:00', null, [['Engel', null, 2]]);
  sale(M, mDay + 'T13:30:00', null, [['Stecklinge', null, 4], ['Knödelhäuschen', null, 1]], 50);
  sale(M, mDay + 'T15:15:00', null, [['Herzstecker', null, 1]]);
  d.notes = [{ id: uid(), ts: addDays(today, -10) + 'T14:20:00', text: 'Beispiel: E-Mail für Kursprogramm: erika@beispiel.de', market: m.name }];
  return d;
}

/* ---------------- Geführte Tour (öffnet jedes erklärte Fenster wirklich, im Übungsmodus) ---------------- */
function tourGo(tab, sub) { closeAll(); S.ui.tab = tab; if (sub) S.ui.sub[tab] = sub; S.ui.closing = null; save(); render(); window.scrollTo(0, 0); }
function tourCart(on) { const a = openAdvent(); if (!a) return; const A = 'a:' + a.id; S.ui.cart[A] = null; if (on) { const p = activeProducts().find(x => !x.variants.length && x.price !== null && !x.tiers.length); if (p) { const c = getCart(A); c.lines.push({ key: 'tour', pid: p.id, vid: '', add: [], addP: 0, t: [], unit: p.price, name: p.name, qty: 2 }); } } save(); }
const TOUR = [
  { t: 'Drei Bereiche', x: 'Unten wechselst du zwischen Markt, Adventsverkauf und Produkte & Preise. Oben links geht es zurück, oben rechts ist das Zahnrad.', go: () => tourGo('markt'), sel: 'nav.bottom' },
  { t: 'Markt starten', x: 'So startest du einen Markt: Name (gespeicherte Namen erscheinen als Knöpfe), erster Markttag, Wechselgeld und woher die Ware kommt.', go: () => { tourGo('markt'); if (!openMarket()) ACT.marketStart(); }, sel: '#sheet .panel' },
  { t: 'Abgeschlossene Märkte', x: 'Nach dem Kassensturz landen Märkte hier, mit „Liste nach Tagen“ und „Liste Finanzamt“ als PDF. „Mehr …“ zeigt Verkäufe und Verlauf, dort kannst du einen Markt auch wieder öffnen oder löschen.', go: () => tourGo('markt'), sel: () => document.querySelector('#main [data-act=pdfMarketDetail]')?.closest('.card') },
  { t: 'Verkaufen', x: 'Im Adventsverkauf (und genauso auf dem Markt): Jede Kachel ist ein Produkt. Antippen legt es in den Warenkorb, die Zahl rechts oben ist der Bestand.', go: () => { tourCart(false); tourGo('advent', 'kasse'); }, sel: '#main .grid' },
  { t: 'Ausführungen und Mengenpreise', x: 'Hat ein Produkt Größen oder Optionen, öffnet sich diese Auswahl. Mengenpreise und Aufpreise (z. B. lackiert) stehen gleich dabei.', go: () => { tourGo('advent', 'kasse'); const p = activeProducts().find(x => x.variants.length >= 2); if (p) openPicker('a:' + openAdvent().id, p); }, sel: '#sheet .panel' },
  { t: 'Kassieren: Summe', x: 'Das Kassieren-Fenster. Tipp auf die große Summe, um einen Rabatt zu geben. Mit − und + änderst du die Mengen.', go: () => { tourGo('advent', 'kasse'); tourCart(true); render(); openCheckout('a:' + openAdvent().id); }, sel: '#sheet #tot' },
  { t: 'Aufrunden und Trinkgeld', x: 'Sagt jemand „Machen Sie 55“, tippst du hier 55 ein. Die App rechnet das Trinkgeld aus.', sel: '#sheet #tip' },
  { t: 'Gegeben und Rückgeld', x: 'Schnellknöpfe oder eigener Betrag. Das Rückgeld steht dann groß darunter. Die Reihenfolge ist egal.', sel: '#sheet .qbtns' },
  { t: 'Kassenstand und Wechselgeld', x: 'So viel Bargeld sollte in der Kasse sein. Antippen, um das Wechselgeld zu ändern, mit Datum und Verlauf.', go: () => { tourCart(false); tourGo('advent', 'kasse'); }, sel: '[data-act=floatEdit]' },
  { t: 'Bons', x: 'Alle Verkäufe nach Tagen. Einen Bon antippen, um ihn zu ändern oder zu löschen. Der Bestand rechnet sich automatisch mit.', go: () => { tourGo('advent', 'kasse'); openBons('a:' + openAdvent().id); }, sel: '#sheet .list' },
  { t: 'Woche abschließen', x: 'Meist samstags. Danach gibt es die zwei Wochenlisten als PDF.', go: () => tourGo('advent', 'kasse'), sel: '[data-act=weekClose]' },
  { t: 'Wochenlisten', x: 'Alle Wochen mit ihren PDFs: „Mit Produkten“ und „Tagessummen“. Hier kannst du auch Daten ändern und Wochen löschen.', go: () => { tourGo('advent', 'kasse'); ACT.weekLists({ dataset: {} }); }, sel: '#sheet .card' },
  { t: 'Bestand', x: 'Jedes Produkt mit seiner Stückzahl. „+“ zählt eins dazu (hergestellt), Antippen der Zeile für mehr, weniger oder Korrekturen.', go: () => tourGo('advent', 'bestand'), sel: '#main .list' },
  { t: 'Mehrere erfassen', x: 'Anfangsbestand oder frisch Hergestelltes gleich in einem Rutsch eintragen.', go: () => { tourGo('advent', 'bestand'); openBulk('a:' + openAdvent().id, 'made'); }, sel: '#sheet .panel' },
  { t: 'Verlauf', x: 'Jede Bestandsänderung und jeder Verkauf mit Datum und Uhrzeit. Einen Eintrag antippen, um ihn zu korrigieren.', go: () => { tourGo('advent', 'bestand'); openHistory('a:' + openAdvent().id); }, sel: '#sheet .list' },
  { t: 'Bilanz', x: 'Einnahmen pro Woche, Ausgaben (Kategorien frei benennbar) und der Gewinn.', go: () => tourGo('advent', 'bilanz'), sel: () => document.querySelector('[data-inp=examt]')?.closest('.card') },
  { t: 'Adventsverkauf verwalten', x: 'Bearbeiten, Wochen, alle Verkäufe, Verlauf, Bilanz-PDF, abschließen, wieder öffnen oder löschen: alles an einem Ort.', go: () => { tourGo('advent', 'bilanz'); ACT.adventInfo({ dataset: { id: openAdvent().id } }); }, sel: '#sheet .panel' },
  { t: 'Produkte und Preise', x: 'Die Preisliste. Ein Produkt antippen, um es zu bearbeiten. „＋ Neu“ legt ein neues an.', go: () => tourGo('produkte'), sel: '#main .list' },
  { t: 'Produkt bearbeiten', x: 'Name, Preis (leer = wird beim Verkauf abgefragt), Ausführungen, Aufpreis-Optionen und Mengenpreise. „Streichen“ nimmt es aus der Kasse, alte Verkäufe bleiben erhalten.', go: () => { tourGo('produkte'); const p = activeProducts().find(x => x.addons.length) || activeProducts()[0]; openProduct(p); }, sel: '#sheet .panel' },
  { t: 'Zahnrad', x: 'Hilfe (Anleitung, Tour, Tutorial-Kampagne, Übungsmodus), Zahlungsarten, FAQ für die Markthilfe, Datensicherung und Updates.', go: () => { tourGo('produkte'); ACT.settings(); }, sel: '#sheet .card' },
];
ACT.tour = () => {
  closeAll();
  if (!PRACTICE) { confirmSheet('Tour starten?', 'Die Tour läuft im <b>Übungsmodus</b>, damit sie jedes Fenster wirklich öffnen kann. Deine echten Daten bleiben unberührt.', 'Tour starten', () => startPractice(true)); return; }
  setTimeout(() => startTour(0), 150);
};
let tourState = null;
function startTour(i) { tourState = { i }; let el = document.getElementById('tour'); if (!el) { el = document.createElement('div'); el.id = 'tour'; document.body.appendChild(el); } showTourStep(); }
function endTour() { document.getElementById('tour')?.remove(); tourState = null; tourCart(false); closeAll(); render(); window.scrollTo(0, 0); }
function showTourStep() {
  const st = TOUR[tourState.i]; const el = document.getElementById('tour'); el.innerHTML = '<div style="position:fixed;inset:0;z-index:70"></div>';
  try { st.go && st.go(); } catch (e) { console.error(e); }
  setTimeout(() => {
    const target = typeof st.sel === 'function' ? st.sel() : document.querySelector(st.sel);
    if (target && !target.closest('nav.bottom')) { const r0 = target.getBoundingClientRect(); if (r0.top < 70 || r0.bottom > window.innerHeight - 70) target.scrollIntoView({ block: 'nearest' }); }
    setTimeout(() => {
      const r = target ? target.getBoundingClientRect() : null; const last = tourState.i === TOUR.length - 1; const sheet = sheetIsOpen();
      const box = r ? { l: Math.max(4, r.left - 6), t: Math.max(4, r.top - 6), w: Math.min(window.innerWidth - 8, r.width + 12), h: Math.min(window.innerHeight - 8, r.height + 12) } : null;
      const spot = box ? `<div style="position:fixed;left:${box.l}px;top:${box.t}px;width:${box.w}px;height:${box.h}px;border-radius:14px;box-shadow:0 0 0 9999px rgba(30,22,10,.6);border:3px solid #E2A72E;pointer-events:none"></div>` : '<div style="position:fixed;inset:0;background:rgba(30,22,10,.6)"></div>';
      const spaceTop = box ? box.t : 0, spaceBot = box ? window.innerHeight - (box.t + box.h) : 0;
      const pos = !box ? 'top:30%' : spaceBot > 200 ? `top:${box.t + box.h + 10}px` : spaceTop > 200 ? `bottom:${window.innerHeight - box.t + 10}px` : (sheet ? 'top:10px' : 'bottom:90px');
      el.innerHTML = `<div style="position:fixed;inset:0;z-index:70"></div><div style="position:fixed;inset:0;z-index:71;pointer-events:none">${spot}</div>
        <div style="position:fixed;left:12px;right:12px;${pos};z-index:72;background:var(--card);border-radius:16px;padding:14px 16px;box-shadow:0 8px 30px #0006;max-width:520px;margin:auto">
          <div class="row"><b class="grow" style="font-size:17px">${esc(st.t)}</b><span class="mute small">${tourState.i + 1} / ${TOUR.length}</span></div>
          <p style="margin:6px 0 12px">${esc(st.x)}</p>
          <div class="btns"><button class="btn sm g" id="tx">Beenden</button><span style="flex:1"></span>${tourState.i ? '<button class="btn sm" id="tb">Zurück</button>' : ''}<button class="btn sm p" id="tn">${last ? 'Fertig' : 'Weiter'}</button></div>
          ${last ? '<p class="mute small" style="margin:10px 0 0">Lust auf mehr? In der <b>Tutorial-Kampagne</b> (Zahnrad → Hilfe) probierst du alles selbst aus und sammelst Sterne.</p>' : ''}
        </div>`;
      el.querySelector('#tx').onclick = endTour;
      el.querySelector('#tn').onclick = () => { if (last) endTour(); else { tourState.i++; showTourStep(); } };
      el.querySelector('#tb')?.addEventListener('click', () => { tourState.i--; showTourStep(); });
    }, 120);
  }, 260);
}
window.addEventListener('resize', () => { if (tourState) showTourStep(); });

/* ---------------- Anleitung ---------------- */
const GUIDE = [
  ['Überblick', `<p>Die App hat drei Bereiche, unten in der Leiste:</p><ul><li><b>Markt</b>: Verkauf auf Märkten, mit eigenem Kassensturz und zwei PDF-Listen.</li><li><b>Adventsverkauf</b>: Verkauf über mehrere Wochen, mit Wochenlisten und Bilanz.</li><li><b>Produkte &amp; Preise</b>: die Preisliste für alles.</li></ul><p>Oben rechts im <b>Zahnrad</b> stehen Einstellungen, Datensicherung und diese Hilfe. Mit dem <b>Pfeil oben links</b> oder der Zurück-Taste des Handys geht es einen Schritt zurück. Alle Daten liegen nur auf diesem Handy, sie brauchen kein Internet.</p>`],
  ['Einen Markt machen', `<ol><li><b>Markt → „Markt starten“</b>: Name (gespeicherte Namen erscheinen als Knöpfe), ersten Markttag und Wechselgeld eintragen. Läuft gerade der Adventsverkauf, wählst du, ob die Ware <b>aus dem Adventsbestand</b> kommt oder eine <b>eigene Bestandsliste</b> bekommt.</li><li><b>Ware einpacken</b>: Mit + und − zählst du, was mitkommt. Nachschub an Tag 2 geht genauso über „Ware einpacken / Nachschub“, er wird mit „Tag 2“ vermerkt.</li><li><b>Verkauf</b>: verkaufen (siehe „Verkaufen und kassieren“).</li><li><b>Bestand → „Markt abschließen …“</b> öffnet den <b>Kassensturz</b>: Name und Datum prüfen (bei Bedarf ändern), verkaufte Ware, Einnahmen, Kassenstand. Gezähltes Bargeld eintragen zeigt eine Differenz. Den Restbestand kannst du abhaken.</li><li><b>„Kassensturz abschließen“</b>: Rest-Ware geht automatisch zurück in den Adventsbestand (falls sie von dort kam). Danach gibt es die <b>Liste nach Tagen</b> und die <b>Liste fürs Finanzamt</b> als PDF.</li></ol><p>Abgeschlossene Märkte stehen unter „Abgeschlossene Märkte“. Über <b>„Mehr …“</b> siehst du alle Verkäufe und den Verlauf, öffnest den Markt wieder oder löschst ihn.</p>`],
  ['Verkaufen und kassieren', `<ul><li><b>Kachel antippen</b> legt das Produkt in den Warenkorb. Die Zahl rechts oben ist der Bestand, „×2“ unten zeigt, wie viele im Warenkorb liegen.</li><li><b>Ausführungen und Optionen</b> (klein/groß, mit Glas, lackiert) öffnen eine Auswahl. <b>Mengenpreise</b> (z. B. 5 Mini-Sterne für 20 €) rechnet die App automatisch.</li><li><b>„Nur vorrätige“ / „Alle Produkte“</b>: zeigt nur, was im Bestand ist, oder alles.</li><li><b>„Freier Betrag“</b>: für etwas, das nicht in der Liste steht.</li><li>Ist etwas laut Bestand nicht mehr da, warnt die App, bucht aber trotzdem.</li></ul><p>Unten erscheint der grüne Balken <b>„Kassieren“</b>:</p><ul><li><b>Summe antippen</b>: neuen Betrag eingeben, z. B. für einen Rabatt.</li><li><b>„Aufrunden / Trinkgeld“</b>: Sagt jemand „Machen Sie 55“, tippst du 55 ein, die App rechnet das Trinkgeld aus. Oder du gibst das Trinkgeld direkt ein.</li><li><b>Gegeben</b>: Schnellknöpfe oder eigener Betrag, das Rückgeld steht groß da. Die Reihenfolge ist egal, „Gegeben“ bleibt auch beim späteren Aufrunden stehen.</li><li><b>„Fertig · … buchen“</b>: gebucht, die Ware ist vom Bestand abgezogen. Direkt danach geht noch „Rückgängig“.</li></ul><p><b>Bons</b> (Knopf über den Kacheln oder „Heute“ antippen): einen Bon antippen, um Menge, Summe, Trinkgeld, Uhrzeit oder Zahlungsart zu ändern oder ihn zu löschen.</p><p><b>Kassenstand antippen</b>: Wechselgeld ändern. Die App merkt sich, wann es zuletzt geändert wurde, und zeigt den Verlauf.</p>`],
  ['Adventsverkauf', `<ol><li><b>„Adventsverkauf starten“</b>: Bezeichnung, ersten Verkaufstag und Wechselgeld eintragen. Danach erfasst du den <b>Anfangsbestand</b>.</li><li><b>Bestand</b>: „+“ zählt eins dazu (hergestellt). „Mehrere erfassen“ für mehrere Sachen auf einmal. Eine Zeile antippen für Abgänge („Anderweitig verkauft“, „Sonstiges“) oder Korrekturen.</li><li><b>Verkauf</b>: Kasse wie beim Markt. Oben steht die laufende Woche.</li><li><b>„Woche … abschließen“</b> (meist samstags): letzten Tag wählen, danach gibt es zwei PDFs: <b>„Adventsverkauf Woche X“</b> mit Produkten nach Tagen und <b>„Woche X“</b> nur mit Tagessummen.</li><li><b>„Listen“</b>: alle Wochen mit ihren PDFs. Dort kannst du auch Daten ändern, eine abgeschlossene Woche löschen oder in der laufenden Woche die Verkäufe löschen.</li><li><b>Bilanz</b>: Einnahmen pro Woche, Ausgaben (Kategorien frei benennbar, hinzufügen oder löschen) und Gewinn. Dazu gezähltes Bargeld und Wechselgeld.</li><li><b>„Bearbeiten, löschen …“</b>: Bezeichnung, Starttag und Wechselgeld ändern, alle Verkäufe und den Verlauf ansehen, <b>abschließen</b>, <b>wieder öffnen</b> oder <b>löschen</b>.</li></ol><p>Abgeschlossene Adventsverkäufe stehen unter „Frühere Adventsverkäufe“. Über <b>„Mehr …“</b> gibt es dieselben Möglichkeiten wie bei den Märkten.</p>`],
  ['Bestand und Verlauf', `<ul><li>Jede Änderung wird mit <b>Datum und Uhrzeit</b> gespeichert: hergestellt, eingepackt, zurück, verkauft, korrigiert.</li><li><b>„Verlauf“</b> zeigt alles nach Tagen, mit Filter für Zugänge, Abgänge und Verkäufe. Einen Eintrag antippen, um Anzahl, Zeit, Grund oder Notiz zu ändern oder ihn zu löschen.</li><li>Kommt ein Markt aus dem Adventsbestand, wird beim Einpacken dort abgezogen, und der Rest kommt beim Kassensturz automatisch zurück.</li><li>Rote Zahlen bedeuten, dass laut App mehr verkauft als vorhanden ist. Dann am besten mit einer Korrektur nachbuchen.</li></ul>`],
  ['Produkte und Preise', `<ul><li>Ein Produkt antippen, um es zu bearbeiten. <b>„＋ Neu“</b> legt ein neues an.</li><li><b>Preis leer lassen</b>: Die Kasse fragt beim Verkauf nach dem Betrag (z. B. bei der Urne).</li><li><b>Ausführungen</b>: jede mit eigenem Preis und eigenem Bestand (klein/groß, mit/ohne Glas).</li><li><b>Aufpreis-Optionen</b>: z. B. „lackiert +22 €“, wählbar beim Verkauf.</li><li><b>Mengenpreise</b>: z. B. 5 Stück für 20 €.</li><li><b>„Streichen“</b>: Das Produkt verschwindet aus Liste und Kasse, alte Verkäufe bleiben vollständig. Unter „Gestrichene Produkte“ holst du es zurück.</li><li>Preisänderungen gelten ab sofort. Schon gebuchte Verkäufe behalten ihren alten Preis, und auch Updates ändern deine Preise nicht.</li></ul>`],
  ['Markthilfe (zweites Handy)', `<ol><li>Die Helferin installiert die App „Markthilfe“. Im laufenden Markt tippst du oben auf <b>„Markthilfe → QR zeigen“</b>, sie scannt den Code und hat Preisliste, Bestand, Kasse und FAQ.</li><li>Sie verkauft auf ihrem Handy. Ändern kann sie nichts, Korrekturen laufen über dich.</li><li><b>Abgleich</b>: Sie tippt auf „An Haupthandy senden“, du auf <b>„Scannen“</b>. Die Verkäufe kommen mit der Uhrzeit des Verkaufs in deine Kasse. Danach zeigst du ihr den neuen QR, damit ihr Bestand wieder stimmt. Doppelt scannen schadet nicht.</li><li>Die Codes wechseln automatisch. Einfach draufhalten, bis alle Punkte grün sind. Notfalls über „Foto aufnehmen“.</li><li><b>Notizen</b> der Markthilfe (z. B. E-Mail-Adressen fürs Kursprogramm) erscheinen bei dir oben als Hinweis, bis du sie löschst.</li><li>Verkäufe der Markthilfe sind in den <b>Bons</b>, im geöffneten Bon und im Verlauf mit <b>„📱 Name“</b> markiert. Den Namen trägt die Helferin beim ersten Verbinden ein.</li><li><b>Erinnerung zum Abgleich:</b> Solange eine Markthilfe verbunden ist, erinnern beide Handys nach einer bestimmten Zahl verkaufter Stück an den Abgleich (Hinweis oben im Markt). Die Zahl stellst du im Zahnrad unter „Markthilfe: Erinnerung zum Abgleich“ ein, voreingestellt sind 5 Stück, „aus“ geht auch. Fällt bei der Markthilfe ein Produkt auf 0, erinnert sie sofort.</li><li><b>Am Ende</b>: erst ihren letzten Code scannen, dann den Kassensturz machen und ihr den <b>„Abschluss-QR für die Markthilfe“</b> zeigen. Danach löscht sich die Markthilfe.</li></ol><p>Die <b>FAQ</b> für die Markthilfe bearbeitest du im Zahnrad.</p>`],
  ['Übungsmodus', `<p>Zum Ausprobieren ohne Risiko: <b>Zahnrad → „Übungsmodus“</b>. Tutorial-Kampagne und Tour starten ihn automatisch. Die App wechselt in eine Übungs-Kopie mit Beispieldaten (laufender Adventsverkauf, abgeschlossener Markt, eine Notiz).</p><ul><li>Oben steht dauerhaft <b>„Übungsmodus“</b>. Alles funktioniert wie echt, auch die PDFs.</li><li>Deine <b>echten Daten bleiben unberührt</b> und warten im Hintergrund.</li><li><b>„Beenden“</b> (oben im Hinweis oder im Zahnrad) löscht die Übung, danach siehst du wieder deine echten Daten.</li><li>Ideal für Testdurchläufe, danach muss man nichts aufräumen.</li></ul>`],
  ['Tutorial-Kampagne und Tour', `<p><b>Tutorial-Kampagne</b> (Zahnrad → Hilfe): Die App lernst du spielerisch kennen. In 10 Missionen sagt sie dir, was du tun sollst, und du machst es gleich selbst, im Übungsmodus mit Beispieldaten.</p><ul><li>Oben steht die <b>Missionskarte</b> mit der aktuellen Aufgabe. Die App merkt selbst, wann du sie erledigt hast.</li><li>Kommst du nicht weiter: <b>„💡 Tipp“</b> markiert die richtige Stelle, bei Aufgaben mit mehreren Teilen alle noch offenen Stellen auf einmal. Tipps kommen nur, wenn du den Knopf drückst. Die App scrollt nur einmal dorthin, danach kannst du frei scrollen. Liegt die Stelle außerhalb des Bildschirms, zeigt ein goldener Wegweiser „💡 Tipp ist weiter unten ↓“. Antippen springt hin.</li><li>Für jede Mission gibt es bis zu <b>3 Sterne</b>. Überspringen und viele Tipps kosten Sterne. Wiederholen geht jederzeit.</li><li>Die Missionen sind frei wählbar, <b>empfohlen</b> ist die Reihenfolge von oben nach unten. Wer alle schafft, bekommt eine <b>Urkunde</b>. 🏆</li><li>Mit dem × auf der Karte pausierst du, der Fortschritt bleibt.</li></ul><p>Die Markthilfe-Mission funktioniert mit nur einem Handy, der Code der Markthilfe wird dabei simuliert.</p><p><b>Geführte Tour</b>: Die App öffnet nacheinander alle wichtigen Fenster und markiert, was wo ist. Mit „Weiter“ tippst du dich durch. Auch sie läuft im Übungsmodus.</p>`],
  ['Einstellungen, Sicherung und Updates', `<ul><li><b>Zahlungsarten</b>: Karte und PayPal einschalten. Dann fragt die Kasse nach. Ist nur Bar aktiv, fragt sie nicht.</li><li><b>Datensicherung</b>: „Sicherung speichern“ legt eine Datei ab (Herunterladen oder Teilen). Mit „Sicherung laden“ holst du sie zurück, z. B. auf ein neues Handy. Am besten nach jedem Markt sichern.</li><li><b>Updates</b>: Erscheint „Neue Version ist da“, einfach auf „Jetzt laden“ tippen. Oder im Zahnrad auf „Nach Update suchen“. Deine Daten bleiben dabei erhalten.</li><li><b>PDFs</b> lassen sich herunterladen, teilen oder öffnen und drucken.</li></ul>`],
];
ACT.guide = () => openSheet(() => ({
  html: `<h2>Anleitung</h2><p class="mute small">Tipp auf ein Kapitel, um es aufzuklappen.</p>
    ${GUIDE.map(([t, b], i) => `<details class="card" style="padding:0"${i === 0 ? ' open' : ''}><summary style="padding:14px;font-weight:700;cursor:pointer">${t}</summary><div class="guide" style="padding:0 14px 12px">${b}</div></details>`).join('')}
    <div class="btns"><button class="btn sm" id="gt">Geführte Tour starten</button>${PRACTICE ? '' : '<button class="btn sm a" id="gp">Im Übungsmodus ausprobieren</button>'}</div>
    <button class="btn g wide" data-act="close" style="margin-top:8px">Schließen</button>`,
  mount: p => { p.querySelector('#gt').onclick = () => ACT.tour(); p.querySelector('#gp')?.addEventListener('click', () => { closeAll(); ACT.practiceStart(); }); },
}), { full: true });

/* Tour automatisch starten, wenn sie beim Übungsstart gewünscht war */
try { if (PRACTICE && localStorage.getItem('msv-tour') === '1') { localStorage.removeItem('msv-tour'); setTimeout(() => startTour(0), 500); } } catch (e) { }
