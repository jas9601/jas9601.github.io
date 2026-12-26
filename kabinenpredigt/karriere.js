// Kabinenpredigt – Karrieredaten: jede Saison und jeder Wechsel, solange jemand im Fußball arbeitet. Danach ist alles weg.
'use strict';
/* p.cs = ältere Saisons als Text: „26~BVB~34~2890~12~5~2210~31~4~0~3500“ = Saison, Verein, Spiele, Minuten, Tore, Vorlagen, Notensumme x10, Noten, Gelb, Rot, Marktwert, getrennt durch |
   s.cs = Trainer/Sportdirektor: „27~SC Freiburg~BL1~5~14~8~12“ = Saison, Verein, Liga, Platz, S, U, N · s.tr = Wechsel [Tag, von, zu, Ablöse, Art] · s.ps, s.ptr = Zahlen und Transfers aus der Zeit als Spieler */
const KA_HIST = 4; // so viele Saisons bleiben ausführlich, ältere werden zu Text
const kaText = h => [h.s - 2000, String(h.c || '–').replace(/[~|]/g, ' '), h.ap || 0, h.mn || 0, h.g || 0, h.as || 0, Math.round((h.rt || 0) * 10), h.rn || 0, h.y || 0, h.r || 0, h.mv || 0].join('~');
const kaLies = t => (t ? t.split('|') : []).map(x => { const q = x.split('~'); return { s: 2000 + +q[0], c: q[1], ap: +q[2], mn: +q[3], g: +q[4], as: +q[5], rt: +q[6] / 10, rn: +q[7], y: +q[8], r: +q[9], mv: +q[10] }; });
function kaSpeich(p, n) { while (p.hist && p.hist.length > (n == null ? KA_HIST : n)) { const t = kaText(p.hist.pop()); p.cs = p.cs ? p.cs + '|' + t : t; } }
const kaAlle = p => (p.hist || []).concat(kaLies(p.cs).reverse()); // neueste zuerst
function kaAls(p) { const L = kaAlle(p); if (p.st && (p.st.ap || p.st.mn)) L.unshift({ s: G.season, c: p.club && G.clubs[p.club] ? G.clubs[p.club].short : '–', ...p.st, mv: 0 }); return L.reverse().map(kaText).join('|'); } // ganze Laufbahn als Text
function kaMit(p) { return { cs: kaAls(p) || undefined, trh: p.trh && p.trh.length ? p.trh : undefined, zv: p.zv, um: p.um, ur: p.ur }; } // für die Reise in die ferne Welt
function kaHer(p, a) { for (const k of ['cs', 'trh', 'zv', 'um', 'ur']) if (a[k] != null) p[k] = a[k]; }
function kaErbe(p, s) { const t = kaAls(p); if (t) s.ps = t; if (p.trh && p.trh.length) s.ptr = p.trh.slice(0, 25).map(t => [t[1], t[3], t[5], t[6], t[7]]); }

// ---------- Trainer und Sportdirektoren ----------
function kaWechsel(o, von, zu, fee, art) { o.tr = o.tr || []; o.tr.unshift([G.day, von || '', zu || '', fee || 0, art || '']); if (o.tr.length > 30) o.tr.length = 30; }
function kaSaison(T) { // 1. Juni
  for (const lid in T) { const tb = {}; table(lid).forEach(t => tb[t.id] = t); T[lid].forEach((cid, i) => { const c = G.clubs[cid], t = tb[cid]; if (!c || !t) return; for (const o of [c.coach, c.sdir]) { if (!o || o.me) continue; const e = [G.season - 2000, c.name.replace(/[~|]/g, ' '), lid, i + 1, t.s, t.u, t.n].join('~'); o.cs = o.cs ? o.cs + '|' + e : e; } }); }
}
const kaAbl = s => roundMoney(Math.max(1e4, (s.wage || 5e4) * (0.8 + Math.max(0, (s.ct || G.season) - G.season) * 0.7) * (0.8 + rnd() * 0.5)));
// Vertrag gilt noch? Dann kostet der Wunschkandidat Geld. Sucht einen, der bei einem kleineren Verein gute Arbeit macht.
function kaZiel(c, key) {
  const my = myClub(); let b = null, bd = 6; const soll = c.str + 3; for (const id in G.clubs) { const d = G.clubs[id]; if (d === c || d === my || !d.league || d.par || d.nt || d.league === c.league && rnd() < 0.5) continue; const s = d[key]; if (!s || s.me || (d.str || 0) > (c.str || 0) - 2 || repOf(d) > repOf(c) - 3) continue; if (s.cw && G.day - s.cw < 300) continue; const gl = d.land === c.land ? 0 : 3.5; const x = Math.abs(s.rep - soll) + gl + rnd() * 3 + (key === 'coach' ? schZug(s, c) : 0); if (x < bd) { bd = x; b = d; } } return b;
}
function kaPool(P, soll, c, key) { let b = -1, bd = 1e9; P.forEach((s, i) => { if (s.out && G.day - s.out < 300) return; const d = Math.abs(s.rep - soll) + rnd() * 6 + (key === 'coach' ? schZug(s, c) : 0); if (d < bd) { bd = d; b = i; } }); return b < 0 ? null : P.splice(b, 1)[0]; }
function kaSetz(c, key, s, fee, von) {
  const old = c[key]; const P = key === 'coach' ? G.vb.cpool : G.vb.spool; if (old && !old.me && old !== s) { old.out = G.day; vtAdd(old, 'E', vtC(c)); kaWechsel(old, c.name, '', 0, von === 'geholt' ? 'geht' : 'entlassen'); old.cc = null; P.push(old); }
  s.ct = G.season + ri(2, 3); s.cw = G.day; s.wage = Math.max(s.wage || 0, staffWage(s.rep)); c[key] = s; s.cc = c.id; vtAdd(s, 'H', vtC(c)); if (key === 'coach') { c.cfd = G.day; c.tc = Object.assign(styleTactic(s.style), { std: (c.tc && c.tc.std) || {} }); }
}
function kaAbwerben(c, key) { // c holt sich den Trainer oder Sportdirektor eines kleineren Vereins
  const d = kaZiel(c, key); if (!d) return false; const s = d[key], fee = kaAbl(s); if ((c.money || 0) < fee * 1.5) return false; const alt = c[key]; c.money -= fee; book(c, 'staff', fee); d.money += fee; book(d, 'son', fee);
  d[key] = null; kaWechsel(s, d.name, c.name, fee, 'abgeworben'); kaSetz(c, key, s, fee); const P = key === 'coach' ? G.vb.cpool : G.vb.spool; const n = kaPool(P, d.str + 2, d, key) || poolCoach(d.str, key !== 'coach'); kaWechsel(n, '', d.name, 0, 'verpflichtet'); kaSetz(d, key, n);
  const my = myClub(), rel = c.tier === 1 && ['BL1', 'PL'].includes(c.league) || (my && (c.league === my.league || d.league === my.league)) || s.sch; if (rel) news('liga', `${c.name} holt ${s.fn} ${s.ln} als ${key === 'coach' ? 'Trainer' : 'Sportdirektor'} und zahlt ${money(fee)} Ablöse an ${d.name}.${alt && !alt.me ? ` ${alt.fn} ${alt.ln} muss gehen.` : ''} Dort übernimmt ${n.fn} ${n.ln}.`); return true;
}
function kaSommer() { // Juni: Bewegung auf den Chefsesseln
  if (!G.vb) return; const my = myClub(); for (const id in G.clubs) { const c = G.clubs[id]; if (c === my || !c.league || c.par || c.nt) continue; const co = c.coach, sd = c.sdir;
    if (co && !co.me && co.rep < c.str - 7 && rnd() < 0.14) kaAbwerben(c, 'coach'); const z = c.gz && c.gz[c.gz.length - 1]; const tp = targetPlace(c); if (sd && !sd.me && rnd() < (z && z[2] - tp >= 5 ? 0.16 : 0.025)) { if (rnd() < 0.5 && kaAbwerben(c, 'sdir')) continue; const n = kaPool(G.vb.spool, c.str + 2, c, 'sdir'); if (n) { const o = sd; kaWechsel(n, '', c.name, 0, 'verpflichtet'); kaSetz(c, 'sdir', n); if (my && c.league === my.league) news('liga', `Neuer Sportdirektor bei ${c.name}: ${n.fn} ${n.ln} folgt auf ${o.fn} ${o.ln}.`); } } }
}
// ---------- Anzeige ----------
function kaSpielTab(L, titel) {
  const nt = v => mdNote(v).toLocaleString('de-DE', { minimumFractionDigits: 1 }); const S = L.reduce((t, h) => { for (const k of ['ap', 'mn', 'g', 'as', 'rt', 'rn', 'y', 'r']) t[k] += h[k] || 0; return t; }, { ap: 0, mn: 0, g: 0, as: 0, rt: 0, rn: 0, y: 0, r: 0 });
  return `<h2>${titel}</h2><div class="card" style="padding:6px 8px;overflow-x:auto"><table style="font-size:12px"><tr><th class="l">Saison</th><th class="l">Verein</th><th>Sp</th><th>T</th><th>V</th><th>Note</th></tr>${L.map(h => `<tr><td class="l">${String(h.s).slice(2)}/${String(h.s + 1).slice(2)}</td><td class="l">${esc(h.c)}</td><td>${h.ap}</td><td>${h.g}</td><td>${h.as}</td><td>${h.rn ? nt(h.rt / h.rn) : '–'}</td></tr>`).join('')}<tr style="font-weight:700"><td class="l" colspan="2">Gesamt</td><td>${S.ap}</td><td>${S.g}</td><td>${S.as}</td><td>${S.rn ? nt(S.rt / S.rn) : '–'}</td></tr></table></div>`;
}
const kaDat = d => { const [y, m, t] = ymd(d); return `${String(t).padStart(2, '0')}.${String(m).padStart(2, '0')}.${y}`; };
function kaStaffHtml(s, k) {
  if (s.me) return ''; const C = (s.cs ? s.cs.split('|') : []).map(x => x.split('~')).reverse(), g = [0, 0, 0]; C.forEach(x => { g[0] += +x[4]; g[1] += +x[5]; g[2] += +x[6]; }); const n = g[0] + g[1] + g[2]; const coach = k !== 'sd'; const ti = vtList(s).filter(e => e.k === 'M' || e.k === 'P').length;
  const zl = (d, a, b, f, t) => `<div class="it" style="padding:8px 2px"><span class="tiny" style="width:66px">${kaDat(d)}</span><span class="sp small">${a ? linkify(a) : 'ohne Verein'} → <b>${b ? linkify(b) : 'ohne Verein'}</b></span><b class="small" style="text-align:right">${f ? money(f) : `<span class="tiny">${esc(t || 'ablösefrei')}</span>`}</b></div>`;
  let h = ''; if (C.length) h += `<h2>${coach ? 'Als Trainer' : 'Als Sportdirektor'}</h2>${n && coach ? `<div class="card"><div class="grid2" style="gap:10px 8px">${chF('Ligaspiele', n)}${chF('Siege', Math.round(g[0] / n * 100) + ' %')}${chF('Bilanz', `${g[0]} S, ${g[1]} U, ${g[2]} N`)}${chF('Titel', ti || 'noch keiner')}</div></div>` : ''}<div class="card" style="padding:6px 8px"><table style="font-size:12px"><tr><th class="l">Saison</th><th class="l">Verein</th><th class="l">Liga</th><th>Platz</th>${coach ? '<th>S-U-N</th>' : ''}</tr>${C.map(x => `<tr><td class="l">${x[0]}/${String(+x[0] + 1).padStart(2, '0')}</td><td class="l">${linkify(x[1])}</td><td class="l">${esc(waLiga(x[2]).short.slice(0, 13))}</td><td><b>${x[3]}</b></td>${coach ? `<td>${x[4]}-${x[5]}-${x[6]}</td>` : ''}</tr>`).join('')}</table></div>`;
  if (s.tr && s.tr.length) h += `<h2>Stationen und Ablösen</h2><div class="card list">${s.tr.map(t => zl(...t)).join('')}</div>`;
  if (s.ps) h += kaSpielTab(kaLies(s.ps).reverse(), 'Als Spieler'); if (s.ptr) h += `<h2>Transfers als Spieler</h2><div class="card list">${s.ptr.map(t => zl(...t)).join('')}</div>`;
  if (s.sch) { const B = s.sch.b; h = `<div class="card small" style="margin-top:8px">🎓 Spielte ${s.sch.n === 1 ? 'eine Saison' : s.sch.n + ' Saisons'} unter dir und ${schR(s.sch.r)[0]}.${s.sch.st ? ' Seine Spielidee hat er von dir.' : ''}${B[0] + B[1] + B[2] ? ` Deine Bilanz gegen ihn: ${B[0]} S, ${B[1]} U, ${B[2]} N.` : ''}</div>` + h; }
  return h || '<div class="tiny" style="margin:10px 4px">Saisonzahlen erscheinen nach dem nächsten 1. Juni.</div>';
}
