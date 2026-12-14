// Kabinenpredigt – Verhandlungs-Chat: Oberfläche
'use strict';

const VH_CH = { sd: '🤝', ag: '🕶️', pl: '⚽' };
function vhChName(T, ch) {
  const p = G.players[T.pid];
  if (ch === 'sd') { const s = T.cid ? vhSD(T.cid) : null; return s ? `${s.n} (${G.clubs[T.cid] ? G.clubs[T.cid].short : ''})` : 'Sportdirektor'; }
  if (ch === 'ag') { const a = vhAgent(p); return `${a.n} · ${a.ag}`; }
  return p ? `${p.fn} ${p.ln}` : 'Spieler';
}
function vhChans(T) { const a = []; if (T.cid) a.push('sd'); a.push('ag'); if (T.k !== 'renew' || T.m.some(m => m[0] === 'pl')) a.push('pl'); return a; }
function vhOpenView(T, ch) { if (!T) return; UI.vh = T.id; UI.vhCh = ch || (T.ph === 'club' ? 'sd' : 'ag'); go(() => { UI.view = viewVh; }); }
// Einstieg aus dem Spielerprofil
function vhStart(pid) { const T = vhOpenBuy(pid); if (T) { save(); vhOpenView(T); } }
function vhStatusTxt(T) {
  if (T.ph === 'done') return '✅ abgeschlossen'; if (T.ph === 'fail') return '❌ gescheitert';
  if (T.k === 'sell') return `📨 Angebot ${money(T.dem)}`;
  if (T.ph === 'club') return `🤝 Ablöse offen${T.cp ? ' · Forderung ' + money(T.cp.fee) : ''}`;
  return `🕶️ Vertrag offen${T.k === 'buy' ? ' · Ablöse ' + money(T.o.fee) + ' vereinbart' : ''}`;
}
function vhListHtml() {
  const V = vhInit(); if (!V.ch.length) return '';
  return `<h2>Gespräche</h2><div class="card list">${V.ch.map(T => { const p = G.players[T.pid]; if (!p) return ''; const un = Object.values(T.un || {}).reduce((s, x) => s + x, 0); const lm = T.m[T.m.length - 1];
    return `<button class="it tap" data-vh="${T.id}" style="width:100%;text-align:left;display:block"><div class="row"><span class="pos ${posCls(p.pos)}">${p.pos}</span><b class="sp small">${esc(p.fn + ' ' + p.ln)}</b>${un ? `<span class="pill acc">${un}</span>` : ''}</div>
      <div class="tiny" style="margin-top:3px">${vhStatusTxt(T)}</div>${lm ? `<div class="tiny muted" style="margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${lm[0] === 'me' ? 'Du: ' : VH_CH[lm[0]] + ' '}${esc(lm[1].replace(/^\[\w+\] /, '').slice(0, 90))}</div>` : ''}</button>`; }).join('')}</div>`;
}
function bindVhList() { app.querySelectorAll('[data-vh]').forEach(b => b.onclick = () => { const T = vhInit().ch.find(x => x.id === +b.dataset.vh); if (T) vhOpenView(T); }); }
// Vorschläge unter dem Eingabefeld
function vhChips(T, ch) {
  const p = G.players[T.pid]; const mv = marketValue(p); const a = [];
  if (['done', 'fail'].includes(T.ph)) return a;
  if (ch === 'sd' && T.k === 'buy' && T.ph === 'club') {
    const base = T.o.fee || roundMoney(mv * 0.8);
    if (T.cp) a.push(['✅ Annehmen', 'Einverstanden.']);
    a.push([`${money(roundMoney(mv * 0.8))}`, `Wir bieten ${money(roundMoney(mv * 0.8))}.`], [`+10 %`, `Wir erhöhen auf ${money(roundMoney(base * 1.1))}.`], ['In Raten', `${money(base)}, zahlbar in 3 Jahresraten.`], ['+ Bonus', `${money(base)} fix plus ${money(roundMoney(base * 0.15))} Bonus.`], ['+ Weiterverkauf', `${money(base)} und 10 % Weiterverkaufsbeteiligung.`], ['Letztes Angebot', `Das ist mein letztes Angebot: ${money(roundMoney(base * 1.05))}.`], ['Alternativen', 'Wir haben auch andere Kandidaten auf der Liste.'], ['Abbrechen', 'Lassen wir das.']);
  } else if (ch === 'sd' && T.k === 'sell') {
    a.push(['✅ Annehmen', 'Einverstanden.'], [`+20 %`, `Für ${money(roundMoney(T.dem * 1.2))} geben wir ihn ab.`], ['+ Weiterverkauf', `${money(T.dem)} plus 15 % Weiterverkaufsbeteiligung.`], ['+ Rückkauf', `${money(roundMoney(T.dem * 1.1))} mit Rückkaufoption über ${money(roundMoney(mv * 2))}.`], ['Letztes Wort', `Mein letztes Wort: ${money(roundMoney(T.dem * 1.15))}.`], ['Ablehnen', 'Kein Interesse, er bleibt.']);
  } else if (ch === 'ag' && T.ph === 'pers') {
    const c = T.c || {}; if (T.cc) a.push(['✅ Annehmen', 'Einverstanden.']);
    a.push([`Gehalt ${money(c.wage)}`, `Gehalt ${money(c.wage)} pro Jahr, Vertrag bis ${c.end}.`], ['+5 % Gehalt', `Wir gehen auf ${money(roundMoney((c.wage || 0) * 1.05))} pro Jahr.`], ['Handgeld', `Dazu ${money(roundMoney((c.wage || 0) * 0.3))} Handgeld.`], ['Honorar', `Für Sie gibt es ${money(roundMoney(T.afd || 0))} Honorar.`], ['Klausel', 'Wir bieten eine Ausstiegsklausel an.'], ['Letztes Angebot', `Letztes Angebot: ${money(roundMoney((c.wage || 0) * 1.03))} pro Jahr.`]);
  } else if (ch === 'pl') a.push(['Stammspieler', 'Bei uns bist du Stammspieler.'], ['Schlüsselspieler', 'Du wirst einer unserer Schlüsselspieler.'], ['Perspektive', 'Wir haben einen klaren Plan mit dir und wollen dich entwickeln.'], ['Fans', 'Unsere Fans und das Stadion werden dich lieben.']);
  return a;
}
function viewVh() {
  const T = vhInit().ch.find(x => x.id === UI.vh); const p = T && G.players[T.pid]; if (!T || !p) { UI.view = null; return render(); }
  const chans = vhChans(T); let ch = UI.vhCh && chans.includes(UI.vhCh) ? UI.vhCh : chans[0]; UI.vhCh = ch; T.un = T.un || {}; T.un[ch] = 0;
  const msgs = T.m.filter(m => m[0] === ch || (m[0] === 'me' && (m[1].startsWith('[' + ch + ']') || m[1].startsWith('[info]'))));
  const bub = m => { const me = m[0] === 'me'; const info = m[1].startsWith('[info]'); const t = m[1].replace(/^\[\w+\] /, '');
    return `<div style="display:flex;justify-content:${info ? 'center' : me ? 'flex-end' : 'flex-start'};margin:6px 0"><div style="max-width:84%;padding:9px 12px;border-radius:16px;${info ? 'background:transparent;color:var(--amb);font-size:12px' : me ? 'background:var(--acc);color:#04130b;border-bottom-right-radius:4px' : 'background:var(--bg3, #1c2430);border-bottom-left-radius:4px'}"><div class="small" style="line-height:1.45">${esc(t)}</div><div class="tiny" style="opacity:.6;margin-top:3px;text-align:right">${fmtDate(m[2])}</div></div></div>`; };
  const deal = [];
  if (T.cid && T.k !== 'sell') deal.push(`<div class="tiny">Ablöse: <b>${T.ph === 'club' ? (T.o.fee ? 'dein Angebot ' + vhPkgTxt(T.o) : 'noch kein Angebot') : vhPkgTxt(T.o)}</b></div>`);
  if (T.k === 'sell') deal.push(`<div class="tiny">Aktuelles Angebot: <b>${vhPkgTxt(T.cp || { fee: T.dem })}</b> · Marktwert ${money(marketValue(p))}</div>`);
  if (T.c && T.ph !== 'club') deal.push(`<div class="tiny">Vertrag: <b>${vhCtrTxt(T.c)}</b></div>`);
  const pat = ch === 'ag' ? T.apat : T.pat; const done = ['done', 'fail'].includes(T.ph);
  const chips = vhChips(T, ch);
  app.innerHTML = `<div class="top"><h1 class="sp" style="font-size:16px">💬 ${esc(p.fn + ' ' + p.ln)}</h1><span class="pill">${vhStatusTxt(T).split(" · ")[0]}</span></div>
  <div class="seg">${chans.map(c => `<button class="${c === ch ? 'on' : ''}" data-vc="${c}">${VH_CH[c]} ${c === 'sd' ? 'Verein' : c === 'ag' ? 'Berater' : 'Spieler'}${T.un[c] ? ` (${T.un[c]})` : ''}</button>`).join('')}</div>
  <div class="card" style="margin-top:8px"><div class="small"><b>${esc(vhChName(T, ch))}</b></div>${ch === 'sd' && T.cid ? `<div class="tiny muted">Typ: ${esc(vhSD(T.cid).T.n)}</div>` : ch === 'ag' ? `<div class="tiny muted">Typ: ${esc(vhAgent(p).T.n)}</div>` : ''}
    ${deal.join('')}${!done && ch !== 'pl' ? `<div class="tiny" style="margin-top:4px">Geduld: <span style="display:inline-block;width:90px;height:6px;border-radius:3px;background:var(--line);vertical-align:middle"><span style="display:block;height:6px;border-radius:3px;width:${clamp(pat, 0, 120) / 1.2}%;background:${pat > 50 ? 'var(--acc)' : pat > 25 ? 'var(--amb)' : '#e57373'}"></span></span></div>` : ''}
    <div class="tiny muted" style="margin-top:4px">Budget ${money(myClub().tb)} · Gehaltsrahmen frei ${money(room(myClub()))}</div></div>
  <div id="vhm" style="margin-top:6px">${msgs.length ? msgs.map(bub).join('') : '<div class="empty small">Noch keine Nachrichten.</div>'}</div>
  ${done ? '' : `<div class="card" style="margin-top:8px"><textarea id="vhi" rows="2" style="width:100%;box-sizing:border-box;background:transparent;color:inherit;border:1px solid var(--line);border-radius:12px;padding:10px;font:inherit;resize:vertical" placeholder="${ch === 'sd' ? 'z. B. 12 Mio, in 3 Raten, plus 2 Mio Bonus' : ch === 'ag' ? 'z. B. 2,4 Mio Gehalt bis 2030, 500k Handgeld' : 'z. B. Bei uns bist du Stammspieler'}"></textarea>
    <button class="btn acc" id="vhs" style="margin-top:6px">Senden</button>
    ${chips.length ? `<div class="chips" style="margin-top:8px">${chips.map(([l, t], i) => `<button class="chip" data-vt="${i}">${esc(l)}</button>`).join('')}</div>` : ''}</div>`}`;
  app.querySelectorAll('[data-vc]').forEach(b => b.onclick = () => { UI.vhCh = b.dataset.vc; render(); });
  const send = t => { vhMsg(T, ch, t); render(); setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 30); };
  if ($('#vhs')) $('#vhs').onclick = () => { const t = $('#vhi').value; if (t.trim()) send(t); };
  app.querySelectorAll('[data-vt]').forEach(b => b.onclick = () => { const t = chips[+b.dataset.vt][1]; const i = $('#vhi'); if (i && !i.value.trim() && /Annehmen|Abbrechen|Ablehnen/.test(chips[+b.dataset.vt][0])) send(t); else if (i) { i.value = t; i.focus(); } });
  setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 30);
}
