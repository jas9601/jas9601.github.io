// Kabinenpredigt – Vorsaison-Gedächtnis: je Verein eine kleine Zusammenfassung der letzten Saison (feste Größe)
'use strict';

function vsSave() {
  const s = G.season;
  for (const lid in G.leagues) {
    const L = G.leagues[lid]; if (!L || !L.rounds || (G.cups && G.cups[lid])) continue;
    let tb; try { tb = table(lid); } catch (e) { continue; }
    const D = {};
    for (const R of L.rounds) for (const m of R.m) { if (m[2] == null) continue;
      (D[m[0]] = D[m[0]] || {})[m[1]] = ((D[m[0]] || {})[m[1]] || '') + `h${m[2]}:${m[3]} `;
      (D[m[1]] = D[m[1]] || {})[m[0]] = ((D[m[1]] || {})[m[0]] || '') + `a${m[3]}:${m[2]} `; }
    tb.forEach((r, i) => { const c = G.clubs[r.id]; if (!c) return; const d = D[r.id] || {}; for (const k in d) d[k] = d[k].trim();
      c.vs = { s, l: lid, p: i + 1, n: tb.length, pk: r.pk, tf: r.tf, tg: r.tg, d }; });
  }
}
// Vorsaison-Daten nur gültig, wenn sie wirklich aus der letzten Saison stammen
function vsOf(cid) { const c = G.clubs[cid]; return c && c.vs && c.vs.s === G.season - 1 ? c.vs : null; }
const vsTier = lid => { const L = LEAGUES.find(x => x.id === lid); return L ? L.tier || 1 : 1; };
const vsLand = lid => { const L = LEAGUES.find(x => x.id === lid); return L ? L.land : ''; };
// Neu in der Liga? 'auf' / 'ab' / null
function vsMove(cid, lid) { const v = vsOf(cid); if (!v || v.l === lid || vsLand(v.l) !== vsLand(lid)) return null; return vsTier(v.l) > vsTier(lid) ? 'auf' : 'ab'; }
const vsOrd = n => ['', 'Erster', 'Zweiter', 'Dritter', 'Vierter', 'Fünfter', 'Sechster', 'Siebter', 'Achter', 'Neunter', 'Zehnter', 'Elfter', 'Zwölfter', 'Dreizehnter', 'Vierzehnter', 'Fünfzehnter', 'Sechzehnter', 'Siebzehnter', 'Achtzehnter', 'Neunzehnter', 'Zwanzigster'][n] || n + '.';
// Kurzer Steckbrief der Vorsaison: "Im Vorjahr Achter", "Aufsteiger", "Meister"
function vsTag(cid, lid) {
  const v = vsOf(cid); if (!v) return null; const mv = vsMove(cid, lid);
  if (mv === 'auf') return v.p === 1 ? 'Aufsteiger und Meister der ' + lgName(v.l) : 'Aufsteiger';
  if (mv === 'ab') return 'Absteiger';
  if (v.l !== lid) return null;
  return v.p === 1 ? 'Titelverteidiger' : `im Vorjahr ${vsOrd(v.p)}`;
}
// Duelle der Vorsaison aus Sicht von a: [[eigene, gegner, heim]]
function vsDuels(a, b) { const v = vsOf(a); if (!v || !v.d || !v.d[b]) return null; return v.d[b].split(' ').map(x => { const m = x.match(/^([ha])(\d+):(\d+)$/); return m ? [+m[2], +m[3], m[1] === 'h' ? 1 : 0] : null; }).filter(Boolean); }
function vsDuelTxt(h, a) {
  const D = vsDuels(h, a); if (!D || !D.length) return null; const H = SHORTN(h), A = SHORTN(a);
  const w = D.filter(x => x[0] > x[1]).length, l = D.filter(x => x[0] < x[1]).length, d = D.length - w - l;
  const inC = cid => { const c = cityOf(cid); return /^(am|an|auf|im|in) /.test(c) ? c : 'in ' + c; };
  const res = D.map(x => x[2] ? `${x[0]}:${x[1]} ${inC(h)}` : `${x[1]}:${x[0]} ${inC(a)}`).join(', ');
  if (D.length === 1) return w ? `Das letzte Ligaduell in der Vorsaison gewann ${H} ${res}.` : l ? `Das letzte Ligaduell in der Vorsaison gewann ${A} mit ${res}.` : `In der Vorsaison trennten sich beide Teams ${res}.`;
  if (w === D.length) return `In der Vorsaison gewann ${H} beide Duelle (${res}).`;
  if (l === D.length) return `In der Vorsaison gewann ${A} beide Duelle (${res}).`;
  if (d === D.length) return `In der Vorsaison endeten beide Duelle unentschieden (${res}).`;
  return w && l ? `Die beiden Duelle der Vorsaison gingen je einmal an jede Seite (${res}).` : `In der Vorsaison gab es einen Sieg für ${w ? H : A} und ein Remis (${res}).`;
}
// Saisonauftakt-Satz für Berichte
function vsOpener(cid, lid, won, lost) {
  const t = vsTag(cid, lid); const N = SHORTN(cid); const v = vsOf(cid);
  const r = won ? 'Auftaktsieg' : lost ? 'Fehlstart' : 'Punkt zum Auftakt';
  if (!t) return `${r} für ${N}.`;
  if (t === 'Aufsteiger' || t.startsWith('Aufsteiger')) return won ? `Gelungene Rückkehr: ${t} ${N} startet mit einem Sieg.` : lost ? `Für ${t} ${N} beginnt das Abenteuer mit einer Niederlage.` : `${t} ${N} holt zum Auftakt einen Punkt.`;
  if (t === 'Absteiger') return won ? `Absteiger ${N} meldet sich mit einem Sieg zurück.` : lost ? `Absteiger ${N} erwischt einen Fehlstart.` : `Absteiger ${N} startet mit einem Remis.`;
  if (t === 'Titelverteidiger') return won ? `Der Titelverteidiger ist mit einem Sieg gestartet.` : lost ? `Fehlstart für den Titelverteidiger.` : `Der Titelverteidiger startet mit einem Remis.`;
  return `${r} für ${N}, ${t.replace('im Vorjahr ', 'in der Vorsaison noch ')}${v && v.p ? '' : ''}.`;
}
// Neuzugänge in einer Startelf (Spieler, die in der Vorsaison noch woanders spielten)
function vsNewIn(cid, xi) { const c = G.clubs[cid]; if (!c) return []; return (xi || []).filter(id => { const p = G.players[id]; const h = p && p.hist && p.hist[0]; return p && h && h.s === G.season - 1 && h.c !== c.short && h.c !== '–'; }); }
