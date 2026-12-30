/* Schnittstelle fuer die PC-Fassung: alles geht als Text (JSON) hinein und hinaus */
(function () { // QuickJS kennt keine Laendereinstellungen: deutsche Zahlen selbst schreiben
  if ((1234.5).toLocaleString('de-DE') !== '1.234,5') Number.prototype.toLocaleString = function (l, o) { o = o || {}; var mn = o.minimumFractionDigits || 0, mx = o.maximumFractionDigits != null ? Math.max(mn, o.maximumFractionDigits) : Math.max(mn, 3), s = Math.abs(+this).toFixed(mx).split('.'), d = s[1] || ''; while (d.length > mn && d.slice(-1) === '0') d = d.slice(0, -1); return (this < 0 ? '-' : '') + s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : ''); };
})();
globalThis.KERN = {
  v: 2,
  neu: function (o) { o = JSON.parse(o); ENGINE.newWorld({ slot: 'pc', name: o.name || 'Trainer', role: o.rolle || 'both', club: o.verein, seed: o.seed }); if (o.verein) { for (var id in G.clubs) if (G.clubs[id].name === o.verein) G.jobs[0].club = G.clubs[id].id; } if (o.rolle) G.jobs[0].role = o.rolle; return myClub() ? myClub().name : ''; },
  laden: function (t) { var g = JSON.parse(t); if (g && g.app === 'kabinenpredigt') g = g.g || g.data || g; ENGINE.setWorld(g); return myClub() ? myClub().name : ''; },
  sichern: function () { G.rs = RS; return JSON.stringify(G); },
  tag: function () { var d = G.day, r = ENGINE.advanceDay(), m = r.mine, o = { tag: G.day, spiele: (r.matches || []).length, spiel: null }; if (m) o.spiel = { h: G.clubs[m.h].name, a: G.clubs[m.a].name, hg: m.hg, ag: m.ag, wir: m.h === (myClub() || {}).id ? 0 : 1, tore: (m.ev || m.goals || []).filter(function (e) { return e.t === 'goal' || m.goals; }).map(function (e) { var p = G.players[e.p]; return [Math.ceil((e.m || (e.c || 0) / 60) || 0), p ? p.ln : '', e.s || e.side || 0]; }) }; return JSON.stringify(o); },
  form: function (cid) { var c = G.clubs[cid], L = c && G.leagues[c.league], F = []; if (L) L.rounds.forEach(function (r) { r.m.forEach(function (m) { if ((m[0] === cid || m[1] === cid) && m[2] != null) { var a = m[0] === cid ? m[2] - m[3] : m[3] - m[2]; F.push([mDay(r, m), a > 0 ? 'S' : a < 0 ? 'N' : 'U']); } }); }); return F.sort(function (a, b) { return a[0] - b[0]; }).slice(-5).map(function (x) { return x[1]; }); },
  start: function () { // alles, was der Startbildschirm zeigt
    var c = myClub(); if (!c) return JSON.stringify({ datum: ENGINE.fmtDate(G.day, true), verein: '' });
    var nm = ENGINE.nextMatchOf(c.id, G.day), tb = c.league ? ENGINE.table(c.league) : [], pl = tb.findIndex(function (t) { return t.id === c.id; }), N = null, ab = Math.max(0, Math.min(tb.length - 5, pl - 2));
    if (nm) { var hm = nm.m[0] === c.id, g = G.clubs[hm ? nm.m[1] : nm.m[0]]; N = { heim: hm, gegner: g.name, farben: [g.c1, g.c2], tage: nm.d - G.day, zeit: timeTxt(nm.t), datum: ENGINE.fmtDate(nm.d), liga: lgName(nm.lid), form: KERN.form(g.id) }; }
    var A = []; try { A = tasksList().slice(0, 6).map(function (t) { return [t.t, t.sub || '', t.urg]; }); } catch (e) { console.error(e); }
    var W = []; for (var i = 0; i < 7; i++) { var d = G.day + i, sp = null; if (nm && nm.d === d) sp = nm.m[0] === c.id ? 'Heimspiel' : 'Auswärts'; W.push([ENGINE.fmtDate(d).slice(0, 6), sp || ((G.plan && G.plan[wday(d)]) || 'Frei').replace(/^Spiel$/, 'Abschluss'), sp ? 1 : 0]); }
    return JSON.stringify({ datum: ENGINE.fmtDate(G.day, true), verein: c.name, kurz: c.short, farben: [c.c1, c.c2], liga: lgName(c.league), platz: pl + 1, budget: money(c.tb), konto: money(c.money), ziel: expectation(c), vorstand: G.um ? Math.round(G.um.boardC) : null, naechstes: N, form: KERN.form(c.id), aufgaben: A, woche: W,
      tabelle: tb.slice(ab, ab + 5).map(function (x, i) { return [ab + i + 1, G.clubs[x.id].name, x.tf + ':' + x.tg, x.pk, x.id === c.id ? 1 : 0]; }), nachrichten: (G.news || []).filter(function (n) { return n.txt; }).slice(0, 5).map(function (n) { return [n.txt.replace(/^[^\wÄÖÜäöü„]+/, ''), ENGINE.fmtDate(n.d)]; }) });
  },
  kader: function () { var c = myClub(); if (!c) return '[]'; if (typeof ensureNumbers === 'function') ensureNumbers(c); return JSON.stringify(c.players.map(function (i) { return G.players[i]; }).filter(Boolean).sort(function (a, b) { return POS.indexOf(a.pos) - POS.indexOf(b.pos) || ovr(b) - ovr(a); }).map(function (p) { var s = sterneVon(p); return { id: p.id, nr: p.no || 0, name: p.fn + ' ' + p.ln, pos: p.pos, alter: age(p, G.season), koennen: sternN(s[0]), pot: sternN(Math.max(s[0], (s[2] + s[3]) / 2)), fit: Math.round(p.fit), form: Math.round(p.form), mw: money(marketValue(p)), bis: p.ctr + 1, aus: p.injD > 0 ? 'verletzt, ' + p.injD + ' Tage' : p.sus > 0 ? 'gesperrt' : '' }; })); },
  tabelle: function () { var c = myClub(); if (!c || !c.league) return '[]'; return JSON.stringify({ liga: lgName(c.league), z: ENGINE.table(c.league).map(function (x, i) { return [i + 1, G.clubs[x.id].name, x.sp, x.s, x.u, x.n, x.tf + ':' + x.tg, x.pk, x.id === c.id ? 1 : 0]; }) }); },
  plan: function () { var R = plRechne(myClub()); return JSON.stringify({ pz: R.pz, bedarf: R.bedarf, weg: R.weg, verl: R.verl, str: R.str }); },
  vereine: function () { return JSON.stringify(LEAGUES.filter(function (l) { return G.leagues[l.id] && /^(BL1|BL2|L3)$/.test(l.id); }).map(function (l) { return [l.n || l.name, G.leagues[l.id].teams.map(function (t) { return G.clubs[t].name; })]; })); }
};
/* ---------- Live-Spiel fuer die PC-Fassung: das eigene Spiel laeuft Schritt fuer Schritt, heraus kommen Szenen (5 Bilder je Sekunde) samt Einzelaktionen ---------- */
(function () {
  var M = null, B = [], letzte = -1, ENDE = false, gemeldet = 0;
  function platz() { // feste Plaetze je Mannschaft, Torwart zuerst; wer eingewechselt wird, erbt den Platz
    M.pl11 = M.pl11 || [[], []]; M.T.forEach(function (T, s) { var L = M.pl11[s], an = T.pl.filter(function (m) { return m.on; }); if (!L.length) { an.sort(function (a, b) { return (b.pos === 'TW') - (a.pos === 'TW'); }); an.slice(0, 11).forEach(function (m) { L.push(m.id); }); return; } for (var i = 0; i < 11; i++) { if (!an.some(function (m) { return m.id === L[i]; })) { var n = an.find(function (m) { return L.indexOf(m.id) < 0; }); if (n) L[i] = n.id; } } }); return M.pl11[0].concat(M.pl11[1]);
  }
  function bild(f, L) { var ix = {}, k = 0; M.T.forEach(function (T) { T.pl.forEach(function (m) { ix[m.id] = k++; }); }); f.P = L.map(function (id) { var i = ix[id]; return i == null || isNaN(f.p[2 * i]) ? null : [f.p[2 * i], f.p[2 * i + 1]]; }); f.L = L; f.st = f.s ? 'shot' : f.car ? 'car' : f.call != null || f.de || f.rb ? 'dead' : f.t ? 'air' : 'loose'; return f; }
  function hole() { while (M.sf && M.sf.length) { var f = M.sf.shift(); B.push(f); } }
  var dist = function (a, b) { return a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 99; };
  function aktionen(T, L) { // aus dem Strom ablesen, wer wann was tut (Port von unreal/live/probe.py)
    var A = [], ix = {}, k, r = function (x) { return Math.round(x * 100) / 100; }; L.forEach(function (id, i) { ix[id] = i; });
    for (k = 1; k < T.length; k++) { var p = T[k - 1], q = T[k], t = (k - 1) * .2 + .1, z = T[Math.min(k + 3, T.length - 1)], ri = Math.atan2(z.b[1] - p.b[1], z.b[0] - p.b[0]), n;
      if (p.st === 'car' && (q.st === 'air' || q.st === 'shot') && ix[p.car] != null) A.push([t, ix[p.car], q.st === 'shot' ? 'schuss' : q.ku === 'cross' ? 'flanke' : 'pass', ri, [dist(p.b, z.b) / .7]]);
      else if (p.st === 'air' && q.st === 'car' && ix[q.car] != null) A.push([t, ix[q.car], p.b[2] > .95 ? 'brust' : 'annahme', 0, [p.b[2]]]);
      else if (p.st === 'dead' && q.st === 'air') { n = nah(p.P, p.b); if (dist(p.P[n], p.b) < 2.5) A.push([t, n, dist(p.b, z.b) > 7 ? 'flanke' : 'pass', ri, [0]]); }
      else if ((p.st === 'air' || p.st === 'dead' || p.st === 'loose') && q.st === 'shot') { n = ix[q.s[7]] != null ? ix[q.s[7]] : nah(q.P, p.b); A.push([t, n, q.s[8] || p.b[2] > 1.4 ? 'kopf' : 'schuss', ri, [p.b[2]]]); }
      if (q.kf) { if (ix[q.kf[0]] != null) A.push([t, ix[q.kf[0]], 'kopf', 0, [q.b[2]]]); if (q.kf[1] && ix[q.kf[1]] != null) A.push([t, ix[q.kf[1]], 'kopf', 0, [q.b[2]]]); }
      if (q.tk && ix[q.tk[0]] != null) A.push([t, ix[q.tk[0]], 'tackle', 0, [0]]);
      if (q.st === 'shot' && p.st !== 'shot' && q.s) { var s = q.s, g, kopf = s[8];
        (s[12] || []).forEach(function (x) { n = ix[x[0]]; if (n == null) return; g = q.P[n]; var e = g ? dist(g, s) : 2; A.push([t + Math.min(.18, e / 24), n, kopf ? 'kopf' : x[1] === 'gr' ? 'bgr' : 'bst', g ? Math.atan2(s[1] - g[1], s[0] - g[0]) : 0, [0]]); });
        n = s[3] < 52 ? 0 : 11; g = q.P[n]; if (g) { var ly = q.b[1] > 52 ? 105 : 0, f = Math.min(1, Math.max(.12, (g[1] - p.b[1]) / ((ly - p.b[1]) || 1e-6))), lx = p.b[0] + (s[2] - p.b[0]) * f; A.push([t + s[6] * f, n, 'parade', lx - g[0], [((s[10] || 0) * f), dist(g, p.b), t, s[11] === 'goal' ? 1 : 0]]); } } }
    A.sort(function (a, b) { return a[0] - b[0]; }); var B2 = []; A.forEach(function (a) { if (!B2.some(function (b) { return b[1] === a[1] && b[2] === a[2] && Math.abs(b[0] - a[0]) < .25; })) B2.push(a); }); return B2.map(function (a) { return [r(a[0]), a[1], a[2], r(a[3]), a[4].map(r)]; });
  }
  function nah(P, b) { var j = 0, e = 1e9; P.forEach(function (x, i) { var d = dist(x, b); if (d < e) { e = d; j = i; } }); return j; }
  KERN.spielStart = function () { // das heutige eigene Spiel
    var c = myClub(), x = c && matchesOn(G.day).find(function (q) { return q.m[2] == null && (q.m[0] === c.id || q.m[1] === c.id); }); if (!x) return '';
    ensureTactic(G.clubs[x.m[0]]); ensureTactic(G.clubs[x.m[1]]); M = createMatch(x.m[0], x.m[1], { live: true, lid: x.lid, ri: x.ri, neutral: !!x.m[7] }); M.fx = x; M.live = true; M.sf = []; B = []; ENDE = false; letzte = -1; gemeldet = 0; var H = G.clubs[M.h], A = G.clubs[M.a];
    return JSON.stringify({ heim: H.name, gast: A.name, hk: H.short, gk: A.short, hf: [H.c1, H.c2], gf: [A.c1, A.c2], wir: M.h === c.id ? 0 : 1 });
  };
  function weiter() { if (M.phase === 'ht') { try { if (typeof needTalk === 'function' && needTalk(M)) halftimeTalk(M, M.T[0].user ? 0 : 1, 'ruhig'); } catch (e) { } if (M.phase === 'ht') secondHalf(M); } if (M.phase === 'ft') { ENDE = true; return false; } stepTo(M, M.half, M.clock + 1); hole(); return true; }
  KERN.szene = function () { // naechste Torszene: 14 s vorher bis 7 s danach, bei einem Tor 27 s
    if (!M) return ''; var L = platz().slice(), i = -1, bis = 1e9, tor = -1, sch = -1; B.forEach(function (f) { if (!f.P) bild(f, L); });
    var schau = function (f, j) { if (!f.P) { f.ku = M.S.b && M.S.b.kind || ''; bild(f, L); } if (f.st === 'shot' && !(j && B[j - 1].st === 'shot') && j > letzte) { if (i < 0) i = j; bis = Math.max(bis === 1e9 ? 0 : bis, j + (f.s[11] === 'goal' ? 135 : 35)); if (f.s[11] === 'goal' && tor < 0) { tor = -2; sch = f.s[7]; } } if (tor === -2 && f.st === 'dead' && B[j - 1] && B[j - 1].st === 'shot') tor = j; };
    for (var j = 0; ; j++) { while (j >= B.length) if (!weiter()) break; if (j >= B.length) break; schau(B[j], j); if (j >= bis) break; if (i < 0 && B.length > 400) { B.splice(0, 200); j -= 200; letzte = Math.max(-1, letzte - 200); } if (j > 0 && B[j].h !== B[j - 1].h) { if (i >= 0) { j--; break; } B.splice(0, j); j = 0; letzte = -1; } var L2 = platz(); if (i < 0 && L2.join() !== L.join()) { L = L2.slice(); } }
    var st = { stand: M.sc.slice(), minute: Math.ceil(M.clock / 60), ende: ENDE ? 1 : 0, ereignisse: M.ev.slice(gemeldet).filter(function (e) { return /goal|yellow|red|sub|ht|ft/.test(e.t); }).map(function (e) { return [Math.ceil((e.c || 0) / 60), e.t, e.s != null ? e.s : e.side, e.p && G.players[e.p] ? G.players[e.p].ln : '']; }) }; gemeldet = M.ev.length; if (i < 0) return JSON.stringify(st);
    var von = Math.max(0, i - 70); while (von < i && B[von].h !== B[i].h) von++; j = Math.min(j, B.length - 1); var T = B.slice(von, j + 1), r2 = function (x) { return Math.round(x * 100) / 100; }, ix = L.indexOf(sch); var A = aktionen(T, L); B.splice(0, Math.max(0, j - 74)); letzte = B.length - 1;
    st.von = Math.ceil(T[0].c / 60); st.heim = 11; st.tor = tor >= 0 ? tor - von : -1; st.sch = ix; st.nr = L.map(function (id) { var p = G.players[id]; return p ? [p.no || 0, p.ln] : [0, '']; }); st.akt = A;
    st.b = T.map(function (f) { var z = [r2(f.b[0]), r2(f.b[1]), r2(f.b[2] || 0), f.r ? r2(f.r[0]) : 34, f.r ? r2(f.r[1]) : 52, f.st === 'car' ? L.indexOf(f.car) : -1]; f.P.forEach(function (x) { z.push(x ? r2(x[0]) : null, x ? r2(x[1]) : null); }); return z; }); return JSON.stringify(st);
  };
  KERN.spielEnde = function () { // Rest zu Ende rechnen und werten, danach geht der Tag ganz normal weiter
    if (!M) return ''; while (weiter()) { B.length = 0; } var res = finishMatch(M), x = M.fx, out = { matches: [] }; if (x.m[2] == null) recordResult(x.lid, x.ri, x.m, res, out); var e = [G.clubs[M.h].name, res.hg, res.ag, G.clubs[M.a].name]; M = null; B = []; return JSON.stringify(e);
  };
})();
