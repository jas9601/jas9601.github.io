'use strict';
/* ===== Markt- & Saisonverkauf · Verkauf/Kasse (gemeinsam mit der Markthilfe) ===== */
/* ================= KASSE ================= */
function getCart(ctx) { if (!S.ui.cart[ctx]) S.ui.cart[ctx] = { lines: [], override: null, tip: 0, given: null, pay: 'bar' }; return S.ui.cart[ctx]; }
const cartList = c => c.lines.reduce((t, l) => t + lineAmount(l), 0);
const cartTotal = c => c.override ?? cartList(c);
function inCartByKey(c) { const m = new Map(); for (const l of c.lines) if (l.pid) { const k = l.pid + ':' + (l.vid || ''); m.set(k, (m.get(k) || 0) + l.qty); } return m; }

function kasseView(ctx) {
  const o = ctxObj(ctx); const c = getCart(ctx); const lv = levels(ctx); const inc = inCartByKey(c); const showAll = !!S.ui.all['k' + ctx];
  const today = dayStr(); const st = stats(salesOf(ctx).filter(s => s.ts.startsWith(today)));
  let h = '';
  if (ctx[0] === 'a') {
    const w = curWeek(o); S.ui.vw = S.ui.vw || {}; const vw = S.ui.vw[o.id]; const weeks = o.weeks.filter(x => x.closed || x === w);
    if (weeks.length > 1) h += `<div class="chips" id="wchips">${weeks.map(x => `<button class="chip ${(vw ? vw === x.n : x === w) ? 'on' : ''}" data-act="viewWeek" data-n="${x === w ? '' : x.n}">Woche ${x.n}${x === w ? ' (läuft)' : ''}</button>`).join('')}</div>`;
    if (vw && vw !== w.n && o.weeks.some(x => x.n === vw)) return h + weekReadView(o, vw);
    h += `<div class="card" style="padding:10px 12px"><div class="row"><div class="grow"><b>Woche ${w.n}</b> <span class="mute small">läuft seit ${dShort(w.from)}</span></div><button class="btn sm" data-act="weekLists">Listen</button></div><button class="btn a wide" data-act="weekClose" style="margin-top:8px;min-height:48px;font-size:16px">Woche ${w.n} abschließen</button></div>`;
  }
  if (HELPER && typeof mhNotes === 'function') h += mhNotes();
  if (HELPER) { const n = S.sales.length; h += `<div class="card row" style="padding:10px 12px"><div class="grow"><b>${n ? n + (n === 1 ? ' Verkauf' : ' Verkäufe') + ' noch nicht übertragen' : 'Alles übertragen ✓'}</b><div class="mute small">Stand vom Haupthandy: ${S.mh.pkgAt ? dShort(S.mh.pkgAt) + ' ' + tTime(S.mh.pkgAt) : '–'}</div></div><button class="btn sm a" data-act="mhSend">An Haupthandy senden</button></div>`; }
  else h += `<div class="kpi"><div data-act="floatEdit" data-ctx="${ctx}" style="cursor:pointer"><span>Kassenstand (bar) ›</span><b>${eur(cashNow(ctx))}</b></div><div data-act="bons" data-ctx="${ctx}" style="cursor:pointer"><span>Heute · ${st.count} Verkäufe ›</span><b>${eur(st.gross)}</b></div></div>`;
  h += `<div class="chips"><button class="chip ${!showAll ? 'on' : ''}" data-act="kAll" data-ctx="${ctx}" data-v="0">Nur vorrätige</button><button class="chip ${showAll ? 'on' : ''}" data-act="kAll" data-ctx="${ctx}" data-v="1">Alle Produkte</button>${HELPER ? '' : `<button class="chip" data-act="bons" data-ctx="${ctx}">Bons</button>`}<button class="chip" data-act="custQr" id="custqr">📱 QR für Kunden</button></div>`;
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
    html: `<h2>Freier Betrag</h2><p class="mute">Für etwas, das nicht in der Liste steht (kein Bestand).</p><div class="fld"><span>Bezeichnung</span><input id="fn" placeholder="Sonderanfertigung"></div><div class="fld"><span>Betrag</span><input id="fa" ${NUM} placeholder="0,00"></div><p class="small neg" id="ferr"></p>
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
    const list = cartList(c); const pm = payMethods(); if (!pm.includes(c.pay)) c.pay = 'bar';
    const bar = c.pay === 'bar'; if (!bar && c.field === 'given') c.field = null; if (bar && !c.field) c.field = 'given';
    const n = c.lines.reduce((t, l) => t + l.qty, 0); const showLines = c.showLines ?? c.lines.length <= 2;
    return {
      html: `<div class="row"><h2 class="grow" style="margin:0">Kassieren</h2><button class="btn sm g" id="clr">Leeren</button></div>
        <button class="vbtn" id="tl" style="margin:10px 0 ${showLines ? '0' : '8px'};padding:9px 12px"><span>${n} Artikel <small>· ${eur(list)}</small></span><small>${showLines ? 'Liste ausblenden ▴' : 'Liste anzeigen ▾'}</small></button>
        ${showLines ? `<div class="list" style="margin:6px 0 8px">${c.lines.map((l, i) => `<div class="li" style="cursor:default"><div class="t"><b>${esc(l.name)}</b><small>${l.qty} × ${eur(l.unit + l.addP)}${lineAmount(l) !== l.qty * (l.unit + l.addP) ? ' · Mengenpreis' : ''}</small></div><div class="step"><button data-i="${i}" data-d="-1">${l.qty === 1 ? '×' : '−'}</button><b>${l.qty}</b><button data-i="${i}" data-d="1">+</button></div><span class="amt" style="min-width:74px;text-align:right">${eur(lineAmount(l))}</span></div>`).join('')}</div>` : ''}
        <div class="${bar ? 'g2' : ''}">
          <button class="cbox" id="tot"><span class="small mute" id="totlab"></span><div class="cval" id="totval"></div><div class="small" id="totold"></div></button>
          ${bar ? '<button class="cbox" id="gbox"><span class="small mute">Gegeben</span><div class="cval" id="gval"></div></button>' : ''}
        </div>
        <div class="row" style="margin:8px 0;min-height:36px"><button class="btn sm" id="tip">${c.tip ? 'Trinkgeld: ' + eur(c.tip) : 'Aufrunden / Trinkgeld …'}</button><button class="btn sm g" id="rst">Rabatt zurücksetzen</button>${c.tip ? `<span class="grow mute small" style="text-align:right">Zu zahlen: <b id="duev"></b></span>` : ''}</div>
        ${pm.length > 1 ? `<div class="chips">${pm.map(k => `<button class="chip ${c.pay === k ? 'on' : ''}" data-pay="${k}">${PAYNAME[k]}</button>`).join('')}</div>` : ''}
        ${bar ? '<div class="change" id="chg"></div><div class="qrow" id="qrow"><button class="btn sm" data-g="0">Passend</button><button class="btn sm" data-g="0"></button><button class="btn sm" data-g="0"></button><button class="btn sm" data-g="0"></button></div>' : ''}
        <div class="cfoot2">${c.field || bar ? `<p class="small mute" style="margin:4px 2px" id="fieldlab"></p>${npPad('data-ck')}` : ''}
          <button class="btn p wide" id="done" style="min-height:52px;font-size:17px;margin-top:8px"></button></div>`,
      mount: p => {
        const $p = s => p.querySelector(s);
        // Nur Zahlen und Texte aktualisieren – die Tasten bleiben genau an ihrem Platz
        const upd = () => {
          const total = cartTotal(c), due = total + c.tip; const typing = f => c.field === f && c.buf != null;
          $p('#tot').classList.toggle('on', c.field === 'total');
          $p('#totlab').textContent = 'Summe' + (c.override != null ? ' (Rabatt)' : '') + ' · antippen';
          $p('#totval').textContent = typing('total') ? (c.buf || '0') + ' €' : eur(total);
          $p('#totold').textContent = c.override != null ? 'statt ' + eur(list) : '';
          $p('#rst').style.display = c.override != null ? '' : 'none';
          if ($p('#duev')) $p('#duev').textContent = eur(due);
          if (bar) {
            $p('#gbox').classList.toggle('on', c.field === 'given');
            $p('#gval').textContent = typing('given') ? (c.buf || '0') + ' €' : c.given != null ? eur(c.given) : '–';
            const chg = c.given != null ? c.given - due : null; const box = $p('#chg');
            box.style.display = chg === null ? 'none' : ''; box.innerHTML = chg === null ? '' : chgHtml(chg);
            box.classList.toggle('neg', chg !== null && chg < 0); bindChg(p, c, due);
            const quick = [5, 10, 20, 50, 100, 200, 500].map(x => x * 100).filter(x => x > due).slice(0, 3);
            const qb = p.querySelectorAll('#qrow [data-g]'); qb[0].dataset.g = due; qb[0].classList.toggle('p', c.given === due);
            for (let i = 1; i < 4; i++) { const q = quick[i - 1]; qb[i].style.visibility = q ? 'visible' : 'hidden'; if (q) { qb[i].dataset.g = q; qb[i].textContent = q % 100 ? eur(q) : q / 100 + ' €'; qb[i].classList.toggle('p', c.given === q); } }
          }
          if ($p('#fieldlab')) $p('#fieldlab').innerHTML = c.field ? 'Die Tasten tippen in: <b>' + (c.field === 'total' ? 'Summe' : 'Gegeben') + '</b>' : 'Zum Ändern die Summe antippen';
          $p('#done').textContent = 'Fertig · ' + eur(due) + ' buchen';
          save();
        };
        upd();
        $p('#clr').onclick = () => { const old = JSON.stringify(c); S.ui.cart[ctx] = null; save(); closeSheet(); toast('Warenkorb geleert', 'Rückgängig', () => { S.ui.cart[ctx] = JSON.parse(old); save(); render(); }); };
        $p('#tl').onclick = () => { c.showLines = !showLines; save(); refreshSheet(); };
        p.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const l = c.lines[+b.dataset.i]; l.qty += +b.dataset.d; if (l.qty <= 0) c.lines.splice(+b.dataset.i, 1); c.override = null; c.given = null; c.buf = null; save(); if (!c.lines.length) { closeSheet(); return; } refreshSheet(); });
        $p('#tot').onclick = () => { c.field = 'total'; c.buf = null; upd(); };
        $p('#gbox')?.addEventListener('click', () => { c.field = 'given'; c.buf = null; upd(); });
        $p('#rst').onclick = () => { c.override = null; c.buf = null; upd(); };
        $p('#tip').onclick = () => openTip(c, cartTotal(c));
        p.querySelectorAll('[data-pay]').forEach(b => b.onclick = () => { c.pay = b.dataset.pay; c.buf = null; save(); refreshSheet(); });
        p.querySelectorAll('#qrow [data-g]').forEach(b => b.onclick = () => { c.given = +b.dataset.g; c.field = 'given'; c.buf = null; upd(); });
        npBind(p, 'data-ck', key => {
          if (!c.field) c.field = 'total';
          const s = npApply(c.buf ?? '', key, c.buf == null, false); c.buf = s; const v = parseEur(s);
          if (c.field === 'given') c.given = v; else c.override = v === null || v === list ? null : v;
          upd();
        });
        $p('#done').onclick = () => {
          const due = cartTotal(c) + c.tip;
          if (c.pay === 'bar' && c.given != null && c.given < due) { toast('Es fehlen noch ' + eur(due - c.given) + '.'); return; }
          c.buf = null; c.field = null; bookSale(ctx);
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
      <input id="tz" ${NUM} placeholder="z. B. 55" value="${c.tip ? eurIn(total + c.tip) : ''}"></div>
      <p id="tinfo" class="mute" style="min-height:22px">${c.tip ? 'Trinkgeld: <b>' + eur(c.tip) + '</b>' : ''}</p>
      <div class="fld"><span>Oder Trinkgeld direkt</span><input id="tt" ${NUM} placeholder="z. B. 2" value="${c.tip ? eurIn(c.tip) : ''}"></div>
      <p class="small neg" id="terr"></p>
      <div class="btns" style="justify-content:flex-end">${c.tip ? '<button class="btn g" id="t0">Kein Trinkgeld</button>' : ''}<button class="btn" data-act="close">Abbrechen</button><button class="btn p" id="tok">Übernehmen</button></div>`,
    mount: p => {
      const tz = p.querySelector('#tz'), tt = p.querySelector('#tt'), info = p.querySelector('#tinfo'), err = p.querySelector('#terr');
      setTimeout(() => tz.focus(), 80);
      const fromTotal = () => { const v = parseEur(tz.value); err.textContent = ''; if (v === null) { info.innerHTML = ''; return; } if (v < total) { info.innerHTML = ''; err.textContent = 'Das ist weniger als die Summe. Für einen Rabatt die Summe antippen.'; return; } tt.value = eurIn(v - total); info.innerHTML = 'Trinkgeld: <b>' + eur(v - total) + '</b>'; };
      tz.oninput = fromTotal;
      tt.oninput = () => { const v = parseEur(tt.value); err.textContent = ''; tz.value = v === null ? '' : eurIn(total + v); info.innerHTML = v ? 'Kunde zahlt insgesamt: <b>' + eur(total + v) + '</b>' : ''; };
      const apply = tip => { c.tip = tip; c.buf = null; save(); closeSheet(); refreshSheet(); }; // „Gegeben“ bleibt stehen
      p.querySelectorAll('[data-up]').forEach(b => b.onclick = () => apply(+b.dataset.up - total));
      p.querySelector('#t0')?.addEventListener('click', () => apply(0));
      p.querySelector('#tok').onclick = () => { const v = parseEur(tt.value); if (v === null || v < 0) { if (!tt.value.trim() && !tz.value.trim()) return apply(0); err.textContent = 'Bitte einen gültigen Betrag eingeben.'; return; } apply(v); };
      tz.onkeydown = tt.onkeydown = e => { if (e.key === 'Enter') p.querySelector('#tok').click(); };
    },
  }));
}
function chgHtml(chg) { if (chg === null) return ''; if (chg < 0) return `<div class="mute">Es fehlen noch</div><div class="big neg">${eur(-chg)}</div>`; return `<div class="mute">Rückgeld</div><div class="big">${eur(chg)}</div>${chg > 0 ? '<button class="btn sm" id="chg2tip">Stimmt so (Rückgeld als Trinkgeld)</button>' : ''}`; }
function bindChg(p, c, due) { const b = p.querySelector('#chg2tip'); if (b) b.onclick = () => { c.tip += c.given - due; c.buf = null; save(); refreshSheet(); }; }
function bookSale(ctx) {
  const c = getCart(ctx); const o = ctxObj(ctx);
  const lines = c.lines.map(l => ({ pid: l.pid, vid: l.vid, add: l.add, addP: l.addP, t: l.t, unit: l.unit, name: l.name, qty: l.qty, amount: lineAmount(l), free: !!l.free }));
  const list = lines.reduce((t, l) => t + l.amount, 0);
  const s = { id: uid(), ts: nowTs(), ctx, week: ctx[0] === 'a' ? curWeek(o).n : null, lines, list, total: cartTotal(c), tip: c.tip || 0, pay: c.pay || 'bar', given: c.given };
  if (HELPER) { s.seq = ++S.mh.seq; s.dev = S.mh.dev; S.sales.push(s); S.ui.cart[ctx] = null; save(); closeSheet(); toast('Gebucht · ' + eur(s.total + s.tip)); if (typeof mhAfterSale === 'function') mhAfterSale(s); return; }
  S.sales.push(s); const old = JSON.stringify(c); S.ui.cart[ctx] = null; save(); closeSheet();
  toast('Gebucht · ' + eur(s.total + s.tip), 'Rückgängig', () => { S.sales = S.sales.filter(x => x !== s); S.ui.cart[ctx] = JSON.parse(old); save(); render(); }, 5000);
}

/* ---- Ältere Woche ansehen (nur lesen, die Kasse bucht immer in die laufende Woche) ---- */
function weekReadView(a, n) {
  const w = a.weeks.find(x => x.n === n); const ss = salesOf('a:' + a.id).filter(s => s.week === n); const st = stats(ss);
  return `<div class="note" style="background:#E3ECF5;border-color:#2D5279"><b>Woche ${n} · ${weekRange(a, w)}</b><br><span class="small">Nur zum Nachschauen. Neue Verkäufe zählen immer zur laufenden Woche.</span></div>
    <div class="kpi"><div><span>Einnahmen Woche ${n}</span><b>${eur(st.gross)}</b></div><div><span>Verkäufe</span><b>${st.count}</b></div></div>
    <div class="card"><h2>Tage</h2>${st.days.size ? `<table class="t">${[...st.days].map(([d, D]) => `<tr><td>${dLong(d)}</td><td class="r">${eur(D.gross)}</td></tr>`).join('')}<tr class="sum"><td>Gesamt</td><td class="r">${eur(st.gross)}</td></tr></table>` : '<p class="mute">Keine Verkäufe in dieser Woche.</p>'}</div>
    <div class="btns"><button class="btn sm" data-act="bons" data-ctx="a:${a.id}" data-week="${n}">Bons dieser Woche</button><button class="btn sm" data-act="pdfWeekDetail" data-id="${a.id}" data-n="${n}">PDF mit Produkten</button><button class="btn sm" data-act="pdfWeekSum" data-id="${a.id}" data-n="${n}">PDF Tagessummen</button></div>
    <button class="btn p wide" data-act="viewWeek" data-n="" style="margin-top:10px">Zurück zur laufenden Woche ${curWeek(a).n}</button>`;
}
ACT.viewWeek = el => { const a = openAdvent(); if (!a) return; S.ui.vw = S.ui.vw || {}; if (el.dataset.n) S.ui.vw[a.id] = +el.dataset.n; else delete S.ui.vw[a.id]; save(); render(); window.scrollTo(0, 0); };

/* ---- Links für Kunden als QR-Code ---- */
const linksOf = () => ((HELPER ? S.mh.links : S.settings.links) || []).filter(l => l && l.url && l.url.trim());
const normUrl = u => { u = String(u).trim(); return /^https?:\/\//i.test(u) ? u : 'https://' + u.replace(/^\/+/, ''); };
ACT.custQr = () => {
  const ls = linksOf();
  if (!ls.length) { toast(HELPER ? 'Das Haupthandy hat noch keine Links eingetragen.' : 'Leg zuerst im Zahnrad unter „Links für Kunden“ einen Link an.'); return; }
  if (ls.length === 1) { showLinkQr(ls[0]); return; }
  openSheet(() => ({
    html: `<h2>QR für Kunden</h2><p class="mute">Welchen Link möchtest du zeigen?</p>${ls.map((l, i) => `<button class="vbtn linkbtn" data-li="${i}"><span class="lt"><b>${esc(l.name || 'Link')}</b><small>${esc(l.url.replace(/^https?:\/\//i, '').replace(/\/$/, '')).replace(/\//g, '/<wbr>').replace(/-/g, '-<wbr>')}</small></span><span class="go">›</span></button>`).join('')}<button class="btn g wide" data-act="close">Abbrechen</button>`,
    mount: p => p.querySelectorAll('[data-li]').forEach(b => b.onclick = () => { closeSheet(); showLinkQr(ls[+b.dataset.li]); }),
  }));
};
async function showLinkQr(l) {
  try { await qrLibs('gen'); } catch (e) { toast('QR-Code konnte nicht erstellt werden.'); return; }
  const url = normUrl(l.url);
  openSheet(() => ({
    html: `<h2 style="text-align:center">${esc(l.name || 'Link')}</h2><div style="background:#fff;border-radius:14px;padding:10px;display:flex;justify-content:center"><canvas id="lqr" aria-label="QR-Code für ${esc(url)}"></canvas></div>
      <p style="text-align:center;font-size:19px;font-weight:700;word-break:break-all;margin:12px 0 4px">${esc(url.replace(/^https?:\/\//i, '').replace(/\/$/, ''))}</p><p class="mute small" style="text-align:center;margin:0 0 12px">Einfach mit der Handykamera scannen.</p>
      <button class="btn g wide" data-act="close">Fertig</button>`,
    mount: p => qrDraw(p.querySelector('#lqr'), unescape(encodeURIComponent(url)), Math.min(window.innerWidth - 60, 340)),
  }));
}

/* 📱-Markierung für Verkäufe der Markthilfe */
function helperBadge(s) { return s.helper ? `<span class="badge" style="background:#E3ECF5;color:#2D5279;margin-right:4px">📱 ${esc(s.helperName || 'Markthilfe')}</span>` : ''; }

/* ---- Bons ---- */
ACT.bons = el => openBons(el.dataset.ctx, el.dataset.week ? +el.dataset.week : null);
function openBons(ctx, week) {
  openSheet(() => {
    const ss = salesOf(ctx).filter(s => !week || s.week === week).sort((a, b) => a.ts < b.ts ? 1 : -1); let h = '', last = '';
    for (const s of ss) {
      const d = s.ts.slice(0, 10); if (d !== last) { last = d; const st = stats(ss.filter(x => x.ts.startsWith(d))); h += `<div class="li head"><span style="flex:1">${dLong(d)}</span><span>${eur(st.gross)}</span></div>`; }
      h += `<div class="li" data-act="openSale" data-id="${s.id}"><div class="t"><b>${tTime(s.ts)} · ${esc(s.lines.map(l => (l.qty > 1 ? l.qty + '× ' : '') + l.name).join(', '))}</b><small>${helperBadge(s)}${s.week ? 'Woche ' + s.week + ' · ' : ''}${PAYNAME[s.pay || 'bar']}${s.tip ? ' · Trinkgeld ' + eur(s.tip) : ''}${s.list !== s.total ? ' · Rabatt ' + eur(s.list - s.total) : ''}</small></div><span class="amt">${eur(s.total + s.tip)}</span></div>`;
    }
    return { html: `<h2>Bons · ${esc(ctxName(ctx))}${week ? ' · Woche ' + week : ''}</h2>${h ? `<div class="list">${h}</div>` : '<p class="empty">Noch keine Verkäufe.</p>'}<p class="mute small">Bon antippen, um ihn zu ändern oder zu löschen. Der Bestand rechnet sich automatisch mit.</p><button class="btn g wide" data-act="close">Schließen</button>` };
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
      html: `<h2>Bon vom ${dShort(d.ts)} ${tTime(d.ts)}</h2>${s.helper ? `<p class="note" style="margin-top:-4px">📱 Verkauft auf der Markthilfe${s.helperName ? ' von <b>' + esc(s.helperName) + '</b>' : ''}, um ${tTime(s.ts)} Uhr.</p>` : ''}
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

