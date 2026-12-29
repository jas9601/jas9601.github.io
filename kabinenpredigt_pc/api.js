/* Schnittstelle fuer die PC-Fassung: alles geht als Text (JSON) hinein und hinaus */
globalThis.KERN = {
  v: 1,
  neu: function (o) { o = JSON.parse(o); ENGINE.newWorld({ slot: 'pc', name: o.name || 'Trainer', role: o.rolle || 'both', club: o.verein, seed: o.seed }); if (o.verein) { for (var id in G.clubs) if (G.clubs[id].name === o.verein) G.jobs[0].club = G.clubs[id].id; } if (o.rolle) G.jobs[0].role = o.rolle; return myClub() ? myClub().name : ''; },
  laden: function (t) { var g = JSON.parse(t); if (g && g.app === 'kabinenpredigt') g = g.g || g.data || g; ENGINE.setWorld(g); return G.day; },
  sichern: function () { G.rs = RS; return JSON.stringify(G); },
  tag: function () { var r = ENGINE.advanceDay(); return JSON.stringify({ tag: G.day, spiele: (r.matches || []).length, eigenes: !!r.mine }); },
  start: function () { // alles, was der Startbildschirm zeigt
    var c = myClub(), nm = c && ENGINE.nextMatchOf(c.id), L = c && G.leagues[c.league], t = L ? ENGINE.table(c.league).slice(0, 5).map(function (x) { return [G.clubs[x.id].name, x.tf + ':' + x.tg, x.pk]; }) : [];
    return JSON.stringify({ datum: ENGINE.fmtDate(G.day), verein: c && c.name, farben: c && [c.c1, c.c2], naechstes: nm || null, tabelle: t, nachrichten: (G.news || []).slice(0, 4).map(function (n) { return n.txt; }), budget: c && c.tb });
  },
  plan: function () { var R = plRechne(myClub()); return JSON.stringify({ pz: R.pz, bedarf: R.bedarf, weg: R.weg, verl: R.verl, str: R.str }); }
};
