// Kabinenpredigt – Szenen-Labor: typische Spielsituationen auf Knopfdruck, um die 2D-Engine gezielt zu prüfen
'use strict';

const LAB = {
  aufbau: { n: 'Aufbau gegen hohes Pressing', d: 'Dein Torwart hat den Ball, der Gegner läuft hoch an. Kommt ihr flach heraus? Bieten sich Sechser und Achter richtig an?' },
  aufbau2: { n: 'Ruhiger Aufbau gegen Mittelfeldpressing', d: 'Dein Innenverteidiger hat den Ball, der Gegner steht im 4-4-2 an der Mittellinie. Wird angedribbelt, verlagert, durch die Linien gespielt?' },
  lang: { n: 'Langer Ball auf den Stürmer', d: 'Dein Innenverteidiger schlägt lang. Gibt es Kopfballduelle, Ablagen, zweite Bälle?' },
  block: { n: 'Gegen einen tiefen Block', d: 'Der Gegner steht mit allen elf am Strafraum. Wird eingeschnürt, das Netz aufgebaut, nach Lücken gesucht?' },
  konter: { n: 'Konter gegen hohe Linie', d: 'Ballgewinn in deiner Hälfte, der Gegner steht hoch mit Abseitsfalle. Wie läuft der Konter, wie reagiert die Kette?' },
  flanke: { n: 'Flanke von außen', d: 'Dein Flügelspieler ist an der Grundlinie. Wer besetzt den Strafraum, wie verteidigt der Gegner?' },
  verteidigen: { n: 'Verteidigen gegen Ballbesitz', d: 'Der Gegner hat sich im Mittelfeld eingerichtet. Arbeitet deine Mannschaft als Block zurück? Hält die Kette ihre Linie?' },
  ruecklauf: { n: 'Durchbruch über außen', d: 'Der gegnerische Flügelspieler bricht auf deiner Seite durch. Sprintet deine Abwehr neben dem Ball zurück?' },
  eins: { n: 'Allein vor dem Torwart', d: 'Dein Stürmer läuft allein auf den Keeper zu. Kommt der Torwart heraus und verkürzt den Winkel? Lupfer, Flachschuss oder Parade?' },
  rotation: { n: 'Rotation auf dem Flügel', d: 'Dein Flügelspieler hat den Ball an der Seite. Überlappt der Außenverteidiger, unterläuft der Achter, rückt jemand ein?' },
  ecke: { n: 'Ecke', d: 'Eckstoß für dich – mit der Variante aus deinen Standard-Anweisungen (gemischt, erster oder zweiter Pfosten, kurz oder Rückraum).' },
  pressing: { n: 'Dein Pressing', d: 'Der gegnerische Torwart hat den Ball. Wann rückt deine Mannschaft heraus, wer läuft an, wer sichert ab?' },
};
function labOpp() { const my = myClub(); const L = G.leagues[my.league]; const pool = (L ? L.teams : Object.keys(G.clubs)).filter(id => id !== my.id); return UI.labOpp && G.clubs[UI.labOpp] ? UI.labOpp : pool.sort((a, b) => Math.abs(G.clubs[a].str - my.str) - Math.abs(G.clubs[b].str - my.str))[0]; }
function viewLab() {
  const my = myClub(); if (!my) { app.innerHTML = '<div class="card empty">Das Labor braucht einen Verein.</div>'; return; }
  const opp = labOpp(); const L = G.leagues[my.league];
  app.innerHTML = `<div class="top"><h1>🧪 Szenen-Labor</h1></div>
  <div class="card small">Jede Szene startet mit deiner aktuellen Aufstellung und Taktik. Nichts davon zählt: keine Verletzungen, keine Karten, keine Müdigkeit. Mit „🔁 Szene neu“ beginnt sie von vorn. Tipp: In der 2D-Ansicht die 🧠 Denkblasen einschalten.</div>
  <h2>Gegner</h2><div class="card"><select id="labo" style="width:100%">${(L ? L.teams : []).filter(id => id !== my.id).map(id => `<option value="${id}" ${id === opp ? 'selected' : ''}>${esc(G.clubs[id].name)}</option>`).join('')}</select></div>
  <h2>Szenen</h2><div class="card list">${Object.entries(LAB).map(([k, v]) => `<button class="it tap" data-lab="${k}" style="width:100%;text-align:left"><div class="sp col"><b class="small">${esc(v.n)}</b><span class="tiny">${esc(v.d)}</span></div></button>`).join('')}</div>`;
  $('#labo').onchange = e => { UI.labOpp = e.target.value; };
  app.querySelectorAll('[data-lab]').forEach(b => b.onclick = () => startLab(b.dataset.lab));
}
function startLab(kind) {
  const my = myClub(); const opp = labOpp();
  const keep = {}; for (const id of my.players.concat(G.clubs[opp].players)) { const p = G.players[id]; if (p) keep[id] = [p.fit, p.injD, p.injT, p.sus, p.einG]; }
  const M = createMatch(my.id, opp, { live: true, lid: 'TEST' }); M.fx = { lid: 'TEST', ri: 0, m: [my.id, opp, null, null, 0, 0], t: 0 }; M.lab = kind;
  simInit(M); labSetup(M, kind);
  clearInterval(UI.liveTimer);
  UI.live = { Ms: [M], focus: 0, half: 1, clock: M.clock, speed: 1, mode: 'full', hlSpeed: 3, playing: true, tab: '2d', seen: [0], feed: [], lines: [[]], banners: [], unread: 0, ht: false, done: false, sel: null, pos: {}, lab: kind, keep, ana: !!G.settings.dev };
  M.ana = UI.live.ana;
  pushHist(); UI.view = viewLive; render(); window.scrollTo(0, 0);
  UI.liveTimer = setInterval(liveTick, 100);
}
function labRestart() { const L = UI.live; if (!L || !L.lab) return; labRestore(L); clearInterval(UI.liveTimer); UI.view = null; startLab(L.lab); }
function labRestore(L) { for (const id in L.keep) { const p = G.players[id]; if (!p) continue; [p.fit, p.injD, p.injT, p.sus, p.einG] = L.keep[id]; } }
// Ausgangslage herstellen: Ballbesitz setzen, Taktik anpassen, Spieler auf ihre Positionen stellen
function labSetup(M, kind) {
  const S = M.S; const me = 0, op = 1; const A = M.T[me], B = M.T[op];
  const p = (T, pos) => onS(T).find(m => m.pos === pos) || onS(T).find(m => m.pos !== 'TW');
  const give = (m, u, v) => { const [X, Y] = frT(m._side, u, v); m.x = X; m.y = Y; S.b = { st: 'car', x: X, y: Y, z: 0, vx: 0, vy: 0 }; setPos(M, m._side, m, 'lab'); S.car = m; S.nextDec = M.clock + 1.2; S.posAt = M.clock - (kind === 'verteidigen' || kind === 'block' ? 10 : 0); };
  S.rs = null; S.dead = 0; S.celeb = null; S.outV = null;
  if (kind === 'aufbau') { Object.assign(B.ins, { press: 88, pint: 80, line: 75 }); give(p(A, 'TW'), 34, 6); }
  else if (kind === 'aufbau2') { Object.assign(B.ins, { press: 45, pint: 55, line: 50, kompakt: 70 }); give(p(A, 'IV'), 24, 22); }
  else if (kind === 'lang') { Object.assign(A.ins, { aufbau: 'lang', pass: 90 }); give(p(A, 'IV'), 30, 28); }
  else if (kind === 'block') { Object.assign(B.ins, { kompakt: 95, press: 15, line: 8, falle: 'aus' }); B.mode = 'park'; give(p(A, 'ZM') || p(A, 'ZDM'), 34, 56); }
  else if (kind === 'konter') { Object.assign(B.ins, { line: 90, press: 80, falle: 'aggressiv' }); give(p(A, 'ZDM') || p(A, 'ZM'), 40, 38); S.counter = M.clock + 8; }
  else if (kind === 'flanke') { give(p(A, 'LA') || p(A, 'LV'), 6, 90); }
  else if (kind === 'verteidigen') { give(p(B, 'ZM') || p(B, 'ZDM'), 30, 48); }
  else if (kind === 'pressing') { give(p(B, 'TW'), 34, 6); }
  else if (kind === 'rotation') { Object.assign(A.ins, { rot: Math.max(A.ins.rot, 75), frei: Math.max(A.ins.frei || 0, 75), width: Math.max(A.ins.width, 70) }); give(p(A, 'LA') || p(A, 'LM') || p(A, 'ST'), 12, 64); S.nextDec = M.clock + 3; const lv = p(A, 'LV'); if (lv) { const [X, Y] = frT(me, 14, 50); lv.x = X; lv.y = Y; } }
  else if (kind === 'ecke') { const [X, Y] = frT(me, 0.3, 104.7); deadBall(M, me, X, Y, 'corner', 4); }
  else if (kind === 'ruecklauf') { give(p(B, 'RA') || p(B, 'RM') || p(B, 'ST'), 60, 50); S.counter = M.clock + 10; }
  else if (kind === 'eins') { give(p(A, 'ST') || p(A, 'ZOM'), 34, 66); S.counter = M.clock + 10; }
  for (let i = 0; i < 6; i++) { simTargets(M); simAgents(M); for (const T of M.T) for (const m of onS(T)) { if (m === S.car || m.tx == null) continue; m.x = m.tx; m.y = m.ty; m.vx = m.vy = 0; } }
  if (kind === 'eins') { const c = S.car; for (const m of onS(B)) { if (m.pos === 'TW') continue; const [u, v] = toT(me, m.x, m.y); if (v > 50) { const [X, Y] = frT(me, u, 40 + (m.id % 8)); m.x = X; m.y = Y; } } const [X, Y] = frT(me, 34, 75); c.x = X; c.tx = X; const [, tY2] = frT(me, 34, 90); c.ty = tY2; c.urg = 1; S.dribUntil = M.clock + 1.5; S.nextDec = M.clock + 1.5; c.y = Y; S.b.x = X; S.b.y = Y; }
  if (kind === 'ruecklauf') { const c = S.car; const [, vy] = frT(op, 0, 1); c.vy = (vy - frT(op, 0, 0)[1]) * 6.5; const [tX, tY] = frT(op, 62, 74); c.tx = tX; c.ty = tY; c.urg = 1; S.dribUntil = M.clock + 2.6; S.nextDec = M.clock + 2.6; for (const m of onS(A)) { if (m.pos === 'TW') continue; const [, v] = toT(me, m.x, m.y); if (v < 40) { const [u2] = toT(me, m.x, m.y); const [X, Y] = frT(me, u2, Math.min(60, v + 22)); m.x = X; m.y = Y; } } }
  M.sf = []; simFrame(M);
}
