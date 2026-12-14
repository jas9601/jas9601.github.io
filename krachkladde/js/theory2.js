// Krachkladde – Theorie, Teil 2: Würze für Akkorde, Rolle eines Melodietons, Theorie-Check für den ganzen Song, Tonart-Sprung
'use strict';
const keyOf = (s, p) => (p && p.key) || s.key;
const firstChord = c => String(c || '').trim().split(/\s+/)[0] || '';

// ---------- Würze: Varianten eines Akkords mit Erklärung ----------
function spiceFor(chord, key) {
  const p = parseChord(chord); if (!p) return [];
  const fl = useFlats(key.root, key.minor); const N = (r, q) => chordName(r, q, fl);
  const off = md(p.root - key.root); const out = [];
  const isMajFn = !key.minor ? [0, 5, 7, 10, 8, 3].includes(off) : [3, 8, 10, 7].includes(off);
  const minorish = p.q === 'm' || (p.q === '5' && (key.minor ? [0, 5].includes(off) : [2, 4, 9].includes(off)));
  if (p.q !== 'sus2') out.push({ c: N(p.root, 'sus2'), w: 'sus2: Terz raus, Sekunde rein. Klingt offen und schwebend, weder fröhlich noch traurig. Typisch für Pop-Punk- und Emo-Intros.' });
  if (p.q !== 'sus4') out.push({ c: N(p.root, 'sus4'), w: 'sus4: Spannung, die sich auflösen will. Der Klassiker: im selben Takt erst sus4, dann der normale Akkord.' });
  if (!minorish && p.q !== 'add9') out.push({ c: N(p.root, 'add9'), w: 'add9: Der normale Akkord plus ein glitzernder Ton obendrauf. Modern, hell, sehr beliebt in Pop-Punk und Alternative.' });
  if (!key.minor && off === 7 && p.q !== '7') out.push({ c: N(p.root, '7'), w: 'Dominantsept: Die V mit der kleinen Septime. Zieht noch stärker zurück zur I, klingt nach Rock’n’Roll und Blues.' });
  if (key.minor && off === 7) out.push({ c: N(p.root, ''), w: 'V als Dur-Akkord (aus harmonisch Moll): maximale Spannung zurück zur i. Klingt dramatisch.' });
  if (!minorish && !key.minor && (off === 0 || off === 5) && p.q !== 'maj7') out.push({ c: N(p.root, 'maj7'), w: 'maj7: weich und verträumt. Eher für cleane Strophen und Balladen, mit Verzerrung wird es schnell matschig.' });
  if (minorish && p.q !== 'm7') out.push({ c: N(p.root, 'm7'), w: 'm7: Moll mit Septime. Weicher, ein bisschen jazzig, schön in Grunge- und Clean-Parts.' });
  if (minorish && p.q === '5') out.push({ c: N(p.root, 'm'), w: 'Voller Moll-Akkord statt Powerchord: Die Terz macht die Traurigkeit hörbar.' });
  if (!minorish && p.q === '5') out.push({ c: N(p.root, ''), w: 'Voller Dur-Akkord statt Powerchord: heller und weniger brachial.' });
  const base = p.q === '5' ? (minorish ? 'm' : '') : p.q;
  const third = md(p.root + (base === 'm' ? 3 : 4)), fifth = md(p.root + 7);
  out.push({ c: N(p.root, base) + '/' + nn(third, fl), w: `Umkehrung: Der Bass spielt die Terz (${nn(third, fl)}) statt dem Grundton. Damit läuft die Basslinie stufenweise, z. B. C – C/E – F. Klingt melodisch und fließend.` });
  out.push({ c: N(p.root, base) + '/' + nn(fifth, fl), w: `Bass auf der Quinte (${nn(fifth, fl)}): schwebend, gut als Durchgangsakkord zwischen zwei anderen.` });
  if (off !== 0) out.push({ c: N(p.root, base) + '/' + nn(key.root, fl), w: `Orgelpunkt: Der Bass bleibt auf ${nn(key.root, fl)} (Grundton der Tonart), oben wechselt der Akkord. Baut Spannung auf, ein Rock-Klassiker für Intros und Bridges.` });
  const seen = new Set(); return out.filter(x => x.c !== chord && !seen.has(x.c) && seen.add(x.c));
}

// ---------- Welche Rolle hat ein Melodieton? ----------
function noteRole(m, chord, key) {
  const p = parseChord(chord); const pc = md(m);
  if (p) {
    const pcs = chordPCs(p); const thirds = [md(p.root + 3), md(p.root + 4)];
    if (pc === p.root) return { cls: 'ct', t: `Grundton von ${chord}: sehr stabil, gut für Zeilenenden und lange Töne.` };
    if (pc === md(p.root + 7)) return { cls: 'ct', t: `Quinte von ${chord}: stabil und kraftvoll.` };
    if (thirds.includes(pc) && p.q !== '5') return { cls: 'ct', t: `Terz von ${chord}: gibt die Farbe (Dur oder Moll). Der „schönste“ Ton im Akkord.` };
    if (thirds.includes(pc) && p.q === '5') return { cls: scalePCs(key).includes(pc) ? 'ct' : 'out', t: `Über dem Powerchord ${chord} macht dieser Ton den Akkord zu ${pc === md(p.root + 4) ? 'Dur' : 'Moll'}. Passt, wenn er in der Tonart liegt.` };
    if (pcs.includes(pc)) return { cls: 'ct', t: `Akkordton von ${chord}: passt.` };
  }
  if (scalePCs(key).includes(pc)) return { cls: 'sc', t: 'Tonleiterton, aber nicht im Akkord: gut als Durchgang zwischen zwei Akkordtönen. Auf einer betonten Silbe oder lange gehalten reibt er sich, was Spannung macht.' };
  return { cls: 'out', t: 'Nicht in der Tonart: klingt schräg. Kann ein cooler Blue-Note-Effekt sein, meist rutscht man besser einen Halbton hoch oder runter.' };
}

// ---------- Theorie-Check ----------
function theoryCheck(s) {
  const H = []; const add = (lvl, t, part, act) => H.push({ lvl, t, part, act });
  const order = (s.arr && s.arr.length ? s.arr : s.parts.map(p => p.id)).map(id => s.parts.find(p => p.id === id)).filter(Boolean);
  const byType = t => s.parts.find(p => p.type === t);
  const roms = p => p.chords.map(firstChord).filter(Boolean).map(c => romanOf(c, keyOf(s, p)).replace(/[57°]$/, ''));
  const seqStr = p => p.chords.map(firstChord).filter(Boolean).map(c => { const x = parseChord(c); return x ? x.root : -1; }).join(',');
  const verse = byType('strophe') || byType('rap'), chorus = byType('refrain'), pre = byType('prechorus'), bridge = byType('bridge');
  const tonic = s.key.minor ? 'i' : 'I';
  const TONE = { clean: 0, crunch: 1, dist: 2, high: 3 }; const MUTED = ['achtelpm', 'galopp', 'sech', 'chug', 'kick', 'chug2', 'pmauf', 'arp', 'offbeat'];
  const nm = p => '„' + p.name + '“';
  // 1 Kontrast Strophe ↔ Refrain
  if (verse && chorus && verse.chords.some(Boolean) && chorus.chords.some(Boolean)) {
    if (seqStr(verse) === seqStr(chorus)) {
      const iv = romanToChord(s.key.minor ? 'bVI' : 'IV', s.key, s.power), vi = romanToChord(s.key.minor ? 'iv' : 'vi', s.key, s.power);
      add('idee', `Strophe und Refrain haben exakt dieselben Akkorde. Das geht (viele Punk-Songs machen das), dann muss der Kontrast über Beat, Gitarre und Melodie kommen. Für mehr Kontrast: Refrain mit ${iv} (${s.key.minor ? 'bVI' : 'IV'}) oder ${vi} (${s.key.minor ? 'iv' : 'vi'}) beginnen.`, chorus);
    } else add('ok', 'Strophe und Refrain unterscheiden sich in den Akkorden. Gut, das gibt dem Refrain ein eigenes Gesicht.');
    const rv = roms(verse), rc = roms(chorus);
    if (rv[0] === tonic && rc[0] === tonic && seqStr(verse) !== seqStr(chorus)) add('idee', `Strophe und Refrain starten beide auf der Tonika (${tonic}). Startet der Refrain auf einer anderen Stufe (z. B. ${s.key.minor ? 'bVI oder bIII' : 'IV oder vi'}), wirkt er wie ein Sprung nach vorn.`, chorus);
  }
  // 2 Übergänge: endet der Teil vor dem Refrain offen?
  order.forEach((p, i) => {
    const next = order[i + 1]; if (!next || next.type !== 'refrain' || p.type === 'refrain') return;
    const last = p.chords.map(firstChord).filter(Boolean).slice(-1)[0]; if (!last) return;
    const r = romanOf(last, keyOf(s, p)).replace(/[57°]$/, '');
    if (r === tonic) add(p.type === 'prechorus' ? 'warn' : 'idee', `${nm(p)} endet auf der Tonika (${last}) direkt vor dem Refrain. Das fühlt sich an wie „angekommen“, der Refrain verliert Sog. Probier im letzten Takt die ${s.key.minor ? 'bVII oder V' : 'V'} (${romanToChord(s.key.minor ? 'bVII' : 'V', s.key, s.power)}): Dann will das Ohr unbedingt weiter.`, p);
    else if (['V', 'bVII', 'IV', 'v', 'bVI', 'iv'].includes(r)) add('ok', `${nm(p)} endet auf ${r} (${last}) und zieht damit schön in den Refrain.`);
  });
  // 3 Bridge
  if (bridge && bridge.chords.some(Boolean)) {
    if ((verse && seqStr(bridge) === seqStr(verse)) || (chorus && seqStr(bridge) === seqStr(chorus))) add('idee', `Die Bridge hat dieselben Akkorde wie ${verse && seqStr(bridge) === seqStr(verse) ? 'die Strophe' : 'der Refrain'}. Eine Bridge lebt vom Kontrast: Probier den Start auf ${s.key.minor ? 'iv oder bIII' : 'vi oder IV'}, einen Halftime-Beat oder einen Breakdown.`, bridge);
    else add('ok', 'Die Bridge bringt neue Akkorde. Genau dafür ist sie da.');
  } else if (order.length >= 5 && !bridge) add('idee', 'Der Song hat keine Bridge. Kein Muss, aber nach dem zweiten Refrain sorgt ein Kontrast-Teil (neue Akkorde, anderer Beat) dafür, dass der letzte Refrain doppelt knallt.');
  // 4 Schluss
  const lastP = order[order.length - 1]; if (lastP) { const lc = lastP.chords.map(firstChord).filter(Boolean).slice(-1)[0]; if (lc) { const r = romanOf(lc, keyOf(s, lastP)).replace(/[57°]$/, ''); if (r !== tonic) add('idee', `Der Song endet auf ${lc} (Stufe ${r}), nicht auf der Tonika. Das klingt nach offenem Ende. Wenn das gewollt ist: stark! Sonst im letzten Takt ${romanToChord(tonic, keyOf(s, lastP), s.power)} spielen.`, lastP); else add('ok', 'Der Song endet auf der Tonika, also „zu Hause“. Klingt abgeschlossen.'); } }
  // 5 Fremde Akkorde & 6 Stillstand & Taktzahl
  s.parts.forEach(p => {
    const k = keyOf(s, p); const ok = new Set([...diatonic(k).map(d => d.r.replace('°', '')), ...ROCK_EXTRA[k.minor ? 'minor' : 'major']]);
    p.chords.forEach((c, b) => AU.barChords(c).forEach(x => { const r = romanOf(x, k).replace(/[57°]$/, ''); if (!ok.has(r)) add('warn', `${nm(p)}, Takt ${b + 1}: ${x} (Stufe ${r}) liegt außerhalb von ${keyName(k)}. Das klingt überraschend. Wenn's Absicht ist: super. Sonst passt vielleicht ${nearestDia(x, k, s.power)} besser.`, p); }));
    const uniq = new Set(p.chords.map(firstChord).filter(Boolean));
    if (uniq.size === 1 && p.bars >= 4 && s.genre !== 'numetal' && p.type !== 'intro' && p.type !== 'outro' && p.type !== 'breakdown') add('idee', `${nm(p)} bleibt ${p.bars} Takte auf einem Akkord. Das kann hypnotisch wirken, oft hilft aber ein Wechsel nach 2–4 Takten.`, p);
    if (p.bars % 2 === 1 && p.bars > 1) add('idee', `${nm(p)} hat ${p.bars} Takte, eine ungerade Zahl. Das ist entweder eine Stolperfalle oder ein bewusstes Stilmittel.`, p);
  });
  // 7 Energie Strophe → Refrain
  if (verse && chorus) {
    const tv = TONE[(verse.gtr || {}).tone] ?? 2, tc = TONE[(chorus.gtr || {}).tone] ?? 2;
    const mv = MUTED.includes((verse.gtr || {}).pat), mc = MUTED.includes((chorus.gtr || {}).pat);
    if (tc < tv) add('warn', 'Die Gitarre klingt im Refrain cleaner als in der Strophe. Normalerweise wird der Refrain lauter und größer. Unter Musik → Gitarren-Klang tauschen?', chorus);
    else if (mv && !mc) add('ok', 'Strophe gedämpft (Palm Mute), Refrain offen: der klassische Energie-Sprung. Läuft.');
    else if (mv && mc) add('idee', 'Strophe und Refrain sind beide gedämpft gespielt. Spiel den Refrain offen (z. B. „Punk-Achtel“), dann geht er richtig auf.', chorus);
    if ((verse.drum || {}).pat === (chorus.drum || {}).pat) add('idee', 'Strophe und Refrain haben denselben Beat. Ein Wechsel, z. B. auf Crash statt HiHat oder ein Polka-Beat, lässt den Refrain größer wirken.', chorus);
    const avg = p => (p.mel || []).length ? p.mel.reduce((a, n) => a + n.m, 0) / p.mel.length : null;
    const av = avg(verse), ac = avg(chorus);
    if (av != null && ac != null) { if (ac <= av) add('idee', `Die Refrain-Melodie liegt im Schnitt nicht höher als die Strophe (${midiName(Math.round(ac))} gegenüber ${midiName(Math.round(av))}). Ein paar Töne höher wirkt hymnischer.`, chorus); else add('ok', 'Die Refrain-Melodie liegt höher als die Strophe. So muss das!'); }
    if (chorus.lyrics && s.title && !/^(neuer song|ohne titel|beispielsong|aus idee)$/i.test(s.title) && !chorus.lyrics.toLowerCase().includes(s.title.toLowerCase().split(/\s+/)[0])) add('idee', `Der Songtitel „${s.title}“ taucht im Refrain nicht auf. Viele Hits verstecken den Titel in der Hook, dann bleibt er hängen.`, chorus);
  }
  // 8 Tempo
  const R = { punk: [150, 210], poppunk: [160, 240], rock: [95, 150], grunge: [85, 140], numetal: [80, 115], ballade: [55, 90] }[s.genre];
  if (R && (s.bpm < R[0] || s.bpm > R[1])) add('idee', `${s.bpm} BPM ist für ${GENRES[s.genre]} ungewöhnlich (typisch ${R[0]}–${R[1]}). Kann gerade deshalb spannend sein.`);
  // 9 Tonart-Sprung vorhanden?
  if (chorus && !s.parts.some(p => p.key) && order.filter(p => p.type === 'refrain').length >= 2) add('idee', 'Tipp für den Schluss: Den letzten Refrain eine Stufe höher spielen (Tonart-Sprung). Das gibt am Ende nochmal einen Kick. Knopf unten.', null, 'kc');
  const rank = { warn: 0, idee: 1, ok: 2 }; return H.sort((a, b) => rank[a.lvl] - rank[b.lvl]);
}
function nearestDia(ch, key, power) { const p = parseChord(ch); let best = null; diatonic(key).forEach(d => { const q = parseChord(d.c); const dist = Math.min(md(q.root - p.root), md(p.root - q.root)); if (!best || dist < best.d) best = { d: dist, c: power ? toPower(d.c) : d.c }; }); return best ? best.c : ch; }

// ---------- Tonart-Sprung: letzten Refrain höher ----------
function keyChange(s, semis, pivot) {
  s.arr = s.arr && s.arr.length ? s.arr : s.parts.map(p => p.id);
  let idx = -1; s.arr.forEach((id, i) => { const p = s.parts.find(x => x.id === id); if (p && p.type === 'refrain') idx = i; });
  if (idx < 0) return null;
  const src = s.parts.find(x => x.id === s.arr[idx]); const nk = { root: md(s.key.root + semis), minor: s.key.minor }; const fl = useFlats(nk.root, nk.minor);
  const np = JSON.parse(JSON.stringify(src)); np.id = uid(); np.name = 'Refrain ↑' + (semis === 1 ? '½' : '1'); np.key = nk;
  np.chords = src.chords.map(c => AU.barChords(c).map(x => transposeChord(x, semis, fl)).join(' ')); np.mel = (src.mel || []).map(n => ({ ...n, m: n.m + semis }));
  s.parts.push(np); s.arr[idx] = np.id;
  // Alles danach (z. B. Outro) bleibt in der neuen Tonart
  for (let j = idx + 1; j < s.arr.length; j++) {
    const q = s.parts.find(x => x.id === s.arr[j]); if (!q || q.key) continue;
    const c = JSON.parse(JSON.stringify(q)); c.id = uid(); c.name = q.name + ' (hoch)'; c.key = nk;
    c.chords = q.chords.map(x => AU.barChords(x).map(y => transposeChord(y, semis, fl)).join(' ')); c.mel = (q.mel || []).map(n => ({ ...n, m: n.m + semis }));
    s.parts.push(c); s.arr[j] = c.id;
  }
  if (pivot) {
    const dom = romanToChord(nk.minor ? 'V' : 'V', nk, s.power);
    const a = { id: uid(), type: 'bridge', name: 'Anlauf', bars: 1, chords: [dom], lyrics: '', mel: [], riff: '', ...partDefaults('prechorus', s.genre), ov: { 0: { f: { id: 'snare16', at: 8 } } } };
    s.parts.push(a); s.arr.splice(idx, 0, a.id);
  }
  return np;
}

// ---------- Melodie-Bausteine (Motive): Form fest, Töne passen sich an Akkord, Tonart und Lage an ----------
// d = Längen in 16teln, s = Tonleiterschritte relativ zum Startton, a = Startton im Akkord (0 Grundton, 1 Terz, 2 Quinte), r = Pause am Anfang
const MOTIFS = [
  { id: 'wdh', n: 'Tonwiederholung', tag: 'Ramones', w: 'Ein Ton, immer wieder, dann ein kleiner Schritt. Simpel, aber brennt sich ein. Viele Punk-Hooks funktionieren so.', a: 2, d: [2, 2, 2, 2, 2, 2, 4], s: [0, 0, 0, 0, 0, 0, -1] },
  { id: 'ruf', n: 'Schlachtruf', tag: 'Ramones', w: 'Drei kurze, laute Töne auf demselben Ton, wie ein Ruf. Für Chants und Gang-Vocals.', a: 0, d: [4, 4, 8], s: [0, 0, 0], hi: 1 },
  { id: 'hoch', n: 'Treppe nach oben', tag: 'Refrain', w: 'Stufe für Stufe aufwärts zur langen Note. Perfekt für den Refrain-Anfang: Das Ohr spürt, dass es jetzt losgeht.', a: 0, d: [2, 2, 2, 2, 8], s: [0, 1, 2, 3, 4] },
  { id: 'runter', n: 'Treppe nach unten', tag: 'Strophe', w: 'Stufenweise abwärts. Klingt erzählend und entspannt, gut für Strophen-Enden.', a: 2, d: [2, 2, 2, 2, 8], s: [0, -1, -2, -3, -4] },
  { id: 'frage', n: 'Frage', tag: 'Zeile 1', w: 'Endet oben und offen. Das Ohr wartet auf eine Antwort. Kombiniere sie mit „Antwort“.', a: 0, d: [2, 2, 2, 2, 4, 4], s: [0, 1, 0, 2, 3, 4] },
  { id: 'antwort', n: 'Antwort', tag: 'Zeile 2', w: 'Kommt von oben und landet sicher auf dem Grundton. Fühlt sich an wie „Punkt“.', a: 2, d: [2, 2, 2, 2, 8], s: [2, 1, 0, -1, -2], fitEnd: 1 },
  { id: 'seufzer', n: 'Girl-Group-Seufzer', tag: 'Liebeslied', w: 'Ein Ton über dem Ziel, dann sanft nach unten aufgelöst. Typisch für 60er-Liebeslieder und Ramones-Balladen.', a: 1, d: [4, 2, 2, 8], s: [0, 0, 1, 0] },
  { id: 'sprung', n: 'Sprung & Fall', tag: 'Refrain', w: 'Großer Sprung nach oben, dann Schritt zurück. Wirkt emotional und groß, ideal für die Hook-Zeile.', a: 0, d: [4, 4, 8], s: [0, 4, 3] },
  { id: 'pendel', n: 'Pendel', tag: 'Strophe', w: 'Zwei Nachbartöne im Wechsel. Gut für schnelle, viele Silben, fast schon gerappt.', a: 1, d: [2, 2, 2, 2, 2, 2, 2, 2], s: [0, 1, 0, 1, 0, 1, 0, -1] },
  { id: 'synk', n: 'Synkope', tag: 'Groove', w: 'Startet neben dem Schlag und schiebt nach vorn. Bringt Swing in eine gerade Punk-Strophe.', a: 0, r: 2, d: [2, 4, 2, 6], s: [0, 0, 1, 0] },
  { id: 'arp', n: 'Akkord rauf', tag: 'Hook', w: 'Die Töne des Akkords nacheinander nach oben. Passt garantiert und klingt nach Fanfare.', a: 0, d: [4, 4, 4, 4], arp: [0, 1, 2, 3] },
  { id: 'huepf', n: 'Bubblegum-Hüpfer', tag: 'Bubblegum', w: 'Springt in Terzen hin und her. Fröhlich, kindlich, sofort mitsingbar.', a: 0, d: [2, 2, 4, 2, 2, 4], s: [0, 2, 0, 2, 4, 2] },
  { id: 'lang', n: 'Lange Note', tag: 'Zeilenende', w: 'Ein langer, gehaltener Ton auf der Terz. Gibt dem Sänger Raum und der Zeile ein Gefühl.', a: 1, d: [16], s: [0] },
  { id: 'dowop', n: 'Doo-Wop-Kette', tag: 'Liebeslied', w: 'Kurz-kurz-lang mit kleinem Bogen. 50er-Romantik, wie aus der Jukebox.', a: 2, d: [2, 2, 4, 2, 2, 4], s: [0, 0, 1, 0, -1, -2] }
];
// Motiv in echte Töne umrechnen
function realizeMotif(m, { key, chordAt, start, center = 62, mirror = false, oct = 0 }) {
  const sc = scalePCs(key); const lo = center - 12, hi = center + 12;
  const ch0 = chordAt(start + (m.r || 0)); const pcs0 = ch0 ? chordPCs(ch0) : [key.root];
  const p0 = parseChord(ch0); const want = p0 ? md(p0.root + [0, p0.q === 'm' || (p0.q === '5' && !sc.includes(md(p0.root + 4))) ? 3 : 4, 7][m.a || 0]) : key.root;
  let anchor = null; for (let x = lo; x <= hi; x++) if (md(x) === want && (anchor == null || Math.abs(x - (center + (m.hi ? 5 : 0))) < Math.abs(anchor - (center + (m.hi ? 5 : 0))))) anchor = x;
  if (anchor == null) anchor = center; anchor += oct * 12;
  const step = (base, n) => { let x = base, k = 0; const dir = Math.sign(n); while (k < Math.abs(n)) { x += dir; if (sc.includes(md(x))) k++; } return x; };
  const notes = []; let t = start + (m.r || 0);
  m.d.forEach((d, i) => {
    let mm;
    if (m.arp) { const cpcs = pcs0.length ? pcs0.slice().sort((a, b) => md(a - want) - md(b - want)) : [want]; const idx = m.arp[i]; const pc = cpcs[idx % cpcs.length]; mm = anchor + md(pc - want) + (idx >= cpcs.length ? 12 : 0); }
    else mm = step(anchor, (mirror ? -1 : 1) * m.s[i]);
    // auf schweren Zählzeiten und am Ende: an den Akkord anpassen
    const ch = chordAt(t); const cp = ch ? chordPCs(ch) : [];
    const last = i === m.d.length - 1;
    if (cp.length && (t % 4 === 0 || (last && m.fitEnd)) && !cp.includes(md(mm))) { for (const dd of [1, -1, 2, -2]) { if (cp.includes(md(mm + dd))) { mm += dd; break; } } }
    if (last && m.fitEnd && cp.length) { const r = parseChord(ch); if (r) { let best = mm; for (const dd of [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5]) if (md(mm + dd) === r.root) { best = mm + dd; break; } mm = best; } }
    notes.push({ t, d, m: mm }); t += d;
  });
  return notes;
}
function motifSVG(m, w = 70, h = 26) {
  const v = m.arp ? m.arp.map(x => x * 2) : m.s; const mn = Math.min(...v), mx = Math.max(...v); const tot = m.d.reduce((a, b) => a + b, 0) + (m.r || 0);
  let t = m.r || 0; const pts = []; m.d.forEach((d, i) => { const y = mx === mn ? h / 2 : h - 3 - (v[i] - mn) / (mx - mn) * (h - 6); pts.push(`<rect x="${(t / tot * (w - 2)).toFixed(1)}" y="${(y - 2).toFixed(1)}" width="${Math.max(2, d / tot * (w - 2) - 1).toFixed(1)}" height="4" rx="1" fill="#f2c94c"/>`); t += d; });
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><rect width="${w}" height="${h}" rx="4" fill="#232527"/>${pts.join('')}</svg>`;
}
