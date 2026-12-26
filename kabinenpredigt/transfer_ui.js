// Kabinenpredigt – Oberfläche für Transfers, Verhandlungen und Finanzen (Etappe 3)
'use strict';
const canDeal = () => ['sd', 'both'].includes(myRole());
const stepOf = v => v < 1e5 ? 5e3 : v < 1e6 ? 25e3 : v < 1e7 ? 100e3 : v < 5e7 ? 500e3 : 1e6;
const endTxt = ctr => '30.06.' + (ctr + 1);
function intPill(p, c) { const s = interest(p, c); const [t, k] = INT_TXT(s); return `<span class="pill ${k}">${t}</span>`; }
const room = c => c.wb - payrollOrg(c);

function budgetCard() {
  const my = myClub(); const wi = windowInfo();
  const r = room(my);
  return `<div class="card"><div class="grid2"><div><div class="tiny">Transferbudget</div><b>${money(my.tb)}</b></div><div><div class="tiny">Gehaltsrahmen frei</div><b style="color:${r < 0 ? 'var(--red)' : 'inherit'}">${money(r)}</b><div class="tiny">pro Jahr</div></div></div>
  ${canDeal() ? '<button class="btn sm" id="tofin" style="margin-top:10px">💶 Budget umschichten</button>' : ''}<div class="tiny" style="margin-top:8px">${wi.open ? `🟢 ${wi.name}-Transferfenster offen bis ${fmtDate(wi.end)}` : `🔴 Transferfenster geschlossen – nächstes ab ${fmtDate(wi.next)}. Vereinslose Spieler kannst du jederzeit holen${inSecondHalf() ? ', Spieler mit auslaufendem Vertrag per Vorvertrag' : ''}.`}</div></div>`;
}
function ovrShow(p) { if (typeof isMineOrg === 'function' && !isMineOrg(p) && !G.settings.editor && knOf(p) < 98) { const e = estOvr(p).e; return edZahl() ? ovrBox(e) : sternePaar(p); } return edZahl() ? ovrBox(ovr(p)) : sternePaar(p); }
function plRow(p, extra) {
  const c = p.club ? club(p.club) : null;
  return `<button class="it tap" style="width:100%;text-align:left" data-p="${p.id}"><span class="pos ${posCls(p.pos)}">${p.pos}</span><div class="sp col"><span><b>${esc(pname(p))}</b> <span class="tiny">${flag(natOf(p))} ${age(p, G.season)} J.</span></span><span class="tiny">${c ? esc(c.name) : 'vereinslos'} · ${money(marketValue(p))}${extra ? ' · ' + extra : ''}</span></div>${ovrShow(p)}</button>`;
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
  else if (m === 'scout') body = scoutHtml();
  else if (m === 'welt' && typeof twHtml === 'function') body = twHtml();
  else body = tickerHtml();
  app.innerHTML = `<div class="top">${badge(my)}<h1 class="sp">Transfers</h1>${!canDeal() ? `<span class="pill">${myRole() === 'trainer' ? 'Sportdirektor: KI' : 'Ansicht'}</span>` : ''}</div>
  ${budgetCard()}
  <div class="chips">${[['suche', '🔎 Suche'], ['beob', '⭐ Beobachtet'], ['verh', '🤝 Verhandlungen'], ['angeb', `📨 Angebote${offN ? ' (' + offN + ')' : ''}`], ['scout', '🔭 Scouting'], ['welt', '🌍 Transferwelt'], ['ticker', '📰 Ticker']].map(([k, n]) => `<button class="chip ${m === k ? 'on' : ''}" data-mk="${k}">${n}</button>`).join('')}</div>${body}`;
  app.querySelectorAll('[data-mk]').forEach(b => b.onclick = () => { UI.mkt = b.dataset.mk; render(); });
  app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => playerSheet(+b.dataset.p));
  if ($('#tofin')) $('#tofin').onclick = () => go(() => { UI.view = viewFinanzen; });
  bindSearch(); bindOffers(); bindNegList(); if (typeof bindTw === 'function') bindTw();
}
const TS0 = { pos: '', lg: '', age: 40, amin: 15, omin: 0, pmin: 0, mv: 0, will: false, sort: 'ovr' };
const estPot = p => estVal(p, Math.max(p.pot, ovrAt(p, p.pos)), 77);
const TS_SORT = [['ovr', 'Fähigkeit'], ['pot', 'Potenzial'], ['gap', 'Entwicklungsluft'], ['young', 'Alter (jüngste)'], ['old', 'Alter (älteste)'], ['mvl', 'Marktwert (günstigste)'], ['mvh', 'Marktwert (teuerste)'], ['pos', 'Position'], ['int', 'Wechselbereitschaft']];
function searchHtml() {
  const t = UI.ts = Object.assign({}, TS0, UI.ts || G.tsLast || {}); G.tsLast = Object.assign({}, t); const my = myClub(); const SF = G.sflt || [];
  const lgs = [['', 'Alle Ligen'], ['DE', 'Deutschland'], ...LEAGUES.filter(l => G.leagues[l.id]).map(l => [l.id, l.short]), ['EU', 'Übriges Europa'], ['FREE', 'Vereinslos'], ['EXP', 'Vertrag läuft aus']];
  const mvs = [[0, 'egal'], [250e3, '250 Tsd.'], [1e6, '1 Mio.'], [3e6, '3 Mio.'], [10e6, '10 Mio.'], [30e6, '30 Mio.'], [80e6, '80 Mio.']];
  let ps = [];
  for (const id in G.players) {
    const p = G.players[id]; if (p.club === my.id || p.yt || p.tmpN || isMineOrg(p)) continue;
    if (t.pos && p.pos !== t.pos) continue;
    const c = p.club ? G.clubs[p.club] : null;
    if (t.lg === 'FREE') { if (c) continue; } else if (t.lg === 'EXP') { if (!c || p.ctr !== G.season) continue; } else if (t.lg === 'DE') { if (!c || c.land !== 'DE') continue; } else if (t.lg === 'EU') { if (!c || c.league) continue; } else if (t.lg && (!c || c.league !== t.lg)) continue;
    const ag = age(p, G.season); if (ag > t.age || ag < t.amin) continue;
    const o = estOvr(p).e; if (o < t.omin) continue;
    if (t.pmin && estPot(p).e < t.pmin) continue;
    if (t.mv && marketValue(p) > t.mv) continue;
    ps.push(p);
  }
  if (t.will) ps = ps.filter(p => interest(p, my) >= 0);
  const O = p => estOvr(p).e, Pp = p => estPot(p).e, A = p => age(p, G.season), MV = p => marketValue(p);
  const cmp = { ovr: (a, b) => O(b) - O(a) || Pp(b) - Pp(a), pot: (a, b) => Pp(b) - Pp(a) || O(b) - O(a), gap: (a, b) => (Pp(b) - O(b)) - (Pp(a) - O(a)) || Pp(b) - Pp(a), young: (a, b) => A(a) - A(b) || O(b) - O(a), old: (a, b) => A(b) - A(a) || O(b) - O(a), mvl: (a, b) => MV(a) - MV(b) || O(b) - O(a), mvh: (a, b) => MV(b) - MV(a), pos: (a, b) => POS.indexOf(a.pos) - POS.indexOf(b.pos) || O(b) - O(a), int: (a, b) => interest(b, my) - interest(a, my) || O(b) - O(a) }[t.sort] || ((a, b) => O(b) - O(a));
  ps.sort(cmp);
  const n = ps.length; ps = ps.slice(0, 60);
  return `${SF.length ? `<div class="chips" style="flex-wrap:wrap;margin-bottom:6px">${SF.map((x, i) => `<span class="chip" style="display:inline-flex;gap:6px;align-items:center"><button data-sfa="${i}" style="background:none;border:0;color:inherit;padding:0;font:inherit">⭐ ${esc(x.n)}</button><button data-sfd="${i}" style="background:none;border:0;color:inherit;opacity:.6;padding:0">✕</button></span>`).join('')}</div>` : ''}<div class="card">
   <div class="chips" style="flex-wrap:wrap">${['', ...POS].map(x => `<button class="chip ${t.pos === x ? 'on' : ''}" data-tp="${x}">${x || 'Alle'}</button>`).join('')}</div>
   <div class="day"><span class="sp">Liga</span><select id="tlg">${lgs.map(([k, v]) => `<option value="${k}" ${t.lg === k ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></div>
   <div class="day"><span class="sp">Sortieren nach</span><select id="tsort">${TS_SORT.map(([k, v]) => `<option value="${k}" ${t.sort === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
   <div class="day"><span class="sp">Mindestens ${t.amin} Jahre</span><input type="range" id="tamin" min="15" max="40" value="${t.amin}" style="width:45%"></div>
   <div class="day"><span class="sp">Höchstens ${t.age} Jahre</span><input type="range" id="tage" min="16" max="40" value="${t.age}" style="width:45%"></div>
   <div class="day"><span class="sp">Fähigkeit ab ${abTxt(t.omin)}</span><input type="range" id="tomin" min="0" max="90" step="2" value="${t.omin}" style="width:45%"></div>
   <div class="day"><span class="sp">Potenzial ab ${abTxt(t.pmin)}</span><input type="range" id="tpmin" min="0" max="95" step="1" value="${t.pmin}" style="width:45%"></div>
   <div class="day"><span class="sp">Marktwert bis</span><select id="tmv">${mvs.map(([k, v]) => `<option value="${k}" ${t.mv === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
   <div class="day"><div class="sp col"><span>Nur wechselwillige</span><span class="tiny">Spieler, die sich einen Wechsel zu ${esc(my.name)} vorstellen können</span></div><button class="sw ${t.will ? 'on' : ''}" id="twill"><i></i></button></div>
   <div class="row" style="gap:6px;margin-top:8px"><input id="tsfn" placeholder="Name für diesen Filter" maxlength="24" style="flex:1;min-width:0;background:transparent;color:inherit;border:1px solid var(--line);border-radius:10px;padding:8px"><button class="btn sm" id="tsfs">💾 Speichern</button><button class="btn sm" id="tsfr">↺</button></div></div>
   <div class="tiny" style="margin:0 4px 6px">${n} Spieler gefunden${n > 60 ? ', die besten 60 werden gezeigt' : ''}</div>
   <div class="card list">${ps.length ? ps.map(p => { const e = estPot(p); return plRow(p, (edZahl() ? `Pot. ${e.e} · ` : '') + INT_TXT(interest(p, my))[0]); }).join('') : '<div class="empty">Keine Treffer</div>'}</div>`;
}
function bindSearch() {
  const t = UI.ts; if (!t || !$('#tlg')) return;
  app.querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { t.pos = b.dataset.tp; render(); });
  $('#tlg').onchange = e => { t.lg = e.target.value; render(); };
  $('#tmv').onchange = e => { t.mv = +e.target.value; render(); };
  $('#tsort').onchange = e => { t.sort = e.target.value; UI.ts = t; render(); };
  $('#tamin').oninput = e => { e.target.parentNode.querySelector('span').textContent = `Mindestens ${e.target.value} Jahre`; }; $('#tamin').onchange = e => { t.amin = +e.target.value; UI.ts = t; render(); };
  $('#tpmin').oninput = e => { e.target.parentNode.querySelector('span').textContent = `Potenzial ab ${abTxt(+e.target.value)}`; }; $('#tpmin').onchange = e => { t.pmin = +e.target.value; UI.ts = t; render(); };
  $('#tage').oninput = e => { e.target.parentNode.querySelector('span').textContent = `Höchstens ${e.target.value} Jahre`; }; $('#tage').onchange = e => { t.age = +e.target.value; render(); };
  $('#tomin').oninput = e => { e.target.parentNode.querySelector('span').textContent = `Fähigkeit ab ${abTxt(+e.target.value)}`; }; $('#tomin').onchange = e => { t.omin = +e.target.value; render(); };
  $('#twill').onclick = () => { t.will = !t.will; render(); };
  if ($('#tsfs')) $('#tsfs').onclick = () => { const n = ($('#tsfn').value || '').trim() || `Filter ${(G.sflt || []).length + 1}`; G.sflt = G.sflt || []; G.sflt = G.sflt.filter(x => x.n !== n); G.sflt.unshift({ n, f: Object.assign({}, t) }); if (G.sflt.length > 12) G.sflt.length = 12; save(); toast(`Filter „${n}“ gespeichert ⭐`); render(); };
  if ($('#tsfr')) $('#tsfr').onclick = () => { UI.ts = Object.assign({}, TS0); G.tsLast = null; render(); };
  app.querySelectorAll('[data-sfa]').forEach(b => b.onclick = () => { const x = (G.sflt || [])[+b.dataset.sfa]; if (x) { UI.ts = Object.assign({}, TS0, x.f); render(); } });
  app.querySelectorAll('[data-sfd]').forEach(b => b.onclick = () => { G.sflt.splice(+b.dataset.sfd, 1); save(); render(); });
}
function negHtml() {
  const my = myClub(); const rows = [];
  for (const pid in (G.negs || {})) { const n = G.negs[pid]; const p = G.players[pid]; if (!p || p.club === my.id && n.kind !== 'renew') continue; const st = n.lock > G.day ? `abgebrochen (gesperrt bis ${fmtDate(n.lock)})` : n.clubOk ? `Ablöse ${money(n.fee)} vereinbart – Vertrag offen` : `${n.pat} Versuche übrig`; rows.push(plRow(p, st)); }
  const pend = (G.pend || []).filter(x => x.to === my.id).map(x => G.players[x.pid]).filter(Boolean);
  const wish = (G.wish || []).map(id => G.players[id]).filter(Boolean);
  const vhl = typeof vhListHtml === 'function' ? vhListHtml() : '';
  return `${vhl}${rows.length ? `<h2>Laufende Verhandlungen</h2><div class="card list">${rows.join('')}</div>` : ''}
  ${pend.length ? `<h2>Vorverträge (kommen am 1. Juli)</h2><div class="card list">${pend.map(p => plRow(p, 'ablösefrei')).join('')}</div>` : ''}
  ${wish.length ? `<h2>Wünsche an den Sportdirektor</h2><div class="card list">${wish.map(p => plRow(p, 'wird geprüft')).join('')}</div>` : ''}
  ${!vhl && !rows.length && !pend.length && !wish.length ? `<div class="empty">Keine laufenden Verhandlungen.<br>${canDeal() ? 'Öffne ein Spielerprofil und tippe auf „Verhandeln“.' : 'Als Trainer kannst du dem Sportdirektor Spieler vorschlagen.'}</div>` : ''}`;
}
function bindNegList() { if (typeof bindVhList === 'function') bindVhList(); }
function offersHtml() {
  const os = G.offers || [];
  if (!os.length) return `<div class="empty">Keine Angebote für deine Spieler.<br>${canDeal() ? 'Setz Spieler auf die Transferliste, dann melden sich eher Interessenten.' : ''}</div>`;
  return os.map(o => { const p = G.players[o.pid], b = club(o.from); if (!p || !b) return ''; return `<div class="card"><div class="row">${badge(b)}<div class="sp col"><b>${esc(b.name)}</b><span class="tiny">bietet für <b>${esc(fullname(p))}</b> (${p.pos}, ${age(p, G.season)}, Marktwert ${money(marketValue(p))})</span></div></div>
   ${o.loan ? `<div class="small" style="margin:10px 0">Leihe bis Saisonende · ${Math.round(o.loan.ws * 100)} % Gehaltsübernahme${o.fee ? ' · Leihgebühr ' + money(o.fee) : ''}${o.loan.opt ? ' · Kaufoption ' + money(o.loan.opt) : ''}</div><div class="tiny">gültig bis ${fmtDate(o.exp)}</div>` : `<div class="row" style="margin:10px 0"><span class="sp tiny">Angebot · gültig bis ${fmtDate(o.exp)}</span><b style="font-size:18px">${money(o.fee)}</b></div>`}
   ${canDeal() && o.loan ? `<div class="grid2" style="margin-top:8px"><button class="btn acc" data-ol="${o.id}">Verleihen</button><button class="btn" data-or="${o.id}">Ablehnen</button></div>` : ''}
   ${canDeal() && !o.loan ? `<div class="grid2"><button class="btn acc" data-oa="${o.id}">Annehmen</button><button class="btn" data-or="${o.id}">Ablehnen</button></div>${typeof vhOpenSell === 'function' ? `<button class="btn" data-ov="${o.id}" style="margin-top:8px;width:100%">💬 Verhandeln</button>` : ''}<div class="tiny" style="margin:10px 0 6px">Mehr fordern:</div><div class="chips">${[1.1, 1.25, 1.5].map(f => `<button class="chip" data-oc="${o.id}" data-f="${f}">${money(roundMoney(o.fee * f))}</button>`).join('')}</div>` : ''}</div>`; }).join('');
}
function bindOffers() {
  const find = id => G.offers.find(o => o.id === +id);
  const sell = (o, fee) => { const p = G.players[o.pid], b = club(o.from); doTransfer(p, b, fee, wageDemand(p, b), contractYearsAI(p), expRole(p, b)); news('transfer', `${p.fn} ${p.ln} wechselt für ${money(fee)} zu ${b.name}.`); toast(`Verkauft: ${money(fee)} 💰`); save(); render(); };
  app.querySelectorAll('[data-oa]').forEach(b => b.onclick = () => { const o = find(b.dataset.oa); if (o) sell(o, o.fee); });
  app.querySelectorAll('[data-ol]').forEach(b => b.onclick = () => { const o = find(b.dataset.ol); if (!o) return; const p = G.players[o.pid], bc = club(o.from); startLoan(p, bc, { ws: o.loan.ws, fee: o.fee, opt: o.loan.opt }); news('transfer', `${p.fn} ${p.ln} wird bis Saisonende an ${bc.name} verliehen.`); toast('Verliehen 🔁'); save(); render(); });
  app.querySelectorAll('[data-ov]').forEach(b => b.onclick = () => { const o = find(b.dataset.ov); if (!o) return; const T = vhOpenSell(o); save(); vhOpenView(T, 'sd'); });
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
  setTimeout(() => { app.querySelectorAll('[data-tk]').forEach(b => b.onclick = () => { UI.tkf = b.dataset.tk; render(); }); if ($('#trov')) $('#trov').onclick = () => go(() => { UI.trT = 'welt'; UI.view = viewTrans; }); }, 0);
  return `<div class="chips">${[['alle', 'Alle'], ['de', 'Deutschland'], ['liga', 'Meine Liga'], ['top', 'Ab 10 Mio.']].map(([k, n]) => `<button class="chip ${f === k ? 'on' : ''}" data-tk="${k}">${n}</button>`).join('')}<button class="chip" id="trov">📊 Übersicht & Rekorde</button></div>
  <div class="card list">${l.length ? l.map(t => `<div class="it" ${G.players[t.pid] ? `data-p="${t.pid}"` : ''}><span class="pos ${posCls(t.pos)}">${t.pos}</span><div class="sp col"><span><b>${esc(t.n)}</b> <span class="tiny">${t.ag} J.</span></span><span class="tiny">${t.f && club(t.f) ? `<span class="lk" data-lc="${t.f}">${esc(t.fn)}</span>` : esc(t.fn)} → ${t.t && club(t.t) ? `<span class="lk" data-lc="${t.t}">${esc(t.tn)}</span>` : esc(t.tn)} · ${fmtDate(t.d)}</span></div><b class="small">${t.k === 'frei' ? 'Vertrag aufgelöst' : t.fee ? money(t.fee) : 'ablösefrei'}</b></div>`).join('') : '<div class="empty">Noch keine Transfers</div>'}</div>`;
}

// ---------- Spielerprofil: Transferbereich ----------
function scoutCardHtml(p) {
  const r = G.reps && G.reps[p.id]; if (!r) return '';
  return `<h2>Scoutbericht</h2><div class="card"><div class="row"><span class="pill ${r.grade <= 'B' ? 'acc' : r.grade === 'C' ? 'amb' : ''}">${r.grade}</span><b class="sp">${esc(r.rec)}</b><span class="tiny">${esc(r.who)} · ${fmtDate(r.d)}</span></div>
  <div class="small" style="margin-top:8px">Stärken: ${esc(r.top.join(', '))}<br>Schwächen: ${esc(r.low.join(', '))}<br>Potenzial: ${edZahl() ? r.pot[0] + '–' + r.pot[1] : sternZeile(r.pot[0], r.pot[1])}${r.notes.length ? '<br>' + esc(r.notes.join(', ')) : ''}</div></div>`;
}
function trBlock(p) {
  const my = myClub(); if (!my || !G.v3) return '';
  const role = myRole(); const w = (G.watch || []).includes(p.id);
  const mine = isMineOrg(p);
  if (mine && p.yt) {
    const k = p.yt;
    return `<h2>Nachwuchs</h2><div class="card"><div class="tiny">${YNAME[k]} · ${p.ys ? p.ys.ap : 0} Spiele, ${p.ys ? p.ys.g : 0} Tore diese Saison${k === 'u19' && age(p, G.season + 1) >= 19 ? ' · <b style="color:var(--amb)">Abschlussjahrgang – ohne Profivertrag verlässt er den Verein im Sommer</b>' : ''}</div>
    <div class="grid2" style="margin-top:10px">${canDeal() ? `<button class="btn acc" id="tr-pro">✍️ Profivertrag</button>` : '<span></span>'}${k === 'u17' && age(p, G.season) >= 16 && role !== 'board' ? `<button class="btn" id="tr-up">⬆ In die U19</button>` : '<span></span>'}</div></div>`;
  }
  if (mine && p.loan && p.loan.own !== my.id) {
    const own = club(p.loan.own); const L = p.loan;
    return `<h2>Leihspieler</h2><div class="card"><div class="tiny">Ausgeliehen von ${esc(own ? own.name : '?')} bis Saisonende · ${Math.round(L.ws * 100)} % des Gehalts zahlen wir${L.opt ? ` · Kaufoption ${money(L.opt)}` : ''}${L.obl ? ` · Kaufpflicht ${money(L.obl)} (${COND_TXT[L.cond]})` : ''}</div>
    ${L.opt && canDeal() ? `<button class="btn ${L.ex ? '' : 'acc'}" id="tr-opt" style="margin-top:10px">${L.ex ? '✅ Kaufoption gezogen – rückgängig' : 'Kaufoption ziehen (wird zum Saisonende fällig)'}</button>` : ''}</div>`;
  }
  if (mine && p.loan) { const b = club(p.club); return `<h2>Verliehen</h2><div class="card"><div class="tiny">Spielt bis Saisonende bei ${esc(b ? b.name : '?')} · ${p.st.ap} Spiele, ${p.st.g} Tore${p.loan.opt ? ' · Kaufoption ' + money(p.loan.opt) : ''}${p.loan.obl ? ' · Kaufpflicht ' + money(p.loan.obl) : ''}</div></div>`; }
  if (mine) {
    const left = p.ctr - G.season; const ii = iiOf(my); const inII = club(p.club) && club(p.club).par === my.id;
    const promise = p.prom != null ? `<div class="tiny" style="margin-top:6px">Zugesagte Rolle: <b>${ROLE_NAMES[p.prom]}</b></div>` : '';
    const clause = (p.cl ? `<div class="tiny">Ausstiegsklausel: <b>${money(p.cl)}</b></div>` : '') + (p.rs && G.clubs[p.rs.c] ? `<div class="tiny">Weiterverkaufsbeteiligung: ${p.rs.pct} % an ${esc(G.clubs[p.rs.c].name)}</div>` : '') + (p.bb && G.clubs[p.bb.c] ? `<div class="tiny">Rückkaufoption für ${esc(G.clubs[p.bb.c].name)}: ${money(p.bb.amt)}</div>` : '');
    const iiBtn = ii && role !== 'board' ? `<button class="btn" id="tr-ii">${inII ? '⬆ Zu den Profis' : '⬇ In die Zweite'}</button>` : '';
    if (!canDeal()) return `<h2>Vertrag</h2><div class="card"><div class="tiny">Läuft bis ${endTxt(p.ctr)}${left === 0 ? ' – <b style="color:var(--amb)">läuft aus</b>' : ''}. Verträge regelt der Sportdirektor.</div>${promise}${clause}${iiBtn ? `<div style="margin-top:10px">${iiBtn}</div>` : ''}</div>`;
    return `<h2>Vertrag</h2><div class="card"><div class="tiny">Läuft bis ${endTxt(p.ctr)}${left === 0 ? ' – <b style="color:var(--amb)">läuft aus</b>' : ''} · Verlängerungsbereitschaft: ${INT_TXT(Math.min(20, 10 - (plvl(p) - my.rep) / 2))[0]}</div>${promise}${clause}
    <div class="grid2" style="margin-top:10px"><button class="btn" id="tr-renew">✍️ Verlängern</button><button class="btn" id="tr-list">${p.tl ? '✅ Transferliste' : '🏷️ Transferliste'}</button><button class="btn" id="tr-lo">${p.lo ? '✅ Leihliste' : '🔁 Zum Verleihen'}</button>${iiBtn || '<span></span>'}</div>
    <button class="btn ghost" id="tr-rel" style="margin-top:8px">Vertrag auflösen (Abfindung ${money(severance(p))})</button></div>`;
  }
  const c = p.club ? club(p.club) : null;
  const a = c ? askingFee(p, my) : { fee: 0 };
  const pre = c && p.ctr === G.season && inSecondHalf();
  const lbl = !c ? '✍️ Vertrag anbieten' : pre && !inWindow() ? '✍️ Vorvertrag' : '🤝 Verhandeln';
  const sc = (G.scouts || []).find(x => x.pid === p.id);
  return `${scoutCardHtml(p)}<h2>Transfer</h2><div class="card">
  <div class="row" style="flex-wrap:wrap;gap:6px">${intPill(p, my)}${c ? `<span class="pill">Vertrag bis ${endTxt(p.ctr)}</span>` : '<span class="pill acc">ablösefrei</span>'}${p.tl ? '<span class="pill amb">Transferliste</span>' : ''}${p.lo ? '<span class="pill amb">wird verliehen</span>' : ''}${a.unsell ? '<span class="pill red">gilt als unverkäuflich</span>' : ''}</div>
  ${c ? `<div class="tiny" style="margin-top:8px">Geschätzte Ablöse für ${esc(my.short)}: <b>${money(roundMoney(a.fee * (0.9 + (p.id % 7) / 30)))}</b>${pre ? ' · Vertrag läuft aus: Vorvertrag möglich, ab 1. Juli ablösefrei' : ''}</div>` : ''}
  <div class="grid2" style="margin-top:10px"><button class="btn" id="tr-watch">${w ? '⭐ Beobachtet' : '☆ Beobachten'}</button>
  ${canDeal() ? `<button class="btn acc" id="tr-neg">${lbl}</button>` : (role === 'trainer' || role === 'board') ? `<button class="btn acc" id="tr-wish">${(G.wish || []).includes(p.id) ? '✅ Vorgeschlagen' : '📝 Dem SD vorschlagen'}</button>` : '<span></span>'}
  ${canDeal() ? `<button class="btn" id="tr-scout" ${sc || knOf(p) >= 100 ? 'disabled' : ''}>${sc ? '🔭 Scout unterwegs' : knOf(p) >= 100 ? '🔭 Bekannt' : '🔭 Scout schicken'}</button>` : ''}
  ${canDeal() && c && !p.loan ? `<button class="btn" id="tr-loan">🔁 Leihe anfragen</button>` : ''}</div>${p.bb && p.bb.c === my.id ? `<div class="tiny" style="margin-top:8px">Rückkaufoption bis Sommer ${p.bb.s + 1}: <b>${money(p.bb.amt)}</b></div>${canDeal() ? `<button class="btn acc" id="tr-bb" style="margin-top:6px;width:100%">↩️ Rückkaufoption ziehen</button>` : ''}` : ''}${p.rs && p.rs.c === my.id ? `<div class="tiny" style="margin-top:6px">Weiterverkaufsbeteiligung: <b>${p.rs.pct} %</b> für uns</div>` : ''}</div>`;
}
function bindTr(box, p) {
  const re = () => { box.remove(); playerSheet(p.id); render(); };
  const q = s => box.querySelector(s);
  if (q('#tr-watch')) q('#tr-watch').onclick = () => { G.watch = G.watch || []; const i = G.watch.indexOf(p.id); if (i >= 0) G.watch.splice(i, 1); else G.watch.push(p.id); save(); re(); };
  if (q('#tr-wish')) q('#tr-wish').onclick = () => { G.wish = G.wish || []; if (!G.wish.includes(p.id)) { G.wish.push(p.id); toast('Der Sportdirektor kümmert sich darum'); } save(); re(); };
  if (q('#tr-list')) q('#tr-list').onclick = () => { p.tl = !p.tl; toast(p.tl ? 'Steht jetzt auf der Transferliste' : 'Von der Transferliste genommen'); save(); re(); };
  if (q('#tr-lo')) q('#tr-lo').onclick = () => { p.lo = !p.lo; toast(p.lo ? 'Andere Vereine können ihn jetzt ausleihen' : 'Nicht mehr zum Verleihen'); save(); re(); };
  if (q('#tr-ii')) q('#tr-ii').onclick = () => { const inII = club(p.club).par; if (moveII(p, !inII)) toast(inII ? 'Zu den Profis hochgezogen' : 'In die Zweite geschickt'); save(); re(); };
  if (q('#tr-neg')) q('#tr-neg').onclick = () => { box.remove(); openNeg(p.id); };
  if (q('#tr-renew')) q('#tr-renew').onclick = () => { box.remove(); openNeg(p.id); };
  if (q('#tr-pro')) q('#tr-pro').onclick = () => { box.remove(); openNeg(p.id); };
  if (q('#tr-up')) q('#tr-up').onclick = () => { const c = club(p.club); c.u17 = c.u17.filter(i => i !== p.id); c.u19.push(p.id); p.yt = 'u19'; toast('In die U19 hochgezogen'); save(); re(); };
  if (q('#tr-opt')) q('#tr-opt').onclick = () => { const L = p.loan; if (!L.ex && L.opt > myClub().tb + (myClub().money > 0 ? 0 : 0)) { toast('Dafür reicht das Transferbudget nicht'); return; } L.ex = !L.ex; toast(L.ex ? 'Kaufoption gezogen – er bleibt zum Saisonende' : 'Kaufoption zurückgenommen'); save(); re(); };
  if (q('#tr-scout')) q('#tr-scout').onclick = () => { const err = sendScout(p.id); toast(err || 'Scout ist unterwegs 🔭'); save(); re(); };
  if (q('#tr-bb')) q('#tr-bb').onclick = () => { const err = vhBuyBack(p); toast(err || 'Er kommt zurück! ↩️'); save(); re(); };
  if (q('#tr-loan')) q('#tr-loan').onclick = () => { box.remove(); openLoan(p.id); };
  if (q('#tr-rel')) q('#tr-rel').onclick = () => {
    const cost = severance(p);
    const s = document.createElement('div'); s.className = 'sheet'; s.innerHTML = `<div class="box"><div class="grab"></div><b>Vertrag mit ${esc(fullname(p))} auflösen?</b><div class="small muted" style="margin:8px 0 14px">Er bekommt eine Abfindung von ${money(cost)} und ist danach vereinslos. Das lässt sich nicht rückgängig machen.</div><div class="grid2"><button class="btn" id="rc">Abbrechen</button><button class="btn acc" id="rok">Auflösen</button></div></div>`;
    document.body.appendChild(s); box.remove();
    s.querySelector('#rc').onclick = () => s.remove();
    s.querySelector('#rok').onclick = () => { releasePlayer(p, cost); news('vertrag', `Der Vertrag mit ${p.fn} ${p.ln} wurde aufgelöst (Abfindung ${money(cost)}).`); s.remove(); save(); render(); toast('Vertrag aufgelöst'); };
  };
}
function scoutHtml() {
  ensureScouts();
  const reps = Object.entries(G.reps || {}).map(([id, r]) => [G.players[id], r]).filter(x => x[0]).sort((a, b) => b[1].d - a[1].d).slice(0, 40);
  return `<div class="card list">${G.scouts.map(sc => { const p = sc.pid && G.players[sc.pid]; const f = p ? Math.round(clamp((G.day - sc.s) / Math.max(1, sc.e - sc.s), 0, 1) * 100) : 0; return `<div class="it"><span style="font-size:20px">🔭</span><div class="sp col"><b class="small">${esc(sc.n)}</b><span class="tiny">${p ? `beobachtet ${esc(fullname(p))} · Bericht am ${fmtDate(sc.e)}` : 'frei – schick ihn über ein Spielerprofil los'}</span>${p ? `<div class="bar" style="margin-top:4px"><i style="width:${f}%;background:var(--acc)"></i></div>` : ''}</div></div>`; }).join('')}</div>
  <div class="tiny" style="margin:0 4px 8px">Ohne Scout siehst du Werte fremder Spieler nur geschätzt. Spieler der eigenen Liga kennst du besser als ausländische.</div>
  <h2>Berichte</h2>${reps.length ? `<div class="card list">${reps.map(([p, r]) => plRow(p, `${r.grade} · ${r.rec}`)).join('')}</div>` : '<div class="empty">Noch keine Scoutberichte</div>'}`;
}
// ---------- Verhandlungsbogen ----------
function negKind(p) { const my = myClub(); if (isMineOrg(p) && p.yt) return 'youth'; if (isMineOrg(p)) return 'renew'; if (!p.club) return 'free'; if (p.ctr === G.season && inSecondHalf() && !inWindow()) return 'pre'; return 'buy'; }
function openNeg(pid) {
  const p = G.players[pid]; const my = myClub(); if (!p || !my) return;
  if (typeof vhStart === 'function' && negKind(p) !== 'youth') { vhStart(pid); return; }
  G.negs = G.negs || {};
  const kind = negKind(p);
  const n = G.negs[pid] = G.negs[pid] || { pat: 3, clubOk: false, fee: 0, lock: 0, kind };
  n.kind = kind;
  const box = document.createElement('div'); box.className = 'sheet'; document.body.appendChild(box);
  box.onclick = e => { if (e.target === box) box.remove(); };
  const mv = marketValue(p);
  const yBase = kind === 'pre' ? G.season + 1 : G.season;
  const minEnd = kind === 'renew' ? Math.max(G.season + 1, p.ctr + 1) : yBase + 1;
  const maxEnd = age(p, G.season) < 18 ? yBase + 3 : yBase + 5; // unter 18: höchstens drei Jahre (DFB)
  const st = UI.negS = { fee: roundMoney(mv * 0.85), wage: 0, end: Math.min(yBase + prefYears(p), maxEnd), role: null, hg: 0, cl: false, msg: '', inst: 1, dest: 'pro' };
  if (st.end < minEnd) st.end = minEnd;
  st.role = expRole(p, my); st.wage = roundMoney(wageDemand(p, my) * 0.88);
  const clAmt = roundMoney(Math.max(mv * 2.5, (n.fee || 0) * 1.8, 1e6));
  const draw = () => {
    const locked = n.lock > G.day;
    const lure = 5; const intr = interest(p, my);
    const clubStage = kind === 'buy' && !n.clubOk;
    let inner = '';
    if (locked) inner = `<div class="empty">Die Gespräche sind abgebrochen. Neuer Anlauf frühestens am ${fmtDate(n.lock)}.</div>`;
    else if (kind === 'renew' && p.hap != null && p.hap < 25) inner = `<div class="card"><b>Kein Interesse</b><div class="small muted" style="margin-top:6px">${esc(p.fn)} ${esc(p.ln)} ist unzufrieden und will nicht verlängern. Sprich vorher mit ihm.</div></div>`;
    else if (kind !== 'renew' && intr + lure < 0) inner = `<div class="card"><b>Kein Interesse</b><div class="small muted" style="margin-top:6px">${esc(p.fn)} ${esc(p.ln)} lässt ausrichten, dass ein Wechsel zu ${esc(my.name)} für ihn nicht in Frage kommt${plvl(p) > my.rep + 10 ? ' – er sieht sich bei einem größeren Verein' : ''}.</div></div>`;
    else if (kind === 'buy' && !inWindow()) inner = `<div class="card"><b>Transferfenster geschlossen</b><div class="small muted" style="margin-top:6px">Verhandlungen mit ${esc(club(p.club).name)} sind erst wieder ab ${fmtDate(windowInfo().next)} möglich.</div></div>`;
    else if (clubStage) inner = `<div class="tiny">Schritt 1 von 2 · Ablöse mit ${esc(club(p.club).name)} · Marktwert ${money(mv)} · ${n.pat} Versuch${n.pat === 1 ? '' : 'e'} übrig</div>
      <div class="card" style="margin-top:8px;text-align:center"><div class="tiny">Dein Angebot</div><b style="font-size:24px">${money(st.fee)}</b>
      <div class="row" style="justify-content:center;gap:6px;margin-top:10px">${[-10, -1, 1, 10].map(k => `<button class="btn sm" data-fs="${k}">${k > 0 ? '+' : '−'}${money(Math.abs(k) * stepOf(st.fee))}</button>`).join('')}</div>
      <div class="chips" style="justify-content:center;margin-top:8px">${[0.7, 0.85, 1, 1.2, 1.5].map(f => `<button class="chip" data-ff="${f}">${Math.round(f * 100)} %</button>`).join('')}</div>
      <div class="tiny" style="margin-top:6px">Zahlung</div><div class="chips" style="justify-content:center">${[[1, 'sofort'], [2, '2 Jahresraten'], [3, '3 Jahresraten']].map(([n2, t]) => `<button class="chip ${st.inst === n2 ? 'on' : ''}" data-in="${n2}">${t}</button>`).join('')}</div>
      <div class="tiny">Transferbudget: ${money(my.tb)}${st.inst > 1 ? ` · jetzt fällig: ${money(Math.round(st.fee / st.inst))}, Rest jeweils zum 1. Juli` : ''}</div></div>
      <button class="btn acc" id="ng-club">Angebot abschicken</button>`;
    else {
      const ys = []; for (let e = minEnd; e <= maxEnd; e++) ys.push(e);
      const hgC = Math.round(st.wage * st.hg);
      const iiD = iiOf(my); const destHtml = kind === 'youth' && iiD ? `<div class="tiny" style="margin:4px 2px">Wohin?</div><div class="chips">${[['pro', 'Profikader'], ['ii', iiD.name]].map(([k2, t]) => `<button class="chip ${st.dest === k2 ? 'on' : ''}" data-de="${k2}">${esc(t)}</button>`).join('')}</div>` : '';
      inner = `${destHtml}<div class="tiny">${kind === 'youth' ? 'Profivertrag für ein Eigengewächs · ' : kind === 'buy' ? `Schritt 2 von 2 · Ablöse vereinbart: ${money(n.fee)} · ` : kind === 'pre' ? 'Vorvertrag ab 1. Juli · ' : kind === 'free' ? 'Vereinslos · ' : 'Vertragsverlängerung · '}${n.pat} Versuch${n.pat === 1 ? '' : 'e'} übrig</div>
      <div class="card" style="margin-top:8px;text-align:center"><div class="tiny">Gehalt pro Jahr${kind === 'renew' ? ` (bisher ${money(p.wage)})` : ''}</div><b style="font-size:24px">${money(st.wage)}</b><div class="tiny">≈ ${money(Math.round(st.wage / 12))} im Monat</div>
      <div class="row" style="justify-content:center;gap:6px;margin-top:10px">${[-10, -1, 1, 10].map(k => `<button class="btn sm" data-ws="${k}">${k > 0 ? '+' : '−'}${money(Math.abs(k) * stepOf(st.wage) / 5)}</button>`).join('')}</div>
      <div class="tiny" style="margin-top:6px">Gehaltsrahmen frei: ${money(room(my) + (kind === 'renew' ? p.wage : 0))}</div></div>
      <div class="tiny" style="margin:4px 2px">Vertrag bis</div><div class="chips">${ys.map(e => `<button class="chip ${st.end === e ? 'on' : ''}" data-ye="${e}">${e}</button>`).join('')}</div>
      <div class="tiny" style="margin:4px 2px">Zugesagte Rolle</div><div class="chips">${ROLE_NAMES.map((r, i) => `<button class="chip ${st.role === i ? 'on' : ''}" data-ro="${i}">${r}</button>`).join('')}</div>
      <div class="tiny" style="margin:4px 2px">Handgeld (einmalig, in Jahresgehältern)</div><div class="chips">${[0, 0.25, 0.5, 1].map(h => `<button class="chip ${st.hg === h ? 'on' : ''}" data-hg="${h}">${h ? h.toString().replace('.', ',') + '×' : 'keins'}</button>`).join('')}</div>${hgC ? `<div class="tiny">= ${money(hgC)}</div>` : ''}
      <div class="day"><div class="sp col"><span>Ausstiegsklausel</span><span class="tiny">${money(clAmt)} – macht den Vertrag für ihn attraktiver</span></div><button class="sw ${st.cl ? 'on' : ''}" id="ng-cl"><i></i></button></div>
      <button class="btn acc" id="ng-pl" style="margin-top:10px">Vertrag anbieten</button>`;
    }
    box.innerHTML = `<div class="box"><div class="grab"></div><div class="row"><span class="pos ${posCls(p.pos)}">${p.pos}</span><div class="sp col"><b>${esc(fullname(p))}</b><span class="tiny">${age(p, G.season)} J. · ${p.club ? esc(club(p.club).name) : 'vereinslos'} · ${intPill(p, my)}</span></div>${ovrShow(p)}</div>
    ${st.msg ? `<div class="card" style="margin-top:10px;border-color:var(--acc)"><div class="small">${st.msg}</div></div>` : ''}<div style="margin-top:10px">${inner}</div><button class="btn ghost" id="ng-x" style="margin-top:8px">Schließen</button></div>`;
    const q = s => box.querySelector(s);
    q('#ng-x').onclick = () => { box.remove(); render(); };
    box.querySelectorAll('[data-fs]').forEach(b => b.onclick = () => { st.fee = Math.max(0, st.fee + +b.dataset.fs * stepOf(st.fee)); draw(); });
    box.querySelectorAll('[data-ff]').forEach(b => b.onclick = () => { st.fee = roundMoney(mv * +b.dataset.ff); draw(); });
    box.querySelectorAll('[data-ws]').forEach(b => b.onclick = () => { st.wage = Math.max(1e3, roundMoney(st.wage + +b.dataset.ws * stepOf(st.wage) / 5)); draw(); });
    box.querySelectorAll('[data-ye]').forEach(b => b.onclick = () => { st.end = +b.dataset.ye; draw(); });
    box.querySelectorAll('[data-ro]').forEach(b => b.onclick = () => { st.role = +b.dataset.ro; draw(); });
    box.querySelectorAll('[data-in]').forEach(b => b.onclick = () => { st.inst = +b.dataset.in; draw(); });
    box.querySelectorAll('[data-de]').forEach(b => b.onclick = () => { st.dest = b.dataset.de; draw(); });
    box.querySelectorAll('[data-hg]').forEach(b => b.onclick = () => { st.hg = +b.dataset.hg; draw(); });
    if (q('#ng-cl')) q('#ng-cl').onclick = () => { st.cl = !st.cl; draw(); };
    const fail = (txt, hard) => { n.pat -= hard ? 2 : 1; if (n.pat <= 0) { n.lock = G.day + 30; n.pat = 3; n.clubOk = false; st.msg = txt + ' <b>Die Gespräche sind abgebrochen.</b>'; news('transfer', `Die Verhandlungen über ${p.fn} ${p.ln} sind gescheitert.`); } else st.msg = txt; save(); draw(); };
    if (q('#ng-club')) q('#ng-club').onclick = () => {
      if (st.fee / st.inst > my.tb) { toast('Das übersteigt dein Transferbudget'); return; }
      const a0 = askingFee(p, my); const s = club(p.club); const so = orgOf(s);
      if (st.inst > 1 && so.money < 0) return fail(`${esc(s.name)}: „Wir brauchen das Geld sofort – keine Ratenzahlung.“`);
      const a = { fee: roundMoney(a0.fee * (1 + 0.04 * (st.inst - 1))), unsell: a0.unsell };
      if (st.fee >= a.fee) { n.clubOk = true; n.fee = st.fee; n.inst = st.inst; st.msg = `✅ ${esc(s.name)} nimmt das Angebot über ${money(st.fee)} an. Jetzt geht es um den Vertrag mit dem Spieler.`; save(); draw(); return; }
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
        if (kind === 'buy' && n.fee / (n.inst || 1) > my.tb) { toast('Das Transferbudget reicht nicht mehr für die Ablöse'); return; }
        if (hgC) { my.money -= hgC; my.tb = Math.max(0, my.tb - hgC); book(my, 'trfOut', hgC); }
        const cl = st.cl ? clAmt : 0;
        if (kind === 'youth') { const c0 = club(p.club); const dest = st.dest === 'ii' && iiOf(my) ? iiOf(my) : my; c0[p.yt] = c0[p.yt].filter(i => i !== p.id); delete p.yt; delete p.ys; dest.players.push(p.id); p.club = dest.id; p.wage = st.wage; p.ctr = st.end - 1; p.prom = st.role; p.cl = cl; delete G.negs[p.id]; news('vertrag', `${p.fn} ${p.ln} unterschreibt seinen ersten Profivertrag (bis ${endTxt(p.ctr)}) und gehört ab sofort zu${dest === my ? 'm Profikader' : 'r Zweiten'}.`); toast('Profivertrag! 🌱'); }
        else if (kind === 'renew') { p.wage = st.wage; p.ctr = st.end - 1; p.prom = st.role; p.cl = cl; delete G.negs[p.id]; news('vertrag', `${p.fn} ${p.ln} hat bis ${endTxt(p.ctr)} verlängert (${money(st.wage)} pro Jahr).`); toast('Vertrag verlängert ✍️'); }
        else if (kind === 'pre') { G.pend = G.pend || []; G.pend.push({ pid: p.id, to: my.id, wage: st.wage, yrs, role: st.role, cl }); delete G.negs[p.id]; news('transfer', `Vorvertrag: ${p.fn} ${p.ln} kommt am 1. Juli ablösefrei von ${club(p.club).name}.`); toast('Vorvertrag unterschrieben ✍️'); }
        else { const fee = kind === 'buy' ? n.fee : 0; const from = p.club ? club(p.club).name : 'vereinslos'; doTransfer(p, my, fee, st.wage, yrs, st.role, { cl, inst: kind === 'buy' ? n.inst || 1 : 1 }); news('transfer', `${p.fn} ${p.ln} ist unser Neuzugang${fee ? ' – Ablöse ' + money(fee) : ' – ablösefrei'} (von ${from}). Vertrag bis ${endTxt(p.ctr)}.`); toast('Neuzugang! 🎉'); }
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
const LED_IN = [['tv', 'TV-Gelder'], ['intl', 'Europapokal-Prämien'], ['tix', 'Spieltag / Tickets'], ['spo', 'Sponsoren und Werbung'], ['mer', 'Merchandising'], ['son', 'Sonstiges'], ['iiIn', 'Zweite Mannschaft (Einnahmen)'], ['trfIn', 'Transfererlöse und Leihgebühren'], ['pokal', 'Pokalprämien'], ['inv', 'Kapitalspritzen und Investoren'], ['kredIn', 'Kredite']];
const LED_OUT = [['wag', 'Spielergehälter'], ['staff', 'Trainerteam und Stab'], ['ops', 'Verwaltung, Spielbetrieb, Jugend'], ['nlz', 'NLZ-Ausbau und -Änderungen'], ['iiOut', 'Zweite Mannschaft (Kosten)'], ['trfOut', 'Ablösen, Raten, Handgelder'], ['abf', 'Abfindungen'], ['kred', 'Kreditraten'], ['infra', 'Stadion und Infrastruktur']];
function viewFinanzen() {
  const my = myClub(); if (!my) { UI.view = null; return render(); }
  const L = my.led || newLed(); const R = expRev(my); const W = payrollOrg(my);
  const sum = ks => ks.reduce((s, [k]) => s + (L[k] || 0), 0);
  const tin = sum(LED_IN), tout = sum(LED_OUT);
  const pctW = Math.min(100, W / Math.max(1, my.wb) * 100);
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1 class="sp">Finanzen</h1></div>
  <div class="card"><div class="tiny">Kontostand</div><b style="font-size:24px;color:${my.money < 0 ? 'var(--red)' : 'inherit'}">${money(my.money)}</b></div>
  ${notKarte(my)}<div class="grid2" style="margin-bottom:10px"><div class="card" style="margin:0"><div class="tiny">Transferbudget</div><b>${money(my.tb)}</b></div><div class="card" style="margin:0"><div class="tiny">Erwarteter Umsatz</div><b>${money(R.tot)}</b><div class="tiny">pro Saison, ohne Transfers</div></div></div>
  <div class="card"><div class="row"><span class="sp">Gehälter</span><b>${money(W)}</b></div><div class="bar" style="margin:8px 0"><i style="width:${pctW}%;background:${pctW > 98 ? 'var(--red)' : 'var(--acc)'}"></i></div><div class="tiny">Gehaltsrahmen ${money(my.wb)} pro Jahr · frei ${money(my.wb - W)}${iiOf(my) ? ' · inklusive Zweiter Mannschaft' : ''}</div></div>
  ${openInst(my) || openInstIn(my) ? `<div class="card"><div class="grid2"><div><div class="tiny">Offene Raten (wir zahlen)</div><b>${money(openInst(my))}</b></div><div><div class="tiny">Offene Raten (wir bekommen)</div><b>${money(openInstIn(my))}</b></div></div><div class="tiny" style="margin-top:6px">Fällig jeweils zum 1. Juli.</div></div>` : ''}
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
  notBind(); const r = $('#shr'); if (!r) return;
  const calc = () => { const w = +r.value * 1e3; const dw = w >= 0 ? roundMoney(w) : -roundMoney(-w); return { dw, dt: -Math.round(dw * SHIFT) }; };
  r.oninput = () => { const { dw, dt } = calc(); $('#sh-tb').textContent = money(my.tb + dt); $('#sh-wb').textContent = money(my.wb + dw); $('#sh-ok').disabled = !dw; };
  $('#sh-ok').onclick = () => { const { dw, dt } = calc(); if (!dw) return; if (my.tb + dt < 0 || my.wb + dw < W) { toast('Das geht nicht auf'); return; } my.tb = Math.max(0, my.tb + dt); my.wb += dw; news('finanzen', `Budget umgeschichtet: Transferbudget jetzt ${money(my.tb)}, Gehaltsrahmen ${money(my.wb)} pro Jahr.`); toast('Budget umgeschichtet 💶'); save(); render(); };
}

// ---------- Leihe anfragen ----------
function openLoan(pid) {
  const p = G.players[pid]; const my = myClub(); if (!p || !my || !p.club) return;
  G.negs = G.negs || {}; const n = G.negs[pid] = G.negs[pid] || { pat: 3, lock: 0, kind: 'loan' };
  const T = loanTerms(p, my); const s = club(p.club);
  const st = { fee: 0, ws: 0.75, typ: 'none', amt: T.opt || roundMoney(marketValue(p)), cond: '', msg: '' };
  const box = document.createElement('div'); box.className = 'sheet'; document.body.appendChild(box);
  box.onclick = e => { if (e.target === box) box.remove(); };
  const draw = () => {
    const locked = n.lock > G.day; let inner;
    if (!inWindow()) inner = `<div class="card"><b>Transferfenster geschlossen</b><div class="small muted" style="margin-top:6px">Leihen sind erst ab ${fmtDate(windowInfo().next)} wieder möglich.</div></div>`;
    else if (locked) inner = `<div class="empty">Die Gespräche sind abgebrochen. Neuer Anlauf ab ${fmtDate(n.lock)}.</div>`;
    else if (T.no) inner = `<div class="card"><b>Keine Leihe möglich</b><div class="small muted" style="margin-top:6px">${esc(s.name)}: „${esc(T.why)}“</div></div>`;
    else if (loanInterest(p, my) < 0) inner = `<div class="card"><b>Kein Interesse</b><div class="small muted" style="margin-top:6px">${esc(p.fn)} ${esc(p.ln)} möchte nicht zu ${esc(my.name)} – auch nicht auf Leihbasis.</div></div>`;
    else inner = `<div class="tiny">Leihe bis Saisonende · Gehalt ${money(p.wage)} pro Jahr · ${n.pat} Versuche übrig</div>
      <div class="tiny" style="margin:8px 2px 4px">Leihgebühr</div><div class="chips">${[...new Set([0, T.fee || 0, roundMoney((T.fee || marketValue(p) * 0.03) * 1.5), roundMoney(marketValue(p) * 0.1)])].sort((x, y) => x - y).map(v => `<button class="chip ${st.fee === v ? 'on' : ''}" data-lf="${v}">${v ? money(v) : 'keine'}</button>`).join('')}</div>
      <div class="tiny" style="margin:4px 2px">Wir zahlen vom Gehalt</div><div class="chips">${[0.5, 0.75, 1].map(v => `<button class="chip ${st.ws === v ? 'on' : ''}" data-lw="${v}">${v * 100} % (${money(Math.round(p.wage * v))})</button>`).join('')}</div>
      <div class="tiny" style="margin:4px 2px">Danach</div><div class="chips">${[['none', 'zurück'], ['opt', 'Kaufoption'], ['obl', 'Kaufpflicht']].map(([k, t]) => `<button class="chip ${st.typ === k ? 'on' : ''}" data-lt2="${k}">${t}</button>`).join('')}</div>
      ${st.typ !== 'none' ? `<div class="card" style="text-align:center"><div class="tiny">${st.typ === 'opt' ? 'Kaufoption' : 'Kaufpflicht'}</div><b style="font-size:20px">${money(st.amt)}</b><div class="row" style="justify-content:center;gap:6px;margin-top:8px">${[-10, -1, 1, 10].map(k => `<button class="btn sm" data-la="${k}">${k > 0 ? '+' : '−'}${money(Math.abs(k) * stepOf(st.amt))}</button>`).join('')}</div>
      ${st.typ === 'obl' ? `<div class="chips" style="justify-content:center;margin-top:8px">${Object.entries(COND_TXT).map(([k, t]) => `<button class="chip ${st.cond === k ? 'on' : ''}" data-lc="${k}">${t}</button>`).join('')}</div>` : ''}</div>` : ''}
      <button class="btn acc" id="lo-go" style="margin-top:10px">Leihanfrage schicken</button>`;
    box.innerHTML = `<div class="box"><div class="grab"></div><div class="row"><span class="pos ${posCls(p.pos)}">${p.pos}</span><div class="sp col"><b>${esc(fullname(p))}</b><span class="tiny">${age(p, G.season)} J. · ${esc(s.name)}</span></div>${ovrShow(p)}</div>
    ${st.msg ? `<div class="card" style="margin-top:10px;border-color:var(--acc)"><div class="small">${st.msg}</div></div>` : ''}<div style="margin-top:10px">${inner}</div><button class="btn ghost" id="lo-x" style="margin-top:8px">Schließen</button></div>`;
    const q = x => box.querySelector(x);
    q('#lo-x').onclick = () => { box.remove(); render(); };
    box.querySelectorAll('[data-lf]').forEach(b => b.onclick = () => { st.fee = +b.dataset.lf; draw(); });
    box.querySelectorAll('[data-lw]').forEach(b => b.onclick = () => { st.ws = +b.dataset.lw; draw(); });
    box.querySelectorAll('[data-lt2]').forEach(b => b.onclick = () => { st.typ = b.dataset.lt2; st.amt = st.typ === 'obl' ? T.obl : T.opt; draw(); });
    box.querySelectorAll('[data-la]').forEach(b => b.onclick = () => { st.amt = Math.max(0, st.amt + +b.dataset.la * stepOf(st.amt)); draw(); });
    box.querySelectorAll('[data-lc]').forEach(b => b.onclick = () => { st.cond = b.dataset.lc; draw(); });
    if (q('#lo-go')) q('#lo-go').onclick = () => {
      if (st.fee > my.tb) { toast('Die Leihgebühr übersteigt dein Transferbudget'); return; }
      if (p.wage * st.ws > room(my)) { toast('Das Gehalt passt nicht in den Gehaltsrahmen'); return; }
      const miss = [];
      if (st.ws < T.ws) miss.push(`${T.ws * 100} % Gehaltsübernahme`);
      if (st.fee < T.fee) miss.push(`eine Leihgebühr von ${money(T.fee)}`);
      if (st.typ === 'opt' && st.amt < T.opt) miss.push(`mindestens ${money(T.opt)} als Kaufoption`);
      if (st.typ === 'obl' && st.amt < T.obl * (st.cond ? 1.05 : 1)) miss.push(`mindestens ${money(roundMoney(T.obl * (st.cond ? 1.05 : 1)))} als Kaufpflicht`);
      if (!miss.length) {
        startLoan(p, my, { ws: st.ws, fee: st.fee, opt: st.typ === 'opt' ? st.amt : 0, obl: st.typ === 'obl' ? st.amt : 0, cond: st.cond });
        delete G.negs[p.id]; news('transfer', `${p.fn} ${p.ln} kommt per Leihe von ${s.name}${st.typ === 'opt' ? ' (Kaufoption ' + money(st.amt) + ')' : st.typ === 'obl' ? ' (Kaufpflicht ' + money(st.amt) + ', ' + COND_TXT[st.cond] + ')' : ''}.`);
        toast('Leihe perfekt 🔁'); save(); box.remove(); render(); return;
      }
      n.pat--; if (n.pat <= 0) { n.lock = G.day + 30; n.pat = 3; st.msg = `${esc(s.name)} bricht die Gespräche ab.`; } else st.msg = `${esc(s.name)} verlangt ${miss.join(' und ')}.`;
      save(); draw();
    };
  };
  draw();
}
