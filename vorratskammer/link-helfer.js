// Link-Helfer für die Vorratskammer (Cloudflare Worker, kostenlos) – Version 2
//
// Dieser Helfer ist absichtlich "dumm": Alle Anweisungen an die KI stecken in der App.
// Neue KI-Funktionen kommen deshalb per App-Update, hier muss nichts mehr geändert werden.
//
// Er kann drei Dinge:
//   GET  /?url=https://...   Rezeptseite holen und die Rezeptdaten auslesen (oder den Seitentext liefern)
//   POST /ki                 Eine Anfrage an die Cloudflare-KI weiterreichen (Text und Fotos)
//   GET  /ping               Kurzer Gesundheitscheck für die App
//
// Für /ki braucht der Worker die Bindung: Settings → Bindings → Add → Workers AI → Name: AI

const VERSION = 2;

// Nur deine App darf den Helfer benutzen:
const ERLAUBT = ['https://jas9601.github.io'];

// Falls die App keine Modelle mitschickt (kostenlose Modelle, in dieser Reihenfolge probiert):
const STANDARD_MODELLE = ['@cf/google/gemma-4-26b-a4b-it', '@cf/zai-org/glm-4.7-flash', '@cf/meta/llama-3.3-70b-instruct-fp8-fast'];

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

    const pfad = new URL(request.url).pathname.replace(/\/+$/, '');
    if (pfad === '/ping') return antwort({ ok: true, version: VERSION, ki: !!(env && env.AI) });
    if (pfad === '/ki') {
      if (request.method !== 'POST') return antwort({ error: 'Bitte per POST' }, 405);
      return ki(request, env, antwort);
    }
    if (pfad === '/ai') return antwort({ error: 'Bitte die App aktualisieren (⚙️ → Nach Update suchen).' }, 410);
    return rezeptSeite(request, antwort);
  },
};

// ---------- KI durchreichen ----------
async function ki(request, env, antwort) {
  if (!env || !env.AI) return antwort({ error: 'Beim Link-Helfer fehlt noch die KI-Bindung (Settings → Bindings → Workers AI, Name: AI).' }, 500);
  const roh = await request.text();
  if (roh.length > 8_000_000) return antwort({ error: 'Die Anfrage ist zu groß (Foto zu groß?).' }, 413);
  let b;
  try { b = JSON.parse(roh); } catch { return antwort({ error: 'Ungültige Anfrage' }, 400); }

  const modelle = (Array.isArray(b.modelle) ? b.modelle : STANDARD_MODELLE)
    .filter(m => typeof m === 'string' && /^@cf\/[\w.\/-]+$/.test(m)).slice(0, 4);
  const messages = pruefeNachrichten(b.messages);
  if (!modelle.length || !messages) return antwort({ error: 'Ungültige Anfrage' }, 400);
  const max_tokens = Math.min(6000, Math.max(50, parseInt(b.max_tokens) || 1500));
  const temperature = Math.min(1.5, Math.max(0, Number(b.temperature ?? 0.6)));

  let fehler = '';
  for (const m of modelle) {
    try {
      const out = await env.AI.run(m, { messages, max_tokens, temperature });
      const r = out && (out.response ?? out.choices?.[0]?.message?.content ?? out.result?.response);
      if (r && typeof r === 'object') return antwort({ text: JSON.stringify(r), modell: m });
      if (r) return antwort({ text: String(r), modell: m });
    } catch (e) { fehler = String((e && e.message) || e).slice(0, 160); }
  }
  return antwort({ error: 'Die KI ist gerade nicht erreichbar. ' + fehler }, 502);
}

function pruefeNachrichten(liste) {
  if (!Array.isArray(liste) || !liste.length || liste.length > 20) return null;
  let bilder = 0;
  const out = [];
  for (const n of liste) {
    if (!n || !['system', 'user', 'assistant'].includes(n.role)) return null;
    if (typeof n.content === 'string') { out.push({ role: n.role, content: n.content.slice(0, 40000) }); continue; }
    if (!Array.isArray(n.content)) return null;
    const teile = [];
    for (const t of n.content.slice(0, 10)) {
      if (t && t.type === 'text') teile.push({ type: 'text', text: String(t.text || '').slice(0, 40000) });
      else if (t && t.type === 'image_url' && /^data:image\/(jpeg|png|webp);base64,/.test(String(t.image_url && t.image_url.url)) && ++bilder <= 4)
        teile.push({ type: 'image_url', image_url: { url: String(t.image_url.url) } });
      else return null;
    }
    out.push({ role: n.role, content: teile });
  }
  return out;
}

// ---------- Rezeptseite auslesen ----------
async function rezeptSeite(request, antwort) {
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
  if (!rezept) {
    // Kein maschinenlesbares Rezept: den sichtbaren Text mitschicken, die App lässt dann die KI lesen.
    const text = sauber(html
      .replace(/<(script|style|noscript|svg|nav|footer|header|form|aside)\b[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<br\s*\/?>|<\/(p|li|h\d|div|tr|section|article)>/gi, '\n')).slice(0, 15000);
    return antwort({ error: 'Kein Rezept gefunden', text }, 404);
  }

  const zutaten = [].concat(rezept.recipeIngredient || rezept.ingredients || []).map(sauber).filter(Boolean);
  const portionen = [].concat(rezept.recipeYield || []).map(String).find(s => /\d/.test(s)) || '';
  return antwort({
    name: sauber(rezept.name),
    yield: (portionen.match(/\d+/) || [''])[0],
    ingredients: zutaten,
    steps: schritte(rezept.recipeInstructions).map(sauber).filter(Boolean),
  });
}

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
    .replace(/[ \t\r\f\v]+/g, ' ').replace(/ *\n[\s]*/g, '\n').trim();
}

const ZEICHEN = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', auml: 'ä', ouml: 'ö', uuml: 'ü',
  Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß', euro: '€', ndash: '–', mdash: '—', hellip: '…',
  frac12: '½', frac14: '¼', frac34: '¾', deg: '°', eacute: 'é', egrave: 'è', agrave: 'à', ccedil: 'ç',
};
