// Kabinenpredigt – Interkontinentalpokal (jeden Dezember) und Klub-Weltmeisterschaft (alle vier Jahre im Juni)
'use strict';
Object.assign(CUPS, { IKP: { n: 'Interkontinentalpokal', short: 'Interkont.', ic: '🌐', wm: 1 }, KWM: { n: 'Klub-Weltmeisterschaft', short: 'Klub-WM', ic: '🌍', wm: 1, f: 1 } });
const WP_PRIZE = { start: 14e6, w: 2e6, d: 1e6, r16: 7.5e6, qf: 13e6, sf: 21e6, f: 30e6, win: 10e6 };
const wpZahl = { SA: 6, NA: 5, AS: 4, AF: 4 };
// Die Besten eines Kontinents als Vereinsnummern der fernen Welt: Meister und starke Spitzenklubs
function wpBeste(k, n) {
  const F = G.fe, L = []; for (const id in FEL) { const D = FEL[id]; if (D.tier !== 1 || FERN_N[D.land][1] !== k) continue; const m = F.H[id] && F.H[id][0] ? F.H[id][0][1] : -1; F.L[id].forEach(i => L.push([i, feStr(i) + (i === m ? 5 : 0) + gauss(0, 2), D.land])); }
  L.sort((a, b) => b[1] - a[1]); const cnt = {}, out = []; for (const x of ((G.et && G.et[AU_KON[k][0]]) || []).filter(x => x[0] > ymd(G.day)[0] - 5)) { const i = feIdx(x[1]); if (i >= 0 && !out.includes(i) && out.length < n && (n > 1 || !out.length)) { out.push(i); const l = feC(i).land; cnt[l] = (cnt[l] || 0) + 1; } } if (out.length >= n) return out; for (const [i, , l] of L) { if (out.includes(i)) continue; if ((cnt[l] || 0) >= Math.max(1, Math.ceil(n / 3))) continue; cnt[l] = (cnt[l] || 0) + 1; out.push(i); if (out.length >= n) break; } return out;
}
function wpIkp() { // Dezember: Sieger der Champions League gegen den Besten der übrigen Welt
  const eu = G.clw && G.clw[0] && G.clubs[G.clw[0][1]]; if (!eu) return; const kand = Object.keys(wpZahl).map(k => wpBeste(k, 1)[0]).filter(i => i != null).sort((a, b) => feStr(b) + gauss(0, 4) - feStr(a) - gauss(0, 4)); const g = feWecken(kand[0], true); const [y] = ymd(G.day);
  const C = G.cups.IKP = { id: 'IKP', rounds: [], alive: [eu.id, g.id], win: null }; const R = { d: dayOf(y, 12, 16), n: 'Finale', ko: 'f', final: true, m: [] }; placeRound(R, [[eu.id, g.id]], [0], [1080], { neutral: true }); C.rounds.push(R);
  const my = myClub(); if (my && (eu === my || g === my)) news('spiel', `Interkontinentalpokal: Am ${fmtDate(mDay(R, R.m[0]))} spielen wir in Doha gegen ${(eu === my ? g : eu).name} um den Titel der ganzen Welt.`);
}
const wpDran = j => j >= 2029 && (j - 2029) % 4 === 0;
function wpKwm() { // 2. Juni: 32 Vereine, acht Gruppen
  const T = []; const lc = {}; const add = c => { if (!c || c.ii || T.includes(c.id) || (lc[c.land] || 0) >= 3) return; lc[c.land] = (lc[c.land] || 0) + 1; T.push(c.id); };
  (G.clw || []).slice(0, 4).forEach(([, id]) => add(G.clubs[id])); const eu = Object.values(G.clubs).filter(c => !c.ii && !c.nt && !c.amat && (c.league || G.europe.includes(c.id)) && FERN_N[c.land] && FERN_N[c.land][1] === 'EU').sort((a, b) => clubCoef5(b.id) - clubCoef5(a.id)); for (const c of eu) { if (T.length >= 12) break; if ((lc[c.land] || 0) >= 2) continue; add(c); }
  for (const k in wpZahl) for (const i of wpBeste(k, wpZahl[k])) T.push(feWecken(i, true).id); T.push(feWecken(ozMeister(), true).id);
  if (T.length !== 32) return; const [y] = ymd(G.day); const s = T.slice().sort((a, b) => G.clubs[b].str - G.clubs[a].str); const pots = [0, 1, 2, 3].map(p => s.slice(p * 8, p * 8 + 8).sort(() => rnd() - 0.5)); const gr = Array.from({ length: 8 }, (_, i) => pots.map(p => p[i]));
  const C = G.cups.KWM = { id: 'KWM', gr, rounds: [], tab: {}, st: 'lp', alive: T.slice(), win: null, y }; T.forEach(id => { C.tab[id] = [0, 0, 0, 0, 0]; cupPay(G.clubs[id], WP_PRIZE.start, 'intl'); });
  [[[0, 3], [1, 2]], [[0, 2], [3, 1]], [[0, 1], [2, 3]]].forEach((q, i) => { const R = { d: dayOf(y, 6, 6) + i * 4, n: `Gruppenphase, ${i + 1}. Spieltag`, lp: 1, m: [] }; gr.forEach((g, j) => q.forEach(([a, b]) => R.m.push([g[a], g[b], null, null, j >> 2, [900, 1080, 1260, 1380][j % 4], null, 1]))); C.rounds.push(R); });
  const my = myClub(); news('liga', `Die Klub-WM ${y} beginnt: 32 Vereine aus aller Welt, darunter ${G.clubs[s[0]].name}, ${G.clubs[s[1]].name} und ${G.clubs[pots[0][0]] === G.clubs[s[0]] ? G.clubs[s[2]].name : G.clubs[pots[0][0]].name}.`); if (my && T.includes(my.id)) { const g = gr.find(x => x.includes(my.id)); news('spiel', `Wir sind bei der Klub-WM dabei! Unsere Gruppe: ${g.filter(x => x !== my.id).map(x => G.clubs[x].name).join(', ')}.`); }
}
const wpTab = (C, g) => g.map(id => ({ id, p: C.tab[id][0], gd: C.tab[id][1] - C.tab[id][2], gf: C.tab[id][1], w: C.tab[id][3], sp: C.tab[id][4] })).sort((a, b) => b.p - a.p || b.gd - a.gd || b.gf - a.gf || ((G.clubs[b.id] || {}).str || 0) - ((G.clubs[a.id] || {}).str || 0));
function wpResult(C, R, m) { // Gruppenspiel eintragen, K.-o.-Spiel entscheiden
  if (R.lp) { const h = C.tab[m[0]], a = C.tab[m[1]]; h[1] += m[2]; h[2] += m[3]; a[1] += m[3]; a[2] += m[2]; h[4]++; a[4]++; const [x, y] = m[2] > m[3] ? [3, 0] : m[2] < m[3] ? [0, 3] : [1, 1]; h[0] += x; a[0] += y; if (x === 3) h[3]++; if (y === 3) a[3]++; cupPay(G.clubs[m[0]], x === 3 ? WP_PRIZE.w : x ? WP_PRIZE.d : 0, 'intl'); cupPay(G.clubs[m[1]], y === 3 ? WP_PRIZE.w : y ? WP_PRIZE.d : 0, 'intl'); return null; }
  if (m[2] === m[3]) { m[6] = koDecide(m); return m[6]; } m[6] = { w: m[2] > m[3] ? m[0] : m[1] }; return m[6];
}
function wpWeiter(k, C) {
  const my = myClub(); const last = C.rounds[C.rounds.length - 1]; if (C.rounds.some(r => !roundDone(r))) return;
  if (last.final) { const w = koWinner(last.m[0]); C.win = w; const lo = last.m[0][0] === w ? last.m[0][1] : last.m[0][0]; if (k === 'KWM') cupPay(G.clubs[w], WP_PRIZE.win, 'intl'); else { cupPay(G.clubs[w], 4.6e6, 'intl'); cupPay(G.clubs[lo], 3.7e6, 'intl'); } G.wps = G.wps || []; G.wps.unshift([k, ymd(G.day)[0], G.clubs[w].name]); if (G.wps.length > 24) G.wps.length = 24; news('liga', `${G.clubs[w].name} ist ${k === 'KWM' ? 'Klub-Weltmeister' : 'Sieger des Interkontinentalpokals'}! Im Finale unterlag ${G.clubs[lo].name}.`); if (my && w === my.id) cupWinMedia(k); return; }
  const od = ['r16', 'qf', 'sf', 'f'], tg = [20, 24, 27, 30]; let pairs, st;
  if (last.lp) { const Q = C.gr.map(g => wpTab(C, g).slice(0, 2).map(t => t.id)); if (my && C.alive.includes(my.id) && !Q.flat().includes(my.id)) news('spiel', 'Klub-WM: Das Aus nach der Gruppenphase. Der Urlaub ruft.'); pairs = [[0, 1], [2, 3], [4, 5], [6, 7]].map(([a, b]) => [Q[a][0], Q[b][1]]).concat([[1, 0], [3, 2], [5, 4], [7, 6]].map(([a, b]) => [Q[a][0], Q[b][1]])); st = 'r16'; }
  else { const w = last.m.map(koWinner); if (my && last.m.some(m => m.includes(my.id)) && !w.includes(my.id)) news('spiel', `Klub-WM: Das Aus im ${ROUND_N[last.ko]}.`); st = od[od.indexOf(last.ko) + 1]; pairs = []; for (let i = 0; i < w.length; i += 2) pairs.push([w[i], w[i + 1]]); }
  for (const id of pairs.flat()) cupPay(G.clubs[id], WP_PRIZE[st], 'intl'); C.alive = pairs.flat(); C.st = st; const R = { d: Math.max(G.day + 1, dayOf(C.y, 6, tg[od.indexOf(st)] - (st === 'f' ? 1 : 0))), n: ROUND_N[st], ko: st, final: st === 'f', m: [] }; pairs.forEach(([a, b], i) => R.m.push([a, b, null, null, st === 'r16' ? i >> 2 : 0, [1080, 1260][i % 2], null, 1])); C.rounds.push(R);
}
function wpTag() { if (!G.fe || !G.cups) return; const [y, m, d] = ymd(G.day); if (m === 12 && d === 2) wpIkp(); if (m === 6 && d === 2 && wpDran(y)) wpKwm(); }
function wpHtml(k) { // Ansicht: Gruppen und Runden, dazu die Siegerliste
  const C = G.cups[k], my = myClub(); let h = ''; if (C.gr) h += `<h2>${C.gn ? 'Ligaphase' : 'Gruppen'}</h2>` + C.gr.map((g, i) => [g, i]).sort((a, b) => my && C.v2 ? b[0].includes(my.id) - a[0].includes(my.id) : 0).map(([g, i]) => `<div class="card" style="padding:6px 8px"><div class="tiny" style="padding:2px">${C.gn ? 'Region ' + C.gn[i] : 'Gruppe ' + 'ABCDEFGH'[i]}</div><table>${wpTab(C, g).map((t, j) => `<tr class="tap ${my && t.id === my.id ? 'me' : ''}" data-c="${t.id}"><td class="zone" style="background:${j < (C.q || 2) ? '#2ee59d' : 'transparent'}"></td><td class="l"><div class="row" style="gap:6px">${badge(kpClub(t.id), 'sm')}<span>${esc(kpClub(t.id).name)}</span></div></td><td>${t.sp}</td><td>${t.gd > 0 ? '+' : ''}${t.gd}</td><td><b>${t.p}</b></td></tr>`).join('')}</table></div>`).join('');
  const S = (G.wps || []).filter(x => x[0] === k); return (C.v2 && C.st === 'lp' ? h + roundsHtml(C, my, false) : roundsHtml(C, my, false) + h) + (S.length ? `<h2>Bisherige Sieger</h2><div class="card list">${S.map(x => `<div class="it"><span class="tiny" style="width:44px">${x[1]}</span><b class="sp small">${esc(x[2])}</b></div>`).join('')}</div>` : '');
}
