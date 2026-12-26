// Kabinenpredigt – Ligenauswahl: Suche oder Kontinent → Land → Liga → Verein. Gilt für neue Karriere, Vereinssuche, Zuschauer und Editor.
'use strict';
const WA_K = { EU: 'Europa', SA: 'Südamerika', NA: 'Nordamerika', AS: 'Asien', AF: 'Afrika', OZ: 'Ozeanien' };
const waLand = l => (FERN_N[l] || ['', '', l])[2];
const waLiga = id => LEAGUES.find(l => l.id === id) || { id, name: FEL[id] ? auL(FEL[id].n) : id, short: id, land: FEL[id] ? FEL[id].land : '', tier: FEL[id] ? FEL[id].tier : 1 };
const waNorm = s => String(s).toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\b(ae|oe|ue)/g, m => m[0]).replace(/\s+/g, ' ').trim();
// Alle Ligen eines Landes, von oben nach unten. In einer laufenden Welt zählen nur Ligen, die es dort gibt.
function waLigen(land) {
  const L = LEAGUES.filter(l => l.land === land && (G ? G.leagues[l.id] || FEL[l.id] || CLUBS[l.id] && !/^RL/.test(l.id) : CLUBS[l.id] || l.fe || l.ol)).filter(l => !G || G.leagues[l.id] || (G.fe && G.fe.L[l.id]));
  return L.sort((a, b) => a.tier - b.tier || LEAGUES.indexOf(a) - LEAGUES.indexOf(b));
}
// Vereine einer Liga: [Name, Kürzel, Farbe 1, Farbe 2, Stärke, Schlüssel]; Schlüssel = Vereins-ID oder #Nummer der fernen Welt
function waVereine(id) {
  let R; if (G) { if (G.leagues[id]) R = G.leagues[id].teams.map(x => G.clubs[x]).filter(Boolean).map(c => [c.name, c.short, c.c1, c.c2, c.str, c.id]); else R = (G.fe && G.fe.L[id] || []).map(i => { const c = feC(i), v = feVoll(i); return v ? [v.name, v.short, v.c1, v.c2, v.str, v.id] : [c.n, feShort(c.n), c.c1, c.c2, feStr(i), '#' + i]; }); }
  else if (CLUBS[id]) R = CLUBS[id].map(d => [d[0], d[1], d[2], d[3], d[4], d[0]]);
  else R = (FEL[id] ? FEL[id].t0 : []).map(i => { const c = FEC[i]; return [c.n, feShort(c.n), c.c1, c.c2, c.b, c.n]; });
  return R.sort((a, b) => b[4] - a[4]);
}
function waZiel(id, i, n) { const l = waLiga(id); if (l.fe) { const z = auZiel(id, i + 1, n); if (z) return z; } return l.tier === 1 ? (i === 0 ? 'Meisterschaft' : i < 4 ? 'Champions League' : i < 7 ? 'Europapokal' : i < 11 ? 'Mittelfeld' : 'Klassenerhalt') : i < (l.tier >= 4 ? 2 : 3) ? 'Aufstieg' : i < 7 ? 'Oberes Drittel' : i < n - 6 ? 'Mittelfeld' : 'Klassenerhalt'; }
const waRuf = l => G && G.fe && G.fe.N[l] != null ? G.fe.N[l] : (FERN_N[l] || [0])[0];
let _waI = null;
function waIndex() { // Suchverzeichnis
  if (_waI && _waI.g === (G ? G.season + ':' + G.fe.sd : '')) return _waI.L; const L = []; for (const l in FERN_N) { const Z = waLigen(l); if (!Z.length) continue; L.push(['l', waNorm(waLand(l)), l]); for (const z of Z) { L.push(['g', waNorm(z.name), z.id, l]); for (const v of waVereine(z.id)) L.push(['v', waNorm(v[0]), v, z.id, l]); } } _waI = { g: G ? G.season + ':' + G.fe.sd : '', L }; return L;
}
function waSuche(q) { const w = waNorm(q).split(' ').filter(Boolean); if (!w.length) return []; const r = { l: 0, g: 1, v: 2 }; return waIndex().filter(x => w.every(t => x[1].includes(t))).map(x => [x, (x[1].startsWith(w[0]) ? 0 : (' ' + x[1]).includes(' ' + w[0]) ? 0.3 : 2) + r[x[0]] * 0.4 - (x[0] === 'v' ? x[2][4] / 200 : 0)]).sort((a, b) => a[1] - b[1]).slice(0, 40).map(x => x[0]); }
const waStern = r => `<span class="tiny" style="color:#f6c453;letter-spacing:1px">${feStern(r)}</span>`;
/* S = Zustand { q, k, l, id }, O = { liga(id): Liga wurde gewählt (sonst Vereinsliste), verein(v, id): Verein wurde gewählt, darf(id): Liga anzeigen? } */
function waHtml(S, O) {
  const tr = O.treffer || (() => true);
  const suche = `<div class="row" style="gap:8px;margin-bottom:10px"><input id="waq" type="search" autocomplete="off" placeholder="🔎 Verein, Liga oder Land" value="${esc(S.q || '')}" style="flex:1"></div>`;
  return suche + `<div id="wab">${waBody(S, O)}</div>`;
}
function waLandZeile(l) { const Z = waLigen(l), n = Z.length; return `<button class="it tap" style="width:100%;text-align:left" data-wl="${l}"><span style="font-size:22px">${feFl(l)}</span><div class="sp col"><b>${esc(waLand(l))}</b><span class="tiny">${n === 1 ? esc(Z[0].name) : `${esc(Z[0].name)} und ${n - 1} weitere`}</span></div>${waStern(waRuf(l))}</button>`; }
function waLigaZeile(z, land) { const V = waVereine(z.id); return `<button class="it tap" style="width:100%;text-align:left" data-wg="${z.id}">${land ? `<span style="font-size:20px">${feFl(land)}</span>` : ''}<div class="sp col"><b>${esc(z.name)}</b><span class="tiny">${z.tier}. Liga · ${V.length} Vereine${V[0] ? ' · Favorit: ' + esc(V[0][0]) : ''}</span></div></button>`; }
function waVereinZeile(v, id, i, n, mit, zusatz) { return `<button class="it tap" style="width:100%;text-align:left" data-wv="${esc(v[5])}" data-wi="${id}">${badge({ short: v[1], c1: v[2], c2: v[3] })}<div class="sp col"><b>${esc(v[0])}</b><span class="tiny">${zusatz || 'Ziel: ' + waZiel(id, i, n)}</span></div>${teamBox(v[4], mit)}</button>`; }
function waBody(S, O) {
  if (S.q && waNorm(S.q).length >= 2) {
    const R = waSuche(S.q); if (!R.length) return '<div class="card empty">Nichts gefunden. Versuch es mit einem Teil des Namens.</div>';
    const A = R.filter(x => x[0] === 'l'), B = R.filter(x => x[0] === 'g'), C = O.liga ? [] : R.filter(x => x[0] === 'v'); const vl = O.liga ? [...new Set(R.filter(x => x[0] === 'v').map(x => x[3]))].filter(id => !B.some(b => b[2] === id)) : [];
    return (A.length ? `<div class="card list">${A.map(x => waLandZeile(x[2])).join('')}</div>` : '') + (B.length || vl.length ? `<div class="card list">${B.map(x => waLigaZeile(waLiga(x[2]), x[3])).join('')}${vl.map(id => waLigaZeile(waLiga(id), waLiga(id).land)).join('')}</div>` : '') + (C.length ? `<div class="card list">${C.map(x => { const V = waVereine(x[3]); return waVereinZeile(x[2], x[3], 0, V.length, V.reduce((s, q) => s + q[4], 0) / V.length, `${feFl(x[4])} ${esc(waLiga(x[3]).name)}`); }).join('')}</div>` : '');
  }
  if (S.id && !O.liga) {
    const z = waLiga(S.id), V = waVereine(S.id), m = V.reduce((s, q) => s + q[4], 0) / (V.length || 1);
    return `<div class="row" style="margin:2px 2px 10px"><span style="font-size:22px">${feFl(z.land)}</span><div class="sp col"><b>${esc(z.name)}</b><span class="tiny">${esc(waLand(z.land))} · ${z.tier}. Liga · ${V.length} Vereine</span></div></div><div class="card list">${V.map((v, i) => waVereinZeile(v, S.id, i, V.length, m)).join('')}</div><div class="tiny" style="margin:4px 2px">Die Sterne zeigen die Stammelf im Vergleich zur Liga. Drei Sterne sind Durchschnitt.</div>`;
  }
  if (S.l) {
    const Z = waLigen(S.l); const T = Z.filter(z => !z.ol && !(z.tier === 4 && S.l === 'DE')), R = Z.filter(z => z.tier === 4 && S.l === 'DE'), A = Z.filter(z => z.ol); const k = (t, x) => x.length ? `${t ? `<h2>${t}</h2>` : ''}<div class="card list">${x.map(z => waLigaZeile(z)).join('')}</div>` : '';
    return `<div class="row" style="margin:2px 2px 10px"><span style="font-size:26px">${feFl(S.l)}</span><b class="sp" style="font-size:18px">${esc(waLand(S.l))}</b>${waStern(waRuf(S.l))}</div>${k('', T)}${k('Regionalligen', R)}${k('Oberligen', A)}`;
  }
  const k = S.k || 'EU'; const L = Object.keys(FERN_N).filter(l => FERN_N[l][1] === k && waLigen(l).length).sort((a, b) => waRuf(b) - waRuf(a)); const de = L.indexOf('DE'); if (de > 0) { L.splice(de, 1); L.unshift('DE'); }
  return `<div class="chips">${Object.entries(WA_K).map(([x, n]) => `<button class="chip ${x === k ? 'on' : ''}" data-wk="${x}">${n}</button>`).join('')}</div><div class="card list">${L.map(waLandZeile).join('')}</div><div class="tiny" style="margin:4px 2px">Die Sterne zeigen das Ansehen des Landes im Weltfußball.</div>`;
}
function waBind(S, O, neu) {
  const B = $('#wab'); if (!B) return; const auf = () => { B.innerHTML = waBody(S, O); klick(); window.scrollTo(0, 0); if (O.kopf) O.kopf(); };
  const liga = id => { if (O.liga) return O.liga(id); S.id = id; S.l = waLiga(id).land; S.q = ''; const q = $('#waq'); if (q) q.value = ''; auf(); };
  const klick = () => {
    B.querySelectorAll('[data-wk]').forEach(b => b.onclick = () => { S.k = b.dataset.wk; auf(); });
    B.querySelectorAll('[data-wl]').forEach(b => b.onclick = () => { S.l = b.dataset.wl; S.k = FERN_N[S.l][1]; S.q = ''; $('#waq').value = ''; const Z = waLigen(S.l); if (Z.length === 1) { S.eins = 1; liga(Z[0].id); } else { S.eins = 0; auf(); } });
    B.querySelectorAll('[data-wg]').forEach(b => b.onclick = () => liga(b.dataset.wg));
    B.querySelectorAll('[data-wv]').forEach(b => b.onclick = () => O.verein(b.dataset.wv, b.dataset.wi));
  };
  const q = $('#waq'); q.oninput = () => { S.q = q.value; B.innerHTML = waBody(S, O); klick(); }; klick();
}
// Einen Schritt zurück; false = die Auswahl ist schon ganz oben
function waZurueck(S) { if (S.q) { S.q = ''; return true; } if (S.id) { S.id = null; if (S.eins || waLigen(S.l).length === 1) S.l = null; return true; } if (S.l) { S.l = null; return true; } return false; }
// Ansicht im Spiel: eine beliebige Liga der Welt öffnen
function viewLigaWahl() {
  const S = UI.wa = UI.wa || {}; const O = { liga: id => go(() => feLiga(id)) };
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1>Liga wählen</h1></div>${waHtml(S, O)}`; waBind(S, O);
}
