// Kabinenpredigt – Etappe 4 Teil 2: Zeitungsartikel und Social-Media-Feed
'use strict';

// ---------- Grunddaten ----------
const MD_OUT = {
  'Tribünen-Kurier': { st: 'ser', ic: '📰' }, 'FußballWoche digital': { st: 'ser', ic: '🗞️' }, 'Sport am Abend': { st: 'ser', ic: '📺' },
  'Rasenreport': { st: 'stat', ic: '📊' }, 'Halbzeit-Magazin': { st: 'ser', ic: '📖' },
  'Abseits-Blatt': { st: 'boul', ic: '🔥' }, 'Bolzplatz-Bote': { st: 'boul', ic: '📸' }, 'Stadionecho': { st: 'lok', ic: '🏟️' },
};
const MD_FAN_T = [
  { k: 'ultra', h: c => `${c.short}_Kurve${1880 + mdHash(c.id) % 40}`, n: c => `Kurve ${mdCity(c)}`, ic: '🔥' },
  { k: 'jung', h: c => `${mdCity(c).replace(/[^A-Za-zÄÖÜäöüß]/g, '')}Jung${mdHash(c.id) % 90 + 10}`, n: c => `${mdCity(c)}-Jung`, ic: '😎' },
  { k: 'nerd', h: c => `Taktiktafel_${c.short}`, n: () => 'Taktiktafel', ic: '🧠' },
  { k: 'grant', h: c => `Grantler${c.short}`, n: () => 'Der Grantler', ic: '😤' },
];
const mdHash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 100003; return h; };
const mdName = p => p ? `${p.fn} ${p.ln}` : '?';
const mdLn = p => p ? p.ln : '?';
function mdCity(c) { return typeof cityOf === 'function' ? cityOf(c.id) || c.short : c.short; }
const mdTag = c => '#' + c.short.replace(/[^A-Za-z0-9ÄÖÜäöü]/g, '');
const mdHandle = s => s.replace(/[^A-Za-z0-9_ÄÖÜäöüß]/g, '');
function mdInit() {
  if (G.md) return;
  G.md = { arts: [], feed: [], pend: null, rd: {}, spam: 0, kampf: null, tease: null, rumD: 0, crisisD: -99, unh: {}, artSeen: 0, feedSeen: 0, nid: 1 };
}

// Konten: werden aus einem Schlüssel berechnet (spart Speicher)
function mdAcc(k) {
  const [t, a, b] = String(k).split(':');
  if (t === 'me') { const my = myClub(); return { n: G.manager.name, h: '@' + mdHandle(G.manager.name.toLowerCase().replace(/\s+/g, '_')), ic: my ? '🎙️' : '🙂', v: !!my || (G.md && G.md.fol >= 10000), sub: ROLES[myRole()] ? ROLES[myRole()].name + (my ? ' · ' + my.name : '') : '' }; }
  if (t === 'c') { const c = G.clubs[a]; return c ? { n: c.name, h: '@' + mdHandle(c.name.replace(/\s+/g, '')), ic: '🛡️', v: true, club: c } : { n: '?', h: '@?', ic: '❔' }; }
  if (t === 'f') { const c = G.clubs[a]; if (!c) return { n: 'Fan', h: '@fan', ic: '🙂' }; const T = MD_FAN_T[+b % MD_FAN_T.length]; return { n: T.n(c), h: '@' + mdHandle(T.h(c)), ic: T.ic, club: c }; }
  if (t === 'j') { const j = G.um && G.um.js[+a]; return j ? { n: j.n, h: '@' + mdHandle(j.n.replace(/\s+/g, '').slice(0, 16)), ic: J_TYPES[j.t] ? J_TYPES[j.t].ic : '🗞️', v: true, sub: j.o } : { n: 'Reporter', h: '@reporter', ic: '🗞️' }; }
  if (t === 'p') { const p = G.players[a]; return p ? { n: mdName(p), h: '@' + mdHandle((p.fn + p.ln).toLowerCase()), ic: '⚽', v: true, club: G.clubs[p.club] } : { n: 'Spieler', h: '@spieler', ic: '⚽' }; }
  if (t === 'o') { return { n: a, h: '@' + mdHandle(a.replace(/\s+/g, '_')), ic: (MD_OUT[a] || {}).ic || '📰', v: true }; }
  const S = { stat: { n: 'ZahlenFuchs', h: '@ZahlenFuchs', ic: '📊', v: true }, trans: { n: 'Transfer-Flüsterer', h: '@TransferFluesterer', ic: '🤫' }, liga: { n: 'LigaTicker', h: '@LigaTicker', ic: '🏆', v: true }, neutral: { n: 'Fußballromantiker', h: '@Romantiker1954', ic: '🌹' } };
  return S[t] || { n: 'Fan', h: '@fan', ic: '🙂' };
}
function mdReach(c) { const L = c && c.league; const base = L === 'BL1' ? 2600 : L === 'BL2' ? 900 : L === 'BL3' ? 300 : /^RL/.test(L || '') ? 90 : 1500; return base * (0.6 + (c ? c.fan || 60 : 60) / 120); }
function mdLikes(c, f = 1) { return Math.max(1, Math.round(mdReach(c) * f * (0.25 + rnd() * 0.9))); }
function mdPost(k, x, o = {}) {
  mdInit();
  const c = o.club || (mdAcc(k).club) || myClub();
  const P = Object.assign({ id: G.md.nid++, k, d: G.day, x, lk: o.lk != null ? o.lk : mdLikes(c, o.f || 1), rp: 0, r: [] }, o.mine ? { mine: true } : {}, o.art ? { art: o.art } : {});
  P.rp = Math.round(P.lk * (0.05 + rnd() * 0.12));
  if (o.r) P.r = o.r;
  G.md.feed.unshift(P); if (G.md.feed.length > 120) G.md.feed.length = 120;
  return P;
}
function mdArticle(outlet, kind, head, sub, body, extra) {
  mdInit();
  const A = Object.assign({ id: G.md.nid++, d: G.day, o: outlet, kd: kind, h: head, s: sub, b: body }, extra || {});
  G.md.arts.unshift(A); if (G.md.arts.length > 45) G.md.arts.length = 45;
  return A;
}
const mdFill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] != null ? v[k] : '');

// ---------- Nach dem eigenen Spiel ----------
function mdAfterMatch(res) {
  mdInit();
  const my = myClub(); if (!my) return;
  const home = res.h === my.id; const og = home ? res.hg : res.ag, tg = home ? res.ag : res.hg;
  const opp = G.clubs[home ? res.a : res.h]; const mySide = home ? 'h' : 'a';
  const pts = og > tg ? 3 : og === tg ? 1 : 0; const E = typeof expPts === 'function' ? expPts(my, opp, home) : 1.3;
  const derby = typeof isDerby === 'function' && isDerby(my, opp);
  const ev = res.ev || [];
  const goals = ev.filter(e => e.t === 'goal');
  const myGoals = goals.filter(e => (e.side === 0) === home);
  const reds = ev.filter(e => e.t === 'red' && (e.side === 0) === home);
  const R = res.ratings || {};
  // Schiedsrichter im Mittelpunkt: unkorrigierte Fehlentscheidungen
  { const mySd = home ? 0 : 1; const bad = [], good = []; const nm = { penMiss: 'ein klarer Elfmeter wurde verweigert', penX: 'ein Elfmeter war keiner', goalIrr: 'ein irreguläres Tor zählte', redMiss: 'eine Rote Karte fehlte', redX: 'die Rote Karte war zu hart', offW: 'eine falsche Abseitsentscheidung' };
    for (const e of (res.refE || [])) { if (e.fixed || !nm[e.k]) continue; const against = (e.k === 'penMiss' || e.k === 'offW') ? e.side === mySd : (e.k === 'goalIrr') ? e.side !== mySd : (e.k === 'redMiss') ? e.side !== mySd : e.side === mySd; (against ? bad : good).push(nm[e.k]); }
    const big = x => x.filter(t => !t.includes('Abseits')).length;
    if (big(bad) >= 1) { news('medien', `Ärger über den Schiedsrichter: ${bad.join(', ')}. ${G.manager.name} und die Fans sind bedient.`); mdArticle('Tribünen-Kurier', 'lokal', `Schiri-Ärger bei ${my.short}!`, `${bad.length > 1 ? 'Mehrere Fehlentscheidungen' : 'Eine Fehlentscheidung'} gegen ${my.name}`, [`Nach dem Spiel gegen ${opp.name} spricht man vor allem über den Unparteiischen: ${bad.join(', ')}.`, `„Das muss man einfach sehen“, schimpft man im Umfeld von ${my.short}. Die Schiedsrichter-Debatte ist eröffnet.`]); }
    else if (big(good) >= 1) mdArticle('Abseits-Blatt', 'boul', `Schiri-Glück für ${my.short}`, `${opp.short} fühlt sich betrogen`, [`Bei ${opp.name} ist man sauer: ${good.join(', ')}.`, `${my.short} nimmt das Glück gerne mit.`]); }
  const mine = Object.keys(R).filter(id => G.players[id] && G.players[id].club === my.id).map(id => [G.players[id], R[id]]).sort((a, b) => b[1] - a[1]);
  const theirs = Object.keys(R).filter(id => G.players[id] && G.players[id].club === opp.id).map(id => [G.players[id], R[id]]).sort((a, b) => b[1] - a[1]);
  const st = res.stats || {}; const si = home ? 0 : 1;
  const poss = st.poss ? st.poss[si] : 50, xg = st.xg ? [st.xg[si], st.xg[1 - si]] : [0, 0], sh = st.sh ? [st.sh[si], st.sh[1 - si]] : [0, 0];
  const hist = (G.um && G.um.hist) || []; let streakW = 0, streakL = 0; for (const h of hist) { if (h.pts === 3 && !streakL) streakW++; else break; } for (const h of hist) { if (h.pts === 0 && !streakW) streakL++; else break; }
  const I = (my.tc && my.tc.ins) || {};
  const P = { d: G.day, h: res.h, a: res.a, hg: res.hg, ag: res.ag, og, tg, opp: opp.id, home, pts, E, derby, poss, xg, sh,
    sc: myGoals.map(e => [e.p, e.m, e.pen ? 1 : 0]), osc: goals.filter(e => (e.side === 0) !== home).map(e => [e.p, e.m]),
    best: mine.slice(0, 3).map(([p, r]) => [p.id, r]), worst: mine.length ? [mine[mine.length - 1][0].id, mine[mine.length - 1][1]] : null, obest: theirs[0] ? [theirs[0][0].id, theirs[0][1]] : null,
    notes: mine.slice(0, 14).map(([p, r]) => [p.id, r]), red: reds.map(e => e.p), streakW, streakL, walter: I.geduld >= 75 && I.pass <= 25, press: I.press >= 70, lid: res.lid, round: res.round };
  if (typeof brPrep === 'function') { try { P.D = brPrep(res); } catch (e) { console.error(e); } }
  G.md.pend = P;
  // Kampfansage eingelöst?
  const K = G.md.kampf; if (K && K.opp === opp.id) { G.md.kampf = null; if (pts === 0) { my.fan = clamp(my.fan - 3, 3, 99); P.kampfFail = 1; } else if (pts === 3) { my.fan = clamp(my.fan + 1.5, 3, 99); P.kampfOk = 1; } }
  mdMatchFeed(P);
}
const MD_RES = {
  win: ['Abpfiff! {score} gegen {opp}. Drei Punkte bleiben bei uns! ✅ {tag}', 'SIEG! {score} – danke für eure Unterstützung! 💪 {tag}', 'Was für ein Nachmittag: {score} gegen {opp}! {tag}'],
  draw: ['Abpfiff. {score} gegen {opp} – ein Punkt. {tag}', 'Punkteteilung: {score} gegen {opp}. {tag}'],
  loss: ['Abpfiff. {score} gegen {opp}. Mund abwischen, weitermachen. {tag}', 'Keine Punkte heute: {score} gegen {opp}. Wir kommen zurück. {tag}'],
};
const MD_FAN = {
  win: {
    ultra: ['WAS FÜR EIN SPIEL!!! {tag} 🔥🔥🔥', 'Heute hat man gesehen, wer die Nummer eins ist! {tag}', 'Stimmung im Block: unbeschreiblich. Sieg verdient! {tag}'],
    jung: ['Ich hab es immer gesagt: Mit {coach} geht hier was! 📈', '{best} heute einfach Weltklasse. Gebt dem Mann einen neuen Vertrag!', 'Sieg und Sonnenschein ☀️ {tag}'],
    nerd: ['{poss}% Ballbesitz, xG {xg1}–{xg2}. Der Plan ging auf. {tag}', 'Interessant, wie {opp} keine Antwort auf unser Pressing hatte.', 'Die Abstände zwischen den Ketten waren heute endlich mal stimmig.'],
    grant: ['Gewonnen, ja. Aber die ersten 30 Minuten waren wieder zum Einschlafen.', 'Schön und gut, nächste Woche sieht es wieder anders aus.', 'Sieg gegen {opp}. Na immerhin. Mal sehen, wie lange das hält.'],
  },
  draw: {
    ultra: ['Punkt mitgenommen. Nächste Woche gibt es drei! {tag}', 'Die Mannschaft hat gekämpft, das zählt. {tag}'],
    jung: ['Unentschieden geht klar, wir sind auf einem guten Weg!', '{best} war heute stark, schade um die zwei Punkte.'],
    nerd: ['xG {xg1}–{xg2}. Gerechtes Ergebnis, aber im letzten Drittel fehlt der Plan.', '{sh} Schüsse, zu wenig Gefahr. Die Restverteidigung stand aber.'],
    grant: ['Wieder nur ein Punkt. Mit dem Gekicke steigen wir irgendwann ab.', 'Unentschieden gegen {opp}. Das ist nicht unser Anspruch!'],
  },
  loss: {
    ultra: ['Das war heute nichts. Wir erwarten eine Reaktion! {tag}', 'Egal was passiert: Wir stehen hinter euch. Aber so geht das nicht! {tag}'],
    jung: ['Kopf hoch Jungs, das wird wieder! 🙏 {tag}', 'Ein schlechter Tag, mehr nicht. Weiter geht es!'],
    nerd: ['xG {xg1}–{xg2}. Wir lassen zu viele Konter zu, die Absicherung fehlt.', '{poss}% Ballbesitz und trotzdem verloren. Querpass-Weltmeister. 🙃'],
    grant: ['{coach} raus! So kann es nicht weitergehen!!1', 'Was war DAS denn bitte? {worst} hat heute nichts im Kader verloren.', 'Peinlich. Einfach nur peinlich. {tag}'],
  },
};
function mdMatchFeed(P) {
  const my = myClub(); const opp = G.clubs[P.opp];
  const score = P.home ? `${P.hg}:${P.ag}` : `${P.ag}:${P.hg}`; // aus eigener Sicht
  const r = P.pts === 3 ? 'win' : P.pts === 1 ? 'draw' : 'loss';
  const best = P.best[0] ? G.players[P.best[0][0]] : null, worst = P.worst ? G.players[P.worst[0]] : null;
  const v = { score, opp: opp.name, tag: mdTag(my), coach: G.manager.name.split(' ').slice(-1)[0], best: mdLn(best), worst: mdLn(worst), poss: P.poss, xg1: (P.xg[0] || 0).toFixed(1).replace('.', ','), xg2: (P.xg[1] || 0).toFixed(1).replace('.', ','), sh: P.sh[0] };
  mdPost('c:' + my.id, mdFill(pick(MD_RES[r]), v) + (P.sc.length ? '\n⚽ ' + P.sc.map(([id, m, pen]) => `${mdLn(G.players[id])} ${m}.'${pen ? ' (E)' : ''}`).join(', ') : ''), { f: 1.6 });
  // Fans je nach Stimmung
  const mood = my.fan || 60; const ks = [0, 1, 2, 3].sort(() => rnd() - 0.5); const used = new Set();
  const n = 2 + (P.derby ? 2 : 0) + (Math.abs(P.og - P.tg) >= 3 ? 1 : 0) + ri(0, 1);
  for (let i = 0; i < n; i++) {
    let k = ks[i % 4]; if (r === 'loss' && mood < 35 && rnd() < 0.5) k = 3; if (r === 'win' && mood > 70 && rnd() < 0.4) k = 1;
    const T = MD_FAN_T[k]; let txt = mdFill(pick(MD_FAN[r][T.k]), v);
    for (let t = 0; t < 4 && used.has(txt); t++) txt = mdFill(pick(MD_FAN[r][T.k]), v);
    if (used.has(txt)) continue; used.add(txt);
    if (T.k === 'nerd' && r === 'loss' && !P.walter && txt.includes('Querpass')) txt = mdFill(MD_FAN.loss.nerd[0], v);
    if (P.streakL >= 3 && T.k === 'grant') txt = `${P.streakL + (r === 'loss' ? 0 : 0)} Niederlagen in Folge. ${v.coach} hat die Kabine verloren. Punkt.`;
    if (P.streakW >= 3 && T.k === 'jung') txt = `${P.streakW} Siege am Stück! Wer soll uns stoppen?! 🚀 ${v.tag}`;
    mdPost('f:' + my.id + ':' + k, txt, { f: 0.08 + rnd() * 0.25 });
  }
  if (P.derby) mdPost('f:' + opp.id + ':0', P.pts === 3 ? `Bitterer Tag. Gegen DIE darf man einfach nicht verlieren. ${mdTag(opp)}` : `Derbysieg!!! ${mdCity(my)} gehört heute uns! ${mdTag(opp)} 😂`, { club: opp, f: 0.3 });
  else if (rnd() < 0.6) mdPost('f:' + opp.id + ':' + ri(0, 3), P.pts === 0 ? `Starke Leistung gegen ${my.name}. So kann es weitergehen! ${mdTag(opp)}` : P.pts === 3 ? `Gegen ${my.name} so aufzutreten ist einfach zu wenig. ${mdTag(opp)}` : `Punkt gegen ${my.name}, geht in Ordnung. ${mdTag(opp)}`, { club: opp, f: 0.12 });
  // Statistik-Konto
  if (Math.abs((P.xg[0] || 0) - (P.xg[1] || 0)) > 1.2 || P.poss >= 65 || P.poss <= 35) {
    const lucky = (P.pts === 3 && P.xg[0] < P.xg[1] - 0.8) || (P.pts === 0 && P.xg[0] > P.xg[1] + 0.8);
    mdPost('stat', `${my.name} – ${opp.name} ${P.home ? P.hg + ':' + P.ag : P.ag + ':' + P.hg}\nBallbesitz ${P.poss}:${100 - P.poss} · xG ${v.xg1}–${v.xg2} · Schüsse ${P.sh[0]}:${P.sh[1]}${lucky ? '\nDer Fußballgott hatte heute Humor. 🎲' : ''}`, { club: my, f: 0.15 });
  }
  // Reporter
  if (G.um && G.um.js.length) { const ji = ri(0, G.um.js.length - 1); const j = G.um.js[ji];
    const T = { provokant: r === 'loss' ? `Wie lange schaut sich der Vorstand von ${my.name} das noch an? Fragen über Fragen.` : `${my.name} gewinnt – aber überzeugt das wirklich jemanden?`, freundlich: r === 'loss' ? `Bitterer Nachmittag für ${my.name}. Die Mannschaft hat es versucht.` : `Verdienter Erfolg für ${my.name}. ${best ? mdName(best) + ' überragend.' : ''}`, hartnaeckig: `Ich habe nach dem Spiel nachgefragt – die Antworten von ${v.coach} waren… interessant. Mehr morgen.`, boulevard: r === 'win' ? `JUBEL-ALARM bei ${my.name}! 🎉` : r === 'loss' ? `KRISEN-ALARM bei ${my.name}! 🚨` : `Nullnummer-Gefühl bei ${my.name}, auch wenn Tore fielen.`, statistik: `${my.name}: ${P.poss}% Ballbesitz, xG ${v.xg1}. Die Zahlen erzählen ${Math.abs(P.xg[0] - P.xg[1]) > 1 ? 'eine klare' : 'eine knappe'} Geschichte.`, lokal: r === 'win' ? `Die Stimmung in ${mdCity(my)} ist blendend. Auf dem Heimweg wurde gesungen.` : `In ${mdCity(my)} wird heute Abend viel diskutiert.` };
    mdPost('j:' + ji, T[j.t] || T.freundlich, { club: my, f: 0.2 });
  }
  // Torschütze postet
  if (P.sc.length && rnd() < 0.75) { const id = P.sc[0][0]; const p = G.players[id]; if (p && p.club === my.id) mdPost('p:' + id, pick([`Was für ein Gefühl! Danke für euren Support ❤️ ${mdTag(my)}`, `Tor, Sieg, Gänsehaut. 💪 ${mdTag(my)}`, `Wichtiges Tor, aber das Team ist der Star! ${mdTag(my)}`, `Arbeit wird belohnt. Weiter geht's! ${mdTag(my)}`].slice(0, P.pts === 3 ? 4 : 3).concat(P.pts !== 3 ? [`Leider nicht gereicht trotz Tor. Wir arbeiten weiter. ${mdTag(my)}`] : [])), { f: 0.7 }); }
  // Unglücklicher Spieler (sehr schlechte Note) – manchmal ein trotziger Post
  if (worst && P.worst[1] <= 4.8 && rnd() < 0.3) mdPost('p:' + worst.id, `Nicht mein Tag. Ich stehe dafür gerade und komme stärker zurück. 🙏`, { f: 0.4 });
}

// ---------- Tagesgeschäft: Artikel, Gerüchte, Spieltag ----------
function mdDay() {
  mdInit();
  const my = myClub(); if (!my) return zmTag();
  G.md.spam = Math.max(0, G.md.spam - 0.25);
  const P = G.md.pend;
  if (P && G.day > P.d) { G.md.pend = null; try { mdMatchArticles(P); } catch (e) { console.error(e); } }
  try { mdRoundup(my); } catch (e) { console.error(e); }
  // Gerüchte (etwa zweimal pro Woche, im Transferfenster öfter)
  const win = typeof inWindow === 'function' ? inWindow() : false;
  if (G.day - G.md.rumD >= 3 && rnd() < (win ? 0.5 : 0.25)) { G.md.rumD = G.day; try { mdRumor(my); } catch (e) { console.error(e); } }
  // Krise: Trainerstuhl wackelt
  if (G.um && G.um.boardC < 25 && G.day - G.md.crisisD > 14 && myRole() !== 'board') {
    G.md.crisisD = G.day;
    const o = pick(['Abseits-Blatt', 'Bolzplatz-Bote']);
    mdArticle(o, 'boul', pick([`Wackelt ${G.manager.name}?`, `Trainer-Beben in ${mdCity(my)}?`, `Letzte Chance für ${G.manager.name}!`]), `Bei ${my.name} wird es ungemütlich`,
      [`Die Luft wird dünn: Nach den jüngsten Ergebnissen soll es im Vorstand von ${my.name} erste kritische Stimmen geben. Offiziell hält man an ${G.manager.name} fest – noch.`, `Aus dem Umfeld des Vereins heißt es, die nächsten Spiele seien „richtungsweisend“. Übersetzt aus dem Fußballdeutsch: Es geht um den Job.`, `Die Fans sind gespalten. Während die einen Geduld fordern, kursieren in den sozialen Netzwerken bereits erste Namen möglicher Nachfolger.`]);
    mdPost('o:' + o, `🚨 EXKLUSIV: Wackelt bei ${my.name} der Trainerstuhl? Alle Infos im Blatt!`, { club: my, f: 0.6 });
    mdPost('f:' + my.id + ':3', `Endlich schreibt es mal einer. ${G.manager.name.split(' ').slice(-1)[0]} raus!`, { f: 0.2 });
  }
  // Unzufriedene Spieler landen im Boulevard
  for (const id of my.players) {
    const p = G.players[id]; if (!p || happyOf(p) >= 28 || ovr(p) < (my.str || 60) - 6) continue;
    if (G.day - (G.md.unh[id] || -99) < 40 || rnd() > 0.12) continue;
    G.md.unh[id] = G.day;
    mdArticle('Abseits-Blatt', 'boul', `Zoff bei ${my.name}: ${mdLn(p)} stinksauer!`, `Der ${p.pos} ist mit seiner Situation unzufrieden`, [`Hinter den Kulissen von ${my.name} brodelt es: ${mdName(p)} soll mit seiner Rolle alles andere als glücklich sein. Aus seinem Umfeld heißt es, man denke „über alle Optionen“ nach.`, `Ob ein klärendes Gespräch mit ${G.manager.name} die Wogen glättet? Die Konkurrenz hat jedenfalls längst die Ohren gespitzt.`]);
    mdPost('trans', `👀 Bei ${mdName(p)} (${my.name}) soll es kriseln. Mehrere Klubs beobachten die Lage. ${mdTag(my)}`, { club: my, f: 0.3 });
    break;
  }
  // Transfer-Teaser eingelöst?
  const T = G.md.tease; if (T && G.day - T.d >= 21) { G.md.tease = null; const newIn = my.players.some(id => !T.ids.includes(id)); if (!newIn) { my.fan = clamp(my.fan - 2, 3, 99); mdPost('f:' + my.id + ':3', `„Bald gibt es Neuigkeiten“ – drei Wochen her. Wo bleibt der Neuzugang? 🦗 ${mdTag(my)}`, { f: 0.25 }); } }
  // Transfers des eigenen Vereins aus den Nachrichten aufgreifen
  for (const n of G.news) { if (n.d < G.day - 1) break; if (n.md) continue; if (n.t === 'transfer' && n.txt.includes(my.name)) { n.md = 1; mdPost('trans', '✍️ ' + n.txt + ' ' + mdTag(my), { club: my, f: 0.5 }); mdPost('f:' + my.id + ':' + ri(0, 3), pick(['Endlich passiert was! 🔥', 'Hm. Bin gespannt, ob das passt.', 'Herzlich willkommen! 💙', 'Sportlich nachvollziehbar, aber die Ablöse…']), { f: 0.12 }); } }
}
function mdNote(r) { return clamp(Math.round((9.5 - r) * 2) / 2, 1, 6); }
const mdNoteTxt = r => mdNote(r).toLocaleString('de-DE', { minimumFractionDigits: 1 });
function mdMatchArticles(P) {
  const my = myClub(); const opp = G.clubs[P.opp]; if (!my || !opp) return;
  const hC = G.clubs[P.h], aC = G.clubs[P.a]; const res = `${P.hg}:${P.ag}`;
  const r = P.pts === 3 ? 'win' : P.pts === 1 ? 'draw' : 'loss';
  const big = Math.abs(P.og - P.tg) >= 3; const upset = (P.pts === 3 && P.E < 0.9) || (P.pts === 0 && P.E > 2);
  const best = P.best[0] ? G.players[P.best[0][0]] : null;
  const scTxt = P.sc.length ? P.sc.map(([id, m, pen]) => `${mdName(G.players[id])} (${m}.${pen ? ', Foulelfmeter' : ''})`).join(', ') : '';
  const oscTxt = P.osc.length ? P.osc.map(([id, m]) => `${mdName(G.players[id])} (${m}.)`).join(', ') : '';
  const city = mdCity(my); const quote = mdQuote(P);
  if (!(typeof brArticles === 'function' && P.D && (() => { try { return brArticles(P); } catch (e) { console.error(e); return false; } })())) {
  // 1. Spielbericht (seriös)
  const outlet = pick(['Tribünen-Kurier', 'FußballWoche digital', 'Sport am Abend']);
  const heads = {
    win: [`${my.name} schlägt ${opp.name}`, `Verdienter Sieg für ${my.name}`, `${my.name} setzt sich gegen ${opp.name} durch`, big ? `${my.name} fegt ${opp.name} vom Platz` : `Arbeitssieg für ${my.name}`],
    draw: [`Remis zwischen ${hC.name} und ${aC.name}`, `Punkteteilung in ${mdCity(hC)}`, `${my.name} und ${opp.name} trennen sich ${res}`],
    loss: [`${my.name} unterliegt ${opp.name}`, `Rückschlag für ${my.name}`, big ? `Debakel für ${my.name}` : `${opp.name} entführt die Punkte`],
  };
  const p1 = `${hC.name} und ${aC.name} trennten sich ${res}. ` + (P.pts === 1 ? 'Ein Ergebnis, mit dem beide Seiten leben können – wirklich zufrieden war aber niemand.' : P.pts === 3 ? `${my.name} ${P.home ? 'nutzte den Heimvorteil' : 'holte auswärts drei Punkte'}${upset ? ' – eine echte Überraschung' : ''}.` : `Für ${my.name} war es ein gebrauchter Tag${upset ? ', mit dem so niemand gerechnet hatte' : ''}.`);
  const p2 = scTxt || oscTxt ? `Die Tore: ${[scTxt && `für ${my.short || my.name} ${scTxt}`, oscTxt && `für ${opp.name} ${oscTxt}`].filter(Boolean).join('; ')}.` : 'Tore bekamen die Zuschauer keine zu sehen.';
  const style = P.walter ? `${my.name} hielt am mutigen Ballbesitzspiel fest, ließ den Ball mit Torwart und Innenverteidigern zirkulieren und kam auf ${P.poss} Prozent Ballbesitz.` : P.poss >= 60 ? `${my.name} hatte mit ${P.poss} Prozent deutlich mehr vom Spiel.` : P.poss <= 40 ? `${my.name} überließ dem Gegner den Ball (${100 - P.poss} Prozent) und lauerte auf Umschaltmomente.` : `Die Partie war über weite Strecken ausgeglichen.`;
  const p3 = `${style} Bei den Schüssen stand es am Ende ${P.sh[0]}:${P.sh[1]}, die Expected Goals lagen bei ${(P.xg[0] || 0).toFixed(1).replace('.', ',')} zu ${(P.xg[1] || 0).toFixed(1).replace('.', ',')}.` + (Math.abs(P.xg[0] - P.xg[1]) < 0.5 ? ' Ein Spiel auf Augenhöhe.' : (P.xg[0] > P.xg[1]) === (P.pts === 3) ? ' Das Ergebnis geht in Ordnung.' : ' Das Ergebnis spiegelt den Spielverlauf nur bedingt wider.');
  const obest = P.obest ? G.players[P.obest[0]] : null; const oBetter = obest && P.obest[1] > (P.best[0] ? P.best[0][1] : 0);
  const p4 = best ? `${oBetter ? `Bester Mann auf dem Platz war ${mdName(obest)} von ${opp.name}. Bei ${my.name} überzeugte am ehesten ` : 'Bester Mann auf dem Platz war '}${mdName(best)} (Note ${mdNoteTxt(P.best[0][1])})${P.red.length ? `, während ${mdName(G.players[P.red[0]])} mit Rot vorzeitig duschen musste` : ''}.` : '';
  const body = [p1, p2, p3, p4]; if (quote) body.push(`${G.manager.name} nach dem Spiel: „${quote}“`);
  const A1 = mdArticle(outlet, 'bericht', pick(heads[r]), `${hC.name} – ${aC.name} ${res}`, body.filter(Boolean), { notes: P.notes });
  mdPost('o:' + outlet, `${A1.h} – der Spielbericht inklusive Noten. 👉 Jetzt lesen ${mdTag(my)}`, { club: my, f: 0.35, art: A1.id });
  }
  // 2. Lokalzeitung
  const lok = `Rundschau ${city}`;
  const lH = r === 'win' ? pick([`Ganz ${city} feiert`, `Daumen hoch für ${my.short || my.name}`, `So geht das!`]) : r === 'draw' ? pick(['Ein Punkt, viele Fragen', 'Licht und Schatten', 'Geteiltes Echo']) : pick(['Enttäuschung im Umfeld', 'Was ist da los?', 'Die Zeit drängt']);
  const fanTxt = (my.fan || 60) > 70 ? 'Die Stimmung im Umfeld ist prächtig.' : (my.fan || 60) < 35 ? 'Die Stimmung im Umfeld ist angespannt, auf den Rängen wurde gepfiffen.' : 'Im Umfeld herrscht abwartende Ruhe.';
  const tbl = typeof umPlace === 'function' ? umPlace(my) : null;
  mdArticle(lok, 'lokal', lH, `${my.name} nach dem ${P.og}:${P.tg} gegen ${opp.name}`, [
    `${fanTxt} ${tbl ? `In der Tabelle steht ${my.name} nun auf Rang ${tbl}.` : ''}`,
    best ? `Viel Lob gab es für ${mdName(best)}, der nach Abpfiff von den Fans gefeiert wurde.` : '',
    P.streakW >= 3 ? `Es war bereits der ${P.streakW}. Sieg in Folge – so eine Serie hat es lange nicht gegeben.` : P.streakL >= 3 ? `Es war die ${P.streakL}. Niederlage in Folge. Der Druck auf ${G.manager.name} steigt.` : '',
    quote ? `Der Trainer sagte: „${quote}“` : `Der Trainer äußerte sich nach dem Spiel nicht ausführlich.`,
  ].filter(Boolean));
  // 3. Boulevard bei besonderen Spielen
  if (P.derby || big || upset || P.red.length || P.kampfFail || P.kampfOk || P.streakL >= 3 || P.streakW >= 4) {
    const o = pick(['Abseits-Blatt', 'Bolzplatz-Bote']); let h, s, b;
    if (P.kampfFail) { h = `Große Klappe, nix dahinter!`; s = `${G.manager.name} kündigte groß an – und dann das`; b = [`Vor dem Spiel tönte es noch kampfeslustig aus dem Lager von ${my.name}. Nach dem ${P.og}:${P.tg} gegen ${opp.name} ist davon nichts mehr übrig.`, `Die Fans reagierten mit Spott. „Erst reden, dann liefern“, schrieb ein Anhänger in den sozialen Netzwerken.`]; }
    else if (P.kampfOk) { h = `Angekündigt – geliefert!`; s = `${G.manager.name} hält Wort`; b = [`Großes Kino in ${city}: Erst die Kampfansage, dann der Sieg gegen ${opp.name}. ${G.manager.name} hat geliefert.`, `Die Fans feiern ihren Trainer – und die Konkurrenz ist gewarnt.`]; }
    else if (P.derby) { h = r === 'win' ? `DERBY-HELDEN!` : r === 'loss' ? `DERBY-DESASTER!` : `Derby ohne Sieger`; s = `${my.name} gegen ${opp.name} ${P.og}:${P.tg}`; b = [r === 'win' ? `Die Stadt gehört ${my.name}! Im Derby gegen ${opp.name} war die Mannschaft von ${G.manager.name} die klar bessere Elf.` : r === 'loss' ? `Schmach in ${city}! Ausgerechnet im Derby versagten bei ${my.name} die Nerven.` : `Viel Feuer auf den Rängen, wenig Ertrag auf dem Rasen.`, best ? `${mdName(best)} stemmte sich dagegen – Note ${mdNoteTxt(P.best[0][1])}.` : ''].filter(Boolean); }
    else if (P.red.length) { const rp = G.players[P.red[0]]; h = `ROT-SÜNDER ${mdLn(rp).toUpperCase()}!`; s = `Platzverweis überschattet das Spiel`; b = [`${mdName(rp)} sah gegen ${opp.name} die Rote Karte – und brachte seine Mannschaft damit in Schwierigkeiten.`, `Ob es intern eine Strafe gibt, ließ ${G.manager.name} offen.`]; }
    else if (P.streakL >= 3) { h = `${P.streakL} Pleiten in Serie!`; s = `Krise bei ${my.name}`; b = [`Die Serie reißt nicht ab: ${my.name} verliert auch gegen ${opp.name}.`, `Im Umfeld wird die Frage lauter, ob ${G.manager.name} noch der Richtige ist.`]; }
    else if (P.streakW >= 4) { h = `${my.short || my.name} im Rausch!`; s = `${P.streakW} Siege in Folge`; b = [`Wer soll ${my.name} stoppen? Auch ${opp.name} war chancenlos.`, `In ${city} wird schon von Höherem geträumt.`]; }
    else if (upset) { h = r === 'win' ? `SENSATION!` : `BLAMAGE!`; s = `${my.name} ${P.og}:${P.tg} gegen ${opp.name}`; b = [r === 'win' ? `Damit hatte niemand gerechnet: ${my.name} schlägt den Favoriten ${opp.name}.` : `Peinlich, peinlich: ${my.name} verliert gegen den krassen Außenseiter ${opp.name}.`]; }
    else { h = r === 'win' ? `TORFESTIVAL!` : `KLATSCHE!`; s = `${P.og}:${P.tg} gegen ${opp.name}`; b = [r === 'win' ? `${my.name} schießt ${opp.name} aus dem Stadion.` : `${my.name} geht gegen ${opp.name} unter. Die Fans sind fassungslos.`]; }
    const A2 = mdArticle(o, 'boul', h, s, b);
    mdPost('o:' + o, `${h} ${s}. ${mdTag(my)}`, { club: my, f: 0.5, art: A2.id });
  }
}
// Zitat aus der Pressekonferenz (falls vorhanden)
function mdQuote(P) {
  const n = G.news.find(x => x.t === 'medien' && x.d >= P.d && /„(.+)“/.test(x.txt) && /Nach dem/.test(x.txt));
  return n ? n.txt.match(/„(.+)“/)[1] : null;
}
// Wochenrückblick der eigenen Liga
function mdRoundup(my) {
  const lid = my.league; const L = G.leagues[lid]; if (!L) return;
  let ri_ = -1; L.rounds.forEach((r, i) => { if (r.d <= G.day && r.d >= G.day - 4 && r.m.every(m => m[2] != null)) ri_ = i; });
  if (ri_ < 0 || G.md.rd[lid] === ri_) return;
  if (L.rounds[ri_].m.some(m => m[0] === my.id || m[1] === my.id) && wday(G.day) !== 0) return; // Montags erscheint die Analyse
  G.md.rd[lid] = ri_;
  const ms = L.rounds[ri_].m; const tb = table(lid);
  const big = ms.slice().sort((a, b) => Math.abs(b[2] - b[3]) - Math.abs(a[2] - a[3]) || (b[2] + b[3]) - (a[2] + a[3]))[0];
  const tg = ms.reduce((s, m) => s + m[2] + m[3], 0);
  const top = typeof scorers === 'function' ? scorers(lid, 3) : [];
  const lead = G.clubs[tb[0].id], last = G.clubs[tb[tb.length - 1].id];
  const lname = typeof lgName === 'function' ? lgName(lid) : lid;
  const body = [
    `Der ${ri_ + 1}. Spieltag der ${lname} brachte ${tg} Tore (${(tg / ms.length).toFixed(1).replace('.', ',')} pro Spiel).`,
    big ? `Das Ergebnis des Spieltags: ${G.clubs[big[0]].name} – ${G.clubs[big[1]].name} ${big[2]}:${big[3]}.` : '',
    `An der Spitze steht ${lead.name} mit ${tb[0].pk} Punkten${tb[1] ? `, ${tb[0].pk - tb[1].pk === 0 ? 'punktgleich mit' : (tb[0].pk - tb[1].pk) + ' Zähler vor'} ${G.clubs[tb[1].id].name}` : ''}. Am Tabellenende: ${last.name}.`,
    top.length ? `In der Torjägerliste führt ${mdName(top[0])} (${G.clubs[top[0].club] ? G.clubs[top[0].club].name : ''}) mit ${top[0].st.g} Treffern.` : '',
  ].filter(Boolean);
  const res = ms.map(m => `${G.clubs[m[0]].short} ${m[2]}:${m[3]} ${G.clubs[m[1]].short}`);
  const ov = typeof brMatchday === 'function' ? (() => { try { return brMatchday(lid, ri_); } catch (e) { console.error(e); return null; } })() : null;
  const A3 = mdArticle('Rasenreport', 'liga', `${ri_ + 1}. Spieltag: Die Analyse`, lname, body, ov ? { ov: ov.rows, eot: ov.eleven } : { res });
  mdPost('liga', `${lname}, ${ri_ + 1}. Spieltag: ${tg} Tore. Spitzenreiter: ${lead.name}. ${big ? `Ergebnis des Tages: ${G.clubs[big[0]].short} ${big[2]}:${big[3]} ${G.clubs[big[1]].short}.` : ''}`, { club: my, f: 0.4, art: A3.id });
}
// Gerüchteküche
function mdRumor(my) {
  const lid = my.league; const L = G.leagues[lid]; if (!L) return;
  const cands = []; for (const cid of L.teams) for (const id of G.clubs[cid].players) { const p = G.players[id]; if (p && !p.loan && age(p, G.season) <= 31 && ovr(p) >= (G.clubs[cid].str || 60) + 2) cands.push(p); }
  if (!cands.length) return;
  const p = pick(cands.sort((a, b) => ovr(b) - ovr(a)).slice(0, 12)); const pc = G.clubs[p.club];
  const bigger = Object.values(G.clubs).filter(c => c.league && c.id !== pc.id && (c.str || 0) > (pc.str || 0) + 3 && !c.par).sort(() => rnd() - 0.5)[0];
  if (!bigger) return;
  const fee = typeof marketValue === 'function' ? marketValue(p) * (1 + rnd() * 0.5) : 0;
  const mine = pc.id === my.id;
  const o = pick(['Abseits-Blatt', 'Bolzplatz-Bote', 'Tribünen-Kurier']);
  const h = pick([`${bigger.short || bigger.name} baggert an ${mdLn(p)}!`, `Poker um ${mdLn(p)}?`, `${mdLn(p)} auf dem Zettel von ${bigger.name}`]);
  mdArticle(o, 'geruecht', h, `Gerüchteküche`, [`Nach Informationen ${MD_OUT[o].st === 'boul' ? 'dieses Blattes' : 'aus gut unterrichteten Kreisen'} beschäftigt sich ${bigger.name} intensiv mit ${mdName(p)} (${age(p, G.season)}, ${p.pos}) von ${pc.name}.`, fee ? `Im Raum steht eine Ablöse von rund ${typeof money === 'function' ? money(Math.round(fee / 1e5) * 1e5) : Math.round(fee)}.` : '', mine ? `Bei ${my.name} dürfte man die Gerüchte nicht gern lesen. Ein Verkauf sei „kein Thema“, heißt es – noch.` : `${pc.name} wollte sich zu den Spekulationen nicht äußern.`].filter(Boolean), { rum: { p: p.id, c: bigger.id } });
  mdPost('trans', `🤫 Hören von ernsthaftem Interesse von ${bigger.name} an ${mdName(p)} (${pc.name}). ${mdTag(pc)} ${mdTag(bigger)}`, { club: pc, f: 0.4 });
  if (mine) { mdPost('f:' + my.id + ':' + ri(0, 3), pick([`Bitte nicht ${mdLn(p)}!! 😩`, `Wenn die Kohle stimmt, lass ihn ziehen.`, `${mdLn(p)} bleibt. Punkt. ${mdTag(my)}`]), { f: 0.15 }); p.hap = clamp(happyOf(p) - (rnd() < 0.3 ? 3 : 0), 1, 99); }
}

// ---------- Selbst posten ----------
const MD_TOPICS = {
  fans: { n: 'Danke an die Fans', ic: '❤️', t: ['Was für eine Unterstützung! Ihr seid der Wahnsinn – danke für alles. {tag} ❤️', 'Ohne euch wären wir nichts. Danke, dass ihr jede Woche alles gebt! {tag}', 'Gänsehaut pur. Danke an jeden einzelnen Fan! 💙 {tag}'] },
  kampf: { n: 'Kampfansage', ic: '⚔️', t: ['{opp}, wir kommen. Und wir kommen, um zu gewinnen. {tag}', 'Nächster Gegner: {opp}. Wir haben Respekt – aber keine Angst. 💪 {tag}', 'Am {tagname} gibt es gegen {opp} nur eine Richtung: drei Punkte! {tag}'] },
  lob: { n: 'Spieler loben', ic: '⭐', t: ['Großes Lob an {pl}! Was er im Training und im Spiel zeigt, ist überragend. {tag}', '{pl} ist für uns unverzichtbar. Weiter so! 👏 {tag}', 'Wer wissen will, was Einstellung heißt, muss {pl} zuschauen. Chapeau! {tag}'] },
  kritik: { n: 'Mannschaft kritisieren', ic: '📢', t: ['Das war zu wenig. Von allen. Ich erwarte eine Reaktion. {tag}', 'Wir müssen uns alle hinterfragen – ich eingeschlossen. So nicht! {tag}', 'Mit so einer Einstellung gewinnt man kein Spiel. Das wird intern deutlich angesprochen. {tag}'] },
  schiri: { n: 'Schiri kritisieren', ic: '🟨', t: ['Ich sage nichts zum Schiedsrichter. Jeder hat es gesehen. {tag}', 'Wieder entscheidet ein Pfiff ein Spiel. Irgendwann muss sich da etwas ändern! {tag}', 'Der VAR schaut sich das alles an – und dann so eine Entscheidung? Unfassbar. {tag}'] },
  transfer: { n: 'Transfer-Teaser', ic: '🤫', t: ['Es tut sich was… 👀 {tag}', 'Bald gibt es Neuigkeiten. Bleibt dran! ✍️ {tag}', 'Wir arbeiten an etwas Großem. Mehr kann ich noch nicht verraten. 🔜 {tag}'] },
  spass: { n: 'Spaß / Meme', ic: '😂', t: ['Montagmorgen, Taktikbesprechung, der Kaffee ist alle. Es wird ein langer Tag. ☕ {tag}', 'Ich habe die Taktiktafel umgedreht. Jetzt verstehe ich auch, warum wir rückwärts gespielt haben. 🙃 {tag}', 'Wenn der Physio sagt „nur leicht verletzt“ und der Spieler fällt sechs Wochen aus. 🤡 {tag}'] },
  frei: { n: 'Eigener Text', ic: '✏️', t: [''] },
};
function mdTopicsFor() {
  const r = myRole(); const ks = ['fans', 'kampf', 'lob', 'kritik', 'schiri', 'spass', 'frei'];
  if (r !== 'trainer') ks.splice(5, 0, 'transfer');
  return ks;
}
function mdTemplate(topic, plId) {
  const my = myClub(); const nm = nextMatchOf(my.id, G.day); const opp = nm ? G.clubs[nm.m[0] === my.id ? nm.m[1] : nm.m[0]] : null;
  const p = plId ? G.players[plId] : null;
  return mdFill(pick(MD_TOPICS[topic].t), { tag: mdTag(my), opp: opp ? opp.name : 'den nächsten Gegner', tagname: nm ? WDL[wday(nm.d)] : 'Wochenende', pl: p ? mdName(p) : 'unseren Spieler' });
}
const MD_POS = ['danke', 'stolz', 'toll', 'super', 'geil', 'liebe', 'gemeinsam', 'glückwunsch', 'freue', 'stark', 'klasse', 'großartig', 'wahnsinn', 'respekt', '❤', '💙', '💪', '👏', 'familie', 'weiter so', 'chapeau'];
const MD_NEG = ['schlecht', 'peinlich', 'enttäusch', 'wut', 'frechheit', 'katastroph', 'versagt', 'blamage', 'zu wenig', 'so nicht', 'unfassbar', 'schande', 'lächerlich', 'erbärmlich', 'skandal'];
const MD_AGR = ['zerlegen', 'weghauen', 'abschießen', 'keine angst', 'platt', 'vernichten', 'wir kommen', 'kampfansage', 'zittern', 'drei punkte', 'gewinnen'];
const MD_REF = ['schiri', 'schiedsrichter', 'var', 'pfiff', 'pfeife'];
function mdSentiment(t) {
  const s = t.toLowerCase(); const c = a => a.reduce((n, w) => n + (s.includes(w) ? 1 : 0), 0);
  return { pos: c(MD_POS), neg: c(MD_NEG), agr: c(MD_AGR), ref: c(MD_REF), len: t.trim().length };
}
// Veröffentlichen: Wirkung auf Fans, Spieler, Vorstand, Gegner
function mdPublish(acc, topic, text, plId) {
  mdInit();
  const my = myClub(); if (!my || !text.trim()) return null;
  const S = mdSentiment(text); const m = 1 / (1 + G.md.spam); G.md.spam += 1;
  let fan = 0, viral = 1, eff = [], tone = 0; // tone: +1 positiv, -1 negativ für Antworten
  const nm = nextMatchOf(my.id, G.day); const opp = nm ? G.clubs[nm.m[0] === my.id ? nm.m[1] : nm.m[0]] : null;
  let T = topic;
  if (T === 'frei') T = S.ref ? 'schiri' : S.agr && opp ? 'kampf' : S.neg > S.pos ? 'kritik' : S.pos ? 'fans' : 'spass';
  const players = my.players.map(id => G.players[id]).filter(Boolean);
  if (T === 'fans') { fan = 1.5; tone = 1; eff.push('Fans freuen sich'); }
  else if (T === 'kampf') {
    fan = 1; tone = 1; if (G.um) { G.um.ownMor += 2 * m; G.um.oppMor += 1.5; }
    if (opp) G.md.kampf = { opp: opp.id, d: G.day };
    eff.push('Mannschaft heiß', opp ? opp.name + ' gewarnt' : 'Gegner gewarnt', 'Bei einer Niederlage gibt es Spott');
  } else if (T === 'lob') {
    const p = G.players[plId] || players.sort((a, b) => (b.st.g || 0) - (a.st.g || 0))[0];
    if (p) { p.hap = clamp(happyOf(p) + 7 * m, 1, 99); for (const q of players) if (q !== p && q.pos === p.pos) q.hap = clamp(happyOf(q) - 1, 1, 99); eff.push(mdLn(p) + ' freut sich', 'Konkurrenten auf seiner Position etwas neidisch'); }
    fan = 0.4; tone = 1;
  } else if (T === 'kritik') {
    for (const q of players) q.hap = clamp(happyOf(q) - 2.5 * m, 1, 99);
    if (G.um) G.um.boardC = clamp(G.um.boardC + 1, 0, 100);
    const lostLately = G.um && G.um.hist[0] && G.um.hist[0].pts === 0;
    fan = lostLately ? 1 : -0.8; tone = lostLately ? 1 : -1; my.mor = clamp(my.mor + (rnd() < 0.5 ? 2 : -2), 10, 95);
    eff.push('Spieler weniger zufrieden', 'Vorstand schätzt klare Worte', lostLately ? 'Fans sehen es genauso' : 'Fans finden es unnötig');
  } else if (T === 'schiri') {
    fan = 2; tone = 1; if (G.um) G.um.boardC = clamp(G.um.boardC - 1, 0, 100);
    if (rnd() < 0.5) { const fine = Math.round((my.league === 'BL1' ? ri(10, 30) : my.league === 'BL2' ? ri(5, 15) : ri(2, 6)) * 1000); my.money -= fine; if (my.ledger) { } news('medien', `Der DFB-Kontrollausschuss ahndet deine Schiedsrichter-Kritik mit einer Geldstrafe von ${money(fine)}.`); eff.push('DFB verhängt Geldstrafe: ' + money(fine)); }
    else eff.push('Kein Nachspiel – diesmal');
    eff.unshift('Fans stehen hinter dir');
  } else if (T === 'transfer') { fan = 1.2; tone = 1; G.md.tease = { d: G.day, ids: my.players.slice() }; eff.push('Fans gespannt', 'Innerhalb von 3 Wochen sollte ein Neuzugang kommen'); }
  else { // Spaß
    const r = rnd(); if (r < 0.3) { viral = 5; fan = 2; eff.push('Geht viral! 🚀'); } else if (r < 0.4) { viral = 0.5; fan = -0.5; tone = -1; eff.push('Eher Fremdscham…'); } else { fan = 0.8; eff.push('Kommt gut an'); } if (tone === 0) tone = 1;
  }
  if (S.neg > S.pos + 1 && T !== 'kritik' && T !== 'schiri') { fan -= 1; tone = -1; }
  fan *= m; my.fan = clamp(my.fan + fan, 3, 99);
  if (m < 0.6) eff.push('Viele Posts in kurzer Zeit – die Wirkung lässt nach');
  const k = acc === 'club' ? 'c:' + my.id : 'me';
  const lk = Math.round(mdLikes(my, (acc === 'club' ? 1.5 : 1) * viral * (0.6 + m * 0.6)) * (1 + Math.max(0, fan) * 0.2));
  const replies = mdReplies(T, tone, opp, plId);
  const P = mdPost(k, text.trim(), { mine: true, lk, r: replies });
  P.eff = eff;
  if (viral > 1) news('medien', `Dein Post geht viral: ${lk.toLocaleString('de-DE')} Likes in wenigen Stunden.`);
  if (T === 'kampf' && opp && rnd() < 0.7) mdPost('c:' + opp.id, pick([`Wir freuen uns auf das Spiel. Auf dem Platz wird abgerechnet. 😉 ${mdTag(opp)}`, `Große Worte aus ${mdCity(my)}. Wir lassen lieber Taten sprechen. ${mdTag(opp)}`, `Danke für die Extra-Motivation! ${mdTag(opp)}`]), { club: opp, f: 0.8 });
  return P;
}
function mdReplies(T, tone, opp, plId) {
  const my = myClub(); const out = []; const n = ri(3, 5);
  const POS = { fans: ['❤️❤️❤️', 'Wir sind immer da! 💪', 'Danke Trainer, du bist einer von uns!', 'Gänsehaut. Genau so!'], kampf: ['JAAA! Lasst sie zittern! 🔥', 'So muss das! Auf geht\'s!', 'Hoffentlich geht das nicht nach hinten los 😅', 'Große Worte… dann liefert auch!'], lob: ['Absolut verdient! 👏', 'Bester Mann im Team, keine Frage.', 'Und was ist mit den anderen? 🤔', 'Unterschreibt ihm einen neuen Vertrag!'], kritik: ['Endlich sagt es mal einer!', 'Richtig so, die Einstellung stimmt nicht.', 'Und was ist mit der Taktik, Trainer? 🙄', 'Klare Worte. Respekt.'], schiri: ['100% Zustimmung. Ein Skandal!', 'Jeder hat es gesehen!', 'Der DFB wird sich freuen… 😬', 'Mimimi. Einfach besser spielen.'], transfer: ['👀👀👀', 'Bitte einen Innenverteidiger!!', 'Ich glaube erst dran, wenn er unterschreibt.', 'HYPE! 🔥'], spass: ['😂😂😂', 'Der Trainer hat Humor, ich liebe es.', 'Bester Trainer-Account der Liga.', 'Ich kann nicht mehr 🤣'] };
  const NEG = ['Kümmer dich lieber um die Taktik.', 'Peinlich. Wirklich.', 'Erst mal Spiele gewinnen, dann posten.', 'Hä? 🤨', 'Social-Media-Praktikant am Werk?'];
  for (let i = 0; i < n; i++) {
    const k = 'f:' + my.id + ':' + ri(0, 3);
    let x = tone >= 0 && rnd() < 0.85 ? pick(POS[T] || POS.spass) : pick(NEG);
    if (k.endsWith(':3') && rnd() < 0.5) x = pick(NEG);
    if (out.some(o => o.x === x)) continue;
    out.push({ k, x, lk: ri(2, 60) });
  }
  if (opp && (T === 'kampf' || rnd() < 0.25)) out.push({ k: 'f:' + opp.id + ':0', x: T === 'kampf' ? pick(['Wir sehen uns auf dem Platz. 😉', 'Screenshot ist gemacht. 📸', 'Hochmut kommt vor dem Fall.']) : pick(['Bei uns läuft es auch nicht besser 😅', 'Grüße aus der Nachbarschaft!']), lk: ri(5, 120) });
  if (G.um && G.um.js.length && rnd() < 0.35) { const ji = ri(0, G.um.js.length - 1); out.push({ k: 'j:' + ji, x: pick(['Darf ich das zitieren?', 'Interessante Aussage. Mehr dazu morgen in der Zeitung.', 'Spannend. Wir bleiben dran.']), lk: ri(10, 80) }); }
  return out;
}
