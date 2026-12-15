// Kabinenpredigt – Startseite als Fußball-Feed (wie eine Sport-App): Aufmacher, Transfer-Update, Liga, Zahlen, aus aller Welt, Stimmung – Aufgaben weiter unten
'use strict';

const HF = { tr: '#f5c518', liga: '#4aa3ff', stat: '#b388ff', welt: '#26c6da', fan: '#ff7043', ana: '#2ee6a0', boul: '#ff4d6d' };
const hfSec = (title, col, extra) => `<div class="row" style="margin:18px 2px 8px;align-items:center"><span style="width:4px;height:18px;border-radius:2px;background:${col};margin-right:8px"></span><b style="font-size:15px;letter-spacing:.3px" class="sp">${title}</b>${extra || ''}</div>`;
const hfTag = (t, col) => `<span style="display:inline-block;font-size:10px;font-weight:800;letter-spacing:.6px;padding:2px 7px;border-radius:4px;background:${col};color:${lum(col) > 0.6 ? '#111' : '#fff'}">${t}</span>`;
const hfChip = c => { const bg = (c && c.c1) || '#333'; return `<span style="display:inline-block;min-width:34px;padding:1px 3px;border-radius:5px;font-size:11px;font-weight:800;text-align:center;background:${bg};color:${lum(bg) > 0.6 ? '#111' : '#fff'};border-bottom:2px solid ${(c && c.c2) || bg}">${esc(((c && c.short) || '?').slice(0, 4).toUpperCase())}</span>`; };

// 1) Aufmacher: das nächste Spiel in Vereinsfarben
function hfHero(my) {
  const nm = nextMatchOf(my.id, G.day); const pl = placeOf(my.id);
  if (!nm) return `<div class="card" style="background:linear-gradient(135deg,${my.c1},#111 80%);color:#fff"><div class="tiny" style="opacity:.8">SOMMERPAUSE</div><b style="font-size:18px">Die Liga ruht – der Transfermarkt nicht.</b></div>`;
  const home = nm.m[0] === my.id; const opp = club(home ? nm.m[1] : nm.m[0]); const days = nm.d - G.day; const op = placeOf(opp.id);
  const form = cid => { const lid = club(cid).league; if (!lid || !G.leagues[lid]) return ''; const r = table(lid).find(x => x.id === cid); return r ? r.form.slice(-5).map(f => `<span style="display:inline-block;width:14px;height:14px;border-radius:3px;margin-right:2px;font-size:9px;line-height:14px;text-align:center;font-weight:800;background:${f === 'S' ? '#2ee6a0' : f === 'N' ? '#ff4d6d' : '#9aa4b2'};color:#111">${f}</span>`).join('') : ''; };
  const H = home ? my : opp, A = home ? opp : my;
  const col = lum(my.c1) <= 0.6 ? my.c1 : lum(my.c2 || '#000') <= 0.6 ? my.c2 : '#2b3a55';
  const lbl = (typeof rLabel === 'function' ? rLabel(nm.lid, nm.r) : (nm.r + 1) + '. Spieltag') + (isCupL(nm.lid) ? ' · ' + lgName(nm.lid) : '');
  return `<button class="card tap" id="hfnext" style="width:100%;text-align:left;padding:14px;background:linear-gradient(135deg,${col} 0%,${col} 30%,#0d1117 100%);color:#fff;border:0;border-top:4px solid ${my.c1}">
    <div class="row tiny" style="opacity:.9"><span class="sp">${esc(lbl)}</span><span>${days === 0 ? '🔥 HEUTE' : days === 1 ? 'MORGEN' : 'in ' + days + ' Tagen'}</span></div>
    <div class="row" style="margin:12px 0 8px;align-items:center"><div class="col" style="align-items:center;width:38%;gap:6px">${badge(H, 'lg')}<b class="small" style="text-align:center">${esc(H.name)}</b>${placeOf(H.id) ? `<span class="tiny" style="opacity:.8">${ord(placeOf(H.id))} Platz</span>` : ''}<div>${form(H.id)}</div></div>
      <div class="sp col" style="align-items:center"><b style="font-size:26px">${timeTxt(nm.t)}</b><span class="tiny" style="opacity:.8">${fmtDate(nm.d)}</span></div>
      <div class="col" style="align-items:center;width:38%;gap:6px">${badge(A, 'lg')}<b class="small" style="text-align:center">${esc(A.name)}</b>${placeOf(A.id) ? `<span class="tiny" style="opacity:.8">${ord(placeOf(A.id))} Platz</span>` : ''}<div>${form(A.id)}</div></div></div>
    ${typeof vsDuelTxt === 'function' && vsDuelTxt(nm.m[0], nm.m[1]) ? `<div class="tiny" style="opacity:.85;text-align:center">${esc(vsDuelTxt(nm.m[0], nm.m[1]))}</div>` : ''}</button>`;
}
// 2) Schlagzeilen-Karussell
function hfHeadlines(my) {
  const out = [];
  const arts = (G.md && G.md.arts) || [];
  const rub = a => a.kd === 'analyse' ? ['ANALYSE', HF.ana] : a.kd === 'bericht' ? ['SPIELBERICHT', HF.liga] : a.kd === 'boul' ? ['EXKLUSIV', HF.boul] : a.kd === 'geruecht' ? ['GERÜCHT', HF.tr] : a.kd === 'liga' ? ['SPIELTAG', HF.stat] : ['LOKALES', HF.fan];
  for (const a of arts.slice(0, 8)) { const [t, c] = rub(a); out.push({ t, c, h: a.h, s: a.s || '', o: a.o, art: a.id, d: a.d }); }
  const T = G.tw; if (T) {
    const off = T.off.find(o => G.day - o.d <= 10); if (off) out.splice(1, 0, { t: 'OFFIZIELL', c: HF.tr, h: `${off.n} wechselt zu ${G.clubs[off.t] ? G.clubs[off.t].name : '?'}`, s: off.fee ? (off.und ? 'Ablöse: Stillschweigen vereinbart' : `Ablöse rund ${money(off.fee)}`) : 'ablösefrei', tw: 'off', d: off.d });
    const hot = T.r.filter(r => !r.e).sort((a, b) => b.pct - a.pct)[0]; if (hot && G.players[hot.pid]) { const p = G.players[hot.pid]; out.splice(2, 0, { t: 'TRANSFER-GERÜCHT', c: HF.tr, h: `${p.fn} ${p.ln} vor Wechsel zu ${G.clubs[hot.to] ? G.clubs[hot.to].name : '?'}?`, s: `${TW_STAGE_TXT(hot)} · ${hot.pct} % der Community glauben dran`, tw: 'rum', d: hot.d }); }
  }
  if (!out.length) return '';
  return `<div style="display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:6px;margin:0 -2px">${out.slice(0, 7).map((x, i) => `<button class="card tap" ${x.art ? `data-hfa="${x.art}"` : `data-hft="${x.tw}"`} style="flex:0 0 82%;scroll-snap-align:start;text-align:left;margin:0;min-height:128px;display:flex;flex-direction:column;justify-content:space-between;border-top:4px solid ${x.c}">
      <div>${hfTag(x.t, x.c)}<b style="display:block;margin-top:8px;font-size:${i === 0 ? 18 : 16}px;line-height:1.2">${esc(x.h)}</b><div class="tiny muted" style="margin-top:4px">${esc(x.s)}</div></div>
      <div class="tiny muted" style="margin-top:6px">${x.o ? esc(x.o) + ' · ' : ''}${fmtDate(x.d)}</div></button>`).join('')}</div>`;
}
const TW_STAGE_TXT = R => typeof TW_ST !== 'undefined' ? TW_ST[R.s] : '';
// 3) Transfer-Update (gelb)
function hfTransfers() {
  const T = G.tw; if (!T || (!T.b.length && !T.r.length)) return '';
  const blog = T.b.slice(0, 5); const rum = T.r.filter(r => !r.e).sort((a, b) => b.pct - a.pct).slice(0, 4);
  return `${hfSec('🔴 TRANSFER-UPDATE', HF.tr, `<button class="chip" id="hftw" style="padding:4px 10px">Alles ›</button>`)}
   <div class="card" style="border-left:4px solid ${HF.tr}">${blog.map(e => `<div class="row" style="align-items:flex-start;gap:10px;margin:6px 0"><b class="tiny" style="min-width:38px;color:${HF.tr}">${twClock(e.t)}</b><div class="small sp" style="line-height:1.4">${esc(e.x)}</div></div>`).join('')}</div>
   ${rum.length ? `<div class="card">${rum.map(R => { const p = G.players[R.pid]; if (!p) return ''; return `<button class="tap" data-p="${p.id}" style="display:block;width:100%;text-align:left;background:none;border:0;color:inherit;padding:6px 0"><div class="row"><span class="small sp"><b>${esc(p.fn + ' ' + p.ln)}</b> <span class="tiny muted">${esc(SHORTN(R.from))} → ${esc(SHORTN(R.to))}</span></span><b style="color:${HF.tr}">${R.pct} %</b></div><div style="height:5px;border-radius:3px;background:var(--line);margin-top:4px"><div style="height:5px;border-radius:3px;width:${R.pct}%;background:${HF.tr}"></div></div></button>`; }).join('')}</div>` : ''}`;
}
// 4) Deine Liga
function hfLeague(my) {
  const lid = my.league; if (!lid || !G.leagues[lid]) return ''; const tb = table(lid); const n = tb.length; const mi = tb.findIndex(r => r.id === my.id);
  const show = new Set([0, 1, 2, 3, 4, n - 3, n - 2, n - 1, mi - 1, mi, mi + 1].filter(i => i >= 0 && i < n));
  let prev = -1; const rows = [];
  [...show].sort((a, b) => a - b).forEach(i => { if (prev >= 0 && i > prev + 1) rows.push('<tr><td colspan="5" class="tiny muted" style="text-align:center">···</td></tr>'); const r = tb[i]; const c = club(r.id); rows.push(`<tr class="tap ${r.id === my.id ? 'me' : ''}" data-c="${r.id}"><td>${i + 1}</td><td class="l" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:170px">${hfChip(c)} ${esc(SHORTN(c.id))}</td><td>${r.sp}</td><td>${r.tf - r.tg > 0 ? '+' : ''}${r.tf - r.tg}</td><td><b>${r.pk}</b></td></tr>`); prev = i; });
  const L = G.leagues[lid]; let ri = -1; L.rounds.forEach((R, i) => { if (R.m.some(m => m[2] != null)) ri = i; });
  const R = ri >= 0 ? L.rounds[ri] : null; const N = L.rounds.find(R2 => R2.m.some(m => m[2] == null));
  const tile = m => `<div style="display:flex;align-items:center;justify-content:space-between;gap:4px;padding:6px;border-radius:10px;border:1px solid ${m[0] === my.id || m[1] === my.id ? HF.liga : 'var(--line)'};background:var(--bg2)">${hfChip(club(m[0]))}<b style="font-size:14px">${m[2] != null ? m[2] + ':' + m[3] : '-:-'}</b>${hfChip(club(m[1]))}</div>`;
  return `${hfSec('📊 ' + esc(lgName(lid)).toUpperCase(), HF.liga, `<button class="chip" id="hfliga" style="padding:4px 10px">Tabelle ›</button>`)}
   <div class="card" style="padding:6px 8px"><table><tr><th>#</th><th class="l">Verein</th><th>Sp</th><th>Diff</th><th>Pkt</th></tr>${rows.join('')}</table></div>
   ${R ? `<div class="tiny muted" style="margin:8px 4px 4px">${ri + 1}. Spieltag</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:6px">${R.m.map(tile).join('')}</div>` : ''}
   ${N && N !== R ? `<div class="tiny muted" style="margin:10px 4px 4px">Als Nächstes: ${L.rounds.indexOf(N) + 1}. Spieltag · ${fmtDate(N.d)}</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:6px">${N.m.map(tile).join('')}</div>` : ''}`;
}
// 5) Zahlen & Fakten
function hfFacts(my) {
  const lid = my.league; if (!lid || !G.leagues[lid]) return ''; const tiles = [];
  const t = (ic, k, v, s, col, pid) => tiles.push(`<button class="card tap" ${pid ? `data-p="${pid}"` : ''} style="margin:0;text-align:left;border-top:3px solid ${col}"><div class="tiny muted">${ic} ${k}</div><b style="display:block;font-size:20px;margin:4px 0 2px">${v}</b><div class="tiny">${s}</div></button>`);
  const sc = scorers(lid, 1)[0]; if (sc && sc.st.g) t('⚽', 'Torjäger', sc.st.g + (sc.st.g === 1 ? ' Tor' : ' Tore'), esc(pname(sc)) + ' · ' + esc(SHORTN(sc.club)), HF.stat, sc.id);
  const ps = []; for (const cid of G.leagues[lid].teams) for (const id of G.clubs[cid].players) { const p = G.players[id]; if (p && p.st.rn >= 4) ps.push(p); }
  const best = ps.sort((a, b) => b.st.rt / b.st.rn - a.st.rt / a.st.rn)[0]; if (best && typeof mdNote === 'function') t('⭐', 'Bester Notenschnitt', mdNote(best.st.rt / best.st.rn).toLocaleString('de-DE', { minimumFractionDigits: 1 }), esc(pname(best)) + ' · ' + esc(SHORTN(best.club)), HF.ana, best.id);
  const tb = table(lid); let ser = null; for (const r of tb) { const f = r.form.slice().reverse(); let u = 0; while (u < f.length && f[u] !== 'N') u++; let w = 0; while (w < f.length && f[w] !== 'S') w++; if (u >= 4 && (!ser || u > ser.n)) ser = { id: r.id, n: u, k: 'ungeschlagen' }; if (w >= 4 && (!ser || w > ser.n)) ser = { id: r.id, n: w, k: 'ohne Sieg' }; }
  if (ser) t('📈', 'Serie', ser.n + ' Spiele', esc(SHORTN(ser.id)) + ' ' + ser.k, HF.fan);
  const S = G.sp; if (S && S.pv && Object.keys(S.pv).length) { let bp = null, bd = 0; for (const id in S.mv) { const d = S.mv[id] - (S.pv[id] || S.mv[id]); if (d > bd && G.players[id]) { bd = d; bp = G.players[id]; } } if (bp) t('💶', 'Marktwert-Gewinner', '+' + money(bd * 1e4), esc(pname(bp)), HF.tr, bp.id); }
  const tg = G.leagues[lid].rounds.reduce((s, R) => s + R.m.reduce((x, m) => x + (m[2] != null ? m[2] + m[3] : 0), 0), 0); const sp = G.leagues[lid].rounds.reduce((s, R) => s + R.m.filter(m => m[2] != null).length, 0);
  if (sp) t('🥅', 'Tore pro Spiel', (tg / sp).toFixed(2).replace('.', ','), `${tg} Tore in ${sp} Spielen`, HF.liga);
  return tiles.length ? `${hfSec('🔢 ZAHLEN & FAKTEN', HF.stat, `<button class="chip" id="hfstat" style="padding:4px 10px">Statistiken ›</button>`)}<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${tiles.join('')}</div>` : '';
}
// 6) Aus aller Welt: die fünf Topligen
function hfWorld() {
  const L5 = ['BL1', 'PL', 'LL', 'SA', 'L1'].filter(l => G.leagues[l]);
  const rows = L5.map(lid => { const tb = table(lid); if (!tb.length) return ''; const a = tb[0], b = tb[1]; const L = G.leagues[lid]; let last = null; for (const R of L.rounds) for (const m of R.m) if (m[2] != null) last = m;
    let big = null; for (const R of L.rounds) { if (!R.m.some(m => m[2] != null)) continue; const ms = R.m.filter(m => m[2] != null); if (ms.length) big = ms.sort((x, y) => (y[2] + y[3]) - (x[2] + x[3]))[0]; }
    const sc = scorers(lid, 1)[0];
    return `<div class="it" style="display:block"><div class="row"><b class="small sp">${esc(lgName(lid))}</b>${a.sp ? `<span class="tiny">${badge(club(a.id), 'sm')}</span>` : ''}</div>
      <div class="tiny" style="margin-top:3px">${a.sp ? `Spitze: <b>${esc(club(a.id).name)}</b> (${a.pk} Pkt.${b ? `, ${a.pk - b.pk ? (a.pk - b.pk) + ' vor ' : 'punktgleich mit '}${esc(club(b.id).short)}` : ''})` : 'Saison noch nicht gestartet'}</div>
      ${big ? `<div class="tiny muted">Torreichstes Spiel zuletzt: ${esc(SHORTN(big[0]))} ${big[2]}:${big[3]} ${esc(SHORTN(big[1]))}</div>` : ''}${sc && sc.st.g ? `<div class="tiny muted">Torjäger: ${esc(pname(sc))} (${sc.st.g})</div>` : ''}</div>`; }).join('');
  let eu = '';
  if (G.cups && typeof CUPS !== 'undefined') { for (const k of ['UCL', 'UEL', 'UECL']) { const C = G.cups[k]; if (!C || !C.rounds) continue; let lastM = []; for (const R of C.rounds) { const ms = R.m.filter(m => m[2] != null); if (ms.length) lastM = ms; } if (lastM.length) eu += `<div class="it" style="display:block"><b class="small">${esc(CUPS[k].n)}</b><div class="tiny" style="margin-top:3px">${lastM.slice(-4).map(m => `${esc(SHORTN(m[0]))} ${m[2]}:${m[3]} ${esc(SHORTN(m[1]))}`).join(' · ')}</div></div>`; } }
  return `${hfSec('🌍 AUS ALLER WELT', HF.welt)}<div class="card list">${rows}${eu}</div>`;
}
// 7) Stimmung & Social
function hfSocial() {
  const F = (G.md && G.md.feed) || []; const posts = F.slice(0, 3);
  return `${hfSec('💬 STIMMUNG & SOCIAL', HF.fan, G.md ? `<button class="chip" id="hffeed" style="padding:4px 10px">Feed ›</button>` : '')}${typeof moodCard === 'function' ? moodCard().replace(/^<h2>[^<]*<\/h2>/, '') : ''}${posts.length && typeof mdPostHtml === 'function' ? posts.map(mdPostHtml).join('') : ''}`;
}
function homeFeedHtml(my) {
  return `${hfHero(my)}${hfHeadlines(my)}${hfTransfers()}${hfLeague(my)}${hfFacts(my)}${hfWorld()}${hfSocial()}${hfSec('✅ BEI DIR ZU TUN', HF.ana)}`;
}
function bindHome() {
  if ($('#hfnext')) $('#hfnext').onclick = () => { UI.tab = 'kalender'; render(); window.scrollTo(0, 0); };
  if ($('#hftw')) $('#hftw').onclick = () => { UI.tab = 'markt'; UI.mkt = 'welt'; UI.twT = 'blog'; render(); window.scrollTo(0, 0); };
  if ($('#hfliga')) $('#hfliga').onclick = () => { UI.tab = 'liga'; UI.ligaMode = 'tab'; render(); window.scrollTo(0, 0); };
  if ($('#hfstat')) $('#hfstat').onclick = () => go(() => { UI.view = viewStats; });
  if ($('#hffeed')) $('#hffeed').onclick = () => go(() => { UI.mdTab = 'feed'; UI.view = viewMedien; });
  app.querySelectorAll('[data-hfa]').forEach(b => b.onclick = () => go(() => { UI.art = +b.dataset.hfa; UI.view = viewArticle; }));
  app.querySelectorAll('[data-hft]').forEach(b => b.onclick = () => { UI.tab = 'markt'; UI.mkt = 'welt'; UI.twT = b.dataset.hft; render(); window.scrollTo(0, 0); });
  app.querySelectorAll('[data-c]').forEach(b => { if (!b.onclick) b.onclick = () => go(() => { UI.clubView = b.dataset.c; UI.view = viewClub; }); });
  app.querySelectorAll('[data-p]').forEach(b => { if (!b.onclick) b.onclick = () => playerSheet(+b.dataset.p); });
  if (typeof mdBindFeed === 'function') mdBindFeed();
}
