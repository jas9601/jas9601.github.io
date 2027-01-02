// Kabinenpredigt – Ticker 3.0: Vorberichte mit Uhrzeit, Kopfzeilen für Tor/Karte/Wechsel, Nachspielzeit, Einordnung, Halbzeitfazit und Fazit
// Wichtig: hier nie rnd() benutzen – der Ticker läuft parallel zur Simulation und darf deren Zufall nicht verändern.
'use strict';

// ---------- Werkzeuge ----------
function txH32(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 2246822507); return (h ^ (h >>> 16)) >>> 0; }
const TX_REC = []; // zuletzt benutzte Bausteine (spielübergreifend, nur im Speicher)
function txUse(M, arr, salt) {
  if (!arr || !arr.length) return '';
  M._txu = M._txu || new Set(); M._txc = (M._txc || 0) + 1;
  let pool = arr.filter(t => !M._txu.has(t) && !TX_REC.includes(t));
  if (!pool.length) pool = arr.filter(t => !M._txu.has(t)); if (!pool.length) pool = arr;
  const t = pool[txH32(M.h + '|' + M.a + '|' + salt + '|' + M._txc + '|' + (G.day || 0)) % pool.length];
  M._txu.add(t); TX_REC.push(t); if (TX_REC.length > 600) TX_REC.splice(0, 100);
  return t;
}
const txF = (t, o) => t.replace(/\{([A-Z0-9_]+)\}/g, (m, k) => o[k] != null ? o[k] : m);
const txCap = t => t.replace(/(^|[.!?]\s+)([a-zäöü])/g, (m0, a, b) => a + b.toUpperCase());
const txNum = n => ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'][n] || String(n);
const txNumE = n => n === 1 ? 'einem' : txNum(n);
const txOrdW = n => ['', 'erste', 'zweite', 'dritte', 'vierte', 'fünfte', 'sechste', 'siebte', 'achte', 'neunte', 'zehnte'][n] || n + '.';
const TX_WD = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const txSide = (M, s) => s === 0 ? M.h : M.a;
const txMin = (h, c) => Math.min(h === 1 ? 45 : 90, Math.floor(c / 60) + 1);
const txClock = (t, d) => { const x = ((t - d) % 1440 + 1440) % 1440; return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
const txLg = M => M.fx ? M.fx.lid : M.lid;
const txIsLeague = M => { const lid = txLg(M); return !!(lid && G.leagues && G.leagues[lid] && !(G.cups && G.cups[lid])); };

// ---------- Vereinsnamen, Spitznamen, Einwohner ----------
// Nur Mehrzahl-Formen (für Sätze wie „die Geißböcke führen …“)
const TX_NICK = {
  'FC Bayern München': ['die Münchner', 'die Bayern'], 'Borussia Dortmund': ['die Schwarz-Gelben', 'die Dortmunder', 'die Westfalen'], 'Bayer 04 Leverkusen': ['die Leverkusener', 'die Rheinländer'],
  'RB Leipzig': ['die Roten Bullen', 'die Sachsen', 'die Leipziger'], 'VfB Stuttgart': ['die Schwaben', 'die Stuttgarter'], 'Eintracht Frankfurt': ['die Adlerträger', 'die Hessen', 'die Frankfurter'],
  'SC Freiburg': ['die Breisgauer', 'die Freiburger'], 'TSG Hoffenheim': ['die Kraichgauer', 'die Hoffenheimer'], 'Borussia Mönchengladbach': ['die Fohlen', 'die Gladbacher', 'die Borussen'],
  'SV Werder Bremen': ['die Grün-Weißen', 'die Bremer', 'die Hanseaten'], '1. FSV Mainz 05': ['die Nullfünfer', 'die Rheinhessen', 'die Mainzer'], '1. FC Union Berlin': ['die Eisernen', 'die Köpenicker'],
  'FC Augsburg': ['die Fuggerstädter', 'die Augsburger'], 'Hamburger SV': ['die Rothosen', 'die Hanseaten', 'die Hamburger'], '1. FC Köln': ['die Geißböcke', 'die Domstädter', 'die Kölner', 'die Rheinländer'],
  'FC Schalke 04': ['die Knappen', 'die Königsblauen', 'die Schalker'], 'SV Elversberg': ['die Saarländer', 'die Elversberger'], 'SC Paderborn 07': ['die Ostwestfalen', 'die Paderborner'],
  'VfL Wolfsburg': ['die Wölfe', 'die Wolfsburger'], 'FC St. Pauli': ['die Kiezkicker', 'die Braun-Weißen'], '1. FC Heidenheim': ['die Heidenheimer', 'die Ostälbler'], 'Hannover 96': ['die Roten', 'die Niedersachsen'],
  '1. FC Kaiserslautern': ['die Roten Teufel', 'die Pfälzer'], 'Hertha BSC': ['die Herthaner', 'die Berliner'], 'VfL Bochum': ['die Bochumer', 'die Unabsteigbaren'], 'SV Darmstadt 98': ['die Lilien', 'die Darmstädter'],
  '1. FC Nürnberg': ['die Franken', 'die Nürnberger'], 'Holstein Kiel': ['die Störche', 'die Kieler'], '1. FC Magdeburg': ['die Magdeburger', 'die Elbestädter'], 'DSC Arminia Bielefeld': ['die Arminen', 'die Ostwestfalen'],
  'Karlsruher SC': ['die Badener', 'die Karlsruher'], 'SG Dynamo Dresden': ['die Dynamos', 'die Sachsen'], 'Eintracht Braunschweig': ['die Löwen', 'die Braunschweiger'], 'SpVgg Greuther Fürth': ['die Kleeblätter', 'die Franken'],
  'FC Energie Cottbus': ['die Lausitzer', 'die Cottbuser'], 'VfL Osnabrück': ['die Lila-Weißen', 'die Osnabrücker'], 'Fortuna Düsseldorf': ['die Flingeraner', 'die Düsseldorfer'], 'SC Preußen Münster': ['die Adler', 'die Münsteraner'],
  'Rot-Weiss Essen': ['die Rot-Weissen', 'die Essener'], 'MSV Duisburg': ['die Zebras', 'die Duisburger'], 'F.C. Hansa Rostock': ['die Kogge', 'die Rostocker'], 'Alemannia Aachen': ['die Kartoffelkäfer', 'die Aachener'],
  'TSV 1860 München': ['die Löwen', 'die Sechzger'], 'SV Waldhof Mannheim': ['die Buwe', 'die Mannheimer'], '1. FC Saarbrücken': ['die Molschder', 'die Saarbrücker'], 'Würzburger Kickers': ['die Rothosen vom Main', 'die Würzburger'],
  'Real Madrid': ['die Königlichen', 'die Madrilenen'], 'FC Barcelona': ['die Katalanen', 'die Blaugrana'], 'Atlético Madrid': ['die Rojiblancos', 'die Colchoneros'], 'Liverpool': ['die Reds'], 'Manchester United': ['die Red Devils'],
  'Manchester City': ['die Citizens', 'die Skyblues'], 'Arsenal': ['die Gunners'], 'Chelsea': ['die Blues'], 'Tottenham Hotspur': ['die Spurs'], 'Newcastle United': ['die Magpies'], 'Aston Villa': ['die Villans'],
  'Juventus': ['die Bianconeri', 'die Turiner'], 'Inter': ['die Nerazzurri', 'die Mailänder'], 'AC Milan': ['die Rossoneri', 'die Mailänder'], 'Napoli': ['die Neapolitaner', 'die Partenopei'],
  'AS Roma': ['die Giallorossi', 'die Römer'], 'Lazio': ['die Biancocelesti', 'die Römer'], 'Paris Saint-Germain': ['die Pariser'], 'Olympique de Marseille': ['die Marseiller', 'die Phocéens'],
};
const TX_DEM = { 'München': 'Münchner', 'Bremen': 'Bremer', 'Mönchengladbach': 'Gladbacher', 'Gelsenkirchen': 'Schalker', 'Hannover': 'Hannoveraner', 'Münster': 'Münsteraner', 'Kiel': 'Kieler', 'Köpenick': 'Köpenicker' };
function txDem(cid) {
  const c = G.clubs[cid]; if (!c || (c.land && c.land !== 'DE') || /\bII$/.test(c.name) || /^N_/.test(cid)) return null;
  const city = typeof cityOf === 'function' ? cityOf(cid) : ''; if (!city || /\s|^am |^\d/.test(city)) return null;
  if (TX_DEM[city]) return TX_DEM[city];
  return /e$/.test(city) ? city + 'r' : /en$/.test(city) ? null : city + 'er';
}
// Mehrzahl-Bezeichnungen für ein Team: Spitzname, Einwohner, Rolle (Gastgeber/Gäste)
function txPl(M, s, noRole) {
  const cid = txSide(M, s), c = G.clubs[cid]; const out = [];
  if (c && TX_NICK[c.name]) out.push(...TX_NICK[c.name]);
  const d = txDem(cid); if (d && !out.includes('die ' + d)) out.push('die ' + d);
  if (!M.neutral && !(noRole && out.length)) out.push(s === 0 ? 'die Hausherren' : 'die Gäste', s === 0 ? 'die Gastgeber' : 'die Gäste');
  return out.length ? out : [s === 0 ? 'die Gastgeber' : 'die Gäste'];
}
// eine abwechselnde Mehrzahl-Bezeichnung (nie zweimal hintereinander die gleiche)
function txP(M, s, salt, noRole) {
  const arr = txPl(M, s, noRole); M._txp = M._txp || [{}, {}]; const last = M._txp[s];
  const pool = arr.filter(x => !last[x]); const pk = (pool.length ? pool : arr)[txH32(M.h + M.a + s + salt + (M._txc = (M._txc || 0) + 1)) % (pool.length || arr.length)];
  M._txp[s] = { [pk]: 1 }; return pk;
}
const txN = (M, s) => SHORTN(txSide(M, s));
function txCoachOf(cid) {
  const c = G.clubs[cid]; if (!c) return null;
  const my = typeof myClub === 'function' ? myClub() : null;
  if (my && my.id === cid && typeof canCoach === 'function' && canCoach() && G.manager) { const p = String(G.manager.name || '').trim().split(/\s+/); return { fn: p.slice(0, -1).join(' ') || p[0], ln: p[p.length - 1] }; }
  return c.coach || null;
}
const txElf = (M, s) => { const co = txCoachOf(txSide(M, s)); return co && co.ln ? `die ${co.ln}-Elf` : null; };
function txOppRef(cid, home) { return (home ? 'gegen ' : 'bei ') + SHORTN(cid); }

// ---------- Gedächtnis: letztes Pflichtspiel und Startelf jedes Vereins (klein und konstant) ----------
function txRec(lid, rIdx, m, res) {
  try {
    if (!res || !m) return; const cup = G.cups && G.cups[lid]; if (cup && cup.rounds[rIdx] && cup.rounds[rIdx].test) return;
    const subIn = new Set((res.ev || []).filter(e => e.t === 'sub').map(e => e.inn));
    [[m[0], res.RH, res.hg, res.ag, 1, m[1]], [m[1], res.RA, res.ag, res.hg, 0, m[0]]].forEach(([cid, R, f, a, h, o]) => {
      const c = G.clubs[cid]; if (!c || !R || !R.mins) return;
      const xi = Object.keys(R.mins).filter(id => !subIn.has(+id) && !subIn.has(id)).map(Number).slice(0, 11);
      const old = c.lm; const ch = old && old.xi && old.xi.length >= 10 ? { i: xi.filter(x => !old.xi.includes(x)), o: old.xi.filter(x => !xi.includes(x)) } : null;
      c.lm = { o, f, a, h, l: lid, d: G.day, xi, ch, lp: old ? { o: old.o, f: old.f, a: old.a, h: old.h, l: old.l, d: old.d } : null };
    });
  } catch (e) { console.error(e); }
}
// „dem 2:0-Sieg in Augsburg“ / „der 1:3-Niederlage gegen Mainz“ / „dem 1:1 bei Union“
function txLastRes(c) {
  const lm = c && c.lm; if (!lm || !G.clubs[lm.o]) return null;
  const where = lm.h ? 'gegen ' + SHORTN(lm.o) : 'bei ' + SHORTN(lm.o);
  const cupTxt = G.cups && G.cups[lm.l] ? (lm.l === 'DFB' ? ' im Pokal' : CUPS[lm.l] && CUPS[lm.l].eu ? ' im Europapokal' : '') : '';
  if (lm.f > lm.a) return `dem ${lm.f}:${lm.a}-Sieg ${where}${cupTxt}`;
  if (lm.f < lm.a) return `der ${lm.f}:${lm.a}-Niederlage ${where}${cupTxt}`;
  return `dem ${lm.f}:${lm.a} ${where}${cupTxt}`;
}

// ---------- Farben der Trikots ----------
const TX_COLS = [['Weiß', '#f4f4f4'], ['Schwarz', '#111111'], ['Rot', '#d01c1f'], ['Weinrot', '#7a1e3a'], ['Blau', '#1f4fbf'], ['Dunkelblau', '#1b2a4a'], ['Hellblau', '#6ab4ff'], ['Grün', '#0b8a4f'], ['Dunkelgrün', '#0b4e33'], ['Gelb', '#f6d000'], ['Orange', '#ff7a00'], ['Lila', '#6a3fa0'], ['Grau', '#8a8a8a'], ['Braun', '#6b4423'], ['Türkis', '#1fb5b0'], ['Pink', '#ff4fa3']];
function txColName(hex) { if (!hex || typeof colDist !== 'function') return null; let best = null, bd = 1e9; for (const [n, h] of TX_COLS) { const d = colDist(hex, h); if (d < bd) { bd = d; best = n; } } return best; }

// ---------- Tabelle mit Zwischenständen (Blitztabelle) ----------
function txTable(lid, extra) {
  const tb = table(lid).map(r => Object.assign({}, r));
  const by = {}; tb.forEach(r => by[r.id] = r);
  for (const [h, a, hg, ag] of extra || []) {
    const x = by[h], y = by[a]; if (!x || !y) continue;
    x.sp++; y.sp++; x.tf += hg; x.tg += ag; y.tf += ag; y.tg += hg;
    if (hg > ag) { x.pk += 3; } else if (hg < ag) { y.pk += 3; } else { x.pk++; y.pk++; }
  }
  return tb.sort((a, b) => b.pk - a.pk || (b.tf - b.tg) - (a.tf - a.tg) || b.tf - a.tf || G.clubs[a.id].name.localeCompare(G.clubs[b.id].name));
}
const txPlace = (tb, cid) => tb.findIndex(r => r.id === cid) + 1;
// laufende Spiele derselben Liga als Zwischenstände
function txLiveExtra(M, L) {
  const lid = txLg(M); const out = [];
  const Ms = L && L.Ms ? L.Ms.filter(x => txLg(x) === lid) : [M];
  for (const x of Ms) { const sc = L && typeof liveScoreTxt === 'function' ? liveScoreTxt(x, L) : x.sc; out.push([x.h, x.a, sc[0], sc[1]]); }
  return out;
}
// Serie aus der Formkurve („drei Siege in Folge“, „seit fünf Spielen ungeschlagen“)
function txStreak(form) {
  if (!form || !form.length) return null; const f = form.slice().reverse();
  let w = 0; while (w < f.length && f[w] === 'S') w++;
  let l = 0; while (l < f.length && f[l] === 'N') l++;
  let ub = 0; while (ub < f.length && f[ub] !== 'N') ub++;
  let ws = 0; while (ws < f.length && f[ws] !== 'S') ws++;
  if (w >= 3) return { k: 'w', n: w }; if (l >= 3) return { k: 'l', n: l };
  if (ub >= 5) return { k: 'ub', n: ub }; if (ws >= 5) return { k: 'ws', n: ws };
  if (w === 2) return { k: 'w', n: 2 }; if (l === 2) return { k: 'l', n: 2 };
  return null;
}
function txHomeAway(lid, cid, home) {
  const L = G.leagues[lid]; const r = { s: 0, u: 0, n: 0, tf: 0, tg: 0 };
  for (const R of L.rounds) for (const m of R.m) { if (m[2] == null) continue; if (home ? m[0] !== cid : m[1] !== cid) continue; const f = home ? m[2] : m[3], a = home ? m[3] : m[2]; r.tf += f; r.tg += a; if (f > a) r.s++; else if (f < a) r.n++; else r.u++; }
  return r;
}
function txHinspiel(lid, h, a) {
  const L = G.leagues[lid]; if (!L) return null;
  for (const R of L.rounds) for (const m of R.m) if (m[0] === a && m[1] === h && m[2] != null) return { hg: m[2], ag: m[3] };
  return null;
}

// ---------- Vorlauf: Einträge mit Uhrzeit vor dem Anpfiff ----------
const TX_ORDN = ['', 'erster', 'zweiter', 'dritter', 'vierter', 'fünfter', 'sechster', 'siebter', 'achter', 'neunter', 'zehnter', 'elfter', 'zwölfter', 'dreizehnter', 'vierzehnter', 'fünfzehnter', 'sechzehnter', 'siebzehnter', 'achtzehnter', 'neunzehnter', 'zwanzigster'];
const txTabPos = (pos, n) => pos === 1 ? 'Tabellenführer' : pos === n ? 'Tabellenletzter' : TX_ORDN[pos] ? 'Tabellen' + TX_ORDN[pos] : `Tabellen-${pos}.`;
const TX_WX = { sonne: 'Sonnenschein', wolken: 'bewölktem Himmel', regen: 'Regen', starkregen: 'Starkregen', schnee: 'Schneefall', nebel: 'Nebel', wind: 'böigem Wind', hitze: 'drückender Hitze' };
const txAtt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function txComp(M) {
  const lid = txLg(M); const ri = M.fx ? M.fx.ri : M.ri;
  if (G.cups && G.cups[lid]) { const R = G.cups[lid].rounds[ri]; const cn = (typeof CUPS !== 'undefined' && CUPS[lid] ? CUPS[lid].n : lgName(lid)) || 'Pokal'; return { cup: true, n: cn, r: R ? R.n : '', test: !!(R && R.test) }; }
  return { cup: false, n: lgName(lid) || 'Liga', r: `${(ri || 0) + 1}. Spieltag` };
}
function txWelcome(M) {
  const C = txComp(M); const ko = M.fx ? M.fx.m[5] : 930; const eve = ko >= 1080;
  const o = { HF: G.clubs[M.h].name, AF: G.clubs[M.a].name, KO: txClock(ko, 0), R: C.r, N: C.n, CITY: cityOf(M.h), GR: eve ? 'Guten Abend' : 'Hallo' };
  if (C.test) return txF(txUse(M, ['Willkommen zum Testspiel zwischen {HF} und {AF}! Anpfiff ist um {KO} Uhr, im Mittelpunkt stehen heute eher Erkenntnisse als Ergebnisse.', '{GR} und herzlich willkommen! {HF} testet heute gegen {AF}, los geht es um {KO} Uhr.'], 'wel'), o);
  if (C.cup) return txF(txUse(M, ['{GR} und herzlich willkommen zum {N}! {R}: {HF} empfängt {AF}, Anstoß ist um {KO} Uhr.', 'Willkommen zum Liveticker aus dem {N} – {R}, {HF} gegen {AF}. Der Ball rollt ab {KO} Uhr.', '{GR}! Es ist wieder Pokalzeit: In der Partie {HF} gegen {AF} geht es um den Einzug in die nächste Runde. Anpfiff in {CITY} ist um {KO} Uhr.'], 'wel'), o);
  return txF(txUse(M, eve ? ['Guten Abend und herzlich willkommen zum {R} der {N}! {HF} empfängt unter Flutlicht {AF}, Anstoß ist um {KO} Uhr.', 'Einen schönen guten Abend! Am {R} der {N} trifft {HF} auf {AF}. Los geht es um {KO} Uhr in {CITY}.', 'Herzlich willkommen zum Abendspiel des {R}s! {HF} gegen {AF} heißt die Partie, der Ball rollt ab {KO} Uhr.'] :
    ['Hallo und herzlich willkommen zum {R} der {N}! {HF} hat {AF} zu Gast, Anstoß ist um {KO} Uhr.', 'Herzlich willkommen zum Liveticker! Am {R} der {N} trifft {HF} auf {AF}. Der Ball rollt ab {KO} Uhr.', 'Schön, dass Sie dabei sind! {HF} empfängt heute {AF}, Anpfiff in {CITY} ist um {KO} Uhr.', 'Einen schönen guten Tag und willkommen zum {R}! {HF} gegen {AF} steht auf dem Programm, los geht es um {KO} Uhr.'], 'wel'), o);
}
function txLineupTxt(M, s) {
  const cid = txSide(M, s), c = G.clubs[cid], T = M.T && M.T[s]; if (!c || !T) return null;
  const now = T.pl.filter(m => m.from === 0).map(m => m.p.id); const co = txCoachOf(cid);
  const coN = co ? `${co.fn} ${co.ln}`.trim() : `Der Trainer von ${SHORTN(cid)}`; const coL = co ? co.ln : 'der Trainer';
  const lr = txLastRes(c); const prev = c.lm && c.lm.xi && c.lm.xi.length >= 10 ? c.lm.xi : null;
  const why = id => { const p = G.players[id]; if (!p || p.club !== cid) return 'nicht mehr im Kader'; if (p.injD > 0) return 'verletzt'; if (p.sus > 0) return 'gesperrt'; if (T.bench.includes(id)) return 'Bank'; return 'nicht im Kader'; };
  const list = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1];
  const parts = [];
  if (prev && lr) {
    const ins = now.filter(id => !prev.includes(id)), outs = prev.filter(id => !now.includes(id));
    const won = c.lm.f > c.lm.a, lost = c.lm.f < c.lm.a;
    const summer = G.day - (c.lm.d || G.day) > 35;
    if (summer) { const nz = typeof vsNewIn === 'function' ? vsNewIn(cid, ins) : []; const gone = outs.filter(id => why(id) === 'nicht mehr im Kader').map(LN);
      parts.push(ins.length ? `Im Vergleich zum letzten Pflichtspiel der Vorsaison, ${lr}, stehen bei ${SHORTN(cid)} ${ins.length === 1 ? 'ein neuer Spieler' : txNum(ins.length) + ' neue Spieler'} in der Startelf${nz.length ? `, darunter ${nz.length === 1 ? 'der Zugang' : 'die Zugänge'} ${list(nz.map(LN))}` : ''}.` : `${coN} beginnt mit derselben Elf wie im letzten Pflichtspiel der Vorsaison.`);
      if (gone.length) parts.push(`Nicht mehr dabei ${gone.length === 1 ? 'ist' : 'sind'} ${list(gone)}.`); }
    else if (!ins.length) parts.push(txF(txUse(M, won ? ['Never change a winning team: {CO} schickt nach {LR} dieselbe Startelf aufs Feld.', 'Keine Experimente bei {T}: Nach {LR} vertraut {CO} exakt denselben elf Spielern.', '{CO} sieht nach {LR} keinen Grund für Veränderungen.'] : ['{CO} schickt nach {LR} dieselbe Startelf ins Rennen.', 'Auch nach {LR} bleibt {CO} bei seiner Anfangsformation.', 'Keine Wechsel in der Startelf von {T}: {CO} vertraut nach {LR} denselben Spielern.'], 'lu' + s), { CO: coN, LR: lr, T: SHORTN(cid) }));
    else {
      const gr = {}; outs.forEach(id => { const w = why(id); (gr[w] = gr[w] || []).push(LN(id)); }); const o = Object.entries(gr).map(([w, a]) => a.length === 1 ? `${a[0]} (${w})` : `${list(a)} (${a.length === 2 ? 'beide' : 'alle'} ${w})`); const n = ins.map(id => LN(id));
      const sw = ins.length === 1 ? `Statt ${o[0]} beginnt ${n[0]}.` : ins.length <= 4 ? `Statt ${list(o)} beginnen ${list(n)}.` : `Neu in der Startelf stehen ${list(n)}, dafür fehlen ${list(o)}.`;
      const head = txF(txUse(M, lost ? ['{CO} reagiert auf {LR} und nimmt {NW} Änderung{EN} vor.', 'Nach {LR} baut {CO} seine Startelf auf {NW} Position{EN} um.', '{CO} zieht Konsequenzen aus {LR}: {NWM} Wechsel in der Startelf.'] :
        ['Nach {LR} nimmt {CO} {NW} Änderung{EN} vor.', '{CO} rotiert nach {LR} auf {NW} Position{EN}.', 'Gegenüber {LR} verändert {CO} seine Startelf auf {NW} Position{EN}.'], 'luh' + s), { CO: coN, LR: lr, NW: ins.length === 1 ? 'eine' : txNum(ins.length), NWM: ins.length === 1 ? 'ein' : txNum(ins.length), EN: ins.length === 1 ? '' : 'en' });
      parts.push(head + ' ' + sw);
    }
  } else {
    const best = T.pl.filter(m => m.from === 0 && m.p.pos !== 'TW').map(m => m.p).sort((a, b) => ovr(b) - ovr(a))[0];
    parts.push(txF(txUse(M, ['{CO} schickt sein Team im {F} auf den Platz. Die zentrale Figur ist {B}.', '{T} beginnt im {F}, angeführt von {B}.', 'Bei {T} setzt {CO} auf ein {F}, in dem vor allem {B} gefragt sein wird.'], 'lun' + s), { CO: coN, F: T.form || 'gewohnten System', B: best ? FN(best.id) : '', T: SHORTN(cid) }));
  }
  // prominente Ausfälle
  const prevX = prev || []; const miss = c.players.map(id => G.players[id]).filter(p => p && !now.includes(p.id) && !prevX.includes(p.id) && (p.injD > 0 || p.sus > 0)).sort((a, b) => ovr(b) - ovr(a)).slice(0, 2).filter(p => ovr(p) >= (c.str || 60) - 2);
  if (miss.length) parts.push(txF(txUse(M, miss.length > 1 ? ['Weiterhin verzichten muss {CL} auf {X}.', 'Nicht mit dabei sind {X}.', 'Fehlen werden {X}.'] : ['Weiterhin verzichten muss {CL} auf {X}.', 'Nicht mit dabei: {X}.', 'Fehlen wird {X}.'], 'mi' + s), { CL: coL, X: list(miss.map(p => `${FN(p.id)} (${p.injD > 0 ? (p.injT || 'verletzt') : 'gesperrt'})`)) }));
  return parts.join(' ');
}
function txFormTxt(M, s) {
  const cid = txSide(M, s), c = G.clubs[cid]; if (!c || !c.league || !G.leagues[c.league]) return null;
  const lid = c.league, tb = table(lid), row = tb.find(r => r.id === cid); if (!row) return null;
  const T = SHORTN(cid), AP = txP(M, s, 'fo'), n = tb.length, pos = tb.indexOf(row) + 1; const inLeague = txLg(M) === lid;
  const parts = [];
  if (!row.sp) return txF(txUse(M, ['Für {T} ist es das erste Pflichtspiel der Saison – entsprechend groß ist die Vorfreude.', '{AP} starten heute in die Saison. Wie weit ist die Mannschaft nach der Vorbereitung?'], 'f0' + s), { T, AP: txCap(AP) });
  parts.push(txF(txUse(M, inLeague ? ['{T} geht als {POS} mit {PK} Punkten in diesen Spieltag.', 'Mit {PK} Zählern aus {SP} Spielen steht {T} derzeit auf Rang {P}.', '{T} rangiert mit {PK} Punkten auf Platz {P}.'] : ['In der {LG} steht {T} aktuell auf Rang {P} ({PK} Punkte).', 'Im Ligaalltag läuft es für {T} {GUT}: Platz {P} mit {PK} Punkten.'], 'fp' + s), { T, POS: txTabPos(pos, n), PK: row.pk, SP: row.sp, P: pos, LG: lgName(lid), GUT: pos <= n / 3 ? 'ordentlich' : pos > n * 2 / 3 ? 'weniger rund' : 'durchwachsen' }));
  const st = txStreak(row.form); const lr = txLastRes(c);
  if (st && st.n >= 3) parts.push(txF(txUse(M, st.k === 'w' ? ['{AP} sind in Topform: {NW} Siege in Serie.', 'Die Formkurve zeigt steil nach oben, {NW} Ligaspiele in Folge hat {T} gewonnen.'] : st.k === 'l' ? ['Die Formkurve zeigt nach unten: {NW} Niederlagen in Folge.', 'Es läuft nicht: {T} hat die letzten {NW} Ligaspiele allesamt verloren.'] : st.k === 'ub' ? ['Seit {NW} Ligaspielen sind {AP} ungeschlagen.', '{T} hat seit {NW} Partien nicht mehr verloren.'] : ['Seit {NW} Ligaspielen wartet {T} auf einen Sieg.', '{AP} sind seit {NW} Partien sieglos – der Druck wächst.'], 'fs' + s), { AP: txCap(AP), T, NW: txNum(st.n) }));
  else if (lr) { const lm = c.lm; parts.push(txF(txUse(M, lm.f > lm.a ? ['Nach {LR} will {T} nachlegen.', 'Mit dem Rückenwind aus {LR} geht {T} in diese Partie.'] : lm.f < lm.a ? ['Nach {LR} ist bei {T} Wiedergutmachung gefragt.', 'Die Pleite zuletzt soll vergessen gemacht werden.', 'Nach {LR} braucht {T} eine Reaktion.'] : ['Nach {LR} soll heute wieder ein Dreier her.', 'Nach {LR} hofft {T} heute auf einen Dreier.'], 'fl' + s), { LR: lr, T })); }
  if (inLeague) {
    const ha = txHomeAway(lid, cid, s === 0); const g = ha.s + ha.u + ha.n; const where = s === 0 ? 'Zu Hause' : 'Auswärts';
    const tfR = tb.slice().sort((a, b) => b.tf - a.tf).findIndex(r => r.id === cid) + 1, tgR = tb.slice().sort((a, b) => a.tg - b.tg).findIndex(r => r.id === cid) + 1;
    if (tfR === 1 && row.tf >= 8) parts.push(txF(txUse(M, ['Mit {TF} Treffern stellt {T} die beste Offensive der Liga.', 'Kein Team hat bislang öfter getroffen als {T} ({TF} Tore).'], 'go' + s), { T, TF: row.tf }));
    else if (tgR === 1 && row.sp >= 5) parts.push(txF(txUse(M, ['Das Prunkstück ist die Abwehr: Erst {TG} Gegentore, so wenige wie kein anderes Team.', 'Keine Mannschaft kassierte weniger Gegentore als {T} ({TG}).'], 'gd' + s), { T, TG: row.tg }));
    else if (tgR === n && row.sp >= 5) parts.push(txF(txUse(M, ['Die Problemzone ist die Defensive: {TG} Gegentore sind Ligahöchstwert.', 'Hinten wackelt es gewaltig, {TG} Gegentreffer hat {T} schon kassiert.'], 'gw' + s), { T, TG: row.tg }));
    else if (g >= 3 && ha.n === 0) parts.push(txF(txUse(M, ['{W} sind {AP} in dieser Saison noch ungeschlagen ({REC}).', '{W} haben {AP} noch kein Spiel verloren.'], 'ha' + s), { W: where, T, AP: txP(M, s, 'ha', 1), REC: [ha.s ? `${ha.s} ${ha.s === 1 ? 'Sieg' : 'Siege'}` : '', ha.u ? `${ha.u} Remis` : ''].filter(Boolean).join(', ') }));
    else if (g >= 3 && ha.s === 0) parts.push(txF(txUse(M, ['{W} warten {AP} noch auf den ersten Saisonsieg.', '{W} haben {AP} in dieser Spielzeit noch nicht gewonnen.'], 'ha' + s), { W: where, T, AP: txP(M, s, 'hb', 1) }));
    else if (g >= 3) parts.push(`${where} holten ${txP(M, s, 'ha2', 1)} bislang ${[ha.s ? `${ha.s} ${ha.s === 1 ? 'Sieg' : 'Siege'}` : 'keinen Sieg', ha.u ? `${ha.u} Remis` : '', ha.n ? `${ha.n} ${ha.n === 1 ? 'Niederlage' : 'Niederlagen'}` : ''].filter(Boolean).join(', ').replace(/, ([^,]+)$/, ' und $1')}.`);
  }
  return parts.join(' ');
}
function txDuelTxt(M) {
  const lid = txLg(M), H = G.clubs[M.h], A = G.clubs[M.a]; const parts = [];
  if (typeof rivOf === 'function' && rivOf(H, A) >= 8) parts.push(txUse(M, ['Es ist ein echtes Derby – die Brisanz ist schon Tage vorher in der ganzen Region zu spüren.', 'Derbyzeit! Für beide Fanlager ist das eines der wichtigsten Spiele des Jahres.'], 'der'));
  if (txIsLeague(M)) {
    const hs = txHinspiel(lid, M.h, M.a);
    if (hs) parts.push(hs.hg === hs.ag ? `Das Hinspiel endete ${hs.hg}:${hs.ag}.` : txF(txUse(M, ['Das Hinspiel entschied {W} mit {S} für sich.', 'Im Hinspiel setzte sich {W} {S} durch – {L} sinnt auf Revanche.'], 'hin'), { W: SHORTN(hs.hg > hs.ag ? M.a : M.h), L: SHORTN(hs.hg > hs.ag ? M.h : M.a), S: `${Math.max(hs.hg, hs.ag)}:${Math.min(hs.hg, hs.ag)}` }));
    else if (typeof vsDuelTxt === 'function') { const vd = vsDuelTxt(M.h, M.a); if (vd) parts.push(vd); }
    const tb = table(lid); const ph = txPlace(tb, M.h), pa = txPlace(tb, M.a), n = tb.length; const rh = tb[ph - 1], ra = tb[pa - 1];
    if (rh && ra && rh.sp < 3 && typeof vsTag === 'function') { const th = vsTag(M.h, lid), ta = vsTag(M.a, lid); if (th || ta) parts.push(`${SHORTN(M.h)}${th ? ` (${th})` : ''} gegen ${SHORTN(M.a)}${ta ? ` (${ta})` : ''}${rh.sp === 0 ? ' – so lautet die Paarung zum Saisonauftakt' : ''}.`); }
    if (rh && ra && rh.sp >= 4) {
      const d = Math.abs(rh.pk - ra.pk);
      if (ph <= 4 && pa <= 4) parts.push(txUse(M, [`Spitzenspiel: Der ${ph}. empfängt den ${pa}.`, 'Es ist ein echtes Topspiel, beide Teams gehören zur Spitzengruppe.'], 'top'));
      else if (ph > n - 4 && pa > n - 4) parts.push(txUse(M, ['Es ist ein Kellerduell, wer verliert, steckt noch tiefer im Abstiegskampf.', 'Abstiegskampf pur: Beide Teams stehen im Tabellenkeller und brauchen dringend Punkte.'], 'kel'));
      else if (d <= 2) parts.push(`Ein Duell auf Augenhöhe: Nur ${d === 0 ? 'die Tordifferenz trennt' : txNum(d) + (d === 1 ? ' Punkt trennt' : ' Punkte trennen')} beide Teams.`);
    }
  }
  return parts.length ? parts.join(' ') : null;
}
function txRefName(M) { if (!M.refN) return null; const f = typeof NAMES !== 'undefined' && NAMES.DE && NAMES.DE.f ? NAMES.DE.f : null; return f ? f[txH32(M.refN) % f.length].replace(/_/g, ' ') + ' ' + M.refN : M.refN; }
function txRefTxt(M) {
  const w = M.wx; const parts = [];
  if (M.refN) parts.push(txF(txUse(M, ['Geleitet wird die Partie von Schiedsrichter {R}.', 'Schiedsrichter der Begegnung ist {R}.', 'Die Pfeife hat heute {R} in der Hand.'], 'ref'), { R: txRefName(M) }) + (M.var === false ? (txComp(M).cup ? ' In dieser Runde gibt es noch keinen Videobeweis.' : ' Einen Videobeweis gibt es in dieser Spielklasse nicht.') : ''));
  if (w) {
    const wx = w.k === 'sonne' && w.light ? 'klarem Himmel' : TX_WX[w.k] || 'bewölktem Himmel';
    parts.push(w.sold ? txF(txUse(M, ['Bei {T} Grad und {W} ist das Stadion mit {A} Zuschauern ausverkauft.', 'Ausverkauftes Haus: {A} Fans sehen das Spiel bei {T} Grad und {W}.'], 'att'), { T: w.tmp, W: wx, A: txAtt(w.att) }) :
      txF(txUse(M, ['Bei {T} Grad und {W} werden {A} Zuschauer erwartet.', 'Das Wetter: {T} Grad, {W}. Rund {A} Zuschauer haben sich angekündigt.'], 'att'), { T: w.tmp, W: wx, A: txAtt(w.att) }));
  }
  return parts.length ? parts.join(' ') : null;
}
function txWalkoutTxt(M) {
  const ch = M.kit ? txColName(M.kit.h) : null, ca = M.kit ? txColName(M.kit.a) : null; const w = M.wx || {};
  const atm = w.derby ? ' Die Stimmung ist schon jetzt elektrisierend.' : w.sold ? ' Die Ränge sind voll, die Atmosphäre ist prächtig.' : w.light ? ' Unter Flutlicht kann es gleich losgehen.' : '';
  if (!ch || !ca) return txUse(M, ['Die Mannschaften betreten den Rasen. Gleich geht es los!', 'Die Spieler kommen aus dem Kabinengang, die letzten Vorbereitungen laufen.'], 'wo') + atm;
  return txF(txUse(M, ['Die Mannschaften betreten den Rasen. {H} läuft in {CH} auf, {A} spielt in {CA}.', 'Gleich geht es los: {H} in {CH}, {A} in {CA} – die Teams stellen sich zum Einlaufen auf.', 'Die Spieler kommen aus dem Kabinengang. {A} spielt heute in {CA}, {H} wie gewohnt in {CH}.'], 'wo'), { H: SHORTN(M.h), A: SHORTN(M.a), CH: ch, CA: ca }) + atm;
}
function txPre(M) {
  try {
    if (!M || !M.T || !G.clubs[M.h] || !G.clubs[M.a]) return [];
    const ko = M.fx ? M.fx.m[5] : 930; const off = k => txH32(M.h + M.a + k) % 4;
    const out = []; const add = (d, txt) => { if (txt) out.push({ min: txClock(ko, d), ic: '📰', txt: txCap(txt), big: false, t: 'pre' }); };
    add(61 + off(1), txWelcome(M));
    add(50 + off(2), txLineupTxt(M, 0));
    add(44 + off(3), txLineupTxt(M, 1));
    add(28 + off(4), txFormTxt(M, 0));
    add(20 + off(5), txFormTxt(M, 1));
    add(13 + off(6), txDuelTxt(M));
    add(7 + off(7) % 2, txRefTxt(M));
    add(2, txWalkoutTxt(M));
    return out;
  } catch (e) { console.error(e); return []; }
}

// ---------- Auswertung des Spielverlaufs ----------
const TX_SHOT = { goal: 1, save: 1, miss: 1, post: 1, block: 1 };
function txGoalsTo(M, h, c) {
  const out = [];
  for (const e of M.ev) { if (e.h > h || (e.h === h && e.c > c)) break; if (e.t === 'goal') out.push(e); else if (e.t === 'nogoal') { for (let i = out.length - 1; i >= 0; i--) if (out[i].side === e.side) { out.splice(i, 1); break; } } }
  return out;
}
function txWin(M, h, c0, c1) { const r = { sh: [0, 0], xg: [0, 0], big: [0, 0] }; for (const e of M.ev) { if (e.h !== h || e.c < c0 || e.c >= c1 || !TX_SHOT[e.t]) continue; r.sh[e.side]++; r.xg[e.side] += e.xg || 0; if ((e.xg || 0) >= 0.25) r.big[e.side]++; } return r; }
function txStr(M, s) { const c = G.clubs[txSide(M, s)]; return (c ? c.str || 60 : 60) + (s === 0 && !M.neutral ? 2 : 0); }
function txPoss(M) { const st = M.st || {}; if (!st.poss) return null; const t = (st.poss[0] + st.poss[1]) || 1; const p = Math.round(st.poss[0] / t * 100); return [p, 100 - p]; }
const txGM = e => typeof minuteOf === 'function' ? minuteOf(e.h, e.c) : txMin(e.h, e.c);
function txBest(M) {
  if (!M.T || !M.T[0].pl) return null;
  const all = M.T[0].pl.concat(M.T[1].pl).filter(m => m.to == null || m.to - m.from > 1200);
  const ga = id => { const g = txGoalsTo(M, 9, 1e9); return g.filter(x => x.p === id).length * 1.6 + g.filter(x => x.as === id).length * 0.8; };
  const b = all.slice().sort((a, c) => ((c.sc || 0) + ga(c.p.id)) - ((a.sc || 0) + ga(a.p.id)))[0]; return b ? b.p : null;
}
function txGA(M, pid) { const g = txGoalsTo(M, 9, 1e9).filter(e => e.p === pid).length; const a = txGoalsTo(M, 9, 1e9).filter(e => e.as === pid).length; return { g, a }; }

// ---------- Tor-Kopfzeile ----------
function txGoalKind(e) {
  if (e.pen || e.via === 'pen') return 'Foulelfmeter';
  if (e.via === 'fk') return 'direkter Freistoß';
  if (e.via === 'eckdir') return 'direkt verwandelte Ecke';
  if (e.head) return 'Kopfball';
  const p = G.players[e.p]; const ft = p && p.ft; const foot = ft === 'L' ? 'Links' : ft === 'B' && txH32(e.c + '' + e.p) % 3 === 0 ? 'Links' : 'Rechts';
  return foot + 'schuss';
}
const TX_SIT = { corner: 'nach Ecke', counter: 'Konter', cross: 'nach Flanke', through: 'Steilpass', dribble: 'Einzelaktion', rebound: 'Nachschuss', long: 'langer Ball', combo: 'Kombination' };
function txGoalLine(M, e, base) {
  const team = txSide(M, e.side), p = G.players[e.p]; if (!p) return base;
  const sc = e.sc || M.sc; const mn = txGM(e);
  const prevBy = txGoalsTo(M, e.h, e.c - 0.01).filter(x => x.p === e.p).length;
  const kind = txGoalKind(e); const sit = e.via === 'fk' || e.via === 'pen' ? (e.d > 22 ? `aus ${e.d} Metern` : '') : TX_SIT[e.via] || (e.d >= 18 ? 'aus der Distanz' : '');
  const sub = `${kind}${e.as && G.players[e.as] ? ', Vorlage: ' + FN(e.as) : ''}${sit ? ' (' + sit + ')' : ''}`;
  const late = mn >= 85 && Math.abs(sc[0] - sc[1]) <= 1;
  const hd = `${late || prevBy >= 1 ? 'Tooor' : 'Tor'} für ${G.clubs[team].name}, ${sc[0]}:${sc[1]} durch ${FN(e.p)}`;
  // Beschreibung + Reaktion aus dem bestehenden Baukasten
  let txt = chanceText(M, e, 'goal') + ' ' + txReact(M, e);
  // Besonderheiten
  const extra = [];
  const joker = M.ev.some(x => x.t === 'sub' && x.inn === e.p && (x.h < e.h || (x.h === e.h && x.c <= e.c)));
  if (prevBy === 2) extra.push(txUse(M, [`Dreierpack! ${LN(e.p)} ist heute nicht zu stoppen.`, `Der dritte Treffer von ${LN(e.p)} an diesem Tag – ein lupenreiner Dreierpack!`], 'g3'));
  else if (prevBy === 1) extra.push(txUse(M, [`${LN(e.p)} schnürt den Doppelpack!`, `Der zweite Treffer von ${LN(e.p)} heute.`, `Doppelpack für ${LN(e.p)}!`], 'g2'));
  else if (joker) extra.push(txUse(M, ['Der Joker sticht!', `Goldenes Händchen von der Bank: ${LN(e.p)} war erst eingewechselt worden.`, 'Die Einwechslung hat sich sofort ausgezahlt.'], 'gj'));
  if (e.h === 1 && e.c < 90) extra.push(`Nach gerade einmal ${Math.max(10, Math.round(e.c))} Sekunden!`);
  if (txIsLeague(M) && p.club === team && prevBy === 0) {
    const sg = (p.st && p.st.g || 0) + 1;
    if (sg === 1 && !(p.hist || []).some(h => h.g > 0) && age(p, G.season) <= 19) extra.push(txUse(M, [`Für ${LN(e.p)} ist es das erste Pflichtspieltor als Profi!`, `${LN(e.p)} trifft zum ersten Mal in seiner Profikarriere.`], 'gf'));
    else if (sg === 1) extra.push(txUse(M, [`Sein erster Saisontreffer.`, `Für ${LN(e.p)} ist es das erste Tor in dieser Saison.`], 'g1'));
    else if (sg >= 5 && (sg % 5 === 0 || sg >= 12)) extra.push(txUse(M, [`Bereits sein ${sg}. Saisontor.`, `${LN(e.p)} steht damit bei ${sg} Saisontreffern.`], 'gs'));
  }
  if (extra.length) txt += ' ' + extra.slice(0, 2).join(' ');
  return Object.assign({}, base, { hd, sub, txt: txCap(txt) });
}
function txCulprit(M, e) {
  const i = M.ev.indexOf(e);
  for (let k = i - 1; k >= 0 && k > i - 8; k--) { const x = M.ev[k]; if (x.h !== e.h || e.c - x.c > 4) break; if ((x.t === 'foul' || x.t === 'yel' || x.t === 'red' || x.t === 'gelbrot') && x.side !== e.side && x.p) return x.p; }
  return null;
}
// Wechsel: gleichzeitige Wechsel eines Teams zu einer Meldung bündeln
function txSubLine(M, e, base) {
  M._txsd = M._txsd || new Set(); if (M._txsd.has(e)) return null;
  const grp = M.ev.filter(x => x.t === 'sub' && x.side === e.side && x.h === e.h && Math.abs(x.c - e.c) <= 6);
  grp.forEach(x => M._txsd.add(x));
  const T = SHORTN(txSide(M, e.side)); const n = grp.length;
  const hd = n === 1 ? `Wechsel bei ${T}` : n === 2 ? `Doppelwechsel bei ${T}` : `${n === 3 ? 'Dreifach' : txCap(txNum(n)) + 'fach'}wechsel bei ${T}`;
  const pairs = grp.map(x => `${FN(x.inn)} kommt für ${FN(x.out)}`);
  let txt = pairs.length === 1 ? pairs[0] + '.' : pairs.slice(0, -1).join(', ') + ' und ' + pairs[pairs.length - 1].replace(/ kommt für /, ' ersetzt ') + '.';
  const w = TB.subWhy[e.why]; if (w) txt += ' ' + tsub(txUse(M, w, 'sw'), M, e);
  for (const x of grp) {
    const ga = txGA(M, x.out); const g = txGoalsTo(M, x.h, x.c).filter(y => y.p === x.out).length;
    if (g >= 2) { txt += ` ${LN(x.out)} wird nach seinem Doppelpack mit stehenden Ovationen verabschiedet.`; break; }
    if (g === 1) { txt += ` Torschütze ${LN(x.out)} bekommt Applaus von den Rängen.`; break; }
    const pi = G.players[x.inn]; if (pi && txIsLeague(M) && pi.st && pi.st.ap === 0) { const rd = (M.fx ? M.fx.ri : 0) || 0; if (!(pi.hist || []).length && age(pi, G.season) <= 19) { txt += ` Für ${LN(x.inn)} ist es das Profidebüt!`; break; } if (rd >= 4) { txt += ` Für ${LN(x.inn)} ist es der erste Ligaeinsatz in dieser Saison.`; break; } }
    if (ga.a && !ga.g) { txt += ` ${LN(x.out)} hatte zuvor einen Treffer vorbereitet.`; break; }
  }
  return Object.assign({}, base, { hd, txt: txCap(txt) });
}

// ---------- Halbzeitfazit und Fazit ----------
function txGoalStory(M, goals, from) {
  // ein kurzer Satz pro Tor, abhängig vom Spielstand davor
  const out = []; let sc = [0, 0]; let prev = null;
  for (const g of goals) {
    const before = sc.slice(); sc[g.side]++;
    if (g.h < from.h || (g.h === from.h && g.c < from.c)) { prev = g; continue; }
    const s = g.side, mn = txGM(g), o = { S: LN(g.p), SF: FN(g.p), T: txN(M, s), TP: txP(M, s, 'gs' + mn), M: mn, SC: `${sc[0]}:${sc[1]}`, HOW: g.pen || g.via === 'pen' ? ' vom Punkt' : g.head ? ' per Kopf' : g.via === 'fk' ? ' per Freistoß' : g.via === 'counter' ? ' nach einem Konter' : '' };
    const dbl = prev && prev.side === s && prev.h === g.h && g.c - prev.c <= 330;
    let k;
    if (dbl) k = ['Nur {GAP} später legte {S}{HOW} zum {SC} nach – ein Doppelschlag.', 'Und es ging Schlag auf Schlag: {S} erhöhte{HOW} auf {SC} ({M}.).'];
    else if (before[s] === before[1 - s]) k = before[s] === 0 ? ['{SF} brachte {T}{HOW} in der {M}. Minute in Führung.', 'In der {M}. Minute traf {S}{HOW} zum 1:0 für {T}.'].map(t => t.replace('1:0', `${sc[0]}:${sc[1]}`)) : ['{S} brachte {T}{HOW} wieder in Front ({M}.).', 'In der {M}. Minute stellte {S}{HOW} auf {SC}.'];
    else if (before[s] + 1 === before[1 - s]) k = ['{S} glich{HOW} zum {SC} aus ({M}.).', 'Die Antwort kam in der {M}. Minute: {S} traf{HOW} zum {SC}.', '{TP} kamen durch {S}{HOW} zum Ausgleich ({M}.).'];
    else if (before[s] < before[1 - s]) k = ['{S} verkürzte{HOW} auf {SC} ({M}.).', 'In der {M}. Minute gelang {S}{HOW} der Anschlusstreffer.'];
    else k = ['{S} erhöhte{HOW} auf {SC} ({M}.).', '{S} baute die Führung in der {M}. Minute{HOW} auf {SC} aus.'];
    out.push(txCap(txF(txUse(M, k, 'gs'), Object.assign(o, { GAP: dbl ? (Math.round((g.c - prev.c) / 60) <= 1 ? 'eine Minute' : Math.round((g.c - prev.c) / 60) + ' Minuten') : '' }))));
    prev = g;
  }
  return out;
}
function txSpecials(M, h0, h1) {
  const out = []; const inR = e => e.h >= h0 && e.h <= h1;
  for (const e of M.ev) {
    if (!inR(e)) continue;
    if (e.t === 'red' || e.t === 'gelbrot') out.push(txF(txUse(M, ['In der {M}. Minute schwächte sich {T} selbst: {S} sah {K}.', 'Ein Knackpunkt war der Platzverweis gegen {S} ({M}.), danach musste {T} in Unterzahl auskommen.'], 'sr'), { M: txGM(e), T: txN(M, e.side), S: FN(e.p), K: e.t === 'red' ? 'Rot' : 'Gelb-Rot' }));
    if (e.t === 'pensave') out.push(txF(txUse(M, ['{K} hielt in der {M}. Minute einen Elfmeter von {S}.', 'Ein Elfmeter von {S} wurde zur Beute von {K} ({M}.).'], 'sp'), { M: txGM(e), K: LN(e.k), S: LN(e.p) }));
    if (e.t === 'penmiss') out.push(txF('{S} vergab in der {M}. Minute einen Strafstoß.', { M: txGM(e), S: LN(e.p) }));
  }
  const kp = {}; for (const e of M.ev) if (inR(e) && e.t === 'save' && (e.xg || 0) >= 0.2 && e.k) kp[e.k] = (kp[e.k] || 0) + 1;
  const top = Object.entries(kp).sort((a, b) => b[1] - a[1])[0];
  if (top && top[1] >= 2) { const k = +top[0]; const kSide = M.T[0].pl.some(m => m.p.id === k) ? 0 : 1; out.push(txF(txUse(M, ['{T} konnte sich bei {K} bedanken, der {NW} Großchancen entschärfte.', 'Ein großer Rückhalt war {KF}: {NWM} rettete der Keeper in höchster Not.', 'Dass es nicht anders stand, lag vor allem an {K} mit {NW} starken Paraden.'], 'kp'), { T: txN(M, kSide), K: LN(k), KF: FN(k), NW: txNum(top[1]), NWM: txNum(top[1]) + 'mal' })); }
  const posts = M.ev.filter(e => inR(e) && e.t === 'post').length; if (posts >= 2) out.push(txF(txUse(M, ['{N} stand zudem das Aluminium im Weg.', 'Dazu klatschte der Ball {n} an Pfosten oder Latte.'], 'po'), { N: txCap(txNum(posts)) + 'mal', n: txNum(posts) + 'mal' }));
  return out;
}
function txAdv(M, W, xgd, shd) {
  const weaker = txStr(M, W) + 4 < txStr(M, 1 - W);
  if (weaker && xgd >= 0) return 'überraschend, aber keinesfalls unverdient';
  if (weaker) return 'überraschend';
  if (xgd >= 0.9 && shd >= 5) return 'hochverdient';
  if (xgd >= 0.25) return 'verdient';
  if (xgd <= -0.45) return 'etwas glücklich';
  return '';
}
function txNextTxt(M, s) {
  const cid = txSide(M, s); if (typeof nextMatchOf !== 'function') return null; const nm = nextMatchOf(cid, G.day + 1); if (!nm) return null;
  const home = nm.m[0] === cid; const opp = home ? nm.m[1] : nm.m[0]; if (!G.clubs[opp]) return null;
  const gap = nm.d - G.day; const wd = TX_WD[wday(nm.d)]; const tm = timeTxt(nm.m[5]);
  const cup = G.cups && G.cups[nm.lid]; const cn = cup && typeof CUPS !== 'undefined' && CUPS[nm.lid] ? (/League|Liga/.test(CUPS[nm.lid].n) ? ' in der ' : ' im ') + CUPS[nm.lid].n : '';
  return { T: SHORTN(cid), WD: (gap <= 4 ? 'bereits am ' : 'am ') + wd, TM: tm, O: SHORTN(opp), H: home, CN: cn };
}
function txFazit(M, L, half) {
  try {
    const hEnd = half === 1 ? 1 : 9; const goals = txGoalsTo(M, hEnd, 1e9); const sc = [0, 0]; goals.forEach(g => sc[g.side]++);
    const st = M.st || {}; const xg = st.xg || [0, 0], sh = st.sh || [0, 0]; const W = sc[0] > sc[1] ? 0 : sc[1] > sc[0] ? 1 : -1;
    const HN = G.clubs[M.h].name, AN = G.clubs[M.a].name; const SC = `${sc[0]}:${sc[1]}`; const P = [];
    const poss = txPoss(M);
    if (half === 1) {
      if (W >= 0) { const adv = txAdv(M, W, xg[W] - xg[1 - W], sh[W] - sh[1 - W]); P.push(txF(txUse(M, ['{W} führt zur Pause {ADV}mit {SC} gegen {L}.', 'Halbzeit: {W} liegt {ADV}mit {SC} gegen {L} vorne.', 'Mit {SC} für {W} gegen {L} geht es in die Kabinen{ADVK}.'], 'h1'), { W: W === 0 ? HN : AN, L: W === 0 ? AN : HN, ADV: adv ? adv + ' ' : '', ADVK: adv ? ' – ' + adv : '', SC: W === 0 ? SC : `${sc[1]}:${sc[0]}` })); }
      else if (sc[0] === 0) P.push(txUse(M, [`Torlos geht es in die Kabinen.`, `Nach 45 Minuten steht es zwischen ${HN} und ${AN} noch 0:0.`, `Zur Pause gibt es noch keine Tore.`], 'h1'));
      else P.push(txF(txUse(M, ['Mit einem {SC} geht es in die Pause.', 'Remis zur Halbzeit: {H} und {A} trennen sich nach 45 Minuten {SC}.'], 'h1'), { SC, H: HN, A: AN }));
    } else if (M.ev.some(x => x.t === 'psoEnd')) {
      const pe = M.ev.filter(x => x.t === 'psoEnd').pop(); const ws = pe.side; const ps = `${pe.s[ws]}:${pe.s[1 - ws]}`;
      P.push(txF(txUse(M, ['{W} setzt sich im Elfmeterschießen mit {PS} gegen {L} durch!', 'Drama vom Punkt: {W} gewinnt das Elfmeterschießen gegen {L} mit {PS}!', 'Die Entscheidung fällt vom Punkt – und {W} hat die besseren Nerven ({PS}).'], 'ps'), { W: ws === 0 ? HN : AN, L: ws === 0 ? AN : HN, PS: ps }));
      P.push(`Nach 120 Minuten hatte es ${SC} gestanden.`);
    } else {
      const adv = W >= 0 ? txAdv(M, W, xg[W] - xg[1 - W], sh[W] - sh[1 - W]) : '';
      if (W >= 0) P.push(txF(txUse(M, ['{W} gewinnt {ADV}mit {SC} gegen {L}!', '{ADV2}Sieg für {W}: {SC} gegen {L}!', '{W} setzt sich {ADV}mit {SC} gegen {L} durch.'], 'f1'), { W: W === 0 ? HN : AN, L: W === 0 ? AN : HN, ADV: adv ? adv + ' ' : '', ADV2: ({ 'überraschend, aber keinesfalls unverdient': 'Überraschender, aber verdienter ', 'überraschend': 'Überraschender ', 'verdient': 'Verdienter ', 'hochverdient': 'Hochverdienter ', 'etwas glücklich': 'Etwas glücklicher ' })[adv] || '', SC: W === 0 ? SC : `${sc[1]}:${sc[0]}` }));
      else if (sc[0] === 0) P.push(txUse(M, [`Keine Tore: ${HN} und ${AN} trennen sich 0:0.`, `Nullnummer zwischen ${HN} und ${AN}.`, `Es bleibt beim 0:0 zwischen ${HN} und ${AN}.`], 'f1'));
      else P.push(txF(txUse(M, ['{H} und {A} trennen sich {SC}.', 'Punkteteilung: {H} und {A} spielen {SC} unentschieden.', 'Remis! {H} und {A} trennen sich mit {SC}.'], 'f1'), { H: HN, A: AN, SC }));
    }
    // Verlauf
    const first = goals[0];
    if (half === 1 || !goals.some(g => g.h === 1)) {
      const w = txWin(M, 1, 0, 900);
      if (first && first.h === 1 && txGM(first) <= 10) P.push(txF(txUse(M, ['Dabei erwischte {T} einen Traumstart: {S} traf bereits in der {M}. Minute.', '{TP} profitierten von einem perfekten Start, {S} war schon in der {M}. Minute erfolgreich.'], 'st'), { T: txN(M, first.side), TP: txCap(txP(M, first.side, 'st')), S: FN(first.p), M: txGM(first) }));
      else if (w.sh[0] - w.sh[1] >= 2 || w.sh[1] - w.sh[0] >= 2) { const s = w.sh[0] > w.sh[1] ? 0 : 1; P.push(txF(txUse(M, ['{T} erwischte den besseren Start und setzte die ersten Akzente.', 'In der Anfangsphase gab {T} den Ton an.'], 'st'), { T: txN(M, s) })); }
      else P.push(txUse(M, ['Beide Teams tasteten sich zunächst vorsichtig ab.', 'Die Anfangsphase war von gegenseitigem Respekt geprägt.', 'Zu Beginn neutralisierten sich beide Mannschaften weitgehend.'], 'st'));
      const fromH1 = first && first.h === 1 && txGM(first) <= 10 ? { h: first.h, c: first.c + 0.01 } : { h: 1, c: 0 };
      const gs = txGoalStory(M, goals.filter(g => g.h === 1), fromH1); if (gs.length > 3) { P.push(...gs.slice(0, 2)); P.push(`Danach fielen bis zur Pause noch ${txNum(gs.length - 2)} weitere Treffer.`); } else P.push(...gs);
    } else {
      const ht = [0, 0]; goals.filter(g => g.h === 1).forEach(g => ht[g.side]++);
      P.push(ht[0] === ht[1] ? txUse(M, [`Zur Pause stand es ${ht[0]}:${ht[1]}.`, `Nach einer ausgeglichenen ersten Hälfte ging es mit ${ht[0]}:${ht[1]} in die Kabinen.`], 'ht') : txF(txUse(M, ['Zur Pause lag {T} mit {HT} vorne.', 'Nach 45 Minuten führte {T} {HT}.'], 'ht'), { T: txN(M, ht[0] > ht[1] ? 0 : 1), HT: `${Math.max(...ht)}:${Math.min(...ht)}` }));
    }
    if (half === 2) {
      const w2 = txWin(M, 2, 0, 1e9); const g2 = goals.filter(g => g.h >= 2);
      if (w2.sh[0] - w2.sh[1] >= 4 || w2.sh[1] - w2.sh[0] >= 4) { const s = w2.sh[0] > w2.sh[1] ? 0 : 1; P.push(txF(txUse(M, ['Nach dem Wiederanpfiff übernahm {T} das Kommando.', 'Im zweiten Durchgang drückte vor allem {T} aufs Tempo.', '{TP} kamen deutlich entschlossener aus der Kabine.'], 's2'), { T: txN(M, s), TP: txCap(txP(M, s, 's2')) })); }
      const g90 = goals.filter(g => g.h === 2 && g.c < ET0), gET = goals.filter(g => g.c >= ET0);
      const gs = txGoalStory(M, goals, { h: 2, c: 0 }).slice(0, g90.length + gET.length);
      if (M.et) { const r90 = [0, 0]; goals.filter(g => g.h === 1 || g.c < ET0).forEach(g => r90[g.side]++); const etTxt = `Nach 90 Minuten stand es ${r90[0]}:${r90[1]}, es ging in die Verlängerung${gET.length ? '.' : ', in der keine Tore mehr fielen.'}`; gs.splice(g90.length, 0, etTxt); } if (gs.length > 3) { P.push(gs[0]); P.push(gs.length > 4 ? `Danach ging es Schlag auf Schlag.` : txUse(M, ['Die Partie wogte hin und her.', 'Und es blieb turbulent.'], 'tu')); P.push(...gs.slice(-2)); } else P.push(...gs);
      if (!g2.length && goals.length) P.push(txUse(M, ['Im zweiten Durchgang fielen keine Tore mehr.', 'Nach der Pause tat sich auf der Anzeigetafel nichts mehr.'], 'n2'));
      // Wende?
      let run = [0, 0], behind = [false, false]; for (const g of goals) { run[g.side]++; if (run[0] < run[1]) behind[0] = true; if (run[1] < run[0]) behind[1] = true; }
      if (W >= 0 && behind[W]) P.push(txF(txUse(M, ['{TP} haben die Partie damit gedreht.', 'Eine starke Moral: {T} lag zwischenzeitlich hinten und drehte das Spiel noch.'], 'wd'), { T: txN(M, W), TP: txCap(txP(M, W, 'wd')) }));
      if (W < 0 && goals.length && (behind[0] || behind[1])) { const lost = behind[0] ? 1 : 0; const led = run && goals.some((g, i) => { const r = [0, 0]; goals.slice(0, i + 1).forEach(x => r[x.side]++); return r[lost] > r[1 - lost]; }); if (led) P.push(txF(txUse(M, ['{T} verspielte damit eine Führung.', 'Für {T} fühlt sich das Remis nach der Führung wie eine Niederlage an.'], 'vs'), { T: txN(M, lost) })); }
      const last = goals[goals.length - 1]; const psoX = M.ev.some(x => x.t === 'psoEnd'); if (!psoX && last && last.c >= ET0 && W >= 0) P.push('Die Entscheidung fiel erst in der Verlängerung.'); else if (!psoX && last && txGM(last) >= 85 && last.h >= 2 && Math.abs(sc[0] - sc[1]) <= 1) P.push(txUse(M, ['Die Entscheidung fiel also erst in der Schlussphase.', 'Ein später Treffer hat dieses Spiel entschieden.'], 'lt'));
    }
    P.push(...txSpecials(M, half === 1 ? 1 : 1, half === 1 ? 1 : 9).slice(0, 2));
    if (poss && (sh[0] + sh[1]) > 0) {
      const ps = poss[0] >= poss[1] ? 0 : 1; const xs = xg[0] >= xg[1] ? 0 : 1;
      if (Math.abs(poss[0] - poss[1]) >= 16 && ps !== xs && xg[xs] - xg[ps] >= 0.3) P.push(txF(txUse(M, ['{T} hatte zwar mehr Ballbesitz ({P} Prozent), die gefährlicheren Szenen gehörten aber {O}.', 'Ballbesitz ist nicht alles: {T} kam auf {P} Prozent, die besseren Chancen hatte {O}.'], 'po'), { T: txN(M, ps), O: txN(M, xs), P: poss[ps] }));
      else if (Math.abs(poss[0] - poss[1]) >= 16) P.push(sh[ps] - sh[1 - ps] >= 3 ? txF(txUse(M, ['{T} bestimmte mit {P} Prozent Ballbesitz das Geschehen und kam auf {SH}:{SH2} Torschüsse.', 'Die Statistik spricht für {T}: {P} Prozent Ballbesitz, {SH}:{SH2} Abschlüsse.'], 'po'), { T: txN(M, ps), P: poss[ps], SH: sh[ps], SH2: sh[1 - ps] }) : txF(txUse(M, ['{T} hatte mit {P} Prozent mehr vom Ball.', 'Mehr Ballbesitz hatte {T} ({P} Prozent).'], 'po2'), { T: txN(M, ps), P: poss[ps] }));
    }
    if (half === 1) {
      const d = Math.abs(sc[0] - sc[1]);
      P.push(d >= 3 ? txUse(M, ['Die Vorentscheidung scheint gefallen.', 'Es müsste schon viel passieren, damit dieses Spiel noch kippt.'], 'ou') : d >= 1 ? txF(txUse(M, ['Entschieden ist hier aber noch nichts.', 'Kann {T} nach der Pause zurückschlagen?', 'Die zweite Hälfte dürfte spannend werden – {TP} brauchen eine Reaktion.'], 'ou'), { T: txN(M, sc[0] < sc[1] ? 0 : 1), TP: txP(M, sc[0] < sc[1] ? 0 : 1, 'ou') }) : txUse(M, ['Die zweite Hälfte verspricht Spannung.', 'Alles ist offen für die zweiten 45 Minuten.', 'Wer findet nach der Pause den Schlüssel?'], 'ou'));
    } else {
      const b = txBest(M); if (b) { const ga = txGA(M, b.id); const what = ga.g >= 2 ? `mit ${txNum(ga.g)} Toren${ga.a ? ' und ' + (ga.a === 1 ? 'einer Vorlage' : txNum(ga.a) + ' Vorlagen') : ''}` : ga.g === 1 ? (ga.a ? 'mit Tor und Vorlage' : 'mit seinem Treffer') : ga.a ? `mit ${ga.a === 1 ? 'einer Vorlage' : txNum(ga.a) + ' Vorlagen'}` : b.pos === 'TW' ? 'mit starken Paraden' : 'mit einer starken Leistung'; P.push(txF(txUse(M, ['Bester Mann auf dem Platz war {X} {W}.', 'Herausragend: {X} {W}.', 'Als Spieler des Spiels glänzte {X} {W}.'], 'pm'), { X: FN(b.id), W: what })); }
      if (txIsLeague(M)) {
        const lid = txLg(M); const before = table(lid); const after = txTable(lid, txLiveExtra(M, L)); const n = after.length;
        const tpl = (s) => { const cid = txSide(M, s); const b0 = txPlace(before, cid), a0 = txPlace(after, cid); const row = after[a0 - 1]; return { b0, a0, pk: row ? row.pk : 0, T: txN(M, s) }; };
        const x = [tpl(0), tpl(1)];
        const ts = s => { const r = x[s]; const won = W === s, lost = W === 1 - s;
          if (r.a0 === 1 && r.b0 !== 1) return `${r.T} übernimmt damit die Tabellenführung!`;
          if (r.a0 === 1) return lost ? `Trotz der Niederlage bleibt ${r.T} Tabellenführer.` : `${r.T} bleibt Tabellenführer.`;
          if (r.a0 === n && r.b0 !== n) return `${r.T} ist neues Schlusslicht.`;
          if (r.a0 === n) return won ? `Trotz des Sieges bleibt ${r.T} Tabellenletzter.` : `${r.T} bleibt Tabellenletzter.`;
          if (won && r.a0 < r.b0) return txF(txUse(M, ['Durch den Sieg klettert {T} auf Platz {P} ({PK} Punkte).', '{T} springt mit nun {PK} Punkten auf Rang {P}.'], 'tb'), { T: r.T, P: r.a0, PK: r.pk });
          if (lost && r.a0 > r.b0) return txF(txUse(M, ['{T} rutscht auf Rang {P} ab.', 'Für {T} geht es in der Tabelle runter auf Platz {P}.'], 'tb'), { T: r.T, P: r.a0 });
          return txF(txUse(M, ['{T} steht {NOW} auf Rang {P} ({PK} Punkte).', '{T} bleibt vorerst auf Platz {P}.'], 'tb'), { T: r.T, P: r.a0, PK: r.pk, NOW: 'jetzt' });
        };
        P.push(ts(W >= 0 ? W : 0) + ' ' + ts(W >= 0 ? 1 - W : 1));
      }
      const nx = [txNextTxt(M, 0), txNextTxt(M, 1)].filter(Boolean);
      if (nx.length) P.push(nx.map((o, i) => txF(i === 0 ? txUse(M, ['Für {T} geht es {WD} ({TM} Uhr){CN} {HA} {O} weiter.', 'Weiter geht es für {T} {WD}{CN} {HA} {O} ({TM} Uhr).'], 'nx') : txUse(M, ['{T} trifft {WD}{CN} auf {O}.', '{T} ist {WD}{CN} {HA2} {O} gefordert.'], 'nx2'), Object.assign({}, o, { HA: o.H ? 'mit einem Heimspiel gegen' : 'bei', HA2: o.H ? 'gegen' : 'bei' }))).join(' '));
      if ((M.fx ? M.fx.m[5] : 930) >= 1080 && txH32(M.h + M.a) % 3 === 0) P.push('Einen schönen Abend noch!');
    }
    return P.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  } catch (err) { console.error(err); return null; }
}

// ---------- Meldungen im Spiel: Kopfzeilen und Zusätze ----------
const TX_LOW = { foul: 1, fk: 1, corner: 1, cross: 1, off: 1, scene: 1, pulse: 1, flow: 1, counter: 1, gegenpress: 1, block: 1, mis: 1, flag: 1, note: 1 };
const txPat = t => String(t || '').replace(/[A-ZÄÖÜ][\wäöüßéáćčšžñíóúı'-]*/g, 'X').replace(/\d+/g, 'N');
function txLine(M, e, L) {
  const r = txLine0(M, e, L);
  if (!r || Array.isArray(r) || !TX_LOW[e.t] || (e.t === 'note' && /📺/.test(e.ic || ''))) return r;
  M._txpt = M._txpt || {}; const k = txPat(r.txt); const n = M._txpt[k] || 0; if (n >= 2) return null; M._txpt[k] = n + 1; return r;
}
function txLine0(M, e, L) {
  let base = null;
  try { base = tickerLine(M, e); } catch (err) { console.error(err); }
  try {
    const T = txSide(M, e.side);
    const mark = l => { if (l) M._ll = e.c; return l; };
    switch (e.t) {
      case 'goal': return base ? mark(txGoalLine(M, e, base)) : null;
      case 'yel': return base ? Object.assign(base, { hd: `Gelbe Karte für ${FN(e.p)} (${SHORTN(T)})` }) : null;
      case 'gelbrot': return base ? Object.assign(base, { hd: `Gelb-Rote Karte für ${FN(e.p)} (${SHORTN(T)})` }) : null;
      case 'red': return base ? Object.assign(base, { hd: `Rote Karte für ${FN(e.p)} (${SHORTN(T)})` }) : null;
      case 'pen': { if (!base) return null; const cu = txCulprit(M, e); return Object.assign(base, { hd: `Elfmeter für ${G.clubs[T].name}`, sub: cu ? `verursacht durch ${FN(cu)}` : null }); }
      case 'pensave': return base ? Object.assign(base, { hd: `${SHORTN(T)} vergibt – Elfmeter gehalten` }) : null;
      case 'penmiss': return base ? Object.assign(base, { hd: `${SHORTN(T)} vergibt – Elfmeter verschossen` }) : null;
      case 'sub': return base ? mark(txSubLine(M, e, base)) : null;
      case 'ko': return base ? Object.assign(base, { hd: 'Spielbeginn' }) : null;
      case 'flow': return base ? mark(txFlow(M, e, base)) : null;
      case 'gegenpress': return base && e.p ? txQuick(M, e, base, TX_GP, 'gp') : null;
      case 'counter': return base && e.p ? txQuick(M, e, base, TX_CN, 'cn') : null;
      case 'form': { M._txfm = M._txfm || ['', '']; if (M._txfm[e.side] === e.f) return null; M._txfm[e.side] = e.f; const i = M.ev.indexOf(e); for (let k = i - 1; k >= 0 && k > i - 6; k--) { const x = M.ev[k]; if (x.h === e.h && e.c - x.c <= 3 && x.t === 'note' && x.side === e.side && /Umstellung/.test(x.txt || '')) return null; } return base; }
      case 'ko2': {
        if (!base) return null; const subs = M.ev.filter(x => x.t === 'sub' && x.h === 2 && x.c <= HALF + 3);
        const info = !subs.length ? txUse(M, ['Beide Mannschaften kommen unverändert aus der Kabine.', 'Personell bleibt zunächst alles beim Alten.', 'Keine Wechsel zur Pause.'], 'k2') :
          [0, 1].map(s => { const x = subs.filter(y => y.side === s); return x.length ? `${SHORTN(txSide(M, s))} hat zur Pause gewechselt: ${x.map(y => `${LN(y.inn)} für ${LN(y.out)}`).join(', ')}.` : null; }).filter(Boolean).join(' ');
        return Object.assign(base, { hd: 'Anpfiff 2. Halbzeit', txt: txCap(info + ' ' + base.txt) });
      }
      case 'ht': { if (!base) return null; const fz = txFazit(M, L, 1); const a = [Object.assign(base, { hd: 'Halbzeitpfiff' })]; if (fz) a.push({ min: base.min, ic: '📝', hd: 'Halbzeitfazit', txt: fz, big: false, t: 'fazit' }); return a; }
      case 'ft': { if (!base) return null; const fz = txFazit(M, L, 2); const a = [Object.assign(base, { hd: 'Spielende', txt: fz ? base.txt.replace(/ Bester Spieler auf dem Platz: [^.]+\./, '') : base.txt })]; if (fz) a.push({ min: base.min, ic: '📝', hd: 'Fazit', txt: fz, big: false, t: 'fazit' }); return a; }
      default: return base;
    }
  } catch (err) { console.error(err); return base; }
}
// Zusätzliche Meldungen nach Spielzeit: Nachspielzeit, Zahlen zum Spiel, Einordnung, Blitztabelle
function txFacts(M) {
  const F = [];
  for (const s of [0, 1]) {
    const cid = txSide(M, s);
    F.push({ k: 'top' + s, f: () => { const on = M.T[s].pl.filter(m => m.to == null).map(m => m.p).filter(p => p.st && p.club === cid); const b = on.sort((a, c) => c.st.g - a.st.g)[0]; if (!b || b.st.g < 3) return null; const now = txGoalsTo(M, 9, 1e9).filter(g => g.p === b.id).length;
      return txF(txUse(M, ['{X} ist mit {G} Saisontoren der gefährlichste Angreifer von {T}{NOW}', 'Ein Auge sollte man auf {X} haben: {G} Ligatore hat er schon auf dem Konto{NOW}'], 'tf' + s), { X: FN(b.id), G: b.st.g, T: SHORTN(cid), NOW: now ? ` – und heute hat er auch schon getroffen.` : `. Heute wartet er noch auf seinen Treffer.` }); } });
    F.push({ k: 'as' + s, f: () => { const on = M.T[s].pl.filter(m => m.to == null).map(m => m.p).filter(p => p.st && p.club === cid); const b = on.sort((a, c) => c.st.as - a.st.as)[0]; if (!b || b.st.as < 3) return null; return txF(txUse(M, ['{X} ist der Ideengeber bei {T}: {A} Vorlagen in dieser Saison.', 'Viel läuft über {X}, der bereits {A} Treffer vorbereitet hat.'], 'af' + s), { X: FN(b.id), A: b.st.as, T: SHORTN(cid) }); } });
    F.push({ k: 'no' + s, f: () => { const st = M.st; if (!st || !st.sh || st.sh[s] > 0) return null; return txF(txUse(M, ['{T} wartet noch auf den ersten Torschuss – offensiv geht bislang wenig.', 'Von {T} kommt nach vorne noch gar nichts, nicht ein Abschluss bislang.'], 'ns' + s), { T: SHORTN(cid) }); } });
    F.push({ k: 'bk' + s, f: () => { const b = M.T[s].bench.map(id => G.players[id]).filter(p => p && p.st).sort((a, c) => c.st.g - a.st.g)[0]; if (!b || b.st.g < 3) return null; return txF(txUse(M, ['Auf der Bank von {T} wartet mit {X} ein Joker, der schon {GM} getroffen hat.', 'Option von der Bank: {X} ({G} Saisontore) sitzt bei {T} zunächst draußen.'], 'bk' + s), { T: SHORTN(cid), X: FN(b.id), G: b.st.g, GM: txNum(b.st.g) + 'mal' }); } });
  }
  F.push({ k: 'ref', f: () => { const st = M.st; if (!st || !st.fo || !M.refN) return null; const fo = st.fo[0] + st.fo[1]; const cards = M.ev.filter(x => x.t === 'yel' || x.t === 'red' || x.t === 'gelbrot').length;
    if (fo >= 14 && cards <= 1) return txF(txUse(M, ['Schiedsrichter {R} lässt viel laufen: {FO} Fouls, aber kaum Karten.', '{R} hat eine großzügige Linie und lässt die Mannschaften spielen.'], 'rf'), { R: M.refN, FO: fo });
    if (cards >= 4) return txF(txUse(M, ['{R} greift durch: Schon {C} Verwarnungen in dieser Partie.', 'Es ist eine kartenreiche Partie, {R} hat bereits {CM} in die Tasche gegriffen.'], 'rf'), { R: M.refN, C: cards, CM: txNum(cards) + 'mal' }); return null; } });
  F.push({ k: 'fan', f: () => { const w = M.wx || {}; if (!w.sold && !w.derby) return null; const d = txDem(M.h); return txUse(M, [`Die Stimmung auf den Rängen ist prächtig, ${d ? 'die ' + d + ' Fans peitschen' : 'die Heimfans peitschen'} ihr Team nach vorne.`, 'Die Fans sorgen für eine lautstarke Kulisse, das Stadion bebt.', 'Ohrenbetäubender Lärm auf den Rängen – die Zuschauer sind voll da.'], 'fan'); } });
  return F;
}
function txDataLine(M, mn) {
  const st = M.st; if (!st || !st.sh) return null; const poss = txPoss(M); const xg = st.xg || [0, 0];
  const f = v => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',');
  let t = `Die Zahlen nach ${mn} Minuten: ${poss ? `Ballbesitz ${poss[0]}:${poss[1]} Prozent, ` : ''}Torschüsse ${st.sh[0]}:${st.sh[1]}${st.sot ? ` (aufs Tor ${st.sot[0]}:${st.sot[1]})` : ''}, Expected Goals ${f(xg[0])}:${f(xg[1])}.`;
  if (poss && Math.abs(poss[0] - poss[1]) >= 14) { const ps = poss[0] > poss[1] ? 0 : 1; const xs = xg[0] >= xg[1] ? 0 : 1; t += ' ' + (ps === xs ? txF(txUse(M, ['{T} hat die Partie auch statistisch im Griff.', 'Die Werte unterstreichen die Überlegenheit von {T}.'], 'dl'), { T: txN(M, ps) }) : txF(txUse(M, ['Viel Ballbesitz für {T}, die gefährlicheren Aktionen hat aber {O}.', 'Ballbesitz ist nicht alles: Bei den Chancen liegt {O} vorne.'], 'dl'), { T: txN(M, ps), O: txN(M, xs) })); }
  return t;
}
function txBlitz(M, L) {
  if (!txIsLeague(M)) return null; const lid = txLg(M); const b = table(lid); if (!b.some(r => r.sp > 0)) return null;
  const a = txTable(lid, txLiveExtra(M, L)); const ch = [0, 1].map(s => { const cid = txSide(M, s); return { s, b0: txPlace(b, cid), a0: txPlace(a, cid) }; });
  const best = ch.slice().sort((x, y) => Math.abs(y.a0 - y.b0) - Math.abs(x.a0 - x.b0))[0];
  if (!best || best.a0 === best.b0) return null; const T = txN(M, best.s);
  return txF(txUse(M, best.a0 < best.b0 ? ['Ein Blick auf die Blitztabelle: Stand jetzt würde {T} auf Platz {P} klettern.', 'In der Blitztabelle springt {T} aktuell auf Rang {P} – vor dem Spieltag war es Platz {B}.'] : ['Die Blitztabelle zeigt: Stand jetzt würde {T} auf Platz {P} abrutschen.', 'Bitter für {T}: In der Blitztabelle geht es derzeit runter auf Rang {P}.'], 'bz'), { T, P: best.a0, B: best.b0 });
}
function txExtra(M, L) {
  const out = []; if (!M || !L || !M.T) return out;
  try {
    const now = L.half, clk = L.clock; if (M.half !== now && !(M.half > now)) return out;
    const add = (min, ic, hd, txt, big) => { if (!txt) return; M._ll = clk; out.push({ min, ic, hd, txt: txCap(txt), big: !!big, t: 'x' }); };
    // Nachspielzeit
    if (now === 1 && clk >= HALF && !M._txs1 && M.half === 1) { M._txs1 = 1; const n = Math.max(1, Math.round((M.st1 || 60) / 60)); add("45'", '⏱', 'Nachspielzeit', `Es ${n === 1 ? 'wird eine Minute' : 'werden ' + n + ' Minuten'} nachgespielt.`); }
    if (now === 2 && clk >= 2 * HALF && clk < ET0 && !M._txs2 && M.half === 2 && M.phase === 'live') { M._txs2 = 1; const n = Math.max(1, Math.round((M.st2 || 120) / 60)); const d = Math.abs(M.sc[0] - M.sc[1]);
      add("90'", '⏱', 'Nachspielzeit', `Es ${n === 1 ? 'wird eine Minute' : 'werden ' + n + ' Minuten'} nachgespielt.` + (d <= 1 ? ' ' + txUse(M, ['Jetzt wird es noch einmal richtig spannend!', 'Die letzten Minuten laufen – reicht es noch für einen Treffer?', 'Herzschlagfinale!'], 'ns') : '')); }
    if (M.phase !== 'live' || clk > (now === 1 ? HALF : 2 * HALF)) return out;
    const mn = txMin(now, clk);
    // geplante Einordnungen
    if (!M._txpl) { const h = k => txH32(M.h + M.a + k) % 5; M._txpl = [{ m: 19 + h(1), k: 'data' }, { m: 31 + h(2), k: 'ctx' }, { m: 40 + h(7) % 3, k: 'ctx' }, { m: 55 + h(3), k: 'ctx' }, { m: 67 + h(4), k: 'data' }, { m: 74 + h(5), k: 'blitz' }, { m: 80 + h(6) % 3, k: 'ctx' }]; M._txf = txFacts(M); }
    const quiet = clk - (M._ll || -999) > 45;
    for (const p of M._txpl) {
      if (p.done || mn < p.m || (p.m <= 45) !== (now === 1)) continue;
      if (!quiet && mn < p.m + 4) break;
      p.done = true;
      if (p.k === 'data') { const t = txDataLine(M, mn); if (t) add(`${mn}'`, '📊', null, t); }
      else if (p.k === 'blitz') { const t = txBlitz(M, L); if (t) add(`${mn}'`, '📋', null, t); else p.k = 'ctx'; }
      if (p.k === 'ctx') { M._txfu = M._txfu || {}; const order = M._txf.map((f, i) => ({ f, i, r: txH32(M.h + f.k + p.m) % 97 })).sort((a, b) => a.r - b.r); for (const o of order) { if (M._txfu[o.f.k]) continue; const t = o.f.f(); if (t) { M._txfu[o.f.k] = 1; add(`${mn}'`, '🗒️', null, t); break; } } }
      break;
    }
  } catch (err) { console.error(err); }
  return out;
}

// ---------- Einordnung im Spielfluss (ersetzt die kurzen Standardsätze, große Auswahl, keine Wiederholung) ----------
const TX_FLOW = {
  dom: ['{T} hat den Ball, {O} lässt kommen. Viel passiert aber nicht, zu oft endet der Angriff an der Strafraumgrenze.', '{TP} schieben den Ball geduldig hin und her und warten auf die Lücke. {OP} verteidigen kompakt.', '{P} Prozent Ballbesitz für {T}, doch die Passstafetten bleiben vor dem Sechzehner hängen.', 'Klare Rollenverteilung: {T} kontrolliert das Geschehen, {O} beschränkt sich aufs Verteidigen.', '{OP} stehen tief und machen die Räume eng, {T} findet derzeit kein Mittel.', 'Geduldsspiel: {T} lässt den Ball zirkulieren, {O} lauert auf einen Fehler im Aufbau.', '{TP} bestimmen das Tempo, die letzte Konsequenz fehlt allerdings noch.', 'Spielkontrolle bei {T}, Torgefahr bleibt bislang Mangelware.', 'Wieder und wieder suchen {TP} den Weg über die Flügel, doch die Hereingaben finden keinen Abnehmer.', '{O} überlässt {T} bereitwillig den Ball und hofft auf schnelle Gegenstöße.'],
  push: ['{T} drückt jetzt mächtig aufs Tempo, {O} kommt kaum noch aus der eigenen Hälfte.', 'Druckphase von {T}! {NW} Abschlüsse allein in den letzten Minuten.', '{OP} wanken, {TP} bleiben dran – das nächste Tor liegt in der Luft.', '{T} rennt an, {O} verteidigt mit Mann und Maus.', 'Es ist ein Sturmlauf von {T}, {O} kann sich kaum befreien.', '{TP} schnüren {OP} am eigenen Strafraum ein.', 'Jetzt brennt es lichterloh im Strafraum von {O}, {T} macht ordentlich Dampf.', 'Eine Ecke nach der anderen, ein Abschluss nach dem anderen: {T} ist am Drücker.'],
  even: ['Viel Mittelfeld, wenig Strafraum: Beide Teams neutralisieren sich derzeit.', 'Die Partie hat sich etwas beruhigt, Torszenen sind gerade Mangelware.', 'Ein zähes Ringen im Zentrum, keine Mannschaft findet die Lücke.', 'Es geht hin und her, allerdings ohne echte Gefahr vor den Toren.', 'Taktisch geprägte Phase: Beide Defensivreihen stehen sicher.', 'Ruhigere Minuten, {H} und {A} belauern sich.', 'Keine Mannschaft will den ersten Fehler machen, entsprechend vorsichtig geht es zu.', 'Die Zuschauer warten auf den nächsten Höhepunkt, das Spiel plätschert gerade etwas dahin.', 'Viele Zweikämpfe, viele Unterbrechungen – ein richtiger Spielfluss will nicht aufkommen.', 'Beide Mannschaften sind um Kontrolle bemüht, zwingend wird es im Moment auf keiner Seite.'],
  open: ['Offener Schlagabtausch! Beide Teams suchen den direkten Weg zum Tor.', 'Hier ist richtig Feuer drin, Chancen gibt es auf beiden Seiten.', 'Rauf und runter: {H} und {A} liefern sich ein offenes Duell.', 'Unterhaltsame Phase, beide Abwehrreihen bekommen reichlich Arbeit.', 'Es ist ein munteres Spiel, keiner der beiden Trainer kann sich zurücklehnen.', 'Kein Abtasten mehr: Beide Mannschaften gehen volles Risiko.'],
  goal: ['Der Treffer hat Spuren hinterlassen: {LP} wirken verunsichert, {GP} spielen jetzt mit breiter Brust.', 'Nach dem Tor ist {G} obenauf.', '{L} muss sich nach dem Gegentreffer erst einmal schütteln.', 'Die Antwort von {L}? Bislang Fehlanzeige.', '{LP} versuchen sofort zu reagieren und rücken weiter auf.', 'Das Tor hat dem Spiel gutgetan, jetzt ist Leben in der Partie.'],
  leadLate: ['Noch {R} Minuten. {T} verwaltet den Vorsprung, {O} rennt an.', '{TP} ziehen sich weit zurück und verteidigen die Führung mit Mann und Maus – noch {R} Minuten.', 'Die Uhr tickt für {T}. {O} wirft alles nach vorne, sogar die Innenverteidiger schalten sich mit ein.', 'Kann {O} noch einmal zurückschlagen? Viel Zeit bleibt nicht mehr, noch {R} Minuten.', '{T} spielt clever auf Zeit, jede Unterbrechung wird ausgekostet.'],
  drawLate: ['Noch {R} Minuten, es steht unentschieden. Wer geht noch ins Risiko?', 'Die Schlussphase läuft. Beide Teams scheinen mit dem Punkt leben zu können.', 'Wer hat noch die Kraft für den Lucky Punch? Noch {R} Minuten.', 'Die Beine werden schwerer, die Fehler häufiger – jetzt kann ein einziger Moment entscheiden.'],
};
function txFlow(M, e, base) {
  const st = e.snap || M.st; if (!st || !st.poss) return base;
  const tot = st.poss[0] + st.poss[1] || 1; const p0 = st.poss[0] / tot; const mn = txGM(e); const sc = e.snap && e.snap.sc ? e.snap.sc : txGoalsTo(M, e.h, e.c).reduce((s, g) => { s[g.side]++; return s; }, [0, 0]);
  const w = txWin(M, e.h, e.c - 300, e.c + 0.01); const lastG = txGoalsTo(M, e.h, e.c).filter(g => g.h === e.h && e.c - g.c < 240).pop();
  const o = { H: txN(M, 0), A: txN(M, 1) }; let key, s;
  if (mn > 80 && e.h >= 2) { key = sc[0] === sc[1] ? 'drawLate' : 'leadLate'; s = sc[0] > sc[1] ? 0 : 1; o.R = Math.max(1, 90 - mn); }
  else if (lastG) { key = 'goal'; o.G = txN(M, lastG.side); o.L = txN(M, 1 - lastG.side); o.GP = txP(M, lastG.side, 'fg'); o.LP = txP(M, 1 - lastG.side, 'fl'); }
  else if (w.sh[0] >= 3 && w.sh[0] - w.sh[1] >= 2) { key = 'push'; s = 0; o.N = w.sh[0]; }
  else if (w.sh[1] >= 3 && w.sh[1] - w.sh[0] >= 2) { key = 'push'; s = 1; o.N = w.sh[1]; }
  else if (w.sh[0] >= 2 && w.sh[1] >= 2) key = 'open';
  else if (p0 >= 0.58 || p0 <= 0.42) { key = 'dom'; s = p0 >= 0.5 ? 0 : 1; o.P = Math.round(Math.max(p0, 1 - p0) * 100); }
  else key = 'even';
  if (s != null) { o.T = txN(M, s); o.O = txN(M, 1 - s); o.TP = txP(M, s, 'ft'); o.OP = txP(M, 1 - s, 'fo'); o.NW = txCap(txNum(o.N || 0)); }
  let t = txF(txUse(M, TX_FLOW[key], 'fl'), o);
  t = t.replace(/(^|[.!?:] )(die|der)\b/g, (m0, a, b) => a + b[0].toUpperCase() + b.slice(1));
  return Object.assign({}, base, { txt: txCap(t) });
}

// ---------- Reaktion auf ein Tor (statt der festen Kurzsätze) ----------
const TX_REACT = {
  first: ['{T} geht in Führung!', 'Die Führung für {T}!', '{TP} jubeln, der erste Treffer des Spiels gehört ihnen.', 'Damit liegt {T} vorne.'],
  firstLate: ['Kurz vor Schluss die Führung für {T} – ist das die Entscheidung?', 'Der späte Führungstreffer! {O} bleibt kaum noch Zeit.'],
  eq: ['Alles wieder offen!', 'Der Ausgleich!', '{T} schlägt zurück!', 'Und schon ist die Partie wieder ausgeglichen.'],
  eqLate: ['Der späte Ausgleich! {TP} werden sich wie Sieger fühlen.', 'In letzter Minute! {T} rettet sich einen Punkt.', 'Was für ein Spätausgleich!'],
  turn: ['{T} hat das Spiel gedreht!', 'Die Partie ist gekippt, {T} liegt jetzt vorne.', 'Die Wende ist perfekt!'],
  again: ['{T} geht erneut in Führung.', 'Und wieder liegt {T} vorne!'],
  winLate: ['Ist das der Siegtreffer? {O} bleibt kaum noch Zeit!', 'Der späte Lucky Punch für {T}!', 'Da ist die Führung in der Schlussphase – {TP} flippen aus!'],
  dbl: ['Der Doppelschlag!', 'Zwei Tore in kurzer Zeit – {O} ist geschockt.', 'Schlag auf Schlag!'],
  ext: ['{T} legt nach!', '{T} baut die Führung aus.', 'Das ist ein wichtiges Polster für {T}.', 'Jetzt wird es schwer für {O}.'],
  ko: ['Das dürfte die Entscheidung sein.', 'Spätestens jetzt ist der Deckel drauf.', 'Damit ist die Messe gelesen.', 'Die Vorentscheidung!'],
  rout: ['Das wird deutlich!', '{O} bricht komplett ein.', 'Ein Klassenunterschied an diesem Tag.', 'Es läuft alles für {T}.'],
  back: ['Der Anschlusstreffer, {T} ist wieder dran!', 'Nur noch ein Tor Rückstand für {T}!', 'Neue Hoffnung für {TP}!'],
  back2: ['{T} verkürzt, abgeschrieben ist hier noch nichts.', 'Ein Lebenszeichen von {T}!', 'Da ist der Treffer für {T} – reicht die Zeit noch für mehr?'],
  cosm: ['Nur noch Ergebniskosmetik.', 'Immerhin der Ehrentreffer für {T}.', 'Ein kleiner Trost für {TP}.'],
};
function txReact(M, e) {
  const sc = e.sc || M.sc, s = e.side, me = sc[s], ot = sc[1 - s], mn = txGM(e), late = e.h >= 2 && mn >= 84;
  const prev = txGoalsTo(M, e.h, e.c - 0.01); const last = prev[prev.length - 1];
  const wasBehind = (() => { const r = [0, 0]; for (const g of prev) { r[g.side]++; if (r[s] < r[1 - s]) return true; } return false; })();
  let k;
  if (me === ot) k = late ? 'eqLate' : 'eq';
  else if (me < ot) k = me - ot === -1 ? 'back' : mn >= 75 ? 'cosm' : 'back2';
  else if (me === 1 && ot === 0) k = late ? 'firstLate' : 'first';
  else if (me - ot === 1) k = late ? 'winLate' : wasBehind && me - 1 === ot ? 'turn' : 'again';
  else if (last && last.side === s && last.h === e.h && e.c - last.c <= 330) k = 'dbl';
  else if (me - ot >= 4) k = 'rout';
  else if (me - ot >= 2 && (mn >= 70 || me - ot >= 3)) k = 'ko';
  else k = 'ext';
  const t = txF(txUse(M, TX_REACT[k], 'rc'), { T: txN(M, s), O: txN(M, 1 - s), TP: txP(M, s, 'rc') });
  return t.replace(/(^|[.!?] )(die|der)\b/g, (m0, a, b) => a + b[0].toUpperCase() + b.slice(1));
}
// Gegenpressing und Konter: eigene, abwechslungsreiche Sätze mit Pausen dazwischen
const TX_GP = ['Sofort nachgesetzt: {S} erobert den Ball für {T} kurz nach dem Verlust zurück.', '{T} lässt nicht locker, {S} holt sich den Ball im Gegenpressing zurück.', 'Starkes Umschaltverhalten von {T}: {S} gewinnt den Ball direkt wieder.', '{S} stört energisch und erobert die Kugel, {T} bleibt in Ballbesitz.', 'Gegenpressing wie aus dem Lehrbuch: {T} attackiert sofort, {S} ist am Ball.', '{O} bekommt keine Ruhe, {S} luchst seinem Gegenspieler den Ball ab.'];
const TX_CN = ['{T} schaltet nach einem Ballgewinn blitzschnell um, {S} treibt den Ball nach vorne.', 'Konter {T}! {S} hat Platz und zieht durch das Mittelfeld.', 'Ballgewinn {T}, und jetzt muss es schnell gehen – {S} macht Tempo.', 'Umschaltmoment für {T}: {S} sprintet mit dem Ball in die gegnerische Hälfte.', '{O} ist aufgerückt, {T} nutzt den Raum: {S} startet den Gegenstoß.', 'Jetzt wird es schnell: {S} treibt den Konter von {T} an.'];
function txQuick(M, e, base, pool, key) {
  M._txlt = M._txlt || {}; if (e.c - (M._txlt[key] == null ? -1e9 : M._txlt[key]) < 150) return null; M._txlt[key] = e.c;
  return Object.assign({}, base, { txt: txCap(txF(txUse(M, pool, key), { T: txN(M, e.side), O: txN(M, 1 - e.side), S: LN(e.p) })) });
}

// ---------- Mehr Abwechslung für die Torszenen (ergänzt die Bausteine aus ticker.js) ----------
(function txMorePools() {
  if (typeof TB === 'undefined' || TB._tx) return; TB._tx = 1;
  const add = (arr, more) => { if (arr) more.forEach(t => { if (!arr.includes(t)) arr.push(t); }); };
  add(TB.via.through, ['Traumpass von {A} in die Schnittstelle, {S} ist auf und davon.', '{A} chippt den Ball über die Abwehr, {S} nimmt ihn im Lauf mit.', 'Mit einem feinen Steckpass schickt {A} {S} in die Tiefe.', '{S} startet im richtigen Moment, {A} bedient ihn mit einem präzisen Pass in den Lauf.', 'Die Abseitsfalle greift nicht: {A} spielt den Ball durch, {S} ist frei.', '{A} hat das Auge für den freien Raum hinter der Kette und findet {S}.', 'Ein vertikaler Pass von {A}, und plötzlich steht {S} alleine da.', '{S} läuft sich klug frei, {A} sieht ihn und spielt den tödlichen Pass.']);
  add(TB.via.cross, ['{A} bringt den Ball mit dem ersten Kontakt von {LATV} in die Mitte.', 'Die Flanke von {A} kommt mit viel Effet zwischen Torwart und Abwehrkette.', '{A} geht auf {LATV} ins Eins-gegen-eins, setzt sich durch und flankt.', 'Halbhohe Hereingabe von {A}, die Verteidiger kommen nicht heran.', '{A} zieht die Flanke von der Grundlinie scharf vors Tor.', 'Über {LATV} geht es nach vorne, {A} schlägt den Ball in den Strafraum.']);
  add(TB.via.counter, ['Ballverlust des Gegners, und {S} marschiert mit dem Ball am Fuß los.', '{T} schaltet blitzschnell um, {S} treibt den Ball selbst nach vorne.', 'Konter {T}! {S} hat viel Rasen vor sich.', 'Ballgewinn im Mittelfeld, und {T} schaltet blitzschnell um: Über {A} geht es Richtung Tor.', '{T} kontert über wenige Stationen, am Ende bedient {A} den mitgelaufenen {S}.', 'Nach einem abgefangenen Pass geht es ganz schnell, {A} spielt in den Lauf von {S}.', 'Umschaltspiel par excellence: {A} treibt den Ball über die Mittellinie und legt für {S} ab.', 'Der Gegner ist weit aufgerückt, {T} nutzt die Räume: {A} schickt {S}.']);
  add(TB.via.combo, ['Direktspiel auf engstem Raum: {P1} und {A} spielen sich durch, {S} kommt an den Ball.', '{T} kombiniert sich mit Direktpässen an den Strafraum, {A} legt auf {S}.', 'Über {P1} und {A} läuft der Ball flüssig durch die Reihen.', 'Ein Doppelpass zwischen {A} und {S} reißt eine Lücke.', 'Kurzpassspiel von {T}, am Ende bedient {A} den freistehenden {S}.']);
  add(TB.via.dribble, ['{S} lässt seinen Gegenspieler mit einer Körpertäuschung ins Leere laufen.', '{S} zieht mit Tempo nach innen und lässt zwei Verteidiger hinter sich.', 'Ein Haken, noch ein Haken – {S} schafft sich den Platz für den Abschluss.', '{S} setzt sich im Eins-gegen-eins energisch durch.', '{S} geht dazwischen, behauptet den Ball und zieht in den Strafraum.']);
  add(TB.via.long, ['{A} schlägt einen langen Ball über das Mittelfeld, {S} nimmt ihn stark herunter.', 'Ein weiter Diagonalball von {A} findet {S}.', 'Aus der eigenen Hälfte schlägt {A} den Ball nach vorne, {S} setzt sich im Laufduell durch.', '{S} erläuft einen langen Ball von {A} und geht durch.']);
  add(TB.via.pass, ['{S} bekommt den Ball von {A} in den Fuß und dreht sich sofort.', '{A} findet {S} zwischen den Linien.', 'Ein Querpass von {A} landet bei {S}.', '{A} legt quer, {S} nimmt den Ball an.', '{S} wird von {A} am Sechzehner angespielt.']);
  add(TB.via.corner, ['Ecke {A} von der {LAT}en Seite, scharf an den ersten Pfosten.', 'Der Eckball von {A} segelt an den langen Pfosten.', '{A} bringt die Ecke mit viel Schnitt vors Tor.', 'Eckstoß {A}, im Fünfer wird gerangelt.']);
  add(TB.via.rebound, ['Der Ball prallt im Gewühl zurück ins Feld.', 'Der Abpraller landet genau vor den Füßen eines Angreifers.', 'Nach einem abgewehrten Schuss ist der Ball wieder frei.']);
  add(TB.finGoal.foot, ['{S} schließt flach ab, der Ball schlägt neben dem Pfosten ein.', '{S} lässt {K} mit einem trockenen Schuss ins {ECKA} Eck keine Chance.', 'Abschluss {S} – drin! Der Ball zappelt im Netz.', '{S} fackelt nicht lange und schießt ins {ECKA} Eck.', 'Mit dem ersten Kontakt schießt {S} unhaltbar ein.', '{S} legt sich den Ball zurecht und vollendet eiskalt.']);
  add(TB.finGoal.head, ['{S} schraubt sich hoch und köpft den Ball unhaltbar ins Netz.', 'Kopfball {S} – {K} kommt nicht mehr heran!', '{S} drückt den Ball aus kurzer Distanz mit dem Kopf über die Linie.', '{S} verlängert den Ball per Kopf ins {ECKA} Eck.']);
  add(TB.finGoal.far, ['{S} zieht aus {D} Metern ab, der Ball schlägt unter der Latte ein!', 'Ein Strahl aus {D} Metern! {S} trifft genau in den Winkel.', '{S} fasst sich ein Herz – und wie! Aus {D} Metern ins {ECKA} Eck.']);
  add(TB.finGoal.oo, ['{S} bleibt allein vor {K} ganz ruhig und schiebt ein.', '{S} wartet, bis {K} sich bewegt, und schiebt flach ein.', 'Allein vor {K} behält {S} die Nerven.']);
  add(TB.finGoal.pen, ['{S} schießt den Strafstoß hart in die Mitte, {K} ist schon unterwegs.', '{S} wartet, bis {K} sich bewegt, und schiebt locker ein.', 'Sicher verwandelt: {S} trifft ins {ECKA} Eck.']);
  add(TB.finGoal.rebound, ['Im Nachsetzen ist {S} zur Stelle und staubt ab.', '{S} steht goldrichtig und schiebt den Abpraller ein.']);
  add(TB.finSave.std, ['{S} schießt, doch {K} hat keine Mühe.', 'Abschluss {S}, {K} packt sicher zu.', '{K} lenkt den Schuss von {S} über die Latte.', '{S} zieht ab, {K} wehrt zur Ecke ab.', 'Der Versuch von {S} ist zu schwach, {K} hat ihn.']);
  add(TB.finSave.big, ['Weltklasse von {K}! Er fischt den Schuss von {S} aus dem Winkel.', '{K} hält mit einem Reflex auf der Linie, {S} kann es kaum fassen.', '{S} zielt ins {ECKA} Eck, doch {K} ist mit den Fingerspitzen dran.']);
  add(TB.finSave.head, ['{K} pariert den Kopfball von {S} stark.', 'Kopfball {S} aus kurzer Distanz, {K} reagiert blitzschnell.']);
  add(TB.finSave.oo, ['{K} bleibt im Duell mit {S} lange stehen und wehrt ab.', '{S} scheitert allein vor {K}, der Keeper ist mit dem Fuß dran.']);
  add(TB.finMiss.std, ['{S} schießt knapp am Tor vorbei.', 'Der Abschluss von {S} rauscht über die Latte.', '{S} trifft den Ball nicht richtig, vorbei.', 'Zu ungenau: {S} verfehlt das Tor deutlich.', '{S} versucht es, aber der Ball geht am {ECKD} Pfosten vorbei.']);
  add(TB.finMiss.big, ['Das muss das Tor sein! Aber {S} schießt aus kurzer Distanz drüber.', 'Riesenchance vertan: {S} schiebt den Ball am Tor vorbei.', '{S} hat das Tor vor sich – und trifft es nicht!']);
  add(TB.finMiss.head, ['{S} köpft knapp am Tor vorbei.', 'Kopfball {S}, der Ball streicht über die Latte.']);
  add(TB.finMiss.far, ['{S} probiert es aus {D} Metern, der Ball segelt am Tor vorbei.', 'Aus der Distanz versucht es {S}, zu hoch angesetzt.', 'Weitschuss {S} – deutlich drüber.']);
  add(TB.via.counter, ['Konter {T}! {A} hat das Auge für den mitlaufenden {S}.', 'Schnelles Umschalten: {A} spielt den Ball sofort in die Spitze zu {S}.', 'Nach dem Ballgewinn sind es nur Sekunden: {A} auf {S}, und schon wird es gefährlich.']);
  if (typeof TK2 !== 'undefined') {
    add(TK2.counter, ['{B} hat wenig vom Ball, setzt aber auf schnelle Gegenstöße.', '{A} kontrolliert die Partie, {B} wartet geduldig auf die Chance zum Kontern.', '{B} lässt {A} kommen und hofft auf Ballgewinne im Mittelfeld.', 'Die Rollen sind verteilt: {A} mit dem Ball, {B} mit der Konterlauer.']);
    add(TK2.ruppig, ['Es geht jetzt hart zur Sache, Zweikampf reiht sich an Zweikampf.', 'Die Gangart wird rauer, der Schiedsrichter muss häufig eingreifen.', 'Viele kleine Fouls zerstören den Spielfluss.']);
    add(TK2.balanced, ['Keine Mannschaft kann sich ein klares Übergewicht erarbeiten.', 'Ballbesitz und Torschüsse sind ziemlich gleich verteilt.', 'Ein ausgeglichenes Spiel, in dem beide Teams ihre Phasen haben.']);
    add(TK2.pressing, ['{A} attackiert früh und zwingt {B} immer wieder zu langen Bällen.', 'Kaum hat {B} den Ball, stehen schon zwei Spieler von {A} da.']);
    add(TK2.fluegel, ['Die Außenbahnen sind die bevorzugte Route von {A}.', '{A} zieht das Spiel breit und flankt, was das Zeug hält.']);
    add(TK2.top, ['Bislang der Mann des Spiels: {XF}{Z}.', 'Besonders auffällig bisher: {XF}{Z}.']);
    if (TK2.late) { add(TK2.late.draw, ['Noch {M}, alles offen. Wer setzt den letzten Stich?', 'Es bleibt spannend: Noch {M}, kein Sieger in Sicht.', 'Noch {M} – ein Tor würde hier alles entscheiden.']); add(TK2.late.lead, ['Noch {M}. {B} braucht jetzt schnell ein Tor.', '{A} bringt die Führung Minute um Minute näher ans Ziel.']); }
    add(TK2.half, ['Gleich ist Pause.', 'Die erste Halbzeit neigt sich dem Ende zu.', 'Nicht mehr lange bis zum Pausentee.']);
  }
  if (typeof TK2F !== 'undefined') {
    add(TK2F.tk, [' {TK} schnappt sich den Ball.', ' {TK} wird den Freistoß treten.', ' Am Ball: {TK}.', ' {TK} steht am Ball.']);
    add(TK2F.tkD, [' Aus dieser Position ist alles möglich – {TK} läuft an.', ' Freistoßposition für Spezialisten: {TK} wird es versuchen.', ' {TK} und der Ball – die Mauer formiert sich.']);
  }
  if (typeof TK2S !== 'undefined') {
    add(TK2S.switch, ['{S} verlagert das Spiel mit einem weiten Ball auf {R}.', 'Langer Diagonalball von {S}, {R} kontrolliert ihn mit dem ersten Kontakt.', 'Mit einer präzisen Verlagerung findet {S} den freien {R} auf der anderen Seite.']);
    add(TK2S.hd, ['{S} köpft den langen Ball von {O} entschlossen weg.', 'Luftduell gewonnen: {S} setzt sich gegen {O} durch.']);
    add(TK2S.cstop, ['{T} will schnell umschalten, doch {O} grätscht dazwischen.', 'Der Gegenstoß von {T} endet bei {O}, der den Ball sauber erobert.']);
    add(TK2S.drib, ['{S} dribbelt sich an {O} vorbei und zieht Richtung Strafraum.', 'Ein Übersteiger, ein Antritt – {S} ist an {O} vorbei.']);
    add(TK2S.combo, ['{T} spielt sich mit {N} Pässen aus der eigenen Hälfte bis vor das Tor.', 'Feines Passspiel von {T}, am Ende ist {S} im letzten Drittel am Ball.']);
  }
  if (TB.subWhy) {
    add(TB.subWhy.muede, ['{OUT} hat viel investiert und darf nun durchschnaufen.', 'Die Kräfte bei {OUT} lassen nach, deshalb ist für ihn Feierabend.', '{OUT} geht sichtlich erschöpft vom Platz.']);
    add(TB.subWhy.gelb, ['Mit Gelb vorbelastet muss {OUT} vorzeitig runter.', 'Kein Risiko mit dem verwarnten {OUT}.', 'Der Trainer will keinen Platzverweis riskieren und nimmt {OUT} raus.']);
    add(TB.subWhy.offensiv, ['{T} stellt auf mehr Angriff um.', 'Mehr Offensive: {IN} soll für Gefahr sorgen.', 'Jetzt soll {IN} für Torgefahr sorgen.']);
    add(TB.subWhy.sichern, ['Mehr Sicherheit für die Schlussphase.', '{IN} soll hinten dicht machen.', 'Der Vorsprung soll über die Zeit gerettet werden.']);
    add(TB.subWhy.taktisch, ['Frische Beine auf derselben Position.', '{IN} soll neue Impulse setzen.', 'Ein Wechsel aus taktischen Gründen.']);
    add(TB.subWhy.inj, ['{OUT} muss verletzt raus.', 'Für {OUT} ist das Spiel nach seiner Blessur beendet.']);
  }
  add(TB.finPost, ['Der Ball von {S} prallt von der Latte zurück ins Feld!', 'Aluminium! Der Abschluss von {S} klatscht an den Innenpfosten und springt wieder heraus.', '{S} scheitert am Pfosten, {K} wäre machtlos gewesen.']);
})();
