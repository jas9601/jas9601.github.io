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
  try { localStorage.removeItem('msv-uebung-v1'); localStorage.removeItem('msv-modus'); localStorage.removeItem('msv-tour'); } catch (e) { }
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

/* ---------------- Geführte Tour ---------------- */
const TOUR = [
  { tab: 'markt', sel: 'nav.bottom [data-tab=markt]', t: 'Markt', x: 'Hier verkaufst du auf Märkten. Unten wechselst du jederzeit zwischen den drei Bereichen der App.' },
  { tab: 'markt', sel: '[data-act=marketStart]', t: 'Markt starten', x: 'Name, erster Markttag und Wechselgeld eintragen. Danach packst du die Ware ein, und schon geht der Verkauf los.' },
  { tab: 'markt', sel: '#main .sec', t: 'Abgeschlossene Märkte', x: 'Nach dem Kassensturz landen Märkte hier, mit der Liste nach Tagen und der Liste fürs Finanzamt. Über „Mehr …“ öffnest du einen Markt wieder oder löschst ihn.' },
  { tab: 'advent', sub: 'kasse', sel: 'nav.bottom [data-tab=advent]', t: 'Adventsverkauf', x: 'Der Adventsverkauf läuft über mehrere Wochen. Hier gibt es drei Reiter: Bestand, Verkauf und Bilanz.' },
  { tab: 'advent', sub: 'kasse', sel: '#main .grid', t: 'Verkaufen', x: 'Jede Kachel ist ein Produkt. Antippen legt es in den Warenkorb, die Zahl rechts oben ist der Bestand. Bei Ausführungen (klein/groß, mit Glas …) öffnet sich eine Auswahl.' },
  { tab: 'advent', sub: 'kasse', sel: '[data-act=floatEdit]', t: 'Kassenstand', x: 'So viel Bargeld sollte in der Kasse sein. Antippen, um das Wechselgeld zu ändern, falls am Anfang ein falscher Betrag eingetragen wurde.' },
  { tab: 'advent', sub: 'kasse', sel: '.kpi [data-act=bons]', t: 'Bons', x: 'Alle Verkäufe von heute. Einen Bon antippen, um ihn zu ändern oder zu löschen. Der Bestand rechnet sich automatisch mit.' },
  { tab: 'advent', sub: 'kasse', sel: '[data-act=weekClose]', t: 'Woche abschließen', x: 'Meist samstags: Woche abschließen, danach gibt es die beiden Wochenlisten als PDF. Unter „Listen“ findest du alle Wochen.' },
  { tab: 'advent', sub: 'bestand', sel: '[data-act=bulk]', t: 'Bestand', x: 'Hergestellte Ware trägst du hier ein, gleich mehrere Sachen auf einmal. Das „+“ an einer Zeile zählt eins dazu, Antippen der Zeile öffnet mehr Möglichkeiten.' },
  { tab: 'advent', sub: 'bestand', sel: '[data-act=history]', t: 'Verlauf', x: 'Jede Bestandsänderung und jeder Verkauf mit Datum und Uhrzeit. Einen Eintrag antippen, um ihn zu korrigieren.' },
  { tab: 'advent', sub: 'bilanz', sel: '[data-act=adventInfo]', t: 'Bilanz', x: 'Einnahmen, Ausgaben und Gewinn. Hier bearbeitest du den Adventsverkauf, schließt ihn ab, öffnest ihn wieder oder löschst ihn.' },
  { tab: 'produkte', sel: 'nav.bottom [data-tab=produkte]', t: 'Produkte und Preise', x: 'Die Preisliste: Preise ändern, neue Produkte anlegen, Ausführungen, Aufpreise (z. B. lackiert) und Mengenpreise (5 für 20 €).' },
  { tab: 'produkte', sel: '[data-act=settings]', t: 'Zahnrad', x: 'Zahlungsarten, FAQ für die Markthilfe, Datensicherung, Updates und diese Hilfe mit Anleitung, Tour und Übungsmodus.' },
];
ACT.tour = () => { closeAll(); setTimeout(() => startTour(0), 120); };
let tourState = null;
function startTour(i) {
  tourState = { i }; let el = document.getElementById('tour');
  if (!el) { el = document.createElement('div'); el.id = 'tour'; document.body.appendChild(el); }
  showTourStep();
}
function endTour() { const el = document.getElementById('tour'); if (el) el.remove(); tourState = null; render(); window.scrollTo(0, 0); }
function showTourStep() {
  const st = TOUR[tourState.i]; const el = document.getElementById('tour');
  S.ui.tab = st.tab; if (st.sub) S.ui.sub[st.tab] = st.sub; render();
  const target = document.querySelector(st.sel);
  if (target && target.getBoundingClientRect().top > window.innerHeight - 120 && !target.closest('nav.bottom')) target.scrollIntoView({ block: 'center' });
  else if (target && !target.closest('nav.bottom') && target.getBoundingClientRect().top < 90) target.scrollIntoView({ block: 'center' });
  requestAnimationFrame(() => {
    const r = target ? target.getBoundingClientRect() : null; const last = tourState.i === TOUR.length - 1;
    const spot = r ? `<div style="position:fixed;left:${r.left - 6}px;top:${r.top - 6}px;width:${r.width + 12}px;height:${r.height + 12}px;border-radius:14px;box-shadow:0 0 0 9999px rgba(30,22,10,.62);border:3px solid #fff;pointer-events:none;transition:all .2s"></div>` : '<div style="position:fixed;inset:0;background:rgba(30,22,10,.62)"></div>';
    const below = !r || r.top + r.height / 2 < window.innerHeight / 2;
    const pos = !r ? 'top:30%' : below ? `top:${Math.min(r.bottom + 16, window.innerHeight - 260)}px` : `bottom:${Math.min(window.innerHeight - r.top + 16, window.innerHeight - 120)}px`;
    el.innerHTML = `<div style="position:fixed;inset:0;z-index:70" id="tourblock"></div><div style="position:fixed;inset:0;z-index:71;pointer-events:none">${spot}</div>
      <div style="position:fixed;left:12px;right:12px;${pos};z-index:72;background:var(--card);border-radius:16px;padding:14px 16px;box-shadow:0 8px 30px #0005;max-width:520px;margin:auto">
        <div class="row"><b class="grow" style="font-size:17px">${esc(st.t)}</b><span class="mute small">${tourState.i + 1} / ${TOUR.length}</span></div>
        <p style="margin:6px 0 12px">${esc(st.x)}</p>
        <div class="btns"><button class="btn sm g" id="tx">Beenden</button><span style="flex:1"></span>${tourState.i ? '<button class="btn sm" id="tb">Zurück</button>' : ''}<button class="btn sm p" id="tn">${last ? 'Fertig' : 'Weiter'}</button></div>
        ${last ? `<div style="margin-top:10px">${PRACTICE ? '<p class="mute small" style="margin:0">Du bist im Übungsmodus. Probier jetzt alles aus, es ist nichts echt.</p>' : '<button class="btn sm a wide" id="tp">Jetzt im Übungsmodus ausprobieren</button>'}</div>` : ''}
      </div>`;
    el.querySelector('#tx').onclick = endTour;
    el.querySelector('#tn').onclick = () => { if (last) endTour(); else { tourState.i++; showTourStep(); } };
    el.querySelector('#tb')?.addEventListener('click', () => { tourState.i--; showTourStep(); });
    el.querySelector('#tp')?.addEventListener('click', () => { endTour(); startPractice(false); });
  });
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
  ['Markthilfe (zweites Handy)', `<ol><li>Die Helferin installiert die App „Markthilfe“. Im laufenden Markt tippst du oben auf <b>„Markthilfe → QR zeigen“</b>, sie scannt den Code und hat Preisliste, Bestand, Kasse und FAQ.</li><li>Sie verkauft auf ihrem Handy. Ändern kann sie nichts, Korrekturen laufen über dich.</li><li><b>Abgleich</b>: Sie tippt auf „An Haupthandy senden“, du auf <b>„Scannen“</b>. Die Verkäufe kommen mit der Uhrzeit des Verkaufs in deine Kasse. Danach zeigst du ihr den neuen QR, damit ihr Bestand wieder stimmt. Doppelt scannen schadet nicht.</li><li>Die Codes wechseln automatisch. Einfach draufhalten, bis alle Punkte grün sind. Notfalls über „Foto aufnehmen“.</li><li><b>Notizen</b> der Markthilfe (z. B. E-Mail-Adressen fürs Kursprogramm) erscheinen bei dir oben als Hinweis, bis du sie löschst.</li><li><b>Am Ende</b>: erst ihren letzten Code scannen, dann den Kassensturz machen und ihr den <b>„Abschluss-QR für die Markthilfe“</b> zeigen. Danach löscht sich die Markthilfe.</li></ol><p>Die <b>FAQ</b> für die Markthilfe bearbeitest du im Zahnrad.</p>`],
  ['Übungsmodus', `<p>Zum Ausprobieren ohne Risiko: <b>Zahnrad → „Übungsmodus“</b>. Die App wechselt in eine Übungs-Kopie mit Beispieldaten (laufender Adventsverkauf, abgeschlossener Markt, eine Notiz).</p><ul><li>Oben steht dauerhaft <b>„Übungsmodus“</b>. Alles funktioniert wie echt, auch die PDFs.</li><li>Deine <b>echten Daten bleiben unberührt</b> und warten im Hintergrund.</li><li><b>„Beenden“</b> (oben im Hinweis oder im Zahnrad) löscht die Übung, danach siehst du wieder deine echten Daten.</li><li>Ideal für Testdurchläufe, danach muss man nichts aufräumen.</li></ul>`],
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
