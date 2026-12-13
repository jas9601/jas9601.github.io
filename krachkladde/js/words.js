// Krachkladde – Wörter: Aussprache (vereinfacht), Silben, Reime, Reimschema, Flow, Klischees, Wortspiele
'use strict';
const W = (() => {
  // ---------- Deutsch: Schreibung → vereinfachte Laute ----------
  // Ergebnis: Liste von Tokens {p:'a:', v:true, s:false(Schwa)} bzw. {p:'k', v:false}
  const VL = 'aeiouäöüy';
  const isV = c => VL.includes(c);
  const SUF_STRESS = /(ieren|ierst|iert|ion|ität|erei|ur|ik|ant|enz|anz|ist|ell|iv|ös|är|eur|ee|ett|ette|ie)$/;
  function deTokens(word) {
    let w = word.toLowerCase().replace(/ß/g, 'ss').replace(/[^a-zäöüéè]/g, '').replace(/[éè]/g, 'e');
    const T = []; let i = 0; const n = w.length;
    const pushV = (p, long) => T.push({ p: p + (long === true ? ':' : long === false ? '' : '?'), v: true, s: false, q: p });
    while (i < n) {
      const r = w.slice(i);
      // Vokal-Digraphen
      let m;
      if ((m = r.match(/^(ie|ih)/))) { pushV('i', true); i += 2; continue; }
      if ((m = r.match(/^(ei|ai|ey|ay)/))) { pushV('AI', true); i += 2; continue; }
      if ((m = r.match(/^(eu|äu|oi)/))) { pushV('OI', true); i += 2; continue; }
      if ((m = r.match(/^au/))) { pushV('AU', true); i += 2; continue; }
      if ((m = r.match(/^(aa|ah)/))) { pushV('a', true); i += 2; continue; }
      if ((m = r.match(/^(ee|eh)/))) { pushV('e', true); i += 2; continue; }
      if ((m = r.match(/^(oo|oh)/))) { pushV('o', true); i += 2; continue; }
      if ((m = r.match(/^uh/))) { pushV('u', true); i += 2; continue; }
      if ((m = r.match(/^äh/))) { pushV('e', true); i += 2; continue; }
      if ((m = r.match(/^öh/))) { pushV('ö', true); i += 2; continue; }
      if ((m = r.match(/^üh/))) { pushV('ü', true); i += 2; continue; }
      const c = w[i];
      if (isV(c)) {
        let q = c === 'ä' ? 'e' : c === 'y' ? 'ü' : c;
        // Länge: Konsonanten bis zum nächsten Vokal zählen
        let j = i + 1, k = 0; const rest = w.slice(j);
        const cons = (rest.match(/^[^aeiouäöüy]*/) || [''])[0];
        const atEnd = j + cons.length >= n;
        let long;
        if (/^(ck|tz|ng|nk|pf|x|sch|ch)/.test(cons) || /^(.)\1/.test(cons)) long = false;
        else if (cons.length === 0) long = atEnd ? true : (w[j] ? true : true);
        else if (cons.length === 1) long = atEnd ? (/[bdgsv]/.test(cons) ? undefined : (/[r]/.test(cons) ? undefined : (/[mnlpftk]/.test(cons) ? false : undefined))) : true;
        else long = cons === 'st' && atEnd ? undefined : false;
        T.push({ p: q + (long === true ? ':' : long === false ? '' : '?'), v: true, s: false, q });
        i++; continue;
      }
      // Konsonanten
      if ((m = r.match(/^tsch/))) { T.push({ p: 't', v: false }, { p: 'S', v: false }); i += 4; continue; }
      if ((m = r.match(/^sch/))) { T.push({ p: 'S', v: false }); i += 3; continue; }
      if ((m = r.match(/^chs/))) { T.push({ p: 'k', v: false }, { p: 's', v: false }); i += 3; continue; }
      if ((m = r.match(/^ch/))) { T.push({ p: 'X', v: false }); i += 2; continue; }
      if ((m = r.match(/^ck/))) { T.push({ p: 'k', v: false }); i += 2; continue; }
      if ((m = r.match(/^tz/))) { T.push({ p: 't', v: false }, { p: 's', v: false }); i += 2; continue; }
      if ((m = r.match(/^ph/))) { T.push({ p: 'f', v: false }); i += 2; continue; }
      if ((m = r.match(/^th/))) { T.push({ p: 't', v: false }); i += 2; continue; }
      if ((m = r.match(/^qu/))) { T.push({ p: 'k', v: false }, { p: 'v', v: false }); i += 2; continue; }
      if ((m = r.match(/^ng/))) { T.push({ p: 'N', v: false }); i += 2; continue; }
      if ((m = r.match(/^nk/))) { T.push({ p: 'N', v: false }, { p: 'k', v: false }); i += 2; continue; }
      if ((m = r.match(/^dt/))) { T.push({ p: 't', v: false }); i += 2; continue; }
      if (c === 'h') { if (i === 0 || !isV(w[i - 1])) T.push({ p: 'h', v: false }); i++; continue; }
      if (c === 'x') { T.push({ p: 'k', v: false }, { p: 's', v: false }); i++; continue; }
      if (c === 'z') { T.push({ p: 't', v: false }, { p: 's', v: false }); i++; continue; }
      if (c === 'v') { T.push({ p: 'f', v: false }); i++; continue; }
      if (c === 'w') { T.push({ p: 'v', v: false }); i++; continue; }
      if (c === 'c') { T.push({ p: 'k', v: false }); i++; continue; }
      if (i + 1 < n && w[i + 1] === c) { T.push({ p: c, v: false }); i += 2; continue; } // Doppelkonsonant
      T.push({ p: c, v: false }); i++;
    }
    // Schwa: unbetonte e in Endungen (-e, -en, -er, -el, -em, -es, -et, -end, -ern, -est) und Vorsilben
    const vi = T.map((t, k) => t.v ? k : -1).filter(k => k >= 0);
    if (vi.length > 1) {
      // Endsilbe
      const last = vi[vi.length - 1], tail = T.slice(last + 1).map(t => t.p).join('');
      if (T[last].q === 'e' && /^(|n|r|l|m|s|t|nt|rn|st|ns|rs|ls|ms|nd|rt|lt)$/.test(tail) && !SUF_STRESS.test(word.toLowerCase())) {
        if (tail[0] === 'r') { T[last] = { p: '6', v: true, s: true, q: '6' }; T.splice(last + 1, 1); }
        else T[last] = { p: '@', v: true, s: true, q: '@' };
      }
      // zweitletzte Silbe bei -eren/-elen/-erer etc.
      if (vi.length > 2) { const pl = vi[vi.length - 2]; if (T[pl].q === 'e' && T[pl + 1] && /^[lr]$/.test(T[pl + 1].p) && T[last] && T[last].s) T[pl] = { p: '@', v: true, s: true, q: '@' }; }
      // Vorsilben be-, ge-, ver-, zer-, er-, ent-, emp-
      const lw = word.toLowerCase();
      const pre = lw.match(/^(be|ge|ver|zer|ent|emp|er)(?=[^aeiouäöüh])/);
      if (pre && vi.length > 1 && !/^(gebet|beet|erde|erst|ernte|ehe|ente|ende|erbe)/.test(lw)) { const f = vi[0]; if (T[f].q === 'e') T[f] = { p: pre[1].endsWith('r') ? '6' : '@', v: true, s: true, q: '@' }; if (pre[1].endsWith('r') && T[f + 1] && T[f + 1].p === 'r') T.splice(f + 1, 1); }
    } else if (vi.length === 1) { // einsilbig: e am Wortende lang (je, re), sonst normal
    }
    // Auslautverhärtung
    for (let k = 0; k < T.length; k++) {
      const t = T[k]; if (t.v) continue;
      const next = T[k + 1];
      if (!next || !next.v) { if (t.p === 'b') t.p = 'p'; else if (t.p === 'd') t.p = 't'; else if (t.p === 'g') t.p = (T[k - 1] && T[k - 1].q === 'i' && !next) ? 'X' : 'k'; }
    }
    return T;
  }
  function deStressIdx(T, word) {
    const full = T.map((t, k) => t.v && !t.s ? k : -1).filter(k => k >= 0);
    if (!full.length) { const any = T.findIndex(t => t.v); return any; }
    if (SUF_STRESS.test(word.toLowerCase()) && full.length > 1) {
      if (/ieren$|ierst$|iert$/.test(word.toLowerCase())) return full[full.length - (T[full[full.length - 1]].q === 'e' ? 2 : 1)] ?? full[0];
      return full[full.length - 1];
    }
    return full[0];
  }

  // ---------- Englisch (CMU) ----------
  let EN = null, ENP = null, DE = null, DEN = 0, DESET = null;
  const enVow = p => /^[AEIOU]/.test(p);
  function enTokens(word) {
    const ph = ENP && ENP.get(word.toLowerCase().replace(/[^a-z']/g, ''));
    if (ph) return ph.split('.').map(p => enVow(p) ? { p: p.replace(/\d/, ''), v: true, s: p.endsWith('0'), st: +p.slice(-1), q: p.replace(/\d/, '') } : { p, v: false });
    // Notlösung nach Schreibung
    const w = word.toLowerCase().replace(/[^a-z]/g, '').replace(/e$/, '').replace(/([^aeiouy])ed$/, '$1d');
    const T = []; const re = /([aeiouy]+)|([^aeiouy]+)/g; let m;
    while ((m = re.exec(w))) { if (m[1]) T.push({ p: m[1], v: true, s: false, q: m[1] }); else T.push({ p: m[2], v: false }); }
    if (!T.some(t => t.v)) T.push({ p: 'AH', v: true, s: false, q: 'AH' });
    return T;
  }
  function enStressIdx(T) { let i = -1; T.forEach((t, k) => { if (t.v && t.st === 1) i = k; }); if (i < 0) T.forEach((t, k) => { if (t.v && !t.s) i = k; }); if (i < 0) i = T.findIndex(t => t.v); return i; }

  // ---------- Sprache je Wort ----------
  const isEn = (w, lang) => lang === 'en' || (lang === 'mix' && ENP && ENP.has(w.toLowerCase()) && !(DESET && DESET.has(w.toLowerCase())));
  const tokens = (w, lang) => isEn(w, lang) ? enTokens(w) : deTokens(w);

  // Reimschlüssel: ab letztem betonten/vollen Vokal bis Ende
  function rhymeParts(word, lang) {
    const en = isEn(word, lang); const T = en ? enTokens(word) : deTokens(word);
    let k = -1;
    if (en) { k = -1; T.forEach((t, i) => { if (t.v && t.st >= 1) k = i; }); if (k < 0) k = enStressIdx(T); }
    else { T.forEach((t, i) => { if (t.v && !t.s) k = i; }); if (k < 0) k = T.findIndex(t => t.v); }
    if (k < 0) return null;
    const tail = T.slice(k);
    const key = tail.map(t => t.p).join('.');
    const vow = T.filter(t => t.v).map(t => t.q);
    return { key, tail, vow, en, T, k };
  }
  const VN = { 'ü': 'i', 'ö': 'e', 'OI': 'AI', 'y': 'i' };
  const vnorm = q => VN[q] || q;
  const keyVariants = key => key.includes('?') ? [key.replace('?', ':'), key.replace('?', '')] : [key];

  // ---------- Wortlisten laden & Index ----------
  let loadP = {};
  function loadDE() {
    return loadP.de || (loadP.de = fetch('data/de.txt').then(r => r.text()).then(t => {
      const L = t.split('\n'); DEN = +L[0]; DE = L.slice(1).filter(Boolean); DESET = new Set(DE.map(w => w.toLowerCase())); buildIdx('de');
    }));
  }
  function loadEN() {
    return loadP.en || (loadP.en = fetch('data/en.txt').then(r => r.text()).then(t => {
      EN = []; ENP = new Map(); t.split('\n').forEach(l => { const [w, p] = l.split('\t'); if (w && p) { EN.push(w); ENP.set(w, p); } }); buildIdx('en');
    }));
  }
  const IDX = { de: null, en: null };
  function buildIdx(lang) {
    const list = lang === 'de' ? DE : EN; const I = { key: new Map(), sk1: new Map(), sk2: new Map(), rank: new Map(), rp: new Map() };
    list.forEach((w, r) => {
      const rp = rhymeParts(w, lang); if (!rp) return; I.rank.set(w, r); I.rp.set(w, { tail: rp.tail, vow: rp.vow });
      for (const k of keyVariants(rp.key)) { let a = I.key.get(k); if (!a) I.key.set(k, a = []); a.push(w); }
      const vk = rp.tail.filter(t => t.v).map(t => t.q).join('.'); let b = I.sk1.get(vk); if (!b) I.sk1.set(vk, b = []); b.push(w);
      const vk2 = rp.tail.filter(t => t.v).map(t => vnorm(t.q)).join('.'); if (vk2 !== vk) { let c2 = I.sk2.get(vk2); if (!c2) I.sk2.set(vk2, c2 = []); c2.push(w); }
    });
    IDX[lang] = I;
  }
  async function ready(lang) { if (lang === 'de' || lang === 'mix') await loadDE(); if (lang === 'en' || lang === 'mix') await loadEN(); }

  // ---------- Reime suchen ----------
  const RARE_RE = /(ion|ität|ismus|ie|ik|enz|anz|ur|iv|al|ell|ös|ant|ent|ist|at|ose|ase|ese|ität|ie)$/i;
  const consClass = p => ({ b: 'P', p: 'P', d: 'T', t: 'T', g: 'K', k: 'K', m: 'N', n: 'N', N: 'N', f: 'F', v: 'F', s: 'S', S: 'S', z: 'S', X: 'X', l: 'L', r: 'R', '6': 'R' }[p] || p);
  function simTail(a, b) { // Ähnlichkeit zweier Reim-Enden (0..1)
    const A = a.map(t => t.v ? t.q : consClass(t.p)), B = b.map(t => t.v ? t.q : consClass(t.p));
    const n = Math.max(A.length, B.length); let s = 0; for (let i = 1; i <= n; i++) if (A[A.length - i] === B[B.length - i]) s++; return s / n;
  }
  async function rhymes(input, lang) {
    lang = lang === 'auto' ? guessLang(input) : lang; const L = lang === 'en' ? 'en' : 'de';
    await ready(L);
    const words = input.trim().split(/\s+/); const last = words[words.length - 1];
    const rp = rhymeParts(last, L); if (!rp) return null;
    const I = IDX[L]; const lw = last.toLowerCase();
    const rank = w => I.rank.has(w) ? I.rank.get(w) : 1e6;
    const ident = w => { const x = w.toLowerCase(); return x === lw || x.endsWith(lw) || lw.endsWith(x) && x.length > 2; };
    const perfect = new Set(); keyVariants(rp.key).forEach(k => (I.key.get(k) || []).forEach(w => { if (!ident(w)) perfect.add(w); }));
    const pr = [...perfect].sort((a, b) => rank(a) - rank(b));
    // unrein: gleiche Vokale ab Reimvokal, andere Konsonanten
    const vk = rp.tail.filter(t => t.v).map(t => t.q).join('.');
    const vk2 = rp.tail.filter(t => t.v).map(t => vnorm(t.q)).join('.');
    const pool2 = [...new Set([...(I.sk1.get(vk) || []), ...(I.sk2.get(vk2) || []), ...(I.sk1.get(vk2) || [])])];
    const near = pool2.filter(w => !perfect.has(w) && !ident(w)).map(w => ({ w, s: simTail(rp.tail, I.rp.get(w).tail) - Math.min(rank(w), 60000) / 200000 })).sort((a, b) => b.s - a.s).map(x => x.w);
    // mehrsilbig: Vokalfolge der letzten 2–3 Silben (bei Phrasen über Wortgrenzen)
    const phraseT = words.flatMap(x => tokens(x, L)); const pv = phraseT.filter(t => t.v).map(t => t.q);
    const multi = [];
    if (pv.length >= 2) {
      const want = pv.slice(-3);
      const pool = (lang === 'de' ? DE : EN);
      for (const w of pool) {
        if (w.length < 4 || ident(w)) continue;
        const e = I.rp.get(w); if (!e) continue; const v = e.vow; if (v.length < 2) continue;
        let m = 0; while (m < want.length && m < v.length && v[v.length - 1 - m] === want[want.length - 1 - m]) m++;
        if (m >= 2) { const full = v.slice(-m).filter(x => x !== '@' && x !== '6').length; if (full >= 1 && (m >= 3 || full >= 2)) multi.push({ w, m, r: rank(w) }); }
        if (multi.length > 4000) break;
      }
      multi.sort((a, b) => b.m - a.m || a.r - b.r);
    }
    const all = [...pr, ...near, ...multi.map(x => x.w)];
    const clever = [...new Set(all)].filter(w => (rank(w) > (L === 'de' ? DEN : 15000) || w.length >= 9 || RARE_RE.test(w)) && !ident(w)).slice(0, 40);
    return { lang: L, rein: pr.slice(0, 80), unrein: near.slice(0, 50), mehr: [...new Set(multi.map(x => x.w))].slice(0, 40), schlau: clever, key: rp.key };
  }
  function guessLang(s) {
    if (/[äöüß]/i.test(s)) return 'de';
    const w = s.toLowerCase().split(/\s+/);
    const en = w.filter(x => /^(the|you|and|my|i|me|is|are|of|to|it|in|we|your|love|no|never|ever|night|light|fire|time)$/.test(x) || /(ing|ght|tion|y)$/.test(x)).length;
    return en > w.length / 3 ? 'en' : 'de';
  }

  // ---------- Silben, Betonung, Zeilen ----------
  const splitWords = line => (line.match(/[A-Za-zÄÖÜäöüßéè']+/g) || []);
  function wordSyl(w, lang) { const T = tokens(w, lang); return Math.max(1, T.filter(t => t.v).length); }
  function lineSyl(line, lang) { return splitWords(line).reduce((s, w) => s + wordSyl(w, lang), 0); }
  // Silben mit Betonung (für Flow-Raster): [{txt, stress}]
  function sylls(line, lang) {
    const out = [];
    splitWords(line).forEach(w => {
      const T = tokens(w, lang); const vi = T.map((t, k) => t.v ? k : -1).filter(k => k >= 0); const en = isEn(w, lang);
      const si = en ? enStressIdx(T) : deStressIdx(T, w);
      const n = Math.max(1, vi.length);
      // Wort grob in n Teile für die Anzeige zerlegen
      const parts = hyph(w, n);
      const short = w.length <= 3 && /^(der|die|das|ein|und|ich|du|er|es|wir|ihr|sie|zu|in|an|im|am|the|a|an|to|of|and|i|my|is|it|in|on)$/i.test(w);
      vi.forEach((k, j) => out.push({ txt: parts[j] || '', stress: !short && k === si, word: w }));
      if (!vi.length) out.push({ txt: w, stress: false, word: w });
    });
    return out;
  }
  const ONS = ['schl', 'schm', 'schn', 'schr', 'schw', 'sch', 'spr', 'str', 'pfl', 'pfr', 'bl', 'br', 'dr', 'fl', 'fr', 'gl', 'gr', 'kl', 'kn', 'kr', 'pl', 'pr', 'tr', 'zw', 'pf', 'ch', 'ck', 'ph', 'th', 'qu'];
  function hyph(w, n) {
    if (n <= 1) return [w];
    const groups = []; const re = /(äu|eu|ei|ai|au|ie|aa|ee|oo|[aeiouäöüy])/gi; let m;
    while ((m = re.exec(w))) groups.push([m.index, m.index + m[0].length]);
    if (groups.length < 2) return [w, ...Array(n - 1).fill('')];
    const parts = []; let start = 0;
    for (let g = 0; g < groups.length - 1; g++) {
      const a = groups[g][1], b = groups[g + 1][0]; const cl = w.slice(a, b).toLowerCase();
      let on = cl.length ? 1 : 0;
      for (const o of ONS) if (cl.length >= o.length && cl.endsWith(o)) { on = Math.max(on, o.length); break; }
      if (on > cl.length) on = cl.length;
      const cut = b - on; parts.push(w.slice(start, cut)); start = cut;
    }
    parts.push(w.slice(start));
    while (parts.length > n) { const x = parts.pop(); parts[parts.length - 1] += x; }
    while (parts.length < n) parts.push('');
    return parts;
  }
  const lastWord = line => { const w = splitWords(line); return w[w.length - 1] || ''; };
  // Reimschema der Zeilenenden
  function scheme(lines, lang) {
    const ends = lines.map(l => { const w = lastWord(l); return w ? rhymeParts(w, lang === 'mix' ? 'mix' : lang) : null; });
    const vkey = e => e.tail.filter(t => t.v).map(t => vnorm(t.q)).join('.');
    const gid = Array(lines.length).fill(-1), near = Array(lines.length).fill(false); const groups = [];
    ends.forEach((e, i) => {
      if (!e) return;
      let g = groups.findIndex(G => G.keys.some(k => keyVariants(e.key).some(x => keyVariants(k).includes(x))));
      if (g < 0) { g = groups.findIndex(G => G.vk === vkey(e)); if (g >= 0) near[i] = true; }
      if (g < 0) { groups.push({ keys: [e.key], vk: vkey(e), n: 0 }); g = groups.length - 1; } else groups[g].keys.push(e.key);
      groups[g].n++; gid[i] = g;
    });
    const letter = {}; let nx = 0;
    return gid.map((g, i) => { if (g < 0) return ''; if (groups[g].n < 2) return '·'; if (letter[g] == null) letter[g] = String.fromCharCode(65 + (nx++ % 26)); return letter[g] + (near[i] ? '~' : ''); });
  }

  // ---------- Klischees & Füllwörter ----------
  const KLISCHEE_DE = ['herz.*schmerz', 'schmerz.*herz', 'für immer und ewig', 'tränen in (den|meinen) augen', 'feuer in (mir|meinem herzen)', 'durch die nacht', 'gegen den strom', 'bis ans ende der welt', 'mein ein und alles', 'wie ein vogel', 'auf wolke sieben', 'die zeit heilt', 'nie wieder', 'in deinen armen', 'sterne am himmel', 'brennendes herz', 'gebrochenes herz', 'leben ist ein spiel', 'kopf hoch', 'wir sind frei', 'licht am ende des tunnels', 'liebe.*triebe', 'sonne.*wonne', 'nacht.*gedacht', 'schicksal'];
  const KLISCHEE_EN = ['fire.*desire', 'heart.*apart', 'forever and ever', 'tears in my eyes', 'through the night', 'broken heart', 'set me free', 'end of the world', 'light at the end', 'love.*above', 'cry.*goodbye', 'meant to be', 'falling apart', 'heart of gold', 'burning bright'];
  const FUELL_DE = ['ganz', 'sehr', 'halt', 'eben', 'einfach', 'irgendwie', 'wirklich', 'total', 'echt', 'mal', 'doch', 'schon', 'eigentlich', 'quasi', 'gerade', 'immer noch', 'so'];
  const FUELL_EN = ['really', 'very', 'just', 'so', 'kinda', 'like', 'totally', 'actually', 'yeah', 'oh'];
  function lint(text, lang) {
    const out = []; const lines = text.split('\n');
    lines.forEach((l, i) => {
      const lo = l.toLowerCase(); if (!lo.trim()) return;
      [...KLISCHEE_DE, ...(lang !== 'de' ? KLISCHEE_EN : [])].forEach(k => { if (new RegExp(k).test(lo)) out.push({ i, art: 'Klischee', t: `„${k.replace(/\.\*/g, ' … ').replace(/\\/g, '')}“ hat man schon oft gehört. Was ist dein eigenes Bild dafür?` }); });
      const F = lang === 'en' ? FUELL_EN : lang === 'mix' ? [...FUELL_DE, ...FUELL_EN] : FUELL_DE;
      const found = F.filter(f => new RegExp('(^|\\s)' + f + '(\\s|$|[,.!?])').test(lo));
      if (found.length) out.push({ i, art: 'Füllwort', t: `${found.map(x => '„' + x + '“').join(', ')}: oft nur Silbenfüller. Raus damit oder durch ein starkes Wort ersetzen?` });
      const ws = splitWords(lo); const dup = ws.filter((w, k) => w.length > 3 && ws.indexOf(w) !== k);
      if (dup.length) out.push({ i, art: 'Wiederholung', t: `„${dup[0]}“ kommt doppelt vor. Absicht (Hook) oder Zufall?` });
    });
    return out;
  }

  // ---------- Teekesselchen (Doppelbedeutungen) & Redewendungen ----------
  const TEEKESSEL = [
    ['Bank', 'Sitzbank / Geldinstitut'], ['Schloss', 'Burg / Türschloss'], ['Kiefer', 'Baum / Knochen'], ['Strom', 'Fluss / Elektrizität'], ['Leiter', 'Chef / Stufenleiter'],
    ['Bremse', 'am Rad / Stechfliege'], ['Hahn', 'Vogel / Wasserhahn'], ['Tor', 'Fußballtor / Narr'], ['Läufer', 'Sportler / Teppich / Schachfigur'], ['Birne', 'Obst / Glühbirne / Kopf'],
    ['Mutter', 'Mama / Schraubenmutter'], ['Schimmel', 'Pferd / Pilz'], ['Kater', 'Katze / nach der Party'], ['Decke', 'Zimmerdecke / Bettdecke'], ['Zug', 'Bahn / Luftzug / Schachzug'],
    ['Netz', 'Fischernetz / Internet'], ['Blatt', 'Laub / Papier / Kartenhand'], ['Note', 'Schulnote / Musiknote'], ['Satz', 'Grammatik / Sprung / Kaffeesatz'], ['Takt', 'Rhythmus / Taktgefühl'],
    ['Stimme', 'Gesang / Wahlstimme'], ['Platte', 'Schallplatte / Glatze / Steinplatte'], ['Band', 'Musikgruppe / Buchband / Stoffband'], ['Ball', 'Spielball / Tanzball'], ['Erde', 'Planet / Boden'],
    ['Wurf', 'Werfen / Tierbabys'], ['Flügel', 'Vogel / Klavier'], ['Feder', 'Vogel / Metallfeder / Schreibfeder'], ['Krone', 'König / Zahnkrone / Baumkrone'], ['Pony', 'Pferd / Frisur'],
    ['Steuer', 'Lenkrad / Abgabe'], ['Absatz', 'Schuh / Text / Verkauf'], ['Schnecke', 'Tier / Gebäck'], ['Kapelle', 'Kirche / Blasband'], ['Gericht', 'Essen / Justiz'],
    ['Probe', 'Bandprobe / Test'], ['Rock', 'Musik / Kleidungsstück'], ['Saite / Seite', 'Gitarre / Buch'], ['Schlag', 'Drumschlag / Hieb / Schlaganfall'], ['Becken', 'Cymbal / Waschbecken / Hüfte'],
    ['Fell', 'Trommelfell / Tierfell'], ['Stick', 'Drumstick / USB-Stick'], ['Kessel', 'Trommelkessel / Teekessel / Polizei-Kessel'], ['Bass', 'Instrument / tiefer Ton / Fisch (Barsch)'], ['Lauf', 'Rennen / Gewehrlauf / Tonleiter'],
    ['Wahl', 'Entscheidung / Abstimmung'], ['Schein', 'Licht / Geldschein / Täuschung'], ['Stoff', 'Material / Drogen / Lernstoff'], ['Zelle', 'Gefängnis / Biologie / Akku'], ['Grund', 'Ursache / Boden']
  ];
  const REDEW = [
    'Den Nagel auf den Kopf treffen', 'Die Kirche im Dorf lassen', 'Mit dem Kopf durch die Wand', 'Auf dem Holzweg sein', 'Den Bock zum Gärtner machen', 'Ins Gras beißen', 'Die Katze im Sack kaufen',
    'Jemandem einen Bären aufbinden', 'Das Kind mit dem Bade ausschütten', 'Öl ins Feuer gießen', 'Auf großem Fuß leben', 'Die Flinte ins Korn werfen', 'Sein Fett wegbekommen', 'Alles auf eine Karte setzen',
    'Unter einer Decke stecken', 'Den Faden verlieren', 'Am Boden zerstört', 'Ein Brett vor dem Kopf haben', 'Die Rechnung ohne den Wirt machen', 'Etwas auf die lange Bank schieben', 'Aus allen Wolken fallen',
    'Den Ast absägen, auf dem man sitzt', 'Mit dem Feuer spielen', 'Durch die Blume sagen', 'Die Hosen anhaben', 'Kalte Füße bekommen', 'Die Nase voll haben', 'Ins Fettnäpfchen treten', 'Tomaten auf den Augen haben',
    'Jemandem das Wasser reichen', 'Über den Tellerrand schauen', 'Leben wie Gott in Frankreich', 'Den Kopf in den Sand stecken', 'Zwei Fliegen mit einer Klappe', 'Auf Wolke sieben', 'Viel Lärm um nichts',
    'Wer den Pfennig nicht ehrt', 'Lügen haben kurze Beine', 'Der Apfel fällt nicht weit vom Stamm', 'Morgenstund hat Gold im Mund', 'Reden ist Silber, Schweigen ist Gold', 'Was Hänschen nicht lernt',
    'Hunde, die bellen, beißen nicht', 'Wer zuletzt lacht, lacht am besten', 'Ohne Fleiß kein Preis', 'Kleider machen Leute', 'Aller Anfang ist schwer', 'Die Würfel sind gefallen', 'Alles hat ein Ende, nur die Wurst hat zwei'
  ];
  const DREH = ['Nimm sie wörtlich und erzähl, was dann wirklich passiert.', 'Tausch ein einziges Wort aus und kipp so die Bedeutung.', 'Dreh sie ins Gegenteil.', 'Lass jemanden sie völlig falsch verstehen.', 'Setz sie in eine moderne Situation (Handy, Job, WG).', 'Benutz nur die erste Hälfte und überrasch mit dem Ende.'];
  const SICHT = ['deines Gegners oder der Person, über die du singst', 'eines Gegenstands im Raum (Spiegel, Sofa, Handy)', 'deines 80-jährigen Ichs', 'deines 12-jährigen Ichs', 'der Stadt, in der das passiert', 'des Songs selbst', 'eines völlig Unbeteiligten, der zufällig zuguckt', 'eines Haustiers', 'der Wahrheit, als wäre sie eine Person', 'eines Nachrichtensprechers, ganz sachlich'];
  const TWIST = ['Erzähl eine Liebesgeschichte wie eine Gebrauchsanweisung.', 'Bejubel etwas Schreckliches so überzeugend, dass es ironisch wird.', 'Bau eine Figur, die das Gegenteil von dir denkt, und lass sie singen.', 'Die letzte Zeile verrät, dass alles anders war, als man dachte.', 'Beschreib ein großes Gefühl nur über kleine Alltagsdetails.', 'Schreib wütend, aber über etwas Lächerliches (Pfandautomat, Rasenmäher).', 'Mach aus einer Redewendung eine wörtliche Geschichte.', 'Singe gegen dich selbst.'];
  const SCHLAU = { // Bad-Religion-Schublade: Fremdwörter mit Wumms
    de: ['Paradigma', 'Entropie', 'Hybris', 'Dogma', 'Apathie', 'Ignoranz', 'Konsens', 'Hegemonie', 'Kakophonie', 'Utopie', 'Dystopie', 'Prämisse', 'Ambivalenz', 'Dekadenz', 'Doktrin', 'Euphorie', 'Fatalismus', 'Hysterie', 'Illusion', 'Konformität', 'Lethargie', 'Moral', 'Nihilismus', 'Opportunist', 'Propaganda', 'Rhetorik', 'Sabotage', 'Symbiose', 'Tyrannei', 'Vakuum', 'Zynismus', 'Anarchie', 'Inquisition', 'Evolution', 'Konsum', 'Kapitulation', 'Rebellion', 'Resignation', 'Kollision', 'Isolation', 'Diskrepanz', 'Absurdität', 'Monotonie', 'Kontrolle', 'Fassade', 'Genesis', 'Analogie', 'Algorithmus'],
    en: ['paradigm', 'entropy', 'hubris', 'dogma', 'apathy', 'ignorance', 'consensus', 'hegemony', 'cacophony', 'utopia', 'dystopia', 'premise', 'ambivalence', 'decadence', 'doctrine', 'euphoria', 'fatalism', 'hysteria', 'illusion', 'conformity', 'lethargy', 'nihilism', 'propaganda', 'rhetoric', 'sabotage', 'symbiosis', 'tyranny', 'vacuum', 'cynicism', 'anarchy', 'inquisition', 'evolution', 'complacency', 'sanctuary', 'oblivion', 'consequence', 'epiphany', 'antidote', 'requiem', 'manifesto']
  };
  return { deTokens, enTokens, tokens, rhymeParts, rhymes, ready, loadDE, loadEN, lineSyl, wordSyl, sylls, scheme, lint, lastWord, splitWords, guessLang, TEEKESSEL, REDEW, DREH, SICHT, TWIST, SCHLAU, get hasEN() { return !!ENP; } };
})();
