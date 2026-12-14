// Kabinenpredigt – Spielberichte wie bei Fachblatt und Fernsehsender: Geschichte des Spiels erkennen, Schlagzeile, Analyse mit Infokasten, Stimmen, Spieltagsübersicht
'use strict';

const BR = { h: 'br', a: 'x' }; // Gedächtnis gegen Wiederholungen (nur im Speicher)
const brU = (arr, salt) => txUse(BR, arr, salt);
const brN = id => SHORTN(id);
const brL = id => G.players[id] ? G.players[id].ln : '?';
const brF = id => G.players[id] ? `${G.players[id].fn} ${G.players[id].ln}` : '?';
const brMin = m => typeof m === 'string' ? m : m > 90 && m <= 95 ? `90.+${m - 90}` : `${m}.`;
const brIn = (cid, pre = 'in') => { const c = cityOf(cid); return /^(am|an|auf|im|in) /.test(c) ? (pre === 'aus' ? c.replace(/^(am|im) /, 'vom ').replace(/^an /, 'von der ').replace(/^auf /, 'von der ').replace(/^in /, 'aus ') : c) : `${pre} ${c}`; };
const brList = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1];
const BR_NOTE = r => typeof mdNote === 'function' ? mdNote(r) : 3;
const brNoteT = n => n.toLocaleString('de-DE', { minimumFractionDigits: 1 });
function brKind(e) { if (e.pen || e.via === 'pen') return 'p'; if (e.via === 'fk') return 'f'; if (e.head && e.via === 'corner') return 'hc'; if (e.head) return 'h'; if (e.via === 'corner') return 'c'; if (e.via === 'counter') return 'k'; if (e.via === 'rebound') return 'r'; if ((e.d || 0) >= 18) return 'd'; if (e.oo) return 'o'; return ''; }
const BR_KIND = { p: 'per Foulelfmeter', f: 'per direktem Freistoß', hc: 'per Kopf nach einer Ecke', h: 'per Kopf', c: 'nach einer Ecke', k: 'nach einem Konter', r: 'im Nachschuss', d: 'aus der Distanz', o: 'allein vor dem Torwart', '': '' };

// ---------- Daten eines Spiels sammeln (klein, wird bis zum nächsten Tag gespeichert) ----------
function brTableAround(lid, m) {
  const L = G.leagues[lid]; if (!L || (G.cups && G.cups[lid])) return null;
  const after = table(lid); const hg = m[2], ag = m[3]; const before = after.map(r => Object.assign({}, r));
  const x = before.find(r => r.id === m[0]), y = before.find(r => r.id === m[1]); if (!x || !y) return null;
  x.sp--; y.sp--; x.tf -= hg; x.tg -= ag; y.tf -= ag; y.tg -= hg; if (hg > ag) x.pk -= 3; else if (hg < ag) y.pk -= 3; else { x.pk--; y.pk--; }
  x.form = x.form.slice(0, -1); y.form = y.form.slice(0, -1);
  before.sort((a, b) => b.pk - a.pk || (b.tf - b.tg) - (a.tf - a.tg) || b.tf - a.tf || G.clubs[a.id].name.localeCompare(G.clubs[b.id].name));
  const pl = (t, id) => t.findIndex(r => r.id === id) + 1;
  return { n: after.length, b: [pl(before, m[0]), pl(before, m[1])], a: [pl(after, m[0]), pl(after, m[1])], pk: [after.find(r => r.id === m[0]).pk, after.find(r => r.id === m[1]).pk], f: [x.form.slice(-8).join(''), y.form.slice(-8).join('')] };
}
function brPrep(res) {
  const ev = res.tk || []; const M0 = { ev };
  const goals = txGoalsTo(M0, 9, 1e9);
  const mn = e => typeof minuteOf === 'function' ? minuteOf(e.h, e.c) : 0;
  const D = { h: res.h, a: res.a, hg: res.hg, ag: res.ag, lid: res.lid, r: res.round, d: G.day };
  D.g = goals.map(e => [e.p, mn(e), e.side, brKind(e), e.as || 0, e.h === 1 ? 1 : e.c >= ET0 ? 3 : 2]);
  D.rd = ev.filter(e => e.t === 'red' || e.t === 'gelbrot').map(e => [e.p, mn(e), e.side, e.t === 'gelbrot' ? 1 : 0]);
  D.pm = ev.filter(e => e.t === 'pensave' || e.t === 'penmiss').map(e => [e.p, mn(e), e.side, e.t === 'pensave' ? (e.k || 0) : 0]);
  D.ch = ev.filter(e => (e.t === 'save' || e.t === 'miss' || e.t === 'post') && (e.xg || 0) >= 0.3).sort((a, b) => (b.xg || 0) - (a.xg || 0)).slice(0, 6).map(e => [e.p, mn(e), e.side, e.t === 'post' ? 'p' : e.t === 'save' ? 's' : 'm', e.k || 0, e.h]).sort((a, b) => a[5] - b[5] || a[1] - b[1]);
  const kp = {}; ev.forEach(e => { if (e.t === 'save' && (e.xg || 0) >= 0.2 && e.k) kp[e.k] = (kp[e.k] || 0) + 1; }); const kb = Object.entries(kp).sort((a, b) => b[1] - a[1])[0];
  D.kp = kb ? [+kb[0], kb[1], ev.find(e => e.k === +kb[0]) ? 1 - ev.find(e => e.k === +kb[0]).side : 0] : null;
  const st = res.stats || {}; D.st = { poss: st.poss || null, sh: st.sh || null, sot: st.sot || null, xg: st.xg || null, ec: st.ec || null };
  D.ref = res.refN || null; const re = (res.refE || []).filter(e => !e.fixed); D.re = [re.filter(e => /pen|goal|red/.test(e.k)).length, re.filter(e => !/pen|goal|red/.test(e.k)).length];
  D.att = res.att || null; D.sold = !!res.sold;
  D.ko = res.koPre ? { x: res.koPre.x, ps: res.koPre.ps || null, w: res.koPre.w } : null;
  D.str = [G.clubs[res.h] ? G.clubs[res.h].str || 60 : 60, G.clubs[res.a] ? G.clubs[res.a].str || 60 : 60];
  D.derby = typeof isDerby === 'function' && G.clubs[res.h] && G.clubs[res.a] ? !!isDerby(G.clubs[res.h], G.clubs[res.a]) : false;
  const m = [res.h, res.a, res.hg, res.ag]; D.tb = res.lid ? brTableAround(res.lid, m) : null;
  D.lm = [res.h, res.a].map(cid => { const c = G.clubs[cid]; const lm = c && c.lm; return lm ? { ch: lm.ch || null, lp: lm.lp || null } : null; });
  const R = res.ratings || {}; const side = id => (res.RH && res.RH.mins && id in res.RH.mins) ? 0 : 1;
  D.rt = Object.keys(R).map(id => [+id, Math.round(R[id] * 10) / 10, side(id), (res.RH.mins[id] || res.RA.mins[id] || 0)]).filter(x => G.players[x[0]] && x[3] >= 10);
  return D;
}
// Spieltagsdaten fremder Spiele aus dem Kurzspeicher
function brPrepMini(x) {
  const D = { h: x.h, a: x.a, hg: x.hg, ag: x.ag, lid: x.lid, r: x.r + 1, d: x.d, mini: true };
  D.g = (x.ev || []).filter(e => e[0] === 'goal').map(e => [e[3], e[1], e[2], e[5] ? 'p' : '', e[4] || 0, e[1] <= 45 ? 1 : 2]);
  D.rd = (x.ev || []).filter(e => e[0] === 'red').map(e => [e[3], e[1], e[2], 0]);
  D.pm = []; D.ch = []; D.kp = null; D.st = x.st || {}; D.str = [G.clubs[x.h] ? G.clubs[x.h].str || 60 : 60, G.clubs[x.a] ? G.clubs[x.a].str || 60 : 60];
  D.derby = typeof isDerby === 'function' ? !!isDerby(G.clubs[x.h], G.clubs[x.a]) : false; D.ko = x.ko || null; D.tb = null; D.lm = [null, null]; D.rt = [];
  return D;
}

// ---------- Die Geschichte des Spiels ----------
function brFacts(D) {
  const F = { W: D.hg > D.ag ? 0 : D.ag > D.hg ? 1 : -1 };
  if (D.ko && D.ko.w) F.W = D.ko.w === D.h ? 0 : 1;
  const run = [0, 0], led = [false, false], behind = [false, false]; for (const g of D.g) { run[g[2]]++; if (run[0] > run[1]) led[0] = true; if (run[1] > run[0]) led[1] = true; if (run[0] < run[1]) behind[0] = true; if (run[1] < run[0]) behind[1] = true; }
  F.led = led; F.behind = behind; F.ht = [0, 0]; D.g.filter(g => g[5] === 1).forEach(g => F.ht[g[2]]++);
  const by = {}; D.g.forEach(g => { by[g[0]] = by[g[0]] || { n: 0, s: g[2] }; by[g[0]].n++; }); const top = Object.entries(by).sort((a, b) => b[1].n - a[1].n)[0]; F.multi = top && top[1].n >= 2 ? { p: +top[0], n: top[1].n, s: top[1].s } : null;
  const as = {}; D.g.forEach(g => { if (g[4]) as[g[4]] = (as[g[4]] || 0) + 1; }); const ta = Object.entries(as).sort((a, b) => b[1] - a[1])[0]; F.ast = ta && ta[1] >= 2 ? { p: +ta[0], n: ta[1] } : null;
  F.set = [0, 1].map(s => D.g.filter(g => g[2] === s && /^(p|f|hc|c)$/.test(g[3])).length);
  const last = D.g[D.g.length - 1]; F.late = last && ((last[5] === 2 && last[1] >= 85) || (last[5] === 3 && last[1] >= 115)) && Math.abs(D.hg - D.ag) <= 1 && (F.W < 0 ? true : last[2] === F.W) ? last : null;
  F.diff = Math.abs(D.hg - D.ag); F.tot = D.hg + D.ag;
  F.upset = F.W >= 0 && D.str[F.W] + (F.W === 0 ? 2 : 0) + 6 <= D.str[1 - F.W] + (F.W === 1 ? 2 : 0);
  const xg = D.st && D.st.xg; F.xgd = xg ? xg[0] - xg[1] : 0; F.rob = F.W >= 0 && xg && xg[1 - F.W] - xg[F.W] >= 1.1;
  F.red = D.rd.length ? D.rd[0] : null; F.pm = D.pm.length ? D.pm[0] : null; F.keeper = D.kp && D.kp[1] >= 3 ? D.kp : null;
  if (D.tb) { const t = D.tb; F.lead = [0, 1].find(s => t.a[s] === 1 && t.b[s] !== 1); F.last = [0, 1].find(s => t.a[s] === t.n && t.b[s] !== t.n);
    F.ser = [0, 1].map(s => { const f = (t.f[s] || '').split('').reverse(); let ws = 0; while (ws < f.length && f[ws] !== 'S') ws++; let w = 0; while (w < f.length && f[w] === 'S') w++; let l = 0; while (l < f.length && f[l] === 'N') l++; return { ws, w, l }; }); }
  return F;
}
function brCore(D, F, kind) {
  const H = brN(D.h), A = brN(D.a), sc = `${D.hg}:${D.ag}`; const W = F.W;
  if (W < 0) return brU(kind === 'kicker' ? [`${H} und ${A} trennen sich ${sc}`, `Remis zwischen ${H} und ${A}`, `Punkteteilung ${brIn(D.h)}`] : [`${H} und ${A} trennen sich ${sc}`, `${H} und ${A} teilen die Punkte`], 'cd');
  const away = W === 1; const Wn = brN(W === 0 ? D.h : D.a), Ln = brN(W === 0 ? D.a : D.h); const wsc = `${Math.max(D.hg, D.ag)}:${Math.min(D.hg, D.ag)}`;
  if (D.ko && D.ko.x === 'i.E.') return `${Wn} setzt sich im Elfmeterschießen gegen ${Ln} durch`;
  if (D.ko && D.ko.x === 'n.V.') return brU(away ? [`${Wn} gewinnt nach Verlängerung ${brIn(D.h)}`, `${Wn} setzt sich ${brIn(D.h)} in der Verlängerung durch`] : [`${Wn} schlägt ${Ln} nach Verlängerung`, `${Wn} setzt sich in der Verlängerung gegen ${Ln} durch`], 'cet');
  const adv = F.behind[W] ? 'nach Rückstand ' : F.diff >= 3 ? 'deutlich ' : F.late ? 'spät ' : '';
  return brU(away ? [`${Wn} siegt ${adv}${brIn(D.h)}`, `${Wn} gewinnt ${adv}${wsc} ${brIn(D.h)}`, `${Wn} entführt die Punkte ${brIn(D.h, 'aus')}`.replace('entführt die Punkte aus', adv ? `gewinnt ${adv}in` : 'entführt die Punkte aus')] :
    [`${Wn} schlägt ${Ln} ${adv}${wsc}`, `${Wn} gewinnt ${adv}gegen ${Ln}`, `${Wn} bezwingt ${Ln} ${adv}`.trim()], 'cw').replace(/\s+/g, ' ').trim();
}
// Kandidaten für die Geschichte, nach Gewicht sortiert
function brStories(D, F) {
  const S = []; const W = F.W; const T = s => brN(s === 0 ? D.h : D.a);
  if (F.multi && F.multi.n >= 3) S.push({ k: 'hat', w: 9, pre: `${brL(F.multi.p)} mit Dreierpack`, dz: `Dreierpack von ${brL(F.multi.p)}`, sub: `${brL(F.multi.p)} trifft dreifach` });
  else if (F.multi && (F.multi.s === W || W < 0)) S.push({ k: 'dop', w: 6, pre: `Der doppelte ${brL(F.multi.p)}`, dz: `Doppelpack von ${brL(F.multi.p)}`, sub: `${brL(F.multi.p)} schnürt den Doppelpack` });
  if (W >= 0 && F.set[W] >= 3) S.push({ k: 'set', w: 8, pre: 'Standard-Festival', dz: `Standard-Gala gegen ${T(1 - W)}`, sub: `${T(W)} trifft nach Standards` });
  if (W >= 0 && F.behind[W]) S.push({ k: 'turn', w: 7, pre: brU(['Die Wende', 'Aufholjagd', 'Moral bewiesen'], 'tn'), dz: `${T(W)} dreht das Spiel`, sub: `${T(1 - W)} verspielt die Führung` });
  if (W < 0 && (F.led[0] || F.led[1]) && D.g.length >= 2) { const s = F.led[0] && F.led[1] ? (D.g[D.g.length - 1][2] === 0 ? 1 : 0) : F.led[0] ? 0 : 1; S.push({ k: 'lost', w: 6, pre: 'Führung verspielt', dz: `${F.led[0] && F.led[1] ? 'Zwei Führungen reichen nicht' : 'Führung reicht nicht'}`, sub: `${T(s)} verpasst den Sieg` }); }
  if (F.late) S.push({ k: 'late', w: 7.5, pre: W < 0 ? 'Später Ausgleich' : brU(['Spätes Glück', 'Last-Minute-Sieg', 'Der späte Stich'], 'lt'), dz: W < 0 ? `Später Ausgleich durch ${brL(F.late[0])}` : `${brL(F.late[0])} trifft spät`, sub: `${brL(F.late[0])} trifft in der ${brMin(F.late[1])} Minute` });
  if (F.upset) S.push({ k: 'ups', w: 6.5, pre: `Überraschung ${brIn(D.h)}`, dz: `${T(1 - W)} lässt Federn`, sub: `${T(1 - W)} erlebt einen Rückschlag` });
  if (W >= 0 && F.diff >= 4) S.push({ k: 'rout', w: 7, pre: brU(['Torfestival', 'Gala', 'Machtdemonstration'], 'ro'), dz: `${T(1 - W)} ${brU(['desolat', 'chancenlos', 'unter die Räder gekommen'], 'r2')}`, sub: `${T(W)} lässt ${T(1 - W)} keine Chance` });
  if (F.keeper && F.keeper[2] !== W) { const s = F.keeper[2]; S.push({ k: 'kp', w: W < 0 || s === W ? 6 : 4.5, pre: `Starker ${brL(F.keeper[0])}`, dz: `${brL(F.keeper[0])} ein starker Rückhalt`, sub: `${T(1 - s)} scheitert mehrmals an ${brL(F.keeper[0])}` }); }
  if (F.red) S.push({ k: 'red', w: F.red[2] !== W && W >= 0 ? 5.5 : 4, pre: F.red[3] ? 'Ampelkarte als Knackpunkt' : 'Platzverweis als Knackpunkt', dz: F.red[2] === W ? `${T(W)} trotzt der Unterzahl` : `${T(F.red[2])} in Unterzahl`, sub: `${brL(F.red[0])} sieht ${F.red[3] ? 'die Ampelkarte' : 'Rot'} (${brMin(F.red[1])})` });
  if (F.pm) S.push({ k: 'pm', w: 4.5, pre: `${brL(F.pm[0])} vergibt vom Punkt`, dz: `Elfmeter vergeben`, sub: F.pm[3] ? `${brL(F.pm[3])} hält einen Elfmeter` : `${brL(F.pm[0])} verschießt einen Elfmeter` });
  if (F.rob) S.push({ k: 'rob', w: 5, pre: brU(['Effizienz schlägt Chancen', 'Eiskalt', 'Spiel auf ein Tor, Tor auf der Gegenseite'], 'rb'), dz: `${T(W)} eiskalt`, sub: `${T(1 - W)} lässt beste Chancen liegen` });
  if (F.lead != null && (W === F.lead || W < 0)) S.push({ k: 'lead', w: 6, pre: `${T(F.lead)} ist Tabellenführer`, dz: 'Neuer Spitzenreiter', sub: `${T(F.lead)} übernimmt die Tabellenspitze` });
  if (F.ser && W >= 0 && F.ser[W].ws >= 4) S.push({ k: 'bef', w: 6.5, pre: 'Befreiungsschlag', dz: `Erster Sieg nach ${F.ser[W].ws} Spielen`, sub: `${T(W)} beendet die Sieglosserie` });
  if (F.ser && W >= 0 && F.ser[1 - W].l >= 2) S.push({ k: 'cris', w: 4, pre: `${T(1 - W)} in der Krise`, dz: `${T(1 - W)}-Lage ${brU(['immer bedrohlicher', 'spitzt sich zu', 'wird ungemütlich'], 'cr')}`, sub: `${F.ser[1 - W].l + 1}. Niederlage in Folge für ${T(1 - W)}` });
  if (F.ast) S.push({ k: 'ast', w: 3.5, pre: `${brL(F.ast.p)} als Vorbereiter`, dz: `${brL(F.ast.p)} mit ${txNum(F.ast.n)} Vorlagen`, sub: `${brL(F.ast.p)} mit ${txNum(F.ast.n)} Vorlagen` });
  if (D.derby) S.push({ k: 'der', w: 4, pre: W < 0 ? 'Derby ohne Sieger' : `Derbysieg für ${T(W)}`, dz: 'Derbyzeit', sub: W < 0 ? 'Kein Sieger im Derby' : `${T(W)} gewinnt das Derby` });
  if (W >= 0 && F.diff === 1 && D.g.length) { const wg = D.g.filter(g => g[2] === W); const dec = wg[wg.length - 1 - (F.tot > 1 ? 0 : 0)]; if (dec) S.push({ k: 'dec', w: 2.5, pre: F.tot === 1 ? `${brL(dec[0])} trifft zum Sieg` : 'Knapper Sieg', dz: F.tot === 1 ? `Siegtor durch ${brL(dec[0])}` : `${brL(dec[0])} entscheidet das Spiel`, sub: `${brL(dec[0])} erzielt den entscheidenden Treffer` }); }
  if (W >= 0 && F.diff >= 2 && D.g.every(g => g[2] === W)) S.push({ k: 'zn', w: 2.2, pre: brU(['Souverän', 'Ungefährdet', 'Kontrolliert'], 'zn'), dz: `Zu-null-Sieg für ${T(W)}`, sub: `${T(W)} lässt hinten nichts zu` });
  if (W < 0 && D.g.length) S.push({ k: 'dr', w: 2, pre: 'Remis', dz: D.g.length >= 4 ? 'Torreiches Remis' : 'Punkteteilung', sub: D.g.length >= 4 ? 'Ein offener Schlagabtausch ohne Sieger' : 'Keiner kann sich entscheidend absetzen' });
  if (D.r === 1 && typeof vsTag === 'function' && D.lid) { const tg = [vsTag(D.h, D.lid), vsTag(D.a, D.lid)]; const s0 = W >= 0 ? W : (tg[0] ? 0 : 1); const t = tg[s0];
    if (t && /Aufsteiger|Absteiger|Titelverteidiger/.test(t)) { const nm = t.split(' ')[0]; S.push({ k: 'auft', w: 5.2, pre: W === s0 ? `${nm} ${T(s0)} siegt zum Auftakt` : W < 0 ? `Remis zum Auftakt` : `Fehlstart für ${T(s0)}`, dz: W === s0 ? `Gelungener Start für ${nm} ${T(s0)}` : W < 0 ? `${nm} ${T(s0)} holt einen Punkt` : `Fehlstart für ${nm} ${T(s0)}`, sub: W === s0 ? `${nm} ${T(s0)} startet mit einem Sieg` : `${T(s0)} wartet weiter auf den ersten Sieg` }); }
    else if (W >= 0) S.push({ k: 'auft', w: 2.6, pre: 'Auftaktsieg', dz: `Auftaktsieg für ${T(W)}`, sub: `${T(W)} startet mit drei Punkten in die Saison` }); }
  if (!D.g.length) S.push({ k: 'nil', w: 3, pre: 'Nullnummer', dz: 'Keine Tore', sub: 'Beide Abwehrreihen stehen sicher' });
  return S.sort((a, b) => b.w - a.w);
}
function brHeads(D, F) {
  const S = brStories(D, F); const core = brCore(D, F, 'kicker'); const s1 = S[0], s2 = S.find(x => x !== s1 && x.k !== (s1 && s1.k));
  const kicker = s1 ? `${s1.pre}: ${s1.k === 'late' ? core.replace(' spät ', ' ') : core}` : core;
  const sub = s2 ? s2.sub : s1 ? s1.sub : '';
  const dz = s1 ? s1.dz : F.W < 0 ? 'Punkteteilung' : 'Drei Punkte';
  const sender = brCore(D, F, 'sender');
  return { kicker, sub, dz, sender, S };
}

// ---------- Erzählung des Spielverlaufs ----------
function brGoalSent(D, g, sc) {
  const T = brN(g[2] === 0 ? D.h : D.a); const how = BR_KIND[g[3]] || ''; const as = g[4] ? brL(g[4]) : null; const m = brMin(g[1]);
  const me = sc[g[2]], ot = sc[1 - g[2]];
  const state = me === ot ? 'eq' : me === 1 && ot === 0 ? 'first' : me > ot && me - 1 === ot ? (sc[0] + sc[1] > 1 ? 'again' : 'first') : me > ot ? 'ext' : 'back';
  const o = { S: brL(g[0]), T, M: m, HOW: how ? ' ' + how : '', AS: as, SC: `${sc[0]}:${sc[1]}` };
  const P = { first: ['{S} brachte {T}{HOW} in Führung ({M})', 'In der {M} Minute traf {S}{HOW} zum {SC}'], again: ['{S} brachte {T}{HOW} wieder nach vorne ({M})', '{S} stellte{HOW} auf {SC} ({M})'], eq: ['{S} glich{HOW} zum {SC} aus ({M})', 'Die Antwort kam durch {S}{HOW}, der zum {SC} traf ({M})'], ext: ['{S} erhöhte{HOW} auf {SC} ({M})', '{S} legte{HOW} zum {SC} nach ({M})'], back: ['{S} verkürzte{HOW} auf {SC} ({M})', '{S} gelang{HOW} der Anschlusstreffer zum {SC} ({M})'] };
  let t = txF(brU(P[state], 'gs' + state), o); if (as && g[3] !== 'p' && g[3] !== 'f') t += brU([`, vorbereitet von ${as}`, ` nach Vorarbeit von ${as}`, ''], 'as');
  return t + '.';
}
function brHalf(D, F, h) {
  const out = []; const sc = [0, 0]; D.g.forEach(g => { if (g[5] < h) sc[g[2]]++; });
  const evs = []; D.g.filter(g => g[5] === h || (h === 2 && g[5] === 3)).forEach(g => evs.push({ m: g[1] + (g[5] === 3 ? 30 : 0), t: 'g', g }));
  D.rd.filter(r => (h === 1 ? r[1] <= 45 : r[1] > 45)).forEach(r => evs.push({ m: r[1], t: 'r', r }));
  D.pm.filter(p => (h === 1 ? p[1] <= 45 : p[1] > 45)).forEach(p => evs.push({ m: p[1], t: 'p', p }));
  D.ch.filter(c => c[5] === h).slice(0, 2).forEach(c => evs.push({ m: c[1], t: 'c', c }));
  evs.sort((a, b) => a.m - b.m);
  let prev = null;
  for (const x of evs) {
    if (x.t === 'g') { sc[x.g[2]]++; let s = brGoalSent(D, x.g, sc); if (prev && prev.t === 'g' && prev.g[2] === x.g[2] && x.m - prev.m <= 5 && /^\S+ \S+/.test(s) && !/^(In|Die) /.test(s)) { const w = s.split(' '); s = `Nur ${x.m - prev.m <= 1 ? 'eine Minute' : txNum(x.m - prev.m) + ' Minuten'} später ${w[1]} ${w[0]} ${w.slice(2).join(' ')}`; } out.push(s); }
    else if (x.t === 'r') out.push(txF(brU(['In der {M} Minute sah {S} {K}, {T} musste fortan in Unterzahl spielen.', '{S} flog in der {M} Minute mit {K} vom Platz.'], 'rd'), { M: brMin(x.r[1]), S: brF(x.r[0]), K: x.r[3] ? 'Gelb-Rot' : 'Rot', T: brN(x.r[2] === 0 ? D.h : D.a) }));
    else if (x.t === 'p') out.push(x.p[3] ? `${brL(x.p[0])} scheiterte in der ${brMin(x.p[1])} Minute vom Punkt an ${brL(x.p[3])}.` : `${brL(x.p[0])} vergab in der ${brMin(x.p[1])} Minute einen Strafstoß.`);
    else if (x.t === 'c' && out.length < 4) { const c = x.c; out.push(txF(brU(c[3] === 'p' ? ['{S} traf nur den Pfosten ({M}).', 'Pech hatte {S}, dessen Abschluss am Aluminium landete ({M}).'] : c[3] === 's' ? ['{K} parierte stark gegen {S} ({M}).', 'Eine Großchance von {S} vereitelte {K} ({M}).'] : ['{S} vergab eine große Möglichkeit ({M}).', 'Frei vor dem Tor verpasste {S} ({M}).'], 'ch' + c[3]), { S: brL(c[0]), K: c[4] ? brL(c[4]) : 'der Torwart', M: `${brMin(c[1])}` })); }
    prev = x;
  }
  return out;
}
function brHalfHead(D, F, h) {
  const gs = D.g.filter(g => g[5] === h || (h === 2 && g[5] === 3)); const T = s => brN(s === 0 ? D.h : D.a);
  if (h === 1) {
    if (!gs.length) return brU(['Torlose erste Hälfte', 'Abtasten vor der Pause', 'Viel Taktik, wenig Tore'], 'h1');
    const dbl = gs.find((g, i) => i && gs[i - 1][2] === g[2] && g[1] - gs[i - 1][1] <= 5); if (dbl) return `${T(dbl[2])}er Doppelschlag`.replace(/(er|n)er Doppelschlag$/, '$1er Doppelschlag').replace(/^(.*?)er Doppelschlag$/, (m, a) => `Doppelschlag von ${a}`);
    if (gs[0][1] <= 10) return `${T(gs[0][2])} erwischt den besseren Start`;
    return `${T(gs[gs.length - 1][2])} ${gs.length >= 3 ? 'bei einem munteren Hin und Her vorne' : 'trifft vor der Pause'}`.replace(' bei einem munteren Hin und Her vorne', ' behält im Schlagabtausch die Oberhand');
  }
  if (F.late) return `${brL(F.late[0])} ${F.W < 0 ? 'rettet den Punkt' : 'sticht spät'}`;
  if (F.W >= 0 && F.behind[F.W] && F.ht[F.W] <= F.ht[1 - F.W]) return `${T(F.W)} kommt zurück`;
  if (!gs.length) return brU(['Keine Tore mehr nach der Pause', 'Ein zähes zweites Durchgang'.replace('Ein zähes zweites', 'Zäher zweiter'), 'Nach der Pause tut sich nichts mehr'], 'h2');
  const last = gs[gs.length - 1]; return F.W >= 0 && last[2] === F.W ? `${brL(last[0])} macht alles klar` : `${T(last[2])} gibt nicht auf`;
}

// ---------- Stimmen nach dem Spiel ----------
function brQuote(D, F, s, role) {
  const won = F.W === s, lost = F.W === 1 - s; const xg = D.st && D.st.xg; const better = xg ? xg[s] - xg[1 - s] >= 0.4 : false, worse = xg ? xg[1 - s] - xg[s] >= 0.4 : false;
  const red = D.rd.some(r => r[2] === s); const lateFor = F.late && F.late[2] === s, lateAg = F.late && F.late[2] !== s;
  let pool;
  if (role === 'coach') pool = won ? (F.behind[s] ? ['Die Moral der Mannschaft war heute überragend. Wir lagen hinten und haben nie aufgehört, an uns zu glauben.', 'Nach dem Rückstand so zurückzukommen, das zeigt den Charakter dieser Truppe.'] : worse ? ['Wir waren heute bereit zu leiden. Das gehört auch dazu, und am Ende zählen die drei Punkte.', 'Es war nicht alles schön, aber wir haben die Tore gemacht, und darum geht es.'] : ['Ich freue mich, dass wir das auf den Platz bekommen haben, was wir uns vorgenommen haben.', 'Das war eine Gesamtleistung der Mannschaft. Wir haben verdient gewonnen.', 'Wir haben uns belohnt. Die Jungs haben in der Woche hart gearbeitet.']) :
    lost ? (red ? ['Mit dem Platzverweis wurde es natürlich doppelt schwer. Das werde ich intern ansprechen.', 'In Unterzahl war es dann eine ganz andere Aufgabe.'] : better ? ['Wir hatten genug Chancen, aber wir machen sie nicht. So verlierst du solche Spiele.', 'Wenn du deine Möglichkeiten nicht nutzt, wird es bitter. Das war heute so.'] : lateAg ? ['Das tut weh, so kurz vor Schluss. Wir müssen das Ding über die Zeit bringen.'] : ['Wir lassen den Gegner zu einfach Tore schießen. Das müssen wir ganz klar aufarbeiten.', 'Die Basics haben heute gefehlt. Das war in vielen Bereichen zu wenig.', 'Wir sind definitiv nicht zufrieden. Jetzt müssen wir schnell die richtigen Schlüsse ziehen.']) :
    lateFor ? ['Die Mannschaft hat nie aufgegeben, das freut mich besonders.', 'Wir haben bis zur letzten Sekunde an den Punkt geglaubt.'] : lateAg ? ['Ein Gegentor so spät, das ist natürlich ärgerlich.'] : better ? ['Mit ein bisschen mehr Glück nehmen wir heute drei Punkte mit.', 'Ich hatte das Gefühl, dass wir näher am Sieg waren.'] : worse ? ['Wir nehmen den Punkt gerne mit, es war kein einfaches Spiel.', 'Am Ende ist der Punkt in Ordnung, der Gegner hatte gute Phasen.'] : ['Ein gerechtes Ergebnis, beide Teams hatten ihre Momente.', 'Wir nehmen den Punkt mit und schauen nach vorne.'];
  else if (role === 'scorer') pool = won ? ['Ein schönes Gefühl, dass wir den Fans etwas zurückgeben konnten.', 'Das Tor ist schön, aber wichtiger sind die drei Punkte.', 'Ich will einfach der Mannschaft helfen, heute hat es mit dem Treffer geklappt.', 'Wir haben unter der Woche genau daran gearbeitet.'] : ['Mein Tor bringt uns leider nichts. Wir müssen weiterarbeiten.', 'Ärgerlich, dass es trotz des Treffers nicht gereicht hat.'];
  else pool = won ? ['Am Ende froh, dass hinten keiner mehr reinfällt.', 'Wir haben als Team sehr gut gearbeitet.'] : lost ? ['Viele kleine Momente sind heute unglücklich für uns gelaufen.', 'Wir müssen jetzt noch enger zusammenstehen.', 'Wir haben heute ein paar Geschenke verteilt.'] : ['Ärgerlich, dass wir uns nicht belohnt haben.', 'Es ist ein Punkt, drei wären deutlich besser gewesen.'];
  return brU(pool, 'q' + role + s);
}
function brVoices(D, F, outlet) {
  const my = typeof myClub === 'function' ? myClub() : null; const out = [];
  const say = brU(['sagte', 'meinte', 'bilanzierte', 'erklärte'], 'sy'); const mic = outlet ? ` am Mikrofon von ${outlet}` : '';
  for (const s of (F.W === 0 ? [0, 1] : F.W === 1 ? [1, 0] : [0, 1])) {
    const cid = s === 0 ? D.h : D.a; const c = G.clubs[cid]; if (!c) continue; const mine = my && my.id === cid;
    if (mine) { const q = typeof mdQuote === 'function' ? mdQuote({ d: D.d }) : null; if (q) out.push(`„${q.replace(/\.$/, '')}“, ${say} ${G.manager.name}${mic}.`); else { const sc = D.g.filter(g => g[2] === s).map(g => g[0])[0]; const pid = sc || (D.rt.filter(r => r[2] === s).sort((a, b) => b[1] - a[1])[0] || [])[0]; if (pid && G.players[pid]) out.push(`„${brQuote(D, F, s, sc ? 'scorer' : 'player').replace(/\.$/, '')}“, ${say} ${brF(pid)}${mic}.`); } continue; }
    const co = c.coach; if (co) out.push(`„${brQuote(D, F, s, 'coach').replace(/\.$/, '')}“, ${brU(['sagte', 'meinte', 'erklärte', 'bilanzierte'], 'sy2')} ${s === 0 ? brN(D.h) : brN(D.a)}-Trainer ${co.fn} ${co.ln}${out.length ? '' : mic}.`);
  }
  return out;
}

// ---------- Infokasten ----------
function brBox(D, F) {
  const rt = D.rt.slice().sort((a, b) => b[1] - a[1]); const gaW = id => D.g.filter(g => g[0] === id).length * 0.8 + D.g.filter(g => g[4] === id).length * 0.4;
  const mvp = rt.slice().sort((a, b) => (b[1] + gaW(b[0])) - (a[1] + gaW(a[0])))[0];
  const xg = D.st && D.st.xg ? D.st.xg[0] + D.st.xg[1] : 2.5; const sh = D.st && D.st.sh ? D.st.sh[0] + D.st.sh[1] : 24;
  let sn = 4 - Math.min(5, F.tot) * 0.35 - Math.max(0, xg - 2.2) * 0.35 - Math.max(0, sh - 24) * 0.03 - (F.late ? 0.5 : 0) - (D.g.length && (F.behind[0] || F.behind[1]) && F.W >= 0 && F.behind[F.W] ? 0.5 : 0) + (F.tot === 0 && sh < 18 ? 0.5 : 0);
  sn = Math.round(clamp(sn, 1, 5.5) * 2) / 2;
  const rn = D.ref ? Math.round(clamp(2 + D.re[0] * 1.25 + D.re[1] * 0.5 + ((D.rd.length + (D.pm.length ? 1 : 0)) && !D.re[0] ? 0.5 : 0), 1, 6) * 2) / 2 : null;
  const notes = s => D.rt.filter(r => r[2] === s && r[3] >= 30).sort((a, b) => b[3] - a[3]).slice(0, 14).map(r => [r[0], r[1]]);
  return { mvp: mvp ? [mvp[0], mvp[1], mvp[2]] : null, sn, ref: D.ref ? [D.ref, rn] : null, st: D.st, att: D.att, sold: D.sold, nh: notes(0), na: notes(1) };
}
function brSnTxt(D, F, sn) {
  if (sn <= 2) return brU(['Eine packende Partie mit vielen Höhepunkten, die bis zum Schluss fesselte.', 'Ein Spiel, das alles hatte: Tore, Chancen und Dramatik.'], 'sn1');
  if (sn <= 3) return brU(['Eine unterhaltsame Partie mit Chancen auf beiden Seiten.', 'Ein ordentliches Spiel mit einigen sehenswerten Szenen.'], 'sn2');
  if (sn <= 4) return brU(['Ein Spiel mit Licht und Schatten, phasenweise zäh.', 'Über weite Strecken ein Duell ohne große Spannungsmomente.'], 'sn3');
  return brU(['Eine zähe Angelegenheit mit wenigen Höhepunkten.', 'Viel Krampf, wenig Fußball – ein Spiel zum Vergessen.'], 'sn4');
}

// Gab es in dieser Saison schon das Hinspiel (vor diesem Spiel)?
function brHin(D) { const L = G.leagues[D.lid]; if (!L) return false; for (const R of L.rounds) for (const m of R.m) if (m[0] === D.a && m[1] === D.h && m[2] != null) return true; return false; }
// ---------- Artikel: Fachblatt-Analyse ----------
function brNextTxt(cid) {
  if (typeof nextMatchOf !== 'function') return null; const nm = nextMatchOf(cid, G.day); if (!nm) return null;
  const home = nm.m[0] === cid; const opp = home ? nm.m[1] : nm.m[0]; if (!G.clubs[opp]) return null;
  const cup = G.cups && G.cups[nm.lid]; const cn = cup && CUPS[nm.lid] ? ((/League|Liga/.test(CUPS[nm.lid].n) ? ' in der ' : ' im ') + CUPS[nm.lid].n) : '';
  return `${brN(cid)} ${home ? 'empfängt' : 'gastiert'} am ${TX_WD[wday(nm.d)]} (${timeTxt(nm.m[5])} Uhr)${cn} ${home ? '' : 'bei '}${brN(opp)}`.replace(/  +/g, ' ');
}
function brLineupTxt(D, s) {
  const x = D.lm[s]; if (x && x.ch && x.ch.i && !x.ch.i.length && x.lp && x.lp.d != null && D.d - x.lp.d > 35) return `${brN(s === 0 ? D.h : D.a)} begann mit derselben Elf wie im letzten Pflichtspiel der Vorsaison.`;
  if (!x || !x.ch || !x.ch.i || !x.ch.i.length) return null; const cid = s === 0 ? D.h : D.a; const c = G.clubs[cid]; const co = c && c.coach ? `${c.coach.fn} ${c.coach.ln}` : 'der Trainer';
  const lp = x.lp && G.clubs[x.lp.o] ? `${x.lp.f > x.lp.a ? 'dem ' + x.lp.f + ':' + x.lp.a + '-Sieg' : x.lp.f < x.lp.a ? 'der ' + x.lp.f + ':' + x.lp.a + '-Niederlage' : 'dem ' + x.lp.f + ':' + x.lp.a} ${x.lp.h ? 'gegen' : 'bei'} ${brN(x.lp.o)}` : null;
  const n = x.ch.i.length; const ins = x.ch.i.map(brL), outs = x.ch.o.map(brL);
  if (x.lp && x.lp.d != null && D.d - x.lp.d > 35) { const nz = typeof vsNewIn === 'function' ? vsNewIn(cid, x.ch.i).map(brL) : [];
    return `Im Vergleich zum letzten Pflichtspiel der Vorsaison${lp ? ', ' + lp + ',' : ''} standen bei ${brN(cid)} ${n === 1 ? 'ein neuer Spieler' : txNum(n) + ' neue Spieler'} in der Startelf${nz.length ? `, darunter ${nz.length === 1 ? 'der Zugang' : 'die Zugänge'} ${brList(nz)}` : ''}.`; }
  const my = typeof myClub === 'function' ? myClub() : null; const who = my && my.id === cid && typeof canCoach === 'function' && canCoach() ? G.manager.name : co;
  return `${lp ? `Nach ${lp} ` : ''}${lp ? 'nahm' : 'Nahm'} ${who} ${n === 1 ? 'eine Änderung' : txNum(n) + ' Änderungen'} vor: ${brList(ins)} ${n === 1 ? 'begann' : 'begannen'} für ${brList(outs)}.`.replace(/^Nach (.+?) nahm (.+?) vor:/, (m0, a, b) => `Nach ${a} nahm ${b} vor:`);
}
function brKickerArticle(D) {
  const F = brFacts(D); const H = brHeads(D, F); const box = brBox(D, F); const T = s => brN(s === 0 ? D.h : D.a);
  const W = F.W; const b = [];
  // Vorspann
  const lead = W >= 0 ? `${brN(W === 0 ? D.h : D.a)} hat ${brN(W === 0 ? D.a : D.h)} ${D.ko && D.ko.x === 'n.V.' ? 'nach Verlängerung ' : ''}mit ${Math.max(D.hg, D.ag)}:${Math.min(D.hg, D.ag)} besiegt${D.ko && D.ko.x === 'i.E.' ? ' (im Elfmeterschießen)' : ''}.` : `${brN(D.h)} und ${brN(D.a)} haben sich ${D.hg}:${D.ag} getrennt.`;
  const s1 = H.S[0]; const ctx = [];
  if (s1 && s1.k === 'turn') ctx.push(`Dabei lag ${T(W)} zwischenzeitlich zurück.`);
  if (s1 && s1.k === 'set') ctx.push(`Gleich ${txNum(F.set[W])} Treffer fielen nach Standardsituationen.`);
  if (s1 && s1.k === 'bef') ctx.push(`Nach ${F.ser[W].ws} sieglosen Spielen ist es ein kleiner Befreiungsschlag.`);
  if (s1 && s1.k === 'lead') ctx.push(`${T(F.lead)} übernimmt damit die Tabellenführung.`);
  if (s1 && s1.k === 'rob') ctx.push(`Die besseren Chancen hatte allerdings ${T(1 - W)}.`);
  if (s1 && s1.k === 'kp') ctx.push(`Großen Anteil daran hatte Torhüter ${brL(F.keeper[0])}.`);
  if (!ctx.length && D.tb) { const s = W >= 0 ? W : 0; ctx.push(D.tb.a[s] < D.tb.b[s] ? `${T(s)} verbessert sich damit auf Rang ${D.tb.a[s]}.` : `${T(s)} steht nun auf Rang ${D.tb.a[s]}.`); }
  if (D.r === 1 && D.tb && typeof vsOpener === 'function') { const lid = D.lid; ctx.length = 0; ctx.push(vsOpener(W >= 0 ? (W === 0 ? D.h : D.a) : D.h, lid, W >= 0, false)); if (W >= 0) { const L2 = W === 0 ? D.a : D.h; const t2 = vsTag(L2, lid); if (t2 === 'Aufsteiger' || t2 === 'Titelverteidiger' || t2 === 'Absteiger') ctx.push(`${t2} ${brN(L2)} startet dagegen mit einer Niederlage.`); } }
  b.push((lead + ' ' + ctx.join(' ')).trim());
  if (D.tb && typeof vsDuelTxt === 'function' && typeof txHinspiel === 'function' && !brHin(D)) { const vd = vsDuelTxt(D.h, D.a); if (vd && (D.r <= 8 || H.S.length < 2)) b.push(vd.replace('In der Vorsaison', 'Zur Einordnung: In der Vorsaison')); }
  // Ausgangslage
  const lu = [brLineupTxt(D, 0), brLineupTxt(D, 1)].filter(Boolean); if (lu.length) b.push(lu.join(' '));
  // erste Halbzeit
  const h1 = brHalf(D, F, 1); b.push('## ' + brHalfHead(D, F, 1)); b.push(h1.length ? h1.join(' ') : brU(['In der ersten Hälfte neutralisierten sich beide Teams weitgehend.', 'Zwingende Torchancen blieben vor der Pause Mangelware.'], 'e1'));
  if (F.ht) b.push(F.ht[0] === F.ht[1] ? `Mit ${F.ht[0]}:${F.ht[1]} ging es in die Kabinen.` : `Zur Pause führte ${T(F.ht[0] > F.ht[1] ? 0 : 1)} mit ${Math.max(...F.ht)}:${Math.min(...F.ht)}.`);
  // zweite Halbzeit
  const h2 = brHalf(D, F, 2); b.push('## ' + brHalfHead(D, F, 2)); b.push(h2.length ? h2.join(' ') : brU(['Nach dem Seitenwechsel passierte nicht mehr viel.', 'Im zweiten Durchgang fehlte beiden Teams die Durchschlagskraft.'], 'e2'));
  if (D.ko && D.ko.x === 'i.E.') b.push(`Im Elfmeterschießen behielt ${brN(D.ko.w)} mit ${D.ko.ps} die Oberhand.`);
  if (D.st && D.st.poss && Math.abs(D.st.poss[0] - D.st.poss[1]) >= 16) { const ps = D.st.poss[0] > D.st.poss[1] ? 0 : 1; b.push(`${T(ps)} hatte mit ${D.st.poss[ps]} Prozent deutlich mehr vom Ball${D.st.xg ? `, bei den Expected Goals stand es am Ende ${D.st.xg[0].toFixed(2).replace('.', ',')} zu ${D.st.xg[1].toFixed(2).replace('.', ',')}` : ''}.${D.st.xg && D.st.xg[1 - ps] - D.st.xg[ps] >= 0.3 ? ` Die gefährlicheren Szenen hatte dennoch ${T(1 - ps)}.` : ''}`); }
  // Ausblick
  const nx = [brNextTxt(D.h), brNextTxt(D.a)].filter(Boolean); if (nx.length) b.push(nx.join('. ') + '.');
  return { h: H.kicker, s: H.sub, b, box, sn: brSnTxt(D, F, box.sn) };
}
// ---------- Artikel: Bericht des Fernsehsenders ----------
function brSenderArticle(D, outlet) {
  const F = brFacts(D); const H = brHeads(D, F); const T = s => brN(s === 0 ? D.h : D.a); const W = F.W; const b = [];
  const htT = F.ht ? ` (${F.ht[0]}:${F.ht[1]})` : '';
  const ctx = D.tb ? (W >= 0 ? (D.tb.a[W] === 1 ? ' und bleibt an der Spitze' : D.tb.a[W] < D.tb.b[W] ? ` und klettert auf Rang ${D.tb.a[W]}` : '') : '') : '';
  const wS = `${Math.max(D.hg, D.ag)}:${Math.min(D.hg, D.ag)}`, htW = F.ht ? ` (${W === 1 ? F.ht[1] + ':' + F.ht[0] : F.ht[0] + ':' + F.ht[1]})` : '';
  b.push(W >= 0 ? `${G.clubs[W === 0 ? D.h : D.a].name} hat ${W === 1 ? `auswärts bei ${G.clubs[D.h].name}` : `gegen ${G.clubs[D.a].name}`} ${D.ko && D.ko.x === 'n.V.' ? 'nach Verlängerung ' : D.ko && D.ko.x === 'i.E.' ? 'im Elfmeterschießen ' : ''}mit ${D.ko && D.ko.x === 'i.E.' ? D.ko.ps : wS}${D.ko && D.ko.x === 'i.E.' ? '' : htW} gewonnen${ctx}.` : `${G.clubs[D.h].name} und ${G.clubs[D.a].name} haben sich ${D.hg}:${D.ag}${htT} unentschieden getrennt.`);
  if (D.r === 1 && D.tb && typeof vsOpener === 'function' && W >= 0) b.push(vsOpener(W === 0 ? D.h : D.a, D.lid, true, false));
  const byS = s => D.g.filter(g => g[2] === s).map(g => `${brF(g[0])} (${brMin(g[1])}${g[3] === 'p' ? ', Foulelfmeter' : ''})`);
  const sc = [byS(0), byS(1)]; const tx = [];
  if (sc[0].length) tx.push(`Für ${T(0)} ${sc[0].length > 1 ? 'trafen' : 'traf'} ${brList(sc[0])}`); if (sc[1].length) tx.push(`${tx.length ? 'für' : 'Für'} ${T(1)} ${sc[1].length > 1 ? 'trafen' : 'traf'} ${brList(sc[1])}`);
  if (tx.length) b.push(tx.join(', ') + '.');
  if (F.red) b.push(`${brF(F.red[0])} sah in der ${brMin(F.red[1])} Minute ${F.red[3] ? 'Gelb-Rot' : 'die Rote Karte'}.`);
  const v = brVoices(D, F, outlet); if (v.length) b.push(v[0]);
  const h1 = brHalf(D, F, 1), h2 = brHalf(D, F, 2);
  b.push('## ' + brHalfHead(D, F, 1)); b.push(h1.length ? h1.join(' ') : 'Torchancen waren in der ersten Hälfte Mangelware.');
  if (v[1]) b.push(v[1]);
  b.push('## ' + brHalfHead(D, F, 2)); b.push(h2.length ? h2.join(' ') : 'Nach der Pause änderte sich am Spielstand nichts mehr.');
  const nx = [brNextTxt(D.h), brNextTxt(D.a)].filter(Boolean); if (nx.length) { b.push('## ' + `${T(0)} ${brU(['als Nächstes', 'weiter'], 'nx')} ${nx[0] && nx[0].includes('gastiert') ? 'auswärts' : 'gefordert'}`.replace(/ (als Nächstes|weiter) (auswärts|gefordert)$/, (m0, a, c) => ` und ${T(1)}: So geht es weiter`)); b.push(nx.join('. ') + '.'); }
  return { dz: H.dz, h: H.sender, b };
}
// ---------- Eintrag für die Spieltagsübersicht ----------
function brMini(D) { const F = brFacts(D); const H = brHeads(D, F); return [H.dz, H.sender, `${brN(D.h)} ${D.hg}:${D.ag} ${brN(D.a)}`]; }
// ---------- Aufruf nach dem eigenen Spiel ----------
function brArticles(P) {
  const D = P.D; if (!D) return false;
  const my = typeof myClub === 'function' ? myClub() : null; const ser = 'FußballWoche digital', tv = 'Sport am Abend';
  const K = brKickerArticle(D); const A1 = mdArticle(ser, 'analyse', K.h, K.s, K.b, { box: K.box, sn: K.sn, hId: D.h, aId: D.a, au: kfName('fw' + (my ? my.id : D.h)) });
  const S = brSenderArticle(D, tv); const A2 = mdArticle(tv, 'bericht', S.h, `${G.clubs[D.h].name} – ${G.clubs[D.a].name} ${D.hg}:${D.ag}`, S.b, { dz: S.dz, au: kfName('tv' + (my ? my.id : D.h)) });
  if (typeof mdPost === 'function' && my) { mdPost('o:' + ser, `${K.h} – die Analyse mit allen Noten. 👉 ${mdTag(my)}`, { club: my, f: 0.35, art: A1.id }); mdPost('o:' + tv, `${S.dz}: ${S.h} ${mdTag(my)}`, { club: my, f: 0.3, art: A2.id }); }
  return true;
}

// ---------- Elf des Tages: Noten aller Spiele der eigenen Liga sammeln (feste Größe) ----------
function brRec(lid, rIdx, m, res) {
  const my = typeof myClub === 'function' ? myClub() : null; if (!my || lid !== my.league || !res || !res.ratings) return;
  if (typeof mdInit === 'function') mdInit(); if (!G.md) return; const E = G.md.eot = (G.md.eot && G.md.eot.l === lid && G.md.eot.r === rIdx) ? G.md.eot : { l: lid, r: rIdx, p: [] };
  const mins = Object.assign({}, res.RH && res.RH.mins, res.RA && res.RA.mins); const pos = Object.assign({}, res.RH && res.RH.posOf, res.RA && res.RA.posOf);
  for (const id in res.ratings) { const p = G.players[id]; if (!p || (mins[id] || 0) < 45) continue; const g = (res.ev || []).filter(e => e.t === 'goal' && e.p == id).length; E.p.push([+id, Math.round(res.ratings[id] * 10) / 10 + g * 0.3, pos[id] || p.pos, p.club]); }
  E.p.sort((a, b) => b[1] - a[1]); const cap = { T: 3, A: 8, M: 7, S: 7 }, cnt = { T: 0, A: 0, M: 0, S: 0 }; E.p = E.p.filter(x => { const k = BR_GRP(x[2]); return ++cnt[k] <= cap[k]; });
}
const BR_GRP = p => /^(TW|GK)$/.test(p) ? 'T' : /^(IV|LV|RV|LIB|LWB|RWB|CB|LB|RB)$/.test(p) ? 'A' : /^(ST|MS|HS|LA|RA|LF|RF|CF)$/.test(p) ? 'S' : 'M';
function brEleven(lid, rIdx) {
  const E = G.md && G.md.eot; if (!E || E.l !== lid || E.r !== rIdx) return null;
  const need = { T: 1, A: 4, M: 3, S: 3 }; const out = { T: [], A: [], M: [], S: [] };
  for (const x of E.p) { const k = BR_GRP(x[2]); if (out[k].length < need[k]) out[k].push(x); }
  if (!out.T.length) return null; return out;
}
// Spieltagsübersicht: Dachzeile + Titel je Spiel, dazu die Elf des Tages
function brMatchday(lid, rIdx) {
  const L = G.leagues[lid]; if (!L || !L.rounds[rIdx]) return null; const rows = [];
  for (const m of L.rounds[rIdx].m) {
    const x = G.mr && Object.values(G.mr).find(y => y.lid === lid && y.h === m[0] && y.a === m[1] && y.r === rIdx);
    try { rows.push(x ? brMini(brPrepMini(x)) : [m[2] === m[3] ? 'Punkteteilung' : 'Drei Punkte', `${brN(m[0])} ${m[2]}:${m[3]} ${brN(m[1])}`, `${brN(m[0])} ${m[2]}:${m[3]} ${brN(m[1])}`]); } catch (e) { console.error(e); }
  }
  const el = brEleven(lid, rIdx);
  const eleven = el ? ['T', 'A', 'M', 'S'].map(k => el[k].map(x => `${brL(x[0])} (${brN(x[3])})`).join(' – ')).filter(Boolean) : null;
  return { rows, eleven };
}
