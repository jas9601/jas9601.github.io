// Kabinenpredigt – Spieltag: Übersicht, Vorschau, Livespiel mit Ticker, 2D-Ansicht und Konferenz, Spielbericht
'use strict';

const SPEEDS = [['Echtzeit', 1], ['3×', 3], ['10×', 10], ['Langsam', 25], ['Normal', 45], ['Schnell', 100], ['Turbo', 300]];
const HL_T = { goal: 1, pen: 1, pensave: 1, penmiss: 1, post: 1, red: 1, gelbrot: 1 };
const isHL = e => HL_T[e.t] || (e.t === 'save' && e.xg > 0.12) || (e.t === 'miss' && e.xg > 0.15); /* nur Tore, echte Chancen und Platzverweise – ein Freistoßpfiff allein ist kein Highlight; wird der Freistoß gefährlich, zählt der Abschluss */
const CONF_LEVELS = [[1, 'Nur Tore'], [2, 'Tore, Platzverweise, Elfmeter'], [3, 'Dazu Großchancen und Aluminium'], [4, 'Alles inklusive Halbzeit- und Endstände']];
function CS() { const s = G.settings; if (s.confLevel == null) s.confLevel = 2; if (!s.confMode) s.confMode = 'einzeln'; if (!s.confL) s.confL = []; if (!s.speed) s.speed = 45; return s; }
function interestLeagues() { const my = myClub(); const l = new Set(CS().confL); if (G.nt && G.nt.coach) l.add('NAT'); if (my && my.league) l.add(my.league); if (my && typeof cupsOf === 'function') for (const k of cupsOf(my.id)) l.add(k); return l; }
function isMine(m) { const my = myClub(); return !!(my && (m[0] === my.id || m[1] === my.id)); }
const isMyNat = m => typeof isMineNat === 'function' && isMineNat(m);
const natFocus = m => G.nt.coach && m[0] === 'N_' + G.nt.coach.nat ? m[0] : m[1];
function hubWorthy() {
  if (UI.skipHub === G.day) return false;
  const ms = matchesOn(G.day).filter(x => x.m[2] == null); if (!ms.length) return false;
  const il = interestLeagues();
  return ms.some(x => isMine(x.m) || isMyNat(x.m) || il.has(x.lid));
}
const DAYN = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];

// ---------- Spieltags-Übersicht ----------
function viewHub() {
  const all = matchesOn(G.day); const il = interestLeagues();
  const ms = all.filter(x => il.has(x.lid) || isMine(x.m) || isMyNat(x.m) || UI.hubAll);
  const times = [...new Set(ms.map(x => x.t))].sort((a, b) => a - b);
  const openTimes = times.filter(t => ms.some(x => x.t === t && x.m[2] == null));
  $('#go').innerHTML = `<div class="in"><button class="btn" id="dayend">${openTimes.length ? 'Rest simulieren' : 'Spieltag abschließen'} ›</button></div>`;
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><div class="sp col"><h1>Spieltag</h1><span class="small muted">${fmtDate(G.day, true)}</span></div></div>
  <div class="seg"><button class="${!UI.hubAll ? 'on' : ''}" data-all="0">Meine Ligen</button><button class="${UI.hubAll ? 'on' : ''}" data-all="1">Alle Spiele</button></div>
  ${times.length ? times.map(t => {
    const list = ms.filter(x => x.t === t); const open = list.filter(x => x.m[2] == null); const mine = list.find(x => isMine(x.m) || isMyNat(x.m));
    const byL = {}; list.forEach(x => (byL[x.lid] = byL[x.lid] || []).push(x));
    return `<div class="card list"><div class="row" style="margin-bottom:6px"><b style="font-size:17px">${timeTxt(t)} Uhr</b><span class="sp"></span>${open.length >= 2 ? `<button class="btn sm acc" data-conf="${t}">📻 Konferenz</button>` : ''}</div>
    ${Object.entries(byL).map(([lid, xs]) => `<div class="tiny" style="margin:6px 0 2px">${esc(lgName(lid))}</div>${xs.map(x => { const H = club(x.m[0]), A = club(x.m[1]); const played = x.m[2] != null; const mk = played && erMk(x), hat = mk && G.mr && G.mr[mk]; return `<div class="it ${hat ? 'tap' : ''} ${isMine(x.m) || isMyNat(x.m) ? 'me' : ''}" ${hat ? `data-mr="${mk}"` : ''} style="padding:7px 2px">${badge(H, 'sm')}<span class="sp small">${esc(H.name)}</span><b style="min-width:40px;text-align:center">${played ? x.m[2] + ':' + x.m[3] : '–:–'}</b><span class="sp small" style="text-align:right">${esc(A.name)}</span>${badge(A, 'sm')}${played ? '<span style="width:34px"></span>' : `<button class="btn sm" style="padding:6px 10px" data-one="${x.lid}|${x.ri}|${x.m[0]}">▶</button>`}</div>`; }).join('')}`).join('')}
    ${mine && mine.m[2] == null ? `<button class="btn acc" style="margin-top:10px" data-mine="${mine.lid}|${mine.ri}|${mine.m[0]}">${isMyNat(mine.m) ? '🌍 Zum Länderspiel' : '⚽ Zu deinem Spiel'}</button>` : ''}</div>`;
  }).join('') : '<div class="empty">Heute keine Spiele in deinen Ligen</div>'}
  <div class="tiny" style="margin:4px 2px">Frühere Anstoßzeiten werden automatisch fertig simuliert, wenn du eine spätere live verfolgst. Welche Ligen hier erscheinen, stellst du unter „Mehr → Konferenz“ ein.</div>`;
  app.querySelectorAll('[data-all]').forEach(b => b.onclick = () => { UI.hubAll = b.dataset.all === '1'; render(); });
  app.querySelectorAll('[data-conf]').forEach(b => b.onclick = () => { const t = +b.dataset.conf; const items = ms.filter(x => x.t === t && x.m[2] == null); if (items.some(x => isMine(x.m))) return go(() => { UI.view = viewPrematch; }); const nx = items.find(x => isMyNat(x.m)); startLive(items, nx ? natFocus(nx.m) : null); });
  app.querySelectorAll('[data-one]').forEach(b => b.onclick = () => { const [lid, ri_, h] = b.dataset.one.split('|'); const x = ms.find(q => q.lid === lid && q.ri === +ri_ && q.m[0] === h); if (isMine(x.m)) return go(() => { UI.view = viewPrematch; }); startLive([x], isMyNat(x.m) ? natFocus(x.m) : x.m[0]); });
  app.querySelectorAll('[data-mine]').forEach(b => b.onclick = () => { const [lid, ri_, h] = b.dataset.mine.split('|'); const x = ms.find(q => q.lid === lid && q.ri === +ri_ && q.m[0] === h); if (x && isMyNat(x.m)) { const t = x.t; const items = ms.filter(q => q.t === t && q.m[2] == null && !isMine(q.m)); return startLive(items.length ? items : [x], natFocus(x.m)); } go(() => { UI.view = viewPrematch; }); });
  app.querySelectorAll('[data-mr]').forEach(b => b.onclick = () => miniSheet(b.dataset.mr)); $('#dayend').onclick = () => { UI.skipHub = G.day; UI.view = null; advance('dayfinish'); };
}

// ---------- Vorschau auf das eigene Spiel ----------
function viewPrematch() {
  const my = myClub(); const nm = nextMatchOf(my.id, G.day); if (!nm || nm.d !== G.day) { UI.view = viewHub; return render(); }
  const H = club(nm.m[0]), A = club(nm.m[1]); const opp = H === my ? A : H; ensureTactic(opp);
  const lu = canCoach() ? curLineup() : buildLineup(my);
  const tc = ensureTactic(my);
  const miss = my.players.map(id => G.players[id]).filter(p => p.injD > 0 || p.sus > 0);
  const repl = canCoach() ? (myTactic().xi || []).filter(id => { const p = G.players[id]; return p && !avail(p); }).length : 0;
  $('#go').innerHTML = `<div class="in"><button class="btn" id="quick">⏩ Nur Ergebnis</button><button class="btn acc" id="kick">▶ Live</button></div>`;
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1>Spieltag</h1></div>
  <div class="card" style="text-align:center"><div class="tiny">${esc(lgName(nm.lid))} · ${esc(rLabel(nm.lid, nm.r))} · ${DAYN[wday(G.day)]} ${timeTxt(nm.t)} Uhr</div>
  <div class="row" style="justify-content:center;margin-top:12px;gap:18px"><div class="col" style="align-items:center;width:40%">${badge(H, 'lg')}<b class="small" style="margin-top:6px">${esc(H.name)}</b><span class="tiny">${placeOf(H.id) ? ord(placeOf(H.id)) + ' Platz' : ''}</span></div><b style="font-size:22px">vs.</b><div class="col" style="align-items:center;width:40%">${badge(A, 'lg')}<b class="small" style="margin-top:6px">${esc(A.name)}</b><span class="tiny">${placeOf(A.id) ? ord(placeOf(A.id)) + ' Platz' : ''}</span></div></div></div>
  ${(() => { const x = matchesOn(G.day).find(q => isMine(q.m)); const w = typeof wxOf === 'function' ? wxOf(x) : null; return w ? `<div class="card small" style="text-align:center">${WX_N[w.k]} · ${w.tmp} °C${nm.t >= 1110 ? ' · 💡 Flutlicht' : ''}</div>` : ''; })()}
  ${canCoach() ? `<h2>Kabinenansprache</h2><div class="card"><div class="chips">${Object.entries(PRE_TALK).map(([k, n]) => `<button class="chip ${G.preTalk && G.preTalk.d === G.day && G.preTalk.k === k ? 'on' : ''}" data-pt="${k}">${n}</button>`).join('')}</div><div class="tiny" style="margin-top:6px">Wirkt je nach Gegner und Charakter deiner Spieler – Druck bringt Ehrgeizige auf Touren, Nervöse eher aus dem Konzept.</div></div>` : ''}
  ${typeof rivOf === 'function' && rivOf(H, A) >= 3 ? `<div class="card small" style="text-align:center;border-color:#e57373">🔥 ${rivOf(H, A) >= 8 ? 'Rivalitätsduell' : 'Die Rivalität wächst'}${typeof isDerbyGeo === 'function' && isDerbyGeo(H, A) ? ' · Derby' : ''}</div>` : ''}
  <h2>Gegner</h2><div class="card small">Trainer ${esc(opp.coach.fn + ' ' + opp.coach.ln)} lässt meist <b>${esc((STYLES[opp.coach.style] || {}).n || '')}</b> spielen, zuletzt im ${esc(opp.tc.f)}.</div>
  <h2>Deine Startelf · ${esc(tc.f)}</h2><div class="card list">${lu.xi.map(x => `<div class="it"><span class="pos ${posCls(x.pos)}">${x.pos}</span><div class="sp col"><span class="small"><b>${esc(pname(x.p))}</b></span><span class="tiny">${esc(PROLES[x.role].n)} · ${DUTY_NAME[x.duty]}</span></div>${x.p.fit < 75 ? `<span class="pill amb">${Math.round(x.p.fit)}%</span>` : ''}${ovrBox(Math.round(roleOvr(x.p, x.pos, x.role)))}</div>`).join('')}</div>
  ${repl ? `<div class="card small" style="border-color:var(--amb)">⚠️ ${repl} aufgestellte Spieler fallen aus, der beste Ersatz springt ein.</div>` : ''}
  ${typeof pkPreOpen === 'function' && pkPreOpen() ? `<button class="btn acc" id="pkpre" style="margin-bottom:10px">🎙️ Pressekonferenz vor dem Spiel</button>` : ''}
  ${canCoach() ? `<button class="btn" id="totak" style="margin-bottom:10px">📋 Taktik und Aufstellung ändern</button>` : `<div class="tiny" style="margin:0 2px 10px">Aufgestellt von Trainer ${esc(my.coach.fn + ' ' + my.coach.ln)}.</div>`}
  ${miss.length ? `<h2>Es fehlen</h2><div class="card list">${miss.map(p => `<div class="it"><span class="pos ${posCls(p.pos)}">${p.pos}</span><span class="sp">${esc(pname(p))}</span><span class="pill ${p.injD > 0 ? 'red' : 'amb'}">${p.injD > 0 ? '🚑 ' + esc(p.injT) : '🟥 gesperrt'}</span></div>`).join('')}</div>` : ''}`;
  app.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { G.preTalk = { d: G.day, k: b.dataset.pt }; const y = window.scrollY; render(); window.scrollTo(0, y); });
  if ($('#totak')) $('#totak').onclick = () => go(() => { UI.view = null; UI.tab = 'taktik'; });
  if ($('#pkpre')) $('#pkpre').onclick = () => openPK('pre');
  $('#kick').onclick = () => { if (typeof pkPreSkipIfOpen === 'function') pkPreSkipIfOpen(); const il = interestLeagues(); const items = matchesOn(G.day).filter(x => x.t === nm.t && x.m[2] == null && (il.has(x.lid) || isMine(x.m))); startLive(items, my.id); };
  $('#quick').onclick = () => { if (typeof pkPreSkipIfOpen === 'function') pkPreSkipIfOpen(); playUnplayed(G.day, null, nm.t - 1); const x = matchesOn(G.day).find(q => isMine(q.m)); const M = createMatch(x.m[0], x.m[1], {}); runToEnd(M); const out = { matches: [] }; recordResult(x.lid, x.ri, x.m, finishMatch(M), out); playUnplayed(G.day, out, nm.t); storeConf2(out, x.lid); save(); pushHist(); UI.view = viewMatch; render(); window.scrollTo(0, 0); };
}
function storeConf2(out, lid) {
  const nm = id => { const p = G.players[id]; return p ? pname(p) : '?'; };
  G.lastConf = out.matches.filter(m => m.lid === lid && m.ev).map(m => ({ h: m.h, a: m.a, hg: m.hg, ag: m.ag, g: (m.ev || []).filter(e => e.t === 'goal').map(e => `${e.m}' ${nm(e.p)}`), r: (m.ev || []).filter(e => e.t === 'red').map(e => `🟥 ${nm(e.p)}`) }));
}

// ---------- Livespiel ----------
function startLive(items, focusId) {
  const t = Math.min(...items.map(x => x.m[5]));
  playUnplayed(G.day, null, t - 1);
  items = items.filter(x => x.m[2] == null);
  if (!items.length) { toast('Diese Spiele sind schon gelaufen'); return render(); }
  const Ms = items.map(x => { const M = createMatch(x.m[0], x.m[1], { live: true, lid: x.lid, ri: x.ri, neutral: !!x.m[7] }); M.fx = x; return M; });
  let focus = Ms.findIndex(M => M.h === focusId || M.a === focusId); if (focus < 0) focus = 0;
  UI.live = { Ms, focus, half: 1, clock: 0, speed: CS().speed, mode: CS().hl ? 'hl' : 'full', hlSpeed: CS().hlSpeed || 3, playing: true, tab: Ms[focus] && isMine([Ms[focus].h, Ms[focus].a]) ? 'ticker' : (Ms.length > 1 ? 'conf' : 'ticker'), seen: Ms.map(() => 0), feed: [], lines: Ms.map(M => typeof txPre === 'function' ? txPre(M).reverse() : []), banners: [], unread: 0, ht: false, done: false, sel: null, pos: {} };
  { const L0 = UI.live, M0 = Ms[focus], v0 = CS().view0 || 'ticker'; if (M0 && !isMine([M0.h, M0.a]) && focusId != null && (M0.h === focusId || M0.a === focusId)) L0.tab = 'ticker'; vollSicht(L0); if (M0 && L0.tab !== 'conf') { if (v0 === '2d' && M0.sim) L0.tab = '2d'; else if (v0 === '3d' && M0.sim) setTimeout(() => { if (UI.live === L0) go3D(); }, 60); } } /* Startansicht aus den Einstellungen; 3D direkt, damit man das Einlaufen sieht */
  pushHist(); UI.view = viewLive; render(); window.scrollTo(0, 0);
  clearInterval(UI.liveTimer); UI.liveTimer = setInterval(liveTick, 100);
}
function myLiveSide(M) { const my = myClub(); const nt = G.nt && G.nt.coach ? 'N_' + G.nt.coach.nat : null; if (nt && (M.h === nt || M.a === nt)) return M.h === nt ? 0 : 1; return my ? (M.h === my.id ? 0 : M.a === my.id ? 1 : -1) : -1; }
const liveCoach = M => { const nt = G.nt && G.nt.coach ? 'N_' + G.nt.coach.nat : null; return (nt && (M.h === nt || M.a === nt)) || canCoach(); };
function visible(L, e) { return e.h < L.half || (e.h === L.half && e.c <= L.clock); }
function liveTick() {
  const L = UI.live; if (!L || UI.view !== viewLive) { clearInterval(UI.liveTimer); if (document.getElementById('kinoF')) closeKino(); return; }
  if (!L.playing) return;
  if (L.rp) return; // Wiederholung läuft
  L.tickT = performance.now(); vollSicht(L);
  if (L.mode === 'hl') {
    // Nur Highlights: zwischen den Szenen vorspulen, Szenen im gewählten Tempo zeigen
    const F = L.Ms[L.focus]; stepTo(F, L.half, L.clock + 150);
    const hl = F.ev.find(e => e.h === L.half && e.c > L.clock - (e.t === 'goal' ? 15 : 7) && isHL(e));
    L.ff = false; /* kein Zeitraffer-Rest aus dem normalen Modus */
    if (hl && L.clock >= hl.c - 16) { L.clock += L.hlSpeed * 0.1; L.inScene = true; }
    else { L.inScene = false; const lim = hl ? hl.c - 16 : L.clock + 60; L.clock = Math.min(L.clock + 60, Math.max(L.clock + 0.1, lim)); }
  } else { const ff = !document.getElementById('kinoF') && L.tab !== 'conf' && [L.Ms[L.focus]].every(M => M && M.phase === 'live' && M.half === L.half && Math.abs(M.clock - L.clock) < 1.5 && (M.S && M.S.b.st === 'dead' && M.S.dead - L.clock > 1.6 && deadIdle(M) && !M.pso)); L.ff = ff; L.clock += L.speed * 0.1 * (ff ? 3.5 : 1); } /* Zeitraffer, solange der Ball ruht – das Spiel selbst bleibt gleich, nur das Warten wird kürzer */
  for (const M of L.Ms) if (M.etGap && L.half === 2 && L.clock > M.etGap[0] && L.clock < M.etGap[1]) L.clock = M.etGap[1]; // Pause vor der Verlängerung überspringen
  for (const M of L.Ms) stepTo(M, L.half, L.clock + (M === L.Ms[L.focus] && window.KINO_AHEAD ? window.KINO_AHEAD : 1)); /* die Kino-Übertragung braucht ein paar Sekunden Vorlauf, damit Schüsse und Pässe den Ball im richtigen Moment treffen */
  // Halbzeit / Abpfiff, wenn alle Spiele so weit sind
  const allStopped = L.Ms.every(M => M.phase !== 'live' || M.half > L.half);
  /* Die Rechnung läuft der Anzeige voraus: Liegt vor dem Pausenpfiff noch eine Szene oder ein Tor, darf die Uhr nicht zum Ende springen */
  const offen = L.Ms[L.focus].ev.some(e => e.h === L.half && e.c > L.clock - (e.t === 'goal' ? 15 : 7) && isHL(e));
  if (allStopped && !offen && !L.Ms.some(M => M.pso && L.half === 2 && M.pso.end + 8 > L.clock && L.clock > M.pso.t0 - 120)) { L.clock = Math.max(L.clock, ...L.Ms.map(M => M.pso && L.clock < M.pso.t0 - 120 ? Math.min(M.clock, M.pso.t0 - 60) : M.clock)); } // das Elfmeterschießen läuft Schuss für Schuss
  collect(L);
  if (typeof kfTick === 'function') kfTick(L);
  rpCheck(L);
  if (allStopped && L.Ms.every(M => M.ev.every(e => visible(L, e)))) {
    L.playing = false;
    if (L.half === 1) { L.ht = true; } else { L.done = true; }
    renderLive(true); return;
  }
  { const kf = document.getElementById('kinoF'); if (!kf || kf.style.display === 'none') renderLive(false); } /* hinter der Kino-Übertragung nichts zeichnen, das spart Rechenzeit */
}
// Wiederholungen: Tore, Großchancen, strittige Szenen – einzeln in den Einstellungen abschaltbar
function rpCheck(L) {
  { const kf = document.getElementById('kinoF'); if (kf && kf.style.display !== 'none') return; } /* die Kino-Übertragung macht ihre eigenen Wiederholungen */
  const M = L.Ms[L.focus]; if (!M || !M.sim || !M.sf || L.mode !== 'full' || (L.tab !== '2d' && L.tab !== '3d') || L.lab) return; const S = G.settings;
  L.rpSeen = L.rpSeen || {}; let k = L.rpSeen[L.focus] || 0;
  const tv3 = L.tab === '3d'; /* im 3D erst Jubel, Fans und Bank zeigen, dann die Zeitlupe – wie im Fernsehen */
  while (k < M.ev.length && (M.ev[k].h < L.half || (M.ev[k].h === L.half && M.ev[k].c <= L.clock - 3))) { const e = M.ev[k]; if (tv3 && e.t === 'goal' && e.h === L.half && L.clock - e.c < 21) break; k++;
    if (e.h !== L.half || L.clock - e.c > (tv3 && e.t === 'goal' ? 40 : 12)) continue;
    const big = (e.t === 'save' || e.t === 'miss' || e.t === 'post') && (e.xg || 0) >= 0.25;
    const want = (e.t === 'goal' && S.rpGoal !== false) || (big && S.rpChance !== false) || ((e.t === 'pen' || e.t === 'red' || e.t === 'gelbrot') && S.rpDisp !== false);
    if (want && !(M.hoch && (!M.sf[0] || M.sf[0].h > e.h || (M.sf[0].h === e.h && M.sf[0].c > e.c - 7)))) { L.rp = { h: e.h, from: e.c - 7, to: e.c + 1.2, t0: performance.now(), sp: 0.55, lab: e.t === 'goal' ? 'Tor' : big ? 'Großchance' : 'Strittige Szene' }; break; } }
  L.rpSeen[L.focus] = k;
}
function collect(L) {
  const lvl = CS().confLevel;
  L.Ms.forEach((M, i) => {
    let k = L.seen[i];
    while (k < M.ev.length && visible(L, M.ev[k])) {
      const e = M.ev[k++];
      const lns = [].concat((typeof txLine === 'function' ? txLine(M, e, L) : tickerLine(M, e)) || []); lns.forEach(l => L.lines[i].unshift(l)); const ln = lns[0];
      const cat = ckCat(e); if (cat && ln) { L.ck = L.ck || []; L.ck.unshift({ i, cat, min: ln.min, ic: ln.ic, txt: (ln.hd && e.t !== 'goal' ? ln.hd + ': ' : '') + ln.txt, big: ln.big || e.t === 'goal', sc: liveScoreTxt(M, L) }); if (L.ck.length > 400) L.ck.length = 400; }
      if (i !== L.focus) { const c = confLine(M, e, lvl); if (c) { L.feed.unshift(c); if (CS().confMode === 'einzeln' || c.goal) L.banners.push({ c, until: Date.now() + 3800 }); else L.unread++; } }
      else if (e.t === 'goal') L.flash = { until: Date.now() + 2500, side: e.side };
      if (e.t === 'inj' && L.playing && i === L.focus && myLiveSide(M) === e.side && canCoach()) { L.playing = false; toast('Verletzung! Wechsle über „Wechsel & Taktik“ aus.'); L.tab = 'team'; }
    }
    L.seen[i] = k;
    if (typeof txExtra === 'function') txExtra(M, L).forEach(l => L.lines[i].unshift(l));
  });
}
function liveScoreTxt(M, L) { return M.ev.filter(e => (e.t === 'goal' || e.t === 'nogoal') && visible(L, e)).reduce((s, e) => { s[e.side] += e.t === 'goal' ? 1 : -1; return s; }, [0, 0]); }
// Platzverweise am Spielstand: für jeden fehlenden Spieler ein rotes Kärtchen
function liveRot(M, L) { const r = [0, 0]; for (const e of M.ev) if ((e.t === 'red' || e.t === 'gelbrot') && e.side != null && !e.dis && visible(L, e)) r[e.side]++; return r; } /* dis: vom Videoschiedsrichter zurückgenommen */
const rotHtml = (n, k) => n ? `<span title="${n === 1 ? 'Ein Platzverweis' : n + ' Platzverweise'}" style="display:inline-flex;gap:2px;vertical-align:middle">${'<i style="display:inline-block;width:W;height:H;background:#e5262b;border-radius:1.5px;box-shadow:0 0 0 1px rgba(0,0,0,.35)"></i>'.replace('W', k ? '5px' : '8px').replace('H', k ? '8px' : '12px').repeat(Math.min(n, 5))}</span>` : '';
function viewLive() {
  const L = UI.live; if (!L) { UI.view = viewHub; return render(); }
  $('#nav').innerHTML = '';
  clearInterval(UI.liveTimer); UI.liveTimer = setInterval(liveTick, 100);
  renderLive(true);
}
// Spieluhr wie im Fernsehen: 67:42, in der Nachspielzeit 90:00 +2:13
function clockTxt(half, c) {
  const mmss = t => { t = Math.max(0, Math.floor(t)); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
  if (half === 2 && c >= 2 * HALF + 700) { if (c < ET0) return '90:00'; const e = c - ET0 + 2 * HALF; const lim2 = c < ET0 + 900 + 200 ? 2 * HALF + 900 : 2 * HALF + 1800; return e < lim2 ? mmss(e) : `${mmss(lim2)} +${mmss(e - lim2).replace(/^0/, '')}`; }
  const lim = half === 1 ? HALF : 2 * HALF;
  return c < lim ? mmss(c) : `${mmss(lim)} +${mmss(c - lim).replace(/^0/, '')}`;
}
function renderLive(full) {
  const L = UI.live; const M = L.Ms[L.focus]; const sc = liveScoreTxt(M, L);
  const H = club(M.h), A = club(M.a);
  const minute = L.half === 1 && L.clock < 1 ? "0'" : minuteTxt(L.half, Math.min(L.clock, M.clock + 0.1));
  let st = L.ht ? 'Halbzeit' : L.done ? 'Abpfiff' : clockTxt(L.half, L.half === 1 && L.clock < 1 ? 0 : Math.min(L.clock, M.clock + 0.1));
  { const stA = L.half === 1 ? M.st1 : L.half === 2 ? M.st2 : null; if (!L.ht && !L.done && stA != null && L.half <= 2 && L.clock >= HALF * L.half - 15) st += ` (+${Math.max(1, Math.round(stA / 60))})`; } /* angezeigte Nachspielzeit */
  if (full || !$('#lhead')) {
    const tabs = [['ticker', 'Ticker'], ['2d', '2D'], ...(M.sim ? [['3d', '📺 3D']] : []), ['conf', 'Konferenz'], ['ck', 'Konferenzticker'], ['stats', 'Statistik'], ['tab', 'Tabelle']];
    const coach = myLiveSide(M) >= 0 && liveCoach(M); 
    $('#go').innerHTML = '';
    app.innerHTML = `<div class="lhead" id="lhead"><div class="row"><button class="btn sm" id="lback">‹</button>${!L.lab && !L.done && typeof lsSave === 'function' ? `<button class="btn sm" id="lsave" title="Spielstand speichern">💾</button>` : ''}<span class="tiny sp" style="text-align:center">${L.lab ? '🧪 ' + esc(LAB[L.lab].n) : esc(lgName(M.fx.lid)) + ' · ' + timeTxt(M.fx.m[5]) + ' Uhr'}</span>${L.lab ? '<button class="btn sm" id="labre">🔁 Szene neu</button>' : '<span style="width:40px"></span>'}</div>
    <div class="row" style="justify-content:center;gap:10px;margin-top:6px">${badge(H)}<b class="small sp" style="text-align:right">${esc(H.name)} <span id="lrh"></span></b><div class="col" style="align-items:center"><span class="score" id="lsc" style="font-size:32px">${sc[0]}:${sc[1]}</span><span id="lmin" style="font-variant-numeric:tabular-nums;font-weight:700;color:var(--acc);font-size:13px">${st}</span></div><b class="small sp"><span id="lra"></span> ${esc(A.name)}</b>${badge(A)}</div>
    <div class="seg" style="margin:8px 0 0"><button class="${L.mode === 'full' ? 'on' : ''}" data-mo="full">Ganzes Spiel</button><button class="${L.mode === 'hl' ? 'on' : ''}" data-mo="hl">Nur Highlights${L.mode === 'hl' && !L.inScene && L.playing ? ' ⏩' : ''}</button></div>
    <div class="row" style="margin-top:8px;gap:6px">${L.done ? `<button class="btn acc" id="lfin">Ergebnisse übernehmen ›</button>` : L.ht ? `<button class="btn acc" id="l2h">▶ 2. Halbzeit</button>` : `<button class="btn sm" id="lplay" style="min-width:46px">${L.playing ? '⏸' : '▶'}</button><div class="chips" style="margin:0;padding:0;flex:1">${(L.mode === 'hl' ? SPEEDS.slice(0, 4) : SPEEDS).map(([n, v]) => `<button class="chip ${(L.mode === 'hl' ? L.hlSpeed : L.speed) === v ? 'on' : ''}" data-sp="${v}">${n}</button>`).join('')}</div><button class="btn sm" id="lend">⏭</button>`}</div>
    <div class="chips" style="margin:8px 0 0">${tabs.map(([k, n]) => `<button class="chip ${L.tab === k ? 'on' : ''}" data-lt="${k}">${n}${k === 'conf' && L.unread ? ` (${L.unread})` : ''}</button>`).join('')}</div></div>
    <div id="lban"></div><div id="lbody"></div>
    ${myLiveSide(M) >= 0 && !['ticker', 'ck', 'conf'].includes(L.tab) ? `<button class="btn ${L.tab === 'team' ? 'acc' : ''}" id="lteam" style="width:100%;margin:10px 0 4px">${L.tab === 'team' ? '‹ Zurück zum Spiel' : coach ? '🔁 Wechsel & Taktik' : '📋 Trainerbank: Aufstellung & Wechsel'}${L.ht && coach && L.tab !== 'team' ? ' (Halbzeit)' : ''}</button>` : ''}`;
    $('#lback').onclick = () => { L.playing = false; if (L.lab) { clearInterval(UI.liveTimer); labRestore(L); UI.live = null; UI.view = viewLab; return render(); } goBack(); };
    if ($('#lsave')) $('#lsave').onclick = () => { L.playing = false; const ok = lsSave(true); toast(ok ? 'Gespeichert 💾 Du kannst die App schließen – es geht hier weiter.' : 'Speichern hat nicht geklappt'); renderLive(true); };
    if ($('#labre')) $('#labre').onclick = () => labRestart();
    if ($('#lteam')) $('#lteam').onclick = () => { L.tab = L.tab === 'team' ? '2d' : 'team'; renderLive(true); };
    if ($('#lplay')) $('#lplay').onclick = () => { L.playing = !L.playing; renderLive(true); };
    if ($('#lend')) $('#lend').onclick = () => toEnd();
    if ($('#l2h')) $('#l2h').onclick = () => { if (needTalk(M) && !L.talked) { toast('Erst die Halbzeitansprache halten'); return; } L.Ms.forEach(m => { if (m.phase === 'ht') secondHalf(m); }); L.half = 2; L.clock = HALF; L.ht = false; L.playing = true; L.talked = false; renderLive(true); if (L.kinoHT) { L.kinoHT = 0; L.tab = '3d'; renderLive(true); openKino(); } }; /* nach der Kabinenansprache geht die Übertragung von selbst weiter */
    if ($('#lfin')) $('#lfin').onclick = finishLive;
    app.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { if (L.mode === 'hl') { L.hlSpeed = +b.dataset.sp; CS().hlSpeed = L.hlSpeed; } else { L.speed = +b.dataset.sp; CS().speed = L.speed; } renderLive(true); });
    app.querySelectorAll('[data-mo]').forEach(b => b.onclick = () => { L.mode = b.dataset.mo; CS().hl = L.mode === 'hl'; if (L.mode === 'hl' && L.tab === 'conf') L.tab = '2d'; renderLive(true); });
    app.querySelectorAll('[data-lt]').forEach(b => b.onclick = () => { if (b.dataset.lt === '3d') return go3D(); L.tab = b.dataset.lt; if (L.tab === 'conf') L.unread = 0; vollSicht(L); renderLive(true); });
    renderLiveBody(true);
  } else {
    $('#lmin').textContent = st; $('#lsc').textContent = `${sc[0]}:${sc[1]}`;
    if (L.mode === 'hl' && L.lastScene !== L.inScene) { L.lastScene = L.inScene; const b = app.querySelector('[data-mo="hl"]'); if (b) b.textContent = 'Nur Highlights' + (!L.inScene && L.playing ? ' ⏩' : ''); }
    renderLiveBody(false);
  }
  { const r = liveRot(M, L), k = r.join(), h = $('#lrh'), a = $('#lra'); if (h && a && h.dataset.k !== k) { h.dataset.k = k; h.innerHTML = rotHtml(r[0]); a.innerHTML = rotHtml(r[1]); } }
  // Konferenz-Einblendungen
  const now = Date.now(); L.banners = L.banners.filter(b => b.until > now);
  const bn = $('#lban');
  if (bn) { const b = L.banners[0]; const fl = !b && L.flash && L.flash.until > now; const key = b ? 'b' + b.until : fl ? 'f' + L.flash.until : ''; if (bn.dataset.k !== key) { bn.dataset.k = key; bn.innerHTML = b ? `<div class="banner ${b.c.goal ? 'goal' : ''}"><span class="tiny">${b.c.min}</span> ${esc(b.c.txt)}</div>` : fl ? `<div class="banner goal big">⚽ TOR für ${esc(club(L.flash.side === 0 ? M.h : M.a).name)}!</div>` : ''; } }
}
function needTalk(M) { return myLiveSide(M) >= 0 && canCoach(); }
function renderLiveBody(full) {
  const L = UI.live; const M = L.Ms[L.focus]; const body = $('#lbody'); if (!body) return;
  if (!body._tb) { body._tb = 1; body.addEventListener('click', ev => { const t = ev.target.closest('[data-lteam]'); if (t) { L.tab = 'team'; renderLive(true); } }); }
  if (L.ht && needTalk(M) && !L.talked) {
    body.innerHTML = `<h2>Halbzeitansprache</h2><div class="card"><div class="small" style="margin-bottom:10px">Stand ${liveScoreTxt(M, L).join(':')}. Was sagst du deiner Mannschaft in der Kabine?</div>${Object.entries(TALKS).map(([k, n]) => `<button class="btn" style="margin-bottom:8px" data-talk="${k}">${n}</button>`).join('')}</div><div class="tiny">Auswechseln kannst du auch in der Pause, unter „Team“.</div>`;
    body.querySelectorAll('[data-talk]').forEach(b => b.onclick = () => { const r = halftimeTalk(M, myLiveSide(M), b.dataset.talk); L.talked = true; L.talkRes = r; renderLive(true); });
    return;
  }
  if (L.tab === 'ticker') {
    const lines = L.lines[L.focus];
    const talk = L.talkRes ? `<div class="card small">🗣️ ${talkText(L.talkRes)}</div>` : '';
    const tbtn = myLiveSide(M) >= 0 ? `<button class="btn" data-lteam="1" style="width:100%;margin-bottom:8px">${liveCoach(M) ? '🔁 Wechsel & Taktik' : '📋 Trainerbank: Aufstellung & Wechsel'}</button>` : '';
    body.innerHTML = tbtn + talk + `<div class="card" style="padding:4px 12px">${lines.length ? lines.map(l => `<div class="tk ${l.big ? 'big' : ''} ${l.t === 'goal' ? 'goal' : ''} ${l.t === 'pre' ? 'pre' : ''}"><span class="m">${l.min}</span><span class="ic">${l.ic}</span><span class="sp">${l.hd ? `<b class="tkh">${esc(l.hd)}</b>${l.sub ? `<span class="tks">${esc(l.sub)}</span>` : ''}` : ''}${esc(l.txt)}</span></div>`).join('') : '<div class="empty">Gleich geht\'s los …</div>'}</div>`;
  } else if (L.tab === '2d') {
    if (full || !$('#cv')) { body.innerHTML = `<div class="card" style="padding:8px"><canvas id="cv" style="width:100%;display:block;border-radius:12px"></canvas><div id="momb" style="height:34px;margin-top:6px"></div><div class="row tiny" style="margin-top:6px;flex-wrap:wrap;row-gap:6px"><span>${badge(club(M.h), 'sm')}</span><span class="sp" style="min-width:60%">${esc(club(M.h).name)} spielt nach oben</span><button class="chip ${L.names ? 'on' : ''}" id="nmt" style="padding:5px 10px">Namen</button><button class="chip" id="camt" style="padding:5px 10px">🎥 ${({ tot: 'Totale', tv: 'TV', nah: 'Nah', regie: 'Regie' })[G.settings.cam || 'tot']}</button><button class="chip" id="figt" style="padding:5px 10px">${G.settings.fig2 === 'punkt' ? '⚪ Punkte' : '🏃 Figuren'}</button>${G.settings.dev ? `<button class="chip ${L.ana ? 'on' : ''}" id="anat" style="padding:5px 10px">🧠 Denkblasen</button><button class="chip ${L.lanes ? 'on' : ''}" id="lant" style="padding:5px 10px">▦ Räume</button>` : ''}</div></div><div class="card" style="padding:4px 12px">${L.lines[L.focus].slice(0, 4).map(l => `<div class="tk ${l.big ? 'big' : ''}"><span class="m">${l.min}</span><span class="ic">${l.ic}</span><span class="sp">${esc(l.txt)}</span></div>`).join('')}</div>`; start2D(); const nb = $('#nmt'); if (nb) nb.onclick = () => { L.names = !L.names; nb.classList.toggle('on', L.names); }; const cb = $('#camt'); if (cb) cb.onclick = () => { const o = ['tot', 'tv', 'nah', 'regie']; G.settings.cam = o[(o.indexOf(G.settings.cam || 'tot') + 1) % 4]; save(); cb.textContent = '🎥 ' + ({ tot: 'Totale', tv: 'TV', nah: 'Nah', regie: 'Regie' })[G.settings.cam]; }; const fb = $('#figt'); if (fb) fb.onclick = () => { G.settings.fig2 = G.settings.fig2 === 'punkt' ? 'fig' : 'punkt'; save(); fb.textContent = G.settings.fig2 === 'punkt' ? '⚪ Punkte' : '🏃 Figuren'; }; const cvx = $('#cv'); if (cvx) cvx.addEventListener('click', () => { if (L.rp) { L.rp = null; L.tickT = performance.now(); } }); const ab = $('#anat'); if (ab) ab.onclick = () => { L.ana = !L.ana; for (const m of L.Ms) m.ana = L.ana; ab.classList.toggle('on', L.ana); }; const lb = $('#lant'); if (lb) lb.onclick = () => { L.lanes = !L.lanes; lb.classList.toggle('on', L.lanes); }; }
  } else if (L.tab === '3d') {
    if (full || !$('#go3d')) { body.innerHTML = `<div class="card" style="text-align:center;padding:22px 14px"><div style="font-size:34px">📺</div><b>3D-Übertragung läuft im Vollbild</b><div class="tiny" style="margin:6px 0 12px">Handy quer halten. Tippen aufs Bild blendet das Menü ein und aus.</div><button class="btn acc" id="go3d">3D öffnen</button></div>`; $('#go3d').onclick = () => go3D(); }
    if (!window.KP3D_R && !L._3dTry) { L._3dTry = 1; open3DMod(); }
  } else if (L.tab === 'conf') {
    const rk = (L.kf ? L.kf.seg.length : 0) + '|' + L.Ms.map(m => liveScoreTxt(m, L).join(':') + liveRot(m, L)).join(','); if (!full && L._kfr === rk) return; L._kfr = rk;
    const sh = c => esc(((c && c.short) || '???').slice(0, 4).toUpperCase());
    const lum = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); if (!m) return 0; const n = parseInt(m[1], 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
    const chip = c => { const bg = (c && c.c1) || '#333'; return `<span style="display:inline-block;min-width:34px;padding:1px 3px;border-radius:5px;font-size:11px;font-weight:800;text-align:center;background:${bg};color:${lum(bg) > 0.6 ? '#111' : '#fff'};border-bottom:2px solid ${(c && c.c2) || bg}">${sh(c)}</span>`; };
    L._ksc = L._ksc || {}; const now = Date.now();
    body.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:6px;margin-bottom:10px">${L.Ms.map((m, i) => { const s = liveScoreTxt(m, L); const k = s.join(':'); const pv = L._ksc[i]; if (!pv || pv.k !== k) L._ksc[i] = { k, t: pv ? now : 0 }; const hot = L._ksc[i].t && now - L._ksc[i].t < 20000; const mine = isMine([m.h, m.a]);
      return `<button class="tap" data-fo="${i}" style="display:flex;align-items:center;justify-content:space-between;gap:4px;padding:6px 6px;border-radius:10px;border:1px solid ${i === L.focus ? 'var(--acc)' : hot ? 'var(--amb)' : 'var(--line)'};background:${hot ? 'rgba(255,193,7,.12)' : mine ? 'rgba(46,230,160,.08)' : 'var(--bg2)'};color:inherit">${chip(club(m.h))}${rotHtml(liveRot(m, L)[0], 1)}<b style="font-size:15px;font-variant-numeric:tabular-nums">${s[0]}:${s[1]}</b>${rotHtml(liveRot(m, L)[1], 1)}${chip(club(m.a))}</button>`; }).join('')}</div>
    ${L.Ms.length > 1 && typeof kfHtml === 'function' ? `<h2>Radio-Konferenz</h2><div class="card" style="padding:4px 12px">${kfHtml(L)}</div>` : `<h2>Meldungen von den anderen Plätzen</h2><div class="card" style="padding:4px 12px">${L.feed.length ? L.feed.slice(0, 60).map(c => `<div class="tk ${c.goal ? 'goal' : ''}"><span class="m">${c.min}</span><span class="sp">${esc(c.txt)}</span></div>`).join('') : '<div class="empty">Noch ruhig auf den anderen Plätzen</div>'}</div>`}`;
    body.querySelectorAll('[data-fo]').forEach(b => b.onclick = () => vsZeig(L, +b.dataset.fo));
  } else if (L.tab === 'ck') {
    const on = CS().ckf || (G.settings.ckf = Object.keys(CK_CAT));
    const l = (L.ck || []).filter(x => on.includes(x.cat)).slice(0, 120);
    body.innerHTML = `<div class="chips" style="flex-wrap:wrap">${Object.entries(CK_CAT).map(([k, n]) => `<button class="chip ${on.includes(k) ? 'on' : ''}" data-ckf="${k}">${n}</button>`).join('')}</div>
    <div class="card" style="padding:4px 12px">${l.length ? l.map(x => { const m = L.Ms[x.i]; return `<button class="tk tap ${x.big ? 'big' : ''} ${x.cat === 'tore' ? 'goal' : ''}" data-cki="${x.i}" style="width:100%;text-align:left;display:flex"><span class="m">${x.min}</span><span class="ic">${x.ic}</span><span class="sp"><span class="tiny"><b>${esc(club(m.h).short)} ${x.sc[0]}:${x.sc[1]} ${esc(club(m.a).short)}</b>${x.i === L.focus ? ' · dein Spiel' : ''}</span><br>${esc(x.txt)}</span></button>`; }).join('') : '<div class="empty">Noch nichts los – oder alle Filter aus</div>'}</div>`;
    body.querySelectorAll('[data-ckf]').forEach(b => b.onclick = () => { const k = b.dataset.ckf; const a = G.settings.ckf; const j = a.indexOf(k); if (j >= 0) a.splice(j, 1); else a.push(k); renderLive(true); });
    body.querySelectorAll('[data-cki]').forEach(b => b.onclick = () => vsZeig(L, +b.dataset.cki));
  } else if (L.tab === 'stats') {
    const st = M.st; const tot = st.poss[0] + st.poss[1] || 1;
    const rows = [['Ballbesitz', Math.round(st.poss[0] / tot * 100) + '%', Math.round(st.poss[1] / tot * 100) + '%'], ['Torschüsse', st.sh[0], st.sh[1]], ['Aufs Tor', st.sot[0], st.sot[1]], ['Expected Goals', st.xg[0].toFixed(2).replace('.', ','), st.xg[1].toFixed(2).replace('.', ',')], ['Ecken', st.ec[0], st.ec[1]], ['Fouls', st.fo[0], st.fo[1]], ['Abseits', st.off[0], st.off[1]], ['Passquote', Math.round(st.po[0] / Math.max(1, st.pa[0]) * 100) + '%', Math.round(st.po[1] / Math.max(1, st.pa[1]) * 100) + '%']].concat(st.fl ? [['Flanken (angekommen)', st.fl[0] + ' (' + st.flo[0] + ')', st.fl[1] + ' (' + st.flo[1] + ')']] : []);
    const side = Math.max(0, myLiveSide(M));
    const T = M.T[side];
    body.innerHTML = `<div class="card"><table>${rows.map(r => `<tr><td class="l" style="width:30%"><b>${r[1]}</b></td><td style="text-align:center" class="muted">${r[0]}</td><td><b>${r[2]}</b></td></tr>`).join('')}</table><div class="tiny" style="margin-top:6px">Stand nach Ablauf der Rechnung, kann dem Ticker kurz voraus sein.</div></div>
    <h2>Live-Bewertungen ${esc(club(T.side === 0 ? M.h : M.a).name)}</h2><div class="card list">${T.pl.filter(m => m.on || m.to != null).map(m => [m, liveNote(m)]).sort((a, b) => b[1] - a[1]).map(([m, n]) => `<div class="it"><span class="pos ${posCls(m.pos)}">${m.pos}</span><span class="sp small">${esc(pname(m.p))}${m.red ? ' 🟥' : m.yel ? ' 🟨' : ''}${m.on ? '' : ' <span class="tiny">(raus)</span>'}</span><span class="tiny">${m.s.g ? '⚽'.repeat(m.s.g) : ''}${m.s.a ? ' 🅰️' : ''}${m.yel ? ' 🟨' : ''}</span><b style="color:${n >= 8 ? 'var(--acc)' : n >= 6 ? 'var(--tx)' : 'var(--red)'}">${n.toFixed(1).replace('.', ',')}</b></div>`).join('')}</div>`;
  } else if (L.tab === 'tab') {
    const lid = M.fx.lid; const tb = liveTable(lid, L); const my = myClub();
    body.innerHTML = `<div class="card" style="padding:6px 8px"><div class="tiny" style="margin:4px">Live-Tabelle · Stand jetzt</div><table><tr><th>#</th><th class="l">Verein</th><th>Sp</th><th>Diff</th><th>Pkt</th></tr>${tb.map((t, i) => `<tr class="${my && t.id === my.id ? 'me' : ''}"><td>${i + 1}${t.mv ? `<span style="color:${t.mv > 0 ? 'var(--acc)' : 'var(--red)'}">${t.mv > 0 ? '▲' : '▼'}</span>` : ''}</td><td class="l"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px;display:inline-block;vertical-align:middle">${t.live ? '🔴 ' : ''}${esc(club(t.id).name)}</span></td><td>${t.sp}</td><td>${t.tf - t.tg > 0 ? '+' : ''}${t.tf - t.tg}</td><td><b>${t.pk}</b></td></tr>`).join('')}</table></div>`;
  } else if (L.tab === 'team') {
    renderTeamTab(body, M, L);
  }
}
function talkText(r) { const a = r.avg; return a > 0.35 ? 'Die Mannschaft kommt hochmotiviert aus der Kabine.' : a > 0.1 ? 'Deine Worte kommen an, die Jungs wirken fokussiert.' : a > -0.1 ? 'Die Ansprache verpufft ein wenig.' : 'Das ging nach hinten los, einige Spieler wirken verunsichert.'; }
function liveNote(m) { const mn = ((m.to == null ? (UI.live ? UI.live.clock : 0) : m.to) - m.from) / 60; const share = Math.min(1, Math.max(0.2, mn / 70)); let n = 5.85 + m.sc * 0.72; n = 6.4 + (n - 6.4) * (0.55 + 0.45 * share); return clamp(Math.round(n * 10) / 10, 1, 10); }
function liveTable(lid, L) {
  const before = table(lid); const rank0 = {}; before.forEach((t, i) => rank0[t.id] = i);
  const T = {}; before.forEach(t => T[t.id] = Object.assign({}, t));
  for (const M of L.Ms) { if (M.fx.lid !== lid) continue; const s = liveScoreTxt(M, L); const x = T[M.h], y = T[M.a]; if (!x || !y) continue; x.sp++; y.sp++; x.tf += s[0]; x.tg += s[1]; y.tf += s[1]; y.tg += s[0]; x.live = y.live = true; if (s[0] > s[1]) x.pk += 3; else if (s[0] < s[1]) y.pk += 3; else { x.pk++; y.pk++; } }
  const out = Object.values(T).sort((a, b) => b.pk - a.pk || (b.tf - b.tg) - (a.tf - a.tg) || b.tf - a.tf);
  out.forEach((t, i) => t.mv = t.live ? rank0[t.id] - i : 0);
  return out;
}
function renderTeamTab(body, M, L) {
  const side = myLiveSide(M); const T = M.T[side];
  if (!liveCoach(M)) { // Sportdirektor oder Vorstand: nur zuschauen, was der Trainer macht
    const notes = M.ev.filter(e => e.side === side && (e.t === 'note' || e.t === 'sub' || e.t === 'form') && visible(L, e)).slice(-8).reverse();
    body.innerHTML = `<div class="card small">Du sitzt auf der Tribüne – <b>${esc(T.c.coach ? T.c.coach.fn + ' ' + T.c.coach.ln : 'dein Trainer')}</b> coacht. Formation: <b>${esc(T.form || T.tc.f)}</b> · Wechsel ${T.subs}/5${T.shout ? ` · Zuruf: ${SHOUTS[T.shout.k].n}` : ''}</div>
    <h2>Auf dem Platz</h2><div class="card list">${T.pl.filter(m => m.on).map(m => `<div class="it"><span class="pos ${posCls(m.pos)}">${m.pos}</span><span class="sp small">${esc(pname(m.p))}${m.yel ? ' 🟨' : ''}${m.subOut ? ' 🔁' : ''}</span><span class="tiny">Note ${liveNote(m).toFixed(1).replace('.', ',')}</span></div>`).join('')}</div>
    <h2>Entscheidungen des Trainers</h2><div class="card list">${notes.length ? notes.map(e => { const ln = tickerLine(M, e); return ln ? `<div class="it small"><span class="tiny" style="width:34px">${ln.min}</span><span class="sp">${ln.ic} ${esc(ln.txt)}</span></div>` : ''; }).join('') : '<div class="empty">Noch keine Wechsel oder Umstellungen</div>'}</div>`;
    return;
  }
  const win = T.winMins ? T.winMins.length : 0;
  const can = T.subs < 5 && (win < 3 || L.ht);
  const sel = L.sel;
  const ons = T.pl.filter(m => m.on);
  body.innerHTML = `<div class="card small">Wechsel: ${T.subs}/5 · Wechselfenster: ${win}/3 <span class="tiny">(Halbzeit zählt nicht)</span></div>
  <h2>Auf dem Platz ${sel ? '· wähle den Einwechselspieler' : '· tippe zum Auswechseln'}</h2><div class="card list">${ons.map(m => `<button class="it tap ${sel === m.id ? 'me' : ''}" style="width:100%;text-align:left" data-out="${m.id}"><span class="pos ${posCls(m.pos)}">${m.pos}</span><div class="sp col"><span class="small"><b>${esc(pname(m.p))}</b>${m.yel ? ' 🟨' : ''}${m.inj ? ' 🚑' : ''}${m.subOut ? ' 🔁 wird ausgewechselt' : ''}${m.yel ? ' 🟨' : ''}</span><span class="tiny">${esc(PROLES[m.role].n)} · Note ${liveNote(m).toFixed(1).replace('.', ',')}</span></div><div style="width:46px"><div class="bar"><i style="width:${m.fit}%;background:${barCol(m.fit)}"></i></div></div></button>`).join('')}</div>
  <h2>Bank</h2><div class="card list">${T.bench.map(id => G.players[id]).filter(Boolean).map(p => `<button class="it tap" style="width:100%;text-align:left" data-in="${p.id}" ${sel && can ? '' : 'disabled'}><span class="pos ${posCls(p.pos)}">${p.pos}</span><span class="sp small">${esc(pname(p))}</span>${ovrBox(ovr(p))}</button>`).join('') || '<div class="empty">Bank leer</div>'}</div>
  <h2>Formation</h2><div class="chips" style="flex-wrap:wrap">${Object.keys(FORMATIONS).map(f => `<button class="chip ${(T.form || T.tc.f) === f ? 'on' : ''}" data-fm="${f}">${f}</button>`).join('')}</div>
  <h2>Ausrichtung</h2><div class="card"><div class="grid2">${[['mauern', '🧱 Mauern'], ['ausgewogen', '⚖️ Ausgewogen'], ['offensiv', '🔥 Offensiv'], ['brechstange', '🚀 Alles nach vorne']].map(([k, n]) => `<button class="btn" data-ment="${k}">${n}</button>`).join('')}</div>
  </div>
  <h2>Zurufe von der Seitenlinie</h2><div class="chips" style="flex-wrap:wrap">${Object.entries(SHOUTS).map(([k, v]) => `<button class="chip ${T.shout && T.shout.k === k ? 'on' : ''}" data-sh="${k}">${v.n}</button>`).join('')}</div>
  <div class="tiny" style="margin:2px 4px 8px">${T.shout ? `Aktiv: ${SHOUTS[T.shout.k].n} – wirkt noch etwa ${Math.max(1, Math.round((T.shout.until - M.clock) / 60))} Minuten (Umsetzung ${Math.round(T.shout.eff * 100)} %).` : 'Ein Zuruf wirkt etwa fünf Minuten. Wie gut er umgesetzt wird, hängt von der Spielintelligenz deiner Spieler und deiner Autorität ab.'}</div>
  ${insHtml({ ins: T.ins }, true)}`;
  body.querySelectorAll('[data-out]').forEach(b => b.onclick = () => { if (!can) { toast(T.subs >= 5 ? 'Alle Wechsel verbraucht' : 'Keine Wechselfenster mehr'); return; } L.sel = L.sel === +b.dataset.out ? null : +b.dataset.out; renderLive(true); });
  body.querySelectorAll('[data-in]').forEach(b => b.onclick = () => {
    const out = T.pl.find(m => m.id === L.sel && m.on); if (!out) return;
    if (!L.ht) { T.winMins = T.winMins || []; const mm = minuteOf(L.half, L.clock); if (!T.winMins.includes(mm)) T.winMins.push(mm); }
    const keepClock = M.clock; M.clock = Math.max(Math.min(M.clock, L.clock), 0); subIn(M, T, out, +b.dataset.in, out.inj ? 'inj' : ''); M.clock = keepClock; L.sel = null; toast(out.subOut ? 'Der Spieler wartet an der Seitenlinie – Wechsel bei der nächsten Unterbrechung' : 'Wechsel durchgeführt'); renderLive(true);
  });
  const PRE = { mauern: { press: 25, line: 25, tempo: 40, width: 40 }, ausgewogen: Object.assign({}, myTactic().ins), offensiv: { press: 70, line: 65, tempo: 70, width: 65 }, brechstange: { press: 88, line: 82, tempo: 85, width: 72, pass: 70 } };
  body.querySelectorAll('[data-fm]').forEach(b => b.onclick = () => { liveFormation(M, T, b.dataset.fm); toast('Umgestellt auf ' + b.dataset.fm); renderLive(true); });
  body.querySelectorAll('[data-ment]').forEach(b => b.onclick = () => { Object.assign(T.ins, PRE[b.dataset.ment]); toast('Ausrichtung geändert'); renderLive(true); });
  body.querySelectorAll('[data-sh]').forEach(b => b.onclick = () => { if (T.shout && T.shout.k === b.dataset.sh) shoutEnd(T); else applyShout(M, T, b.dataset.sh); renderLive(true); });
  body.querySelectorAll('[data-i]').forEach(r => { r.oninput = () => { const v = $('#v_' + r.dataset.i); if (v) v.textContent = r.value; }; r.onchange = () => { T.ins[r.dataset.i] = +r.value; }; });
  body.querySelectorAll('[data-sg]').forEach(b => b.onclick = () => { T.ins[b.dataset.sg] = b.dataset.sg === 'rest' ? +b.dataset.v : b.dataset.v; renderLive(true); });
  body.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { Object.assign(T.ins, INS_PRESETS[b.dataset.pre].v); toast('Vorlage übernommen'); renderLive(true); });
}
function toEnd() {
  const L = UI.live; L.playing = false;
  for (const M of L.Ms) { if (M.hoch) simRunter(M, 1); M.live = false; stepTo(M, 1, 99999); }
  for (const M of L.Ms) { if (needTalk(M) && !L.talked) halftimeTalk(M, myLiveSide(M), 'ruhig'); if (M.phase === 'ht') secondHalf(M); stepTo(M, 2, 99999); }
  L.half = 2; L.clock = 99999; L.ht = false; collect(L); L.done = true; renderLive(true);
}
function finishLive() {
  const L = UI.live; clearInterval(UI.liveTimer);
  if (L.lab) { labRestore(L); UI.live = null; UI.view = viewLab; render(); return; }
  const out = { matches: [] }; let mineLid = null;
  for (const M of L.Ms) { if (M.phase !== 'ft') { runToEnd(M); } const res = finishMatch(M); if (M.fx.m[2] == null) recordResult(M.fx.lid, M.fx.ri, M.fx.m, res, out); if (isMine(M.fx.m)) mineLid = M.fx.lid; }
  if (mineLid) storeConf2(out, mineLid);
  if (typeof lsClear === 'function') lsClear();
  UI.live = null; save();
  if (mineLid) { UI.view = viewMatch; } else { UI.view = viewHub; }
  render(); window.scrollTo(0, 0);
}

// ---------- 2D-Ansicht ----------
// Spielfeld 68 × 105 m. Bewegungen werden in Metern gerechnet, damit Tempo und Beschleunigung echten Werten entsprechen:
// Traben 2–4 m/s, Laufen 5–6 m/s, Sprint bis gut 8 m/s, Beschleunigung etwa 4 m/s².
const MX = 0.68, MY = 1.05;
// 3D-Übertragung: wird erst beim ersten Antippen geladen (Vollbild + Querformat brauchen den Tipp des Nutzers)
function go3D() {
  const L = UI.live; if (!L) return; L.tab = '3d'; L._3dTry = 1;
  try { const el = document.documentElement; if (el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen({ navigationUI: 'hide' }).then(() => { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } }).catch(() => { }); } catch (e) { }
  renderLive(true); open3DMod();
}
function useKino() { const st = (typeof G !== 'undefined' && G.settings && G.settings.kino3d) || 'auto'; return st !== 'off'; } /* die TV-Übertragung überall (am Handy in der Stufe „Handy“); die alte leichte 3D-Ansicht nur noch auf Wunsch */
function openKino() {
  const L = UI.live; if (!L || document.getElementById('kinoF')) return; if (L.spd2d == null) { L.spd2d = L.speed; L.speed = 1; } window.KINO_AHEAD = 12;
  if (L.half === 1 && L.clock < 240 && L.mode !== 'hl' && !L.lab && !L.tvLu && !L.done) { L.playing = false; L.kinoWait = 1; } /* erst laden, dann die Aufstellungen, dann der Anpfiff */
  const s = document.querySelector('script[src*="live.js"]'); const q = s && s.src.includes('?') ? s.src.slice(s.src.indexOf('?') + 1) : '';
  const f = document.createElement('iframe'); f.id = 'kinoF'; const kq = window.KINO_Q || (typeof G !== 'undefined' && G.settings && G.settings.kinoQ) || ''; const ks = (typeof G !== 'undefined' && G.settings && G.settings.kinoS) || ''; f.src = 'kino.html?live=1&' + (kq ? 'q=' + kq + '&' : '') + (ks ? 'stadion=' + ks + '&' : '') + q; f.allow = 'fullscreen'; f.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;border:0;z-index:9999;background:#000'; document.body.appendChild(f);
  if (/Android|iPhone|Mobile/i.test(navigator.userAgent)) { try { const r = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); Promise.resolve(r).then(() => { try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } }).catch(() => { }); } catch (e) { } } /* Handy: Vollbild und quer, wie beim Fernsehen */
}
function kinoStadion(v) { if (typeof G !== 'undefined' && G.settings) { G.settings.kinoS = v; save(); } const f = document.getElementById('kinoF'); if (!f) return; const L = UI.live, sp = L.spd2d; f.remove(); if (L) L.spd2d = sp; openKino(); } /* Stadion und Fans ein- oder ausblenden: ohne läuft es auf dem Handy deutlich flüssiger */
function kinoQuality(q) { if (typeof G !== 'undefined' && G.settings) { G.settings.kinoQ = q; save(); } const f = document.getElementById('kinoF'); if (!f) return; const L = UI.live, sp = L.spd2d; f.remove(); if (L) L.spd2d = sp; openKino(); } /* Bildqualität der Übertragung: mittel / hoch / ultra */
function kinoHide() { const f = document.getElementById('kinoF'), L = UI.live; if (!f || !L) return; f.style.display = 'none'; L.kinoHid = 1; L.tab = '2d'; renderLive(true); let b = document.getElementById('kinoBack'); if (!b) { b = document.createElement('button'); b.id = 'kinoBack'; b.className = 'btn acc'; b.textContent = '📺 Zur Übertragung'; b.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:9998;box-shadow:0 6px 20px rgba(0,0,0,.45)'; b.onclick = kinoShow; document.body.appendChild(b); } b.style.display = ''; } /* Trainer-Eingriff: Übertragung ausblenden, 2D mit allen Knöpfen */
function kinoShow() { const f = document.getElementById('kinoF'), L = UI.live; const b = document.getElementById('kinoBack'); if (b) b.style.display = 'none'; if (!f || !L) return; if (L.mode !== 'hl' && L.speed > 3) L.speed = 1; L.tab = '3d'; L.kinoHid = 0; f.style.display = ''; renderLive(true); }
function closeKino() { const f = document.getElementById('kinoF'); if (f) f.remove(); { const b = document.getElementById('kinoBack'); if (b) b.remove(); } if (UI.live) { UI.live.kinoHid = 0; UI.live.kinoRep = 0; if (UI.live.kinoWait) { UI.live.kinoWait = 0; UI.live.playing = true; } } window.KINO_AHEAD = 1; const L = UI.live; if (L) { L.kinoHT = f && L.ht && !L.done ? 1 : 0; if (L.spd2d != null) { L.speed = L.spd2d; L.spd2d = null; } L.tab = '2d'; L._3dTry = 0; if (UI.view === viewLive) renderLive(true); } try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) { } try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { } }
function open3DMod() {
  if (useKino()) { openKino(); return; }
  if (window.KP3D) { window.KP3D.open3D(); return; }
  const s = document.querySelector('script[src*="live.js"]'); const q = s && s.src.includes('?') ? s.src.slice(s.src.indexOf('?')) : '';
  import('./l3d.js' + q).then(m => { if (UI.live && UI.live.tab === '3d') m.open3D(); }).catch(() => { toast('3D konnte nicht geladen werden'); if (UI.live) { UI.live.tab = '2d'; renderLive(true); } });
}
function shirtNo(T, m) { if (T.c && T.c.nos && m.p && T.c.nos[m.p.id]) return T.c.nos[m.p.id]; if (m.p && m.p.no && !(T.c && T.c.nt)) return m.p.no; const i = T.pl.indexOf(m); const base = [1, 2, 4, 5, 3, 6, 8, 7, 10, 11, 9]; return i >= 0 && i < 11 ? base[i] : 12 + i; }
function start2D() {
  const cv = $('#cv'); if (!cv) return;
  const L = UI.live; const dpr = window.devicePixelRatio || 1;
  const w = cv.clientWidth || 340, h = Math.round(w * 1.42); cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px';
  const g2 = cv.getContext('2d'); g2.scale(dpr, dpr);
  L.mv = L.mv || {}; L.lastDraw = null;
  const P = (x, y) => [x / 100 * (w - 16) + 8, (1 - y / 100) * (h - 16) + 8];
  // Hintergrund einmal vorzeichnen
  const bg = document.createElement('canvas'); bg.width = w * dpr; bg.height = h * dpr; const b2 = bg.getContext('2d'); b2.scale(dpr, dpr);
  d2Feld(b2, w, h, P, 11);

  // Ziel-Positionen beider Teams im Bezugssystem der Heimmannschaft
  const targetsFor = (M, side, bx, by, carM) => {
    const At = M.T[side], Dt = M.T[1 - side];
    const abx = side === 0 ? bx : 100 - bx, aby = side === 0 ? by : 100 - by;
    const ctx = teamCtx(At, Dt, abx, aby, carM, false);
    const out = new Map();
    for (const [m, p] of ctx.A) out.set(m, side === 0 ? p : [100 - p[0], 100 - p[1]]);
    for (const [m, p] of ctx.D) out.set(m, side === 1 ? p : [100 - p[0], 100 - p[1]]);
    return out;
  };
  // Momentum: wer drückt gerade? (Balken je Minute, Heim nach oben, Gast nach unten)
  const drawMom = (M, mn) => { const el = $('#momb'); if (!el || !M.momH) return; const K = M.kit || { h: club(M.h).c1, a: club(M.a).c2 }; const n = Math.max(90, mn); const W = 100 / n;
    let bars = ''; for (let i = 0; i < Math.min(mn, M.momH.length); i++) { const v = clamp((M.momH[i] || 0) / 2.5, -1, 1); if (Math.abs(v) < 0.03) continue; const hgt = Math.abs(v) * 15; bars += `<rect x="${(i * W).toFixed(2)}" y="${v > 0 ? 16 - hgt : 18}" width="${(W * 0.8).toFixed(2)}" height="${hgt.toFixed(1)}" fill="${v > 0 ? K.h : K.a}" opacity=".85"/>`; }
    el.innerHTML = `<svg viewBox="0 0 100 34" preserveAspectRatio="none" style="width:100%;height:34px;display:block"><rect x="0" y="16" width="100" height="2" fill="rgba(255,255,255,.12)"/><line x1="${45 * W}" y1="0" x2="${45 * W}" y2="34" stroke="rgba(255,255,255,.18)" stroke-width=".3"/>${bars}</svg>`; };
  // Räume: die fünf Korridore und wie wertvoll jeder Raum gerade für die Mannschaft am Ball ist (frei + gefährlich)
  const drawLanes = (M, f0) => {
    let side = -1; if (f0.car) for (let s = 0; s < 2; s++) if (M.T[s].pl.some(m => m.id === f0.car)) side = s;
    if (side < 0) side = L.lpSide != null ? L.lpSide : -1; else L.lpSide = side;
    if (side >= 0) { const opp = []; const n0 = f0.n[0]; for (let j = 0; j < f0.n[1 - side]; j++) { const o = 2 * (side === 0 ? n0 + j : j); if (!isNaN(f0.p[o])) opp.push([f0.p[o], f0.p[o + 1]]); }
      for (let li = 0; li < 5; li++) for (let r = 0; r < 10; r++) { const u = LANES[li], u2 = LANES[li + 1], v = r * 10.5, v2 = v + 10.5; const cu = (u + u2) / 2, cv = (v + v2) / 2;
        const X = side === 0 ? cu : 68 - cu, Y = side === 0 ? cv : 105 - cv; let fd = 99; for (const [ox, oy] of opp) fd = Math.min(fd, Math.hypot(ox - X, oy - Y));
        const val = zVm(cu, cv) * Math.min(1, fd / 7); const al = clamp(Math.log(Math.max(val, 1e-4) / 0.006) / Math.log(45), 0, 1) * 0.45; if (al < 0.03) continue;
        const x1 = side === 0 ? u : 68 - u2, y1 = side === 0 ? v : 105 - v2; const [a, b] = P(x1 / 68 * 100, (y1 + 10.5) / 105 * 100), [c, d] = P((x1 + (u2 - u)) / 68 * 100, y1 / 105 * 100);
        g2.fillStyle = `rgba(255,235,90,${al.toFixed(3)})`; g2.fillRect(a, b, c - a, d - b); } }
    g2.strokeStyle = 'rgba(255,255,255,.22)'; g2.setLineDash([3, 6]); g2.lineWidth = 1; for (const u of [11, 24, 44, 57]) { const [a, b] = P(u / 68 * 100, 0), [, d] = P(u / 68 * 100, 100); g2.beginPath(); g2.moveTo(a, b); g2.lineTo(a, d); g2.stroke(); } g2.setLineDash([]);
  };
  // Durchgehende Simulation: echte Positionen aus den Aufzeichnungen, zwischen zwei Schritten weich überblendet
  const drawSim = (M, now) => {
    const F = M.sf; if (!F || !F.length) return; let i1 = F.length - 1;
    while (i1 > 0 && (F[i1].h > L.half || (F[i1].h === L.half && F[i1].c > now))) i1--;
    const f0 = F[i1], f1 = F[Math.min(F.length - 1, i1 + 1)];
    const k = f1 !== f0 && f1.h === f0.h ? clamp((now - f0.c) / Math.max(0.01, f1.c - f0.c), 0, 1) : 0;
    const ip = (a, b) => a + (b - a) * k; const nb = (f, j) => j >= 0 && j < F.length && F[j].h === f0.h && F[j].n[0] === f0.n[0] && F[j].n[1] === f0.n[1] ? F[j] : f; const fv = nb(f0, i1 - 1), fn = nb(f1, i1 + 2), dt0 = f1.c - f0.c; const glatt = dt0 > 0 && dt0 < 0.45 && f1.h === f0.h && f1.n[0] === f0.n[0] && f1.n[1] === f0.n[1]; const ik = o => glatt && fv.p[o] === fv.p[o] && fn.p[o] === fn.p[o] ? d2Kub(fv.p[o], f0.p[o], f1.p[o], fn.p[o], k) : null; const fig = G.settings.fig2 !== 'punkt';
    const bJ = f0.b && f1.b && (f0.call || f1.call) && Math.hypot(f1.b[0] - f0.b[0], f1.b[1] - f0.b[1]) > 4; const ipb = (a, b) => bJ ? (k < 0.5 ? a : b) : ip(a, b); /* Unterbrechung: der Ball wechselt (Ersatzball) – nicht über den Platz rutschen lassen */
    { // Kamera: Totale, TV (mitziehen), Nah, Regie (wechselt je nach Szene)
      const bx0 = ipb(f0.b[0], f1.b[0]) / 68 * 100, by0 = ipb(f0.b[1], f1.b[1]) / 105 * 100; const mode = L.rp ? 'nah' : (G.settings.cam || 'tot');
      let z = { tot: 1, tv: 1.55, nah: 2.2 }[mode] || 1; if (mode === 'regie') { const dz = Math.min(by0, 100 - by0); z = f0.call ? 1.9 : dz < 30 ? 1.7 : dz < 42 ? 1.4 : 1.15; }
      const [px0, py0] = P(bx0, by0); const C = L.cam || (L.cam = { x: px0, y: py0, z }); const a = L.rp ? 0.2 : 0.07; C.x += (px0 - C.x) * a; C.y += (py0 - C.y) * a; C.z += (z - C.z) * 0.05;
      const hw = w / 2 / C.z, hh = h / 2 / C.z; const cx = clamp(C.x, hw, w - hw), cy = clamp(C.y, hh, h - hh);
      g2.save(); if (C.z > 1.01) { g2.fillStyle = '#1d6b3a'; g2.fillRect(0, 0, w, h); g2.translate(w / 2, h / 2); g2.scale(C.z, C.z); g2.translate(-cx, -cy); } }
    g2.drawImage(bg, 0, 0, w, h);
    if (L.lanes) drawLanes(M, f0);
    { const mn = minuteOf(f0.h, f0.c); if (L.momK !== M.h + M.a + ':' + mn) { L.momK = M.h + M.a + ':' + mn; drawMom(M, mn); } }
    const K = M.kit || { h: club(M.h).c1, a: club(M.a).c2, gh: '#f6c453', ga: '#b58cff', ref: '#111111' }; const colA = K.h, colB = K.a, zw = (c, k) => c && c.c1 !== k ? c.c1 : c ? c.c2 : '#fff', H2 = zw(club(M.h), K.h), A2 = zw(club(M.a), K.a);
    const bx = ipb(f0.b[0], f1.b[0]) / 68 * 100, by = ipb(f0.b[1], f1.b[1]) / 105 * 100, bz = ipb(f0.b[2], f1.b[2]);
    if (f0.t) { const [a1, b1] = P(f0.b[0] / 68 * 100, f0.b[1] / 105 * 100), [c1, d1] = P(f0.t[0] / 68 * 100, f0.t[1] / 105 * 100); g2.strokeStyle = 'rgba(255,255,255,.16)'; g2.setLineDash([4, 5]); g2.beginPath(); g2.moveTo(a1, b1); g2.lineTo(c1, d1); g2.stroke(); g2.setLineDash([]); }
    const list = [];
    for (let s = 0; s < 2; s++) { const T = M.T[s]; T.pl.forEach((m, j) => { if (j >= f0.n[s] || j >= f1.n[s]) return; const o0 = 2 * (s ? f0.n[0] + j : j), o1 = 2 * (s ? f1.n[0] + j : j); const x0 = f0.p[o0], y0 = f0.p[o0 + 1], x1 = f1.p[o1], y1 = f1.p[o1 + 1]; if (x0 !== x0 || x1 !== x1) return; const cx = o0 === o1 ? ik(o0) : null, cy = o0 === o1 ? ik(o0 + 1) : null; list.push([m, s, (cx == null ? ip(x0, x1) : cx) / 68 * 100, (cy == null ? ip(y0, y1) : cy) / 105 * 100, f0.car === m.id, s ? f0.n[0] + j : j]); }); }
    list.sort((a, b) => b[3] - a[3]);
    if (L.ana && f0.a) for (const [m, s, x, y, isCar, idx] of list) { // Denkblasen: Ziel des Spielers als Linie
      const a = f0.a[idx]; if (!a || isCar) continue; const [px, py] = P(clamp(x, 0.5, 99.5), clamp(y, 0.5, 99.5)); const [qx, qy] = P(clamp(a[1] / 68 * 100, 0, 100), clamp(a[2] / 105 * 100, 0, 100));
      if (Math.hypot(qx - px, qy - py) > 6) { g2.strokeStyle = s === 0 ? 'rgba(255,255,255,.45)' : 'rgba(255,220,120,.5)'; g2.lineWidth = 1; g2.beginPath(); g2.moveTo(px, py); g2.lineTo(qx, qy); g2.stroke(); g2.beginPath(); g2.arc(qx, qy, 1.8, 0, 7); g2.fillStyle = g2.strokeStyle; g2.fill(); }
    }
    for (const [m, s, x, y, isCar, idx] of list) {
      const T = M.T[s]; const [px, py] = P(clamp(x, 0.5, 99.5), clamp(y, 0.5, 99.5));
      if (fig) { const tw = m.pos === 'TW', c1 = tw ? (s === 0 ? K.gh : K.ga) : (s === 0 ? colA : colB), cl = s === 0 ? H2 : A2; let c2 = tw ? '#15171c' : cl; if (c2 === c1) c2 = lum(c1) > 0.6 ? '#222831' : '#f2f2f2'; d2Figur(g2, px, py, d2Zustand(L, m.id, x * 0.68, y * 1.05, now, bx * 0.68, by * 1.05, isCar), c1, c2, d2Aus(m.p), isCar, lum(c1) > 0.6); } else {
      g2.beginPath(); g2.arc(px + 1, py + 2, 8, 0, 7); g2.fillStyle = 'rgba(0,0,0,.25)'; g2.fill();
      g2.beginPath(); g2.arc(px, py, 8, 0, 7); g2.fillStyle = m.pos === 'TW' ? (s === 0 ? K.gh : K.ga) : (s === 0 ? colA : colB); g2.fill();
      g2.lineWidth = isCar ? 2.5 : 1.3; g2.strokeStyle = isCar ? '#ffffff' : 'rgba(0,0,0,.45)'; g2.stroke();
      const fc = lum(m.pos === 'TW' ? (s === 0 ? K.gh : K.ga) : (s === 0 ? colA : colB)) > 0.6 ? '#111' : '#fff';
      g2.fillStyle = fc; g2.font = '700 9px system-ui'; g2.textAlign = 'center'; g2.fillText(String(shirtNo(T, m)), px, py + 3.2); }
      if (L.names || isCar) { g2.fillStyle = 'rgba(255,255,255,.95)'; g2.font = (isCar ? '700 10px' : '9px') + ' system-ui'; g2.fillText(m.p.ln, px, py - 11); }
      if (L.ana && f0.a && f0.a[idx] && f0.a[idx][3] != null && f0.a[idx][3] < 65) { const fit = f0.a[idx][3]; const [px, py] = P(clamp(x, 0.5, 99.5), clamp(y, 0.5, 99.5)); g2.fillStyle = 'rgba(0,0,0,.5)'; g2.fillRect(px - 7, py - 13, 14, 2.5); g2.fillStyle = fit < 40 ? '#ff5a5a' : '#ffc34d'; g2.fillRect(px - 7, py - 13, 14 * fit / 100, 2.5); }
      if (L.ana && f0.a && f0.a[idx] && f0.a[idx][0] && !isCar) { const t = f0.a[idx][0]; g2.font = '600 7.5px system-ui'; const tw = g2.measureText(t).width + 5; g2.fillStyle = s === 0 ? 'rgba(0,0,0,.62)' : 'rgba(60,30,0,.7)'; g2.fillRect(px - tw / 2, py + 9.5, tw, 9.5); g2.fillStyle = s === 0 ? '#fff' : '#ffd88a'; g2.fillText(t, px, py + 16.6); }
    }
    if (fig) for (const [m, s, x, y] of list) { const [px, py] = P(clamp(x, 0.5, 99.5), clamp(y, 0.5, 99.5)); d2Nr(g2, px, py, String(shirtNo(M.T[s], m))); }
    if (f0.r && f1.r) { // Schiedsrichter und Linienrichter
      const rr = [0, 1, 2, 3].map(i => ip(f0.r[i], f1.r[i])); const [rx, ry] = P(clamp(rr[0] / 68 * 100, 1, 99), clamp(rr[1] / 105 * 100, 1, 99));
      const dot = (x, y, r) => { g2.beginPath(); g2.arc(x, y, r, 0, 7); g2.fillStyle = K.ref; g2.fill(); g2.lineWidth = 1.2; g2.strokeStyle = lum(K.ref) > 0.6 ? 'rgba(0,0,0,.6)' : 'rgba(255,255,255,.75)'; g2.stroke(); };
      if (fig) d2Figur(g2, rx, ry, d2Zustand(L, 'ref', rr[0], rr[1], now, bx * 0.68, by * 1.05, 0), K.ref, lum(K.ref) > 0.6 ? '#222' : '#ddd', { haut: '#e5b48f', haar: '#4a2f1a' }, 0, lum(K.ref) > 0.6); else { dot(rx, ry, 5.5); g2.fillStyle = lum(K.ref) > 0.6 ? '#111' : '#fff'; g2.font = '700 7px system-ui'; g2.textAlign = 'center'; g2.fillText('S', rx, ry + 2.5); }
      { const ce = M.ev.find(e => (e.t === 'yel' || e.t === 'red' || e.t === 'gelbrot') && e.h === f0.h && now >= e.c + 2 && now <= e.c + 6.5); // Schiri zeigt die Karte
        if (ce) { const up = Math.min(1, (now - ce.c - 2) / 0.4); const cols = ce.t === 'yel' ? ['#ffd400'] : ce.t === 'red' ? ['#e8212b'] : ['#ffd400', '#e8212b'];
          cols.forEach((c, i) => { g2.save(); g2.translate(rx + 4 + i * 5, ry - 6 - 9 * up); g2.rotate(0.15 + i * 0.2); g2.fillStyle = c; g2.fillRect(-4, -6, 8, 12); g2.strokeStyle = 'rgba(0,0,0,.5)'; g2.lineWidth = 0.6; g2.strokeRect(-4, -6, 8, 12); g2.restore(); }); } }
      const [a1x, a1y] = P(0.4, clamp(rr[2] / 105 * 100, 1, 99)), [a2x, a2y] = P(99.6, clamp(rr[3] / 105 * 100, 1, 99)); dot(a1x, a1y, 3.6); dot(a2x, a2y, 3.6);
    }
    for (const [cx, cy] of [[-1.4, -0.9], [69.4, -0.9], [-1.4, 105.9], [69.4, 105.9]]) { const [hx, hy] = P(cx / 68 * 100, cy / 105 * 100); g2.fillStyle = '#ff7a1a'; g2.beginPath(); g2.moveTo(hx, hy - 4); g2.lineTo(hx - 3, hy + 2); g2.lineTo(hx + 3, hy + 2); g2.closePath(); g2.fill(); } /* Hütchen mit Ersatzball an den Eckfahnen */
    { const a = f0.b2, c = f1.b2 || f0.b2; if (a) { const x2 = ip(a[0], c[0]) / 68 * 100, y2 = ip(a[1], c[1]) / 105 * 100, z2 = Math.max(0, ip(a[2], c[2])); const [qx, qy] = P(clamp(x2, -6, 106), clamp(y2, -5, 105)); g2.beginPath(); g2.arc(qx, qy - z2 * 2.2, 3.6, 0, 7); g2.fillStyle = 'rgba(255,255,255,.85)'; g2.fill(); g2.strokeStyle = '#333'; g2.lineWidth = 1; g2.stroke(); } } /* zweiter Ball, der ins Aus gespielt wird */
    if (f0.b[2] >= 0 || f1.b[2] >= 0) {
    const [qx, qy] = P(clamp(bx, -6, 106), clamp(by, -5, 105)); d2Ball(g2, qx, qy, bz, L, now); }
    g2.restore();
    if (M.pso && now >= M.pso.t0 - 70) { // Elfmeterschießen: Anzeigetafel
      const K2 = M.kit || { h: club(M.h).c1, a: club(M.a).c2 }; const vis = M.ev.filter(e => e.t === 'pso' && e.c <= now); const sc = [0, 0]; vis.forEach(e => { if (e.ok) sc[e.side]++; });
      g2.fillStyle = 'rgba(10,14,20,.86)'; g2.fillRect(10, h / 2 - 62, w - 20, 124); g2.textAlign = 'center'; g2.fillStyle = '#fff'; g2.font = '800 14px system-ui'; g2.fillText('ELFMETERSCHIESSEN  ' + sc[0] + ' : ' + sc[1], w / 2, h / 2 - 38);
      for (let sd = 0; sd < 2; sd++) { const row = vis.filter(e => e.side === sd); g2.textAlign = 'left'; g2.font = '700 12px system-ui'; g2.fillStyle = '#ccd'; g2.fillText(club(sd ? M.a : M.h).short, 20, h / 2 - 6 + sd * 36);
        const n = Math.max(5, row.length); for (let i = 0; i < n; i++) { const x = 78 + i * Math.min(26, (w - 100) / n), y = h / 2 - 10 + sd * 36; g2.beginPath(); g2.arc(x, y, 8, 0, 7); const e = row[i]; g2.fillStyle = !e ? 'rgba(255,255,255,.12)' : e.ok ? '#2ee59d' : '#ff5a5a'; g2.fill(); g2.strokeStyle = sd ? K2.a : K2.h; g2.lineWidth = 1.5; g2.stroke(); } }
      const last = vis[vis.length - 1]; if (last) { g2.textAlign = 'center'; g2.font = '600 11px system-ui'; g2.fillStyle = '#fff'; const p = G.players[last.p]; g2.fillText((p ? p.ln : '') + (last.ok ? ' trifft' : last.how === 'save' ? ' scheitert am Torwart' : last.how === 'post' ? ' trifft nur den Pfosten' : ' verschießt'), w / 2, h / 2 + 52); } }
    else if (M.etGap && now > M.etGap[0] - 25 && now < ET0 + 3) { g2.fillStyle = 'rgba(10,14,20,.82)'; g2.fillRect(10, h / 2 - 24, w - 20, 48); g2.fillStyle = '#ffd34d'; g2.font = '800 16px system-ui'; g2.textAlign = 'center'; g2.fillText('⏱ VERLÄNGERUNG', w / 2, h / 2 + 6); }
    { const ce = M.ev.find(e => (e.t === 'yel' || e.t === 'red' || e.t === 'gelbrot') && e.h === f0.h && now >= e.c + 2.2 && now <= e.c + 7); // Einblendung wie im TV
      if (ce) { const p = G.players[ce.p]; const txt = (ce.t === 'yel' ? 'Gelbe Karte' : ce.t === 'red' ? 'Rote Karte' : 'Gelb-Rot') + ' · ' + (p ? p.ln : '') + ' (' + club(ce.side === 0 ? M.h : M.a).short + ')';
        const a = Math.min(1, (now - ce.c - 2.2) / 0.3, (ce.c + 7 - now) / 0.3); g2.globalAlpha = Math.max(0, a); g2.font = '700 12px system-ui'; const tw = g2.measureText(txt).width + 34; const x0 = (w - tw) / 2, y0 = h - 44;
        g2.fillStyle = 'rgba(10,14,20,.88)'; g2.fillRect(x0, y0, tw, 26); const cols = ce.t === 'yel' ? ['#ffd400'] : ce.t === 'red' ? ['#e8212b'] : ['#ffd400', '#e8212b']; cols.forEach((c, i) => { g2.fillStyle = c; g2.fillRect(x0 + 8 + i * 5, y0 + 6, 7, 14); });
        g2.fillStyle = '#fff'; g2.textAlign = 'left'; g2.fillText(txt, x0 + 22 + (cols.length - 1) * 5, y0 + 17); g2.globalAlpha = 1; } }
    if (L.rp) { g2.fillStyle = 'rgba(10,14,20,.8)'; g2.fillRect(8, 8, 172, 24); g2.fillStyle = '#ffd34d'; g2.font = '800 12px system-ui'; g2.textAlign = 'left'; g2.fillText('🔁 WIEDERHOLUNG · ' + L.rp.lab, 14, 24); }
    if (L.ff && !L.rp) { g2.save(); g2.font = '700 12px system-ui'; g2.textAlign = 'right'; g2.fillStyle = 'rgba(10,14,20,.7)'; g2.beginPath(); g2.roundRect ? g2.roundRect(w - 58, 10, 48, 22, 11) : g2.rect(w - 58, 10, 48, 22); g2.fill(); g2.fillStyle = '#9fd3ff'; g2.fillText('⏩ 3,5×', w - 16, 25); g2.restore(); } /* Zeitraffer-Hinweis */
    let callA = 0; if (f0.call) { let j = i1; while (j > 0 && F[j - 1].call === f0.call && F[j - 1].h === f0.h) j--; callA = Math.max(0, Math.min(1, (3.4 - (now - F[j].c)) / 0.4)); } /* Hinweis (Abstoß, Einwurf …) nur kurz zeigen, dann ausblenden – sonst verdeckt er den Abstoß oben am Tor */
    if (!L.rp && f0.call && callA > 0 && !(M.pso && now >= M.pso.t0 - 70) && !(M.etGap && now > M.etGap[0] - 25 && now < ET0 + 3)) { g2.save(); g2.globalAlpha = callA; g2.font = '700 13px system-ui'; const tw = g2.measureText(f0.call).width + 26; const x0 = (w - tw) / 2; g2.fillStyle = 'rgba(10,14,20,.82)'; g2.beginPath(); g2.roundRect ? g2.roundRect(x0, 10, tw, 26, 13) : g2.rect(x0, 10, tw, 26); g2.fill(); g2.fillStyle = '#ffd54a'; g2.textAlign = 'center'; g2.fillText(f0.call, w / 2, 28); g2.restore(); }
    if (L.mode === 'hl' && !L.inScene && L.playing) { g2.fillStyle = 'rgba(0,0,0,.4)'; g2.fillRect(0, h - 26, w, 26); g2.fillStyle = '#fff'; g2.font = '600 12px system-ui'; g2.textAlign = 'center'; g2.fillText('⏩ Vorspulen bis zur nächsten Szene', w / 2, h - 9); }
    if (L.flash && L.flash.until > Date.now()) { g2.fillStyle = 'rgba(0,0,0,.45)'; g2.fillRect(0, h / 2 - 34, w, 68); g2.fillStyle = '#2ee59d'; g2.font = '800 34px system-ui'; g2.textAlign = 'center'; g2.fillText('TOR!', w / 2, h / 2 + 12); }
  };
  const draw = () => {
    if (!UI.live || UI.live.tab !== '2d' || !document.body.contains(cv)) return;
    const M = L.Ms[L.focus];
    let now = L.clock;
    if (L.rp) { now = L.rp.from + (performance.now() - L.rp.t0) / 1000 * L.rp.sp; if (now > L.rp.to) { L.rp = null; now = L.clock; L.tickT = performance.now(); } }
    else if (L.playing && L.tickT && (L.mode === 'full' || L.inScene)) { const sp = (L.mode === 'full' ? L.speed : L.hlSpeed) * (L.mode === 'full' && L.ff ? 3.5 : 1); now = d2Uhr(L, L.clock + Math.min(0.16, (performance.now() - L.tickT) / 1000) * sp, sp); } // flüssig zwischen den Takten – auch in Highlight-Szenen
    if (M.sim && !M.S && typeof simInit === 'function' && M.phase === 'live') simInit(M);
    if (M.sim && M.sf && M.sf.length && !(M.hoch && M.sf[0].h === L.half && now < M.sf[0].c - 0.3)) { drawSim(M, now); requestAnimationFrame(draw); return; }
    const dG = L.lastDraw == null ? 0 : Math.max(0, now - L.lastDraw); L.lastDraw = now;
    // Aktionen rund um die aktuelle Spielzeit
    const tr = M.trk; let f0 = null, f1 = null;
    for (let i = 0; i < tr.length; i++) { const f = tr[i]; if (f[0] > L.half) break; const tt = f[0] < L.half ? -1e9 : f[1]; if (tt <= now) f0 = f; else { if (f[0] === L.half) f1 = f; break; } }
    const kick = L.ht || (L.half === 1 && now < 2) || !f0;
    let bx = 50, by = 50, side = f0 ? f0[4] : M.att, carId = f0 ? f0[5] : 0, flying = false, arc = 0, from = null, to = null, recvId = 0;
    if (!kick) {
      bx = f0[2]; by = f0[3];
      if (f1) {
        const dx = (f1[2] - f0[2]) * MX, dy = (f1[3] - f0[3]) * MY, dist = Math.hypot(dx, dy);
        const span = Math.max(0.01, f1[1] - f0[1]);
        if (f1[5] && f1[5] === f0[5]) { // Ball am Fuß: Spieler dribbelt
          const k = clamp((now - f0[1]) / span, 0, 1); bx = f0[2] + (f1[2] - f0[2]) * k; by = f0[3] + (f1[3] - f0[3]) * k;
        } else { // Pass, Schuss oder Ballverlust: der Ball fliegt kurz vor dem nächsten Ereignis los
          const travel = Math.min(span, Math.max(0.35, dist / (dist > 30 ? 21 : 14)));
          const t0 = f1[1] - travel;
          if (now >= t0) {
            const k = clamp((now - t0) / travel, 0, 1), e = 1 - (1 - k) * (1 - k);
            bx = f0[2] + (f1[2] - f0[2]) * e; by = f0[3] + (f1[3] - f0[3]) * e; flying = true; arc = dist > 28 ? Math.sin(Math.PI * k) * Math.min(1, dist / 45) : 0;
            from = [f0[2], f0[3]]; to = [f1[2], f1[3]]; recvId = f1[5]; if (f1[4] !== f0[4] && k > 0.6) side = f1[4];
            carId = 0;
          }
          if (f1[5]) recvId = f1[5];
        }
      }
    }
    // Übergänge: nach Ballverlust schalten die Teams über ein paar Sekunden um, nicht schlagartig
    if (L.trSide == null) L.trSide = side;
    if (side !== L.trSide) { L.trFrom = L.trSide; L.trAt = now; L.trSide = side; }
    const kT = L.trAt == null ? 1 : clamp((now - L.trAt) / 5, 0, 1);
    const carT = M.T[side]; const carM = carId ? carT.pl.find(m => m.id === carId && m.on) || null : null;
    let tgt = targetsFor(M, side, kick ? 50 : bx, kick ? 50 : by, kick ? null : carM);
    if (kick) { // Anstoß: jede Mannschaft komplett in der eigenen Hälfte, der Gegner außerhalb des Mittelkreises
      for (let s = 0; s < 2; s++) { const gk = M.T[s].pl.find(m => m.pos === 'TW') || M.T[s].pl[0]; const gp = tgt.get(gk); const low = gp ? gp[1] < 50 : s === 0;
        for (const m of M.T[s].pl) { const p = tgt.get(m); if (!p) continue; let y = p[1]; const over = low ? y - 47.5 : 52.5 - y; if (over > 0) y = low ? 47.5 - over * 0.3 : 52.5 + over * 0.3; let x = p[0];
          if (s !== side) { const dx = x - 50, dy = (y - 50) * 105 / 68 * 0.62, r = Math.hypot(dx, dy); if (r < 15) { const k = 15 / Math.max(r, 0.5); x = 50 + dx * k; y = 50 + (y - 50) * k; } }
          tgt.set(m, [x, y]); } } }
    if (kT < 1 && L.trFrom != null && !kick) { const old = targetsFor(M, L.trFrom, bx, by, null); for (const [m, p] of tgt) { const o = old.get(m); if (o) tgt.set(m, [o[0] + (p[0] - o[0]) * kT, o[1] + (p[1] - o[1]) * kT]); } }
    // Empfänger läuft dem Pass entgegen
    if (recvId) for (const m of tgt.keys()) if (m.id === recvId && f1) tgt.set(m, [f1[2], f1[3]]);
    // Bewegung: Beschleunigen, Abbremsen, Höchsttempo je nach Spieler und Lage
    const snap = dG > 2.5 || kick && dG > 0.5;
    g2.drawImage(bg, 0, 0, w, h);
    const K = M.kit || { h: club(M.h).c1, a: club(M.a).c2, gh: '#f6c453', ga: '#b58cff', ref: '#111111' }; const colA = K.h, colB = K.a;
    const drawn = [];
    for (const [m, t] of tgt) {
      let st = L.mv[m.id];
      if (!st || snap) { st = L.mv[m.id] = { x: t[0], y: t[1], vx: 0, vy: 0 }; }
      const isCar = carM && m === carM && !flying;
      if (isCar) { st.vx = (bx - st.x) * MX / Math.max(0.05, dG || 0.05); st.vy = (by - st.y) * MY / Math.max(0.05, dG || 0.05); st.x = bx; st.y = by; }
      else if (dG > 0) {
        const steps = Math.ceil(dG / 0.1); const dt = dG / steps;
        const urgent = m.id === recvId || Math.hypot((t[0] - bx) * MX, (t[1] - by) * MY) < 18 || kT < 1;
        const vmax = (urgent ? 8.2 : 5.2) * (0.85 + m.p.a[AI.spd] / 400) * (0.85 + 0.15 * m.fit / 100) * (m.pos === 'TW' ? 0.75 : 1);
        for (let i = 0; i < steps; i++) {
          const ex = (t[0] - st.x) * MX, ey = (t[1] - st.y) * MY, d = Math.hypot(ex, ey);
          const sp = Math.min(vmax, d * 1.1); const dvx = d > 0.01 ? ex / d * sp : 0, dvy = d > 0.01 ? ey / d * sp : 0;
          let ax = dvx - st.vx, ay = dvy - st.vy; const al = Math.hypot(ax, ay), amax = 4.5 * dt; if (al > amax) { ax *= amax / al; ay *= amax / al; }
          st.vx += ax; st.vy += ay; st.x += st.vx * dt / MX; st.y += st.vy * dt / MY;
        }
      }
      drawn.push([m, st, m.p.club === M.h ? 0 : 1, isCar]);
    }
    // Passlinie
    if (flying && from && to) { const [a, b] = P(from[0], from[1]), [c, d] = P(to[0], to[1]); g2.strokeStyle = 'rgba(255,255,255,.18)'; g2.setLineDash([4, 5]); g2.beginPath(); g2.moveTo(a, b); g2.lineTo(c, d); g2.stroke(); g2.setLineDash([]); }
    // Spieler (Torwart in eigener Farbe), mit Rückennummer
    drawn.sort((a, b) => b[1].y - a[1].y);
    for (const [m, st, s, isCar] of drawn) {
      const T = M.T[s]; const [px, py] = P(clamp(st.x, 0.5, 99.5), clamp(st.y, 0.5, 99.5));
      g2.beginPath(); g2.arc(px + 1, py + 2, 8, 0, 7); g2.fillStyle = 'rgba(0,0,0,.25)'; g2.fill();
      g2.beginPath(); g2.arc(px, py, 8, 0, 7); g2.fillStyle = m.pos === 'TW' ? (s === 0 ? K.gh : K.ga) : (s === 0 ? colA : colB); g2.fill();
      g2.lineWidth = isCar ? 2.5 : 1.3; g2.strokeStyle = isCar ? '#ffffff' : 'rgba(0,0,0,.45)'; g2.stroke();
      const fc = lum(m.pos === 'TW' ? (s === 0 ? K.gh : K.ga) : (s === 0 ? colA : colB)) > 0.6 ? '#111' : '#fff';
      g2.fillStyle = fc; g2.font = '700 9px system-ui'; g2.textAlign = 'center'; g2.fillText(String(shirtNo(T, m)), px, py + 3.2);
      if (L.names || isCar || m.id === recvId) { g2.fillStyle = 'rgba(255,255,255,.95)'; g2.font = (isCar ? '700 10px' : '9px') + ' system-ui'; g2.fillText(m.p.ln, px, py - 11); }
    }
    // Ball mit Schatten, bei hohen Bällen in der Luft
    const [qx, qy] = P(bx, by); const hgt = arc * 14;
    g2.beginPath(); g2.ellipse(qx + hgt * 0.4, qy + hgt * 0.15 + 2, 4 + arc * 2, 2.2 + arc, 0, 0, 7); g2.fillStyle = 'rgba(0,0,0,.35)'; g2.fill();
    g2.beginPath(); g2.arc(qx, qy - hgt, 4.2 + arc * 2, 0, 7); g2.fillStyle = '#fff'; g2.fill(); g2.strokeStyle = '#222'; g2.lineWidth = 1; g2.stroke();
    if (f0 && f0.call) { g2.font = '700 13px system-ui'; const tw = g2.measureText(f0.call).width + 26; const x0 = (w - tw) / 2; g2.fillStyle = 'rgba(10,14,20,.82)'; g2.beginPath(); g2.roundRect ? g2.roundRect(x0, 10, tw, 26, 13) : g2.rect(x0, 10, tw, 26); g2.fill(); g2.fillStyle = '#ffd54a'; g2.textAlign = 'center'; g2.fillText(f0.call, w / 2, 28); }
    if (L.mode === 'hl' && !L.inScene && L.playing) { g2.fillStyle = 'rgba(0,0,0,.4)'; g2.fillRect(0, h - 26, w, 26); g2.fillStyle = '#fff'; g2.font = '600 12px system-ui'; g2.textAlign = 'center'; g2.fillText('⏩ Vorspulen bis zur nächsten Szene', w / 2, h - 9); }
    if (L.flash && L.flash.until > Date.now()) { g2.fillStyle = 'rgba(0,0,0,.45)'; g2.fillRect(0, h / 2 - 34, w, 68); g2.fillStyle = '#2ee59d'; g2.font = '800 34px system-ui'; g2.textAlign = 'center'; g2.fillText('TOR!', w / 2, h / 2 + 12); }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

// ---------- Spielanalyse nach dem Spiel: Laufleistung, Heatmap, Passnetzwerk ----------
function anHtml(Ls, my) {
  const A = Ls.an; const side = my && Ls.a === my.id ? 1 : 0; const tab = UI.anT || 'lauf';
  const nm = id => { const p = G.players[id]; return p ? p.ln : '?'; };
  const all = Object.entries(A.p).map(([id, r]) => Object.assign({ id }, r));
  const mine = all.filter(r => r.s === side).sort((a, b) => b.km - a.km);
  const tot = s2 => all.filter(r => r.s === s2).reduce((a, r) => a + r.km, 0).toFixed(1).replace('.', ',');
  const chips = [['lauf', '🏃 Laufleistung'], ['heat', '🔥 Heatmap'], ['netz', '🕸️ Passnetzwerk']].map(([k, t]) => `<button class="chip ${tab === k ? 'on' : ''}" data-ant="${k}">${t}</button>`).join('');
  const S = 3, PW2 = 68 * S, PH2 = 105 * S; const X = u => u * S, Y = v => PH2 - v * S;
  const pitch = inner => `<svg viewBox="-4 -4 ${PW2 + 8} ${PH2 + 8}" style="width:100%;max-width:300px;display:block;margin:6px auto"><rect x="0" y="0" width="${PW2}" height="${PH2}" rx="4" fill="#1d6b3a"/>${inner}<g fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.2"><rect x="0" y="0" width="${PW2}" height="${PH2}"/><line x1="0" y1="${PH2 / 2}" x2="${PW2}" y2="${PH2 / 2}"/><circle cx="${PW2 / 2}" cy="${PH2 / 2}" r="${9.15 * S}"/><rect x="${13.85 * S}" y="0" width="${40.3 * S}" height="${16.5 * S}"/><rect x="${13.85 * S}" y="${PH2 - 16.5 * S}" width="${40.3 * S}" height="${16.5 * S}"/></g><text x="${PW2 / 2}" y="-6" fill="rgba(255,255,255,.5)" font-size="10" text-anchor="middle">Angriffsrichtung ↑</text></svg>`;
  let body = '';
  if (tab === 'lauf') {
    body = `<div class="row tiny" style="justify-content:space-between;margin:4px 2px 8px"><span>Gesamt ${esc(club(Ls.h).short)}: <b>${tot(0)} km</b></span><span>${esc(club(Ls.a).short)}: <b>${tot(1)} km</b></span></div><table>${mine.map(r => `<tr><td class="l">${esc(nm(r.id))}</td><td><b>${String(r.km).replace('.', ',')} km</b></td><td class="muted">${r.sp} Sprints</td></tr>`).join('')}</table>`;
  } else if (tab === 'heat') {
    const sel = UI.anP && A.p[UI.anP] && A.p[UI.anP].s === side ? UI.anP : 'team'; const h = new Array(54).fill(0);
    for (const r of mine) if (sel === 'team' || r.id === sel) r.h.forEach((x, i) => h[i] += x);
    const mx = Math.max(1, ...h); let cells = ''; for (let i = 0; i < 54; i++) { const cu = Math.floor(i / 9), cvv = i % 9; const a = h[i] / mx; if (a < 0.02) continue; cells += `<rect x="${X(cu * 68 / 6)}" y="${Y((cvv + 1) * 105 / 9)}" width="${68 / 6 * S}" height="${105 / 9 * S}" fill="rgb(${Math.round(255)},${Math.round(220 - a * 180)},40)" opacity="${(0.15 + a * 0.7).toFixed(2)}"/>`; }
    body = `<div class="chips" style="flex-wrap:wrap"><button class="chip ${sel === 'team' ? 'on' : ''}" data-anp="team">Team</button>${mine.map(r => `<button class="chip ${sel === r.id ? 'on' : ''}" data-anp="${r.id}">${esc(nm(r.id))}</button>`).join('')}</div>${pitch(cells)}`;
  } else {
    const ids = new Set(mine.filter(r => r.u != null).map(r => r.id)); const pos = id => A.p[id];
    const links = {}; for (const k in A.pass) { const [a, b] = k.split('-'); if (!ids.has(a) || !ids.has(b)) continue; const key = a < b ? a + '-' + b : b + '-' + a; links[key] = (links[key] || 0) + A.pass[k]; }
    const L2 = Object.entries(links).sort((a, b) => b[1] - a[1]).slice(0, 22); const mx = Math.max(1, ...L2.map(x => x[1]));
    const cnt = {}; for (const k in A.pass) { const [a] = k.split('-'); if (ids.has(a)) cnt[a] = (cnt[a] || 0) + A.pass[k]; }
    const lines = L2.map(([k, n]) => { const [a, b] = k.split('-'); const p = pos(a), q = pos(b); return `<line x1="${X(p.u)}" y1="${Y(p.v)}" x2="${X(q.u)}" y2="${Y(q.v)}" stroke="rgba(255,255,255,${(0.15 + n / mx * 0.7).toFixed(2)})" stroke-width="${(1 + n / mx * 6).toFixed(1)}" stroke-linecap="round"/>`; }).join('');
    const dots = [...ids].map(id => { const p = pos(id); const r = 4 + 6 * (cnt[id] || 0) / Math.max(1, ...Object.values(cnt)); const pl = G.players[id]; return `<circle cx="${X(p.u)}" cy="${Y(p.v)}" r="${r.toFixed(1)}" fill="#fff" stroke="#111" stroke-width="1"/><text x="${X(p.u)}" y="${Y(p.v) + r + 10}" fill="#fff" font-size="8" text-anchor="middle">${esc(nm(id))}</text>`; }).join('');
    body = `<div class="tiny" style="margin:2px 2px 0">Durchschnittspositionen im eigenen Ballbesitz. Je dicker die Linie, desto mehr Pässe zwischen den beiden; je größer der Punkt, desto mehr Pässe hat der Spieler gespielt.</div>${pitch(lines + dots)}`;
  }
  return `<h2>Spielanalyse</h2><div class="card"><div class="chips">${chips}</div>${body}</div>`;
}
// ---------- Spielbericht ----------
function viewMatch() {
  const Ls = G.last; if (!Ls) { UI.view = null; return render(); }
  const H = club(Ls.h), A = club(Ls.a); const my = myClub();
  const nm = id => { const p = G.players[id]; return p ? pname(p) : 'Ehemaliger'; };
  const evHtml = Ls.ev.map(e => {
    const ic = { goal: '⚽', yel: '🟨', red: e.gr ? '🟨🟥' : '🟥', inj: '🚑', sub: '🔄' }[e.t];
    const txt = e.t === 'goal' ? `<b>${esc(nm(e.p))}</b>${e.pen ? ' (Elfmeter)' : ''}${e.as ? `<div class="tiny">Vorlage ${esc(nm(e.as))}</div>` : ''}` : e.t === 'sub' ? `<span class="small">${esc(nm(e.inn))} für ${esc(nm(e.out))}</span>` : e.t === 'inj' ? `<span class="small">${esc(nm(e.p))} verletzt</span>` : `<span class="small">${esc(nm(e.p))}</span>`;
    return `<div class="ev ${e.side ? 'r' : ''}"><span class="m">${e.m}'</span><span>${ic}</span><div class="sp">${txt}</div></div>`;
  }).join('');
  const mine = my && Ls.h === my.id ? [Ls.mh, Ls.ph] : [Ls.ma, Ls.pa];
  const rated = Object.keys(mine[0]).filter(id => Ls.ratings[id] && G.players[id]).sort((a, b) => Ls.ratings[b] - Ls.ratings[a]);
  const conf = G.lastConf || []; const confMode = G.settings.conf;
  const st = Ls.stats;
  const stRows = st ? [['Ballbesitz', st.poss[0] + '%', st.poss[1] + '%'], ['Torschüsse', st.sh[0], st.sh[1]], ['Aufs Tor', st.sot[0], st.sot[1]], ['Expected Goals', String(st.xg[0]).replace('.', ','), String(st.xg[1]).replace('.', ',')], ['Ecken', st.ec[0], st.ec[1]], ['Fouls', st.fo[0], st.fo[1]], ['Abseits', st.off[0], st.off[1]], ['Passquote', Math.round(st.po[0] / Math.max(1, st.pa[0]) * 100) + '%', Math.round(st.po[1] / Math.max(1, st.pa[1]) * 100) + '%']].concat(st.fl ? [['Flanken (angekommen)', st.fl[0] + ' (' + st.flo[0] + ')', st.fl[1] + ' (' + st.flo[1] + ')']] : []) : null;
  let tkHtml = '';
  if (Ls.tk && UI.showTk) { const PM = { ev: Ls.tk, lid: Ls.lid, h: Ls.h, a: Ls.a, sc: [Ls.hg, Ls.ag], st: { poss: st ? st.poss : [50, 50] }, T: [{ ins: { press: 50 } }, { ins: { press: 50 } }] }; tkHtml = `<div class="card" style="padding:4px 12px">${Ls.tk.map(e => tickerLine(PM, e)).filter(Boolean).reverse().map(l => `<div class="tk ${l.big ? 'big' : ''} ${l.t === 'goal' ? 'goal' : ''}"><span class="m">${l.min}</span><span class="ic">${l.ic}</span><span class="sp">${esc(l.txt)}</span></div>`).join('')}</div>`; }
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1>Spielbericht</h1></div>
  ${typeof pkPostOpen === 'function' && pkPostOpen() ? `<button class="btn acc" style="margin-bottom:10px" onclick="openPK('post')">🎙️ Pressekonferenz nach dem Spiel</button>` : ''}
  <div class="card" style="text-align:center"><div class="tiny">${esc(lgName(Ls.lid))} · ${esc(rLabel(Ls.lid, Ls.round - 1))}${Ls.ko ? ' · ' + (Ls.ko.x === 'i.E.' ? 'Sieg im Elfmeterschießen (' + Ls.ko.ps + ') für ' + esc(club(Ls.ko.w).name) : 'Entscheidung nach Verlängerung') : ''}</div>
  <div class="row" style="justify-content:center;margin-top:10px;gap:14px"><div class="col" style="align-items:center;width:34%">${badge(H, 'lg')}<b class="small" style="margin-top:6px">${esc(H ? H.name : '')}</b></div><div class="score">${Ls.hg}:${Ls.ag}</div><div class="col" style="align-items:center;width:34%">${badge(A, 'lg')}<b class="small" style="margin-top:6px">${esc(A ? A.name : '')}</b></div></div></div>
  <h2>Spielverlauf</h2><div class="card">${evHtml || '<div class="empty">Keine besonderen Vorkommnisse</div>'}</div>
  ${stRows ? `<h2>Statistik</h2><div class="card"><table>${stRows.map(r => `<tr><td class="l" style="width:30%"><b>${r[1]}</b></td><td style="text-align:center" class="muted">${r[0]}</td><td><b>${r[2]}</b></td></tr>`).join('')}</table></div>` : ''}
  ${Ls.an ? anHtml(Ls, my) : ''}
  ${Ls.tk ? `<button class="btn" id="tkt" style="margin-bottom:10px">${UI.showTk ? 'Ticker ausblenden' : '📰 Ticker nachlesen'}</button>${tkHtml}` : ''}
  ${my ? `<h2>Bewertungen deiner Spieler (1–10)</h2><div class="card list">${rated.map(id => { const p = G.players[id]; const n = Ls.ratings[id]; return `<div class="it"><span class="pos ${posCls(mine[1][id])}">${mine[1][id]}</span><span class="sp">${esc(pname(p))} <span class="tiny">${mine[0][id]}'</span></span><b style="color:${n >= 8 ? 'var(--acc)' : n >= 6 ? 'var(--tx)' : 'var(--red)'}">${n.toFixed(1).replace('.', ',')}</b></div>`; }).join('')}</div>` : ''}
  ${confMode !== 'aus' && conf.length ? `<h2>Konferenz · andere Plätze</h2><div class="card list">${conf.map(m => `<div class="it" style="flex-direction:column;align-items:stretch"><div class="row">${badge(club(m.h), 'sm')}<span class="sp small">${esc(club(m.h) ? club(m.h).name : '')}</span><b>${m.hg}:${m.ag}</b><span class="sp small" style="text-align:right">${esc(club(m.a) ? club(m.a).name : '')}</span>${badge(club(m.a), 'sm')}</div>${confMode === 'tore' && (m.g.length || m.r.length) ? `<div class="tiny" style="margin-top:4px">${esc(m.g.concat(m.r).join(' · '))}</div>` : ''}</div>`).join('')}</div>` : ''}`;
  if ($('#tkt')) $('#tkt').onclick = () => { UI.showTk = !UI.showTk; render(); };
  app.querySelectorAll('[data-ant]').forEach(b => b.onclick = () => { UI.anT = b.dataset.ant; render(); });
  app.querySelectorAll('[data-anp]').forEach(b => b.onclick = () => { UI.anP = b.dataset.anp; render(); });
}

// Formation während des Spiels umstellen: Spieler auf dem Platz werden den neuen Positionen zugeordnet

// Konferenzticker: alle Meldungen aus allen Spielen, nach Art filterbar
const CK_CAT = { tore: '⚽ Tore', chancen: '🔥 Großchancen', elfer: '🎯 Elfmeter', karten: '🟥 Karten', verl: '🚑 Verletzungen', wechsel: '🔄 Wechsel', sonst: '📋 Sonstiges' };
function ckCat(e) {
  if (e.t === 'note') return e.big ? 'sonst' : null;
  if (e.t === 'goal') return 'tore';
  if (e.t === 'pen' || e.t === 'pensave' || e.t === 'penmiss') return 'elfer';
  if (e.t === 'post' || e.lin || ((e.t === 'save' || e.t === 'miss' || e.t === 'block') && e.xg >= 0.15)) return 'chancen';
  if (e.t === 'yel' || e.t === 'red' || e.t === 'gelbrot') return 'karten';
  if (e.t === 'inj') return 'verl';
  if (e.t === 'sub') return 'wechsel';
  if (e.t === 'ht' || e.t === 'ft' || e.t === 'form' || e.t === 'ko') return 'sonst';
  return null;
}
