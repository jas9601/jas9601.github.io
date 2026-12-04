// Link-Helfer für die Vorratskammer (Cloudflare Worker, kostenlos)
// Holt eine Rezeptseite und liest die Rezeptdaten aus, die fast alle Rezeptseiten
// maschinenlesbar mitliefern (schema.org/Recipe). Gibt Name, Portionen, Zutaten und Schritte zurück.
//
// Aufruf: https://DEIN-HELFER.workers.dev/?url=https://www.chefkoch.de/rezepte/...
//
// Außerdem: KI-Rezepte über Cloudflare Workers AI (kostenloses Tageskontingent).
// Dafür braucht der Worker eine Bindung: Settings → Bindings → Add → Workers AI → Name: AI
// Aufruf: POST https://DEIN-HELFER.workers.dev/ai

// Nur deine App darf den Helfer benutzen:
const ERLAUBT = ['https://jas9601.github.io'];

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ERLAUBT.includes(origin) ? origin : ERLAUBT[0],
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
    };
    const antwort = (daten, status = 200) =>
      new Response(JSON.stringify(daten), { status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } });

    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (origin && !ERLAUBT.includes(origin)) return antwort({ error: 'Nicht erlaubt' }, 403);

    if (new URL(request.url).pathname.replace(/\/+$/, '') === '/ai') {
      if (request.method !== 'POST') return antwort({ error: 'Bitte per POST' }, 405);
      return kiRezept(request, env, antwort);
    }

    let ziel;
    try { ziel = new URL(new URL(request.url).searchParams.get('url') || ''); }
    catch { return antwort({ error: 'Ungültiger Link' }, 400); }
    if (!/^https?:$/.test(ziel.protocol)) return antwort({ error: 'Nur http/https' }, 400);

    let html;
    try {
      const r = await fetch(ziel.toString(), {
        redirect: 'follow',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml',
          'Accept-Language': 'de-DE,de;q=0.9',
        },
      });
      if (!r.ok) return antwort({ error: 'Seite antwortet mit ' + r.status }, 502);
      html = (await r.text()).slice(0, 4_000_000);
    } catch {
      return antwort({ error: 'Seite nicht erreichbar' }, 502);
    }

    let rezept = null;
    for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
      try { rezept = finde(JSON.parse(m[1].trim())); } catch { /* kaputtes JSON überspringen */ }
      if (rezept) break;
    }
    if (!rezept) return antwort({ error: 'Kein Rezept gefunden' }, 404);

    const zutaten = [].concat(rezept.recipeIngredient || rezept.ingredients || []).map(sauber).filter(Boolean);
    const portionen = [].concat(rezept.recipeYield || []).map(String).find(s => /\d/.test(s)) || '';
    return antwort({
      name: sauber(rezept.name),
      yield: (portionen.match(/\d+/) || [''])[0],
      ingredients: zutaten,
      steps: schritte(rezept.recipeInstructions).map(sauber).filter(Boolean),
    });
  },
};

function istRezept(x) {
  const t = x && x['@type'];
  return t === 'Recipe' || (Array.isArray(t) && t.includes('Recipe'));
}
function finde(x) {
  if (!x || typeof x !== 'object') return null;
  if (Array.isArray(x)) { for (const y of x) { const r = finde(y); if (r) return r; } return null; }
  if (istRezept(x)) return x;
  return finde(x['@graph']) || finde(x.mainEntity) || finde(x.mainEntityOfPage);
}
function schritte(i) {
  if (!i) return [];
  if (typeof i === 'string') return i.split(/\n+/);
  if (Array.isArray(i)) return i.flatMap(schritte);
  if (i.itemListElement) return schritte(i.itemListElement);
  return [i.text || i.name || ''];
}
function sauber(s) {
  return String(s ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&([a-z]+\d*);/gi, (m, n) => (n in ZEICHEN ? ZEICHEN[n] : m))
    .replace(/\s+/g, ' ').trim();
}

const ZEICHEN = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', auml: 'ä', ouml: 'ö', uuml: 'ü',
  Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß', euro: '€', ndash: '–', mdash: '—', hellip: '…',
  frac12: '½', frac14: '¼', frac34: '¾', deg: '°', eacute: 'é', egrave: 'è', agrave: 'à', ccedil: 'ç',
};

// ---------- KI-Rezepte ----------
// Kostenlose Modelle, in dieser Reihenfolge probiert:
const MODELLE = ['@cf/google/gemma-4-26b-a4b-it', '@cf/zai-org/glm-4.7-flash', '@cf/meta/llama-3.3-70b-instruct-fp8-fast'];
const ERN = {
  alles: 'keine Einschränkung',
  pesce: 'pescetarisch (kein Fleisch, Fisch ist erlaubt)',
  veggie: 'vegetarisch (kein Fleisch, kein Fisch, keine Gelatine)',
  vegan: 'vegan (keinerlei tierische Produkte: kein Fleisch, kein Fisch, keine Milch, keine Butter, keine Sahne, kein Käse, keine Eier, kein Honig)',
};
const kurz = (x, n) => String(x ?? '').replace(/[\r\n]+/g, ' ').slice(0, n).trim();
const liste = (a, n, m) => (Array.isArray(a) ? a : []).map(x => kurz(x, m)).filter(Boolean).slice(0, n);

async function kiRezept(request, env, antwort) {
  if (!env || !env.AI) return antwort({ error: 'Beim Link-Helfer fehlt noch die KI-Bindung (Settings → Bindings → Workers AI, Name: AI).' }, 500);
  let b;
  const body = await request.text();
  if (body.length > 6_000_000) return antwort({ error: 'Das Foto ist zu groß.' }, 413);
  try { b = JSON.parse(body); } catch { return antwort({ error: 'Ungültige Anfrage' }, 400); }
  if (b.modus === 'bon' || b.modus === 'text') return kiAktionen(b, env, antwort);
  if (b.modus === 'foto') return kiFoto(b, env, antwort);
  if (b.modus === 'woche') return kiWoche(b, env, antwort);
  const p = b.profil || {};
  const port = Math.min(12, Math.max(1, parseInt(b.portionen) || 2));
  const anzahl = b.modus === 'vorrat' ? Math.min(3, Math.max(1, parseInt(b.anzahl) || 3)) : 1;
  const nein = liste(p.nichtMoegen, 20, 40), allerg = liste(p.allergien, 20, 40), fokus = liste(p.fokus, 8, 30);
  const z = [];
  if (b.modus === 'vorrat') {
    z.push(`Schlage ${anzahl} unterschiedliche Rezepte vor, die möglichst viel aus diesem Vorrat verwenden: ${liste(b.vorrat, 80, 40).join(', ')}.`);
    const dr = liste(b.dringend, 20, 40);
    if (dr.length) z.push(`Diese Zutaten müssen bald weg und sollen bevorzugt verwendet werden: ${dr.join(', ')}.`);
    z.push('Ein paar Zutaten dürfen fehlen, aber möglichst wenige. Grundzutaten wie Salz, Pfeffer, Öl und Wasser gelten als vorhanden.');
  } else {
    z.push(`Erstelle 1 Rezept für: ${kurz(b.wunsch, 200)}`);
  }
  z.push(b.auflaufform ? `Portionen: ${port} – das ist eine große Auflaufform, plane die Mengen für eine große, gut gefüllte Form.` : `Portionen: ${port}.`);
  z.push(`Ernährungsweise, strikt einhalten: ${ERN[p.ernaehrung] || ERN.alles}. Widerspricht der Wunsch der Ernährungsweise, mach eine passende Variante und erwähne das im Tipp.`);
  if (nein.length) z.push(`Diese Zutaten mag die Person nicht, niemals verwenden: ${nein.join(', ')}.`);
  if (allerg.length) z.push(`Allergien/Unverträglichkeiten, strikt vermeiden, auch in Spuren und Fertigprodukten: ${allerg.join(', ')}.`);
  if (p.ausgewogen) {
    z.push('Achte auf eine ausgewogene Mahlzeit: Gemüse, eine gute Eiweißquelle und Ballaststoffe.');
    if (fokus.length) z.push(`In letzter Zeit kam zu kurz: ${fokus.join(', ')}. Baue davon etwas ein, wenn es passt.`);
    if (p.ernaehrung === 'vegan') z.push('Achte besonders auf pflanzliches Eiweiß, Eisen und Calcium.');
  }
  const system = 'Du bist ein erfahrener Koch und schreibst Rezepte für eine deutsche Vorrats-App. Antworte ausschließlich mit gültigem JSON, ohne Erklärtext und ohne Markdown. ' +
    'Format: {"rezepte":[{"name":"...","portionen":2,"zutaten":["200 g Rigatoni","1 Zwiebel"],"schritte":["...","..."],"tipp":"..."}]}. ' +
    'Regeln: Alles auf Deutsch. Jede Zutat als eigener Eintrag im Format "Menge Einheit Zutat" mit metrischen Einheiten oder EL, TL, Prise, Stück; Zusätze wie "gehackt" nach einem Komma. ' +
    'Schritte kurz, klar und in der richtigen Reihenfolge, mit Garzeiten in Minuten. "tipp" ist ein kurzer Satz, z. B. zu Nährstoffen oder einer Variante. Erfinde keine unrealistischen Mengen.';
  const { text, fehler } = await frage(env, MODELLE, [{ role: 'system', content: system }, { role: 'user', content: z.join('\n') }], anzahl > 1 ? 2400 : 1400, 0.6);
  if (!text) return antwort({ error: 'Die KI ist gerade nicht erreichbar. ' + kurz(fehler, 120) }, 502);
  const j = json(text);
  const roh = j && (Array.isArray(j.rezepte) ? j.rezepte : Array.isArray(j) ? j : j.name ? [j] : []);
  const rezepte = (roh || []).slice(0, anzahl).map(r => ({
    name: kurz(r.name, 120),
    portionen: parseInt(r.portionen) || port,
    zutaten: liste(r.zutaten, 40, 160),
    schritte: liste(r.schritte, 30, 600),
    tipp: kurz(r.tipp, 300),
  })).filter(r => r.name && r.zutaten.length);
  if (!rezepte.length) return antwort({ error: 'Die KI hat kein brauchbares Rezept geliefert. Versuch es nochmal.' }, 502);
  return antwort({ rezepte });
}

// ---------- gemeinsame KI-Helfer ----------
async function frage(env, modelle, messages, max_tokens, temperature) {
  let fehler = '';
  for (const m of modelle) {
    try {
      const out = await env.AI.run(m, { messages, max_tokens, temperature });
      const r = out && (out.response ?? out.choices?.[0]?.message?.content ?? out.result?.response);
      if (r && typeof r === 'object') return { text: JSON.stringify(r) };
      if (r) return { text: String(r) };
    } catch (e) { fehler = String(e && e.message || e); }
  }
  return { text: '', fehler };
}
function json(text) {
  try { const a = text.indexOf('{'), e = text.lastIndexOf('}'); return JSON.parse(text.slice(a, e + 1)); } catch { return null; }
}

// ---------- Kassenbon und Schnell-Eingabe ----------
const BILD_MODELLE = ['@cf/google/gemma-4-26b-a4b-it', '@cf/meta/llama-4-scout-17b-16e-instruct'];
const AKTIONEN = ['gekauft', 'leer', 'wenig', 'verbraucht', 'geoeffnet', 'weggeworfen', 'zettel'];
async function kiAktionen(b, env, antwort) {
  const bekannt = liste(b.bekannt, 150, 40);
  const namen = bekannt.length ? ` Wenn ein Name aus dieser Liste passt, nimm genau diesen: ${bekannt.join(', ')}.` : '';
  if (b.modus === 'bon') {
    const bild = String(b.bild || '');
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(bild)) return antwort({ error: 'Kein Foto erhalten.' }, 400);
    const system = 'Du liest deutsche Kassenbons für eine Vorrats-App. Antworte ausschließlich mit JSON ohne Erklärtext: {"artikel":[{"name":"Milch","menge":2}]}. ' +
      'name: kurzer, allgemeiner deutscher Produktname ohne Marke, Gewicht, Fettgehalt oder Abkürzungen, z. B. "MILSANI H-MILCH 3,5%" → "Milch", "BIO BANANEN" → "Bananen", "GUT&GUENST.SPUELMASCH.TABS" → "Spülmaschinentabs". ' +
      'menge: Anzahl Packungen (bei "2 x" die 2, bei Gewichtsartikeln 1). Ignoriere Pfand, Leergut, Tüten, Rabatte, Summen, Steuern und Zahlungsinfos.' + namen;
    const { text, fehler } = await frage(env, BILD_MODELLE, [{ role: 'system', content: system }, { role: 'user', content: [
      { type: 'text', text: 'Lies alle gekauften Artikel von diesem Kassenbon.' },
      { type: 'image_url', image_url: { url: bild } },
    ] }], 1500, 0.1);
    if (!text) return antwort({ error: 'Die KI konnte den Bon gerade nicht lesen. ' + kurz(fehler, 120) }, 502);
    const j = json(text) || {};
    const artikel = (Array.isArray(j.artikel) ? j.artikel : []).slice(0, 60)
      .map(a => ({ name: kurz(a && a.name, 40), menge: Math.min(50, Math.max(1, parseInt(a && a.menge) || 1)) })).filter(a => a.name);
    return antwort({ artikel });
  }
  const system = 'Du übersetzt kurze Notizen über einen Haushaltsvorrat in Aktionen. Antworte ausschließlich mit JSON ohne Erklärtext: {"aktionen":[{"name":"Milch","aktion":"leer","menge":1}]}. ' +
    'Erlaubte Werte für aktion: gekauft (eingekauft, eingeräumt, geholt), leer (aufgebraucht, alle, nichts mehr da), wenig (fast leer, geht zur Neige), verbraucht (eine Packung aufgebraucht, aber noch mehr da), ' +
    'geoeffnet (angebrochen, aufgemacht), weggeworfen (entsorgt, schlecht geworden, abgelaufen), zettel (muss gekauft werden, auf die Liste). ' +
    'name: kurz, ohne Marke, so wie man es auf einen Einkaufszettel schreibt. menge: Anzahl Packungen, sonst 1.' + namen;
  const { text, fehler } = await frage(env, MODELLE, [{ role: 'system', content: system }, { role: 'user', content: kurz(b.text, 500) }], 800, 0.1);
  if (!text) return antwort({ error: 'Die KI ist gerade nicht erreichbar. ' + kurz(fehler, 120) }, 502);
  const j = json(text) || {};
  const aktionen = (Array.isArray(j.aktionen) ? j.aktionen : []).slice(0, 40)
    .map(a => ({ name: kurz(a && a.name, 40), aktion: String(a && a.aktion || '').toLowerCase().replace('ö', 'oe'), menge: Math.min(50, Math.max(1, parseInt(a && a.menge) || 1)) }))
    .filter(a => a.name && AKTIONEN.includes(a.aktion));
  return antwort({ aktionen });
}

// ---------- Kochbuch-Foto → Rezept ----------
async function kiFoto(b, env, antwort) {
  const bild = String(b.bild || '');
  if (!/^data:image\/(jpeg|png|webp);base64,/.test(bild)) return antwort({ error: 'Kein Foto erhalten.' }, 400);
  const system = 'Du liest Rezepte von Fotos (Kochbuchseite, Zeitschrift, handgeschriebener Zettel) für eine deutsche Vorrats-App. Antworte ausschließlich mit JSON ohne Erklärtext: ' +
    '{"rezepte":[{"name":"...","portionen":4,"zutaten":["200 g Mehl"],"schritte":["..."],"tipp":""}]}. ' +
    'Übernimm Titel, Portionen, Zutaten und Schritte so genau wie auf dem Foto, übersetze fremdsprachige Rezepte ins Deutsche, rechne Cups/Ounces in Gramm/Milliliter um. ' +
    'Erfinde nichts dazu; wenn eine Menge fehlt, lass sie weg. Jede Zutat als eigener Eintrag "Menge Einheit Zutat". Steht kein Rezept auf dem Foto, gib {"rezepte":[]} zurück.';
  const { text, fehler } = await frage(env, BILD_MODELLE, [{ role: 'system', content: system }, { role: 'user', content: [
    { type: 'text', text: 'Lies das Rezept von diesem Foto.' }, { type: 'image_url', image_url: { url: bild } },
  ] }], 1800, 0.1);
  if (!text) return antwort({ error: 'Die KI konnte das Foto gerade nicht lesen. ' + kurz(fehler, 120) }, 502);
  const j = json(text) || {};
  const rezepte = (Array.isArray(j.rezepte) ? j.rezepte : j.name ? [j] : []).slice(0, 1).map(sauberRezept).filter(r => r.name && r.zutaten.length);
  return antwort({ rezepte });
}
function sauberRezept(r) {
  return { name: kurz(r && r.name, 120), portionen: parseInt(r && r.portionen) || '', zutaten: liste(r && r.zutaten, 40, 160), schritte: liste(r && r.schritte, 30, 600), tipp: kurz(r && r.tipp, 300) };
}

// ---------- Wochenplan ----------
async function kiWoche(b, env, antwort) {
  const p = b.profil || {};
  const tage = Math.min(7, Math.max(1, parseInt(b.tage) || 5));
  const port = Math.min(12, Math.max(1, parseInt(b.portionen) || 2));
  const form = Math.min(16, Math.max(2, parseInt(p.form) || 8));
  const bekannt = liste(b.bekannt, 60, 120), dr = liste(b.dringend, 20, 40);
  const nein = liste(p.nichtMoegen, 20, 40), allerg = liste(p.allergien, 20, 40), fokus = liste(p.fokus, 8, 30);
  const z = [
    `Plane ${tage} Abendessen für ${tage} aufeinanderfolgende Tage, je ${port} Portionen.`,
    `Vorrat: ${liste(b.vorrat, 80, 40).join(', ') || 'unbekannt'}. Nutze möglichst viel davon, damit wenig eingekauft werden muss.`,
    dr.length ? `Diese Zutaten müssen bald weg, plane sie in den ersten Tagen ein: ${dr.join(', ')}.` : '',
    bekannt.length ? `Gespeicherte Lieblingsrezepte, die du einplanen darfst (etwa die Hälfte der Tage, wenn passend): ${bekannt.join(' | ')}. Für ein gespeichertes Rezept nur {"bekannt":"exakter Name"} zurückgeben.` : '',
    'Abwechslung: nicht zweimal hintereinander dasselbe Hauptprodukt (z. B. Nudeln), Gemüse jeden Tag. Unter der Woche eher schnelle Gerichte.',
    `Aufläufe immer für eine große Auflaufform mit ${form} Portionen planen; die Reste reichen für weitere Tage, plane danach entsprechend einen Tag mit {"rest":true} ein.`,
    `Ernährungsweise, strikt einhalten: ${ERN[p.ernaehrung] || ERN.alles}.`,
    nein.length ? `Niemals verwenden: ${nein.join(', ')}.` : '',
    allerg.length ? `Allergien/Unverträglichkeiten, strikt vermeiden: ${allerg.join(', ')}.` : '',
    p.ausgewogen && fokus.length ? `Zuletzt kam zu kurz: ${fokus.join(', ')}. Baue das über die Woche ein.` : '',
  ].filter(Boolean);
  const system = 'Du bist ein Koch und planst Wochen für eine deutsche Vorrats-App. Antworte ausschließlich mit JSON ohne Erklärtext: ' +
    '{"tage":[{"bekannt":"Name"},{"name":"...","portionen":2,"zutaten":["200 g Nudeln"],"schritte":["..."],"tipp":"..."}]}. ' +
    'Genau ein Eintrag pro Tag in der richtigen Reihenfolge. Neue Rezepte vollständig auf Deutsch, jede Zutat "Menge Einheit Zutat", Schritte kurz mit Garzeiten.';
  const { text, fehler } = await frage(env, MODELLE, [{ role: 'system', content: system }, { role: 'user', content: z.join('\n') }], 4500, 0.7);
  if (!text) return antwort({ error: 'Die KI ist gerade nicht erreichbar. ' + kurz(fehler, 120) }, 502);
  const j = json(text) || {};
  let rest = null;
  const out = (Array.isArray(j.tage) ? j.tage : []).slice(0, tage).map(t => {
    if (!t) return null;
    if (t.bekannt) return { bekannt: kurz(t.bekannt, 120) };
    if (t.rest) return rest ? { bekannt: rest } : null;
    const r = sauberRezept(t); if (!r.name || !r.zutaten.length) return null;
    if (/auflauf|al forno|lasagne|gratin|überbacken/i.test(r.name)) rest = r.name;
    return r;
  });
  if (!out.some(Boolean)) return antwort({ error: 'Die KI hat keinen brauchbaren Plan geliefert. Versuch es nochmal.' }, 502);
  return antwort({ tage: out.map(x => x || { name: '', zutaten: [] }) });
}
