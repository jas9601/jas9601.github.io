'use strict';
/* ===== Tutorial-Kampagne · Missionen der Haupt-App =====
   Jede Mission bereitet ihre Übungsdaten selbst vor (setup), damit man sie frei wählen kann. */

/* ---- Hilfen ---- */
function pickP(pred, prefer) { const ps = activeProducts(); return (prefer && ps.find(p => p.name === prefer && pred(p))) || ps.find(pred) || null; }
const isSimple = p => !p.variants.length && p.price !== null && !p.tiers.length && !p.addons.length;
const PX = {
  simple: () => pickP(isSimple, 'Engel'),
  simple2: () => pickP(p => isSimple(p) && p.id !== (PX.simple() || {}).id, 'Stecklinge'),
  simple3: () => pickP(p => isSimple(p) && ![(PX.simple() || {}).id, (PX.simple2() || {}).id].includes(p.id), 'Knödelhäuschen'),
  variant: () => pickP(p => p.variants.length >= 2 && p.variants.every(v => v.price !== null) && !p.addons.length && !p.tiers.length, 'Sterne'),
  tier: () => pickP(p => p.tiers.length && !p.variants.length && p.price !== null && !p.addons.length, 'Sterne Mini'),
  addon: () => pickP(p => p.addons.length && (p.variants.length ? p.variants.every(v => v.price !== null) : p.price !== null), 'Einkaufskorb'),
  open: () => pickP(p => !p.variants.length && p.price === null, 'Urne'),
};
const A_CTX = () => { const a = openAdvent(); return a ? 'a:' + a.id : null; };
const M_CTX = () => { const m = openMarket(); return m ? 'm:' + m.id : null; };
const kOf = (p, vid) => p.id + ':' + (vid || '');
const tileSel = p => p ? `#main .tile[data-id="${p.id}"]` : null;
function ensureStock(sid, p, vid, n) { if (!p || !sid) return; const have = levels(sid).get(kOf(p, vid)) || 0; if (have < n) S.moves.push({ id: uid(), ts: nowTs(), stock: sid, from: null, pid: p.id, vid: vid || '', qty: n - have, reason: sid[0] === 'a' ? 'made' : 'add', note: 'Übung' }); }
function ensureAdvent() {
  if (openAdvent()) return; const d = demoState(); const a = d.advents[0]; const A = 'a:' + a.id;
  S.advents.push(a); S.moves.push(...d.moves.filter(m => m.stock === A)); S.sales.push(...d.sales.filter(s => s.ctx === A));
}
function campGo(tab, sub) { closeAll(); S.ui.tab = tab; if (sub) S.ui.sub[tab] = sub; S.ui.closing = null; save(); render(); window.scrollTo(0, 0); }
function clearCart(ctx) { if (ctx) S.ui.cart[ctx] = null; }
const salesIds = () => S.sales.map(s => s.id);
const newSales = (ctx, c) => S.sales.filter(s => !c.before.includes(s.id) && (!ctx || s.ctx === ctx));
const moveIds = () => S.moves.map(m => m.id);
const newMoves = c => S.moves.filter(m => !c.mBefore.includes(m.id));
const cartHas = (ctx, f) => !!ctx && getCart(ctx).lines.some(f);
const checkoutOpen = () => !!camp$('#sheet #tot') && !!camp$('#sheet #done');
const pickerOpen = p => sheetIsOpen() && sheetTitle() === p.name && !!camp$('#sheet [data-v]');
const fakeSale = (ctx, ts, items, extra = {}) => { const lines = items.map(([p, vid, q]) => { const u = unitOf(p, vid); const v = vid ? p.variants.find(x => x.id === vid) : null; const l = { pid: p.id, vid: vid || '', add: [], addP: 0, t: p.tiers.map(t => ({ ...t })), unit: u, name: p.name + (v ? ' ' + v.name : ''), qty: q, free: false }; l.amount = lineAmount(l); return l; }); const list = lines.reduce((t, l) => t + l.amount, 0); const s = { id: uid(), ts, ctx, week: ctx[0] === 'a' ? curWeek(ctxObj(ctx)).n : null, lines, list, total: list, tip: 0, pay: 'bar', given: null, ...extra }; S.sales.push(s); return s; };
const minsAgo = n => nowTs(new Date(Date.now() - n * 60000));
const nm = p => p ? '„' + esc(p.name) + '“' : '';
const bulkQ = pid => parseInt((camp$('#q_' + pid + '_') || {}).textContent) || 0; // Zahl im Fenster „Mehrere erfassen / Einpacken“
/* PDF-Namen mitschreiben, damit Missionen „PDF erstellt“ erkennen */
const _saveFile = saveFile;
saveFile = function (bytes, name, mime) { Camp.mem.lastFile = name; Camp.save(); return _saveFile(bytes, name, mime); };

const MISSIONS = [
  /* 1 ------------------------------------------------------------ */
  { id: 'start', no: 1, title: 'Erste Schritte', desc: 'Bereiche, Reiter, Zurück und Zahnrad',
    setup: () => campGo('markt'),
    steps: [
      { t: 'Willkommen! Unten in der Leiste wechselst du die Bereiche. Tipp auf <b>„Adventsverkauf“</b>.', check: () => S.ui.tab === 'advent' && !sheetIsOpen(), hint: 'nav.bottom [data-tab=advent]' },
      { t: 'Oben gibt es Reiter. Öffne den Reiter <b>„Bestand“</b>.', check: () => S.ui.tab === 'advent' && S.ui.sub.advent === 'bestand', hint: '#subnav [data-k=bestand]' },
      { t: 'Jetzt zurück: Tipp auf den <b>Pfeil oben links</b>. Auf dem Handy geht das auch mit der Zurück-Taste.', start: () => ({ len: navStack.length }), check: c => navStack.length < c.len, hint: '#back' },
      { t: 'Öffne das <b>Zahnrad</b> oben rechts.', check: () => sheetTitle() === 'Einstellungen', hint: '[data-act=settings]' },
      { type: 'info', t: 'Im Zahnrad findest du die Hilfe (Anleitung, Tour, diese Kampagne, Übungsmodus), Zahlungsarten, die FAQ für die Markthilfe und die Datensicherung. Schließ es danach einfach wieder.', button: 'Verstanden' },
    ] },
  /* 2 ------------------------------------------------------------ */
  { id: 'verkaufen', no: 2, title: 'Verkaufen', desc: 'Produkte, Ausführungen, Mengenpreis, Aufpreis, freier Preis',
    setup: mem => {
      ensureAdvent(); const A = A_CTX(); clearCart(A);
      const s = PX.simple(), v = PX.variant(), t = PX.tier(), ad = PX.addon(), o = PX.open();
      ensureStock(A, s, '', 3); if (v) ensureStock(A, v, v.variants[0].id, 3); if (t) ensureStock(A, t, '', t.tiers[0].qty + 2);
      if (ad) ensureStock(A, ad, ad.variants.length ? ad.variants[0].id : '', 2); if (o) ensureStock(A, o, '', 1);
      Object.assign(mem, { s: s && s.id, v: v && v.id, t: t && t.id, ad: ad && ad.id, o: o && o.id });
      S.ui.all['k' + A] = false; campGo('advent', 'kasse');
    },
    steps: [
      { t: m => `Tipp auf die Kachel ${nm(P(m.s))}. Sie landet im Warenkorb, unten erscheint der grüne Balken.`, avail: m => !!m.s, check: (c, m) => cartHas(A_CTX(), l => l.pid === m.s), hint: m => tileSel(P(m.s)) },
      { t: m => { const p = P(m.v); return `${nm(p)} gibt es in mehreren Ausführungen. Tipp drauf und wähle <b>„${esc(p.variants[0].name)}“</b>.`; }, avail: m => !!m.v, check: (c, m) => cartHas(A_CTX(), l => l.pid === m.v && l.vid === P(m.v).variants[0].id), hint: m => { const p = P(m.v); return [pickerOpen(p) && `#sheet [data-v="${p.variants[0].id}"]`, tileSel(p)]; } },
      { t: m => { const p = P(m.t); return `Mengenpreis: Tipp auf ${nm(p)} und wähle <b>„${p.tiers[0].qty} Stück“</b>. Die App rechnet ${eur(p.tiers[0].price)} statt ${eur(p.tiers[0].qty * p.price)}.`; }, avail: m => !!m.t, check: (c, m) => cartHas(A_CTX(), l => l.pid === m.t && l.qty >= P(m.t).tiers[0].qty), hint: m => { const p = P(m.t); return [pickerOpen(p) && `#sheet [data-n="${p.tiers[0].qty}"]`, tileSel(p)]; } },
      { t: m => { const p = P(m.ad); return `Aufpreis: Tipp auf ${nm(p)}, schalte oben die Option <b>„${esc(p.addons[0].name)}“</b> ein und wähle dann ${p.variants.length ? 'eine Ausführung' : '„1 Stück“'}.`; }, avail: m => !!m.ad, check: (c, m) => cartHas(A_CTX(), l => l.pid === m.ad && l.add.includes(P(m.ad).addons[0].id)), hint: m => { const p = P(m.ad); return [pickerOpen(p) && !camp$(`#sheet [data-ad="${p.addons[0].id}"].on`) && `#sheet [data-ad="${p.addons[0].id}"]`, pickerOpen(p) && '#sheet [data-v]', tileSel(p)]; } },
      { t: m => `${nm(P(m.o))} hat keinen festen Preis. Tipp drauf und gib einen Preis ein, z. B. <b>120</b>.`, avail: m => !!m.o, check: (c, m) => cartHas(A_CTX(), l => l.pid === m.o), hint: m => ['#sheet #amt', tileSel(P(m.o))] },
      { t: 'Etwas, das nicht in der Liste steht? Tipp ganz unten auf <b>„Freier Betrag“</b> und gib „Sonderanfertigung“ für <b>25</b> € ein.', check: () => cartHas(A_CTX(), l => l.free), hint: ['#sheet #fn', '#main [data-act=freeAmt]'] },
      { t: 'Alles im Warenkorb. Tipp auf den grünen Balken <b>„Kassieren“</b> und dann auf <b>„Fertig · … buchen“</b>.', start: () => ({ before: salesIds() }), check: c => newSales(A_CTX(), c).length > 0, hint: ['#sheet #done', '#cartbar'] },
    ] },
  /* 3 ------------------------------------------------------------ */
  { id: 'kassieren', no: 3, title: 'Kassieren wie ein Profi', desc: 'Rabatt, „Machen Sie …“, Gegeben, Rückgeld, Rückgängig',
    setup: mem => {
      ensureAdvent(); const A = A_CTX(); const s = PX.simple(), v = PX.variant() || PX.simple2();
      ensureStock(A, s, '', 4); ensureStock(A, v, v.variants && v.variants.length ? v.variants[0].id : '', 3);
      clearCart(A); campGo('advent', 'kasse'); addToCart(A, { pid: s.id }); addToCart(A, { pid: s.id });
      const T = cartTotal(getCart(A)); mem.s = s.id; mem.v = v.id; mem.D = T > 1000 ? T - 200 : T - 100; save(); render();
    },
    steps: [
      { t: m => `Im Warenkorb liegen 2× ${nm(P(m.s))}. Öffne <b>„Kassieren“</b>.`, check: () => checkoutOpen(), hint: '#cartbar' },
      { t: m => `Die Kundin bekommt Rabatt. Tipp auf die <b>Summe</b> (sie wird grün umrandet) und tippe mit den Zahlentasten <b>${eur(m.D)}</b> ein.`, check: (c, m) => getCart(A_CTX()).override === m.D, hint: () => [getCart(A_CTX()).field === 'total' ? '#sheet .npad' : '#sheet #tot', '#cartbar'] },
      { t: 'Prima, der Rabatt steht da. Buche mit <b>„Fertig“</b>.', start: () => ({ before: salesIds() }), check: (c, m) => newSales(A_CTX(), c).some(s => s.total === m.D), hint: ['#sheet #done', '#cartbar'] },
      { t: m => { return `Nächste Kundin: ${nm(P(m.v))} liegt schon im Warenkorb (${eur(m.T2)}). Sie drückt dir <b>${eur(m.G)}</b> in die Hand. Öffne „Kassieren“. „Gegeben“ ist schon markiert: Tipp den Schnellknopf ${eur(m.G)} oder die Zahlen ein.`; },
        start: m => { const A = A_CTX(); clearCart(A); const p = P(m.v); addToCart(A, { pid: p.id, vid: p.variants.length ? p.variants[0].id : '' }); const T2 = cartTotal(getCart(A)); const R = Math.ceil((T2 + 100) / 500) * 500; const G = [1000, 2000, 5000, 10000, 20000, 50000].find(x => x > R); Object.assign(m, { T2, R, G }); return {}; },
        check: (c, m) => getCart(A_CTX()).given === m.G, hint: m => [`#sheet [data-g="${m.G}"]`, '#sheet #gbox', '#cartbar'] },
      { t: m => `Jetzt sagt sie: <b>„Machen Sie ${eur(m.R)}!“</b> Tipp auf <b>„Aufrunden / Trinkgeld“</b> und gib bei „Kunde zahlt insgesamt“ <b>${eur(m.R).replace(' €', '')}</b> ein. „Gegeben“ bleibt stehen.`, check: (c, m) => { const k = getCart(A_CTX()); return k.tip === m.R - m.T2 && k.given === m.G; }, hint: ['#sheet #tz', '#sheet #tip', '#cartbar'] },
      { type: 'quiz', t: 'Lies ab: Das Rückgeld steht groß im Kassieren-Fenster. Wie viel bekommt sie zurück?', options: m => shuffled([{ label: eur(m.G - m.R), ok: true }, { label: eur(m.G - m.T2) }, { label: eur(m.R - m.T2) }]) },
      { t: 'Richtig! Buche mit <b>„Fertig“</b>. Das Trinkgeld wird mitgebucht.', start: () => ({ before: salesIds() }), check: (c, m) => newSales(A_CTX(), c).some(s => s.tip === m.R - m.T2), hint: ['#sheet #done', '#cartbar'] },
      { t: 'Nächster Fall: Eine Kundin gibt dir mehr und sagt <b>„Stimmt so!“</b>. Tipp bei „Gegeben“ einen größeren Schein und dann auf <b>„Stimmt so (Rückgeld als Trinkgeld)“</b>, dann buche mit „Fertig“.', start: m => { const A = A_CTX(); clearCart(A); addToCart(A, { pid: m.s }); return { before: salesIds() }; }, check: c => newSales(A_CTX(), c).some(s => s.tip > 0 && s.given === s.total + s.tip), hint: () => { const k = getCart(A_CTX()); return [k.given != null && k.given > cartTotal(k) + k.tip && '#sheet #chg2tip', k.tip > 0 && '#sheet #done', '#sheet #qrow [data-g]:not(:first-child)', '#cartbar']; } },
      { t: m => `Daneben getippt? Verkaufe schnell einen ${nm(P(m.s))} und tipp <b>gleich danach unten auf „Rückgängig“</b>.`, start: () => ({ before: salesIds(), seen: null }),
        check: c => { const n = newSales(A_CTX(), c)[0]; if (n && !c.seen) { c.seen = n.id; Camp.save(); } return !!c.seen && !S.sales.some(s => s.id === c.seen); },
        hint: (m, c) => c.seen ? '.toast button' : ['#sheet #done', '#cartbar', tileSel(P(m.s))] },
      { t: '„Rückgängig“ hat den Warenkorb wiederhergestellt. Leere ihn: „Kassieren“ öffnen → oben <b>„Leeren“</b>.', check: () => !getCart(A_CTX()).lines.length, hint: ['#sheet #clr', '#cartbar'] },
    ] },
  /* 4 ------------------------------------------------------------ */
  { id: 'korrigieren', no: 4, title: 'Fehler korrigieren', desc: 'Bons ändern und löschen, Wechselgeld ändern',
    setup: mem => {
      ensureAdvent(); const A = A_CTX(); const s = PX.simple(), s2 = PX.simple2(); ensureStock(A, s, '', 3); ensureStock(A, s2, '', 2); clearCart(A);
      mem.sA = fakeSale(A, minsAgo(30), [[s, '', 2]]).id; mem.sB = fakeSale(A, minsAgo(20), [[s2, '', 1]]).id; mem.s = s.id; mem.s2 = s2.id;
      mem.F = (openAdvent().float || 0) + 2000; campGo('advent', 'kasse');
    },
    steps: [
      { t: 'Öffne die <b>Bons</b> (Knopf „Bons“ über den Kacheln).', check: () => sheetTitle().startsWith('Bons'), hint: '#main .chips [data-act=bons]' },
      { t: m => `Der Bon „2× ${esc(P(m.s).name)}“ war falsch, es war nur einer. Tipp ihn an, mach mit <b>−</b> eine <b>1</b> draus und tipp auf <b>„Speichern“</b>.`, check: (c, m) => { const s = S.sales.find(x => x.id === m.sA); return s && s.lines.reduce((a, l) => a + l.qty, 0) === 1; }, hint: m => [sheetTitle().startsWith('Bon vom') && '#sheet [data-d="-1"]', `#sheet [data-id="${m.sA}"]`, '#main .chips [data-act=bons]'] },
      { t: m => `Der Bon mit ${nm(P(m.s2))} war ein Versehen. Öffne ihn und tipp auf <b>„Bon löschen“</b>.`, check: (c, m) => !S.sales.some(x => x.id === m.sB), hint: m => ['#okb', sheetTitle().startsWith('Bon vom') && '#sheet #del', `#sheet [data-id="${m.sB}"]`, '#main .chips [data-act=bons]'] },
      { t: m => `Am Anfang wurde das Wechselgeld falsch eingetragen. Schließ die Bons, tipp auf <b>„Kassenstand“</b> und ändere es auf <b>${eur(m.F)}</b>.`, check: (c, m) => openAdvent().float === m.F, hint: ['#sheet #fv', '[data-act=floatEdit]'] },
      { type: 'info', t: 'Unter dem Wechselgeld steht jetzt „Zuletzt geändert“ mit Datum und Uhrzeit, und darunter der Verlauf. So bleibt jede Änderung nachvollziehbar.', button: 'Weiter' },
    ] },
  /* 5 ------------------------------------------------------------ */
  { id: 'bestand', no: 5, title: 'Bestand pflegen', desc: 'Hergestellt, mehrere erfassen, Abgang, Verlauf korrigieren',
    setup: mem => {
      ensureAdvent(); const A = A_CTX(); const s = PX.simple(), s2 = PX.simple2(), s3 = PX.simple3(); ensureStock(A, s, '', 2);
      Object.assign(mem, { s: s.id, s2: s2.id, s3: s3 ? s3.id : s2.id }); S.ui.all[A] = true; campGo('advent', 'bestand');
    },
    steps: [
      { t: m => `Du hast einen ${nm(P(m.s))} fertig geflochten. Tipp in seiner Zeile auf <b>„+“</b>.`, start: () => ({ mBefore: moveIds() }), check: (c, m) => { const mv = newMoves(c).find(x => x.pid === m.s && x.reason === 'made' && x.qty === 1); if (mv) { m.m1 = mv.id; Camp.save(); } return !!mv; }, hint: m => `#main .plus[data-k="${m.s}:"]` },
      { t: m => `Gleich mehrere auf einmal: Tipp auf <b>„Mehrere erfassen“</b>, wähle oben „Hergestellt“, dann <b>2× ${esc(P(m.s2).name)}</b> und <b>3× ${esc(P(m.s3).name)}</b> und tipp auf „… Stück buchen“.`, start: () => ({ mBefore: moveIds() }),
        check: (c, m) => { const n = newMoves(c); const q = id => n.filter(x => x.pid === id && x.reason === 'made').reduce((a, x) => a + x.qty, 0); return q(m.s2) >= 2 && q(m.s3) >= (m.s3 === m.s2 ? 2 : 3); },
        multi: true, hint: m => { if (!sheetTitle().match(/Anfangsbestand|Hergestellt/)) return ['#main [data-act=bulk]']; if (camp$('#sheet [data-p=start].on')) return ['#sheet [data-p=made]']; const need = [[m.s2, 2], [m.s3, m.s3 === m.s2 ? 2 : 3]].filter(([id, n]) => bulkQ(id) < n).map(([id]) => `#sheet [data-k="${id}:"][data-q="1"]`); return need.length ? need : ['#sheet #ok']; } },
      { t: m => `Ein ${nm(P(m.s))} ist kaputtgegangen. Tipp auf seine Zeile (nicht aufs „+“), wähle <b>„− Weg“</b>, Grund <b>„Sonstiges“</b> und tipp auf „Buchen“.`, start: () => ({ mBefore: moveIds() }), check: (c, m) => newMoves(c).some(x => x.pid === m.s && x.qty < 0 && x.reason === 'other'),
        hint: m => [sheetIsOpen() && !camp$('#sheet [data-d="-1"].on') && '#sheet [data-d="-1"]', sheetIsOpen() && !camp$('#sheet [data-r=other].on') && '#sheet [data-r=other]', sheetIsOpen() && '#sheet #ok', `#main .li[data-k="${m.s}:"]`] },
      { t: m => `Vorhin waren es eigentlich 2 Stück statt einem. Öffne den <b>„Verlauf“</b>, tipp auf die Buchung „${esc(P(m.s).name)} · Hergestellt“ mit +1, stell die Anzahl auf <b>2</b> und tipp auf „Speichern“.`, avail: m => !!m.m1, check: (c, m) => { const mv = S.moves.find(x => x.id === m.m1); return mv && mv.qty === 2; },
        hint: m => [sheetTitle().startsWith('Verlauf') && `#sheet [data-id="${m.m1}"]`, sheetIsOpen() && !sheetTitle().startsWith('Verlauf') && '#sheet #mq', '#main [data-act=history]'] },
    ] },
  /* 6 ------------------------------------------------------------ */
  { id: 'woche', no: 6, title: 'Die Adventswoche', desc: 'Woche abschließen, Wochenlisten, Ausgaben, Gewinn',
    setup: mem => {
      ensureAdvent(); const a = openAdvent(); const A = 'a:' + a.id; const w = curWeek(a);
      if (!salesOf(A).some(s => s.week === w.n)) { const s = PX.simple(); ensureStock(A, s, '', 2); fakeSale(A, minsAgo(60), [[s, '', 1]]); }
      if (!a.expenses.some(e => e.name === 'Dekoration')) a.expenses.push({ id: uid(), name: 'Dekoration', amount: null });
      a.expenses.find(e => e.name === 'Dekoration').amount = null; mem.n = w.n; mem.lastFile = ''; S.ui.vw = {}; campGo('advent', 'kasse');
    },
    steps: [
      { t: m => `Samstag: Zeit für den Wochenabschluss. Tipp auf <b>„Woche ${m.n} abschließen“</b> und dann auf „Abschließen“.`, check: (c, m) => (openAdvent().weeks.find(w => w.n === m.n) || {}).closed, hint: ['#sheet #go', '#main [data-act=weekClose]'] },
      { t: m => `Erstelle die Liste <b>„Adventsverkauf Woche ${m.n}“</b> (mit Produkten). Danach siehst du Herunterladen, Teilen und Öffnen.`, check: (c, m) => (m.lastFile || '').includes(`Woche ${m.n} Produkte`), hint: m => [`#sheet [data-act=pdfWeekDetail][data-n="${m.n}"]`, '#main [data-act=weekLists]'] },
      { t: m => `Jetzt noch die Übersicht <b>„Woche ${m.n}“</b> nur mit Tagessummen. Falls das Fenster zu ist: „Listen“ antippen.`, check: (c, m) => (m.lastFile || '').endsWith(`Woche ${m.n}.pdf`), hint: m => [`#sheet [data-act=pdfWeekSum][data-n="${m.n}"]`, '#main [data-act=weekLists]'] },
      { t: m => `Jetzt läuft Woche ${m.n + 1}. Oben im Verkauf stehen die Wochen als Knöpfe. Tipp auf <b>„Woche ${m.n}“</b>, um die abgeschlossene Woche anzusehen.`, check: (c, m) => ((S.ui.vw || {})[openAdvent().id]) === m.n, hint: m => [sheetIsOpen() && '#sheet [data-act=close]', `#wchips [data-n="${m.n}"]`] },
      { t: 'Hier siehst du Tagessummen, Bons und PDFs der alten Woche, nur zum Nachschauen. Tipp unten auf <b>„Zurück zur laufenden Woche“</b>.', check: () => !((S.ui.vw || {})[openAdvent().id]), hint: '#main [data-act=viewWeek][data-n=""]' },
      { t: 'Ab in die <b>Bilanz</b>: Trag bei <b>„Dekoration“</b> 30 € ein.', check: () => (openAdvent().expenses.find(e => e.name === 'Dekoration') || {}).amount === 3000, hint: () => { const e = openAdvent().expenses.find(x => x.name === 'Dekoration'); return [S.ui.sub.advent === 'bilanz' && e && `[data-inp=examt][data-id="${e.id}"]`, '#subnav [data-k=bilanz]']; } },
      { type: 'quiz', t: 'Die Ausgaben stehen alphabetisch (neue Kategorien rutschen beim nächsten Öffnen an ihren Platz). Welche steht ganz oben?', options: () => { const s = expSorted(openAdvent().expenses); const last = s[s.length - 1], mid = s[Math.floor(s.length / 2)]; return shuffled([{ label: s[0].name, ok: true }, ...[...new Set([last.name, mid.name])].filter(n => n !== s[0].name).map(n => ({ label: n }))]); } },
      { type: 'quiz', t: 'Schau auf „Ergebnis“: Wie hoch ist der Gewinn gerade?', options: () => { const a = openAdvent(); const g = stats(salesOf('a:' + a.id)).gross; const ex = a.expenses.reduce((t, e) => t + (e.amount || 0), 0); return shuffled([{ label: eur(g - ex), ok: true }, { label: eur(g) }, { label: eur(g + ex) }]); } },
    ] },
  /* 7 ------------------------------------------------------------ */
  { id: 'markt', no: 7, title: 'Ein Markttag', desc: 'Markt starten, einpacken, verkaufen, Kassensturz, Listen',
    setup: mem => {
      ensureAdvent(); const om = openMarket(); if (om) { om.status = 'closed'; om.closedAt = nowTs(); om.to = om.to || dayStr(); }
      const A = A_CTX(); const s = PX.simple(), s2 = PX.simple2(); ensureStock(A, s, '', 4); ensureStock(A, s2, '', 5);
      Object.assign(mem, { s: s.id, s2: s2.id, lastFile: '' }); campGo('markt');
    },
    steps: [
      { t: 'Tipp auf <b>„Markt starten“</b>. Name: <b>Übungsmarkt</b>, Wechselgeld: <b>30</b>, Ware: <b>„Aus dem Adventsbestand“</b>. Dann „Markt starten“.', check: () => { const m = openMarket(); return m && m.source === 'advent'; }, hint: ['#sheet #mn', '#main [data-act=marketStart]'] },
      { t: m => `Pack <b>2× ${esc(P(m.s).name)}</b> und <b>3× ${esc(P(m.s2).name)}</b> ein und tipp auf „… Stück buchen“. Falls das Fenster zu ist: „Ware einpacken / Nachschub“.`, check: (c, m) => { const M = M_CTX(); if (!M) return false; const lv = levels(M); return (lv.get(m.s + ':') || 0) >= 2 && (lv.get(m.s2 + ':') || 0) >= 3; },
        multi: true, hint: m => { if (!sheetTitle().startsWith('Ware einpacken')) return [S.ui.sub.markt !== 'bestand' ? '#subnav [data-k=bestand]' : '#main [data-act=bulk]']; const lv = M_CTX() ? levels(M_CTX()) : new Map(); const need = [[m.s, 2], [m.s2, 3]].filter(([id, n]) => (lv.get(id + ':') || 0) + bulkQ(id) < n).map(([id]) => `#sheet [data-k="${id}:"][data-q="1"]`); return need.length ? need : ['#sheet #ok']; } },
      { t: m => `Wechsle zum Reiter <b>„Verkauf“</b> und verkaufe einen ${nm(P(m.s))}.`, start: () => ({ before: salesIds() }), check: (c, m) => newSales(M_CTX(), c).some(s => s.lines.some(l => l.pid === m.s)), hint: m => ['#sheet #done', '#cartbar', tileSel(P(m.s)), '#subnav [data-k=kasse]'] },
      { t: 'Feierabend! Geh zum Reiter <b>„Bestand“</b> und tipp ganz unten auf <b>„Markt abschließen …“</b>.', check: () => openMarket() && S.ui.closing === openMarket().id, hint: ['#main [data-act=marketClose]', '#subnav [data-k=bestand]'] },
      { t: () => `Kasse zählen: Trag bei <b>„Gezählt“</b> ${eur(M_CTX() ? cashNow(M_CTX()) : 0)} ein. Stimmt es, zeigt die App „Stimmt auf den Cent“.`, check: () => { const m = openMarket(); return m && m.counted === cashNow('m:' + m.id); }, hint: '[data-inp=kcount]' },
      { t: 'Hak den <b>Restbestand</b> ab: alle Häkchen setzen, so wie du die Kisten packst.', check: () => { const m = openMarket(); if (!m) return false; const left = [...levels('m:' + m.id).entries()].filter(([, q]) => q > 0); return left.length > 0 && left.every(([k]) => m.checked[k]); }, hint: '[data-inp=kcheck]:not(:checked)' },
      { t: 'Tipp auf <b>„Kassensturz abschließen“</b> und bestätige. Die restliche Ware geht automatisch zurück in den Adventsbestand.', start: () => ({ id: (openMarket() || {}).id }), check: c => { const m = S.markets.find(x => x.id === c.id); return m && m.status === 'closed'; }, hint: ['#okb', '#main [data-act=kFinish]'] },
      { t: 'Erstelle zum Schluss die <b>„Liste fürs Finanzamt“</b>.', check: (c, m) => (m.lastFile || '').includes('Finanzamt'), hint: ['#sheet [data-act=pdfMarketTax]', '#main [data-act=pdfMarketTax]'] },
    ] },
  /* 8 ------------------------------------------------------------ */
  { id: 'markthilfe', no: 8, title: 'Mit der Markthilfe', desc: 'QR zeigen, Verkäufe übernehmen, Notizen, Fehlbuchung korrigieren',
    setup: mem => {
      ensureAdvent(); let m = openMarket();
      if (!m) { m = { id: uid(), name: 'Übungsmarkt mit Markthilfe', from: dayStr(), to: null, float: 3000, source: 'separat', adventId: null, status: 'open', startedAt: nowTs(), checked: {}, counted: null }; S.markets.push(m); }
      const M = 'm:' + m.id; const s = PX.simple(), v = PX.variant() || PX.simple2(); const vid = v.variants.length ? v.variants[0].id : '';
      ensureStock(M, s, '', 4); ensureStock(M, v, vid, 4); S.notes = S.notes.filter(n => !n.uebung);
      Object.assign(mem, { mid: m.id, s: s.id, v: v.id, vid }); campGo('markt', 'kasse');
    },
    steps: [
      { t: 'Oben im Markt steht die Karte „Markthilfe“. Tipp auf <b>„QR zeigen“</b>. Diesen Code würde die Markthilfe mit ihrem Handy scannen.', check: () => !!camp$('#sheet #qrc'), hint: '#main [data-act=mhShow]' },
      { type: 'action', t: 'Die Markthilfe hat inzwischen verkauft und zeigt dir ihren Code. Wir tun so, als würdest du ihn scannen: Tipp auf den Knopf hier.', button: 'Code der Markthilfe scannen (simuliert)',
        action: m => {
          closeAll(); const p = P(m.s), v = P(m.v); const vlabel = v.name + (m.vid ? ' ' + v.variants[0].name : ''); const t1 = minsAgo(45), t2 = minsAgo(25);
          const mk = (p2, vid, q) => { const u = unitOf(p2, vid); return [p2.id, vid, [], q, u, 0, tierPrice(q, u, p2.tiers), p2.name + (vid ? ' ' + p2.variants.find(x => x.id === vid).name : ''), 0]; };
          const ids = [uid(), uid()]; m.wrong = ids[1]; const n1 = uid(), n2 = uid(); m.notes = [n1, n2];
          const l1 = mk(p, '', 1), l2 = mk(v, m.vid, 2);
          mhImport({ t: 'u', v: 1, m: m.mid, d: 'uebung-' + m.mid, nm: 'Anna', s: [[ids[0], 1, t1, l1[6], l1[6], 0, 'bar', null, [l1]], [ids[1], 2, t2, l2[6], l2[6], 0, 'bar', null, [l2]]],
            n: [[n1, 3, minsAgo(20), 'E-Mail für das Kursprogramm: erika.muster@beispiel.de'], [n2, 4, minsAgo(18), `Fehlbuchung um ${tTime(t2)} Uhr: Ich habe aus Versehen 2× ${vlabel} eingetragen und abgebucht, verkauft war aber nur 1. Bitte auf 1 korrigieren.`]] });
          S.notes.forEach(n => { if (m.notes.includes(n.id)) n.uebung = true; }); save(); Camp.save();
        },
        check: (c, m) => S.sales.some(s => s.id === m.wrong) },
      { t: 'Übernommen! Schließ das Fenster (z. B. „Später“) und tipp oben auf den gelben Hinweis <b>„📝 2 Notizen von der Markthilfe“</b>.', check: () => sheetTitle() === 'Notizen von der Markthilfe', hint: ['#main [data-act=notes]', '#sheet [data-act=close]'] },
      { t: m => { const v = P(m.v); return `Eine Notiz meldet eine <b>Fehlbuchung</b>. So korrigierst du sie: Notizen schließen → im Verkauf auf <b>„Bons“</b> → den Bon <b>„2× ${esc(v.name + (m.vid ? ' ' + v.variants[0].name : ''))}“</b> antippen (er ist mit „📱 Anna“ markiert, also von der Markthilfe) → mit <b>−</b> auf 1 → <b>„Speichern“</b>. Die Ware zählt dann automatisch wieder zum Bestand.`; },
        check: (c, m) => { const s = S.sales.find(x => x.id === m.wrong); return s && s.lines.reduce((a, l) => a + l.qty, 0) === 1; }, hint: m => [sheetTitle().startsWith('Bon vom') && '#sheet [data-d="-1"]', `#sheet [data-id="${m.wrong}"]`, '#main .chips [data-act=bons]'] },
      { t: 'Beides erledigt: Die E-Mail-Adresse hast du gesehen, die Buchung ist korrigiert. Lösch jetzt <b>beide Notizen</b> (gelber Hinweis → ×).', check: (c, m) => !S.notes.some(n => (m.notes || []).includes(n.id)), hint: ['#sheet [data-del]', '#main [data-act=notes]'] },
      { type: 'info', t: 'Am Ende eines echten Markts holst du dir erst den letzten Code der Markthilfe, machst dann den Kassensturz und zeigst ihr den <b>„Abschluss-QR für die Markthilfe“</b>. Danach löscht sich die Markthilfe von selbst.', button: 'Alles klar' },
    ] },
  /* 9 ------------------------------------------------------------ */
  { id: 'preise', no: 9, title: 'Preise und Produkte', desc: 'Preis ändern, neues Produkt, Mengenpreis, streichen und zurückholen',
    setup: mem => { S.products = S.products.filter(p => p.name.toLowerCase() !== 'weidenherz'); S.ui.pq = ''; const s = PX.simple(); Object.assign(mem, { s: s.id, np: s.price + 50 }); campGo('produkte'); },
    steps: [
      { t: m => `Öffne ${nm(P(m.s))} und ändere den Preis auf <b>${eur(m.np)}</b>. Dann „Speichern“.`, check: (c, m) => P(m.s).price === m.np, hint: m => [sheetIsOpen() && '#sheet #pp', `#main .li[data-id="${m.s}"]`] },
      { t: 'Neues Produkt: Tipp auf <b>„＋ Neu“</b>, Name <b>Weidenherz</b>, dann zwei Ausführungen anlegen: <b>„klein“ 8,00</b> und <b>„groß“ 12,00</b> (über „＋ Ausführung“). Speichern.', check: () => { const p = S.products.find(x => x.name.toLowerCase() === 'weidenherz' && !x.archived); return p && p.variants.some(v => v.price === 800) && p.variants.some(v => v.price === 1200); }, hint: ['#sheet [data-addrow=variants]', '#main [data-act=prodNew]'] },
      { t: 'Öffne das Weidenherz noch einmal und lege einen <b>Mengenpreis</b> an: <b>3 Stück für 20,00 €</b> (bei „Mengenpreise“ auf „＋ Mengenpreis“). Speichern.', check: () => { const p = S.products.find(x => x.name.toLowerCase() === 'weidenherz'); return p && p.tiers.some(t => t.qty === 3 && t.price === 2000); }, hint: () => { const p = S.products.find(x => x.name.toLowerCase() === 'weidenherz'); return [sheetIsOpen() && '#sheet [data-addrow=tiers]', p && `#main .li[data-id="${p.id}"]`]; } },
      { t: 'Das Weidenherz soll doch nicht verkauft werden: Öffne es und tipp auf <b>„Streichen“</b>.', check: () => { const p = S.products.find(x => x.name.toLowerCase() === 'weidenherz'); return p && p.archived; }, hint: () => { const p = S.products.find(x => x.name.toLowerCase() === 'weidenherz'); return ['#okb', sheetIsOpen() && '#sheet #arch', p && `#main .li[data-id="${p.id}"]`]; } },
      { t: 'Doch wieder da? Ganz unten unter <b>„Gestrichene Produkte“</b> das Weidenherz antippen → „Wiederherstellen“.', check: () => { const p = S.products.find(x => x.name.toLowerCase() === 'weidenherz'); return p && !p.archived; }, hint: () => { const p = S.products.find(x => x.name.toLowerCase() === 'weidenherz'); return ['#okb', p && `#main .li[data-id="${p.id}"]`]; } },
    ] },
  /* 10 ----------------------------------------------------------- */
  { id: 'einstellungen', no: 10, title: 'Einstellungen', desc: 'Kartenzahlung, FAQ, Datensicherung',
    setup: mem => { ensureAdvent(); S.settings.karte = false; S.settings.syncEvery = 5; S.settings.links = (S.settings.links || []).filter(l => !/instagram/i.test(l.name + l.url)); const A = A_CTX(); const s = PX.simple(); ensureStock(A, s, '', 2); clearCart(A); mem.s = s.id; mem.faq = S.settings.faq.length; campGo('advent', 'kasse'); },
    steps: [
      { t: 'Ihr nehmt jetzt auch Karte? Öffne das <b>Zahnrad</b> und schalte bei „Zahlungsarten“ <b>„Karte“</b> ein.', check: () => S.settings.karte, hint: ['#sheet #sk', '[data-act=settings]'] },
      { t: m => `Schließ das Zahnrad und verkaufe einen ${nm(P(m.s))}. Beim Kassieren wählst du jetzt <b>„Karte“</b>.`, start: () => ({ before: salesIds() }), check: c => newSales(A_CTX(), c).some(s => s.pay === 'karte'), hint: m => [checkoutOpen() && getCart(A_CTX()).pay !== 'karte' && '#sheet [data-pay=karte]', '#sheet #done', '#cartbar', tileSel(P(m.s))] },
      { t: 'Neue Frage für die Markthilfe: Zahnrad → <b>„FAQ für die Markthilfe“</b> → „＋ Frage hinzufügen“, z. B. „Kann man auch bestellen?“ mit einer Antwort. Speichern.', check: (c, m) => S.settings.faq.length > m.faq, hint: ['#sheet #add', '#sheet [data-act=faqEdit]', '[data-act=settings]'] },
      { t: 'Arbeitet eine Markthilfe mit, erinnern beide Handys regelmäßig an den Abgleich. Stell im Zahnrad bei <b>„Markthilfe: Erinnerung zum Abgleich“</b> auf <b>„alle 10 Stück“</b>.', check: () => S.settings.syncEvery === 10, hint: ['#sheet [data-se="10"]', '[data-act=settings]'] },
      { t: 'Kundinnen fragen oft nach Kursen. Leg einen Link an: Zahnrad → <b>„Links für Kunden (QR-Code)“</b> → „＋ Link hinzufügen“, Name <b>Instagram</b>, Adresse <b>instagram.com</b> → „Speichern“.', check: () => (S.settings.links || []).some(l => /instagram/i.test(l.name + l.url)), hint: ['#sheet #add', '#sheet [data-act=linksEdit]', '[data-act=settings]'] },
      { t: 'Und so zeigst du ihn: Schließ das Zahnrad und tipp im Verkauf auf <b>„📱 QR für Kunden“</b>, dann auf „Instagram“. Die Kundin scannt den Code mit ihrer Kamera.', check: () => !!camp$('#sheet #lqr'), hint: ['#sheet [data-li]', '#custqr', '#sheet [data-act=close]'] },
      { type: 'info', t: '<b>Datensicherung:</b> Im echten Betrieb tippst du im Zahnrad auf „Sicherung speichern“, am besten nach jedem Markt. Die Datei kannst du teilen oder speichern und mit „Sicherung laden“ zurückholen, z. B. auf einem neuen Handy. (Im Übungsmodus gibt es keine Sicherung.)', button: 'Verstanden' },
      { t: 'Nehmt ihr doch nur bar? Dann schalte <b>„Karte“</b> im Zahnrad wieder aus.', check: () => !S.settings.karte, hint: ['#sheet #sk', '[data-act=settings]'] },
    ] },
];

Camp.init('msv-kampagne', MISSIONS, {
  appName: 'Markt- & Saisonverkauf',
  isPractice: () => PRACTICE,
  startPractice: id => { try { localStorage.setItem('msv-kampagne-start', id || 'menu'); } catch (e) { } startPractice(false); },
});
ACT.campaign = () => { closeAll(); if (!PRACTICE) confirmSheet('Tutorial-Kampagne starten?', 'Die Kampagne läuft im <b>Übungsmodus</b> mit Beispieldaten. Deine echten Daten bleiben unberührt. Zum Schluss beendest du den Übungsmodus einfach wieder.', 'Los geht’s', () => Camp.hooks.startPractice('menu')); else Camp.menu(); };
try { const st = localStorage.getItem('msv-kampagne-start'); if (st && PRACTICE) { localStorage.removeItem('msv-kampagne-start'); setTimeout(() => st === 'menu' ? Camp.menu() : Camp.start(st), 500); } } catch (e) { }
