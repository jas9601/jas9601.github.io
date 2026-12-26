// Kabinenpredigt – Schule: Deine früheren Spieler werden Trainer, tragen deine Handschrift weiter und stehen dir irgendwann gegenüber.
// Dazu die Mentoren: Routiniers prägen Talente, und wer mit wem groß wurde, zählt noch Jahre später.
'use strict';
/* p.um = Saisons unter dir · p.ur = Verhältnis zu dir (-50 … 50) · p.zv = [Nummer, Name] des Ziehvaters
   s.sch = { n Saisons unter dir, r Verhältnis, st übernommener Stil (oder null), c dein damaliger Verein, b [S, U, N] deine Bilanz gegen ihn, d letztes Duell } */
const schOk = () => !!(myClub() && !zsAn());
const schCoach = () => ['trainer', 'both'].includes(myRole());
const schNm = s => `${s.fn} ${s.ln}`;

// Welcher Schule ähnelt eine Taktik am meisten?
function schStil(c) {
  const I = c && c.tc && c.tc.ins; if (!I) return 'pragmatisch'; let b = 'pragmatisch', bd = 1e9;
  for (const k in STYLES) { const J = STYLES[k].ins; let d = 0; for (const q of ['press', 'line', 'tempo', 'width', 'pass', 'rot']) d += Math.pow(((I[q] == null ? 50 : I[q]) - (J[q] == null ? 50 : J[q])) / 100, 2); if (d < bd) { bd = d; b = k; } } return b;
}
// 1. Juni: Eine Saison unter dir verbindet, im Guten wie im Schlechten
function schSaison() {
  if (!schOk()) return; const my = myClub(); for (const id of my.players) { const p = G.players[id]; if (!p || p.yt || p.loan || !p.st || p.st.ap < 3) continue; const v = (happyOf(p) - 52) * 0.9 + Math.min(8, p.st.ap / 4); p.ur = Math.round(clamp(p.ur == null ? v : p.ur * 0.6 + v * 0.55, -50, 50)); p.um = Math.min(20, (p.um || 0) + 1); }
}
// Karriereende: Wer lange unter dir gespielt hat, versucht es häufiger selbst auf der Bank
const schChance = p => p.um ? Math.min(0.85, 0.48 + p.um * 0.08) : 0.35;
function schErbe(p, s, sd) {
  if (!p.um || zsAn()) return; const my = myClub(); s.sch = { n: p.um, r: p.ur || 0, st: null, c: my ? my.name : '', b: [0, 0, 0] }; if (p.zv) s.zv = p.zv;
  if (!sd && my && schCoach() && s.sch.r > -15 && rnd() < clamp(0.3 + p.um * 0.08 + s.sch.r / 120, 0.1, 0.85)) { s.style = s.sch.st = schStil(my); }
  s.rep = Math.round(clamp(s.rep + Math.min(6, p.um), 30, 88)); if (my && p.club !== my.id) news('karriere', `${p.fn} ${p.ln}, früher ${p.um === 1 ? 'eine Saison' : p.um + ' Saisons'} unter dir, beendet seine Karriere und wird ${sd ? 'Sportdirektor' : 'Trainer'}.${s.sch.st ? ` Er sagt, er wolle so spielen lassen wie du: ${STYLES[s.sch.st].n}.` : ''}`);
}
// Vereine holen sich gern bekannte Gesichter
function schZug(s, c) { return (s.sch ? -3 : 0) + (s.exP && s.exP === c.name ? -7 : 0); }
// 1. Juni: Trainer gewinnen oder verlieren Ansehen
function schRuf(T) { for (const lid in T) T[lid].forEach((cid, i) => { const c = G.clubs[cid], s = c && c.coach; if (!s || s.me || !c.str || c.par) return; const L = G.leagues[lid].teams.map(x => G.clubs[x]).filter(Boolean).sort((a, b) => b.str - a.str); const e = L.indexOf(c); if (e < 0) return; s.rep = Math.round(clamp(s.rep + clamp((e - i) * 0.4, -3, 4) + (i === 0 ? 1.5 : 0) + (c.str - s.rep) * 0.08, 25, 96)); }); }

function schListe() { // alle Schüler, die heute auf der Bank oder im Büro sitzen
  const o = []; for (const id in G.clubs) { const c = G.clubs[id]; for (const [s, k] of [[c.coach, 'coach'], [c.sdir, 'sd']]) if (s && s.sch && !s.me) o.push({ s, k, c }); } if (G.vb) for (const [P, k] of [[G.vb.cpool, 'coach'], [G.vb.spool, 'sd']]) for (const s of P) if (s.sch) o.push({ s, k, c: null }); return o.sort((a, b) => (b.c ? b.c.str : 0) - (a.c ? a.c.str : 0) || b.s.rep - a.s.rep);
}
const schR = r => r >= 25 ? ['verehrt dich', 'acc'] : r >= 8 ? ['schätzt dich', 'acc'] : r > -8 ? ['neutral', ''] : r > -25 ? ['hat noch eine Rechnung offen', 'amb'] : ['will es dir heimzahlen', 'red'];

// ---------- Duelle ----------
// Er kennt deine Ideen: Er richtet seine Elf gegen deine Taktik aus. Mehr nicht, keine Zauberkräfte.
function schKonter(T, O) {
  const s = T.c.coach; if (!s || !s.sch || !O.user || T.user) return; const f = clamp(0.4 + s.sch.n * 0.1, 0.5, 1), I = T.ins, U = O.ins; const add = (k, v) => { I[k] = Math.round(clamp((I[k] == null ? 50 : I[k]) + v * f, 5, 95)); };
  if (U.press >= 68) { add('pass', 14); add('geduld', -10); } if (U.line >= 66) { add('tempo', 10); add('pass', 6); } if (U.press <= 38 && U.line <= 38) { add('geduld', 14); add('width', 10); add('pass', -8); } if (U.width >= 74 || U.fokus === 'fluegel') add('width', 8); else if (U.fokus === 'mitte') add('kompakt', 10); if (U.pass <= 25) add('press', 6);
  T.sch = 1;
}
function schVor() { // zwei Tage vor dem Spiel
  if (!schOk()) return; const my = myClub(); const n = nextMatchOf(my.id, G.day); if (!n || n.d - G.day !== 2) return; const o = G.clubs[n.m[0] === my.id ? n.m[1] : n.m[0]]; const s = o && o.coach; if (!s || !s.sch || (s.sch.d && G.day - s.sch.d < 60)) return; s.sch.d = G.day;
  const B = s.sch.b, erst = !(B[0] + B[1] + B[2]); const r = s.sch.r; const q = r >= 25 ? `„Alles, was ich über diesen Beruf weiß, habe ich bei ${G.manager.name} gelernt. Am ${fmtDate(n.d).replace(/^\S+ /, '')} will ich es ihm zeigen.“` : r >= 8 ? '„Ich freue mich auf das Wiedersehen. Geschenke gibt es keine.“' : r > -8 ? '„Wir haben eine Zeit lang zusammengearbeitet. Jetzt geht es um drei Punkte.“' : r > -25 ? '„Er hat damals nicht immer auf mich gesetzt. Das habe ich nicht vergessen.“' : '„Mehr Motivation als dieses Spiel brauche ich nicht. Er weiß, warum.“';
  news('wichtig', `${erst ? 'Schüler gegen Lehrer' : 'Wiedersehen'}: ${schNm(s)} (${o.name}) spielte ${s.sch.n === 1 ? 'eine Saison' : s.sch.n + ' Saisons'} unter dir und kennt deine Ideen. Er wird sich genau auf deine Taktik einstellen. ${q}`);
  if (typeof mdArticle === 'function') try { mdArticle('Halbzeit-Magazin', 'spiel', erst ? 'Schüler gegen Lehrer' : 'Das nächste Kapitel', `${schNm(s)} trifft auf ${G.manager.name}`, [`${schNm(s)} kennt ${G.manager.name} besser als jeder andere Gegner: ${s.sch.n === 1 ? 'eine Saison' : s.sch.n + ' Saisons'} spielte er unter ihm.`, q, erst ? 'Es ist das erste Duell der beiden an der Seitenlinie.' : `Bisher: ${B[0]} Siege für ${G.manager.name}, ${B[1]} Unentschieden, ${B[2]} Siege für seinen früheren Spieler.`]); } catch (e) { }
}
function schNach(m, res) { // nach dem Spiel (aus chGegner)
  if (!schOk() || res.test) return; const my = myClub(), h = m[0] === my.id, o = G.clubs[h ? m[1] : m[0]], s = o && o.coach; if (!s || !s.sch) return; const f = h ? m[2] : m[3], e = h ? m[3] : m[2]; const i = f > e ? 0 : f === e ? 1 : 2; s.sch.b[i]++; if (i === 2) s.rep = Math.min(96, s.rep + 1);
  const q = i === 2 ? (s.sch.r >= 8 ? '„Von wem ich das wohl habe? Danke für alles, Trainer.“' : s.sch.r > -8 ? '„Wir wussten genau, was auf uns zukommt.“' : '„Das hat gutgetan. Sehr gut sogar.“') : i === 0 ? (s.sch.r >= 8 ? '„Heute war der Lehrer noch besser. Noch.“' : '„Er hatte heute das Glück auf seiner Seite.“') : '„Ein Punkt gegen ihn, damit kann ich leben.“';
  news('spiel', `${i === 2 ? 'Der Schüler schlägt den Lehrer' : i === 0 ? 'Der Lehrer behält die Oberhand' : 'Lehrer und Schüler teilen sich die Punkte'}: ${f}:${e} gegen ${o.name}. ${schNm(s)}: ${q}`); if (i === 2 && typeof chronMoment === 'function' && s.sch.b[2] === 1) chronMoment(`${f}:${e} gegen ${o.name}: Dein früherer Spieler ${schNm(s)} gewinnt zum ersten Mal gegen dich.`);
}
// Er baut auf Bekannte: Gelegentlich will ein Schüler einen deiner Spieler
function schAltbestand() { // ältere Spielstände: gemeinsame Jahre aus der Ruhmeshalle nachtragen
  if (G.schI || !G.chron) return; G.schI = 1; const H = G.chron.hof || {}; for (const id in H) { const p = G.players[id], n = H[id].s1 - H[id].s0 + 1; if (p && !p.um) { p.um = n; p.ur = Math.round(clamp((happyOf(p) - 52) * 0.6 + n * 3, -30, 40)); } }
  if (G.vb) for (const o of [...Object.values(G.clubs).flatMap(c => [c.coach, c.sdir]), ...G.vb.cpool, ...G.vb.spool]) if (o && o.pid && H[o.pid] && !o.sch) o.sch = { n: H[o.pid].s1 - H[o.pid].s0 + 1, r: 12, st: null, c: H[o.pid].c, b: [0, 0, 0] };
}
function schTag() {
  schAltbestand(); schVor(); if (!schOk() || !['sd', 'both'].includes(myRole()) || !inWindow() || rnd() > 0.02) return; const L = schListe().filter(x => x.k === 'coach' && x.c && x.c !== myClub() && x.c.tb > 0); if (!L.length) return; const x = pick(L); const n = G.offers.length; aiOfferForMine(myClub(), [x.c.id]); if (G.offers.length > n) { const o = G.offers[G.offers.length - 1], p = G.players[o.pid]; if (p) news('angebot', `Hinter dem Angebot für ${p.fn} ${p.ln} steckt ${schNm(x.s)}. Er weiß aus deiner Zeit genau, was der Junge kann.`); }
}
// Alte Bindungen zählen beim Wechsel
function schZiehen(p, c) {
  let x = 0; const my = myClub(); if (p.um && my && c === my && p.club !== my.id) x += clamp((p.ur || 0) / 7, -6, 5); const s = c.coach; if (s && s.pid && p.zv && p.zv[0] === s.pid) x += 4; return x;
}

// ---------- Mentoren ----------
const MEN_G = { TW: 'TW', IV: 'AB', LV: 'AB', RV: 'AB', ZDM: 'MF', ZM: 'MF', ZOM: 'MF', LA: 'AN', RA: 'AN', ST: 'AN' };
// Wie gut passen zwei zusammen? 0 bis 100
function menPass(m, p) {
  const r = persOf(m), q = persOf(p); let x = 28 + (r.pro - 50) * 0.55 + (r.soz - 50) * 0.4 + ((m.cha || 50) - 55) * 0.45; if (MEN_G[m.pos] === MEN_G[p.pos]) x += 16; if (m.pos === p.pos) x += 8; if ((LANG[m.nat] || m.nat) === (LANG[p.nat] || p.nat)) x += 9; if (Math.abs(r.tem - q.tem) > 35) x -= 9; if (q.pro < 38) x -= 6; if ((m.yc || 0) >= 4) x += 6; return Math.round(clamp(x, 2, 98));
}
const menW = v => v >= 75 ? ['wie Vater und Sohn', 'acc'] : v >= 55 ? ['passt gut', 'acc'] : v >= 38 ? ['könnte klappen', 'amb'] : ['Funkstille', 'red'];
function menZahl(c, id, ohne) { return c.players.filter(i => G.players[i] && G.players[i].men === id && i !== ohne).length; }
function menLernt(m, p) { // was er sich vom Mentor abschaut: Können, nicht Tempo oder Kraft
  if (MEN_G[m.pos] !== MEN_G[p.pos]) return []; const w = W[p.pos]; const L = []; for (let i = 0; i < p.a.length; i++) { const k = ATTR[i][0]; if (PHYS.has(k) || !w[i] || (p.pos !== 'TW' && GK_ATTR.has(k))) continue; const d = m.a[i] - p.a[i]; if (d >= 6) L.push([i, d]); } return L.sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
}
function menMonat() { // erster Tag im Monat
  const my = myClub(); for (const id in G.clubs) { const c = G.clubs[id]; if (c.nt || !c.players) continue; for (const i of c.players) { const p = G.players[i]; if (!p || !p.men) continue; const m = G.players[p.men]; if (!m || m.club !== p.club || m.loan || !persSchuelerOk(p)) { delete p.men; continue; } const v = menPass(m, p); if (v < 38) { if (c === my && !p.mw) { p.mw = 1; news('kader', `Zwischen ${m.fn} ${m.ln} und ${p.fn} ${p.ln} funkt es nicht. Ein anderer Mentor wäre wohl besser.`); } continue; }
    if (v >= 55 && (!p.zv || p.zv[0] !== m.id) && G.day - (p.md || G.day - 200) > 150) p.zv = [m.id, `${m.fn} ${m.ln}`]; if (ovr(p) >= p.pot) continue; const f = (v - 25) / 70 * 0.11; for (const a of menLernt(m, p)) p.a[a] = r1(clamp(p.a[a] + f, 1, 99)); } }
}
function menAuto(c, n) { // Computertrainer bilden selbst Paare
  const P = c.players.map(i => G.players[i]).filter(Boolean), A = P.filter(p => persMentorOk(p) && !p.loan), J = P.filter(p => persSchuelerOk(p) && !p.men && !p.loan).sort((a, b) => b.pot - a.pot).slice(0, n || 3); let z = 0; for (const p of J) { const L = A.filter(m => menZahl(c, m.id) < 2).map(m => [menPass(m, p), m]).sort((a, b) => b[0] - a[0]); if (L[0] && L[0][0] >= 50) { p.men = L[0][1].id; p.md = G.day; delete p.mw; z++; } } return z;
}
function menSaison() { const my = myClub(); for (const id in G.clubs) { const c = G.clubs[id]; if (c === my || c.nt || c.amat || !c.league || !c.players) continue; menAuto(c, 3); } }
function menAbschied(p) { // der Ziehvater hört auf
  const my = myClub(); if (!my || p.club !== my.id) return; const S = my.players.map(i => G.players[i]).filter(q => q && ((q.zv && q.zv[0] === p.id) || q.men === p.id)); if (!S.length) return; S.sort((a, b) => ovr(b) - ovr(a)); const q = S[0]; news('kader', `Zum Abschied übergibt ${p.fn} ${p.ln} seinem Schützling ${q.fn} ${q.ln} die Schuhe vom letzten Spiel. „Jetzt bist du dran.“`); pxAdd(q, [3, 0, 3, 2]); q.hap = clamp(happyOf(q) + 4, 1, 99);
}

// ---------- Ansichten ----------
function viewSchule() {
  const L = schListe(), T = L.filter(x => x.k === 'coach'), S = L.filter(x => x.k === 'sd'); const my = myClub(); const ex = Object.values(G.players).filter(p => p.um && p.club && (!my || p.club !== my.id)).sort((a, b) => ovr(b) - ovr(a)).slice(0, 15); const ges = [0, 0, 0]; T.forEach(x => x.s.sch.b.forEach((v, i) => ges[i] += v));
  const z = x => { const [t, k] = schR(x.s.sch.r), B = x.s.sch.b, n = B[0] + B[1] + B[2]; return `<button class="it tap" style="width:100%;text-align:left" data-ss="${x.k}|${x.c ? x.c.id : ''}|${x.s.id}">${x.c ? badge(x.c, 'sm') : '<span>🧢</span>'}<div class="sp col"><b class="small">${esc(schNm(x.s))}</b><span class="tiny">${x.c ? esc(x.c.name) + (placeOf(x.c.id) ? ', ' + placeOf(x.c.id) + '. Platz' : '') : 'zurzeit ohne Verein'}${x.k === 'coach' ? ' · ' + esc(STYLES[x.s.style].n) + (x.s.sch.st ? ' (von dir)' : '') : ' · Sportdirektor'}</span><span class="tiny">${x.s.sch.n === 1 ? 'eine Saison' : x.s.sch.n + ' Saisons'} unter dir${n ? ` · Duelle: ${B[0]} S, ${B[1]} U, ${B[2]} N` : ''}</span></div><span class="pill ${k}" style="white-space:normal;max-width:96px;text-align:center">${t}</span></button>`; };
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1 class="sp">Deine Schule</h1></div><div class="card small">Wer lange unter dir spielt, wird später oft selbst Trainer. Manche lassen so spielen wie du, und alle kennen deine Tricks.${T.length ? `<div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap"><span class="pill acc">🎓 ${T.length} Trainer</span>${S.length ? `<span class="pill">💼 ${S.length} Sportdirektor${S.length > 1 ? 'en' : ''}</span>` : ''}${ges[0] + ges[1] + ges[2] ? `<span class="pill">Lehrer gegen Schüler ${ges[0]}:${ges[2]}</span>` : ''}</div>` : ''}</div>
  <h2>Trainer aus deiner Schule</h2><div class="card list">${T.map(z).join('') || '<div class="empty">Noch hat keiner deiner Spieler die Seite gewechselt. Das kommt, sobald die ersten Routiniers aufhören.</div>'}</div>${S.length ? `<h2>Sportdirektoren</h2><div class="card list">${S.map(z).join('')}</div>` : ''}
  <h2>Deine Früheren auf dem Platz</h2><div class="card list">${ex.map(p => `<div class="it tap" data-p="${p.id}"><span class="pos ${posCls(p.pos)}">${p.pos}</span><div class="sp col"><b class="small">${esc(fullname(p))}</b><span class="tiny">${esc(G.clubs[p.club] ? G.clubs[p.club].name : '')} · ${p.um === 1 ? 'eine Saison' : p.um + ' Saisons'} unter dir</span></div><span class="pill ${schR(p.ur || 0)[1]}">${schR(p.ur || 0)[0].replace('hat noch eine Rechnung offen', 'nachtragend').replace('will es dir heimzahlen', 'sauer')}</span></div>`).join('') || '<div class="empty">Hier stehen bald Spieler, die unter dir gereift sind und jetzt woanders spielen.</div>'}</div><div class="tiny" style="margin:4px">Wer dich schätzt, kommt leichter zurück. Wer sauer ist, sagt eher ab.</div>`;
  app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => playerSheet(+b.dataset.p)); app.querySelectorAll('[data-ss]').forEach(b => b.onclick = () => { const [k, c, id] = b.dataset.ss.split('|'); const x = L.find(q => String(q.s.id) === id && q.k === k); if (x) staffSheet(x.s, k, c || null); });
}
function viewMentoren() {
  const c = myClub(); if (!c) { UI.view = null; return render(); } const P = c.players.map(i => G.players[i]).filter(p => p && !p.loan), A = P.filter(persMentorOk), J = P.filter(persSchuelerOk).sort((a, b) => b.pot - a.pot || age(a, G.season) - age(b, G.season)); const darf = schCoach(); const paar = J.filter(p => p.men && G.players[p.men]), frei = J.filter(p => !p.men);
  const tip = p => A.filter(m => menZahl(c, m.id) < 2).map(m => [menPass(m, p), m]).sort((a, b) => b[0] - a[0])[0];
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1 class="sp">Mentoren</h1></div><div class="card small">Ein Routinier nimmt ein Talent unter seine Fittiche. Seine Art färbt ab, im Guten wie im Schlechten, und auf ähnlicher Position schaut sich der Junge auch sein Können ab. Mehr als zwei Schützlinge schafft keiner.</div>
  ${paar.length ? `<h2>Paare</h2>${paar.map(p => { const m = G.players[p.men], v = menPass(m, p), [t, k] = menW(v), l = menLernt(m, p); return `<div class="card"><div class="row"><div class="sp tap" data-p="${m.id}"><div class="tiny">Mentor, ${age(m, G.season)}</div><b class="small">${esc(fullname(m))}</b><div class="tiny">${PT[persTyp(m)][1]} ${PT[persTyp(m)][0]}</div></div><span style="font-size:20px">🎓</span><div class="sp tap" data-p="${p.id}" style="text-align:right"><div class="tiny">Schützling, ${age(p, G.season)}</div><b class="small">${esc(fullname(p))}</b><div class="tiny">${PT[persTyp(p)][1]} ${PT[persTyp(p)][0]}</div></div></div><div class="row" style="margin-top:10px;gap:6px;flex-wrap:wrap"><span class="pill ${k}">${t}</span>${l.length && v >= 38 ? `<span class="tiny sp">lernt: ${l.map(i => esc(ATTR[i][1])).join(' und ')}</span>` : `<span class="tiny sp">${v < 38 ? 'kaum Wirkung' : 'prägt vor allem die Einstellung'}</span>`}${darf ? `<button class="btn sm" data-ml="${p.id}">Lösen</button>` : ''}</div></div>`; }).join('')}` : ''}
  <h2>Talente ohne Mentor</h2><div class="card list">${frei.map(p => { const t = tip(p); return `<div class="it"><span class="pos ${posCls(p.pos)}">${p.pos}</span><div class="sp col tap" data-p="${p.id}"><b class="small">${esc(fullname(p))}, ${age(p, G.season)}</b><span class="tiny">${t && t[0] >= 38 ? `Vorschlag: ${esc(fullname(t[1]))}, ${menW(t[0])[0]}` : 'im Kader passt gerade keiner'}</span></div>${darf && t && t[0] >= 38 ? `<button class="btn sm acc" data-mz="${p.id}|${t[1].id}">Zuteilen</button>` : ''}</div>`; }).join('') || '<div class="empty">Alle Talente bis 22 sind versorgt, oder du hast keine.</div>'}</div>${darf && frei.length > 1 ? '<button class="btn acc" id="mall" style="width:100%">Alle Vorschläge übernehmen</button>' : ''}${darf ? '' : '<div class="tiny" style="margin:4px">Mentoren teilt der Trainer ein.</div>'}`;
  app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => playerSheet(+b.dataset.p)); const gib = (p, m) => { p.men = m; p.md = G.day; delete p.mw; }; app.querySelectorAll('[data-mz]').forEach(b => b.onclick = () => { const [p, m] = b.dataset.mz.split('|').map(Number); gib(G.players[p], m); toast('Mentor zugeteilt 🎓'); save(); render(); }); app.querySelectorAll('[data-ml]').forEach(b => b.onclick = () => { delete G.players[+b.dataset.ml].men; save(); render(); });
  if ($('#mall')) $('#mall').onclick = () => { let n = 0; for (const p of frei) { const t = tip(p); if (t && t[0] >= 38) { gib(p, t[1].id); n++; } } toast(n ? `${n} Paar${n > 1 ? 'e' : ''} gebildet 🎓` : 'Gerade passt keiner'); save(); render(); };
}
