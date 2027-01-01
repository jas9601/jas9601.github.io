// Kabinenpredigt – ferne Ligen: Über hundert Ligen laufen mit, fast ohne Speicher. Ergebnisse, Tabellen, Kader und Torjäger
// entstehen aus festen Zufallsformeln immer wieder genau gleich. Gespeichert werden nur Zugehörigkeit, Stärke und Meister (G.fe).
// Wird ein Verein gebraucht (Transfer, Europapokal, Aufstieg), „erwacht“ er als vollwertiger Verein mit genau diesem Kader.
'use strict';
const FE_FARB = { r: '#d71920', w: '#ffffff', b: '#005ca9', n: '#14284b', k: '#111111', g: '#008d3c', y: '#fdd000', o: '#f47b20', l: '#6cb8e8', v: '#5a2d82', m: '#8b1a3a', c: '#8b0f2a', s: '#b8bec6', p: '#f4a6c0' };
const FEC = [], FEL = {}, FEN = {}, FREG = {}; const FE_UP = { EN2: 'PL', ES2: 'LL', IT2: 'SA', FR2: 'L1' }, FE_POOL = { PL: 'EN2', LL: 'ES2', SA: 'IT2', L1: 'FR2' };
function feShort(n) { const w = n.replace(/[^\p{L}\p{N} ]/gu, ' ').split(' ').filter(x => x && !/^(FC|SC|SV|TSV|TuS|VfB|VfL|VfR|FK|NK|AS|AC|CD|CF|CS|IF|IFK|BK|SK|MFK|SpVgg|SpVg|DJK|ASV|FSV|TSG|SG|1|der|de|of|La|Al|II|III|04|05|06|07|08|09|\d{2,4})$/.test(x)); const b = (w[0] || n).slice(0, w.length > 1 ? 2 : 3) + (w[1] ? w[1][0] : ''); return (b + (/ II$/.test(n) ? '2' : '')).toUpperCase().slice(0, 4); }
(function () {
  const farb = {}; for (const k in FERN_FARB) for (const n of FERN_FARB[k].split(';')) farb[n] = k;
  const hf = (n, k) => { let x = 7 * k + 3; for (const ch of n) x = Math.imul(x ^ ch.charCodeAt(0), 16777619) >>> 0; return x; };
  const add = (n, c, land, base, lid) => { const i = FEC.length; c = c || farb[n]; const K = 'rbgkynvlo'; const a = c ? c[0] : K[hf(n, 1) % 9]; let b = c ? c[1] : 'wwwkyb'[hf(n, 2) % 6]; if (a === b) b = 'w'; FEC.push({ n, c1: FE_FARB[a] || '#005ca9', c2: FE_FARB[b] || '#ffffff', land, b: Math.round(base * 10) / 10, l: lid }); FEN[n] = i; return i; };
  for (const z of FERN_L) {
    const [id, n, land, tier, hi, lo, cal, dn, cl] = z.split('|'); const L = cl.split(';'); const H = +hi, Lo = +lo;
    FEL[id] = { id, n, land, tier: +tier, hi: H, lo: Lo, cal, dn: +dn, t0: L.map((x, i) => { const [nm, c] = x.split('~'); return add(nm, c, land, Lo + (H - Lo) * Math.pow(1 - i / (L.length - 1), 1.25), id); }) };
  }
  for (const id in FEL) { const l = FEL[id].land + (FEL[id].tier + 1); if (FEL[l]) FEL[id].un = l; }
  for (const z of FERN_OL) {
    const [id, n, reg, xy, cl] = z.split('|'); const L = cl.split(';');
    FEL[id] = { id, n, land: 'DE', tier: 5, hi: 50, lo: 41, cal: 'h', dn: 2, ol: true, reg, xy: xy.split(',').map(Number), t0: L.map((x, i) => add(x, null, 'DE', 41 + 9 * (1 - i / (L.length - 1)), id)) };
    FREG[id] = FERN_REG[id].split(';').map((x, i, A) => add(x, null, 'DE', 41 - 6 * i / A.length, id));
    LEAGUES.push({ id, name: n, short: n.replace('Oberliga ', 'OL ').replace('NOFV-', ''), land: 'DE', tier: 5, region: reg, ol: true, start: [8, 1], end: [5, 23], winter: [[12, 7], [2, 27]] });
  }
})();
for (const [a, b] of Object.entries({ 'Optik Rathenow': 'FSV Optik Rathenow', 'Germania Halberstadt': 'VfB Germania Halberstadt', 'Dynamo Dresden II': 'SG Dynamo Dresden II', 'Preußen Münster II': 'SC Preußen Münster II', 'Arminia Bielefeld II': 'DSC Arminia Bielefeld II', 'Jahn Regensburg II': 'SSV Jahn Regensburg II', 'TSV Rain/Lech': 'TSV Rain am Lech' })) if (FEN[b] != null) FEN[a] = FEN[b]; // Schreibweisen alter Spielstände
const FE_WEG = new Set(['VfB Germania Halberstadt II', 'FSV Optik Brandenburg', 'FSV Mainz 05 III', 'TSG Hoffenheim III']);
const FE_N0 = FEC.length; // dahinter: Vereine, die erst im Laufe des Spiels dazukommen (G.fe.X)
const feC = i => FEC[i] || G.fe.X[i - FE_N0];
const feIdx = n => FEN[n] != null ? FEN[n] : (G.fe && G.fe.XN && G.fe.XN[n] != null ? G.fe.XN[n] : -1);
function feH(...a) { let x = 2166136261; for (const v of a) { const s = String(v); for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619); x ^= 0x9e37; } x ^= x >>> 15; x = Math.imul(x, 2246822519); x ^= x >>> 13; x = Math.imul(x, 3266489917); return (x ^ x >>> 16) >>> 0; }
function feR(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const feG = r => (r() + r() + r() + r() - 2) * 1.73;
let _fv = null; // Vollvereine je Nummer
function feVollMap() { const k = G.nextClub + ':' + Object.keys(G.clubs).length + ':' + G.season; if (_fv && _fv.k === k && _fv.g === G) return _fv.m; const m = {}; for (const id in G.clubs) { const c = G.clubs[id]; if (c.nt || c.amat) continue; const i = c.fe != null ? c.fe : feIdx(c.name); if (i >= 0) m[i] = c; } _fv = { k, g: G, m }; return m; }
const feVoll = i => feVollMap()[i] || null;
const feStr = i => { const c = feVoll(i); return c ? c.str : G.fe.S[i] != null ? G.fe.S[i] / 10 : feC(i).b; };

// ---------- Länder ohne eigene Liga im Spiel (nur ihre Spitzenklubs, für die Kontinentalpokale) und Ozeanien ----------
/* Diese Vereine liegen auf festen Nummern ab 900000, damit sich in alten Spielständen keine Nummer verschiebt */
const FE_EX = {
  IQ: [30, 'AS', 'Irak', 'AA', 'Al-Shorta~gw~60;Al-Quwa Al-Jawiya~bw~59;Al-Zawraa~wk~58;Erbil SC~yw~55'],
  JO: [26, 'AS', 'Jordanien', 'AA', 'Al-Hussein Irbid~yk~58;Al-Faisaly Amman~lw~57;Al-Wehdat~gr~56'],
  BH: [22, 'AS', 'Bahrain', 'AA', 'Al-Khaldiya~bw~56;Al-Muharraq~rw~56;Al-Riffa~lw~54'],
  OM: [22, 'AS', 'Oman', 'AA', 'Al-Seeb~yk~55;Al-Nahda (Oman)~gw~54;Al-Shabab Seeb~bw~52'],
  KW: [24, 'AS', 'Kuwait', 'AA', 'Kuwait SC~wb~57;Al-Arabi Kuwait~gw~56;Qadsia SC~yk~55'],
  TM: [16, 'AS', 'Turkmenistan', 'SL', 'Arkadag FK~gw~56;Altyn Asyr~yb~50'],
  SG: [18, 'AS', 'Singapur', 'ID', 'Lion City Sailors~bw~56;BG Tampines Rovers~yk~53;Balestier Khalsa~rw~49'],
  HK: [16, 'AS', 'Hongkong', 'CN', 'Tai Po FC~gw~50;Eastern SC~bw~51;Lee Man FC~rw~50;Kitchee SC~bw~51'],
  KH: [14, 'AS', 'Kambodscha', 'ID', 'Phnom Penh Crown~rw~50;Svay Rieng FC~wr~50;Boeung Ket~bw~47'],
  PH: [14, 'AS', 'Philippinen', 'ID', 'Manila Digger FC~bk~50;Kaya FC~yk~50;Dynamic Herb Cebu~br~47'],
  TZ: [27, 'AF', 'Tansania', 'AF', 'Young Africans~yg~59;Simba SC~rw~58;Azam FC~bw~54;Singida Black Stars~yk~53'],
  CD: [26, 'AF', 'DR Kongo', 'AF', 'TP Mazembe~kw~59;AS Vita Club~gk~55;Aigles du Congo~bw~54;Saint-Éloi Lupopo~yb~54'],
  SD: [25, 'AF', 'Sudan', 'AF', 'Al-Hilal Omdurman~bw~59;Al-Merrikh~ry~55;Hay Al-Wadi~gw~49;Al-Ahly Khartum~rw~48'],
  AO: [25, 'AF', 'Angola', 'PT', 'Petro de Luanda~yb~58;1º de Agosto~rk~54;Wiliete SC~bw~53;Sagrada Esperança~gw~51'],
  ML: [22, 'AF', 'Mali', 'AF', 'Stade Malien~wr~54;Djoliba AC~rw~54;AS Real Bamako~kw~51;Onze Créateurs~gw~49'],
  LY: [23, 'AF', 'Libyen', 'AA', 'Al-Ahli Tripolis~gw~55;Al-Ittihad Tripolis~rw~54;Asswehly SC~rk~53'],
  ZM: [19, 'AF', 'Sambia', 'AF', 'Power Dynamos~yk~52;ZESCO United~gw~52;Red Arrows~rw~51'],
  GN: [18, 'AF', 'Guinea', 'AF', 'Horoya AC~rw~53;Hafia FC~gw~50;Milo FC~bw~48'],
  MR: [17, 'AF', 'Mauretanien', 'AF', 'FC Nouadhibou~og~51;AS Garde Nationale~gy~48'],
  KE: [17, 'AF', 'Kenia', 'AF', 'Gor Mahia~gw~50;Kenya Police FC~bw~50;AFC Leopards~bw~48'],
  UG: [16, 'AF', 'Uganda', 'AF', 'Vipers SC~rw~50;KCCA FC~yk~49;SC Villa~bw~49'],
  BW: [16, 'AF', 'Botswana', 'AF', 'Gaborone United~rw~49;Jwaneng Galaxy~rk~49;Township Rollers~bw~48'],
  BF: [16, 'AF', 'Burkina Faso', 'AF', 'Rahimo FC~yk~49;AS Douanes~gw~48;AS Sonabel~bw~47'],
  RW: [15, 'AF', 'Ruanda', 'AF', 'APR FC~kw~50;Rayon Sports~bw~49'],
  ET: [15, 'AF', 'Äthiopien', 'AF', 'Saint George SC~yr~49;Sidama Coffee~gw~48'],
  MZ: [15, 'AF', 'Mosambik', 'PT', 'UD Songo~gw~48;Black Bulls~kr~49'],
  ZW: [15, 'AF', 'Simbabwe', 'AF', 'Scottland FC~bw~49;Ngezi Platinum~bw~48'],
  CG: [15, 'AF', 'Republik Kongo', 'AF', 'AS Otôho~gw~49;Diables Noirs~yk~47'],
  TG: [14, 'AF', 'Togo', 'AF', 'ASKO Kara~gw~47;ASC Kara~rw~46'],
  BJ: [14, 'AF', 'Benin', 'AF', 'Coton FC~gw~47;Dadjè FC~bw~46'],
  GA: [14, 'AF', 'Gabun', 'AF', 'AS Mangasport~gy~47;FC 105 Libreville~yb~46'],
  MG: [13, 'AF', 'Madagaskar', 'AF', 'CFFA~gw~46;Elgeco Plus~rw~46'],
  NE: [13, 'AF', 'Niger', 'AF', 'AS FAN~gw~46;AS GNN~og~46'],
  BI: [12, 'AF', 'Burundi', 'AF', 'Aigle Noir~kw~45;Vital’O FC~vw~45'],
  JM: [19, 'NA', 'Jamaika', 'EN', 'Mount Pleasant FA~gy~50;Portmore United~bw~49;Cavalier FC~wk~49'],
  HT: [15, 'NA', 'Haiti', 'FR', 'Violette AC~wb~46;Real Hope FA~yb~45'],
  DO: [15, 'NA', 'Dominikanische Republik', 'AR', 'Cibao FC~ow~47;Moca FC~bw~46'],
};
const FE_EX2 = {
  CD: 'AS Maniema Union~gw',
  SD: 'Hilal Alsahil~bw;Al-Ahli Madani~rw',
  AO: 'Kabuscorp~yk',
  ML: 'AS Diarra~yk',
  IQ: 'Al-Karma~gw',
  MW: [17, 'AF', 'Malawi', 'AF', 'Mighty Wanderers~bw;Nyasa Big Bullets~rw'],
  NA: [14, 'AF', 'Namibia', 'AF', 'African Stars~wk;UNAM FC~bw'],
  SZ: [14, 'AF', 'Eswatini', 'AF', 'Nsingizini Hotspurs~rk;Green Mamba~gw'],
  LS: [12, 'AF', 'Lesotho', 'AF', 'Lijabatho FC~bw;Matlama FC~bw'],
  MU: [10, 'AF', 'Mauritius', 'FR', 'La Cure Waves~bw;AS Port-Louis 2000~rw'],
  QS: [9, 'AF', 'Seychellen', 'FR', 'Foresters FC~gw;PTL Bazar Brothers~rw'],
  GQ: [14, 'AF', 'Äquatorialguinea', 'AR', '15 de Agosto~rw;The Panthers~yk'],
  KM: [9, 'AF', 'Komoren', 'AA', 'Fomboni FC~gw;Atomic Ngomé~rw'],
  QZ: [14, 'AF', 'Sansibar', 'AF', 'KVZ FC~gw;KMKM~bw'],
  DJ: [9, 'AF', 'Dschibuti', 'AA', 'AS Port~bw;ASAS Djibouti Télécom~yb'],
  SO: [9, 'AF', 'Somalia', 'AA', 'Heegan FC~bw;Mogadishu City Club~rw'],
  SS: [10, 'AF', 'Südsudan', 'AF', 'Al-Merreikh Juba~ry;Al-Ghazal~bw'],
  TD: [11, 'AF', 'Tschad', 'AF', 'Aiglons FC~bw;AS PSI~gw'],
  SL: [13, 'AF', 'Sierra Leone', 'AF', 'Star Sport Academy~gw;East End Lions~rw'],
  GM: [17, 'AF', 'Gambia', 'AF', 'Medina United~bw;Real de Banjul~wk'],
  GW: [13, 'AF', 'Guinea-Bissau', 'PT', 'Canchungo~gw;UD Internacional~rw'],
  KE: 'Tusker FC~yk',
  UG: 'Kitara FC~rw',
  MR: 'AS Douanes Nouakchott~gw',
  ET: 'Welwalo Adigrat~yr',
  NE: 'ASN Nigelec~yb;AS ZAM~gw',
  BF: 'Vitesse FC~gw',
  BJ: 'Sobemap~bw;ASPAC~yb',
  BI: 'Rukinzo FC~bw',
  MG: 'FC Rouge~rw',
}; // später ergänzt: immer hinten anhängen, damit die Nummern stabil bleiben
/* Stärke der Klubs: geeicht an einer Weltrangliste (Dezember 2026) über 43 Vereine, die im Spiel schon eine Liga haben: 61 + (Wertung − 1700) × 0,0455 */
const FE_STK = {"Young Africans": 67.8, "Simba SC": 67.6, "Azam FC": 62.8, "Singida Black Stars": 58.4, "TP Mazembe": 65.1, "AS Maniema Union": 60.2, "Saint-Éloi Lupopo": 60.0, "Aigles du Congo": 58.1, "AS Vita Club": 57.8, "Petro de Luanda": 63.0, "Al-Hilal Omdurman": 62.0, "Wiliete SC": 59.0, "1º de Agosto": 58.8, "Stade Malien": 58.3, "Djoliba AC": 58.2, "Power Dynamos": 58.2, "Scottland FC": 58.6, "Rahimo FC": 57.8, "Real de Banjul": 56.7, "Vipers SC": 56.7, "Black Bulls": 56.5, "UD Songo": 56.1, "ASC Kara": 55.8, "Arkadag FK": 65.8, "Kuwait SC": 63.5, "Lion City Sailors": 62.5, "Al-Shorta": 62.2, "Al-Arabi Kuwait": 60.0, "Al-Hussein Irbid": 59.2, "Al-Karma": 59.1, "Al-Khaldiya": 58.9, "Al-Quwa Al-Jawiya": 58.4, "Al-Wehdat": 58.3, "Qadsia SC": 58.1, "Al-Ahli Tripolis": 61, "Al-Ittihad Tripolis": 54, "Asswehly SC": 54, "Al-Merrikh": 56, "Sagrada Esperança": 53.5, "Kabuscorp": 53, "AS Real Bamako": 53, "ZESCO United": 54, "Red Arrows": 54, "Al-Faisaly Amman": 56, "Al-Zawraa": 57, "Al-Muharraq": 56, "Al-Riffa": 54, "FC Nouadhibou": 53, "Horoya AC": 52.5, "Gaborone United": 51, "Gor Mahia": 52.5, "APR FC": 52.5, "Medina United": 52, "Mighty Wanderers": 51, "Nyasa Big Bullets": 51, "African Stars": 49, "UNAM FC": 46, "Nsingizini Hotspurs": 49, "Green Mamba": 47, "Lijabatho FC": 46, "Matlama FC": 46, "La Cure Waves": 43, "AS Port-Louis 2000": 42, "Foresters FC": 41, "PTL Bazar Brothers": 40, "15 de Agosto": 48, "The Panthers": 46, "Fomboni FC": 41, "Atomic Ngomé": 40, "KVZ FC": 46, "KMKM": 47, "AS Port": 43, "ASAS Djibouti Télécom": 42, "Heegan FC": 42, "Mogadishu City Club": 43, "Al-Merreikh Juba": 43, "Al-Ghazal": 42, "Aiglons FC": 43, "AS PSI": 42, "Star Sport Academy": 46, "East End Lions": 47, "Canchungo": 47, "UD Internacional": 46, "Hilal Alsahil": 52, "Al-Ahli Madani": 51, "AS Diarra": 50, "Tusker FC": 49, "Kitara FC": 48, "AS Douanes Nouakchott": 48, "Welwalo Adigrat": 47, "ASN Nigelec": 48, "AS ZAM": 46, "Vitesse FC": 48, "Sobemap": 48, "ASPAC": 46, "Rukinzo FC": 44, "FC Rouge": 44, "Violette AC": 54.5, "Mount Pleasant FA": 53, "Cibao FC": 52, "Portmore United": 51.5, "Cavalier FC": 51.5, "Moca FC": 47, "Real Hope FA": 49, "Montego Bay United": 50, "Arnett Gardens": 50, "BG Tampines Rovers": 55, "Balestier Khalsa": 49, "Kitchee SC": 54.5, "Eastern SC": 53, "Lee Man FC": 53, "Tai Po FC": 54, "Al-Seeb": 55.5, "Erbil SC": 56, "KCCA FC": 52, "SC Villa": 51, "Kenya Police FC": 52, "KCB FC": 51, "AFC Leopards": 50};
const FE_LN = {"TZ": 36, "CD": 32, "AO": 31, "SD": 28, "ML": 26, "LY": 27, "TM": 22, "KW": 28, "SG": 22, "IQ": 32, "BF": 18, "ZW": 19, "GM": 17};
const FE_LIGA = { // Ligen, die nachträglich dazukamen: [Name, Rest von, bis, Kalender, echte Absteiger, Vereine]. Vereine der Saison 2026/27. Reihenfolge der Ligen und Vereine nicht ändern, nur hinten anhängen
  TZ1: ['Ligi Kuu Bara', 54, 47, 'h', 3, 'Simba SC;Young Africans;Azam FC;Singida Black Stars;Namungo FC~rw;JKT Tanzania~gy;Dodoma Jiji~rw;Mashujaa FC~gy;TRA United~yk;Coastal Union~rw;Mbeya City~vw;Pamba Jiji~gw;Geita Gold~yk;Polisi Tanzania~bw;Fountain Gate~ow;Kagera Sugar~gw'],
  AO1: ['Girabola', 53, 46, 'h', 3, 'Petro de Luanda;Wiliete SC;1º de Agosto;Sagrada Esperança;Kabuscorp;Bravos do Maquis~rw;Interclube~bw;Desportivo da Huíla~rk;Recreativo do Libolo~ow;Académica do Lobito~kw;Recreativo da Caála~gw;Desportivo da Lunda Sul~gw;São Salvador do Kongo~yb;FC Luanda~bw;FC Cabinda~gy;1º de Maio~rw'],
  CD1: ['Linafoot', 53, 44, 'h', 6, 'TP Mazembe;AS Maniema Union;Saint-Éloi Lupopo;Aigles du Congo;AS Vita Club;Don Bosco~wb;CS Manika~gw;FC Blessing~bw;AF Ufalya Simba~yr;FC Céleste~lw;FC Renaissance du Congo~ob;Dauphins Noirs~kw;Sanga Balende~wr;AS Simba Kolwezi~yk;Lubumbashi Sport~bw;Étoile du Kivu~rw;FC MK~gw;US Tanganyika~gy;Malole FC~rw;New Soger~gw;AC Rangers~bw;Étoile du Congo de Buta~yr;Butras~ok;AS Saint-Luc~gw;New Jack~kw;Novakin~bw'],
  IQ1: ['Iraq Stars League', 56, 48, 'h', 4, 'Al-Shorta;Al-Karma;Al-Quwa Al-Jawiya;Al-Zawraa;Erbil SC;Al-Talaba~bw;Duhok SC~yb;Zakho SC~rw;Newroz SC~gy;Al-Naft~rk;Al-Karkh~yk;Al-Minaa~bw;Naft Maysan~bw;Al-Kahrabaa~yb;Al-Gharraf~gw;Diyala SC~ow;Al-Mosul~gw;Karbala FC~rw;Ghaz Al-Shamal~bw;Al-Jolan~gw'],
  JO1: ['Jordan Pro League', 53.5, 47, 'h', 2, 'Al-Hussein Irbid;Al-Wehdat;Al-Faisaly Amman;Al-Ramtha~bw;Al-Salt~kw;Al-Jazeera Amman~rk;Shabab Al-Ordon~rw;Al-Baqa’a~og;Al-Arabi Irbid~rw;Doqarah~gw'],
  KW1: ['Kuwait Premier League', 55, 45, 'h', 2, 'Kuwait SC;Al-Arabi Kuwait;Qadsia SC;Al-Salmiya~lw;Kazma SC~ow;Al-Fahaheel~rw;Al-Nasr Kuwait~vw;Al-Jahra~rb;Al-Tadamon Kuwait~bw;Al-Shabab Kuwait~gw;Al-Sahel Kuwait~bw;Sulaibikhat~kw'],
  BH1: ['Bahrain Premier League', 53, 45, 'h', 2, 'Al-Khaldiya;Al-Muharraq;Al-Riffa;Sitra Club~yk;Manama Club~bw;Al-Ahli Manama~yk;Al-Hidd~bw;Ittifaq Maqaba~rw;A’Ali~gw;East Riffa~yk;Al-Najma Manama~rw;Malkiya~gw'],
  OM1: ['Oman Professional League', 53, 45, 'h', 2, 'Al-Seeb;Al-Nahda (Oman);Al-Shabab Seeb;Al-Nasr Salalah~bw;Dhofar Club~rw;Fanja SC~yk;Saham SC~bw;Bahla Club~gw;Ibri Club~gw;Oman Club~rw;Al-Musannah~yb;Samail Club~rw;Sur SC~bw;Sohar SC~gw'],
  SG1: ['Singapore Premier League', 51, 44, 'h', 0, 'Lion City Sailors;BG Tampines Rovers;Geylang International~gw;Balestier Khalsa;FC Jurong~ow;Hougang United~ok;Tanjong Pagar United~rw;Young Lions~rw'],
  HK1: ['Hong Kong Premier League', 50, 41, 'h', 1, 'Kitchee SC;Tai Po FC;Lee Man FC;Eastern SC;North District~gw;Hong Kong Rangers~bw;Southern District~rw;Kowloon City~yk;Eastern District~bw;HKFC~yk;Sha Tin~lw'],
  ZM1: ['MTN Super League', 54, 46, 'j', 4, 'Power Dynamos;Red Arrows;ZESCO United;Zanaco FC~gw;Nkana FC~rw;Kabwe Warriors~bw;Green Eagles~gw;FC MUZA~bw;Green Buffaloes~gy;Nchanga Rangers~rw;NAPSA Stars~gy;Kansanshi Dynamos~ow;Nkwazi FC~bw;Mufulira Wanderers~wb;Konkola Blades~rw;Mutondo Stars~yk;Trident FC~bw;Chirundu United~gw;Makeni All Stars~kw;Roan United~yb'],
  KE1: ['FKF Premier League', 50, 43, 'h', 2, 'Gor Mahia;Kenya Police FC;Tusker FC;AFC Leopards;KCB FC~gw;Nairobi United~bw;Shabana FC~yk;Kakamega Homeboyz~gw;APS Bomet~bw;Bandari FC~yb;Murang’a SEAL~gw;Ulinzi Stars~rg;Posta Rangers~rw;Mara Sugar~gy;Mathare United~yg;Migori Youth~bw;3K FC~ok;Mombasa United~rw'],
  UG1: ['Uganda Premier League', 50, 42, 'h', 3, 'Vipers SC;KCCA FC;Kitara FC;SC Villa;NEC FC~yb;BUL FC~bw;URA FC~yk;Express FC~rw;Police FC Uganda~bw;Maroons FC~mw;UPDF FC~gy;Mbarara City~bw;Lugazi FC~gw;Entebbe UPPC~rw;Kigezi Homeboyz~gw;Blacks Power~kw;Kataka FC~ow;Ntugasaze FC~yk'],
  ML1: ['Ligue 1 (Mali)', 51, 44, 'h', 2, 'Stade Malien;Djoliba AC;AS Real Bamako;AS Diarra;Onze Créateurs;US Bougouba~gw;Derby Académie~rw;Binga FC~bw;USFAS Bamako~gy;AS Korofina~yk;Afrique Football Élite~ow;CS Bamako~kw;AS Bakaridjan~rw;AS Kayes~bw'],
  JM1: ['Jamaica Premier League', 50, 41, 'h', 2, 'Mount Pleasant FA;Portmore United;Cavalier FC;Arnett Gardens~rk;Montego Bay United~bw;Waterhouse FC~yb;Racing United~rw;Tivoli Gardens~ob;Dunbeholden FC~gw;Treasure Beach FC~lw;Humble Lion~yg;Chapelton Maroons~mw;Molynes United~wk;Tru Juice~og'],
};
const FE_OZ = [['Auckland FC (OFC)', 'nw', 53, 'NZ', 'Auckland'], ['South Melbourne (OFC)', 'bw', 52.5, 'AU', 'Melbourne'], ['South Island United', 'kl', 49, 'NZ', 'Christchurch'], ['Bula FC', 'lw', 49, 'FJ', 'Suva'], ['Solomon Kings FC', 'gy', 47.5, 'SB', 'Honiara'], ['PNG Hekari FC', 'rk', 45, 'PG', 'Port Moresby'], ['Vanuatu United FC', 'gy', 46, 'VU', 'Port Vila'], ['Tahiti United', 'rw', 46.5, 'PF', 'Pirae']];
const NAT_KLEIN = { FJ: 'Fidschi', SB: 'Salomonen', PG: 'Papua-Neuguinea', VU: 'Vanuatu', PF: 'Tahiti', NZ: 'Neuseeland' };
FERN_K.OZ = 'Ozeanien'; FERN_N.OZ = [20, 'OZ', 'Ozeanien', 'PZ'];
FERN_NM.PZ = { f: 'Josua Sitiveni Epeli Roy Samuela Tito Teheivarii Manaia Tane Emori Setareki Micah Raphael Tommy Nigel Kolinio Alvin Atu', l: 'Krishna Waqa Hughes Tuivuna Naki Wasi Kaltack Tissot Chong-Hue Teaonui Semmy Gunemba Tamanisau Mataele Lea’alafa Kaua Fa’arodo Vatubua Wetney' };
{ const setz = (i, n, f, land, b, l, x) => { FEC[i] = Object.assign({ n, c1: FE_FARB[f[0]], c2: FE_FARB[f[1]], land, b, l }, x || {}); FEN[n] = i; };
  FE_OZ.forEach(([n, f, b, nt, ort], q) => setz(900000 + q, n, f, 'OZ', b, 'OZ1', { nt, np: nt === 'NZ' || nt === 'AU' ? 'EN' : 'PZ', ort })); FEL.OZ1 = { id: 'OZ1', n: 'OFC Professional League', land: 'OZ', tier: 1, hi: 54, lo: 44, cal: 'j', dn: 0, t0: FE_OZ.map((_, q) => 900000 + q) };
  let i = 900100; for (const l in FE_EX) { const [N, k, n, p, cl] = FE_EX[l]; if (!FERN_N[l]) FERN_N[l] = [N, k, n, p]; FE_EX[l] = cl.split(';').map(x => { const [nm, f, b] = x.split('~'); setz(i, nm, f, l, FE_STK[nm] || +b); return i++; }); }
  for (const l in FE_EX2) { const E = FE_EX2[l], cl = typeof E === 'string' ? E : E[4]; if (!FERN_N[l]) FERN_N[l] = E.slice(0, 4); FE_EX[l] = (FE_EX[l] || []).concat(cl.split(';').map(x => { const [nm, f] = x.split('~'); setz(i, nm, f, l, FE_STK[nm] || 46); return i++; })); } for (const l in FE_LN) if (FE_EX[l]) FERN_N[l][0] = FE_LN[l];
  let k = 900500; for (const id in FE_LIGA) { const [n, oben, lo, cal, dn, cl] = FE_LIGA[id], land = id.slice(0, 2), N = cl.split(';'), neu = N.filter(x => x.includes('~')).length; let q = 0; const t0 = N.map(x => { const [nm, f] = x.split('~'); if (!f) { FEC[FEN[nm]].l = id; return FEN[nm]; } setz(k, nm, f, land, FE_STK[nm] || Math.round((lo + (oben - lo) * Math.pow(1 - q++ / Math.max(1, neu - 1), 1.1)) * 10) / 10, id); return k++; }); FEL[id] = { id, n, land, tier: 1, hi: Math.max(...t0.map(i => FEC[i].b)), lo, cal, dn, t0 }; } }
function feNachtrag() { const F = G.fe; if (!F) return; if (!F.L.OZ1) F.L.OZ1 = FEL.OZ1.t0.slice(); for (const id in FE_LIGA) if (!F.L[id]) F.L[id] = FEL[id].t0.slice(); for (const l in FERN_N) if (F.N[l] == null) F.N[l] = FERN_N[l][0]; if (G.et && G.et.OZ) { if (!G.et.OZ1) G.et.OZ1 = G.et.OZ.map(x => x.map(n => n === 'South Melbourne FC' ? 'South Melbourne (OFC)' : n)); delete G.et.OZ; } }

// ---------- Anlegen und alte Spielstände ergänzen ----------
function feNahe(xy, reg) { let b = null, bd = 1e9; for (const id in FEL) { const L = FEL[id]; if (!L.ol || (reg && L.reg !== reg)) continue; const d = kmDist(xy, L.xy); if (d < bd) { bd = d; b = id; } } return b; }
function feNeu(n, c1, c2, land, str) { const F = G.fe; F.X.push({ n, c1, c2, land, b: str }); F.XN[n] = FE_N0 + F.X.length - 1; return F.XN[n]; }
function feInit() {
  if (G.fe) return; const F = G.fe = { v: 1, sd: feH(G.nextId, G.day, G.manager && G.manager.name), L: {}, S: {}, R: {}, N: {}, H: {}, W: {}, X: [], XN: {}, A: [] };
  const inLiga = new Set(Object.values(G.clubs).filter(c => c.league).map(c => c.name)); const da = new Set(); const IL = new Set([...inLiga].map(n => feIdx(n)));
  for (const id in FEL) { F.L[id] = FEL[id].t0.filter(i => !IL.has(i)); F.L[id].forEach(i => da.add(i)); }
  for (const id in FREG) F.R[id] = FREG[id].filter(i => !IL.has(i) && !da.has(i));
  // Nachrücker und Absteiger bestehender Spielstände einsortieren
  for (const k in G.pools || {}) for (const d of G.pools[k]) { if (FE_WEG.has(d[0])) continue; let i = feIdx(d[0]); const lid = FE_POOL[k] || feNahe(typeof COORD !== 'undefined' && COORD[d[0]] || REGION_CENTER[k] || [51, 10], k); if (i >= 0 && (da.has(i) || IL.has(i))) continue; if (i >= 0) { for (const r in F.R) F.R[r] = F.R[r].filter(x => x !== i); } else if (G.season > 2026) i = feNeu(d[0], d[2], d[3], FE_POOL[k] ? FEL[lid].land : 'DE', d[4]); else continue; F.S[i] = Math.round(d[4] * 10); F.L[lid].push(i); da.add(i); }
  for (const id in F.L) { const n0 = FEL[id].t0.length; if (FEL[id].ol) feOlVoll(id, 0); while (F.L[id].length > n0) { const w = F.L[id].slice().sort((a, b) => feStr(a) - feStr(b))[0]; F.L[id] = F.L[id].filter(x => x !== w); const un = FEL[id].un; if (FEL[id].ol) F.R[id].push(w); else if (un) F.L[un].push(w); } }
  for (const l in FERN_N) F.N[l] = FERN_N[l][0];
  for (const id in FEL) if (FEL[id].ol) { G.base[id] = 46; }
}
function feOlVoll(id, runter, soll) { // Oberliga auf Sollgröße bringen: Absteiger ins Register, Aufsteiger aus der eigenen Region
  const F = G.fe, n0 = soll || feSoll(id); const auf = [];
  while (F.L[id].length > n0 - runter) { const w = F.L[id].pop(); F.R[id].push(w); F.S[w] = Math.round(Math.min(F.S[w] || feC(w).b * 10, 418)); }
  while (F.L[id].length < n0 && F.R[id].length) { const P = F.R[id].slice().sort((a, b) => feStr(b) + rnd() * 5 - feStr(a) - rnd() * 5); const i = P[0]; F.R[id] = F.R[id].filter(x => x !== i); F.L[id].push(i); F.S[i] = Math.round(Math.max(420, F.S[i] || feC(i).b * 10)); auf.push(i); }
  return auf;
}

// ---------- Spielplan, Ergebnisse, Tabelle ----------
const feJahr = (lid, day) => { if (feKal(lid, day) !== 'j') return G.season; const y = ymd(day == null ? G.day : day)[0]; return lid === 'US1' && y === AU_US0 ? y - 0.5 : y; };
let _fp = {};
function fePlan(lid, s) {
  const T = G.fe.L[lid]; const key = lid + s + ':' + (G.ed && AU_F[lid] && AU_F[lid].b || 0) + ':' + G.fe.sd + ':' + T.length + ':' + T[0] + ':' + T[T.length - 1]; if (_fp[key]) return _fp[key]; if (Object.keys(_fp).length > 40) _fp = {};
  const r = feR(feH(G.fe.sd, lid, s)); const t = T.slice().sort((a, b) => a - b); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } if (t.length % 2) t.push(-1);
  const n = t.length, H = []; for (let q = 0; q < n - 1; q++) { const m = []; for (let i = 0; i < n / 2; i++) { const a = t[i], b = t[n - 1 - i]; if (a >= 0 && b >= 0) m.push((q + i) % 2 ? [b, a] : [a, b]); } H.push(m); t.splice(1, 0, t.pop()); }
  if (s % 1) H.length = 14; const rep = lid === 'OZ1' ? 2 : FE_LIGA[lid] ? (AU_F[lid] || {}).b || (T.length > 24 ? 1 : 2) : (G.ed && AU_F[lid] && AU_F[lid].b) || (T.length > 24 ? 1 : T.length > 12 ? 2 : T.length > 10 ? 3 : 4); let R = []; for (let k = 0; k < rep; k++) R = R.concat(k % 2 ? H.map(m => m.map(([a, b]) => [b, a])) : H);
  const kurz = s % 1 !== 0, j = FEL[lid].cal === 'j' && !(lid === 'US1' && s >= AU_US0); const oz = lid === 'OZ1'; const a = oz ? dayOf(s, 1, 22) : kurz ? dayOf(AU_US0, 2, 6) : j ? dayOf(s, 2, 21) : dayOf(s, 8, 8), e = oz ? dayOf(s, 5, 8) : kurz ? dayOf(AU_US0, 5, 22) : j ? dayOf(s, 11, 28) : dayOf(s + 1, 5, 23); let last = 0; const D = R.map((_, i) => { let d = a + Math.round((e - a) * i / Math.max(1, R.length - 1)); d += [-2, -3, 3, 2, 1, 0, -1][wday(d)]; if (d - last < 3) d = last + 3; last = d; return Math.min(d, e + 1); });
  return _fp[key] = { R, D };
}
const _fpk = l => { const L = Math.exp(-l); return r => { let k = 0, p = 1; do { k++; p *= r(); } while (p > L); return Math.min(9, k - 1); }; };
function feErg(lid, s, q, h, a) { const ov = G.fe.E && G.fe.E[lid + s + '.' + q + '.' + h]; if (ov) return ov; const r = feR(feH(G.fe.sd, lid, s, q, h, a)); const d = clamp((feStrS(h, s) - feStrS(a, s)) * 0.062, -1.5, 1.5); return [_fpk(1.46 * Math.exp(d))(r), _fpk(1.16 * Math.exp(-d))(r)]; }
// Stärke bleibt für die laufende Saison eingefroren, sonst würden sich alte Ergebnisse nachträglich ändern
function feStrS(i, s) { const f = G.fe.F && G.fe.F[i]; return f != null ? f / 10 : G.fe.S[i] != null ? G.fe.S[i] / 10 : feC(i).b; }
function feFrost(cal) { const F = G.fe; F.F = F.F || {}; const m = feVollMap(); for (const id in FEL) if (feKal(id) === cal) for (const i of F.L[id]) { if (m[i]) F.F[i] = Math.round(m[i].str * 10); else delete F.F[i]; } }
let _ft = {};
function feTab(lid, bis) {
  const s = feJahr(lid), P = fePlan(lid, s); const day = bis == null ? G.day : bis; let n = 0; while (n < P.D.length && P.D[n] < day) n++;
  const k = lid + ':' + s + ':' + n + ':' + G.fe.sd + ':' + (G.fe.ev || 0) + ':' + G.fe.L[lid].length; if (_ft[k]) return _ft[k]; if (Object.keys(_ft).length > 160) _ft = {};
  const W3 = G.ed ? edPw(lid) : 3; const T = {}; for (const i of G.fe.L[lid]) T[i] = { i, sp: 0, s: 0, u: 0, n: 0, tf: 0, tg: 0, pk: 0, f: '' };
  for (let q = 0; q < n; q++) for (const [h, a] of P.R[q]) { const [x, y] = feErg(lid, s, q, h, a); const A = T[h], B = T[a]; A.sp++; B.sp++; A.tf += x; A.tg += y; B.tf += y; B.tg += x; if (x > y) { A.s++; A.pk += W3; B.n++; A.f += 'S'; B.f += 'N'; } else if (x < y) { B.s++; B.pk += W3; A.n++; B.f += 'S'; A.f += 'N'; } else { A.u++; B.u++; A.pk++; B.pk++; A.f += 'U'; B.f += 'U'; } }
  const L = Object.values(T).sort((a, b) => b.pk - a.pk || (b.tf - b.tg) - (a.tf - a.tg) || b.tf - a.tf || (n ? 0 : feStrS(b.i, s) - feStrS(a.i, s)) || a.i - b.i); L.n = n; L.R = P.R.length; return _ft[k] = L;
}
const feRang = lid => feTab(lid, 1e9).map(t => t.i);

// ---------- Kader aus der Formel ----------
const FE_SLOT = (() => { const o = []; for (const p in NEED) for (let k = 0; k < NEED[p]; k++) o.push([p, k]); return o; })();
const FE_AK = a => a <= 17 ? -15 : a === 18 ? -12 : a === 19 ? -9 : a === 20 ? -6.5 : a === 21 ? -4.5 : a === 22 ? -2.8 : a === 23 ? -1.3 : a <= 30 ? 0 : a === 31 ? -0.8 : a === 32 ? -2 : a === 33 ? -3.4 : a === 34 ? -5 : -7;
function feName(pool, r) { const N = FERN_NM[pool] || NAMES[pool] || NAMES.EN; const f = typeof N.f === 'string' ? N.f.split(' ') : N.f, l = typeof N.l === 'string' ? N.l.split(' ') : N.l; return [f[Math.floor(r() * f.length)], l[Math.floor(r() * l.length)].replace(/_/g, ' ')]; }
const FE_LEG = ['BR', 'AR', 'AF', 'FR', 'SL', 'ES', 'PT', 'NL', 'SC'];
function feSpieler(i, k, s) {
  const [pos, rk] = FE_SLOT[k]; const h = feH(G.fe.sd, 'k', i, k); const len = 7 + h % 8; const t = s + (h >>> 5) % len; let g = Math.floor(t / len); if (G.fe.W[i + ':' + k + ':' + g]) g += 1000; const r = feR(feH(h, g)); const c = feC(i); const land = c.land; const N = FERN_N[land] || FERN_N.DE;
  const ag = g >= 1000 ? 18 + Math.floor(r() * 4) : 17 + Math.floor(r() * 5) + t % len; const st = G.fe.S[i] != null ? G.fe.S[i] / 10 : c.b; const v = feVoll(i); const S = v ? v.str : st;
  const D = FEL[c.l] || { hi: 60 }; const roh = r() < 0.035 ? 5 + r() * 9 : 0; const spitze = ag <= 22 ? roh : roh * 0.35; // wer mit 25 noch zu gut für die Liga ist, wurde längst weggekauft
  const pk = S - (rk === 0 ? -1 : rk === 1 ? 2 : 6) + feG(r) * 2.4 + spitze; const o = clamp(Math.min(pk + FE_AK(ag), Math.max(D.hi, S) + 5), 24, 88);
  const fremd = r() < clamp((N[0] - 28) / 110, 0.03, 0.5); const pool = fremd ? FE_LEG[Math.floor(r() * FE_LEG.length)] : c.np || N[3]; const [fn, ln] = feName(pool, r);
  let nat = c.nt || land; if (fremd) nat = pool === 'AF' ? ['SN', 'CI', 'GH', 'NG', 'ML', 'CM'][Math.floor(r() * 6)] : pool === 'SL' ? ['HR', 'RS', 'CZ', 'PL', 'SI', 'BA'][Math.floor(r() * 6)] : pool === 'SC' ? ['DK', 'SE', 'NO'][Math.floor(r() * 3)] : pool === 'AR' ? ['AR', 'UY', 'CO', 'CL'][Math.floor(r() * 4)] : pool; else if (land === 'WA' || land === 'NI') nat = 'EN'; else if (land === 'SC') nat = 'SCO';
  return { k, g, fn, ln, nat, pos, ag, born: s - ag, o: Math.round(o), pot: Math.round(clamp(Math.max(o, ag <= 24 ? pk : o), 25, 95)) };
}
function feKader(i, s) { s = s == null ? G.season : s; const L = FE_SLOT.map((_, k) => feSpieler(i, k, s)); for (const a of G.fe.A || []) if (a.c === i) L.push(Object.assign({ alt: true, ag: s - a.born }, a)); return L; }
function feTore(lid, n) { // Torjäger: Tore jedes Vereins fest auf den Kader verteilen
  const s = feJahr(lid), T = feTab(lid); const out = []; for (const t of T) { if (!t.tf) continue; const K = feKader(t.i); const w = K.map(p => (p.pos === 'ST' ? 10 : p.pos === 'LA' || p.pos === 'RA' ? 5.5 : p.pos === 'ZOM' ? 5 : p.pos === 'ZM' ? 2.4 : p.pos === 'TW' ? 0 : 1.1) * Math.exp((p.o - K[0].o) * 0.11)); const W = w.reduce((a, b) => a + b, 0); const r = feR(feH(G.fe.sd, 'g', t.i, s)); const g = K.map(() => 0); for (let q = 0; q < t.tf; q++) { let x = r() * W; for (let j = 0; j < w.length; j++) { x -= w[j]; if (x <= 0) { g[j]++; break; } } } K.forEach((p, j) => { if (g[j] >= 2) out.push({ p, i: t.i, g: g[j] }); }); }
  return out.sort((a, b) => b.g - a.g || b.p.o - a.p.o).slice(0, n || 20);
}

// ---------- Erwachen und Einschlafen ----------
function feDef(i, plus) { const c = feC(i); return [c.n, c.sh || feShort(c.n), c.c1, c.c2, Math.round(clamp(feStr(i) + (plus || 0), 30, 90)), / II+$/.test(c.n) ? 'II' : '']; }
function feFuellen(c) { // Kader genau aus der Formel übernehmen
  const i = c.fe; c.fks = G.season; for (const q of feKader(i)) { if (q.alt) continue; const fake = { id: null, land: c.land, tier: Math.min(4, c.tier || 2), league: null, str: c.str }; const p = newPlayer(fake, q.pos, q.o, q.ag); Object.assign(p, { fn: q.fn, ln: q.ln, nat: q.nat, pot: Math.max(q.pot, Math.round(ovr(p))), club: c.id, fk: q.k + ':' + q.g }); c.players.push(p.id); }
  for (const a of (G.fe.A || []).filter(a => a.c === i)) { const ag = G.season - a.born; if (ag > 38) continue; const p = newPlayer({ id: null, land: c.land, tier: Math.min(4, c.tier || 2), league: null, str: c.str }, a.pos, a.o, ag); const neu = p.id; Object.assign(p, { fn: a.fn, ln: a.ln, nat: a.nat, born: a.born, pot: Math.max(a.pot, Math.round(ovr(p))), club: c.id, v: a.v, ct: a.ct, caps: a.caps || 0, amb: a.amb, loy: a.loy, cha: a.cha, ctr: Math.max(G.season, a.bis - 1) }); kaHer(p, a); if (a.id && !G.players[a.id]) { delete G.players[neu]; p.id = a.id; G.players[a.id] = p; } c.players.push(p.id); } if (G.fe.A) G.fe.A = G.fe.A.filter(a => a.c !== i);
}
function feWecken(i, gast) {
  const v = feVoll(i); if (v) return v; const F = feC(i); const c = addClub(feDef(i), null, { land: F.land, nation: F.land, fe: i });
  if (gast) c.gast = G.day; _fv = null; if (G.vb && typeof staffEnsure === 'function') staffEnsure(c); if (typeof ensureTactic === 'function') ensureTactic(c); c.league = null; return c;
}
function feAMax() { const A = G.fe.A; if (A.length <= 420) return; const w = a => (a.um ? 60 : 0) + a.o + Math.min(12, (a.cs || '').length / 40) - Math.max(0, G.season - a.born - 33) * 3; let k = 0; for (let i = 1; i < A.length; i++) if (w(A[i]) < w(A[k])) k = i; A.splice(k, 1); } // die unscheinbarsten Laufbahnen enden zuerst
function feSchlafen(c) {
  if (!c || c === myClub()) return false; const i = c.fe != null ? c.fe : feIdx(c.name); if (i < 0) return false; for (const j of G.jobs) if (j.club === c.id) return false;
  const F = G.fe; if (!F.F) F.F = {}; if (F.F[i] == null) F.F[i] = F.S[i] != null ? F.S[i] : Math.round(feC(i).b * 10);
  F.S[i] = Math.round(c.str * 10); const da = new Set(c.players.map(id => G.players[id] && G.players[id].fk).filter(Boolean)); if (c.fe != null) FE_SLOT.forEach((_, k) => { const q = feSpieler(i, k, G.season); if (q.g < 1000 && !da.has(k + ':' + q.g) && feSpieler(i, k, c.fks || 0).g === q.g) G.fe.W[i + ':' + k + ':' + q.g] = 1; });
  if (c.rgn || (G.gr && G.gr[c.land])) for (const id of c.players.slice()) { const p = G.players[id]; if (p && !p.fk && !p.loan && ovr(p) >= 68) { c.players = c.players.filter(x => x !== id); imZuAlt(p, i, ri(2, 4)); } }
  for (const id of c.players.slice()) { const p = G.players[id]; if (!p || p.fk || p.loan || p.yt || !((p.ct && p.ct[0] >= 25) || p.um || (p.trh && p.trh.length > 1))) continue; c.players = c.players.filter(x => x !== id); imZuAlt(p, i, clamp(35 - age(p, G.season), 1, 12)); } // Laufbahnen gehen in der fernen Welt weiter
  G.europe = G.europe.filter(x => x !== c.id); const st = c._keep; removeClub(c, null); _fv = null; return st || true;
}
// Gäste (nur zum Verhandeln geweckt) gehen nach acht Wochen wieder schlafen, wenn niemand mehr an ihnen hängt
function feGaeste() { const eu = new Set(); for (const k in G.cups || {}) (G.cups[k].alive || []).forEach(x => eu.add(x)); for (const id of Object.keys(G.clubs)) { const c = G.clubs[id]; if (!c || c.gast == null || G.day - c.gast < 56 || eu.has(id) || G.europe.includes(id)) continue; const bes = new Set([].concat(G.watch || [], G.wish || [], (G.scouts || []).map(s => s.pid), Object.keys(G.negs || {}).map(Number))); if (c.players.some(p => bes.has(p)) || (c.lout || []).length || c.players.some(p => G.players[p] && G.players[p].loan)) continue; feSchlafen(c); } }

// ---------- Auf- und Abstieg im Zusammenspiel mit der vollen Welt ----------
const FE_QUOTE = ['W', 'SW', 'N', 'B', 'NO', 'W', 'SW', 'N', 'B', 'NO', 'W', 'SW', 'N', 'W', 'SW'];
function feAufListe(k) { // Reihenfolge der Aufsteiger für PL, LL … oder eine Regionalliga-Region
  const F = G.fe; F.nx = F.nx || { auf: {}, ab: {} }; const weg = F.nx.auf; const ok = i => { if (weg[i]) return false; const n = feC(i).n; const v = feVoll(i); if (v && v.league && !(FEL[v.league] && FEL[v.league].ol) && v.league !== FE_POOL[k]) return false; if (/ (II|III|B)$|^Jong |Fortuna$/.test(n) && FE_POOL[k]) return false; if (/ II$/.test(n)) { const par = Object.values(G.clubs).find(c => c.name === n.replace(/ II$/, '') && c.league); return !!par && par.tier <= 2 && !par.ii2; } return !/ III$/.test(n); };
  if (FE_POOL[k]) return feOlRang(FE_POOL[k]).filter(ok);
  const Ls = Object.keys(FEL).filter(id => FEL[id].ol && FEL[id].reg === k); const out = []; for (let r = 0; r < 6; r++) { const z = Ls.map(id => feOlRang(id).filter(ok)[r]).filter(x => x != null).sort((a, b) => feStr(b) - feStr(a)); out.push(...z); } return out;
}
function feOlRang(id) { const W = G.fe.wach; if (W && W.id === id && W.r) return W.r; return feRang(id); }
function feAuf(k) { // ersetzt den alten Nachrücker-Pool
  if (!G.fe || !(FE_POOL[k] || REGION_CENTER[k])) return null; const L = feAufListe(k); if (!L.length) return null; const i = L[0]; G.fe.nx.auf[i] = 1; const v = feVoll(i);
  const d = feDef(i); d[4] = FE_POOL[k] ? Math.max(d[4], Math.round((G.base[k] || 72) - 5)) : clamp(d[4], 46, 54); d.fe = i; if (v && v.league && FEL[v.league]) d.cid = v.id; else if (v) feSchlafen(v); return d;
}
// Aufsteiger in eine volle Liga setzen (der eigene Verein ist schon vollwertig)
function feEin(d, lid, extra) {
  if (d.cid && G.clubs[d.cid] && !(FEL[G.clubs[d.cid].league] || {}).ol) { const c = G.clubs[d.cid]; const O = G.leagues[c.league]; if (O) O.teams = O.teams.filter(x => x !== c.id); const alt = c.league; c.league = lid; c.tier = 1; if (c.str < d[4]) c.str = d[4]; if (c === myClub()) { news('wichtig', `AUFSTIEG! ${c.name} spielt nächste Saison in der ${LEAGUES.find(l => l.id === lid).name}! Die ganze Stadt steht Kopf.`); if (typeof chronMoment === 'function') chronMoment(`Aufstieg in die ${LEAGUES.find(l => l.id === lid).name}! 🍺`); } return c; }
  if (d.cid && G.clubs[d.cid]) { const c = G.clubs[d.cid]; const O = G.leagues[c.league]; if (O) O.teams = O.teams.filter(x => x !== c.id); c.league = lid; c.tier = LEAGUES.find(l => l.id === lid).tier; if (extra && extra.region) c.region = extra.region; if (c.str < d[4]) c.str = d[4]; if (c === myClub()) { news('wichtig', `AUFSTIEG! ${c.name} verlässt die Oberliga und spielt nächste Saison in der Regionalliga. Bierdusche inklusive.`); if (typeof chronMoment === 'function') chronMoment('Aufstieg in die Regionalliga! 🍺'); } return c; }
  const c = addClub(d, lid, extra); return c;
}
function feAb(c, pool) { // Verein verlässt die volle Welt nach unten
  const F = G.fe; F.nx = F.nx || { auf: {}, ab: {} }; let i = c.fe != null ? c.fe : feIdx(c.name); const lid = FE_POOL[pool] || feOlVon(c, pool); if (!lid) return false;
  if (i < 0) i = feNeu(c.name, c.c1, c.c2, c.land || 'DE', c.str); for (const r in F.R) if (F.R[r].includes(i)) F.R[r] = F.R[r].filter(x => x !== i);
  F.S[i] = Math.round(clamp(c.str - 1, FEL[lid].lo, FEL[lid].hi + 1) * 10); (F.nx.ab[lid] = F.nx.ab[lid] || []).push(i); return true;
}
const feOlVon = (c, reg) => { const i = feIdx(c.name); if (i >= 0 && i < FE_N0 && FEL[FEC[i].l] && FEL[FEC[i].l].ol) return FEC[i].l; return feNahe(coordOf(c), reg || c.region) || feNahe(coordOf(c)); };

// Der eigene Verein steigt in die Oberliga ab: Die ganze Staffel erwacht und wird voll gespielt
function feOberliga(my, reg) {
  const id = feOlVon(my, reg); const O = G.leagues[my.league]; if (O) O.teams = O.teams.filter(x => x !== my.id); G.leagues[id] = { id, teams: [my.id], rounds: [] }; my.league = id; my.tier = 5; G.base[id] = 46; G.fe.wach = { id, neu: 1 }; my.fe = feIdx(my.name) >= 0 ? feIdx(my.name) : feNeu(my.name, my.c1, my.c2, 'DE', my.str);
  news('wichtig', `${my.name} steigt in die ${FEL[id].n} ab. Fünfte Liga, Bratwurst, Kunstrasen – jetzt zeigt sich, wer Charakter hat.`);
}
function feOlStart(mein) { // 1. Juli: Mitspieler der eigenen Liga wecken
  const W = G.fe.wach; const my = myClub(); if (!W || !G.leagues[W.id]) return; delete W.r; const L = G.leagues[W.id]; for (const i of G.fe.L[W.id]) { const neu = !feVoll(i); const c = feWecken(i); if (L.teams.includes(c.id)) continue; delete c.gast; c.league = W.id; c.tier = FEL[W.id].tier; c.nation = null; if (FEL[W.id].ol) c.region = FEL[W.id].reg; L.teams.push(c.id); G.europe = FEL[W.id].ol ? G.europe.filter(x => x !== c.id) : G.europe; if (neu) { delete c.cap; delete c.rep; } if (G.v3) { econClub(c); if (neu) { for (const q of c.players) { const p = G.players[q]; if (p && !p.loan) p.wage = wageFor(p, c); } const R = expRev(c).tot; c.opr = oprBase(c, R); c.money = roundMoney(R * (0.06 + 0.12 * rnd())); } setBudgets(c); } }
  if (G.v3 && !FEL[W.id].ol) calcLrep();
  if (my && my.league === W.id) my.tier = FEL[W.id].tier;
}
function feOlEnde(T) { // 1. Juni: Endstand der eigenen Oberliga merken
  const W = G.fe && G.fe.wach; if (!W || !G.leagues[W.id] || !T[W.id]) return; W.r = T[W.id].map(id => { const c = G.clubs[id]; return c.fe != null ? c.fe : feIdx(c.name); });
  const my = myClub(); if (!FEL[W.id].ol) { auMeldung(W.id, W.r); return; } if (my && my.league === W.id && W.r[0] !== my.fe) news('liga', `Die Saison in der ${FEL[W.id].n} ist vorbei. ${feC(W.r[0]).n} ist Meister, wir werden ${W.r.indexOf(my.fe) + 1}.`);
}
function feOlSchlaf() { // 1. Juli: Mitspieler der alten Staffel legen sich wieder schlafen
  const W = G.fe.wach, my = myClub(); if (!W || !G.leagues[W.id]) return; const bleibt = my && my.league === W.id;
  for (const id of G.leagues[W.id].teams.slice()) { const c = G.clubs[id]; if (c && c !== my) feSchlafen(c); }
  if (bleibt) { G.leagues[W.id].teams = [my.id]; G.leagues[W.id].rounds = []; } else { delete G.leagues[W.id]; delete G.fe.wach; }
}
// Neue Karriere direkt in der Oberliga
function feStartOl(name) { if (auStart(name)) return; const i = FEN[name]; if (i == null || !FEL[FEC[i].l] || !FEL[FEC[i].l].ol) return; const id = FEC[i].l; G.fe.wach = { id }; G.leagues[id] = { id, teams: [], rounds: [] }; G.base[id] = 46; feOlStart(); G.fe.L[id] = G.fe.L[id].filter(x => x !== i); }

// ---------- Saisonwechsel der fernen Welt ----------
function feSaison(cal) {
  const F = G.fe; if (!F) return; F.nx = F.nx || { auf: {}, ab: {} }; const nx = F.nx; const s = cal === 'j' ? ymd(G.day)[0] - 1 : G.season - 1; const T = {}; const old = [G.season, G.day];
  // Endtabellen der abgelaufenen Saison
  if (cal === 'h') { G.season = s; G.day--; } else G.day = dayOf(s, 12, 30);
  const W0 = F.wach && !FEL[F.wach.id].ol && feKal(F.wach.id, old[1]) === cal ? F.wach : null; for (const id in FEL) if (feKal(id, old[1]) === cal || (cal === 'j' && feKal(id, G.day) === 'j')) T[id] = feOlRang(id).slice(); [G.season, G.day] = old; if (cal === 'h' && F.wach && FEL[F.wach.id].ol) feOlSchlaf();
  for (const id in T) { const m = T[id][0]; if (m == null) continue; const H = F.H[id] = F.H[id] || []; H.unshift([s, m]); if (H.length > 40) H.length = 40; const v = feVoll(m); if (v && v.players && !(v.league && cal === 'h') && FEL[id].tier === 1 && typeof vtAdd === 'function') { for (const pid of v.players) { const p = G.players[pid]; if (p && !p.yt) vtAdd(p, 'M', id + '/' + vtC(v), s); } for (const o of [v.coach, v.sdir]) if (o && !o.me) vtAdd(o, 'M', id + '/' + vtC(v), s); } }
  const my = myClub(); const myI = my && my.fe != null ? my.fe : -1; const nochDa = W0 && G.leagues[W0.id] && (my ? my.league === W0.id : zsAn());
  for (const id in T) { // Aufsteiger raus, Absteiger von oben rein
    F.L[id] = T[id].filter(i => !nx.auf[i]); for (const i of nx.ab[id] || []) if (!F.L[id].includes(i)) F.L[id].splice(Math.floor(F.L[id].length / 3), 0, i);
  }
  for (const id in T) { const D = FEL[id]; if (D.ol) { if (F.wach && F.wach.id === id && myI >= 0) F.L[id] = F.L[id].filter(i => i !== myI); feOlVoll(id, D.dn, feSoll(id) - (F.wach && F.wach.id === id ? 1 : 0)); continue; }
    if (D.un && D.dn) { const u = D.un; const n0 = feSoll(id); let runter = Math.max(D.dn, F.L[id].length - (n0 - D.dn)); const ab = F.L[id].splice(F.L[id].length - runter, runter); const hoch = F.L[u].filter(i => !/ (II|III|B)$|^Jong /.test(feC(i).n)).slice(0, n0 - F.L[id].length); F.L[u] = F.L[u].filter(i => !hoch.includes(i)); F.L[u].splice(Math.floor(F.L[u].length / 3), 0, ...ab); F.L[id].push(...hoch); for (const i of hoch) F.S[i] = Math.round(Math.max(feStr(i), D.lo - 1) * 10); }
    else while (F.L[id].length > feSoll(id)) F.L[id].pop();
    while (F.L[id].length < feSoll(id)) F.L[id].push(edVerein(D.land, D.lo + rnd() * 2)); }
  if (cal === 'j') edAktiv('j');
  if (W0) { if (nochDa) auEinordnen(W0, T); else { auAufloesen(W0.id); if (F.wach === W0) delete F.wach; } }
  // Entwicklung: Ansehen der Länder, Stärke der Vereine
  for (const l in F.N) { if (G.lp && G.lp0 && G.lp0[l]) { if (cal === 'h') F.N[l] = r1(clamp(F.N[l] + clamp(clamp(edAns(l) * lpF(l) + edPlus(l + 1) * 2, 2, 99) - F.N[l], -6, 6), 2, 99)); continue; } if ((FEL[l + 1] && feKal(l + 1) !== cal) || (!FEL[l + 1] && cal !== 'h')) continue; const N0 = edAns(l) + edPlus(l + 1) * 2 + (F.Np && F.Np[l] || 0) + kpSchub(l); const B = F.B && F.B[l]; F.N[l] = Math.round(clamp(F.N[l] + (N0 - F.N[l]) * (edAns(l) !== FERN_N[l][0] ? 0.2 : 0.1) + gauss(0, 0.8) + (B ? B[0] : 0), 2, 97) * 10) / 10; if (B && !(G.gr && G.gr[l]) && --B[1] <= 0) { delete F.B[l]; news('liga', `Der große Geldregen in ${FERN_N[l][2]} ist vorbei.`); }
    if (!B && N0 >= 20 && N0 < 75 && !['SC', 'AT', 'CH', 'DK', 'SE', 'NO', 'IL', 'UA'].includes(l) && !['RU'].includes(l) && rnd() < 0 && !G.gr) { F.B = F.B || {}; F.B[l] = [r1(1.5 + rnd() * 2), ri(4, 7)]; news('wichtig', `Milliarden für den Fußball: ${FERN_N[l][2]} will seine Liga in die Weltspitze führen und lockt mit riesigen Gehältern.`); } }
  for (const id in T) { const D = FEL[id]; const bo = edPlus(id); const mi = (D.hi + D.lo) / 2 + bo + ((F.N[D.land] || 0) - (FERN_N[D.land] || [F.N[D.land]])[0]) * 0.16 * (D.ol ? 0 : 1); const n = F.L[id].length; T[id].forEach((i, q) => { const v = feVoll(i); if ((v && v.league) || !F.L[id].includes(i)) return; const c = feC(i); const z = mi + (c.l === id ? c.b - (D.hi + D.lo) / 2 : 0) * 0.75 + (0.5 - q / n) * 2.2; const a = feStr(i); const x = clamp(a + (z - a) * 0.16 + gauss(0, 0.85), D.lo - 4 + Math.min(0, bo), D.hi + 5 + Math.max(0, bo)); if (v) v.str = r1(x); else F.S[i] = Math.round(x * 10); }); }
  if (cal === 'h') { F.nx = null; F.ev = (F.ev || 0) + 1; F.A = (F.A || []).filter(a => G.season - a.born < 38 && a.bis > G.season); const keep = {}; for (const k in F.W) { const [i, kk, g] = k.split(':'); const q = feSpieler(+i, +kk, G.season); if (q.g >= 1000) keep[k] = 1; } F.W = keep; feEuropa(T); }
  if (F.wach && (FEL[F.wach.id].ol ? cal === 'h' : feKal(F.wach.id) === cal)) feOlStart();
  feFrost(cal); _ft = {}; _fp = {}; _fv = null;
}
// Europapokal: Die Besten der kleineren Länder werden vollwertige Vereine, dafür legen sich andere schlafen
function feEuropa(T) {
  const will = []; for (const id in T) { const D = FEL[id]; if (D.tier !== 1 || !FERN_N[D.land] || FERN_N[D.land][1] !== 'EU' || ['RU', 'BY'].includes(D.land)) continue; const r = G.fe.N[D.land]; const n = r >= 63 ? 4 : r >= 53 ? 3 : r >= 44 ? 2 : r >= 30 ? 1 : 0; T[id].slice(0, n).forEach((i, q) => will.push([i, r - q * 6])); }
  // Meister anderer Kalender stehen in der Ehrentafel
  for (const id in FEL) if (feKal(id) === 'j' && FEL[id].tier === 1 && FERN_N[FEL[id].land][1] === 'EU' && !['BY'].includes(FEL[id].land) && G.fe.N[FEL[id].land] >= 44) { const h = G.fe.H[id]; if (h && h[0]) will.push([h[0][1], G.fe.N[FEL[id].land]]); }
  will.sort((a, b) => b[1] - a[1]); const W = new Set(will.map(x => x[0])); let neu = 0;
  for (const [i] of will) { if (neu >= 14) break; const v = feVoll(i); if (v) { if (!v.league && !G.europe.includes(v.id)) { G.europe.push(v.id); delete v.gast; } continue; } const c = feWecken(i); G.europe.push(c.id); neu++; }
  G.europe = G.europe.filter(id => G.clubs[id] && !G.clubs[id].league); const raus = G.europe.map(id => G.clubs[id]).filter(c => c && !W.has(c.fe != null ? c.fe : feIdx(c.name))).sort((a, b) => a.str - b.str); let n = G.europe.length - 74; for (const c of raus) { if (n <= 0) break; if ((c.lout || []).length || c.players.some(p => G.players[p] && G.players[p].loan)) continue; if (feSchlafen(c)) n--; }
}

// ---------- Transfers zwischen der vollen und der fernen Welt ----------
const feTv = l => 0.3e6 * Math.exp(((G.fe.N[l] || 20) - 20) * 0.12); // Fernsehgeld der Topliga pro Saison
function feMarkt() { // läuft im Transferfenster ein paarmal pro Monat
  const my = myClub(); const Ls = Object.keys(FEL).filter(id => FEL[id].tier <= 2 && !FEL[id].ol); const n = ri(1, 3);
  for (let q = 0; q < n; q++) {
    const id = pick(Ls); const Z = G.fe.L[id]; if (!Z || !Z.length) continue; const i = pick(Z); if (i == null || !feC(i) || feVoll(i)) continue; const K = feKader(i).filter(p => !p.alt && p.g < 1000 && p.ag >= 18 && p.ag <= 27).sort((a, b) => (b.o + (b.pot - b.o) * 0.5) - (a.o + (a.pot - a.o) * 0.5)); const x = K[Math.floor(rnd() * 2)]; if (!x) continue;
    const kl = Object.values(G.clubs).filter(c => c !== my && !c.ii && !c.nt && !c.amat && c.players.length < 28 && x.o >= c.str - 7 && x.o <= c.str + 3 && x.pot >= c.str - 3 && c.str > feStr(i) - 1); if (!kl.length) continue; const c = pick(kl);
    const p = feKauf(i, x, c); if (p && my && c.league === my.league) news('transfer', `${c.name} holt ${p.fn} ${p.ln} (${age(p, G.season)}, ${p.pos}) von ${feC(i).n} (${FERN_N[feC(i).land][2]}).`);
  }
  // Altstars folgen dem Geld nach Übersee
  if (rnd() < 0.5 && ymd(G.day)[1] >= 6) { const L = Object.values(G.players).filter(p => p.club && !p.loan && !p.yt && (!my || p.club !== my.id) && age(p, G.season) >= 31 && age(p, G.season) <= 36 && ovr(p) >= 74 && p.ctr <= G.season + 1 && persOf(p).geld >= 48); if (L.length) { const p = pick(L); const lid = wpick({ SA1: 5, US1: 3, QA1: 2, AE1: 1, TR1: 1 }); const F = G.fe.L[lid].filter(i => !feVoll(i)).sort((a, b) => feStr(b) - feStr(a)).slice(0, 8); if (F.length) { const i = pick(F); const c = G.clubs[p.club]; c.players = c.players.filter(x => x !== p.id); if (c.tc && c.tc.xi) c.tc.xi = c.tc.xi.map(x => x === p.id ? null : x); vtAdd(p, 'F', vtC(c) + '>f' + i); G.fe.A.push({ c: i, fn: p.fn, ln: p.ln, nat: p.nat, pos: p.pos, born: p.born, o: ovr(p), pot: ovr(p), bis: G.season + ri(2, 3), id: p.id, v: p.v, ct: p.ct, caps: p.caps || 0, amb: p.amb, loy: p.loy, cha: p.cha, ...kaMit(p) }); if (typeof schErbe === 'function') feAMax(); if (ovr(p) >= 78 || (my && c.league === my.league)) news('transfer', `${p.fn} ${p.ln} (${age(p, G.season)}) verlässt ${c.name} und lässt seine Karriere bei ${feC(i).n} ausklingen.`); delete G.players[p.id]; if (c.players.length < 18) fillSquad(c, false); } } }
}
function feKauf(i, x, c) { // Spieler aus der Formel wird echt
  const L = FERN_N[feC(i).land]; const p = newPlayer({ id: null, land: feC(i).land, tier: 2, league: null, str: x.o }, x.pos, x.o, x.ag); Object.assign(p, { fn: x.fn, ln: x.ln, nat: x.nat, pot: Math.max(x.pot, Math.round(ovr(p))), club: null });
  const fee = roundMoney(marketValue(p) * (0.75 + L[0] / 140) * (0.8 + rnd() * 0.4)); const o = orgOf(c); if (fee > (o.tb || 0)) { delete G.players[p.id]; return null; }
  G.fe.W[i + ':' + x.k + ':' + x.g] = 1; G.free.push(p.id); const w = wageDemand(p, c); const v0 = p.v; doTransfer(p, c, 0, w, contractYearsAI(p), expRole(p, c), { kind: 'Ausland' }); p.v = v0; vtAdd(p, 'W', 'f' + i + '>' + vtC(c) + ':' + Math.max(1, Math.round(fee / 1e5))); o.money -= fee; book(o, 'trfOut', fee); o.tb = Math.max(0, roundMoney(o.tb - fee));
  if (p.trh && p.trh[0]) { p.trh[0][3] = feC(i).n; p.trh[0][6] = fee; } const e = G.tlog[0]; if (e && e.pid === p.id) { e.fn = feC(i).n; e.fee = fee; } return p;
}
function feTag() {
  if (!G.fe) return; const [, m, d] = ymd(G.day); if (m === 1 && d === 1) { const an = auNeujahr(); feSaison('j'); if (zsAn()) { try { zsNachSaison(); } catch (e) { console.error(e); } } if (an) auNeuesJahr(); } auTag(); if (d % 7 === 3 && inWindow()) feMarkt(); if (d === 15) feGaeste(); try { imTag(); } catch (e) { console.error(e); } if (typeof wpTag === 'function') wpTag(); try { kpTag(); } catch (e) { console.error(e); }
}
