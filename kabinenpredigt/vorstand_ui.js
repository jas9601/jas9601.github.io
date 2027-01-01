// Kabinenpredigt – Vereinsführung: Personal, Vorgaben, Finanzen, Infrastruktur, Mitglieder, Jobangebote
'use strict';

const stars = r => '★★★★★'.slice(0, clamp(Math.round((r - 30) / 13), 1, 5)) + '☆☆☆☆☆'.slice(0, 5 - clamp(Math.round((r - 30) / 13), 1, 5));
function vbCard() {
  const my = myClub(); if (!my || !G.vb) return '';
  const V = G.vb; staffEnsure(my);
  const co = my.coach, sd = my.sdir; const r = myRole();
  const tr = (r === 'trainer' || r === 'both') ? 'Du' : `${co.fn} ${co.ln}`;
  const sdn = (r === 'sd' || r === 'both') ? 'Du' : `${sd.fn} ${sd.ln}`;
  const alerts = [];
  if (V.jhv && isBoard()) alerts.push('🗳️ Jahreshauptversammlung – Rede halten');
  if (V.props.length && isBoard()) alerts.push(`📝 ${V.props.length} Transfer${V.props.length > 1 ? 's' : ''} zur Freigabe`);
  if (V.jobs.length) alerts.push(`📨 ${V.jobs.length} Jobangebot${V.jobs.length > 1 ? 'e' : ''}`);
  if (isBoard() && V.spOff && (V.spOff.sh || V.spOff.nm)) alerts.push('🤝 Sponsorenangebote');
  return `<h2>Verein & Personal</h2><button class="card tap" id="vbc" style="width:100%;text-align:left">
    <div class="grid2"><div><div class="tiny">Trainer</div><b class="small">${esc(tr)}</b></div><div><div class="tiny">Sportdirektor</div><b class="small">${esc(sdn)}</b></div></div>
    ${alerts.length ? `<div style="margin-top:8px">${alerts.map(a => `<div class="small" style="color:var(--amb)">${a}</div>`).join('')}</div>` : `<div class="tiny" style="margin-top:6px">${isBoard() ? 'Personal, Vorgaben, Finanzen, Infrastruktur, Mitglieder' : 'Personal und Jobangebote'}</div>`}</button>`;
}
function bindVbCard() { if ($('#vbc')) $('#vbc').onclick = () => go(() => { UI.view = viewVerein; }); }

function staffHtml(s, kind, you) {
  if (you) return `<div class="card"><div class="tiny">${kind === 'tr' ? 'Trainer' : 'Sportdirektor'}</div><b>Du</b><div class="small muted">${esc(G.manager.name)}</div></div>`;
  const ph = kind === 'tr' ? (STYLES[s.style] || {}).n : SD_PHIL[s.phil].n;
  const can = kind === 'tr' ? canHireTrainer() : canHireSD();
  return `<div class="card"><div class="row"><div class="sp col"><div class="tiny">${kind === 'tr' ? 'Trainer' : 'Sportdirektor'}</div><b>${esc(s.fn + ' ' + s.ln)}</b><span class="tiny">${s.age} Jahre · Vertrag bis ${s.ct}</span></div><div style="text-align:right"><div style="color:#ffd54a">${stars(s.rep)}</div><div class="tiny">Qualität ${s.rep}</div></div></div>
    <div class="small" style="margin-top:6px">${kind === 'tr' ? '📋' : '💼'} ${esc(ph)}${kind === 'tr' ? ` · 🌱 Jugendförderung ${s.yt}` : ` · ${esc(SD_PHIL[s.phil].d)}`}</div>
    <div class="tiny">Gehalt ${money(s.wage)} / Jahr · Abfindung bei Entlassung ${money(severanceStaff(s))}</div>
    ${can ? `<button class="btn sm" style="margin-top:8px" data-repl="${kind}">🔄 Ersetzen…</button>` : ''}</div>`;
}
function viewVerein() {
  const my = myClub(); if (!my || !G.vb) { UI.view = null; return render(); }
  const V = G.vb; const r = myRole(); staffEnsure(my); vbClubInit(my);
  const B = isBoard();
  let h = `<div class="top"><h1 class="sp">Verein & Personal</h1></div>`;
  // Jahreshauptversammlung
  if (V.jhv && B) { const M = MOTIONS.find(x => x.k === V.jhv.mo); h += `<div class="card" style="border-color:var(--amb)"><b>🗳️ Jahreshauptversammlung</b><div class="small" style="margin:6px 0">Die Mitglieder entscheiden über deine Entlastung. Aktuelles Vertrauen: <b>${Math.round(V.mem)} %</b>. Auf der Tagesordnung steht außerdem: „${esc(M.n)}“ – ${esc(M.d)}</div><div class="small" style="margin-bottom:6px">Wie hältst du deine Rede?</div><div class="list">${Object.entries(SPEECH).map(([k, x]) => `<button class="it tap" data-sp="${k}" style="width:100%;text-align:left"><span class="sp small"><b>${x.n}</b><br><span class="tiny">„${x.t}“</span></span></button>`).join('')}</div></div>`; }
  if (typeof invHtml === 'function') h += invHtml(my);
  // Jobangebote
  if (V.jobs.length) h += `<h2>Jobangebote</h2>` + V.jobs.map((o, i) => { const c = G.clubs[o.club]; return `<div class="card"><div class="row">${badge(c)}<div class="sp col"><b>${esc(c.name)}</b><span class="tiny">${esc(lgName(c.league || o.lid))} · als ${ROLES[o.role].name} · gilt bis ${fmtDate(o.exp)}</span></div></div><div class="grid2" style="margin-top:8px"><button class="btn acc" data-job="${i}">Annehmen</button><button class="btn" data-jno="${i}">Ablehnen</button></div></div>`; }).join('');
  // Personal
  h += `<h2>Personal</h2>${staffHtml(my.coach, 'tr', r === 'trainer' || r === 'both')}${staffHtml(my.sdir, 'sd', r === 'sd' || r === 'both')}`;
  if (B) {
    const gl = V.gl;
    h += `<h2>Vorgaben an den Sportdirektor</h2><div class="card"><div class="small" style="margin-bottom:6px">Transferpolitik</div><div class="seg" style="margin:0">${[['frei', 'Freie Hand'], ['jugend', 'Jugend vor Stars'], ['stars', 'Qualität vor Preis'], ['sparen', 'Sparkurs']].map(([k, n]) => `<button class="${gl.pol === k ? 'on' : ''}" data-pol="${k}">${n}</button>`).join('')}</div>
      <div class="sl" style="margin-top:10px"><div class="row"><span class="sp small">Maximale Ablöse</span><b class="small" id="mfv">${gl.maxFee ? money(gl.maxFee) : 'unbegrenzt'}</b></div><input type="range" min="0" max="100" step="1" value="${gl.maxFee ? Math.round(Math.sqrt(gl.maxFee / 2e8) * 100) : 0}" id="mf"><div class="row tiny"><span class="sp">unbegrenzt</span><span>200 Mio. €</span></div></div>
      <div class="day" style="border:0"><div class="sp col"><span class="small">Transfers vorlegen lassen</span><span class="tiny">Du hast 3 Tage für ein Veto</span></div><button class="sw ${gl.veto ? 'on' : ''}" id="veto"><i></i></button></div>
      <div class="tiny">Spieler, die der Sportdirektor holen soll, schlägst du im Spielerprofil vor („Dem SD vorschlagen“).</div></div>`;
    if (V.props.length) h += `<h2>Zur Freigabe</h2>` + V.props.map((pr, i) => { const p = G.players[pr.pid]; if (!p) return ''; return `<div class="card"><div class="row"><span class="pos ${posCls(p.pos)}">${p.pos}</span><div class="sp col"><b class="small">${esc(fullname(p))} (${age(p, G.season)}, ${ovrShow ? ovrShow(p) : ovr(p)})</b><span class="tiny">${pr.k === 'buy' ? `Kauf von ${p.club ? esc(G.clubs[p.club].name) : 'vereinslos'}` : `Verkauf an ${esc(G.clubs[pr.o].name)}`} · ${pr.fee ? money(pr.fee) : 'ablösefrei'} · Gehalt ${money(pr.w)}</span></div></div><div class="grid2" style="margin-top:8px"><button class="btn acc" data-pok="${i}">✅ Freigeben</button><button class="btn" data-pno="${i}">⛔ Veto</button></div></div>`; }).join('');
    // Finanzen
    const R = expRev(my); const tp = my.tp || 1;
    h += `<h2>Finanzen</h2><div class="card"><div class="grid2"><div><div class="tiny">Kontostand</div><b>${money(my.money)}</b></div><div><div class="tiny">Erwartete Einnahmen / Saison</div><b>${money(R.tot)}</b></div></div>
      <div class="sl" style="margin-top:10px"><div class="row"><span class="sp small">Ticketpreise</span><b class="small" id="tpv">${Math.round(tp * 100)} %</b></div><input type="range" min="60" max="160" step="5" value="${Math.round(tp * 100)}" id="tp"><div class="row tiny"><span class="sp">günstig (Fans ↑)</span><span>teuer (Einnahmen ↑, Fans ↓)</span></div>${V.tpCap ? `<div class="tiny" style="color:var(--amb)">Mitgliederbeschluss: Preise dürfen bis Saisonende nicht über ${Math.round(V.tpCap * 100)} % steigen.</div>` : ''}<div class="tiny">Zuschauerschnitt erwartet: ${Math.round(R.att).toLocaleString('de-DE')} von ${(my.cap * 1000).toLocaleString('de-DE')}</div></div></div>`;
    h += `<div class="card"><b class="small">🤝 Sponsoren</b>${['sh', 'nm'].map(sl => { if (sl === 'nm' && my.ii) return ''; const d = my.spon[sl]; const off = V.spOff && V.spOff[sl]; return `<div style="margin-top:8px"><div class="tiny">${sl === 'sh' ? 'Trikotsponsor' : 'Stadionname'}</div>${d ? `<div class="small"><b>${esc(d.n)}${sl === 'nm' ? ' Arena' : ''}</b> · ${money(d.a)} / Jahr · bis ${d.y}</div>` : '<div class="small" style="color:#e57373">Kein Partner – Einnahmen fehlen!</div>'}${off ? `<div class="list" style="margin-top:6px">${off.map((o, i) => `<button class="it tap" data-spo="${sl}:${i}" style="width:100%;text-align:left"><span class="sp small">${esc(o.n)}</span><span class="small"><b>${money(o.a)}</b> × ${o.y} J.</span></button>`).join('')}</div>` : ''}</div>`; }).join('')}</div>`;
    const debt = V.loans.reduce((s, l) => s + l.rest, 0);
    h += `<div class="card"><b class="small">🏦 Kredite</b><div class="small" style="margin:4px 0">${V.loans.length ? `Offen: ${money(debt)} · Raten ${money(V.loans.reduce((s, l) => s + l.pay, 0))} / Monat` : 'Keine Kredite.'}</div><div class="chips">${[0.1, 0.25, 0.5].map(f => { const a = Math.round(expRev(my, true).tot * f / 1e6) * 1e6; return `<button class="chip" data-loan="${a}">+${money(a)} (${(loanRate(a) * 100).toFixed(1).replace('.', ',')} %)</button>`; }).join('')}</div><div class="tiny">Laufzeit 5 Jahre. Je höher die Schulden, desto teurer.</div></div>`;
    h += `<div class="card"><b class="small">💰 Geld zuschießen</b><div class="tiny" style="margin:4px 0">Als Vorstand kannst du unbegrenzt Kapital in den Verein pumpen – Spielwiese eben.</div><div class="row" style="gap:6px"><input id="injA" type="number" min="1" step="1" value="10" style="width:90px;padding:8px;border-radius:10px;background:var(--bg2,#151a20);color:inherit;border:1px solid var(--line,#2a2f36)"><span class="small">Mio. €</span></div><div class="seg" style="margin:8px 0 0">${[['money', 'Konto'], ['tb', 'Transferbudget'], ['wb', 'Gehaltsbudget']].map(([k, n]) => `<button class="${(UI.injT || 'tb') === k ? 'on' : ''}" data-injt="${k}">${n}</button>`).join('')}</div><button class="btn acc" id="inj" style="width:100%;margin-top:8px">Einzahlen</button></div>`;
    // Infrastruktur
    const sp = V.proj.find(p => p.k === 'stad'), tz = V.proj.find(p => p.k === 'tz');
    h += `<h2 id="infra">Infrastruktur</h2><div class="card"><b class="small">🏟️ Stadion${my.spon.nm ? ' · ' + esc(my.spon.nm.n) + ' Arena' : ''}</b><div class="small" style="margin:4px 0">${Math.round(my.cap * 1000).toLocaleString('de-DE')} Plätze</div><div class="tiny" style="margin-bottom:4px">Bei unserem Ansehen und der Stimmung kämen derzeit rund ${(Math.round(Math.max(nachfrage(my), cap0Of(my))) * 1000).toLocaleString('de-DE')} Fans. Plätze darüber bleiben meist leer.${stadUnterhalt(my) ? ` Unterhalt der neuen Plätze: ${money(stadUnterhalt(my))} pro Jahr.` : ''}</div>${sp ? `<div class="small" style="color:var(--acc)">${sp.plan ? `Umbau läuft: ${sp.add >= 0 ? '+' : '−'}${Math.round(Math.abs(sp.add) * 1000).toLocaleString('de-DE')} Plätze` : `Ausbau läuft: +${sp.add}.000 Plätze`}${my.stSp ? `, ${Math.round(my.stSp * 1000).toLocaleString('de-DE')} gesperrt` : ''}, fertig ca. ${fmtDate(sp.until)}</div>` : `<div class="list">${STAD_OPT.map(([add, k, mo], i) => `<button class="it tap" data-stad="${i}" style="width:100%;text-align:left"><span class="sp col"><span class="small">+${add}.000 Plätze · ${mo} Monate</span><span class="tiny">Unterhalt +${money(stadUnterhalt(my, my.cap + add) - stadUnterhalt(my))} / Jahr</span></span><b class="small">${money(stadKosten(my, i))}</b></button>`).join('')}</div>`}</div>
      <div class="card"><b class="small">🏋️ Trainingszentrum · Stufe ${my.tz}/5</b><div class="tiny" style="margin:4px 0">Bessere Anlagen lassen Spieler schneller wachsen und langsamer abbauen.</div>${tz ? `<div class="small" style="color:var(--acc)">Ausbau auf Stufe ${tz.l} läuft, fertig ca. ${fmtDate(tz.until)}</div>` : my.tz < 5 ? `<button class="btn" id="tzb" style="width:100%">Ausbau auf Stufe ${my.tz + 1} · ${money(TZ_COST(my.tz + 1) * (my.tier === 1 ? 1 : 0.6))}</button>` : '<div class="small">Höchste Stufe erreicht.</div>'}</div>
      ${typeof nlzCard === 'function' && my.nlz ? nlzCard(my) : ''}`;
    if (!my.nlz && my.league && my.land === 'DE') h += `<div class="card" id="nlzsec"><b class="small">🌱 Nachwuchsleistungszentrum</b><div class="tiny" style="margin:4px 0 8px">Dein Verein hat noch kein NLZ. Mit eigenem NLZ bekommst du U19 und U17, Talente aus der Region und Startplätze in den Nachwuchsligen.</div><button class="btn acc" id="nlzf2" style="width:100%">NLZ gründen · ${money(nlzFoundCost(my))}</button></div>`;
    h += `<h2>Mitglieder</h2><div class="card"><div class="att"><span>Vertrauen</span><div class="bar"><i style="width:${V.mem}%;background:${barCol(V.mem)}"></i></div><b>${Math.round(V.mem)}</b></div><div class="tiny">Jahreshauptversammlung jeweils im November. Unter 50 % Zustimmung wirst du abgewählt${G.settings.noFire ? ' (Rauswurf ist abgeschaltet)' : ''}.</div></div>`;
  }
  app.innerHTML = h;
  // Bindings
  app.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { jhvResolve(b.dataset.sp); save(); render(); window.scrollTo(0, 0); });
  app.querySelectorAll('[data-job]').forEach(b => b.onclick = () => { takeJob(+b.dataset.job); save(); UI.view = null; UI.tab = 'buero'; UI.hist = []; render(); window.scrollTo(0, 0); toast('Neuer Job angetreten 🎉'); });
  app.querySelectorAll('[data-jno]').forEach(b => b.onclick = () => { V.jobs.splice(+b.dataset.jno, 1); save(); render(); });
  app.querySelectorAll('[data-repl]').forEach(b => b.onclick = () => go(() => { UI.staffK = b.dataset.repl; UI.staffF = 'alle'; UI.view = viewStaffPick; }));
  app.querySelectorAll('[data-inv]').forEach(b => b.onclick = () => { invAntwort(b.dataset.inv === '1'); save(); render(); });
  app.querySelectorAll('[data-pol]').forEach(b => b.onclick = () => { V.gl.pol = b.dataset.pol; save(); render(); });
  const mf = $('#mf'); if (mf) { const val = v => +v ? Math.round(2e8 * Math.pow(+v / 100, 2) / 1e5) * 1e5 : 0; mf.oninput = () => { const x = val(mf.value); $('#mfv').textContent = x ? money(x) : 'unbegrenzt'; }; mf.onchange = () => { V.gl.maxFee = val(mf.value); save(); }; }
  if ($('#veto')) $('#veto').onclick = () => { V.gl.veto = !V.gl.veto; save(); render(); };
  app.querySelectorAll('[data-pok]').forEach(b => b.onclick = () => { const pr = V.props.splice(+b.dataset.pok, 1)[0]; const res = propExec(pr); toast(res && res !== 'weg' ? 'Geplatzt: ' + res : res === 'weg' ? 'Nicht mehr möglich' : 'Transfer freigegeben ✅'); save(); render(); });
  app.querySelectorAll('[data-pno]').forEach(b => b.onclick = () => { const pr = V.props.splice(+b.dataset.pno, 1)[0]; const p = G.players[pr.pid]; if (p) news('transfer', `Veto: Der Vorstand stoppt den ${pr.k === 'buy' ? 'Kauf' : 'Verkauf'} von ${p.fn} ${p.ln}.`); if (p && pr.k === 'sell' && p.club === my.id) p.hap = clamp(happyOf(p) - (p.wr ? 6 : 1), 1, 99); toast('Veto eingelegt ⛔'); save(); render(); });
  const tpI = $('#tp'); if (tpI) { tpI.oninput = () => { $('#tpv').textContent = tpI.value + ' %'; }; tpI.onchange = () => { let v = +tpI.value / 100; if (V.tpCap && v > V.tpCap) { v = V.tpCap; toast('Mitgliederbeschluss: keine Preiserhöhung'); } my.tp = v; save(); render(); }; }
  app.querySelectorAll('[data-spo]').forEach(b => b.onclick = () => { const [sl, i] = b.dataset.spo.split(':'); vbAcceptSponsor(sl, +i); save(); render(); toast('Vertrag unterschrieben ✍️'); });
  app.querySelectorAll('[data-loan]').forEach(b => b.onclick = () => { takeLoan(+b.dataset.loan); save(); render(); toast('Kredit aufgenommen'); });
  app.querySelectorAll('[data-injt]').forEach(b => b.onclick = () => { UI.injT = b.dataset.injt; const v = $('#injA').value; render(); $('#injA').value = v; });
  if ($('#inj')) $('#inj').onclick = () => { const a = +$('#injA').value * 1e6; if (!(a > 0)) return toast('Betrag eingeben'); inject(a, UI.injT || 'tb'); save(); render(); toast('Eingezahlt 💰'); };
  app.querySelectorAll('[data-stad]').forEach(b => b.onclick = () => { const e = startStadium(+b.dataset.stad); toast(e || 'Bagger rollen an 🏗️'); save(); render(); });
  if ($('#tzb')) $('#tzb').onclick = () => { const e = startTZ(); toast(e || 'Ausbau gestartet 🏗️'); save(); render(); };
  if (typeof bindNlz === 'function' && my.nlz && B) bindNlz(my);
  if ($('#nlzf2')) $('#nlzf2').onclick = () => { const e = foundNLZ(); toast(e || 'NLZ gegründet 🌱'); save(); render(); };
  if (UI.vbScroll) { const id = UI.vbScroll === 'nlz' ? (document.querySelector('#nlzsec') ? '#nlzsec' : '#infra') : '#infra'; UI.vbScroll = null; setTimeout(() => { const el = document.querySelector(id); if (el) el.scrollIntoView({ block: 'start' }); }, 30); }
}
function viewStaffPick() {
  const my = myClub(); const kind = UI.staffK; const f = UI.staffF || 'alle';
  const C = staffCands(kind);
  const phs = kind === 'tr' ? Object.keys(STYLES) : Object.keys(SD_PHIL);
  const onlyInt = UI.staffInt !== false;
  const L = C.filter(x => (f === 'alle' || (kind === 'tr' ? x.s.style : x.s.phil) === f) && (!onlyInt || x.int));
  const cur = kind === 'tr' ? my.coach : my.sdir; const sev = cur && !cur.me ? severanceStaff(cur) : 0;
  app.innerHTML = `<div class="top"><h1 class="sp">${kind === 'tr' ? 'Neuer Trainer' : 'Neuer Sportdirektor'}</h1></div>
  <div class="tiny" style="margin:0 4px 8px">Abfindung für ${cur ? esc(cur.fn + ' ' + cur.ln) : 'den Vorgänger'}: ${money(sev)}. Trainer und Sportdirektoren mit Vertrag kosten zusätzlich Ablöse. Topleute kommen nur zu Vereinen, die zu ihrem Ruf passen.</div>
  <div class="day" style="border:0;margin:0 4px"><span class="sp small">Nur Interessierte anzeigen</span><button class="sw ${onlyInt ? 'on' : ''}" id="sint"><i></i></button></div>
  <div class="chips"><button class="chip ${f === 'alle' ? 'on' : ''}" data-sf="alle">Alle</button>${phs.map(k => `<button class="chip ${f === k ? 'on' : ''}" data-sf="${k}">${esc(kind === 'tr' ? STYLES[k].n : SD_PHIL[k].n)}</button>`).join('')}</div>
  ${L.map((x, i) => { const s = x.s; const ph = kind === 'tr' ? STYLES[s.style].n : SD_PHIL[s.phil].n; return `<div class="card"><div class="row"><div class="sp col"><b class="small">${esc(s.fn + ' ' + s.ln)}</b><span class="tiny">${s.age} J. · ${x.free ? 'vereinslos' : 'bei ' + esc(G.clubs[x.club].name)}</span></div><div style="text-align:right"><div style="color:#ffd54a;font-size:12px">${stars(s.rep)}</div><div class="tiny">Qualität ${s.rep}</div></div></div>
    <div class="tiny" style="margin-top:4px">${esc(ph)}${kind === 'tr' ? ' · Jugendförderung ' + s.yt : ''} · Gehalt ${money(s.wage)}${x.fee ? ' · Ablöse ' + money(x.fee) : ''}</div>
    ${x.int ? `<button class="btn sm acc" style="margin-top:6px" data-hire="${C.indexOf(x)}">Verpflichten · ${money(sev + x.fee)}</button>` : '<div class="tiny" style="color:#e57373;margin-top:6px">Kein Interesse – der Verein ist ihm zu klein.</div>'}</div>`; }).join('') || '<div class="card empty">Keine Kandidaten mit dieser Ausrichtung.</div>'}`;
  app.querySelectorAll('[data-sf]').forEach(b => b.onclick = () => { UI.staffF = b.dataset.sf; render(); });
  $('#sint').onclick = () => { UI.staffInt = !onlyInt; render(); };
  app.querySelectorAll('[data-hire]').forEach(b => b.onclick = () => {
    if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = 'Wirklich? Nochmal tippen'; return; }
    const x = C[+b.dataset.hire]; const e = hireStaff(kind, x); if (e) return toast(e);
    save(); toast('Vertrag unterschrieben ✍️'); goBack();
  });
}
