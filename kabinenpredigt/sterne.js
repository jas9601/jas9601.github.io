// Kabinenpredigt – Sterne statt Gesamtstärke: Fähigkeit und Potenzial im Verhältnis zur eigenen Mannschaft. Zahlen gibt es nur mit Editor.
'use strict';
let _sr = null;
// Maßstab: Schnitt der besten Elf des eigenen Vereins = drei Sterne; ohne Verein zählt die ganze Fußballwelt
function sternRef() { const my = typeof G !== 'undefined' && G ? myClub() : null; if (!my) return null; const k = my.id + ':' + G.day + ':' + my.players.length; if (_sr && _sr.k === k) return _sr.v; const L = my.players.map(i => G.players[i]).filter(Boolean).map(ovr).sort((a, b) => b - a).slice(0, 11); const v = L.length ? L.reduce((a, b) => a + b, 0) / L.length : my.str; _sr = { k, v }; return v; }
const sternN = v => { const r = sternRef(); return clamp(Math.round((r == null ? (v - 35) / 10 : 3 + (v - r) / 5) * 2) / 2, 0.5, 5); };
const sternV = n => { const r = sternRef(); return r == null ? 35 + n * 10 : r + (n - 3) * 5; }; // Sterne → Stärke (für Filter)
const sternTxt = n => sternBar(n, 0); // halbe Sterne halb gefüllt; liefert HTML
const edZahl = () => !!(typeof G !== 'undefined' && G && G.settings && G.settings.editor);
const abTxt = v => !v ? '–' : edZahl() ? String(v) : sternTxt(sternN(v));
// Silber = Nachwuchswertung: Wer bei den Profis unter einem Stern läge, wird mit der eigenen Jugend verglichen
let _sj = null;
function jugendRef() { const my = myClub(); const r = sternRef(); if (!my || r == null) return 45; const k = my.id + ':' + G.day; if (_sj && _sj.k === k) return _sj.v; const L = [...(my.u19 || []), ...(my.u17 || [])].map(i => G.players[i]).filter(Boolean).map(ovr).sort((a, b) => b - a).slice(0, 11); const v = Math.min(r - 14, L.length >= 11 ? L.reduce((a, b) => a + b, 0) / 11 : r - 20); _sj = { k, v }; return v; }
const rund = x => clamp(Math.round(x * 2) / 2, 0.5, 5);
const istSilber = v => { const r = sternRef(); return r != null && 3 + (v - r) / 5 < 0.75; };
const silberN = v => rund(3 + (v - jugendRef()) / 5);
const formPlus = p => clamp(((p.form == null ? 50 : p.form) - 50) * 0.06, -2.5, 2.5); // gute Form hebt um bis zu einen halben Stern
// Sternzeile: Gold oder Silber bis lo, weiß bis hi (unsicher bzw. optimale Entwicklung)
function sternBar(lo, hi, silber, gross) { const w = n => n * 20 + '%'; return `<span class="stern${silber ? ' si' : ''}${gross ? ' gr' : ''}" aria-label="${String(lo).replace('.', ',')}${hi > lo ? ' bis ' + String(hi).replace('.', ',') : ''} ${silber ? 'silberne ' : ''}Sterne">★★★★★${hi > lo ? `<i class="bl" style="width:${w(hi)}">★★★★★</i>` : ''}<i style="width:${w(lo)}">★★★★★</i></span>`; }
// lo und hi als Stärke: Reicht schon das Mindeste für die Profis, ist die Zeile golden, sonst silbern
function sternZeile(lo, hi, gross, silber) { const si = silber != null ? silber : istSilber(lo); const f = si ? silberN : sternN; return sternBar(f(lo), f(Math.max(lo, hi)), si, gross); }
function sternBox(v, vag) { return `<span class="ovr stb">${vag ? sternZeile(v - 3, v + 3) : sternZeile(v, v)}</span>`; }
// Was wir über das Potenzial wissen (als Stärke von–bis): eigene Spieler gut, gescoutete ordentlich, fremde kaum
function potSpanne(p) {
  const o = ovrAt(p, p.pos), own = isMineOrg(p), r = G.reps && G.reps[p.id], ag = age(p, G.season); let lo, hi;
  if (ag >= 29) { lo = hi = Math.max(o, Math.min(p.pot, o + 1)); } else if (r) [lo, hi] = r.pot; else { const w = (own ? 5 + (100 - (p.cha || 50)) / 25 : 13) * (ag <= 19 ? 1.3 : ag <= 23 ? 1 : 0.55); const m = Math.max(p.pot, o) + (hashP(p.id, 311) - 0.5) * w * 0.8; lo = m - w / 2; hi = m + w / 2; }
  return [lo, hi];
}
function sterneVon(p) { // [Fähigkeit von, bis, Potenzial von, bis] mit Form
  const f = formPlus(p), own = isMineOrg(p) || knOf(p) >= 98; let a, b; if (own) a = b = ovrAt(p, p.pos) + f; else { const e = estOvr(p), w = Math.min(6, (e.hi - e.lo) / 2); a = e.e + f - w; b = e.e + f + w; } const [c, d] = potSpanne(p); const x = Math.max(c, a), y = Math.max(d, x); return [a, b, x, y]; }
function sternePaar(p, gross) { const [a, b, c, d] = sterneVon(p); return `<span class="ovr stb${gross ? ' gr' : ''}">${sternZeile(a, b, gross)}${sternZeile(c, d, gross)}</span>`; }
function sterneKarte(p, own, rp) {
  const [a, b, c, d] = sterneVon(p); const si = istSilber(a) || istSilber(c);
  return `<div class="card" style="margin:10px 0 0;padding:10px 12px"><div class="grid2"><div><div class="tiny">Fähigkeit${p.form >= 62 ? ' <span style="color:var(--acc)">▲ Form</span>' : p.form <= 38 ? ' <span style="color:var(--red)">▼ Form</span>' : ''}</div>${sternZeile(a, b, 1)}</div><div><div class="tiny">Potenzial${own ? '' : rp ? ' (Scout)' : ' (Hörensagen)'}</div>${sternZeile(c, d, 1)}</div></div>
  <details class="tiny muted" style="margin-top:4px"><summary>Was heißt das?</summary><div style="margin-top:4px;line-height:1.5"><b style="color:#f6c453">Gold:</b> im Vergleich zu deiner ersten Mannschaft, drei Sterne = Niveau deiner Stammelf. Holst du Topstars, sinken die Sterne der anderen, ohne dass sie schlechter werden.<br><b style="color:#b9c4d2">Silber:</b> Nachwuchswertung. Reicht es für die Profis, wird daraus Gold.<br><b style="color:#fff">Weiß:</b> Spanne zwischen Mindestem und Bestem, beim Potenzial die optimale Entwicklung. Scouting und Spielzeit machen sie kleiner.<br>Die Form zieht die Fähigkeit um bis zu einen halben Stern nach oben oder unten.</div></details></div>`;
}
// Gewöhnung an Positionen als Kreise wie auf der Taktiktafel
function posKreise(p, ev) { const L = POS.filter(x => (x === 'TW') === (p.pos === 'TW')).map(x => [x, ev(ovrAt(p, x), 60 + POS.indexOf(x)).e]); const mx = Math.max(...L.map(x => x[1])); const ST = [['Stammposition', '#2ee59d', 100], ['sehr gut', '#9be15d', 80], ['brauchbar', '#f6c453', 55], ['ungewohnt', '#ff9f43', 35], ['fremd', '#ff6b6b', 15]]; return L.map(([x, v]) => { const d = mx - v; const k = x === p.pos ? 0 : d <= 2 ? 1 : d <= 7 ? 2 : d <= 14 ? 3 : 4; return [x, ST[k], k]; }).sort((a, b) => a[2] - b[2]).map(([x, [n, c, w]]) => `<div class="col" style="align-items:center;gap:4px;width:62px"><span style="width:26px;height:26px;border-radius:50%;background:conic-gradient(${c} ${w}%,rgba(255,255,255,.1) 0)"></span><b class="small">${x}</b><span class="tiny" style="text-align:center">${n}</span></div>`).join(''); }
// Schlüsselwerte einer Position: die fünf wichtigsten Fähigkeiten
const _key = {};
const keyAttr = pos => _key[pos] = _key[pos] || W[pos].map((w, i) => [w, i]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).slice(0, 5).map(x => x[1]);
// Vergleichsbericht mit einem eigenen Spieler auf derselben Position
function vergleichSheet(p, mit) {
  const my = myClub(); if (!my) return; const K = my.players.map(i => G.players[i]).filter(q => q && q !== p).sort((a, b) => (b.pos === p.pos) - (a.pos === p.pos) || ovrAt(b, p.pos) - ovrAt(a, p.pos)); const q = mit || K[0]; if (!q) return;
  const val = (x, i) => { const own = isMineOrg(x) || knOf(x) >= 98 || edZahl(); return own ? { lo: Math.round(x.a[i]), hi: Math.round(x.a[i]), e: x.a[i] } : estVal(x, x.a[i], i); }; const ks = new Set(keyAttr(p.pos)); const I = W[p.pos].map((w, i) => [w, i]).filter(x => x[0]).sort((a, b) => b[0] - a[0]).map(x => x[1]); let vor = [], nach = [];
  const zeilen = I.map(i => { const a = val(p, i), b = val(q, i); const d = a.e - b.e; if (ks.has(i) && Math.abs(d) >= 5) (d > 0 ? vor : nach).push(ATTR[i][1]); const t = x => x.lo === x.hi ? x.lo : x.lo + '–' + x.hi; return `<div class="day" style="padding:6px 0"><b style="width:62px;color:${d >= 4 ? 'var(--acc)' : 'inherit'}">${t(a)}</b><span class="sp small" style="text-align:center">${ks.has(i) ? '🔑 ' : ''}${ATTR[i][1]}</span><b style="width:62px;text-align:right;color:${d <= -4 ? 'var(--acc)' : 'inherit'}">${t(b)}</b></div>`; }).join('');
  const box = document.createElement('div'); box.className = 'sheet'; const kopf = x => `<div class="col" style="flex:1;align-items:center;text-align:center;min-width:0"><b class="small">${esc(pname(x))}</b><span class="tiny">${age(x, G.season)} J. · ${x.pos}</span>${sternePaar(x)}</div>`;
  box.innerHTML = `<div class="box"><div class="grab"></div><h2 style="margin-top:0">Vergleich als ${esc(POS_NAME[p.pos])}</h2><div class="row" style="align-items:flex-start">${kopf(p)}<b class="tiny" style="padding-top:8px">vs.</b>${kopf(q)}</div><div class="day"><span class="sp small">Vergleichen mit</span><select id="vgl">${K.map(x => `<option value="${x.id}" ${x === q ? 'selected' : ''}>${x.pos} · ${esc(pname(x))}</option>`).join('')}</select></div>
  <div class="card small">${vor.length || nach.length ? `${vor.length ? `${esc(p.ln)} ist besser bei: <b>${vor.join(', ')}</b>. ` : ''}${nach.length ? `${esc(q.ln)} ist besser bei: <b>${nach.join(', ')}</b>.` : ''}` : 'Bei den Schlüsselwerten nehmen sich die beiden fast nichts.'}</div><div class="card">${zeilen}</div><div class="tiny" style="margin:0 4px 8px">🔑 = Schlüsselwerte dieser Position</div><button class="btn" id="vgx">Schließen</button></div>`;
  document.body.appendChild(box); box.onclick = e => { if (e.target === box || e.target.id === 'vgx') box.remove(); }; box.querySelector('#vgl').onchange = e => { box.remove(); vergleichSheet(p, G.players[+e.target.value]); };
}
// Mannschaften: drei Sterne = Ligaschnitt
function teamStern(v, mittel) { return clamp(Math.round((3 + (v - mittel) / 4) * 2) / 2, 0.5, 5); }
function teamBox(v, mittel) { return edZahl() ? ovrBox(Math.round(v)) : `<span class="ovr stb">${sternBar(teamStern(v, mittel))}</span>`; }
const ligaMittel = c => { const L = c && c.league && G.leagues[c.league] ? G.leagues[c.league].teams.map(i => G.clubs[i]).filter(Boolean) : null; return L && L.length ? L.reduce((s, x) => s + x.str, 0) / L.length : 72; };
function elfAnzeige(c, xiAvg) { return edZahl() ? `<b style="font-size:20px">${xiAvg.toFixed(1).replace('.', ',')}</b>` : sternBar(teamStern(xiAvg, ligaMittel(c)), 0, 0, 1) + '<div class="tiny">im Vergleich zur Liga</div>'; }
