// Kabinenpredigt – Nachwuchs weltweit: Talente anderer Vereine umwerben, eigene verteidigen, Jugendcamps in aller Welt
'use strict';
// Regeln: Ausländische Minderjährige dürfen erst mit 18 wechseln, innerhalb der EU ab 16. Bis dahin gibt es nur eine Vereinbarung.
const JW_EU = 'DE NL BE PT ES IT FR AT DK SE FI IE PL CZ SK HU RO BG GR CY HR SI LT LV EE LU MT NO IS CH'.split(' ');
const jwMin = l => l === 'DE' ? 0 : JW_EU.includes(l) ? 16 : 18;
// Talentdichte eines Landes und Kosten eines Camps im Jahr
const JW_TAL = { BR: 1, AR: 0.95, FR: 0.95, ES: 0.9, EN: 0.85, PT: 0.9, NL: 0.85, IT: 0.8, SN: 0.85, CI: 0.85, GH: 0.8, NG: 0.85, CM: 0.75, MA: 0.7, DZ: 0.65, HR: 0.75, RS: 0.7, BE: 0.8, DK: 0.7, UY: 0.85, CO: 0.75, EC: 0.7, US: 0.55, JP: 0.6, KR: 0.55, MX: 0.6, TR: 0.65, UA: 0.65, PL: 0.6, EG: 0.55, CL: 0.55, PY: 0.55, AU: 0.4, IN: 0.15, CN: 0.2, ID: 0.2, SA: 0.25 };
const jwTal = l => JW_TAL[l] != null ? JW_TAL[l] : 0.3 + (FERN_N[l] ? FERN_N[l][0] : 20) / 200;
const JW_STUFE = [null, ['Sichtungstage', 1], ['Dauercamp', 2.4], ['Akademie', 6]];
function jwPreis(l, st) { const K = FERN_N[l][1]; return Math.round((K === 'EU' ? 90e3 : K === 'AF' ? 70e3 : K === 'SA' ? 95e3 : 110e3) * JW_STUFE[st][1] / 1e3) * 1e3; }
const JW_PLATZ = 10, JW_WARTE = 15; // so viele Camp-Talente zieht das NLZ pro Sommer auf bzw. merkt sich der Verein für später
const jwNat = l => l === 'SC' ? 'SCO' : l === 'WA' || l === 'NI' ? 'EN' : l;

function jwCamp(c, l, st) {
  c.camps = c.camps || []; const i = c.camps.findIndex(x => x.l === l); const o = orgOf(c);
  if (!st) { if (i >= 0) { c.camps.splice(i, 1); news('jugend', `Unser Camp in ${FERN_N[l][2]} ist geschlossen.`); } return true; }
  const alt = i >= 0 ? jwPreis(l, c.camps[i].st) : 0; const k = Math.max(0, jwPreis(l, st) - alt); if (o.tb < k) return false;
  o.tb -= k; o.money -= k; book(o, 'nlz', k); if (i >= 0) c.camps[i].st = st; else c.camps.push({ l, st, s: G.season, d: G.day }); news('jugend', `${i >= 0 ? 'Aus unserem Camp wird mehr' : 'Wir eröffnen ein Jugendcamp'}: ${JW_STUFE[st][0]} in ${FERN_N[l][2]} (${money(jwPreis(l, st))} pro Jahr).`); return true;
}
// Ein Talent aus dem Camp
function jwTalent(c, camp) {
  const l = camp.l, r = Math.random; const pos = pick(['TW', 'IV', 'IV', 'LV', 'RV', 'ZDM', 'ZM', 'ZM', 'ZOM', 'LA', 'RA', 'ST', 'ST']); const ag = ri(15, 17); const t = jwTal(l), jahre = Math.min(4, G.season - camp.s);
  const pot = clamp(43 + t * 17 + camp.st * 2.2 + jahre * 0.8 + gauss(0, 7.5) + (rnd() < 0.02 + 0.015 * camp.st * t ? ri(8, 16) : 0), 38, 95); const o = clamp(30 + (ag - 15) * 4.5 + (pot - 60) * 0.3 + gauss(0, 3.5), 22, 66);
  const p = newPlayer({ id: null, land: l, tier: 2, league: null, str: 50 }, pos, o, ag); const [fn, ln] = feName(FERN_N[l][3], rnd); Object.assign(p, { fn, ln, nat: jwNat(l), pot: Math.round(Math.max(pot, ovr(p) + 4)), club: null }); return p;
}
function jwSaison() { // 1. Juli: Camps bezahlen und liefern
  jwWort(); const my = myClub(); G.jw = G.jw || { v: [], a: [] };
  // Vereinbarte Talente reisen an, sobald sie alt genug sind
  const da = {}; /* wer schon zugesagt hat, belegt zuerst einen Platz */
  for (const v of G.jw.v.slice()) { const c = G.clubs[v.c]; const ag = G.season - v.born; if (!c || !c.nlz) { G.jw.v = G.jw.v.filter(x => x !== v); continue; } if (ag < jwMin(v.l)) continue; G.jw.v = G.jw.v.filter(x => x !== v); if (rnd() < 0.12) { if (c === my) news('jugend', `${v.fn} ${v.ln} (${FERN_N[v.l][2]}) hat es sich anders überlegt und bleibt in der Heimat.`); continue; }
    const p = newPlayer({ id: null, land: v.l, tier: 2, league: null, str: 50 }, v.pos, clamp(v.o + (ag - v.ag) * 3.5 + gauss(0, 2), 25, 72), ag); Object.assign(p, { fn: v.fn, ln: v.ln, nat: jwNat(v.l), pot: Math.max(v.pot, Math.round(ovr(p)) + 2) }); jwRein(c, p, v.l); da[c.id] = (da[c.id] || 0) + 1; if (c === my) news('jugend', `Endlich da: ${p.fn} ${p.ln} (${ag}, ${p.pos}) aus unserem Camp in ${FERN_N[v.l][2]} ist volljährig genug für den Wechsel und zieht ins Internat.`); }
  for (const id in G.clubs) { const c = G.clubs[id]; if (!c.camps || !c.camps.length || !c.nlz) continue; const o = orgOf(c); const namen = [], funde = [];
    for (const k of c.camps.slice()) { const pr = jwPreis(k.l, k.st); if (o.tb < pr && o.money < pr * 3) { c.camps = c.camps.filter(x => x !== k); if (c === my) news('jugend', `Für das Camp in ${FERN_N[k.l][2]} ist kein Geld mehr da. Es schließt.`); continue; } if (k.s < G.season) { o.money -= pr; book(o, 'nlz', pr); }
      const n = poisson(0.55 * k.st + 0.35) + (k.st === 3 ? 1 : 0); for (let i = 0; i < Math.min(4, n); i++) funde.push([jwTalent(c, k), k]); }
    /* nur die besten bekommen einen Platz */ funde.sort((a, b) => b[0].pot - a[0].pot + (rnd() - 0.5) * 6); let platz = JW_PLATZ - (da[c.id] || 0), warte = JW_WARTE - G.jw.v.filter(v => v.c === c.id).length;
    for (const [p, k] of funde) { const ag = age(p, G.season), jetzt = ag >= jwMin(k.l); if (jetzt ? platz-- <= 0 : warte-- <= 0) { delete G.players[p.id]; continue; } if (jetzt) { jwRein(c, p, k.l); namen.push(`${p.fn} ${p.ln} (${ag}, ${p.pos}, ${FERN_N[k.l][2]})`); } else { G.jw.v.push({ c: c.id, l: k.l, fn: p.fn, ln: p.ln, pos: p.pos, born: p.born, ag, o: Math.round(ovr(p)), pot: p.pot, s: G.season }); delete G.players[p.id]; if (c === my) news('jugend', `Unser Camp in ${FERN_N[k.l][2]} hat ${p.fn} ${p.ln} (${ag}, ${p.pos}) entdeckt. Weil Minderjährige von dort nicht wechseln dürfen, kommt er erst mit ${jwMin(k.l)}.`); } }
    if (c === my && namen.length) news('jugend', `Neu im NLZ aus unseren Camps: ${namen.join(', ')}.`); }
  // Heimweh: jedes Jahr entscheidet sich, wer ankommt
  for (const id in G.players) { const p = G.players[id]; if (!p.heim) continue; const c = G.clubs[p.club]; if (!p.yt || !c) { delete p.heim; continue; } const P = persOf(p); const n = [...(c.u19 || []), ...(c.u17 || [])].filter(i => i !== p.id && G.players[i] && G.players[i].nat === p.nat).length; const q = clamp(0.2 - (P.soz - 50) * 0.003 - (P.pro - 50) * 0.002 - n * 0.06 - (c.nlz ? c.nlz.fac * 0.008 : 0), 0.02, 0.4); if (rnd() < q) { c[p.yt] = c[p.yt].filter(i => i !== p.id); if (c === my) news('jugend', `${p.fn} ${p.ln} hatte zu viel Heimweh und kehrt nach ${FERN_N[p.heim] ? FERN_N[p.heim][2] : 'Hause'} zurück.`); delete G.players[p.id]; } else if (++p.hj >= 2) { delete p.heim; delete p.hj; } }
  // KI-Vereine: große Häuser leisten sich Camps
  for (const id in G.clubs) { const c = G.clubs[id]; if (c === my || !c.nlz) continue; if (!c.camps && repOf(c) > 58 && rnd() < 0.12 && (c.money || 0) > 15e6) c.camps = [{ l: pick(Object.keys(JW_TAL)), st: repOf(c) > 80 ? 2 : 1, s: G.season, d: G.day }]; else if (c.camps && c.camps.length && rnd() < 0.08) c.camps = null; }
}
function jwRein(c, p, l) { p.club = c.id; p.wage = 0; p.yt = age(p, G.season) >= 17 ? 'u19' : 'u17'; p.ys = { ap: 0, g: 0 }; p.ctr = G.season + Math.max(1, 19 - age(p, G.season)); p.eig = 1; if (l !== 'DE') { p.heim = l; p.hj = 0; } c[p.yt] = c[p.yt] || []; c[p.yt].push(p.id); }

// ---------- Abwerben ----------
function jwKosten(p, c) { const a = age(p, G.season); const h = G.clubs[p.club]; const L = h ? clamp((repOf(h) - 20) / 70, 0.05, 1) : 0.3; const basis = 25e3 + 260e3 * L * L; const e = estPot(p).e; return roundMoney(basis * (a - 13) / 3 + Math.max(0, e - 66) ** 2 * 1300); }
function jwChance(p, c) { // Wie gern käme der Junge (und seine Eltern)?
  const h = G.clubs[p.club]; if (!h) return 0; const P = persOf(p); const km = kmDist(coordOf(h), coordOf(c)); const n = (c.nlz ? (c.nlz.fac + c.nlz.coach) / 2 : 1) - (h.nlz ? (h.nlz.fac + h.nlz.coach) / 2 : 1);
  let x = -1.1 + (repOf(c) - repOf(h)) * 0.055 + n * 0.16 - km * 0.0022 - (P.soz - 50) * 0.02 + (P.geld - 50) * 0.018; if (p.vsp === G.season) x -= 2.5; return clamp(1 / (1 + Math.exp(-x)), 0.02, 0.92); }
function jwWerben(p, c) { // Versuch des eigenen Vereins
  const h = G.clubs[p.club], o = orgOf(c); if (!h || !p.yt) return 'Er ist nicht mehr im Nachwuchs.'; if (!c.nlz) return 'Ohne eigenes NLZ kommt kein Talent.'; if (p.jwd && p.jwd > G.day) return 'Die Familie möchte erst einmal Ruhe.'; const k = jwKosten(p, c); if (o.tb < k) return `Die Ausbildungsentschädigung von ${money(k)} passt nicht ins Budget.`; const L = c.u19.length + c.u17.length; if (L >= 52) return 'Unser NLZ ist voll.';
  if (rnd() < jwChance(p, c)) { jwZieh(p, h, c, k); news('jugend', `${p.fn} ${p.ln} (${age(p, G.season)}, ${p.pos}) wechselt aus dem Nachwuchs von ${h.name} zu uns. Ausbildungsentschädigung: ${money(k)}.`); return null; }
  p.jwd = G.day + 180; return ['Die Eltern sagen freundlich ab: Schule und Freunde gehen vor.', `Er will den Weg bei ${h.name} weitergehen.`, 'Der Berater meldet sich nicht zurück. Auch eine Antwort.'][ri(0, 2)];
}
function jwZieh(p, h, c, k) { h[p.yt] = (h[p.yt] || []).filter(i => i !== p.id); p.club = c.id; const a = orgOf(c), b = orgOf(h); a.money -= k; a.tb = Math.max(0, roundMoney(a.tb - k)); book(a, 'trfOut', k); b.money += k; book(b, 'trfIn', k); c[p.yt].push(p.id); delete p.eig; p.ctr = G.season + Math.max(1, 19 - age(p, G.season)); if (typeof vtAdd === 'function') vtAdd(p, 'F', vtC(h) + '>' + vtC(c)); }
function jwMonat() { // andere Vereine werben – auch bei uns
  const my = myClub(); G.jw = G.jw || { v: [], a: [] }; G.jw.a = G.jw.a.filter(a => { if (a.bis >= G.day) return true; const p = G.players[a.p], c = G.clubs[a.c]; if (p && p.yt && c && p.club === (my && my.id)) jwLass(a, rnd() < 0.5); return false; });
  const NL = Object.values(G.clubs).filter(c => c.nlz && c.u19 && c.league); if (NL.length < 4) return;
  for (let q = 0; q < 3; q++) { const h = pick(NL); if (h === my) continue; const T = [...h.u19, ...h.u17].map(i => G.players[i]).filter(p => p && p.pot >= 70 && !p.heim); if (!T.length) continue; const p = pick(T); const kl = NL.filter(c => c !== h && c !== my && repOf(c) > repOf(h) + 6); if (!kl.length) continue; const c = pick(kl); const k = jwKosten(p, c); if (orgOf(c).tb > k * 3 && rnd() < jwChance(p, c) * 0.6) jwZieh(p, h, c, k); }
  if (my && my.nlz && my.u19 && G.jw.a.length < 2 && rnd() < 0.22) { const T = [...my.u19, ...my.u17].map(i => G.players[i]).filter(p => p && p.pot >= 68 && !p.pend && p.vsp !== G.season && !G.jw.a.some(a => a.p === p.id)).sort((a, b) => b.pot - a.pot).slice(0, 8); const kl = NL.filter(c => c !== my && repOf(c) > repOf(my) - 4); if (T.length && kl.length) { const p = pick(T), c = pick(kl); if (rnd() < jwChance(p, c) + 0.25) { G.jw.a.push({ p: p.id, c: c.id, k: jwKosten(p, c), bis: G.day + 14 }); news('jugend', `${c.name} buhlt um unser Talent ${p.fn} ${p.ln} (${age(p, G.season)}, ${p.pos}). Unter „Nachwuchs weltweit“ kannst du reagieren, sonst entscheidet die Familie in zwei Wochen allein.`); } } }
}
function jwLass(a, geht) { const p = G.players[a.p], c = G.clubs[a.c], my = myClub(); G.jw.a = G.jw.a.filter(x => x !== a); if (!p || !c || !p.yt || p.club !== my.id) return; if (geht && c.u19) { jwZieh(p, my, c, a.k); news('jugend', `${p.fn} ${p.ln} verlässt unser NLZ und geht zu ${c.name}. Wir bekommen ${money(a.k)} Ausbildungsentschädigung.`); } else { p.vsp = G.season; news('jugend', `${p.fn} ${p.ln} bleibt. Die Familie vertraut unserem Weg.`); } }
function jwHalten(a, art) { // art: 0 ziehen lassen, 1 Gespräch, 2 Versprechen (Training bei den Profis)
  const p = G.players[a.p], my = myClub(); if (!p) return; if (!art) return jwLass(a, true); const P = persOf(p); const q = clamp((art === 2 ? 0.72 : 0.48) + (P.soz - 50) * 0.004 - (P.geld - 50) * 0.004 + (my.nlz.coach - 5) * 0.03, 0.1, 0.95); if (art === 2) { p.jwv = G.season; } jwLass(a, rnd() > q); }
// Versprechen gehalten? Wer bis zum Saisonende nicht bei den Profis oder in der Zweiten ankommt, ist enttäuscht
function jwWort() { const my = myClub(); if (!my || !my.nlz) return; for (const k of ['u19', 'u17']) for (const i of (my[k] || []).slice()) { const p = G.players[i]; if (!p || p.jwv == null || p.jwv >= G.season) continue; delete p.jwv; if (p.hist && p.hist[0] && p.hist[0].s === G.season - 1 && p.hist[0].ap) continue; const kl = Object.values(G.clubs).filter(c => c !== my && c.nlz && c.u19 && repOf(c) > repOf(my) - 4); if (!kl.length || rnd() < 0.35) continue; const c = pick(kl); jwZieh(p, my, c, Math.round(jwKosten(p, c) * 0.5)); news('jugend', `${p.fn} ${p.ln} wartete vergeblich auf den versprochenen Schritt zu den Profis. Er wechselt enttäuscht zu ${c.name}.`); } }
