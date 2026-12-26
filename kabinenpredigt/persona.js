// Kabinenpredigt – Persönlichkeiten: Profi, Hitzkopf, Mentor … Jede Persönlichkeit steckt fest im Spieler (aus seiner Nummer
// berechnet, kostet keinen Speicher). Nur was im Laufe der Karriere abfärbt, wird als kleine Abweichung (p.px) gespeichert.
'use strict';
const PX_K = ['pro', 'tem', 'ner', 'soz'];
function pxH(id, k) { let x = (Math.imul((+String(id).replace(/\D/g, '') || 1) + 77 * k, 2654435761) ^ Math.imul(k + 13, 374761393)) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; x = Math.imul(x, 3266489917) >>> 0; x ^= x >>> 16; return (x >>> 0) / 4294967296; }
const pxG = (id, k) => 50 + (pxH(id, k) + pxH(id, k + 31) + pxH(id, k + 59) - 1.5) * 34; // etwa glockenförmig um 50
// pro = Berufsauffassung, tem = Temperament, ner = Nervenstärke, soz = Teamgeist, geld = Geldhunger
function persOf(p) {
  const x = p.px || [0, 0, 0, 0]; const a = p.amb == null ? 55 : p.amb, l = p.loy == null ? 55 : p.loy, c = p.cha == null ? 55 : p.cha;
  const r = { pro: pxG(p.id, 1) + (a - 57) * 0.35 + (c - 57) * 0.25 + x[0], tem: pxG(p.id, 2) + x[1], ner: (p.a && p.pos ? pxG(p.id, 3) * 0.3 + 0.7 * (50 + (p.a[AI.ner] - ovr(p) - (p.pos === 'TW' ? -12 : 0) + (W[p.pos][AI.ner] ? 0 : 8)) * 3) : pxG(p.id, 3)) + (c - 57) * 0.1 + x[2], soz: pxG(p.id, 4) + (l - 55) * 0.3 + (c - 57) * 0.2 + x[3], geld: pxG(p.id, 5) - (l - 55) * 0.5 + (a - 57) * 0.25 };
  for (const k in r) r[k] = Math.round(clamp(r[k], 1, 99)); return r;
}
const PT = {
  ikone: ['Vereinsikone', '❤️', 'Lebt für seinen Verein und zieht andere mit.'], chef: ['Anführer', '📣', 'Geht voran, wenn es brennt. Junge Spieler hören auf ihn.'],
  profi: ['Musterprofi', '📘', 'Kommt als Erster, geht als Letzter. Entwickelt sich gut und hält lange.'], streb: ['Ehrgeizling', '🚀', 'Will ganz nach oben und das am liebsten gestern.'],
  hitz: ['Hitzkopf', '🌋', 'Brennt für jeden Zweikampf, manchmal ein bisschen zu sehr.'], diva: ['Diva', '💅', 'Kann Spiele entscheiden und Trainer wahnsinnig machen.'],
  geld: ['Wandervogel', '💶', 'Hört genau hin, wenn irgendwo mehr geboten wird.'], sonne: ['Stimmungskanone', '🎉', 'Hält die Kabine bei Laune, auch nach einem 0:4.'],
  nerv: ['Nervenbündel', '🫣', 'Im Training Weltklasse, bei vollem Haus wackeln die Knie.'], eis: ['Eisblock', '🧊', 'Puls 60, auch beim Elfmeter in der Nachspielzeit.'],
  faul: ['Lebemann', '🌙', 'Viel Talent, wenig Schlaf. Braucht klare Ansagen.'], still: ['Ruhepol', '🌿', 'Sagt wenig, macht selten Fehler, fällt nie aus der Rolle.'],
  norm: ['Teamspieler', '🤝', 'Unauffällig, verlässlich, beliebt.'],
};
function persTyp(p) {
  const r = persOf(p); const ag = age(p, G.season);
  const S = [['ikone', (p.yc || 0) >= 6 && r.soz >= 55 ? 72 + (p.yc || 0) : 0], ['chef', ag >= 25 ? (p.cha - 50) * 0.7 + r.soz * 0.35 + r.ner * 0.35 : 0], ['profi', r.pro], ['streb', p.amb * 0.55 + r.pro * 0.3 + (ag <= 24 ? 12 : 0)], ['hitz', r.tem], ['diva', r.tem * 0.45 + (100 - r.soz) * 0.55], ['geld', r.geld], ['sonne', r.soz * 0.75 + r.tem * 0.28], ['nerv', 100 - r.ner], ['eis', r.ner], ['faul', 100 - r.pro], ['still', (100 - r.tem) * 0.98]];
  let b = 'norm', bs = 69; for (const [k, v] of S) if (v > bs) { bs = v; b = k; } return b;
}
// Berufsauffassung beschleunigt die Entwicklung und bremst den Abbau; im Mittel über alle Spieler genau neutral
function persDev(p, up) { const d = persOf(p).pro - 51; return up ? clamp(1 + d / 330, 0.85, 1.16) * (p.men && G.players[p.men] ? 1 + clamp((menPass(G.players[p.men], p) - 35) / 1000, 0, 0.05) : 1) : clamp(1 - d / 300, 0.84, 1.17); }
const persMentorOk = p => p && age(p, G.season) >= 28 && !p.yt;
const persSchuelerOk = p => p && age(p, G.season) <= 22;

// Vereins-DNA: Was im Verein vorgelebt wird, prägt über Jahre auch die eigene Jugend
function dnaOf(c) { if (!c.dna) { const n = c.id; c.dna = [1, 2, 3, 4].map(k => Math.round(50 + (pxG(n, k + 7) - 50) * 0.45)); } return c.dna; }
const DNA_TXT = [['harte Arbeit', 'Lockerheit'], ['Leidenschaft', 'Ruhe'], ['Nervenstärke', 'Unbekümmertheit'], ['Zusammenhalt', 'Individualisten']];
function dnaTxt(c) { const d = dnaOf(c); const o = d.map((v, i) => [Math.abs(v - 50), v >= 50 ? DNA_TXT[i][0] : DNA_TXT[i][1]]).sort((a, b) => b[0] - a[0]); return `${o[0][1]} und ${o[1][1]}`; }
function pxAdd(p, d) { const x = p.px || [0, 0, 0, 0]; let any = false; for (let i = 0; i < 4; i++) { x[i] = Math.round(clamp(x[i] + (d[i] || 0), -30, 30)); if (x[i]) any = true; } if (any) p.px = x; else delete p.px; }
function dnaJugend(c, p) { const d = dnaOf(orgOf(c)); pxAdd(p, d.map(v => (v - 50) * 0.5)); }
// Trainerstil färbt auf den Nachwuchs ab: Pressing bringt Läufer, Ballbesitz bringt Techniker
const DNA_STIL = { gegenpress: { aus: 4, spd: 2, zwk: 2, abs: -2 }, ballbesitz: { kpa: 4, bal: 3, ueb: 3, kop: -3 }, konter: { spd: 4, ant: 3, kpa: -2 }, mauern: { zwk: 4, kop: 3, dri: -3 }, fluegel: { fla: 4, dri: 3, kop: 1 }, chaos: { dri: 3, dis: 3, ste: -2 } };
function dnaStil(c, p) {
  const st = c && c.stl; if (!st || p.pos === 'TW') return; let k = null, m = 0; for (const s in st) if (st[s] > m) { m = st[s]; k = s; } const f = clamp(m / 6, 0, 1); const D = DNA_STIL[k]; if (!D || f < 0.3) return;
  for (const a in D) { const i = AI[a]; if (i != null) p.a[i] = r1(clamp(p.a[i] + D[a] * f, 1, 99)); }
}
// 1. Juli: Abfärben im Kader, DNA nachziehen
function persSeason() {
  const my = myClub();
  for (const id in G.clubs) {
    const c = G.clubs[id]; if (c.nt || c.amat || !c.players) continue; const sq = c.players.map(i => G.players[i]).filter(Boolean); if (sq.length < 11) continue;
    const old = sq.filter(p => age(p, G.season) >= 28).sort((a, b) => leadScore(b) - leadScore(a)).slice(0, 4).map(persOf);
    const L = old.length ? PX_K.map(k => old.reduce((s, r) => s + r[k], 0) / old.length) : null;
    const yg = sq.filter(persSchuelerOk);
    for (const p of yg) {
      const m = p.men ? G.players[p.men] : null; const r = persOf(p); const ziel = m && m.club === c.id ? PX_K.map(k => persOf(m)[k]) : L; if (!ziel) continue; const f = m && m.club === c.id ? 0.06 + menPass(m, p) / 100 * 0.24 : 0.07;
      const vor = c === my ? persTyp(p) : null; pxAdd(p, PX_K.map((k, i) => (ziel[i] - r[k]) * f));
      if (c === my && m && persTyp(p) !== vor) news('kader', `${m.fn} ${m.ln} färbt ab: ${p.fn} ${p.ln} gilt jetzt als ${PT[persTyp(p)][0]}.`);
    }
    for (const p of sq) if (p.men && (!G.players[p.men] || G.players[p.men].club !== p.club || !persSchuelerOk(p))) delete p.men;
    const R = sq.map(persOf); const d = dnaOf(c); PX_K.forEach((k, i) => { d[i] = Math.round((d[i] * 0.86 + 0.14 * clamp(50 + (R.reduce((s, r) => s + r[k], 0) / R.length - 50) * 1.8, 10, 90)) * 10) / 10; });
    const stl = c.coach && c.coach.style; c.stl = c.stl || {}; for (const k in c.stl) { c.stl[k] = Math.round(c.stl[k] * 8) / 10; if (c.stl[k] < 0.5) delete c.stl[k]; } if (stl && stl !== 'pragmatisch') c.stl[stl] = Math.round(((c.stl[stl] || 0) + 1.4) * 10) / 10;
  }
}
function persHtml(p, own) {
  const k = persTyp(p); const T = PT[k]; const kn = own || (typeof knOf === 'function' ? knOf(p) >= 55 : true) || G.settings.editor;
  if (!kn) return `<div class="card"><div class="tiny">Persönlichkeit</div><span class="muted small">noch unbekannt – ein Scout findet mehr heraus</span></div>`;
  const r = persOf(p); const bar = (n, v) => `<div class="att"><span>${n}</span><div class="bar"><i style="width:${v}%;background:${barCol(v)}"></i></div></div>`;
  const m = p.men && G.players[p.men]; const my = myClub(); const kann = own && p.club === (my && my.id) && persSchuelerOk(p) && (myRole() === 'trainer' || myRole() === 'both');
  const schueler = own && persMentorOk(p) ? G.clubs[p.club].players.map(i => G.players[i]).filter(q => q && q.men === p.id) : [];
  return `<div class="card"><div class="tiny">Persönlichkeit</div><b>${T[1]} ${T[0]}</b><div class="small muted" style="margin:4px 0 8px">${T[2]}</div>${own || G.settings.editor ? bar('Berufsauffassung', r.pro) + bar('Nervenstärke', r.ner) + bar('Teamgeist', r.soz) + bar('Temperament', r.tem) : ''}
  ${m ? `<div class="small" style="margin-top:8px">🎓 Mentor: <b>${esc(m.fn + ' ' + m.ln)}</b>${m.club === p.club ? ` (${menW(menPass(m, p))[0]})` : ''}</div>` : ''}${p.zv && !(m && m.id === p.zv[0]) ? `<div class="small" style="margin-top:8px">🎓 Ziehvater: <b>${esc(p.zv[1])}</b></div>` : ''}${p.um && !own ? `<div class="small" style="margin-top:8px">🤝 Spielte ${p.um === 1 ? 'eine Saison' : p.um + ' Saisons'} unter dir und ${schR(p.ur || 0)[0]}.</div>` : ''}${schueler.length ? `<div class="small" style="margin-top:8px">🎓 Betreut: ${schueler.map(q => esc(q.fn + ' ' + q.ln)).join(', ')}</div>` : ''}${kann ? `<button class="btn" id="p-men" style="margin-top:8px">${m ? '🎓 Mentor wechseln' : '🎓 Mentor zuteilen'}</button>` : ''}</div>`;
}
function persBind(box, p) {
  const b = box.querySelector('#p-men'); if (!b) return;
  b.onclick = () => {
    const c = G.clubs[p.club]; const L = c.players.map(i => G.players[i]).filter(persMentorOk).sort((x, y) => menPass(y, p) - menPass(x, p));
    const s = document.createElement('div'); s.className = 'sheet'; s.innerHTML = `<div class="box"><div class="grab"></div><b>Mentor für ${esc(p.fn + ' ' + p.ln)}</b><div class="small muted" style="margin:6px 0 10px">Der Mentor färbt über die Saison ab – im Guten wie im Schlechten. Mehr als zwei Schüler kann keiner betreuen.</div><div class="card list">${L.map(m => { const n = c.players.filter(i => G.players[i] && G.players[i].men === m.id && i !== p.id).length; const T = PT[persTyp(m)]; return `<button class="it tap" style="width:100%;text-align:left" data-m="${m.id}" ${n >= 2 ? 'disabled' : ''}><span class="pos ${posCls(m.pos)}">${m.pos}</span><div class="sp col"><b>${esc(m.fn + ' ' + m.ln)}</b><span class="tiny">${T[1]} ${T[0]} · ${age(m, G.season)} J.${n ? ` · betreut schon ${n}` : ''}</span></div><span class="pill ${menW(menPass(m, p))[1]}">${menW(menPass(m, p))[0]}</span></button>`; }).join('') || '<div class="empty">Kein erfahrener Spieler (ab 28) im Kader</div>'}</div>${p.men ? '<button class="btn" data-m="0" style="margin-top:8px">Ohne Mentor</button>' : ''}<button class="btn ghost" id="mx" style="margin-top:8px">Schließen</button></div>`;
    document.body.appendChild(s); s.onclick = e => { if (e.target === s) s.remove(); }; s.querySelector('#mx').onclick = () => s.remove();
    s.querySelectorAll('[data-m]').forEach(x => x.onclick = () => { const id = +x.dataset.m; delete p.mw; if (id) { p.men = id; p.md = G.day; } else delete p.men; save(); s.remove(); box.remove(); playerSheet(p.id); toast(id ? 'Mentor zugeteilt 🎓' : 'Kein Mentor mehr'); });
  };
}
