// Kabinenpredigt – Statistikportal (wie bundesliga.de / Transfermarkt): alles wird aus vorhandenen Daten berechnet, gespeichert wird nur ein kleiner Marktwert-Schnappschuss
'use strict';

// Marktwert-Update: Schnappschuss der Liga des Spielers (max. 700 Werte, alle 30 Tage)
function spSnap() {
  const my = myClub(); if (!my || !my.league || !G.leagues[my.league]) return; G.sp = G.sp || { d: -99, mv: {}, pv: {}, pd: -99 };
  if (G.day - G.sp.d < 30) return;
  G.sp.pv = G.sp.mv; G.sp.pd = G.sp.d; G.sp.mv = {}; G.sp.d = G.day;
  const ids = []; for (const cid of G.leagues[my.league].teams) for (const id of G.clubs[cid].players) ids.push(id);
  ids.slice(0, 700).forEach(id => { const p = G.players[id]; if (p) G.sp.mv[id] = Math.round(marketValue(p) / 1e4); });
}
const spLgPlayers = lid => { const L = G.leagues[lid]; const out = []; if (!L) return out; for (const cid of L.teams) for (const id of G.clubs[cid].players) { const p = G.players[id]; if (p) out.push(p); } return out; };
const spAvg = p => p.st.rn ? p.st.rt / p.st.rn : 0;
const spNote = p => typeof mdNote === 'function' ? mdNote(spAvg(p)) : 0;
const spNum = (v, d = 1) => v.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
// Heim- und Auswärtstabelle
function spSplit(lid, home) {
  const L = G.leagues[lid]; const T = {}; L.teams.forEach(id => T[id] = { id, sp: 0, pk: 0, tf: 0, tg: 0 });
  for (const r of L.rounds) for (const [h, a, hg, ag] of r.m) { if (hg == null) continue; const x = T[home ? h : a]; if (!x) continue; const f = home ? hg : ag, g = home ? ag : hg; x.sp++; x.tf += f; x.tg += g; x.pk += f > g ? 3 : f === g ? 1 : 0; }
  return Object.values(T).sort((a, b) => b.pk - a.pk || (b.tf - b.tg) - (a.tf - a.tg) || b.tf - a.tf);
}
function spClubRows(lid) {
  const L = G.leagues[lid]; return L.teams.map(cid => { const c = G.clubs[cid]; const ps = c.players.map(id => G.players[id]).filter(Boolean);
    const val = ps.reduce((s, p) => s + marketValue(p), 0); const ag = ps.length ? ps.reduce((s, p) => s + age(p, G.season), 0) / ps.length : 0; const leg = ps.filter(p => p.nat !== (c.land || 'DE')).length;
    const y = ps.reduce((s, p) => s + p.st.y, 0), rd = ps.reduce((s, p) => s + p.st.r, 0);
    return { c, val, ag, leg, n: ps.length, y, rd }; });
}
function spTransfers(lid) {
  const L = G.leagues[lid]; const set = new Set(L.teams); const s = inWindow() && ymd(G.day)[1] >= 6 ? G.season : G.season;
  const rows = (G.tlog || []).filter(e => e.s === s && (set.has(e.t) || set.has(e.f)) && e.k !== 'Leihe');
  const bal = {}; L.teams.forEach(id => bal[id] = { inn: 0, out: 0, ni: 0, no: 0 });
  rows.forEach(e => { if (bal[e.t]) { bal[e.t].out += e.fee; bal[e.t].ni++; } if (bal[e.f]) { bal[e.f].inn += e.fee; bal[e.f].no++; } });
  return { top: rows.slice().sort((a, b) => b.fee - a.fee).slice(0, 15), bal };
}
function spEternal(lid) {
  const agg = {}; for (const h of G.history || []) { const L = h.leagues && h.leagues[lid]; if (!L) continue; L.t.forEach((r, i) => { const a = agg[r[0]] = agg[r[0]] || { n: r[0], pk: 0, s: 0, m: 0 }; a.pk += r[1]; a.s++; if (i === 0) a.m++; }); }
  return Object.values(agg).sort((a, b) => b.pk - a.pk).slice(0, 20);
}
function viewStats() {
  spSnap(); const my = myClub(); const lid = UI.spL && G.leagues[UI.spL] ? UI.spL : (my && my.league) || 'BL1'; const t = UI.spT || 'spieler'; const sub = UI.spS || 'tore';
  const de = LEAGUES.filter(l => G.leagues[l.id] && (l.land === 'DE' ? l.tier <= 3 : true));
  const P = spLgPlayers(lid); const minAp = Math.max(3, Math.round(((table(lid)[0] || {}).sp || 0) * 0.4));
  const prow = (p, i, val) => `<tr class="tap" data-p="${p.id}"><td>${i + 1}</td><td class="l"><span class="pos ${posCls(p.pos)}" style="font-size:10px">${p.pos}</span> ${esc(pname(p))}</td><td class="l">${badge(club(p.club), 'sm')}</td>${val}</tr>`;
  let b = '';
  if (t === 'spieler') {
    const subs = [['tore', 'Tore'], ['vorl', 'Vorlagen'], ['scorer', 'Scorer'], ['note', 'Notenschnitt'], ['min', 'Minuten'], ['karten', 'Karten'], ['jung', 'U21']];
    let L = [], head = '', cell;
    if (sub === 'tore') { L = P.filter(p => p.st.g).sort((a, b) => b.st.g - a.st.g || a.st.mn - b.st.mn); head = '<th>Sp</th><th>Tore</th><th>Min/Tor</th>'; cell = p => `<td>${p.st.ap}</td><td><b>${p.st.g}</b></td><td>${Math.round(p.st.mn / p.st.g)}</td>`; }
    else if (sub === 'vorl') { L = P.filter(p => p.st.as).sort((a, b) => b.st.as - a.st.as || b.st.g - a.st.g); head = '<th>Sp</th><th>Vorl.</th>'; cell = p => `<td>${p.st.ap}</td><td><b>${p.st.as}</b></td>`; }
    else if (sub === 'scorer') { L = P.filter(p => p.st.g + p.st.as).sort((a, b) => (b.st.g + b.st.as) - (a.st.g + a.st.as) || b.st.g - a.st.g); head = '<th>T</th><th>V</th><th>Pkt</th>'; cell = p => `<td>${p.st.g}</td><td>${p.st.as}</td><td><b>${p.st.g + p.st.as}</b></td>`; }
    else if (sub === 'note') { L = P.filter(p => p.st.rn >= minAp).sort((a, b) => spAvg(b) - spAvg(a)); head = '<th>Sp</th><th>Ø Note</th>'; cell = p => `<td>${p.st.ap}</td><td><b>${spNum(spNote(p))}</b></td>`; }
    else if (sub === 'min') { L = P.filter(p => p.st.mn).sort((a, b) => b.st.mn - a.st.mn); head = '<th>Sp</th><th>Min.</th>'; cell = p => `<td>${p.st.ap}</td><td><b>${p.st.mn.toLocaleString('de-DE')}</b></td>`; }
    else if (sub === 'karten') { L = P.filter(p => p.st.y + p.st.r).sort((a, b) => (b.st.r * 3 + b.st.y) - (a.st.r * 3 + a.st.y)); head = '<th>🟨</th><th>🟥</th>'; cell = p => `<td>${p.st.y}</td><td>${p.st.r}</td>`; }
    else { L = P.filter(p => age(p, G.season) <= 21 && p.st.ap).sort((a, b) => (b.st.g * 2 + b.st.as + spAvg(b)) - (a.st.g * 2 + a.st.as + spAvg(a))); head = '<th>Alter</th><th>Sp</th><th>T/V</th>'; cell = p => `<td>${age(p, G.season)}</td><td>${p.st.ap}</td><td>${p.st.g}/${p.st.as}</td>`; }
    b = `<div class="chips">${subs.map(([k, n]) => `<button class="chip ${sub === k ? 'on' : ''}" data-sps="${k}">${n}</button>`).join('')}</div>
      <div class="card" style="padding:6px 8px">${L.length ? `<table><tr><th>#</th><th class="l">Spieler</th><th class="l">Verein</th>${head}</tr>${L.slice(0, 25).map((p, i) => prow(p, i, cell(p))).join('')}</table>` : '<div class="empty">Noch keine Daten.</div>'}</div>${sub === 'note' ? `<div class="tiny muted" style="margin:4px">Mindestens ${minAp} benotete Spiele.</div>` : ''}`;
  } else if (t === 'vereine') {
    const subs = [['heim', 'Heimtabelle'], ['ausw', 'Auswärtstabelle'], ['wert', 'Kaderwert'], ['alter', 'Alter & Legionäre'], ['fair', 'Fairness']];
    if (sub === 'heim' || sub === 'ausw' || !subs.some(x => x[0] === sub)) { const H = spSplit(lid, sub !== 'ausw'); b = `<table><tr><th>#</th><th class="l">Verein</th><th>Sp</th><th>Tore</th><th>Pkt</th></tr>${H.map((r, i) => `<tr class="tap ${my && r.id === my.id ? 'me' : ''}" data-c="${r.id}"><td>${i + 1}</td><td class="l">${badge(club(r.id), 'sm')} ${esc(club(r.id).short)}</td><td>${r.sp}</td><td>${r.tf}:${r.tg}</td><td><b>${r.pk}</b></td></tr>`).join('')}</table>`; }
    else { const R = spClubRows(lid); let L, head, cell;
      if (sub === 'wert') { L = R.sort((a, b) => b.val - a.val); head = '<th>Kader</th><th>Gesamtwert</th><th>Ø</th>'; cell = r => `<td>${r.n}</td><td><b>${money(roundMoney(r.val))}</b></td><td>${money(roundMoney(r.val / Math.max(1, r.n)))}</td>`; }
      else if (sub === 'alter') { L = R.sort((a, b) => a.ag - b.ag); head = '<th>Ø Alter</th><th>Legionäre</th>'; cell = r => `<td><b>${spNum(r.ag)}</b></td><td>${r.leg} (${Math.round(r.leg / Math.max(1, r.n) * 100)} %)</td>`; }
      else { L = R.sort((a, b) => (a.y + a.rd * 3) - (b.y + b.rd * 3)); head = '<th>🟨</th><th>🟥</th>'; cell = r => `<td>${r.y}</td><td>${r.rd}</td>`; }
      b = `<table><tr><th>#</th><th class="l">Verein</th>${head}</tr>${L.map((r, i) => `<tr class="tap ${my && r.c.id === my.id ? 'me' : ''}" data-c="${r.c.id}"><td>${i + 1}</td><td class="l">${badge(r.c, 'sm')} ${esc(r.c.short)}</td>${cell(r)}</tr>`).join('')}</table>`; }
    b = `<div class="chips">${subs.map(([k, n]) => `<button class="chip ${sub === k ? 'on' : ''}" data-sps="${k}">${n}</button>`).join('')}</div><div class="card" style="padding:6px 8px">${b}</div>`;
  } else if (t === 'mw') {
    const S = G.sp || {}; const have = S.pv && Object.keys(S.pv).length;
    const ch = have ? P.filter(p => S.pv[p.id] != null && S.mv[p.id] != null).map(p => [p, (S.mv[p.id] - S.pv[p.id]) * 1e4]).filter(x => x[1]) : [];
    const up = ch.slice().sort((a, b) => b[1] - a[1]).slice(0, 10), dn = ch.slice().sort((a, b) => a[1] - b[1]).slice(0, 10);
    const top = P.slice().sort((a, b) => marketValue(b) - marketValue(a)).slice(0, 25);
    const lst = (arr, f) => `<table>${arr.map(([p, d], i) => prow(p, i, `<td style="color:${d > 0 ? 'var(--acc)' : '#e57373'}"><b>${d > 0 ? '+' : '−'}${money(Math.abs(d)).replace('−', '')}</b></td>`)).join('')}</table>`;
    b = `${have ? `<h2>Marktwert-Update</h2><div class="tiny muted" style="margin:0 4px 6px">Veränderung seit ${fmtDate(S.pd)}</div><div class="card" style="padding:6px 8px"><div class="tiny" style="margin:4px">📈 Gewinner</div>${lst(up)}<div class="tiny" style="margin:10px 4px 4px">📉 Verlierer</div>${lst(dn)}</div>` : '<div class="card tiny muted">Das erste Marktwert-Update erscheint nach 30 Tagen.</div>'}
      <h2>Wertvollste Spieler</h2><div class="card" style="padding:6px 8px"><table>${top.map((p, i) => prow(p, i, `<td>${age(p, G.season)}</td><td><b>${money(roundMoney(marketValue(p)))}</b></td>`)).join('')}</table></div>`;
  } else if (t === 'trans') {
    const X = spTransfers(lid); const bl = Object.entries(X.bal).map(([id, v]) => ({ id, ...v, d: v.inn - v.out })).sort((a, b) => a.d - b.d);
    b = `<h2>Teuerste Wechsel</h2><div class="card list">${X.top.length ? X.top.map(e => `<div class="it tap" data-p="${e.pid}"><div class="sp col"><b class="small">${esc(e.n)}</b><span class="tiny">${esc(e.fn)} → ${esc(e.tn)}</span></div><b>${e.fee ? money(e.fee) : 'ablösefrei'}</b></div>`).join('') : '<div class="empty">Noch keine Transfers in dieser Saison.</div>'}</div>
      <h2>Transferbilanz</h2><div class="card" style="padding:6px 8px"><table><tr><th class="l">Verein</th><th>Ausgaben</th><th>Einnahmen</th><th>Saldo</th></tr>${bl.map(r => `<tr class="tap" data-c="${r.id}"><td class="l">${badge(club(r.id), 'sm')} ${esc(club(r.id).short)}</td><td>${money(r.out)}</td><td>${money(r.inn)}</td><td style="color:${r.d >= 0 ? 'var(--acc)' : '#e57373'}"><b>${money(r.d)}</b></td></tr>`).join('')}</table></div>`;
  } else {
    const H = (G.history || []).filter(h => h.leagues && h.leagues[lid]); const E = spEternal(lid);
    b = `<h2>Meister & Torschützenkönige</h2><div class="card list">${H.length ? H.map(h => { const L = h.leagues[lid]; const top = L.top && L.top[0]; return `<div class="it"><b style="width:56px">${String(h.s).slice(2)}/${String(h.s + 1).slice(2)}</b><div class="sp col"><span class="small">🏆 ${esc(L.t[0][0])}${L.t[0][1] != null ? ` (${L.t[0][1]} Pkt.)` : ''}</span>${top ? `<span class="tiny">⚽ ${esc(top[0])} (${top[2] != null ? top[2] : '?'})</span>` : ''}</div></div>`; }).join('') : '<div class="empty">Die erste Saison läuft noch.</div>'}</div>
      ${E.length ? `<h2>Ewige Tabelle (seit Spielbeginn)</h2><div class="card" style="padding:6px 8px"><table><tr><th>#</th><th class="l">Verein</th><th>Saisons</th><th>Titel</th><th>Pkt</th></tr>${E.map((r, i) => `<tr><td>${i + 1}</td><td class="l">${esc(r.n)}</td><td>${r.s}</td><td>${r.m || ''}</td><td><b>${r.pk}</b></td></tr>`).join('')}</table></div>` : ''}`;
  }
  const tabs = [['spieler', '👟 Spieler'], ['vereine', '🏟️ Vereine'], ['mw', '💶 Marktwerte'], ['trans', '🔁 Transfers'], ['hist', '📜 Historie']];
  app.innerHTML = `<div class="top"><h1 class="sp">📊 Statistikportal</h1></div>
  <div class="chips">${de.map(l => `<button class="chip ${l.id === lid ? 'on' : ''}" data-spl="${l.id}">${esc(l.short)}</button>`).join('')}</div>
  <div class="chips">${tabs.map(([k, n]) => `<button class="chip ${t === k ? 'on' : ''}" data-spt="${k}">${n}</button>`).join('')}</div>${b}`;
  app.querySelectorAll('[data-spl]').forEach(x => x.onclick = () => { UI.spL = x.dataset.spl; render(); });
  app.querySelectorAll('[data-spt]').forEach(x => x.onclick = () => { UI.spT = x.dataset.spt; UI.spS = x.dataset.spt === 'vereine' ? 'heim' : 'tore'; render(); });
  app.querySelectorAll('[data-sps]').forEach(x => x.onclick = () => { UI.spS = x.dataset.sps; render(); });
  app.querySelectorAll('[data-p]').forEach(x => x.onclick = () => playerSheet(+x.dataset.p));
  app.querySelectorAll('[data-c]').forEach(x => x.onclick = () => go(() => { UI.clubView = x.dataset.c; UI.view = viewClub; }));
}
