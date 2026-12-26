// Kabinenpredigt – Lebensläufe: Jeder Spieler, Trainer und Sportdirektor sammelt Stationen, Titel und Pleiten.
// Gespeichert wird nur eine kurze Kennung je Ereignis (p.v), der Text entsteht erst beim Lesen. Wer die Fußballwelt verlässt, nimmt alles mit.
'use strict';
/* Ereignis: „26W12>45:15“ = Saison 2026/27, Wechsel von c12 zu c45 für 1,5 Mio.
   A Profidebüt · W Wechsel · L Leihe · F ablösefrei · Z vereinslos · M Meister · P Pokal · U Aufstieg · D Abstieg · T Torschützenkönig · G starke Torsaison · N erstes Länderspiel
   V schwer verletzt · O teurer Fehlgriff · X Volltreffer · R Karriereende als Spieler · H neuer Job · E entlassen · J aus eigener Jugend */
const VT_PRIO = { M: 9, P: 8, T: 8, A: 9, J: 8, N: 7, R: 10, H: 6, E: 6, U: 6, D: 6, W: 5, F: 4, O: 5, X: 5, V: 4, G: 4, L: 2, Z: 2 };
const vtC = c => c ? String(c.id).slice(1) : '';
function vtMerk(c) { if (!c) return; G.vn = G.vn || {}; G.vn[vtC(c)] = c.name; } // Name eines Vereins, der die Spielwelt verlässt
const vtN0 = n => { n = String(n); if (n[0] === 'f') { const c = typeof feC === 'function' && G.fe ? feC(+n.slice(1)) : null; return c ? c.n : 'einem Verein im Ausland'; } const c = G.clubs['c' + n]; return c ? c.name : (G.vn && G.vn[n]) || 'einem unterklassigen Verein'; };
// Artikel der Vereinsnamen: der FC Bayern, die TSG Hoffenheim, aber Borussia Dortmund ohne
const vtArt = n => /^(1\. |F\.C\. )?(FC|FSV|CfR|FK|SC|SV|VfB|VfL|VfR|VfV|TSV|TuS|TV|TBS|BSV|SSV|SSVg|SVE?|MSV|KFC|BFC|ZFC|VFC|CFC|FV|ASV|ASC|ETSV|USC|KSV|SK|NK|HNK|MFK|HSC|BSC|LOSC|OSC|RC|RSC|KRC|OGC|WSG|LASK|CSKA|GAIS|IFK|IK|ESTAC|SCR|SSC)\b/.test(n) || /^(Hamburger|Karlsruher|Hallescher|Chemnitzer|Greifswalder|Wuppertaler|Bonner|Bremer|Berliner|Grazer|Wolfsberger|Heider|Oldenburger|Lüneburger|Bahlinger|Heeslinger|Blumenthaler|Niendorfer|Würzburger FV|Hünfelder)\b/.test(n) || / (FC|SV|SC|HSC|United FC)$/.test(n) && /^(AC Oulu|FC )/.test(n) ? 'm' : /^(TSG|SpVgg|SpVg|SG|SGV|SSG|DJK|BSG|VSG|AS|AC|AJ|KAA|KAS|UD|SD|WSG|RSV|SGD)\b/.test(n) && !/^(SGV|RSV|WSG)/.test(n) ? 'f' : /^(SGV|RSV)\b/.test(n) ? 'm' : /^(Würzburger|Stuttgarter) Kickers|^(Sportfreunde|Glasgow Rangers|Rangers)/.test(n) ? 'p' : '';
const vtN = n => { const x = vtN0(n), a = /^einem /.test(x) ? '' : vtArt(x); return a ? `‹${a}|${x}›` : x; };
function vtBeug(t) { // ‹m|FC …› in den richtigen Fall setzen
  const D = { m: ['beim', 'zum', 'vom', 'mit dem', 'an den', 'für den', 'der', 'dem'], f: ['bei der', 'zur', 'von der', 'mit der', 'an die', 'für die', 'die', 'der'], p: ['bei den', 'zu den', 'von den', 'mit den', 'an die', 'für die', 'die', 'den'] };
  const up = (w, x) => /^[A-ZÄÖÜ]/.test(w) ? x[0].toUpperCase() + x.slice(1) : x;
  t = t.replace(/\b([Bb]ei|[Zz]u|[Vv]on|[Mm]it|[Aa]n|[Ff]ür) ‹(\w)\|/g, (q, w, g) => up(w, D[g][['bei', 'zu', 'von', 'mit', 'an', 'für'].indexOf(w.toLowerCase())]) + ' ');
  t = t.replace(/lieh ihn ‹(\w)\|/g, (q, g) => 'lieh ihn ' + D[g][6] + ' ').replace(/neuer Verein ‹\w\|/g, 'neuer Verein ').replace(/(schloss er sich \S+) ‹(\w)\|/g, (q, w, g) => w + ' ' + D[g][7] + ' ');
  t = t.replace(/(^|[.!?“] )‹(\w)\|/g, (q, w, g) => { const x = D[g][6]; return w + x[0].toUpperCase() + x.slice(1) + ' '; }).replace(/(Die |Würzburger |Rangers )([^›]*)› (überwies|machte)/g, (q, a, b, c) => a + b + '› ' + c);
  return t.replace(/‹\w\|/g, '').replace(/›/g, '');
}
function vtAdd(o, code, arg, s) {
  if (!o) return; s = s == null ? G.season : s; const e = String(s - 2000).padStart(2, '0') + code + (arg || ''); const L = o.v ? o.v.split('|') : [];
  if (L[L.length - 1] === e) return; L.push(e);
  while (L.length > 26) { let bi = 1, b = 99; for (let i = 1; i < L.length - 3; i++) { const w = (VT_PRIO[L[i][2]] || 3) + i * 0.02; if (w < b) { b = w; bi = i; } } L.splice(bi, 1); }
  o.v = L.join('|');
}
const vtList = o => (o.v ? o.v.split('|') : []).map(x => ({ s: 2000 + +x.slice(0, 2), k: x[2], a: x.slice(3) }));
function vtTransfer(p, from, to, fee, kind) {
  if (p.yt || p.nt || kind === 'Leihende') return; const f = vtC(from), t = vtC(to);
  if (kind === 'Leihe') vtAdd(p, 'L', f + '>' + t); else if (!to) vtAdd(p, 'Z', f); else if (!from || !fee) vtAdd(p, 'F', f + '>' + t); else vtAdd(p, 'W', f + '>' + t + ':' + Math.max(1, Math.round(fee / 1e5)));
}
// Saisonabschluss, bevor die Statistik geleert wird (G.season zeigt schon auf die neue Saison)
function vitaSeason() {
  const s = G.season - 1; const h = G.history && G.history[0]; if (!h) return;
  const byN = {}; for (const id in G.clubs) byN[G.clubs[id].name] = G.clubs[id];
  const mei = {}; for (const lid in h.leagues) { const r = h.leagues[lid].t[0]; const c = r && byN[r[0]]; if (c) mei[c.id] = lid; }
  const cup = {}; if (G.cupWin) for (const k in G.cupWin) (cup[G.cupWin[k]] = cup[G.cupWin[k]] || []).push(k);
  for (const k in G.cups || {}) if (CUPS[k] && (CUPS[k].eu || CUPS[k].wm) && G.cups[k].win) (cup[G.cups[k].win] = cup[G.cups[k].win] || []).push(k);
  const top = {}; for (const id in G.players) { const p = G.players[id]; const c = p.club && G.clubs[p.club]; if (!c || !c._vl || p.yt) continue; if (p.st.g >= 8 && (!top[c._vl] || p.st.g > top[c._vl].st.g)) top[c._vl] = p; }
  const tk = new Set(Object.values(top).map(p => p.id));
  for (const id in G.players) {
    const p = G.players[id], st = p.st; if (p.yt) continue; const c = p.club && G.clubs[p.club];
    if (st.ap) { const t = p.ct || [0, 0, 0, 0]; p.ct = [t[0] + st.ap, t[1] + (st.g || 0), t[2] + (st.as || 0), t[3] + (st.r || 0)]; if (!t[0] && age(p, s) <= 21) vtAdd(p, p.eig === 1 ? 'J' : 'A', vtC(c), s); }
    if (c && st.ap >= 5) {
      if (mei[c.id]) vtAdd(p, 'M', mei[c.id] + '/' + vtC(c), s);
      for (const k of cup[c.id] || []) vtAdd(p, 'P', k + '/' + vtC(c), s);
      if (c._vt && c.tier !== c._vt && !mei[c.id]) vtAdd(p, c.tier < c._vt ? 'U' : 'D', vtC(c), s);
      if (tk.has(p.id)) vtAdd(p, 'T', st.g + '/' + c._vl, s); else if (st.g >= 18) vtAdd(p, 'G', String(st.g), s);
    }
    if (p.capFirst === s) vtAdd(p, 'N', '', s);
    if (p.injD > 90) vtAdd(p, 'V', '', s);
    const w = p.trh && p.trh[0]; if (w && w[0] === s && w[6] >= 2e6 && c && p.joined && p.club === w[4]) { if (st.ap < 9) vtAdd(p, 'O', vtC(c), s); else if (st.rn >= 15 && st.rt / st.rn >= 7.35) vtAdd(p, 'X', vtC(c), s); }
  }
  for (const id in G.clubs) { const c = G.clubs[id]; for (const o of [c.coach, c.sdir]) { if (!o || o.cc !== c.id) continue; if (mei[c.id]) vtAdd(o, 'M', mei[c.id] + '/' + vtC(c), s); for (const k of cup[c.id] || []) vtAdd(o, 'P', k + '/' + vtC(c), s); if (c._vt && c.tier !== c._vt && !mei[c.id]) vtAdd(o, c.tier < c._vt ? 'U' : 'D', vtC(c), s); } }
}
function vitaStand() { for (const id in G.clubs) { const c = G.clubs[id]; if (c.league) { c._vt = c.tier; c._vl = c.league; } else { delete c._vt; delete c._vl; } } }
// Wer arbeitet wo? Monatlicher Abgleich statt Eingriffen an jeder Stelle, an der Personal wechselt
function vitaMonat() {
  if (!G.vb) return;
  for (const id in G.clubs) { const c = G.clubs[id]; if (c.amat || c.nt) continue; for (const o of [c.coach, c.sdir]) if (o && !o.me && o.cc !== c.id) { if (o.cc !== undefined || o.v) vtAdd(o, 'H', vtC(c)); o.cc = c.id; } }
  for (const P of [G.vb.cpool, G.vb.spool]) for (const o of P) if (o.cc) { vtAdd(o, 'E', String(o.cc).slice(1)); o.cc = null; }
}
// Karriereende: Spieler wird Trainer oder Sportdirektor und nimmt seinen Lebenslauf mit
function vitaErbe(p, s) { vtAdd(p, 'R', vtC(p.club && G.clubs[p.club]), G.season); s.v = p.v; s.ct2 = p.ct; s.nat = p.nat; s.gb = p.born; s.pid = p.id; s.ppos = p.pos; if (p.px) s.px = p.px; s.cc = null; s.caps = p.caps || 0; }

// ---------- Text ----------
const VT_ORT = {
  DE: ['Bottrop', 'Husum', 'Görlitz', 'Backnang', 'Emden', 'Passau', 'Suhl', 'Iserlohn', 'Stade', 'Speyer', 'Wismar', 'Fulda', 'Rosenheim', 'Merseburg', 'Kleve', 'Coburg', 'Hamburg-Altona', 'Berlin-Neukölln', 'Essen-Katernberg', 'Hanau'], AT: ['Linz', 'Villach', 'Wels', 'Dornbirn'], CH: ['Winterthur', 'Thun', 'Biel'],
  GB: ['Sheffield', 'Croydon', 'Wigan', 'Hull', 'Walsall', 'Plymouth'], EN: ['Sheffield', 'Croydon', 'Wigan', 'Hull', 'Walsall', 'Plymouth'], SC: ['Paisley', 'Dundee', 'Kilmarnock'], ES: ['Huelva', 'Getafe', 'Vigo', 'Badalona', 'Albacete', 'Murcia'], IT: ['Bari', 'Livorno', 'Bergamo', 'Catania', 'Pescara', 'Udine'], FR: ['Bondy', 'Le Havre', 'Roubaix', 'Créteil', 'Toulon', 'Vénissieux'],
  PT: ['Setúbal', 'Braga', 'Faro', 'Aveiro'], NL: ['Zwolle', 'Almere', 'Tilburg', 'Zaandam'], BE: ['Genk', 'Mechelen', 'Charleroi', 'Aalst'], BR: ['Campinas', 'Niterói', 'Recife', 'Santos', 'Curitiba', 'Fortaleza'], AR: ['Rosario', 'Quilmes', 'Córdoba', 'Santa Fe'], TR: ['Bursa', 'Adana', 'Izmir', 'Trabzon'], PL: ['Gdynia', 'Lublin', 'Zabrze'], HR: ['Split', 'Osijek', 'Rijeka'], RS: ['Novi Sad', 'Niš', 'Kragujevac'], DK: ['Odense', 'Esbjerg', 'Viborg'], SE: ['Malmö', 'Örebro', 'Norrköping'], NO: ['Bergen', 'Stavanger', 'Molde'], CZ: ['Ostrava', 'Pilsen', 'Olmütz'],
  SN: ['Dakar', 'Thiès'], CI: ['Abidjan', 'Bouaké'], GH: ['Accra', 'Kumasi'], NG: ['Lagos', 'Kano'], ML: ['Bamako'], CM: ['Douala', 'Yaoundé'], MA: ['Casablanca', 'Fès'], DZ: ['Oran', 'Algier'], TN: ['Sfax', 'Tunis'], JP: ['Shizuoka', 'Saitama', 'Kobe'], US: ['San Diego', 'St. Louis', 'Tampa'], KR: ['Suwon', 'Daegu'], UA: ['Charkiw', 'Lwiw'], GR: ['Patras', 'Volos'], SI: ['Maribor', 'Celje'], BA: ['Zenica', 'Mostar'], SK: ['Žilina', 'Trnava'], GN: ['Conakry'],
};
const VT_KIND = ['Als Kind stand er zuerst im Tor, bis ihm langweilig wurde', 'Sein erstes Paar Fußballschuhe erbte er vom großen Bruder', 'Der Bolzplatz hinter dem Supermarkt war sein zweites Zuhause', 'Eigentlich wollte er Feuerwehrmann werden', 'Seine Oma fuhr ihn jahrelang zu jedem Auswärtsspiel', 'Mit neun flog er aus dem Schulteam, weil er den Ball nie abgab', 'Bis zwölf spielte er nebenbei Handball', 'Sein Vater war Platzwart, so hatte er immer einen Schlüssel', 'Er lernte das Kicken barfuß im Hof', 'Mit acht schoss er beim Hallenturnier die Uhr von der Wand', 'Er war lange der Kleinste seines Jahrgangs', 'Seine Schwester war angeblich das größere Talent'];
const VT_FUN = ['Er sammelt alte Eintrittskarten, am liebsten von Spielen, die 0:0 ausgingen.', 'Vor jedem Spiel isst er Milchreis mit Zimt.', 'Er betritt den Platz immer als Vorletzter.', 'Seine Katze heißt Libero.', 'Er spielt leidlich Akkordeon und hat Hausverbot in der Kabinenmusik-Gruppe.', 'Im Mannschaftsbus sitzt er seit Jahren auf demselben Platz.', 'Er hat Höhenangst und sitzt im Flugzeug immer am Gang.', 'Er kann den Spielplan der Saison auswendig, inklusive Anstoßzeiten.', 'Bei Regen spielt er nach eigener Aussage zehn Prozent besser.', 'Er löst vor dem Anpfiff ein Kreuzworträtsel.', 'Er züchtet Tomaten und verschenkt sie an den Zeugwart.', 'Sein linker Schuh wird immer zuerst gebunden.', 'Er hat noch nie eine Pizza mit Ananas abgelehnt, sehr zum Ärger des Mannschaftskochs.', 'Er moderierte einmal versehentlich eine komplette Pressekonferenz allein.', 'Er besitzt 46 Mützen und trägt immer dieselbe.', 'Beim Karaoke gibt es für ihn nur ein Lied, leider in allen Tonarten.', 'Er ist gelernter Tischler und hat die Bank in der Kabine selbst gebaut.', 'Er beantwortet Fanpost noch mit der Hand.'];
const VT_FUNT = ['An der Seitenlinie trägt er seit Jahren denselben Schal.', 'Er zeichnet Spielzüge auf Bierdeckel und bewahrt sie alle auf.', 'Sein Notizbuch hat er dreimal verloren und dreimal vom Gegner zurückbekommen.', 'Er trinkt während eines Spiels bis zu sieben Espressi.', 'Er kennt die Namen aller Platzwarte der Liga.', 'Nach Siegen fährt er mit dem Fahrrad nach Hause.', 'Handys sind in seiner Kabine verboten, sein eigenes klingelt am häufigsten.'];
const vtSn = s => `${s}/${String(s + 1).slice(2)}`;
const vtFee = a => { const m = +a / 10; return m >= 1 ? `${m.toLocaleString('de-DE', { maximumFractionDigits: m >= 20 ? 0 : 1 })} Mio. €` : `${Math.round(m * 1000)}.000 €`; };
const vtCup = k => typeof CUPS !== 'undefined' && CUPS[k] ? CUPS[k].n : 'Pokal';
const vtPok = k => { const n = vtCup(k); return n === 'Pokal' ? 'den Pokal' : (/Copa|Coppa|Coupe|League|Klub|Trophy|Shield/.test(n) ? 'die ' : 'den ') + n; };
const vtLg = l => { if (typeof FEL !== 'undefined' && FEL[l]) return FEL[l].n; const L = LEAGUES.find(x => x.id === l); return L ? L.name : 'Liga'; };
const vtLand = l => { if (typeof FEL !== 'undefined' && FEL[l]) return FEL[l].tier; const L = LEAGUES.find(x => x.id === l); return L ? L.tier : 1; };
const vtUnd = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1];
const vtMal = n => ['', 'einmal', 'zweimal', 'dreimal', 'viermal', 'fünfmal', 'sechsmal', 'siebenmal', 'achtmal'][n] || n + '-mal';
function vitaText(o, staff) {
  const id = staff ? (o.pid || +String(o.id).replace(/\D/g, '')) : o.id; const H = (a, k) => a[Math.floor(pxH(id, k) * a.length)]; const L = vtList(o); const P = [];
  const nat = o.nat ? (typeof natOf === 'function' ? natOf({ nat: o.nat, id }) : o.nat) : 'DE'; const born = staff ? o.gb || G.season - o.age : o.born; const ort = H(VT_ORT[nat] || ['einer Kleinstadt'], 21); const nm = o.ln;
  const warP = !staff || !!o.gb; const pos = staff ? o.ppos : o.pos; const alter = s => s - born;
  // Kindheit
  if (warP) P.push(`${o.fn} ${nm} kam ${born} in ${ort} zur Welt. ${H(VT_KIND, 22)}. ${pos === 'TW' ? 'Zwischen den Pfosten landete er mit elf und blieb.' : H(['Mit dreizehn fiel er den ersten Scouts auf.', 'Lange glaubte niemand außer ihm selbst an eine Profikarriere.', 'Schon in der Jugend galt er als einer, der mehr läuft als alle anderen.', 'In der Jugend wurde er zweimal aussortiert und kam zweimal zurück.', 'Im Internat lernte er früh, auf eigenen Beinen zu stehen.'], 23)}`);
  else P.push(`${o.fn} ${nm} kam ${born} in ${ort} zur Welt. ${H(['Selbst reichte es nur für die Oberliga, das Knie machte nicht mit.', 'Als Spieler war er solide, als Beobachter schon damals besser.', 'Statt selbst Profi zu werden, studierte er Sportwissenschaft und saß jeden Samstag mit Block auf der Tribüne.', 'Mit 27 beendete er die aktive Karriere und machte sofort die ersten Trainerscheine.', 'Er begann als Betreuer der D-Jugend und arbeitete sich Stufe für Stufe nach oben.'], 24)}`);
  // Spielerlaufbahn
  const ri_ = L.findIndex(e => e.k === 'R'); const sp = staff ? (ri_ >= 0 ? L.slice(0, ri_ + 1) : []) : L; const tr = staff ? (ri_ >= 0 ? L.slice(ri_ + 1) : L) : [];
  const erz = (list, coach) => {
    const S = []; let i = 0; const used = {}; const v = (k, arr) => { used[k] = (used[k] || 0) + 1; return arr[(used[k] - 1 + Math.floor(pxH(id, 40 + k.charCodeAt(0)) * arr.length)) % arr.length]; };
    while (i < list.length) {
      const e = list[i], a = e.a, y = vtSn(e.s); const m = a.match(/^([f\d]*)>([f\d]*)(?::(\d+))?$/);
      if (e.k === 'M') { // Meisterserie mit demselben Verein
        let k = i, n = 1, pk = 0, last = e.s; while (k + 1 < list.length) { const f = list[k + 1]; if (f.k === 'P' && f.s === last && f.a.split('/')[1] === a.split('/')[1]) { pk++; k++; } else if (f.k === 'M' && f.a === a && f.s === last + 1) { n++; last = f.s; k++; } else break; }
        if (n >= 3) { const cl = vtN(a.split('/')[1]), was = vtLand(a.split('/')[0]) === 1 ? 'Meister' : `Erster der ${vtLg(a.split('/')[0])}`; S.push(v('S', [`Dann begann eine Ära: Von ${y} bis ${vtSn(last)} wurde er mit ${cl} ${vtMal(n)} in Folge ${was}${pk ? `, ${pk > 1 ? pk + ' Pokalsiege' : 'ein Pokalsieg'} inklusive` : ''}.`, `Mit ${cl} hörte er gar nicht mehr auf zu feiern: ${vtMal(n)} in Folge ${was}, von ${y} bis ${vtSn(last)}${pk ? `, dazu ${pk > 1 ? pk + ' Pokalsiege' : 'ein Pokalsieg'}` : ''}.`])); i = k + 1; continue; }
      }
      if (e.k === 'M' || e.k === 'P' || e.k === 'U' || e.k === 'D') { // Titel hintereinander zusammenfassen
        const g = [e]; while (i + 1 < list.length && ['M', 'P', 'U', 'D'].includes(list[i + 1].k) && list[i + 1].s === e.s) g.push(list[++i]);
        const ti = g.filter(x => x.k === 'M' || x.k === 'P'); const cl = vtN(ti.length ? ti[0].a.split('/')[1] : e.a);
        if (ti.length) { const T = ti.map(x => x.k === 'M' ? (vtLand(x.a.split('/')[0]) === 1 ? 'die Meisterschaft' : `Platz eins in der ${vtLg(x.a.split('/')[0])}`) : vtPok(x.a.split('/')[0])); S.push(T.length > 1 ? v('Q', [`${y} wurde zum Märchen: Mit ${cl} holte er ${vtUnd(T)}.`, `Mit ${cl} räumte er ${y} richtig ab: ${vtUnd(T)}.`, `${y} gab es gleich doppelt zu feiern: ${vtUnd(T)} mit ${cl}.`]) : v('M', [`${y} feierte er mit ${cl} ${T[0]}.`, `Der große Tag kam ${y}: ${T[0]} mit ${cl}.`, `Mit ${cl} sicherte er sich ${y} ${T[0]}.`])); }
        else if (e.k === 'U') S.push(v('U', [`${y} stieg er mit ${cl} auf.`, `Mit ${cl} gelang ihm ${y} der Aufstieg.`, `${y} durfte er mit ${cl} auf den Rathausbalkon: Aufstieg.`]));
        else S.push(v('D', [`${y} ging es mit ${cl} eine Liga runter.`, `Bitter wurde ${y}: Abstieg mit ${cl}.`, `Den Abstieg mit ${cl} ${y} nannte er später den „schlimmsten Nachmittag meines Lebens“.`]));
      } else if (e.k === 'A') S.push(v('A', [`Mit ${alter(e.s)} gab er ${y} bei ${vtN(a)} sein Debüt bei den ${/ I+$/.test(vtN0(a)) ? 'Männern' : 'Profis'}.`, `Seine ersten ${/ I+$/.test(vtN0(a)) ? 'Spiele bei den Männern' : 'Profispiele'} machte er ${y} für ${vtN(a)}, gerade ${alter(e.s)} Jahre alt.`]));
      else if (e.k === 'J') S.push(`${y} schaffte er bei ${vtN(a)} den Sprung aus der eigenen Jugend zu den Profis, mit gerade einmal ${alter(e.s)} Jahren.`);
      else if (e.k === 'W' && m) S.push(v('W', [`${y} wechselte er für ${vtFee(m[3])} von ${vtN(m[1])} zu ${vtN(m[2])}.`, `${vtN(m[2])} überwies ${y} ${vtFee(m[3])} an ${vtN(m[1])} und bekam ihn dafür.`, `Für ${vtFee(m[3])} zog es ihn ${y} zu ${vtN(m[2])}.`, `${y} folgte der nächste Schritt: ${vtFee(m[3])} Ablöse, neuer Verein ${vtN(m[2])}.`]));
      else if (e.k === 'F' && m) S.push(m[1] ? v('F', [`${y} ging er ablösefrei von ${vtN(m[1])} zu ${vtN(m[2])}.`, `Ablösefrei schloss er sich ${y} ${vtN(m[2])} an.`]) : `${y} fand er bei ${vtN(m[2])} einen neuen Verein.`);
      else if (e.k === 'L' && m) S.push(v('L', [`${y} lieh ihn ${vtN(m[1])} an ${vtN(m[2])} aus.`, `Spielpraxis sammelte er ${y} als Leihspieler bei ${vtN(m[2])}.`]));
      else if (e.k === 'Z') S.push(`${y} stand er plötzlich ohne Verein da.`);
      else if (e.k === 'T') { const [g, l] = a.split('/'); S.push(`Mit ${g} Toren krönte er sich ${y} zum Torschützenkönig (${vtLg(l)}).`); }
      else if (e.k === 'G') S.push(v('G', [`${y} traf er ${a}-mal, so oft wie kaum ein anderer.`, `Unvergessen bleibt seine Saison ${y} mit ${a} Toren.`]));
      else if (e.k === 'N') S.push(v('N', [`${y} durfte er zum ersten Mal für sein Land auflaufen.`, `Der Anruf des Nationaltrainers kam ${y}.`]));
      else if (e.k === 'V') S.push(v('V', [`${y} stoppte ihn eine schwere Verletzung, monatelang war an Fußball nicht zu denken.`, `Eine lange Verletzungspause warf ihn ${y} zurück.`]));
      else if (e.k === 'O') S.push(v('O', [`Bei ${vtN(a)} kam er zunächst überhaupt nicht an, die Presse schrieb vom Fehleinkauf.`, `Das erste Jahr bei ${vtN(a)} verbrachte er vor allem auf der Bank.`]));
      else if (e.k === 'X') S.push(v('X', [`Bei ${vtN(a)} schlug er ein wie eine Bombe.`, `In ${vtN(a)} fand er sofort das perfekte Zuhause.`]).replace('In ', 'Bei '));
      else if (e.k === 'R') S.push(`${e.s} hängte er die Schuhe an den Nagel${a ? `, zuletzt bei ${vtN(a)}` : ''}.`);
      else if (e.k === 'H') S.push(v('H', [`${y} übernahm er ${coach} bei ${vtN(a)}.`, `${vtN(a)} machte ihn ${y} zum ${coach === 'das Traineramt' ? 'Trainer' : 'Sportdirektor'}.`]));
      else if (e.k === 'E') S.push(v('E', [`${y} trennten sich die Wege mit ${vtN(a)}.`, `Bei ${vtN(a)} musste er ${y} seinen Stuhl räumen.`]));
      i++;
    }
    return S;
  };
  const absatz = S => { for (let i = 0; i < S.length; i += 4) P.push(S.slice(i, i + 4).join(' ')); };
  absatz((!staff && typeof vvSaetze === 'function' ? vvSaetze(o) : []).concat(erz(sp))); const amt = staff && o.phil ? 'die sportliche Leitung' : 'das Traineramt';
  if (staff) absatz(erz(tr, amt));
  // Bilanz
  const t = staff ? o.ct2 : o.ct; const st = staff ? null : o.st; const T = [(t ? t[0] : 0) + (st ? st.ap : 0), (t ? t[1] : 0) + (st ? st.g : 0), (t ? t[2] : 0) + (st ? st.as : 0), (t ? t[3] : 0) + (st ? st.r : 0)];
  const mt = L.filter(e => e.k === 'M' && vtLand(e.a.split('/')[0]) === 1).length, m2 = L.filter(e => e.k === 'M').length - mt, pt = L.filter(e => e.k === 'P').length, up = L.filter(e => e.k === 'U').length, dn = L.filter(e => e.k === 'D').length;
  const B = []; if (T[0]) B.push(`${T[0]} Pflichtspiele${T[1] ? `, ${T[1]} Tor${T[1] > 1 ? 'e' : ''}` : ''}${T[2] ? ` und ${T[2]} Vorlage${T[2] > 1 ? 'n' : ''}` : ''}${o.caps ? `, dazu ${o.caps} Länderspiele` : ''}`);
  const E = []; if (mt) E.push(`${mt} Meistertitel`); if (m2) E.push(m2 > 1 ? `${m2} Meisterschaften in unteren Ligen` : 'eine Meisterschaft in einer unteren Liga'); if (pt) E.push(`${pt} Pokalsieg${pt > 1 ? 'e' : ''}`); if (up) E.push(`${up} Aufstieg${up > 1 ? 'e' : ''}`); if (dn) E.push(`${dn} Abstieg${dn > 1 ? 'e' : ''}`);
  if (B.length || E.length) P.push(`Die Bilanz${staff && T[0] ? ' samt Spielerzeit' : ''}: ${[B.join(''), vtUnd(E)].filter(Boolean).join('. Außerdem: ')}.`);
  // Fakten aus den Daten
  const F = [H(staff && !warP ? VT_FUNT : VT_FUN, 25)]; if (staff && warP) F.push(H(VT_FUNT, 26));
  const vs = new Set(); L.forEach(e => { const m = e.a.match(/^([f\d]*)>([f\d]*)/); if (m) { if (m[1]) vs.add(m[1]); vs.add(m[2]); } if (e.k === 'H') vs.add(e.a); });
  if (vs.size >= 6) F.push(`Er hat bei ${vs.size} Vereinen Schränke bezogen und angeblich in jeder Stadt noch einen Schirm stehen.`);
  if (T[3] >= 5) F.push(`${T[3]} Rote Karten sind auch eine Art Lebenswerk.`);
  if (T[0] >= 250 && T[1] === 0 && pos !== 'TW') F.push(`${T[0]} Spiele, kein einziges Tor: Beim Aufwärmen darf er trotzdem weiter aufs Tor schießen.`);
  if (up >= 3) F.push(`${vtMal(up)[0].toUpperCase() + vtMal(up).slice(1)} aufgestiegen: Wer hoch will, ruft ihn an.`); if (dn >= 3) F.push('Bei Abstiegen kennt er sich leider bestens aus.');
  if (!staff && (o.yc || 0) >= 8) F.push(`Seit ${o.yc} Jahren beim selben Verein: Der Hausmeister fragt inzwischen ihn, wo die Sicherungen sind.`);
  const ge = L.filter(e => e.k === 'W').map(e => +e.a.split(':')[1] || 0); const su = ge.reduce((a, b) => a + b, 0); if (su >= 800) F.push(`Insgesamt haben Vereine ${vtFee(su)} für ihn bezahlt.`);
  if (!staff && typeof persTyp === 'function') P.push(`In der Kabine gilt er als ${PT[persTyp(o)][0]}. ${PT[persTyp(o)][2]}`);
  P.push(`Übrigens: ${F.join(' ')}`);
  return P.map(vtBeug);
}
function vitaSheet(o, staff) {
  const box = document.createElement('div'); box.className = 'sheet'; const T = vitaText(o, staff);
  box.innerHTML = `<div class="box"><div class="grab"></div><b style="font-size:18px">📖 ${esc(o.fn + ' ' + o.ln)}</b><div class="tiny" style="margin:2px 0 10px">Lebenslauf · Stand ${fmtDate(G.day).replace(/^\S+ /, '')}${ymd(G.day)[0]}</div>${T.map(x => `<p style="margin:0 0 12px;line-height:1.5">${typeof linkify === 'function' ? linkify(x) : esc(x)}</p>`).join('')}<button class="btn" id="vtx">Schließen</button></div>`;
  document.body.appendChild(box); box.onclick = e => { if (e.target === box || e.target.id === 'vtx') box.remove(); };
}
