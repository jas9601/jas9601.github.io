// Kabinenpredigt – Spielerblatt: Entwicklung in der Saison (Pfeile), Scoutbericht mit Stärken und Schwächen, Karriere vor Spielbeginn
'use strict';
// ---------- Entwicklung: Attributwerte zu Saisonbeginn (nur eigene Spieler, ein Zeichen je Attribut) ----------
const abCode = p => p.a.map(v => String.fromCharCode(33 + Math.round(clamp(v, 0, 99)))).join('');
function abTag(neu) { // täglich: neue Gesichter aufnehmen; zu Saisonbeginn alles frisch
  const my = myClub(); if (!my) return; const A = G.ab0 = neu || !G.ab0 || G.ab0.s !== G.season ? { s: G.season, d: G.day, p: {} } : G.ab0; const da = new Set();
  const nimm = id => { const p = G.players[id]; if (!p || !p.a) return; da.add(String(id)); if (!A.p[id]) A.p[id] = abCode(p); };
  for (const id in G.clubs) { const c = G.clubs[id]; if (c !== my && c.par !== my.id) continue; c.players.forEach(nimm); for (const k of ['u19', 'u17', 'lout']) (c[k] || []).forEach(nimm); }
  if (neu || G.day % 7 === 0) for (const k in A.p) if (!da.has(k)) delete A.p[k];
}
function abDiff(p, i) { const s = G.ab0 && G.ab0.p[p.id]; return s && i < s.length ? Math.round(p.a[i]) - (s.charCodeAt(i) - 33) : 0; }
function abPfeil(d) { if (!d) return ''; const c = d > 0 ? 'var(--acc)' : 'var(--red)'; return `<span class="abp" style="color:${c}">${d > 1 ? '↑' : d > 0 ? '↗' : d < -1 ? '↓' : '↘'}${d > 0 ? '+' : '−'}${Math.abs(d)}</span>`; }

// ---------- Scoutbericht ----------
const SB_T = { // [Stärke, Schwäche]
  ant: ['Explosiver Antritt, auf den ersten Metern kaum zu halten', 'Kommt auf den ersten Metern schwer in Gang'], spd: ['Sehr schnell, reißt Lücken und läuft Gegner ab', 'Zu langsam, gegen schnelle Gegner anfällig'], aus: ['Läuft auch in der 90. Minute noch, als hätte er gerade erst angefangen', 'Baut nach einer Stunde sichtbar ab'], kra: ['Körperlich stark, lässt sich nicht vom Ball drücken', 'Lässt sich in Zweikämpfen zu leicht wegschieben'], spr: ['Enorme Sprungkraft', 'Kommt in der Luft kaum vom Boden weg'],
  bal: ['Sauberer erster Kontakt, der Ball klebt am Fuß', 'Der erste Kontakt springt ihm zu oft weg'], dri: ['Starker Dribbler, geht auch an zwei Gegnern vorbei', 'Im Eins-gegen-eins harmlos'], kpa: ['Sicheres Kurzpassspiel, kaum Fehlpässe', 'Leistet sich einfache Fehlpässe'], lpa: ['Schlägt präzise lange Bälle und Verlagerungen', 'Lange Bälle landen oft beim Gegner'], fla: ['Bringt gefährliche Flanken in den Strafraum', 'Seine Flanken finden selten einen Abnehmer'], abs: ['Eiskalt vor dem Tor', 'Lässt zu viele gute Chancen liegen'], dis: ['Gefährlich aus der Distanz', 'Weitschüsse sind eher etwas für den Fotografen hinter dem Tor'], kop: ['Kopfballstark, bei Ecken und Flanken eine Waffe', 'Schwaches Kopfballspiel'],
  zwk: ['Gewinnt die meisten seiner Zweikämpfe', 'Verliert zu viele Zweikämpfe'], ste: ['Steht fast immer richtig', 'Verliert defensiv die Zuordnung'], aty: ['Liest das Spiel und fängt viele Bälle ab', 'Reagiert oft einen Schritt zu spät'],
  ueb: ['Sieht Mitspieler, die sonst keiner sieht', 'Übersieht freie Mitspieler'], ent: ['Trifft fast immer die richtige Entscheidung', 'Entscheidet sich im Spiel oft falsch'], ner: ['Nervenstark: bleibt auch in großen Spielen und unter Druck ruhig', 'Zeigt in großen Spielen und unter Druck Nerven'], tak: ['Setzt taktische Vorgaben sofort um', 'Braucht lange, bis eine neue Taktik sitzt'],
  ref: ['Überragende Reflexe auf der Linie', 'Auf der Linie zu langsam'], sbh: ['Beherrscht seinen Strafraum und pflückt hohe Bälle herunter', 'Unsicher bei hohen Bällen'], her: ['Gutes Gespür beim Herauslaufen, starker mitspielender Torwart', 'Zögert beim Herauslaufen'], spa: ['Baut das Spiel mit dem Fuß sauber auf', 'Im Spielaufbau mit dem Fuß unsicher'],
};
const SB_NEB = { ST: ['zwk', 'ste', 'aty', 'fla', 'lpa'], LA: ['kop', 'spr', 'ste'], RA: ['kop', 'spr', 'ste'], ZOM: ['kop', 'spr', 'ste'], IV: ['abs', 'dis', 'fla', 'dri'], LV: ['abs', 'dis', 'kop'], RV: ['abs', 'dis', 'kop'], ZDM: ['abs', 'fla'], ZM: ['fla', 'kop'] }; // für diese Rolle zu unwichtig, um als Schwäche zu gelten
const sbKenn = p => isMineOrg(p) || G.settings.editor ? 100 : knOf(p);
// Leistungsstufen: Weltklasse, internationale Klasse, dann im Vergleich zur Liga Star, herausragend, gut, ordentlich, durchschnittlich, solide Ergänzung
const sbNiv = id => G.base && G.base[id] != null ? G.base[id] : FEL[id] ? (FEL[id].hi + FEL[id].lo) / 2 : 60;
const sbLn = id => { const l = waLiga(id); return l.tier === 4 && l.land === 'DE' ? 'Regionalliga' : l.ol ? 'Oberliga' : l.name; };
function sbStufe(o, land, ref, ziel) { // ziel: Satzteil nach „Potenzial …“
  const zum = (g, l) => ziel ? `zu einem ${g}en Spieler für ${sbArt(l)}` : null; if (o >= 88) return [ziel ? 'zum Weltklassespieler' : 'Ein Weltklassespieler', 1, 'W']; if (o >= 84) return [ziel ? 'zu internationaler Klasse' : 'Hat internationale Klasse', 1, 'I'];
  const L = [...new Map(waLigen(land).filter(l => !l.ol || l.id === ref || land === 'DE').map(l => [l.tier, l.id])).values()]; if (ref && waLiga(ref).land === land) { const k = L.findIndex(x => waLiga(x).tier === waLiga(ref).tier); if (k >= 0) L[k] = ref; } L.sort((a, b) => waLiga(a).tier - waLiga(b).tier); let k = ref ? L.indexOf(ref) : 0; if (k < 0) k = 0; if (!L.length) return [ziel ? 'zum Profi' : 'Ein ordentlicher Spieler', 0, 'x'];
  while (k > 0 && o >= sbNiv(L[k - 1]) - 1.5) k--; while (k < L.length - 1 && o < sbNiv(L[k]) - 5) k++; const l = L[k], d = o - sbNiv(l), n = sbLn(l), unter = ref && waLiga(l).tier > waLiga(ref).tier, ueber = ref && waLiga(l).tier < waLiga(ref).tier;
  const g = d >= 9 ? 'Star' : d >= 5.5 ? 'herausragend' : d >= 2.5 ? 'gut' : d >= 0.2 ? 'ordentlich' : d >= -2.2 ? 'durchschnittlich' : 'solid'; const key = l + g;
  if (ziel) return [g === 'Star' ? `zum Star in ${sbDat(l)}` : g === 'solid' ? `zu einem soliden Ergänzungsspieler für ${sbArt(l)}` : zum(g, l), d, key];
  if (d < -5) return [`Spielt zurzeit noch unter dem Niveau ${sbGen(l)}`, d, key]; if (unter) return [`Spielt zurzeit nur auf dem Niveau ${sbGen(l)}`, d, key]; if (ueber) return [`Hat das Niveau ${sbGen(l)}`, d, key];
  return [g === 'Star' ? `Ein Star in ${sbDat(l)}` : g === 'solid' ? `Solider Ergänzungsspieler für ${sbArt(l)}` : `${g[0].toUpperCase() + g.slice(1)}er Spieler für ${sbArt(l)}`, d, key];
}
const sbArt = l => /^LaLiga|^Liga (?!Pro)/.test(sbLn(l)) ? sbLn(l) : 'die ' + sbLn(l), sbDat = l => /^LaLiga|^Liga (?!Pro)/.test(sbLn(l)) ? sbLn(l) : 'der ' + sbLn(l), sbGen = l => /^LaLiga|^Liga (?!Pro)/.test(sbLn(l)) ? 'von ' + sbLn(l) : 'der ' + sbLn(l);
function sbDaten(p) { // { plus: [], minus: [], fazit, note, kenn }
  const kn = sbKenn(p), own = isMineOrg(p), my = myClub(); if (kn < 55) return { kenn: kn, plus: [], minus: [] };
  const c = p.club && G.clubs[p.club]; const niv = my ? my.str : c ? c.str : 60; const ag = age(p, G.season); const w = W[p.pos]; const val = (v, k) => kn >= 98 ? v : estVal(p, v, k).e; const P = [], M = []; const ks = new Set(keyAttr(p.pos)); const voll = kn >= 90;
  ATTR.forEach((a, i) => { const k = a[0]; if ((p.pos === 'TW') !== GK_ATTR.has(k) && !(p.pos === 'TW' && ['kpa', 'lpa', 'ner', 'ent', 'ste'].includes(k))) return; const v = val(p.a[i], i); const d = v - (p.pos === 'TW' && !GK_ATTR.has(k) ? niv - 12 : niv); const g = ks.has(i) ? 1.5 : w[i] ? 1.1 : 0.55;
    if (d >= (ks.has(i) ? 4 : 5)) P.push([d * g, SB_T[k][0], d]); else if (d <= (ks.has(i) ? -4 : w[i] ? -7 : -14) && !(SB_NEB[p.pos] || []).includes(k)) M.push([-d * g, SB_T[k][1], d]); });
  const add = (L, n, t) => L.push([n, t, 0]); const r = persOf(p); const o = val(ovrAt(p, p.pos), 99);
  // Körper, Füße, Vielseitigkeit
  const h = pHeight(p), wf = wfOf(p); if (wf >= 82) add(P, 7, 'Beidfüßig, dadurch schwer auszurechnen'); else if (wf < 38 && p.pos !== 'TW') add(M, 6, `Stark auf seinen ${p.ft === 'L' ? 'linken' : 'rechten'} Fuß angewiesen`);
  if (['IV', 'ST', 'TW'].includes(p.pos)) { if (h >= (p.pos === 'TW' ? 194 : 191)) add(P, 5, `Gardemaß: ${(h / 100).toFixed(2).replace('.', ',')} Meter`); else if (h <= (p.pos === 'TW' ? 183 : p.pos === 'IV' ? 180 : 170)) add(M, 6, `Mit ${(h / 100).toFixed(2).replace('.', ',')} Metern klein für seine Position`); }
  const viel = POS.filter(q => q !== 'TW' && q !== p.pos && val(ovrAt(p, q), 60 + POS.indexOf(q)) >= o - 3); if (p.pos !== 'TW' && viel.length >= 3) add(P, 5, `Vielseitig, kann auch als ${viel.slice(0, 2).map(q => POS_NAME[q].replace('Defensives', 'defensiver').replace('Zentrales', 'zentraler').replace('Offensives', 'offensiver').replace(/Mittelfeld$/, 'Mittelfeldspieler')).join(' oder ')} spielen`);
  // Charakter und Gesundheit
  if (voll) {
    if (r.pro >= 70) add(P, 8, 'Vorbildliche Berufsauffassung, arbeitet täglich an sich'); else if (r.pro <= 34) add(M, 9, 'Nimmt das Training nicht immer ernst'); if (p.cha >= 74 && ag >= 24) add(P, 7, 'Geht voran, ein Anführer für die Kabine'); else if (p.cha <= 33) add(M, 8, 'Gilt als schwieriger Charakter');
    if (r.tem >= 74) add(M, 7, 'Heißsporn, sammelt gern Karten'); if (p.amb >= 75) add(P, 5, 'Sehr ehrgeizig, will nach oben');
    if (p.inj >= 65) add(M, 11, 'Verletzungsanfällig, fällt regelmäßig aus'); else if (p.inj <= 24) add(P, 6, 'Robust, verpasst kaum ein Spiel'); if (p.loy >= 78 && own) add(P, 4, 'Fühlt sich dem Verein eng verbunden'); else if (r.geld >= 76) add(M, 5, 'Hört genau hin, wenn anderswo mehr gezahlt wird');
  }
  // Alter und Aussichten
  const pot = Math.max(o, p.pot + (hashP(p.id, 611) - 0.5) * 3); const luft = pot - o; if ((own || voll) && ag <= 23) { }
  // Einstufung: heutiges Niveau und Aussichten, gemessen an der eigenen (oder seiner) Liga
  const refL = my && my.league ? my.league : c && c.league ? c.league : null; const land = my ? my.land : c ? c.land : 'DE'; { const [t] = sbStufe(o, land, refL); add(o >= niv - 2 ? P : M, 60, t); }
  if ((own || voll) && ag <= 29) { const [pt, , ps] = sbStufe(pot, land, refL, 1); const gut = pot >= niv + 0.5; const st0 = sbStufe(o, land, refL)[2]; if (luft <= 1.5) { if (ag <= 24) add(M, 50, 'Ist schon sehr nah an seinem Maximum'); } else { const w = luft >= 13 ? 'Könnte sich um Welten steigern' : luft >= 8 ? 'Kann sich noch gewaltig steigern' : luft >= 4 ? 'Kann sich deutlich steigern' : 'Hat noch etwas Luft nach oben'; add(gut ? P : M, 50, ps === st0 ? w : `${w}: ${gut ? '' : 'Potenzial aber nur '}${gut ? 'Potenzial ' : ''}${pt}`); } }
  if (ag >= 33) add(M, 9, `Mit ${ag} Jahren bleiben nur noch wenige Spielzeiten`); else if (ag >= 31) add(M, 5, 'Hat seine besten Jahre bald hinter sich'); if (ag >= 29 && val(p.a[AI.ner], AI.ner) >= niv && (p.caps >= 20 || (p.ct && p.ct[0] >= 200))) add(P, 5, 'Bringt viel Erfahrung mit');
  if (p.injD > 21) add(M, 12, 'Ist zurzeit länger verletzt'); if (p.st.rn >= 8) { const n = p.st.rt / p.st.rn; if (n >= 7.25) add(P, 8, 'Spielt eine überragende Saison'); else if (n <= 6.15) add(M, 7, 'Läuft in dieser Saison seiner Form hinterher'); }
  if (!own && my) { const wm = typeof wageFor === 'function' ? wageFor(p, my) : 0; const mx = Math.max(...my.players.map(i => G.players[i] ? G.players[i].wage : 0)); if (Math.max(p.wage || 0, wm) > mx * 1.15) add(M, 10, 'Seine Gehaltswünsche sprengen unser Gefüge'); if (p.club && p.ctr <= G.season) add(P, 9, 'Sein Vertrag läuft im Sommer aus'); else if (p.club && p.ctr >= G.season + 3) add(M, 3, 'Noch lange an seinen Verein gebunden'); if (!p.club) add(P, 9, 'Vereinslos und damit ohne Ablöse zu haben'); if (my.land !== 'DE' ? 0 : p.club && c && c.league === my.league) add(P, 3, 'Kennt die Liga bereits'); }
  P.sort((a, b) => b[0] - a[0]); M.sort((a, b) => b[0] - a[0]); const schnitt = L => [...new Set(L.map(x => x[1]))].slice(0, 8); const plus = schnitt(P), minus = schnitt(M);
  // Fazit
  const D = my ? my.players.map(i => G.players[i]).filter(Boolean) : []; const mit = D.filter(q => q !== p && q.pos === p.pos).sort((a, b) => ovr(b) - ovr(a)); const n = START_N[p.pos] || 1; const rang = mit.filter(q => ovr(q) > o).length; const st = D.length ? starterOvr(D.filter(q => q !== p), p.pos) : 0; const PN = POS_NAME[p.pos]; let f, note; const vgl = mit.slice().sort((a, b) => Math.abs(ovr(a) - o) - Math.abs(ovr(b) - o))[0];
  const nm = `${p.fn} ${p.ln}`;
  if (own) {
    if (p.yt || (ag <= 20 && o < st - 5)) { note = pot >= st + 3 ? 'B' : pot >= st - 4 ? 'C' : 'D'; f = pot >= st + 3 ? `${nm} ist eines der größten Talente im Verein. Er braucht jetzt Spielzeit, damit er den nächsten Schritt macht.` : pot >= st - 4 ? `${nm} kann mit Geduld ein brauchbarer Spieler für die erste Mannschaft werden.` : `Für die erste Mannschaft wird es bei ${nm} nach heutigem Stand kaum reichen.`; }
    else if (rang < n && o >= niv + 4) { note = 'A'; f = `${nm} ist einer unserer Schlüsselspieler. Ihn zu ersetzen würde teuer.`; } else if (rang < n) { note = 'B'; f = `${nm} gehört auf seiner Position in die Startelf.`; } else if (o >= st - 4) { note = 'C'; f = `${nm} ist eine ordentliche Alternative, hat aber ${rang === 1 ? 'einen stärkeren Konkurrenten' : `${rang} stärkere Konkurrenten`} vor sich.`; } else { note = 'D'; f = `${nm} fehlt im Moment das Niveau für unsere Mannschaft. Eine Leihe oder ein Verkauf wäre für alle sinnvoll.`; }
    if (ag >= 32 && note < 'C') f += ' Wir sollten trotzdem schon nach einem Nachfolger schauen.'; else if (ag <= 22 && luft >= 6 && note < 'D' && !p.yt) f += ' Und er ist noch lange nicht am Ende seiner Entwicklung.';
  } else if (my) {
    if (o >= st + 3) { note = 'A'; f = `${nm} würde uns sofort besser machen. Klare Empfehlung.`; } else if (o >= st - 1) { note = 'B'; f = `${nm} wäre eine gute Option für die Startelf.`; } else if (ag <= 21 && pot >= st + 3) { note = 'B'; f = `${nm} hilft heute noch nicht, kann aber in zwei bis drei Jahren wichtig werden.`; } else if (o >= st - 5) { note = 'C'; f = `${nm} wäre eine Ergänzung für die Breite, mehr zurzeit nicht.`; } else { note = 'D'; f = `${nm} bringt uns nicht weiter. Finger weg.`; }
    if (minus.includes('Seine Gehaltswünsche sprengen unser Gefüge') && note < 'C') f += ' Die Frage ist nur, ob wir ihn bezahlen können.';
  } else { note = null; const K = c ? c.players.map(i => G.players[i]).filter(q => q && q !== p) : []; const g = K.filter(q => q.pos === p.pos && ovr(q) > o).length, al = K.filter(q => ovr(q) > o).length; f = !c ? `${nm} ist zurzeit ohne Verein.` : al <= 1 ? `${nm} ist der Star im Team von ${c.name}.` : g < n && o >= niv + 3 ? `${nm} gehört bei ${c.name} zu den Leistungsträgern.` : g < n ? `${nm} ist bei ${c.name} Stammspieler.` : g === n ? `${nm} ist bei ${c.name} erster Vertreter auf seiner Position.` : ag <= 21 ? `${nm} sammelt bei ${c.name} erste Erfahrungen.` : `${nm} spielt bei ${c.name} nur eine Nebenrolle.`; }
  return { kenn: kn, plus, minus, fazit: f, note, vgl: vgl && Math.abs(ovr(vgl) - o) <= 6 && !own ? vgl : null, wer: !own && G.reps && G.reps[p.id] ? G.reps[p.id] : null, own };
}
function sbHtml(p) {
  const D = sbDaten(p); if (D.kenn < 55) return `<div class="card" style="margin-top:10px"><b>Noch kein Bericht</b><div class="small muted" style="margin-top:4px">Wir wissen zu wenig über ihn (Kenntnis ${D.kenn} %). Schick einen Scout, dann steht hier, was er kann und was nicht.</div></div>`;
  const li = (L, z, c, leer) => L.length ? L.map(t => `<div class="row" style="align-items:flex-start;gap:10px;padding:6px 0"><span style="flex:none;width:20px;height:20px;border-radius:50%;background:${c};color:#0b0f14;font-weight:800;text-align:center;line-height:19px">${z}</span><span class="small sp" style="line-height:1.4">${esc(t)}</span></div>`).join('') : `<div class="small muted">${leer}</div>`;
  const NF = { A: '#2ee59d', B: '#9be15d', C: '#f6c453', D: '#ff6b6b' };
  return `<div class="card" style="margin-top:10px"><div class="row" style="align-items:flex-start;gap:12px">${D.note ? `<span style="flex:none;width:44px;height:44px;border-radius:12px;background:${NF[D.note]};color:#0b0f14;font-weight:800;font-size:22px;text-align:center;line-height:44px">${D.note}</span>` : ''}<div class="sp"><div class="tiny">${D.own ? 'Einschätzung des Trainerteams' : D.wer ? `Scoutbericht von ${esc(D.wer.who)}, ${fmtDate(D.wer.d)}` : 'Vorläufige Einschätzung'}</div><div class="small" style="line-height:1.5;margin-top:3px">${esc(D.fazit)}</div></div></div></div>
  <h2>Stärken</h2><div class="card">${li(D.plus, '+', '#2ee59d', 'Nichts, was auf unserem Niveau heraussticht.')}</div><h2>Schwächen</h2><div class="card">${li(D.minus, '−', '#ff6b6b', 'Keine nennenswerten Schwächen.')}</div>
  ${D.vgl ? `<div class="card small">Vom Niveau her vergleichbar mit <b>${esc(D.vgl.fn + ' ' + D.vgl.ln)}</b> aus unserem Kader.</div>` : ''}<div class="tiny" style="margin:4px">Gemessen am Niveau ${myClub() ? 'unserer Mannschaft' : 'seines Vereins'}.${D.kenn < 98 ? ` Kenntnis ${D.kenn} %, Charakter und Verletzungen sieht erst ein vollständiger Bericht.` : ''}</div>`;
}

// ---------- Karriere vor Spielbeginn: aus der Spielernummer abgeleitet, damit jeder Profi eine Vergangenheit hat ----------
const VV_J = 2026;
function vtVorher(p) {
  const a0 = VV_J - p.born; if (p.yt || a0 < 19 || a0 > 44 || p.eig || typeof FEC === 'undefined') return null; const h = k => pxH(p.id, k); const E = vtList(p); let start = null;
  for (const e of E) { const m = e.a.match(/^([f\d]*)>/); if (m && 'WFL'.includes(e.k)) { start = m[1]; break; } if (e.k === 'Z') { start = e.a; break; } } if (start == null) { if (E.some(e => e.k === 'J')) return null; start = p.club ? vtC(p.loan ? G.clubs[p.loan.own] || G.clubs[p.club] : G.clubs[p.club]) : ''; } if (!start) return null;
  const sN = vtN0(start); const land = NAT_MIX[p.nat] || !FERN_N[p.nat] ? 'DE' : p.nat; if (E.some(e => e.k === 'A' && e.s <= VV_J + 1) && a0 <= 21) return null;
  const alle = _vvP[land] = _vvP[land] || (() => { const L = []; for (const l in CLUBS) { const z = LEAGUES.find(q => q.id === l); if (z && z.land === land) CLUBS[l].forEach(c => L.push([c[0], c[4]])); } for (const i in FEC) if (FEC[i].land === land && !/ II+$/.test(FEC[i].n) && !(FEL[FEC[i].l] || {}).ol) L.push([FEC[i].n, FEC[i].b]); return L; })();
  const o = p._o0 || Math.min(ovr(p), 88); const zieh = (ziel, k, nicht) => { const L = alle.filter(x => !nicht.includes(x[0])).sort((x, y) => Math.abs(x[1] - ziel) - Math.abs(y[1] - ziel)); return L.length ? L[Math.floor(h(k) * Math.min(L.length, 7))][0] : null; };
  const profi = p.born + 18 + Math.floor(h(61) * 3); const n = a0 <= 21 ? 0 : a0 <= 24 ? (h(62) < 0.55 ? 1 : 0) : a0 <= 28 ? 1 + Math.floor(h(62) * 2) : 1 + Math.floor(h(62) * 3); const V = []; const jug = zieh(Math.max(o - 4, 45), 63, [sN]); if (!jug) return null; V.push([profi, jug]); let y = profi;
  const treu = h(64) < 0.12 || a0 <= 20; if (treu) return { profi, S: [[profi, sN]], treu: 1, jug: sN };
  for (let k = 1; k < n; k++) { const rest = VV_J - y; if (rest < 4) break; y += 2 + Math.floor(h(64 + k) * Math.min(4, rest - 2)); if (y >= VV_J - 1) break; const c = zieh(o - 6 + k * 3, 70 + k, V.map(x => x[1]).concat(sN)); if (c) V.push([y, c]); }
  let da = VV_J - 1 - Math.floor(h(75) * Math.max(1, Math.min(6, VV_J - 1 - y))); if (da <= y) da = Math.min(VV_J - 1, y + 1); V.push([da, sN]); return { profi, S: V, jug };
}
const _vvP = {};
function vvSaetze(p) {
  const V = vtVorher(p); if (!V) return []; const h = k => pxH(p.id, k), H = (a, k) => a[Math.floor(h(k) * a.length)]; const S = []; const al = V.profi - p.born;
  if (V.treu) S.push(`${VV_J - p.born <= 20 ? `Ausgebildet wurde er bei ${vvN(V.jug)}, wo er ${V.profi} mit ${al} Jahren bei den Profis ankam.` : `Seit seinem Debüt ${V.profi} trägt er dasselbe Trikot: Bei ${vvN(V.jug)} wurde er mit ${al} Jahren Profi und blieb.`}`);
  else { S.push(H([`Ausgebildet wurde er bei ${vvN(V.jug)}, dort gab er ${V.profi} mit ${al} Jahren sein Debüt bei den Profis.`, `Seine ersten Profispiele machte er ${V.profi} für ${vvN(V.jug)}, da war er ${al}.`, `${V.profi} unterschrieb er mit ${al} Jahren bei ${vvN(V.jug)} seinen ersten Profivertrag.`], 80)); V.S.slice(1, -1).forEach(([y, n], k) => S.push(H([`${y} zog er weiter zu ${vvN(n)}.`, `Nach ${y - V.S[k][0]} ${y - V.S[k][0] === 1 ? 'Jahr' : 'Jahren'} folgte ${y} der Wechsel zu ${vvN(n)}.`, `Dann schloss er sich ${y} ${vvN(n)} an.`], 81 + k))); const [y, n] = V.S[V.S.length - 1]; S.push(H([`Seit ${y} ist er bei ${vvN(n)}.`, `${y} landete er schließlich bei ${vvN(n)}.`, `Der Weg führte ihn ${y} zu ${vvN(n)}.`], 86).replace(/^Seit (\d+) ist/, (q, j) => p.club && vtN0(vtC(G.clubs[p.club])) === n ? q : `Ab ${j} spielte`).replace('spielte er bei', 'spielte er bei')); }
  return S;
}
const vvN = n => { const a = vtArt(n); return a ? `‹${a}|${n}›` : n; };
