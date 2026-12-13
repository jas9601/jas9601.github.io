// Krachkladde – KI über den Link-Helfer (Cloudflare, kostenlos). Alle Anweisungen stecken hier in der App.
'use strict';
const KI = (() => {
  const MODELLE = ['@cf/google/gemma-4-26b-a4b-it', '@cf/zai-org/glm-4.7-flash', '@cf/meta/llama-3.3-70b-instruct-fp8-fast'];
  function helper() {
    const s = LS.get('set', {}); if (s.helper) return s.helper;
    try { const v = JSON.parse(localStorage.getItem('vk-meta') || 'null'); if (v && v.helper) return v.helper; } catch (e) { }
    return '';
  }
  const ok = () => !!helper() && navigator.onLine !== false && LS.get('set', {}).ki !== false;
  const BASE = 'Du bist ein erfahrener Songwriting-Coach für Rock, Punk, Pop-Punk und Nu Metal (gern mit gerappten Parts). Der Nutzer schreibt seine Songs selbst und will KEINE fertigen Texte von dir. Du lieferst nur Bausteine, Hinweise und Fragen, außer es wird ausdrücklich nach Zeilen gefragt. Vorbilder des Nutzers: Alligatoah (Wortspiele, Doppeldeutigkeit, Rollen, Satire mit Twist) und Bad Religion (dichte, kluge, gesellschaftskritische Texte mit großem Vokabular). Antworte ausschließlich mit gültigem JSON ohne Erklärtext und ohne Markdown.';
  async function post(messages, max = 900, temp = 0.7) {
    const h = helper(); if (!h) throw new Error('Für KI-Funktionen trag unter ⚙ den Link-Helfer ein (derselbe wie in der Vorratskammer).');
    const c = new AbortController(), t = setTimeout(() => c.abort(), 90000);
    try {
      const r = await fetch(h.replace(/\/+$/, '') + '/ki', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ modelle: MODELLE, messages, max_tokens: max, temperature: temp }), signal: c.signal });
      let j = {}; try { j = await r.json(); } catch (e) { }
      if (!r.ok || j.error) throw new Error(j.error || 'Die KI hat gerade nicht geantwortet.');
      return String(j.text || '');
    } catch (e) { if (e.name === 'AbortError') throw new Error('Die KI hat zu lange gebraucht. Nochmal?'); if (e instanceof TypeError) throw new Error('Keine Verbindung zum Link-Helfer. Bist du online?'); throw e; }
    finally { clearTimeout(t); }
  }
  function json(txt) {
    txt = txt.replace(/```json|```/g, ''); const a = txt.indexOf('{'), b = txt.lastIndexOf('}'); if (a < 0 || b < a) throw new Error('Die KI hat Quatsch geantwortet. Nochmal versuchen?');
    try { return JSON.parse(txt.slice(a, b + 1)); } catch (e) { try { return JSON.parse(txt.slice(a, b + 1).replace(/,\s*([}\]])/g, '$1').replace(/[“”]/g, '"')); } catch (e2) { throw new Error('Die KI hat Quatsch geantwortet. Nochmal versuchen?'); } }
  }
  const arr = (x, n = 20, l = 120) => (Array.isArray(x) ? x : []).map(v => String(typeof v === 'object' && v ? Object.values(v).join(' – ') : v ?? '').trim().slice(0, l)).filter(Boolean).slice(0, n);
  const sprache = l => l === 'en' ? 'Englisch' : l === 'mix' ? 'Deutsch oder Englisch (passend zum Kontext)' : 'Deutsch';
  async function ask(system, user, max, temp) { return json(await post([{ role: 'system', content: BASE + ' ' + system }, { role: 'user', content: user }], max, temp)); }

  return {
    ok, helper,
    async reime(wort, lang) {
      const j = await ask(`Du bist ein Reimlexikon. Nur echte, existierende Wörter oder kurze natürliche Wendungen. Format: {"rein":["…"],"unrein":["…"],"mehrsilbig":["…"]}. rein: bis 20 reine Reime, unrein: bis 15 unreine Reime/Assonanzen, mehrsilbig: bis 12 mehrsilbige Reime oder kurze Phrasen (gut für Rap-Parts), gern auch kluge, seltene Wörter.`, `Reime auf „${wort}“. Sprache: ${sprache(lang)}.`, 700, 0.5);
      return { rein: arr(j.rein, 20, 40), unrein: arr(j.unrein, 15, 40), mehr: arr(j.mehrsilbig, 12, 60) };
    },
    async booster(text, lang, kontext) {
      const j = await ask(`Aufgabe „Schlauer klingen“: Finde in der Zeile die schwachen, abgenutzten oder ungenauen Wörter und schlage für jedes 3–5 präzisere, kantigere oder klügere Alternativen vor (gern Fremdwörter, Fachbegriffe, starke Verben, konkrete Bilder). Schreibe die Zeile NICHT neu. Format: {"woerter":[{"wort":"…","alternativen":["…"],"warum":"kurz"}]}`, `Zeile: „${text}“\nSprache: ${sprache(lang)}${kontext ? '\nSong-Thema: ' + kontext : ''}`, 800, 0.7);
      return (Array.isArray(j.woerter) ? j.woerter : []).slice(0, 6).map(w => ({ wort: String(w.wort || '').slice(0, 40), alt: arr(w.alternativen, 6, 40), warum: String(w.warum || '').slice(0, 140) })).filter(w => w.wort);
    },
    async wortspiel(begriff, lang) {
      const j = await ask(`Aufgabe „Wortspiel-Werkstatt“ im Stil von Alligatoah: Finde zum Begriff Doppelbedeutungen, passende Redewendungen mit einer Idee, wie man sie verdrehen könnte, und Wörter, die ähnlich klingen, aber etwas anderes bedeuten. Keine fertigen Songzeilen. Format: {"doppeldeutig":[{"wort":"…","bedeutungen":"…"}],"redewendungen":[{"original":"…","dreh":"Idee, wie man sie umdeuten kann"}],"klangaehnlich":["…"]}`, `Begriff oder Thema: „${begriff}“. Sprache: ${sprache(lang)}.`, 900, 0.85);
      return { dd: (j.doppeldeutig || []).slice(0, 6).map(x => ({ w: String(x.wort || ''), b: String(x.bedeutungen || '') })), rw: (j.redewendungen || []).slice(0, 6).map(x => ({ o: String(x.original || ''), d: String(x.dreh || '') })), kl: arr(j.klangaehnlich, 10, 40) };
    },
    async perspektive(text, lang) {
      const j = await ask(`Aufgabe „Perspektiv-Schalter“: Schlage 5 überraschende Blickwinkel vor, aus denen man diesen Text erzählen könnte. Zu jedem eine Leitfrage, die der Nutzer selbst beantwortet. Keine fertigen Zeilen. Format: {"blickwinkel":[{"wer":"…","frage":"…"}]}`, `Text:\n${text}\nSprache: ${sprache(lang)}`, 700, 0.9);
      return (j.blickwinkel || []).slice(0, 6).map(x => ({ wer: String(x.wer || ''), frage: String(x.frage || '') })).filter(x => x.wer);
    },
    async feedback(text, lang, meta) {
      const j = await ask(`Aufgabe: ehrliches, konstruktives Feedback zu einem Songtext-Teil wie ein guter Bandkollege. Achte auf Klischees, Füllwörter, schwache Reime, holprige Betonung, fehlende Bilder, roten Faden. Schreibe KEINE neuen Zeilen, gib nur Hinweise und Fragen. Höchstens 6 Hinweise, plus ein Lob. Format: {"lob":"…","hinweise":[{"zeile":1,"art":"Klischee|Füllwort|Reim|Rhythmus|Bild|Logik","tipp":"…"}]}`, `Teil: ${meta || ''}\nSprache: ${sprache(lang)}\nText (Zeilen nummeriert):\n${text.split('\n').map((l, i) => (i + 1) + ': ' + l).join('\n')}`, 900, 0.5);
      return { lob: String(j.lob || ''), h: (j.hinweise || []).slice(0, 8).map(x => ({ z: parseInt(x.zeile) || 0, art: String(x.art || ''), t: String(x.tipp || '') })).filter(x => x.t) };
    },
    async notbremse({ vorher, ziel, silben, reimAuf, thema, lang, nicht }) {
      const j = await ask(`Aufgabe „Notbremse“: Der Nutzer steckt fest und bittet ausdrücklich um Vorschläge für GENAU EINE nächste Zeile. Gib 3 unterschiedliche Varianten (eine direkte, eine bildhafte, eine mit Wortspiel oder Twist). Halte die Silbenzahl ungefähr ein und reime wie gewünscht. Keine Klischees wie Herz/Schmerz. Format: {"zeilen":["…","…","…"]}`, `Song-Thema: ${thema || 'unbekannt'}\nBisheriger Text:\n${vorher || '(noch nichts)'}\n${ziel ? 'Worum es in der Zeile gehen soll: ' + ziel + '\n' : ''}Silben ungefähr: ${silben || 'egal'}\n${reimAuf ? 'Soll sich reimen auf: „' + reimAuf + '“\n' : ''}Sprache: ${sprache(lang)}${nicht && nicht.length ? '\nNICHT wiederholen: ' + nicht.join(' | ') : ''}`, 500, 0.95);
      return arr(j.zeilen, 3, 140);
    },
    async ideen(thema, lang) {
      const j = await ask(`Aufgabe: Bausteine für einen Song zum Thema. Keine fertigen Zeilen. Format: {"titel":["5 Songtitel"],"bilder":["6 konkrete, starke Bilder oder Metaphern (Stichworte)"],"winkel":["4 überraschende Herangehensweisen, z. B. Rolle, Ironie, Twist"],"woerter":["10 kluge oder kantige Schlüsselwörter"]}`, `Thema: ${thema}\nSprache: ${sprache(lang)}`, 800, 0.95);
      return { titel: arr(j.titel, 6, 60), bilder: arr(j.bilder, 8, 90), winkel: arr(j.winkel, 5, 160), woerter: arr(j.woerter, 12, 30) };
    },
    async theorie(frage, kontext) {
      const t = await post([{ role: 'system', content: 'Du bist ein geduldiger Musiklehrer für einen Schlagzeuger, der früher nach Noten Keyboard gespielt hat und jetzt Punkrock-Songs schreiben will. Erkläre kurz, konkret und auf Deutsch, mit Beispielen in Akkorden und Powerchords. Höchstens 150 Wörter. Kein Markdown außer einfachen Absätzen.' }, { role: 'user', content: (kontext ? 'Kontext: ' + kontext + '\n' : '') + frage }], 600, 0.4);
      return t.replace(/[*#]/g, '').trim();
    }
  };
})();
