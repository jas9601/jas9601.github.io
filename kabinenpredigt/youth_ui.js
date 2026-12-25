// Kabinenpredigt – Kader mit Zweiter Mannschaft, U19, U17 und Leihspielern; NLZ und Nachwuchsliga
'use strict';
const canManage = () => ['sd', 'both', 'board'].includes(myRole());
function renderKaderX() {
  const my = myClub(); if (!my) { app.innerHTML = '<div class="empty">Kein Verein</div>'; return; }
  const ii = iiOf(my);
  const segs = [['pro', 'Profis'], ['ii', 'Zweite']];
  if (my.nlz) segs.push(['u19', 'U19'], ['u17', 'U17']);
  if ((my.lout || []).length) segs.push(['out', 'Verliehen']);
  const k = segs.some(x => x[0] === UI.ksq) ? UI.ksq : 'pro';
  let head = '', body = '';
  if (k === 'pro') { renderKader(); injectSeg(segs, k); return; }
  if (k === 'ii') {
    if (ii) {
      const lg = LEAGUES.find(l => l.id === ii.league); const pl = placeOf(ii.id);
      head = `<div class="card"><div class="row">${badge(ii)}<div class="sp col"><b>${esc(ii.name)}</b><span class="tiny">${esc(lg ? lg.name : '')}${pl ? ' · ' + ord(pl) + ' Platz' : ''} · Aufstellung macht der Trainer der Zweiten</span></div></div>
      <div class="tiny" style="margin-top:8px">Einsatzregeln: Wer innerhalb von zwei Tagen bei den Profis gespielt hat, darf nicht ran. ${ii.league === 'BL3' ? 'In der 3. Liga höchstens drei Feldspieler über 23, in den letzten vier Spieltagen keine Stammspieler der Profis.' : 'Spielt der Profiverein in der 3. Liga, muss die Zweite in die Oberliga.'}</div>
      ${canManage() && ii.tier === 4 ? `<button class="btn" id="iioff" style="margin-top:10px">${my.iiOff === ii.id ? '✅ Abmeldung zum Saisonende beantragt – rückgängig' : 'Zum Saisonende abmelden'}</button>` : ''}</div>`;
      body = squadList(ii, true);
    } else if (my.iiPool) body = `<div class="card"><b>Zweite Mannschaft gemeldet</b><div class="small muted" style="margin-top:6px">Sie spielt in der Oberliga. Tabelle und Kader findest du in der Fußballwelt, aufsteigen kann sie wie jeder andere.</div></div>`;
    else body = `<div class="card"><b>Keine zweite Mannschaft gemeldet</b><div class="small muted" style="margin:6px 0 10px">Eine neue Zweite startet in der Oberliga und kann von dort in die Regionalliga aufsteigen.${my.tier === 3 ? ' Als Drittligist darf deine Zweite allerdings nicht in der Regionalliga spielen.' : ''}</div>${canManage() ? '<button class="btn acc" id="iireg">Zweite Mannschaft anmelden</button>' : ''}</div>`;
  } else if (k === 'u19' || k === 'u17') {
    const ps = my[k].map(i => G.players[i]).filter(Boolean).sort((a, b) => POS.indexOf(a.pos) - POS.indexOf(b.pos) || ovr(b) - ovr(a));
    head = nlzCard(my) + yLeagueCard(my, k);
    body = `<div class="card list">${ps.map(p => { const [lo, hi] = potRange(p); return `<button class="it tap" style="width:100%;text-align:left" data-p="${p.id}"><span class="pos ${posCls(p.pos)}">${p.pos}</span><div class="sp col"><span><b>${esc(pname(p))}</b> <span class="tiny">${flag(natOf(p))} ${age(p, G.season)} J.</span></span><span class="tiny">${edZahl() ? `Potenzial ${lo}–${hi} · ` : ''}${p.ys ? p.ys.ap : 0} Spiele, ${p.ys ? p.ys.g : 0} Tore${k === 'u19' && age(p, G.season + 1) >= 19 ? ' · <b style="color:var(--amb)">Abschlussjahrgang</b>' : ''}</span></div>${ovrShow(p)}</button>`; }).join('') || '<div class="empty">Keine Spieler</div>'}</div>`;
  } else if (k === 'out') {
    const ps = (my.lout || []).map(i => G.players[i]).filter(p => p && p.loan);
    body = `<div class="card list">${ps.map(p => { const b = club(p.club); return `<button class="it tap" style="width:100%;text-align:left" data-p="${p.id}"><span class="pos ${posCls(p.pos)}">${p.pos}</span><div class="sp col"><b>${esc(pname(p))}</b><span class="tiny">bei ${esc(b ? b.name : '?')} · ${p.st.ap} Spiele, ${p.st.g} Tore${p.st.rn ? ', Ø ' + (p.st.rt / p.st.rn).toFixed(1).replace('.', ',') : ''}${p.loan.opt ? ' · Kaufoption ' + money(p.loan.opt) : ''}${p.loan.obl ? ' · Kaufpflicht ' + money(p.loan.obl) : ''}</span></div>${ovrShow(p)}</button>`; }).join('')}</div>`;
  }
  app.innerHTML = `<div class="top">${badge(my)}<h1 class="sp">Kader</h1></div><div class="seg" id="ksq">${segs.map(([a, n]) => `<button class="${a === k ? 'on' : ''}" data-ks="${a}">${n}</button>`).join('')}</div>${head}${body}`;
  bindKsq(); bindSquad(); bindNlz(my);
  if ($('#iioff')) $('#iioff').onclick = () => { my.iiOff = my.iiOff === ii.id ? null : ii.id; save(); render(); };
  if ($('#iireg')) $('#iireg').onclick = () => { registerII(my); news('liga', `${my.name} II ist gemeldet und startet in der Oberliga.`); save(); render(); };
  app.querySelectorAll('[data-yl]').forEach(b => b.onclick = () => go(() => { UI.ylk = b.dataset.yl; UI.view = viewYouthLeague; }));
}
function injectSeg(segs, k) {
  const top = app.querySelector('.top'); if (!top) return;
  top.insertAdjacentHTML('afterend', `<div class="seg" id="ksq">${segs.map(([a, n]) => `<button class="${a === k ? 'on' : ''}" data-ks="${a}">${n}</button>`).join('')}</div>`);
  bindKsq();
}
function bindKsq() { app.querySelectorAll('[data-ks]').forEach(b => b.onclick = () => { UI.ksq = b.dataset.ks; render(); }); }
const NLZ_N = { fac: ['Ausstattung', 'Plätze, Internat, Analyse – beschleunigt die Entwicklung'], coach: ['Jugendtrainer', 'Bessere Trainer – Talente entwickeln sich schneller'], recr: ['Talentsichtung', 'Größeres Scouting-Netz – bessere Jahrgänge'] };
function nlzCard(c) {
  const n = c.nlz; if (!n) return '';
  const ext = nlzCost(n) - nlzCost(c.nlz0);
  return `${typeof viewJugendWelt === 'function' && c === myClub() ? '<button class="btn acc" id="jwopen" style="width:100%;margin-bottom:10px">🧭 Nachwuchs weltweit: Camps & Abwerben' + (G.jw && G.jw.a.length ? ` <span class="pill amb">${G.jw.a.length}</span>` : '') + '</button>' : ''}<div class="card"><div class="row"><b class="sp">Nachwuchsleistungszentrum</b><span class="tiny">${money(nlzCost(n))} / Jahr</span></div>
  ${['fac', 'coach', 'recr'].map(k => `<div class="day"><div class="sp col"><span>${NLZ_N[k][0]} <b>${n[k]}</b>/10${k === 'fac' && n.facT ? ` <span class="pill amb">Ausbau auf ${n.facTo} bis ${fmtDate(n.facT)}</span>` : ''}</span><span class="tiny">${NLZ_N[k][1]}</span></div>${canManage() ? `<div class="row" style="gap:4px"><button class="btn sm" data-nl="${k}" data-d="-1" ${n[k] <= 1 ? 'disabled' : ''}>−</button><button class="btn sm" data-nl="${k}" data-d="1" ${n[k] >= 10 || (k === 'fac' && n.facT) ? 'disabled' : ''}>+</button></div>` : ''}</div>`).join('')}
  <div class="tiny" style="margin-top:6px">${ext ? `Gegenüber dem Ausgangsniveau ${ext > 0 ? 'Mehrkosten' : 'Ersparnis'}: ${money(Math.abs(ext))} pro Jahr. ` : ''}Ausbau der Ausstattung: einmalig 1,5 Mio. € je Stufe, Bauzeit sechs Monate.</div></div>`;
}
function bindNlz(c) {
  if ($('#jwopen')) $('#jwopen').onclick = () => go(() => { UI.view = viewJugendWelt; });
  app.querySelectorAll('[data-nl]').forEach(b => b.onclick = () => {
    const k = b.dataset.nl, d = +b.dataset.d; const n = c.nlz;
    if (k === 'fac' && d > 0) {
      const cost = 1.5e6 * (n.fac + 1); const o = orgOf(c);
      if (o.tb < cost) { toast(`Ausbau kostet ${money(cost)} – zu wenig Transferbudget`); return; }
      o.tb -= cost; o.money -= cost; book(o, 'nlz', cost); n.facTo = n.fac + 1; n.facT = G.day + 182;
      news('jugend', `Der Ausbau des NLZ auf Stufe ${n.facTo} hat begonnen (${money(cost)}). Fertig am ${fmtDate(n.facT)}.`);
    } else n[k] = clamp(n[k] + d, 1, 10);
    save(); render();
  });
}
function yLeagueCard(c, k) {
  const Y = G.yl && G.yl[k]; if (!Y) return '';
  const grp = (Y.ph === 'vr' ? Y.vr : Y.A.concat(Y.B)).find(g => g.t.includes(c.id));
  let txt = '';
  if (Y.champ) txt = `Meister: ${esc(club(Y.champ) ? club(Y.champ).name : '?')}`;
  else if (grp) { const tb = ytable(grp); const i = tb.findIndex(t => t.id === c.id); txt = `${esc(grp.n)}${Y.ph === 'vr' ? ' (Vorrunde)' : ''} · ${ord(i + 1)} Platz · ${tb[i].pk} Punkte`; }
  return `<button class="card tap" data-yl="${k}" style="width:100%;text-align:left"><div class="row"><span class="sp"><b>${YNAME[k]} DFB-Nachwuchsliga</b><div class="tiny">${txt}</div></span><span class="tiny">Tabelle ›</span></div></button>`;
}
function viewYouthLeague() {
  const k = UI.ylk || 'u19'; const Y = G.yl && G.yl[k]; const my = myClub();
  if (!Y) { UI.view = null; return render(); }
  const tab = g => `<h2>${esc(g.n)}</h2><div class="card" style="padding:6px 8px"><table><tr><th>#</th><th class="l">Verein</th><th>Sp</th><th>Diff</th><th>Pkt</th></tr>${ytable(g).map((t, i) => { const c = club(t.id); return `<tr class="${my && t.id === my.id ? 'me' : ''}"><td>${i + 1}</td><td class="l"><div class="row" style="gap:7px">${badge(c, 'sm')}<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px">${esc(c ? c.name : '?')}</span></div></td><td>${t.sp}</td><td>${t.tf - t.tg > 0 ? '+' : ''}${t.tf - t.tg}</td><td><b>${t.pk}</b></td></tr>`; }).join('')}</table></div>`;
  const groups = Y.ph === 'vr' ? Y.vr : Y.A.concat(Y.B);
  const mine = groups.filter(g => g.t.includes(my.id)), rest = groups.filter(g => !g.t.includes(my.id));
  const rounds = [...new Set(Y.ko.map(f => f[5]))];
  const ko = rounds.map(r => { const fs = Y.ko.filter(f => f[5] === r); return `<h2>${KO_NAME(fs.length)}</h2><div class="card list">${fs.map(([h, a, hg, ag, d]) => `<div class="it ${my && (h === my.id || a === my.id) ? 'me' : ''}">${badge(club(h), 'sm')}<span class="sp small">${esc(club(h) ? club(h).name : '')}</span><b style="min-width:38px;text-align:center">${hg == null ? fmtDate(d).slice(3) : hg + ':' + ag}</b><span class="sp small" style="text-align:right">${esc(club(a) ? club(a).name : '')}</span>${badge(club(a), 'sm')}</div>`).join('')}</div>`; }).join('');
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1 class="sp">${YNAME[k]}-Nachwuchsliga</h1></div>
  <div class="tiny" style="margin:0 4px 8px">${Y.ph === 'vr' ? 'Vorrunde in regionalen Gruppen, danach Hauptrunde in Liga A (um die Meisterschaft) und Liga B.' : Y.ph === 'hr' ? 'Hauptrunde: Die vier Besten jeder Liga-A-Gruppe spielen im K.-o.-System um die Deutsche Meisterschaft.' : ''}${Y.champ ? ' Deutscher Meister: <b>' + esc(club(Y.champ) ? club(Y.champ).name : '?') + '</b>' : ''}</div>
  ${ko}${mine.map(tab).join('')}${rest.map(tab).join('')}`;
}
