// Kabinenpredigt – Medien: Zeitung, Feed und eigene Posts
'use strict';

function mediaCard() {
  if (!G.md || !myClub()) return '';
  const a = G.md.arts[0]; const nA = G.md.arts.filter(x => x.id > (G.md.artSeen || 0)).length; const nF = G.md.feed.filter(x => x.id > (G.md.feedSeen || 0)).length;
  return `<h2>Medien</h2><button class="card tap" id="mdc" style="width:100%;text-align:left">
    ${a ? `<div class="tiny">${(MD_OUT[a.o] || {}).ic || '📰'} ${esc(a.o)} · ${fmtDate(a.d)}</div><b class="small">${esc(a.h)}</b>` : '<div class="small muted">Noch keine Artikel.</div>'}
    <div class="row" style="margin-top:8px;gap:6px"><span class="pill">📰 ${nA ? nA + ' neu' : 'Zeitung'}</span><span class="pill">📱 ${nF ? nF + ' neu' : 'Feed'}</span><span class="pill acc">✏️ Posten</span></div></button>`;
}
function bindMediaCard() { if ($('#mdc')) $('#mdc').onclick = () => go(() => { UI.mdTab = UI.mdTab || 'zeitung'; UI.view = viewMedien; }); }

function viewMedien() {
  mdInit();
  const my = myClub();
  const tab = UI.mdTab || 'zeitung';
  const tabs = [['zeitung', '📰 Zeitung'], ['feed', '📱 Feed'], ['post', '✏️ Posten']];
  let body = '';
  if (tab === 'zeitung') body = mdZeitungHtml();
  else if (tab === 'feed') body = mdFeedHtml(G.md.feed, UI.mdFilter || 'alle');
  else body = my ? mdComposeHtml() : zmPostHtml();
  app.innerHTML = `<div class="top"><h1 class="sp">Medien</h1></div>
  <div class="seg">${tabs.map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" data-mt="${k}">${n}</button>`).join('')}</div>${body}`;
  app.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => { UI.mdTab = b.dataset.mt; render(); window.scrollTo(0, 0); });
  if (tab === 'zeitung') { G.md.artSeen = G.md.arts.length ? G.md.arts[0].id : 0; app.querySelectorAll('[data-art]').forEach(b => b.onclick = () => go(() => { UI.art = +b.dataset.art; UI.view = viewArticle; })); }
  if (tab === 'feed') { G.md.feedSeen = G.md.feed.length ? G.md.feed[0].id : 0; app.querySelectorAll('[data-ff]').forEach(b => b.onclick = () => { UI.mdFilter = b.dataset.ff; render(); }); mdBindFeed(); }
  if (tab === 'post') { if (my) mdBindCompose(); else zmPostBind(); }
}
const MD_KIND = { analyse: 'Analyse', bericht: 'Spielbericht', lokal: 'Lokales', boul: 'Boulevard', liga: 'Liga', geruecht: 'Gerücht' };
function mdZeitungHtml() {
  const A = G.md.arts;
  if (!A.length) return `<div class="card empty">Noch keine Artikel. ${myClub() ? 'Nach dem nächsten Spiel schreibt die Presse über euch.' : 'Nach den nächsten Spielen erscheinen hier Berichte und Analysen.'}</div>`;
  return `<div class="list">${A.map(a => { const o = MD_OUT[a.o] || { st: 'lok', ic: '🏠' }; const boul = o.st === 'boul';
    return `<button class="card tap" data-art="${a.id}" style="width:100%;text-align:left;${boul ? 'border-left:4px solid #e53935' : ''}">
      <div class="row tiny"><span class="sp">${o.ic} ${esc(a.o)}</span><span>${MD_KIND[a.kd] || ''} · ${fmtDate(a.d)}</span></div>
      <b style="display:block;margin-top:4px;${boul ? 'font-size:17px;text-transform:uppercase;letter-spacing:.3px' : 'font-size:15px'}">${esc(a.h)}</b>
      <div class="tiny" style="margin-top:2px">${esc(a.s || '')}</div></button>`; }).join('')}</div>`;
}
function viewArticle() {
  const a = G.md && G.md.arts.find(x => x.id === UI.art); if (!a) { UI.view = viewMedien; return render(); }
  const o = MD_OUT[a.o] || { st: 'lok', ic: '🏠' }; const boul = o.st === 'boul';
  let notes = '';
  if (a.notes && a.notes.length) notes = `<h2>Die Noten</h2><div class="card list">${a.notes.map(([id, r]) => { const p = G.players[id]; if (!p) return ''; const n = mdNote(r); return `<div class="it"><span class="pos ${typeof posCls === 'function' ? posCls(p.pos) : ''}">${p.pos}</span><span class="sp small">${esc(mdName(p))}</span><b style="color:${n <= 2 ? 'var(--acc)' : n >= 4.5 ? '#e57373' : 'inherit'}">${mdNoteTxt(r)}</b></div>`; }).join('')}<div class="tiny" style="padding:6px 2px 0">Schulnoten: 1 = überragend, 6 = ungenügend.</div></div>`;
  let res = a.res ? `<h2>Ergebnisse</h2><div class="card small">${a.res.map(esc).join('<br>')}</div>` : '';
  if (a.box) { notes = brBoxHtml(a); }
  if (a.ov) res = `<h2>Alle Spiele</h2><div class="card list">${a.ov.map(([dz, t, sc]) => `<div class="it" style="display:block"><div class="tiny muted">${esc(dz)}</div>${mdOvRow(t, sc)}</div>`).join('')}</div>` + (a.eot ? `<h2>Elf des Tages</h2><div class="card small" style="line-height:1.6">${a.eot.map(esc).join('<br>')}</div>` : '');
  app.innerHTML = `<div class="top"><h1 class="sp" style="font-size:15px">${o.ic} ${esc(a.o)}</h1></div>
  <div class="card" style="${boul ? 'border-top:6px solid #e53935' : ''}">
    <div class="tiny">${MD_KIND[a.kd] || ''} · ${fmtDate(a.d, true)}</div>${a.dz ? `<div class="small" style="margin-top:6px;color:var(--acc);font-weight:600">${esc(a.dz)}</div>` : ''}
    <h1 style="margin:6px 0 4px;${boul ? 'text-transform:uppercase;font-size:24px;line-height:1.1' : 'font-size:21px;line-height:1.2'}">${esc(a.h)}</h1>
    ${a.s ? `<div class="small muted" style="margin-bottom:10px">${esc(a.s)}</div>` : ''}
    ${a.au ? `<div class="tiny muted" style="margin-bottom:10px">Von ${esc(a.au)}</div>` : ''}
    ${a.b.map(t => t.startsWith('## ') ? `<h3 style="margin:14px 0 6px;font-size:15px">${esc(t.slice(3))}</h3>` : `<p class="small" style="line-height:1.55;margin:0 0 10px">${typeof linkify === 'function' ? linkify(t) : esc(t)}</p>`).join('')}
  </div>${notes}${res}`;
}
/* Spielübersicht im Artikel: Vereine und Ergebnis anklickbar */
function mdOvRow(t, sc) { if (typeof linkify !== 'function') return `<b class="small">${esc(t)}</b><div class="tiny">${esc(sc)}</div>`; const h = linkify(t + ' \u2016 ' + sc); const k = h.indexOf(' \u2016 '); return k < 0 ? `<b class="small">${h}</b>` : `<b class="small">${h.slice(0, k)}</b><div class="tiny">${h.slice(k + 3)}</div>`; }
function brBoxHtml(a) {
  const B = a.box; const st = B.st || {}; const f2 = x => x == null ? '–' : (+x).toFixed(2).replace('.', ',');
  const row = (k, x, y) => `<div class="it"><span style="width:44px;text-align:right">${x}</span><span class="sp small" style="text-align:center">${k}</span><span style="width:44px">${y}</span></div>`;
  const mvp = B.mvp && G.players[B.mvp[0]];
  const nt = (arr, cid) => `<div class="tiny muted" style="margin:8px 0 2px">${esc(G.clubs[cid] ? G.clubs[cid].name : '')}</div>` + arr.map(([id, r]) => { const p = G.players[id]; if (!p) return ''; const n = mdNote(r); return `<div class="it"><span class="pos ${posCls(p.pos)}">${p.pos}</span><span class="sp small">${esc(mdName(p))}</span><b style="color:${n <= 2 ? 'var(--acc)' : n >= 4.5 ? '#e57373' : 'inherit'}">${mdNoteTxt(r)}</b></div>`; }).join('');
  const hId = a.hId, aId = a.aId;
  return `<h2>Spieldaten</h2><div class="card list">
    ${mvp ? `<div class="it"><span class="sp small">⭐ Spieler des Spiels</span><b>${esc(mdName(mvp))}</b></div>` : ''}
    <div class="it"><span class="sp small">🎬 Spielnote</span><b>${brNoteT(B.sn)}</b></div>
    ${a.sn ? `<div class="tiny muted" style="padding:0 12px 8px">${esc(a.sn)}</div>` : ''}
    ${B.ref ? `<div class="it"><span class="sp small">🟨 Schiedsrichter: ${esc(B.ref[0])}</span><b>${B.ref[1] != null ? brNoteT(B.ref[1]) : '–'}</b></div>` : ''}
    ${B.att ? `<div class="it"><span class="sp small">🏟️ Zuschauer</span><b>${(+B.att).toLocaleString('de-DE')}${B.sold ? ' (ausverkauft)' : ''}</b></div>` : ''}
    ${st.xg ? row('xG', f2(st.xg[0]), f2(st.xg[1])) : ''}${st.sh ? row('Schüsse', st.sh[0], st.sh[1]) : ''}${st.sot ? row('aufs Tor', st.sot[0], st.sot[1]) : ''}${st.poss ? row('Ballbesitz', st.poss[0] + '%', st.poss[1] + '%') : ''}${st.ec ? row('Ecken', st.ec[0], st.ec[1]) : ''}
  </div><h2>Die Noten</h2><div class="card list">${nt(B.nh || [], hId)}${nt(B.na || [], aId)}</div>`;
}
// ---------- Feed ----------
function mdFeedHtml(F, filt) {
  const my = myClub();
  const fl = [['alle', 'Alle'], ['verein', my ? 'Mein Verein' : '⭐ Gefolgt'], ['fans', 'Fans'], ['presse', 'Presse'], ['meine', 'Meine Posts']];
  const ok = p => filt === 'alle' ? true : filt === 'meine' ? p.mine : filt === 'fans' ? p.k.startsWith('f:') : filt === 'presse' ? /^(j|o|stat|trans|liga):?/.test(p.k) : filt === 'verein' ? (my ? mdAcc(p.k).club === my || p.k === 'me' : zmF().includes((mdAcc(p.k).club || {}).id) || zmF().some(c => G.clubs[c] && p.x.includes(G.clubs[c].name))) : true;
  const L = F.filter(ok).slice(0, 50);
  return `<div class="chips" style="margin-top:8px">${fl.map(([k, n]) => `<button class="chip ${filt === k ? 'on' : ''}" data-ff="${k}">${n}</button>`).join('')}</div>
  ${L.length ? L.map(mdPostHtml).join('') : `<div class="card empty">${!my && filt === 'verein' ? 'Tippe bei einem Beitrag oder im Vereinsprofil auf „Folgen“, dann findest du hier alles zu deinen Vereinen.' : 'Hier ist es noch still. Nach dem nächsten Spiel geht es rund.'}</div>`}`;
}
function mdPostHtml(p) {
  const a = mdAcc(p.k); const open = UI.mdOpen === p.id;
  const reps = p.r || []; const show = open ? reps : reps.slice(0, p.mine ? 2 : 0);
  const fmt = n => n >= 10000 ? (n / 1000).toFixed(0) + 'k' : n >= 1000 ? (n / 1000).toFixed(1).replace('.', ',') + 'k' : n;
  return `<div class="card" style="${p.mine ? 'border-color:var(--acc)' : ''}">
    <div class="row" style="align-items:flex-start;gap:10px"><div style="font-size:22px;line-height:1">${a.ic}</div><div class="sp col">
      <div class="small"><b>${esc(a.n)}</b>${a.v ? ' <span style="color:#4fc3f7">✔</span>' : ''} <span class="tiny">${esc(a.h)} · ${fmtDate(p.d)}</span></div>
      <div class="small" style="white-space:pre-line;margin-top:3px;line-height:1.45">${typeof linkify === 'function' ? linkify(p.x) : esc(p.x)}</div>
      <div class="row tiny" style="margin-top:6px;gap:14px"><span>♥ ${fmt(p.lk)}</span><span>🔁 ${fmt(p.rp)}</span>${reps.length ? `<button class="chip" style="padding:2px 8px;font-size:11px" data-op="${p.id}">💬 ${reps.length}${open ? ' ▴' : ''}</button>` : ''}${!myClub() && a.club && !a.club.nt ? `<span class="sp"></span><button class="chip ${zmF().includes(a.club.id) ? 'on' : ''}" style="padding:2px 8px;font-size:11px" data-zfo="${a.club.id}">${zmF().includes(a.club.id) ? '⭐ Gefolgt' : '＋ Folgen'}</button>` : ''}</div>
      ${p.art && G.md.arts.some(a => a.id === p.art) ? `<button class="btn sm" data-fart="${p.art}" style="margin-top:6px">📰 Artikel lesen ›</button>` : ''}
      ${p.eff && p.mine ? `<div class="tiny" style="margin-top:6px;color:var(--acc)">${p.eff.map(esc).join(' · ')}</div>` : ''}
      ${show.map(r => { const ra = mdAcc(r.k); return `<div class="row" style="align-items:flex-start;gap:8px;margin-top:8px;padding-top:8px;border-top:1px solid var(--line,#2a2f36)"><span>${ra.ic}</span><div class="sp"><div class="tiny"><b>${esc(ra.n)}</b>${ra.v ? ' ✔' : ''} ${esc(ra.h)}</div><div class="small">${esc(r.x)}</div><div class="tiny">♥ ${r.lk}</div></div></div>`; }).join('')}
    </div></div></div>`;
}
function mdBindFeed() { app.querySelectorAll('[data-zfo]').forEach(b => b.onclick = () => { zmFolge(b.dataset.zfo); const y = window.scrollY; render(); window.scrollTo(0, y); }); app.querySelectorAll('[data-fart]').forEach(b => b.onclick = () => go(() => { UI.art = +b.dataset.fart; UI.view = viewArticle; })); app.querySelectorAll('[data-op]').forEach(b => b.onclick = () => { const id = +b.dataset.op; UI.mdOpen = UI.mdOpen === id ? null : id; const y = window.scrollY; render(); window.scrollTo(0, y); }); }
// ---------- Posten ----------
function mdComposeHtml() {
  const my = myClub(); const C = UI.mdC = UI.mdC || { acc: 'me', topic: null, text: '', pl: null };
  const canClub = myRole() !== 'trainer';
  const tops = mdTopicsFor();
  const me = mdAcc('me'), cl = mdAcc('c:' + my.id);
  const last = G.md.feed.find(p => p.mine);
  const pls = C.topic === 'lob' ? my.players.map(id => G.players[id]).filter(Boolean).sort((a, b) => ovr(b) - ovr(a)).slice(0, 14) : [];
  return `<div class="card" style="margin-top:8px"><div class="small" style="margin-bottom:6px">Posten als</div>
    <div class="seg" style="margin:0"><button class="${C.acc === 'me' ? 'on' : ''}" data-acc="me">${me.ic} ${esc(me.h)}</button>${canClub ? `<button class="${C.acc === 'club' ? 'on' : ''}" data-acc="club">${cl.ic} Vereinskonto</button>` : ''}</div>
    ${!canClub ? '<div class="tiny" style="margin-top:6px">Das offizielle Vereinskonto betreut die Medienabteilung – als Trainer postest du privat.</div>' : ''}
    <div class="small" style="margin:12px 0 6px">Thema</div>
    <div class="chips">${tops.map(k => `<button class="chip ${C.topic === k ? 'on' : ''}" data-top="${k}">${MD_TOPICS[k].ic} ${MD_TOPICS[k].n}</button>`).join('')}</div>
    ${pls.length ? `<div class="small" style="margin:10px 0 6px">Welchen Spieler?</div><div class="chips">${pls.map(p => `<button class="chip ${C.pl === p.id ? 'on' : ''}" data-pl="${p.id}">${esc(mdLn(p))}</button>`).join('')}</div>` : ''}
    ${C.topic ? `<textarea id="mdtx" maxlength="280" rows="4" style="width:100%;margin-top:10px;box-sizing:border-box;border-radius:12px;padding:10px;background:var(--bg2,#151a20);color:inherit;border:1px solid var(--line,#2a2f36);font:inherit" placeholder="Was möchtest du sagen?">${esc(C.text)}</textarea>
    <div class="row" style="margin-top:8px;gap:8px">${C.topic !== 'frei' ? '<button class="btn sm" id="mdnew">🎲 Anderer Vorschlag</button>' : ''}<span class="sp tiny" id="mdcnt" style="text-align:right">${C.text.length}/280</span></div>
    <button class="btn acc" id="mdpub" style="width:100%;margin-top:10px">📤 Veröffentlichen</button>
    <div class="tiny" style="margin-top:6px">Posts wirken auf Fans, Spieler, Vorstand und Gegner – Kampfansagen motivieren auch die andere Seite, Schiri-Kritik kann den DFB auf den Plan rufen. Viele Posts in kurzer Zeit verpuffen.</div>` : '<div class="tiny" style="margin-top:8px">Wähle ein Thema – du bekommst einen Vorschlag, den du frei umschreiben kannst.</div>'}
  </div>
  ${last ? `<h2>Dein letzter Post</h2>${mdPostHtml(last)}` : ''}`;
}
function mdBindCompose() {
  const C = UI.mdC;
  app.querySelectorAll('[data-acc]').forEach(b => b.onclick = () => { C.acc = b.dataset.acc; render(); });
  app.querySelectorAll('[data-top]').forEach(b => b.onclick = () => { C.topic = b.dataset.top; C.pl = null; C.text = C.topic === 'frei' ? '' : mdTemplate(C.topic); render(); });
  app.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { C.pl = +b.dataset.pl || b.dataset.pl; C.text = mdTemplate('lob', C.pl); render(); });
  const tx = $('#mdtx'); if (tx) tx.oninput = () => { C.text = tx.value; $('#mdcnt').textContent = tx.value.length + '/280'; };
  if ($('#mdnew')) $('#mdnew').onclick = () => { C.text = mdTemplate(C.topic, C.pl); render(); };
  if ($('#mdpub')) $('#mdpub').onclick = () => {
    if (!C.text.trim()) return toast('Der Post ist leer');
    const P = mdPublish(C.acc, C.topic, C.text, C.pl);
    if (P) { UI.mdC = { acc: C.acc, topic: null, text: '', pl: null }; save(); toast('Veröffentlicht 📤'); UI.mdTab = 'feed'; UI.mdFilter = 'meine'; UI.mdOpen = P.id; render(); window.scrollTo(0, 0); }
  };
}
