// Abgleich-Helfer für Hemmungslos (Cloudflare Worker, kostenlos) – Version 2
//
// Speichert die VERSCHLÜSSELTEN Einträge in einer D1-Datenbank und verteilt sie an deine Geräte.
// Der Helfer selbst kann nichts lesen: Ver- und Entschlüsselt wird nur auf deinen Geräten.
//
// Einrichtung (einmalig):
//   1. Settings → Bindings → Add → D1 database → Variable name: DB → Datenbank "hemmungslos" wählen
//   2. Settings → Variables and Secrets → Add → Type: Secret → Name: ZUGANG → dein Zugangscode
//
// Endpunkte (alle außer /ping brauchen den Kopf "X-Zugang: <Zugangscode>"):
//   GET  /ping                      Gesundheitscheck
//   GET  /schluessel                verpackter Datenschlüssel (oder null)
//   POST /schluessel                verpackten Datenschlüssel einmalig ablegen
//   GET  /aenderungen?seit=<rev>    alles, was sich seit <rev> geändert hat
//   POST /hochladen                 verschlüsselte Objekte speichern

const VERSION = 2;
const ERLAUBT = ['https://jas9601.github.io'];

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ERLAUBT.includes(origin) ? origin : ERLAUBT[0],
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Zugang',
      'Access-Control-Max-Age': '86400',
      'Vary': 'Origin',
    };
    const antwort = (daten, status = 200) =>
      new Response(JSON.stringify(daten), { status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } });

    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (origin && !ERLAUBT.includes(origin)) return antwort({ error: 'Nicht erlaubt' }, 403);

    const url = new URL(request.url);
    const pfad = url.pathname.replace(/\/+$/, '');
    if (pfad === '' || pfad === '/ping') return antwort({ ok: true, app: 'hemmungslos-abgleich', version: VERSION, db: !!(env && env.DB), zugang: !!(env && env.ZUGANG) });

    if (!env || !env.DB) return antwort({ error: 'Beim Abgleich-Helfer fehlt die Datenbank (Settings → Bindings → D1, Name: DB).' }, 500);
    if (!env.ZUGANG) return antwort({ error: 'Beim Abgleich-Helfer fehlt der Zugangscode (Settings → Variables and Secrets → ZUGANG).' }, 500);
    if (!zugangOk(request.headers.get('X-Zugang') || '', env.ZUGANG)) return antwort({ error: 'Falscher Zugangscode.' }, 401);

    try {
      await tabellen(env.DB);
      if (pfad === '/schluessel' && request.method === 'GET') {
        const r = await env.DB.prepare('SELECT v FROM meta WHERE k = ?').bind('schluessel').first();
        return antwort({ schluessel: r ? JSON.parse(r.v) : null });
      }
      if (pfad === '/schluessel' && request.method === 'POST') {
        const b = await request.json();
        if (!b || !b.salt || !b.iv || !b.verpackt) return antwort({ error: 'Ungültiger Schlüssel' }, 400);
        const da = await env.DB.prepare('SELECT v FROM meta WHERE k = ?').bind('schluessel').first();
        if (da && !b.ersetzen) return antwort({ error: 'Es gibt schon einen Schlüssel.' }, 409);
        await env.DB.prepare('INSERT INTO meta (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v')
          .bind('schluessel', JSON.stringify({ salt: b.salt, iv: b.iv, verpackt: b.verpackt, iter: b.iter || 310000, pruef: b.pruef || '' })).run();
        return antwort({ ok: true });
      }
      if (pfad === '/aenderungen' && request.method === 'GET') {
        const seit = Math.max(0, parseInt(url.searchParams.get('seit')) || 0);
        const r = await env.DB.prepare('SELECT id, art, rev, geaendert, daten FROM objekte WHERE rev > ? ORDER BY rev LIMIT 300').bind(seit).all();
        const liste = r.results || [];
        const max = await env.DB.prepare('SELECT COALESCE(MAX(rev), 0) AS m FROM objekte').first();
        return antwort({ objekte: liste, bis: liste.length ? liste[liste.length - 1].rev : seit, mehr: liste.length === 300, stand: max ? max.m : 0 });
      }
      if (pfad === '/hochladen' && request.method === 'POST') {
        const roh = await request.text();
        if (roh.length > 20_000_000) return antwort({ error: 'Zu groß auf einmal.' }, 413);
        const b = JSON.parse(roh);
        const liste = Array.isArray(b.objekte) ? b.objekte.slice(0, 200) : [];
        const stmt = env.DB.prepare(
          'INSERT INTO objekte (id, art, rev, geaendert, daten) VALUES (?1, ?2, (SELECT COALESCE(MAX(rev), 0) + 1 FROM objekte), ?3, ?4) ' +
          'ON CONFLICT(id) DO UPDATE SET art = excluded.art, rev = excluded.rev, geaendert = excluded.geaendert, daten = excluded.daten ' +
          'WHERE excluded.geaendert >= objekte.geaendert');
        let n = 0;
        for (const o of liste) {
          if (!o || typeof o.id !== 'string' || o.id.length > 120 || typeof o.daten !== 'string' || o.daten.length > 3_000_000) continue;
          const t = Date.parse(o.geaendert || ''); // einheitliches Zeitformat, damit der Vergleich stimmt
          await stmt.bind(o.id, String(o.art || 'e').slice(0, 4), isFinite(t) ? new Date(t).toISOString() : '', o.daten).run();
          n++;
        }
        const max = await env.DB.prepare('SELECT COALESCE(MAX(rev), 0) AS m FROM objekte').first();
        return antwort({ ok: true, gespeichert: n, stand: max ? max.m : 0 });
      }
      return antwort({ error: 'Unbekannt' }, 404);
    } catch (e) {
      return antwort({ error: 'Fehler im Abgleich-Helfer: ' + String((e && e.message) || e).slice(0, 200) }, 500);
    }
  },
};

let fertig = false;
async function tabellen(DB) {
  if (fertig) return;
  await DB.prepare('CREATE TABLE IF NOT EXISTS objekte (id TEXT PRIMARY KEY, art TEXT, rev INTEGER, geaendert TEXT, daten TEXT)').run();
  await DB.prepare('CREATE INDEX IF NOT EXISTS objekte_rev ON objekte (rev)').run();
  await DB.prepare('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)').run();
  fertig = true;
}

// Zugangscode prüfen: Leerzeichen und Zeilenumbrüche am Rand zählen nicht, Umlaute kommen kodiert an
function zugangOk(kopf, geheim) {
  const soll = String(geheim).trim().normalize('NFC');
  let dekodiert = kopf;
  try { dekodiert = decodeURIComponent(kopf); } catch (e) { }
  return gleich(kopf.trim().normalize('NFC'), soll) || gleich(dekodiert.trim().normalize('NFC'), soll);
}

// Vergleich in konstanter Zeit, damit der Zugangscode nicht erraten werden kann
function gleich(a, b) {
  if (a.length !== b.length) return false;
  let x = 0;
  for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return x === 0;
}
