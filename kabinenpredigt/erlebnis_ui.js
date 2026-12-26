// Kabinenpredigt – Oberflächen für Saisonvorbereitung und Ingame-Editor
'use strict';

// ---------- Saisonvorbereitung (Büro, im Juli) ----------
function prepCard() {
  const my = myClub(); if (!my || !canCoach() || !prepPlan().offen) return '';
  const P = prepState(); const cp = P.camp && CAMPS.find(c => c.k === P.camp.k);
  const opps = UI.testOpps = UI.testOpps && UI.testOpps.s === P.s ? UI.testOpps : { s: P.s, l: testOpps() };
  const [y] = ymd(G.day); const dates = prepPlan().d;
  const slot = UI.testSlot != null ? UI.testSlot : dates.findIndex((d, i) => d > G.day && !P.tests.some(t => t.i === i));
  return `<h2>Saisonvorbereitung</h2><div class="card">
    <b class="small">🏕️ Trainingslager</b>
    ${cp ? `<div class="small" style="margin-top:4px">${esc(campOrt(cp))} · ${fmtDate(P.camp.d0)}–${fmtDate(P.camp.d1)}${P.camp.done ? ' · abgeschlossen ✅' : ''}</div>` : `<div class="list" style="margin-top:6px">${CAMPS.map(c => { const k = campCost(c); return `<button class="it tap" data-camp="${c.k}" style="width:100%;text-align:left"><span class="sp small"><b>${esc(campOrt(c))}</b><br><span class="tiny">${esc(c.d)}</span></span><span class="small">${k < 0 ? '+' + money(-k) : money(k)}</span></button>`; }).join('')}</div>`}
    <b class="small" style="display:block;margin-top:12px">🤝 Testspiele</b>
    ${P.tests.length ? `<div class="small" style="margin-top:4px">${P.tests.map(t => `${fmtDate(t.d)}: ${esc(G.clubs[t.opp] ? G.clubs[t.opp].name : '?')}`).join('<br>')}</div>` : ''}
    ${slot >= 0 && P.tests.length < dates.length ? `<div class="chips" style="margin-top:6px">${dates.map((d, i) => d > G.day && !P.tests.some(t => t.i === i) ? `<button class="chip ${slot === i ? 'on' : ''}" data-ts="${i}">${fmtDate(d)}</button>` : '').join('')}</div>
      <div class="list" style="margin-top:6px">${opps.l.filter(id => (id[0] === '#' || G.clubs[id]) && !P.tests.some(t => t.opp === id)).map(id => { const f = id[0] === '#' ? feC(+id.slice(1)) : null; const c = f ? { name: f.n, short: f.sh || feShort(f.n), c1: f.c1, c2: f.c2, league: f.l, land: f.land } : G.clubs[id]; return `<button class="it tap" data-test="${id}" style="width:100%;text-align:left">${badge(c, 'sm')}<span class="sp small">${esc(c.name)}</span><span class="tiny">${esc(c.league ? lgName(c.league) : (c.nation || c.land || ''))}</span></button>`; }).join('')}</div>` : ''}
    <div class="tiny" style="margin-top:6px">Testspiele zählen nicht für die Statistik, bringen aber Spielpraxis und Fitness.</div></div>`;
}
function bindPrep() {
  app.querySelectorAll('[data-camp]').forEach(b => b.onclick = () => { const e = bookCamp(b.dataset.camp); toast(e || 'Gebucht ✅'); save(); render(); });
  app.querySelectorAll('[data-ts]').forEach(b => b.onclick = () => { UI.testSlot = +b.dataset.ts; render(); });
  app.querySelectorAll('[data-test]').forEach(b => b.onclick = () => {
    const [y] = ymd(G.day); const dates = prepPlan().d;
    const P = prepState(); const i = UI.testSlot != null ? UI.testSlot : dates.findIndex((d, j) => d > G.day && !P.tests.some(t => t.i === j));
    const e = bookTest(b.dataset.test, i); UI.testSlot = null; toast(e || 'Testspiel vereinbart 🤝'); save(); render();
  });
}

// ---------- Ingame-Editor ----------
const edInp = (id, v, type = 'text', extra = '') => `<input id="${id}" type="${type}" value="${esc(String(v))}" ${extra} style="width:100%;box-sizing:border-box;padding:9px;border-radius:10px;background:var(--bg2,#151a20);color:inherit;border:1px solid var(--line,#2a2f36);font:inherit">`;
function viewEditPlayer() {
  const p = G.players[UI.edP]; if (!p) { UI.view = null; return render(); }
  const ag = age(p, G.season);
  const clubs = Object.values(G.clubs).filter(c => !c.amat).sort((a, b) => a.name.localeCompare(b.name));
  app.innerHTML = `<div class="top"><h1 class="sp">Spieler bearbeiten</h1></div>
  <div class="card"><div class="grid2"><div><div class="tiny">Vorname</div>${edInp('fn', p.fn)}</div><div><div class="tiny">Nachname</div>${edInp('ln', p.ln)}</div>
    <div><div class="tiny">Alter</div>${edInp('ag', ag, 'number', 'min="15" max="45"')}</div><div><div class="tiny">Position</div><select id="pos" style="width:100%;padding:9px;border-radius:10px">${POS.map(ps => `<option ${ps === p.pos ? 'selected' : ''}>${ps}</option>`).join('')}</select></div>
    <div><div class="tiny">Potenzial</div>${edInp('pot', p.pot, 'number', 'min="1" max="99"')}</div><div><div class="tiny">Vertrag bis (Jahr)</div>${edInp('ctr', p.ctr + 1, 'number')}</div>
    <div><div class="tiny">Gehalt (€/Jahr)</div>${edInp('wage', Math.round(p.wage), 'number', 'step="10000"')}</div><div><div class="tiny">Zufriedenheit</div>${edInp('hap', Math.round(happyOf(p)), 'number', 'min="1" max="99"')}</div>
    <div><div class="tiny">Rückennummer</div>${edInp('no', p.no || '', 'number', 'min="1" max="99"')}</div><div></div><div><div class="tiny">Charakter</div>${edInp('cha', p.cha, 'number')}</div><div><div class="tiny">Ehrgeiz</div>${edInp('amb', p.amb, 'number')}</div>
    <div><div class="tiny">Loyalität</div>${edInp('loy', p.loy, 'number')}</div><div><div class="tiny">Verletzungsanfälligkeit</div>${edInp('inj', p.inj, 'number')}</div></div>
    <div class="tiny" style="margin-top:8px">Verein</div><select id="clb" style="width:100%;padding:9px;border-radius:10px"><option value="">— vereinslos —</option>${clubs.map(c => `<option value="${c.id}" ${c.id === p.club ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
    ${p.injD > 0 ? '<button class="btn sm" id="heal" style="margin-top:8px">🚑 Verletzung heilen</button>' : ''}
    <div class="row" style="margin-top:8px;gap:6px"><button class="btn sm" data-all="-5">Alle −5</button><button class="btn sm" data-all="5">Alle +5</button><span class="sp tiny" style="text-align:right">Stärke ${Math.round(ovrAt(p, p.pos))}</span></div>
  </div>
  <h2>Fähigkeiten</h2><div class="card">${ATTR.map((a, i) => `<div class="att"><span>${a[1]}</span><input type="range" min="1" max="99" value="${Math.round(p.a[i])}" data-at="${i}" style="flex:1"><b id="atv${i}" style="width:28px;text-align:right">${Math.round(p.a[i])}</b></div>`).join('')}</div>
  <button class="btn acc" id="edsave" style="width:100%">💾 Übernehmen</button>`;
  app.querySelectorAll('[data-at]').forEach(r => r.oninput = () => { $('#atv' + r.dataset.at).textContent = r.value; });
  app.querySelectorAll('[data-all]').forEach(b => b.onclick = () => { const d = +b.dataset.all; app.querySelectorAll('[data-at]').forEach(r => { r.value = clamp(+r.value + d, 1, 99); $('#atv' + r.dataset.at).textContent = r.value; }); });
  if ($('#heal')) $('#heal').onclick = () => { p.injD = 0; p.injT = ''; toast('Geheilt'); save(); render(); };
  $('#edsave').onclick = () => {
    const n = id => +$('#' + id).value;
    p.fn = $('#fn').value.trim() || p.fn; p.ln = $('#ln').value.trim() || p.ln;
    p.born = G.season - clamp(n('ag'), 15, 45); p.pos = $('#pos').value;
    app.querySelectorAll('[data-at]').forEach(r => p.a[+r.dataset.at] = clamp(+r.value, 1, 99));
    p.pot = clamp(Math.max(n('pot'), ovrAt(p, p.pos)), 1, 99); p.ctr = Math.max(G.season, n('ctr') - 1);
    p.wage = Math.max(0, n('wage')); p.hap = clamp(n('hap'), 1, 99);
    for (const k of ['cha', 'amb', 'loy', 'inj']) p[k] = clamp(n(k), 1, 99);
    if (n('no') >= 1 && n('no') <= 99) { const c = p.club && G.clubs[p.club]; const other = c && c.players.map(id => G.players[id]).find(q => q && q !== p && q.no === n('no')); if (other) other.no = null; p.no = n('no'); p.noC = p.club; if (c) ensureNumbers(c); }
    const to = $('#clb').value;
    if (String(to) !== String(p.club || '')) edMove(p, to ? (G.clubs[to] ? G.clubs[to] : G.clubs[+to]) : null);
    save(); toast('Gespeichert ✏️'); goBack();
  };
}
function edMove(p, to) {
  const from = p.club ? G.clubs[p.club] : null;
  if (from) { from.players = from.players.filter(id => id !== p.id); for (const k of ['u19', 'u17']) if (from[k]) from[k] = from[k].filter(id => id !== p.id); if (from.tc && from.tc.xi) from.tc.xi = from.tc.xi.map(id => id === p.id ? null : id); }
  else G.free = G.free.filter(id => id !== p.id);
  p.loan = null; p.tl = false; p.lo = false;
  if (to) { to.players.push(p.id); p.club = to.id; } else { p.club = null; G.free.push(p.id); }
}
function viewEditClub() {
  const c = G.clubs[UI.edC]; if (!c) { UI.view = null; return render(); }
  app.innerHTML = `<div class="top"><h1 class="sp">Verein bearbeiten</h1></div>
  <div class="card"><div class="tiny">Name</div>${edInp('nm', c.name)}
    <div class="grid2" style="margin-top:8px"><div><div class="tiny">Kürzel</div>${edInp('sh', c.short, 'text', 'maxlength="5"')}</div><div><div class="tiny">Stadionplätze (Tsd.)</div>${edInp('cap', c.cap || 0, 'number')}</div>
    <div><div class="tiny">Farbe 1</div>${edInp('c1', c.c1 || '#ffffff', 'color', 'style="height:40px"')}</div><div><div class="tiny">Farbe 2</div>${edInp('c2', c.c2 || '#000000', 'color', 'style="height:40px"')}</div>
    <div><div class="tiny">Kontostand (Mio. €)</div>${edInp('mon', ((c.money || 0) / 1e6).toFixed(1), 'number', 'step="0.1"')}</div><div><div class="tiny">Transferbudget (Mio. €)</div>${edInp('tb', ((c.tb || 0) / 1e6).toFixed(1), 'number', 'step="0.1"')}</div>
    <div><div class="tiny">Gehaltsbudget (Mio. €)</div>${edInp('wb', ((c.wb || 0) / 1e6).toFixed(1), 'number', 'step="0.1"')}</div><div><div class="tiny">Fanstimmung</div>${edInp('fan', Math.round(c.fan || 60), 'number', 'min="3" max="99"')}</div></div>
    ${c.coach ? `<div class="tiny" style="margin-top:8px">Trainer: ${esc(c.coach.fn + ' ' + c.coach.ln)} · Qualität</div>${edInp('crep', c.coach.rep, 'number', 'min="20" max="99"')}` : ''}
  </div><h2>Geld zuschießen</h2><div class="card"><div class="tiny">Fließt aufs Konto und direkt ins Transferbudget.</div><div class="chips" style="margin-top:8px">${[1, 5, 10, 25, 50, 100].map(v => `<button class="chip" data-add="${v}">+${v} Mio.</button>`).join('')}</div>
    <div class="tiny" style="margin-top:8px">Gehaltsbudget erhöhen</div><div class="chips">${[1, 5, 10, 25].map(v => `<button class="chip" data-addw="${v}">+${v} Mio./Jahr</button>`).join('')}</div></div>
  <button class="btn acc" id="edsave" style="width:100%">💾 Übernehmen</button>`;
  app.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { const v = +b.dataset.add * 1e6; c.money = (c.money || 0) + v; c.tb = (c.tb || 0) + v; save(); toast(`+${b.dataset.add} Mio. € für ${c.short} 💰`); render(); });
  app.querySelectorAll('[data-addw]').forEach(b => b.onclick = () => { c.wb = (c.wb || 0) + +b.dataset.addw * 1e6; save(); toast(`Gehaltsbudget +${b.dataset.addw} Mio. €`); render(); });
  $('#edsave').onclick = () => {
    const v = id => $('#' + id).value;
    const nn = v('nm').trim() || c.name; if (nn !== c.name) { if (Object.values(G.clubs).some(x => x !== c && x.name === nn) || (feIdx(nn) >= 0 && feIdx(nn) !== c.fe)) return toast('Diesen Namen gibt es schon'); const i0 = c.fe != null ? c.fe : feIdx(c.name); if (i0 >= 0) { c.fe = i0; edTaufe(i0, nn, (v('sh').trim() || c.short).slice(0, 5), v('c1'), v('c2')); } if (typeof COORD !== 'undefined' && COORD[c.name] && !COORD[nn]) COORD[nn] = COORD[c.name]; }
    if (nn !== c.name && !c.on) c.on = c.name; c.name = nn; c.short = (v('sh').trim() || c.short).slice(0, 5);
    c.cap = Math.max(1, +v('cap') || c.cap); c.c1 = v('c1'); c.c2 = v('c2');
    c.money = (+v('mon') || 0) * 1e6; c.tb = (+v('tb') || 0) * 1e6; c.wb = (+v('wb') || 0) * 1e6; c.fan = clamp(+v('fan') || 60, 3, 99);
    if (c.coach && $('#crep')) c.coach.rep = clamp(+v('crep'), 20, 99);
    save(); toast('Gespeichert ✏️'); goBack();
  };
}
function editorMehrHtml() {
  if (!G.settings.editor) return '';
  return `<h2>Editor</h2><div class="card"><div class="tiny">Dein Name</div>${edInp('mgn', G.manager.name)}
    <div class="tiny" style="margin-top:8px">Rolle</div><div class="seg" style="margin:4px 0 0">${Object.keys(ROLES).filter(r => r !== 'zuschauer' && !zsAn()).map(r => `<button class="${myRole() === r ? 'on' : ''}" data-role="${r}">${ROLES[r].name}</button>`).join('')}</div>
    <button class="btn sm" id="mgsave" style="margin-top:8px">Übernehmen</button>
    <div class="tiny" style="margin-top:8px">Spieler und Vereine bearbeitest du über ihr Profil (✏️-Knopf).</div></div>
  <h2>Videoassistent (VAR)</h2><div class="card">${VAR_ED.map(([k, n, ri]) => { const on = varOn(k === 'RL' ? 'RLN' : k, ri); const ov = G.settings.var && G.settings.var[k] != null; return `<div class="day"><div class="sp col"><span>${n}</span><span class="tiny">${ov ? 'eigene Einstellung' : 'wie in echt'}</span></div><button class="sw ${on ? 'on' : ''}" data-var="${k}"><i></i></button></div>`; }).join('')}
    <button class="btn sm" id="varreset" style="margin-top:8px">Wie in echt (zurücksetzen)</button></div>`;
}
const VAR_ED = [['BL1', 'Bundesliga'], ['BL2', '2. Bundesliga'], ['BL3', '3. Liga'], ['RL', 'Regionalligen'], ['DFB', 'DFB-Pokal (in echt ab der 2. Runde)', 1], ['UCL', 'Champions League'], ['UEL', 'Europa League'], ['UECL', 'Conference League'], ['PL', 'Premier League'], ['LL', 'LaLiga'], ['SA', 'Serie A'], ['L1', 'Ligue 1'], ['FAC', 'Pokale im Ausland (in echt ab der 3. Runde)', 2], ['NAT', 'Länderspiele'], ['TEST', 'Testspiele']];
function bindEditorMehr() {
  if (!$('#mgsave')) return;
  app.querySelectorAll('[data-role]').forEach(b => b.onclick = () => { G.jobs[0].role = b.dataset.role; save(); render(); toast('Rolle gewechselt'); });
  app.querySelectorAll('[data-var]').forEach(b => b.onclick = () => { const k = b.dataset.var; const ri = (VAR_ED.find(x => x[0] === k) || [])[2]; G.settings.var = G.settings.var || {}; G.settings.var[k] = !varOn(k === 'RL' ? 'RLN' : k, ri); if (k === 'FAC') for (const c of ['CDR', 'CIT', 'CDF']) G.settings.var[c] = G.settings.var.FAC; save(); render(); });
  if ($('#varreset')) $('#varreset').onclick = () => { delete G.settings.var; save(); render(); toast('VAR wie in echt'); };
  $('#mgsave').onclick = () => { const n = $('#mgn').value.trim(); if (n) G.manager.name = n; save(); render(); toast('Gespeichert'); };
}
