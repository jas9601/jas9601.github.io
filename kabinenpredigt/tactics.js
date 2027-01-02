// Kabinenpredigt – Taktik: Formationen, Spielerrollen, KI-Trainer und Aufstellungen
'use strict';

// Koordinaten aus Sicht des eigenen Teams: x 0 = linke Seitenlinie, 100 = rechte; y 0 = eigenes Tor, 100 = gegnerisches Tor
const FORMATIONS = {
  '4-2-3-1': [['TW',50,4],['LV',15,24],['IV',38,19],['IV',62,19],['RV',85,24],['ZDM',39,37],['ZDM',61,37],['LA',15,57],['ZOM',50,55],['RA',85,57],['ST',50,72]],
  '4-3-3':   [['TW',50,4],['LV',15,24],['IV',38,19],['IV',62,19],['RV',85,24],['ZDM',50,34],['ZM',33,46],['ZM',67,46],['LA',15,64],['ST',50,72],['RA',85,64]],
  '4-4-2':   [['TW',50,4],['LV',15,24],['IV',38,19],['IV',62,19],['RV',85,24],['LA',15,46],['ZM',39,42],['ZM',61,42],['RA',85,46],['ST',40,68],['ST',60,68]],
  '4-1-4-1': [['TW',50,4],['LV',15,24],['IV',38,19],['IV',62,19],['RV',85,24],['ZDM',50,33],['LA',15,50],['ZM',38,48],['ZM',62,48],['RA',85,50],['ST',50,70]],
  '4-4-1-1': [['TW',50,4],['LV',15,24],['IV',38,19],['IV',62,19],['RV',85,24],['LA',15,46],['ZM',39,42],['ZM',61,42],['RA',85,46],['ZOM',50,60],['ST',50,72]],
  '4-3-1-2': [['TW',50,4],['LV',15,24],['IV',38,19],['IV',62,19],['RV',85,24],['ZDM',50,33],['ZM',32,45],['ZM',68,45],['ZOM',50,57],['ST',40,71],['ST',60,71]],
  '4-2-2-2': [['TW',50,4],['LV',15,24],['IV',38,19],['IV',62,19],['RV',85,24],['ZDM',39,37],['ZDM',61,37],['ZOM',27,56],['ZOM',73,56],['ST',40,71],['ST',60,71]],
  '3-5-2':   [['TW',50,4],['IV',28,19],['IV',50,17],['IV',72,19],['LV',10,40],['ZDM',50,34],['ZM',34,46],['ZM',66,46],['RV',90,40],['ST',40,70],['ST',60,70]],
  '3-4-3':   [['TW',50,4],['IV',28,19],['IV',50,17],['IV',72,19],['LV',10,42],['ZM',40,40],['ZM',60,40],['RV',90,42],['LA',18,64],['ST',50,72],['RA',82,64]],
  '3-4-2-1': [['TW',50,4],['IV',28,19],['IV',50,17],['IV',72,19],['LV',10,42],['ZM',40,40],['ZM',60,40],['RV',90,42],['ZOM',35,58],['ZOM',65,58],['ST',50,72]],
  '5-3-2':   [['TW',50,4],['LV',10,27],['IV',30,19],['IV',50,17],['IV',70,19],['RV',90,27],['ZM',32,43],['ZDM',50,37],['ZM',68,43],['ST',40,68],['ST',60,68]],
  '5-4-1':   [['TW',50,4],['LV',10,27],['IV',30,19],['IV',50,17],['IV',70,19],['RV',90,27],['LA',16,46],['ZM',40,42],['ZM',60,42],['RA',84,46],['ST',50,68]],
};
const GROUP = { TW: 'TW', IV: 'IV', LV: 'AV', RV: 'AV', ZDM: 'DM', ZM: 'ZM', ZOM: 'OM', LA: 'FL', RA: 'FL', ST: 'ST' };
const DUTY_NAME = { def: 'Defensiv', bal: 'Ausgewogen', off: 'Offensiv' };

// Rollen: Name, Gruppe, Aufträge, Schlüsselwerte, Position im Ballbesitz [nach innen, nach vorne je Auftrag], Verhalten
// Verhalten: inv = Einbindung ins Spiel, sh = Abschlussfreude, dr = Dribbling, cr = kreative Pässe, dw = Defensivarbeit, wid = Breite
const PROLES = {
  tw:  { n:'Torwart', g:'TW', d:['def'], k:['ref','sbh'], b:{def:[0,0]}, inv:.3, sh:0, dr:0, cr:.1, dw:1, txt:'Hält, sichert den Raum hinter der Kette und rückt bei eigenem Ballbesitz mit auf. Im Aufbau anspielbar, aber ohne Risiko.' },
  atw: { n:'Spielmachender Torwart', g:'TW', d:['bal','off'], k:['spa','kpa','ueb','ner'], b:{bal:[0,19],off:[0,28]}, inv:1, sh:0, dr:.1, cr:.4, dw:.9, txt:'Elfter Feldspieler im Aufbau: steht fast auf einer Linie mit den Innenverteidigern, läuft sich seitlich frei und spielt mit – wie bei Tim Walter. Verliert er den Ball, ist das Tor leer.' },
  iv:  { n:'Innenverteidiger', g:'IV', d:['def','bal'], k:['zwk','ste','kop'], b:{def:[0,2],bal:[0,6]}, inv:.5, sh:.1, dr:.05, cr:.1, dw:1, txt:'Solider Verteidiger, klärt und spielt sicher.' },
  biv: { n:'Ballspielender Verteidiger', g:'IV', d:['def','bal'], k:['kpa','lpa','ueb'], b:{def:[0,4],bal:[0,8]}, inv:.8, sh:.1, dr:.1, cr:.35, dw:.95, txt:'Eröffnet das Spiel mit flachen und langen Pässen.' },
  hiv: { n:'Halbverteidiger', g:'IV', d:['def','bal','off'], k:['kpa','spd','dri'], b:{def:[-6,8],bal:[-10,14],off:[-14,24]}, inv:.8, sh:.15, dr:.25, cr:.3, dw:.9, txt:'Breiter Innenverteidiger der Dreierkette, schiebt mit nach vorne.' },
  lib: { n:'Libero', g:'IV', d:['bal','off'], k:['ueb','kpa','ste','dri'], b:{bal:[0,16],off:[0,26]}, inv:.9, sh:.15, dr:.3, cr:.4, dw:.85, txt:'Rückt aus der Kette ins Mittelfeld vor und steuert das Spiel.' },
  kiv: { n:'Kompromissloser Verteidiger', g:'IV', d:['def'], k:['zwk','kop','kra'], b:{def:[0,0]}, inv:.25, sh:.05, dr:0, cr:0, dw:1.1, txt:'Kein Risiko: Ball weg, Gegner weg.' },
  auf: { n:'Aufrückender Verteidiger', g:'IV', d:['off'], k:['dri','kpa','ant','ent'], b:{off:[0,34]}, inv:1, sh:.35, dr:.45, cr:.35, dw:.7, txt:'Taucht im Ballbesitz im Mittelfeld oder sogar im Sturm auf.' },
  av:  { n:'Außenverteidiger', g:'AV', d:['def','bal','off'], k:['zwk','ste','spd'], b:{def:[-2,8],bal:[-4,16],off:[-6,26]}, inv:.65, sh:.1, dr:.25, cr:.3, dw:1, wid:1, txt:'Verteidigt die Seite und unterstützt das Spiel nach vorne.' },
  fv:  { n:'Flügelverteidiger', g:'AV', d:['def','bal','off'], k:['aus','fla','spd','dri'], b:{def:[-6,20],bal:[-8,30],off:[-8,40]}, inv:.8, sh:.15, dr:.4, cr:.45, dw:.85, wid:1.2, txt:'Besetzt die ganze Seitenlinie, flankt viel.' },
  iav: { n:'Inverser Außenverteidiger', g:'AV', d:['def','bal','off'], k:['kpa','ueb','tak'], b:{def:[18,10],bal:[24,18],off:[28,28]}, inv:.85, sh:.15, dr:.2, cr:.4, dw:.95, txt:'Rückt im Ballbesitz ins Zentrum neben den Sechser.' },
  kav: { n:'Kompletter Flügelverteidiger', g:'AV', d:['bal','off'], k:['fla','dri','aus','kpa'], b:{bal:[-6,36],off:[-6,46]}, inv:1, sh:.2, dr:.55, cr:.55, dw:.7, wid:1.2, txt:'Ein Flügelspieler, der auch verteidigen soll.' },
  kfav:{ n:'Kompromissloser Außenverteidiger', g:'AV', d:['def'], k:['zwk','kra','ste'], b:{def:[0,4]}, inv:.35, sh:.05, dr:.05, cr:.05, dw:1.1, txt:'Bleibt hinten und lässt nichts anbrennen.' },
  abr: { n:'Abräumer', g:'DM', d:['def'], k:['zwk','ste','aty'], b:{def:[0,0]}, inv:.5, sh:.05, dr:.05, cr:.1, dw:1.15, txt:'Sichert vor der Abwehr ab und gewinnt Bälle.' },
  ksh: { n:'Abkippender Sechser', g:'DM', d:['def'], k:['kpa','ste','tak','ueb'], b:{def:[0,-17]}, inv:.9, sh:.05, dr:.1, cr:.35, dw:1.05, txt:'Lässt sich im Aufbau zwischen die Innenverteidiger fallen.' },
  tsp: { n:'Tiefer Spielmacher', g:'DM', d:['def','bal'], k:['kpa','lpa','ueb','ent'], b:{def:[0,2],bal:[0,6]}, inv:1.15, sh:.1, dr:.1, cr:.6, dw:.9, txt:'Taktgeber vor der Abwehr, verteilt die Bälle.' },
  reg: { n:'Regista', g:'DM', d:['bal'], k:['kpa','lpa','ueb','dis'], b:{bal:[0,10]}, inv:1.25, sh:.2, dr:.15, cr:.75, dw:.7, txt:'Freier Spielgestalter aus der Tiefe, sucht den tödlichen Pass.' },
  bgw: { n:'Ballgewinner', g:'DM', d:['def','bal'], k:['zwk','aus','aty'], b:{def:[0,4],bal:[0,10]}, inv:.6, sh:.1, dr:.1, cr:.15, dw:1.2, txt:'Jagt den Ball, presst aggressiv.' },
  sev: { n:'Segundo Volante', g:'DM', d:['bal','off'], k:['aus','abs','ant'], b:{bal:[0,22],off:[0,30]}, inv:.9, sh:.5, dr:.2, cr:.3, dw:.8, txt:'Sechser, der im Ballbesitz in den Strafraum stößt.' },
  dm:  { n:'Defensiver Mittelfeldspieler', g:'DM', d:['def','bal'], k:['ste','zwk','kpa'], b:{def:[0,3],bal:[0,8]}, inv:.7, sh:.1, dr:.1, cr:.25, dw:1.05, txt:'Ausbalancierter Sechser.' },
  zm:  { n:'Zentraler Mittelfeldspieler', g:'ZM', d:['def','bal','off'], k:['kpa','ent','tak'], b:{def:[0,4],bal:[0,10],off:[0,17]}, inv:.9, sh:.3, dr:.2, cr:.35, dw:.9, txt:'Allrounder im Zentrum.' },
  b2b: { n:'Box-to-Box', g:'ZM', d:['bal'], k:['aus','zwk','abs'], b:{bal:[0,20]}, inv:.95, sh:.45, dr:.25, cr:.3, dw:1, txt:'Von Strafraum zu Strafraum, unermüdlich.' },
  mez: { n:'Achter (Mezzala)', g:'ZM', d:['bal','off'], k:['dri','kpa','abs'], b:{bal:[-12,18],off:[-16,27]}, inv:1, sh:.45, dr:.5, cr:.45, dw:.75, txt:'Weicht in den Halbraum aus und sucht den Weg zum Tor.' },
  asp: { n:'Spielmacher', g:'ZM', d:['bal','off'], k:['ueb','kpa','bal'], b:{bal:[0,13],off:[0,19]}, inv:1.25, sh:.3, dr:.3, cr:.8, dw:.65, txt:'Kreativzentrale, alles läuft über ihn.' },
  car: { n:'Carrilero', g:'ZM', d:['bal'], k:['aus','ste','kpa'], b:{bal:[-8,6]}, inv:.75, sh:.15, dr:.1, cr:.2, dw:1.05, txt:'Läuft die Seite ab und sichert die Außen.' },
  zeh: { n:'Zehner', g:'OM', d:['bal','off'], k:['kpa','dri','abs'], b:{bal:[0,8],off:[0,14]}, inv:1.1, sh:.6, dr:.5, cr:.6, dw:.6, txt:'Klassischer Spielmacher hinter den Spitzen.' },
  sst: { n:'Schattenstürmer', g:'OM', d:['off'], k:['abs','ant','ent'], b:{off:[0,20]}, inv:.9, sh:.9, dr:.35, cr:.3, dw:.55, txt:'Stößt hinter den Stürmer in den Strafraum.' },
  tre: { n:'Trequartista', g:'OM', d:['off'], k:['dri','ueb','bal'], b:{off:[0,14]}, inv:1.2, sh:.6, dr:.75, cr:.7, dw:.3, txt:'Freigeist, sucht sich seine Räume selbst.' },
  eng: { n:'Enganche', g:'OM', d:['bal'], k:['ueb','kpa','bal'], b:{bal:[0,2]}, inv:1.2, sh:.3, dr:.3, cr:.8, dw:.4, txt:'Statischer Spielmacher, lässt den Ball laufen.' },
  fl:  { n:'Flügelspieler', g:'FL', d:['bal','off'], k:['spd','dri','fla'], b:{bal:[-6,10],off:[-6,16]}, inv:.9, sh:.35, dr:.65, cr:.45, dw:.6, wid:1.2, txt:'Geht an der Linie durch und flankt.' },
  ifl: { n:'Inverser Flügelspieler', g:'FL', d:['bal','off'], k:['dri','kpa','fla'], b:{bal:[12,10],off:[14,15]}, inv:1, sh:.45, dr:.6, cr:.55, dw:.6, txt:'Zieht nach innen und sucht den Pass oder Abschluss.' },
  ist: { n:'Innenstürmer', g:'FL', d:['bal','off'], k:['abs','dri','ant'], b:{bal:[16,16],off:[18,22]}, inv:.95, sh:.8, dr:.6, cr:.3, dw:.5, txt:'Kommt vom Flügel und will selbst treffen.' },
  rd:  { n:'Raumdeuter', g:'FL', d:['off'], k:['ant','abs','ent'], b:{off:[22,22]}, inv:.7, sh:.9, dr:.2, cr:.2, dw:.45, txt:'Taucht dort auf, wo der Ball gleich hinkommt.' },
  fst: { n:'Flügelstürmer (Zielspieler)', g:'FL', d:['bal','off'], k:['kop','kra','spr'], b:{bal:[-4,16],off:[0,20]}, inv:.8, sh:.55, dr:.2, cr:.2, dw:.6, txt:'Wuchtiger Außen, Anspielstation für hohe Bälle.' },
  dfl: { n:'Defensiver Flügelspieler', g:'FL', d:['def','bal'], k:['aus','zwk','fla'], b:{def:[-4,2],bal:[-4,8]}, inv:.7, sh:.2, dr:.3, cr:.3, dw:1, wid:1.1, txt:'Arbeitet viel nach hinten mit.' },
  fsp: { n:'Spielmacher auf dem Flügel', g:'FL', d:['bal'], k:['ueb','kpa','dri'], b:{bal:[10,8]}, inv:1.15, sh:.3, dr:.45, cr:.75, dw:.55, txt:'Kreativer Außen, der das Spiel von der Seite lenkt.' },
  ms:  { n:'Mittelstürmer', g:'ST', d:['off'], k:['abs','ant','spd'], b:{off:[0,8]}, inv:.8, sh:1, dr:.35, cr:.2, dw:.4, txt:'Lauert an der letzten Linie, will tiefe Bälle.' },
  zsp: { n:'Zielspieler', g:'ST', d:['bal','off'], k:['kop','kra','spr'], b:{bal:[0,6],off:[0,9]}, inv:.85, sh:.85, dr:.1, cr:.2, dw:.5, txt:'Wandspieler für hohe Bälle und Kopfbälle.' },
  f9:  { n:'Falsche Neun', g:'ST', d:['bal'], k:['ueb','kpa','dri'], b:{bal:[0,-12]}, inv:1.15, sh:.5, dr:.45, cr:.6, dw:.55, txt:'Lässt sich fallen und reißt Lücken für die Außen.' },
  hsp: { n:'Hängende Spitze', g:'ST', d:['bal','off'], k:['kpa','ent','abs'], b:{bal:[0,-5],off:[0,2]}, inv:1, sh:.6, dr:.3, cr:.45, dw:.5, txt:'Verbindet Mittelfeld und Angriff.' },
  kn:  { n:'Knipser', g:'ST', d:['off'], k:['abs','ant','ner'], b:{off:[0,12]}, inv:.55, sh:1.25, dr:.15, cr:.05, dw:.25, txt:'Lebt nur für den Abschluss im Strafraum.' },
  pst: { n:'Pressingstürmer', g:'ST', d:['def','bal','off'], k:['aus','zwk','aty'], b:{def:[0,0],bal:[0,4],off:[0,8]}, inv:.75, sh:.7, dr:.25, cr:.25, dw:.9, txt:'Erste Verteidigungslinie, läuft jeden Ball an.' },
  kst: { n:'Kompletter Stürmer', g:'ST', d:['bal','off'], k:['abs','dri','kop','kpa'], b:{bal:[0,4],off:[0,8]}, inv:1, sh:.9, dr:.45, cr:.4, dw:.5, txt:'Kann alles: Abschluss, Kopfball, Ablagen.' },
};
Object.defineProperty(PROLES, 'mtw', { value: PROLES.tw, enumerable: false }); /* alte Spielstände: der mitspielende Torwart ist jetzt der normale Torwart */
const DEFAULT_ROLE = { TW: ['tw', 'def'], IV: ['iv', 'def'], LV: ['av', 'bal'], RV: ['av', 'bal'], ZDM: ['dm', 'def'], ZM: ['zm', 'bal'], ZOM: ['zeh', 'off'], LA: ['fl', 'off'], RA: ['fl', 'off'], ST: ['ms', 'off'] };
const rolesFor = pos => Object.keys(PROLES).filter(k => PROLES[k].g === GROUP[pos]);

// Stärke eines Spielers in einer Rolle: Positionsgewichte plus Schlüsselwerte der Rolle
const RW_CACHE = {};
function roleWeights(pos, role) {
  const key = pos + '|' + role; if (RW_CACHE[key]) return RW_CACHE[key];
  const w = W[pos].slice(); const r = PROLES[role];
  if (r) r.k.forEach(k => w[AI[k]] += 2.5);
  return RW_CACHE[key] = w;
}
function roleOvr(p, pos, role) { const w = roleWeights(pos, role); let s = 0, t = 0; for (let i = 0; i < w.length; i++) if (w[i]) { s += w[i] * p.a[i]; t += w[i]; } return s / t; }

// Position im Ballbesitz aus Formation und Rolle
function autoPosB(pos, gx, gy, role, duty) {
  const r = PROLES[role]; const off = (r && (r.b[duty] || r.b[r.d[0]])) || [0, 8];
  const side = gx < 45 ? -1 : gx > 55 ? 1 : 0; // positiver Versatz = nach innen
  let x = gx; if (side < 0) x = gx + off[0]; else if (side > 0) x = gx - off[0];
  return [Math.round(clamp(x, 3, 97)), Math.round(clamp(gy + off[1], 2, 96))];
}

// ---------- KI-Trainer ----------
const STYLES = {
  gegenpress: { n: 'Gegenpressing', f: ['4-2-3-1', '4-3-3', '4-2-2-2'], ins: { duell: 'attacke', stil: 'vertikal', press: 82, line: 68, tempo: 76, width: 50, pass: 45, rot: 20, hart: 65, gew: 'konter', verl: 'gegenpress' }, roles: { ST: 'pst', ZDM: 'bgw', ZM: 'b2b' } },
  ballbesitz: { n: 'Ballbesitzfußball', f: ['4-3-3', '3-4-2-1', '4-1-4-1'], ins: { duell: 'stellen', stil: 'frei', press: 66, line: 66, tempo: 34, width: 66, pass: 18, rot: 35, hart: 45, gew: 'aufbau', verl: 'gegenpress' }, roles: { TW: 'atw', IV: 'biv', ZDM: 'tsp', ZM: 'mez', LV: 'iav', RV: 'iav', ST: 'f9', LA: 'ifl', RA: 'ifl' } },
  konter: { n: 'Konterfußball', f: ['4-4-2', '4-4-1-1', '4-2-3-1'], ins: { stil: 'vertikal', press: 36, line: 30, tempo: 74, width: 45, pass: 62, rot: 8, hart: 60, gew: 'konter', verl: 'ordnen' }, roles: { ST: 'ms', LA: 'fl', RA: 'fl' } },
  mauern: { n: 'Defensive Stabilität', f: ['5-4-1', '5-3-2', '4-1-4-1'], ins: { duell: 'stellen', stil: 'vertikal', geduld: 25, press: 25, line: 25, tempo: 50, width: 40, pass: 76, rot: 4, hart: 62, gew: 'konter', verl: 'ordnen' }, roles: { IV: 'kiv', ZDM: 'abr', LA: 'dfl', RA: 'dfl', ST: 'zsp', LV: 'fv', RV: 'fv' } },
  fluegel: { n: 'Flügelspiel', f: ['4-4-2', '3-4-3', '4-3-3'], ins: { press: 52, line: 50, tempo: 60, width: 86, pass: 55, rot: 12, hart: 55, gew: 'konter', verl: 'ordnen' }, roles: { LA: 'fl', RA: 'fl', LV: 'fv', RV: 'fv', ST: 'zsp' } },
  pragmatisch: { n: 'Pragmatisch', f: ['4-2-3-1', '4-4-2', '4-1-4-1', '4-3-3'], ins: { press: 50, line: 50, tempo: 52, width: 55, pass: 48, rot: 10, hart: 55, gew: 'konter', verl: 'ordnen' }, roles: {} },
  chaos: { n: 'Positionsloses Spiel', f: ['3-4-3', '4-3-3', '3-4-2-1'], ins: { duell: 'attacke', stil: 'kippen', press: 78, line: 82, tempo: 56, width: 60, pass: 22, rot: 88, hart: 55, gew: 'aufbau', verl: 'gegenpress' }, roles: { TW: 'atw', IV: 'auf', ZDM: 'ksh', ZM: 'mez', ST: 'f9' } },
};
const STYLE_PICK = { gegenpress: 18, ballbesitz: 16, konter: 18, mauern: 10, fluegel: 12, pragmatisch: 22, chaos: 4 };

function newCoach(club) {
  const nat = club.land === 'DE' ? (rnd() < 0.85 ? 'DE' : wpick({ NL: 1, AT: 1, SC: 1, ES: 1 })) : club.land === 'EN' ? wpick({ EN: 5, ES: 1, PT: 1, NL: 1 }) : club.land === 'ES' ? 'ES' : club.land === 'IT' ? 'IT' : club.land === 'FR' ? 'FR' : wpick(natMix(club));
  const nm = NAMES[nat] || NAMES.DE;
  /* Spielidee nach Kaderstärke: Topteams der Liga können sich Ballbesitz und hohes Pressing leisten, die Kleinen setzen eher auf Konter und Kompaktheit */
  const rel = club.str != null ? club.str - ({ 1: 73, 2: 67, 3: 60, 4: 51 }[club.tier] || 51 - ((club.tier || 4) - 4) * 6) : 0;
  const base = rel >= 4 ? { gegenpress: 26, ballbesitz: 28, konter: 6, mauern: 1, fluegel: 12, pragmatisch: 18, chaos: 7 } : rel <= -3 ? { gegenpress: 12, ballbesitz: 5, konter: 30, mauern: 14, fluegel: 12, pragmatisch: 24, chaos: 1 } : STYLE_PICK;
  const style = wpick(club.tier >= 3 ? Object.assign({}, base, { mauern: (base.mauern || 0) + 6, chaos: Math.min(base.chaos, 2) }) : base);
  return { fn: pick(nm.f), ln: pick(nm.l).replace(/_/g, ' '), style, rep: Math.round(clamp(club.str + gauss(0, 6), 30, 95)) };
}
function styleTactic(styleId) {
  const S = STYLES[styleId] || STYLES.pragmatisch;
  return { f: pick(S.f), ins: Object.assign({}, S.ins), style: styleId };
}
// Vollständige Mannschaftsanweisungen (ältere Spielstände bekommen sinnvolle Werte aus den bisherigen Reglern)
function insFull(ins) {
  const i = ins || {};
  const d = { press: 50, line: 50, tempo: 50, width: 50, pass: 50, hart: 55, rot: 10, gew: 'konter', verl: 'ordnen' };
  for (const k in d) if (i[k] == null) i[k] = d[k];
  if (i.bus == null) i.bus = 'auto';
  if (i.aufbau == null) i.aufbau = i.pass < 35 ? 'kurz' : i.pass > 65 ? 'lang' : 'gemischt';
  if (i.geduld == null) i.geduld = clamp(100 - i.tempo, 10, 90);
  if (i.risiko == null) i.risiko = 50;
  if (i.fokus == null) i.fokus = i.width > 70 ? 'fluegel' : 'gemischt';
  if (i.flanke == null) i.flanke = 'normal';
  if (i.stil == null) i.stil = 'position';
  if (i.ecke == null) i.ecke = 'mix'; if (i.duell == null) i.duell = 'auto';
  if (i.fkv == null) i.fkv = 'mix';
  if (i.einwurf == null) i.einwurf = 'kurz';
  if (i.dist == null) i.dist = 50;
  if (i.frei == null) i.frei = clamp(i.rot + 15, 10, 95);
  if (i.pint == null) i.pint = i.press;
  if (i.falle == null) i.falle = i.line > 70;
  if (i.falle === true) i.falle = 'situativ'; else if (i.falle === false) i.falle = 'aus';
  if (i.rest == null) i.rest = i.line > 75 && i.verl === 'gegenpress' ? 2 : i.line < 35 ? 4 : 3;
  if (i.deck == null) i.deck = 'raum';
  if (i.kompakt == null) i.kompakt = clamp(100 - i.width * 0.6, 20, 90);
  if (i.twh == null) i.twh = 50;
  for (const k of RK_KEYS) if (i[k] == null) i[k] = 'auto'; /* Rotationsketten und Torwart-Optionen: auto = je nach Rotation und Rollen */
  if (i.twLib == null) i.twLib = 'normal';
  if (i.twAuf == null) i.twAuf = 'auto';
  if (i.avStil == null) i.avStil = 'auto';
  if (i.twKlar == null) i.twKlar = 'auto';
  if (i.fuss == null) i.fuss = 'aus';
  return i;
}
const RK_KEYS = ['rkK', 'rkIv', 'rkAv', 'rkBox', 'rkSt', 'rkAcht', 'twLock', 'twChip'];
// Vorlagen für die Mannschaftsanweisungen
const INS_PRESETS = {
  walter: { n: 'Walter-Ball', d: 'Torwart spielt mit, IV fächern auf, Geduld, Dreiecke, hohe Linie, Gegenpressing', v: { stil: 'kippen', press: 80, line: 78, tempo: 35, width: 85, pass: 12, rot: 75, hart: 50, aufbau: 'kurz', geduld: 85, risiko: 40, fokus: 'gemischt', flanke: 'normal', dist: 30, frei: 85, pint: 82, falle: 'aggressiv', rest: 3, deck: 'raum', kompakt: 60, gew: 'aufbau', verl: 'gegenpress' } },
  ballbesitz: { n: 'Ballbesitz', d: 'Kurze Pässe, viel Geduld, Kontrolle', v: { stil: 'position', press: 62, line: 64, tempo: 38, width: 65, pass: 20, rot: 35, hart: 45, aufbau: 'kurz', geduld: 80, risiko: 35, fokus: 'gemischt', flanke: 'flach', dist: 30, frei: 60, pint: 60, falle: 'situativ', rest: 3, deck: 'raum', kompakt: 60, gew: 'aufbau', verl: 'kalkuliert' } },
  gegenpress: { n: 'Gegenpressing', d: 'Hoch anlaufen, schnell umschalten, direkt zum Tor', v: { duell: 'attacke', stil: 'vertikal', press: 85, line: 70, tempo: 78, width: 50, pass: 45, rot: 20, hart: 65, aufbau: 'gemischt', geduld: 30, risiko: 65, fokus: 'mitte', flanke: 'normal', dist: 55, frei: 45, pint: 88, falle: 'situativ', rest: 3, deck: 'gemischt', kompakt: 75, gew: 'konter', verl: 'gegenpress' } },
  konter: { n: 'Konter', d: 'Tief und eng stehen, Ball erobern, schnell und direkt nach vorn', v: { duell: 'stellen', stil: 'vertikal', press: 32, line: 28, tempo: 78, width: 45, pass: 64, rot: 8, hart: 62, aufbau: 'gemischt', geduld: 22, risiko: 65, fokus: 'gemischt', flanke: 'frueh', dist: 55, frei: 25, pint: 48, falle: 'aus', rest: 4, deck: 'gemischt', kompakt: 88, gew: 'konter', verl: 'ordnen' } },
  mauern: { n: 'Mauern', d: 'Ganz tief, kompakt, Mann gegen Mann – mit Ball schnell und lang nach vorn', v: { duell: 'stellen', stil: 'vertikal', press: 18, line: 20, tempo: 52, width: 35, pass: 80, rot: 4, hart: 65, aufbau: 'lang', geduld: 15, risiko: 40, fokus: 'gemischt', flanke: 'frueh', dist: 60, frei: 10, pint: 35, falle: 'aus', rest: 4, deck: 'mann', kompakt: 92, gew: 'konter', verl: 'ordnen' } },
  fluegel: { n: 'Flügelspiel', d: 'Breit, Flanken, Außenverteidiger hinterlaufen', v: { stil: 'position', press: 52, line: 52, tempo: 60, width: 90, pass: 55, rot: 12, hart: 55, aufbau: 'gemischt', geduld: 45, risiko: 55, fokus: 'fluegel', flanke: 'normal', dist: 40, frei: 30, pint: 55, falle: 'aus', rest: 3, deck: 'raum', kompakt: 50, gew: 'konter', verl: 'kalkuliert' } },
};
function ensureTactic(c) {
  if (!c.coach) c.coach = newCoach(c);
  if (!c.tc) { c.tc = styleTactic(c.coach.style); c.tc.std = {}; }
  if (!c.tc.ins || c.tc.ins.kompakt == null) c.tc.ins = insFull(c.tc.ins);
  if (!c.tc.gv && !(G.jobs || []).some(j => j.club === c.id)) coachFlavor(c); /* KI-Trainer: eigene Note innerhalb seines Stils (einmalig) */
  return c.tc;
}
/* Jeder KI-Trainer verfeinert seinen Grundstil: Regler leicht verschoben, Torwartrolle meist stiltypisch, manchmal aber auch untypisch */
const GK_BY_STYLE = { chaos: { libero: 55, mit: 35, klassisch: 10 }, ballbesitz: { mit: 60, libero: 20, klassisch: 20 }, gegenpress: { klassisch: 45, mit: 45, libero: 10 } };
function coachFlavor(c) {
  const I = c.tc.ins, st = c.coach.style; let h = 0; for (const ch of String(c.id) + (c.coach.ln || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const r = () => { h = (h * 1103515245 + 12345) >>> 0; return (h >>> 8) / 16777216; }; /* fest pro Trainer – kein Zufall bei jedem Laden */
  for (const k of ['press', 'line', 'tempo', 'width', 'pass', 'rot', 'hart']) if (I[k] != null) I[k] = Math.round(Math.min(95, Math.max(5, I[k] + (r() - 0.5) * 16)) / 5) * 5;
  const W = GK_BY_STYLE[st] || { klassisch: 80, mit: 17, libero: 3 }; const tot = W.klassisch + W.mit + W.libero; let x = r() * tot; I.twAuf = x < W.klassisch ? 'klassisch' : x < W.klassisch + W.mit ? 'mit' : 'libero';
  c.tc.gv = 1;
}

// Aufstellung: beste verfügbare Elf für eine Formation (fixe Wünsche werden berücksichtigt)
const POS_NAH = { IV: 'ZDM LV RV ', LV: 'LA IV RV ', RV: 'RA IV LV ', ZDM: 'ZM IV ', ZM: 'ZDM ZOM ', ZOM: 'ZM ST LA RA ', LA: 'RA ZOM LV ST ', RA: 'LA ZOM RV ST ', ST: 'ZOM LA RA ' }; /* Trainer stellen Spieler auf ihrer Position auf; aushelfen geht am ehesten nebenan */
function buildLineup(c, opts) {
  const tc = ensureTactic(c); const F = FORMATIONS[tc.f];
  const S = STYLES[(c.coach && c.coach.style) || 'pragmatisch'] || STYLES.pragmatisch;
  let pool = c.players.map(id => G.players[id]).filter(p => p && avail(p));
  if (c.par && typeof iiPool === 'function') pool = iiPool(c, pool);
  const used = new Set(); const slots = new Array(11);
  const fixed = opts && opts.fixed; // [pid|null x11] aus der Nutzer-Taktik
  const roleOf = i => (tc.roles && tc.roles[i]) || S.roles[F[i][0]] || DEFAULT_ROLE[F[i][0]][0];
  const dutyOf = i => { const r = PROLES[roleOf(i)]; const d = (tc.duty && tc.duty[i]) || DEFAULT_ROLE[F[i][0]][1]; return r.d.includes(d) ? d : r.d[Math.floor(r.d.length / 2)]; };
  if (fixed) for (let i = 0; i < 11; i++) { const p = fixed[i] && G.players[fixed[i]]; if (p && p.club === c.id && avail(p) && !used.has(p.id)) { slots[i] = p; used.add(p.id); } }
  const order = [0, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1].sort((a, b) => (F[a][0] === 'TW' ? -1 : 0) - (F[b][0] === 'TW' ? -1 : 0));
  for (const i of order) {
    if (slots[i]) continue;
    const pos = F[i][0], role = roleOf(i); let best = null, bv = -1;
    const rotF = p => (opts && opts.fixed) ? 1 : p.fit < 80 ? 0.7 : p.fit < 88 ? 0.93 : 1; /* KI-Trainer rotieren: angeschlagene Spieler (Fitness unter 88 / 80) eher auf die Bank */
    for (const p of pool) if (!used.has(p.id)) { const v = roleOvr(p, pos, role) * (0.86 + 0.14 * p.fit / 100) * rotF(p) - (p.pos === pos ? 0 : (pos === 'TW' || p.pos === 'TW') ? 40 : (POS_NAH[pos] || '').includes(p.pos + ' ') ? 4 : 14); if (v > bv) { bv = v; best = p; } }
    if (best) { slots[i] = best; used.add(best.id); }
  }
  const xi = [];
  for (let i = 0; i < 11; i++) if (slots[i]) xi.push({ p: slots[i], pos: F[i][0], role: roleOf(i), duty: dutyOf(i), g: (tc.posG && tc.posG[i]) || [F[i][1], F[i][2]], b: (tc.posB && tc.posB[i]) || null, slot: i });
  const benchPref = opts && opts.bench ? opts.bench.map(id => G.players[id]).filter(p => p && p.club === c.id && avail(p) && !used.has(p.id)) : [];
  benchPref.forEach(p => used.add(p.id));
  const rest = pool.filter(p => !used.has(p.id)).sort((a, b) => ovr(b) - ovr(a));
  let bench = benchPref.slice(0, 9);
  if (!bench.some(p => p.pos === 'TW')) { const tw = rest.find(p => p.pos === 'TW'); if (tw) { bench.push(tw); rest.splice(rest.indexOf(tw), 1); } }
  bench = bench.concat(rest).slice(0, 9);
  return { xi, bench, tc };
}

// Kurzform für Anzeigen: aktuelle Elf und Bank eines Vereins
function pickXI(c) { const own = typeof myClub === 'function' && c === myClub(); const tc = ensureTactic(c); const lu = buildLineup(c, own ? { fixed: tc.xi, bench: tc.bench } : null); return { xi: lu.xi, bench: lu.bench }; }
