// Kabinenpredigt – Livespiel speichern: der komplette Spielzustand wird als Objektgraph gesichert und beim nächsten Öffnen an derselben Stelle fortgesetzt
'use strict';

const LS_SKIP = new Set(['mv', 'cam', 'lastDraw', 'rp', 'tickT', '_kfr', '_ksc']);
function lsMatchIndex() { const M = new Map(); const scan = (k, L) => L.rounds.forEach((r, ri) => r.m.forEach((m, mi) => M.set(m, [k, ri, mi]))); for (const k in G.leagues) scan(k, G.leagues[k]); if (G.cups) for (const k in G.cups) if (G.cups[k] && G.cups[k].rounds) scan(k, G.cups[k]); return M; }
function lsPack(root) {
  const ids = new Map(), out = [], gm = lsMatchIndex();
  const enc = (v, key) => {
    if (typeof v === 'function' || typeof v === 'symbol' || v === undefined) return undefined;
    if (typeof v === 'number' && !isFinite(v)) return { $n: String(v) };
    if (v === null || typeof v !== 'object') return v;
    if (v.id != null && G.players[v.id] === v) return { $p: v.id };
    if (v.id != null && G.clubs[v.id] === v) return { $c: v.id };
    if (gm.has(v)) return { $m: gm.get(v) };
    if (ids.has(v)) return { $r: ids.get(v) };
    if (ArrayBuffer.isView(v) && !(v instanceof DataView)) return { $t: v.constructor.name, d: Array.from(v, x => Math.round(x * 100) / 100) };
    const isA = Array.isArray(v), isS = v instanceof Set, isM = v instanceof Map; const pr = Object.getPrototypeOf(v);
    if (!isA && !isS && !isM && pr !== Object.prototype && pr !== null) return null; // DOM, Canvas, 3D-Objekte usw. werden nicht gespeichert
    const i = out.length; ids.set(v, i); out.push(null); let o;
    if (isA) o = { a: v.map(x => { const e = enc(x); return e === undefined ? null : e; }) };
    else if (isS) o = { s: [...v].map(x => enc(x)) };
    else if (isM) o = { m: [...v].map(([k, x]) => [enc(k), enc(x)]) };
    else { const ob = {}; for (const k in v) { if (v === root && LS_SKIP.has(k)) continue; const e = enc(v[k], k); if (e !== undefined) ob[k] = e; } o = { o: ob }; }
    out[i] = o; return { $r: i };
  };
  return JSON.stringify({ v: 1, r: enc(root), out });
}
function lsUnpack(str) {
  const D = JSON.parse(str); const out = D.out; const objs = out.map(o => o.a ? [] : o.s ? new Set() : o.m ? new Map() : {});
  const dec = v => {
    if (v === null || typeof v !== 'object') return v;
    if ('$r' in v) return objs[v.$r]; if ('$p' in v) return G.players[v.$p]; if ('$c' in v) return G.clubs[v.$c];
    if ('$n' in v) return Number(v.$n);
    if ('$t' in v) { const C = { Float32Array, Float64Array, Int8Array, Int16Array, Int32Array, Uint8Array, Uint16Array, Uint32Array }[v.$t] || Float32Array; return C.from(v.d); }
    if ('$m' in v) { const [k, ri, mi] = v.$m; const L = G.leagues[k] || (G.cups && G.cups[k]); return L && L.rounds[ri] ? L.rounds[ri].m[mi] : null; }
    return v;
  };
  out.forEach((o, i) => { const t = objs[i]; if (o.a) o.a.forEach(x => t.push(dec(x))); else if (o.s) o.s.forEach(x => t.add(dec(x))); else if (o.m) o.m.forEach(([k, x]) => t.set(dec(k), dec(x))); else for (const k in o.o) t[k] = dec(o.o[k]); });
  return dec(D.r);
}
// Speichern (Knopf im Livespiel und automatisch, wenn die App in den Hintergrund geht)
function lsSnap() { const L = UI.live; if (!G || !L || L.lab || L.done) return false; try { G.liveSave = { d: G.day, s: lsPack(L) }; return true; } catch (e) { console.error(e); return false; } }
function lsSave(now) { const ok = lsSnap(); if (ok) save(now); return ok; }
function lsClear() { if (G && G.liveSave) { delete G.liveSave; } }
// Fortsetzen nach dem Laden
function lsResume() {
  const S = G && G.liveSave; if (!S) return false;
  if (S.d !== G.day) { lsClear(); return false; }
  try {
    const L = lsUnpack(S.s); if (!L || !L.Ms || !L.Ms.length) { lsClear(); return false; }
    for (const M of L.Ms) if (M._txf && typeof txFacts === 'function') { try { M._txf = txFacts(M); } catch (e) { M._txf = []; } } // Funktionen lassen sich nicht speichern – neu aufbauen
    L.playing = false; L.rp = null; L.mv = {}; L.cam = null; L.resumed = true;
    UI.live = L; UI.view = viewLive; render(); window.scrollTo(0, 0);
    clearInterval(UI.liveTimer); UI.liveTimer = setInterval(liveTick, 100);
    toast('Weiter geht’s – das Spiel ist pausiert ▶');
    return true;
  } catch (e) { console.error(e); lsClear(); toast('Das gespeicherte Spiel ließ sich nicht fortsetzen'); return false; }
}
