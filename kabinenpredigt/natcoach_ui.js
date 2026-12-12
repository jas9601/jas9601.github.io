// Kabinenpredigt – Oberfläche Nationalmannschaft
'use strict';

function natCard() {
  const N = G.nt; if (!N) return '';
  if (N.offer) return `<h2>Nationalmannschaft</h2><div class="card" style="border-color:var(--amb)"><b>📨 ${esc(natN(N.offer.nat))} will dich als Nationaltrainer</b><div class="tiny" style="margin:4px 0 8px">Gilt bis ${fmtDate(N.offer.exp)}. Parallel zum Verein oder ganz auf die Nationalmannschaft konzentrieren.</div><div class="grid2"><button class="btn acc" id="ntpar">Parallel annehmen</button><button class="btn" id="ntex">Exklusiv (Verein verlassen)</button></div><button class="btn sm" id="ntno" style="margin-top:6px;width:100%">Ablehnen</button></div>`;
  if (!N.coach) return '';
  const nx = N.rounds.flatMap(R => R.m.filter(m => m[2] == null && (m[0] === N.coach.nat || m[1] === N.coach.nat)).map(m => ({ R, m }))).sort((a, b) => a.R.d - b.R.d)[0];
  return `<h2>Nationalmannschaft</h2><button class="card tap" id="tont" style="width:100%;text-align:left"><b class="small">🌍 ${esc(natN(N.coach.nat))}</b><div class="tiny">${nx ? `Nächstes Spiel: ${esc(nx.R.n)} · ${esc(natN(nx.m[0]))} – ${esc(natN(nx.m[1]))} · ${fmtDate(nx.R.d)}` : 'Kein Länderspiel angesetzt'}${N.goal && N.tour && !N.tour.win ? ` · Ziel: ${esc(N.goal)}` : ''}</div></button>`;
}
function bindNatCard() {
  if ($('#ntpar')) $('#ntpar').onclick = () => { natAccept(false); save(); render(); toast('Willkommen beim Verband 🌍'); };
  if ($('#ntex')) $('#ntex').onclick = () => { const b = $('#ntex'); if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = 'Wirklich? Verein verlassen'; return; } natAccept(true); save(); UI.tab = 'buero'; render(); toast('Du bist jetzt nur Nationaltrainer'); };
  if ($('#ntno')) $('#ntno').onclick = () => { G.nt.offer = null; save(); render(); };
  if ($('#tont')) $('#tont').onclick = () => go(() => { UI.view = viewNat; });
}
function natRow(m, R) { const a = m[0], b = m[1]; const c = G.nt.coach && G.nt.coach.nat; const me = a === c || b === c; return `<div class="it" style="${me ? 'background:rgba(46,229,157,.08);border-radius:8px' : ''}"><span class="sp small" style="text-align:right">${esc(natN(a))}</span><b class="small" style="min-width:58px;text-align:center">${m[2] != null ? m[2] + ':' + m[3] + (m[5] ? ` <span class="tiny">${m[5]}</span>` : '') : `<span class="tiny">${fmtDate(R.d)}</span>`}</b><span class="sp small">${esc(natN(b))}</span></div>`; }
function natTabHtml(T, g, hl) { return `<table><tr><th class="l">Team</th><th>Sp</th><th>Diff</th><th>Pkt</th></tr>${natTable(T, g).map((r, i) => `<tr class="${r.n === hl ? 'me' : ''}"><td class="l">${i + 1}. ${esc(natN(r.n))}</td><td>${r.sp}</td><td>${r.gd > 0 ? '+' : ''}${r.gd}</td><td><b>${r.p}</b></td></tr>`).join('')}</table>`; }
function viewNat() {
  const N = ntState(); const c = N.coach && N.coach.nat; const tab = UI.ntTab || (c ? 'kader' : 'tab');
  const tabs = c ? [['kader', 'Kader'], ['taktik', 'Taktik'], ['spiele', 'Spiele'], ['tab', 'Tabellen']] : [['spiele', 'Spiele'], ['tab', 'Tabellen']];
  let body = '';
  if (tab === 'kader' && c) {
    const sel = UI.ntSel = UI.ntSel && UI.ntSel.n === c ? UI.ntSel : { n: c, ids: (N.sq[c] || natSquad(c).map(p => p.id)).slice() };
    const pool = []; for (const id in G.players) { const p = G.players[id]; if (p.nat === c && p.club) pool.push(p); }
    pool.sort((a, b) => estOvr(b).e - estOvr(a).e);
    body = `<div class="card small">Nominiert: <b>${sel.ids.length}/23</b> · Tippe Spieler an, um sie in den Kader zu nehmen oder zu streichen. Nicht berücksichtigte Stars sind gekränkt.</div>
      <div class="card list">${pool.slice(0, 70).map(p => { const on = sel.ids.includes(p.id); const cl = G.clubs[p.club]; return `<button class="it" data-nsel="${p.id}" style="width:100%;text-align:left;${on ? 'background:rgba(46,229,157,.12);border-radius:8px' : ''}"><span style="width:20px">${on ? '✅' : '⬜'}</span><span class="pos ${posCls(p.pos)}">${p.pos}</span><span class="sp small">${esc(p.fn + ' ' + p.ln)} <span class="tiny">${age(p, G.season)} J. · ${esc(cl ? cl.short : '')}${p.injD > 0 ? ' · 🚑' : ''}${p.caps ? ' · ' + p.caps + ' LS' : ''}</span></span>${ovrBox(estOvr(p).e)}</button>`; }).join('')}</div>
      <div class="grid2"><button class="btn" id="nauto">Automatisch (beste 23)</button><button class="btn acc" id="nsave">Kader bestätigen</button></div>`;
  } else if (tab === 'taktik' && c) {
    const t = N.tac[c] = N.tac[c] || { ins: 'ballbesitz' }; const sq = (N.sq[c] || []).map(id => G.players[id]).filter(Boolean);
    body = `<h2>Spielweise</h2><div class="chips" style="flex-wrap:wrap">${Object.entries(INS_PRESETS).map(([k, v]) => `<button class="chip ${t.ins === k ? 'on' : ''}" data-nins="${k}">${esc(v.n)}</button>`).join('')}</div>
      <h2>Kapitän</h2><div class="chips" style="flex-wrap:wrap">${sq.slice().sort((a, b) => leadScore(b) - leadScore(a)).slice(0, 12).map(p => `<button class="chip ${t.kap === p.id ? 'on' : ''}" data-nkap="${p.id}">${esc(p.ln)}</button>`).join('')}</div>
      <div class="tiny" style="margin:8px 4px">Die Startelf stellt der Co-Trainer aus deinem Kader nach Form und Stärke auf. Die Spiele kannst du am Spieltag live verfolgen.</div>
      <button class="btn" id="nquit" style="width:100%;margin-top:10px">Als Nationaltrainer zurücktreten</button>`;
  } else if (tab === 'spiele') {
    const Rs = N.rounds.slice().sort((a, b) => a.d - b.d);
    body = `${c && N.res.length ? `<h2>Letzte Ergebnisse</h2><div class="card list">${N.res.slice(0, 8).map(r => `<div class="it ${r.k && G.mr && G.mr[r.k] ? 'tap' : ''}" ${r.k && G.mr && G.mr[r.k] ? `data-mr="${r.k}"` : ''}><span class="tiny" style="width:64px">${fmtDate(r.d)}</span><span class="sp small">${esc(natN(r.a))} – ${esc(natN(r.b))}</span><b class="small">${r.ga}:${r.gb}${r.x ? ' ' + r.x : ''}</b></div>`).join('')}</div>` : ''}
      ${Rs.map(R => { const ms = c ? R.m.filter(m => m[0] === c || m[1] === c).concat(R.m.filter(m => m[0] !== c && m[1] !== c && (m[0] === 'DE' || m[1] === 'DE'))) : R.m.filter(m => ['DE', 'EN', 'ES', 'FR', 'IT'].includes(m[0]) || ['DE', 'EN', 'ES', 'FR', 'IT'].includes(m[1])); return ms.length ? `<h2>${esc(R.n)} · ${fmtDate(R.d)}</h2><div class="card list">${ms.map(m => natRow(m, R)).join('')}</div>` : ''; }).join('') || '<div class="card empty">Keine Länderspiele angesetzt</div>'}`;
  } else {
    let h = '';
    if (N.tour) { h += `<h2>${esc(N.tour.kind)} ${N.tour.y}${N.tour.win ? ' · Sieger: ' + esc(natN(N.tour.win)) : ''}</h2>` + N.tour.g.map((g, i) => `<div class="card" style="padding:6px 8px"><div class="tiny">Gruppe ${'ABCD'[i]}</div>${natTabHtml(N.tour.T, g, c)}</div>`).join(''); const ko = N.rounds.filter(r => r.ph === 'ko'); if (ko.length) h += ko.map(R => `<h2>${esc(R.n)}</h2><div class="card list">${R.m.map(m => natRow(m, R)).join('')}</div>`).join(''); }
    if (N.q) h += `<h2>${esc(N.q.kind)}-Qualifikation (für ${N.q.y})</h2>` + N.q.g.map((g, i) => `<div class="card" style="padding:6px 8px"><div class="tiny">Gruppe ${i + 1} · Erste und Zweite sowie die besten Dritten fahren zum Turnier</div>${natTabHtml(N.q.T, g, c)}</div>`).join('');
    if (N.nlG) h += `<h2>Nations League A</h2>` + N.nlG.map((g, i) => `<div class="card" style="padding:6px 8px"><div class="tiny">Gruppe ${i + 1} · Gruppensieger spielen das Final Four</div>${natTabHtml(N.nlT, g, c)}</div>`).join('');
    body = h || '<div class="card empty">Noch keine Tabellen</div>';
  }
  app.innerHTML = `<div class="top"><h1 class="sp">${c ? '🌍 ' + esc(natN(c)) : 'Nationalmannschaften'}</h1></div>
  ${!c ? `<div class="card small">${N.offer ? 'Ein Verband hat dir ein Angebot gemacht – schau ins Büro.' : `Nationaltrainer wirst du mit genug Erfolg: Kleinere große Nationen wie Belgien melden sich früher, Deutschland, England, Spanien und Frankreich erst nach Titeln.`}</div>` : ''}
  <div class="seg">${tabs.map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" data-nt="${k}">${n}</button>`).join('')}</div>${body}`;
  app.querySelectorAll('[data-mr]').forEach(b => b.onclick = () => miniSheet(b.dataset.mr));
  app.querySelectorAll('[data-nt]').forEach(b => b.onclick = () => { UI.ntTab = b.dataset.nt; render(); });
  app.querySelectorAll('[data-nsel]').forEach(b => b.onclick = () => { const id = isNaN(+b.dataset.nsel) ? b.dataset.nsel : +b.dataset.nsel; const s = UI.ntSel.ids; const i = s.indexOf(id); if (i >= 0) s.splice(i, 1); else if (s.length < 23) s.push(id); else return toast('Höchstens 23 Spieler'); const y = window.scrollY; render(); window.scrollTo(0, y); });
  if ($('#nauto')) $('#nauto').onclick = () => { UI.ntSel.ids = (function () { const ps = []; for (const id in G.players) { const p = G.players[id]; if (p.nat === c && p.club && p.injD <= 0) ps.push(p); } return ps.sort((a, b) => ovr(b) - ovr(a)).slice(0, 23).map(p => p.id); })(); render(); };
  if ($('#nsave')) $('#nsave').onclick = () => { if (UI.ntSel.ids.length < 18) return toast('Mindestens 18 Spieler nominieren'); natNominate(UI.ntSel.ids); save(); toast('Kader bestätigt ✅'); };
  app.querySelectorAll('[data-nins]').forEach(b => b.onclick = () => { N.tac[c].ins = b.dataset.nins; save(); render(); });
  app.querySelectorAll('[data-nkap]').forEach(b => b.onclick = () => { N.tac[c].kap = isNaN(+b.dataset.nkap) ? b.dataset.nkap : +b.dataset.nkap; save(); render(); });
  if ($('#nquit')) $('#nquit').onclick = () => { const b = $('#nquit'); if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = 'Wirklich zurücktreten?'; return; } natQuit(); save(); UI.view = null; render(); };
}
