// Kabinenpredigt – Nationalmannschaften: Nations League, Qualifikation, Freundschaftsspiele, EM/WM, Nationaltrainer
'use strict';

const NAT_INFO = { DE: ['Deutschland', 'GER', '#ffffff', '#111111'], EN: ['England', 'ENG', '#ffffff', '#c8102e'], ES: ['Spanien', 'ESP', '#c60b1e', '#ffc400'], FR: ['Frankreich', 'FRA', '#1f3c8f', '#ffffff'], IT: ['Italien', 'ITA', '#0066b3', '#ffffff'], NL: ['Niederlande', 'NED', '#ff6600', '#ffffff'], PT: ['Portugal', 'POR', '#c8102e', '#006600'], BE: ['Belgien', 'BEL', '#e30613', '#111111'], AT: ['Österreich', 'AUT', '#ed2939', '#ffffff'], CH: ['Schweiz', 'SUI', '#d52b1e', '#ffffff'], HR: ['Kroatien', 'CRO', '#ff0000', '#ffffff'], PL: ['Polen', 'POL', '#ffffff', '#dc143c'], TR: ['Türkei', 'TUR', '#e30a17', '#ffffff'], DK: ['Dänemark', 'DEN', '#c60c30', '#ffffff'], SE: ['Schweden', 'SWE', '#ffcd00', '#006aa7'], NO: ['Norwegen', 'NOR', '#ba0c2f', '#ffffff'], CZ: ['Tschechien', 'CZE', '#d7141a', '#11457e'], RS: ['Serbien', 'SRB', '#c6363c', '#0c4076'], SC: ['Dänemark', 'DEN', '#c60c30', '#ffffff'], UA: ['Ukraine', 'UKR', '#ffd700', '#0057b7'], HU: ['Ungarn', 'HUN', '#ce2939', '#477050'], BR: ['Brasilien', 'BRA', '#ffdf00', '#009c3b'], AR: ['Argentinien', 'ARG', '#75aadb', '#ffffff'] };
Object.assign(NAT_INFO, {"SN": ["Senegal", "SEN", "#00853f", "#fdef42"], "CI": ["Elfenbeinküste", "CIV", "#f77f00", "#009e60"], "GH": ["Ghana", "GHA", "#ffffff", "#006b3f"], "NG": ["Nigeria", "NGA", "#008751", "#ffffff"], "ML": ["Mali", "MLI", "#14b53a", "#fcd116"], "CM": ["Kamerun", "CMR", "#007a5e", "#ce1126"], "GN": ["Guinea", "GUI", "#ce1126", "#fcd116"], "MA": ["Marokko", "MAR", "#c1272d", "#006233"], "DZ": ["Algerien", "ALG", "#ffffff", "#006633"], "TN": ["Tunesien", "TUN", "#e70013", "#ffffff"], "EG": ["Ägypten", "EGY", "#ce1126", "#ffffff"], "ZA": ["Südafrika", "RSA", "#ffb612", "#007749"], "MX": ["Mexiko", "MEX", "#006847", "#ffffff"], "US": ["USA", "USA", "#ffffff", "#0a3161"], "CA": ["Kanada", "CAN", "#d80621", "#ffffff"], "CR": ["Costa Rica", "CRC", "#ce1126", "#002b7f"], "PA": ["Panama", "PAN", "#da121a", "#ffffff"], "JM": ["Jamaika", "JAM", "#fed100", "#009b3a"], "UY": ["Uruguay", "URU", "#5cbfeb", "#ffffff"], "CO": ["Kolumbien", "COL", "#fcd116", "#003893"], "EC": ["Ecuador", "ECU", "#ffdd00", "#034ea2"], "PY": ["Paraguay", "PAR", "#d52b1e", "#ffffff"], "CL": ["Chile", "CHI", "#d52b1e", "#ffffff"], "JP": ["Japan", "JPN", "#1d2b8f", "#ffffff"], "KR": ["Südkorea", "KOR", "#cd2e3a", "#ffffff"], "AU": ["Australien", "AUS", "#ffcd00", "#00843d"], "IR": ["Iran", "IRN", "#ffffff", "#da0000"], "SA": ["Saudi-Arabien", "KSA", "#ffffff", "#006c35"], "QA": ["Katar", "QAT", "#8a1538", "#ffffff"], "UZ": ["Usbekistan", "UZB", "#ffffff", "#1eb53a"], "JO": ["Jordanien", "JOR", "#ffffff", "#ce1126"], "NZ": ["Neuseeland", "NZL", "#ffffff", "#111111"], "SK": ["Slowakei", "SVK", "#ffffff", "#0b4ea2"], "SI": ["Slowenien", "SVN", "#ffffff", "#005da4"], "BA": ["Bosnien", "BIH", "#002395", "#fecb00"], "GR": ["Griechenland", "GRE", "#ffffff", "#0d5eaf"], "SCO": ["Schottland", "SCO", "#0065bf", "#ffffff"]});
delete NAT_INFO.SC; // Skandinavier sind jetzt echte Dänen, Schweden und Norweger
const NAT_PLAY = ['DE', 'EN', 'ES', 'FR', 'IT', 'NL', 'PT'];
const NAT_NEED = { DE: 16, EN: 16, ES: 16, FR: 16, IT: 12, NL: 10, PT: 10 };
// Nationen ohne eigene Spieler in der Spielwelt: Stärke als Wert, Kader nur für das Länderspiel gegen dein Team
// Kontinentalverbände (für WM-Kontingente und Auslosung)
const NAT_CONF = { CONMEBOL: ['AR', 'BR', 'UY', 'CO', 'EC', 'PY', 'CL'], CONCACAF: ['MX', 'US', 'CA', 'CR', 'PA', 'JM'], CAF: ['SN', 'CI', 'GH', 'NG', 'ML', 'CM', 'GN', 'MA', 'DZ', 'TN', 'EG', 'ZA'], AFC: ['JP', 'KR', 'AU', 'IR', 'SA', 'QA', 'UZ', 'JO'], OFC: ['NZ'] };
const confOf = n => { for (const c in NAT_CONF) if (NAT_CONF[c].includes(n)) return c; return 'UEFA'; };
// Echte Nationalität aus Namensherkunft, Verein und Nachnamen (statt Sammelcodes)
const NAT_SURN = { Larsen: 'DK', Andersen: 'DK', Pedersen: 'DK', Nielsen: 'DK', Sørensen: 'DK', Eriksen: 'DK', Johansen: 'NO', Olsen: 'NO', Nilsen: 'NO', Haugen: 'NO', Dahl: 'NO', Strand: 'NO', Lie: 'NO', Bakke: 'NO', Karlsson: 'SE', Lindqvist: 'SE', Johansson: 'SE', Andersson: 'SE', Nilsson: 'SE', Persson: 'SE', Svensson: 'SE', Gustafsson: 'SE', Larsson: 'SE', Olsson: 'SE', Hansen: { DK: 2, NO: 2, SE: 1 }, Berg: { SE: 2, NO: 2 }, Holm: { DK: 2, SE: 2 }, Lund: { DK: 2, SE: 1, NO: 1 },
  Horvat: { HR: 2, SI: 1 }, Kovačević: { HR: 2, BA: 1, RS: 1 }, Babić: 'HR', Marić: { HR: 2, BA: 1 }, Jurić: 'HR', Perić: 'HR', Radić: { HR: 1, BA: 1 }, Kolar: { HR: 1, SI: 1 }, Novak: { SI: 1, CZ: 1 }, Petrović: 'RS', Nikolić: 'RS', Jovanović: 'RS', Vuković: { RS: 2, BA: 1 }, Dvořák: 'CZ', Novotný: 'CZ', Svoboda: 'CZ', Hrubý: 'CZ', Kowalski: 'PL', Nowak: 'PL', Wiśniewski: 'PL', Kováč: 'SK', Baláž: 'SK', Hudák: 'SK', Kovalenko: 'UA', Bondarenko: 'UA', Tkachenko: 'UA', Kravchenko: 'UA', Melnyk: 'UA', Nagy: 'HU', Tóth: 'HU', Szabó: 'HU', Kiss: 'HU', Varga: 'HU',
  Diop: 'SN', Ndiaye: 'SN', Cissé: 'SN', Diallo: { GN: 2, SN: 1 }, Camara: 'GN', Traoré: 'ML', Sissoko: 'ML', Keita: 'ML', Diakité: 'ML', Doumbia: 'ML', Sangaré: 'ML', Koné: 'CI', Touré: 'CI', Fofana: 'CI', Bamba: 'CI', Kouassi: 'CI', Yao: 'CI', Mensah: 'GH', Boateng: 'GH', Asante: 'GH', Owusu: 'GH', Okafor: 'NG', Adeyemi: 'NG', Mbeki: 'ZA', Mbarga: 'CM', Ngono: 'CM', Atangana: 'CM', Essomba: 'CM' };
const NAT_HOME = { BE: ['FR', 'NL'], AT: ['DE', 'SL'], CH: ['DE', 'FR'], NO: ['SC'], DK: ['SC'], SE: ['SC'], CZ: ['SL'], SK: ['SL'], HR: ['SL'], RS: ['SL'], PL: ['SL'], UA: ['SL'], HU: ['SL'], GR: ['SL'], SC: ['EN'] };
function realNat(pool, land, ln) {
  const home = NAT_HOME[land]; if (home && home.includes(pool) && rnd() < (pool === 'SC' || pool === 'SL' ? 0.8 : 0.72)) return land === 'SC' ? 'SCO' : land;
  if (pool === 'SC' || pool === 'SL' || pool === 'AF') { const k = NAT_SURN[String(ln || '').replace(/ /g, '_')] || NAT_SURN[ln]; if (k) return typeof k === 'string' ? k : wpick(k);
    return wpick(pool === 'SC' ? { DK: 4, SE: 4, NO: 3 } : pool === 'SL' ? { HR: 4, RS: 3, CZ: 2, PL: 2, SK: 1, SI: 1, BA: 1 } : { SN: 3, CI: 3, ML: 2, GH: 2, NG: 2, CM: 1, GN: 1 }); }
  if (pool === 'MA' && rnd() < 0.3) return rnd() < 0.5 ? 'DZ' : 'TN';
  return pool;
}
// Einmalige Umstellung bestehender Spielstände: Sammelcodes auflösen, kleine Nationen bekommen ihre eigenen Spieler
function natMigrate() {
  if (G.natV2) return; G.natV2 = 1;
  for (const id in G.players) { const p = G.players[id]; const c = p.club && G.clubs[p.club]; const r = realNat(p.nat, c ? c.land : null, p.ln); if (r) p.nat = r; }
  if (G.nt) { G.nt = JSON.parse(JSON.stringify(G.nt).replace(/"SC"/g, '"DK"')); G.nt.rc = null; }
}
// Wie viele Spieler mit Verein hat eine Nation? (täglich zwischengespeichert)
function natCounts() { const N = ntState(); if (N.rc && N.rc.d === G.day) return N.rc.c; const c = {}; for (const id in G.players) { const p = G.players[id]; if (p.club && !p.tmpN) c[p.nat] = (c[p.nat] || 0) + 1; } N.rc = { d: G.day, c }; return c; }
const isVirt = n => !!NAT_VIRT[n] && (natCounts()[n] || 0) < 16;
const NAT_VIRT = { BE: [84, 'FR'], HR: [83, 'SL'], CH: [81, 'DE'], AT: [81, 'DE'], NO: [80, 'SC'], PL: [79, 'SL'], RS: [79, 'SL'], UA: [78, 'SL'], SE: [78, 'SC'], CZ: [77, 'SL'], HU: [76, 'SL'], DK: [80, 'SC'], SK: [75, 'SL'], SI: [74, 'SL'], BA: [74, 'SL'], GR: [75, 'SL'], SCO: [76, 'EN'], TR: [79, 'TR'],
  BR: [86, 'BR'], AR: [87, 'AR'], UY: [81, 'AR'], CO: [80, 'ES'], EC: [77, 'ES'], PY: [75, 'AR'], CL: [75, 'ES'], MX: [78, 'ES'], US: [78, 'US'], CA: [76, 'EN'], CR: [71, 'ES'], PA: [70, 'ES'], JM: [69, 'EN'],
  SN: [80, 'AF'], CI: [78, 'AF'], NG: [78, 'AF'], CM: [76, 'AF'], GH: [75, 'AF'], ML: [76, 'AF'], GN: [72, 'AF'], MA: [82, 'MA'], DZ: [76, 'MA'], TN: [73, 'MA'], EG: [75, 'MA'], ZA: [70, 'AF'],
  JP: [80, 'JP'], KR: [78, 'JP'], AU: [75, 'EN'], IR: [75, 'MA'], SA: [72, 'MA'], QA: [70, 'MA'], UZ: [71, 'SL'], JO: [69, 'MA'], NZ: [65, 'EN'] };
const natN = n => (NAT_INFO[n] || [NAT_KLEIN[n] || (FERN_N[n] || [0, 0, n])[2]])[0];
const ntId = n => 'N_' + n;
const isNt = id => typeof id === 'string' && id.startsWith('N_');

function ntState() { if (G.nt && !G.nt.vs) G.nt.vs = {}; if (G.nt && !G.nt.tmp) G.nt.tmp = {}; if (!G.nt) G.nt = { vs: {}, tmp: {}, coach: null, offer: null, nlA: null, nlG: null, nlT: {}, ff: null, q: null, qual: null, tour: null, sq: {}, rounds: [], res: [], tac: {} }; return G.nt; }
// Kader einer Nation (beim eigenen Nationalteam die Nominierung)
function natSquad(n) {
  const N = ntState();
  if (isVirt(n)) return ((N.tmp || {})[n] || []).map(id => G.players[id]).filter(Boolean);
  if (N.coach && N.coach.nat === n && N.sq[n] && N.sq[n].length >= 14) { const s = N.sq[n].map(id => G.players[id]).filter(p => p && p.injD <= 0); if (s.length >= 14) return s; }
  const ps = []; for (const id in G.players) { const p = G.players[id]; if (p.nat === n && p.club && p.injD <= 0) ps.push(p); }
  return ps.sort((a, b) => ovr(b) - ovr(a)).slice(0, 23);
}
function natStr(n) { if (isVirt(n)) { const N = ntState(); if (N.vs[n] == null) N.vs[n] = NAT_VIRT[n][0]; return N.vs[n]; } const s = natSquad(n); return s.length ? s.slice(0, 11).reduce((a, p) => a + ovr(p), 0) / Math.min(11, s.length) : 40; }
function natList() { const c = natCounts(); return Object.keys(NAT_INFO).filter(n => NAT_VIRT[n] || (c[n] || 0) >= 14); }

// ---------- Kalender pro Saison ----------
function natSeason() {
  const N = ntState(); const y = G.season; const br = intlBreaks(y);
  const days = br.flatMap(s => [s, s + 3]); // Samstag und Dienstag
  const N0 = ntState(); for (const n in NAT_VIRT) { const b = NAT_VIRT[n][0]; N0.vs[n] = Math.round(clamp((N0.vs[n] == null ? b : N0.vs[n]) + (b - (N0.vs[n] == null ? b : N0.vs[n])) * 0.3 + gauss(0, 1.2), b - 5, b + 4) * 10) / 10; }
  const nats = natList(); const eu = nats.filter(n => confOf(n) === 'UEFA');
  const S = {}; for (const n of nats) S[n] = natStr(n);
  const bySt = a => a.slice().sort((x, y2) => S[y2] - S[x]);
  N.rounds = [];
  const tYear = y + 1;
  if (tYear % 2 === 0) {
    // Turniersaison: Nations League (Herbst), Freundschaftsspiele (März), Turnier (Juni)
    if (!N.nlA) N.nlA = bySt(eu).slice(0, 12);
    const A = bySt(N.nlA.filter(n => eu.includes(n)));
    N.nlG = natSnake(A, Math.max(1, Math.floor(A.length / 3))); N.nlT = {}; N.nlDone = false; N.ffW = null; for (const g of N.nlG) for (const n of g) N.nlT[n] = [0, 0, 0, 0];
    const RR = N.nlG.map(natRR);
    for (let k = 0; k < 4; k++) N.rounds.push({ d: days[k], ph: 'nl', n: `Nations League, ${k + 1}. Spieltag`, m: RR.flatMap(r => (r[k] || []).map(([a, b]) => [a, b, null, null])) });
    const rest = nats.slice().sort(() => rnd() - 0.5); const fr = []; while (rest.length >= 2) fr.push([rest.pop(), rest.pop(), null, null]);
    N.rounds.push({ d: days[4], ph: 'fr', n: 'Freundschaftsspiel', m: fr.slice(0, 11) });
    const rest2 = nats.slice().sort(() => rnd() - 0.5); const fr2 = []; while (rest2.length >= 2) fr2.push([rest2.pop(), rest2.pop(), null, null]);
    N.rounds.push({ d: days[5], ph: 'fr', n: 'Freundschaftsspiel', m: fr2.slice(0, 11) });
    // Turnier vorbereiten
    const kind = tYear % 4 === 0 ? 'Europameisterschaft' : 'Weltmeisterschaft';
    let field, TG, td;
    if (kind === 'Weltmeisterschaft') { // WM mit 48 Teams: 16 aus Europa, dazu die Kontingente der anderen Kontinente, 12 Vierergruppen
      const ue = ((N.qual && N.qual.y === tYear ? N.qual.t : null) || bySt(eu)).filter(n => nats.includes(n)).slice(0, 16); for (const n of bySt(eu)) { if (ue.length >= 16) break; if (!ue.includes(n)) ue.push(n); }
      const Q = { CONMEBOL: 6, CONCACAF: 6, CAF: 9, AFC: 8, OFC: 1 }; field = ue.slice(); for (const c in Q) field = field.concat(bySt(nats.filter(n => confOf(n) === c)).slice(0, Q[c]));
      for (const n of bySt(nats.filter(n => confOf(n) !== 'UEFA'))) { if (field.length >= 48) break; if (!field.includes(n)) field.push(n); } // zwei Plätze aus den interkontinentalen Play-offs
      for (const n of bySt(nats)) { if (field.length >= 48) break; if (!field.includes(n)) field.push(n); }
      TG = natDraw48(bySt(field)); td = [dayOf(tYear, 6, 4), dayOf(tYear, 6, 8), dayOf(tYear, 6, 12)]; N.tKo = [dayOf(tYear, 6, 16), dayOf(tYear, 6, 19), dayOf(tYear, 6, 22), dayOf(tYear, 6, 25), dayOf(tYear, 6, 28)];
    } else {
      field = (N.qual && N.qual.y === tYear ? N.qual.t : null) || bySt(eu).slice(0, 14);
      field = bySt(field).slice(0, 16); while (field.length < 16) { const add = bySt(eu).find(n => !field.includes(n)); if (!add) break; field.push(add); }
      TG = natSnake(bySt(field), 4); td = [dayOf(tYear, 6, 6), dayOf(tYear, 6, 10), dayOf(tYear, 6, 14)]; N.tKo = [dayOf(tYear, 6, 19), dayOf(tYear, 6, 23), dayOf(tYear, 6, 28)];
    }
    N.tour = { kind, y: tYear, g: TG, T: {}, ko: [], win: null, big: field.length > 16 ? 1 : 0 }; for (const g of TG) for (const n of g) N.tour.T[n] = [0, 0, 0, 0];
    const TR = TG.map(natRR);
    td.forEach((d, k) => N.rounds.push({ d, ph: 't', n: `${kind}, Gruppenphase ${k + 1}. Spieltag`, m: TR.flatMap(r => (r[k] || []).map(([a, b]) => [a, b, null, null])) }));
    if (N.coach && field.includes(N.coach.nat)) { const r = bySt(field).indexOf(N.coach.nat); N.goal = N.tour.big ? (r <= 2 ? 'Halbfinale' : r <= 7 ? 'Viertelfinale' : r <= 15 ? 'Achtelfinale' : 'Gruppenphase überstehen') : r <= 1 ? 'Halbfinale' : r <= 5 ? 'Viertelfinale' : 'Gruppenphase überstehen'; news('wichtig', `${natN(N.coach.nat)} ist bei der ${kind} ${tYear} dabei. Das Ziel des Verbands: ${N.goal}.`); }
  } else {
    // Qualifikationssaison: 6 Spieltage, dazu Final Four der Nations League im Juni
    const kind = (tYear + 1) % 4 === 0 ? 'EM' : 'WM'; const pool = bySt(eu).slice(0, kind === 'WM' ? 28 : 20);
    const ng = Math.max(1, Math.ceil(pool.length / 4)); const QG = natSnake(pool, ng);
    N.q = { y: tYear + 1, kind, g: QG, T: {} }; for (const g of QG) for (const n of g) N.q.T[n] = [0, 0, 0, 0];
    const RR = QG.map(natRR);
    for (let k = 0; k < 6; k++) N.rounds.push({ d: days[k], ph: 'q', n: `${kind}-Qualifikation, ${k + 1}. Spieltag`, m: RR.flatMap(r => (r[k] || []).map(([a, b]) => [a, b, null, null])) });
    if (N.ff && N.ff.length === 4) { N.rounds.push({ d: dayOf(tYear, 6, 6), ph: 'ff', n: 'Nations League, Halbfinale', m: [[N.ff[0], N.ff[3], null, null], [N.ff[1], N.ff[2], null, null]] }); N.ffF = dayOf(tYear, 6, 10); }
  }
}
// Gruppen in Schlangenlinie nach Stärke, Spielpläne (Doppelrunde, mit Freilos bei ungerader Zahl)
function natSnake(list, ng) { const g = Array.from({ length: ng }, () => []); list.forEach((n, i) => { const r = Math.floor(i / ng), j = i % ng; g[r % 2 ? ng - 1 - j : j].push(n); }); return g.filter(x => x.length >= 2); }
function natRR(g) {
  const t = g.slice(); if (t.length % 2) t.push(null); const n = t.length; const out = [];
  for (let r = 0; r < n - 1; r++) { const md = []; for (let i = 0; i < n / 2; i++) { const a = t[i], b = t[n - 1 - i]; if (a && b) md.push(r % 2 ? [b, a] : [a, b]); } out.push(md); t.splice(1, 0, t.pop()); }
  return out.concat(out.map(md => md.map(([a, b]) => [b, a])));
}
// ---------- Ergebnisse ----------
function natPlayQuick(a, b) {
  const sa = natSquad(a), sb = natSquad(b); const S = {}; S[a] = { sq: sa, str: natStr(a) }; S[b] = { sq: sb, str: natStr(b) };
  return natMatch(a, b, S);
}
function natApply(R, mm, ga, gb, scorersA, scorersB) {
  mm[2] = ga; mm[3] = gb; const [a, b] = mm; const N = ntState();
  const tab = R.ph === 'nl' ? N.nlT : R.ph === 'q' ? N.q && N.q.T : R.ph === 't' && N.tour ? N.tour.T : null;
  if (tab && tab[a] && tab[b]) { const A = tab[a], B = tab[b]; A[1] += ga; A[2] += gb; B[1] += gb; B[2] += ga; A[3]++; B[3]++; if (ga > gb) A[0] += 3; else if (gb > ga) B[0] += 3; else { A[0]++; B[0]++; } }
  if ((R.ph === 'ko' || R.ph === 'ff' || R.ph === 'fff') && ga === gb) { mm[4] = rnd() < 0.5 + (natStr(a) - natStr(b)) * 0.01 ? a : b; mm[5] = 'i.E.'; }
  const my = myClub(); const coach = N.coach && N.coach.nat;
  if (coach === a || coach === b) { N.res.unshift({ d: R.d, a, b, ga, gb, n: R.n, x: mm[5] || '', k: mm[6] != null ? `${ntId(a)}|${ntId(b)}|${R.d}` : null }); if (N.res.length > 20) N.res.length = 20; }
  if ((coach === a || coach === b) && typeof mdArticle === 'function') natReport(R, mm, coach);
  for (const n of [a, b]) for (const p of natSquad(n)) { p.caps = (p.caps || 0) + 1; p.fit = clamp(p.fit - 5, 30, 100); if (!p.capFirst) { p.capFirst = G.season; p.hap = clamp(happyOf(p) + 4, 1, 99); } if (rnd() < 0.012) { p.injD = ri(4, 18); p.injT = pick(['Oberschenkelzerrung', 'Bänderdehnung', 'Prellung']); if (my && p.club === my.id) news('verletzung', `${p.fn} ${p.ln} hat sich bei der Nationalmannschaft verletzt (${p.injT}).`); } }
}
const koWin = mm => mm[4] || (mm[2] > mm[3] ? mm[0] : mm[1]);
function natTable(T, g) { return g.map(n => ({ n, p: T[n][0], gd: T[n][1] - T[n][2], gf: T[n][1], sp: T[n][3] })).sort((x, y) => y.p - x.p || y.gd - x.gd || y.gf - x.gf); }
function natPhaseEnd() {
  const N = ntState(); const left = ph => N.rounds.some(r => r.ph === ph && r.m.some(m => m[2] == null));
  // Nations League Gruppen fertig: Final Four und Auf-/Abstieg
  if (N.nlG && !left('nl') && !N.nlDone && N.rounds.some(r => r.ph === 'nl')) { N.nlDone = true; N.ff = N.nlG.map(g => natTable(N.nlT, g)[0].n).filter(Boolean); news('liga', `Nations League: ${N.ff.map(natN).join(', ')} spielen im Juni das Final Four.`); }
  // Quali fertig
  if (N.q && !left('q') && !N.q.done && N.rounds.some(r => r.ph === 'q')) {
    N.q.done = true; const W = [], R2 = [], T3 = [];
    for (const g of N.q.g) { const t = natTable(N.q.T, g); W.push(t[0].n); R2.push(t[1].n); if (t[2]) T3.push(t[2]); }
    const thirds = T3.sort((x, y) => y.p - x.p || y.gd - x.gd).map(x => x.n);
    const t = W.concat(R2, thirds.slice(0, N.q.kind === 'EM' ? 6 : Math.max(0, 16 - W.length - R2.length))); N.qual = { y: N.q.y, t };
    news('liga', `${N.q.kind}-Qualifikation beendet: ${t.length} Teams fahren zum Turnier.${t.includes('DE') ? ' Deutschland ist dabei!' : ' Deutschland verpasst das Turnier!'}`);
    const c = N.coach && N.coach.nat; if (c) { if (t.includes(c)) news('wichtig', `Geschafft: ${natN(c)} hat sich für die ${N.q.kind} ${N.q.y} qualifiziert!`); else natFire(`Die Qualifikation für die ${N.q.kind} wurde verpasst.`); }
  }
  // Final Four
  const ffr = N.rounds.find(r => r.ph === 'ff'); if (ffr && !ffr.m.some(m => m[2] == null) && N.ffF && !N.rounds.some(r => r.ph === 'fff')) { N.rounds.push({ d: N.ffF, ph: 'fff', n: 'Nations League, Finale', m: [[koWin(ffr.m[0]), koWin(ffr.m[1]), null, null]] }); }
  const fff = N.rounds.find(r => r.ph === 'fff'); if (fff && fff.m[0][2] != null && !N.ffW) { N.ffW = koWin(fff.m[0]); news('liga', `${natN(N.ffW)} gewinnt die Nations League!`); if (N.coach && N.coach.nat === N.ffW && typeof chronMoment === 'function') { chronMoment(`Nations-League-Sieg mit ${natN(N.ffW)}!`); chron().ti.unshift({ s: G.season, k: 'Nations League', n: natN(N.ffW) }); } N.ff = null; }
  // Turnier
  const T = N.tour; if (T && !T.win && !left('t') && N.rounds.some(r => r.ph === 't')) {
    if (!T.ko.length) { const q = T.g.map(g => natTable(T.T, g)); let pairs;
      if (T.big) { const srt = a => a.sort((x, y) => y.p - x.p || y.gd - x.gd || y.gf - x.gf); const seeds = srt(q.map(t => t[0])).concat(srt(q.map(t => t[1])), srt(q.map(t => t[2]).filter(Boolean)).slice(0, 8)).map(x => x.n);
        const br = natBracket(32); pairs = []; for (let i = 0; i < 32; i += 2) pairs.push([seeds[br[i] - 1], seeds[br[i + 1] - 1]]); pairs = pairs.filter(([a, b]) => a && b); }
      else pairs = [[q[0][0].n, q[1][1].n], [q[1][0].n, q[0][1].n], [q[2][0].n, q[3][1].n], [q[3][0].n, q[2][1].n]];
      T.ko.push(1); N.rounds.push({ d: N.tKo[0], ph: 'ko', n: `${T.kind}, ${KO_N[pairs.length]}`, m: pairs.map(([a, b]) => [a, b, null, null]) }); natStage('Gruppenphase', pairs.flat()); return; }
    const last = N.rounds.filter(r => r.ph === 'ko').pop(); if (last.m.some(m => m[2] == null)) return;
    const w = last.m.map(koWin);
    if (w.length === 1) { T.win = w[0]; const fin = last.m[0]; const lo = fin[0] === w[0] ? fin[1] : fin[0]; news('wichtig', `${natN(T.win)} ist ${T.kind === 'Weltmeisterschaft' ? 'Weltmeister' : 'Europameister'} ${T.y}!`); natTourEnd(T, w[0], lo, 'Finale'); return; }
    const stageName = KO_N[w.length]; natStage(stageName, w, last.m.flatMap(m => [m[0], m[1]]));
    const pairs = []; for (let i = 0; i < w.length; i += 2) pairs.push([w[i], w[i + 1], null, null]);
    N.rounds.push({ d: N.tKo[T.ko.length] || (last.d + 3), ph: 'ko', n: `${T.kind}, ${KO_N[pairs.length]}`, m: pairs }); T.ko.push(1);
  }
}
const STAGE_RANK = { 'Gruppenphase': 0, 'Gruppenphase überstehen': 1, 'Sechzehntelfinale': 1, 'Achtelfinale': 2, 'Viertelfinale': 3, 'Halbfinale': 4, 'Finale': 5, 'Titel': 6 };
const KO_N = { 16: 'Sechzehntelfinale', 8: 'Achtelfinale', 4: 'Viertelfinale', 2: 'Halbfinale', 1: 'Finale' };
// Auslosung WM: vier Töpfe nach Stärke, pro Gruppe höchstens ein Team je Kontinent (Europa: höchstens zwei)
function natDraw48(list) {
  const pots = [0, 1, 2, 3].map(i => list.slice(i * 12, i * 12 + 12));
  for (let tries = 0; tries < 60; tries++) { const g = pots[0].map(n => [n]); let ok = true;
    for (let p = 1; p < 4 && ok; p++) { const pot = pots[p].slice().sort(() => rnd() - 0.5); const free = g.map((_, i) => i);
      for (const n of pot) { const c = confOf(n); const fit = free.filter(i => g[i].filter(x => confOf(x) === c).length < (c === 'UEFA' ? 2 : 1)); const pickI = fit.length ? fit[ri(0, fit.length - 1)] : (tries > 50 ? free[0] : -1); if (pickI < 0) { ok = false; break; } g[pickI].push(n); free.splice(free.indexOf(pickI), 1); } }
    if (ok) return g; }
  return natSnake(list, 12);
}
// Setzliste für den K.-o.-Baum (1 gegen 32, die Besten treffen sich erst spät)
function natBracket(n) { let o = [1, 2]; while (o.length < n) { const m = o.length * 2 + 1; o = o.flatMap(x => [x, m - x]); } return o; }
function natStage(stage, alive, part) {
  const N = ntState(); const c = N.coach && N.coach.nat; if (!c || !N.tour || !N.tour.g.flat().includes(c)) return; if (part && !part.includes(c)) return;
  if (alive.includes(c)) { news('spiel', `${natN(c)} übersteht die ${stage}!`); return; }
  natTourEnd(N.tour, null, c, stage);
}
function natTourEnd(T, win, lost, stage) {
  const N = ntState(); const c = N.coach && N.coach.nat; if (!c) return;
  if (win === c) { news('wichtig', `🏆 Du hast mit ${natN(c)} die ${T.kind} gewonnen!`); if (typeof chronMoment === 'function') { chronMoment(`${T.kind} ${T.y} mit ${natN(c)} gewonnen! 🏆`); chron().ti.unshift({ s: G.season, k: T.kind, n: natN(c) }); } if (typeof mdArticle === 'function') mdArticle('Abseits-Blatt', 'boul', `${T.kind === 'Weltmeisterschaft' ? 'WELTMEISTER' : 'EUROPAMEISTER'}!`, `${natN(c)} holt den Titel`, [`Was für ein Sommer! ${G.manager.name} führt ${natN(c)} zum Titel.`, 'Die Spieler feiern ihren Trainer – das ganze Land steht Kopf.']); return; }
  if (lost === c) {
    const reached = stage === 'Finale' ? 'Finale' : stage; const ok = (STAGE_RANK[reached] || 0) >= (STAGE_RANK[N.goal] || 0) - 0;
    news('wichtig', `${natN(c)} scheidet ${stage === 'Gruppenphase' ? 'in der Gruppenphase' : 'im ' + stage} aus.${ok ? ' Das Ziel des Verbands ist erreicht.' : ` Ziel verfehlt (${N.goal}).`}`);
    if (!ok && (STAGE_RANK[N.goal] || 0) - (STAGE_RANK[reached] || 0) >= 1) natFire(`Das Turnierziel (${N.goal}) wurde verfehlt.`);
  }
}
function natFire(why) {
  const N = ntState(); if (!N.coach) return;
  if (G.settings.noFire) { news('wichtig', `${why} Der Verband hält an dir fest (Rauswurf abgeschaltet).`); return; }
  news('wichtig', `${why} Der Verband trennt sich von dir als Nationaltrainer von ${natN(N.coach.nat)}.`);
  if (typeof mdArticle === 'function') mdArticle('Tribünen-Kurier', 'lokal', `Aus für ${G.manager.name}`, `Der Verband zieht die Reißleine`, [why, 'Die Suche nach einem Nachfolger beginnt.']);
  N.coach = null;
}
// ---------- Täglicher Ablauf ----------
function natDay() {
  if (!G.natV2 && typeof natMigrate === 'function') natMigrate();
  const N = ntState(); if (!N.rounds) return;
  const coach = N.coach && N.coach.nat;
  // eigenes Nationalteam: Spiel für morgen in den Spieltag einhängen (live spielbar)
  for (const R of N.rounds) {
    if (R.d !== G.day + 1 && R.d !== G.day) continue;
    for (const mm of R.m) {
      if (mm[2] != null || !coach || (mm[0] !== coach && mm[1] !== coach)) continue;
      if (mm[6] != null) continue;
      natClub(mm[0]); natClub(mm[1]);
      if (!G.cups) G.cups = {}; if (!G.cups.NAT) G.cups.NAT = { id: 'NAT', rounds: [], teams: [] };
      const CR = { d: R.d, n: R.n, test: 1, m: [[ntId(mm[0]), ntId(mm[1]), null, null, 0, R.ph === 'fr' ? 1245 : 1245, null, R.ph === 't' || R.ph === 'ko' || R.ph === 'ff' || R.ph === 'fff' ? 1 : 0]] };
      if (R.ph === 'ko' || R.ph === 'ff' || R.ph === 'fff') CR.ko = 1; G.cups.NAT.rounds.push(CR); mm[6] = G.cups.NAT.rounds.length - 1;
      news('spiel', `Morgen: ${R.n} – ${natN(mm[0])} gegen ${natN(mm[1])}. Kader und Taktik findest du im Menü unter Nationalmannschaft.`);
    }
  }
  // Spiele von heute auswerten (eigene aus der Simulation, die übrigen schnell berechnet)
  let any = false;
  for (const R of N.rounds) {
    if (R.d > G.day) continue; // Spiele des Tages sind schon gelaufen
    let had = false;
    for (const mm of R.m) {
      if (mm[2] != null) continue; any = true; had = true;
      if (mm[6] != null && G.cups && G.cups.NAT) { const cm = G.cups.NAT.rounds[mm[6]]; const x = cm && cm.m[0]; if (x && x[2] != null) { natApply(R, mm, x[2], x[3], [], []); if (x[6] && x[6].w && x[6].x) { mm[4] = x[6].w === ntId(mm[0]) ? mm[0] : mm[1]; mm[5] = x[6].x; } continue; } }
      const r = natPlayQuick(mm[0], mm[1]); natApply(R, mm, r.ga, r.gb, r.sa, r.sb);
    }
    if (had) natNews(R);
  }
  if (any) natPhaseEnd();
  // Nationalteams nach dem Fenster wieder auflösen
  if (G.clubs && !N.rounds.some(R => Math.abs(R.d - G.day) <= 1 && R.m.some(mm => mm[6] != null && mm[2] == null))) natCleanup();
  // Jobangebote (etwa monatlich)
  if (ymd(G.day)[2] === 20) natOffers();
  if (N.offer && G.day > N.offer.exp) N.offer = null;
}
function natNews(R) {
  const my = myClub(); const N = ntState();
  const de = R.m.filter(m => m[0] === 'DE' || m[1] === 'DE' || (N.coach && (m[0] === N.coach.nat || m[1] === N.coach.nat)));
  if (de.length) news('liga', `${R.n}: ${de.map(m => `${natN(m[0])} – ${natN(m[1])} ${m[2]}:${m[3]}${m[5] ? ' ' + m[5] : ''}`).join(' · ')}`);
  if (my) { const mine = []; for (const m of R.m) for (const n of [m[0], m[1]]) for (const p of natSquad(n)) if (p.club === my.id) mine.push(p); const u = [...new Set(mine)]; if (u.length && R.ph !== 't') news('spiel', `Länderspiele: ${u.length} deiner Spieler waren im Einsatz – ${u.slice(0, 6).map(p => `${p.ln} (${natN(p.nat)})`).join(', ')}${u.length > 6 ? ' …' : ''}.`); }
}
function natClub(n) {
  if (!G.clubs[ntId(n)]) {
    const I = NAT_INFO[n] || [n, n, '#ffffff', '#000000'];
    G.clubs[ntId(n)] = { id: ntId(n), name: I[0], short: I[1], c1: I[2], c2: I[3], str: Math.round(natStr(n)), land: n, league: null, tier: 0, nt: true, players: [], cap: 60, fan: 70, money: 0, rep: 80 };
  }
  const c = G.clubs[ntId(n)];
  if (isVirt(n) && !natSquad(n).length) natTmpSquad(n, c);
  c.players = natSquad(n).map(p => p.id); c.str = Math.round(natStr(n));
  natNumbers(n, c);
  if (!c.coach) c.coach = newCoach({ land: ['DE','EN','ES','IT','FR'].includes(n) ? n : 'DE', tier: 1, str: c.str });
  const N = ntState(); c.tc = null; ensureTactic(c);
  if (N.coach && N.coach.nat === n && N.tac[n]) { const t = N.tac[n]; if (t.ins && INS_PRESETS[t.ins]) c.tc.ins = Object.assign(insFull(c.tc.ins), INS_PRESETS[t.ins].v); if (t.kap && c.players.includes(t.kap)) { c.tc.std = c.tc.std || {}; c.tc.std.kap = t.kap; } }
  return c;
}
function natTmpSquad(n, c) {
  const N = ntState(); const st = natStr(n); const src = NAMES[NAT_VIRT[n][1]] || NAMES.DE; const ids = [];
  const pos = ['TW', 'TW', 'IV', 'IV', 'LV', 'RV', 'ZDM', 'ZM', 'ZM', 'ZOM', 'LA', 'RA', 'ST', 'IV', 'IV', 'LV', 'RV', 'ZDM', 'ZM', 'ZOM', 'LA', 'RA', 'ST'];
  pos.forEach((ps, i) => { const p = newPlayer(c, ps, Math.round(st + (i < 2 ? (i ? -6 : 1) : i < 13 ? 0 : -4) + gauss(0, 2)), ri(21, 32)); p.nat = n; p.fn = pick(src.f); p.ln = pick(src.l).replace(/_/g, ' '); p.wage = 0; p.tmpN = 1; ids.push(p.id); });
  N.tmp[n] = ids;
}
// Rückennummern der Nationalmannschaft: Stammnummern bleiben über die Jahre, Neue bekommen freie Nummern
function natNumbers(n, c) {
  const N = ntState(); if (!N.nos) N.nos = {}; const keep = N.nos[n] || {}; const out = {}; const used = new Set();
  const ps = c.players.map(id => G.players[id]).filter(Boolean).sort((a, b) => ovr(b) - ovr(a));
  for (const p of ps) if (keep[p.id] && !used.has(keep[p.id])) { out[p.id] = keep[p.id]; used.add(keep[p.id]); }
  const pref = { TW: [1, 12, 23], IV: [4, 5, 3, 15, 16], LV: [3, 2, 18], RV: [2, 3, 22], ZDM: [6, 8, 5, 14], ZM: [8, 6, 10, 14, 16], ZOM: [10, 7, 8, 20], LA: [11, 7, 17, 19], RA: [7, 11, 17, 19], ST: [9, 11, 19, 20] };
  for (const p of ps) { if (out[p.id]) continue; let no = (pref[p.pos] || []).find(x => !used.has(x)); for (let k = 13; !no && k < 30; k++) if (!used.has(k)) no = k; out[p.id] = no; used.add(no); }
  c.nos = out; if (!isVirt(n)) N.nos[n] = out;
}
function natCleanup() {
  for (const id of Object.keys(G.clubs)) if (G.clubs[id].nt) delete G.clubs[id];
  if (G.cups && G.cups.NAT && G.cups.NAT.rounds.length && !G.cups.NAT.rounds.some(r => r.m.some(m => m[2] == null))) { G.cups.NAT.rounds = []; for (const R of (G.nt.rounds || [])) for (const mm of R.m) if (mm[6] != null) { mm[7] = `${ntId(mm[0])}|${ntId(mm[1])}|${R.d}`; mm[6] = null; } }
  const N = G.nt; if (N && N.tmp) { for (const n in N.tmp) for (const id of N.tmp[n]) delete G.players[id]; N.tmp = {}; }
}
// ---------- Nationaltrainer werden ----------
function natScore() { const C = G.chron || { ti: [] }; const my = myClub(); return (C.ti.length + (C.tiOld || 0)) * 3 + (G.manager.years || 0) + (my ? repOf(my) / 10 : 4); }
function natOffers() {
  const N = ntState(); if (N.coach || N.offer) return;
  const sc = natScore(); const cand = natList().filter(n => !isVirt(n) && n !== 'SC' && sc >= (NAT_NEED[n] || (natStr(n) >= 78 ? 9 : natStr(n) >= 72 ? 6 : 4))); // auch kleinere Nationen wie Belgien, Österreich, Norwegen
  if (!cand.length || rnd() > 0.12) return;
  const n = pick(cand); N.offer = { nat: n, exp: G.day + 14 };
  news('angebot', `Jobangebot: Der Verband von ${natN(n)} möchte dich als Nationaltrainer. Das Angebot gilt 14 Tage (Menü → Nationalmannschaft).`);
}
function natAccept(excl) {
  const N = ntState(); const o = N.offer; if (!o) return; N.offer = null;
  N.coach = { nat: o.nat, since: G.season, excl: !!excl };
  if (!N.rounds.length || N.sy !== G.season) { N.sy = G.season; natSeason(); } N.sq[o.nat] = natSquad(o.nat).map(p => p.id); N.tac[o.nat] = N.tac[o.nat] || { ins: 'ballbesitz' };
  if (excl && myClub()) { const old = myClub(); news('karriere', `Du verlässt ${old.name}, um dich ganz auf die Nationalmannschaft zu konzentrieren.`); G.jobs[0].club = null; }
  news('karriere', `Du bist neuer Nationaltrainer von ${natN(o.nat)}!`);
  if (typeof chronMoment === 'function') chronMoment(`Ernennung zum Nationaltrainer von ${natN(o.nat)}.`);
  if (typeof mdArticle === 'function') mdArticle('Tribünen-Kurier', 'lokal', `${G.manager.name} wird Nationaltrainer`, natN(o.nat), [`Der Verband von ${natN(o.nat)} hat sich entschieden: ${G.manager.name} übernimmt die Nationalmannschaft${excl ? ' und gibt dafür seinen Vereinsjob auf' : ' – parallel zu seinem Vereinsjob'}.`]);
}
function natQuit() { const N = ntState(); if (!N.coach) return; news('karriere', `Du trittst als Nationaltrainer von ${natN(N.coach.nat)} zurück.`); N.coach = null; natCleanup(); }
function natNominate(ids) {
  const N = ntState(); const c = N.coach && N.coach.nat; if (!c) return;
  const prev = new Set(N.sq[c] || []); N.sq[c] = ids.slice(0, 23);
  const all = []; for (const id in G.players) { const p = G.players[id]; if (p.nat === c && p.club) all.push(p); }
  const stars = all.sort((a, b) => ovr(b) - ovr(a)).slice(0, 12);
  const snub = stars.filter(p => !ids.includes(p.id) && prev.has(p.id));
  for (const p of snub) p.hap = clamp(happyOf(p) - 6, 1, 99);
  if (snub.length && typeof mdArticle === 'function') mdArticle('Abseits-Blatt', 'boul', `Nicht nominiert: ${snub[0].ln} ist sauer!`, `Kader-Ärger bei ${natN(c)}`, [`${G.manager.name} verzichtet auf ${snub.map(p => p.fn + ' ' + p.ln).join(', ')}. Die Diskussion ist eröffnet.`]);
}
// Zeitungsbericht zum Länderspiel deines Teams
function natReport(R, mm, c) {
  const [a, b, ga, gb] = mm; const my = c === a ? ga : gb, op = c === a ? gb : ga; const opp = natN(c === a ? b : a);
  const x = G.mr && G.mr[`${ntId(a)}|${ntId(b)}|${R.d}`]; const side = c === a ? 0 : 1;
  const nm = id => (x && x.pn && x.pn[id]) || (G.players[id] ? G.players[id].ln : '');
  const goals = x ? x.ev.filter(e => e[0] === 'goal' && e[2] === side).map(e => nm(e[3])).filter(Boolean) : [];
  const res = my > op ? 'w' : my < op ? 'l' : 'd';
  const head = res === 'w' ? pick([`Sieg gegen ${opp}!`, `${natN(c)} überzeugt`, `Pflicht erfüllt gegen ${opp}`]) : res === 'l' ? pick([`Pleite gegen ${opp}`, `Ernüchterung für ${natN(c)}`, `${opp} zu stark`]) : pick([`Remis gegen ${opp}`, `Nur ein Punkt`, `Unentschieden mit Licht und Schatten`]);
  const body = [`${R.n}: ${natN(a)} – ${natN(b)} ${ga}:${gb}${mm[5] ? ' (' + mm[5] + ')' : ''}.`];
  if (goals.length) body.push(`Für ${natN(c)} trafen ${[...new Set(goals)].join(', ')}.`);
  body.push(res === 'w' ? `${G.manager.name} lobt nach dem Spiel die Mentalität seiner Mannschaft.` : res === 'l' ? `${c === 'DE' ? 'Bundestrainer' : 'Nationaltrainer'} ${G.manager.name} muss sich unangenehmen Fragen stellen.` : `${G.manager.name} sah eine Partie mit Höhen und Tiefen.`);
  mdArticle(pick(['Tribünen-Kurier', 'Abseits-Blatt']), res === 'w' ? 'lokal' : 'boul', head, `${natN(c)} · ${R.n}`, body);
}
// Hilfen für Spieltag und Navigation
function isMineNat(m) { const N = G.nt; return !!(N && N.coach && (m[0] === ntId(N.coach.nat) || m[1] === ntId(N.coach.nat))); }
if (typeof CUPS !== 'undefined') CUPS.NAT = { n: 'Länderspiel', short: 'Länderspiel', ic: '🌍', test: true };
