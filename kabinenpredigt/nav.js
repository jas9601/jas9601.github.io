// Kabinenpredigt – Navigation: großes Menü, Büro-Startseite mit Aufgaben, Nachrichtenseite, Verlinkungen, Transferübersicht, NLZ-Gründung, Editor-Erweiterungen
'use strict';

// ---------- Verlinkungen: Spieler und Vereine überall antippbar ----------
let _lk = null;
function lkMaps() {
  if (_lk && _lk.d === G.day && _lk.n === G.nextId && _lk.c === G.nextClub) return _lk;
  const clubs = Object.values(G.clubs).filter(c => c.name && c.name.length > 3).map(c => [esc(c.name), c.id]).sort((a, b) => b[0].length - a[0].length);
  const pl = new Map(); for (const id in G.players) { const p = G.players[id]; const k = esc(p.fn + ' ' + p.ln); const o = pl.get(k); if (!o || (p.club && G.clubs[p.club] && myClub() && p.club === myClub().id)) pl.set(k, p.id); }
  const xt = new Map(); // Ligen, ferne Vereine, Trainer und Sportdirektoren
  if (typeof FEL !== 'undefined') for (const id in FEL) xt.set(esc(FEL[id].n), `data-ll="${id}"`); for (const l of LEAGUES) if (G.leagues[l.id]) { xt.set(esc(l.name), `data-ll="${l.id}"`); if (typeof lgN === 'function') xt.set(esc(lgN(l.id)), `data-ll="${l.id}"`); }
  if (G.fe && typeof FEN !== 'undefined') for (const n in FEN) if (n.length > 3 && !xt.has(esc(n))) xt.set(esc(n), `data-lf="${FEN[n]}"`);
  const sf = new Map(); const st = (s, k, c) => { if (s && s.ln && !s.me && s.id) { const n = esc(s.fn + ' ' + s.ln); const v = `data-ls="${k}|${c || ''}|${s.id}"`; if (!pl.has(n)) xt.set(n, v); sf.set(n, v); } }; if (G.vb) { for (const s of G.vb.cpool) st(s, 'coach'); for (const s of G.vb.spool) st(s, 'sd'); } for (const id in G.clubs) { const c = G.clubs[id]; if (c.nt || c.amat) continue; st(c.coach, 'coach', id); st(c.sdir, 'sd', id); }
  _lk = { d: G.day, n: G.nextId, c: G.nextClub, clubs, pl, xt, sf }; return _lk;
}
function linkify(txt) {
  if (!txt || !G) return esc(txt || '');
  const L = lkMaps(), amt = /Trainer|Sportdirektor|Nachfolger/.test(txt); /* gleichnamige Spieler nicht verwechseln */ let s = esc(txt); const ph = [];
  for (const [n, id] of L.clubs) { if (s.indexOf(n) < 0) continue; s = s.split(n).join(`\u0001${ph.push(`<span class="lk" data-lc="${id}">${n}</span>`) - 1}\u0002`); }
  const tk = s.split(' '); const out = [];
  for (let i = 0; i < tk.length; i++) {
    let done = false;
    for (const len of [6, 5, 4, 3, 2, 1]) { if (i + len > tk.length) continue; const parts = tk.slice(i, i + len); if (parts.some(x => x.includes('\u0001'))) continue; const m = parts.join(' ').match(/^([(„«]*)([\s\S]*?)([.,:;!?)»“"]*)$/); const a = m && ((amt && L.sf.get(m[2])) || L.xt.get(m[2])); if (a) { out.push(`${m[1]}<span class="lk" ${a}>${m[2]}</span>${m[3]}`); i += len - 1; done = true; break; } } if (done) continue;
    for (const len of [3, 2]) {
      if (i + len > tk.length) continue;
      const parts = tk.slice(i, i + len); if (parts.some(x => x.includes('\u0001'))) continue;
      const last = parts[len - 1]; const m = last.match(/^([\s\S]*?)([.,:;!?)»“"]*)$/) || [last, last, ""]; const core = parts.slice(0, -1).concat(m[1]).join(' ').replace(/^[(„«]+/, '');
      const pre = parts[0].match(/^[(„«]*/)[0];
      const id = L.pl.get(core); if (id != null) { out.push(`${pre}<span class="lk" data-lp="${id}">${core}</span>${m[2]}`); i += len - 1; done = true; break; }
    }
    if (!done) out.push(tk[i]);
  }
  return lkScores(out.join(' ').replace(/\u0001(\d+)\u0002/g, (_, k) => ph[+k]));
}
/* Ergebnisse im Text (z. B. „2:1“) werden zum Spiel verlinkt, wenn im selben Satz die beteiligten Vereine stehen und das Spiel gespeichert ist */
function lkScores(html) {
  if (!G || !G.mr || html.indexOf(':') < 0) return html;
  const keys = Object.keys(G.mr); if (!keys.length) return html;
  return html.replace(/(^|[^\d:<>="a-z])(\d{1,2}):(\d{1,2})(?![\d:]| Uhr)/g, (all, pre, a, b, off) => {
    const before = html.slice(Math.max(0, off - 400), off); const cut = Math.max(before.lastIndexOf('. '), before.lastIndexOf('! '), before.lastIndexOf('? '), before.lastIndexOf('<p'), before.lastIndexOf('<br'));
    const after = html.slice(off, off + 160); const cut2 = after.search(/[.!?](\s|$)|<\/p|<br/); const sent = before.slice(cut + 1) + (cut2 > 0 ? after.slice(0, cut2) : after);
    const ids = []; sent.replace(/data-lc="([^"]+)"/g, (_, id) => { if (!ids.includes(id)) ids.push(id); });
    if (!ids.length) return all; const x = +a, y = +b; let best = null;
    for (const k of keys) { const m = G.mr[k]; if (!m || m.hg == null) continue; const inv = ids.includes(m.h) || ids.includes(m.a); if (!inv || (ids.length >= 2 && !(ids.includes(m.h) && ids.includes(m.a)))) continue; if (!((m.hg === x && m.ag === y) || (m.hg === y && m.ag === x))) continue; if (!best || m.d > G.mr[best].d) best = k; }
    return best ? `${pre}<span class="lk" data-lm="${esc(best)}">${a}:${b}</span>` : all;
  });
}
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-lc],[data-lp],[data-lm],[data-lf],[data-ll],[data-ls]'); if (!t || !G) return;
  if (t.closest('.tap') && !t.classList.contains('lk')) return;
  e.stopPropagation(); e.preventDefault();
  document.querySelectorAll('.sheet').forEach(x => x.remove());
  if (t.dataset.lm) { miniSheet(t.dataset.lm); return; }
  if (t.dataset.lf) { go(() => feClubAuf(+t.dataset.lf)); return; } if (t.dataset.ll) { go(() => feLiga(t.dataset.ll)); return; } if (t.dataset.ls) { const [k, c, id] = t.dataset.ls.split('|'); staffSheetFind(k, c || null, id); return; }
  if (t.dataset.lp) playerSheet(isNaN(+t.dataset.lp) ? t.dataset.lp : +t.dataset.lp);
  else go(() => { UI.clubView = t.dataset.lc; UI.view = viewClub; });
}, true);

// ---------- Großes Menü ----------
function menuItems() {
  const my = myClub(); const r = myRole(); const coach = r === 'trainer' || r === 'both';
  const tab = t => () => { UI.view = null; UI.tab = t; UI.hist = []; render(); window.scrollTo(0, 0); };
  const view = (v, pre) => () => go(() => { if (pre) pre(); UI.view = v; });
  const S = [];
  if (my) S.push(['Mein Verein', [
    ['🏠', 'Büro & Aufgaben', tab('buero')], ['👥', 'Kader', () => { UI.ksq = 'pro'; tab('kader')(); }], coach ? ['📋', 'Taktik & Aufstellung', tab('taktik')] : null,
    ['📅', 'Trainingswoche & Spielplan', tab('kalender')], ['💶', 'Finanzen', view(viewFinanzen)], ['🎩', 'Verein & Personal', view(viewVerein)],
    r === 'board' ? ['🏟️', 'Infrastruktur', view(viewVerein, () => { UI.vbScroll = 'infra'; })] : null,
    canManage() && (my.nlz || (my.league && my.land === 'DE')) ? ['🌱', my.nlz ? 'Nachwuchs (NLZ)' : 'NLZ gründen', my.nlz ? () => { UI.ksq = 'u19'; tab('kader')(); } : tab('buero')] : null,
    coach || (G.um && G.um.talks.length) ? ['🗣️', 'Spielergespräche', view(viewTalks)] : null, ['🛋️', 'Kabine & Mannschaftsrat', view(viewKabine)], ['📣', 'Fanszene', view(viewFans)], ['🎓', 'Mentoren', view(viewMentoren)], ['🧑‍🏫', 'Deine Schule: Spieler, die Trainer wurden', view(viewSchule)], ['📜', 'Karriere-Chronik', view(viewChronik)], ['🏛️', 'Vereinsprofil', view(viewClub, () => { UI.clubView = my.id; })],
  ]]);
  if (zsAn()) S.push(['Transfers', [G.fe ? ['🌐', 'Spieler weltweit', view(viewWeltSuche)] : null, ['🏆', 'Transfers nach Liga', view(viewTrans, () => { UI.trT = 'liga'; })], ['🌍', 'Transfers weltweit & Rekorde', view(viewTrans, () => { UI.trT = 'welt'; })]]]);
  else S.push(['Transfers', [
    ['🔎', 'Spielersuche', () => { UI.mkt = 'suche'; tab('markt')(); }], ['🤝', 'Verhandlungen', () => { UI.mkt = 'verh'; tab('markt')(); }], ['📨', 'Angebote', () => { UI.mkt = 'angeb'; tab('markt')(); }],
    G.fe ? ['🌐', 'Spieler weltweit', view(viewWeltSuche)] : null, ['🔭', 'Scouting', () => { UI.mkt = 'scout'; tab('markt')(); }], ['👀', 'Beobachtet', () => { UI.mkt = 'beob'; tab('markt')(); }],
    my ? ['💸', 'Transfers meines Vereins', view(viewTrans, () => { UI.trT = 'verein'; UI.trC = my.id; })] : null, ['🏆', 'Transfers nach Liga', view(viewTrans, () => { UI.trT = 'liga'; })], ['🌍', 'Transfers weltweit & Rekorde', view(viewTrans, () => { UI.trT = 'welt'; })],
  ]]);
  S.push(['Wettbewerbe', [
    ['📊', 'Ligen & Tabellen', tab('liga')], G.fe ? ['🌐', 'Fußballwelt (alle Länder)', view(viewWelt)] : null, typeof viewStats === 'function' ? ['📈', 'Statistikportal', view(viewStats)] : null, G.cups ? ['🏆', 'DFB-Pokal', view(viewCups, () => { UI.cupSel = 'DFB'; })] : null, G.cups ? ['⭐', 'Champions League', view(viewCups, () => { UI.cupSel = 'UCL'; })] : null,
    G.cups ? ['🟠', 'Europa League', view(viewCups, () => { UI.cupSel = 'UEL'; })] : null, G.cups ? ['🟢', 'Conference League', view(viewCups, () => { UI.cupSel = 'UECL'; })] : null,
    G.cups ? ['🌍', 'Pokale im Ausland', view(viewCups, () => { UI.cupSel = 'FAC'; })] : null, G.cups ? ['📈', 'Koeffizienten (Länder & Vereine)', view(viewCups, () => { UI.cupSel = 'coef'; })] : null,
    typeof viewNat === 'function' ? ['🌍', G.nt && G.nt.coach ? 'Nationalmannschaft ' + natN(G.nt.coach.nat) : 'Nationalmannschaften', view(viewNat, () => { UI.ntTab = null; })] : null,
    my && my.nlz && G.yl ? ['🌱', 'Nachwuchsligen', view(viewYouthLeague)] : null, my && my.nlz ? ['🧭', 'Nachwuchs weltweit', view(viewJugendWelt)] : null,
  ]]);
  S.push(['Medien & Nachrichten', [
    ['📰', 'Alle Nachrichten', view(viewNews)], G.md ? ['🗞️', 'Zeitung', view(viewMedien, () => { UI.mdTab = 'zeitung'; })] : null, G.md ? ['📱', 'Social-Media-Feed', view(viewMedien, () => { UI.mdTab = 'feed'; })] : null,
    G.md ? ['✏️', 'Selbst posten', view(viewMedien, () => { UI.mdTab = 'post'; })] : null,
    typeof pkPreOpen === 'function' && pkPreOpen() ? ['🎙️', 'Pressekonferenz vor dem Spiel', () => openPK('pre')] : null, typeof pkPostOpen === 'function' && pkPostOpen() ? ['🎙️', 'Pressekonferenz nach dem Spiel', () => openPK('post')] : null,
  ]]);
  if (G.fe) S.push(['Eintauchen', [['🏆', 'Ehrentafel: alle Sieger', view(viewEhren)], ['🥇', 'Beste und teuerste Spieler der Welt', view(viewWeltrang)], ['🌎', 'Kontinentalpokale', view(viewKont)], ['📊', 'Ligen im Vergleich', view(viewLigenV)], ['🆘', 'Vereine in Not', view(viewNot)], frHeute() ? ['🚨', 'Transferschluss live', view(viewFrist)] : null]]);
  if (G.fe) S.push(['Deine Welt', [['🛠️', 'Welt-Editor', view(viewWeltEd)], ['📊', 'Kräftevergleich der Ligen', view(viewKraft)]]]);
  if (G.settings.editor) S.push(['Editor', [my ? ['💰', 'Geld & Budgets meines Vereins', view(viewEditClub, () => { UI.edC = my.id; })] : null, ['➕', 'Neuen Spieler erschaffen', () => edNewPlayer()], my ? ['🔀', 'Spieler verschieben', view(viewEdMove, () => { UI.edMC = my.id; UI.edSel = []; })] : null]]);
  return S.map(([n, l]) => [n, l.filter(Boolean)]);
}
function menuHtml() {
  const S = menuItems(); let k = 0; UI._menu = [];
  setTimeout(() => { const b = document.getElementById('msrch'); if (b) b.onclick = () => go(() => { UI.view = viewSearch; }); }, 0);
  return `<button class="card tap" id="msrch" style="margin:0 0 10px;width:100%;text-align:left;padding:12px 14px;display:flex;gap:10px;align-items:center"><span style="font-size:18px">🔍</span><span class="muted">Spieler, Vereine, Trainer, Sportdirektoren suchen …</span></button>` + S.map(([n, l]) => `<h2>${esc(n)}</h2><div class="grid2" style="gap:8px;margin-bottom:6px">${l.map(([ic, t, fn]) => { UI._menu.push(fn); return `<button class="card tap" data-mi="${k++}" style="margin:0;text-align:left;padding:12px 28px 12px 12px;min-height:58px"><div style="font-size:18px">${ic}</div><div class="small" style="margin-top:3px;line-height:1.25"><b>${esc(t)}</b></div></button>`; }).join('')}</div>`).join('');
}
function bindMenu() { app.querySelectorAll('[data-mi]').forEach(b => b.onclick = () => { const f = UI._menu[+b.dataset.mi]; if (f) f(); }); }

// ---------- Büro: Aufgaben, Ereignisse, relevante Nachrichten ----------
function tasksList() {
  const my = myClub(); if (!my) return [];
  const r = myRole(); const coach = r === 'trainer' || r === 'both'; const deal = r === 'sd' || r === 'both'; const T = [];
  const add = (ic, t, sub, fn, urg) => T.push({ ic, t, sub, fn, urg });
  const tab = (t, pre) => () => { if (pre) pre(); UI.view = null; UI.tab = t; render(); window.scrollTo(0, 0); };
  const view = (v, pre) => () => go(() => { if (pre) pre(); UI.view = v; });
  if (typeof pkPreOpen === 'function' && pkPreOpen()) add('🎙️', 'Pressekonferenz vor dem Spiel', 'Die Journalisten warten', () => openPK('pre'), 1);
  if (typeof pkPostOpen === 'function' && pkPostOpen()) add('🎙️', 'Pressekonferenz nach dem Spiel', 'Stell dich den Fragen', () => openPK('post'), 1);
  if (G.vb && G.vb.jhv && r === 'board') add('🗳️', 'Jahreshauptversammlung', 'Rede vorbereiten', view(viewVerein), 2);
  if (G.vb && G.vb.props.length && r === 'board') add('📝', `${G.vb.props.length} Transfer${G.vb.props.length > 1 ? 's' : ''} zur Freigabe`, 'Veto möglich', view(viewVerein), 2);
  if (G.vb && G.vb.jobs.length) add('📨', `${G.vb.jobs.length} Jobangebot${G.vb.jobs.length > 1 ? 'e' : ''}`, G.vb.jobs.map(o => G.clubs[o.club] ? G.clubs[o.club].name : '').join(', '), view(viewVerein), 1);
  if (G.vb && G.vb.spOff && (G.vb.spOff.sh || G.vb.spOff.nm) && r === 'board') add('🤝', 'Sponsorenangebote liegen vor', 'Trikot oder Stadionname', view(viewVerein), 1);
  if (deal && (G.offers || []).length) add('💰', `${G.offers.length} Angebot${G.offers.length > 1 ? 'e' : ''} für deine Spieler`, 'Annehmen oder ablehnen', tab('markt', () => { UI.mkt = 'angeb'; }), 2);
  const negs = Object.keys(G.negs || {}).length; if (deal && negs) add('🤝', `${negs} laufende Verhandlung${negs > 1 ? 'en' : ''}`, 'Zur Übersicht', tab('markt', () => { UI.mkt = 'verh'; }), 0);
  if (coach) { const unh = my.players.map(id => G.players[id]).filter(p => p && happyOf(p) < 30); if (unh.length) add('🗣️', `${unh.length} unzufriedene${unh.length > 1 ? '' : 'r'} Spieler`, unh.slice(0, 3).map(p => p.ln).join(', '), view(viewTalks), 1); }
  if (deal || r === 'board') { const [, mo] = ymd(G.day); const exp = my.players.map(id => G.players[id]).filter(p => p && p.ctr === G.season && !p.loan); if (exp.length && (mo >= 1 && mo <= 6)) add('✍️', `${exp.length} Vertr${exp.length > 1 ? 'äge laufen' : 'ag läuft'} aus`, exp.slice(0, 3).map(p => p.ln).join(', '), tab('kader', () => { UI.ksq = 'pro'; }), 0); }
  if (coach) { const inj = my.players.map(id => G.players[id]).filter(p => p && p.injD > 0); if (inj.length) add('🚑', `${inj.length} Verletzte${inj.length > 1 ? '' : 'r'}`, inj.slice(0, 3).map(p => `${p.ln} (${p.injD} T.)`).join(', '), tab('kader', () => { UI.ksq = 'pro'; }), 0); }
  if (typeof windowInfo === 'function') { const w = windowInfo(); if (w.open && w.end - G.day <= 3) add('🚨', w.end === G.day ? 'Deadline Day – heute schließt das Fenster' : `Transferfenster schließt in ${w.end - G.day} Tagen`, `${w.name}-Transferfenster`, w.end === G.day ? view(viewFrist) : tab('markt', () => { UI.mkt = 'suche'; }), 2); }
  if (G.fs && G.fs.c === my.id && (G.fs.ch || (G.fs.th && G.day - G.fs.lt >= 45))) add('📣', G.fs.ch ? 'Die Ultras planen eine Choreo' : 'Die Fanszene will reden', G.fs.ch ? 'Zuschuss ja oder nein?' : FS_T[G.fs.th.k][1].replace('{x}', G.fs.th.x || ''), view(viewFans), 1);
  if (my.not && my.not.st < 4) add('🆘', 'Der Verein ist in Not', my.not.st === 2 ? 'Die Lizenz ist in Gefahr' : 'Rettungsaktionen starten', view(viewFinanzen), 2);
  if (coach && typeof viewMentoren === 'function') { const J = my.players.map(id => G.players[id]).filter(p => p && !p.loan && !p.men && persSchuelerOk(p) && p.pot - ovr(p) >= 5); if (J.length && my.players.some(i => G.players[i] && persMentorOk(G.players[i]))) add('🎓', `${J.length} Talent${J.length > 1 ? 'e' : ''} ohne Mentor`, J.slice(0, 3).map(p => p.ln).join(', '), view(viewMentoren), 0); }
  if (coach && typeof prepState === 'function' && prepPlan().offen) { const P = prepState(), nT = prepPlan().d.length; if (!P.camp || P.tests.length < nT) add('🏕️', 'Saisonvorbereitung planen', `${P.camp ? 'Trainingslager gebucht' : 'Kein Trainingslager'} · ${P.tests.length}/${nT} Testspiele`, () => { const el = document.querySelector('[data-camp],[data-test]'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 0); }
  if (G.cwish) add('🗣️', 'Wunsch des Mannschaftsrats', CWISH[G.cwish.k].n, view(viewKabine), 1);
  if (canManage() && !my.nlz && my.league && my.land === 'DE') add('🌱', 'Kein Nachwuchsleistungszentrum', 'Jetzt gründen', view(viewVerein, () => { UI.vbScroll = 'nlz'; }), 0);
  return T.sort((a, b) => b.urg - a.urg);
}
function tasksHtml() {
  const T = tasksList(); UI._tasks = T.map(t => t.fn);
  return `<h2>Zu erledigen</h2>${T.length ? `<div class="card list" style="padding:4px 8px">${T.map((t, i) => `<button class="it tap" data-task="${i}" style="width:100%;text-align:left${t.urg >= 2 ? ';border-color:var(--amb)!important' : ''}"><span style="font-size:18px">${t.ic}</span><div class="sp col"><b class="small">${esc(t.t)}</b><span class="tiny">${esc(t.sub || '')}</span></div></button>`).join('')}</div>` : '<div class="card small muted">Alles erledigt. ☕</div>'}`;
}
function bindTasks() { app.querySelectorAll('[data-task]').forEach(b => b.onclick = () => { const f = UI._tasks[+b.dataset.task]; if (f) f(); }); }
const NEWS_GROUPS = { alle: ['Alle', null], verein: ['Mein Verein', null], transfer: ['Transfers', ['transfer', 'angebot', 'vertrag']], spiel: ['Spiele', ['spiel', 'verletzung', 'sperre']], liga: ['Liga & Wettbewerbe', ['liga', 'saison']], medien: ['Medien & Fans', ['medien', 'fans', 'gespraech']], finanzen: ['Finanzen', ['finanzen']], jugend: ['Nachwuchs & Training', ['jugend', 'training', 'scout']], karriere: ['Karriere', ['karriere', 'wichtig']] };
function newsRelevant(n) { const my = myClub(); if (!my) return true; if (['liga', 'saison'].includes(n.t)) return n.txt.includes(my.name) || n.t === 'saison'; return true; }
function newsItemHtml(x) { const act = newsAct(x); return `<div class="newsi ${x.rd ? '' : 'unread'} ${act ? 'tap' : ''}" ${act ? `data-nidx="${G.news.indexOf(x)}"` : ''} style="${act ? 'padding-right:26px' : ''}"><div class="row" style="align-items:flex-start"><span>${NEWS_IC[x.t] || '📰'}</span><div class="sp"><div class="small">${linkify(x.txt)}</div><div class="tiny">${fmtDate(x.d)}</div></div></div></div>`; }
function newsAct(x) {
  const t = x.t, s = x.txt; const my = myClub();
  if (t === 'scout' || t === 'verletzung' || t === 'sperre' || t === 'vertrag' || t === 'transfer') return null; // Namen sind direkt verlinkt
  if (t === 'angebot') return /Jobangebot/.test(s) ? 'verein' : 'angeb';
  if (t === 'medien' || t === 'fans') return 'medien';
  if (t === 'finanzen') return /Sponsor|Trikot|Stadionname/.test(s) ? 'verein' : 'fin';
  if (t === 'jugend') return my && my.nlz ? 'nlz' : null;
  if (t === 'gespraech') return /Mannschaftsrat|Kabine|Wortführer/.test(s) ? 'kabine' : 'talks';
  if (t === 'spiel' && G.cups && /Pokal|League|Runde|finale/.test(s)) return 'cups';
  if (t === 'wichtig' && /Jahreshauptversammlung|Stadion|Trainingszentrum/.test(s)) return 'verein';
  if (t === 'liga' && /Länderspiel/.test(s)) return null;
  if (t === 'liga') return 'liga';
  return null;
}
function newsOpen(x) {
  const a = newsAct(x); const tab = (t, pre) => { if (pre) pre(); UI.view = null; UI.tab = t; render(); window.scrollTo(0, 0); };
  const view = (v, pre) => go(() => { if (pre) pre(); UI.view = v; });
  ({ verein: () => view(viewVerein), angeb: () => tab('markt', () => { UI.mkt = 'angeb'; }), medien: () => view(viewMedien, () => { UI.mdTab = 'zeitung'; }), fin: () => view(viewFinanzen), nlz: () => tab('kader', () => { UI.ksq = 'u19'; }), kabine: () => view(viewKabine), talks: () => view(viewTalks), cups: () => view(viewCups), liga: () => tab('liga') }[a] || (() => { }))();
}
function bindNewsTaps() { app.querySelectorAll('[data-nidx]').forEach(b => b.onclick = e => { if (e.target.closest('.lk')) return; const x = G.news[+b.dataset.nidx]; if (x) newsOpen(x); }); }
function viewNews() {
  const my = myClub(); const f = UI.newsF || 'alle';
  const L = G.news.filter(n => f === 'alle' ? true : f === 'verein' ? (my && n.txt.includes(my.name)) || ['gespraech', 'vertrag', 'verletzung', 'sperre', 'jugend', 'training', 'finanzen', 'spiel'].includes(n.t) : (NEWS_GROUPS[f][1] || []).includes(n.t));
  app.innerHTML = `<div class="top"><h1 class="sp">Nachrichten</h1></div>
  <div class="chips">${Object.entries(NEWS_GROUPS).map(([k, [n]]) => `<button class="chip ${f === k ? 'on' : ''}" data-nf="${k}">${n}</button>`).join('')}</div>
  <div class="card">${L.length ? L.map(newsItemHtml).join('') : '<div class="empty">Keine Nachrichten in dieser Kategorie</div>'}</div>`;
  app.querySelectorAll('[data-nf]').forEach(b => b.onclick = () => { UI.newsF = b.dataset.nf; render(); });
  bindNewsTaps();
  setTimeout(() => { if (G) G.news.forEach(n => n.rd = true); }, 1500);
}
function newsBueroHtml() {
  const n = G.news.filter(newsRelevant).slice(0, 10);
  return `<h2>Nachrichten</h2><div class="card">${n.length ? n.map(newsItemHtml).join('') : '<div class="empty">Keine Nachrichten</div>'}<button class="btn" id="allnews" style="width:100%;margin-top:8px">📰 Alle Nachrichten (${G.news.length}) ›</button></div>`;
}

// ---------- NLZ gründen ----------
function nlzFoundCost(c) { return c.tier === 1 ? 6e6 : c.tier === 2 ? 4e6 : c.tier === 3 ? 2.5e6 : 1.5e6; }
function foundNLZ() {
  const my = myClub(); if (!my || my.nlz) return 'Schon vorhanden';
  const cost = nlzFoundCost(my); my.money -= cost; book(my, 'infra', cost);
  nlzInit(my); my.nlz.keep = true; my.nlz.fac = Math.max(1, my.nlz.fac - 1);
  news('jugend', `${my.name} gründet ein eigenes Nachwuchsleistungszentrum (${money(cost)}). U19 und U17 nehmen ab der nächsten Saison am Ligabetrieb teil.`);
  if (typeof mdArticle === 'function') mdArticle('Stadionecho', 'lokal', 'Ein Zuhause für die Talente', `${my.name} investiert in die Jugend`, [`Der Verein hat ein eigenes Nachwuchsleistungszentrum gegründet. Investition: ${money(cost)}.`, 'Die ersten Jahrgänge der U19 und U17 sind bereits zusammengestellt.']);
  return null;
}

// ---------- Transferübersicht ----------
function trRecord(e) {
  if (!e || !e.fee) return;
  const R = G.trRec = G.trRec || [];
  if (R.length >= 30 && e.fee <= R[R.length - 1].fee) return;
  R.push({ s: e.s, d: e.d, pid: e.pid, n: e.n, pos: e.pos, ag: e.ag, f: e.f, fn: e.fn, t: e.t, tn: e.tn, fee: e.fee });
  R.sort((a, b) => b.fee - a.fee); R.length = Math.min(R.length, 30);
}
function trSeasonEnd() {
  // eigene Transfers der Saison dauerhaft sichern (max. 20 Saisons)
  const my = myClub(); if (!my) return;
  const H = G.trh = G.trh || {}; const s = G.season;
  const list = (G.tlog || []).filter(e => e.s === s && (e.f === my.id || e.t === my.id));
  const slim = e => ({ d: e.d, pid: e.pid, n: e.n, pos: e.pos, ag: e.ag, o: e.o, f: e.f, fn: e.fn, t: e.t, tn: e.tn, fee: e.fee, k: e.k });
  H[my.id] = H[my.id] || {}; H[my.id][s] = list.map(slim);
  for (const cid in H) for (const ss of Object.keys(H[cid])) if (+ss < s - 29) delete H[cid][ss];
}
const trKind = e => e.k === 'loan' || e.k === 'leihe' ? 'Leihe' : e.k === 'loanEnd' ? 'Leihende' : e.k === 'end' ? 'Vertragsende' : e.k === 'youth' ? 'Jugend' : e.fee ? money(e.fee) : 'ablösefrei';
function trRow(e, side) {
  const other = side === 'in' ? [e.f, e.fn] : [e.t, e.tn];
  return `<div class="it"><span class="pos ${posCls(e.pos)}">${e.pos}</span><div class="sp col"><span class="small"><span class="lk" data-lp="${e.pid}">${esc(e.n)}</span> <span class="tiny">(${e.ag})</span></span><span class="tiny">${side === 'in' ? 'von' : 'zu'} ${other[0] ? `<span class="lk" data-lc="${other[0]}">${esc(other[1])}</span>` : esc(other[1] || 'vereinslos')} · ${fmtDate(e.d)}</span></div><b class="small">${trKind(e)}</b></div>`;
}
function trWorldRow(e, i) { return `<div class="it"><b style="width:22px">${i + 1}.</b><div class="sp col"><span class="small"><span class="lk" data-lp="${e.pid}">${esc(e.n)}</span> <span class="tiny">${e.pos}, ${e.ag}</span></span><span class="tiny">${e.f ? `<span class="lk" data-lc="${e.f}">${esc(e.fn)}</span>` : esc(e.fn)} → ${e.t ? `<span class="lk" data-lc="${e.t}">${esc(e.tn)}</span>` : esc(e.tn)}${e.s ? ' · ' + e.s + '/' + String(e.s + 1).slice(2) : ''}</span></div><b class="small">${money(e.fee)}</b></div>`; }
function trEntries(cid, s) {
  if (s >= G.season - 1) return (G.tlog || []).filter(e => e.s === s && (e.f === cid || e.t === cid));
  return (G.trh && G.trh[cid] && G.trh[cid][s]) || [];
}
function viewTrans() {
  const my = myClub(); const t = UI.trT || 'verein';
  const seasons = [G.season, G.season - 1]; const s = UI.trS && UI.trS <= G.season ? UI.trS : G.season;
  let body = '';
  if (t === 'verein') {
    const cid = UI.trC || (my && my.id); const c = G.clubs[cid];
    const older = G.trh && G.trh[cid] ? Object.keys(G.trh[cid]).map(Number).filter(x => x < G.season - 1).sort((a, b) => b - a) : [];
    const ss = seasons.concat(older);
    const E = c ? trEntries(cid, s) : [];
    const ins = E.filter(e => e.t === cid), outs = E.filter(e => e.f === cid);
    const sIn = ins.reduce((a, e) => a + (e.fee || 0), 0), sOut = outs.reduce((a, e) => a + (e.fee || 0), 0);
    body = `${c ? `<div class="card row">${badge(c)}<b class="sp">${esc(c.name)}</b>${my && cid !== my.id ? '<button class="btn sm" id="trmy">Mein Verein</button>' : ''}</div>` : ''}
      <div class="chips">${ss.map(x => `<button class="chip ${s === x ? 'on' : ''}" data-ts="${x}">${x}/${String(x + 1).slice(2)}</button>`).join('')}</div>
      <div class="card"><div class="grid2"><div><div class="tiny">Ausgaben</div><b style="color:#e57373">${money(sIn)}</b></div><div><div class="tiny">Einnahmen</div><b style="color:var(--acc)">${money(sOut)}</b></div><div><div class="tiny">Saldo</div><b>${sOut - sIn >= 0 ? '+' : '−'}${money(Math.abs(sOut - sIn))}</b></div><div><div class="tiny">Zu- / Abgänge</div><b>${ins.length} / ${outs.length}</b></div></div></div>
      <h2>Zugänge</h2><div class="card list">${ins.length ? ins.map(e => trRow(e, 'in')).join('') : '<div class="empty">Keine</div>'}</div>
      <h2>Abgänge</h2><div class="card list">${outs.length ? outs.map(e => trRow(e, 'out')).join('') : '<div class="empty">Keine</div>'}</div>
      ${my && cid === my.id && G.trh && G.trh[cid] ? `<h2>Bilanz aller Saisons</h2><div class="card"><table><tr><th class="l">Saison</th><th>Ausgaben</th><th>Einnahmen</th><th>Saldo</th></tr>${ss.map(x => { const e2 = trEntries(cid, x); const a = e2.filter(e => e.t === cid).reduce((q, e) => q + (e.fee || 0), 0), b = e2.filter(e => e.f === cid).reduce((q, e) => q + (e.fee || 0), 0); return `<tr><td class="l">${x}/${String(x + 1).slice(2)}</td><td>${money(a)}</td><td>${money(b)}</td><td>${b - a >= 0 ? '+' : '−'}${money(Math.abs(b - a))}</td></tr>`; }).join('')}</table></div>` : ''}`;
  } else if (t === 'liga') {
    const lids = Object.keys(G.leagues); const lid = UI.trL && G.leagues[UI.trL] ? UI.trL : (my && my.league) || 'BL1';
    const E = (G.tlog || []).filter(e => e.s === s);
    const rows = G.leagues[lid].teams.map(id => { const a = E.filter(e => e.t === id).reduce((q, e) => q + (e.fee || 0), 0), b = E.filter(e => e.f === id).reduce((q, e) => q + (e.fee || 0), 0); return { id, a, b }; }).sort((x, y) => y.a - x.a);
    const top = E.filter(e => e.fee && (G.leagues[lid].teams.includes(e.t) || G.leagues[lid].teams.includes(e.f))).sort((x, y) => y.fee - x.fee).slice(0, 15);
    body = `<div class="chips">${lids.map(l => `<button class="chip ${l === lid ? 'on' : ''}" data-tl="${l}">${esc((LEAGUES.find(q => q.id === l) || {}).short || l)}</button>`).join('')}</div>
      <div class="chips">${seasons.map(x => `<button class="chip ${s === x ? 'on' : ''}" data-ts="${x}">${x}/${String(x + 1).slice(2)}</button>`).join('')}</div>
      <h2>Ausgaben und Einnahmen</h2><div class="card" style="padding:6px 8px"><table><tr><th class="l">Verein</th><th>Ausgaben</th><th>Einnahmen</th><th>Saldo</th></tr>${rows.map(r => `<tr class="${my && r.id === my.id ? 'me' : ''}" data-trc="${r.id}" style="cursor:pointer"><td class="l"><div class="row" style="gap:6px">${badge(G.clubs[r.id], 'sm')}<span>${esc(G.clubs[r.id].short)}</span></div></td><td>${money(r.a)}</td><td>${money(r.b)}</td><td>${r.b - r.a >= 0 ? '+' : '−'}${money(Math.abs(r.b - r.a))}</td></tr>`).join('')}</table><div class="tiny" style="padding:6px 2px">Zeile antippen für die Transfers des Vereins.</div></div>
      <h2>Toptransfers</h2><div class="card list">${top.length ? top.map(trWorldRow).join('') : '<div class="empty">Noch keine Transfers mit Ablöse</div>'}</div>`;
  } else {
    const E = (G.tlog || []).filter(e => e.s === s && e.fee).sort((x, y) => y.fee - x.fee).slice(0, 25);
    const sum = (G.tlog || []).filter(e => e.s === s).reduce((q, e) => q + (e.fee || 0), 0);
    body = `<div class="chips">${seasons.map(x => `<button class="chip ${s === x ? 'on' : ''}" data-ts="${x}">${x}/${String(x + 1).slice(2)}</button>`).join('')}</div>
      <div class="card small">Gesamtvolumen der Saison: <b>${money(sum)}</b></div>
      <h2>Teuerste Transfers der Saison</h2><div class="card list">${E.length ? E.map(trWorldRow).join('') : '<div class="empty">Noch keine</div>'}</div>
      <h2>Rekordtransfers aller Zeiten</h2><div class="card list">${(G.trRec || []).length ? G.trRec.slice(0, 20).map(trWorldRow).join('') : '<div class="empty">Noch keine Rekorde in deiner Spielwelt</div>'}</div>`;
  }
  app.innerHTML = `<div class="top"><h1 class="sp">Transferübersicht</h1></div>
  <div class="seg">${[['verein', 'Verein'], ['liga', 'Liga'], ['welt', 'Weltweit']].map(([k, n]) => `<button class="${t === k ? 'on' : ''}" data-tt="${k}">${n}</button>`).join('')}</div>${body}`;
  app.querySelectorAll('[data-tt]').forEach(b => b.onclick = () => { UI.trT = b.dataset.tt; if (UI.trT === 'verein' && !UI.trC && my) UI.trC = my.id; render(); });
  app.querySelectorAll('[data-ts]').forEach(b => b.onclick = () => { UI.trS = +b.dataset.ts; render(); });
  app.querySelectorAll('[data-tl]').forEach(b => b.onclick = () => { UI.trL = b.dataset.tl; render(); });
  app.querySelectorAll('[data-trc]').forEach(b => b.onclick = () => { UI.trT = 'verein'; UI.trC = b.dataset.trc; render(); window.scrollTo(0, 0); });
  if ($('#trmy')) $('#trmy').onclick = () => { UI.trC = my.id; render(); };
}

// ---------- Editor: Spieler verschieben und erschaffen ----------
function viewEdMove() {
  const c = G.clubs[UI.edMC]; if (!c) { UI.view = null; return render(); }
  const sel = UI.edSel = UI.edSel || [];
  const clubs = Object.values(G.clubs).filter(x => !x.amat).sort((a, b) => a.name.localeCompare(b.name));
  const ps = c.players.map(id => G.players[id]).filter(Boolean).sort((a, b) => POS.indexOf(a.pos) - POS.indexOf(b.pos) || ovr(b) - ovr(a));
  app.innerHTML = `<div class="top"><h1 class="sp">Spieler verschieben</h1></div>
  <div class="card"><div class="tiny">Von Verein</div><select id="emf" style="width:100%;padding:9px;border-radius:10px">${clubs.map(x => `<option value="${x.id}" ${x.id === c.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
  <div class="tiny" style="margin-top:8px">Zu Verein</div><select id="emt" style="width:100%;padding:9px;border-radius:10px"><option value="">— vereinslos —</option>${clubs.filter(x => x.id !== c.id).map(x => `<option value="${x.id}" ${UI.edMT === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
  <div class="card list">${ps.map(p => `<label class="it" style="cursor:pointer"><input type="checkbox" data-ems="${p.id}" ${sel.includes(p.id) ? 'checked' : ''} style="width:20px;height:20px"><span class="pos ${posCls(p.pos)}">${p.pos}</span><span class="sp small">${esc(pname(p))} <span class="tiny">${age(p, G.season)} J.</span></span>${ovrBox(Math.round(ovr(p)))}</label>`).join('')}</div>
  <button class="btn acc" id="emgo" style="width:100%">🔀 ${sel.length} Spieler verschieben</button>`;
  $('#emf').onchange = e => { UI.edMC = e.target.value; UI.edSel = []; render(); };
  $('#emt').onchange = e => { UI.edMT = e.target.value; };
  app.querySelectorAll('[data-ems]').forEach(b => b.onchange = () => { const id = +b.dataset.ems; const i = sel.indexOf(id); if (b.checked && i < 0) sel.push(id); else if (!b.checked && i >= 0) sel.splice(i, 1); $('#emgo').textContent = `🔀 ${sel.length} Spieler verschieben`; });
  $('#emgo').onclick = () => { if (!sel.length) return toast('Keine Spieler ausgewählt'); const to = $('#emt').value ? G.clubs[$('#emt').value] : null; for (const id of sel) if (G.players[id]) edMove(G.players[id], to); toast(`${sel.length} Spieler verschoben`); UI.edSel = []; save(); render(); };
}
function edNewPlayer() {
  const my = myClub();
  const p = newPlayer(my || null, 'ZM', my ? Math.round(my.str || 60) : 60, 22);
  if (my) my.players.push(p.id); else G.free.push(p.id);
  save(); go(() => { UI.edP = p.id; UI.view = viewEditPlayer; });
  toast('Neuer Spieler angelegt – jetzt bearbeiten');
}

// ---------- Kurzberichte zu Spielen (rollierend, ca. 8 Tage) ----------
function storeMini(lid, rIdx, m, res) {
  const my = myClub(); const L = LEAGUES.find(l => l.id === lid);
  if (!(lid === 'NAT' || (L && L.land === 'DE') || (my && lid === my.league) || zsFolgt(lid) || (typeof isCup === 'function' && isCup(lid)))) return;
  const R = G.mr = G.mr || {}; const k = `${m[0]}|${m[1]}|${G.day}`;
  const ntx = lid === 'NAT' ? { hn: club(m[0]).name, an: club(m[1]).name, rn: rLabel(lid, rIdx), pn: Object.fromEntries((res.ev || []).filter(e => e.p && G.players[e.p]).map(e => [e.p, G.players[e.p].ln]).concat((res.ev || []).filter(e => e.as && G.players[e.as]).map(e => [e.as, G.players[e.as].ln]))) } : null;
  R[k] = { d: G.day, lid, r: rIdx, h: m[0], a: m[1], hg: res.hg, ag: res.ag, ko: res.ko || null, ev: (res.ev || []).filter(e => ['goal', 'red', 'yel', 'pen', 'og'].includes(e.t)).map(e => [e.t, e.m, e.side, e.p, e.as || null, e.pen ? 1 : 0]), st: res.stats ? { poss: res.stats.poss, sh: res.stats.sh, sot: res.stats.sot, xg: res.stats.xg } : null, att: res.att || null };
  if (ntx) Object.assign(R[k], ntx);
  const ks = Object.keys(R); if (ks.length > 450) { const myId = my && my.id; for (const kk of ks) { const x = R[kk]; const mine = myId && (x.h === myId || x.a === myId); if (G.day - x.d > (mine ? 60 : 8)) delete R[kk]; } } /* eigene Spiele bleiben zwei Monate abrufbar (z. B. aus Zeitungsartikeln) */
}
function miniSheet(k) {
  const x = G.mr && G.mr[k]; if (!x) return;
  const H = club(x.h), A = club(x.a); const pn = id => x.pn && x.pn[id] && !G.players[id] ? esc(x.pn[id]) : G.players[id] ? `<span class="lk" data-lp="${id}">${esc(G.players[id].ln)}</span>` : '?';
  const ev = x.ev.slice().sort((a, b) => a[1] - b[1]);
  const st = x.st;
  const box = document.createElement('div'); box.className = 'sheet';
  box.innerHTML = `<div class="box"><div class="grab"></div>
  <div class="tiny" style="text-align:center">${esc(x.rn || (lgName(x.lid) + ' · ' + rLabel(x.lid, x.r)))} · ${fmtDate(x.d)}</div>
  <div class="row" style="justify-content:center;gap:10px;margin:10px 0">${H ? badge(H) : ''}<span class="${H && !H.nt ? 'lk ' : ''}small" data-lc="${H && !H.nt ? x.h : ''}">${esc(H ? H.name : x.hn || '')}</span><b style="font-size:24px">${x.hg}:${x.ag}</b><span class="${A && !A.nt ? 'lk ' : ''}small" data-lc="${A && !A.nt ? x.a : ''}">${esc(A ? A.name : x.an || '')}</span>${A ? badge(A) : ''}</div>
  ${x.ko && x.ko.x ? `<div class="tiny" style="text-align:center">${x.ko.x === 'i.E.' ? 'Elfmeterschießen ' + x.ko.ps : 'nach Verlängerung'} – weiter: ${esc(club(x.ko.w) ? club(x.ko.w).name : '')}</div>` : ''}
  <div class="card">${ev.length ? ev.map(e => `<div class="row small" style="padding:3px 0;${e[2] === 1 ? 'flex-direction:row-reverse;text-align:right' : ''}"><span class="tiny" style="width:34px">${e[1]}.'</span><span>${e[0] === 'goal' ? '⚽' : e[0] === 'red' ? '🟥' : e[0] === 'yel' ? '🟨' : '•'}</span><span class="sp" style="padding:0 6px">${pn(e[3])}${e[0] === 'goal' && e[4] ? ` <span class="tiny">(Vorlage ${pn(e[4])})</span>` : ''}${e[5] ? ' <span class="tiny">(Elfmeter)</span>' : ''}</span></div>`).join('') : '<div class="empty">Keine besonderen Ereignisse</div>'}</div>
  ${st ? `<div class="card">${[['Ballbesitz', st.poss, '%'], ['Schüsse', st.sh, ''], ['aufs Tor', st.sot, ''], ['xG', st.xg ? st.xg.map(v => (+v).toFixed(1).replace('.', ',')) : null, '']].filter(r => r[1]).map(([n, v, u]) => `<div class="row small" style="padding:3px 0"><b style="width:44px">${v[0]}${u}</b><span class="sp tiny" style="text-align:center">${n}</span><b style="width:44px;text-align:right">${v[1]}${u}</b></div>`).join('')}</div>` : ''}
  <button class="btn" id="mcls" style="width:100%">Schließen</button></div>`;
  document.body.appendChild(box);
  box.onclick = e => { if (e.target === box) box.remove(); };
  box.querySelector('#mcls').onclick = () => box.remove();
}


// ---------- Suche: alle Personen und Vereine im Spiel ----------
const srchNorm = t => (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/ø/g, 'o').replace(/ł/g, 'l');
function srchStaff() { const out = []; for (const id in G.clubs) { const c = G.clubs[id]; if (!c || c.amat) continue; if (c.coach && c.coach.ln) out.push({ k: c.nt ? 'nt' : 'coach', s: c.coach, c: id }); if (c.sdir && c.sdir.ln && !c.sdir.me) out.push({ k: 'sd', s: c.sdir, c: id }); }
  if (G.vb) { for (const s of G.vb.cpool || []) out.push({ k: 'coach', s, c: null }); for (const s of G.vb.spool || []) out.push({ k: 'sd', s, c: null }); }
  return out; }
function srchRun(q) {
  const n = srchNorm(q.trim()); if (n.length < 2) return null; const words = n.split(/\s+/).filter(Boolean); const hit = t => { const x = srchNorm(t); return words.every(w => x.includes(w)); };
  const score = t => { const x = srchNorm(t); return (x.startsWith(n) ? 0 : x.split(' ').some(w => w.startsWith(words[0])) ? 1 : 2); };
  const clubs = Object.values(G.clubs).filter(c => c && c.name && !c.amat && (hit(c.name) || (c.short && srchNorm(c.short) === n))).sort((a, b) => score(a.name) - score(b.name) || (b.rep || b.str || 0) - (a.rep || a.str || 0)).slice(0, 25);
  const pls = []; for (const id in G.players) { const p = G.players[id]; if (!p || !p.ln) continue; const nm = (p.fn ? p.fn + ' ' : '') + p.ln; if (hit(nm)) { pls.push(p); } } pls.sort((a, b) => score((a.fn || '') + ' ' + a.ln) - score((b.fn || '') + ' ' + b.ln) || (b.ovr || 0) - (a.ovr || 0)); 
  const st = srchStaff().filter(x => hit(x.s.fn + ' ' + x.s.ln));
  return { clubs, pls: pls.slice(0, 40), plN: pls.length, coach: st.filter(x => x.k !== 'sd').slice(0, 25), sd: st.filter(x => x.k === 'sd').slice(0, 25) };
}
function viewSearch() {
  const q = UI.srchQ || '';
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1 class="sp">Suche</h1></div>
  <input id="srq" type="search" placeholder="Name eingeben – z. B. Müller, Real, Nagelsmann" value="${esc(q)}" autocomplete="off" style="width:100%;padding:12px 14px;font-size:16px;border-radius:12px;margin-bottom:10px">
  <div id="srr"></div>`;
  const inp = $('#srq'); const draw = () => { UI.srchQ = inp.value; const R = srchRun(inp.value); const box = $('#srr'); if (!R) { box.innerHTML = '<div class="tiny muted" style="padding:6px 4px">Mindestens zwei Buchstaben. Gesucht wird in allen Spielern, Vereinen, Trainern und Sportdirektoren der Spielwelt.</div>'; return; }
    const sec = (t, arr, f) => arr.length ? `<h2>${t}</h2><div class="card list">${arr.map(f).join('')}</div>` : '';
    const role = x => x.k === 'coach' ? 'Trainer' : x.k === 'nt' ? 'Nationaltrainer' : 'Sportdirektor';
    box.innerHTML = (sec('Vereine', R.clubs, c => `<div class="it tap" data-src="${c.id}">${badge(c, 'sm')}<span class="sp small"><b>${esc(c.name)}</b><br><span class="tiny muted">${esc(c.league ? lgName(c.league) : (c.nt ? 'Nationalmannschaft' : ''))}</span></span></div>`)
      + sec(`Spieler${R.plN > R.pls.length ? ` (${R.pls.length} von ${R.plN})` : ''}`, R.pls, p => { const c = p.club && G.clubs[p.club]; return `<div class="it tap" data-srp="${p.id}"><span class="pill">${esc(p.pos || '')}</span><span class="sp small"><b>${esc((p.fn ? p.fn + ' ' : '') + p.ln)}</b><br><span class="tiny muted">${c ? esc(c.name) : 'vereinslos'}${p.age ? ' · ' + p.age + ' J.' : ''}</span></span></div>`; })
      + sec('Trainer', R.coach, x => `<div class="it tap" data-srs="${x.k}|${x.c || ''}|${esc(x.s.id || '')}|${esc(x.nat || '')}"><span style="font-size:18px">🧢</span><span class="sp small"><b>${esc(x.s.fn + ' ' + x.s.ln)}</b><br><span class="tiny muted">${role(x)}${x.c ? ' · ' + esc(G.clubs[x.c].name) : ' · ohne Verein'}</span></span></div>`)
      + sec('Sportdirektoren', R.sd, x => `<div class="it tap" data-srs="${x.k}|${x.c || ''}|${esc(x.s.id || '')}|"><span style="font-size:18px">💼</span><span class="sp small"><b>${esc(x.s.fn + ' ' + x.s.ln)}</b><br><span class="tiny muted">Sportdirektor${x.c ? ' · ' + esc(G.clubs[x.c].name) : ' · ohne Verein'}</span></span></div>`)) || '<div class="card empty">Nichts gefunden.</div>';
    box.querySelectorAll('[data-src]').forEach(b => b.onclick = () => go(() => { UI.clubView = b.dataset.src; UI.view = viewClub; }));
    box.querySelectorAll('[data-srp]').forEach(b => b.onclick = () => playerSheet(isNaN(+b.dataset.srp) ? b.dataset.srp : +b.dataset.srp));
    box.querySelectorAll('[data-srs]').forEach(b => b.onclick = () => { const [k, c, sid, nat] = b.dataset.srs.split('|'); staffSheetFind(k, c, sid, nat); }); };
  let tmo = null; inp.oninput = () => { clearTimeout(tmo); tmo = setTimeout(draw, 160); }; draw(); setTimeout(() => inp.focus(), 50);
}
function staffSheetFind(k, cid, sid, nat) { let s = null; if (cid && G.clubs[cid]) s = k === 'sd' ? G.clubs[cid].sdir : G.clubs[cid].coach; else if (G.vb) s = (k === 'sd' ? G.vb.spool : G.vb.cpool).find(x => String(x.id) === sid); if (s) staffSheet(s, k, cid || null, nat); }
/* kleine Personenkarte für Trainer und Sportdirektoren */
function staffSheet(s, k, cid, nat) {
  document.querySelectorAll('.sheet').forEach(x => x.remove()); const c = cid && G.clubs[cid];
  const st = '★'.repeat(Math.max(1, Math.min(5, Math.round(((s.rep || 50) - 30) / 13)))); const role = k === 'sd' ? 'Sportdirektor' : k === 'nt' ? 'Nationaltrainer' : 'Trainer';
  const phil = k === 'sd' ? (s.phil && typeof SD_PHIL !== 'undefined' && SD_PHIL[s.phil] ? SD_PHIL[s.phil].n : s.phil || '') : (s.style && typeof STYLES !== 'undefined' && STYLES[s.style] ? STYLES[s.style].n : s.style || '');
  const box = document.createElement('div'); box.className = 'sheet';
  box.innerHTML = `<div class="box"><div class="grab"></div><div class="row" style="gap:12px;align-items:center"><span style="font-size:30px">${k === 'sd' ? '💼' : '🧢'}</span><div class="sp col"><b style="font-size:18px">${esc(s.fn + ' ' + s.ln)}</b><span class="small muted">${role}${c ? ` · <span class="lk" data-lc="${c.id}">${esc(c.name)}</span>` : ' · ohne Verein'}</span></div></div>
    <div class="card" style="margin-top:12px"><div class="grid2"><div><div class="tiny">Ansehen</div><b style="color:var(--amb)">${st}</b> <span class="tiny muted">${Math.round(s.rep || 0)}</span></div><div><div class="tiny">Alter</div><b>${s.age ? s.age + ' Jahre' : '–'}</b></div>
    <div><div class="tiny">Vertrag bis</div><b>${s.ct ? s.ct : '–'}</b></div><div><div class="tiny">${k === 'sd' ? 'Philosophie' : 'Spielidee'}</div><b class="small">${esc(String(phil || '–'))}</b></div></div></div>
    ${kaStaffHtml(s, k)}
    ${typeof vitaSheet === 'function' && !s.me ? '<button class="btn" style="width:100%;margin-top:8px" id="svita">📖 Lebenslauf lesen</button>' : ''}
    <button class="btn" style="width:100%;margin-top:8px" id="ssx">Schließen</button></div>`;
  document.body.appendChild(box); box.onclick = e => { if (e.target === box || e.target.id === 'ssx') box.remove(); };
  if (box.querySelector('#svita')) box.querySelector('#svita').onclick = () => vitaSheet(s, true);
}
