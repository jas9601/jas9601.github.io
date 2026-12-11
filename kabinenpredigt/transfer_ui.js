// Kabinenpredigt – Oberfläche für Transfers, Verhandlungen und Finanzen (Etappe 3)
'use strict';
const canDeal = () => ['sd', 'both'].includes(myRole());
const stepOf = v => v < 1e5 ? 5e3 : v < 1e6 ? 25e3 : v < 1e7 ? 100e3 : v < 5e7 ? 500e3 : 1e6;
const endTxt = ctr => '30.06.' + (ctr + 1);
function intPill(p, c) { const s = interest(p, c); const [t, k] = INT_TXT(s); return `<span class="pill ${k}">${t}</span>`; }
const room = c => c.wb - payroll(c);

function budgetCard() {
  const my = myClub(); const wi = windowInfo();
  const r = room(my);
  return `<div class="card"><div class="grid2"><div><div class="tiny">Transferbudget</div><b>${money(my.tb)}</b></div><div><div class="tiny">Gehaltsrahmen frei</div><b style="color:${r < 0 ? 'var(--red)' : 'inherit'}">${money(r)}</b><div class="tiny">pro Jahr</div></div></div>
  ${canDeal() ? '<button class="btn sm" id="tofin" style="margin-top:10px">💶 Budget umschichten</button>' : ''}<div class="tiny" style="margin-top:8px">${wi.open ? `🟢 ${wi.name}-Transferfenster offen bis ${fmtDate(wi.end)}` : `🔴 Transferfenster geschlossen – nächstes ab ${fmtDate(wi.next)}. Vereinslose Spieler kannst du jederzeit holen${inSecondHalf() ? ', Spieler mit auslaufendem Vertrag per Vorvertrag' : ''}.`}</div></div>`;
}
function plRow(p, extra) {
  const c = p.club ? club(p.club) : null;
  return `<button class="it tap" style="width:100%;text-align:left" data-p="${p.id}"><span class="pos ${posCls(p.pos)}">${p.pos}</span><div class="sp col"><span><b>${esc(pname(p))}</b> <span class="tiny">${flag(natOf(p))} ${age(p, G.season)} J.</span></span><span class="tiny">${c ? esc(c.name) : 'vereinslos'} · ${money(marketValue(p))}${extra ? ' · ' + extra : ''}</span></div>${ovrBox(ovr(p))}</button>`;
}

// ---------- Tab „Transfers“ ----------
function renderMarkt() {
  const my = myClub(); if (!my) { app.innerHTML = '<div class="empty">Kein Verein</div>'; return; }
  const m = UI.mkt || 'suche';
  const offN = (G.offers || []).length;
  let body = '';
  if (m === 'suche') body = searchHtml();
  else if (m === 'beob') { const ps = (G.watch || []).map(id => G.players[id]).filter(Boolean); body = ps.length ? `<div class="card list">${ps.map(p => plRow(p, p.club !== my.id ? INT_TXT(interest(p, my))[0] : '')).join('')}</div>` : '<div class="empty">Noch niemand beobachtet. Tippe in einem Spielerprofil auf ⭐.</div>'; }
  else if (m === 'verh') body = negHtml();
  else if (m === 'angeb') body = offersHtml();
  else body = tickerHtml();
  app.innerHTML = `<div class="top">${badge(my)}<h1 class="sp">Transfers</h1>${!canDeal() ? `<span class="pill">${myRole() === 'trainer' ? 'Sportdirektor: KI' : 'Ansicht'}</span>` : ''}</div>
  ${budgetCard()}
  <div class="chips">${[['suche', '🔎 Suche'], ['beob', '⭐ Beobachtet'], ['verh', '🤝 Verhandlungen'], ['angeb', `📨 Angebote${offN ? ' (' + offN + ')' : ''}`], ['ticker', '📰 Ticker']].map(([k, n]) => `<button class="chip ${m === k ? 'on' : ''}" data-mk="${k}">${n}</button>`).join('')}</div>${body}`;
  app.querySelectorAll('[data-mk]').forEach(b => b.onclick = () => { UI.mkt = b.dataset.mk; render(); });
  app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => playerSheet(+b.dataset.p));
  if ($('#tofin')) $('#tofin').onclick = () => go(() => { UI.view = viewFinanzen; });
  bindSearch(); bindOffers(); bindNegList();
}
const TS0 = { pos: '', lg: '', age: 40, omin: 0, mv: 0, will: false };
function searchHtml() {
  const t = UI.ts = UI.ts || Object.assign({}, TS0); const my = myClub();
  const lgs = [['', 'Alle Ligen'], ['DE', 'Deutschland'], ...LEAGUES.filter(l => G.leagues[l.id]).map(l => [l.id, l.short]), ['EU', 'Übriges Europa'], ['FREE', 'Vereinslos'], ['EXP', 'Vertrag läuft aus']];
  const mvs = [[0, 'egal'], [250e3, '250 Tsd.'], [1e6, '1 Mio.'], [3e6, '3 Mio.'], [10e6, '10 Mio.'], [30e6, '30 Mio.'], [80e6, '80 Mio.']];
  let ps = [];
  for (const id in G.players) {
    const p = G.players[id]; if (p.club === my.id) continue;
    if (t.pos && p.pos !== t.pos) continue;
    const c = p.club ? G.clubs[p.club] : null;
    if (t.lg === 'FREE') { if (c) continue; } else if (t.lg === 'EXP') { if (!c || p.ctr !== G.season) continue; } else if (t.lg === 'DE') { if (!c || c.land !== 'DE') continue; } else if (t.lg === 'EU') { if (!c || c.league) continue; } else if (t.lg && (!c || c.league !== t.lg)) continue;
    if (age(p, G.season) > t.age) continue;
    const o = ovr(p); if (o < t.omin) continue;
    if (t.mv && marketValue(p) > t.mv) continue;
    ps.push(p);
  }
  ps.sort((a, b) => ovr(b) - ovr(a) || marketValue(a) - marketValue(b));
  if (t.will) ps = ps.slice(0, 1500).filter(p => interest(p, my) >= 0);
  const n = ps.length; ps = ps.slice(0, 60);
  return `<div class="card">
   <div class="chips" style="flex-wrap:wrap">${['', ...POS].map(x => `<button class="chip ${t.pos === x ? 'on' : ''}" data-tp="${x}">${x || 'Alle'}</button>`).join('')}</div>
   <div class="day"><span class="sp">Liga</span><select id="tlg">${lgs.map(([k, v]) => `<option value="${k}" ${t.lg === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></div>
   <div class="day"><span class="sp">Höchstens ${t.age} Jahre</span><input type="range" id="tage" min="16" max="40" value="${t.age}" style="width:45%"></div>
   <div class="day"><span class="sp">Stärke ab ${t.omin || '–'}</span><input type="range" id="tomin" min="0" max="90" step="2" value="${t.omin}" style="width:45%"></div>
   <div class="day"><span class="sp">Marktwert bis</span><select id="tmv">${mvs.map(([k, v]) => `<option value="${k}" ${t.mv === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
   <div class="day"><div class="sp col"><span>Nur wechselwillige</span><span class="tiny">Spieler, die sich einen Wechsel zu ${esc(my.name)} vorstellen können</span></div><button class="sw ${t.will ? 'on' : ''}" id="twill"><i></i></button></div></div>
   <div class="tiny" style="margin:0 4px 6px">${n} Spieler gefunden${n > 60 ? ', die besten 60 werden gezeigt' : ''}</div>
   <div class="card list">${ps.length ? ps.map(p => plRow(p, INT_TXT(interest(p, my))[0])).join('') : '<div class="empty">Keine Treffer</div>'}</div>`;
}
function bindSearch() {
  const t = UI.ts; if (!t || !$('#tlg')) return;
  app.querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { t.pos = b.dataset.tp; render(); });
  $('#tlg').onchange = e => { t.lg = e.target.value; render(); };
  $('#tmv').onchange = e => { t.mv = +e.target.value; render(); };
  $('#tage').oninput = e => { e.target.parentNode.querySelector('span').textContent = `Höchstens ${e.target.value} Jahre`; }; $('#tage').onchange = e => { t.age = +e.target.value; render(); };
  $('#tomin').oninput = e => { e.target.parentNode.querySelector('span').textContent = `Stärke ab ${e.target.value}`; }; $('#tomin').onchange = e => { t.omin = +e.target.value; render(); };
  $('#twill').onclick = () => { t.will = !t.will; render(); };
}
function negHtml() {
  const my = myClub(); const rows = [];
  for (const pid in (G.negs || {})) { const n = G.negs[pid]; const p = G.players[pid]; if (!p || p.club === my.id && n.kind !== 'renew') continue; const st = n.lock > G.day ? `abgebrochen (gesperrt bis ${fmtDate(n.lock)})` : n.clubOk ? `Ablöse ${money(n.fee)} vereinbart – Vertrag offen` : `${n.pat} Versuche übrig`; rows.push(plRow(p, st)); }
  const pend = (G.pend || []).filter(x => x.to === my.id).map(x => G.players[x.pid]).filter(Boolean);
  const wish = (G.wish || []).map(id => G.players[id]).filter(Boolean);
  return `${rows.length ? `<h2>Laufende Verhandlungen</h2><div class="card list">${rows.join('')}</div>` : ''}
  ${pend.length ? `<h2>Vorverträge (kommen am 1. Juli)</h2><div class="card list">${pend.map(p => plRow(p, 'ablösefrei')).join('')}</div>` : ''}
  ${wish.length ? `<h2>Wünsche an den Sportdirektor</h2><div class="card list">${wish.map(p => plRow(p, 'wird geprüft')).join('')}</div>` : ''}
  ${!rows.length && !pend.length && !wish.length ? `<div class="empty">Keine laufenden Verhandlungen.<br>${canDeal() ? 'Öffne ein Spielerprofil und tippe auf „Verhandeln“.' : 'Als Trainer kannst du dem Sportdirektor Spieler vorschlagen.'}</div>` : ''}`;
}
function bindNegList() { }
function offersHtml() {
  const os = G.offers || [];
  if (!os.length) return `<div class="empty">Keine Angebote für deine Spieler.<br>${canDeal() ? 'Setz Spieler auf die Transferliste, dann melden sich eher Interessenten.' : ''}</div>`;
  return os.map(o => { const p = G.players[o.pid], b = club(o.from); if (!p || !b) return ''; return `<div class="card"><div class="row">${badge(b)}<div class="sp col"><b>${esc(b.name)}</b><span class="tiny">bietet für <b>${esc(fullname(p))}</b> (${p.pos}, ${age(p, G.season)}, Marktwert ${money(marketValue(p))})</span></div></div>
   <div class="row" style="margin:10px 0"><span class="sp tiny">Angebot · gültig bis ${fmtDate(o.exp)}</span><b style="font-size:18px">${money(o.fee)}</b></div>
   ${canDeal() ? `<div class="grid2"><button class="btn acc" data-oa="${o.id}">Annehmen</button><button class="btn" data-or="${o.id}">Ablehnen</button></div><div class="tiny" style="margin:10px 0 6px">Mehr fordern:</div><div class="chips">${[1.1, 1.25, 1.5].map(f => `<button class="chip" data-oc="${o.id}" data-f="${f}">${money(roundMoney(o.fee * f))}</button>`).join('')}</div>` : ''}</div>`; }).join('');
}
function bindOffers() {
  const find = id => G.offers.find(o => o.id === +id);
  const sell = (o, fee) => { const p = G.players[o.pid], b = club(o.from); doTransfer(p, b, fee, wageDemand(p, b), contractYearsAI(p), expRole(p, b)); news('transfer', `${p.fn} ${p.ln} wechselt für ${money(fee)} zu ${b.name}.`); toast(`Verkauft: ${money(fee)} 💰`); save(); render(); };
  app.querySelectorAll('[data-oa]').forEach(b => b.onclick = () => { const o = find(b.dataset.oa); if (o) sell(o, o.fee); });
  app.querySelectorAll('[data-or]').forEach(b => b.onclick = () => { G.offers = G.offers.filter(o => o.id !== +b.dataset.or); toast('Angebot abgelehnt'); save(); render(); });
  app.querySelectorAll('[data-oc]').forEach(b => b.onclick = () => {
    const o = find(b.dataset.oc); if (!o) return; const want = roundMoney(o.fee * +b.dataset.f); const bc = club(o.from);
    if (want <= o.max) { sell(o, want); return; }
    if (o.fee < o.max && !o.raised && rnd() < 0.6) { o.fee = o.max; o.raised = true; toast(`${bc.short} erhöht auf ${money(o.max)} – mehr gibt es nicht`); }
    else { G.offers = G.offers.filter(x => x !== o); toast(`${bc.short} zieht das Angebot zurück`); news('angebot', `${bc.name} hat das Interesse an ${G.players[o.pid].fn} ${G.players[o.pid].ln} verloren.`); }
    save(); render();
  });
}
function tickerHtml() {
  const my = myClub(); const f = UI.tkf || 'alle';
  let l = G.tlog || [];
  if (f === 'de') l = l.filter(t => (club(t.t) && club(t.t).land === 'DE') || (club(t.f) && club(t.f).land === 'DE'));
  else if (f === 'liga') l = l.filter(t => (club(t.t) && club(t.t).league === my.league) || (club(t.f) && club(t.f).league === my.league));
  else if (f === 'top') l = l.filter(t => t.fee >= 10e6);
  l = l.slice(0, 80);
  setTimeout(() => app.querySelectorAll('[data-tk]').forEach(b => b.onclick = () => { UI.tkf = b.dataset.tk; render(); }), 0);
  return `<div class="chips">${[['alle', 'Alle'], ['de', 'Deutschland'], ['liga', 'Meine Liga'], ['top', 'Ab 10 Mio.']].map(([k, n]) => `<button class="chip ${f === k ? 'on' : ''}" data-tk="${k}">${n}</button>`).join('')}</div>
  <div class="card list">${l.length ? l.map(t => `<div class="it" ${G.players[t.pid] ? `data-p="${t.pid}"` : ''}><span class="pos ${posCls(t.pos)}">${t.pos}</span><div class="sp col"><span><b>${esc(t.n)}</b> <span class="tiny">${t.ag} J.</span></span><span class="tiny">${esc(t.fn)} → ${esc(t.tn)} · ${fmtDate(t.d)}</span></div><b class="small">${t.k === 'frei' ? 'Vertrag aufgelöst' : t.fee ? money(t.fee) : 'ablösefrei'}</b></div>`).join('') : '<div class="empty">Noch keine Transfers</div>'}</div>`;
}

// ---------- Spielerprofil: Transferbereich ----------
function trBlock(p) {
  const my = myClub(); if (!my || !G.v3) return '';
  const own = p.club === my.id; const role = myRole(); const w = (G.watch || []).includes(p.id);
  if (own) {
    const left = p.ctr - G.season;
    const promise = p.prom != null ? `<div class="tiny" style="margin-top:6px">Zugesagte Rolle: <b>${ROLE_NAMES[p.prom]}</b></div>` : '';
    const clause = p.cl ? `<div class="tiny">Ausstiegsklausel: <b>${money(p.cl)}</b></div>` : '';
    if (!canDeal()) return `<h2>Vertrag</h2><div class="card"><div class="tiny">Läuft bis ${endTxt(p.ctr)}${left === 0 ? ' – <b style="color:var(--amb)">läuft aus</b>' : ''}. Verträge regelt der ${role === 'board' ? 'Sportdirektor' : 'Sportdirektor'}.</div>${promise}${clause}</div>`;
    return `<h2>Vertrag</h2><div class="card"><div class="tiny">Läuft bis ${endTxt(p.ctr)}${left === 0 ? ' – <b style="color:var(--amb)">läuft aus</b>' : ''} · Wechselbereitschaft bei Vertragsgespräch: ${INT_TXT(Math.min(20, 10 - (plvl(p) - my.rep) / 2))[0]}</div>${promise}${clause}
    <div class="grid2" style="margin-top:10px"><button class="btn" id="tr-renew">✍️ Verlängern</button><button class="btn" id="tr-list">${p.tl ? '✅ Auf der Transferliste' : '🏷️ Auf Transferliste'}</button></div>
    <button class="btn ghost" id="tr-rel" style="margin-top:8px">Vertrag auflösen (Abfindung ${money(severance(p))})</button></div>`;
  }
  const c = p.club ? club(p.club) : null;
  const a = c ? askingFee(p, my) : { fee: 0 };
  const pre = c && p.ctr === G.season && inSecondHalf();
  const lbl = !c ? '✍️ Vertrag anbieten' : pre && !inWindow() ? '✍️ Vorvertrag verhandeln' : '🤝 Verhandeln';
  return `<h2>Transfer</h2><div class="card">
  <div class="row" style="flex-wrap:wrap;gap:6px">${intPill(p, my)}${c ? `<span class="pill">Vertrag bis ${endTxt(p.ctr)}</span>` : '<span class="pill acc">ablösefrei</span>'}${p.tl ? '<span class="pill amb">auf der Transferliste</span>' : ''}${a.unsell ? '<span class="pill red">gilt als unverkäuflich</span>' : ''}</div>
  ${c ? `<div class="tiny" style="margin-top:8px">Geschätzte Ablöse für ${esc(my.short)}: <b>${money(roundMoney(a.fee * (0.9 + (p.id % 7) / 30)))}</b>${pre ? ' · Vertrag läuft aus: Vorvertrag möglich, ab 1. Juli ablösefrei' : ''}</div>` : ''}
  <div class="grid2" style="margin-top:10px"><button class="btn" id="tr-watch">${w ? '⭐ Beobachtet' : '☆ Beobachten'}</button>
  ${canDeal() ? `<button class="btn acc" id="tr-neg">${lbl}</button>` : role === 'trainer' ? `<button class="btn acc" id="tr-wish">${(G.wish || []).includes(p.id) ? '✅ Vorgeschlagen' : '📝 Dem SD vorschlagen'}</button>` : '<span></span>'}</div></div>`;
}
function bindTr(box, p) {
  const re = () => { box.remove(); playerSheet(p.id); render(); };
  const q = s => box.querySelector(s);
  if (q('#tr-watch')) q('#tr-watch').onclick = () => { G.watch = G.watch || []; const i = G.watch.indexOf(p.id); if (i >= 0) G.watch.splice(i, 1); else G.watch.push(p.id); save(); re(); };
  if (q('#tr-wish')) q('#tr-wish').onclick = () => { G.wish = G.wish || []; if (!G.wish.includes(p.id)) { G.wish.push(p.id); toast('Der Sportdirektor kümmert sich darum'); } save(); re(); };
  if (q('#tr-list')) q('#tr-list').onclick = () => { p.tl = !p.tl; toast(p.tl ? 'Steht jetzt auf der Transferliste' : 'Von der Transferliste genommen'); save(); re(); };
  if (q('#tr-neg')) q('#tr-neg').onclick = () => { box.remove(); openNeg(p.id); };
  if (q('#tr-renew')) q('#tr-renew').onclick = () => { box.remove(); openNeg(p.id); };
  if (q('#tr-rel')) q('#tr-rel').onclick = () => {
    const cost = severance(p);
    const s = document.createElement('div'); s.className = 'sheet'; s.innerHTML = `<div class="box"><div class="grab"></div><b>Vertrag mit ${esc(fullname(p))} auflösen?</b><div class="small muted" style="margin:8px 0 14px">Er bekommt eine Abfindung von ${money(cost)} und ist danach vereinslos. Das lässt sich nicht rückgängig machen.</div><div class="grid2"><button class="btn" id="rc">Abbrechen</button><button class="btn acc" id="rok">Auflösen</button></div></div>`;
    document.body.appendChild(s); box.remove();
    s.querySelector('#rc').onclick = () => s.remove();
    s.querySelector('#rok').onclick = () => { releasePlayer(p, cost); news('vertrag', `Der Vertrag mit ${p.fn} ${p.ln} wurde aufgelöst (Abfindung ${money(cost)}).`); s.remove(); save(); render(); toast('Vertrag aufgelöst'); };
  };
}

// ---------- Verhandlungsbogen ----------
function negKind(p) { const my = myClub(); if (p.club === my.id) return 'renew'; if (!p.club) return 'free'; if (p.ctr === G.season && inSecondHalf() && !inWindow()) return 'pre'; return 'buy'; }
function openNeg(pid) {
  const p = G.players[pid]; const my = myClub(); if (!p || !my) return;
  G.negs = G.negs || {};
  const kind = negKind(p);
  const n = G.negs[pid] = G.negs[pid] || { pat: 3, clubOk: false, fee: 0, lock: 0, kind };
  n.kind = kind;
  const box = document.createElement('div'); box.className = 'sheet'; document.body.appendChild(box);
  box.onclick = e => { if (e.target === box) box.remove(); };
  const mv = marketValue(p);
  const yBase = kind === 'pre' ? G.season + 1 : G.season;
  const minEnd = kind === 'renew' ? Math.max(G.season + 1, p.ctr + 1) : yBase + 1;
  const st = UI.negS = { fee: roundMoney(mv * 0.85), wage: 0, end: Math.min(yBase + prefYears(p), yBase + 5), role: null, hg: 0, cl: false, msg: '' };
  if (st.end < minEnd) st.end = minEnd;
  st.role = expRole(p, my); st.wage = roundMoney(wageDemand(p, my) * 0.88);
  const clAmt = roundMoney(Math.max(mv * 2.5, (n.fee || 0) * 1.8, 1e6));
  const draw = () => {
    const locked = n.lock > G.day;
    const lure = 5; const intr = interest(p, my);
    const clubStage = kind === 'buy' && !n.clubOk;
    let inner = '';
    if (locked) inner = `<div class="empty">Die Gespräche sind abgebrochen. Neuer Anlauf frühestens am ${fmtDate(n.lock)}.</div>`;
    else if (kind !== 'renew' && intr + lure < 0) inner = `<div class="card"><b>Kein Interesse</b><div class="small muted" style="margin-top:6px">${esc(p.fn)} ${esc(p.ln)} lässt ausrichten, dass ein Wechsel zu ${esc(my.name)} für ihn nicht in Frage kommt${plvl(p) > my.rep + 10 ? ' – er sieht sich bei einem größeren Verein' : ''}.</div></div>`;
    else if (kind === 'buy' && !inWindow()) inner = `<div class="card"><b>Transferfenster geschlossen</b><div class="small muted" style="margin-top:6px">Verhandlungen mit ${esc(club(p.club).name)} sind erst wieder ab ${fmtDate(windowInfo().next)} möglich.</div></div>`;
    else if (clubStage) inner = `<div class="tiny">Schritt 1 von 2 · Ablöse mit ${esc(club(p.club).name)} · Marktwert ${money(mv)} · ${n.pat} Versuch${n.pat === 1 ? '' : 'e'} übrig</div>
      <div class="card" style="margin-top:8px;text-align:center"><div class="tiny">Dein Angebot</div><b style="font-size:24px">${money(st.fee)}</b>
      <div class="row" style="justify-content:center;gap:6px;margin-top:10px">${[-10, -1, 1, 10].map(k => `<button class="btn sm" data-fs="${k}">${k > 0 ? '+' : '−'}${money(Math.abs(k) * stepOf(st.fee))}</button>`).join('')}</div>
      <div class="chips" style="justify-content:center;margin-top:8px">${[0.7, 0.85, 1, 1.2, 1.5].map(f => `<button class="chip" data-ff="${f}">${Math.round(f * 100)} %</button>`).join('')}</div>
      <div class="tiny">Transferbudget: ${money(my.tb)}</div></div>
      <button class="btn acc" id="ng-club">Angebot abschicken</button>`;
    else {
      const ys = []; for (let e = minEnd; e <= yBase + 5; e++) ys.push(e);
      const hgC = Math.round(st.wage * st.hg);
      inner = `<div class="tiny">${kind === 'buy' ? `Schritt 2 von 2 · Ablöse vereinbart: ${money(n.fee)} · ` : kind === 'pre' ? 'Vorvertrag ab 1. Juli · ' : kind === 'free' ? 'Vereinslos · ' : 'Vertragsverlängerung · '}${n.pat} Versuch${n.pat === 1 ? '' : 'e'} übrig</div>
      <div class="card" style="margin-top:8px;text-align:center"><div class="tiny">Gehalt pro Jahr${kind === 'renew' ? ` (bisher ${money(p.wage)})` : ''}</div><b style="font-size:24px">${money(st.wage)}</b><div class="tiny">≈ ${money(Math.round(st.wage / 12))} im Monat</div>
      <div class="row" style="justify-content:center;gap:6px;margin-top:10px">${[-10, -1, 1, 10].map(k => `<button class="btn sm" data-ws="${k}">${k > 0 ? '+' : '−'}${money(Math.abs(k) * stepOf(st.wage) / 5)}</button>`).join('')}</div>
      <div class="tiny" style="margin-top:6px">Gehaltsrahmen frei: ${money(room(my) + (kind === 'renew' ? p.wage : 0))}</div></div>
      <div class="tiny" style="margin:4px 2px">Vertrag bis</div><div class="chips">${ys.map(e => `<button class="chip ${st.end === e ? 'on' : ''}" data-ye="${e}">${e}</button>`).join('')}</div>
      <div class="tiny" style="margin:4px 2px">Zugesagte Rolle</div><div class="chips">${ROLE_NAMES.map((r, i) => `<button class="chip ${st.role === i ? 'on' : ''}" data-ro="${i}">${r}</button>`).join('')}</div>
      <div class="tiny" style="margin:4px 2px">Handgeld (einmalig, in Jahresgehältern)</div><div class="chips">${[0, 0.25, 0.5, 1].map(h => `<button class="chip ${st.hg === h ? 'on' : ''}" data-hg="${h}">${h ? h.toString().replace('.', ',') + '×' : 'keins'}</button>`).join('')}</div>${hgC ? `<div class="tiny">= ${money(hgC)}</div>` : ''}
      <div class="day"><div class="sp col"><span>Ausstiegsklausel</span><span class="tiny">${money(clAmt)} – macht den Vertrag für ihn attraktiver</span></div><button class="sw ${st.cl ? 'on' : ''}" id="ng-cl"><i></i></button></div>
      <button class="btn acc" id="ng-pl" style="margin-top:10px">Vertrag anbieten</button>`;
    }
    box.innerHTML = `<div class="box"><div class="grab"></div><div class="row"><span class="pos ${posCls(p.pos)}">${p.pos}</span><div class="sp col"><b>${esc(fullname(p))}</b><span class="tiny">${age(p, G.season)} J. · ${p.club ? esc(club(p.club).name) : 'vereinslos'} · ${intPill(p, my)}</span></div>${ovrBox(ovr(p))}</div>
    ${st.msg ? `<div class="card" style="margin-top:10px;border-color:var(--acc)"><div class="small">${st.msg}</div></div>` : ''}<div style="margin-top:10px">${inner}</div><button class="btn ghost" id="ng-x" style="margin-top:8px">Schließen</button></div>`;
    const q = s => box.querySelector(s);
    q('#ng-x').onclick = () => { box.remove(); render(); };
    box.querySelectorAll('[data-fs]').forEach(b => b.onclick = () => { st.fee = Math.max(0, st.fee + +b.dataset.fs * stepOf(st.fee)); draw(); });
    box.querySelectorAll('[data-ff]').forEach(b => b.onclick = () => { st.fee = roundMoney(mv * +b.dataset.ff); draw(); });
    box.querySelectorAll('[data-ws]').forEach(b => b.onclick = () => { st.wage = Math.max(1e3, roundMoney(st.wage + +b.dataset.ws * stepOf(st.wage) / 5)); draw(); });
    box.querySelectorAll('[data-ye]').forEach(b => b.onclick = () => { st.end = +b.dataset.ye; draw(); });
    box.querySelectorAll('[data-ro]').forEach(b => b.onclick = () => { st.role = +b.dataset.ro; draw(); });
    box.querySelectorAll('[data-hg]').forEach(b => b.onclick = () => { st.hg = +b.dataset.hg; draw(); });
    if (q('#ng-cl')) q('#ng-cl').onclick = () => { st.cl = !st.cl; draw(); };
    const fail = (txt, hard) => { n.pat -= hard ? 2 : 1; if (n.pat <= 0) { n.lock = G.day + 30; n.pat = 3; n.clubOk = false; st.msg = txt + ' <b>Die Gespräche sind abgebrochen.</b>'; news('transfer', `Die Verhandlungen über ${p.fn} ${p.ln} sind gescheitert.`); } else st.msg = txt; save(); draw(); };
    if (q('#ng-club')) q('#ng-club').onclick = () => {
      if (st.fee > my.tb) { toast('Das übersteigt dein Transferbudget'); return; }
      const a = askingFee(p, my); const s = club(p.club);
      if (st.fee >= a.fee) { n.clubOk = true; n.fee = st.fee; st.msg = `✅ ${esc(s.name)} nimmt das Angebot über ${money(st.fee)} an. Jetzt geht es um den Vertrag mit dem Spieler.`; save(); draw(); return; }
      const r = st.fee / a.fee;
      if (a.unsell && r < 1) return fail(`${esc(s.name)}: „Eigentlich ist er unverkäuflich. Unter ${money(a.fee)} brauchen wir gar nicht reden.“`);
      if (r >= 0.85) return fail(`${esc(s.name)} lehnt ab, signalisiert aber Gesprächsbereitschaft: Gefordert werden <b>${money(a.fee)}</b>.`);
      if (r >= 0.6) return fail(`${esc(s.name)}: „Das ist deutlich zu wenig.“ Die Forderung liegt bei <b>${money(a.fee)}</b>.`);
      return fail(`${esc(s.name)} fühlt sich veräppelt und lehnt ohne Gegenangebot ab.`, true);
    };
    if (q('#ng-pl')) q('#ng-pl').onclick = () => {
      const yrs = st.end - yBase; const hgC = Math.round(st.wage * st.hg);
      const freeRoom = room(my) + (kind === 'renew' ? p.wage : 0);
      if (st.wage > freeRoom) { toast('Das sprengt den Gehaltsrahmen'); return; }
      if (hgC + (kind === 'buy' ? 0 : 0) > Math.max(my.tb, 0) && hgC > 0) { toast('Das Handgeld übersteigt dein Budget'); return; }
      const r = evalContract(p, my, { wage: st.wage, yrs, role: st.role, hg: st.hg, cl: st.cl });
      if (kind !== 'renew' && interest(p, my) + r.lure < 0) return fail(`${esc(p.fn)} ${esc(p.ln)} winkt ab: Auch für mehr Geld will er nicht zu ${esc(my.name)}.`, true);
      if (r.v >= 1) {
        if (hgC) { my.money -= hgC; my.tb = Math.max(0, my.tb - hgC); book(my, 'trfOut', hgC); }
        const cl = st.cl ? clAmt : 0;
        if (kind === 'renew') { p.wage = st.wage; p.ctr = st.end - 1; p.prom = st.role; p.cl = cl; delete G.negs[p.id]; news('vertrag', `${p.fn} ${p.ln} hat bis ${endTxt(p.ctr)} verlängert (${money(st.wage)} pro Jahr).`); toast('Vertrag verlängert ✍️'); }
        else if (kind === 'pre') { G.pend = G.pend || []; G.pend.push({ pid: p.id, to: my.id, wage: st.wage, yrs, role: st.role, cl }); delete G.negs[p.id]; news('transfer', `Vorvertrag: ${p.fn} ${p.ln} kommt am 1. Juli ablösefrei von ${club(p.club).name}.`); toast('Vorvertrag unterschrieben ✍️'); }
        else { const fee = kind === 'buy' ? n.fee : 0; const from = p.club ? club(p.club).name : 'vereinslos'; doTransfer(p, my, fee, st.wage, yrs, st.role, { cl }); news('transfer', `${p.fn} ${p.ln} ist unser Neuzugang${fee ? ' – Ablöse ' + money(fee) : ' – ablösefrei'} (von ${from}). Vertrag bis ${endTxt(p.ctr)}.`); toast('Neuzugang! 🎉'); }
        save(); box.remove(); render(); return;
      }
      if (r.v >= 0.82) return fail(`Sein Berater sagt: „Wir sind nah dran.“ Mit diesen Bedingungen bräuchte er etwa <b>${money(r.needW)}</b> pro Jahr.`);
      return fail(`„Da liegen wir weit auseinander.“ Er erwartet bei diesen Bedingungen rund <b>${money(r.needW)}</b> pro Jahr${st.role > r.er ? ` und sieht sich eher als ${ROLE_NAMES[r.er]}` : ''}.`);
    };
  };
  draw();
}

// ---------- Finanzen ----------
const SHIFT = 2.5;
const LED_IN = [['tv', 'TV-Gelder'], ['intl', 'Europapokal-Prämien'], ['tix', 'Spieltag / Tickets'], ['spo', 'Sponsoren und Werbung'], ['mer', 'Merchandising'], ['son', 'Sonstiges'], ['trfIn', 'Transfererlöse']];
const LED_OUT = [['wag', 'Spielergehälter'], ['staff', 'Trainerteam und Stab'], ['ops', 'Verwaltung, Spielbetrieb, Jugend'], ['trfOut', 'Ablösen und Handgelder'], ['abf', 'Abfindungen']];
function viewFinanzen() {
  const my = myClub(); if (!my) { UI.view = null; return render(); }
  const L = my.led || newLed(); const R = expRev(my); const W = payroll(my);
  const sum = ks => ks.reduce((s, [k]) => s + (L[k] || 0), 0);
  const tin = sum(LED_IN), tout = sum(LED_OUT);
  const pctW = Math.min(100, W / Math.max(1, my.wb) * 100);
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1 class="sp">Finanzen</h1></div>
  <div class="card"><div class="tiny">Kontostand</div><b style="font-size:24px;color:${my.money < 0 ? 'var(--red)' : 'inherit'}">${money(my.money)}</b></div>
  <div class="grid2" style="margin-bottom:10px"><div class="card" style="margin:0"><div class="tiny">Transferbudget</div><b>${money(my.tb)}</b></div><div class="card" style="margin:0"><div class="tiny">Erwarteter Umsatz</div><b>${money(R.tot)}</b><div class="tiny">pro Saison, ohne Transfers</div></div></div>
  <div class="card"><div class="row"><span class="sp">Gehälter</span><b>${money(W)}</b></div><div class="bar" style="margin:8px 0"><i style="width:${pctW}%;background:${pctW > 98 ? 'var(--red)' : 'var(--acc)'}"></i></div><div class="tiny">Gehaltsrahmen ${money(my.wb)} pro Jahr · frei ${money(my.wb - W)}</div></div>
  ${canDeal() ? `<h2>Budget umschichten</h2><div class="card"><div class="tiny">1 € mehr Gehaltsrahmen pro Jahr kostet ${String(SHIFT).replace('.', ',')} € Transferbudget – und umgekehrt. Nicht verplante Gehälter lassen sich zurück ins Transferbudget schieben.</div>
  <input type="range" id="shr" min="${-Math.floor(Math.max(0, my.wb - W) / 1e3)}" max="${Math.floor(my.tb / SHIFT / 1e3)}" value="0" step="1" style="width:100%;margin:14px 0 6px">
  <div class="row tiny"><span class="sp">◀ mehr Transferbudget</span><span>mehr Gehaltsrahmen ▶</span></div>
  <div class="grid2" style="margin-top:10px"><div><div class="tiny">Transferbudget</div><b id="sh-tb">${money(my.tb)}</b></div><div><div class="tiny">Gehaltsrahmen</div><b id="sh-wb">${money(my.wb)}</b></div></div>
  <button class="btn acc" id="sh-ok" style="margin-top:10px" disabled>Übernehmen</button></div>` : ''}
  <h2>Saison ${G.season}/${String(G.season + 1).slice(2)} bisher</h2>
  <div class="card"><table>${LED_IN.map(([k, n]) => `<tr><td class="l">${n}</td><td>${money(Math.round(L[k] || 0))}</td></tr>`).join('')}<tr><td class="l"><b>Einnahmen</b></td><td><b>${money(Math.round(tin))}</b></td></tr></table></div>
  <div class="card"><table>${LED_OUT.map(([k, n]) => `<tr><td class="l">${n}</td><td>${money(Math.round(L[k] || 0))}</td></tr>`).join('')}<tr><td class="l"><b>Ausgaben</b></td><td><b>${money(Math.round(tout))}</b></td></tr></table></div>
  <div class="card row"><span class="sp"><b>Ergebnis</b></span><b style="color:${tin - tout < 0 ? 'var(--red)' : 'var(--acc)'}">${money(Math.round(tin - tout))}</b></div>
  <h2>Verein</h2><div class="card"><div class="grid2"><div><div class="tiny">Stadion</div><b>${Math.round(capOf(my) * 1000).toLocaleString('de-DE')} Plätze</b></div><div><div class="tiny">Zuschauer im Schnitt</div><b>${Math.round(R.att).toLocaleString('de-DE')}</b></div><div><div class="tiny">Ansehen</div><b>${Math.round(my.rep)} / 100</b></div><div><div class="tiny">Ansehen der Liga (Ø)</div><b>${Math.round(lrepOf(ecoKey(my)))}</b></div></div>
  <div class="tiny" style="margin-top:8px">Das Ansehen entscheidet, welche Spieler sich einen Wechsel vorstellen können. Es steigt mit Erfolg und Ligazugehörigkeit.</div></div>
  ${my.ledPrev ? `<h2>Vorsaison</h2><div class="card row"><span class="sp">Ergebnis</span><b>${money(Math.round(LED_IN.reduce((s, [k]) => s + (my.ledPrev[k] || 0), 0) - LED_OUT.reduce((s, [k]) => s + (my.ledPrev[k] || 0), 0)))}</b></div>` : ''}`;
  const r = $('#shr'); if (!r) return;
  const calc = () => { const w = +r.value * 1e3; const dw = w >= 0 ? roundMoney(w) : -roundMoney(-w); return { dw, dt: -Math.round(dw * SHIFT) }; };
  r.oninput = () => { const { dw, dt } = calc(); $('#sh-tb').textContent = money(my.tb + dt); $('#sh-wb').textContent = money(my.wb + dw); $('#sh-ok').disabled = !dw; };
  $('#sh-ok').onclick = () => { const { dw, dt } = calc(); if (!dw) return; if (my.tb + dt < 0 || my.wb + dw < W) { toast('Das geht nicht auf'); return; } my.tb = Math.max(0, my.tb + dt); my.wb += dw; news('finanzen', `Budget umgeschichtet: Transferbudget jetzt ${money(my.tb)}, Gehaltsrahmen ${money(my.wb)} pro Jahr.`); toast('Budget umgeschichtet 💶'); save(); render(); };
}
