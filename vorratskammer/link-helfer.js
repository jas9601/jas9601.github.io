// Link-Helfer für die Vorratskammer (Cloudflare Worker, kostenlos)
// Holt eine Rezeptseite und liest die Rezeptdaten aus, die fast alle Rezeptseiten
// maschinenlesbar mitliefern (schema.org/Recipe). Gibt Name, Portionen, Zutaten und Schritte zurück.
//
// Aufruf: https://DEIN-HELFER.workers.dev/?url=https://www.chefkoch.de/rezepte/...

// Nur deine App darf den Helfer benutzen:
const ERLAUBT = ['https://jas9601.github.io'];

export default {
  async fetch(request) {
    const origin = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ERLAUBT.includes(origin) ? origin : ERLAUBT[0],
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Vary': 'Origin',
    };
    const antwort = (daten, status = 200) =>
      new Response(JSON.stringify(daten), { status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } });

    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (origin && !ERLAUBT.includes(origin)) return antwort({ error: 'Nicht erlaubt' }, 403);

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
