// Kabinenpredigt – Tiefe: Kabine (Grüppchen, Führungsspieler, Mannschaftsrat, Kapitän), Abschiedsspiele, Karriere-Chronik, Rivalitäten, Länderspiele
'use strict';

// ---------- Kabine ----------
const LANG = { DE: 'de', AT: 'de', CH: 'de', EN: 'en', SC: 'en', IE: 'en', US: 'en', WA: 'en', ES: 'es', AR: 'es', MX: 'es', CO: 'es', UY: 'es', CL: 'es', VE: 'es', PE: 'es', FR: 'fr', SN: 'fr', CI: 'fr', CM: 'fr', ML: 'fr', MA: 'fr', DZ: 'fr', TN: 'fr', GN: 'fr', CD: 'fr', PT: 'pt', BR: 'pt', AO: 'pt', CV: 'pt', IT: 'it', NL: 'nl', BE: 'nl', TR: 'tr', RS: 'bal', HR: 'bal', BA: 'bal', SI: 'bal', MK: 'bal', ME: 'bal', PL: 'slaw', CZ: 'slaw', SK: 'slaw', UA: 'slaw', RU: 'slaw', DK: 'skan', SE: 'skan', NO: 'skan', IS: 'skan', GH: 'en', NG: 'en' };
const LANG_N = { de: 'Deutschsprachige', en: 'Englischsprachige', es: 'Spanischsprachige', fr: 'Französischsprachige', pt: 'Portugiesischsprachige', it: 'Italiener', nl: 'Niederländer/Belgier', tr: 'Türkische Fraktion', bal: 'Balkan-Fraktion', slaw: 'Osteuropäer', skan: 'Skandinavier' };
function leadScore(p) { const ag = age(p, G.season); return p.cha * 0.55 + ag * 1.1 + Math.min(40, p.caps || 0) * 0.35 + (p.yc || 0) * 3 + p.amb * 0.1; }
function kabine(c) {
  c = c || myClub(); if (!c) return { groups: [], leaders: [] };
  const ps = c.players.map(id => G.players[id]).filter(p => p && !p.loan);
  const leaders = ps.filter(p => p.cha >= 55 && age(p, G.season) >= 24).sort((a, b) => leadScore(b) - leadScore(a)).slice(0, 3);
  const groups = [];
  const by = {}; for (const p of ps) { const l = LANG[p.nat] || p.nat; (by[l] = by[l] || []).push(p); }
  for (const l in by) if (by[l].length >= 2 && !(l === 'de' && c.land === 'DE' && by[l].length > ps.length * 0.5)) groups.push({ n: LANG_N[l] || (typeof NAT_NAME !== 'undefined' && NAT_NAME[l] ? NAT_NAME[l] : l) + '-Gruppe', m: by[l] });
  const old = ps.filter(p => age(p, G.season) >= 30), young = ps.filter(p => age(p, G.season) <= 21);
  if (old.length >= 3) groups.push({ n: 'Routiniers', m: old });
  if (young.length >= 3) groups.push({ n: 'Youngsters', m: young });
  if (c.land === 'DE' && by.de && by.de.length > ps.length * 0.5) groups.unshift({ n: 'Deutsche Stammkräfte', m: by.de.filter(p => (p.yc || 0) >= 2).slice(0, 12) });
  for (const g of groups) { g.m.sort((a, b) => leadScore(b) - leadScore(a)); g.lead = g.m[0]; g.hap = g.m.reduce((s, p) => s + happyOf(p), 0) / Math.max(1, g.m.length); }
  return { groups: groups.filter(g => g.m.length >= 2), leaders };
}
const kapOf = c => c && c.tc && c.tc.std ? c.tc.std.kap : null;
function kabineWeek(c) {
  const K = kabine(c); const cap = kapOf(c);
  for (const g of K.groups) { const lh = happyOf(g.lead); for (const p of g.m) if (p !== g.lead) p.hap = clamp(happyOf(p) + (lh - 55) * 0.03, 1, 99); }
  const council = c.council || [];
  for (const id of council) { const p = G.players[id]; if (p) p.hap = clamp(happyOf(p) + 0.5, 1, 99); }
  const top = K.leaders[0];
  if (top && cap != null) { if (top.id === cap || K.leaders.some(l => l.id === cap)) c.mor = clamp((c.mor || 60) + 0.3, 10, 95); else top.hap = clamp(happyOf(top) - 0.6, 1, 99); }
  for (const l of K.leaders) if (!council.includes(l.id) && council.length >= 3) l.hap = clamp(happyOf(l) - 0.3, 1, 99);
  // Wortführer einer unzufriedenen Gruppe: Meldung
  const bad = K.groups.find(g => g.hap < 38 && happyOf(g.lead) < 35);
  if (bad && rnd() < 0.25) news('gespraech', `Unruhe in der Kabine: ${bad.lead.fn} ${bad.lead.ln} ist Wortführer der unzufriedenen ${bad.n}.`);
}
const CWISH = {
  frei: { n: 'Ein zusätzlicher freier Tag', yes: 'Die Spieler erholen sich – das Taktiktraining leidet etwas.', no: 'Der Mannschaftsrat ist enttäuscht.' },
  abend: { n: 'Ein Teamabend auf Vereinskosten', yes: 'Der Abend schweißt zusammen.', no: 'Die Stimmung bleibt verhalten.' },
  praemie: { n: 'Eine Extraprämie für den nächsten Sieg', yes: 'Die Mannschaft ist heiß.', no: 'Murren in der Kabine.' },
  spielzeit: { n: 'Mehr Einsatzzeit für einen Mitspieler', yes: 'Der Spieler freut sich über dein Versprechen.', no: 'Der Spieler ist sauer.' },
};
function councilMonth(c) {
  if (!c.council || c.council.length < 2 || G.cwish || rnd() > 0.4) return;
  const k = pick(Object.keys(CWISH)); let pid = null;
  if (k === 'spielzeit') { const sub = c.players.map(id => G.players[id]).filter(p => p && !p.loan && typeof playShare === 'function' && playShare(p) < 0.35 && ovr(p) >= (c.str || 60) - 4)[0]; if (!sub) return; pid = sub.id; }
  G.cwish = { k, pid, d: G.day };
  news('gespraech', `Der Mannschaftsrat hat einen Wunsch: ${CWISH[k].n}${pid ? ` (${G.players[pid].fn} ${G.players[pid].ln})` : ''}.`);
}
function councilAnswer(yes) {
  const c = myClub(); const w = G.cwish; if (!w || !c) return; G.cwish = null;
  const all = c.players.map(id => G.players[id]).filter(Boolean); const co = (c.council || []).map(id => G.players[id]).filter(Boolean);
  if (yes) {
    if (w.k === 'frei') { all.forEach(p => { p.hap = clamp(happyOf(p) + 3, 1, 99); p.fit = clamp(p.fit + 5, 0, 100); }); c.tac = clamp((c.tac || 40) - 2, 0, 100); }
    if (w.k === 'abend') { const k = c.tier === 1 ? 40e3 : 10e3; c.money -= k; book(c, 'ops', k); c.mor = clamp((c.mor || 60) + 3, 10, 95); all.forEach(p => p.hap = clamp(happyOf(p) + 2, 1, 99)); }
    if (w.k === 'praemie') { const k = c.tier === 1 ? 300e3 : 30e3; c.money -= k; book(c, 'wages', k); if (G.um) G.um.ownMor += 3; }
    if (w.k === 'spielzeit' && G.players[w.pid]) { const p = G.players[w.pid]; p.hap = clamp(happyOf(p) + 8, 1, 99); }
    co.forEach(p => p.hap = clamp(happyOf(p) + 2, 1, 99));
  } else {
    co.forEach(p => p.hap = clamp(happyOf(p) - 3, 1, 99));
    if (w.k === 'spielzeit' && G.players[w.pid]) G.players[w.pid].hap = clamp(happyOf(G.players[w.pid]) - 6, 1, 99);
  }
  news('gespraech', `Wunsch des Mannschaftsrats ${yes ? 'erfüllt' : 'abgelehnt'}: ${yes ? CWISH[w.k].yes : CWISH[w.k].no}`);
}

// ---------- Rivalitäten ----------
const rivKey = (a, b) => a < b ? a + '|' + b : b + '|' + a;
function rivOf(a, b) { return G.riv && a && b ? (G.riv[rivKey(a.id || a, b.id || b)] || 0) : 0; }
function rivAdd(a, b, x) { G.riv = G.riv || {}; const k = rivKey(a, b); G.riv[k] = Math.min(30, (G.riv[k] || 0) + x); }
function rivAfterMatch(res) {
  const my = myClub(); if (!my) return; const opp = G.clubs[res.h === my.id ? res.a : res.h]; if (!opp) return;
  let x = 0.6; const ev = res.ev || [];
  if (typeof isDerbyGeo === 'function' && isDerbyGeo(my, opp)) x += 1.5;
  if (typeof isCup === 'function' && isCup(res.lid) && !(res.test)) x += 1.5;
  if (ev.some(e => e.t === 'red')) x += 0.8;
  if (Math.abs(res.hg - res.ag) <= 1) x += 0.5;
  if (my.league === opp.league && typeof umPlace === 'function') { const a = umPlace(my), b = umPlace(opp); if (a && b && a <= 3 && b <= 3) x += 1.2; }
  const before = rivOf(my, opp); rivAdd(my.id, opp.id, x); const now = rivOf(my, opp);
  if (before < 8 && now >= 8) { news('fans', `Eine neue Rivalität ist entstanden: ${my.name} gegen ${opp.name} – die Duelle werden immer hitziger.`); if (typeof mdArticle === 'function') mdArticle('Bolzplatz-Bote', 'boul', 'Die neue Feindschaft!', `${my.name} gegen ${opp.name}`, [`Aus sportlicher Konkurrenz ist echte Rivalität geworden. Die Fans beider Lager haben sich die nächsten Termine schon rot im Kalender markiert.`]); }
}
function rivSeason() { if (!G.riv) return; for (const k in G.riv) { G.riv[k] *= 0.82; if (G.riv[k] < 0.5) delete G.riv[k]; } }
function rivTop(c, n = 5) { if (!G.riv || !c) return []; const out = []; for (const k in G.riv) { const [a, b] = k.split('|'); if (a === c.id || b === c.id) { const o = G.clubs[a === c.id ? b : a]; if (o) out.push([o, G.riv[k]]); } } return out.sort((x, y) => y[1] - x[1]).slice(0, n); }

// ---------- Karriere-Chronik und Ruhmeshalle ----------
function chron() { G.chron = G.chron || { st: [], ss: [], ti: [], mo: [], hof: {} }; return G.chron; }
function chronStation() {
  const C = chron(); const my = myClub(); const last = C.st[C.st.length - 1];
  if (my && (!last || last.c !== my.id || last.r !== myRole())) C.st.push({ c: my.id, n: my.name, r: myRole(), s: G.season, d: G.day });
}
function chronMoment(txt) { const C = chron(); C.mo.unshift({ s: G.season, d: G.day, t: txt }); if (C.mo.length > 60) C.mo.length = 60; }
function chronAfterMatch(res) {
  const my = myClub(); if (!my) return; const home = res.h === my.id; const og = home ? res.hg : res.ag, tg = home ? res.ag : res.hg; const opp = G.clubs[home ? res.a : res.h];
  const lbl = typeof isCup === 'function' && isCup(res.lid) ? `${cupName(res.lid)}, ${rLabel(res.lid, (res.round || 1) - 1)}` : lgName(res.lid);
  if (og - tg >= 4) chronMoment(`${og}:${tg} gegen ${opp.name} (${lbl}) – ein Schützenfest.`);
  else if (og > tg && typeof isDerby === 'function' && isDerby(my, opp)) chronMoment(`Derbysieg gegen ${opp.name}, ${og}:${tg} (${lbl}).`);
  else if (og > tg && typeof expPts === 'function' && expPts(my, opp, home) < 0.85) chronMoment(`Sensation: ${og}:${tg} gegen den Favoriten ${opp.name} (${lbl}).`);
  else if (res.ko && res.ko.w === my.id) chronMoment(`Weiter nach ${res.ko.x === 'i.E.' ? 'Elfmeterschießen' : 'Verlängerung'} gegen ${opp.name} (${lbl}).`);
}
// Anteil der Einsatzminuten von Spielern aus dem eigenen NLZ
function eigenAnteil(c) { let a = 0, e = 0, n = 0; for (const i of c.players) { const p = G.players[i]; if (!p || !p.st) continue; a += p.st.mn || 0; if (p.eig === 1 || p.eig === c.id) { e += p.st.mn || 0; if (p.st.mn) n++; } } return { q: a ? Math.round(e / a * 100) : 0, n }; }
function chronSeason(T) {
  const my = myClub(); if (!my || (T && !T[my.league] && auJ(my.league))) return; const C = chron();
  const t = T && T[my.league]; const pl = t ? t.indexOf(my.id) + 1 : null;
  const cups = G.cupWin ? Object.entries(G.cupWin).filter(([, v]) => v === my.id).map(([k]) => k) : [];
  const ps = my.players.map(id => G.players[id]).filter(Boolean);
  const top = ps.slice().sort((a, b) => (b.st.g || 0) - (a.st.g || 0))[0];
  C.ss.unshift({ s: G.season, c: my.id, n: my.name, r: myRole(), lg: my.league, pl, cups, top: top && top.st.g ? [top.fn + ' ' + top.ln, top.st.g] : null });
  if (C.ss.length > 30) C.ss.length = 30;
  if (pl === 1) C.ti.unshift({ s: G.season, k: 'Meister ' + lgName(my.league), n: my.name });
  for (const k of cups) C.ti.unshift({ s: G.season, k: CUPS[k].n, n: my.name });
  if (pl === 1) chronMoment(`Meisterschaft mit ${my.name}! 🏆`);
  // Ruhmeshalle: Einsätze und Tore unter dir
  for (const p of ps) { if (!p.st.ap) continue; const h = C.hof[p.id] = C.hof[p.id] || { n: p.fn + ' ' + p.ln, pos: p.pos, ap: 0, g: 0, as: 0, c: my.name, s0: G.season, s1: G.season }; h.ap += p.st.ap; h.g += p.st.g || 0; h.as += p.st.as || 0; h.s1 = G.season; h.c = my.name; p.mh = true; }
  const H = Object.entries(C.hof).sort((a, b) => b[1].ap - a[1].ap); if (H.length > 80) for (const [id] of H.slice(80)) delete C.hof[id];
}

// ---------- Abschiedsspiele und Ex-Spieler als Trainer ----------
function farewell(p) {
  const c = p.club ? G.clubs[p.club] : null; const my = myClub(); const ag = age(p, G.season);
  try { menAbschied(p); } catch (e) { console.error(e); }
  const legend = (p.yc || 0) >= 7 || (p.caps || 0) >= 50 || (p.pk || 0) >= 82;
  if (legend && c) {
    const att = Math.round((typeof capOf === 'function' ? capOf(c) : 20) * 1000 * (0.6 + rnd() * 0.4) / 100) * 100;
    news(c === my ? 'wichtig' : 'liga', `Abschiedsspiel für ${p.fn} ${p.ln}: ${att.toLocaleString('de-DE')} Fans verabschieden die ${c.name}-Legende${p.caps ? ` (${p.caps} Länderspiele)` : ''}.`);
    if (c === my) { const inc = Math.round(att * 15 / 1000) * 1000; c.money += inc; book(c, 'tix', inc); c.fan = clamp((c.fan || 60) + 3, 3, 99); chronMoment(`Abschied einer Legende: ${p.fn} ${p.ln} beendet nach ${p.yc || '?'} Jahren seine Karriere.`); }
    if (typeof mdArticle === 'function' && (c === my || c.league === (my && my.league))) mdArticle('Halbzeit-Magazin', 'lokal', `Danke, ${p.ln}!`, `Abschiedsspiel für eine Legende`, [`Vor ${att.toLocaleString('de-DE')} Zuschauern verabschiedete sich ${p.fn} ${p.ln} (${ag}) von den Fans von ${c.name}.`, `${p.yc ? `${p.yc} Jahre trug er das Trikot des Vereins.` : ''} Weggefährten aus der ganzen Karriere waren gekommen – es flossen Tränen.`]);
  }
  // Ex-Spieler werden Trainer oder Sportdirektor
  if (G.vb && ag >= 31 && (p.cha >= 58 || p.a[AI.tak] >= 65 || (p.um || 0) >= 2) && rnd() < schChance(p)) {
    const sd = rnd() < 0.35; const rep = Math.round(clamp((p.cha + p.a[AI.tak]) / 2 - 8 + gauss(0, 6) + (legend ? 6 : 0), 30, 85));
    const s = sd ? { fn: p.fn, ln: p.ln, phil: wpick(SD_PICK), rep, age: ag } : { fn: p.fn, ln: p.ln, style: wpick(STYLE_PICK), rep, age: ag };
    staffFix(s, c || { str: 50 }); s.exP = c ? c.name : ''; if (typeof vitaErbe === 'function') vitaErbe(p, s); kaErbe(p, s); schErbe(p, s, sd); (sd ? G.vb.spool : G.vb.cpool).push(s);
    if (c && my && c === my) news('karriere', `${p.fn} ${p.ln} startet nach der Karriere als ${sd ? 'Sportdirektor' : 'Trainer'} durch – vielleicht bald bei dir?`);
  }
}
function tiefeNewSeason() {
  for (const id in G.players) { const p = G.players[id]; if (p.club && p.ycC === p.club) p.yc = (p.yc || 0) + 1; else { p.ycC = p.club; p.yc = 0; } const o = ovr(p); if (o > (p.pk || 0)) p.pk = Math.round(o); }
  rivSeason();
}

// ---------- Länderspiele ----------
const NAT_TEAMS = ['DE', 'EN', 'ES', 'FR', 'IT', 'NL', 'PT', 'BE', 'AT', 'CH', 'HR', 'PL', 'TR', 'DK', 'SE', 'NO', 'CZ', 'RS', 'SC', 'UA', 'HU', 'BR', 'AR'];
function natSquads() {
  const by = {}; for (const id in G.players) { const p = G.players[id]; if (!(typeof NAT_INFO !== 'undefined' ? NAT_INFO[p.nat] : NAT_TEAMS.includes(p.nat)) || p.injD > 0 || !p.club) continue; (by[p.nat] = by[p.nat] || []).push(p); }
  const out = {}; for (const n in by) { if (by[n].length < 14) continue; const sq = by[n].sort((a, b) => ovr(b) - ovr(a)).slice(0, 23); out[n] = { sq, str: sq.slice(0, 11).reduce((s, p) => s + ovr(p), 0) / 11 }; }
  return out;
}
function natMatch(a, b, S) {
  const A = S[a], B = S[b]; const d = (A.str - B.str) * 0.06;
  const ga = poisson(clamp(1.3 + d, 0.2, 3.5)), gb = poisson(clamp(1.3 - d, 0.2, 3.5));
  const scorers = (sq, n) => { const out = []; for (let i = 0; i < n; i++) { const att = sq.filter(p => ['ST', 'LA', 'RA', 'ZOM', 'LM', 'RM', 'ZM'].includes(p.pos)); const p = pick(att.length ? att : sq); if (!p) break; p.intG = (p.intG || 0) + 1; out.push(p); } return out; };
  return { a, b, ga, gb, sa: scorers(A.sq.slice(0, 14), ga), sb: scorers(B.sq.slice(0, 14), gb) };
}
function intlDay() {
  if (typeof intlBreaks !== 'function') return;
  const br = intlBreaks(G.season);
  if (!br.includes(G.day - 1)) return; // Montag nach dem Pausen-Samstag: Ergebnisse der Länderspielwoche
  const S = natSquads(); const my = myClub();
  const ns = Object.keys(S).sort(() => rnd() - 0.5); const res = [];
  for (let r = 0; r < 2; r++) { const L = ns.slice().sort(() => rnd() - 0.5); for (let i = 0; i + 1 < L.length; i += 2) res.push(natMatch(L[i], L[i + 1], S)); }
  const mine = [];
  for (const n of ns) for (const p of S[n].sq) {
    p.caps = (p.caps || 0) + 2; p.fit = clamp(p.fit - 8, 30, 100);
    if (!p.capFirst) { p.capFirst = G.season; p.hap = clamp(happyOf(p) + 4, 1, 99); }
    if (rnd() < 0.025) { p.injD = ri(4, 18); p.injT = pick(['Oberschenkelzerrung', 'Bänderdehnung', 'Prellung']); if (my && p.club === my.id) news('verletzung', `${p.fn} ${p.ln} hat sich bei der Nationalmannschaft verletzt (${p.injT}, etwa ${p.injD} Tage).`); }
    if (my && p.club === my.id) mine.push(p);
  }
  const NN = n => (typeof NAT_NAME !== 'undefined' && NAT_NAME[n]) || n;
  if (mine.length) news('spiel', `Länderspielpause: ${mine.length} Spieler von dir waren unterwegs – ${mine.slice(0, 6).map(p => `${p.ln} (${NN(p.nat)})`).join(', ')}${mine.length > 6 ? ' …' : ''}.`);
  const de = res.filter(x => x.a === 'DE' || x.b === 'DE');
  if (de.length) news('liga', `Länderspiele: ${de.map(x => `${NN(x.a)} – ${NN(x.b)} ${x.ga}:${x.gb}${x.sa.length + x.sb.length ? ' (' + x.sa.concat(x.sb).map(p => p.ln).join(', ') + ')' : ''}`).join(' · ')}`);
  const myGoals = []; for (const x of res) for (const p of x.sa.concat(x.sb)) if (my && p.club === my.id) myGoals.push(p.ln);
  if (myGoals.length) news('spiel', `Torjubel bei der Nationalmannschaft: ${[...new Set(myGoals)].join(', ')} trafen in der Länderspielpause.`);
}
function intlTournament() {
  const [y, m, d] = ymd(G.day); if (m !== 6 || d !== 28) return;
  const kind = y % 4 === 0 ? 'Europameisterschaft' : y % 4 === 2 ? 'Weltmeisterschaft' : null; if (!kind) return;
  const S = natSquads(); const ns = Object.keys(S).filter(n => kind === 'Weltmeisterschaft' || !['BR', 'AR'].includes(n));
  const w = ns.sort((a, b) => (S[b].str + gauss(0, 3)) - (S[a].str + gauss(0, 3)))[0];
  const NN = n => (typeof NAT_NAME !== 'undefined' && NAT_NAME[n]) || n;
  const my = myClub(); const mine = my ? ns.flatMap(n => S[n].sq.filter(p => p.club === my.id)) : [];
  for (const n of ns) for (const p of S[n].sq) { p.caps = (p.caps || 0) + ri(3, 7); p.fit = clamp(p.fit - 15, 20, 100); }
  news('wichtig', `${NN(w)} gewinnt die ${kind} ${y}!${mine.length ? ` Mit dabei von deinem Verein: ${mine.slice(0, 6).map(p => p.ln).join(', ')}.` : ''}`);
  const champs = my ? S[w].sq.filter(p => p.club === my.id) : [];
  for (const p of champs) { p.hap = clamp(happyOf(p) + 10, 1, 99); chronMoment(`${p.fn} ${p.ln} wird mit ${NN(w)} ${kind === 'Weltmeisterschaft' ? 'Weltmeister' : 'Europameister'}!`); }
}

// ---------- Tages- und Saisonablauf ----------
function tiefeDay() {
  const my = myClub();
  try { if (typeof natDay === 'function') { if (!G.nt || !G.nt.rounds || !G.nt.rounds.length) { ntState(); if (G.nt.sy !== G.season) { G.nt.sy = G.season; natSeason(); } } natDay(); } } catch (e) { console.error(e); }
  if (!my) return;
  if (wday(G.day) === 0) try { kabineWeek(my); } catch (e) { console.error(e); }
  if (ymd(G.day)[2] === 3) try { councilMonth(my); } catch (e) { console.error(e); }
  chronStation();
}

// ---------- Speicher konstant halten ----------
function retireQuiet(p) {
  if (p.um && age(p, G.season) >= 31) { try { farewell(p); } catch (e) { console.error(e); } }
  const c = p.club ? G.clubs[p.club] : null;
  if (c) { c.players = c.players.filter(x => x !== p.id); for (const k of ['u19', 'u17']) if (c[k]) c[k] = c[k].filter(x => x !== p.id); if (c.tc && c.tc.xi) c.tc.xi = c.tc.xi.map(x => x === p.id ? null : x); }
  if (p.loan && G.clubs[p.loan.from]) { const o = G.clubs[p.loan.from]; if (o.lout) o.lout = o.lout.filter(x => x !== p.id); }
  G.free = G.free.filter(x => x !== p.id);
  delete G.players[p.id];
}
function storageGuard() {
  const ids = Object.keys(G.players);
  if (!G.pcap) G.pcap = Math.round(ids.length * 1.05);
  const myIds = new Set(); const my = myClub();
  if (my) { for (const k of ['players', 'u19', 'u17', 'lout']) for (const id of my[k] || []) myIds.add(String(id)); const ii = typeof iiOf === 'function' ? iiOf(my) : null; if (ii) for (const id of ii.players) myIds.add(String(id)); }
  let excess = ids.length - G.pcap;
  if (excess > 0) {
    const cand = [];
    for (const id of ids) {
      const p = G.players[id]; if (myIds.has(String(id)) || p.loan) continue; const ag = age(p, G.season); const o = ovr(p);
      const c = p.club ? G.clubs[p.club] : null;
      let sc = null;
      if (!c) sc = 100 + Math.max(0, ag - 32) * 3 - o * 0.5 - Math.max(0, (p.pot || o) - o) * 0.3; // Vereinslose zuerst (schwach, sehr alt)
      else if (p.yt && c.u19 && (c.u19.length + c.u17.length) > 30) sc = 40 - (p.pot || o) * 0.4; // überzählige Jugend ohne Perspektive
      else if (c.players.length > 22 && !p.yt) { const gap = (c.str || 60) - o; if (gap >= 5) sc = 50 + gap * 1.5 + Math.max(0, ag - 29) * 3 - Math.max(0, Math.min((p.pot || o), (c.str || 60) + 4) - o) * 0.9; } // schwächste Reservisten, egal welchen Alters
      if (sc != null) cand.push([p, sc]);
    }
    cand.sort((a, b) => b[1] - a[1]);
    for (const [p] of cand) { if (excess <= 0) break; const c = p.club ? G.clubs[p.club] : null; if (c && (p.yt ? (c.u19 || []).length + (c.u17 || []).length <= 26 : c.players.length <= 22)) continue; /* bei jedem Streichen neu prüfen, sonst verliert ein einzelner Verein ein Dutzend Spieler */ retireQuiet(p); excess--; }
  }
  // Verweise auf nicht mehr existierende Spieler aufräumen
  const has = id => !!G.players[id];
  for (const k of ['kn', 'reps']) if (G[k]) for (const id of Object.keys(G[k])) if (!has(id)) delete G[k][id];
  if (G.reps) { const ks = Object.keys(G.reps); if (ks.length > 150) for (const id of ks.slice(0, ks.length - 150)) { delete G.reps[id]; } }
  if (G.watch) G.watch = G.watch.filter(has); if (G.wish) G.wish = G.wish.filter(has);
  if (G.md && G.md.unh) for (const id of Object.keys(G.md.unh)) if (!has(id) || G.day - G.md.unh[id] > 400) delete G.md.unh[id];
  // Chronik: 30 Saisons im Detail, davor nur Zähler
  if (G.chron) { const C = G.chron; const lim = G.season - 30;
    const oldT = C.ti.filter(t => t.s < lim); if (oldT.length) { C.tiOld = (C.tiOld || 0) + oldT.length; C.ti = C.ti.filter(t => t.s >= lim); }
    if (C.st.length > 30) { C.stOld = (C.stOld || 0) + C.st.length - 30; C.st = C.st.slice(-30); } }
  // Personalvorrat, Rivalitäten, Transferhistorie
  if (G.vb) { for (const [k, n] of [['cpool', 80], ['spool', 60]]) { const P = G.vb[k]; if (P.length > n) { P.sort((a, b) => (b.sch ? 60 : b.ps || b.cs ? 12 : 0) - (a.sch ? 60 : a.ps || a.cs ? 12 : 0) + b.rep - a.rep + (rnd() - 0.5) * 20); P.length = n; } } }
  if (G.riv) { const ks = Object.entries(G.riv).sort((a, b) => b[1] - a[1]); if (ks.length > 100) for (const [k] of ks.slice(100)) delete G.riv[k]; }
  if (G.trh) for (const cid of Object.keys(G.trh)) if (!Object.keys(G.trh[cid]).length || !G.clubs[cid]) delete G.trh[cid];
  if (G.chron && G.chron.hof) { const H = Object.entries(G.chron.hof).sort((a, b) => b[1].ap - a[1].ap); if (H.length > 80) for (const [id] of H.slice(80)) delete G.chron.hof[id]; }
}

// ---------- Feste Rückennummern ----------
const NO_PREF = { TW: [1, 12, 30, 25, 40, 33], IV: [4, 5, 3, 15, 23, 24, 26, 44], LV: [3, 2, 20, 28, 18], RV: [2, 22, 27, 3, 15], ZDM: [6, 8, 16, 18, 21], ZM: [8, 6, 14, 17, 20, 16], ZOM: [10, 7, 11, 19, 20], LM: [11, 7, 17, 19, 21], RM: [7, 11, 17, 19, 21], LA: [11, 7, 17, 19, 21], RA: [7, 11, 17, 19, 21], ST: [9, 11, 19, 33, 13, 18] };
function ensureNumbers(c) {
  if (!c || c.nt) return;
  const ps = c.players.map(id => G.players[id]).filter(Boolean);
  const used = new Set();
  ps.sort((a, b) => (b.yc || 0) - (a.yc || 0) || ovr(b) - ovr(a));
  const todo = [];
  for (const p of ps) { if (p.no && !used.has(p.no) && p.noC === c.id) used.add(p.no); else todo.push(p); }
  for (const p of todo) {
    let n = p.no && !used.has(p.no) ? p.no : (NO_PREF[p.pos] || []).find(x => !used.has(x));
    if (!n) { n = 2; while (used.has(n) || n === 1) n++; if (p.pos === 'TW' && !used.has(1)) n = 1; }
    p.no = n; p.noC = c.id; used.add(n);
  }
}
function allNumbers() { for (const id in G.clubs) ensureNumbers(G.clubs[id]); }
