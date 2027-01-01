// Kabinenpredigt – Etappe 5 Teil 1: Vorstand, Personal (Trainer & Sportdirektor), Finanzen, Infrastruktur, Mitglieder, Jobangebote
'use strict';

const SD_PHIL = {
  jugend: { n: 'Jugend & Entwicklung', d: 'Holt junge Talente mit Potenzial, lässt sie wachsen' },
  stars: { n: 'Große Namen', d: 'Zahlt für Qualität und Erfahrung' },
  schnaeppchen: { n: 'Schnäppchenjäger', d: 'Ablösefreie und günstige Spieler' },
  daten: { n: 'Datenanalyse', d: 'Preis-Leistung, verkauft auf dem Höhepunkt' },
  region: { n: 'Regionale Identität', d: 'Bevorzugt Spieler aus dem eigenen Land' },
};
const SD_PICK = { jugend: 22, stars: 14, schnaeppchen: 20, daten: 24, region: 20 };
const SPONSORS = ['Nordlicht Energie', 'Brauerei Krone', 'Alpentel', 'Rheinbank', 'FlinkPay', 'Hanse Versicherung', 'Kraftwerk Automobile', 'Sonnental Brunnen', 'Elbtal Logistik', 'Mainstrom', 'Bergquell', 'Ostwind Solar', 'Kaufhaus Merkur', 'NetzWerk Mobilfunk', 'Fortuna Wetten', 'Heimat Sparkasse', 'Turbo Reifen', 'Glückauf Bau', 'Silberpfeil Reisen', 'Hafenkran Immobilien'];
const MOTIONS = [
  { k: 'ausgl', n: 'Ausgliederung der Profiabteilung', d: 'Ein Investor steigt ein – frisches Geld, aber die Kurve ist skeptisch.' },
  { k: 'tix', n: 'Ticketpreise einfrieren', d: 'Die Fanszene fordert stabile Preise für ein Jahr.' },
  { k: 'stad', n: 'Prüfauftrag Stadionausbau', d: 'Mitglieder wünschen sich mehr Plätze.' },
  { k: 'frauen', n: 'Ausbau der Frauen- und Jugendabteilung', d: 'Mehr Geld für den Breitensport.' },
];

const staffWage = rep => Math.round(0.25e6 * Math.exp((rep - 60) / 11.2) / 1e3) * 1e3;
function newSD(c) {
  const co = newCoach(c);
  return { fn: co.fn, ln: co.ln, phil: wpick(SD_PICK), rep: Math.round(clamp((c.str || 55) + gauss(0, 6), 25, 95)), age: ri(36, 64), wage: 0, ct: G.season + ri(1, 3) };
}
function staffFix(s, c) {
  if (s.age == null) s.age = ri(36, 66);
  if (s.yt == null) s.yt = ri(15, 90);
  if (s.ct == null) s.ct = G.season + ri(1, 3);
  if (!s.wage) s.wage = staffWage(s.rep);
  if (!s.id) s.id = 'S' + (G.nextId++);
  return s;
}
function staffEnsure(c) {
  if (!c.coach) c.coach = newCoach(c);
  staffFix(c.coach, c);
  if (!c.sdir) c.sdir = newSD(c);
  staffFix(c.sdir, c);
  if (c.tz == null) c.tz = !c.league ? 1 : c.tier === 1 ? (repOf(c) > 84 ? 4 : 3) : c.tier === 2 ? 2 : c.tier === 3 ? 2 : 1;
}
function poolCoach(target, sd) {
  const fake = { land: rnd() < 0.8 ? 'DE' : pick(['AT', 'NL', 'ES', 'EN', 'IT', 'FR']), tier: 1, str: target };
  const s = sd ? newSD(fake) : newCoach(fake);
  s.rep = Math.round(clamp(target + gauss(0, 4), 25, 95));
  return staffFix(s, fake);
}
function vbRefill() {
  const V = G.vb;
  while (V.cpool.length < 32) V.cpool.push(poolCoach(clamp(gauss(56, 14), 28, 92), false));
  while (V.spool.length < 26) V.spool.push(poolCoach(clamp(gauss(56, 14), 28, 92), true));
}
function vbInit() {
  if (G.vb) return;
  for (const id in G.clubs) staffEnsure(G.clubs[id]);
  G.vb = { cpool: [], spool: [], props: [], gl: { pol: 'frei', maxFee: 0, veto: true }, loans: [], proj: [], jobs: [], mem: 62, jhv: null, open: [], spOff: null, tpCap: 0, speech: null, lastJhv: 0 };
  vbRefill();
  const my = myClub(); if (my) vbClubInit(my);
}
function vbClubInit(c) {
  if (c.tp == null) c.tp = 1;
  if (!c.spon) { const b = expRev(c, true).spo; c.spon = { sh: { n: pick(SPONSORS), a: Math.round(b * 0.35 / 1e4) * 1e4, y: G.season + ri(1, 2) }, nm: c.ii ? null : { n: pick(SPONSORS), a: Math.round(b * 0.2 / 1e4) * 1e4, y: G.season + ri(1, 3) } }; }
}
const vbRole = () => myRole();
const canHireTrainer = () => ['sd', 'board'].includes(myRole());
const canHireSD = () => myRole() === 'board';
const isBoard = () => myRole() === 'board';

// ---------- Einfluss von Personal und Infrastruktur auf die Entwicklung ----------
function trainF(c, ag) {
  if (!c) return 1;
  const co = c.coach || {}; const tz = c.tz || 2;
  return 1 + (tz - 3) * 0.05 + ((co.rep || 60) - 60) / 600 + (ag <= 21 ? ((co.yt || 50) - 50) / 500 : 0);
}
// Sportdirektor-Philosophie bei KI-Transfers
function sdBias(c, p, ag, fee, s, o, minO) {
  const sd = c.sdir; let b = 0; const tb = Math.max(1, (orgOf(c).tb || 1));
  if (sd) switch (sd.phil) {
    case 'jugend': b += ag <= 23 ? (24 - ag) * 0.7 + (p.pot - o) * 0.2 : -Math.max(0, ag - 26) * 1.2; break;
    case 'stars': b += (o - minO) * 0.9 + fee / tb * 3 - (ag <= 21 ? 1 : 0); break;
    case 'schnaeppchen': b += s ? -fee / tb * 5 : 3; break;
    case 'daten': b += clamp((marketValue(p) - fee) / Math.max(2e5, fee + 2e5), -1, 2) * 2 + (ag >= 24 && ag <= 28 ? 1 : 0); break;
    case 'region': b += p.nat === (c.land || 'DE') ? 3 : -1.5; break;
  }
  const my = myClub();
  if (my && c === my && G.vb) { const gl = G.vb.gl; if (gl.pol === 'jugend') b += ag <= 23 ? 3 : -2; else if (gl.pol === 'stars') b += (o - minO) * 0.6; else if (gl.pol === 'sparen') b -= fee / tb * 4; }
  return b;
}
// Vorgaben des Vorstands, die einen KI-Transfer verbieten
function boardBlocks(c, fee, ag) {
  const my = myClub(); if (!my || c !== my || !G.vb) return false;
  const gl = G.vb.gl;
  if (gl.maxFee > 0 && fee > gl.maxFee) return true;
  if (gl.pol === 'jugend' && ag > 27) return true;
  return false;
}
// Transfer dem Vorstand vorlegen (Veto möglich)
function boardPropose(kind, p, other, fee, w) {
  if (!G.vb || !isBoard() || !G.vb.gl.veto) return false;
  if (G.vb.props.some(x => x.pid === p.id)) return true;
  G.vb.props.push({ k: kind, pid: p.id, o: other, fee, w, d: G.day, exp: G.day + 3 });
  const sd = myClub().sdir;
  news('transfer', kind === 'buy' ? `${sd ? sd.fn + ' ' + sd.ln : 'Der Sportdirektor'} möchte ${p.fn} ${p.ln} (${p.pos}) für ${fee ? money(fee) : 'ablösefrei'} verpflichten. Ohne Veto wird der Transfer in 3 Tagen umgesetzt.` : `${G.clubs[other].name} bietet ${money(fee)} für ${p.fn} ${p.ln}. Der Sportdirektor will annehmen – ohne Veto in 3 Tagen.`);
  return true;
}
function propExec(pr) {
  const my = myClub(); const p = G.players[pr.pid]; if (!p || !my) return 'weg';
  if (pr.k === 'buy') {
    if (p.club === my.id) return 'weg';
    if (pr.fee > my.tb) return 'Budget reicht nicht mehr';
    doTransfer(p, my, pr.fee, pr.w, contractYearsAI(p), expRole(p, my));
    news('transfer', `${p.fn} ${p.ln} wechselt zu ${my.name}${pr.fee ? ' – Ablöse ' + money(pr.fee) : ' – ablösefrei'}.`);
  } else {
    const to = G.clubs[pr.o]; if (!to || p.club !== my.id) return 'weg';
    doTransfer(p, to, pr.fee, pr.w, contractYearsAI(p), expRole(p, to));
    news('transfer', `${p.fn} ${p.ln} wechselt für ${money(pr.fee)} zu ${to.name}.`);
  }
  return null;
}

// ---------- Personal einstellen ----------
function staffCands(kind) {
  const my = myClub(); const V = G.vb; const out = [];
  const pool = kind === 'tr' ? V.cpool : V.spool;
  // Genug Kandidaten passend zur Vereinsgröße (auch für Regionalligisten)
  const lim = Math.max(repOf(my) + 14, 34); /* kleine Vereine: Leute aus dem Amateurfußball kommen immer */ let fit = pool.filter(s => s.rep <= lim).length;
  while (fit < 10) { pool.push(poolCoach(clamp(Math.max(repOf(my), 20) + gauss(2, 7), 22, lim - 4), kind === 'sd')); fit++; }
  pool.forEach((s, i) => out.push({ s, free: true, i }));
  for (const id in G.clubs) { const c = G.clubs[id]; if (c === my || !c.league || c.par) continue; const s = kind === 'tr' ? c.coach : c.sdir; if (!s || s.rep < repOf(my) - 20) continue; out.push({ s, free: false, club: c.id }); }
  for (const x of out) { x.int = x.s.rep <= (x.free ? lim : Math.max(repOf(my) + 8, G.clubs[x.club].tier >= my.tier ? 32 : 0)); x.fee = x.free ? 0 : Math.round(x.s.wage * (G.clubs[x.club].tier === 1 ? 1.5 : 1) / 1e4) * 1e4; }
  return out.sort((a, b) => (b.int - a.int) || b.s.rep - a.s.rep).slice(0, 60);
}
function severanceStaff(s) { return Math.round(s.wage * clamp(s.ct - G.season + 0.4, 0.3, 4) / 1e4) * 1e4; }
function hireStaff(kind, x) {
  const my = myClub(); const V = G.vb; const key = kind === 'tr' ? 'coach' : 'sdir';
  if (!x.int) return 'kein Interesse';
  const old = my[key]; const sev = old ? severanceStaff(old) : 0;
  my.money -= sev + x.fee; if (sev) book(my, 'abf', sev); if (x.fee) book(my, 'trfOut', x.fee);
  const pool = kind === 'tr' ? V.cpool : V.spool;
  if (x.free) pool.splice(pool.indexOf(x.s), 1);
  else { const oc = G.clubs[x.club]; oc[key] = pool.length ? pool.splice(pool.findIndex(s => s.rep <= x.s.rep), 1)[0] || pool.shift() : poolCoach(oc.str, kind === 'sd'); if (kind === 'tr') oc.tc = Object.assign(styleTactic(oc[key].style), { std: (oc.tc && oc.tc.std) || {} }); }
  if (old) { old.club = null; pool.push(old); if (!old.me) kaWechsel(old, my.name, '', 0, 'entlassen'); } kaWechsel(x.s, x.free ? '' : G.clubs[x.club].name, my.name, x.fee, 'verpflichtet'); x.s.cw = G.day; if (!x.free) { const oc = G.clubs[x.club]; oc.money += x.fee; book(oc, 'son', x.fee); if (oc[key]) kaWechsel(oc[key], '', oc.name, 0, 'verpflichtet'); }
  const s = x.s; s.ct = G.season + (kind === 'tr' ? 2 : 3); my[key] = s;
  if (kind === 'tr' && !(myRole() === 'trainer' || myRole() === 'both')) { my.tc = Object.assign(styleTactic(s.style), { std: (my.tc && my.tc.std) || {} }); my.tac = Math.max(10, (my.tac || 30) - 15); }
  const nm = `${s.fn} ${s.ln}`;
  news('wichtig', kind === 'tr' ? `${my.name} stellt ${nm} als neuen Trainer vor (${(STYLES[s.style] || {}).n || ''}).${old ? ` ${old.fn} ${old.ln} muss gehen – Abfindung ${money(sev)}.` : ''}` : `${nm} ist neuer Sportdirektor von ${my.name} (${SD_PHIL[s.phil].n}).${old ? ` Abfindung für ${old.fn} ${old.ln}: ${money(sev)}.` : ''}`);
  if (typeof mdArticle === 'function') {
    mdArticle('Tribünen-Kurier', 'lokal', kind === 'tr' ? `${nm} übernimmt in ${typeof mdCity === 'function' ? mdCity(my) : my.name}` : `Neuer Sportdirektor: ${nm}`, `${my.name} hat sich entschieden`, [kind === 'tr' ? `Der Verein hat sich auf einen neuen Trainer festgelegt. ${nm} (${s.age}) steht für ${(STYLES[s.style] || {}).n || 'seinen eigenen Stil'}.` : `${nm} (${s.age}) soll den Kader nach seiner Philosophie gestalten: ${SD_PHIL[s.phil].d}.`, old ? `Sein Vorgänger ${old.fn} ${old.ln} erhält eine Abfindung von ${money(sev)}.` : '', x.fee ? `Für die Freigabe zahlte ${my.name} ${money(x.fee)}.` : ''].filter(Boolean));
    mdPost('c:' + my.id, kind === 'tr' ? `Herzlich willkommen, ${nm}! 🤝 ${mdTag(my)}` : `Willkommen an Bord, ${nm}! ${mdTag(my)}`, { f: 1.2 });
  }
  return null;
}

// ---------- Finanzen ----------
function vbSponsorOffers(slot) {
  const my = myClub(); const b = expRev(my, true).spo * (slot === 'sh' ? 0.35 : 0.2);
  const pl = typeof umPlace === 'function' ? umPlace(my) : null; const tp = typeof targetPlace === 'function' ? targetPlace(my) : 9;
  const perf = 1 + (pl ? clamp((tp - pl) * 0.025, -0.15, 0.2) : 0) + ((my.fan || 60) - 60) / 400;
  const names = SPONSORS.slice().sort(() => rnd() - 0.5).slice(0, 3);
  return names.map(n => { const y = ri(1, 5); return { n, y, a: Math.round(b * perf * (0.82 + rnd() * 0.5) * (1 - (y - 1) * 0.025) / 1e4) * 1e4 }; });
}
function vbCheckSponsors() {
  const my = myClub(); if (!my || !my.spon) return;
  const V = G.vb; V.spOff = V.spOff || {};
  for (const sl of ['sh', 'nm']) {
    if (sl === 'nm' && my.ii) continue;
    const d = my.spon[sl];
    const need = !d || d.y <= G.season;
    if (need && !V.spOff[sl]) { V.spOff[sl] = vbSponsorOffers(sl); news('finanzen', sl === 'sh' ? 'Neue Angebote für den Trikotsponsor liegen vor.' : 'Interessenten für den Stadionnamen haben Angebote abgegeben.'); }
  }
}
function vbAcceptSponsor(sl, i) {
  const my = myClub(); const o = G.vb.spOff[sl][i]; if (!o) return;
  my.spon[sl] = { n: o.n, a: o.a, y: G.season + o.y };
  G.vb.spOff[sl] = null;
  news('finanzen', sl === 'sh' ? `${o.n} wird neuer Trikotsponsor: ${money(o.a)} pro Jahr bis ${G.season + o.y}.` : `Das Stadion heißt künftig „${o.n} Arena“: ${money(o.a)} pro Jahr bis ${G.season + o.y}.`);
  if (typeof mdPost === 'function') mdPost('c:' + my.id, sl === 'sh' ? `Neuer Partner auf der Brust: Willkommen, ${o.n}! ${mdTag(my)}` : `Unser Zuhause hat einen neuen Namen: ${o.n} Arena. ${mdTag(my)}`, { f: 1 });
  if (sl === 'nm' && rnd() < 0.6) { my.fan = clamp(my.fan - 1.5, 3, 99); if (typeof mdPost === 'function') mdPost('f:' + my.id + ':0', 'Für uns bleibt es das alte Stadion. Tradition kann man nicht kaufen. 🙄', { f: 0.2 }); }
}
function loanRate(amt) { const my = myClub(); const rev = expRev(my, true).tot; const debt = G.vb.loans.reduce((s, l) => s + l.rest, 0); return clamp(0.035 + (my.money < 0 ? 0.03 : 0) + (debt + amt) / Math.max(1, rev) * 0.05, 0.03, 0.15); }
function takeLoan(amt) {
  const my = myClub(); const r = loanRate(amt); const n = 60; const mr = r / 12;
  const pay = Math.round(amt * mr / (1 - Math.pow(1 + mr, -n)));
  G.vb.loans.push({ amt, r, pay, left: n, rest: amt });
  my.money += amt; book(my, 'kredIn', amt);
  news('finanzen', `Kredit über ${money(amt)} aufgenommen: ${(r * 100).toFixed(1).replace('.', ',')} % Zinsen, Rate ${money(pay)} pro Monat über 5 Jahre.`);
}
function inject(amt, target) {
  const my = myClub(); if (!my || !(amt > 0)) return;
  my.money += amt; book(my, 'inv', amt);
  if (target === 'tb') my.tb += amt; else if (target === 'wb') my.wb += amt;
  news('finanzen', `Kapitalspritze: ${money(amt)} fließen in den Verein${target === 'tb' ? ' (Transferbudget)' : target === 'wb' ? ' (Gehaltsbudget)' : ''}.`);
}

// ---------- Infrastruktur ----------
const STAD_OPT = [[5, 3.6e6, 8], [10, 3.4e6, 12], [20, 3.2e6, 18]]; // Plätze (Tsd.), Kosten pro Tsd., Monate
// Je größer, desto teurer: ab 80.000 Plätzen braucht es neue Ränge, Dach und Statik
const stadKosten = (c, i) => { const [add, k] = STAD_OPT[i]; return Math.round(add * k * (c.tier === 1 ? 1 : 0.7) * (1 + Math.max(0, c.cap + add - 80) / 40) / 1e5) * 1e5; };
// Stadion-Baukasten (Bedienung am PC, Regeln für beide): vier Tribünen (Hauptseite, rechts, Gegenseite, links) in Stufe 0 bis 5, dazu Dach, Stehplätze und offene Ecken
const ST_SITZ = [[1381,324,860,309,1386,299,854,324],[2464,699,1541,676,2492,652,1533,715],[4710,1785,2934,1738,4741,1694,2925,1798],[8907,5132,5550,5037,8969,4954,5535,5156],[12540,9130,7809,9005,12627,8883,7796,9158]], ST_UNTEN = [[1381,324,860,309,1386,299,854,324],[2464,699,1541,676,2492,652,1533,715],[4710,1785,2934,1738,4741,1694,2925,1798],[4710,1785,2932,1737,4741,1694,2924,1798],[5747,2426,3578,2367,5780,2316,3568,2440]], ST_STEH = 1.7;
function stEcken(P) { const E = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, m = Math.min(P.t[i], P.t[j]); E.push(m >= 2 && !P.e[i] ? m : 0); } return E; } // Ecke nur zwischen zwei Tribünen ab Stufe 2, so hoch wie die kleinere
function stZahl(P) { const je = [0, 0, 0, 0]; let steh = 0, g = 0; for (let i = 0; i < 4; i++) { const n = P.t[i]; if (!n) continue; let z = ST_SITZ[n - 1][2 * i]; if (P.s[i]) { const u = Math.round(ST_UNTEN[n - 1][2 * i] * ST_STEH); z += u - ST_UNTEN[n - 1][2 * i]; steh += u; } je[i] = z; g += z; } stEcken(P).forEach((n, i) => { if (n) g += ST_SITZ[n - 1][2 * i + 1]; }); return { g, je, steh }; }
function stPlan(c) { if (c.stp) return c.stp; const p = (c.cap || 1) * 1000, n = p < 8500 ? 1 : p < 17000 ? 2 : p < 37000 ? 3 : p < 63000 ? 4 : 5; return { t: [n, n, n, n], d: n === 1 ? [0, 0, 1, 0] : [1, 1, 1, 1], s: [0, 0, 0, 0], e: [0, 0, 0, 0] }; }
const stOk = P => !!P && ['t', 'd', 's', 'e'].every(k => Array.isArray(P[k]) && P[k].length === 4 && P[k].every(x => Number.isInteger(x) && x >= 0 && x <= (k === 't' ? 5 : 1)));
function stAngebot(c, P) { const A = stPlan(c), za = stZahl(A), zn = stZahl(P), sk = clamp(c.cap * 1000 / Math.max(1, za.g), 0.5, 1.7), f = c.tier === 1 ? 1 : 0.7; let k = 0, mo = 0, zu = 0;
  const ea = stEcken(A), en = stEcken(P), teil = (a, n, r, da, dn, sa, sn) => { const qa = a ? ST_SITZ[a - 1][r] : 0, qn = n ? ST_SITZ[n - 1][r] : 0; if (a !== n) { k += Math.max(0, qn - qa) * (n >= 4 ? 4200 : n === 3 ? 3300 : 2300) + Math.min(qa, qn) * 700 + Math.max(0, qa - qn) * 450; mo = Math.max(mo, 3 + Math.round(Math.max(qn, qa) / 1100)); zu += qa; } if (dn && n && (!da || a !== n)) { k += qn * 900; mo = Math.max(mo, 3); } if (da && !dn && a === n) { k += qn * 120; mo = Math.max(mo, 1); } if (sa !== sn && n) { k += ST_UNTEN[n - 1][r] * 260; mo = Math.max(mo, 2); } };
  for (let i = 0; i < 4; i++) teil(A.t[i], P.t[i], 2 * i, A.d[i], P.d[i], A.s[i], P.s[i]); ea.forEach((a, i) => teil(a, en[i], 2 * i + 1, 1, 1, 0, 0));
  const neu = Math.round((c.cap * 1000 + (zn.g - za.g) * sk) / 100) / 10; return { neu, add: Math.round((neu - c.cap) * 10) / 10, kosten: Math.round(k * sk * f * (1 + Math.max(0, neu - 80) / 40) / 1e5) * 1e5, monate: mo, zu: Math.round(zu * sk / 100) / 10, je: zn.je.map(x => Math.round(x * sk)), steh: Math.round(zn.steh * sk) }; }
function startUmbau(P) { const my = myClub(); if (!stOk(P)) return 'Ungültiger Plan'; vbInit(); if (G.vb.proj.some(p => p.k === 'stad')) return 'Es läuft schon ein Ausbau'; const o = stAngebot(my, P); if (!o.monate) return 'Keine Änderung'; if (o.neu < 1) return 'Ganz ohne Plätze geht es nicht'; if (my.money < o.kosten) return 'Dafür reicht das Geld nicht';
  if (my.cap0 == null) my.cap0 = cap0Of(my); my.money -= o.kosten; book(my, 'infra', o.kosten); if (o.zu) my.stSp = Math.min(o.zu, my.cap - 0.5); G.vb.proj.push({ k: 'stad', add: o.add, plan: JSON.parse(JSON.stringify(P)), until: G.day + o.monate * 30, cost: o.kosten });
  news('finanzen', `Der Stadionumbau beginnt (${money(o.kosten)}, etwa ${o.monate} Monate). ${o.zu ? `Solange sind rund ${Math.round(o.zu * 1000).toLocaleString('de-DE')} Plätze gesperrt. ` : ''}Danach passen ${Math.round(o.neu * 1000).toLocaleString('de-DE')} Zuschauer hinein.`); return null; }
const TZ_COST = l => 3e6 * l * l;
function startStadium(i) {
  const my = myClub(); const [add, , mo] = STAD_OPT[i]; const cost = stadKosten(my, i);
  if (G.vb.proj.some(p => p.k === 'stad')) return 'Es läuft schon ein Ausbau';
  if (my.cap0 == null) my.cap0 = cap0Of(my);
  my.money -= cost; book(my, 'infra', cost);
  G.vb.proj.push({ k: 'stad', add, until: G.day + mo * 30, cost });
  news('finanzen', `Der Stadionausbau beginnt: +${add}.000 Plätze für ${money(cost)}. Fertigstellung in etwa ${mo} Monaten.`);
  return null;
}
function startTZ() {
  const my = myClub(); const l = (my.tz || 1) + 1; if (l > 5) return 'Maximale Stufe erreicht';
  if (G.vb.proj.some(p => p.k === 'tz')) return 'Es läuft schon ein Ausbau';
  const cost = TZ_COST(l) * (my.tier === 1 ? 1 : 0.6);
  my.money -= cost; book(my, 'infra', cost);
  G.vb.proj.push({ k: 'tz', l, until: G.day + 180, cost });
  news('finanzen', `Das Trainingszentrum wird auf Stufe ${l} ausgebaut (${money(cost)}). Fertig in etwa 6 Monaten.`);
  return null;
}

// ---------- Tages-, Monats- und Saisonablauf ----------
function vbDay() {
  if (!G.vb) vbInit();
  const my = myClub(); if (!my) return;
  vbClubInit(my);
  // Transfervorschläge ohne Veto umsetzen
  if (G.vb.props.length) G.vb.props = G.vb.props.filter(pr => { if (G.day < pr.exp) return true; const r = propExec(pr); if (r && r !== 'weg') news('transfer', `Transfer von ${G.players[pr.pid] ? G.players[pr.pid].ln : '?'} geplatzt: ${r}.`); return false; });
  // Bauprojekte
  if (G.vb.proj.length) G.vb.proj = G.vb.proj.filter(p => { if (G.day < p.until) return true; if (p.k === 'stad') { my.cap = Math.round((my.cap + p.add) * 10) / 10; delete my.stSp; if (p.plan) my.stp = p.plan; news('wichtig', `Der Stadionausbau ist fertig! Ab sofort passen ${Math.round(my.cap * 1000).toLocaleString('de-DE')} Zuschauer ins Stadion.`); if (typeof mdArticle === 'function') mdArticle('Stadionecho', 'lokal', 'Mehr Platz für die Fans!', `Ausbau abgeschlossen: ${Math.round(my.cap * 1000).toLocaleString('de-DE')} Plätze`, [`Nach Monaten der Bauarbeiten ist es geschafft: Das Stadion von ${my.name} bietet nun ${Math.round(my.cap * 1000).toLocaleString('de-DE')} Zuschauern Platz.`, 'Die Fans freuen sich auf die erste Partie vor der neuen Tribüne.']); my.fan = clamp(my.fan + 3, 3, 99); } else { my.tz = p.l; news('wichtig', `Das neue Trainingszentrum (Stufe ${p.l}) ist eröffnet. Die Spieler entwickeln sich dort besser.`); } return false; });
  // Jobangebote verfallen
  if (G.vb.jobs.length) G.vb.jobs = G.vb.jobs.filter(o => o.exp >= G.day && G.clubs[o.club]);
  // Jahreshauptversammlung: Rede nicht gewählt
  if (G.vb.jhv && G.day >= G.vb.jhv.exp) jhvResolve(null);
}
function vbMonth(m) {
  if (!G.vb) vbInit();
  const my = myClub();
  // KI-Vereine entlassen erfolglose Trainer
  for (const id in G.clubs) {
    const c = G.clubs[id]; if (c === my || !c.league || c.par || !c.coach) continue;
    if (typeof teamGamesPlayed !== 'function' || teamGamesPlayed(c) < 7) continue;
    const pl = umPlace(c); if (!pl) continue; const tp = targetPlace(c);
    if (G.day - (c.cfd || -999) < 150) continue;
    if (pl - tp >= 5 && rnd() < 0.05 + (pl - tp) * 0.008) aiFireCoach(c);
  }
  if (my) {
    // Kredite, Unterhalt, Trainerteam über Normalniveau
    for (const l of G.vb.loans) { if (l.left <= 0) continue; my.money -= l.pay; book(my, 'kred', l.pay); l.left--; l.rest = Math.max(0, l.rest - (l.pay - l.rest * l.r / 12)); }
    G.vb.loans = G.vb.loans.filter(l => l.left > 0);
    const extra = Math.max(0, (my.coach ? my.coach.wage : 0) + (my.sdir ? my.sdir.wage : 0) - 2 * staffWage(my.str || 55));
    if (extra) { my.money -= extra / 12; book(my, 'staff', extra / 12); }
    const tzBase = my.tier === 1 ? 3 : 2; if ((my.tz || 1) > tzBase) { const u = ((my.tz - tzBase) * 0.4e6 * (my.tier === 1 ? 1 : 0.5)) / 12; my.money -= u; book(my, 'infra', u); }
    // Ticketpreis wirkt auf die Fans
    if (my.tp && my.tp !== 1) my.fan = clamp(my.fan + (1 - my.tp) * 1.6, 3, 99);
    // Mitgliedervertrauen (Vorstand)
    const pl = umPlace(my); const tp = targetPlace(my); const V = G.vb;
    if (pl) V.mem += clamp((tp - pl) * 0.6, -4, 4);
    if (my.money < 0) V.mem -= 2;
    V.mem += ((my.fan || 60) - 60) / 30;
    V.mem = clamp(V.mem + (62 - V.mem) * 0.05, 0, 100);
    if (m === 5 || m === 6) vbCheckSponsors();
    if (m === 11 && isBoard() && !V.jhv && G.season !== V.lastJhv) { V.jhv = { d: G.day, exp: G.day + 6, mo: pick(MOTIONS).k }; news('wichtig', 'Die Jahreshauptversammlung steht an. Bereite deine Rede vor (Büro → Verein & Personal).'); }
    vbJobOffers(my);
  }
  vbRefill();
}
function aiFireCoach(c) {
  const V = G.vb; const old = c.coach;
  let best = -1, bd = 1e9; V.cpool.forEach((s, i) => { if (s.out && G.day - s.out < 300) return; const d = Math.abs(s.rep - (c.str + 2)) + rnd() * 6 + schZug(s, c); if (d < bd) { bd = d; best = i; } });
  if (best < 0) return; if ((c.tier <= 2 || c.land !== 'DE') && rnd() < (bd > 5 ? 0.6 : 0.2) && kaAbwerben(c, 'coach')) { V.open.push({ club: c.id, d: G.day }); if (V.open.length > 12) V.open.shift(); return; }
  const nw = V.cpool.splice(best, 1)[0]; nw.ct = G.season + 2;
  if (old) { old.out = G.day; V.cpool.push(old); kaWechsel(old, c.name, '', 0, 'entlassen'); } kaWechsel(nw, '', c.name, 0, 'verpflichtet'); nw.cw = G.day;
  c.coach = nw; c.cfd = G.day; c.tc = Object.assign(styleTactic(nw.style), { std: (c.tc && c.tc.std) || {} });
  V.open.push({ club: c.id, d: G.day }); if (V.open.length > 12) V.open.shift();
  const my = myClub();
  if (my && (c.league === my.league || c.league === 'BL1')) news('liga', `${c.name} trennt sich von Trainer ${old ? old.fn + ' ' + old.ln : ''}. Nachfolger: ${nw.fn} ${nw.ln}.`);
  if (typeof mdPost === 'function' && my && c.league === my.league) mdPost('liga', `🚨 Trainerwechsel bei ${c.name}: ${old ? old.ln : ''} raus, ${nw.fn} ${nw.ln} übernimmt.`, { club: c, f: 0.4 });
}
function vbSeason() {
  if (!G.vb) return;
  const V = G.vb;
  for (const id in G.clubs) {
    const c = G.clubs[id]; staffEnsure(c);
    for (const key of ['coach', 'sdir']) { const s = c[key]; s.age++; if (s.ct < G.season) { if (c === myClub() && ((key === 'coach' && canHireTrainer()) || (key === 'sdir' && canHireSD()))) { s.ct = G.season + 1; news('vertrag', `Der Vertrag von ${s.fn} ${s.ln} wurde automatisch um ein Jahr verlängert.`); } else s.ct = G.season + ri(1, 3); } }
  }
  for (const P of [V.cpool, V.spool]) { for (const s of P) s.age++; for (let i = P.length - 1; i >= 0; i--) if (P[i].age > 70 || rnd() < (P[i].sch ? 0.02 : P[i].age < 60 && (P[i].cs || P[i].ps) ? 0.05 : 0.08)) P.splice(i, 1); }
  vbRefill();
  const my = myClub();
  if (my && my.spon) for (const sl of ['sh', 'nm']) if (my.spon[sl] && my.spon[sl].y < G.season) { news('finanzen', `Der Vertrag mit ${my.spon[sl].n} ist ausgelaufen. Ohne neuen Partner fehlen Einnahmen!`); my.spon[sl] = null; }
  if (my) vbCheckSponsors();
  V.tpCap = 0;
}

// ---------- Jahreshauptversammlung ----------
const SPEECH = {
  erfolg: { n: 'Erfolge betonen', t: 'Seht her, was wir erreicht haben!' },
  demut: { n: 'Fehler eingestehen', t: 'Nicht alles lief gut – wir haben verstanden.' },
  vision: { n: 'Große Visionen', t: 'In drei Jahren spielen wir oben mit!' },
};
function jhvResolve(sp) {
  const V = G.vb; const J = V.jhv; if (!J) return;
  const my = myClub(); V.jhv = null; V.lastJhv = G.season;
  const pl = umPlace(my); const tp = targetPlace(my); const good = pl ? pl <= tp : true;
  let mod = 0;
  if (sp === 'erfolg') mod = good ? 5 : -4;
  else if (sp === 'demut') mod = good ? 0 : 4;
  else if (sp === 'vision') { mod = 4; if (V.speech === 'vision' && !good) mod = -6; }
  else mod = -3;
  V.speech = sp;
  const yes = Math.round(clamp(V.mem + mod + gauss(0, 5), 3, 98));
  const M = MOTIONS.find(x => x.k === J.mo); const mYes = Math.round(clamp(50 + gauss(0, 14) + (M.k === 'tix' ? ((my.tp || 1) - 1) * 60 : 0) + (M.k === 'ausgl' ? ((my.fan || 60) - 60) * -0.3 - 8 : 0), 5, 95));
  let mTxt = `Antrag „${M.n}“: ${mYes} % Zustimmung – ${mYes >= 50 ? 'angenommen' : 'abgelehnt'}.`;
  if (mYes >= 50) {
    if (M.k === 'ausgl') { const inv = Math.round(expRev(my, true).tot * 0.3 / 1e5) * 1e5; my.money += inv; book(my, 'inv', inv); my.fan = clamp(my.fan - 5, 3, 99); mTxt += ` Ein Investor zahlt ${money(inv)}. Die Kurve protestiert.`; }
    else if (M.k === 'tix') { V.tpCap = my.tp || 1; mTxt += ' Die Ticketpreise dürfen bis Saisonende nicht steigen.'; }
    else if (M.k === 'frauen') { const c = Math.round(expRev(my, true).tot * 0.01 / 1e4) * 1e4; my.money -= c; book(my, 'ops', c); mTxt += ` Kosten: ${money(c)}.`; }
    else mTxt += ' Der Vorstand soll einen Ausbau prüfen.';
  }
  const ok = yes >= 50 || G.settings.noFire;
  news('wichtig', `Jahreshauptversammlung: ${yes} % stimmen für deine Entlastung${yes < 50 && G.settings.noFire ? ' (Rauswurf abgeschaltet)' : ''}. ${mTxt}`);
  if (typeof mdArticle === 'function') mdArticle('Stadionecho', 'lokal', yes >= 65 ? 'Rückenwind für den Vorstand' : yes >= 50 ? 'Knappes Votum' : 'Mitglieder strafen Vorstand ab!', `Jahreshauptversammlung von ${my.name}`, [sp ? `In seiner Rede setzte ${G.manager.name} auf „${SPEECH[sp].n}“: „${SPEECH[sp].t}“` : `${G.manager.name} verzichtete auf eine große Rede – das kam nicht gut an.`, `${yes} Prozent der Mitglieder stimmten für die Entlastung.`, mTxt]);
  if (!ok) { news('wichtig', `Die Mitglieder haben dich abgewählt. Deine Zeit bei ${my.name} ist vorbei.`); G.jobs[0].club = null; }
  V.mem = clamp(V.mem + (yes - 50) * 0.1, 0, 100);
}

// ---------- Jobangebote ----------
function vbJobOffers(my) {
  const V = G.vb; if (V.jobs.length >= 3) return;
  const pl = umPlace(my); const tp = targetPlace(my);
  const trust = isBoard() ? V.mem : (G.um ? G.um.boardC : 60);
  const score = (pl ? (tp - pl) * 0.5 : 0) + (trust - 55) / 12 + (G.manager.years || 0) * 0.2;
  if (score < 1 || rnd() > clamp(0.12 + score * 0.04, 0, 0.45)) return;
  const myRep = repOf(my);
  const cands = [];
  for (const o of V.open) { const c = G.clubs[o.club]; if (c && c !== my && G.day - o.d < 60) cands.push(c); }
  for (const id in G.clubs) { const c = G.clubs[id]; if (c === my || !c.league || c.par || c.ii) continue; const r = repOf(c); if (r >= myRep - 4 && r <= myRep + 8 + score * 2 && rnd() < 0.06) cands.push(c); }
  let lid = null; if (G.fe && !auPause() && rnd() < (my.land === 'DE' ? 0.2 : 0.35)) { const a = auAngebot(my); if (a) { const g = feWecken(a[0], true); lid = a[1]; cands.splice(0, cands.length, g); } }
  if (!cands.length) return;
  const c = pick(cands); if (V.jobs.some(j => j.club === c.id)) return;
  const roles = ['trainer', 'sd', 'both', 'board']; let role = myRole();
  if (rnd() < 0.25) role = pick(roles.filter(r => r !== role));
  V.jobs.push({ club: c.id, role, d: G.day, exp: G.day + 12 }); if (lid) V.jobs[V.jobs.length - 1].lid = lid;
  news('angebot', `Jobangebot: ${c.name}${lid ? ` (${auL(FEL[lid].n)}, ${FERN_N[c.land][2]})` : ''} möchte dich als ${ROLES[role].name}. Das Angebot gilt 12 Tage (Büro → Verein & Personal).`);
}
function takeJob(i) {
  const V = G.vb; const o = V.jobs[i]; if (!o) return;
  if (o.lid && G.clubs[o.club] && !G.clubs[o.club].league) return auWechsel(o.club, o.lid, o.role); const old = myClub(); const nc = G.clubs[o.club]; if (!nc) return;
  const oldRole = myRole();
  if (old) {
    if (oldRole === 'trainer' || oldRole === 'both') { const s = V.cpool.length ? V.cpool.splice(V.cpool.findIndex(x => x.rep >= old.str - 5) >= 0 ? V.cpool.findIndex(x => x.rep >= old.str - 5) : 0, 1)[0] : poolCoach(old.str, false); s.ct = G.season + 2; old.coach = s; old.tc = Object.assign(styleTactic(s.style), { std: (old.tc && old.tc.std) || {} }); }
    if (oldRole === 'sd' || oldRole === 'both' || (old.sdir && old.sdir.me)) { const s = V.spool.shift() || poolCoach(old.str, true); s.ct = G.season + 2; old.sdir = s; }
    if (old.coach && old.coach.me) { const s = V.cpool.shift() || poolCoach(old.str, false); s.ct = G.season + 2; old.coach = s; old.tc = Object.assign(styleTactic(s.style), { std: (old.tc && old.tc.std) || {} }); }
    news('karriere', `Du verlässt ${old.name}. Danke für die gemeinsame Zeit!`);
  }
  G.jobs[0].club = nc.id; G.jobs[0].role = o.role;
  const meS = extra => staffFix(Object.assign({ fn: G.manager.name.split(' ')[0], ln: G.manager.name.split(' ').slice(1).join(' ') || G.manager.name, rep: 60, me: true }, extra), nc);
  if (o.role === 'trainer' || o.role === 'both') { if (nc.coach && !nc.coach.me) V.cpool.push(nc.coach); nc.coach = meS({ style: 'pragmatisch' }); }
  if (o.role === 'sd' || o.role === 'both') { if (nc.sdir && !nc.sdir.me) V.spool.push(nc.sdir); nc.sdir = meS({ phil: 'daten' }); }
  V.jobs = []; V.props = []; V.jhv = null; V.mem = 62;
  G.um = null; if (typeof umInit === 'function') umInit();
  if (G.md) { G.md.pend = null; G.md.kampf = null; G.md.tease = null; }
  G.wish = []; G.offers = []; G.negs = {};
  vbClubInit(nc);
  news('karriere', `Willkommen bei ${nc.name}! Du bist ab sofort ${ROLES[o.role].name}.`);
  if (typeof mdArticle === 'function') mdArticle('Tribünen-Kurier', 'lokal', `${G.manager.name} wechselt zu ${nc.name}`, `Neuer ${ROLES[o.role].name}`, [`Paukenschlag: ${G.manager.name} verlässt ${old ? old.name : 'seinen Verein'} und heuert bei ${nc.name} an.`, `Dort übernimmt er die Rolle als ${ROLES[o.role].name}.`]);
}
