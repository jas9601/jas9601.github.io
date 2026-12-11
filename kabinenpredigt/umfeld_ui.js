// Kabinenpredigt – Oberfläche für Pressekonferenzen, Gespräche und Stimmung (Etappe 4)
'use strict';
function moodCard() {
  const my = myClub(); if (!my || !G.um) return '';
  const sq = my.players.map(i => G.players[i]).filter(Boolean);
  const team = sq.length ? sq.reduce((s, p) => s + happyOf(p), 0) / sq.length : 60;
  const bar = (n, v, hint) => `<div class="att"><span>${n}</span><div class="bar"><i style="width:${v}%;background:${barCol(v)}"></i></div><b>${Math.round(v)}</b></div>${hint ? `<div class="tiny" style="margin:-2px 0 6px">${hint}</div>` : ''}`;
  const talks = G.um.talks.length; const pre = pkPreOpen(), post = pkPostOpen();
  const boardTxt = myRole() === 'board' ? '' : G.um.boardC < 20 ? '⚠️ Dein Job ist in Gefahr' : G.um.boardC < 35 ? 'Der Vorstand wird unruhig' : '';
  return `<h2>Stimmung</h2><div class="card">${bar('Mannschaft', team)}${bar('Fans', my.fan, my.fan < 30 ? 'Die Kurve ist sauer' : my.fan > 80 ? 'Euphorie auf den Rängen' : '')}${myRole() !== 'board' ? bar('Vorstand', G.um.boardC, boardTxt) : ''}
  ${talks || pre || post ? `<div class="grid2" style="margin-top:8px">${talks ? `<button class="btn" id="totalk">🗣️ Gespräche (${talks})</button>` : ''}${post ? '<button class="btn acc" id="topk2">🎙️ PK nach dem Spiel</button>' : pre ? '<button class="btn acc" id="topk1">🎙️ PK vor dem Spiel</button>' : ''}</div>` : ''}</div>`;
}
function bindMood() {
  if ($('#totalk')) $('#totalk').onclick = () => go(() => { UI.view = viewTalks; });
  if ($('#topk1')) $('#topk1').onclick = () => openPK('pre');
  if ($('#topk2')) $('#topk2').onclick = () => openPK('post');
}
function openPK(phase) { const S = pkStart(phase); if (!S || !S.items.length) { toast('Gerade keine Pressekonferenz'); return; } UI.pk = S; go(() => { UI.view = viewPK; }); }
const J_REACT = {
  provokant: { angriffslustig: 'Das gibt eine schöne Schlagzeile!', ausweichend: 'Sie weichen aus, Herr Trainer.', bescheiden: 'Sehr diplomatisch.', kritisch: 'Deutliche Worte – danke.', _: 'Notiert.' },
  freundlich: { humorvoll: '(lacht) Danke Ihnen!', ausweichend: 'Na gut, dann eben nächstes Mal.', _: 'Vielen Dank.' },
  hartnaeckig: { ausweichend: 'Darauf komme ich zurück.', bescheiden: 'Und konkret?', _: 'Ich bleibe dran.' },
  boulevard: { angriffslustig: 'Wow, das knallt!', kritisch: 'Morgen auf Seite eins.', ausweichend: 'Langweilig.', _: 'Hm.' },
  statistik: { _: 'Danke, das ordne ich in die Zahlen ein.' },
  lokal: { schuetzend: 'Das hören die Fans gern.', angriffslustig: 'Die Kurve wird jubeln.', _: 'Danke, Trainer.' },
};
function viewPK() {
  const S = UI.pk; if (!S) { UI.view = null; return render(); }
  const x = S.x; $('#go').innerHTML = '';
  if (S.i >= S.items.length) {
    app.innerHTML = `<div class="top"><h1 class="sp">Pressekonferenz</h1></div>
    <div class="card"><b>Pressekonferenz beendet</b><div class="small muted" style="margin-top:6px">${S.quotes.map(q => `„${esc(q.quote)}“ <span class="tiny">(${TONES[q.tone]})</span>`).join('<br>')}</div></div>
    <div class="card small">${S.phase === 'pre' ? 'Deine Worte wirken auf die Mannschaft – und vielleicht auch auf den Gegner.' : 'Die Medien werden über deine Aussagen berichten. Schau in die Nachrichten.'}</div>
    <button class="btn acc" id="pkend">Fertig</button>`;
    $('#pkend').onclick = () => { UI.pk = null; save(); goBack(); };
    return;
  }
  const it = S.items[S.i]; const j = it.j; const jt = J_TYPES[j.t];
  app.innerHTML = `<div class="top"><h1 class="sp">Pressekonferenz</h1><span class="pill">${S.i + 1}/${S.items.length}</span></div>
  <div class="tiny" style="margin:0 4px 8px">${S.phase === 'pre' ? `Vor dem Spiel gegen ${esc(x.opp.name)}` : `Nach dem ${x.og}:${x.tg} gegen ${esc(x.opp.name)}`}</div>
  ${S.react ? `<div class="card small" style="border-color:var(--acc)">💬 ${esc(S.react)}</div>` : ''}
  <div class="card"><div class="row"><span style="font-size:26px">${jt.ic}</span><div class="sp col"><b>${esc(j.n)}</b><span class="tiny">${esc(j.o)} · ${jt.n} – ${jt.d} · Verhältnis ${Math.round(j.rel)}</span></div></div>
  <div style="margin-top:10px;font-size:16px">„${esc(it.text)}“</div></div>
  <div class="card list">${it.ans.map((a, k) => `<button class="it tap" style="width:100%;text-align:left" data-an="${k}"><div class="sp col"><span>${esc(a.txt)}</span><span class="tiny">${TONES[a.tone]}</span></div></button>`).join('')}</div>
  <h2>Eigene Antwort</h2><div class="card"><textarea id="pkt" rows="3" style="width:100%;background:var(--card2);color:var(--tx);border:1px solid var(--line);border-radius:10px;padding:10px;font:inherit" placeholder="Schreib, was du sagen willst …"></textarea>
  <div class="tiny" style="margin:8px 0 4px">Wie sagst du es?</div><div class="chips" style="flex-wrap:wrap">${Object.entries(TONES).map(([k, n]) => `<button class="chip ${S.tone === k ? 'on' : ''}" data-tn="${k}">${n}</button>`).join('')}</div>
  <button class="btn" id="pksend" style="margin-top:8px">Antworten</button></div>
  <button class="btn ghost" id="pkskip">Pressekonferenz abbrechen</button>`;
  const answer = (txt, tone, e) => { pkApply(S, e, tone, txt, j); const r = J_REACT[j.t] || {}; S.react = `${j.n}: ${r[tone] || r._ || 'Danke.'}`; S.i++; S.tone = null; if (S.i >= S.items.length) pkFinish(S); save(); render(); window.scrollTo(0, 0); };
  app.querySelectorAll('[data-an]').forEach(b => b.onclick = () => { const a = it.ans[+b.dataset.an]; answer(a.txt, a.tone, a.e); });
  app.querySelectorAll('[data-tn]').forEach(b => b.onclick = () => { S.tone = b.dataset.tn; app.querySelectorAll('[data-tn]').forEach(c => c.classList.toggle('on', c === b)); });
  $('#pksend').onclick = () => { const t = $('#pkt').value.trim(); if (!t) { toast('Schreib erst eine Antwort'); return; } if (!S.tone) { toast('Wähle einen Ton'); return; } answer(t, S.tone, Object.assign({ own: true }, TONE_E[S.tone])); };
  $('#pkskip').onclick = () => { if (S.phase === 'pre') { G.um.pk.pre = { key: x.key, done: false }; pkSkip('pre'); } else { G.um.pk.post.done = true; pkSkip('post'); } UI.pk = null; save(); goBack(); };
}
function viewTalks() {
  const my = myClub(); if (!my || !G.um) { UI.view = null; return render(); }
  const t = G.um.talks;
  app.innerHTML = `<div class="top"><button class="btn sm" id="back">‹</button><h1 class="sp">Gespräche</h1></div>
  ${UI.talkRes ? `<div class="card small" style="border-color:var(--acc)">${esc(UI.talkRes)}</div>` : ''}
  ${t.length ? t.map((x, i) => { const p = G.players[x.pid]; if (!p) return ''; return `<div class="card"><div class="row"><span class="pos ${posCls(p.pos)}">${p.pos}</span><div class="sp col"><b>${esc(fullname(p))}</b><span class="tiny">${esc(TALK_WHY[x.why])} · Zufriedenheit ${Math.round(happyOf(p))}</span></div>${ovrBox(ovr(p))}</div>
  <div class="list" style="margin-top:8px">${TALK_OPTS[x.why].map(([k, n]) => `<button class="it tap" style="width:100%;text-align:left" data-tk="${i}" data-o="${k}"><span class="sp small">„${esc(n)}“</span></button>`).join('')}</div></div>`; }).join('') : '<div class="empty">Gerade möchte niemand mit dir sprechen.</div>'}
  ${G.um.prom.length ? `<h2>Offene Versprechen</h2><div class="card list">${G.um.prom.map(pr => { const p = G.players[pr.pid]; return p ? `<div class="it"><span class="sp small">${esc(fullname(p))}: ${pr.c ? 'neuer Vertrag' : 'mehr Einsatzzeit'}</span><span class="tiny">bis ${fmtDate(pr.until)}</span></div>` : ''; }).join('')}</div>` : ''}`;
  UI.talkRes = null;
  app.querySelectorAll('[data-tk]').forEach(b => b.onclick = () => { const tk = t[+b.dataset.tk]; UI.talkRes = doTalk(tk, b.dataset.o); save(); render(); });
}
function hapHtml(p) {
  if (p.hap == null && !G.um) return '';
  const v = happyOf(p);
  return `<div class="att"><span>Zufriedenheit</span><div class="bar"><i style="width:${v}%;background:${barCol(v)}"></i></div><b>${Math.round(v)}</b></div>${p.wr ? '<div class="tiny" style="color:var(--amb)">Möchte den Verein verlassen</div>' : ''}`;
}
