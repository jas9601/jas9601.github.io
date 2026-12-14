// Kabinenpredigt – Transferwelt: Gerüchte aus echten Bedarfen, Stufenleiter, Reporter mit Trefferquote, Liveblog, Gerüchteküche, Vereinsmeldungen
'use strict';

const TW_REP = [
  { n: 'Mara Lenz', o: 'FußballWoche digital', q: 0.86, l: 'DE' }, { n: 'Jonas Petri', o: 'Sport am Abend', q: 0.8, l: 'DE' }, { n: 'Kalle Brenner', o: 'Abseits-Blatt', q: 0.48, l: 'DE' },
  { n: 'Sven Ohlig', o: 'Bolzplatz-Bote', q: 0.4, l: 'DE' }, { n: 'Tom Hadley', o: 'The Touchline', q: 0.78, l: 'EN' }, { n: 'Fabio Rinaldi', o: 'Calcio Oggi', q: 0.72, l: 'IT' },
  { n: 'Diego Marín', o: 'Diario del Gol', q: 0.62, l: 'ES' }, { n: 'Léo Martin', o: 'Le Ballon', q: 0.68, l: 'FR' },
];
const TW_ST = ['Im Gespräch', 'Interesse bestätigt', 'Konkrete Gespräche', 'Positive Tendenz', 'Einigung erzielt', 'Offiziell'];
const TW_BASE = [12, 25, 42, 62, 85, 100];
function twInit() { if (!G.tw) G.tw = { r: [], b: [], off: [], hit: TW_REP.map(() => [0, 0]), nid: 1 }; return G.tw; }
const twH = s => txH32(String(s));
const twPick = (arr, s) => arr[twH(s) % arr.length];
const twN = cid => G.clubs[cid] ? SHORTN(cid) : '?';
const twNm = p => `${p.fn} ${p.ln}`;
const twLand = c => c ? (c.land || 'DE') : 'DE';
function twRepFor(c, cred) { const L = twLand(c); const pool = TW_REP.map((r, i) => [r, i]).filter(([r]) => r.l === L || (L !== 'DE' && r.l === 'EN')); const list = pool.length ? pool : TW_REP.map((r, i) => [r, i]); const srt = list.sort((a, b) => cred ? b[0].q - a[0].q : a[0].q - b[0].q); return srt[twH('rp' + G.day + list.length + c.id) % Math.min(2, srt.length)][1]; }
function twRate(i) { const h = twInit().hit[i] || [0, 0]; const n = h[0] + h[1]; return n ? Math.round(h[0] / n * 100) : null; }
// Liveblog-Eintrag (feste Größe)
function twBlog(txt, k, pid) {
  const T = twInit(); const mins = 7 * 60 + (twH('bt' + G.day + T.b.length) % (15 * 60)); const last = T.b[0];
  const t = last && last.d === G.day ? Math.min(23 * 60 + 50, Math.max(last.t + 9 + twH('bt2' + T.b.length) % 50, mins)) : mins;
  T.b.unshift({ d: G.day, t, x: txt, k: k || '', p: pid || 0 }); if (T.b.length > 60) T.b.length = 60;
}
const twClock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
// ---------- Gerücht anlegen ----------
function twRumNew(p, to, real, rep, stage, fee) {
  const T = twInit(); if (!p || !to || !p.club || p.club === to.id) return null;
  if (T.r.some(x => x.pid === p.id && x.to === to.id && !x.e)) return null;
  const R = { id: T.nid++, pid: p.id, from: p.club, to: to.id, d: G.day, s: stage || 0, real: real ? 1 : 0, rep, fee: fee || roundMoney(marketValue(p) * (0.9 + (twH('fe' + p.id) % 40) / 100)), pct: 0, e: '', h: [[G.day, stage || 0, rep]], c: 3 + twH('cm' + p.id + to.id) % 40 };
  R.pct = twPct(R); T.r.unshift(R);
  while (T.r.length > 40) { const i = T.r.map(x => !!x.e).lastIndexOf(true); T.r.splice(i >= 0 ? i : T.r.length - 1, 1); }
  const r = TW_REP[rep]; const sea = twH('ru' + R.id) % 3;
  twBlog([`${r.n} (${r.o}): ${to.name} beschäftigt sich mit ${twNm(p)} von ${twN(p.club)}.`, `+++ ${twNm(p)} ein Thema bei ${twN(to.id)} +++ Laut ${r.o} gibt es erste Gespräche.`, `Neues Gerücht: ${twN(to.id)} soll an ${twNm(p)} (${p.pos}, ${age(p, G.season)}) interessiert sein – Quelle: ${r.n}.`][sea], 'ru', p.id);
  return R;
}
// Community-Prozente: Stufe, Glaubwürdigkeit der Quelle, ein bisschen Bauchgefühl
function twPct(R) { const rep = TW_REP[R.rep] || TW_REP[0]; const v = TW_BASE[R.s] * (0.55 + rep.q * 0.6) + (R.real ? 6 : -6) + ((twH('pc' + R.id + G.day) % 11) - 5); return clamp(Math.round(v), 2, R.s >= 5 ? 100 : 97); }
// Stufe hochsetzen
function twStep(R, to) {
  const p = G.players[R.pid]; if (!p) return; R.s = Math.min(5, to); R.h.push([G.day, R.s, R.rep]); if (R.h.length > 6) R.h.splice(1, 1); R.pct = twPct(R); R.c += 5 + twH('cc' + R.id + G.day) % 30;
  const r = TW_REP[R.rep]; const T = twN(R.to);
  const txt = R.s === 1 ? `${r.n} legt nach: Das Interesse von ${T} an ${twNm(p)} ist konkret.` : R.s === 2 ? `+++ Gespräche laufen +++ ${T} und ${twN(R.from)} verhandeln über ${twNm(p)}. Im Raum stehen rund ${money(R.fee)}.` : R.s === 3 ? `Positive Tendenz bei ${twNm(p)}: Der Spieler soll sich mit ${T} weitgehend einig sein (${r.o}).` : R.s === 4 ? `🚨 Einigung! ${twNm(p)} wechselt zu ${T}. Ablöse: rund ${money(R.fee)}. Nur noch Medizincheck und Unterschrift fehlen.` : `✅ Offiziell: ${twNm(p)} wechselt zu ${T}.`;
  twBlog(txt, 'st', p.id);
}
function twEnd(R, why) {
  const T = twInit(); if (R.e) return; R.e = why; const hit = why === 'done'; const h = T.hit[R.rep]; if (h) { h[hit ? 0 : 1]++; }
  if (!hit) { const p = G.players[R.pid]; if (p && R.s >= 1) twBlog(why === 'other' ? `Thema erledigt: ${twNm(p)} wechselt nicht zu ${twN(R.to)}.` : `Geplatzt: Aus dem Wechsel von ${twNm(p)} zu ${twN(R.to)} wird nichts.`, 'x', p.id); }
}
// ---------- Täglich ----------
function twDay() {
  if (!G.v3) return; const T = twInit(); const win = inWindow(); const my = myClub();
  // neue Gerüchte aus echten Bedarfen
  const n = win ? 2 + (twH('nd' + G.day) % 3) : (twH('nd' + G.day) % 4 === 0 ? 1 : 0);
  const keys = Object.keys(G.clubs); const rel = keys.filter(k => { const c = G.clubs[k]; return c.league && !c.par && (my && c.league === my.league); }); const de = keys.filter(k => { const c = G.clubs[k]; return c.league && !c.par && c.land === 'DE' && ['BL1', 'BL2', 'BL3'].includes(c.league); }); const big = keys.filter(k => { const c = G.clubs[k]; return ['PL', 'LL', 'SA', 'L1'].includes(c.league); });
  for (let i = 0; i < n; i++) {
    const rr = twH('pool' + G.day + i) % 10; const pool = rr < 4 && rel.length ? rel : rr < 7 && de.length ? de : big.length ? big : keys;
    const c = G.clubs[pool[twH('cl' + G.day + i) % pool.length]]; if (!c || c.nt || c.par || !c.league || c === my) continue;
    const need = typeof kpPickPos === 'function' ? kpPickPos(c) : null; const pos = need ? need.pos : POS[twH('ps' + G.day + i) % POS.length];
    const p = twCand(c, pos, i); if (!p) continue;
    const real = (twH('re' + G.day + i) % 100) < (win ? 55 : 30);
    const rep = twRepFor(c, (twH('cr' + G.day + i) % 100) < (real ? 75 : 40)); twRumNew(p, c, real, rep, 0);
  }
  // Boulevard-Ente über eigene Spieler, ab und zu
  if (my && win && twH('mine' + G.day) % 9 === 0) { const ps = my.players.map(id => G.players[id]).filter(p => p && ovr(p) >= (my.str || 60)); const p = ps[twH('mp' + G.day) % Math.max(1, ps.length)]; const big = Object.values(G.clubs).filter(c => c.league && !c.par && (c.str || 0) >= (my.str || 60) + 4); const c = big[twH('mc' + G.day) % Math.max(1, big.length)]; if (p && c) twRumNew(p, c, false, twRepFor(c, false), 0); }
  // Fortschritt
  for (const R of T.r) {
    if (R.e) continue; const p = G.players[R.pid]; const to = G.clubs[R.to];
    if (!p || !to || p.club !== R.from) { twEnd(R, p && p.club === R.to ? 'done' : 'other'); continue; }
    const age_ = G.day - R.h[R.h.length - 1][0];
    if (R.real) {
      if (!win && R.s >= 2) continue;
      if (age_ >= 2 + twH('ag' + R.id + R.s) % 5) { if (R.s < 4) twStep(R, R.s + 1); else twExec(R); }
    } else if (age_ >= 3 + twH('fk' + R.id + R.s) % 6) { if (R.s < 2 && twH('fu' + R.id + R.s) % 3 === 0) twStep(R, R.s + 1); else twEnd(R, 'dead'); }
    if (!R.e && G.day - R.d > 45) twEnd(R, 'dead');
    if (!R.e) R.pct = twPct(R);
  }
}
function twCand(c, pos, salt) {
  const st = starterOvr(c.players.map(id => G.players[id]).filter(Boolean), pos); const I = c.idn; const tgt = I && typeof kpTargetAge === 'function' ? kpTargetAge(I.s) : 26;
  const my = myClub(); let best = null, bs = -1e9; const ids = Object.keys(G.players); const start = twH('st' + c.id + G.day + salt) % ids.length;
  for (let k = 0, f = 0; k < 2500 && f < 25; k++) { const p = G.players[ids[(start + k * 7) % ids.length]]; if (!p || p.pos !== pos || !p.club || p.club === c.id || p.yt || p.loan) continue; if (my && p.club === my.id) continue;
    const o = ovr(p); if (o < st + 1 || o > (c.str || 60) + 8) continue; const ag = age(p, G.season); if (ag > (I && I.s >= 0.4 ? 32 : 30) || ag < 18) continue; const s = G.clubs[p.club]; if (!s || s.par) continue; const fee = askingFee(p, c).fee; if (fee > (orgOf(c).tb || 0)) continue; if (interest(p, c) < 0) continue; f++;
    const sc = o - Math.abs(ag - tgt) * 1.2 + (twH('sc' + p.id + c.id) % 5); if (sc > bs) { bs = sc; best = p; } }
  return best;
}
// echtes Gerücht wird Realität
function twExec(R) {
  const p = G.players[R.pid]; const c = G.clubs[R.to]; const s = G.clubs[R.from]; if (!p || !c || !s) return twEnd(R, 'dead');
  let fee = askingFee(p, c).fee; const tb = orgOf(c).tb || 0; if (fee > tb) { if (fee > tb * 1.25) return twEnd(R, 'dead'); fee = roundMoney(tb); } if (interest(p, c) < -3 || s.players.length <= 17) return twEnd(R, 'dead');
  const w = wageDemand(p, c); R.fee = fee;
  doTransfer(p, c, fee, w, contractYearsAI(p), expRole(p, c)); // twOnTransfer erledigt den Rest
}
// Hook aus doTransfer
function twOnTransfer(p, from, to, fee) {
  if (!G.v3 || !p || !to) return; const T = twInit(); const my = myClub();
  let R = T.r.find(x => x.pid === p.id && x.to === to.id && !x.e);
  for (const x of T.r) if (x.pid === p.id && !x.e && x !== R) twEnd(x, 'other');
  const notable = (fee >= 4e6 && (to.land === 'DE' || (from && from.land === 'DE') || fee >= 15e6)) || (my && (to.league === my.league || (from && from.league === my.league)) && fee >= 5e5) || (my && (to === my || from === my));
  if (!R && !notable) return;
  if (R) { if (R.s < 5) { R.fee = fee || R.fee; twStep(R, 5); } twEnd(R, 'done'); }
  else twBlog(`✅ Offiziell: ${twNm(p)} wechselt ${fee ? 'für ' + money(fee) : 'ablösefrei'} von ${from ? twN(from.id) : 'vereinslos'} zu ${twN(to.id)}.`, 'st', p.id);
  const local = my && (to.league === my.league || (from && from.league === my.league) || to.land === 'DE');
  if (notable && (local || fee >= 25e6)) twOfficial(p, from, to, fee);
}
// Vereinsmeldung mit drei Stimmen
function twOfficial(p, from, to, fee) {
  const T = twInit(); const my = myClub(); const mine = my && to === my;
  const sd = mine && (myRole() === 'sd' || myRole() === 'both') ? G.manager.name : to.sdir ? `${to.sdir.fn} ${to.sdir.ln}` : 'der Sportdirektor';
  const co = mine && (myRole() === 'trainer' || myRole() === 'both') ? G.manager.name : to.coach ? `${to.coach.fn} ${to.coach.ln}` : 'der Trainer';
  const k = twH('of' + p.id + to.id); const ag = age(p, G.season);
  const q1 = twPick([`„${p.ln} ist ein Spieler, den wir schon lange beobachten. ${ag <= 23 ? 'Er hat enormes Potenzial und passt perfekt zu unserem Weg.' : 'Er bringt Qualität und Erfahrung mit, die uns sofort weiterhelfen.'}“`, `„Wir freuen uns sehr, dass wir ${p.fn} ${p.ln} von unserem Weg überzeugen konnten. Er war unser Wunschspieler für diese Position.“`, `„Mit ${p.ln} gewinnen wir ${['TW'].includes(p.pos) ? 'einen starken Rückhalt' : ['IV', 'LV', 'RV', 'ZDM'].includes(p.pos) ? 'defensive Stabilität' : 'Torgefahr und Kreativität'} dazu. Ein wichtiger Baustein.“`], k);
  const q2 = twPick([`„Ich kenne seine Qualitäten genau. Er wird uns mit ${['ST', 'LA', 'RA', 'ZOM'].includes(p.pos) ? 'seinem Zug zum Tor' : 'seiner Zweikampfstärke und Spielintelligenz'} helfen.“`, `„Er passt menschlich und sportlich hervorragend in unsere Mannschaft. Ich freue mich auf die Arbeit mit ihm.“`, `„Ein Spieler, der unser Spiel besser macht. Jetzt geht es darum, ihn schnell zu integrieren.“`], k >>> 2);
  const q3 = twPick([`„Ich habe sofort gespürt, dass ${to.name} der richtige Schritt für mich ist. Ich kann es kaum erwarten, zum ersten Mal vor diesen Fans zu spielen.“`, `„Die Gespräche mit dem Verein waren von Anfang an sehr gut. Ich will hier Titel gewinnen und mich weiterentwickeln.“`, `„Ein großer Tag für mich und meine Familie. Danke an ${from ? from.name : 'alle'} für die gemeinsame Zeit.“`], k >>> 4);
  T.off.unshift({ d: G.day, pid: p.id, n: twNm(p), pos: p.pos, ag, f: from ? from.id : null, t: to.id, fee, und: fee && (twH('ud' + p.id) % 4 === 0) ? 1 : 0, end: p.ctr + 1, q: [[sd, 'Sportdirektor', q1], [co, 'Trainer', q2], [twNm(p), '', q3]] });
  if (T.off.length > 20) T.off.length = 20;
}
// Verhandlungen des Spielers sickern durch
function twLeak(p, to, stage) {
  if (!p || !to) return; const T = twInit(); let R = T.r.find(x => x.pid === p.id && x.to === to.id && !x.e);
  if (!R) R = twRumNew(p, to, true, twRepFor(to, true), Math.max(0, stage - 1));
  if (R && R.s < stage) twStep(R, stage);
}
function twKill(p, to) { const T = twInit(); const R = T.r.find(x => x.pid === p.id && x.to === to.id && !x.e); if (R) twEnd(R, 'dead'); }
