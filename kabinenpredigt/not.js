// Kabinenpredigt – Vereine in Not: Schulden, Notverkäufe, Punktabzug, Insolvenz, Lizenzentzug und Rettung
'use strict';
/* c.not = { st: 1 klamm · 2 Lizenz in Gefahr · 3 Insolvenz · 4 Neuanfang, g: Grund, s: Saison, d: Tag der letzten Stufe, p: abgezogene Punkte, h: [benutzte Rettungsaktionen] }
   L.pa = { Verein: Punktabzug }, L.zw = { Verein: 1 } keine Lizenz, wird am Ende als Letzter gewertet · G.nl = Protokoll [Saison, Tag, Verein, Art, Text] */
const NOT_G = { abstieg: 'Der Abstieg hat ein Loch gerissen: Die Gehälter sind noch wie eine Liga höher, die Einnahmen nicht.', inv: 'Der Geldgeber ist weg, seine teuren Verträge sind geblieben.', miss: 'Jahre teurer Fehlgriffe fliegen dem Verein jetzt um die Ohren.', steuer: 'Das Finanzamt fordert eine hohe Nachzahlung.', schuld: 'Der Verein lebt seit Langem über seine Verhältnisse.', stadion: 'Die Kosten für das Stadion laufen aus dem Ruder.' };
const NOT_ST = { 1: ['klamm', 'amb'], 2: ['Lizenz in Gefahr', 'amb'], 3: ['insolvent', 'red'], 4: ['Neuanfang', 'acc'] };
const notQ = c => (c.money || 0) / Math.max(1, c.erev || expRev(c).tot);
const notPkt = c => ({ DE: 9, EN: c.league === 'PL' ? 9 : 12, IT: 6, ES: 6, FR: 6 })[c.land] || 6; // üblicher Abzug bei Insolvenz
const notRel = c => { const my = myClub(); return !!(my && (c === my || c.league === my.league)) || ['BL1', 'BL2', 'BL3', 'PL', 'LL', 'SA', 'L1'].includes(c.league); };
function notLog(c, k, t) { G.nl = G.nl || []; G.nl.unshift([G.season, G.day, c.name, k, t]); if (G.nl.length > 40) G.nl.length = 40; if (notRel(c)) news(c === myClub() ? 'wichtig' : 'liga', t); }
function notStart(c, g, loch) { // Altlasten kommen ans Licht
  if (loch) { c.money -= roundMoney(loch); book(c, 'ops', roundMoney(loch)); } c.not = { st: 1, g, s: G.season, d: G.day, p: 0, h: [] }; notLog(c, 'klamm', `${c.name} hat Geldsorgen. ${NOT_G[g]}${c === myClub() ? ' Senke die Kosten oder starte eine Rettungsaktion (Finanzen), sonst drohen Auflagen des Verbands.' : ' Der Verein muss Spieler verkaufen.'}`); notListe(c); setBudgets(c); c.tb = 0;
}
function notListe(c) { // Computervereine stellen ihr Tafelsilber ins Schaufenster
  if (c === myClub()) return; const P = c.players.map(i => G.players[i]).filter(p => p && !p.loan).sort((a, b) => marketValue(b) - marketValue(a)); P.slice(0, 4).forEach(p => p.tl = true); P.slice(4).filter(p => p.wage > payroll(c) / Math.max(1, P.length) * 1.5).forEach(p => p.tl = true);
}
function notSaison() { // 1. Juli, nach den Budgets
  const my = myClub(); for (const lid in G.leagues) { delete G.leagues[lid].pa; delete G.leagues[lid].zw; }
  for (const id in G.clubs) { const c = G.clubs[id]; if (!c.league || c.par || c.ii || c.nt || c.amat || c === my) continue; const R = expRev(c).tot; c.erev = Math.round(R);
    if (c.not) { if (c.not.st === 4) { if (G.season - c.not.s >= 2) { notLog(c, 'gerettet', `${c.name} steht wieder auf eigenen Beinen. Der Neuanfang ist geglückt.`); delete c.not; } continue; } continue; }
    let g = 'steuer', x = c.land === 'DE' ? 0.004 : 0.0022; const ab = c._lvn && c.tier > c._lvn; const W = payrollOrg(c) / Math.max(1, R); if (ab) { x *= 3.5; g = 'abstieg'; } if (c.ph && c.ph.v < 0) { x *= 5; g = 'miss'; } if (c._inw) { x = Math.max(x * 6, 0.22); g = 'inv'; } if (notQ(c) < 0) { x *= 5; if (g === 'steuer') g = 'schuld'; } if (W > 0.68) x *= 1.8; if (c.tier === 1) x *= 0.6; if (g === 'steuer' && rnd() < 0.35) g = 'stadion'; delete c._inw;
    if (rnd() < x) notStart(c, g, R * (0.22 + rnd() * 0.5) + Math.max(0, c.money) * 0.7); }
  for (const id in G.clubs) if (G.clubs[id].league) G.clubs[id]._lvn = G.clubs[id].tier;
}
function notHilfe(c) { // Rettung von außen, solange noch Zeit ist
  const R = c.erev || expRev(c).tot; const w = wpick({ fans: 30 + (c.fan || 60) * 0.4, stadt: c.tier >= 3 ? 24 : 8, sponsor: 22, inv: c.inv ? 0 : 14 }); const a = roundMoney(R * (0.1 + rnd() * 0.2));
  if (w === 'inv') { invStart(c, invNeu(c)); c.money = Math.max(c.money, R * 0.05); notLog(c, 'gerettet', `Rettung in letzter Minute: ${invTxt(c.inv)} übernimmt die Schulden von ${c.name}.`); delete c.not; return; }
  c.money += a; book(c, 'son', a); if (w === 'fans') c.fan = clamp((c.fan || 60) + 4, 3, 99); notLog(c, 'hilfe', w === 'fans' ? `Die Fans von ${c.name} sammeln ${money(a)}: Retter-Trikots, Spendenläufe, ein Benefizkonzert in der Kurve.` : w === 'stadt' ? `Die Stadt springt ein: ${c.name} bekommt eine Bürgschaft über ${money(a)}.` : `Ein langjähriger Sponsor zahlt ${c.name} ${money(a)} im Voraus.`);
}
function notAbzug(c, n, grund) { const L = G.leagues[c.league]; if (!L) return; L.pa = L.pa || {}; L.pa[c.id] = (L.pa[c.id] || 0) + n; c.not.p += n; notLog(c, 'abzug', `${n} Punkte Abzug für ${c.name}. ${grund}`); }
function notStufe(c, m) {
  const N = c.not, my = myClub(), q = notQ(c), tage = G.day - N.d, ich = c === my; const spiel = G.leagues[c.league] && table(c.league).some(t => t.sp > 0) && m !== 6 && m !== 7;
  if (N.st < 3 && q > (ich ? -0.04 : -0.03)) { notLog(c, 'gerettet', `Aufatmen bei ${c.name}: Die Schulden sind im Griff, die Lizenz ist sicher.`); delete c.not; return; }
  if (N.st === 1 && tage >= (ich ? 85 : 55) && q < -0.16) { N.st = 2; N.d = G.day; notLog(c, 'lizenz', `Der Verband hat Zweifel: Die Lizenz von ${c.name} ist in Gefahr. ${ich ? `Kommt in den nächsten drei Monaten kein Geld herein, drohen Insolvenz und ${notPkt(c)} Punkte Abzug.` : 'Der Verein sucht dringend Geld.'}`); if (typeof mdArticle === 'function' && notRel(c)) try { mdArticle('Halbzeit-Magazin', 'markt', `Wie lange hält ${c.name} noch durch?`, 'Die Lizenz wackelt', [NOT_G[N.g], `Rund ${money(-c.money)} fehlen. Verkäufe im nächsten Transferfenster gelten als sicher.`]); } catch (e) { } return; }
  if (N.st === 2 && !ich && rnd() < 0.2) { notHilfe(c); if (!c.not || notQ(c) > -0.03) return; }
  if (N.st === 2 && tage >= 85 && notQ(c) < -0.22) notInsolvenz(c, spiel);
}
function notInsolvenz(c, spiel) {
  const N = c.not, ich = c === myClub(), R = c.erev || expRev(c).tot; N.st = 3; N.d = G.day; const S = -c.money; c.money = -roundMoney(R * 0.03); c.fan = clamp((c.fan || 60) - 6, 3, 99); c.rep = Math.max(1, (c.rep || 30) - 3); for (const i of c.players) { const p = G.players[i]; if (p && !p.loan) { p.wage = roundMoney(p.wage * 0.8); p.hap = clamp(happyOf(p) - 6, 1, 99); } }
  notLog(c, 'insolvent', `${c.name} meldet Insolvenz an. Gläubiger verzichten auf den größten Teil von ${money(S)}, die Spieler auf ein Fünftel ihres Gehalts.`); if (spiel) notAbzug(c, notPkt(c), 'Das schreibt die Spielordnung bei einer Insolvenz vor.'); else N.pn = notPkt(c);
  if (typeof chronMoment === 'function' && ich) chronMoment(`${c.name} meldet Insolvenz an. Schwarzer Tag.`); if (!ich) { notListe(c); if (c.str) c.str = Math.max(35, c.str - 2); }
}
function notMonat(m) { // erster Tag im Monat
  if (!G.v3) return; const my = myClub(); for (const id in G.clubs) { const c = G.clubs[id]; if (!c.league || c.par || c.ii || c.nt) continue; if (!c.not) { if (notQ(c) < (c === my ? -0.15 : -0.12) && c.money < -2e4) notStart(c, 'schuld', 0); continue; } if (c.not.pn && G.leagues[c.league] && m >= 8 && table(c.league).some(t => t.sp > 0)) { const n = c.not.pn; delete c.not.pn; notAbzug(c, n, 'Die Strafe für die Insolvenz im Sommer.'); } if (c.not.st < 3) notStufe(c, m); else if (c.not.st === 3 && c !== my && c.not.st !== 4) c.tb = Math.min(c.tb || 0, roundMoney((c.erev || 1e6) * 0.01)); if (c.not && c.not.st < 3 && c !== my) c.tb = 0; }
}
function notLizenz() { // 1. Juni, bevor die Tabellen feststehen
  for (const id in G.clubs) { const c = G.clubs[id]; if (!c.not || !G.leagues[c.league] || auJ(c.league)) continue; const q = notQ(c); const L = G.leagues[c.league];
    if (c.not.st === 2 || c.not.st === 3) { const x = c.not.st === 3 ? 0.22 + (q < -0.15 ? 0.3 : 0) : q < -0.4 ? 0.3 : q < -0.25 ? 0.12 : 0; if (c !== myClub() ? rnd() < x : c.not.st === 3 && q < -0.12 && !G.settings.noFire) { L.zw = L.zw || {}; L.zw[c.id] = 1; notLog(c, 'zwang', `Keine Lizenz für ${c.name}! Der Verein wird als Tabellenletzter gewertet und muss absteigen.`); } if (c.not.st === 3 || (L.zw && L.zw[c.id])) { c.not.st = 4; c.not.s = G.season; c.not.d = G.day; if (c !== myClub() && c.money < 0) c.money = 0; notLog(c, 'neu', `Neuanfang bei ${c.name}: kleiner Etat, junge Spieler, ehrliche Arbeit.`); } } }
  const my = myClub(); if (my && my.not && my.not.st === 4 && my.money > 0) delete my.not;
}
const notLetzte = (lid, T) => { const z = G.leagues[lid] && G.leagues[lid].zw; return z ? T.filter(i => !z[i]).concat(T.filter(i => z[i])) : T; };
// Notverkauf: Wer Geld braucht, verkauft unter Wert. Der Käufer muss den Spieler wirklich brauchen können.
function notKaeufer(p, c, f) {
  const my = myClub(), mv = marketValue(p), fee = roundMoney(Math.max(1e4, mv * f)); const K = Object.values(G.clubs).filter(b => b !== c && b !== my && b.league && !b.par && !b.not && (b.tb || 0) >= fee && b.players.length < 28 && b.str > c.str - 8 && b.str < ovr(p) + 6).sort(() => rnd() - 0.5); for (let i = 0; i < Math.min(40, K.length); i++) { const b = K[i]; const st = starterOvr(b.players.map(x => G.players[x]).filter(Boolean), p.pos); if (ovr(p) < st - 1 || interest(p, b) < -2) continue; const w = wageDemand(p, b); if (w > b.wb * 1.05 - payrollOrg(b)) continue; return [b, fee, w]; } return null;
}
function notVerkauf(c, f) {
  if (c.players.length < 19) return null; const P = c.players.map(i => G.players[i]).filter(p => p && !p.loan && !(p.tw && G.day - p.tw < 100)).sort((a, b) => marketValue(b) - marketValue(a)).slice(0, 7); const p = pick(P); if (!p) return null; const k = notKaeufer(p, c, f || 0.6 + rnd() * 0.25); if (!k) return null; const e = doTransfer(p, k[0], k[1], k[2], contractYearsAI(p), expRole(p, k[0])); return e ? { e, p, b: k[0], fee: k[1] } : null;
}
function notTag() { // im Transferfenster: Tafelsilber geht raus
  if (!inWindow(null, 'xx') && !inWindow()) return; for (const id in G.clubs) { const c = G.clubs[id]; if (!c.not || c.not.st > 3 || c === myClub()) continue; if (rnd() > (c.not.st === 1 ? 0.07 : 0.12)) continue; const r = notVerkauf(c); if (r && notRel(c) && r.fee >= 5e5) news('transfer', `Notverkauf: ${c.name} gibt ${r.p.fn} ${r.p.ln} für ${money(r.fee)} an ${r.b.name} ab. Der Marktwert liegt bei ${money(marketValue(r.p))}.`); }
}
// ---------- Rettungsaktionen im eigenen Verein ----------
const NOT_A = {
  spiel: ['⚽', 'Rettungsspiel', 'Ein großer Verein kommt zum Benefizspiel. Alle Einnahmen bleiben hier.'],
  fans: ['👕', 'Retter-Trikots', 'Die Kurve kauft sich ihren Verein zurück, Stück für Stück.'],
  gehalt: ['🤝', 'Gehaltsverzicht', 'Die Mannschaft stimmt ab. Teamgeist und Laune entscheiden.'],
  stadt: ['🏛️', 'Bürgschaft der Stadt', 'Der Stadtrat berät. Erfolg ungewiss.'],
};
function notAktion(k) {
  const c = myClub(); if (!c || !c.not || c.not.h.includes(k)) return; const N = c.not, R = c.erev || expRev(c).tot; N.h.push(k);
  if (k === 'spiel') { const g = Object.values(G.clubs).filter(x => x !== c && x.land === c.land && !x.par && x.league).sort((a, b) => repOf(b) - repOf(a)).slice(0, 4); const x = pick(g); const z = Math.round(Math.min(capOf(c) * 1000, Math.max(3000, capOf(c) * 1000 * (0.75 + rnd() * 0.25)))); const a = roundMoney(z * (c.tier <= 2 ? 22 : 16)); c.money += a; book(c, 'son', a); notLog(c, 'hilfe', `${x ? x.name : 'Ein Bundesligist'} kommt zum Rettungsspiel: ${z.toLocaleString('de-DE')} Zuschauer, ${money(a)} für die Kasse.`); }
  else if (k === 'fans') { const a = roundMoney(R * (0.03 + (c.fan || 60) / 100 * 0.07)); c.money += a; book(c, 'mer', a); c.fan = clamp((c.fan || 60) + 3, 3, 99); notLog(c, 'hilfe', `Die Retter-Trikots sind ausverkauft: ${money(a)} für ${c.name}.`); }
  else if (k === 'gehalt') { const P = c.players.map(i => G.players[i]).filter(p => p && !p.loan); const v = P.reduce((s, p) => s + persOf(p).soz * 0.5 + happyOf(p) * 0.35 + p.loy * 0.25 + (p.yc || 0) * 1.5, 0) / Math.max(1, P.length); const ja = Math.round(clamp(v + gauss(0, 7) - 6, 5, 98)); if (ja >= 50) { const a = roundMoney(payroll(c) * 0.12); c.money += a; book(c, 'son', a); for (const p of P) p.hap = clamp(happyOf(p) - 2, 1, 99); notLog(c, 'hilfe', `${ja} % der Mannschaft stimmen für den Gehaltsverzicht. Das spart ${money(a)}.`); } else { for (const p of P) p.hap = clamp(happyOf(p) - 3, 1, 99); notLog(c, 'hilfe', `Nur ${ja} % der Mannschaft sind für einen Gehaltsverzicht. Er ist vom Tisch, die Stimmung leidet.`); } }
  else if (k === 'stadt') { if (rnd() < (c.tier >= 3 ? 0.6 : 0.4) + ((c.fan || 60) - 60) / 200) { const a = roundMoney(R * (0.08 + rnd() * 0.08)); c.money += a; book(c, 'son', a); notLog(c, 'hilfe', `Der Stadtrat stimmt zu: ${money(a)} für ${c.name}.`); } else notLog(c, 'hilfe', `Der Stadtrat lehnt ab. „Kindergärten gehen vor“, sagt der Kämmerer von ${c.name}s Heimatstadt.`.replace(`${c.name}s Heimatstadt`, 'der Stadt')); }
  if (notQ(c) > -0.04 && N.st < 3) { notLog(c, 'gerettet', `Geschafft! ${c.name} ist gerettet.`); delete c.not; if (typeof chronMoment === 'function') chronMoment(`${c.name} ist vor der Pleite gerettet.`); }
}
function notKarte(c) { // im Vereinsprofil und bei den Finanzen
  if (!c.not) return ''; const N = c.not, [t, k] = NOT_ST[N.st], ich = c === myClub(); const q = notQ(c); const R = c.erev || expRev(c).tot;
  return `<div class="card" style="border:1px solid ${N.st === 4 ? 'var(--acc)' : N.st === 3 ? 'var(--red)' : 'var(--amb)'}"><div class="row"><b class="sp">${N.st === 4 ? '🌱' : '🆘'} Verein in Not</b><span class="pill ${k}">${t}</span></div><div class="small" style="margin-top:6px">${NOT_G[N.g]}</div>${N.p ? `<div class="small" style="margin-top:6px">Bisher abgezogen: <b>${N.p} Punkte</b></div>` : ''}${ich && N.st < 3 ? `<div class="small" style="margin-top:8px">Bis zur sicheren Lizenz fehlen noch <b>${money(roundMoney(Math.max(0, -0.04 * R - c.money)))}</b>.</div><div class="bar" style="margin:8px 0"><i style="width:${clamp(100 + (q + 0.04) * 250, 4, 100)}%;background:var(--amb)"></i></div>${Object.entries(NOT_A).map(([a, [i, n, d]]) => `<button class="card tap" data-na="${a}" ${N.h.includes(a) ? 'disabled style="margin:6px 0 0;width:100%;text-align:left;opacity:.45"' : 'style="margin:6px 0 0;width:100%;text-align:left"'}><b class="small">${i} ${n}${N.h.includes(a) ? ' · erledigt' : ''}</b><div class="tiny">${d}</div></button>`).join('')}<div class="tiny" style="margin-top:8px">Dazu helfen Spielerverkäufe, ein Kredit und weniger Gehälter. Jede Aktion geht nur einmal.</div>` : ''}</div>`;
}
const notBind = () => app.querySelectorAll('[data-na]').forEach(b => b.onclick = () => { if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.querySelector('b').textContent += ' · nochmal tippen'; return; } notAktion(b.dataset.na); save(); render(); });
function viewNot() {
  const L = Object.values(G.clubs).filter(c => c.not && c.league && G.leagues[c.league]).sort((a, b) => (b.not.st === 4 ? 0 : b.not.st) - (a.not.st === 4 ? 0 : a.not.st) || a.tier - b.tier); const I = { klamm: '💸', lizenz: '⚠️', abzug: '➖', insolvent: '📉', zwang: '⬇️', neu: '🌱', hilfe: '🛟', gerettet: '✅' };
  const akt = L.filter(c => c.not.st < 4).flatMap(c => c.players.map(i => G.players[i]).filter(p => p && p.tl && !p.loan)).sort((a, b) => marketValue(b) - marketValue(a)).slice(0, 12);
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1 class="sp">Vereine in Not</h1></div><div class="card list">${L.map(c => `<div class="it tap" data-c="${c.id}">${badge(c, 'sm')}<div class="sp col"><b class="small">${esc(c.name)}</b><span class="tiny">${esc(lgName(c.league))}${c.not.p ? ` · ${c.not.p} Punkte Abzug` : ''} · seit ${c.not.s}</span></div><span class="pill ${NOT_ST[c.not.st][1]}">${NOT_ST[c.not.st][0]}</span></div>`).join('') || '<div class="empty">Gerade zahlen alle pünktlich ihre Rechnungen.</div>'}</div>
  ${akt.length && myClub() ? `<h2>Notverkäufe</h2><div class="card list">${akt.map(p => `<div class="it tap" data-p="${p.id}"><span class="pos ${posCls(p.pos)}">${p.pos}</span><div class="sp col"><b class="small">${esc(fullname(p))}, ${age(p, G.season)}</b><span class="tiny">${esc(G.clubs[p.club].name)}</span></div><b class="small">${money(marketValue(p))}</b></div>`).join('')}</div><div class="tiny" style="margin:4px">Angegeben ist der Marktwert. Diese Vereine geben meist deutlich nach.</div>` : ''}
  <h2>Was bisher geschah</h2><div class="card">${(G.nl || []).map(x => `<div class="newsi"><div class="small">${I[x[3]] || '•'} ${typeof linkify === 'function' ? linkify(x[4]) : esc(x[4])}</div><div class="tiny">${kaDat(x[1])}</div></div>`).join('') || '<div class="empty">Noch keine Krise in dieser Welt.</div>'}</div>`; app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => go(() => { UI.clubView = b.dataset.c; UI.cTab = 'ueb'; UI.view = viewClub; })); app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => playerSheet(+b.dataset.p));
}
