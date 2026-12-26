// Kabinenpredigt – Ansicht Pokal & Europa
'use strict';

function viewCups() {
  const my = myClub(); if (!G.cups) { UI.view = null; return render(); }
  const mine = my ? cupsOf(my.id) : [];
  const fest = ['DFB', 'UCL', 'UEL', 'UECL', 'IKP', 'KWM', 'FAC', 'CDR', 'CIT', 'CDF']; let keys = fest.concat(['LC_EN'], Object.keys(G.cups).filter(k => CUPS[k] && !fest.includes(k))).filter((k, i, A) => G.cups[k] && A.indexOf(k) === i); if (my && my.land !== 'DE') keys = keys.filter(k => mine.includes(k) || !fest.includes(k) || k === NAT_CUP[my.land]).concat(keys.filter(k => !(mine.includes(k) || !fest.includes(k) || k === NAT_CUP[my.land])));
  { const g = k => mine.includes(k) && (CUPS[k].kon || CUPS[k].au === 'rel') ? 0 : CUPS[k].au === 'rel' ? 1 : CUPS[k].sup ? (mine.includes(k) && !G.cups[k].win ? 1 : 3) : 2; keys = keys.map((k, i) => [k, g(k), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]); }
  let sel = UI.cupSel; if (!sel || (sel !== 'coef' && !G.cups[sel])) sel = mine.find(k => k !== 'DFB' && (CUPS[k].eu || CUPS[k].kon || CUPS[k].au)) || (my && NAT_CUP[my.land] && G.cups[NAT_CUP[my.land]] ? NAT_CUP[my.land] : 'DFB');
  let body = '';
  if (sel === 'coef') body = coefHtml();
  else body = cupHtml(sel);
  app.innerHTML = `<div class="top"><h1 class="sp">Pokal & Europa</h1></div>
  <div class="chips">${keys.map(k => `<button class="chip ${sel === k ? 'on' : ''}" data-cs="${k}">${CUPS[k].ic} ${esc(CUPS[k].short)}${mine.includes(k) ? ' •' : ''}</button>`).join('')}<button class="chip ${sel === 'coef' ? 'on' : ''}" data-cs="coef">📈 Koeffizient</button></div>${body}`;
  app.querySelectorAll('[data-cs]').forEach(b => b.onclick = () => { UI.cupSel = b.dataset.cs; UI.cupMode = null; render(); });
  app.querySelectorAll('[data-cm]').forEach(b => b.onclick = () => { UI.cupMode = b.dataset.cm; render(); });
  app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => go(() => { UI.clubView = b.dataset.c; UI.view = viewClub; }));
  app.querySelectorAll('[data-mr]').forEach(b => b.onclick = () => miniSheet(b.dataset.mr));
}
function cupMatchRow(m, my, R) {
  const H = kpClub(m[0]), A = kpClub(m[1]); if (!H || !A) return '';
  const me = my && (m[0] === my.id || m[1] === my.id);
  const w = m[2] != null ? koWinner(m) : null;
  const sc = m[2] != null ? `${m[2]}:${m[3]}${m[6] && m[6].x ? ` <span class="tiny">${m[6].x}${m[6].ps ? ' ' + m[6].ps : ''}</span>` : ''}` : `<span class="tiny">${fmtDate(mDay(R, m))} ${timeTxt(m[5])}</span>`;
  const b = id => (R.lp || R.leg === 1 || !w) ? '' : (w === id ? 'font-weight:700' : 'opacity:.6');
  const mk = `${m[0]}|${m[1]}|${mDay(R, m)}`; const has = m[2] != null && G.mr && G.mr[mk];
  return `<div class="it ${has ? 'tap' : ''} ${me ? 'me' : ''}" ${has ? `data-mr="${mk}"` : ''} style="${me ? 'background:rgba(46,229,157,.08);border-radius:8px' : ''}"><span class="sp small" style="text-align:right;${b(m[0])}">${esc(H.name)}${H.amat ? ' <span class="tiny">(A)</span>' : ''}</span><b class="small" style="min-width:64px;text-align:center">${sc}</b><span class="sp small" style="${b(m[1])}">${esc(A.name)}${A.amat ? ' <span class="tiny">(A)</span>' : ''}</span></div>`;
}
function cupHtml(k) {
  const C = G.cups[k]; const my = myClub(); const cf = CUPS[k];
  let h = '';
  if (C.win && club(C.win)) h += `<div class="card" style="text-align:center;border-color:var(--acc)"><div class="tiny">Sieger</div><div class="row" style="justify-content:center;gap:8px;margin-top:4px">${badge(club(C.win))}<b>${esc(club(C.win).name)}</b></div></div>`;
  if (cf.wm || (C.gr && C.gr.length)) return h + wpHtml(k);
  if (cf.eu) {
    if (C.fo === 'ko') return h + roundsHtml(C, my, false);
    const mode = UI.cupMode || (C.st === 'lp' ? 'tab' : 'ko');
    h += `<div class="seg"><button class="${mode === 'tab' ? 'on' : ''}" data-cm="tab">${C.fo === 'gr' ? 'Gruppen' : 'Ligaphase'}</button><button class="${mode === 'ko' ? 'on' : ''}" data-cm="ko">K.-o.-Runde</button><button class="${mode === 'sp' ? 'on' : ''}" data-cm="sp">Spiele</button></div>`;
    if (mode === 'tab' && C.fo === 'gr') h += edGrHtml(C, my);
    else if (mode === 'tab') {
      const tb = lpTable(C);
      h += `<div class="card" style="padding:6px 8px"><table><tr><th class="zone"></th><th>#</th><th class="l">Verein</th><th>Sp</th><th>Diff</th><th>Pkt</th></tr>${tb.map((t, i) => { const c = club(t.id); const z = i < 8 ? '#2ee59d' : i < 24 && tb.length >= 24 ? '#f5b942' : '#e57373'; if (!c) return ''; return `<tr class="${my && t.id === my.id ? 'me' : ''}" data-c="${t.id}"><td class="zone" style="background:${z}"></td><td>${i + 1}</td><td class="l"><div class="row" style="gap:6px">${badge(c, 'sm')}<span>${esc(c.name)}</span></div></td><td>${t.sp}</td><td>${t.gd > 0 ? '+' : ''}${t.gd}</td><td><b>${t.p}</b></td></tr>`; }).join('')}</table>
        <div class="tiny" style="padding:6px 2px">${tb.length >= 24 ? 'Platz 1–8 direkt ins Achtelfinale, 9–24 in die Play-offs' + (tb.length > 24 ? ', ab 25 ausgeschieden' : '') : 'Platz 1–8 ins Viertelfinale'}.</div></div>`;
    } else if (mode === 'ko') {
      const ko = C.rounds.filter(r => r.ko);
      if (!ko.length) h += '<div class="card empty">Die K.-o.-Runde beginnt im Februar.</div>';
      const groups = {}; for (const R of ko) (groups[R.ko] = groups[R.ko] || []).push(R);
      for (const st of ['po', 'r16', 'qf', 'sf', 'f']) { const Rs = groups[st]; if (!Rs) continue;
        h += `<h2>${edRn(C, st)}</h2><div class="card list">${Rs[0].m.map((m, i) => { const m2 = Rs[1] ? Rs[1].m[i] : null; if (!m2) return cupMatchRow(m, my, Rs[0]); const H = club(m[0]), A = club(m[1]); if (!H || !A) return ''; const agg = m[2] != null && m2[2] != null ? `${m[2] + m2[3]}:${m[3] + m2[2]}` : m[2] != null ? `${m[2]}:${m[3]}` : '–'; const w = m2[2] != null ? koWinner(m2) : null; const me = my && (m[0] === my.id || m[1] === my.id); return `<div class="it" style="${me ? 'background:rgba(46,229,157,.08);border-radius:8px' : ''}"><span class="sp small" style="text-align:right;${w ? (w === m[0] ? 'font-weight:700' : 'opacity:.6') : ''}">${esc(H.name)}</span><b class="small" style="min-width:64px;text-align:center">${agg}${m2[6] && m2[6].x ? ` <span class="tiny">${m2[6].x}</span>` : ''}</b><span class="sp small" style="${w ? (w === m[1] ? 'font-weight:700' : 'opacity:.6') : ''}">${esc(A.name)}</span></div>`; }).join('')}</div>`; }
    } else h += roundsHtml(C, my, true);
  } else {
    h += roundsHtml(C, my, false);
    if (k === 'DFB') h += `<div class="tiny" style="margin:6px 4px">(A) = Amateurverein. In der 1. Runde und gegen höherklassige Gegner haben unterklassige Teams Heimrecht. Das Finale steigt in Berlin.</div>`;
  }
  return h;
}
function roundsHtml(C, my, onlyMine) {
  const Rs = C.rounds.slice().reverse();
  if (!Rs.length) return '<div class="card empty">Noch keine Spiele angesetzt.</div>';
  return Rs.map(R => { let ms = R.m; if (onlyMine && R.lp && my) { const mm = ms.filter(m => m[0] === my.id || m[1] === my.id); if (UI.cupAll !== true && mm.length) ms = mm.concat(ms.filter(m => !mm.includes(m)).slice(0, 6)); }
    return `<h2>${esc(R.n)}</h2><div class="card list">${ms.map(m => cupMatchRow(m, my, R)).join('')}</div>`; }).join('');
}
function coefHtml() {
  const md = UI.coefM || 'land';
  const tabs = `<div class="chips" style="margin-top:-4px">${[['land', 'Länder (5 J.)'], ['c5', 'Vereine (5 J.)'], ['c10', 'Vereine (10 J.)']].map(([k, n]) => `<button class="chip ${md === k ? 'on' : ''}" data-cfm="${k}">${n}</button>`).join('')}</div>`;
  setTimeout(() => app.querySelectorAll('[data-cfm]').forEach(b => b.onclick = () => { UI.coefM = b.dataset.cfm; render(); }), 0);
  if (md !== 'land') return tabs + clubCoefHtml(md === 'c10' ? 10 : 5);
  return tabs + coefHtml0();
}
/* Vereinskoeffizient: Rangliste mit Saisonpunkten; 10 Jahre zusätzlich mit der geschätzten UEFA-Koeffizientenprämie für einen Champions-League-Teilnehmer */
function clubCoefHtml(n) {
  const my = myClub(); const L = clubCoefRank(n); const mi = my ? L.findIndex(x => x.id === my.id) : -1; const shown = L.slice(0, 60); if (mi >= 60) shown.push(L[mi]);
  const PR = {}; for (const k of ['UCL', 'UEL', 'UECL']) { const C = G.cups && G.cups[k]; if (!C || !C.teams) continue; const T = C.teams.filter(id => G.clubs[id]).sort((a, b) => clubCoef10(b) - clubCoef10(a) || ((G.clubs[b].str || 0) - (G.clubs[a].str || 0))); T.forEach((id, j) => PR[id] = `${CUPS[k].short} ${j + 1}. · ${money(Math.round((T.length - j) * VPILL[k] / 1e4) * 1e4)}`); }
  const pill = i => PR[L[i].id] || '–';
  return `<div class="card" style="padding:6px 8px"><table><tr><th>#</th><th class="l">Verein</th><th>${n} Jahre</th><th>Saison</th>${n === 10 ? '<th>Prämie* (diese Saison)</th>' : ''}</tr>${shown.map((x) => { const i = L.indexOf(x); const c = G.clubs[x.id]; const me = my && x.id === my.id; return `<tr ${me ? 'style="background:rgba(46,229,157,.1)"' : ''}><td>${i + 1}</td><td class="l"><span class="lk" data-lc="${x.id}">${esc(c.short && c.name.length > 22 ? c.short : c.name)}</span></td><td><b>${x.v.toFixed(1).replace('.', ',')}</b></td><td>${x.cur ? x.cur.toFixed(1).replace('.', ',') : '–'}</td>${n === 10 ? `<td class="tiny">${pill(i)}</td>` : ''}</tr>`; }).join('')}</table>
  <div class="tiny" style="padding:6px 2px">${n === 5 ? 'Der 5-Jahres-Koeffizient summiert die Europapokal-Punkte eines Vereins der letzten fünf Spielzeiten (Sieg 2, Unentschieden 1, Teilnahme- und Rundenboni). Mindestens zählt ein Fünftel des Landeskoeffizienten. Er bestimmt die Lostöpfe der Ligaphase – jedes Team trifft auf Gegner aus allen Töpfen.' : 'Der 10-Jahres-Koeffizient entscheidet über die Koeffizienten-Säule der UEFA-Prämien: Unter den 36 Teilnehmern eines Wettbewerbs bekommt der Erste 36 Anteile, der Letzte einen (Champions League je Anteil rund 1,37 Mio., Europa League 0,2 Mio., Conference League 0,085 Mio.). *Prämie: Rang und Betrag in dieser Saison für die aktuellen Teilnehmer.'}</div></div>`;
}
function coefHtml0() {
  const rk = coefRank(); const yrs = (G.coef.hist.EN || []).length;
  const flags = { EN: 'England', IT: 'Italien', ES: 'Spanien', DE: 'Deutschland', FR: 'Frankreich', PT: 'Portugal', NL: 'Niederlande', BE: 'Belgien', TR: 'Türkei', CZ: 'Tschechien', SC: 'Schottland', AT: 'Österreich', GR: 'Griechenland', NO: 'Norwegen', DK: 'Dänemark', CH: 'Schweiz', HR: 'Kroatien', RS: 'Serbien', PL: 'Polen', UA: 'Ukraine', SE: 'Schweden', HU: 'Ungarn', SK: 'Slowakei' };
  const cur = G.coef.cur;
  return `<div class="card" style="padding:6px 8px"><table><tr><th>#</th><th class="l">Land</th><th>5 Jahre</th><th>Saison</th><th>Ansehen</th></tr>${rk.map((n, i) => { const e = cur[n]; const now = e && e.ids.length ? (e.p / e.ids.length).toFixed(1).replace('.', ',') : '–'; return `<tr><td>${i + 1}</td><td class="l">${esc(flags[n] || n)}</td><td><b>${coefSum(n).toFixed(1).replace('.', ',')}</b></td><td>${now}</td><td>${G.lp[n] != null ? Math.round(G.lp[n]) : ''}</td></tr>`; }).join('')}</table>
    <div class="tiny" style="padding:6px 2px">Der Koeffizient summiert die Europapokal-Punkte der letzten ${yrs} Jahre (Sieg 2, Unentschieden 1, Bonus fürs Weiterkommen) geteilt durch die Zahl der Vereine eines Landes. Er entscheidet über die Startplätze: Platz 1–4 je vier Teams in der Champions League, Platz 5 drei, dazu je ein Extraplatz für die zwei besten Länder der Vorsaison.<br>„Ansehen“ bestimmt TV-Gelder, Gehaltsniveau und wie gern Spieler in einer Liga spielen. Es folgt dem Koeffizienten nur sehr langsam – ein Machtwechsel dauert Jahrzehnte.</div></div>`;
}
