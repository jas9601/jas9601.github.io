// Kabinenpredigt – Wohlstand: Geld bestimmt die Ziele der Vereine, Investoren und Mäzene kommen und gehen
'use strict';

// Wunsch des Geldgebers: wie schnell, mit wem und wie nachhaltig
const INV_W = {
  stars: { n: 'Stars und Schlagzeilen', t: 'will schnell nach oben und große Namen sehen', sd: 'stars', up: 1.25, nlz: 0 },
  jugend: { n: 'Talente aufbauen', t: 'setzt auf Nachwuchs und Geduld', sd: 'jugend', up: 0.7, nlz: 1 },
  plan: { n: 'Schritt für Schritt', t: 'will ohne Hektik wachsen', sd: 'daten', up: 1, nlz: 0.5 },
};
const INV_VN = ['Friedrich', 'Heinz', 'Wolfgang', 'Bernd', 'Klaus', 'Jürgen', 'Matthias', 'Sabine', 'Christine', 'Uwe', 'Rainer', 'Gerhard'];
const INV_NN = ['Brinkhoff', 'Tessmann', 'Hallermann', 'von Rabenau', 'Osterkamp', 'Lindhorst', 'Waldschmidt', 'Eickholt', 'Rosenbaum', 'Kettelhack', 'Marquardt', 'Steinkühler'];
const INV_BR = ['Softwaregründer', 'Bauunternehmer', 'Schraubenkönig', 'Lebensmittelhändler', 'Logistikunternehmer', 'Pharmaerbe', 'Maschinenbauer', 'Lottogewinner'];
const INV_KO = ['Northbridge Capital', 'Falcon Sports Group', 'Meridian Partners', 'Blue Harbour Holding', 'Atlas Sports Invest', 'Silverlake Football', 'Oryx Vision Group', 'Pacific Crown Sports', 'Red Mesa Ventures', 'Kingsway Sports'];

// Typischer Umsatz je Liga (Median), damit „viel Geld“ in der Regionalliga etwas anderes ist als in der Bundesliga
function gdMed() {
  if (G.gdm && G.gdm.s === G.season) return G.gdm;
  const by = {}; for (const id in G.clubs) { const c = G.clubs[id]; if (c.ii || c.par || c.nt || !c.players) continue; const k = ecoKey(c); (by[k] = by[k] || []).push(expRev(c).tot); }
  const m = { s: G.season }; for (const k in by) { const a = by[k].sort((x, y) => x - y); m[k] = Math.round(a[a.length >> 1]); }
  G.gdm = m; return m;
}
const gdPot = c => Math.max(0, c.money || 0) + (c.inv ? c.inv.pot * 0.6 : 0);
// Rücklagen heben das Niveau: 0 = normaler Verein, bis 13 = kann sich in dieser Liga alles leisten
function gdKasse(c) { if (!c || c.ii || c.par) return 0; const m = gdMed()[ecoKey(c)] || (c.tier === 5 ? 5e5 : 1e7); const x = gdPot(c) / (m * 4); return x <= 0.12 ? 0 : clamp(4.2 * Math.log(1 + x) - 0.45, 0, 13); }
// Niveau, das sich ein Verein dauerhaft leisten kann (Abstand zum Ligaschnitt)
function gdZiel(c) {
  if (!c || c.ii || c.par) return 0;
  const m = gdMed()[ecoKey(c)]; if (!m) return 0;
  return clamp(5.6 * Math.log(Math.max(0.3, expRev(c).tot / m)), -5, 11) + gdKasse(c) * (c.inv ? INV_W[c.inv.w].up : 1) + (c.ph ? c.ph.v : 0);
}
/* Phasen: Selten machen Vereine über Jahre viel mehr oder viel weniger aus ihrem Geld (kluge Köpfe oder Chaos im Vorstand).
   c.ph = { v: Verschiebung des Niveaus, s: Beginn, j: Jahre, n: schon berichtet } */
function phSeason(c, my) {
  if (c === my || !c.league || c.ii || c.par) { if (c === my) delete c.ph; return; }
  if (c.ph) {
    const P = c.ph; const y = G.season - P.s;
    if (P.v < 0) { const R = expRev(c).tot; c.money -= Math.round(R * 0.09); if (c.sdir && !c.sdir.me && rnd() < 0.4) c.sdir.phil = 'stars'; }
    if (!P.n && y >= 1) { P.n = 1; phNews(c, false); }
    if (y >= P.j) { phNews(c, true); delete c.ph; }
    return;
  }
  const reich = clamp(Math.log(Math.max(0.4, expRev(c).tot / (gdMed()[ecoKey(c)] || (c.tier === 5 ? 5e5 : 1e7)))), -1, 2); // große Vereine stürzen tiefer, kleine überraschen häufiger
  const pc = 0.013 * (1 + 0.5 * Math.max(0, reich)) * (c.tier <= 2 ? 1.2 : 0.8), pg = 0.012 * (1 - 0.35 * clamp(reich, -1, 1.5));
  const r = rnd(); if (r < pc) c.ph = { v: -Math.round((4 + rnd() * 4 + Math.max(0, reich) * 2) * 10) / 10, s: G.season, j: ri(3, 7) }; else if (r < pc + pg) c.ph = { v: Math.round((4 + rnd() * 4.5) * 10) / 10, s: G.season, j: ri(3, 6) };
}
function phNews(c, ende) {
  const my = myClub(); const rel = c.tier === 1 || (my && c.league === my.league); if (!rel) return; const v = c.ph.v;
  const T = ende ? (v < 0 ? ['Aufräumen nach dem Chaos', `Neue Leute, neue Ordnung: ${c.name} will die Jahre der Misswirtschaft hinter sich lassen.`] : ['Das Märchen geht zu Ende', `Bei ${c.name} löst sich das Erfolgsteam auf. Der Erfolgsarchitekt geht, und die Konkurrenz hat gelernt.`])
    : v < 0 ? ['Machtkampf und Millionengrab', `Teure Fehlgriffe, Streit im Vorstand, wechselnde Trainer: ${c.name} wirtschaftet sich nach unten.`] : ['Mit wenig ganz viel', `Kluge Transfers, Ruhe im Verein, ein klarer Plan: ${c.name} spielt weit über den eigenen Möglichkeiten.`];
  news('liga', T[1]); if (typeof mdArticle === 'function' && my) mdArticle('Halbzeit-Magazin', 'markt', T[0], c.name, [T[1], v < 0 !== ende ? 'Geld allein schießt eben keine Tore. In der Fanszene wächst die Unruhe.' : 'Andere Vereine schauen inzwischen neidisch auf die Arbeit der Verantwortlichen.']);
}
// Vereinsstärke am Saisonende: Liga plus eigene Möglichkeiten; reiche Vereine rücken schneller nach oben, als andere absinken
function gdStr(c, base) {
  const z = clamp(base + gdZiel(c), Math.min(40, base - 9), 90); const k = gdKasse(c); const r = z > c.str ? 0.12 + Math.min(0.38, k * 0.05) + (c.ph && c.ph.v > 0 ? 0.16 : 0) : c.ph && c.ph.v < 0 ? 0.3 : 0.12;
  return Math.round(clamp(c.str + (z - c.str) * r + gauss(0, 0.8), Math.min(40, base - 9), 90));
}
// Überschüsse der KI: normales Plus fließt in Infrastruktur, echtes Vermögen bleibt auf dem Konto
function gdSpar(c, R) {
  const over = c.money - 0.25 * R; if (over <= 0) return;
  const norm = Math.min(over, R); c.money = Math.round(c.money - norm * 0.8 - (over - norm) * 0.1);
}
// Zusätzlicher Gehaltsrahmen aus Rücklagen
function gdGehalt(c, W) { const k = gdKasse(c); return k <= 0 ? 0 : Math.min(gdPot(c) * 0.09, W * (0.25 + k * 0.17) + 4e5); }
// Lockruf des Geldes: Wer weniger Ruf hat, zahlt mit Schecks
function gdReiz(p, c) { const k = gdKasse(c); if (k < 0.5) return 0; const g = typeof persOf === 'function' ? persOf(p).geld : 50; return k * 0.85 * clamp(0.55 + g / 110, 0.55, 1.45); }

function invNeu(c, komplett) {
  const t = c.league ? c.tier : 1; const L = c.land === 'DE' ? 'DE' : 'X';
  const w = wpick({ stars: 40, plan: 38, jugend: 22 });
  const roh = t === 4 ? Math.exp(gauss(Math.log(45e6), 0.9)) : t === 3 ? Math.exp(gauss(Math.log(75e6), 0.8)) : t === 2 ? Math.exp(gauss(Math.log(130e6), 0.7)) : Math.exp(gauss(Math.log(L === 'DE' ? 180e6 : 420e6), 0.7));
  const pot = Math.round(clamp(roh, 8e6, 1.6e9) / 1e6) * 1e6; const n = L === 'DE' ? `${pick(INV_VN)} ${pick(INV_NN)}` : pick(INV_KO);
  return { n, b: L === 'DE' ? pick(INV_BR) : '', k: L === 'DE' ? 'maezen' : 'kauf', w, pot, all: pot, j: ri(5, 10), s: G.season };
}
const invTxt = i => i.k === 'maezen' ? `${i.b} ${i.n}` : i.n;
function invStart(c, i) {
  c.inv = i; const my = myClub(); const W = INV_W[i.w];
  const a = Math.min(i.pot, roundMoney(i.all / i.j)); i.pot -= a; c.money += a; book(c, 'inv', a);
  if (c.sdir && !c.sdir.me && rnd() < 0.7) c.sdir.phil = W.sd;
  if (W.nlz && c.nlz) for (const k of ['fac', 'coach', 'recr']) c.nlz[k] = clamp(c.nlz[k] + ri(1, 2), 1, 10);
  if (c !== my) c.str = Math.round(clamp(c.str + clamp((G.base[c.league] || c.str) + gdZiel(c) - c.str, 0, 12) * 0.35, 40, 90));
  setBudgets(c);
  const gr = c.tier <= 2 || (my && c.league === my.league) || c === my;
  if (gr) news(c === my ? 'wichtig' : 'liga', i.k === 'maezen' ? `${c.name} hat einen neuen Geldgeber: ${invTxt(i)} ${W.t}. Wegen 50+1 bleibt die Mehrheit beim Verein.` : `${i.n} übernimmt ${c.name} und ${W.t}.`);
  if (typeof mdArticle === 'function' && my && (c === my || c.league === my.league)) mdArticle('Halbzeit-Magazin', 'markt', i.k === 'maezen' ? `Geldregen bei ${c.name}!` : `${c.name} hat einen neuen Besitzer`, W.n, [`${invTxt(i)} steigt bei ${c.name} ein und ${W.t}.`, `Über die Jahre sollen rund ${money(i.all)} fließen. ${i.k === 'maezen' ? 'Die 50+1-Regel gilt weiter, das letzte Wort haben die Mitglieder.' : 'In der Fanszene gehen die Meinungen weit auseinander.'}`]);
  if (c === my) { c.fan = clamp((c.fan || 60) - (i.k === 'maezen' ? 2 : 6), 3, 99); }
}
function invEnde(c, why) {
  const i = c.inv; if (!i) return; delete c.inv; if (why !== 'leer') c._inw = 1; const my = myClub();
  if (c === my || (my && c.league === my.league) || c.tier === 1) news(c === my ? 'wichtig' : 'liga', why === 'leer' ? `${invTxt(i)} zieht sich nach ${G.season - i.s} Jahren planmäßig bei ${c.name} zurück. Ab jetzt muss der Verein allein klarkommen.` : `${invTxt(i)} verliert die Lust und dreht ${c.name} den Geldhahn zu!`);
}
// 1. Juli: Raten zahlen, Aussteiger, neue Geldgeber
function geldSeason() {
  const my = myClub(); delete G.gdm;
  for (const id in G.clubs) {
    const c = G.clubs[id]; if (c.ii || c.par || c.nt || c.amat) continue;
    phSeason(c, my);
    if (c.inv) {
      const i = c.inv; if (i.pot <= 0) { invEnde(c, 'leer'); continue; }
      const down = c._lvp && c.tier > c._lvp; if (rnd() < (down ? 0.22 : 0.05)) { invEnde(c, 'lust'); continue; }
      const a = Math.min(i.pot, roundMoney(i.all / i.j)); i.pot -= a; c.money += a; book(c, 'inv', a);
    } else if (c.league || c.nation) {
      const pr = c.land === 'DE' ? (c.tier <= 2 ? 0.002 : 0.0045) : c.league ? 0.014 : 0.004;
      if (rnd() < pr) { if (c === my) G.invA = { i: invNeu(c), exp: G.day + 14 }; else invStart(c, invNeu(c)); }
    }
    c._lvp = c.tier;
  }
  delete G.gdm;
  if (G.invA && my) {
    if (myRole() === 'board') news('wichtig', `${invTxt(G.invA.i)} möchte bei ${my.name} einsteigen (rund ${money(G.invA.i.all)} über ${G.invA.i.j} Jahre). Entscheide im Büro unter Verein & Personal.`);
    else { const a = G.invA; G.invA = null; if (rnd() < 0.75) invStart(my, a.i); else news('wichtig', `Der Vorstand lehnt den Einstieg von ${invTxt(a.i)} ab. Man wolle unabhängig bleiben.`); }
  }
}
function invAntwort(ja) { const a = G.invA; G.invA = null; const my = myClub(); if (!a || !my) return; if (ja) invStart(my, a.i); else { my.fan = clamp((my.fan || 60) + 4, 3, 99); news('wichtig', `Du lehnst ab: ${my.name} bleibt unabhängig. Die Kurve feiert dich.`); } }
function invHtml(c) {
  let h = ''; const A = G.invA && c === myClub() ? G.invA : null;
  if (A) { const i = A.i, W = INV_W[i.w]; h += `<div class="card" style="border-color:var(--amb)"><b>💼 ${esc(invTxt(i))} will einsteigen</b><div class="small" style="margin:6px 0">Bietet rund <b>${money(i.all)}</b> über ${i.j} Jahre und ${esc(W.t)}. ${i.k === 'maezen' ? 'Die 50+1-Regel bleibt gewahrt.' : ''} Ein Teil der Fans sieht das kritisch, und irgendwann ist das Geld auch wieder weg.</div><div class="grid2"><button class="btn acc" data-inv="1">Annehmen</button><button class="btn" data-inv="0">Ablehnen</button></div></div>`; }
  if (c.inv) { const i = c.inv; h += `<div class="card"><b class="small">💼 Geldgeber: ${esc(invTxt(i))}</b><div class="tiny" style="margin-top:4px">${esc(INV_W[i.w].n)} · seit ${i.s} · ${c === myClub() ? `noch ${money(i.pot)} zugesagt` : i.pot > i.all / 2 ? 'gerade erst eingestiegen' : 'schon länger dabei'}</div></div>`; }
  return h;
}
