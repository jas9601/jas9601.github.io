// Kabinenpredigt – Etappe 4: Pressekonferenzen, Spielerzufriedenheit, Gespräche, Fans und Vorstand
'use strict';

// ---------- Grunddaten ----------
const OUTLETS = ['Tribünen-Kurier', 'Sport am Abend', 'Abseits-Blatt', 'FußballWoche digital', 'Stadionecho', 'Bolzplatz-Bote', 'Rasenreport', 'Halbzeit-Magazin'];
const J_TYPES = {
  provokant: { n: 'provokant', ic: '🦊', d: 'sucht die Schlagzeile' },
  freundlich: { n: 'freundlich', ic: '🙂', d: 'wohlwollend, fair' },
  hartnaeckig: { n: 'hartnäckig', ic: '🧐', d: 'hakt nach, lässt nicht locker' },
  boulevard: { n: 'Boulevard', ic: '📸', d: 'liebt Zoff und Emotionen' },
  statistik: { n: 'Zahlenmensch', ic: '📊', d: 'fragt nach Daten und Taktik' },
  lokal: { n: 'Lokalreporter', ic: '🏟️', d: 'nah an Verein und Fans' },
};
function umInit() {
  if (G.um) return;
  const nm = NAMES.DE;
  const types = Object.keys(J_TYPES);
  const my = myClub();
  const city = my ? cityOf(my.id) : 'Heimat';
  const js = [];
  for (let i = 0; i < 6; i++) js.push({ id: i, n: `${pick(nm.f)} ${pick(nm.l).replace(/_/g, ' ')}`, o: i === 5 ? `${city}er Rundschau` : OUTLETS[(i * 3 + ri(0, 7)) % OUTLETS.length], t: i === 5 ? 'lokal' : types[i % 5], rel: 50 });
  G.um = { boardC: 60, js, talks: [], prom: [], pk: {}, ownMor: 0, oppMor: 0, hist: [] };
  for (const id in G.players) { const p = G.players[id]; if (p.hap == null) p.hap = 62; }
  for (const id in G.clubs) { const c = G.clubs[id]; if (c.fan == null) c.fan = 60; }
}
const happyOf = p => p.hap == null ? 62 : p.hap;
const ROLE_SHARE = [0.85, 0.7, 0.45, 0.25, 0.15];

// ---------- Spielerzufriedenheit (wöchentlich, nur eigener Kader) ----------
function teamGamesPlayed(c) { let mx = 0; for (const id of c.players) { const p = G.players[id]; if (p && p.st.mn > mx) mx = p.st.mn; } return mx / 90; }
function hapTarget(p, c) {
  const gp = teamGamesPlayed(c);
  const er = p.prom != null ? p.prom : expRole(p, c);
  let roleFit = 0;
  if (gp >= 3) { const share = clamp(p.st.mn / Math.max(90, gp * 90), 0, 1); roleFit = clamp((share - ROLE_SHARE[er]) * 70, -30, 12); if (p.injD > 0) roleFit = Math.max(roleFit, -5); }
  const perf = p.st.rn >= 3 ? clamp((p.st.rt / p.st.rn - 6.6) * 6, -8, 8) : 0;
  const team = (c.mor - 50) * 0.15;
  const fair = wageFor(p, c); const pay = p.wage < fair * 0.75 ? -8 : p.wage > fair * 1.2 ? 3 : 0;
  const amb = plvl(p) > c.rep + 12 && p.amb > 65 ? -6 : 0; // fühlt sich zu groß für den Verein
  return clamp(62 + roleFit + perf + team + pay + amb, 5, 98);
}
function hapWeek(c) {
  const my = c;
  for (const id of my.players) {
    const p = G.players[id]; if (!p || p.loan) continue;
    if (p.hap == null) p.hap = 62;
    const t = hapTarget(p, my);
    p.hap = Math.round(clamp(p.hap + (t - p.hap) * 0.22, 1, 99) * 10) / 10;
    p.form = clamp(p.form + (p.hap - 60) * 0.03, 5, 95);
    // Unzufriedene bitten um ein Gespräch
    if (p.hap < 40 && !G.um.talks.some(x => x.pid === p.id) && !(p.talkD && G.day - p.talkD < 35)) {
      const gp = teamGamesPlayed(my); const er = p.prom != null ? p.prom : expRole(p, my);
      const share = clamp(p.st.mn / Math.max(90, gp * 90), 0, 1);
      const why = share < ROLE_SHARE[er] - 0.15 ? 'zeit' : p.wage < wageFor(p, my) * 0.75 ? 'geld' : p.critD && G.day - p.critD < 30 ? 'kritik' : plvl(p) > my.rep + 12 ? 'gross' : 'stimmung';
      const rl = myRole(); const coachJob = (rl === 'sd' && !['geld', 'gross', 'kritik'].includes(why)) || (rl === 'board' && why !== 'kritik');
      if (coachJob) { // Einsatzzeit und Stimmung sind Trainersache – das klärt der Trainer selbst
        p.talkD = G.day; p.hap = clamp(p.hap + 3 + (my.coach && my.coach.rep ? (my.coach.rep - 60) / 20 : 0), 1, 99);
        news('gespraech', `${my.coach ? my.coach.fn + ' ' + my.coach.ln : 'Der Trainer'} hat mit ${p.fn} ${p.ln} unter vier Augen gesprochen – ${TALK_WHY[why]}.`);
      } else {
      G.um.talks.push({ pid: p.id, why, d: G.day }); p.talkD = G.day;
      news('gespraech', `${p.fn} ${p.ln} bittet um ein Gespräch – ${TALK_WHY[why]}.`); }
    }
    // Wechselwunsch
    if (p.hap < 26) { p.lowW = (p.lowW || 0) + 1; if (p.lowW >= 3 && !p.wr) { p.wr = true; news('gespraech', `${p.fn} ${p.ln} hat um seine Freigabe gebeten. Er möchte den Verein verlassen.`); } } else { p.lowW = 0; if (p.hap > 45 && p.wr) { p.wr = false; news('gespraech', `${p.fn} ${p.ln} hat seinen Wechselwunsch zurückgezogen.`); } }
  }
  // Versprechen prüfen
  for (const pr of G.um.prom.slice()) {
    const p = G.players[pr.pid]; if (!p || p.club !== my.id) { G.um.prom = G.um.prom.filter(x => x !== pr); continue; }
    if (G.day < pr.until) continue;
    const gp = teamGamesPlayed(my) - pr.gp0; const mn = p.st.mn - pr.mn0;
    const kept = gp < 1 || mn >= gp * 90 * 0.5 || p.injD > 0;
    G.um.prom = G.um.prom.filter(x => x !== pr);
    if (kept) { p.hap = clamp(happyOf(p) + 10, 1, 99); news('gespraech', `${p.fn} ${p.ln} ist zufrieden: Das Versprechen mit der Einsatzzeit wurde eingehalten.`); }
    else { p.hap = clamp(happyOf(p) - 25, 1, 99); my.mor = clamp(my.mor - 4, 10, 95); news('gespraech', `${p.fn} ${p.ln} ist enttäuscht: Das Versprechen auf mehr Einsatzzeit wurde gebrochen. Das spricht sich in der Kabine herum.`); }
  }
}
const TALK_WHY = { zeit: 'er ist unzufrieden mit seiner Einsatzzeit', geld: 'er fühlt sich unterbezahlt', kritik: 'ihn hat deine öffentliche Kritik getroffen', gross: 'er fühlt sich für den Verein zu ambitioniert', stimmung: 'er ist mit der Gesamtsituation unzufrieden' };
const TALK_OPTS = {
  zeit: [['mehr', 'Du bekommst mehr Einsatzzeit – versprochen.'], ['geduld', 'Hab Geduld, deine Chance kommt.'], ['leistung', 'Zeig im Training mehr, dann spielst du.'], ['weg', 'Ich lege dir keine Steine in den Weg, wenn du gehen willst.']],
  geld: [['vertrag', 'Wir setzen uns zeitnah wegen eines neuen Vertrags zusammen.'], ['geduld', 'Leistung zuerst, dann reden wir über Geld.'], ['leistung', 'Du hast einen gültigen Vertrag. Den erfüllst du.'], ['weg', 'Wenn ein passendes Angebot kommt, reden wir.']],
  kritik: [['entschuldigen', 'Das war zu hart, das tut mir leid.'], ['erklaeren', 'Ich wollte dich wachrütteln, nicht vorführen.'], ['leistung', 'Die Kritik war berechtigt. Jetzt liegt es an dir.'], ['weg', 'Wenn dir das nicht passt, kannst du gehen.']],
  gross: [['plan', 'Wir haben große Pläne – und du bist ein wichtiger Teil davon.'], ['geduld', 'Ein Jahr noch, dann sehen wir weiter.'], ['leistung', 'Du bist hier, um zu liefern.'], ['weg', 'Bei einem guten Angebot lassen wir dich ziehen.']],
  stimmung: [['plan', 'Du bist mir wichtig. Was kann ich tun?'], ['geduld', 'Das wird wieder, bleib dran.'], ['leistung', 'Konzentrier dich auf den Fußball.'], ['weg', 'Wenn du wegwillst, sag es offen.']],
};
function doTalk(talk, opt) {
  const p = G.players[talk.pid]; const my = myClub(); if (!p || !my) return '';
  const prof = p.cha >= 65, ego = p.amb >= 70;
  let d = 0, txt = '';
  if (opt === 'mehr') { d = 15; G.um.prom.push({ pid: p.id, until: G.day + 42, mn0: p.st.mn, gp0: teamGamesPlayed(my) }); txt = `${p.fn} ist erleichtert. Du hast ihm mehr Spielzeit versprochen – in sechs Wochen schaut er genau hin.`; }
  else if (opt === 'vertrag') { d = 10; p.wantsC = G.day; txt = `${p.fn} nimmt dich beim Wort. Biete ihm bald einen neuen Vertrag an (Profil › Verlängern).`; G.um.prom.push({ pid: p.id, until: G.day + 60, mn0: p.st.mn, gp0: teamGamesPlayed(my), c: true }); }
  else if (opt === 'geduld') { d = prof ? 6 : -3; txt = prof ? `${p.fn} nickt. Er gibt dir Zeit.` : `${p.fn} wirkt nicht überzeugt. „Geduld hatte ich lange genug.“`; }
  else if (opt === 'leistung') { d = prof ? 5 : ego ? -12 : -6; if (prof) p.form = clamp(p.form + 8, 5, 95); txt = prof ? `${p.fn} nimmt die Ansage an und will sich reinhängen.` : `${p.fn} verlässt verärgert den Raum.`; }
  else if (opt === 'entschuldigen') { d = 14; my.mor = clamp(my.mor - 1, 10, 95); txt = `${p.fn} schätzt die Entschuldigung. Die Sache ist für ihn erledigt.`; }
  else if (opt === 'erklaeren') { d = prof ? 10 : 4; txt = `${p.fn} versteht deinen Ansatz${prof ? ' und will es dir zeigen' : ', ganz verziehen hat er aber nicht'}.`; }
  else if (opt === 'plan') { d = 8 + (p.loy > 60 ? 4 : 0); txt = `${p.fn} fühlt sich wertgeschätzt.`; }
  else if (opt === 'weg') { d = 8; p.tl = true; p.wr = true; txt = `${p.fn} bedankt sich für die Offenheit. Er steht jetzt auf der Transferliste.`; }
  p.hap = clamp(happyOf(p) + d, 1, 99);
  G.um.talks = G.um.talks.filter(x => x !== talk);
  return txt;
}

// ---------- Fans und Vorstand ----------
function expPts(my, opp, home) { return clamp(1.35 + (strNow(my) - strNow(opp)) * 0.09 + (home ? 0.3 : -0.3), 0.25, 2.7); }
function strNow(c) { const a = c.players.map(i => G.players[i]).filter(Boolean).map(ovr).sort((x, y) => y - x).slice(0, 11); return a.length ? a.reduce((s, v) => s + v, 0) / a.length : c.str; }
function isDerby(a, b) { return isDerbyGeo(a, b) || (typeof rivOf === 'function' && rivOf(a, b) >= 8); }
function isDerbyGeo(a, b) { if (!a || !b || a.land !== 'DE' || b.land !== 'DE') return false; const d = kmDist(coordOf(a), coordOf(b)); return d < 70 || (a.region && a.region === b.region && d < 140 && Math.min(capOf(a), capOf(b)) > 25); }
function umAfterMatch(res) {
  if (!G.um) umInit();
  const my = myClub(); if (!my) return;
  const home = res.h === my.id; const og = home ? res.hg : res.ag, tg = home ? res.ag : res.hg;
  const opp = G.clubs[home ? res.a : res.h];
  const pts = og > tg ? 3 : og === tg ? 1 : 0; const E = expPts(my, opp, home);
  const derby = isDerby(my, opp);
  const I = (my.tc && my.tc.ins) || {};
  const style = (I.press >= 65 || I.tempo >= 65 || I.geduld >= 75 || I.frei >= 70) ? 0.6 : (I.press <= 25 && I.line <= 30) ? -0.8 : 0;
  let d = (pts - E) * 5 + (og - tg) * 0.6 + (og >= 3 ? 1 : 0) + (pts >= 1 ? style : style * 0.5);
  if (derby) d *= 1.6;
  d *= d > 0 ? clamp((100 - my.fan) / 45, 0.1, 1) : clamp(my.fan / 45, 0.1, 1); // je extremer die Stimmung, desto träger
  my.fan = Math.round(clamp(my.fan + d + (60 - my.fan) * 0.07, 3, 99) * 10) / 10;
  { let db = (pts - E) * 2.6 + (my.fan - 60) / 60; db *= db > 0 ? clamp((100 - G.um.boardC) / 45, 0.1, 1) : clamp(G.um.boardC / 45, 0.15, 1); G.um.boardC = Math.round(clamp(G.um.boardC + db + (60 - G.um.boardC) * 0.04, 0, 100) * 10) / 10; }
  my.mor = clamp(my.mor + (pts - E) * 3, 10, 95);
  for (const id of my.players) { const p = G.players[id]; if (p) p.hap = clamp(happyOf(p) + (pts - E) * 0.8, 1, 99); }
  G.um.pk.post = { key: res.d + ':' + res.h, done: false, d: G.day, og, tg, opp: opp.id, home, derby, E, pts };
  G.um.hist.unshift({ d: G.day, pts, og, tg, opp: opp.id }); if (G.um.hist.length > 10) G.um.hist.length = 10;
  if (derby) news('fans', pts === 3 ? `Derbysieg! Die Fans feiern den Erfolg gegen ${opp.name} noch lange nach Abpfiff.` : pts === 0 ? `Derbyniederlage gegen ${opp.name} – die Fans sind bedient.` : `Unentschieden im Derby gegen ${opp.name}. Keiner ist richtig glücklich.`);
  if (my.fan < 25 && rnd() < 0.5) news('fans', 'Pfiffe und Transparente: Die Fans sind mit der Entwicklung unzufrieden.');
}
function umPlace(c) { if (!c.league) return null; const tb = table(c.league); if (!tb.some(t => t.sp > 0)) return null; return tb.findIndex(t => t.id === c.id) + 1; }
function targetPlace(c) { const L = G.leagues[c.league]; if (!L) return 9; const arr = L.teams.map(id => G.clubs[id]).sort((a, b) => b.str - a.str); return arr.indexOf(c) + 1; }
function umMonth(m) {
  if (!G.um) return;
  const my = myClub(); if (!my) return;
  const pl = umPlace(my); const tp = targetPlace(my);
  if (pl) G.um.boardC = clamp(G.um.boardC + clamp((tp - pl) * 0.7, -4, 4), 0, 100);
  if (my.money < -0.1 * (my.erev || 1)) G.um.boardC = clamp(G.um.boardC - 2, 0, 100);
  if (my.fan < 30) G.um.boardC = clamp(G.um.boardC - 1.5, 0, 100);
  G.um.boardC = clamp(G.um.boardC + (60 - G.um.boardC) * 0.04, 0, 100);
  if (G.um.boardC < 20 && myRole() !== 'board') news('wichtig', 'Der Vorstand ist alarmiert: Das Vertrauen in deine Arbeit ist auf einem Tiefpunkt. Es braucht schnell Ergebnisse.');
  // Entlassung
  const games = teamGamesPlayed(my);
  if (!G.settings.noFire && myRole() !== 'board' && G.um.boardC < 8 && games >= 8) {
    news('wichtig', `${my.name} trennt sich von dir. Der Vorstand begründet die Entscheidung mit der sportlichen Entwicklung. Such dir einen neuen Verein.`);
    G.um.fired = (G.um.fired || 0) + 1; G.um.boardC = 55; G.jobs[0].club = null;
  }
}
function umDay() {
  if (!G.um) umInit();
  const my = myClub(); if (!my) return;
  if (wday(G.day) === 0) hapWeek(my);
  // Pressekonferenz nach dem Spiel nicht gemacht? Folgen beim nächsten Tag
  const pp = G.um.pk.post; if (pp && !pp.done && G.day > pp.d && (myRole() === 'trainer' || myRole() === 'both')) { pp.done = true; pkSkip('post'); }
}
function pkSkip(phase) {
  G.um.js.forEach(j => j.rel = clamp(j.rel - 4, 0, 100)); G.um.boardC = clamp(G.um.boardC - 1, 0, 100);
  news('medien', phase === 'pre' ? 'Der Trainer ließ die Pressekonferenz vor dem Spiel ausfallen. Die Journalisten sind verstimmt.' : 'Nach dem Spiel kein Wort vom Trainer – die Pressekonferenz fiel aus. Die Medien reagieren verärgert.');
}
// Moral im Spiel: Zufriedenheit, Teamstimmung, Pressekonferenz, Fans (Heimvorteil)
function umMatchMods(M) {
  if (!G.um) return;
  const my = myClub(); if (!my) return;
  const side = M.h === my.id ? 0 : M.a === my.id ? 1 : -1; if (side < 0) return;
  for (const m of M.T[side].pl) m.mor = clamp(m.mor + (happyOf(m.p) - 60) / 220 + (my.mor - 60) / 300 + G.um.ownMor * 0.03, -1, 1);
  for (const m of M.T[1 - side].pl) m.mor = clamp(m.mor + G.um.oppMor * 0.03, -1, 1);
  if (side === 0) for (const m of M.T[0].pl) m.hb = 1.012 + 0.025 * my.fan / 100;
  G.um.ownMor = 0; G.um.oppMor = 0;
}

// ---------- Pressekonferenzen ----------
// Kontext für Fragen
function pkCtx(phase) {
  const my = myClub(); const c = { my, phase };
  if (phase === 'pre') {
    const nm = nextMatchOf(my.id, G.day); if (!nm) return null;
    const opp = G.clubs[nm.m[0] === my.id ? nm.m[1] : nm.m[0]];
    c.opp = opp; c.home = nm.m[0] === my.id; c.derby = isDerby(my, opp); c.E = expPts(my, opp, c.home);
    c.key = nm.d + ':' + nm.m[0];
  } else { const pp = G.um.pk.post; if (!pp) return null; c.opp = G.clubs[pp.opp]; c.og = pp.og; c.tg = pp.tg; c.pts = pp.pts; c.E = pp.E; c.derby = pp.derby; c.key = pp.key; c.home = pp.home; }
  c.pl = umPlace(my); c.tp = targetPlace(my);
  const h = G.um.hist.slice(0, 5); c.serie = h.length >= 3 && h.slice(0, 3).every(x => x.pts === 3) ? 'sieg' : h.length >= 3 && h.slice(0, 3).every(x => x.pts === 0) ? 'nieder' : h.length >= 4 && h.slice(0, 4).every(x => x.pts < 3) ? 'flaute' : '';
  const sq = my.players.map(i => G.players[i]).filter(Boolean);
  c.inj = sq.filter(p => p.injD > 0).sort((a, b) => ovr(b) - ovr(a));
  c.unhappy = sq.filter(p => happyOf(p) < 38).sort((a, b) => ovr(b) - ovr(a))[0] || null;
  c.wr = sq.find(p => p.wr) || null;
  c.newp = (G.tlog || []).filter(t => t.t === my.id && G.day - t.d < 30 && t.fee > 0).map(t => G.players[t.pid]).filter(Boolean)[0] || null;
  const last = G.last && (G.last.h === my.id || G.last.a === my.id) ? G.last : null;
  if (last && phase === 'post') {
    const rs = Object.entries(last.ratings).filter(([id]) => G.players[id] && G.players[id].club === my.id).sort((a, b) => b[1] - a[1]);
    c.best = rs[0] ? G.players[rs[0][0]] : null; c.worst = rs.length ? G.players[rs[rs.length - 1][0]] : null; c.worstN = rs.length ? rs[rs.length - 1][1] : 6;
    c.red = last.ev.find(e => e.t === 'red' && G.players[e.p] && G.players[e.p].club === my.id) || null;
    c.late = last.ev.some(e => e.t === 'goal' && e.m >= 85);
    c.scorer = last.ev.filter(e => e.t === 'goal' && G.players[e.p] && G.players[e.p].club === my.id).map(e => G.players[e.p])[0] || null;
  }
  c.press = G.um.boardC < 30; c.fanLow = my.fan < 35; c.fanHigh = my.fan > 80;
  const I = my.tc && my.tc.ins || {}; c.walter = I.frei >= 75 || I.geduld >= 80; c.defensive = I.press <= 30 && I.line <= 35;
  return c;
}
// Fragen: Bedingung, Text, Antworten [Text, Ton, Wirkung]
// Wirkung: t = Team, f = Fans, b = Vorstand, m = Medien, o = Gegner, p = [Spieler, Delta]
const T_ = (txt, tone, e) => ({ txt, tone, e: e || {} });
const PKQ = [
  // vor dem Spiel
  { ph: 'pre', w: 3, c: x => x.E < 0.9, q: x => `${x.opp.name} gilt als klarer Favorit. Was rechnen Sie sich aus?`, a: x => [T_('Wir fahren nicht hin, um zu verlieren. Jeder ist schlagbar.', 'selbstbewusst', { t: 2, f: 1, o: 1 }), T_(`Wir sind krasser Außenseiter, aber wir werden alles geben.`, 'bescheiden', { o: -1, b: 0.5 }), T_(`Die sollen erst mal zeigen, dass sie besser sind.`, 'angriffslustig', { t: 3, f: 2, o: 3, m: 1, b: -0.5 }), T_('Wir schauen nur auf uns.', 'ausweichend', { m: -1 })] },
  { ph: 'pre', w: 3, c: x => x.E > 1.9, q: x => `Gegen ${x.opp.name} zählt doch nur ein Sieg, oder?`, a: x => [T_('Wir wollen die drei Punkte, ganz klar.', 'selbstbewusst', { t: 1, f: 1 }), T_('Es gibt keine leichten Spiele. Wir nehmen den Gegner ernst.', 'bescheiden', { t: 1, o: -1, b: 0.5 }), T_('Wenn wir unser Spiel durchziehen, gewinnen wir deutlich.', 'angriffslustig', { t: 1, f: 2, o: 2, m: 1 }), T_('Fragen Sie mich nach dem Spiel.', 'ausweichend', { m: -1 })] },
  { ph: 'pre', w: 6, c: x => x.derby, q: x => `Derby gegen ${x.opp.name}! Was bedeutet Ihnen dieses Spiel?`, a: x => [T_('Für die Fans ist es das Spiel des Jahres – und für uns auch.', 'selbstbewusst', { t: 2, f: 3 }), T_('Es sind auch nur drei Punkte.', 'ausweichend', { f: -3, m: -1 }), T_(`Wir wollen zeigen, wer die Nummer eins in der Region ist.`, 'angriffslustig', { t: 3, f: 4, o: 3, m: 2 }), T_('Wir haben großen Respekt vor dem Gegner.', 'bescheiden', { f: -1, o: -1 })] },
  { ph: 'pre', w: 4, c: x => x.serie === 'nieder' || x.serie === 'flaute', q: x => `Seit Wochen läuft es nicht. Wie wollen Sie die Wende schaffen?`, a: x => [T_('Die Mannschaft arbeitet hart, der Knoten platzt bald.', 'schuetzend', { t: 2, b: -0.5 }), T_('Jeder muss sich hinterfragen – ich zuerst.', 'bescheiden', { t: 1, b: 1, m: 1 }), T_('Einige Spieler sind nicht bei hundert Prozent. Das muss sich ändern.', 'kritisch', { t: -2, b: 1, m: 1 }), T_('Krise? Ich sehe keine Krise.', 'ausweichend', { m: -2, f: -1 })] },
  { ph: 'pre', w: 4, c: x => x.serie === 'sieg', q: x => `Die Serie hält. Wird man langsam übermütig?`, a: x => [T_('Wir bleiben demütig und arbeiten weiter.', 'bescheiden', { t: 1, b: 1 }), T_('Wir sind gerade schwer zu schlagen, das wissen alle.', 'selbstbewusst', { t: 2, f: 2, o: 1 }), T_('Übermut? Nicht bei mir in der Kabine.', 'humorvoll', { t: 1, m: 1 })] },
  { ph: 'pre', w: 4, c: x => x.press, q: x => `Man hört, Ihr Stuhl wackelt. Wie gehen Sie damit um?`, a: x => [T_('Ich konzentriere mich auf meine Arbeit. Alles andere ist Gerede.', 'selbstbewusst', { m: -1, t: 1 }), T_('Ich weiß, dass wir liefern müssen. Ich übernehme Verantwortung.', 'bescheiden', { b: 2, m: 1 }), T_('Wer so etwas streut, hat keine Ahnung vom Fußball.', 'angriffslustig', { m: -3, b: -2, f: 1 })] },
  { ph: 'pre', w: 3, c: x => x.inj.length >= 2, q: x => `${x.inj.length} Spieler fehlen, darunter ${x.inj[0].fn} ${x.inj[0].ln}. Wie wollen Sie das auffangen?`, a: x => [T_('Wir haben einen breiten Kader. Jetzt kommen andere zum Zug.', 'selbstbewusst', { t: 2 }), T_('Das tut weh, keine Frage. Aber Ausreden gibt es nicht.', 'bescheiden', { b: 0.5 }), T_('Es ist ärgerlich, wie oft wir Pech haben.', 'ausweichend', { t: -1, m: -1 })] },
  { ph: 'pre', w: 3, c: x => !!x.unhappy, q: x => `Stimmt es, dass ${x.unhappy.fn} ${x.unhappy.ln} unzufrieden ist?`, a: x => [T_(`${x.unhappy.ln} ist ein wichtiger Spieler. Wir sprechen intern miteinander.`, 'schuetzend', { p: [x.unhappy, 6], m: -0.5 }), T_('Wer spielen will, muss sich im Training anbieten.', 'kritisch', { p: [x.unhappy, -8], t: -1, m: 1, crit: x.unhappy }), T_('Kein Kommentar zu Kabinenthemen.', 'ausweichend', { m: -1 })] },
  { ph: 'pre', w: 3, c: x => !!x.wr, q: x => `${x.wr.fn} ${x.wr.ln} will weg. Lassen Sie ihn ziehen?`, a: x => [T_('Er hat einen Vertrag. Den wird er erfüllen.', 'selbstbewusst', { p: [x.wr, -6], b: 1 }), T_('Wenn das Angebot passt, reden wir.', 'bescheiden', { p: [x.wr, 6] }), T_('Darüber spreche ich nicht öffentlich.', 'ausweichend', { m: -1 })] },
  { ph: 'pre', w: 3, c: x => !!x.newp, q: x => `Wie weit ist Neuzugang ${x.newp.fn} ${x.newp.ln}?`, a: x => [T_('Er hat sich super eingefügt und wird uns sofort helfen.', 'selbstbewusst', { p: [x.newp, 5], f: 1 }), T_('Er braucht noch etwas Zeit, das ist normal.', 'bescheiden', { p: [x.newp, -1] }), T_('Er muss sich erst an unser Niveau gewöhnen.', 'kritisch', { p: [x.newp, -7], crit: x.newp, m: 1 })] },
  { ph: 'pre', w: 3, c: x => x.walter, q: x => `Kritiker sagen, Ihr Positionsspiel sei zu riskant. Was entgegnen Sie?`, a: x => [T_('Wir haben eine klare Idee. Davon rücken wir nicht ab.', 'selbstbewusst', { t: 2, f: 1 }), T_('Wir passen Details an, aber der Weg stimmt.', 'bescheiden', { b: 1 }), T_('Wer Angst vor Risiko hat, sollte Schach spielen.', 'humorvoll', { m: 2, f: 1 })] },
  { ph: 'pre', w: 3, c: x => x.defensive, q: x => `Die Fans wünschen sich mutigeren Fußball. Bleibt es bei der Defensivtaktik?`, a: x => [T_('Ergebnisse zählen. Wir spielen, was uns Punkte bringt.', 'selbstbewusst', { f: -2, b: 1 }), T_('Ich verstehe die Fans. Wir wollen mutiger werden.', 'bescheiden', { f: 2 }), T_('Schön spielen und absteigen – das wäre die Alternative.', 'angriffslustig', { f: -1, m: 1 })] },
  { ph: 'pre', w: 2, c: x => x.pl && x.pl <= 3, q: x => `Platz ${x.pl} – ist da mehr drin?`, a: x => [T_('Wir wollen ganz oben angreifen.', 'selbstbewusst', { t: 2, f: 2, b: 1 }), T_('Wir genießen den Moment, schauen aber von Spiel zu Spiel.', 'bescheiden', { t: 1 }), T_('Tabellen lese ich erst im Mai.', 'humorvoll', { m: 1 })] },
  { ph: 'pre', w: 2, c: x => x.pl && x.pl > x.tp + 4, q: x => `Platz ${x.pl} ist weit hinter den Erwartungen. Woran liegt's?`, a: x => [T_('Wir sind unter unseren Möglichkeiten, das ist klar.', 'bescheiden', { b: 1, t: 0 }), T_('Wir hatten viel Pech. Die Leistungen stimmen.', 'schuetzend', { t: 1, b: -1 }), T_('Manche Spieler müssen endlich liefern.', 'kritisch', { t: -2, b: 1, m: 1 })] },
  { ph: 'pre', w: 2, c: x => true, q: x => `Wie schätzen Sie ${x.opp.name} ein?`, a: x => [T_('Eine gute Mannschaft mit klaren Abläufen. Wir sind vorbereitet.', 'bescheiden', { b: 0.5 }), T_('Wenn wir unser Spiel durchbringen, gewinnen wir.', 'selbstbewusst', { t: 1, o: 1 }), T_('Die haben Schwächen, und die werden wir ausnutzen.', 'angriffslustig', { t: 2, o: 2, m: 1 })] },
  { ph: 'pre', w: 2, c: x => true, q: x => `Gibt es personelle Überraschungen?`, a: x => [T_('Lassen Sie sich überraschen.', 'humorvoll', { m: 0.5 }), T_('Die Elf steht. Mehr verrate ich nicht.', 'ausweichend', { m: -0.5 }), T_('Wer im Training überzeugt, spielt. So einfach ist das.', 'selbstbewusst', { t: 1 })] },
  { ph: 'pre', w: 2, c: x => x.fanLow, q: x => `Die Fans pfeifen zuletzt. Was sagen Sie ihnen?`, a: x => [T_('Ich verstehe den Frust. Wir zahlen das zurück.', 'bescheiden', { f: 3 }), T_('Wir brauchen die Fans gerade jetzt hinter uns.', 'schuetzend', { f: 1, t: 1 }), T_('Pfiffe helfen niemandem.', 'kritisch', { f: -3, m: 1 })] },
  // nach dem Spiel
  { ph: 'post', w: 4, c: x => x.pts === 3, q: x => `Sieg gegen ${x.opp.name}. Ihr Fazit?`, a: x => [T_('Eine starke Mannschaftsleistung. Ich bin stolz auf die Jungs.', 'schuetzend', { t: 2, f: 1 }), T_('Gewonnen, aber wir haben noch viel Luft nach oben.', 'bescheiden', { t: 0, b: 1 }), T_('So spielt eine Mannschaft, die weiß, was sie will.', 'selbstbewusst', { t: 2, f: 2, m: 1 })] },
  { ph: 'post', w: 4, c: x => x.pts === 0, q: x => `Niederlage gegen ${x.opp.name}. Was ist schiefgelaufen?`, a: x => [T_('Das geht auf meine Kappe.', 'bescheiden', { t: 2, b: -0.5, m: 1 }), T_('Wir waren nicht bissig genug. Das muss jeder Einzelne analysieren.', 'kritisch', { t: -2, b: 1 }), T_('Wir waren besser, aber haben uns nicht belohnt.', 'schuetzend', { t: 1, m: -1 }), T_('Der Schiedsrichter hat heute auch nicht geholfen.', 'angriffslustig', { m: 1, b: -1, f: 1 })] },
  { ph: 'post', w: 4, c: x => x.pts === 1, q: x => `Unentschieden – gewonnener oder verlorener Punkt?`, a: x => [T_(x.E > 1.5 ? 'Zwei verlorene Punkte, ganz klar.' : 'Ein gewonnener Punkt, mit dem wir leben können.', 'bescheiden', { b: 0.5 }), T_('Wir hätten gewinnen müssen.', 'selbstbewusst', { t: 1, f: 1 }), T_('Am Ende ist es gerecht.', 'ausweichend', { m: -0.5 })] },
  { ph: 'post', w: 4, c: x => x.og - x.tg >= 3, q: x => `${x.og}:${x.tg}! War das die beste Saisonleistung?`, a: x => [T_('Das war schon sehr ordentlich. Aber wir bleiben am Boden.', 'bescheiden', { t: 1, b: 1 }), T_('Wenn wir so spielen, kann uns niemand stoppen.', 'selbstbewusst', { t: 2, f: 3, m: 1 })] },
  { ph: 'post', w: 4, c: x => x.tg - x.og >= 3, q: x => `${x.og}:${x.tg} – ein Debakel. Haben Sie die Mannschaft noch?`, a: x => [T_('Selbstverständlich. Wir stehen das gemeinsam durch.', 'schuetzend', { t: 2, b: -1 }), T_('So eine Leistung darf sich nicht wiederholen. Ich erwarte eine Reaktion.', 'kritisch', { t: -1, b: 1, f: 1 }), T_('Ich übernehme die volle Verantwortung.', 'bescheiden', { b: 1, m: 1, t: 1 })] },
  { ph: 'post', w: 3, c: x => x.best, q: x => `${x.best.fn} ${x.best.ln} war heute überragend. Ein Wort zu ihm?`, a: x => [T_(`${x.best.ln} hat ein großartiges Spiel gemacht. Er ist auf einem super Weg.`, 'schuetzend', { p: [x.best, 6] }), T_('Ich hebe ungern Einzelne hervor. Das war Teamarbeit.', 'bescheiden', { t: 1, p: [x.best, -1] }), T_(`Er kann noch viel mehr. Ich erwarte das jede Woche.`, 'kritisch', { p: [x.best, x.best.cha > 65 ? 3 : -3] })] },
  { ph: 'post', w: 3, c: x => x.worst && x.worstN < 5.6, q: x => `${x.worst.fn} ${x.worst.ln} hatte einen schwachen Tag. Ihr Urteil?`, a: x => [T_('Jeder hat mal einen schlechten Tag. Ich stehe hinter ihm.', 'schuetzend', { p: [x.worst, 8], t: 1 }), T_('Das war zu wenig. Das weiß er selbst.', 'kritisch', { p: [x.worst, -8], crit: x.worst, m: 1 }), T_('Einzelkritik gibt es bei mir intern.', 'ausweichend', { p: [x.worst, 2] })] },
  { ph: 'post', w: 4, c: x => x.red, q: x => `Die Rote Karte gegen ${G.players[x.red.p].ln} – war die berechtigt?`, a: x => [T_('Die Szene muss ich mir noch einmal ansehen.', 'ausweichend', { m: -0.5 }), T_('Dumme Aktion, die uns viel gekostet hat.', 'kritisch', { p: [G.players[x.red.p], -8], crit: G.players[x.red.p] }), T_('Völlig überzogen vom Schiedsrichter.', 'angriffslustig', { p: [G.players[x.red.p], 5], m: 1, b: -0.5 })] },
  { ph: 'post', w: 3, c: x => x.late, q: x => `Ein Tor in der Schlussphase – Wahnsinn oder Nervenkitzel pur?`, a: x => [T_('Das zeigt die Moral dieser Mannschaft.', 'schuetzend', { t: 2, f: 1 }), T_('Fußball ist nichts für schwache Nerven.', 'humorvoll', { m: 1, f: 1 })] },
  { ph: 'post', w: 3, c: x => x.derby, q: x => `Wie fühlt sich dieses Derby an?`, a: x => [T_(x.pts === 3 ? 'Großartig – das ist für unsere Fans!' : 'Bitter. Wir wissen, was das für die Fans bedeutet.', 'schuetzend', { f: x.pts === 3 ? 3 : 2 }), T_(x.pts === 3 ? 'Wir haben gezeigt, wer hier das Sagen hat.' : 'Das Rückspiel wird eine andere Geschichte.', 'angriffslustig', { f: 3, m: 2, t: 1 })] },
  { ph: 'post', w: 2, c: x => !!x.scorer, q: x => `${x.scorer.fn} ${x.scorer.ln} hat getroffen. Wie wichtig ist er für Sie?`, a: x => [T_(`Sehr wichtig. Er arbeitet unglaublich hart.`, 'schuetzend', { p: [x.scorer, 5] }), T_('Tore sind sein Job. Er soll so weitermachen.', 'selbstbewusst', { p: [x.scorer, 2] })] },
  { ph: 'post', w: 2, c: x => true, q: x => `Wie geht es jetzt weiter?`, a: x => [T_('Regenerieren, analysieren, nächstes Spiel.', 'bescheiden', { b: 0.5 }), T_('Wir wollen nachlegen.', 'selbstbewusst', { t: 1, f: 1 }), T_('Erst mal ein Bier – dann sehen wir weiter.', 'humorvoll', { m: 1, b: -0.5 })] },
];
const TONES = { selbstbewusst: '💪 Selbstbewusst', bescheiden: '🙏 Bescheiden', angriffslustig: '🔥 Angriffslustig', schuetzend: '🛡️ Mannschaft schützen', kritisch: '🗯️ Kritisch', humorvoll: '😄 Humorvoll', ausweichend: '🤐 Ausweichend' };
// Wirkung des Tons bei eigener Antwort
const TONE_E = { selbstbewusst: { t: 1.5, f: 1, o: 1 }, bescheiden: { b: 0.5, o: -1 }, angriffslustig: { t: 2, f: 2, o: 2, m: 1, b: -0.5 }, schuetzend: { t: 2 }, kritisch: { t: -2, b: 0.5, m: 1 }, humorvoll: { m: 1.5, t: 0.5 }, ausweichend: { m: -1 } };
function pkStart(phase) {
  const x = pkCtx(phase); if (!x) return null;
  const pool = PKQ.filter(q => q.ph === phase && q.c(x));
  const qs = [];
  while (qs.length < 3 && pool.length) { const q = pickW(pool, q => q.w); pool.splice(pool.indexOf(q), 1); qs.push(q); }
  const js = G.um.js.slice().sort(() => rnd() - 0.5);
  return { phase, x, items: qs.map((q, i) => ({ q, j: js[i % js.length], text: q.q(x), ans: q.a(x) })), i: 0, out: [], quotes: [] };
}
function pkApply(S, e, tone, quote, j) {
  const my = myClub(); const typ = j ? j.t : '';
  const amp = typ === 'boulevard' || typ === 'provokant' ? 1.3 : 1;
  if (e.t) { my.mor = clamp(my.mor + e.t * 1.0, 10, 95); for (const id of my.players) { const p = G.players[id]; if (p) p.hap = clamp(happyOf(p) + e.t * 0.6, 1, 99); } if (S.phase === 'pre') G.um.ownMor += e.t; }
  if (e.f) my.fan = clamp(my.fan + e.f * amp * 0.5, 3, 99);
  if (e.b) G.um.boardC = clamp(G.um.boardC + e.b, 0, 100);
  if (e.o && S.phase === 'pre') G.um.oppMor += e.o;
  if (e.m && j) j.rel = clamp(j.rel + e.m * 4, 0, 100);
  if (e.p && e.p[0]) { const p = e.p[0]; p.hap = clamp(happyOf(p) + e.p[1], 1, 99); }
  if (e.crit) e.crit.critD = G.day;
  S.quotes.push({ quote, tone, j, own: !!e.own });
}
function pkFinish(S) {
  const my = myClub(); const x = S.x;
  const q = S.quotes.find(z => z.own) || S.quotes.find(z => z.tone === 'angriffslustig' || z.tone === 'kritisch') || S.quotes.find(z => z.tone !== 'ausweichend') || S.quotes[0];
  if (q) {
    const j = q.j; const short = q.quote.length > 140 ? q.quote.slice(0, 137) + '…' : q.quote;
    news('medien', `${j ? j.o : 'Presse'}: ${S.phase === 'pre' ? `Vor dem Spiel gegen ${x.opp.name}` : `Nach dem ${x.og}:${x.tg} gegen ${x.opp.name}`} sagt ${G.manager.name}: „${short}“`);
  }
  if (S.phase === 'pre') G.um.pk.pre = { key: x.key, done: true };
  else if (G.um.pk.post) G.um.pk.post.done = true;
}
function pkPreOpen() { const my = myClub(); if (!my || !G.um) return false; if (!(myRole() === 'trainer' || myRole() === 'both')) return false; const nm = nextMatchOf(my.id, G.day); if (!nm || nm.d !== G.day) return false; const key = nm.d + ':' + nm.m[0]; return !(G.um.pk.pre && G.um.pk.pre.key === key); }
function pkPostOpen() { return !!(G.um && G.um.pk.post && !G.um.pk.post.done && (myRole() === 'trainer' || myRole() === 'both')); }
function pkPreSkipIfOpen() { if (pkPreOpen()) { const nm = nextMatchOf(myClub().id, G.day); G.um.pk.pre = { key: nm.d + ':' + nm.m[0], done: false }; pkSkip('pre'); } }
