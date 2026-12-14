// Krachkladde – Ramones-Builder: Baupläne nach Lieblingssongs, Ramones-Mixer, Zufalls-Song, Ramones-Kiste für Texte
// Die Akkordfolgen sind analysiert, die Texte sind NICHT übernommen: alle Text-Bausteine sind eigene, im Geist der Band.
'use strict';
const RAM = (() => {
  const TYP = { kracher: '⚡ Schneller Punk-Kracher', bubble: '🏖 Bubblegum & Surf', liebe: '💘 Liebeslied & Ballade', duester: '🦇 Düster & politisch' };
  // Teil-Vorlagen: Sound pro Song-Typ (Johnny: volle Barré-Akkorde, nur Downstrokes; Dee Dee: Achtel-Bass; Tommy/Marky: gerade Achtel)
  const SOUND = {
    kracher: { drum: 'ramones', drumC: 'punk2', gtr: 'achtel', tone: 'dist', bass: 'achtel' },
    bubble: { drum: 'ramones', drumC: 'ramones', gtr: 'achtel', tone: 'dist', bass: 'achtel' },
    liebe: { drum: 'spector', drumC: 'spector', gtr: 'achtel', tone: 'crunch', bass: 'achtel' },
    duester: { drum: 'rock1', drumC: 'ramones', gtr: 'achtel', tone: 'dist', bass: 'achtel' }
  };
  // ---------- Baupläne: Akkorde in der Original-Tonart (Leerzeichen = halber Takt), werden in jede Tonart verschoben ----------
  const BP = [
    { id: 'blitz', song: 'Blitzkrieg Bop', typ: 'kracher', key: { root: 9, minor: false }, bpm: 178,
      w: 'Fast nur I, IV und V, Takt für Takt im Wechsel „I | IV V“. Der Trick steckt in der Bridge: Dort taucht die II als Dur-Akkord auf (H-Dur in A-Dur). Das ist eine Zwischendominante, sie zeigt auf die V und macht den Rückweg spannend. Dazu ein Breakdown nur mit Drums und Rufen – perfekt für einen eigenen Schlachtruf.',
      parts: [
        { k: 'intro', type: 'intro', n: 'Intro', c: ['A', 'D E', 'A', 'D E', 'A', 'D E', 'A D', 'A'] },
        { k: 'chant', type: 'breakdown', n: 'Schlachtruf', c: ['A', 'A', 'A', 'A'], ov: { 0: { x: 'drums', c: 1 }, 1: { x: 'drums' }, 2: { x: 'drums' }, 3: { x: 'drums', f: { id: 'snare8', at: 8 } } }, tip: 'Hier kommt dein eigener Schlachtruf: 2–4 Silben, gerufen, viermal.' },
        { k: 'v1', type: 'strophe', n: 'Strophe 1', c: ['A', 'D E', 'A', 'D E', 'A', 'D E', 'A D', 'A'] },
        { k: 'v2', type: 'strophe', n: 'Strophe 2', c: ['A', 'D E', 'A', 'D E', 'A', 'D E', 'A D', 'A'] },
        { k: 'br', type: 'bridge', n: 'Bridge', c: ['D', 'D', 'A', 'A', 'D', 'A', 'B', 'D E'] }
      ], arr: ['intro', 'chant', 'v1', 'v2', 'br', 'v1', 'chant', 'v2', 'br', 'v1'] },
    { id: 'rockaway', song: 'Rockaway Beach', typ: 'bubble', key: { root: 9, minor: false }, bpm: 172,
      w: 'Sonniger Surf-Punk in A-Dur. Das Intro rutscht chromatisch von der III auf die IV (C# → D), das zieht sofort rein. Strophe und Refrain leben von I und IV, der Refrain endet auf der V. Das Highlight ist das Zwischenspiel: G – D – F – C, also bVII – IV – bVI – bIII. Eine Kette aus „geliehenen“ Akkorden, die nach Beach Boys auf Speed klingt.',
      parts: [
        { k: 'intro', type: 'intro', n: 'Intro', c: ['C# D', 'C# D', 'C# D', 'C# D'] },
        { k: 'v', type: 'strophe', n: 'Strophe', c: ['A', 'A', 'A', 'A', 'D', 'D', 'D', 'A'] },
        { k: 'mid', type: 'bridge', n: 'Zwischenspiel', c: ['G D', 'F C', 'G D', 'F C', 'D', 'A'], ov: { 5: { x: 'stop' } } },
        { k: 'ch', type: 'refrain', n: 'Refrain', c: ['A', 'D', 'A', 'E', 'A', 'D', 'A', 'E'], drumC: true }
      ], arr: ['intro', 'v', 'mid', 'ch', 'v', 'mid', 'ch', 'ch'] },
    { id: 'sedated', song: 'I Wanna Be Sedated', typ: 'kracher', key: { root: 4, minor: false }, bpm: 160,
      w: 'Die Strophe pendelt nur zwischen I und IV, der Refrain-Hook landet immer auf „IV → I“. Der Mittelteil wechselt V und I und baut so Spannung auf. Am Ende kommt der Ramones-Klassiker: Alles springt einen Ganzton höher, ohne Ankündigung. Plötzlich wirkt der Song nochmal frisch.',
      parts: [
        { k: 'intro', type: 'intro', n: 'Intro', c: ['E', 'E', 'E', 'E'] },
        { k: 'v', type: 'strophe', n: 'Strophe', c: ['E', 'E', 'A', 'E', 'E', 'E', 'A', 'E'] },
        { k: 'mid', type: 'prechorus', n: 'Mittelteil', c: ['B', 'E', 'B', 'E', 'B', 'E', 'A', 'B'] },
        { k: 'solo', type: 'solo', n: 'Instrumental', c: ['E', 'A', 'B', 'E', 'E', 'A', 'B', 'E'] }
      ], arr: ['intro', 'v', 'mid', 'v', 'mid', 'v', 'solo', 'v'], kc: 2 },
    { id: 'pet', song: 'Pet Sematary', typ: 'duester', key: { root: 2, minor: true }, bpm: 148,
      w: 'Moll und Gänsehaut: Die Strophe kreist um i – bVII – bIII (Dm – C – F), der Refrain steigt mit i – bIII – bVII – bVI (Dm – F – C – Bb) zur großen Hymne auf. Gespielt eher als Rock-Ballade mit gezupften Akkorden in der Strophe und vollen Akkorden im Refrain. Horror-Film-Stimmung, aber mitsingbar.',
      parts: [
        { k: 'intro', type: 'intro', n: 'Intro', c: ['Dm', 'C F', 'Dm', 'C F'], gtr: 'arp', tone: 'clean' },
        { k: 'v', type: 'strophe', n: 'Strophe', c: ['Dm', 'C F', 'Dm', 'C F', 'Dm', 'C F', 'Dm', 'C F'], gtr: 'arp', tone: 'clean', drum: 'bal1' },
        { k: 'ch', type: 'refrain', n: 'Refrain', c: ['Dm', 'F', 'C', 'Bb', 'Dm', 'C', 'Bb', 'C'], drumC: true },
        { k: 'out', type: 'outro', n: 'Outro', c: ['Dm', 'C', 'Bb', 'Dm'] }
      ], arr: ['intro', 'v', 'ch', 'v', 'ch', 'ch', 'out'] },
    { id: 'bonzo', song: 'Bonzo Goes to Bitburg', typ: 'duester', key: { root: 7, minor: false }, bpm: 138,
      w: 'Politische Wut, aber in Dur: Das Intro steht auf I – bVII – IV – Isus4 (G – F – C – Gsus4), der Refrain dreht die Reihenfolge auf IV – I – bVII (C – G – F). Die bVII gibt diesen typischen 80er-Hymnen-Klang. In der Strophe kommt die II (A) als Dur-Akkord dazu. Am Schluss geht alles einen Ganzton hoch (D – A – G). Ideal für einen Song mit „Ah-na-na“-Chor und einer klaren Haltung.',
      parts: [
        { k: 'intro', type: 'intro', n: 'Intro', c: ['G', 'F', 'C', 'Gsus4'], tone: 'crunch' },
        { k: 'v', type: 'strophe', n: 'Strophe', c: ['A', 'G F', 'A', 'G F', 'A', 'G F', 'A', 'G'] },
        { k: 'ch', type: 'refrain', n: 'Refrain', c: ['C G', 'F', 'C G', 'F', 'C G', 'F', 'C G', 'F'], drumC: true },
        { k: 'br', type: 'bridge', n: 'Bridge', c: ['D', 'D', 'A', 'A', 'G', 'G', 'G', 'G'] }
      ], arr: ['intro', 'v', 'ch', 'v', 'ch', 'br', 'ch', 'ch'], kc: 2 },
    { id: 'mymy', song: 'My-My Kind of a Girl', typ: 'liebe', key: { root: 4, minor: false }, bpm: 128,
      w: 'Verliebt mit Girl-Group-Wurzeln: Die Strophe fährt die schlichteste Runde der Welt, I – IV – V (E – A – B), und jede Zeile endet im selben Hook. Der Refrain beginnt auf der V und löst zur I auf. Gespielt mit dem Spector-Beat (bum, ba-bum, KRACH) und weniger Verzerrung. Joey als Crooner statt Schreihals.',
      parts: [
        { k: 'intro', type: 'intro', n: 'Intro', c: ['E', 'A', 'B', 'B'] },
        { k: 'v', type: 'strophe', n: 'Strophe', c: ['E', 'A', 'B', 'B', 'E', 'A', 'B', 'E'] },
        { k: 'ch', type: 'refrain', n: 'Refrain', c: ['B', 'B', 'E', 'E', 'A', 'B', 'E', 'E'], drumC: true }
      ], arr: ['intro', 'v', 'v', 'ch', 'v', 'ch', 'ch'] },
    { id: '711', song: '7-11', typ: 'liebe', key: { root: 0, minor: false }, bpm: 150,
      w: 'Eine kleine Liebesgeschichte mit absteigendem Bass: C – C/B – Am, also I – I mit H im Bass – vi. Der Bass läuft Stufe für Stufe runter, das klingt sehnsüchtig, fast wie ein 60er-Schlager. Dann geht es über IV – V (F – G) zum Refrain, der zwischen vi und I pendelt (Am – C). Schöne Vorlage für eine Geschichte mit Ort, Zeit und einem Ende, das wehtut.',
      parts: [
        { k: 'v', type: 'strophe', n: 'Strophe', c: ['C', 'C/B', 'Am', 'Am', 'C', 'C/B', 'Am', 'Am', 'F', 'G', 'F', 'G'] },
        { k: 'ch', type: 'refrain', n: 'Refrain', c: ['Am', 'C', 'Am', 'C', 'Am', 'C', 'G', 'G'], drumC: true },
        { k: 'out', type: 'outro', n: 'Outro', c: ['Am', 'C', 'G', 'C'] }
      ], arr: ['v', 'ch', 'v', 'ch', 'v', 'ch', 'out'] }
  ];
  // ---------- Bausteine für Mixer & Zufall (römisch, in jeder Tonart) ----------
  const MIX = {
    kracher: { v: [['I', 'I', 'IV', 'IV', 'I', 'I', 'V', 'V'], ['I', 'IV V', 'I', 'IV V', 'I', 'IV V', 'I IV', 'I'], ['I', 'bVII', 'IV', 'I', 'I', 'bVII', 'IV', 'V']], c: [['IV', 'IV', 'I', 'I', 'IV', 'IV', 'V', 'V'], ['I', 'IV', 'I', 'V', 'I', 'IV', 'V', 'I'], ['IV', 'V', 'I', 'vi', 'IV', 'V', 'I', 'I']], bpm: [165, 190], keys: [9, 4, 2, 7] },
    bubble: { v: [['I', 'vi', 'IV', 'V', 'I', 'vi', 'IV', 'V'], ['I', 'I', 'IV', 'IV', 'I', 'I', 'V', 'V']], c: [['I', 'IV', 'I', 'V', 'I', 'IV', 'I', 'V'], ['IV', 'V', 'I', 'vi', 'IV', 'V', 'I', 'I']], bpm: [150, 175], keys: [9, 4, 2] },
    liebe: { v: [['I', 'I/7', 'vi', 'vi', 'IV', 'V', 'IV', 'V'], ['I', 'IV', 'V', 'V', 'I', 'IV', 'V', 'I'], ['I', 'vi', 'IV', 'V', 'I', 'vi', 'IV', 'V']], c: [['vi', 'I', 'vi', 'I', 'IV', 'V', 'I', 'I'], ['V', 'V', 'I', 'I', 'IV', 'V', 'I', 'I']], bpm: [118, 150], keys: [4, 0, 9, 7] },
    duester: { minor: true, v: [['i', 'bVII bIII', 'i', 'bVII bIII', 'i', 'bVII bIII', 'i', 'bVII'], ['i', 'i', 'bVI', 'bVII', 'i', 'i', 'bVI', 'bVII']], c: [['i', 'bIII', 'bVII', 'bVI', 'i', 'bVII', 'bVI', 'bVII'], ['bVI', 'bVII', 'i', 'i', 'bVI', 'bVII', 'i', 'i']], bpm: [135, 175], keys: [2, 4, 9] }
  };
  const ZUTATEN = {
    sekdom: { n: 'Zwischendominante in der Bridge', w: 'Die II als Dur-Akkord, die auf die V zeigt (wie in Blitzkrieg Bop).' },
    chrom: { n: 'Chromatischer Anlauf im Intro', w: 'Halbton-Rutsche III → IV, zieht sofort rein (wie in Rockaway Beach).' },
    kette: { n: 'Zwischenspiel bVII – IV – bVI – bIII', w: 'Kette aus geliehenen Akkorden, Surf-Gefühl (wie in Rockaway Beach).' },
    chant: { n: 'Schlachtruf-Break', w: 'Vier Takte nur Drums + Crash zum Rufen.' },
    sprung: { n: 'Tonart-Sprung am Ende', w: 'Letzter Teil einen Ganzton höher (wie in I Wanna Be Sedated).' },
    stopp: { n: 'Stopp vor dem Refrain', w: 'Alle auf die 1, dann Stille. Danach knallt der Refrain doppelt.' },
    power: { n: 'Powerchords statt Barré', w: 'Johnny spielte meist volle Barré-Akkorde. Powerchords klingen härter und trockener.' }
  };
  const rr = a => a[Math.floor(Math.random() * a.length)];
  function chordOf(tok, key, power) {
    if (tok === 'I/7') { const c = romanToChord('I', key, false); return c + '/' + nn(key.root + 11, useFlats(key.root, key.minor)); }
    const c = romanToChord(tok, key, power); return c;
  }
  // Song-Objekt bauen
  function makeSong({ title, typ, key, bpm, parts, arr, kc, power }) {
    const S0 = SOUND[typ] || SOUND.kracher;
    const s = { id: uid(), title: title || 'Ramones-Song', status: 'idee', tags: ['Ramones'], folder: '', theme: '', lang: 'en', genre: 'punk', created: Date.now(), updated: Date.now(), key, bpm, tuning: 'Standard (E)', power: !!power, melInst: 'voice', parts: [], arr: [], versions: [], notes: '', ramones: typ };
    const ids = {};
    parts.forEach(P => {
      const isC = P.drumC || P.type === 'refrain';
      const p = { id: uid(), type: P.type, name: P.n, bars: P.c.length, chords: P.c.slice(), lyrics: '', mel: [], riff: '', bpl: 2,
        drum: { pat: P.drum || (isC ? S0.drumC : S0.drum), fill: 'teil' }, gtr: { pat: P.gtr || (P.type === 'solo' ? 'achtel' : S0.gtr), tone: P.tone || S0.tone }, bass: P.bass || S0.bass, ov: P.ov ? JSON.parse(JSON.stringify(P.ov)) : undefined };
      if (P.tip) p.lyrics = '';
      s.parts.push(p); ids[P.k] = p.id;
    });
    s.arr = arr.map(k => ids[k]).filter(Boolean);
    if (kc) jumpEnd(s, kc);
    return s;
  }
  // Letzten Teil (und alles danach) einen Ganzton höher
  function jumpEnd(s, semis) {
    const idx = s.arr.length - 1; const nk = { root: md(s.key.root + semis), minor: s.key.minor }; const fl = useFlats(nk.root, nk.minor);
    const src = s.parts.find(p => p.id === s.arr[idx]); if (!src) return;
    const c = JSON.parse(JSON.stringify(src)); c.id = uid(); c.name = src.name + ' ↑'; c.key = nk; c.chords = src.chords.map(x => AU.barChords(x).map(y => transposeChord(y, semis, fl)).join(' '));
    c.ov = Object.assign({}, c.ov || {}, { 0: Object.assign({}, (c.ov || {})[0] || {}, { c: 1 }) });
    s.parts.push(c); s.arr[idx] = c.id;
  }
  function fromBlueprint(b, root, power) {
    const delta = md(root - b.key.root); const key = { root, minor: b.key.minor }; const fl = useFlats(root, key.minor);
    const parts = b.parts.map(P => ({ ...P, c: P.c.map(x => AU.barChords(x).map(y => { const t = transposeChord(y, delta, fl); return power ? toPower(t.split('/')[0]) : t; }).join(' ')) }));
    const s = makeSong({ title: 'Mein Song im Stil von „' + b.song + '“', typ: b.typ, key, bpm: b.bpm, parts, arr: b.arr, kc: b.kc, power });
    s.notes = '🤘 Bauplan wie „' + b.song + '“\n' + b.w; return s;
  }
  function fromMixer({ typ, root, bpm, z }) {
    const M = MIX[typ]; const key = { root, minor: !!M.minor }; const power = !!z.power;
    const conv = arr => arr.map(b => b.split(' ').map(t => chordOf(t, key, power && t !== 'I/7')).join(' '));
    const V = rr(M.v), C = rr(M.c); const parts = [];
    const tonic = key.minor ? 'i' : 'I';
    parts.push({ k: 'intro', type: 'intro', n: 'Intro', c: z.chrom && !key.minor ? conv(['III IV', 'III IV', 'III IV', 'III IV']) : conv(C.slice(0, 4)) });
    if (z.chant) parts.push({ k: 'chant', type: 'breakdown', n: 'Schlachtruf', c: conv([tonic, tonic, tonic, tonic]), ov: { 0: { x: 'drums', c: 1 }, 1: { x: 'drums' }, 2: { x: 'drums' }, 3: { x: 'drums', f: { id: 'snare8', at: 8 } } } });
    const vc = conv(V); const vOv = z.stopp ? { [V.length - 1]: { x: 'stop' } } : undefined;
    parts.push({ k: 'v1', type: 'strophe', n: 'Strophe 1', c: vc, ov: vOv }); parts.push({ k: 'v2', type: 'strophe', n: 'Strophe 2', c: vc, ov: vOv });
    parts.push({ k: 'ch', type: 'refrain', n: 'Refrain', c: conv(C), drumC: true });
    let br = key.minor ? ['bVI', 'bVII', 'i', 'i', 'bVI', 'bVII', 'bVI', 'bVII'] : ['IV', 'IV', 'I', 'I', 'IV', 'I', z.sekdom ? 'II' : 'IV', 'V'];
    if (z.kette && !key.minor) br = ['bVII IV', 'bVI bIII', 'bVII IV', 'bVI bIII', 'IV', 'IV', z.sekdom ? 'II' : 'V', 'V'];
    parts.push({ k: 'br', type: 'bridge', n: 'Bridge', c: conv(br) });
    parts.push({ k: 'out', type: 'outro', n: 'Outro', c: conv([tonic, tonic]), ov: { 1: { x: 'stop' } } });
    const arr = ['intro', ...(z.chant ? ['chant'] : []), 'v1', 'ch', 'v2', 'ch', 'br', ...(z.chant ? ['chant'] : []), 'ch', 'out'];
    const s = makeSong({ title: 'Ramones-Song', typ, key, bpm, parts, arr, power });
    if (z.sprung) { const iOut = s.arr.length - 1; const outId = s.arr.pop(); jumpEnd(s, 2); const nk = s.parts.find(p => p.id === s.arr[s.arr.length - 1]).key; const o = s.parts.find(p => p.id === outId); const c = JSON.parse(JSON.stringify(o)); c.id = uid(); c.name = 'Outro ↑'; c.key = nk; c.chords = o.chords.map(x => transposeChord(x, 2, useFlats(nk.root, nk.minor))); s.parts.push(c); s.arr.push(c.id); }
    s.notes = '🤘 Ramones-Mixer: ' + TYP[typ] + '\nZutaten: ' + (Object.keys(z).filter(k => z[k]).map(k => ZUTATEN[k].n).join(', ') || 'pur');
    return s;
  }
  function random(typ) {
    typ = typ || rr(Object.keys(TYP)); const M = MIX[typ];
    const z = {}; Object.keys(ZUTATEN).forEach(k => { if (k !== 'power' && Math.random() < 0.35) z[k] = true; });
    if (typ === 'liebe') { delete z.chant; } if (M.minor) { delete z.chrom; delete z.kette; }
    const bpm = Math.round(M.bpm[0] + Math.random() * (M.bpm[1] - M.bpm[0]));
    const s = fromMixer({ typ, root: rr(M.keys), bpm, z }); const T = TEXT.titles(); s.title = T; return s;
  }

  // ---------- Ramones-Kiste: eigene Text-Bausteine (Englisch) ----------
  const TEXT = (() => {
    const THEMEN = {
      kracher: ['Nothing to do on a Saturday, and the whole street is asleep', 'Getting thrown out of somewhere, again', 'The TV is smarter than everyone in the room', 'A basement band that nobody wants to hear', 'Riding the subway to nowhere just to feel something', 'A hospital visit told like a cartoon', 'Being the weird kid and loving it', 'Your parents found your records', 'A comic-book monster moves in next door'],
      bubble: ['The first hot day of summer and a ride to the beach', 'A transistor radio playing your favorite song', 'Roller rink, cheap soda, bright lights', 'Sunburn, saltwater and a girl on the boardwalk', 'Chewing gum and doing absolutely nothing', 'A road trip in a car that barely runs', 'The ice cream truck as a holy event'],
      liebe: ['You saw her at a very specific place (arcade, record store, laundromat)', 'Too shy to say it, so you write a song instead', 'She is the only one you think about, even in class', 'Waiting by the phone that never rings', 'You were young, in love, and it went wrong', 'Prom night for two outsiders', 'A love letter written on the back of a flyer'],
      duester: ['A horror movie that feels too real', 'Zombies in the shopping mall', 'A politician shaking hands on TV while everything burns', 'The news makes you sick, so you turn it up louder', 'A cemetery at midnight, and you are not scared', 'Fallout shelter party', 'Someone hides behind politics and you call it out']
    };
    const HOOKS = [
      ['Name-Hook', 'Name + „is a“ + Wort. Kurz, frech, wiederholbar. Beispiel-Muster: „Debbie is a ___“.'],
      ['Ich-will-Hook', '„I wanna …“ / „I don’t wanna …“ + absurdes oder trauriges Ende. Typisch Ramones: das Wollen ist größer als der Grund.'],
      ['Orts-Hook', 'Ein Ortsname, zweimal gerufen, dann der Rest der Zeile. Der Ort wird zur Sehnsucht.'],
      ['Schlachtruf', 'Zwei bis vier Silben, gerufen, viermal hintereinander. Funktioniert über dem Drum-Break.'],
      ['Silben-Chor', '„Oh-oh“, „Ba-ba-ba“ oder „Na-na-na“ als Antwort auf jede Zeile, Girl-Group-Style.'],
      ['Countdown', 'Zahlen oder Uhrzeit als Hook: Zeitdruck, ohne es zu erklären.'],
      ['Frage-Hook', '„Do you wanna …?“ / „Can I …?“ Unschuldige Frage, die im Refrain immer wieder kommt.']
    ];
    const NAMES = ['Debbie', 'Linda', 'Ronnie', 'Cindy', 'Peggy', 'Annie', 'Tina', 'Marie', 'Donna', 'Betty', 'Joanie', 'Lulu', 'Frankie', 'Eddie', 'Mickey', 'Vinnie'];
    const PLACES = ['Queens', 'the boardwalk', 'Coney Island', 'the Bowery', '8th Avenue', 'the parking lot', 'the laundromat', 'the drive-in', 'the arcade', 'the basement', 'the subway', 'the corner store', 'the roller rink', 'the bus stop', 'Route 9'];
    const THINGS = ['leather jacket', 'sneakers', 'transistor radio', 'comic book', 'bubble gum', 'cheap guitar', 'TV set', 'pinball machine', 'jukebox', 'switchblade comb', 'monster mask', 'surfboard', 'soda can', 'phone booth', 'motorbike'];
    const VERBS = ['dance', 'run', 'hitch a ride', 'go insane', 'get away', 'hang around', 'shout', 'scream', 'jump', 'drive', 'hide', 'surf', 'pogo', 'freak out'];
    const ADJ = ['teenage', 'crazy', 'lonely', 'cretin', 'happy', 'mental', 'psycho', 'little', 'lazy', 'nervous', 'electric', 'radioactive'];
    const NOUNS = ['lobotomy', 'heartache', 'summer', 'zombie', 'kitten', 'riot', 'radio', 'nightmare', 'holiday', 'blackout', 'jukebox', 'commando', 'lollipop', 'mutant'];
    const RHYMES = [['go', 'know', 'show', 'slow', 'no', 'radio'], ['night', 'right', 'fight', 'light', 'tonight', 'alright'], ['town', 'down', 'around', 'clown', 'sound', 'ground'], ['brain', 'insane', 'plane', 'train', 'rain', 'again'], ['girl', 'world', 'twirl', 'pearl'], ['beach', 'reach', 'each', 'speech'], ['fun', 'sun', 'run', 'done', 'one', 'gun'], ['me', 'TV', 'be', 'free', 'see', 'agree'], ['heart', 'start', 'apart', 'part', 'smart'], ['day', 'away', 'stay', 'okay', 'play', 'say']];
    const TPL = [() => 'I Wanna ' + rr(VERBS).replace(/^./, c => c.toUpperCase()), () => 'I Don’t Wanna ' + rr(['Go Home', 'Grow Up', 'Wake Up', 'Work Today', 'Be Good', 'Hear It']), () => rr(NAMES) + ' Is a ' + rr(['Mutant', 'Zombie', 'Surfer', 'Rebel', 'Cretin', 'Rocket']), () => rr(ADJ).replace(/^./, c => c.toUpperCase()) + ' ' + rr(NOUNS).replace(/^./, c => c.toUpperCase()), () => 'Do You Wanna ' + rr(['Surf', 'Pogo', 'Run Away', 'Go Out', 'Get Married']) + '?', () => rr(['Coney', 'Bowery', 'Subway', 'Basement', 'Arcade', 'Laundromat']) + ' ' + rr(['Hop', 'Shuffle', 'Twist', 'Bop', 'Stomp']), () => rr(PLACES).replace(/^the /, '').replace(/^./, c => c.toUpperCase()) + ' Blues', () => 'Gonna ' + rr(VERBS).replace(/^./, c => c.toUpperCase()) + ' Tonight'];
    const TIPS = ['Kurz halten: Ein Ramones-Song ist nach 2 bis 2½ Minuten vorbei.', 'Einfache Wörter, kurze Zeilen. Wenn es ein Kind mitsingen kann, passt es.', 'Der Refrain ist oft einfach der Titel, mehrmals gesungen.', 'Humor und Abgrund im selben Song. Ein ernstes Thema fröhlich erzählen.', 'Kein Gitarrensolo nötig. Ein Instrumental mit denselben Akkorden reicht.', 'Liebeslieder: konkret statt kitschig. Ein Ort, ein Gegenstand, ein Moment.', 'Mit „One, two, three, four!“ einzählen. Der Sticks-Einzähler im Arranger hilft.', 'Wiederholung ist kein Fehler, sondern das Konzept.'];
    return { THEMEN, HOOKS, NAMES, PLACES, THINGS, VERBS, ADJ, NOUNS, RHYMES, TIPS, titles: () => rr(TPL)() };
  })();

  // ---------- Oberfläche: Builder ----------
  function open() {
    let tab = 'bp';
    const sh = sheet('<div id="raB"></div>'); const box = $('#raB', sh.el);
    const z = {}; let typ = 'kracher', root = 9, bpm = 178;
    const keySel = (id, r) => `<select id="${id}" style="width:auto">${[9, 4, 2, 7, 0, 5, 11].map(i => `<option value="${i}" ${r === i ? 'selected' : ''}>${nn(i, useFlats(i, false))}</option>`).join('')}</select>`;
    const create = s => { AU.stop(); addSong(s); sh.close(); S.part = firstLyricPart(s).id; toast('One, two, three, four! Dein Song ist angelegt 🤘'); go('musik'); };
    const draw = () => {
      let h = `<h2>🤘 Ramones-Builder</h2><div class="tabs"><button class="${tab === 'bp' ? 'on' : ''}" data-t="bp">Bauplan</button><button class="${tab === 'mix' ? 'on' : ''}" data-t="mix">Mixer</button><button class="${tab === 'rnd' ? 'on' : ''}" data-t="rnd">Zufall</button></div>`;
      if (tab === 'bp') {
        h += `<p class="small mute">Wähle einen Song als Vorbild. Übernommen werden Akkordfolge, Aufbau, Tempo und Spielweise. Text und Melodie schreibst du selbst.</p>` + BP.map((b, i) => `<div class="card in"><div class="row nw"><b class="sp">„${esc(b.song)}“</b><span class="pill">${esc(TYP[b.typ].split(' ')[0])} ${b.bpm} BPM</span></div>
          <div class="small" style="margin:6px 0">${esc(b.w)}</div><div class="mini">Original in ${esc(keyName(b.key))}${b.kc ? ' · mit Tonart-Sprung' : ''}</div>
          <div class="row" style="margin-top:8px"><span class="small">Tonart:</span>${b.key.minor ? `<select data-k="${i}" style="width:auto">${[2, 4, 9, 7, 0].map(r => `<option value="${r}" ${r === b.key.root ? 'selected' : ''}>${nn(r, useFlats(r, true))}m</option>`).join('')}</select>` : keySel('k' + i, b.key.root).replace('<select', `<select data-k="${i}"`)}<button class="sm" data-pl="${i}">▶</button><button class="pri sm" data-mk="${i}">Song bauen</button></div></div>`).join('');
      }
      if (tab === 'mix') {
        h += `<p class="small mute">Stell dir deinen Ramones-Song aus typischen Zutaten zusammen.</p><label class="l">Song-Typ</label><div class="chips">${Object.entries(TYP).map(([k, v]) => `<button class="chip ${typ === k ? 'on' : ''}" data-typ="${k}">${v}</button>`).join('')}</div>
          <div class="g2"><div><label class="l">Tonart${MIX[typ].minor ? ' (Moll)' : ''}</label>${keySel('mxK', root)}</div><div><label class="l">Tempo: <b id="mxBv">${bpm}</b></label><input type="range" id="mxB" min="100" max="220" value="${bpm}"></div></div>
          <label class="l">Zutaten</label>${Object.entries(ZUTATEN).map(([k, v]) => `<label style="display:flex;gap:10px;align-items:flex-start;margin:8px 0"><input type="checkbox" data-z="${k}" ${z[k] ? 'checked' : ''} ${MIX[typ].minor && (k === 'chrom' || k === 'kette') ? 'disabled' : ''}><span><b class="small">${v.n}</b><br><span class="mini">${v.w}</span></span></label>`).join('')}
          <div class="row"><button class="sm" id="mxP">▶ Refrain anhören</button><span class="sp"></span><button class="pri" id="mxGo">Song bauen</button></div>`;
      }
      if (tab === 'rnd') h += `<p class="small mute">Ein Knopf, fertiges Gerüst im Ramones-Stil: Akkorde, Aufbau, Beat, Titelvorschlag. Du schreibst nur noch.</p><div class="g2">${Object.entries(TYP).map(([k, v]) => `<button data-rnd="${k}">${v}</button>`).join('')}</div><button class="pri" data-rnd="" style="width:100%;margin-top:8px;min-height:56px">🎲 Überrasch mich!</button>`;
      box.innerHTML = h;
      $$('[data-t]', box).forEach(b => b.addEventListener('click', () => { tab = b.dataset.t; AU.stop(); draw(); }));
      $$('[data-pl]', box).forEach(b => b.addEventListener('click', () => { const i = +b.dataset.pl; const s = fromBlueprint(BP[i], +$(`[data-k="${i}"]`, box).value, false); const p = s.parts.find(x => x.type === 'refrain') || s.parts.find(x => x.type === 'strophe'); AU.play(s, { mode: 'part', partId: p.id, loop: false }); }));
      $$('[data-mk]', box).forEach(b => b.addEventListener('click', () => { const i = +b.dataset.mk; create(fromBlueprint(BP[i], +$(`[data-k="${i}"]`, box).value, false)); }));
      $$('[data-typ]', box).forEach(b => b.addEventListener('click', () => { typ = b.dataset.typ; const M = MIX[typ]; root = M.keys[0]; bpm = Math.round((M.bpm[0] + M.bpm[1]) / 2); if (M.minor) { delete z.chrom; delete z.kette; } draw(); }));
      const mk = $('#mxK', box); mk && mk.addEventListener('change', () => root = +mk.value);
      const mb = $('#mxB', box); mb && mb.addEventListener('input', () => { bpm = +mb.value; $('#mxBv', box).textContent = bpm; });
      $$('[data-z]', box).forEach(c => c.addEventListener('change', () => { z[c.dataset.z] = c.checked; }));
      const mp = $('#mxP', box); mp && mp.addEventListener('click', () => { const s = fromMixer({ typ, root, bpm, z }); const p = s.parts.find(x => x.type === 'refrain'); AU.play(s, { mode: 'part', partId: p.id, loop: false }); });
      const mg = $('#mxGo', box); mg && mg.addEventListener('click', () => create(fromMixer({ typ, root, bpm, z })));
      $$('[data-rnd]', box).forEach(b => b.addEventListener('click', () => create(random(b.dataset.rnd || null))));
    };
    sh.onclose = () => AU.stop();
    draw();
  }
  // ---------- Ramones-Kiste im Texten-Bereich ----------
  function kit(s) {
    const typ = s.ramones || 'kracher'; let tab = 'themen';
    const sh = sheet('<div id="rkB"></div>'); const box = $('#rkB', sh.el);
    const chips = (L, cls = '') => `<div class="chips">${L.map(w => `<button class="chip ${cls}" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div>`;
    const draw = () => {
      let h = `<h2>🤘 Ramones-Kiste</h2><p class="mini">Eigene Bausteine im Geist der Band, keine Original-Texte. Antippen fügt ein.</p><div class="tabs">${[['themen', 'Themen'], ['titel', 'Titel'], ['hooks', 'Hooks'], ['woerter', 'Wörter'], ['reime', 'Reime'], ['tipps', 'Tipps']].map(([k, n]) => `<button class="${tab === k ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</div>`;
      if (tab === 'themen') h += Object.entries(TEXT.THEMEN).map(([k, L]) => `<details ${k === typ ? 'open' : ''}><summary>${TYP[k]}</summary>${L.map(t => `<div class="item" data-th="${esc(t)}"><span class="small sp">${esc(t)}</span><span class="mini">als Thema ›</span></div>`).join('')}</details>`).join('');
      if (tab === 'titel') h += `<div id="rkT">${chips(Array.from({ length: 10 }, () => TEXT.titles()), 'y')}</div><button class="sm" id="rkM">🎲 Neue Titel</button><p class="mini">Antippen = als Songtitel übernehmen.</p>`;
      if (tab === 'hooks') h += TEXT.HOOKS.map(([n, w]) => `<div class="hint why"><b>${esc(n)}</b><br><span class="small">${esc(w)}</span></div>`).join('');
      if (tab === 'woerter') h += `<label class="l">Namen</label>${chips(TEXT.NAMES)}<label class="l">Orte</label>${chips(TEXT.PLACES)}<label class="l">Dinge</label>${chips(TEXT.THINGS)}<label class="l">Tun</label>${chips(TEXT.VERBS)}<label class="l">Eigenschaften</label>${chips(TEXT.ADJ)}<label class="l">Wörter mit Wumms</label>${chips(TEXT.NOUNS)}`;
      if (tab === 'reime') h += `<p class="small mute">Einfache Reim-Familien, wie die Ramones sie lieben. Für mehr: 🔤 Reime.</p>` + TEXT.RHYMES.map(L => chips(L)).join('<div style="height:8px"></div>');
      if (tab === 'tipps') h += TEXT.TIPS.map(t => `<div class="hint">${esc(t)}</div>`).join('');
      box.innerHTML = h;
      $$('[data-t]', box).forEach(b => b.addEventListener('click', () => { tab = b.dataset.t; draw(); }));
      $$('[data-w]', box).forEach(b => b.addEventListener('click', () => { if (tab === 'titel') { s.title = b.dataset.w; touch(s); toast('Titel: ' + s.title); } else TX.insert(b.dataset.w); }));
      $$('[data-th]', box).forEach(b => b.addEventListener('click', () => { s.theme = b.dataset.th; touch(s, false); toast('Thema gemerkt'); }));
      const m = $('#rkM', box); m && m.addEventListener('click', draw);
    };
    draw();
  }
  return { open, kit, BP, TYP };
})();
