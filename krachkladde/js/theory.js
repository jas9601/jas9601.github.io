// Krachkladde – Musiktheorie: Töne, Akkorde, Tonarten, Stufen, Vorschläge, Griffe, Melodie-Skizzen
'use strict';
const SH = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FL = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const DE_NOTE = { 'B': 'H', 'Bb': 'B', 'A#': 'Ais' }; // nur für Erklärtexte
const pcOf = n => { const i = SH.indexOf(n); return i >= 0 ? i : FL.indexOf(n); };
const md = (a, n = 12) => ((a % n) + n) % n;

const SCALES = {
  major: { n: 'Dur', iv: [0, 2, 4, 5, 7, 9, 11] },
  minor: { n: 'Moll', iv: [0, 2, 3, 5, 7, 8, 10] },
  phrygian: { n: 'Phrygisch', iv: [0, 1, 3, 5, 7, 8, 10] },
  dorian: { n: 'Dorisch', iv: [0, 2, 3, 5, 7, 9, 10] },
  mixolydian: { n: 'Mixolydisch', iv: [0, 2, 4, 5, 7, 9, 10] }
};
const useFlats = (root, minor) => minor ? [2, 7, 0, 5, 10, 3].includes(root) : [5, 10, 3, 8, 1, 6].includes(root);
const nn = (pc, flats) => (flats ? FL : SH)[md(pc)];
const keyName = k => nn(k.root, useFlats(k.root, k.minor)) + (k.minor ? '-Moll' : '-Dur');
const keyShort = k => nn(k.root, useFlats(k.root, k.minor)) + (k.minor ? 'm' : '');

// ---------- Akkorde ----------
const QUAL = {
  '': { iv: [0, 4, 7], n: 'Dur' }, 'm': { iv: [0, 3, 7], n: 'Moll' }, '5': { iv: [0, 7], n: 'Powerchord' },
  'dim': { iv: [0, 3, 6], n: 'vermindert' }, 'sus2': { iv: [0, 2, 7], n: 'sus2' }, 'sus4': { iv: [0, 5, 7], n: 'sus4' },
  '7': { iv: [0, 4, 7, 10], n: 'Dominantsept' }, 'm7': { iv: [0, 3, 7, 10], n: 'Moll-Sept' }, 'maj7': { iv: [0, 4, 7, 11], n: 'Major-Sept' },
  'add9': { iv: [0, 4, 7, 2], n: 'add9' }, 'aug': { iv: [0, 4, 8], n: 'übermäßig' }, '6': { iv: [0, 4, 7, 9], n: 'Sext' }
};
function parseChord(s) {
  s = String(s || '').trim(); if (!s) return null;
  const m = s.match(/^([A-Ha-h])([#b♯♭]?)([^/]*)(?:\/([A-Ha-h][#b]?))?$/); if (!m) return null;
  let L = m[1].toUpperCase(); if (L === 'H') L = 'B';
  let root = pcOf(L); if (m[2] === '#' || m[2] === '♯') root++; if (m[2] === 'b' || m[2] === '♭') root--;
  let q = m[3].replace(/^min/, 'm').replace(/^maj$/, '').replace(/^moll$/i, 'm').replace(/^dur$/i, '');
  if (q === '-') q = 'm'; if (q === 'M7') q = 'maj7'; if (q === 'sus') q = 'sus4'; if (q === '°') q = 'dim';
  if (!(q in QUAL)) { if (/^m/.test(q)) q = 'm'; else if (/^5/.test(q)) q = '5'; else q = ''; }
  let bass = null; if (m[4]) { let b = m[4][0].toUpperCase(); if (b === 'H') b = 'B'; bass = md(pcOf(b) + (m[4][1] === '#' ? 1 : m[4][1] === 'b' ? -1 : 0)); }
  return { root: md(root), q, bass, name: s };
}
const chordPCs = c => { const p = typeof c === 'string' ? parseChord(c) : c; if (!p) return []; return QUAL[p.q].iv.map(i => md(p.root + i)); };
const chordName = (root, q, flats) => nn(root, flats) + q;
function transposeChord(s, semis, flats) { const p = parseChord(s); if (!p) return s; return chordName(p.root + semis, p.q, flats) + (p.bass != null ? '/' + nn(p.bass + semis, flats) : ''); }
const toPower = s => { const p = parseChord(s); return p ? chordName(p.root, '5', /b/.test(s)) : s; };
const unPower = (s, key) => { const p = parseChord(s); if (!p || p.q !== '5') return s; const sc = SCALES[key.minor ? 'minor' : 'major'].iv.map(i => md(key.root + i)); const minor3 = sc.includes(md(p.root + 3)) && !sc.includes(md(p.root + 4)); return chordName(p.root, minor3 ? 'm' : '', /b/.test(s)); };

// ---------- Stufen (römische Zahlen) ----------
const ROM = ['I', 'bII', 'II', 'bIII', 'III', 'IV', 'bV', 'V', 'bVI', 'VI', 'bVII', 'VII'];
function romanOf(chord, key) {
  const p = typeof chord === 'string' ? parseChord(chord) : chord; if (!p) return '?';
  let r = ROM[md(p.root - key.root)];
  if (key.minor) { const off = md(p.root - key.root); if (off === 9) r = '#VI'; if (off === 11) r = '#VII'; }
  let minorQ = ['m', 'm7', 'dim'].includes(p.q);
  if (p.q === '5') { const off = md(p.root - key.root); minorQ = key.minor ? [0, 5, 7].includes(off) : [2, 4, 9].includes(off); }
  if (minorQ) r = r.replace(/[IV]+/, x => x.toLowerCase());
  return r + (p.q === 'dim' ? '°' : p.q === '7' ? '7' : '');
}
function parseRoman(r) {
  const m = String(r).match(/^([b#]?)([ivIV]+)(°|5|7|m7|maj7|sus4|sus2)?$/); if (!m) return null;
  const up = m[2].toUpperCase(); let off = { I: 0, II: 2, III: 4, IV: 5, V: 7, VI: 9, VII: 11 }[up];
  if (m[1] === 'b') off--; if (m[1] === '#') off++;
  const lower = m[2] === m[2].toLowerCase();
  let q = lower ? 'm' : ''; if (m[3] === '°') q = 'dim'; else if (m[3] === '5') q = '5'; else if (m[3] === '7') q = lower ? 'm7' : '7'; else if (m[3]) q = m[3];
  return { off: md(off), q };
}
function romanToChord(r, key, power) {
  const p = parseRoman(r); if (!p) return '?';
  let q = p.q; if (power && q !== 'dim') q = '5';
  return chordName(key.root + p.off, q, useFlats(key.root, key.minor));
}
function diatonic(key) {
  const flats = useFlats(key.root, key.minor);
  const R = key.minor ? ['i', 'ii°', 'bIII', 'iv', 'v', 'bVI', 'bVII'] : ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
  return R.map(r => ({ r, c: romanToChord(r, key, false), flats }));
}
const ROCK_EXTRA = { major: ['bVII', 'bVI', 'bIII', 'iv', 'II'], minor: ['V', 'IV', 'bII', 'v'] };

// Funktion + Erklärung eines Akkords in einer Tonart (für "Warum?")
function explainChord(chord, key) {
  const p = parseChord(chord); if (!p) return '';
  const off = md(p.root - key.root), kn = keyName(key), r = romanOf(p, key);
  const T = key.minor ? {
    0: 'die Tonika, also das „Zuhause“ des Songs. Hier fühlt sich alles ruhig und angekommen an.',
    2: 'Stufe ii° (vermindert). In Rock selten, klingt schräg. Oft lässt man stattdessen einen Powerchord stehen.',
    3: 'bIII, der Dur-Akkord der „Paralleltonart“. Er hellt die düstere Moll-Stimmung kurz auf, deshalb klingen Refrains damit oft größer.',
    5: 'iv, die Subdominante. Sie führt vom Zuhause weg, klingt melancholisch und nach „Bewegung“.',
    7: p.q === '' || p.q === '7' ? 'V als Dur-Akkord. Das ist die „geliehene“ Dominante aus harmonisch Moll: maximale Spannung, die zurück zur Tonika will. Sehr dramatisch.' : 'v, die Moll-Dominante. Weniger Spannung als die Dur-Variante, klingt rau und offen.',
    8: 'bVI, ein großer, epischer Dur-Akkord. Typisch für Rock-Hymnen in Moll (z. B. i–bVI–bIII–bVII).',
    10: 'bVII, der Dur-Akkord einen Ganzton unter der Tonika. Klingt nach Aufbruch und führt super zurück zur i.',
    1: 'bII, der Halbton über der Tonika. Das ist der „phrygische“ Akkord: bedrohlich, typisch für Metal und Nu Metal.',
    6: 'bV, der Tritonus. Früher „Teufelsintervall“ genannt, im Metal genau deswegen beliebt.',
    9: 'IV in Moll (dorischer Klang). Bringt einen hoffnungsvollen Farbtupfer in die Moll-Welt.'
  } : {
    0: 'die Tonika, das „Zuhause“. Hier löst sich alles auf, Songs beginnen und enden gern hier.',
    2: 'ii, ein Moll-Akkord, der gern zur V (Dominante) führt. Klingt weich und vorbereitend.',
    4: 'iii, ein seltener, sehnsüchtiger Moll-Akkord. Gut für Balladen.',
    5: 'IV, die Subdominante. Der klassische Schritt „raus“: hell, offen, nach vorn. Drei-Akkorde-Punk lebt davon.',
    7: 'V, die Dominante. Sie baut Spannung auf und will zurück zur I. Gut am Ende einer Zeile oder vor dem Refrain.',
    9: 'vi, die Moll-Parallele. Bringt Melancholie in einen Dur-Song, Kern von I–V–vi–IV.',
    10: 'bVII, ein „geliehener“ Akkord aus Moll. Der Rock-Klassiker schlechthin, klingt nach Freiheit und Stadion.',
    8: 'bVI, aus Moll geliehen. Episch und überraschend, oft kurz vor dem Refrain oder am Schluss.',
    3: 'bIII, aus Moll geliehen. Rotzig und bluesig, typisch für Punk und Garage.',
    11: 'vii°, vermindert. Klingt instabil, in Rock selten.',
    1: 'bII, ein sehr fremder Akkord in Dur. Eher für Überraschungen.',
    6: 'Tritonus, also maximal weit weg. Klingt schief, kann aber als Effekt funktionieren.'
  };
  let t = T[off] || 'ein Akkord außerhalb der Tonart. Kann spannend klingen, als bewusster Bruch.';
  if (off === 5 && key.minor && p.q === '') t = T[9];
  if (!key.minor && off === 5 && p.q === 'm') t = 'iv (Moll statt Dur), aus Moll geliehen. Klingt plötzlich traurig und sehnsüchtig, ein Gänsehaut-Trick.';
  if (!key.minor && off === 2 && p.q === '') t = 'II als Dur-Akkord. Klingt hell und strahlend, führt stark zur V.';
  const pw = p.q === '5' ? ' Als Powerchord (nur Grundton und Quinte) hat er kein Dur und kein Moll, deshalb passt er fast überall und klingt mit Verzerrung so fett.' : '';
  return `<b>${esc(chord)}</b> ist in ${esc(kn)} die Stufe <b>${esc(r)}</b>: ${t}${pw}`;
}

// ---------- Akkordfolgen-Bibliothek ----------
// g: Genres, p: passende Teile, w: Erklärung
const PROGS = [
  { s: 'I V vi IV', m: 0, g: ['punk', 'rock', 'poppunk'], p: ['refrain', 'strophe'], n: 'Der Mitsing-Klassiker', w: 'Startet zuhause (I), baut Spannung (V), wird kurz traurig (vi) und öffnet sich (IV). Hunderte Hits nutzen genau diese Runde.' },
  { s: 'I IV V IV', m: 0, g: ['punk', 'rock'], p: ['strophe', 'refrain'], n: 'Drei Akkorde und die Wahrheit', w: 'Nur Tonika, Subdominante, Dominante: die drei wichtigsten Akkorde jeder Tonart. Simpel, laut, unkaputtbar.' },
  { s: 'I IV I V', m: 0, g: ['punk'], p: ['strophe'], n: 'Pogo-Strophe', w: 'Pendelt zwischen Zuhause und „raus“, die V am Ende schiebt in die nächste Runde.' },
  { s: 'I bVII IV I', m: 0, g: ['rock', 'punk'], p: ['refrain', 'intro'], n: 'Breitbeinig', w: 'Die bVII ist aus Moll geliehen und klingt nach Classic Rock und Freiheit.' },
  { s: 'vi IV I V', m: 0, g: ['poppunk', 'rock', 'ballade'], p: ['refrain', 'strophe'], n: 'Melancholischer Mitsinger', w: 'Gleiche Akkorde wie I–V–vi–IV, aber startet in Moll. Dadurch sehnsüchtiger.' },
  { s: 'I V IV IV', m: 0, g: ['punk', 'rock'], p: ['refrain'], n: 'Hymnen-Refrain', w: 'Zwei Takte IV am Ende geben Raum für eine lange Hook-Zeile.' },
  { s: 'IV V I vi', m: 0, g: ['poppunk', 'rock'], p: ['prechorus', 'refrain'], n: 'Anlauf', w: 'Startet „draußen“ (IV) und läuft auf die Tonika zu. Super als Pre-Chorus.' },
  { s: 'I bIII IV I', m: 0, g: ['punk'], p: ['strophe', 'intro'], n: 'Garage-Punk', w: 'Die bIII bringt Blues-Dreck in einen Dur-Song.' },
  { s: 'I vi IV V', m: 0, g: ['ballade', 'rock'], p: ['strophe'], n: '50er-Runde', w: 'Die Doo-Wop-Folge. In langsam: Ballade, in schnell: Pop-Punk.' },
  { s: 'I iii IV V', m: 0, g: ['ballade'], p: ['strophe', 'bridge'], n: 'Sehnsucht', w: 'Die iii ist selten und klingt deshalb besonders.' },
  { s: 'IV V iii vi', m: 0, g: ['ballade', 'poppunk'], p: ['bridge', 'prechorus'], n: 'Schwebend', w: 'Vermeidet die Tonika komplett. Spannung ohne Auflösung, ideal für Bridge oder Pre-Chorus.' },
  { s: 'I IV vi V', m: 0, g: ['rock', 'poppunk'], p: ['refrain', 'strophe'], n: 'Optimist', w: 'Klingt hell und nach vorn, die V am Ende will zurück zur I.' },
  { s: 'I bVI bVII I', m: 0, g: ['rock'], p: ['outro', 'refrain'], n: 'Heldenende', w: 'Der „Mario-Schluss“: bVI und bVII aus Moll geliehen, dann triumphal zurück zur I.' },
  { s: 'IV I V vi', m: 0, g: ['poppunk'], p: ['refrain'], n: 'Startet offen', w: 'Beginnt mit der IV, dadurch wirkt der Refrain wie ein Sprung nach oben.' },
  { s: 'i bVI bIII bVII', m: 1, g: ['rock', 'grunge', 'poppunk', 'numetal'], p: ['refrain', 'strophe'], n: 'Episch traurig', w: 'Die Moll-Version der Mitsing-Runde. Wirkt groß, dunkel und hymnisch.' },
  { s: 'i bVII bVI bVII', m: 1, g: ['grunge', 'rock'], p: ['strophe', 'intro'], n: 'Kreisender Loop', w: 'Bleibt immer nah an der Tonika und pendelt. Hypnotisch, gut für Strophen.' },
  { s: 'i iv bVI V', m: 1, g: ['rock', 'ballade'], p: ['bridge', 'prechorus'], n: 'Drama', w: 'Die Dur-V am Ende (aus harmonisch Moll) zieht stark zurück zur i.' },
  { s: 'i bIII bVII iv', m: 1, g: ['grunge', 'punk'], p: ['strophe', 'refrain'], n: 'Bittersüß', w: 'Wechselt zwischen hell (bIII, bVII) und dunkel (i, iv).' },
  { s: 'i bVI bVII i', m: 1, g: ['numetal', 'rock', 'grunge'], p: ['refrain'], n: 'Aufstieg', w: 'Zwei große Dur-Akkorde steigen zur Tonika auf. Klassischer Metal-Refrain.' },
  { s: 'i bII i bII', m: 1, g: ['numetal'], p: ['strophe', 'breakdown', 'intro'], n: 'Phrygisch bedrohlich', w: 'Nur ein Halbton nach oben und zurück. Das ist DER Nu-Metal-Sound: eng, düster, gefährlich.' },
  { s: 'i i bV i', m: 1, g: ['numetal'], p: ['breakdown', 'strophe'], n: 'Tritonus-Stampfer', w: 'Der Tritonus (bV) klingt maximal schief. Auf tiefer Gitarre mit Chugs: Kopfnick-Garantie.' },
  { s: 'i bIII bII i', m: 1, g: ['numetal'], p: ['strophe', 'refrain'], n: 'Rutsche nach unten', w: 'Von der bIII rutscht es per Halbton (bII) zurück zur i. Fies und eingängig.' },
  { s: 'i bVII bVI V', m: 1, g: ['rock', 'grunge'], p: ['refrain', 'bridge'], n: 'Andalusische Treppe', w: 'Steigt schrittweise ab und landet auf der Dur-V. Klingt wie Flamenco im Lederoutfit.' },
  { s: 'i iv i bVII', m: 1, g: ['punk', 'grunge'], p: ['strophe'], n: 'Moll-Punk', w: 'Zwei Moll-Akkorde und die bVII als Ausweg. Wütend und direkt.' },
  { s: 'bVI bVII i i', m: 1, g: ['numetal', 'rock', 'poppunk'], p: ['refrain', 'prechorus'], n: 'Anlauf in Moll', w: 'Läuft von unten zur Tonika und bleibt dann zwei Takte stehen. Gut für eine lange Schrei-Zeile.' },
  { s: 'i bIII iv bVI', m: 1, g: ['grunge', 'ballade'], p: ['bridge', 'strophe'], n: 'Schwermut', w: 'Steigt langsam an, ohne aufzulösen.' }
];
const GENRES = { punk: 'Punk', poppunk: 'Pop-Punk / Skatepunk', rock: 'Rock', grunge: 'Grunge / Düster', numetal: 'Nu Metal', ballade: 'Power-Ballade' };
const PART_TYPES = { intro: 'Intro', strophe: 'Strophe', prechorus: 'Pre-Chorus', refrain: 'Refrain', bridge: 'Bridge', breakdown: 'Breakdown', rap: 'Rap-Part', solo: 'Solo', outro: 'Outro' };
const PART_CLASS = { refrain: 'c', prechorus: 'c', bridge: 'b', breakdown: 'b', solo: 'b', intro: 'o', outro: 'o' };

function progsFor(partType, genre, minor) {
  const pt = partType === 'rap' ? 'strophe' : partType;
  return PROGS.filter(x => x.m === (minor ? 1 : 0)).map(x => ({ ...x, sc: (x.g.includes(genre) ? 3 : 0) + (x.p.includes(pt) ? 2 : 0) + Math.random() * 0.5 })).sort((a, b) => b.sc - a.sc);
}

// Nächster Akkord: Übergänge mit Begründung
const NEXT = {
  major: {
    'I': [['IV', 3, 'Der Klassiker: raus aus dem Zuhause.'], ['V', 3, 'Spannung aufbauen.'], ['vi', 2.5, 'Melancholie reinbringen.'], ['bVII', 2, 'Rock-Farbe, klingt nach Aufbruch.'], ['ii', 1, 'Weicher Weg Richtung V.'], ['iii', 0.8, 'Selten, sehnsüchtig.'], ['bIII', 1, 'Punk-Dreck.']],
    'IV': [['I', 3, 'Zurück nach Hause, wie ein „Amen“.'], ['V', 3, 'Von draußen zur Spannung, Klassiker vor dem Refrain.'], ['vi', 2, 'Kippt ins Traurige.'], ['iv', 1.2, 'Dur zu Moll: Gänsehaut-Trick.'], ['bVII', 1, 'Noch weiter raus, rockig.']],
    'V': [['I', 3.5, 'Spannung löst sich auf, der stärkste Schritt in der Musik.'], ['vi', 2.5, '„Trugschluss“: man erwartet die I, bekommt Moll. Überraschend.'], ['IV', 2.2, 'Rock-Rückschritt, typisch für Punk.']],
    'vi': [['IV', 3, 'Teil der Mitsing-Runde.'], ['V', 2, 'Spannung aus der Melancholie heraus.'], ['ii', 1.5, 'Bleibt in Moll-Farben.'], ['I', 1.5, 'Hellt auf.'], ['iii', 1, 'Absteigend, sehnsüchtig.']],
    'ii': [['V', 3.5, 'ii–V: die stärkste Vorbereitung der Dominante.'], ['IV', 1.5, 'Weich weiter.'], ['I', 1, 'Direkt nach Hause.']],
    'iii': [['vi', 3, 'Quintfall, klingt natürlich.'], ['IV', 2.5, 'Steigt an.']],
    'bVII': [['IV', 3, 'Mixolydische Rock-Kadenz, sehr Stadion.'], ['I', 3, 'Rock-Auflösung von unten.'], ['bVI', 1.5, 'Weiter abwärts, episch.']],
    'bVI': [['bVII', 3.5, 'Steigt zur bVII und dann zur I: Heldenmoment.'], ['I', 1.5, 'Direkte Rückkehr.'], ['IV', 1.2, 'Weich.']],
    'bIII': [['IV', 3, 'Chromatisch hoch, sehr Punk.'], ['I', 2, 'Zurück.']],
    'iv': [['I', 3, 'Moll-Subdominante zurück zur I: sehr emotional.']]
  },
  minor: {
    'i': [['bVI', 3, 'Episch, macht den Raum groß.'], ['bVII', 3, 'Aufbruch, klassischer Rock in Moll.'], ['iv', 2.5, 'Noch dunkler.'], ['bIII', 2.5, 'Hellt kurz auf.'], ['v', 1.2, 'Rau.'], ['V', 1.5, 'Drama pur.'], ['bII', 2, 'Phrygisch: bedrohlich, Nu Metal.']],
    'bVI': [['bVII', 3.5, 'Steigt auf, will zur i.'], ['bIII', 2.5, 'Die Hymnen-Runde.'], ['V', 2, 'Spannung, Drama.'], ['iv', 1.5, 'Bleibt düster.']],
    'bVII': [['i', 3.5, 'Rock-Auflösung zur Tonika.'], ['bVI', 2.5, 'Pendeln, hypnotisch.'], ['bIII', 2, 'Richtung Licht.'], ['iv', 1.5, 'Dunkel.']],
    'bIII': [['bVII', 3, 'Strahlend.'], ['bVI', 2.5, 'Rückwärts, schwermütig.'], ['iv', 2, 'Kippt ins Dunkle.'], ['bII', 1, 'Nu-Metal-Rutsche.']],
    'iv': [['i', 3, 'Zurück nach Hause.'], ['bVII', 2.5, 'Ausweg nach oben.'], ['V', 2.5, 'Moll-Kadenz, sehr dramatisch.'], ['bVI', 1.5, 'Episch.']],
    'v': [['i', 3, 'Sanfte Rückkehr.'], ['bVI', 2, 'Weich.']],
    'V': [['i', 4, 'Spannung löst sich auf, maximale Wirkung.'], ['bVI', 2, 'Trugschluss in Moll.']],
    'bII': [['i', 4, 'Halbton zurück, bedrohlich.'], ['bIII', 1.5, 'Weiter hoch.']],
    'bV': [['i', 3.5, 'Zurück aus dem Tritonus.'], ['iv', 1.5, 'Halbton runter.']]
  }
};
function suggestNext(prevChord, key, power) {
  const mode = key.minor ? 'minor' : 'major';
  let pr = prevChord ? romanOf(prevChord, key).replace(/[57°]$/, '') : null;
  if (pr && parseChord(prevChord).q === '5') { // Powerchord: Stufe nach Tonart einordnen
    const off = md(parseChord(prevChord).root - key.root);
    const dia = key.minor ? { 0: 'i', 3: 'bIII', 5: 'iv', 7: 'v', 8: 'bVI', 10: 'bVII', 1: 'bII', 6: 'bV' } : { 0: 'I', 2: 'ii', 4: 'iii', 5: 'IV', 7: 'V', 9: 'vi', 10: 'bVII', 8: 'bVI', 3: 'bIII' };
    pr = dia[off] || pr;
  }
  let L = (pr && NEXT[mode][pr]) || NEXT[mode][key.minor ? 'i' : 'I'];
  return L.map(([r, s, w]) => ({ r, c: romanToChord(r, key, power), s, w })).sort((a, b) => b.s - a.s);
}

// Tonart aus Akkorden erraten
function guessKey(chords) {
  const P = chords.map(parseChord).filter(Boolean); if (!P.length) return null;
  let best = null;
  for (let root = 0; root < 12; root++) for (const minor of [false, true]) {
    const sc = SCALES[minor ? 'minor' : 'major'].iv.map(i => md(root + i)); let s = 0;
    P.forEach((p, i) => {
      const pcs = chordPCs(p); s += pcs.filter(x => sc.includes(x)).length / pcs.length;
      if (p.root === root) s += (i === 0 || i === P.length - 1) ? 1.2 : 0.5;
      if (p.root === root && ((minor && p.q === 'm') || (!minor && p.q === ''))) s += 0.6;
      if (minor && md(p.root - root) === 1) s += 0.3; // phrygisch
      if (!minor && md(p.root - root) === 10) s += 0.3; // bVII
    });
    if (!best || s > best.s) best = { root, minor, s };
  }
  return { root: best.root, minor: best.minor };
}

// ---------- Gitarre ----------
const TUNINGS = {
  'Standard (E)': [40, 45, 50, 55, 59, 64], 'Drop D': [38, 45, 50, 55, 59, 64], 'Halbton tiefer (Eb)': [39, 44, 49, 54, 58, 63],
  'Drop C#': [37, 44, 49, 54, 58, 63], 'D-Standard': [38, 43, 48, 53, 57, 62], 'Drop C': [36, 43, 48, 53, 57, 62], 'Drop B': [35, 42, 47, 52, 56, 61]
};
const OPEN = { // Standardstimmung, Saiten tief E → hoch e, -1 = gedämpft
  'E': [0, 2, 2, 1, 0, 0], 'Em': [0, 2, 2, 0, 0, 0], 'A': [-1, 0, 2, 2, 2, 0], 'Am': [-1, 0, 2, 2, 1, 0], 'D': [-1, -1, 0, 2, 3, 2], 'Dm': [-1, -1, 0, 2, 3, 1],
  'G': [3, 2, 0, 0, 3, 3], 'C': [-1, 3, 2, 0, 1, 0], 'F': [1, 3, 3, 2, 1, 1], 'Fm': [1, 3, 3, 1, 1, 1], 'B7': [-1, 2, 1, 2, 0, 2], 'E7': [0, 2, 0, 1, 0, 0], 'A7': [-1, 0, 2, 0, 2, 0], 'D7': [-1, -1, 0, 2, 1, 2],
  'Asus2': [-1, 0, 2, 2, 0, 0], 'Asus4': [-1, 0, 2, 2, 3, 0], 'Dsus2': [-1, -1, 0, 2, 3, 0], 'Dsus4': [-1, -1, 0, 2, 3, 3], 'Cadd9': [-1, 3, 2, 0, 3, 0], 'Em7': [0, 2, 0, 0, 0, 0], 'Am7': [-1, 0, 2, 0, 1, 0]
};
function isStdTuning(t) { return TUNINGS[t] && TUNINGS[t].join() === TUNINGS['Standard (E)'].join(); }
function voicing(chord, tuning) {
  const T = TUNINGS[tuning] || TUNINGS['Standard (E)']; const p = parseChord(chord); if (!p) return null;
  const drop = md(T[1] - T[0]) === 7; // tiefste Saite eine Quinte unter der zweiten
  if (p.q === '5') { // Powerchord: Grundton auf tiefster Saite, sonst A-Saite
    const pos = [];
    for (const s of [0, 1]) {
      const f = md(p.root - T[s]); if (f > 9) continue;
      const frets = Array(6).fill(-1);
      frets[s] = f; frets[s + 1] = T[s] + f + 7 - T[s + 1]; frets[s + 2] = T[s] + f + 12 - T[s + 2];
      if (frets[s + 1] < 0 || frets[s + 2] < 0) continue;
      pos.push({ frets, s, f });
    }
    pos.sort((a, b) => a.f - b.f);
    const best = pos.find(x => x.s === 0 && x.f <= 7) || pos[0];
    return mk(best.frets, T);
  }
  if (isStdTuning(tuning)) { const key = nn(p.root, false) + p.q, keyF = nn(p.root, true) + p.q; if (OPEN[key]) return mk(OPEN[key], T); if (OPEN[keyF]) return mk(OPEN[keyF], T); }
  // allgemeine Suche: Grundton im Bass, Akkordtöne im Fenster
  const pcs = chordPCs(p); let best = null;
  for (let w = 0; w <= 9; w++) {
    for (let bs = 0; bs <= 2; bs++) {
      const fb = md(p.root - T[bs]); if (fb < w || fb > w + 3) continue;
      const frets = Array(6).fill(-1); frets[bs] = fb;
      for (let s = bs + 1; s < 6; s++) { for (let f = w; f <= w + 3; f++) { if (f === 0 && w > 0) continue; if (pcs.includes(md(T[s] + f))) { frets[s] = f; break; } } if (frets[s] < 0 && pcs.includes(md(T[s]))) frets[s] = 0; }
      const used = new Set(frets.map((f, s) => f >= 0 ? md(T[s] + f) : -1).filter(x => x >= 0));
      const n = frets.filter(f => f >= 0).length; const all = pcs.every(x => used.has(x));
      const span = Math.max(...frets.filter(f => f > 0), 0) - Math.min(...frets.filter(f => f > 0), 99);
      const sc = n * 2 + (all ? 6 : 0) - w * 0.4 - bs * 1.5 - (span > 3 ? 5 : 0) + frets.filter(f => f === 0).length * 0.6;
      if (!best || sc > best.sc) best = { frets, sc };
    }
  }
  return best ? mk(best.frets, T) : null;
}
function mk(frets, T) { return { frets, midi: frets.map((f, s) => f >= 0 ? T[s] + f : null) }; }
function diagramSVG(chord, tuning, w = 92) {
  const v = voicing(chord, tuning); if (!v) return '';
  const fr = v.frets.filter(f => f > 0); const minF = fr.length ? Math.min(...fr) : 1; const maxF = fr.length ? Math.max(...fr) : 1;
  const start = maxF <= 4 ? 1 : minF; const H = w * 1.15, sx = w / 7, sy = (H - 24) / 5;
  let s = `<svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" role="img" aria-label="Griffbild ${esc(chord)}">`;
  for (let i = 0; i < 6; i++) s += `<line x1="${sx * (i + 1)}" y1="18" x2="${sx * (i + 1)}" y2="${18 + sy * 5}" stroke="#888" stroke-width="1"/>`;
  for (let j = 0; j <= 5; j++) s += `<line x1="${sx}" y1="${18 + sy * j}" x2="${sx * 6}" y2="${18 + sy * j}" stroke="${j === 0 && start === 1 ? '#ddd' : '#666'}" stroke-width="${j === 0 && start === 1 ? 3 : 1}"/>`;
  if (start > 1) s += `<text x="1" y="${18 + sy * .7}" fill="#aaa" font-size="10">${start}</text>`;
  v.frets.forEach((f, i) => {
    const x = sx * (i + 1);
    if (f < 0) s += `<text x="${x}" y="13" fill="#ff6b5e" font-size="11" text-anchor="middle">×</text>`;
    else if (f === 0) s += `<circle cx="${x}" cy="9" r="3.5" fill="none" stroke="#ddd"/>`;
    else s += `<circle cx="${x}" cy="${18 + sy * (f - start + .5)}" r="${sx * .36}" fill="#f2c94c"/>`;
  });
  return s + '</svg>';
}

// ---------- Melodie ----------
const scalePCs = key => SCALES[key.minor ? 'minor' : 'major'].iv.map(i => md(key.root + i));
const midiName = m => nn(m % 12, false) + (Math.floor(m / 12) - 1);
function snapToScale(m, key) { const sc = scalePCs(key); for (let d = 0; d < 7; d++) { if (sc.includes(md(m + d))) return m + d; if (sc.includes(md(m - d))) return m - d; } return m; }
// Melodie-Skizze: ein Ton pro Silbe, Akkordtöne auf schweren Zählzeiten, Kontur nach Song-Teil
// chordsPerBar: ['E5','C5',...], syl: Silben pro Zeile (optional), barsPerLine, type, range: [lo,hi]
function genMelody({ chords, key, type, syl, barsPerLine = 2, seed = 0, lo = 52, hi = 69 }) {
  let rnd = seed + 1; const R = () => { rnd = (rnd * 16807) % 2147483647; return (rnd - 1) / 2147483646; };
  const sc = scalePCs(key); const notes = [];
  const bars = chords.length; const lines = Math.max(1, Math.round(bars / barsPerLine));
  const isC = /refrain|prechorus/.test(type);
  const center = isC ? lo + (hi - lo) * 0.62 : lo + (hi - lo) * 0.38;
  const inRange = (m) => clamp(m, lo, hi);
  const chordTonesNear = (ch, target) => { const pcs = chordPCs(ch).length ? chordPCs(ch) : [key.root]; let best = null; for (let m = lo; m <= hi; m++) if (pcs.includes(md(m)) && (!best || Math.abs(m - target) < Math.abs(best - target))) best = m; return best ?? target; };
  const scaleStep = (m, dir) => { let x = m + dir; while (!sc.includes(md(x))) x += dir; return x; };
  let prev = chordTonesNear(chords[0] || '', center);
  for (let L = 0; L < lines; L++) {
    const n = syl && syl[L] ? clamp(syl[L], 3, barsPerLine * 8) : Math.round((isC ? 5 : 7) + R() * 3);
    const start = L * barsPerLine * 16; const span = barsPerLine * 16;
    // Rhythmus: Achtel, letzte Silbe lang; bei vielen Silben Sechzehntel
    const step = n > barsPerLine * 7 ? 1 : 2; let pos = start + (isC ? 0 : (R() < .5 ? 0 : 2));
    const contour = isC ? [1, 1, 0, -1] : [0, 1, 0, -1]; // grobe Richtung je Zeilenviertel
    const peak = isC ? (L % 2 === 0 ? 4 : 2) : 2;
    for (let i = 0; i < n; i++) {
      const bar = Math.floor(pos / 16); const ch = chords[bar] || chords[chords.length - 1] || '';
      const strong = pos % 8 === 0; const last = i === n - 1;
      const q = Math.floor(i / n * 4); let target = prev + contour[q] * (R() < .6 ? 2 : 1);
      if (i === 0) target = center + (isC && L % 2 === 0 ? peak : 0) - (L === lines - 1 && !isC ? 2 : 0);
      let m;
      if (strong || last || i === 0) m = chordTonesNear(ch, target);
      else { const dir = target >= prev ? 1 : -1; m = R() < .25 ? prev : scaleStep(prev, dir); if (R() < .15) m = scaleStep(m, dir); }
      m = inRange(m); if (Math.abs(m - prev) > 7) m = chordTonesNear(ch, prev + Math.sign(m - prev) * 4);
      let d = last ? Math.max(step * 2, Math.min(8, start + span - pos - 2)) : step;
      if (!last && strong && R() < .25 && n < barsPerLine * 6) d = step * 2;
      if (pos + d > start + span) d = Math.max(1, start + span - pos);
      notes.push({ t: pos, d, m }); prev = m; pos += d;
      if (pos >= start + span) break;
    }
  }
  return notes;
}
