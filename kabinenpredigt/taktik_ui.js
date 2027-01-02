// Kabinenpredigt – Taktik-Oberfläche: Aufstellung, Taktiktafel, Rollen, Anweisungen, Standards
'use strict';

const INS_DEF = [
  ['press', 'Pressinghöhe', 'tief', 'hoch'], ['line', 'Abwehrlinie', 'tief', 'hoch'], ['tempo', 'Tempo', 'ruhig', 'schnell'],
  ['width', 'Breite', 'eng', 'breit'], ['pass', 'Passspiel', 'kurz', 'lang'], ['hart', 'Zweikampfhärte', 'fair', 'hart'], ['rot', 'Positionsrotation', 'fest', 'Walter-Chaos'],
];
const canCoach = () => myRole() === 'trainer' || myRole() === 'both';
function myTactic() { const c = myClub(); const tc = ensureTactic(c); if (!tc.std) tc.std = {}; if (!tc.xi) { const lu = buildLineup(c); tc.xi = slotArray(lu.xi); tc.bench = lu.bench.map(p => p.id); } return tc; }
function slotArray(xi) { const a = new Array(11).fill(null); xi.forEach(x => a[x.slot] = x.p.id); return a; }
function curLineup() { const c = myClub(); const tc = myTactic(); return buildLineup(c, { fixed: tc.xi, bench: tc.bench }); }

function renderTaktik() {
  const c = myClub(); if (!c) { app.innerHTML = '<div class="empty">Kein Verein</div>'; return; }
  const tc = myTactic(); const edit = canCoach();
  const mode = UI.tboard || 'g';
  const lu = curLineup(); const F = FORMATIONS[tc.f];
  const missing = tc.xi.map((id, i) => { const p = id && G.players[id]; return p && (!avail(p) || p.club !== c.id) ? i : -1; }).filter(i => i >= 0);
  const coachInfo = edit ? '' : `<div class="card"><b>${esc(c.coach.fn + ' ' + c.coach.ln)}</b><div class="small muted">Trainer · Stil: ${esc((STYLES[c.coach.style] || {}).n || '')}</div><div class="tiny" style="margin-top:6px">Aufstellung und Taktik legt dein Trainer fest. Du siehst hier, wie er spielen lässt.</div></div>`;
  app.innerHTML = `<div class="top"><h1 class="sp">Taktik</h1><span class="pill">${esc(tc.f)}</span></div>${coachInfo}
  ${edit ? `<div class="chips">${Object.keys(FORMATIONS).map(f => `<button class="chip ${f === tc.f ? 'on' : ''}" data-f="${f}">${f}</button>`).join('')}</div>` : ''}
  ${edit ? tSavedHtml() : ''}
  <div class="seg"><button class="${mode === 'g' ? 'on' : ''}" data-b="g">Gegen den Ball</button><button class="${mode === 'b' ? 'on' : ''}" data-b="b">Im Ballbesitz</button></div>
  <div class="pitch" id="pitch">${pitchLines()}${lu.xi.map(x => token(x, mode)).join('')}</div>
  <div class="tiny" style="margin:6px 2px 0">${edit ? (mode === 'b' ? 'Zieh jeden Spieler frei dorthin, wo er im Ballbesitz stehen soll, auch den Torwart. Tippen öffnet Spieler und Rolle.' : 'Tippen öffnet Spieler, Rolle und Auftrag. Ziehen verschiebt die Grundposition gegen den Ball leicht.') : ''}</div>
  ${missing.length ? `<div class="card" style="margin-top:10px;border-color:var(--amb)"><b class="small">⚠️ ${missing.length} Spieler fallen aus</b><div class="tiny">Für sie springt automatisch der beste Ersatz ein. Du kannst die Plätze auch selbst neu besetzen.</div></div>` : ''}
  ${edit ? `<div class="grid2" style="margin-top:10px"><button class="btn" id="best">✨ Beste Elf</button><button class="btn" id="resetb">↺ Positionen zurücksetzen</button></div>` : ''}
  <h2>Ersatzbank</h2><div class="card list">${lu.bench.map(p => `<div class="it"><span class="pos ${posCls(p.pos)}">${p.pos}</span><span class="sp">${esc(pname(p))}</span>${ovrShow(p)}</div>`).join('') || '<div class="empty">Keine Ersatzspieler</div>'}</div>
  ${insHtml(tc, edit)}
  <h2>Standards</h2><div class="card">${[['kap', 'Kapitän'], ['elf', 'Elfmeter'], ['fk', 'Freistöße'], ['ek', 'Ecken']].map(([k, n]) => `<div class="day"><span class="sp small">${n}</span><select data-std="${k}" ${edit ? '' : 'disabled'}><option value="">Automatisch</option>${lu.xi.map(x => `<option value="${x.p.id}" ${tc.std[k] == x.p.id ? 'selected' : ''}>${esc(pname(x.p))}</option>`).join('')}</select></div>`).join('')}</div>
  <h2>Eingespieltheit</h2><div class="card"><div class="att"><span>Taktik verinnerlicht</span><div class="bar"><i style="width:${c.tac}%;background:${barCol(c.tac)}"></i></div><b>${Math.round(c.tac)}</b></div><div class="tiny">Steigt mit Taktiktraining. Ein Wechsel der Formation kostet etwas Eingespieltheit.</div></div>`;
  app.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { UI.tboard = b.dataset.b; render(); });
  if (!edit) return;
  app.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { if (b.dataset.f === tc.f) return; tc.f = b.dataset.f; tc.posG = null; tc.posB = null; tc.roles = null; tc.duty = null; const l2 = buildLineup(c); tc.xi = slotArray(l2.xi); tc.bench = l2.bench.map(p => p.id); c.tac = Math.max(0, c.tac - 8); save(); render(); toast('Neue Formation: ' + tc.f); });
  $('#best').onclick = () => { const l2 = buildLineup(c); tc.xi = slotArray(l2.xi); tc.bench = l2.bench.map(p => p.id); save(); render(); toast('Beste Elf aufgestellt'); };
  $('#resetb').onclick = () => { if (UI.tboard === 'b') tc.posB = null; else tc.posG = null; save(); render(); };
  bindIns(tc); bindSaved(tc, c);
  app.querySelectorAll('[data-std]').forEach(s => s.onchange = () => { tc.std[s.dataset.std] = s.value ? +s.value : null; save(); });
  bindPitch(lu, mode);
}
function pitchLines() {
  const L = 'border:2px solid rgba(255,255,255,.28)';
  return `<div class="pl" style="left:4%;right:4%;top:7%;bottom:7%;${L}"></div><div class="pl" style="left:4%;right:4%;top:50%;border-top:2px solid rgba(255,255,255,.28)"></div>
  <div class="pl" style="left:50%;top:50%;width:26%;aspect-ratio:1;transform:translate(-50%,-50%);${L};border-radius:50%"></div>
  <div class="pl" style="left:22%;right:22%;top:7%;height:13.8%;${L};border-top:0"></div><div class="pl" style="left:22%;right:22%;bottom:7%;height:13.8%;${L};border-bottom:0"></div>
  <div class="pl" style="left:38%;right:38%;top:7%;height:4.7%;${L};border-top:0"></div><div class="pl" style="left:38%;right:38%;bottom:7%;height:4.7%;${L};border-bottom:0"></div>`;
}
// Spielfeld mit Rand: unten bleibt Platz für Torwart samt Name und Rolle
const pitchTop = y => 93 - y * 0.86;
const pitchY = top => (93 - top) / 0.86;
const ROLE_SHORT = r => (PROLES[r] ? PROLES[r].n : r).replace('Inverser ', 'Inv. ').replace('Kompromissloser ', 'Kompr. ').replace('Mittelfeldspieler', 'MF').replace('Defensiver ', 'Def. ').replace('Zentraler ', 'Zentr. ').replace('Ballspielender ', 'Ballsp. ').replace(' (Zielspieler)', '').replace(' (Mezzala)', '').replace('Spielmacher auf dem Flügel', 'Flügel-Spielmacher').replace('Kompletter ', 'Kompl. ').replace('Aufrückender ', 'Aufr. ');
function token(x, mode) {
  const tc = myTactic();
  const [px, py] = mode === 'b' ? ((tc.posB && tc.posB[x.slot]) || autoPosB(x.pos, x.g[0], x.g[1], x.role, x.duty)) : x.g;
  const v = Math.round(roleOvr(x.p, x.pos, x.role));
  return `<div class="tok" data-s="${x.slot}" style="left:${px}%;top:${pitchTop(py)}%"><div class="tc ${posCls(x.pos)}">${edZahl() ? v : x.p.no || x.pos}</div><div class="tn">${esc(x.p.ln)}</div><div class="tr">${esc(ROLE_SHORT(x.role))}</div>${edZahl() ? '' : `<div class="ts">${sternBar(sternN(v))}</div>`}</div>`;
}
function bindPitch(lu, mode) {
  const pitch = $('#pitch'); const tc = myTactic(); const F = FORMATIONS[tc.f];
  pitch.querySelectorAll('.tok').forEach(el => {
    const slot = +el.dataset.s; let sx, sy, moved = false, ox, oy;
    el.onpointerdown = ev => { ev.preventDefault(); el.setPointerCapture(ev.pointerId); sx = ev.clientX; sy = ev.clientY; moved = false; const r = pitch.getBoundingClientRect(); ox = r.left; oy = r.top; el.classList.add('drag'); };
    el.onpointermove = ev => {
      if (sx == null) return; if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) moved = true; if (!moved) return;
      const r = pitch.getBoundingClientRect(); let x = (ev.clientX - r.left) / r.width * 100, y = pitchY((ev.clientY - r.top) / r.height * 100);
      if (mode === 'g') { const base = F[slot]; x = clamp(x, base[1] - 12, base[1] + 12); y = clamp(y, base[2] - 10, base[2] + 10); }
      x = clamp(x, 3, 97); y = clamp(y, 2, 96);
      el.style.left = x + '%'; el.style.top = pitchTop(y) + '%'; el.dataset.x = Math.round(x); el.dataset.y = Math.round(y);
    };
    el.onpointerup = () => {
      el.classList.remove('drag'); const was = sx != null; sx = null; if (!was) return;
      if (!moved) return slotSheet(slot);
      const key = mode === 'b' ? 'posB' : 'posG';
      if (!tc[key]) tc[key] = new Array(11).fill(null);
      tc[key][slot] = [+el.dataset.x, +el.dataset.y]; save();
    };
  });
}
function slotSheet(slot) {
  const c = myClub(); const tc = myTactic(); const F = FORMATIONS[tc.f]; const pos = F[slot][0];
  const lu = curLineup(); const x = lu.xi.find(q => q.slot === slot);
  const role = x ? x.role : DEFAULT_ROLE[pos][0]; const duty = x ? x.duty : DEFAULT_ROLE[pos][1];
  const cand = c.players.map(id => G.players[id]).filter(Boolean).map(p => [p, roleOvr(p, pos, role)]).sort((a, b) => b[1] - a[1]);
  const box = document.createElement('div'); box.className = 'sheet';
  box.innerHTML = `<div class="box"><div class="grab"></div><div class="row"><span class="pos ${posCls(pos)}">${pos}</span><b class="sp">${esc(POS_NAME[pos])}</b></div>
  <h2>Rolle</h2><div class="card list">${rolesFor(pos).map(r => `<button class="it tap" style="width:100%;text-align:left" data-r="${r}"><div class="sp col"><b class="small" style="color:${r === role ? 'var(--acc)' : 'inherit'}">${r === role ? '✓ ' : ''}${esc(PROLES[r].n)}</b><span class="tiny">${esc(PROLES[r].txt)}</span></div></button>`).join('')}</div>
  <h2>Auftrag</h2><div class="seg">${PROLES[role].d.map(d => `<button class="${d === duty ? 'on' : ''}" data-d="${d}">${DUTY_NAME[d]}</button>`).join('')}</div>
  <h2>Spieler</h2><div class="card list">${cand.map(([p, v]) => { const inXi = tc.xi.includes(p.id) && tc.xi[slot] !== p.id; return `<button class="it tap" style="width:100%;text-align:left" data-p="${p.id}"><span class="pos ${posCls(p.pos)}">${p.pos}</span><div class="sp col"><span class="small"><b>${esc(pname(p))}</b>${x && x.p.id === p.id ? ' ✓' : ''}</span><span class="tiny">${age(p, G.season)} J. · Fitness ${Math.round(p.fit)}${inXi ? ' · schon aufgestellt' : ''}${p.injD > 0 ? ' · 🚑 verletzt' : p.sus > 0 ? ' · 🟥 gesperrt' : ''}</span></div>${ovrBox(Math.round(v))}</button>`; }).join('')}</div>
  <button class="btn" id="cls">Fertig</button></div>`;
  document.body.appendChild(box);
  const close = () => { box.remove(); render(); };
  box.onclick = e => { if (e.target === box) close(); };
  box.querySelector('#cls').onclick = close;
  box.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { tc.roles = tc.roles || new Array(11).fill(null); tc.roles[slot] = b.dataset.r; const r = PROLES[b.dataset.r]; tc.duty = tc.duty || new Array(11).fill(null); if (!r.d.includes(tc.duty[slot])) tc.duty[slot] = r.d[Math.floor(r.d.length / 2)]; if (tc.posB) tc.posB[slot] = null; save(); box.remove(); slotSheet(slot); });
  box.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { tc.duty = tc.duty || new Array(11).fill(null); tc.duty[slot] = b.dataset.d; if (tc.posB) tc.posB[slot] = null; save(); box.remove(); slotSheet(slot); });
  box.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
    const pid = +b.dataset.p; const other = tc.xi.indexOf(pid);
    if (other >= 0 && other !== slot) tc.xi[other] = tc.xi[slot]; // tauschen
    tc.xi[slot] = pid; tc.bench = (tc.bench || []).filter(id => id !== pid);
    save(); close();
  });
}

// ---------- Mannschaftsanweisungen ----------
const INS_SL = {
  ball: [['tempo', 'Tempo', 'ruhig', 'schnell'], ['geduld', 'Geduld', 'schnell nach vorn', 'Ball halten, bis Lücke'], ['pass', 'Passlänge', 'kurz', 'lang'], ['risiko', 'Risiko im Passspiel', 'sicher', 'riskant'], ['width', 'Breite', 'eng', 'breit'], ['dist', 'Distanzschüsse', 'selten', 'oft'], ['rot', 'Positionsrotation', 'fest', 'Walter-Chaos'], ['frei', 'Positionsfreiheit', 'positionstreu', 'völlig frei']],
  gegen: [['press', 'Pressinglinie', 'tief', 'hoch'], ['pint', 'Pressingintensität', 'abwartend', 'aggressiv'], ['line', 'Höhe der Abwehrkette', 'tief', 'hoch'], ['kompakt', 'Kompaktheit', 'weit', 'eng'], ['hart', 'Zweikampfhärte', 'fair', 'hart'], ['twh', 'Torwart-Höhe', 'auf der Linie', 'hoch, spielt mit']],
};
const INS_SEG = {
  aufbau: ['Spielaufbau', [['kurz', 'Kurz über TW/IV'], ['gemischt', 'Gemischt'], ['lang', 'Lang']]],
  bus: ['Aufbau-Struktur im eigenen Drittel (der Rest besetzt vorne die fünf Korridore)', [['auto', 'Automatisch (+1 gegen die Anläufer)'], ['2-3', '2-3'], ['3-2', '3-2'], ['3-1', '3-1'], ['2-2', '2-2'], ['4-1', '4-1'], ['4-2', '4-2 (Box)'], ['2-1-2', '2-1-2'], ['3-2T', '3-2 mit TW'], ['3-1T', '3-1 mit TW'], ['3-3T', '3-3 mit TW']]],
  avStil: ['Außenverteidiger im Ballbesitz', [['auto', 'Auto'], ['breit', 'Breit an der Linie'], ['ein', 'Einrücken']]],
  stil: ['Spielanlage', [['position', 'Positionsspiel'], ['kippen', 'Zur Ballseite kippen'], ['frei', 'Zonen + Freigeister'], ['vertikal', 'Vertikal']]],
  fokus: ['Angriffe über', [['fluegel', 'Flügel'], ['gemischt', 'Gemischt'], ['mitte', 'Mitte']]],
  flanke: ['Flanken', [['frueh', 'Früh'], ['normal', 'Von der Grundlinie'], ['flach', 'Flach zurück']]],
  gew: ['Nach Ballgewinn', [['konter', 'Kontern'], ['aufbau', 'Ball sichern']]],
  verl: ['Nach Ballverlust', [['ordnen', 'Absichern'], ['kalkuliert', 'Kalkuliert'], ['gegenpress', 'Alles rein']]],
  rest: ['Absicherung (wie viele bleiben hinten, gemessen an den Gegnern, die vorne lauern)', [['2', '1 gegen 1 · volles Risiko'], ['3', '+1 · Standard'], ['4', '+2 · sehr sicher']]],
  falle: ['Abseitsfalle', [['aus', 'Aus'], ['situativ', 'Situativ'], ['aggressiv', 'Aggressiv']]],
  fuss: ['Gegenspieler auf den schwachen Fuß drängen', [['aus', 'Aus'], ['an', 'An']]],
  duell: ['Eins gegen eins gegen den Ballführenden', [['stellen', 'Stellen'], ['auto', 'Nach Lage'], ['attacke', 'Attackieren']]],
  deck: ['Deckung', [['raum', 'Raum'], ['gemischt', 'Gemischt'], ['mann', 'Mann']]],
  ecke: ['Ecken', [['mix', 'Gemischt'], ['nah', 'Erster Pfosten'], ['fern', 'Zweiter Pfosten'], ['kurz', 'Kurz'], ['rueck', 'Rückraum'], ['tor', 'Scharf aufs Tor']]],
  fkv: ['Freistöße vor dem Tor', [['mix', 'Gemischt'], ['direkt', 'Direkt'], ['flanke', 'Flanke'], ['trick', 'Einstudiert']]],
  einwurf: ['Einwürfe im letzten Drittel', [['kurz', 'Kurz'], ['lang', 'Lang in den Strafraum']]],
  rkK: ['Sechser kippt ab → IV auf den Flügel → AV auf die 6', [['aus', 'Aus'], ['auto', 'Auto'], ['an', 'Oft']]],
  rkIv: ['Innenverteidiger schiebt ins Mittelfeld (zwei bleiben mit dem Torwart hinten)', [['aus', 'Aus'], ['auto', 'Auto'], ['an', 'Oft']]],
  rkAv: ['Außenverteidiger rückt ein, wenn der Sechser gedeckt wird', [['aus', 'Aus'], ['auto', 'Auto'], ['an', 'Oft']]],
  rkBox: ['Außenverteidiger in den Strafraum, Flügel nach innen, Achter nach außen', [['aus', 'Aus'], ['auto', 'Auto'], ['an', 'Oft']]],
  rkSt: ['Stürmer lässt sich fallen, Achter geht in die Spitze', [['aus', 'Aus'], ['auto', 'Auto'], ['an', 'Oft']]],
  rkAcht: ['Achter lässt sich hinter die erste Pressinglinie fallen (Dritter Mann)', [['aus', 'Aus'], ['auto', 'Auto'], ['an', 'Oft']]],
  twLock: ['Torwart lockt das Pressing (wartet, bis einer anläuft)', [['aus', 'Aus'], ['auto', 'Auto'], ['an', 'Oft']]],
  twChip: ['Torwart chippt über das Pressing auf die Außen', [['aus', 'Aus'], ['auto', 'Auto'], ['an', 'Oft']]],
  twAuf: ['Torwart im Aufbau (wie weit er mit nach vorne geht)', [['auto', 'Auto'], ['klassisch', 'Bleibt hinten'], ['mit', 'Spielt mit'], ['libero', 'Hoch (bis 48 m)']]],
  twKlar: ['Torwart unter Druck', [['auto', 'Auto'], ['frei', 'Darf wegschlagen'], ['nie', 'Flach, wenn irgend möglich']]],
  twLib: ['Torwart als Libero (Bälle hinter die Kette ablaufen)', [['vor', 'Vorsichtig'], ['normal', 'Normal'], ['mutig', 'Mutig']]],
};
/* gespeicherte Taktiken – liegen auf dem Gerät, unabhängig vom Spielstand (wie im Football Manager) */
const TSAVE_KEY = 'kp_taktiken';
const tSaved = () => { try { return JSON.parse(localStorage.getItem(TSAVE_KEY)) || []; } catch (e) { return []; } };
const tSavedSet = a => { try { localStorage.setItem(TSAVE_KEY, JSON.stringify(a)); return true; } catch (e) { return false; } };
const tCopy = o => o == null ? null : JSON.parse(JSON.stringify(o));
function tSavedHtml() {
  const L = tSaved(); const open = UI.tsOpen;
  return `<div class="card" style="margin-bottom:10px"><div class="row"><b class="small sp">💾 Meine Taktiken</b><button class="btn" id="tsTog" style="padding:4px 10px;font-size:12px">${open ? 'Zu' : (L.length ? L.length + ' gespeichert' : 'Speichern')}</button></div>
  ${open ? `<div class="row" style="margin-top:8px;gap:6px"><input id="tsName" class="sp" maxlength="30" placeholder="Name, z. B. Heimspiel 4-3-3" style="min-width:0;padding:8px;border-radius:9px;border:1px solid var(--line);background:var(--card2);color:var(--tx)"><button class="btn" id="tsSave">Speichern</button></div>
  <div class="list" style="margin-top:6px">${L.map((t, i) => `<div class="it"><span class="sp small"><b>${esc(t.n)}</b> <span class="muted">${esc(t.f)}</span></span><button class="btn" data-tsl="${i}" style="padding:4px 10px;font-size:12px">Laden</button><button class="btn" data-tsd="${i}" style="padding:4px 8px;font-size:12px">🗑</button></div>`).join('') || '<div class="tiny muted">Noch keine Taktik gespeichert.</div>'}</div>
  <div class="tiny" style="margin-top:6px">Gespeichert werden Formation, Rollen, Aufträge, Positionen und alle Anweisungen – ohne Spieler. Die Taktiken gelten für alle Spielstände auf diesem Gerät.</div>` : ''}</div>`;
}
function bindSaved(tc, c) {
  const t = $('#tsTog'); if (t) t.onclick = () => { UI.tsOpen = !UI.tsOpen; render(); };
  const sv = $('#tsSave'); if (sv) sv.onclick = () => { const n = $('#tsName').value.trim() || (tc.f + ' ' + new Date().toLocaleDateString('de-DE')); const L = tSaved(); const e = { n, f: tc.f, ins: tCopy(tc.ins), roles: tCopy(tc.roles), duty: tCopy(tc.duty), posG: tCopy(tc.posG), posB: tCopy(tc.posB) }; const k = L.findIndex(x => x.n === n); if (k >= 0) L[k] = e; else L.push(e); if (tSavedSet(L)) toast('Taktik „' + n + '“ gespeichert'); else toast('Speichern nicht möglich'); render(); };
  app.querySelectorAll('[data-tsl]').forEach(b => b.onclick = () => { const e = tSaved()[+b.dataset.tsl]; if (!e || !FORMATIONS[e.f]) return; const fch = e.f !== tc.f; tc.f = e.f; tc.ins = insFull(tCopy(e.ins)); tc.roles = tCopy(e.roles); tc.duty = tCopy(e.duty); tc.posG = tCopy(e.posG); tc.posB = tCopy(e.posB); if (fch) { const l2 = buildLineup(c); tc.xi = slotArray(l2.xi); tc.bench = l2.bench.map(p => p.id); c.tac = Math.max(0, c.tac - 5); } save(); render(); toast('Taktik „' + e.n + '“ geladen'); });
  app.querySelectorAll('[data-tsd]').forEach(b => b.onclick = () => { const L = tSaved(); const e = L[+b.dataset.tsd]; if (!e) return; if (UI.tsDel !== e.n) { UI.tsDel = e.n; toast('Nochmal tippen zum Löschen'); return; } L.splice(+b.dataset.tsd, 1); tSavedSet(L); UI.tsDel = null; render(); toast('Gelöscht'); });
}
function insHtml(tc, edit) {
  const I = insFull(tc.ins); const dis = edit ? '' : 'disabled';
  const sl = ([k, n, lo, hi]) => `<div class="sl"><div class="row"><span class="sp small">${n}</span><b class="small" id="v_${k}">${I[k]}</b></div><input type="range" min="0" max="100" step="5" value="${I[k]}" data-i="${k}" ${dis}><div class="row tiny"><span class="sp">${lo}</span><span>${hi}</span></div></div>`;
  const sg = k => { const [n, o] = INS_SEG[k]; return `<div style="padding:8px 0 4px"><div class="small" style="margin-bottom:6px">${n}</div><div class="seg${o.length > 5 ? ' segw' : ''}" style="margin:0">${o.map(([v, t]) => `<button class="${String(I[k]) === v ? 'on' : ''}" data-sg="${k}" data-v="${v}" ${dis}>${t}</button>`).join('')}</div></div>`; };
  return `<h2>Mannschaftsanweisungen</h2>
  ${edit ? `<div class="chips">${Object.entries(INS_PRESETS).map(([k, p]) => `<button class="chip" data-pre="${k}">${esc(p.n)}</button>`).join('')}</div><div class="tiny" style="margin:-2px 4px 8px">Vorlage antippen übernimmt alle Werte – danach kannst du frei nachjustieren.</div>` : ''}
  <div class="card"><b class="small">⚽ Mit Ball</b>${sg('aufbau')}${sg('bus')}${sg('avStil')}${sg('stil')}<div class="tiny" style="margin:2px 0 6px">Positionsspiel: feste Räume, das Feld breit. Kippen: Überzahl am Ball, auf dem fernen Flügel bleibt nur einer für die Verlagerung – stark im Kombinieren, anfällig für Konter. Zonen + Freigeister: zwei Kreative dürfen überall hin, der Rest hält seine Zone. Vertikal: jeder Pass soll Raum gewinnen, steil – klatschen – steil.</div>${INS_SL.ball.map(sl).join('')}${sg('fokus')}${sg('flanke')}
  <div class="tiny" style="margin-top:6px">Positionsfreiheit: Auf „völlig frei“ ist die Formation nur der Startpunkt – die Spieler suchen sich selbst freie Räume und Anspielwinkel. Die Restverteidigung (unter „Umschalten“) sichert immer hinten ab. Klappt am besten mit spielintelligenten Spielern.</div></div>
  <div class="card"><b class="small">🔄 Umschalten</b>${sg('gew')}${sg('verl')}${sg('rest')}<div class="tiny" style="margin-top:6px">Absichern: sofort ordnen. Kalkuliert: zwei jagen den Ball, der Rest sichert die Mitte. Alles rein: alle in der Nähe jagen – inklusive taktischer Fouls gegen Konter. Absicherung: Bei 1 gegen 1 bleiben so viele hinten, wie der Gegner Angreifer vorne lässt; +1 und +2 sichern mit einem bzw. zwei Mann mehr ab – weniger Risiko, aber weniger Leute im Angriff.</div></div>
  <div class="card"><b class="small">🛡️ Gegen den Ball</b>${INS_SL.gegen.map(sl).join('')}${sg('duell')}${sg('deck')}${sg('fuss')}
${sg('falle')}<div class="tiny" style="margin-bottom:6px">Situativ: Kette rückt bei Rückpässen gemeinsam heraus. Aggressiv: schiebt dauernd hoch – viele Abseitsstellungen, aber ein Timingfehler und der Stürmer ist durch. Das Timing hängt an der Antizipation deiner Verteidiger.</div>
  <div class="tiny">Hohe Rotation und Freiheit kosten Kraft und klappen nur mit taktisch klugen Spielern und viel Taktiktraining.</div></div>
  <div class="card"><b class="small">🔁 Rotationen</b><div class="tiny" style="margin:4px 0 2px">Jeder Raum bleibt besetzt – nur nicht immer vom selben Spieler. Auto: Häufigkeit nach Positionsrotation und Spielerrollen. Oft: die Kette wird bewusst gesucht. Aus: nie.</div>${['rkK', 'rkIv', 'rkAv', 'rkBox', 'rkSt', 'rkAcht'].map(sg).join('')}</div>
  <div class="card"><b class="small">🧤 Torwart im Spiel</b>${['twAuf', 'twLock', 'twKlar', 'twChip', 'twLib'].map(sg).join('')}<div class="tiny" style="margin-top:6px">Die Torwart-Höhe (unter „Gegen den Ball“) bestimmt seine Startposition: Steht die Kette hoch, steht er mit – so ist er vor dem Stürmer am langen Ball. Mutig heißt mehr abgelaufene Bälle, aber auch mal ein Fehler mit Gegentor. Ob es klappt, hängt an Herauslaufen, Antizipation und Passspiel deines Torwarts.</div></div>
  <div class="card"><b class="small">🚩 Standards</b>${sg('ecke')}${sg('fkv')}${sg('einwurf')}<div class="tiny" style="margin-top:6px">Einstudiert: Der Schütze legt kurz ab, ein Mitspieler zieht ab. Lange Einwürfe übernimmt automatisch der wurfstärkste Spieler.</div></div>`;
}
function bindIns(tc) {
  const I = tc.ins = insFull(tc.ins);
  app.querySelectorAll('[data-i]').forEach(r => { r.oninput = () => { $('#v_' + r.dataset.i).textContent = r.value; }; r.onchange = () => { I[r.dataset.i] = +r.value; save(); }; });
  app.querySelectorAll('[data-sg]').forEach(b => b.onclick = () => { I[b.dataset.sg] = b.dataset.sg === 'rest' ? +b.dataset.v : b.dataset.v; save(); render(); });
  app.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { Object.assign(I, INS_PRESETS[b.dataset.pre].v); const c = myClub(); if (c) c.tac = Math.max(0, c.tac - 3); save(); render(); toast('Vorlage „' + INS_PRESETS[b.dataset.pre].n + '“ übernommen'); });
}
