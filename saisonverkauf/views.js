'use strict';
/* ===== Markt- & Saisonverkauf · Ansichten und Bedienung ===== */
const ACT = {}, INP = {};

/* ---------------- Grundgerüst ---------------- */
function render() {
  const tab = S.ui.tab;
  document.querySelectorAll('nav.bottom button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  const v = tab === 'markt' ? viewMarkt() : tab === 'advent' ? viewAdvent() : viewProdukte();
  $('#title').textContent = v.title; $('#hsub').textContent = v.sub || '';
  $('#subnav').innerHTML = (v.subnav || []).map(([k, l]) => `<button class="${v.subOn === k ? 'on' : ''}" data-act="sub" data-k="${k}">${l}</button>`).join('');
  $('#subnav').style.display = v.subnav && v.subnav.length ? '' : 'none';
  $('#main').innerHTML = v.html;
  $('#back').hidden = !navStack.length;
  renderCartBar(v.kasse);
}
ACT.tab = el => go(() => { S.ui.tab = el.dataset.tab; });
ACT.sub = el => go(() => { S.ui.sub[S.ui.tab] = el.dataset.k; });
ACT.back = () => history.back();
ACT.close = () => closeSheet();

function backupNote() {
  if (!S.sales.length && !S.moves.length) return '';
  const lb = S.settings.lastBackup; if (lb && daysBetween(lb, dayStr()) < 7) return '';
  return `<div class="note row"><span class="grow">${lb ? 'Letzte Sicherung am ' + dFull(lb) + '.' : 'Noch keine Datensicherung gemacht.'} Die Daten liegen nur auf diesem Handy.</span><button class="btn sm a" data-act="backup">Sichern</button></div>`;
}

/* ================= MARKT ================= */
function viewMarkt() {
  const m = openMarket();
  if (m && S.ui.closing === m.id) return viewKassensturz(m);
  if (!m) {
    const done = S.markets.filter(x => x.status === 'closed').sort((a, b) => a.from < b.from ? 1 : -1);
    let h = backupNote() + `<div class="card"><h2>Kein Markt geöffnet</h2><p class="mute">Starte einen Markt, pack die Ware ein und los geht's mit dem Verkauf.</p><button class="btn p wide" data-act="marketStart">Markt starten</button></div>`;
    h += `<div class="sec">Abgeschlossene Märkte</div>`;
    h += done.length ? done.map(x => { const st = stats(salesOf('m:' + x.id)); return `<div class="card"><div class="row"><div class="grow"><b>${esc(x.name)}</b><div class="mute small">${range(x.from, x.to)} · ${st.count} Verkäufe</div></div><span class="amt">${eur(st.gross)}</span></div>
      <div class="btns" style="margin-top:10px"><button class="btn sm" data-act="pdfMarketDetail" data-id="${x.id}">Liste nach Tagen</button><button class="btn sm" data-act="pdfMarketTax" data-id="${x.id}">Liste Finanzamt</button><button class="btn sm g" data-act="marketInfo" data-id="${x.id}">Mehr …</button></div></div>`; }).join('') : `<p class="empty">Noch keine Märkte abgeschlossen.</p>`;
    return { title: 'Markt', html: h };
  }
  const ctx = 'm:' + m.id, today = dayStr(), n = daysBetween(m.from, today) + 1;
  const sub = S.ui.sub.markt;
  const head = `${dShort(m.from)}${n > 1 ? ' · heute Tag ' + n : ''} · ${m.source === 'advent' ? 'Ware aus dem Adventsbestand' : 'eigene Bestandsliste'}`;
  const html = sub === 'bestand' ? stockView(ctx) + `<button class="btn a wide" data-act="marketClose" style="margin-top:8px">Markt abschließen …</button>` : kasseView(ctx);
  return { title: m.name, sub: head, subnav: [['bestand', 'Bestand'], ['kasse', 'Verkauf']], subOn: sub, html, kasse: sub === 'kasse' ? ctx : null };
}

ACT.marketStart = () => {
  const adv = openAdvent();
  const lastSep = S.markets.filter(x => x.status === 'closed' && x.source !== 'advent').sort((a, b) => a.closedAt < b.closedAt ? 1 : -1)[0];
  const lastLeft = lastSep ? [...levels('m:' + lastSep.id).values()].filter(q => q > 0).reduce((a, b) => a + b, 0) : 0;
  const st = { name: '', from: dayStr(), float: null, source: adv ? 'advent' : 'separat', carry: false };
  openSheet(() => ({
    html: `<h2>Markt starten</h2>
      <div class="fld"><span>Name des Markts</span><input id="mn" value="${esc(st.name)}" placeholder="Weihnachtsmarkt Musterdorf" list="mnl"><datalist id="mnl">${S.settings.marketNames.map(n => `<option value="${esc(n)}">`).join('')}</datalist></div>
      ${S.settings.marketNames.length ? `<div class="chips">${[...S.settings.marketNames].sort(sortDe).map(n => `<button class="chip" data-name="${esc(n)}">${esc(n)}</button>`).join('')}</div>` : ''}
      <div class="g2"><div class="fld"><span>Erster Markttag</span><input type="date" id="mf" value="${st.from}"></div>
      <div class="fld"><span>Wechselgeld in der Kasse</span><input id="mw" inputmode="decimal" placeholder="0,00" value="${eurIn(st.float)}"></div></div>
      ${adv ? `<div class="fld"><span>Woher kommt die Ware?</span><div class="chips"><button class="chip ${st.source === 'advent' ? 'on' : ''}" data-src="advent">Aus dem Adventsbestand</button><button class="chip ${st.source === 'separat' ? 'on' : ''}" data-src="separat">Eigene Bestandsliste</button></div></div>` : ''}
      ${!adv && lastLeft > 0 ? `<label class="row" style="margin:4px 0 12px"><input type="checkbox" id="mc"><span>Restbestand vom letzten Markt („${esc(lastSep.name)}“, ${lastLeft} Stück) übernehmen</span></label>` : ''}
      <p class="small neg" id="merr"></p>
      <div class="btns" style="justify-content:flex-end"><button class="btn" data-act="close">Abbrechen</button><button class="btn p" id="go">Markt starten</button></div>`,
    mount: p => {
      const rd = () => { st.name = p.querySelector('#mn').value; st.from = p.querySelector('#mf').value; st.float = parseEur(p.querySelector('#mw').value); st.carry = !!p.querySelector('#mc')?.checked; };
      p.querySelectorAll('[data-name]').forEach(b => b.onclick = () => { p.querySelector('#mn').value = b.dataset.name; });
      p.querySelectorAll('[data-src]').forEach(b => b.onclick = () => { rd(); st.source = b.dataset.src; refreshSheet(); });
      p.querySelector('#go').onclick = () => {
        rd(); const name = st.name.trim();
        if (!name) { p.querySelector('#merr').textContent = 'Bitte gib dem Markt einen Namen.'; return; }
        if (!st.from) { p.querySelector('#merr').textContent = 'Bitte ein Datum wählen.'; return; }
        const m = { id: uid(), name, from: st.from, to: null, float: st.float || 0, source: st.source, adventId: st.source === 'advent' ? adv.id : null, status: 'open', startedAt: nowTs(), checked: {}, counted: null };
        S.markets.push(m);
        if (!S.settings.marketNames.includes(name)) S.settings.marketNames.push(name);
        if (st.carry && lastSep) for (const [k, q] of levels('m:' + lastSep.id)) if (q > 0) { const [pid, vid] = splitKey(k); S.moves.push({ id: uid(), ts: nowTs(), stock: 'm:' + m.id, from: null, pid, vid, qty: q, reason: 'carry', note: lastSep.name }); }
        S.ui.sub.markt = 'bestand'; save(); closeSheet();
        setTimeout(() => openBulk('m:' + m.id, st.source === 'advent' ? 'pack' : 'add'), 80);
      };
    },
  }));
};

ACT.marketClose = () => { const m = openMarket(); if (!m) return; if (!m.to) m.to = lastDay('m:' + m.id) || dayStr(); go(() => { S.ui.closing = m.id; }); };
function lastDay(ctx) { const s = salesOf(ctx).map(x => x.ts.slice(0, 10)).sort(); return s[s.length - 1] || null; }

function viewKassensturz(m) {
  const ctx = 'm:' + m.id; const st = stats(salesOf(ctx)); const lv = levels(ctx);
  const left = [...lv.entries()].filter(([, q]) => q > 0).map(([k, q]) => [k, keyLabel(k), q]).sort((a, b) => sortDe(a[1], b[1]));
  const soll = cashNow(ctx); const diff = m.counted === null || m.counted === undefined ? null : m.counted - soll;
  const adv = m.source === 'advent' ? S.advents.find(a => a.id === m.adventId) : null;
  let h = `<div class="card"><h2>Name und Datum für die Listen</h2>
    <div class="fld"><span>Name</span><input data-inp="kname" value="${esc(m.name)}"></div>
    <div class="g2"><div class="fld"><span>Von</span><input type="date" data-inp="kfrom" value="${m.from}"></div><div class="fld"><span>Bis</span><input type="date" data-inp="kto" value="${m.to || ''}"></div></div>
    <p class="mute small" style="margin:0">Steht auf beiden Listen: ${esc(m.name)} · ${range(m.from, m.to)}</p></div>`;
  h += `<div class="card"><h2>Verkauft</h2>${st.items.size ? `<table class="t">${sortedItems(st.items).map(([n, it]) => `<tr><td>${it.qty}× ${esc(n)}</td><td class="r">${eur(it.amount)}</td></tr>`).join('')}
    ${st.disc ? `<tr><td>Rabatte</td><td class="r neg">${eur(-st.disc)}</td></tr>` : ''}${st.tip ? `<tr><td>Trinkgeld</td><td class="r">${eur(st.tip)}</td></tr>` : ''}
    <tr class="sum"><td>Gesamteinnahmen</td><td class="r">${eur(st.gross)}</td></tr></table>` : '<p class="mute">Keine Verkäufe.</p>'}
    ${anyNonCash(salesOf(ctx)) ? `<p class="mute small">davon ${payMethods().map(k => PAYNAME[k] + ' ' + eur(st.pay[k])).join(' · ')}</p>` : ''}</div>`;
  h += `<div class="card"><h2>Kasse</h2><table class="t"><tr><td>Wechselgeld zu Beginn</td><td class="r">${eur(m.float)}</td></tr><tr><td>Bar eingenommen</td><td class="r">${eur(st.pay.bar)}</td></tr><tr class="sum"><td>Kassenstand laut App</td><td class="r">${eur(soll)}</td></tr></table>
    <div class="fld" style="margin-top:10px"><span>Gezählt (optional)</span><input data-inp="kcount" inputmode="decimal" placeholder="Bargeld in der Kasse" value="${eurIn(m.counted)}"></div>
    ${diff !== null ? `<p style="margin:0" class="${diff === 0 ? 'pos' : 'neg'}"><b>${diff === 0 ? 'Stimmt auf den Cent.' : 'Differenz: ' + eur(diff)}</b></p>` : ''}
    <p class="mute small" style="margin:6px 0 0">Wechselgeld wieder raus: ${eur(m.float)} → bleiben ${eur((m.counted ?? soll) - m.float)} Einnahmen in bar.</p></div>`;
  h += `<div class="card"><h2>Restbestand zum Abhaken</h2>${adv ? `<p class="mute small">${adv.status === 'open' ? 'Geht beim Abschließen automatisch zurück in den Adventsbestand.' : 'Der Adventsverkauf ist schon abgeschlossen, deshalb bleibt der Rest hier stehen.'}</p>` : ''}
    ${left.length ? `<div class="list" style="margin:0">${left.map(([k, l, q]) => `<label class="check ${m.checked[k] ? 'done' : ''}"><input type="checkbox" data-inp="kcheck" data-k="${k}" ${m.checked[k] ? 'checked' : ''}><span class="grow">${esc(l)}</span><b>${q}</b></label>`).join('')}</div>` : '<p class="mute">Alles verkauft. Läuft bei dir! 🎉</p>'}</div>`;
  h += `<div class="btns"><button class="btn" data-act="kBack">Zurück zum Verkauf</button><button class="btn p" style="flex:1" data-act="kFinish">Kassensturz abschließen</button></div>`;
  return { title: 'Kassensturz', sub: m.name, html: h };
}
INP.kname = (el, t) => { const m = openMarket(); m.name = el.value.trim() || m.name; save(); if (t === 'change') render(); };
INP.kfrom = (el, t) => { if (t !== 'change' || !el.value) return; const m = openMarket(); m.from = el.value; save(); render(); };
INP.kto = (el, t) => { if (t !== 'change' || !el.value) return; const m = openMarket(); m.to = el.value; save(); render(); };
INP.kcount = (el, t) => { if (t !== 'change') return; const m = openMarket(); m.counted = parseEur(el.value); save(); render(); };
INP.kcheck = (el, t) => { if (t !== 'change') return; const m = openMarket(); m.checked[el.dataset.k] = el.checked; save(); el.closest('.check').classList.toggle('done', el.checked); };
ACT.kBack = () => { if (navStack.length) history.back(); else go(() => { S.ui.closing = null; S.ui.sub.markt = 'kasse'; }); };
ACT.kFinish = () => {
  const m = openMarket(); if (!m) return;
  if (m.to && m.to < m.from) { toast('„Bis“ liegt vor „Von“. Bitte Datum prüfen.'); return; }
  confirmSheet('Kassensturz abschließen?', `Der Markt „${esc(m.name)}“ wird abgeschlossen${m.source === 'advent' ? ' und der Restbestand geht zurück in den Adventsbestand' : ''}. Danach kannst du die beiden Listen erstellen.`, 'Abschließen', () => {
    const ctx = 'm:' + m.id; const adv = m.source === 'advent' ? S.advents.find(a => a.id === m.adventId && a.status === 'open') : null;
    if (adv) for (const [k, q] of levels(ctx)) if (q > 0) { const [pid, vid] = splitKey(k); S.moves.push({ id: uid(), ts: nowTs(), stock: 'a:' + adv.id, from: ctx, pid, vid, qty: q, reason: 'back', note: '', auto: m.id }); }
    m.status = 'closed'; m.closedAt = nowTs(); if (!m.to) m.to = m.from; S.ui.closing = null; delete S.ui.cart[ctx]; save(); render();
    openListsDone(m);
  });
};
function openListsDone(m) {
  openSheet(() => ({
    html: `<h2>Markt abgeschlossen ✓</h2><p class="mute">${esc(m.name)} · ${range(m.from, m.to)}</p>
      <button class="vbtn" data-act="pdfMarketDetail" data-id="${m.id}">Liste nach Tagen <small>PDF</small></button>
      <button class="vbtn" data-act="pdfMarketTax" data-id="${m.id}">Liste fürs Finanzamt <small>PDF</small></button>
      <p class="mute small">Beide Listen findest du später unter „Abgeschlossene Märkte“.</p><button class="btn g wide" data-act="close">Fertig</button>`,
  }));
}
ACT.marketInfo = el => {
  const m = S.markets.find(x => x.id === el.dataset.id); const ctx = 'm:' + m.id; const st = stats(salesOf(ctx));
  openSheet(() => ({
    html: `<h2>${esc(m.name)}</h2><p class="mute">${range(m.from, m.to)} · Wechselgeld ${eur(m.float)}${m.counted != null ? ' · gezählt ' + eur(m.counted) : ''}</p>
      <table class="t">${sortedItems(st.items).map(([n, it]) => `<tr><td>${it.qty}× ${esc(n)}</td><td class="r">${eur(it.amount)}</td></tr>`).join('')}<tr class="sum"><td>Gesamteinnahmen</td><td class="r">${eur(st.gross)}</td></tr></table>
      <div class="btns" style="margin-top:14px"><button class="btn sm" data-act="bons" data-ctx="${ctx}">Alle Verkäufe</button><button class="btn sm" data-act="history" data-sid="${ctx}">Bestandsverlauf</button>
      <button class="btn sm" id="ro">Wieder öffnen</button><button class="btn sm r" id="del">Löschen</button></div>`,
    mount: p => {
      p.querySelector('#ro').onclick = () => {
        if (openMarket()) { toast('Es ist schon ein anderer Markt geöffnet.'); return; }
        confirmSheet('Markt wieder öffnen?', 'Der Markt ist dann wieder im Verkauf. Ware, die automatisch in den Adventsbestand zurückgebucht wurde, kommt wieder hierher.', 'Wieder öffnen', () => {
          S.moves = S.moves.filter(mv => mv.auto !== m.id); m.status = 'open'; save(); closeAll(); S.ui.tab = 'markt'; S.ui.sub.markt = 'kasse'; save(); render();
        });
      };
      p.querySelector('#del').onclick = () => confirmSheet('Markt endgültig löschen?', `Alle Verkäufe und Bestandsbuchungen von „${esc(m.name)}“ werden gelöscht. Das lässt sich nicht rückgängig machen.`, 'Löschen', () => {
        S.sales = S.sales.filter(s => s.ctx !== ctx); S.moves = S.moves.filter(mv => mv.stock !== ctx && mv.from !== ctx); S.markets = S.markets.filter(x => x !== m); save(); closeAll(); render(); toast('Markt gelöscht.');
      }, true);
    },
  }));
};

/* ================= ADVENTSVERKAUF ================= */
function viewAdvent() {
  const a = openAdvent();
  if (!a) {
    const done = S.advents.filter(x => x.status === 'closed').sort((x, y) => x.start < y.start ? 1 : -1);
    let h = backupNote() + `<div class="card"><h2>Kein Adventsverkauf geöffnet</h2><p class="mute">Zu Beginn legst du Wechselgeld und Anfangsbestand fest. Danach verkaufst du hier über vier Wochen und schließt jede Woche selbst ab.</p><button class="btn p wide" data-act="adventStart">Adventsverkauf starten</button></div>`;
    h += `<div class="sec">Frühere Adventsverkäufe</div>` + (done.length ? done.map(x => { const st = stats(salesOf('a:' + x.id)); const ex = (x.expenses || []).reduce((t, e) => t + (e.amount || 0), 0); return `<div class="card"><div class="row"><div class="grow"><b>${esc(x.title)}</b><div class="mute small">${range(x.start, x.end)} · Gewinn ${eur(st.gross - ex)}</div></div><span class="amt">${eur(st.gross)}</span></div>
      <div class="btns" style="margin-top:10px"><button class="btn sm" data-act="weekLists" data-id="${x.id}">Wochenlisten</button><button class="btn sm" data-act="pdfBilanz" data-id="${x.id}">Bilanz-PDF</button><button class="btn sm g" data-act="adventInfo" data-id="${x.id}">Mehr …</button></div></div>`; }).join('') : '<p class="empty">Noch keiner abgeschlossen.</p>');
    return { title: 'Adventsverkauf', html: h };
  }
  const ctx = 'a:' + a.id, w = curWeek(a), sub = S.ui.sub.advent;
  let html = sub === 'bestand' ? stockView(ctx) : sub === 'bilanz' ? bilanzView(a) : kasseView(ctx);
  return { title: a.title, sub: `seit ${dShort(a.start)} · Woche ${w.n} läuft`, subnav: [['bestand', 'Bestand'], ['kasse', 'Verkauf'], ['bilanz', 'Bilanz']], subOn: sub, html, kasse: sub === 'kasse' ? ctx : null };
}
ACT.adventStart = () => {
  const last = S.advents.filter(x => x.status === 'closed').sort((x, y) => x.start < y.start ? 1 : -1)[0];
  const lastLeft = last ? [...levels('a:' + last.id).values()].filter(q => q > 0).reduce((s, q) => s + q, 0) : 0;
  const y = new Date().getFullYear();
  openSheet(() => ({
    html: `<h2>Adventsverkauf starten</h2>
      <div class="fld"><span>Bezeichnung</span><input id="at" value="Adventsverkauf ${y}"></div>
      <div class="g2"><div class="fld"><span>Erster Verkaufstag</span><input type="date" id="as" value="${dayStr()}"></div>
      <div class="fld"><span>Wechselgeld</span><input id="aw" inputmode="decimal" placeholder="0,00"></div></div>
      <p class="mute small">Das Wechselgeld wird erst ganz am Ende des Adventsverkaufs wieder gegengerechnet.</p>
      ${lastLeft ? `<label class="row" style="margin:4px 0 12px"><input type="checkbox" id="ac"><span>Restbestand von „${esc(last.title)}“ (${lastLeft} Stück) als Anfangsbestand übernehmen</span></label>` : ''}
      <p class="small neg" id="aerr"></p>
      <div class="btns" style="justify-content:flex-end"><button class="btn" data-act="close">Abbrechen</button><button class="btn p" id="go">Starten</button></div>`,
    mount: p => p.querySelector('#go').onclick = () => {
      const title = p.querySelector('#at').value.trim(), start = p.querySelector('#as').value;
      if (!title || !start) { p.querySelector('#aerr').textContent = 'Bitte Bezeichnung und Datum ausfüllen.'; return; }
      const names = last && last.expenses ? last.expenses.map(e => e.name) : DEFAULT_EXP;
      const a = { id: uid(), title, start, end: null, float: parseEur(p.querySelector('#aw').value) || 0, weeks: [{ n: 1, from: start, to: null, closed: false }], status: 'open', expenses: names.map(n => ({ id: uid(), name: n, amount: null })), counted: null };
      S.advents.push(a);
      if (p.querySelector('#ac')?.checked) for (const [k, q] of levels('a:' + last.id)) if (q > 0) { const [pid, vid] = splitKey(k); S.moves.push({ id: uid(), ts: nowTs(), stock: 'a:' + a.id, from: null, pid, vid, qty: q, reason: 'start', note: 'Rest aus ' + last.title }); }
      S.ui.sub.advent = 'bestand'; save(); closeSheet();
      setTimeout(() => openBulk('a:' + a.id, 'start'), 80);
    },
  }));
};
ACT.adventReopen = el => {
  if (openAdvent()) { toast('Es läuft schon ein Adventsverkauf.'); return; }
  const a = S.advents.find(x => x.id === el.dataset.id);
  confirmSheet('Wieder öffnen?', `„${esc(a.title)}“ wird wieder geöffnet, z. B. um Fehler zu korrigieren.`, 'Wieder öffnen', () => { a.status = 'open'; a.end = null; save(); closeAll(); S.ui.tab = 'advent'; S.ui.sub.advent = 'kasse'; save(); render(); });
};

/* ---- Wochen ---- */
ACT.weekClose = () => {
  const a = openAdvent(); const w = curWeek(a); const ss = salesOf('a:' + a.id).filter(s => s.week === w.n); const st = stats(ss);
  openSheet(() => ({
    html: `<h2>Woche ${w.n} abschließen</h2><p class="mute">${st.count} Verkäufe an ${st.days.size} Tagen · ${eur(st.gross)}</p>
      <div class="fld"><span>Letzter Tag der Woche</span><input type="date" id="wt" value="${dayStr()}"></div>
      <p class="mute small">Danach beginnt Woche ${w.n + 1}. Neue Verkäufe zählen dann dort.</p>
      <div class="btns" style="justify-content:flex-end"><button class="btn" data-act="close">Abbrechen</button><button class="btn p" id="go">Abschließen</button></div>`,
    mount: p => p.querySelector('#go').onclick = () => {
      const to = p.querySelector('#wt').value || dayStr(); w.to = to; w.closed = true;
      a.weeks.push({ n: w.n + 1, from: addDays(to, 1), to: null, closed: false }); save(); closeSheet();
      openWeekPdfs(a, w, true);
    },
  }));
};
function weekRange(a, w) { const ss = salesOf('a:' + a.id).filter(s => s.week === w.n).map(s => s.ts.slice(0, 10)).sort(); const last = ss[ss.length - 1]; return range(w.from, w.to || (last && last > w.from ? last : w.from)); }
function openWeekPdfs(a, w, fresh) {
  openSheet(() => ({
    html: `<h2>${fresh ? 'Woche ' + w.n + ' abgeschlossen ✓' : 'Woche ' + w.n}</h2><p class="mute">${weekRange(a, w)}</p>
      <button class="vbtn" data-act="pdfWeekDetail" data-id="${a.id}" data-n="${w.n}">Adventsverkauf Woche ${w.n} <small>mit Produkten · PDF</small></button>
      <button class="vbtn" data-act="pdfWeekSum" data-id="${a.id}" data-n="${w.n}">Woche ${w.n} <small>nur Tagessummen · PDF</small></button>
      <button class="btn g wide" data-act="close">Fertig</button>`,
  }));
}
ACT.weekLists = el => {
  const a = el.dataset.id ? S.advents.find(x => x.id === el.dataset.id) : openAdvent();
  openSheet(() => {
    const ws = [...a.weeks].reverse().filter(w => w.closed || salesOf('a:' + a.id).some(s => s.week === w.n) || a.status === 'open');
    return {
      html: `<h2>Wochenlisten</h2>${ws.map(w => { const st = stats(salesOf('a:' + a.id).filter(s => s.week === w.n)); return `<div class="card"><div class="row"><div class="grow"><b>Woche ${w.n}</b> ${w.closed ? '' : '<span class="badge">läuft</span>'}<div class="mute small">${weekRange(a, w)} · ${st.count} Verkäufe</div></div><span class="amt">${eur(st.gross)}</span></div>
        <div class="btns" style="margin-top:8px"><button class="btn sm" data-act="pdfWeekDetail" data-id="${a.id}" data-n="${w.n}">Mit Produkten</button><button class="btn sm" data-act="pdfWeekSum" data-id="${a.id}" data-n="${w.n}">Tagessummen</button>${w.closed && w.n === a.weeks.length - 1 && a.status === 'open' ? `<button class="btn sm g" data-act="weekReopen" data-n="${w.n}">Wieder öffnen</button>` : ''}<button class="btn sm g" data-act="weekEdit" data-id="${a.id}" data-n="${w.n}">Daten ändern</button><button class="btn sm r" data-act="weekDelete" data-id="${a.id}" data-n="${w.n}">Löschen</button></div></div>`; }).join('')}
        <button class="btn g wide" data-act="close">Schließen</button>`,
    };
  });
};
ACT.weekReopen = el => {
  const a = openAdvent(); const n = +el.dataset.n; const next = a.weeks.find(w => w.n === n + 1);
  if (next && salesOf('a:' + a.id).some(s => s.week === next.n)) { toast(`In Woche ${next.n} gibt es schon Verkäufe.`); return; }
  a.weeks = a.weeks.filter(w => w.n !== n + 1); const w = a.weeks.find(x => x.n === n); w.closed = false; w.to = null; save(); refreshSheet(); render(); toast(`Woche ${n} ist wieder offen.`);
};

ACT.weekDelete = el => {
  const a = S.advents.find(x => x.id === el.dataset.id); const n = +el.dataset.n; const ctx = 'a:' + a.id;
  const ss = salesOf(ctx).filter(s => s.week === n); const st = stats(ss);
  confirmSheet(`Woche ${n} löschen?`, `Alle ${st.count} Verkäufe aus Woche ${n} (${eur(st.gross)}) werden gelöscht, die Ware zählt wieder zum Bestand. Spätere Wochen rücken eine Nummer nach vorne. Das lässt sich nicht rückgängig machen.`, 'Woche löschen', () => {
    S.sales = S.sales.filter(s => !(s.ctx === ctx && s.week === n));
    for (const s of S.sales) if (s.ctx === ctx && s.week > n) s.week--;
    const w = a.weeks.find(x => x.n === n); const idx = a.weeks.indexOf(w); a.weeks.splice(idx, 1);
    if (idx === 0 && a.weeks[0]) a.weeks[0].from = w.from; // erste Woche beginnt wieder am Starttag
    for (const x of a.weeks) if (x.n > n) x.n--;
    if (a.status === 'open' && !a.weeks.some(x => !x.closed)) { const last = a.weeks[a.weeks.length - 1]; a.weeks.push({ n: last ? last.n + 1 : 1, from: last ? addDays(last.to, 1) : a.start, to: null, closed: false }); }
    save(); refreshSheet(); render(); toast(`Woche ${n} gelöscht`);
  }, true);
};
ACT.adventDelete = el => {
  const a = S.advents.find(x => x.id === el.dataset.id); const ctx = 'a:' + a.id; const st = stats(salesOf(ctx));
  const m = openMarket(); if (m && m.source === 'advent' && m.adventId === a.id) { toast('Bitte zuerst den laufenden Markt abschließen.'); return; }
  confirmSheet(`„${a.title}“ löschen?`, `Alles wird gelöscht: ${st.count} Verkäufe (${eur(st.gross)}), der komplette Bestand mit Verlauf, alle Wochen und die Bilanz. Das lässt sich nicht rückgängig machen.`, 'Endgültig löschen', () => {
    S.sales = S.sales.filter(s => s.ctx !== ctx);
    // Märkte, die Ware aus diesem Adventsbestand hatten, behalten ihren Bestand
    S.moves = S.moves.filter(mv => mv.stock !== ctx).map(mv => mv.from === ctx ? { ...mv, from: null } : mv);
    S.advents = S.advents.filter(x => x !== a); delete S.ui.cart[ctx];
    save(); closeAll(); S.ui.sub.advent = 'kasse'; save(); render(); window.scrollTo(0, 0); toast('Adventsverkauf gelöscht');
  }, true);
};

ACT.weekEdit = el => {
  const a = S.advents.find(x => x.id === el.dataset.id); const w = a.weeks.find(x => x.n === +el.dataset.n);
  openSheet(() => ({
    html: `<h2>Woche ${w.n}: Daten</h2><div class="g2"><div class="fld"><span>Von</span><input type="date" id="wf" value="${w.from}"></div><div class="fld"><span>Bis</span><input type="date" id="wt" value="${w.to || ''}"></div></div>
      <p class="mute small">${w.closed ? '' : 'Die Woche läuft noch, „Bis“ kann leer bleiben. '}Die Daten stehen oben auf den Wochenlisten.</p>
      <div class="btns" style="justify-content:flex-end"><button class="btn" data-act="close">Abbrechen</button><button class="btn p" id="ok">Speichern</button></div>`,
    mount: p => p.querySelector('#ok').onclick = () => { const f = p.querySelector('#wf').value, t = p.querySelector('#wt').value; if (!f) return toast('Bitte ein Startdatum wählen.'); if (t && t < f) return toast('„Bis“ liegt vor „Von“.'); if (w.closed && !t) return toast('Bei einer abgeschlossenen Woche braucht „Bis“ ein Datum.'); w.from = f; w.to = t || null; if (w.n === 1) a.start = f; save(); closeSheet(); toast('Gespeichert'); },
  }));
};
/* Adventsverkauf verwalten – wie bei den Märkten: ansehen, bearbeiten, abschließen, wieder öffnen, löschen */
ACT.adventInfo = el => {
  const a = S.advents.find(x => x.id === el.dataset.id); if (!a) return; const ctx = 'a:' + a.id;
  openSheet(() => {
    const st = stats(salesOf(ctx)); const ex = a.expenses.reduce((t, e) => t + (e.amount || 0), 0);
    return {
      html: `<h2>${esc(a.title)}</h2><p class="mute">${a.status === 'open' ? 'Läuft seit ' + dFull(a.start) : range(a.start, a.end)} · Wechselgeld ${eur(a.float)}</p>
        <table class="t"><tr><td>Verkäufe</td><td class="r">${st.count}</td></tr><tr><td>Einnahmen</td><td class="r">${eur(st.gross)}</td></tr><tr><td>Ausgaben</td><td class="r">${eur(-ex)}</td></tr><tr class="sum"><td>Gewinn</td><td class="r">${eur(st.gross - ex)}</td></tr></table>
        <button class="vbtn" style="margin-top:14px" id="ed">Bearbeiten <small>Bezeichnung, Starttag, Wechselgeld</small></button>
        <button class="vbtn" data-act="weekLists" data-id="${a.id}">Wochen <small>Listen, Daten ändern, löschen</small></button>
        <button class="vbtn" data-act="bons" data-ctx="${ctx}">Alle Verkäufe <small>ändern oder löschen</small></button>
        <button class="vbtn" data-act="history" data-sid="${ctx}">Bestandsverlauf <small>ändern oder löschen</small></button>
        <button class="vbtn" data-act="pdfBilanz" data-id="${a.id}">Bilanz als PDF <small>PDF</small></button>
        <div class="btns" style="margin-top:6px">${a.status === 'open' ? '<button class="btn a" id="fin">Abschließen</button>' : '<button class="btn p" id="ro">Wieder öffnen</button>'}<button class="btn r" id="del">Löschen</button><span style="flex:1"></span><button class="btn g" data-act="close">Schließen</button></div>`,
      mount: p => {
        p.querySelector('#ed').onclick = () => openAdventEdit(a);
        p.querySelector('#fin')?.addEventListener('click', () => ACT.adventFinish());
        p.querySelector('#ro')?.addEventListener('click', () => ACT.adventReopen({ dataset: { id: a.id } }));
        p.querySelector('#del').onclick = () => ACT.adventDelete({ dataset: { id: a.id } });
      },
    };
  });
};
function openAdventEdit(a) {
  openSheet(() => ({
    html: `<h2>Adventsverkauf bearbeiten</h2>
      <div class="fld"><span>Bezeichnung</span><input id="et" value="${esc(a.title)}"></div>
      <div class="g2"><div class="fld"><span>Erster Verkaufstag</span><input type="date" id="es" value="${a.start}"></div><div class="fld"><span>Wechselgeld</span><input id="ew" inputmode="decimal" value="${eurIn(a.float)}" placeholder="0,00"></div></div>
      ${a.status === 'closed' ? `<div class="fld"><span>Letzter Verkaufstag</span><input type="date" id="ee" value="${a.end || ''}"></div>` : ''}
      <div class="btns" style="justify-content:flex-end"><button class="btn" data-act="close">Abbrechen</button><button class="btn p" id="ok">Speichern</button></div>`,
    mount: p => p.querySelector('#ok').onclick = () => {
      const t = p.querySelector('#et').value.trim(), s = p.querySelector('#es').value; if (!t || !s) return toast('Bitte Bezeichnung und Datum ausfüllen.');
      a.title = t; a.start = s; if (a.weeks[0]) a.weeks[0].from = s; a.float = parseEur(p.querySelector('#ew').value) || 0;
      const e = p.querySelector('#ee'); if (e && e.value) a.end = e.value;
      save(); closeSheet(); toast('Gespeichert');
    },
  }));
}

/* ---- Bilanz ---- */
function bilanzView(a) {
  const ctx = 'a:' + a.id; const all = salesOf(ctx); const st = stats(all);
  const ex = a.expenses.reduce((t, e) => t + (e.amount || 0), 0); const profit = st.gross - ex;
  const soll = cashNow(ctx); const diff = a.counted == null ? null : a.counted - soll;
  let h = `<div class="card"><h2>Einnahmen</h2><table class="t">${a.weeks.filter(w => w.closed || all.some(s => s.week === w.n)).map(w => `<tr><td>Woche ${w.n} <span class="mute small">${weekRange(a, w)}</span></td><td class="r">${eur(stats(all.filter(s => s.week === w.n)).gross)}</td></tr>`).join('')}
    <tr class="sum"><td>Einnahmen gesamt</td><td class="r">${eur(st.gross)}</td></tr></table>${st.tip ? `<p class="mute small" style="margin:6px 0 0">inkl. ${eur(st.tip)} Trinkgeld</p>` : ''}</div>`;
  h += `<div class="card"><h2>Ausgaben</h2>${a.expenses.map(e => `<div class="edrow"><input data-inp="exname" data-id="${e.id}" value="${esc(e.name)}" aria-label="Kategorie"><input data-inp="examt" data-id="${e.id}" inputmode="decimal" placeholder="0,00" value="${eurIn(e.amount)}" aria-label="Betrag"><button class="x" data-act="exdel" data-id="${e.id}" aria-label="Kategorie löschen">×</button></div>`).join('')}
    <button class="btn sm" data-act="exadd">＋ Kategorie</button><table class="t" style="margin-top:8px"><tr class="sum"><td>Ausgaben gesamt</td><td class="r">${eur(ex)}</td></tr></table></div>`;
  h += `<div class="card"><h2>Ergebnis</h2><table class="t"><tr><td>Einnahmen</td><td class="r">${eur(st.gross)}</td></tr><tr><td>Ausgaben</td><td class="r">${eur(-ex)}</td></tr><tr class="sum"><td>Gewinn</td><td class="r ${profit >= 0 ? 'pos' : 'neg'}">${eur(profit)}</td></tr></table></div>`;
  h += `<div class="card"><h2>Kasse zum Schluss</h2><table class="t"><tr><td>Wechselgeld zu Beginn</td><td class="r">${eur(a.float)}</td></tr><tr><td>Bar eingenommen</td><td class="r">${eur(st.pay.bar)}</td></tr><tr class="sum"><td>Kassenstand laut App</td><td class="r">${eur(soll)}</td></tr></table>
    <div class="fld" style="margin-top:10px"><span>Gezählt (optional)</span><input data-inp="acount" inputmode="decimal" placeholder="Bargeld in der Kasse" value="${eurIn(a.counted)}"></div>
    ${diff !== null ? `<p style="margin:0" class="${diff === 0 ? 'pos' : 'neg'}"><b>${diff === 0 ? 'Stimmt auf den Cent.' : 'Differenz: ' + eur(diff)}</b></p>` : ''}
    <p class="mute small" style="margin:6px 0 0">Ohne Wechselgeld bleiben ${eur((a.counted ?? soll) - a.float)} in bar.</p></div>`;
  h += `<div class="btns"><button class="btn" data-act="pdfBilanz" data-id="${a.id}">Bilanz als PDF</button><button class="btn" data-act="weekLists">Wochenlisten</button></div><button class="btn a wide" style="margin-top:8px" data-act="adventFinish">Adventsverkauf abschließen …</button><button class="btn wide" style="margin-top:8px" data-act="adventInfo" data-id="${a.id}">Bearbeiten, löschen …</button>`;
  return h;
}
INP.exname = (el, t) => { const a = openAdvent(); const e = a.expenses.find(x => x.id === el.dataset.id); e.name = el.value; save(); };
INP.examt = (el, t) => { if (t !== 'change') return; const a = openAdvent(); const e = a.expenses.find(x => x.id === el.dataset.id); e.amount = parseEur(el.value); save(); render(); };
INP.acount = (el, t) => { if (t !== 'change') return; const a = openAdvent(); a.counted = parseEur(el.value); save(); render(); };
ACT.exadd = () => { const a = openAdvent(); a.expenses.push({ id: uid(), name: 'Neue Kategorie', amount: null }); save(); render(); setTimeout(() => { const i = document.querySelectorAll('[data-inp=exname]'); const l = i[i.length - 1]; l && (l.focus(), l.select()); }, 50); };
ACT.exdel = el => { const a = openAdvent(); const e = a.expenses.find(x => x.id === el.dataset.id); a.expenses = a.expenses.filter(x => x !== e); save(); render(); toast(`„${e.name}“ gelöscht`, 'Rückgängig', () => { a.expenses.push(e); save(); render(); }); };
ACT.adventFinish = () => {
  const a = openAdvent(); const m = openMarket();
  if (m && m.source === 'advent' && m.adventId === a.id) { toast('Bitte zuerst den laufenden Markt abschließen.'); return; }
  confirmSheet('Adventsverkauf abschließen?', `„${esc(a.title)}“ wird abgeschlossen. Bilanz und Wochenlisten findest du danach unter „Frühere Adventsverkäufe“.`, 'Abschließen', () => {
    const w = curWeek(a); if (!salesOf('a:' + a.id).some(s => s.week === w.n)) a.weeks = a.weeks.filter(x => x !== w); else { w.closed = true; w.to = w.to || lastDay('a:' + a.id) || dayStr(); }
    a.status = 'closed'; a.end = lastDay('a:' + a.id) || dayStr(); delete S.ui.cart['a:' + a.id]; save(); closeAll(); render(); toast('Adventsverkauf abgeschlossen. Frohe Weihnachten! 🎄');
  });
};

/* ================= BESTAND ================= */
function stockView(sid) {
  const isA = sid[0] === 'a'; const o = ctxObj(sid); const lv = levels(sid); const showAll = isA && S.ui.all[sid] !== false;
  const touched = touchedKeys(sid);
  let rows = '', pieces = 0, value = 0;
  const prods = S.products.filter(p => !p.archived || keysOf(p).some(k => lv.get(k))).sort(byName);
  const dayAdds = isA ? null : marketDayAdds(sid, o);
  for (const p of prods) {
    let keys = keysOf(p); for (const k of touched) if (k.startsWith(p.id + ':') && !keys.includes(k)) keys.push(k);
    keys = keys.filter(k => isA ? (showAll || lv.get(k)) : touched.has(k));
    if (!keys.length) continue;
    const multi = p.variants.length > 0;
    if (multi) rows += `<div class="li head">${esc(p.name)}</div>`;
    for (const k of keys) {
      const q = lv.get(k) || 0; pieces += Math.max(q, 0); const u = unitOf(p, splitKey(k)[1]); if (u && q > 0) value += q * u;
      const label = multi ? keyLabel(k).slice(p.name.length + 1) : p.name;
      const extra = dayAdds ? dayAdds.get(k) : '';
      rows += `<div class="li ${multi ? 'sub' : ''}" data-act="stockRow" data-sid="${sid}" data-k="${k}"><div class="t"><b>${esc(label)}</b>${extra ? `<small>${extra}</small>` : ''}</div><span class="n ${q < 0 ? 'neg' : q === 0 ? 'z' : ''}">${q}</span><button class="plus" data-act="plus1" data-sid="${sid}" data-k="${k}" aria-label="Eins mehr">+</button></div>`;
    }
  }
  let h = backupNote() + `<div class="kpi"><div><span>Stück im Bestand</span><b>${pieces}</b></div><div><span>Warenwert</span><b>${eur(value)}</b></div></div>`;
  h += `<div class="btns" style="margin-bottom:10px">${isA ? `<button class="btn sm p" data-act="bulk" data-sid="${sid}" data-purpose="made">＋ Mehrere erfassen</button>` : `<button class="btn sm p" data-act="bulk" data-sid="${sid}" data-purpose="${o.source === 'advent' ? 'pack' : 'add'}">＋ Ware einpacken / Nachschub</button>`}<button class="btn sm" data-act="history" data-sid="${sid}">Verlauf</button></div>`;
  if (isA) h += `<div class="chips"><button class="chip ${showAll ? 'on' : ''}" data-act="stockAll" data-sid="${sid}" data-v="1">Alle Produkte</button><button class="chip ${!showAll ? 'on' : ''}" data-act="stockAll" data-sid="${sid}" data-v="0">Nur vorhandene</button></div>`;
  h += rows ? `<div class="list">${rows}</div>` : `<p class="empty">${isA ? 'Noch nichts im Bestand. Tipp auf „Mehrere erfassen“.' : 'Noch keine Ware eingepackt.'}</p>`;
  h += `<p class="mute small">Tipp: „+“ zählt eins dazu (${isA ? 'hergestellt' : 'eingepackt'}). Zeile antippen für mehr, weniger oder eine Korrektur.</p>`;
  return h;
}
function marketDayAdds(sid, m) {
  const map = new Map(), per = new Map();
  for (const mv of S.moves) { if (mv.stock !== sid) continue; const k = mv.pid + ':' + (mv.vid || ''); const d = mv.ts.slice(0, 10); const n = Math.max(1, daysBetween(m.from, d) + 1); if (!per.has(k)) per.set(k, new Map()); const pm = per.get(k); pm.set(n, (pm.get(n) || 0) + mv.qty); }
  const sold = new Map(); for (const s of salesOf(sid)) for (const l of s.lines) if (l.pid) { const k = l.pid + ':' + (l.vid || ''); sold.set(k, (sold.get(k) || 0) + l.qty); }
  for (const k of new Set([...per.keys(), ...sold.keys()])) {
    const parts = [...(per.get(k) || new Map()).entries()].sort((a, b) => a[0] - b[0]).map(([n, q]) => n === 1 ? `Tag 1: ${q}` : `Tag ${n} (${dShort(addDays(m.from, n - 1))}): ${q > 0 ? '+' : ''}${q}`);
    if (sold.get(k)) parts.push(`verkauft ${sold.get(k)}`);
    map.set(k, parts.join(' · '));
  }
  return map;
}
ACT.stockAll = el => { S.ui.all[el.dataset.sid] = el.dataset.v === '1'; save(); render(); };
ACT.plus1 = (el, e) => {
  e.stopPropagation(); const sid = el.dataset.sid, k = el.dataset.k; const [pid, vid] = splitKey(k);
  const mv = { id: uid(), ts: nowTs(), stock: sid, from: null, pid, vid, qty: 1, reason: 'made', note: '' };
  if (sid[0] === 'm') { const m = ctxObj(sid); if (m.source === 'advent') { mv.reason = 'pack'; mv.from = 'a:' + m.adventId; if ((levels(mv.from).get(k) || 0) <= 0) toast('Im Adventsbestand ist davon nichts mehr da. Trotzdem gebucht.'); } else mv.reason = 'add'; }
  S.moves.push(mv); save(); render();
  if (sid[0] === 'a' || ctxObj(sid).source !== 'advent' || (levels(mv.from).get(k) || 0) >= 0) toast(`+1 ${keyLabel(k)}`, 'Rückgängig', () => { S.moves = S.moves.filter(x => x !== mv); save(); render(); });
};
ACT.stockRow = el => openMove({ sid: el.dataset.sid, k: el.dataset.k });

/* ---- Einzelbuchung (neu oder bearbeiten) ---- */
function reasonsFor(sid, dir) {
  if (sid[0] === 'a') return dir > 0 ? ['made', 'start', 'fix', 'other'] : ['sold', 'fix', 'other'];
  const m = ctxObj(sid);
  if (m.source === 'advent') return dir > 0 ? ['pack', 'fix'] : ['back', 'fix', 'other'];
  return dir > 0 ? ['add', 'fix', 'other'] : ['sold', 'fix', 'other'];
}
const REASON_OUT = { sold: 'Anderweitig verkauft', fix: 'Korrektur', other: 'Sonstiges (kaputt, verschenkt …)', back: 'Zurück in den Adventsbestand' };
function openMove({ sid, k, mv }) {
  const edit = !!mv; const linked = edit && (mv.reason === 'pack' || mv.reason === 'back');
  const st = edit ? { dir: moveSign(mv, sid) > 0 ? 1 : -1, qty: Math.abs(mv.qty), reason: mv.reason, ts: mv.ts.slice(0, 16), note: mv.note || '' } : { dir: 1, qty: 1, reason: null, ts: nowTs().slice(0, 16), note: '' };
  if (!edit && sid[0] === 'm' && ctxObj(sid).status !== 'open') { toast('Der Markt ist abgeschlossen.'); return; }
  if (edit) k = mv.pid + ':' + (mv.vid || '');
  openSheet(() => {
    const rs = reasonsFor(sid, st.dir); if (!linked && !rs.includes(st.reason)) st.reason = rs[0];
    const now = levels(sid).get(k) || 0;
    return {
      html: `<h2>${esc(keyLabel(k))}</h2><p class="mute">Bestand jetzt: <b>${now}</b>${edit ? ' · Buchung vom ' + dShort(mv.ts) + ' ' + tTime(mv.ts) : ''}</p>
        ${linked ? `<p class="note">${esc(moveLabel(mv, sid))}. Ändern wirkt auf beide Bestände.</p>` : `<div class="chips"><button class="chip ${st.dir > 0 ? 'on' : ''}" data-d="1">＋ Dazu</button><button class="chip ${st.dir < 0 ? 'on' : ''}" data-d="-1">− Weg</button></div>`}
        <div class="fld"><span>Anzahl</span><div class="step"><button data-q="-1">−</button><input id="mq" inputmode="numeric" value="${st.qty}" style="width:90px;text-align:center;font-size:20px;font-weight:700"><button data-q="1">+</button><button data-q="5" style="width:auto;padding:0 10px;font-size:15px">+5</button></div></div>
        ${linked ? '' : `<div class="fld"><span>Grund</span><div class="chips">${rs.map(r => `<button class="chip ${st.reason === r ? 'on' : ''}" data-r="${r}">${esc(st.dir < 0 ? (REASON_OUT[r] || REASONS[r]) : (r === 'pack' ? 'Aus dem Adventsbestand' : REASONS[r]))}</button>`).join('')}</div></div>`}
        <div class="g2"><div class="fld"><span>Datum und Uhrzeit</span><input type="datetime-local" id="mt" value="${st.ts}"></div><div class="fld"><span>Notiz</span><input id="mnote" value="${esc(st.note)}" placeholder="optional"></div></div>
        <div class="btns sticky" style="justify-content:flex-end">${edit ? '<button class="btn r" id="del">Löschen</button>' : ''}<button class="btn" data-act="close">Abbrechen</button><button class="btn p" id="ok">${edit ? 'Speichern' : 'Buchen'}</button></div>`,
      mount: p => {
        const rd = () => { st.qty = Math.max(0, parseInt(p.querySelector('#mq').value) || 0); st.ts = p.querySelector('#mt').value || st.ts; st.note = p.querySelector('#mnote').value; };
        p.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { rd(); st.dir = +b.dataset.d; refreshSheet(); });
        p.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { rd(); st.reason = b.dataset.r; refreshSheet(); });
        p.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { rd(); st.qty = Math.max(1, st.qty + +b.dataset.q); p.querySelector('#mq').value = st.qty; });
        p.querySelector('#del')?.addEventListener('click', () => { S.moves = S.moves.filter(x => x !== mv); save(); closeSheet(); toast('Buchung gelöscht', 'Rückgängig', () => { S.moves.push(mv); save(); render(); }); });
        p.querySelector('#ok').onclick = () => {
          rd(); if (!st.qty) { toast('Bitte eine Anzahl eingeben.'); return; }
          const ts = (st.ts.length === 16 ? st.ts + ':00' : st.ts);
          if (edit) { mv.qty = linked ? st.qty : st.dir * st.qty; if (!linked) mv.reason = st.reason; mv.ts = ts; mv.note = st.note; }
          else {
            const [pid, vid] = splitKey(k); const n = { id: uid(), ts, pid, vid, note: st.note, reason: st.reason, from: null, stock: sid, qty: st.dir * st.qty };
            if (st.reason === 'pack') { n.from = 'a:' + ctxObj(sid).adventId; n.qty = st.qty; }
            if (st.reason === 'back') { n.stock = 'a:' + ctxObj(sid).adventId; n.from = sid; n.qty = st.qty; }
            S.moves.push(n);
          }
          save(); closeSheet(); toast(edit ? 'Gespeichert' : 'Gebucht');
        };
      },
    };
  });
}

/* ---- Mehrere auf einmal (Anfangsbestand, Hergestellt, Einpacken) ---- */
const BULK_T = { start: 'Anfangsbestand', made: 'Hergestellt', pack: 'Ware einpacken', add: 'Ware einpacken' };
ACT.bulk = el => openBulk(el.dataset.sid, el.dataset.purpose);
function openBulk(sid, purpose) {
  const st = { purpose, qty: {}, ts: nowTs().slice(0, 16), q: '' };
  const m = sid[0] === 'm' ? ctxObj(sid) : null; const src = purpose === 'pack' ? 'a:' + m.adventId : null;
  openSheet(() => {
    const lvS = levels(src || sid); const keys = [];
    for (const p of activeProducts()) for (const k of keysOf(p)) keys.push(k);
    const total = Object.values(st.qty).reduce((a, b) => a + b, 0);
    return {
      html: `<h2>${BULK_T[st.purpose]}</h2>
        ${sid[0] === 'a' ? `<div class="chips"><button class="chip ${st.purpose === 'start' ? 'on' : ''}" data-p="start">Anfangsbestand</button><button class="chip ${st.purpose === 'made' ? 'on' : ''}" data-p="made">Hergestellt</button></div>` : ''}
        ${m ? `<p class="mute small">${purpose === 'pack' ? 'Wird aus dem Adventsbestand genommen. „da“ zeigt, was dort noch liegt.' : 'Was nimmst du mit?'}${daysBetween(m.from, dayStr()) > 0 ? ` Heute ist Tag ${daysBetween(m.from, dayStr()) + 1}, das wird vermerkt.` : ''}</p>` : ''}
        <div class="g2"><input id="bq" placeholder="Suchen …" value="${esc(st.q)}"><input type="datetime-local" id="bt" value="${st.ts}"></div>
        <div class="list" style="margin-top:10px">${keys.map(k => { const q = st.qty[k] || 0; const l = keyLabel(k); return `<div class="li" data-row="${esc(l.toLowerCase())}" style="cursor:default"><div class="t"><b>${esc(l)}</b><small>da: ${lvS.get(k) || 0}</small></div><div class="step"><button data-k="${k}" data-q="-1">−</button><b id="q_${k.replace(':', '_')}">${q || ''}</b><button data-k="${k}" data-q="1">+</button></div></div>`; }).join('')}</div>
        <div class="sticky btns"><button class="btn" data-act="close">Abbrechen</button><button class="btn p" style="flex:1" id="ok">${total ? total + ' Stück buchen' : 'Buchen'}</button></div>`,
      mount: p => {
        const filt = () => { const q = p.querySelector('#bq').value.toLowerCase(); st.q = q; p.querySelectorAll('[data-row]').forEach(r => r.style.display = r.dataset.row.includes(q) ? '' : 'none'); };
        p.querySelector('#bq').oninput = filt; filt();
        p.querySelector('#bt').onchange = e => st.ts = e.target.value || st.ts;
        p.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { st.purpose = b.dataset.p; refreshSheet(); });
        p.querySelectorAll('[data-q]').forEach(b => b.onclick = () => {
          const k = b.dataset.k; st.qty[k] = Math.max(0, (st.qty[k] || 0) + +b.dataset.q); if (!st.qty[k]) delete st.qty[k];
          p.querySelector('#q_' + k.replace(':', '_')).textContent = st.qty[k] || '';
          const t = Object.values(st.qty).reduce((a, c) => a + c, 0); p.querySelector('#ok').textContent = t ? t + ' Stück buchen' : 'Buchen';
        });
        p.querySelector('#ok').onclick = () => {
          const ent = Object.entries(st.qty); if (!ent.length) { toast('Noch nichts ausgewählt.'); return; }
          const ts = st.ts.length === 16 ? st.ts + ':00' : st.ts; const ids = [];
          for (const [k, q] of ent) { const [pid, vid] = splitKey(k); const mv = { id: uid(), ts, stock: sid, from: src, pid, vid, qty: q, reason: st.purpose, note: '' }; S.moves.push(mv); ids.push(mv.id); }
          save(); closeSheet(); const n = ent.reduce((a, [, q]) => a + q, 0);
          toast(`${n} Stück gebucht`, 'Rückgängig', () => { S.moves = S.moves.filter(x => !ids.includes(x.id)); save(); render(); });
        };
      },
    };
  }, { full: true });
}

/* ---- Verlauf ---- */
ACT.history = el => openHistory(el.dataset.sid);
function openHistory(sid) {
  const st = { f: 'all' }; const o = ctxObj(sid);
  openSheet(() => {
    let ent = [];
    for (const mv of S.moves) if (mv.stock === sid || mv.from === sid) ent.push({ ts: mv.ts, mv });
    if (st.f === 'all' || st.f === 'sale') for (const s of salesOf(sid)) ent.push({ ts: s.ts, s });
    if (st.f === 'in') ent = ent.filter(e => e.mv && moveSign(e.mv, sid) > 0);
    if (st.f === 'out') ent = ent.filter(e => e.mv && moveSign(e.mv, sid) < 0);
    if (st.f === 'sale') ent = ent.filter(e => e.s);
    ent.sort((a, b) => a.ts < b.ts ? 1 : -1);
    let h = '', lastD = '';
    for (const e of ent) {
      const d = e.ts.slice(0, 10);
      if (d !== lastD) { lastD = d; h += `<div class="li head">${dLong(d)}${sid[0] === 'm' ? ' · Tag ' + Math.max(1, daysBetween(o.from, d) + 1) : ''}</div>`; }
      if (e.mv) { const q = moveSign(e.mv, sid); h += `<div class="li" data-act="editMove" data-id="${e.mv.id}" data-sid="${sid}"><div class="t"><b>${esc(keyLabel(e.mv.pid + ':' + (e.mv.vid || '')))}</b><small>${tTime(e.ts)} · ${esc(moveLabel(e.mv, sid))}${e.mv.note ? ' · ' + esc(e.mv.note) : ''}</small></div><span class="n ${q < 0 ? 'neg' : 'pos'}">${q > 0 ? '+' : ''}${q}</span></div>`; }
      else { const s = e.s; const n = s.lines.reduce((a, l) => a + l.qty, 0); h += `<div class="li" data-act="openSale" data-id="${s.id}"><div class="t"><b>Verkauf · ${eur(s.total + s.tip)}</b><small>${tTime(e.ts)} · ${esc(s.lines.map(l => l.qty + '× ' + l.name).join(', '))}</small></div><span class="n neg">−${n}</span></div>`; }
    }
    return {
      html: `<h2>Verlauf · ${esc(ctxName(sid))}</h2><div class="chips">${[['all', 'Alles'], ['in', 'Zugänge'], ['out', 'Abgänge'], ['sale', 'Verkäufe']].map(([k, l]) => `<button class="chip ${st.f === k ? 'on' : ''}" data-f="${k}">${l}</button>`).join('')}</div>
        ${h ? `<div class="list">${h}</div>` : '<p class="empty">Noch keine Einträge.</p>'}<p class="mute small">Eintrag antippen zum Ändern oder Löschen.</p><button class="btn g wide" data-act="close">Schließen</button>`,
      mount: p => p.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { st.f = b.dataset.f; refreshSheet(); }),
    };
  }, { full: true });
}
ACT.editMove = el => { const mv = S.moves.find(x => x.id === el.dataset.id); if (mv) openMove({ sid: el.dataset.sid, mv }); };

/* ================= KASSE ================= */
function getCart(ctx) { if (!S.ui.cart[ctx]) S.ui.cart[ctx] = { lines: [], override: null, tip: 0, given: null, pay: 'bar' }; return S.ui.cart[ctx]; }
const cartList = c => c.lines.reduce((t, l) => t + lineAmount(l), 0);
const cartTotal = c => c.override ?? cartList(c);
function inCartByKey(c) { const m = new Map(); for (const l of c.lines) if (l.pid) { const k = l.pid + ':' + (l.vid || ''); m.set(k, (m.get(k) || 0) + l.qty); } return m; }

function kasseView(ctx) {
  const o = ctxObj(ctx); const c = getCart(ctx); const lv = levels(ctx); const inc = inCartByKey(c); const showAll = !!S.ui.all['k' + ctx];
  const today = dayStr(); const st = stats(salesOf(ctx).filter(s => s.ts.startsWith(today)));
  let h = '';
  if (ctx[0] === 'a') { const w = curWeek(o); h += `<div class="card row" style="padding:10px 12px"><div class="grow"><b>Woche ${w.n}</b> <span class="mute small">seit ${dShort(w.from)}</span></div><button class="btn sm" data-act="weekLists">Listen</button><button class="btn sm a" data-act="weekClose">Woche ${w.n} abschließen</button></div>`; }
  h += `<div class="kpi"><div><span>Kassenstand (bar)</span><b>${eur(cashNow(ctx))}</b></div><div data-act="bons" data-ctx="${ctx}" style="cursor:pointer"><span>Heute · ${st.count} Verkäufe ›</span><b>${eur(st.gross)}</b></div></div>`;
  h += `<div class="chips"><button class="chip ${!showAll ? 'on' : ''}" data-act="kAll" data-ctx="${ctx}" data-v="0">Nur vorrätige</button><button class="chip ${showAll ? 'on' : ''}" data-act="kAll" data-ctx="${ctx}" data-v="1">Alle Produkte</button><button class="chip" data-act="bons" data-ctx="${ctx}">Bons</button></div>`;
  let tiles = '';
  for (const p of activeProducts()) {
    const ks = keysOf(p); const have = ks.reduce((t, k) => t + (lv.get(k) || 0), 0); const inC = ks.reduce((t, k) => t + (inc.get(k) || 0), 0);
    if (!showAll && have <= 0 && !inC) continue;
    const avail = have - inC;
    tiles += `<button class="tile ${have <= 0 ? 'dim' : ''}" data-act="prod" data-id="${p.id}" data-ctx="${ctx}"><b>${esc(p.name)}</b><span class="pr">${esc(priceText(p))}</span><span class="st ${avail <= 0 ? 'zero' : ''}">${avail}</span>${inC ? `<span class="inc">×${inC}</span>` : ''}</button>`;
  }
  tiles += `<button class="tile free" data-act="freeAmt" data-ctx="${ctx}"><b style="padding:0">＋ Freier Betrag</b></button>`;
  if (!showAll && tiles.split('class="tile ').length <= 2) h += `<div class="note">Im Bestand ist gerade nichts. ${ctx[0] === 'm' ? 'Pack unter „Bestand“ Ware ein oder' : 'Erfasse Ware unter „Bestand“ oder'} zeig alle Produkte.</div>`;
  h += `<div class="grid">${tiles}</div>`;
  return h;
}
ACT.kAll = el => { S.ui.all['k' + el.dataset.ctx] = el.dataset.v === '1'; save(); render(); };
function renderCartBar(ctx) {
  const bar = $('#cartbar'); const c = ctx ? getCart(ctx) : null;
  if (!c || !c.lines.length || sheets.length) { bar.hidden = true; document.body.classList.remove('cart'); return; }
  const n = c.lines.reduce((t, l) => t + l.qty, 0);
  bar.hidden = false; document.body.classList.add('cart'); bar.dataset.ctx = ctx;
  bar.innerHTML = `<div class="grow" style="flex:1"><div class="small">${n} Artikel${c.override != null ? ' · Rabatt' : ''}</div><b>${eur(cartTotal(c) + c.tip)}</b></div><span class="go">Kassieren ›</span>`;
}
$('#cartbar').onclick = () => openCheckout($('#cartbar').dataset.ctx);

function addToCart(ctx, { pid, vid = '', add = [], qty = 1, unit }) {
  const p = P(pid); const c = getCart(ctx); const custom = unit !== undefined;
  const u = custom ? unit : unitOf(p, vid); const ad = p.addons.filter(a => add.includes(a.id));
  const v = vid ? p.variants.find(x => x.id === vid) : null;
  const name = p.name + (v ? ' ' + v.name : '') + ad.map(a => ' + ' + a.name).join('');
  const key = [pid, vid, ad.map(a => a.id).join(','), u].join('|');
  let l = c.lines.find(x => x.key === key);
  if (l) l.qty += qty; else { l = { key, pid, vid, add: ad.map(a => a.id), addP: ad.reduce((t, a) => t + a.price, 0), t: custom ? [] : p.tiers.map(t => ({ ...t })), unit: u, name, qty }; c.lines.push(l); }
  c.override = null; c.given = null;
  const k = pid + ':' + vid; const left = (levels(ctx).get(k) || 0) - (inCartByKey(c).get(k) || 0);
  save(); render();
  if (left < 0) toast(`${name}: laut Bestand nicht mehr da. Trotzdem im Warenkorb.`);
}
ACT.prod = el => {
  const p = P(el.dataset.id), ctx = el.dataset.ctx;
  if (p.variants.length || p.addons.length || p.tiers.length) return openPicker(ctx, p);
  if (p.price === null) return askAmount('Preis: ' + p.name, null, v => addToCart(ctx, { pid: p.id, unit: v }), { hint: 'Für dieses Produkt ist kein fester Preis hinterlegt.', label: 'In den Warenkorb' });
  addToCart(ctx, { pid: p.id });
};
function openPicker(ctx, p) {
  const st = { add: [] }; const lv = levels(ctx); const inc = inCartByKey(getCart(ctx));
  openSheet(() => {
    const addP = p.addons.filter(a => st.add.includes(a.id)).reduce((t, a) => t + a.price, 0);
    const avail = k => (lv.get(k) || 0) - (inc.get(k) || 0);
    let h = `<h2>${esc(p.name)}</h2>`;
    if (p.addons.length) h += `<div class="fld"><span>Optionen</span><div class="chips">${p.addons.map(a => `<button class="chip ${st.add.includes(a.id) ? 'on' : ''}" data-ad="${a.id}">${esc(a.name)} +${eur(a.price)}</button>`).join('')}</div></div>`;
    if (p.variants.length) h += p.variants.map(v => `<button class="vbtn" data-v="${v.id}" data-n="1"><span>${esc(v.name)} <small>· da: ${avail(p.id + ':' + v.id)}</small></span><span>${v.price === null ? 'Preis eingeben' : eur(v.price + addP)}</span></button>`).join('');
    else {
      h += `<button class="vbtn" data-v="" data-n="1"><span>1 Stück <small>· da: ${avail(p.id + ':')}</small></span><span>${p.price === null ? 'Preis eingeben' : eur(p.price + addP)}</span></button>`;
      h += p.tiers.map(t => `<button class="vbtn" data-v="" data-n="${t.qty}"><span>${t.qty} Stück <small>Mengenpreis</small></span><span>${eur(t.price + addP * t.qty)}</span></button>`).join('');
    }
    if (p.tiers.length && p.variants.length) h += `<p class="mute small">Mengenpreis ${p.tiers.map(t => t.qty + ' für ' + eur(t.price)).join(', ')} wird automatisch berechnet.</p>`;
    else if (p.tiers.length) h += `<p class="mute small">Tipp: Der Mengenpreis greift auch automatisch, wenn du einzeln tippst.</p>`;
    return {
      html: h + `<button class="btn g wide" data-act="close">Abbrechen</button>`,
      mount: pn => {
        pn.querySelectorAll('[data-ad]').forEach(b => b.onclick = () => { const id = b.dataset.ad; st.add = st.add.includes(id) ? st.add.filter(x => x !== id) : [...st.add, id]; refreshSheet(); });
        pn.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
          const vid = b.dataset.v, n = +b.dataset.n; const u = unitOf(p, vid);
          closeSheet();
          if (u === null) setTimeout(() => askAmount('Preis: ' + p.name, null, v => addToCart(ctx, { pid: p.id, vid, add: st.add, qty: n, unit: v }), { label: 'In den Warenkorb' }), 60);
          else addToCart(ctx, { pid: p.id, vid, add: st.add, qty: n });
        });
      },
    };
  });
}
ACT.freeAmt = el => {
  const ctx = el.dataset.ctx;
  openSheet(() => ({
    html: `<h2>Freier Betrag</h2><p class="mute">Für etwas, das nicht in der Liste steht (kein Bestand).</p><div class="fld"><span>Bezeichnung</span><input id="fn" placeholder="Sonderanfertigung"></div><div class="fld"><span>Betrag</span><input id="fa" inputmode="decimal" placeholder="0,00"></div><p class="small neg" id="ferr"></p>
      <div class="btns" style="justify-content:flex-end"><button class="btn" data-act="close">Abbrechen</button><button class="btn p" id="ok">In den Warenkorb</button></div>`,
    mount: p => { setTimeout(() => p.querySelector('#fn').focus(), 80); p.querySelector('#ok').onclick = () => {
      const a = parseEur(p.querySelector('#fa').value); const n = p.querySelector('#fn').value.trim() || 'Sonstiges';
      if (a === null || a <= 0) { p.querySelector('#ferr').textContent = 'Bitte einen Betrag eingeben.'; return; }
      const c = getCart(ctx); c.lines.push({ key: 'free|' + uid(), pid: null, vid: '', add: [], addP: 0, t: [], unit: a, name: n, qty: 1, free: true }); c.override = null; save(); closeSheet();
    }; },
  }));
};

/* ---- Kassieren ---- */
function openCheckout(ctx) {
  openSheet(() => {
    const c = getCart(ctx); if (!c.lines.length) return { html: '<p class="empty">Der Warenkorb ist leer.</p><button class="btn wide" data-act="close">Schließen</button>' };
    const list = cartList(c), total = cartTotal(c), due = total + c.tip; const pm = payMethods(); if (!pm.includes(c.pay)) c.pay = 'bar';
    const quick = [5, 10, 20, 50, 100, 200].map(x => x * 100).filter(x => x > due).slice(0, 5);
    const chg = c.given != null ? c.given - due : null;
    return {
      html: `<div class="row"><h2 class="grow" style="margin:0">Kassieren</h2><button class="btn sm g" id="clr">Leeren</button></div>
        <div class="list" style="margin-top:10px">${c.lines.map((l, i) => `<div class="li" style="cursor:default"><div class="t"><b>${esc(l.name)}</b><small>${l.qty} × ${eur(l.unit + l.addP)}${lineAmount(l) !== l.qty * (l.unit + l.addP) ? ' · Mengenpreis' : ''}</small></div><div class="step"><button data-i="${i}" data-d="-1">${l.qty === 1 ? '×' : '−'}</button><b>${l.qty}</b><button data-i="${i}" data-d="1">+</button></div><span class="amt" style="min-width:74px;text-align:right">${eur(lineAmount(l))}</span></div>`).join('')}</div>
        <div class="totalbox" id="tot"><div class="row"><span class="grow mute">Summe ${c.override != null ? '(angepasst)' : ''} · antippen zum Ändern</span></div><div class="big">${eur(total)}</div>${c.override != null ? `<div class="small">statt ${eur(list)} · Rabatt ${eur(list - total)}</div>` : ''}</div>
        <div class="row" style="margin-bottom:8px"><button class="btn sm" id="tip">${c.tip ? 'Trinkgeld: ' + eur(c.tip) : 'Aufrunden / Trinkgeld …'}</button>${c.tip ? `<span class="grow mute small">Zu zahlen: <b>${eur(due)}</b></span>` : ''}</div>
        ${pm.length > 1 ? `<div class="fld"><span>Zahlungsart</span><div class="chips">${pm.map(k => `<button class="chip ${c.pay === k ? 'on' : ''}" data-pay="${k}">${PAYNAME[k]}</button>`).join('')}</div></div>` : ''}
        ${c.pay === 'bar' ? `<div class="fld"><span>Gegeben</span><div class="qbtns"><button class="btn sm ${c.given === due ? 'p' : ''}" data-g="${due}">Passend</button>${quick.map(q => `<button class="btn sm ${c.given === q ? 'p' : ''}" data-g="${q}">${eur(q)}</button>`).join('')}</div><input id="gv" inputmode="decimal" placeholder="Anderer Betrag" value="${c.given != null && c.given !== due && !quick.includes(c.given) ? eurIn(c.given) : ''}"></div>
        <div class="change" id="chg" ${chg === null ? 'hidden' : ''}>${chgHtml(chg)}</div>` : ''}
        <div class="sticky"><button class="btn p wide" id="done" style="min-height:52px;font-size:17px">Fertig · ${eur(due)} buchen</button></div>`,
      mount: p => {
        p.querySelector('#clr').onclick = () => { const old = JSON.stringify(c); S.ui.cart[ctx] = null; save(); closeSheet(); toast('Warenkorb geleert', 'Rückgängig', () => { S.ui.cart[ctx] = JSON.parse(old); save(); render(); }); };
        p.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const l = c.lines[+b.dataset.i]; l.qty += +b.dataset.d; if (l.qty <= 0) c.lines.splice(+b.dataset.i, 1); c.override = null; c.given = null; save(); if (!c.lines.length) { closeSheet(); return; } refreshSheet(); });
        p.querySelector('#tot').onclick = () => askAmount('Summe anpassen', total, v => { c.override = v === null || v === list ? null : v; save(); refreshSheet(); }, { hint: `Listenpreis: ${eur(list)}. Für einen Rabatt einfach den neuen Betrag eingeben.`, allowEmpty: true, extra: c.override != null ? { label: 'Zurücksetzen', fn: () => { c.override = null; save(); refreshSheet(); } } : null });
        p.querySelector('#tip').onclick = () => openTip(c, total);
        p.querySelectorAll('[data-pay]').forEach(b => b.onclick = () => { c.pay = b.dataset.pay; save(); refreshSheet(); });
        p.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { c.given = +b.dataset.g; save(); refreshSheet(); });
        const gv = p.querySelector('#gv'); if (gv) gv.oninput = () => { const v = parseEur(gv.value); c.given = v; const box = p.querySelector('#chg'); box.hidden = v === null; box.innerHTML = chgHtml(v === null ? null : v - due); bindChg(p, c, due); p.querySelectorAll('[data-g]').forEach(b => b.classList.remove('p')); };
        bindChg(p, c, due);
        p.querySelector('#done').onclick = () => {
          if (c.pay === 'bar' && c.given != null && c.given < due) { toast('Es fehlen noch ' + eur(due - c.given) + '.'); return; }
          bookSale(ctx);
        };
      },
    };
  });
}
/* Trinkgeld: Kunde sagt „Machen Sie 55“ → App rechnet den Rest als Trinkgeld aus */
function openTip(c, total) {
  const ups = [...new Set([100, 500, 1000].map(s => Math.ceil((total + 1) / s) * s))].filter(x => x > total).sort((a, b) => a - b).slice(0, 3);
  openSheet(() => ({
    html: `<h2>Aufrunden / Trinkgeld</h2><p class="mute">Summe: <b>${eur(total)}</b></p>
      <div class="fld"><span>Kunde zahlt insgesamt</span><div class="qbtns">${ups.map(u => `<button class="btn sm" data-up="${u}">${eur(u)}</button>`).join('')}</div>
      <input id="tz" inputmode="decimal" placeholder="z. B. 55" value="${c.tip ? eurIn(total + c.tip) : ''}"></div>
      <p id="tinfo" class="mute" style="min-height:22px">${c.tip ? 'Trinkgeld: <b>' + eur(c.tip) + '</b>' : ''}</p>
      <div class="fld"><span>Oder Trinkgeld direkt</span><input id="tt" inputmode="decimal" placeholder="z. B. 2" value="${c.tip ? eurIn(c.tip) : ''}"></div>
      <p class="small neg" id="terr"></p>
      <div class="btns" style="justify-content:flex-end">${c.tip ? '<button class="btn g" id="t0">Kein Trinkgeld</button>' : ''}<button class="btn" data-act="close">Abbrechen</button><button class="btn p" id="tok">Übernehmen</button></div>`,
    mount: p => {
      const tz = p.querySelector('#tz'), tt = p.querySelector('#tt'), info = p.querySelector('#tinfo'), err = p.querySelector('#terr');
      setTimeout(() => tz.focus(), 80);
      const fromTotal = () => { const v = parseEur(tz.value); err.textContent = ''; if (v === null) { info.innerHTML = ''; return; } if (v < total) { info.innerHTML = ''; err.textContent = 'Das ist weniger als die Summe. Für einen Rabatt die Summe antippen.'; return; } tt.value = eurIn(v - total); info.innerHTML = 'Trinkgeld: <b>' + eur(v - total) + '</b>'; };
      tz.oninput = fromTotal;
      tt.oninput = () => { const v = parseEur(tt.value); err.textContent = ''; tz.value = v === null ? '' : eurIn(total + v); info.innerHTML = v ? 'Kunde zahlt insgesamt: <b>' + eur(total + v) + '</b>' : ''; };
      const apply = tip => { c.tip = tip; save(); closeSheet(); refreshSheet(); }; // „Gegeben“ bleibt stehen
      p.querySelectorAll('[data-up]').forEach(b => b.onclick = () => apply(+b.dataset.up - total));
      p.querySelector('#t0')?.addEventListener('click', () => apply(0));
      p.querySelector('#tok').onclick = () => { const v = parseEur(tt.value); if (v === null || v < 0) { if (!tt.value.trim() && !tz.value.trim()) return apply(0); err.textContent = 'Bitte einen gültigen Betrag eingeben.'; return; } apply(v); };
      tz.onkeydown = tt.onkeydown = e => { if (e.key === 'Enter') p.querySelector('#tok').click(); };
    },
  }));
}
function chgHtml(chg) { if (chg === null) return ''; if (chg < 0) return `<div class="mute">Es fehlen noch</div><div class="big neg">${eur(-chg)}</div>`; return `<div class="mute">Rückgeld</div><div class="big">${eur(chg)}</div>${chg > 0 ? '<button class="btn sm g" id="chg2tip">Rückgeld als Trinkgeld</button>' : ''}`; }
function bindChg(p, c, due) { const b = p.querySelector('#chg2tip'); if (b) b.onclick = () => { c.tip += c.given - due; save(); refreshSheet(); }; }
function bookSale(ctx) {
  const c = getCart(ctx); const o = ctxObj(ctx);
  const lines = c.lines.map(l => ({ pid: l.pid, vid: l.vid, add: l.add, addP: l.addP, t: l.t, unit: l.unit, name: l.name, qty: l.qty, amount: lineAmount(l), free: !!l.free }));
  const list = lines.reduce((t, l) => t + l.amount, 0);
  const s = { id: uid(), ts: nowTs(), ctx, week: ctx[0] === 'a' ? curWeek(o).n : null, lines, list, total: cartTotal(c), tip: c.tip || 0, pay: c.pay || 'bar', given: c.given };
  S.sales.push(s); const old = JSON.stringify(c); S.ui.cart[ctx] = null; save(); closeSheet();
  toast('Gebucht · ' + eur(s.total + s.tip), 'Rückgängig', () => { S.sales = S.sales.filter(x => x !== s); S.ui.cart[ctx] = JSON.parse(old); save(); render(); }, 5000);
}

/* ---- Bons ---- */
ACT.bons = el => openBons(el.dataset.ctx);
function openBons(ctx) {
  openSheet(() => {
    const ss = salesOf(ctx).sort((a, b) => a.ts < b.ts ? 1 : -1); let h = '', last = '';
    for (const s of ss) {
      const d = s.ts.slice(0, 10); if (d !== last) { last = d; const st = stats(ss.filter(x => x.ts.startsWith(d))); h += `<div class="li head"><span style="flex:1">${dLong(d)}</span><span>${eur(st.gross)}</span></div>`; }
      h += `<div class="li" data-act="openSale" data-id="${s.id}"><div class="t"><b>${tTime(s.ts)} · ${esc(s.lines.map(l => (l.qty > 1 ? l.qty + '× ' : '') + l.name).join(', '))}</b><small>${s.week ? 'Woche ' + s.week + ' · ' : ''}${PAYNAME[s.pay || 'bar']}${s.tip ? ' · Trinkgeld ' + eur(s.tip) : ''}${s.list !== s.total ? ' · Rabatt ' + eur(s.list - s.total) : ''}</small></div><span class="amt">${eur(s.total + s.tip)}</span></div>`;
    }
    return { html: `<h2>Bons · ${esc(ctxName(ctx))}</h2>${h ? `<div class="list">${h}</div>` : '<p class="empty">Noch keine Verkäufe.</p>'}<p class="mute small">Bon antippen, um ihn zu ändern oder zu löschen. Der Bestand rechnet sich automatisch mit.</p><button class="btn g wide" data-act="close">Schließen</button>` };
  }, { full: true });
}
ACT.openSale = el => {
  const s = S.sales.find(x => x.id === el.dataset.id); if (!s) return;
  const d = JSON.parse(JSON.stringify(s)); const disc0 = s.list - s.total; let touched = false;
  const o = ctxObj(s.ctx);
  openSheet(() => {
    d.lines.forEach(l => l.amount = l.free ? l.unit * l.qty : lineAmount(l)); d.list = d.lines.reduce((t, l) => t + l.amount, 0);
    if (!touched) d.total = Math.max(0, d.list - disc0);
    return {
      html: `<h2>Bon vom ${dShort(d.ts)} ${tTime(d.ts)}</h2>
        <div class="list">${d.lines.map((l, i) => `<div class="li" style="cursor:default"><div class="t"><b>${esc(l.name)}</b><small>${eur(l.unit + (l.addP || 0))} pro Stück</small></div><div class="step"><button data-i="${i}" data-d="-1">${l.qty === 1 ? '×' : '−'}</button><b>${l.qty}</b><button data-i="${i}" data-d="1">+</button></div><span class="amt" style="min-width:70px;text-align:right">${eur(l.amount)}</span></div>`).join('')}</div>
        <div class="g2"><button class="totalbox" id="tot" style="font:inherit;color:inherit;text-align:left;margin:0"><span class="mute small">Summe${d.list !== d.total ? ' (Rabatt ' + eur(d.list - d.total) + ')' : ''}</span><div style="font-size:22px;font-weight:800">${eur(d.total)}</div></button><button class="totalbox" id="tip" style="font:inherit;color:inherit;text-align:left;margin:0"><span class="mute small">Trinkgeld</span><div style="font-size:22px;font-weight:800">${eur(d.tip)}</div></button></div>
        <div class="g2" style="margin-top:10px"><div class="fld"><span>Datum und Uhrzeit</span><input type="datetime-local" id="bt" value="${d.ts.slice(0, 16)}"></div>
        ${s.ctx[0] === 'a' ? `<div class="fld"><span>Woche</span><select id="bw">${o.weeks.map(w => `<option value="${w.n}" ${w.n === d.week ? 'selected' : ''}>Woche ${w.n}</option>`).join('')}</select></div>` : `<div class="fld"><span>Zahlungsart</span><select id="bp">${['bar', 'karte', 'paypal'].map(k => `<option value="${k}" ${d.pay === k ? 'selected' : ''}>${PAYNAME[k]}</option>`).join('')}</select></div>`}</div>
        ${s.ctx[0] === 'a' ? `<div class="fld"><span>Zahlungsart</span><select id="bp">${['bar', 'karte', 'paypal'].map(k => `<option value="${k}" ${d.pay === k ? 'selected' : ''}>${PAYNAME[k]}</option>`).join('')}</select></div>` : ''}
        <div class="btns sticky"><button class="btn r" id="del">Bon löschen</button><span style="flex:1"></span><button class="btn" data-act="close">Abbrechen</button><button class="btn p" id="ok">Speichern</button></div>`,
      mount: p => {
        const rd = () => { const t = p.querySelector('#bt').value; if (t) d.ts = t + ':00'; const w = p.querySelector('#bw'); if (w) d.week = +w.value; d.pay = p.querySelector('#bp').value; };
        p.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { rd(); const l = d.lines[+b.dataset.i]; l.qty += +b.dataset.d; if (l.qty <= 0) d.lines.splice(+b.dataset.i, 1); refreshSheet(); });
        p.querySelector('#tot').onclick = () => { rd(); askAmount('Summe', d.total, v => { touched = true; d.total = v ?? d.list; refreshSheet(); }, { hint: 'Listenpreis: ' + eur(d.list) }); };
        p.querySelector('#tip').onclick = () => { rd(); askAmount('Trinkgeld', d.tip || null, v => { d.tip = v || 0; refreshSheet(); }, { allowEmpty: true }); };
        p.querySelector('#del').onclick = () => confirmSheet('Bon löschen?', 'Die Ware zählt dann wieder zum Bestand.', 'Löschen', () => { const i = S.sales.indexOf(s); S.sales.splice(i, 1); save(); closeSheet(); toast('Bon gelöscht', 'Rückgängig', () => { S.sales.splice(i, 0, s); save(); render(); }); }, true);
        p.querySelector('#ok').onclick = () => {
          rd(); if (!d.lines.length) { toast('Ohne Artikel bitte „Bon löschen“ nehmen.'); return; }
          Object.assign(s, { ts: d.ts, week: d.week, pay: d.pay, lines: d.lines, list: d.list, total: d.total, tip: d.tip }); save(); closeSheet(); toast('Bon gespeichert');
        };
      },
    };
  });
};

/* ================= PRODUKTE & PREISE ================= */
function viewProdukte() {
  const act = activeProducts(), arch = S.products.filter(p => p.archived).sort(byName);
  let h = `<div class="row" style="margin-bottom:10px"><input id="pq" placeholder="Produkt suchen …" class="grow" data-inp="pq" value="${esc(S.ui.pq || '')}"><button class="btn p" data-act="prodNew">＋ Neu</button></div>`;
  h += `<div class="list">${act.map(p => `<div class="li" data-act="prodEdit" data-id="${p.id}" data-row="${esc(p.name.toLowerCase())}"><div class="t"><b>${esc(p.name)}</b><small>${prodSummary(p)}</small></div><span style="color:var(--sub)">›</span></div>`).join('')}</div>`;
  if (arch.length) h += `<div class="sec">Gestrichene Produkte</div><div class="list">${arch.map(p => `<div class="li" data-act="prodEdit" data-id="${p.id}" data-row="${esc(p.name.toLowerCase())}"><div class="t"><b class="strike">${esc(p.name)}</b><small>antippen zum Wiederherstellen</small></div></div>`).join('')}</div>`;
  h += `<p class="mute small">${act.length} Produkte. Preisänderungen gelten ab sofort, schon gebuchte Verkäufe behalten ihren alten Preis.</p>`;
  setTimeout(() => filterProducts(), 0);
  return { title: 'Produkte & Preise', html: h };
}
function prodSummary(p) {
  const parts = [];
  if (p.variants.length) parts.push(p.variants.map(v => v.name + ' ' + (v.price === null ? 'offen' : eur(v.price))).join(' · '));
  else parts.push(p.price === null ? 'Preis offen (wird beim Verkauf abgefragt)' : eur(p.price));
  if (p.addons.length) parts.push(p.addons.map(a => a.name + ' +' + eur(a.price)).join(', '));
  if (p.tiers.length) parts.push(p.tiers.map(t => t.qty + ' Stück ' + eur(t.price)).join(', '));
  return esc(parts.join(' · '));
}
function filterProducts() { const q = (S.ui.pq || '').toLowerCase(); document.querySelectorAll('#main [data-row]').forEach(r => r.style.display = r.dataset.row.includes(q) ? '' : 'none'); }
INP.pq = el => { S.ui.pq = el.value; filterProducts(); };
ACT.prodNew = () => openProduct(null);
ACT.prodEdit = el => { const p = P(el.dataset.id); if (p.archived) return confirmSheet('Wiederherstellen?', `„${esc(p.name)}“ kommt zurück in die Preisliste und die Kasse.`, 'Wiederherstellen', () => { p.archived = false; save(); render(); }); openProduct(p); };
function openProduct(p) {
  const d = p ? JSON.parse(JSON.stringify(p)) : { id: uid(), name: '', price: null, variants: [], addons: [], tiers: [], archived: false };
  const rows = (arr, kind) => arr.map((x, i) => `<div class="edrow"><input data-k="${kind}" data-i="${i}" data-f="${kind === 'tiers' ? 'qty' : 'name'}" ${kind === 'tiers' ? 'inputmode="numeric"' : ''} value="${esc(kind === 'tiers' ? x.qty : x.name)}" placeholder="${kind === 'tiers' ? 'Anzahl' : kind === 'addons' ? 'z. B. lackiert' : 'z. B. klein'}"><input data-k="${kind}" data-i="${i}" data-f="price" inputmode="decimal" value="${eurIn(x.price)}" placeholder="${kind === 'addons' ? '+ €' : '€'}"><button class="x" data-del="${kind}" data-i="${i}" aria-label="Entfernen">×</button></div>`).join('');
  openSheet(() => ({
    html: `<h2>${p ? 'Produkt bearbeiten' : 'Neues Produkt'}</h2>
      <div class="fld"><span>Name</span><input id="pn" value="${esc(d.name)}" placeholder="z. B. Weidenherz"></div>
      ${d.variants.length ? '' : `<div class="fld"><span>Preis</span><input id="pp" inputmode="decimal" value="${eurIn(d.price)}" placeholder="leer = Preis wird beim Verkauf abgefragt"></div>`}
      <div class="fld"><span>Ausführungen (z. B. klein/groß, mit/ohne Glas) – jede mit eigenem Preis und Bestand</span>${rows(d.variants, 'variants')}<button class="btn sm" data-addrow="variants">＋ Ausführung</button></div>
      <div class="fld"><span>Aufpreis-Optionen (z. B. lackiert)</span>${rows(d.addons, 'addons')}<button class="btn sm" data-addrow="addons">＋ Option</button></div>
      <div class="fld"><span>Mengenpreise (z. B. 5 Stück für 20 €)</span>${rows(d.tiers, 'tiers')}<button class="btn sm" data-addrow="tiers">＋ Mengenpreis</button></div>
      <p class="small neg" id="perr"></p>
      <div class="btns sticky">${p ? '<button class="btn r" id="arch">Streichen</button>' : ''}<span style="flex:1"></span><button class="btn" data-act="close">Abbrechen</button><button class="btn p" id="ok">Speichern</button></div>`,
    mount: pn => {
      const rd = () => {
        d.name = pn.querySelector('#pn').value; const pp = pn.querySelector('#pp'); if (pp) d.price = parseEur(pp.value);
        pn.querySelectorAll('[data-k]').forEach(i => { const x = d[i.dataset.k][+i.dataset.i]; if (i.dataset.f === 'price') x.price = parseEur(i.value); else if (i.dataset.f === 'qty') x.qty = parseInt(i.value) || 0; else x.name = i.value; });
      };
      pn.querySelectorAll('[data-addrow]').forEach(b => b.onclick = () => {
        rd(); const k = b.dataset.addrow;
        if (k === 'variants') { if (!d.variants.length && d.price !== null) d.variants.push({ id: uid(), name: 'normal', price: d.price }); d.variants.push({ id: uid(), name: '', price: null }); }
        if (k === 'addons') d.addons.push({ id: uid(), name: '', price: null });
        if (k === 'tiers') d.tiers.push({ qty: 5, price: null });
        refreshSheet(); const ins = pn.ownerDocument.querySelectorAll(`#sheet [data-k="${k}"][data-f="${k === 'tiers' ? 'qty' : 'name'}"]`); ins[ins.length - 1]?.focus();
      });
      pn.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { rd(); d[b.dataset.del].splice(+b.dataset.i, 1); if (b.dataset.del === 'variants' && d.variants.length === 1) { d.price = d.variants[0].price; d.variants = []; } refreshSheet(); });
      pn.querySelector('#arch')?.addEventListener('click', () => confirmSheet('Produkt streichen?', `„${esc(p.name)}“ verschwindet aus Preisliste und Kasse. Alte Verkäufe und Listen bleiben vollständig. Du kannst es jederzeit wiederherstellen.`, 'Streichen', () => { p.archived = true; save(); closeAll(); render(); toast('Gestrichen', 'Rückgängig', () => { p.archived = false; save(); render(); }); }, true));
      pn.querySelector('#ok').onclick = () => {
        rd(); const err = m => pn.querySelector('#perr').textContent = m;
        d.name = d.name.trim(); if (!d.name) return err('Bitte einen Namen eingeben.');
        if (S.products.some(x => x.id !== d.id && !x.archived && x.name.toLowerCase() === d.name.toLowerCase())) return err('Ein Produkt mit diesem Namen gibt es schon.');
        d.variants = d.variants.filter(v => v.name.trim() || v.price !== null); if (d.variants.some(v => !v.name.trim())) return err('Jede Ausführung braucht einen Namen.');
        d.variants.forEach(v => v.name = v.name.trim()); if (d.variants.length === 1) { d.price = d.variants[0].price; d.variants = []; }
        if (d.variants.length) d.price = null;
        d.addons = d.addons.filter(a => a.name.trim()); if (d.addons.some(a => a.price === null)) return err('Bitte bei jeder Option den Aufpreis eintragen.');
        d.tiers = d.tiers.filter(t => t.qty || t.price !== null); if (d.tiers.some(t => t.qty < 2 || t.price === null)) return err('Mengenpreis: Anzahl ab 2 und einen Preis eintragen.');
        if (p) Object.assign(p, d); else S.products.push(d);
        save(); closeSheet(); toast(p ? 'Gespeichert' : 'Produkt angelegt');
      };
    },
  }));
}

/* ================= EINSTELLUNGEN & SICHERUNG ================= */
ACT.settings = () => openSheet(() => ({
  html: `<h2>Einstellungen</h2>
    <div class="card"><h2>Zahlungsarten</h2><label class="check" style="padding:6px 0"><input type="checkbox" checked disabled><span class="grow">Bar</span></label>
      <label class="check" style="padding:6px 0"><input type="checkbox" id="sk" ${S.settings.karte ? 'checked' : ''}><span class="grow">Karte</span></label>
      <label class="check" style="padding:6px 0"><input type="checkbox" id="sp" ${S.settings.paypal ? 'checked' : ''}><span class="grow">PayPal</span></label>
      <p class="mute small" style="margin:6px 0 0">Ist nur Bar aktiv, fragt die Kasse nicht nach.</p></div>
    <div class="card"><h2>Gespeicherte Marktnamen</h2>${S.settings.marketNames.length ? [...S.settings.marketNames].sort(sortDe).map(n => `<div class="row"><span class="grow">${esc(n)}</span><button class="x" data-mn="${esc(n)}" aria-label="Entfernen">×</button></div>`).join('') : '<p class="mute small">Noch keine. Sie entstehen beim Starten eines Markts.</p>'}</div>
    <div class="card"><h2>Datensicherung</h2><p class="mute small">Alles liegt nur auf diesem Handy. Sichere regelmäßig, z. B. nach jedem Markt.${S.settings.lastBackup ? ' Letzte Sicherung: ' + dFull(S.settings.lastBackup) + '.' : ''}</p>
      <div class="btns"><button class="btn sm p" data-act="backup">Sicherung speichern</button><label class="btn sm">Sicherung laden<input type="file" id="rf" accept=".json,application/json" hidden></label></div></div>
    <p class="mute small" style="text-align:center">Markt- &amp; Saisonverkauf · Version ${VERSION}</p><button class="btn sm wide" id="upd" style="margin-bottom:8px">Nach Update suchen</button><button class="btn g wide" data-act="close">Schließen</button>`,
  mount: p => {
    p.querySelector('#upd').onclick = checkUpdate;
    p.querySelector('#sk').onchange = e => { S.settings.karte = e.target.checked; save(); };
    p.querySelector('#sp').onchange = e => { S.settings.paypal = e.target.checked; save(); };
    p.querySelectorAll('[data-mn]').forEach(b => b.onclick = () => { S.settings.marketNames = S.settings.marketNames.filter(n => n !== b.dataset.mn); save(); refreshSheet(); });
    p.querySelector('#rf').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => {
      try { const d = JSON.parse(r.result); if (!d || !d.v || !Array.isArray(d.products)) throw 0;
        confirmSheet('Sicherung laden?', `Sicherung mit ${d.products.length} Produkten und ${d.sales.length} Verkäufen. Die aktuellen Daten auf diesem Handy werden ersetzt.`, 'Laden', () => { S = migrate(d); save(); closeAll(); render(); toast('Sicherung geladen ✓'); }, true);
      } catch (x) { toast('Das ist keine gültige Sicherung.'); } }; r.readAsText(f); };
  },
}));
ACT.backup = () => {
  const txt = JSON.stringify(S); S.settings.lastBackup = dayStr(); save(); render();
  saveFile(new TextEncoder().encode(txt), `Saisonverkauf-Sicherung-${dayStr()}.json`, 'application/json');
};

/* ================= Ereignisse ================= */
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el) return; const f = ACT[el.dataset.act]; if (f) f(el, e); });
document.addEventListener('input', e => { const el = e.target.closest('[data-inp]'); if (el && INP[el.dataset.inp]) INP[el.dataset.inp](el, 'input'); });
document.addEventListener('change', e => { const el = e.target.closest('[data-inp]'); if (el && INP[el.dataset.inp]) INP[el.dataset.inp](el, 'change'); });

/* Updates: neue Version erkennen und per Knopf sofort laden */
let swReg = null;
if (!framed && 'serviceWorker' in navigator) {
  const hadCtrl = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(r => { swReg = r; r.update().catch(() => { }); }).catch(() => { });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadCtrl) toast('Neue Version ist da.', 'Jetzt laden', () => location.reload(), 60000); });
}
async function checkUpdate() {
  if (!swReg) { location.reload(); return; }
  toast('Suche nach Updates …'); try { await swReg.update(); } catch (e) { }
  setTimeout(() => location.reload(), 1500);
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
render();
