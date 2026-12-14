// Kabinenpredigt – KI-Kaderplanung: jeder Verein hat eine Identität (jung, erfahren, ausgewogen + Akzent), plant Bedarfe und driftet mit dem Sportdirektor
'use strict';

const KP_ACC = { tempo: 'Tempo auf den Flügeln', kopfball: 'Lufthoheit und Standards', technik: 'technisch starke Spieler', heim: 'Spieler aus dem eigenen Land', kampf: 'Mentalität und Zweikampfstärke' };
const KP_SDS = { jugend: -0.8, stars: 0.6, schnaeppchen: 0.1, daten: 0, region: 0 };
const kpAge = p => age(p, G.season);
function kpAvgAge(c) { const ps = c.players.map(id => G.players[id]).filter(Boolean).sort((a, b) => ovr(b) - ovr(a)).slice(0, 18); return ps.length ? ps.reduce((s, p) => s + kpAge(p), 0) / ps.length : 25.5; }
// Identität anlegen bzw. bei Sportdirektor-Wechsel driften lassen (−1 jung … +1 erfahren)
function kpIdn(c) {
  if (!c || c.nt) return null; const sdn = c.sdir ? `${c.sdir.fn || ''} ${c.sdir.ln || ''}` : '';
  if (!c.idn) {
    const h = txH32('idn' + c.id); const a0 = kpAvgAge(c);
    let s = clamp((a0 - 25.5) / 2.2, -1, 1) * 0.6 + ((h % 100) / 100 - 0.5) * 0.8 + (c.sdir ? KP_SDS[c.sdir.phil] || 0 : 0) * 0.3;
    if (c.ii) s = -1;
    const acc = c.land && c.land !== 'DE' && (h >>> 3) % 5 === 3 ? 'heim' : Object.keys(KP_ACC)[(h >>> 3) % 5];
    c.idn = { s: Math.round(clamp(s, -1, 1) * 100) / 100, a: acc, sd: sdn };
  } else if (c.idn.sd !== sdn) {
    const tgt = c.sdir ? KP_SDS[c.sdir.phil] || 0 : 0; const old = c.idn.s;
    c.idn.s = Math.round(clamp(old * 0.6 + tgt * 0.4, -1, 1) * 100) / 100; c.idn.sd = sdn;
    if (c.sdir && c.sdir.phil === 'region') c.idn.a = 'heim';
    const my = typeof myClub === 'function' ? myClub() : null;
    if (my && my.league === c.league && Math.abs(c.idn.s - old) >= 0.25 && typeof news === 'function') news('liga', `Neuer Kurs bei ${c.name}: Mit dem neuen Sportdirektor ${sdn.trim()} setzt der Verein künftig stärker auf ${c.idn.s < old ? 'junge Spieler' : 'Erfahrung'}.`);
  }
  return c.idn;
}
const kpIdnName = s => s <= -0.45 ? 'Junge Wilde' : s >= 0.45 ? 'Routiniers' : s < -0.15 ? 'Ausgewogen, eher jung' : s > 0.15 ? 'Ausgewogen, eher erfahren' : 'Ausgewogen';
const kpTargetAge = s => 25.6 + s * 2.6;
function kpAccFit(acc, p) {
  if (!acc || !p.a) return 0; const A = p.a;
  switch (acc) {
    case 'tempo': return ['LA', 'RA', 'LV', 'RV', 'ST'].includes(p.pos) ? ((A[AI.spd] + A[AI.ant]) / 2 - ovr(p)) / 6 : 0;
    case 'kopfball': return ['IV', 'ST'].includes(p.pos) ? ((A[AI.kop] + A[AI.spr]) / 2 - ovr(p)) / 6 : 0;
    case 'technik': return ['ZM', 'ZOM', 'LA', 'RA'].includes(p.pos) ? ((A[AI.bal] + A[AI.dri] + A[AI.kpa]) / 3 - ovr(p)) / 6 : 0;
    case 'kampf': return ['ZDM', 'IV', 'ZM'].includes(p.pos) ? ((A[AI.zwk] + A[AI.kra]) / 2 - ovr(p)) / 6 : 0;
    default: return 0;
  }
}
// Bedarfe eines Vereins: Stammplatz schwach, Breite fehlt, Nachfolger nötig, Vertrag läuft aus
function kpNeeds(c) {
  const sq = c.players.map(id => G.players[id]).filter(Boolean); const out = [];
  const cnt = {}; POS.forEach(p => cnt[p] = []); sq.forEach(p => cnt[p.pos] && cnt[p.pos].push(p));
  for (const ps of POS) {
    const a = cnt[ps].slice().sort((x, y) => ovr(y) - ovr(x)); const st = starterOvr(sq, ps); const n = START_N[ps] || 1;
    if (st < (c.str || 60) - 3) out.push({ pos: ps, k: 'stamm', w: (c.str - st) * 1.2 + 3 });
    if (a.length < NEED[ps]) out.push({ pos: ps, k: 'breite', w: (NEED[ps] - a.length) * 3 });
    const old = a.slice(0, n).filter(p => kpAge(p) >= 31); if (old.length && !a.some(p => kpAge(p) <= 26 && ovr(p) >= st - 5)) out.push({ pos: ps, k: 'nachfolger', w: 4 + (kpAge(old[0]) - 30) });
    const exp = a.slice(0, n).filter(p => p.ctr === G.season && inSecondHalf()); if (exp.length) out.push({ pos: ps, k: 'vertrag', w: 3 });
  }
  return out.sort((x, y) => y.w - x.w);
}
// Bonus für die Spielerwahl in aiBuy (zusätzlich zur SD-Philosophie)
function kpBias(c, p, ag, fee, s, o, minO) {
  const I = kpIdn(c); if (!I) return 0; let b = 0;
  const tgt = kpTargetAge(I.s); b -= Math.abs(ag - tgt) * 0.7 * (0.5 + Math.abs(I.s));
  if (I.s <= -0.3 && ag <= 22) b += (p.pot - o) * 0.3;
  if (I.s >= 0.3 && ag >= 26 && ag <= 31) b += 2.5;
  if (I.s >= 0.3 && ag <= 21) b -= 3;
  if (I.a === 'heim') b += p.nat === (c.land || 'DE') ? 2 : -0.5; else b += clamp(kpAccFit(I.a, p), -1.5, 2);
  // Nachfolger gesucht: jüngere Spieler auf der Position bevorzugen
  const nd = kpNeeds(c).find(x => x.pos === p.pos); if (nd && nd.k === 'nachfolger') b += ag <= 25 ? 2 : -2;
  return b;
}
// Position für den nächsten Einkauf: Bedarfsliste statt nur schwächster Stammplatz
function kpPickPos(c) { const n = kpNeeds(c); if (!n.length) return null; const h = txH32('kp' + c.id + G.day) % 100; return h < 70 || n.length === 1 ? n[0] : n[1]; }
// Saisonvorbereitung: überzählige oder unpassende Spieler auf die Transferliste
function kpSeason() {
  const my = typeof myClub === 'function' ? myClub() : null;
  for (const id in G.clubs) {
    const c = G.clubs[id]; if (c.nt || c === my || !c.players || c.players.length < 16) continue; const I = kpIdn(c); if (!I) continue;
    const sq = c.players.map(i => G.players[i]).filter(Boolean); const tgt = kpTargetAge(I.s);
    sq.forEach(p => { if (p.tl && !p.wr) p.tl = false; });
    const cand = [];
    for (const ps of POS) {
      const a = sq.filter(p => p.pos === ps).sort((x, y) => ovr(y) - ovr(x)); const n = START_N[ps] || 1;
      a.slice(NEED[ps] + 1).forEach(p => cand.push([p, 3]));
      a.slice(n).forEach(p => { const ag = kpAge(p); if (I.s <= -0.4 && ag >= 30) cand.push([p, 2]); if (I.s >= 0.4 && ag <= 20 && p.pot < (c.str || 60) + 3) cand.push([p, 1.5]); if (ag > tgt + 6) cand.push([p, 1]); });
    }
    cand.sort((x, y) => y[1] - x[1]); const done = new Set();
    for (const [p] of cand) { if (done.size >= 3) break; if (done.has(p.id)) continue; done.add(p.id); p.tl = true; }
  }
}
// Für die Anzeige: Kaderprofil eines Vereins
function kpProfile(c) {
  const I = kpIdn(c); if (!I) return null; const n = kpNeeds(c).slice(0, 3);
  const NK = { stamm: 'Stammspieler', breite: 'Kaderbreite', nachfolger: 'Nachfolger', vertrag: 'Ersatz für auslaufenden Vertrag' };
  return { name: kpIdnName(I.s), age: kpAvgAge(c), acc: I.a ? KP_ACC[I.a] : '', needs: n.map(x => `${x.pos} (${NK[x.k]})`) };
}

// Vereinslose Profis finden eine Liga tiefer (oder passend zu ihrem Niveau) einen neuen Verein, statt aus der Welt zu fallen
function kpRecycle() {
  const my = typeof myClub === 'function' ? myClub() : null; const s = G.season;
  const free = (G.free || []).map(id => G.players[id]).filter(p => p && !p.yt && age(p, s) >= 20 && age(p, s) <= 35).sort((a, b) => ovr(b) - ovr(a));
  const clubs = Object.values(G.clubs).filter(c => c.league && !c.nt && !c.par && c !== my && c.players.length < 26).sort((a, b) => (b.str || 0) - (a.str || 0));
  const got = {}; let n = 0;
  for (const p of free) {
    const o = ovr(p); const ag = age(p, s);
    const fit = clubs.filter(c => (got[c.id] || 0) < 3 && c.players.length < 26 && (c.str || 60) >= o - 3 && (c.str || 60) <= o + 6 && c.players.filter(id => G.players[id] && G.players[id].pos === p.pos).length < NEED[p.pos] + 1);
    if (!fit.length) continue; const c = fit[txH32('rc' + p.id + s) % Math.min(4, fit.length)];
    G.free = G.free.filter(x => x !== p.id); c.players.push(p.id); p.club = c.id; delete p.freeSince; p.tl = false;
    p.ctr = s + (ag <= 29 ? 1 : 0); p.wage = roundMoney(wageFor(p, c) * 0.9); p.tw = G.day; got[c.id] = (got[c.id] || 0) + 1; n++;
    if (typeof addLog === 'function') addLog(p, null, c, 0, 'vereinslos');
  }
  return n;
}
