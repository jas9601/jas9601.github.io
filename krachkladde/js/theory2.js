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
