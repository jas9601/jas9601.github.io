// Kabinenpredigt – Kaderplaner: Wunschkader festlegen, mit dem echten Kader vergleichen, Empfehlungen geben (reine Rechnung, ohne Oberfläche)
'use strict';

const PL_LINIE = {
  jung: { n: 'Jung', t: 'Talente entwickeln, früh verkaufen', kauf: 23, alt: 29 },
  mix: { n: 'Ausgewogen', t: 'Gute Mischung aus Jung und Alt', kauf: 27, alt: 31 },
  erf: { n: 'Erfahren', t: 'Fertige Spieler, sofort Leistung', kauf: 31, alt: 33 },
};
const PL_ST = { l: 4, t: 4, r: 7 }; // Führungsspieler mindestens, Talente mindestens, Spieler ab 30 höchstens
const plMn = (n, a, b) => `${n} ${n === 1 ? a : b}`;
// Wie viele Spieler je Position die eigene Formation braucht: jeder Stammplatz doppelt, drei Torhüter
function plFormation(c) {
  const n = {}; POS.forEach(p => n[p] = 0); pickXI(c).xi.forEach(x => { if (n[x.pos] != null) n[x.pos]++; });
  const z = {}; POS.forEach(p => z[p] = p === 'TW' ? 3 : n[p] * 2);
  // Fehlt in der Formation ein Sechser, Achter oder Zehner, gehört trotzdem einer in den Kader. Bei Dreierkette reichen fünf Innenverteidiger
  z.IV = Math.min(5, z.IV); if (!z.ZM && z.ZDM > 2) { z.ZM = 1; z.ZDM--; }
  if (!z.ZDM && z.ZM > 2) { z.ZDM = 1; z.ZM--; } if (!z.ZOM && z.ZM + z.ZDM > 2) z.ZOM = 1;
  return { st: n, z };
}
// Plan lesen: gespeichert wird nur, was vom Vorschlag abweicht (c.kplan)
function plPlan(c) {
  const F = plFormation(c), k = c.kplan || {};
  const n = {}; POS.forEach(p => n[p] = k.n && k.n[p] != null ? k.n[p] : F.z[p]);
  return { n, st: F.st, l: k.l != null ? k.l : PL_ST.l, t: k.t != null ? k.t : PL_ST.t, r: k.r != null ? k.r : PL_ST.r, linie: k.linie || 'mix', eigen: !!k.n };
}
function plSet(c, art, k, v) {
  const o = c.kplan = c.kplan || {};
  if (art === 'pos') { const P = plPlan(c); o.n = o.n || {}; o.n[k] = clamp(P.n[k] + v, k === 'TW' ? 1 : 0, 8); }
  else if (art === 'linie') o.linie = v; else if (art === 'form') delete o.n;
  else { const P = plPlan(c); o[k] = clamp(P[k] + v, 0, k === 'r' ? 20 : 10); }
}
const plAlt = p => age(p, G.season);
const plLeader = p => p.cha >= 60 && plAlt(p) >= 25 && leadScore(p) >= 76;
// Vergleich mit der Liga: Platz des Stammpersonals auf einer Position
function plLiga(c, ps) {
  const L = c.league && G.leagues[c.league]; if (!L) return null; const w = id => { const q = G.clubs[id]; return q ? starterOvr(q.players.map(i => G.players[i]).filter(Boolean), ps) : 0; };
  const me = w(c.id), n = L.teams.length; return { pl: 1 + L.teams.filter(id => id !== c.id && w(id) > me).length, n };
}
// Wert für den Verein: heutige Stärke plus geschätztes Potenzial (nur, was man selbst wissen kann)
function plWert(p) { const [lo, hi] = potSpanne(p), o = ovr(p), ag = plAlt(p); return o + Math.max(0, (lo + hi) / 2 - o) * (ag <= 20 ? 0.6 : ag <= 23 ? 0.45 : 0.2) - Math.max(0, ag - 31) * 0.8; }
function plRechne(c) {
  const P = plPlan(c), LN = PL_LINIE[P.linie], sq = c.players.map(i => G.players[i]).filter(Boolean), eig = sq.filter(p => !p.loan);
  const xi = pickXI(c).xi, stamm = new Set(xi.map(x => x.p.id)), schnitt = xi.reduce((s, x) => s + ovrAt(x.p, x.pos), 0) / Math.max(1, xi.length);
  const ii = typeof iiOf === 'function' ? iiOf(c) : null, jug = [].concat(c.u19 || [], ii ? ii.players : []).map(i => G.players[i]).filter(p => p && !p.loan);
  const leader = eig.filter(plLeader), tal = eig.filter(p => plAlt(p) <= 21), alt = eig.filter(p => plAlt(p) >= 30);
  const pos = [], bedarf = [];
  for (const ps of POS) {
    const a = sq.filter(p => p.pos === ps).sort((x, y) => ovr(y) - ovr(x)), ziel = P.n[ps], n = Math.max(P.st[ps], ziel ? 1 : 0); if (!ziel && !a.length) { pos.push({ ps, a, ziel, st: 3 }); continue; }
    const s = a[n - 1] ? ovr(a[n - 1]) : 0, liga = plLiga(c, ps), hilf = sq.filter(p => p.pos !== ps && ps !== 'TW' && p.pos !== 'TW' && ovrAt(p, ps) >= Math.max(s, schnitt) - 5).sort((x, y) => ovrAt(y, ps) - ovrAt(x, ps)).slice(0, 2);
    const fehlt = Math.max(0, ziel - a.length), G1 = []; let w = 0, minO = 0;
    if (ziel) {
      if (a.length < n) { G1.push(a.length ? 'Ein Stammplatz ist gar nicht besetzt.' : 'Hier ist niemand im Kader.'); w += 12; minO = schnitt - 3; }
      else if (s < schnitt - 3.5) { G1.push(`Der Stammplatz ist deutlich schwächer als der Rest deiner Elf${liga && liga.pl > liga.n * 0.6 ? ', auch im Vergleich mit der Liga' : ''}.`); w += 5 + (schnitt - s) * 0.6; minO = s + 2; }
      else if (liga && liga.pl > liga.n * 0.75) { G1.push(`Im Ligavergleich nur auf Platz ${liga.pl} von ${liga.n}.`); w += 4; minO = s + 1; }
      if (fehlt && a.length >= n) { G1.push(`${a.length} statt ${ziel} Spieler im Plan${hilf.length ? `. Aushelfen ${hilf.length > 1 ? 'können' : 'kann'} ${hilf.map(p => p.ln).join(' und ')}` : ''}.`); w += hilf.length ? 2 * fehlt : 4.5 * fehlt; minO = minO || schnitt - 7; }
      const st = a.slice(0, n), old = st.filter(p => plAlt(p) >= 31);
      if (old.length && !a.some(p => !p.loan && plAlt(p) <= 26 && (ovr(p) >= s - 5 || plWert(p) >= s - 1))) { G1.push(`${old[0].ln} ist ${plAlt(old[0])}, ein Nachfolger fehlt.`); w += 2 + (plAlt(old[0]) - 30) * 0.8; minO = minO || s - 5; }
      const lei = st.filter(p => p.loan); if (lei.length) { G1.push(`${lei[0].ln} ist nur geliehen.`); w += 2; minO = minO || s - 2; }
      const aus = st.filter(p => !p.loan && p.ctr === G.season && inSecondHalf()); if (aus.length) { G1.push(`Der Vertrag von ${aus[0].ln} läuft im Sommer aus.`); w += 3; minO = minO || s - 2; }
      const vl = st.filter(p => p.injD > 60); if (vl.length) { G1.push(`${vl[0].ln} fällt noch lange aus.`); w += 2.5; minO = minO || s - 4; }
    }
    if (G1.length && w >= 2) {
      const j = jug.filter(p => p.pos === ps && (ovr(p) >= minO - 2 || plWert(p) >= minO)).sort((x, y) => plWert(y) - plWert(x))[0];
      bedarf.push({ ps, w, g: G1, jug: j ? j.id : null, minO: Math.max(0, Math.round(minO)), alt: LN.kauf });
    }
    const schwach = a.length < n || s < schnitt - 3.5 || (liga && liga.pl > liga.n * 0.75);
    pos.push({ ps, a, ziel, st: schwach || (fehlt && !hilf.length && fehlt > 1) ? 0 : fehlt ? 1 : liga && liga.pl <= liga.n * 0.25 ? 3 : 2, zuviel: Math.max(0, a.length - ziel), liga });
  }
  bedarf.sort((x, y) => y.w - x.w);
  // Verkaufen, verleihen, verlängern
  const zielS = POS.reduce((q, p) => q + P.n[p], 0), weg = [], leihe = [], verl = [], ld = new Set(leader.map(p => p.id));
  for (const x of pos) {
    const e = x.a.filter(p => !p.loan).sort((p, q) => plWert(q) - plWert(p)); const n = Math.max(P.st[x.ps], x.ziel ? 1 : 0);
    e.forEach((p, i) => {
      const ag = plAlt(p), sh = playShare(p), o = ovr(p), [lo, hi] = potSpanne(p), luft = (lo + hi) / 2 - o, nr = x.a.indexOf(p), st = stamm.has(p.id) || (nr < n && P.st[x.ps] > 0), wo = pos.find(y => y.ps !== x.ps && y.ps !== 'TW' && p.pos !== 'TW' && y.ziel && y.a.length < y.ziel && ovrAt(p, y.ps) >= schnitt - 6), rest = p.ctr - G.season, g = []; let w = 0;
      if (ag <= 21 && !st && luft >= 5 && (sh < 0.3 || nr >= n + 1)) { leihe.push({ id: p.id, w: luft, g: [`Er hat noch viel Luft nach oben, spielt aber kaum. Auf Leihbasis bekäme er Einsätze.`] }); return; }
      const ueber = x.zuviel > 0 && i >= x.ziel && !wo; if (ueber) { g.push(x.ziel ? `Auf seiner Position hast du ${x.a.length} Spieler, geplant ${x.ziel === 1 ? 'ist einer' : 'sind ' + x.ziel}.` : 'Seine Position kommt in deinem Plan nicht vor.'); w += sq.length > zielS ? 5 : 2.5; }
      if (!st && sh < 0.2 && ag >= 22 && p.injD < 30) { g.push('Er spielt kaum.'); w += 2; }
      if (ag >= LN.alt && rest <= 1 && rest >= 0 && marketValue(p) >= 3e5) { g.push(`Mit ${ag} sinkt sein Wert bald, jetzt bringt er noch Ablöse.`); w += st ? 1.5 : 3; }
      if (!st && o < schnitt - 9 && ag >= 23) { g.push('Er liegt klar unter dem Niveau deiner Stammelf.'); w += 2.5; }
      if (happyOf(p) < 30) { g.push('Er ist unzufrieden.'); w += 2.5; }
      if (st) w -= 4; if (o >= schnitt) w -= 3; if (ld.has(p.id) && leader.length <= P.l) w -= 4; if (!ueber && x.a.length <= x.ziel) w -= 2;
      if (w >= 3 && g.length) weg.push({ id: p.id, w, g: g.concat(x.a.length - 1 < x.ziel ? ['Vorher brauchst du Ersatz.'] : ld.has(p.id) ? ['Achtung, er ist ein Führungsspieler.'] : []), ab: marketValue(p) });
      else if (rest <= (o >= schnitt - 1 || luft >= 6 ? 1 : 0) && (st || luft >= 5 || (ld.has(p.id) && ag < 35)) && ag < 36) verl.push({ id: p.id, w: (rest ? 0 : 5) + (st ? 3 : 1) + Math.max(0, luft) * 0.2, g: [`${ld.has(p.id) ? 'Er führt die Mannschaft.' : st ? 'Er ist Stammspieler.' : 'Er kann noch viel besser werden.'}`] });
    });
  }
  for (const L of [weg, leihe, verl]) L.sort((x, y) => y.w - x.w);
  // Struktur
  const str = []; const kand = eig.filter(p => !plLeader(p) && plAlt(p) >= 22 && plAlt(p) <= 31 && p.cha >= 60).sort((x, y) => leadScore(y) - leadScore(x))[0];
  if (leader.length < P.l) str.push(`Dir ${P.l - leader.length === 1 ? 'fehlt ein Führungsspieler' : `fehlen ${P.l - leader.length} Führungsspieler`}. Hol einen erfahrenen Spieler mit starkem Charakter${kand ? ` oder gib ${kand.ln} mehr Verantwortung, er könnte in die Rolle hineinwachsen` : ''}.`);
  if (tal.length < P.t) { const j = jug.filter(p => plAlt(p) <= 20).sort((x, y) => plWert(y) - plWert(x))[0]; str.push(`Du hast ${tal.length === 0 ? 'keine Talente' : plMn(tal.length, 'Talent', 'Talente')} bis 21, geplant sind ${P.t}.${j ? ` Aus dem eigenen Nachwuchs drängt sich ${j.fn} ${j.ln} auf.` : ''}`); }
  if (alt.length > P.r) str.push(`${alt.length} Spieler sind 30 oder älter, geplant sind höchstens ${P.r}. Plane den Umbruch früh.`);
  const ziel = zielS; if (ziel > 30) str.push(`Dein Plan sieht ${ziel} Spieler vor. So viele bekommst du kaum alle auf den Platz, das drückt die Stimmung.`); else if (ziel < 20) str.push(`Dein Plan sieht nur ${ziel} Spieler vor. Bei Verletzungen wird es eng.`);
  // Erfüllung in Prozent: Positionen drei Viertel, Struktur ein Viertel
  const pp = pos.filter(x => x.ziel), q = pp.reduce((s, x) => s + Math.min(1, x.a.length / x.ziel) * (x.st === 0 ? 0.6 : 1), 0) / Math.max(1, pp.length);
  const t = ((P.l ? Math.min(1, leader.length / P.l) : 1) + (P.t ? Math.min(1, tal.length / P.t) : 1) + (alt.length > P.r ? Math.max(0, 1 - (alt.length - P.r) / 6) : 1)) / 3;
  return { P, pos, bedarf, weg: weg.slice(0, 6), leihe: leihe.slice(0, 4), verl: verl.slice(0, 5), str, leader, tal, alt, ziel, n: sq.length, pz: Math.round((q * 0.75 + t * 0.25) * 100) };
}
