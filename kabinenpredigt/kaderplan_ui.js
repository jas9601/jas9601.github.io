// Kabinenpredigt – Kaderplaner: Oberfläche (nur für Sportdirektoren)
'use strict';

const PL_AMP = [['schwach', 'red'], ['dünn', 'amb'], ['passt', ''], ['stark', 'acc']];
function plZeile(x, extra, knopf) {
  const p = G.players[x.id]; if (!p) return '';
  return `<div class="list plz" style="padding:8px 0;border-top:1px solid var(--line)"><button class="it tap" style="width:100%;text-align:left;border:0;padding:4px 0" data-p="${p.id}"><span class="pos ${posCls(p.pos)}">${p.pos}</span><div class="sp col"><span><b>${esc(pname(p))}</b> <span class="tiny">${plAlt(p)} J.</span></span><span class="tiny">${extra}</span></div>${ovrShow(p)}</button><div class="small muted" style="margin:2px 0 6px;line-height:1.45">${esc(x.g.join(' '))}</div>${knopf || ''}</div>`;
}
function viewKaderplan() {
  const my = myClub(); if (!my || !canDeal()) { UI.view = null; return render(); }
  const R = plRechne(my), P = R.P, tb = UI.plT || 'tipps';
  const pm = (art, k, minus, plus) => `<span class="row" style="gap:4px;flex:none"><button class="btn sm" data-pl="${art}" data-k="${k}" data-d="-1" aria-label="weniger" ${minus ? '' : 'disabled'} style="min-width:42px;min-height:42px">−</button><button class="btn sm" data-pl="${art}" data-k="${k}" data-d="1" aria-label="mehr" ${plus ? '' : 'disabled'} style="min-width:42px;min-height:42px">+</button></span>`;
  let b = '';
  if (tb === 'tipps') {
    const nix = !R.bedarf.length && !R.weg.length && !R.verl.length && !R.leihe.length && !R.str.length;
    b = `${nix ? '<div class="card"><b>Alles im Plan</b><div class="small muted" style="margin-top:4px">Im Moment gibt es nichts zu tun. Genieß es, das hält nie lange.</div></div>' : ''}
    ${R.bedarf.length ? `<h2>Hier brauchen wir jemanden</h2>${R.bedarf.slice(0, 5).map((x, i) => { const j = x.jug && G.players[x.jug]; return `<div class="card"><div class="row"><span class="pos ${posCls(x.ps)}">${x.ps}</span><b class="sp">${esc(POS_NAME[x.ps])}</b>${x.w >= 7 ? '<span class="pill red">dringend</span>' : x.w >= 4 ? '<span class="pill amb">wichtig</span>' : '<span class="pill">wenn es passt</span>'}</div><div class="small" style="margin:8px 0;line-height:1.5">${esc(x.g.join(' '))}</div>${j ? `<div class="small" style="margin-bottom:8px">Aus dem eigenen Nachwuchs: <span class="lk" data-lp="${j.id}">${esc(j.fn + ' ' + j.ln)}</span> (${plAlt(j)})</div>` : ''}<button class="btn ${x.w >= 7 ? 'acc' : ''}" data-such="${i}">Passende Spieler suchen</button></div>`; }).join('')}` : ''}
    ${R.weg.length ? `<h2>Diese Spieler könntest du abgeben</h2><div class="card" style="padding-top:4px">${R.weg.map(x => { const p = G.players[x.id]; return plZeile(x, `Marktwert ${money(x.ab)} · Gehalt ${money(p.wage)}`, `<button class="btn" data-tl="${p.id}">${p.tl ? '✅ Steht auf der Transferliste' : 'Auf die Transferliste setzen'}</button>`); }).join('')}</div>` : ''}
    ${R.leihe.length ? `<h2>Diese Talente könntest du verleihen</h2><div class="card" style="padding-top:4px">${R.leihe.map(x => { const p = G.players[x.id]; return plZeile(x, `Vertrag bis ${endTxt(p.ctr)}`, `<button class="btn" data-lo="${p.id}">${p.lo ? '✅ Zum Verleihen freigegeben' : 'Zum Verleihen freigeben'}</button>`); }).join('')}</div>` : ''}
    ${R.verl.length ? `<h2>Mit diesen Spielern solltest du verlängern</h2><div class="card" style="padding-top:4px">${R.verl.map(x => plZeile(x, `Vertrag bis ${endTxt(G.players[x.id].ctr)}`)).join('')}</div>` : ''}
    ${R.str.length ? `<h2>Aufbau der Mannschaft</h2><div class="card">${R.str.map((t, i) => `<div class="small" style="line-height:1.5;${i ? 'margin-top:10px' : ''}">${esc(t)}</div>`).join('')}</div>` : ''}`;
  } else {
    b = `<h2>Ausrichtung</h2><div class="card"><div class="seg">${Object.entries(PL_LINIE).map(([k, v]) => `<button class="${P.linie === k ? 'on' : ''}" data-linie="${k}">${v.n}</button>`).join('')}</div><div class="small muted" style="margin-top:8px">${PL_LINIE[P.linie].t}</div></div>
    <h2>Spieler pro Position</h2><div class="card">${R.pos.map(x => `<div class="day"><span class="pos ${posCls(x.ps)}">${x.ps}</span><div class="sp col"><span><b>${x.a.length}</b> von ${x.ziel}</span><span class="tiny">${esc(x.a.map(p => p.ln).join(', ') || 'niemand')}</span></div>${x.ziel ? `<span class="pill ${PL_AMP[x.st][1]}">${PL_AMP[x.st][0]}</span>` : ''}${pm('pos', x.ps, x.ziel > (x.ps === 'TW' ? 1 : 0), x.ziel < 8)}</div>`).join('')}
    <div class="row" style="margin-top:10px"><span class="sp small">Geplant: <b>${R.ziel}</b> Spieler, im Kader: <b>${R.n}</b></span></div>${P.eigen ? '<button class="btn" id="plform" style="margin-top:10px">Wieder nach meiner Formation planen</button>' : '<div class="tiny" style="margin-top:6px">Vorschlag nach deiner Formation: jeder Platz doppelt besetzt, dazu drei Torhüter.</div>'}</div>
    <h2>Mischung</h2><div class="card">
    ${[['l', 'Führungsspieler', 'mindestens', R.leader], ['t', 'Talente bis 21 Jahre', 'mindestens', R.tal], ['r', 'Spieler ab 30 Jahren', 'höchstens', R.alt]].map(([k, n, w, L]) => `<div class="day"><div class="sp col"><span>${n}</span><span class="tiny">${w} ${P[k]}, im Kader ${L.length}${L.length ? ': ' + esc(L.map(p => p.ln).join(', ')) : ''}</span></div>${pm('mix', k, P[k] > 0, P[k] < (k === 'r' ? 20 : 10))}</div>`).join('')}</div>`;
  }
  app.innerHTML = `<div class="top">${badge(my)}<h1 class="sp">Kaderplaner</h1></div>
  <div class="card"><div class="row"><span class="sp">Dein Plan ist zu <b>${R.pz} %</b> erfüllt</span><span class="tiny">${R.n} Spieler</span></div><div class="bar" style="margin-top:8px"><i style="width:${R.pz}%;background:${barCol(R.pz)}"></i></div></div>
  <div class="seg" style="margin-bottom:10px">${[['tipps', 'Empfehlungen'], ['plan', 'Mein Plan']].map(([k, n]) => `<button class="${tb === k ? 'on' : ''}" data-plt="${k}">${n}</button>`).join('')}</div>${b}`;
  const nb = () => { const y = window.scrollY; save(); render(); window.scrollTo(0, y); };
  app.querySelectorAll('[data-plt]').forEach(e => e.onclick = () => { UI.plT = e.dataset.plt; render(); });
  app.querySelectorAll('[data-pl]').forEach(e => e.onclick = () => { plSet(my, e.dataset.pl, e.dataset.k, +e.dataset.d); nb(); });
  app.querySelectorAll('[data-linie]').forEach(e => e.onclick = () => { plSet(my, 'linie', null, e.dataset.linie); nb(); });
  if ($('#plform')) $('#plform').onclick = () => { plSet(my, 'form'); nb(); };
  app.querySelectorAll('[data-p]').forEach(e => e.onclick = () => playerSheet(+e.dataset.p));
  app.querySelectorAll('[data-tl]').forEach(e => e.onclick = () => { const p = G.players[e.dataset.tl]; p.tl = !p.tl; toast(p.tl ? 'Steht jetzt auf der Transferliste' : 'Von der Transferliste genommen'); nb(); });
  app.querySelectorAll('[data-lo]').forEach(e => e.onclick = () => { const p = G.players[e.dataset.lo]; p.lo = !p.lo; toast(p.lo ? 'Andere Vereine können ihn jetzt ausleihen' : 'Nicht mehr zum Verleihen'); nb(); });
  app.querySelectorAll('[data-such]').forEach(e => e.onclick = () => { const x = R.bedarf[+e.dataset.such]; go(() => { UI.view = null; UI.tab = 'markt'; UI.mkt = 'suche'; UI.ts = Object.assign({}, TS0, { pos: x.ps, age: x.alt, omin: Math.min(90, 2 * Math.round(x.minO / 2)), will: true }); }); });
}
// Hinweis unter „Zu erledigen“, solange das Transferfenster offen ist
function plAufgabe(add, fn) { const my = myClub(); if (!my || !canDeal() || typeof windowInfo !== 'function' || !windowInfo().open) return; const k = G.day + '|' + my.players.join() + JSON.stringify(my.kplan || 0); if (UI._plK !== k) { UI._plK = k; UI._plX = plRechne(my).bedarf.filter(q => q.w >= 7); } const x = UI._plX; if (x.length) add('🧩', x.length > 1 ? `Kaderplaner: ${x.length} Positionen sind dringend` : `Kaderplaner: ${POS_NAME[x[0].ps]} gesucht`, x.slice(0, 4).map(q => q.ps).join(', '), fn, 0); }
