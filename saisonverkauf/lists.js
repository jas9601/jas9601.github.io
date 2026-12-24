'use strict';
/* ===== Markt- & Saisonverkauf · PDF-Listen ===== */
function pdfFoot(doc) {
  doc.pages.forEach((pg, i) => { doc.cur = pg; doc.text(50, doc.H - 30, `Erstellt am ${dFull(dayStr())} · Markt- & Saisonverkauf`, { size: 8, color: [0.45, 0.45, 0.45] }); doc.text(doc.W - 50, doc.H - 30, `Seite ${i + 1} von ${doc.pages.length}`, { size: 8, align: 'right', color: [0.45, 0.45, 0.45] }); });
}
function payLine(doc, x, y, st, sales) {
  if (!anyNonCash(sales)) return y;
  doc.text(x, y, 'davon ' + ['bar', 'karte', 'paypal'].filter(k => st.pay[k]).map(k => PAYNAME[k] + ' ' + eur(st.pay[k])).join(' · '), { size: 9 }); return y + 14;
}
const itemText = (n, it) => it.qty > 1 && it.uniform ? `${it.qty} ${n} à ${eur(it.unit)}` : `${it.qty} ${n}`;

/* ---- Adventsverkauf: Woche mit Produkten (wie die bisherige Papierliste) ---- */
function pdfWeekDetail(a, n) {
  const ss = salesOf('a:' + a.id).filter(s => s.week === n); const st = stats(ss); const w = a.weeks.find(x => x.n === n);
  const doc = new PdfDoc(); const cx = doc.W / 2;
  doc.text(doc.W - 50, 50, 'Woche ' + n, { size: 14, bold: true, align: 'right' });
  doc.text(cx, 78, 'EINNAHMEN', { size: 15, bold: true, align: 'center' });
  doc.text(cx, 100, `${a.title.toUpperCase()} · WOCHE ${n}`, { size: 13, bold: true, align: 'center' });
  doc.text(cx, 118, weekRange(a, w), { size: 10, align: 'center' });
  const t = new PdfTable(doc, { y: 136, title: `${a.title} · Woche ${n}`, cols: [{ w: 78, head: 'TAG' }, { w: 237, head: 'VERKAUFT' }, { w: 80, head: 'PREIS', align: 'right' }, { w: 100, head: 'EINNAHMEN TAG', align: 'right' }] });
  if (!st.days.size) t.row(['', 'Keine Verkäufe in dieser Woche']);
  for (const [day, D] of st.days) {
    const rows = sortedItems(D.items).map(([nm, it]) => [itemText(nm, it), eur(it.amount)]);
    if (D.disc) rows.push(['Rabatt', eur(-D.disc)]);
    rows.forEach((r, i) => t.row([i === 0 ? dShort(day) : '', r[0], r[1], i === rows.length - 1 ? { t: eur(D.total), bold: true } : '']));
    t.rule();
  }
  if (st.tip) { t.row(['', 'Trinkgeld', eur(st.tip), { t: eur(st.tip), bold: true }]); t.rule(); }
  t.row(['', { t: 'Gesamt', bold: true }, '', { t: eur(st.gross), bold: true }], { shade: true, h: 22 }); t.end();
  payLine(doc, 50, t.y + 16, st, ss);
  pdfFoot(doc);
  saveFile(doc.bytes(), fileSafe(`${a.title} Woche ${n} Produkte`) + '.pdf', 'application/pdf');
}
/* ---- Adventsverkauf: Woche nur mit Tagessummen ---- */
function pdfWeekSum(a, n) {
  const ss = salesOf('a:' + a.id).filter(s => s.week === n); const st = stats(ss); const w = a.weeks.find(x => x.n === n);
  const doc = new PdfDoc(); const cx = doc.W / 2;
  doc.text(cx, 78, 'Woche ' + n, { size: 18, bold: true, align: 'center' });
  doc.text(cx, 100, a.title + ' · ' + weekRange(a, w), { size: 11, align: 'center' });
  const t = new PdfTable(doc, { x: 110, y: 126, title: 'Woche ' + n, size: 11, cols: [{ w: 220, head: 'VERKAUFSTAG' }, { w: 155, head: 'TAGESEINNAHMEN', align: 'right' }] });
  if (!st.days.size) t.row(['Keine Verkäufe', '']);
  for (const [day, D] of st.days) { t.row([dLong(day), eur(D.gross)], { h: 22 }); t.rule(0.5); }
  t.row([{ t: 'Gesamt', bold: true }, { t: eur(st.gross), bold: true }], { shade: true, h: 24 }); t.end();
  payLine(doc, 110, t.y + 16, st, ss);
  pdfFoot(doc);
  saveFile(doc.bytes(), fileSafe(`${a.title} Woche ${n}`) + '.pdf', 'application/pdf');
}
/* ---- Markt: nach Tagen ---- */
function pdfMarketDetail(m) {
  const ss = salesOf('m:' + m.id); const st = stats(ss); const doc = new PdfDoc();
  doc.text(50, 62, m.name, { size: 18, bold: true }); doc.text(50, 82, range(m.from, m.to) + ' · Verkaufte Produkte nach Tagen', { size: 11 });
  const t = new PdfTable(doc, { y: 102, title: m.name, cols: [{ w: 305, head: 'PRODUKT' }, { w: 70, head: 'ANZAHL', align: 'right' }, { w: 120, head: 'BETRAG', align: 'right' }] });
  if (!st.days.size) t.row(['Keine Verkäufe']);
  for (const [day, D] of st.days) {
    t.ensure(60);
    t.row([{ t: `Tag ${Math.max(1, daysBetween(m.from, day) + 1)} · ${dLong(day)}`, bold: true }, '', ''], { shade: true });
    for (const [nm, it] of sortedItems(D.items)) t.row([nm, String(it.qty), eur(it.amount)]);
    if (D.disc) t.row(['Rabatt', '', eur(-D.disc)]);
    t.row([{ t: 'Tagessumme', bold: true }, '', { t: eur(D.total), bold: true }]); t.rule();
  }
  if (st.tip) { t.row(['Trinkgeld', '', eur(st.tip)]); t.rule(); }
  t.row([{ t: 'Gesamteinnahmen', bold: true }, '', { t: eur(st.gross), bold: true }], { shade: true, h: 22 }); t.end();
  payLine(doc, 50, t.y + 16, st, ss);
  pdfFoot(doc);
  saveFile(doc.bytes(), fileSafe(`${m.name} ${range(m.from, m.to)} nach Tagen`) + '.pdf', 'application/pdf');
}
/* ---- Markt: fürs Finanzamt (gesamt, Trinkgeld in der Summe enthalten) ---- */
function pdfMarketTax(m) {
  const ss = salesOf('m:' + m.id); const st = stats(ss); const doc = new PdfDoc();
  doc.text(50, 62, m.name, { size: 18, bold: true }); doc.text(50, 82, range(m.from, m.to), { size: 11 });
  doc.text(50, 100, 'Verkaufte Produkte', { size: 11, bold: true });
  const t = new PdfTable(doc, { y: 112, title: m.name, cols: [{ w: 375, head: 'PRODUKT' }, { w: 120, head: 'ANZAHL', align: 'right' }] });
  if (!st.items.size) t.row(['Keine Verkäufe', '']);
  for (const [nm, it] of sortedItems(st.items)) t.row([nm, String(it.qty)]);
  t.rule();
  t.row([{ t: 'Gesamteinnahmen', bold: true }, { t: eur(st.gross), bold: true }], { shade: true, h: 22 }); t.end();
  payLine(doc, 50, t.y + 16, st, ss);
  pdfFoot(doc);
  saveFile(doc.bytes(), fileSafe(`${m.name} ${range(m.from, m.to)} Finanzamt`) + '.pdf', 'application/pdf');
}
/* ---- Bilanz Adventsverkauf ---- */
function pdfBilanz(a) {
  const all = salesOf('a:' + a.id); const st = stats(all); const ex = a.expenses.reduce((t, e) => t + (e.amount || 0), 0);
  const doc = new PdfDoc();
  doc.text(50, 62, 'Bilanz ' + a.title, { size: 18, bold: true }); doc.text(50, 82, range(a.start, a.end || lastDay('a:' + a.id) || dayStr()), { size: 11 });
  let t = new PdfTable(doc, { y: 104, cols: [{ w: 375, head: 'EINNAHMEN' }, { w: 120, head: 'BETRAG', align: 'right' }] });
  for (const w of a.weeks.filter(w => w.closed || all.some(s => s.week === w.n))) t.row([`Woche ${w.n} (${weekRange(a, w)})`, eur(stats(all.filter(s => s.week === w.n)).gross)]);
  t.rule(); t.row([{ t: 'Einnahmen gesamt' + (st.tip ? ` (inkl. ${eur(st.tip)} Trinkgeld)` : ''), bold: true }, { t: eur(st.gross), bold: true }], { shade: true }); t.end();
  t = new PdfTable(doc, { y: t.y + 24, cols: [{ w: 375, head: 'AUSGABEN' }, { w: 120, head: 'BETRAG', align: 'right' }] });
  for (const e of expSorted(a.expenses)) t.row([e.name, eur(e.amount || 0)]);
  t.rule(); t.row([{ t: 'Ausgaben gesamt', bold: true }, { t: eur(ex), bold: true }], { shade: true }); t.end();
  t = new PdfTable(doc, { y: t.y + 24, cols: [{ w: 375, head: 'ERGEBNIS' }, { w: 120, head: 'BETRAG', align: 'right' }] });
  t.row(['Einnahmen', eur(st.gross)]); t.row(['Ausgaben', eur(-ex)]); t.rule();
  t.row([{ t: 'Gewinn', bold: true }, { t: eur(st.gross - ex), bold: true }], { shade: true, h: 22 }); t.end();
  pdfFoot(doc);
  saveFile(doc.bytes(), fileSafe('Bilanz ' + a.title) + '.pdf', 'application/pdf');
}
ACT.pdfWeekDetail = el => pdfWeekDetail(S.advents.find(a => a.id === el.dataset.id), +el.dataset.n);
ACT.pdfWeekSum = el => pdfWeekSum(S.advents.find(a => a.id === el.dataset.id), +el.dataset.n);
ACT.pdfMarketDetail = el => pdfMarketDetail(S.markets.find(m => m.id === el.dataset.id));
ACT.pdfMarketTax = el => pdfMarketTax(S.markets.find(m => m.id === el.dataset.id));
ACT.pdfBilanz = el => pdfBilanz(S.advents.find(a => a.id === el.dataset.id));
