// Kabinenpredigt – Verhandlungen als Chat: Sportdirektor des anderen Vereins, Berater und Spieler. Freie Texteingabe, Klauseln, Persönlichkeiten mit Gedächtnis.
'use strict';

// ---------- Grundgerüst (alles gedeckelt) ----------
function vhInit() {
  if (!G.vh) G.vh = { ch: [], rel: {}, bon: [], lock: {}, nid: 1 };
  return G.vh;
}
const vhH = s => txH32(String(s));
const vhPick = (T, arr, salt) => arr[vhH(T.id + ':' + T.m.length + ':' + salt) % arr.length];
const vhRoom = c => c.wb - payrollOrg(c);
const vhR = v => roundMoney(Math.max(0, v));
const vhM = v => money(vhR(v));
const VH_AGENCY = ['Kickwerk Management', 'Elfmeter Sports Group', 'Nordkurve Consulting', 'ProSport Partners', 'Libero Agency', 'Flankengott Management', 'Sechser Sports', 'Viererkette Consulting', 'Rasenschach Agentur', 'Steilpass Sports', 'Torjäger & Partner', 'Doppelpass Management'];
const VH_AG_T = { gierig: { n: 'gierig', open: 1.25, conc: 0.3, af: 1.0, pat: 80 }, serioes: { n: 'seriös', open: 1.08, conc: 0.5, af: 0.35, pat: 110 }, zocker: { n: 'Zocker', open: 1.32, conc: 0.35, af: 0.7, pat: 90 }, loyal: { n: 'nah am Spieler', open: 1.1, conc: 0.45, af: 0.4, pat: 100 }, schlitz: { n: 'Schlitzohr', open: 1.2, conc: 0.32, af: 0.8, pat: 85 } };
const VH_SD_T = { hart: { n: 'knallhart', open: 1.25, fl: 1.0, conc: 0.22, pat: 70, bl: 0.65 }, fair: { n: 'fair', open: 1.12, fl: 0.93, conc: 0.5, pat: 110, bl: 0.3 }, zocker: { n: 'Zocker', open: 1.4, fl: 0.9, conc: 0.38, pat: 95, bl: 0.2 }, schlitz: { n: 'Schlitzohr', open: 1.3, fl: 0.96, conc: 0.3, pat: 85, bl: 0.5 }, blick: { n: 'durchschaut Bluffs', open: 1.18, fl: 0.97, conc: 0.33, pat: 85, bl: 0.92 } };
// Berater: fester Pool, nur aus Hashwerten erzeugt (kein Speicher nötig)
function vhAgent(p) {
  const i = vhH('ag' + p.id) % 40; const nm = typeof kfName === 'function' ? kfName('agent' + i) : 'Berater ' + i;
  const t = Object.keys(VH_AG_T)[vhH('agt' + i) % 5];
  return { i, k: 'a' + i, n: nm, ag: VH_AGENCY[vhH('aga' + i) % VH_AGENCY.length], t, T: VH_AG_T[t] };
}
function vhSD(cid) {
  const c = G.clubs[cid]; const sd = c && c.sdir; const n = sd && sd.fn ? `${sd.fn} ${sd.ln}` : (typeof kfName === 'function' ? kfName('sd' + cid) : 'Sportdirektor');
  const t = Object.keys(VH_SD_T)[vhH('sdt' + cid + n) % 5];
  return { k: 'c' + cid + ':' + n, n, ln: n.split(' ').slice(-1)[0], t, T: VH_SD_T[t] };
}
function vhRel(k) { const V = vhInit(); return V.rel[k] || { r: 0, h: [] }; }
function vhRelAdd(k, dr, entry) {
  const V = vhInit(); const R = V.rel[k] = V.rel[k] || { r: 0, h: [] }; R.r = clamp(R.r + dr, -100, 100);
  if (entry) { R.h.unshift(entry); if (R.h.length > 5) R.h.length = 5; }
  const ks = Object.keys(V.rel); if (ks.length > 400) { ks.sort((a, b) => Math.abs(V.rel[a].r) - Math.abs(V.rel[b].r)); for (const x of ks.slice(0, ks.length - 400)) delete V.rel[x]; }
}

// ---------- Texterkennung ----------
const VH_KW = [
  ['bb', /rückkauf/g], ['opt', /(?<!rück)kaufoption/g], ['obl', /kaufpflicht/g], ['lfee', /leihgebühr/g],
  ['rs', /weiterverkauf|beteiligung|resale/g], ['bon', /bonus|boni|prämie|nachzahlung|erfolgsabhängig|variable/g],
  ['cl', /ausstiegsklausel|klausel|ausstieg/g], ['af', /provision|honorar|beraterhonorar|beratergeld|berater|agentur|für dich|für sie selbst|für ihre arbeit|beratergebühr/g],
  ['hg', /handgeld|signing|unterschriftsprämie/g], ['wage', /gehalt|jahresgehalt|verdien|brutto|netto|salär|lohn|pro jahr|im jahr|jährlich/g],
  ['fee', /ablöse|angebot|bieten|biete|zahlen|zahle|summe|transfer|fix|sockel|festablöse|basis/g],
];
function vhParse(txt, ch) {
  const t = ' ' + String(txt || '').toLowerCase().replace(/€|euro/g, ' ').replace(/\b(mio|tsd|mill|ca)\./g, '$1').replace(/\s+/g, ' ') + ' ';
  const R = { eur: {}, pct: null, inst: null, yrs: null, end: null, role: null, flags: {}, sw: null, raw: t };
  const kws = []; for (const [k, re] of VH_KW) { re.lastIndex = 0; let m; while ((m = re.exec(t))) kws.push([k, m.index]); }
  const re = /(\d{1,3}(?:\.\d{3})+|\d+(?:[.,]\d+)?)\s*(mio\.?|millionen|million|mille|mi\b|m\b|tsd\.?|tausend|k\b)?\s*(%|prozent|jahre?n?\b|jahresraten|raten|rate\b|saisons?\b)?/g;
  let m; const amounts = [];
  while ((m = re.exec(t))) {
    const raw = m[1]; let v = /\.\d{3}/.test(raw) ? +raw.replace(/\./g, '') : +raw.replace(',', '.'); const u = m[2] || '', s = m[3] || '';
    if (!isFinite(v)) continue;
    if (/%|prozent/.test(s)) { R.pct = v; continue; }
    if (/rate/.test(s)) { R.inst = clamp(Math.round(v), 1, 5); continue; }
    if (/jahr|saison/.test(s) && !u && v <= 8) { R.yrs = Math.round(v); continue; }
    if (!u && v >= 2025 && v <= 2200 && /bis\s*(30\.06\.|ende|sommer)?\s*$/.test(t.slice(Math.max(0, m.index - 22), m.index))) { R.end = Math.round(v); continue; }
    if (/^(mio|million|mille|mi|m)/.test(u)) v *= 1e6; else if (/^(tsd|tausend|k)/.test(u)) v *= 1e3; else if (v < 1000) v *= 1e6;
    if (/im monat|monatlich|pro monat|monat/.test(t.slice(m.index, m.index + 30))) v *= 12;
    amounts.push([v, m.index]);
  }
  const seps = []; { const sr = /,\s|;|\sund\s|\splus\s|\sdazu\s|\.\s/g; let q; while ((q = sr.exec(t))) seps.push(q.index); }
  const cl = pos => seps.filter(x => x < pos).length;
  const ek = kws.filter(k => k[0] !== 'rs');
  for (const [v, pos] of amounts) {
    const same = ek.filter(k => cl(k[1]) === cl(pos)).map(k => [k[0], Math.abs(k[1] - pos) + (k[1] > pos ? 3 : 0)]).sort((a, b) => a[1] - b[1]);
    const pre = ek.filter(k => k[1] < pos && pos - k[1] < 40).sort((a, b) => b[1] - a[1])[0];
    let k = same.length ? same[0][0] : pre ? pre[0] : (ch === 'sd' ? 'fee' : 'wage');
    if (R.eur[k] != null && k === 'fee') k = 'bon';
    if (R.eur[k] == null) R.eur[k] = v;
  }
  if (R.pct != null && !/weiterverkauf|beteiligung|resale/.test(t) && ch === 'sd') R.flags.rsGuess = true;
  if (/raten|ratenzahlung|abstottern|in teilen/.test(t) && R.inst == null) R.inst = 3;
  if (/sofort|auf einen schlag|einmalzahlung|ohne raten/.test(t)) R.inst = 1;
  if (/letzte[sn]? (angebot|wort)|final|mehr geht nicht|schmerzgrenze|mein letztes/.test(t)) R.flags.fin = 1;
  if (/andere[nr]? (spieler|kandidaten?|option|optionen|vereine?)|alternativ|konkurrenz|plan b|weitere optionen|mehrere vereine|gibt auch andere/.test(t)) R.flags.alt = 1;
  if (/frist|bis morgen|bis heute|24 stunden|48 stunden|bis (montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)/.test(t)) R.flags.dl = 1;
  if (/einverstanden|\bdeal\b|abgemacht|akzeptier|nehmen (wir|ich) an|\bpasst\b|machen wir|\bok\b|okay|so machen wir|schlag ein|einig/.test(t) && !amounts.length) R.flags.ok = 1;
  if (/abbrechen|kein interesse|er bleibt|nicht verkäuflich|vergiss es|vergessen sie|lassen wir das|tschüss|ich bin raus|sind raus/.test(t)) R.flags.quit = 1;
  if (/hallo|moin|servus|guten (tag|morgen|abend)|grüß|hi\b|hey\b/.test(t)) R.flags.hi = 1;
  if (/leih/.test(t)) R.flags.loan = 1;
  if (/perspektive|plan mit|projekt|entwicklung|zukunft|vision/.test(t)) R.flags.vis = 1;
  if (/fans|stadion|stadt|atmosphäre/.test(t)) R.flags.fan = 1;
  if (/schlüsselspieler|führungsspieler|unumstritten|gesetzt|herzstück/.test(t)) R.role = 0;
  else if (/stammspieler|stammplatz|startelf|erste elf/.test(t)) R.role = 1;
  else if (/rotation/.test(t)) R.role = 2;
  else if (/ergänzung|backup|joker|herausforder/.test(t)) R.role = 3;
  else if (/perspektivspieler|talent|langsam heranführen/.test(t)) R.role = 4;
  // Tausch: Nachname eines eigenen Spielers nach "plus/tausch/+"
  const my = myClub(); if (my && /tausch|\bplus\b|\+|dazu|obendrauf/.test(t)) for (const id of my.players) { const p = G.players[id]; if (p && p.ln && p.ln.length >= 3 && t.includes(' ' + p.ln.toLowerCase())) { R.sw = p.id; break; } }
  return R;
}

// ---------- Bewertung ----------
const VH_INST = [1, 1, 0.96, 0.93, 0.9, 0.87];
// Wert eines Pakets aus Sicht des abgebenden Vereins
function vhValSell(T, o) {
  const p = G.players[T.pid]; const mv = marketValue(p); const s = G.clubs[T.cid] || G.clubs[p.club];
  let v = o.fee * (VH_INST[o.inst || 1] || 0.87) * ((o.inst || 1) > 1 && s && orgOf(s).money < 0 ? 0.92 : 1);
  v += (o.bon || 0) * 0.45 + (o.rs || 0) / 100 * Math.max(mv, o.fee) * 0.35;
  if (o.bb) v += Math.max(0, mv * 1.6 - o.bb) * 0.12;
  if (o.sw && G.players[o.sw]) { const q = G.players[o.sw]; const need = s ? starterOvr(s.players.map(id => G.players[id]).filter(Boolean), q.pos) : 0; v += marketValue(q) * (ovr(q) >= need ? 0.75 : 0.4); }
  return v;
}
// Kosten eines Pakets aus Sicht des Käufers (für Verkäufe)
function vhCostBuy(T, o) {
  const p = G.players[T.pid]; const mv = marketValue(p);
  return o.fee * (VH_INST[o.inst || 1] || 0.87) + (o.bon || 0) * 0.5 + (o.rs || 0) / 100 * Math.max(mv, o.fee) * 0.3 + (o.bb ? o.fee * 0.08 : 0);
}
const vhNoise = (T, s, w) => ((vhH(T.id + s) % 1000) / 1000 - 0.5) * w;
function vhPkgTxt(o, sell) {
  const a = [`Ablöse ${vhM(o.fee)}`]; if ((o.inst || 1) > 1) a.push(`in ${o.inst} Jahresraten`); if (o.bon) a.push(`plus ${vhM(o.bon)} Boni`);
  if (o.rs) a.push(`${o.rs} % Weiterverkaufsbeteiligung`); if (o.bb) a.push(`Rückkaufoption über ${vhM(o.bb)}`); if (o.sw && G.players[o.sw]) a.push(`plus ${G.players[o.sw].fn} ${G.players[o.sw].ln}`);
  return a.join(', ');
}
function vhCtrTxt(c) { const a = [`${vhM(c.wage)} pro Jahr`, `Vertrag bis ${c.end}`, ROLE_NAMES[c.role]]; if (c.hg) a.push(`Handgeld ${vhM(c.hg)}`); if (c.af) a.push(`Beraterhonorar ${vhM(c.af)}`); if (c.cl) a.push(`Ausstiegsklausel ${vhM(c.cl)}`); if (c.bon) a.push(`Prämien bis ${vhM(c.bon)}`); return a.join(' · '); }

// ---------- Nachrichten ----------
function vhSay(T, who, txt) { T.m.push([who, txt, G.day]); if (T.m.length > 60) T.m.splice(0, T.m.length - 60); if (who !== 'me') { T.un = T.un || {}; T.un[who] = (T.un[who] || 0) + 1; } T.last = G.day; }
const VH = {
  sdHi: { hart: ['{N} hier. Um es kurz zu machen: {P} steht nicht im Schaufenster. Wenn Sie etwas wollen, machen Sie ein ernsthaftes Angebot.', 'Guten Tag. Ich höre zu, aber ich habe wenig Zeit. Was schwebt Ihnen bei {P} vor?'], fair: ['Hallo, {N} am Apparat. Schön, dass Sie sich melden. {P} ist ein wichtiger Spieler für uns, aber wir sind gesprächsbereit.', 'Grüß Sie! Ja, wir haben gehört, dass Sie an {P} dran sind. Erzählen Sie mal.'], zocker: ['Na, wen haben wir denn da? {P} also. Da haben Sie sich den Richtigen ausgesucht – das wird nicht billig.', 'Ah, {P}! Sie wissen schon, dass da noch zwei, drei andere Vereine anklopfen?'], schlitz: ['{N} hier. {P}, sagen Sie? Hm. Eigentlich wollten wir ihn halten. Aber man kann über alles reden.', 'Schön, von Ihnen zu hören. Über {P} können wir sprechen – kreative Lösungen sind mir immer willkommen.'], blick: ['Guten Tag. Ich schaue mir Ihr Angebot gerne an. Aber bitte ohne Spielchen, dafür bin ich zu lange im Geschäft.', '{N}. Sie wollen {P}? Dann nennen Sie mir eine Zahl, die zu seinem Wert passt.'] },
  sdMemGood: ['Wir haben ja schon einmal gute Geschäfte gemacht ({X}). Das spricht für Sie.', 'Mit Ihnen hat es beim letzten Mal ({X}) ja gut geklappt.'],
  sdMemBad: ['Ich habe nicht vergessen, wie die Gespräche über {X} gelaufen sind. Diesmal bitte seriöser.', 'Nach der Sache mit {X} bin ich, ehrlich gesagt, vorsichtig.'],
  sdUnsell: ['Ich sage es Ihnen gleich: {P} ist für uns praktisch unverkäuflich. Unter {D} müssen wir gar nicht anfangen.', 'Wir planen fest mit {P}. Wenn überhaupt, reden wir über eine Summe jenseits von {D}.'],
  sdClause: ['Sie wissen ja, er hat eine Ausstiegsklausel über {D}. Wenn Sie die ziehen, können wir nichts machen. Darunter läuft nichts.'],
  sdInsult: ['Ist das ein Scherz? Mit so einem Angebot brauchen Sie sich nicht wieder zu melden.', 'Ich lese das zweimal und glaube es trotzdem nicht. Nein. Einfach nein.', 'Damit beleidigen Sie den Spieler und unseren Verein.'],
  sdLow: ['Da liegen wir weit auseinander. Wir reden hier über einen Spieler mit Vertrag. Unsere Vorstellung: {D}.', 'Das ist deutlich zu wenig. Wenn Sie ernsthaft interessiert sind, sind wir bei {D}.', 'Nein, so nicht. Für {D} können wir weiterreden.'],
  sdNear: ['Wir nähern uns an. Bei {D} würde ich einschlagen.', 'Das ist schon eine Hausnummer. Legen Sie noch etwas drauf, sagen wir {D}, dann haben wir einen Deal.', 'Fast. {D}, und ich gehe damit zum Vorstand.'],
  sdAlt: ['Oder anders: {A}. Dann kommen wir zusammen.', 'Alternativ könnten wir es so machen: {A}.'],
  sdBluffNo: ['Netter Versuch. Ich weiß ziemlich genau, wen Sie sonst noch auf dem Zettel haben – nämlich niemanden.', 'Andere Kandidaten? Dann rufen Sie die doch an. Ich bleibe bei meiner Zahl.'],
  sdBluffYes: ['Hm. Das wäre schade. Gut, ich komme Ihnen entgegen.', 'Andere Optionen, so so. Na schön, dann bewegen wir uns auch.'],
  sdDl: ['Eine Frist? Gut, dann bekommen Sie jetzt eine klare Antwort.', 'Sie setzen mir die Pistole auf die Brust. In Ordnung.'],
  sdFinNo: ['Dann haben wir eben keinen Deal. Schade um die Zeit.', 'Wenn das Ihr letztes Wort ist, ist das auch unser letztes. Auf Wiederhören.'],
  sdFinLast: ['Gut, dann auch von mir das letzte Wort: {D}. Mehr Bewegung gibt es nicht.'],
  sdYes: ['Abgemacht! {A}. Jetzt müssen Sie sich nur noch mit dem Spieler einigen.', 'Handschlag. {A}. Wir geben den Spieler frei, alles Weitere mit seinem Berater.', 'Okay, wir sind uns einig: {A}. Viel Glück bei den Gesprächen mit dem Spieler.'],
  sdPat: ['Langsam verliere ich die Geduld.', 'Wir drehen uns im Kreis.', 'Ich habe nicht ewig Zeit für dieses Thema.'],
  sdQuit: ['Dann beenden wir das an dieser Stelle. Melden Sie sich in ein paar Wochen, wenn überhaupt.', 'Gut, das war es dann. Die Tür ist erstmal zu.'],
  sdChat: ['Schön und gut – aber lassen Sie uns über Zahlen reden.', 'Ich brauche eine konkrete Summe von Ihnen.', 'Was bieten Sie?'],
  sdBudget: ['Hören Sie, das Geld müssen Sie auch haben. Kommen Sie wieder, wenn Ihr Budget passt.'],
  sdSwapNo: ['{S} brauchen wir nicht. Bitte reines Geld.', 'Mit {S} können wir wenig anfangen.'],
  // Verkauf: Käufer-Sportdirektor
  buHi: ['{N} von {C}. Wir möchten {P} verpflichten und bieten {D}. Wir finden, das ist ein faires Angebot.', 'Guten Tag, {N} hier. Unser Angebot für {P} liegt bei {D}. Wir würden uns freuen, wenn wir schnell zusammenkommen.'],
  buUp: ['Wir können noch etwas drauflegen: {D}. Das ist aber schon ein Kraftakt.', 'Okay, wir erhöhen auf {D}.', 'Das ist viel. Wir gehen auf {D} – {X}'],
  buNo: ['Bei dieser Forderung steigen wir aus. Viel Erfolg noch.', 'Das ist uns zu teuer. Wir ziehen unser Angebot zurück.'],
  buYes: ['Abgemacht, {A}. Freut uns sehr!', 'Deal! {A}. Die Unterlagen gehen heute noch raus.'],
  buMax: ['Mehr als {D} geht wirklich nicht.', '{D} ist unser Maximum.'],
  // Berater
  agHi: { gierig: ['{N}, {A}. Mein Klient ist ein Topspieler und weiß das auch. Wir reden über ein Paket, das zu ihm passt.', 'Hallo, {N} hier. Ich vertrete {P}. Machen wir es kurz: Er ist nicht billig.'], serioes: ['Guten Tag, {N} von {A}. Wir hören uns Ihr Angebot in Ruhe an. Uns geht es um die richtige sportliche Perspektive.', '{N} hier, ich betreue {P}. Schön, dass es ernst wird. Was ist Ihre Idee?'], zocker: ['{N}, {A}. Ich sag es offen: Das Telefon klingelt gerade ständig. Wenn Sie {P} wollen, müssen Sie liefern.', 'Ah, endlich! {N} hier. Sie wissen, dass mehrere Klubs Schlange stehen?'], loyal: ['{N}, ich berate {P} schon seit seiner Jugend. Für ihn zählt vor allem, dass er spielt.', 'Hallo, {N} hier. {P} will Fußball spielen und sich weiterentwickeln. Das ist mein Auftrag.'], schlitz: ['{N} von {A}. Wir sind grundsätzlich offen. Was springt denn für alle Beteiligten dabei heraus?', 'Hallo! {N}. Interessante Sache. Lassen Sie uns kreativ werden.'] },
  agAsk: ['Wir stellen uns {W} pro Jahr vor, Vertrag bis {E}, dazu ein Handgeld von {H}. Und ich arbeite natürlich auch nicht umsonst: {F} für die Agentur.', 'Unser Paket: {W} Jahresgehalt bis {E}, {H} Handgeld und {F} Beraterhonorar.'],
  agLow: ['Das reicht nicht. Unter {W} pro Jahr brauchen wir nicht weiterzureden.', 'Mein Klient ist mehr wert. {W} pro Jahr, darunter läuft nichts.', 'Netter Versuch. Bei {W} kommen wir zusammen.'],
  agNear: ['Wir sind nah dran. {W} pro Jahr und wir unterschreiben.', 'Fast geschafft. Legen Sie auf {W} pro Jahr, dann haben wir es.'],
  agFee: ['Und was ist mit meinem Honorar? Ohne {F} wird das nichts.', 'Das Gehalt passt – aber ich will auch leben. {F} für die Agentur, dann sind wir durch.'],
  agRole: ['Er will spielen. Als {R} würden wir das nicht machen.', 'Die sportliche Rolle passt uns nicht. Er sieht sich als {R}.'],
  agYes: ['Wir haben einen Deal! {X}', 'Abgemacht. {X} Herzlichen Glückwunsch zu einem tollen Spieler.', 'Perfekt, so machen wir es. {X}'],
  agNo: ['Mein Klient will nicht zu Ihnen. Da kann ich auch nichts machen.', 'Sorry, er hat sich gegen einen Wechsel zu Ihnen entschieden.'],
  agPat: ['Ich habe noch andere Termine.', 'Wir kommen so nicht weiter.'],
  agQuit: ['Dann war es das. Alles Gute.', 'Schade. Wir suchen uns etwas anderes.'],
  agBluffNo: ['Andere Spieler? Dann holen Sie die doch.', 'Das beeindruckt mich nicht.'],
  agChat: ['Nennen Sie mir einfach ein Gehalt.', 'Wie sieht Ihr Angebot konkret aus?'],
  agSellHi: ['{N}, ich berate {P}. Mein Klient hat vom Angebot aus {C} gehört und findet das sehr spannend.', 'Hallo, {N} hier. {P} würde den Schritt nach {C} gerne gehen. Ich hoffe, wir finden eine Lösung.'],
  agSellStay: ['{N} hier. Ganz ehrlich: {P} fühlt sich bei Ihnen wohl. Er muss nicht weg.'],
  // Spieler
  plHi: ['Hallo Trainer! Schön, dass Sie sich persönlich melden.', 'Hi! Mein Berater hat mir schon erzählt, dass Sie Interesse haben.', 'Hallo! Ich bin gespannt, was Sie mit mir vorhaben.'],
  plRoleOk: ['Das klingt gut! Als {R} wäre ich sofort dabei.', 'Genau das will ich hören. Ich will Verantwortung übernehmen.', 'Danke für das Vertrauen. Das motiviert mich richtig.'],
  plRoleLow: ['Ehrlich gesagt sehe ich mich mehr als {R}. Ich will spielen.', 'Nur {X}? Da bin ich nicht sicher, ob das passt.'],
  plVis: ['Das klingt nach einem spannenden Projekt. Ich habe mir Ihre Spiele angeschaut.', 'So eine klare Idee gefällt mir.', 'Mit dem Plan kann ich etwas anfangen.'],
  plFan: ['Die Stimmung bei Ihnen ist legendär, das weiß jeder.', 'Ich habe schon viel von den Fans gehört. Darauf hätte ich Lust.'],
  plCash: ['Über Geld reden Sie bitte mit meinem Berater.', 'Die Zahlen macht mein Berater, ich will nur Fußball spielen.'],
  plChat: ['Was ist Ihr Plan mit mir?', 'Wie sehen Sie meine Rolle?', 'Erzählen Sie mir mehr.'],
  plWant: ['Trainer, ich will ehrlich sein: Ich würde diesen Wechsel gerne machen.', 'Ich weiß, das klingt hart, aber ich will diesen nächsten Schritt gehen.'],
};
const vhF = (t, o) => t.replace(/\{([A-Z])\}/g, (m, k) => o[k] != null ? o[k] : m);

// ---------- Eröffnen ----------
function vhFind(pid, k) { const V = vhInit(); return V.ch.find(T => T.pid === pid && T.k === k && !['done', 'fail'].includes(T.ph)); }
function vhNew(p, k, cid, extra) {
  const V = vhInit(); const my = myClub();
  const T = Object.assign({ id: V.nid++, pid: p.id, k, cid: cid || null, d: G.day, ph: k === 'buy' || k === 'sell' ? 'club' : 'pers', m: [], un: {}, pat: 100, apat: 100, o: { fee: 0, inst: 1 }, c: null }, extra || {});
  V.ch.unshift(T); while (V.ch.length > 10) { const i = V.ch.map(x => ['done', 'fail'].includes(x.ph)).lastIndexOf(true); V.ch.splice(i >= 0 ? i : V.ch.length - 1, 1); }
  return T;
}
function vhKind(p) { if (isMineOrg(p) && p.yt) return 'youth'; if (isMineOrg(p)) return 'renew'; if (!p.club) return 'free'; if (p.ctr === G.season && inSecondHalf() && !inWindow()) return 'pre'; return 'buy'; }
function vhOpenBuy(pid) {
  const p = G.players[pid]; const my = myClub(); if (!p || !my) return null;
  const V = vhInit(); if ((V.lock[pid] || 0) > G.day) { toast('Die Gespräche ruhen noch ein paar Wochen'); return null; }
  const kind = vhKind(p); if (kind === 'youth') return null;
  let T = vhFind(pid, kind === 'buy' ? 'buy' : kind); if (T) return T;
  if (kind === 'buy' && !inWindow()) { toast('Transferfenster geschlossen'); return null; }
  T = vhNew(p, kind, kind === 'buy' ? p.club : null);
  const ag = vhAgent(p);
  if (kind === 'buy') {
    const sd = vhSD(p.club); const a = askingFee(p, my); const rel = vhRel(sd.k);
    const base = a.fee * (sd.T.fl + vhNoise(T, 'fl', 0.08)) * (1 - rel.r / 1000) * (a.unsell ? 1.15 : 1);
    T.fl = vhR(a.clause ? a.fee : base); T.dem = vhR(a.clause ? a.fee : Math.max(T.fl, a.fee * (sd.T.open + vhNoise(T, 'op', 0.1)))); T.pat = sd.T.pat; T.cp = { fee: T.dem, inst: 1 };
    const P = `${p.fn} ${p.ln}`;
    let hi = vhF(vhPick(T, VH.sdHi[sd.t], 'hi'), { N: sd.n, P });
    if (rel.h.length) { const h = rel.h[0]; hi += ' ' + vhF(vhPick(T, rel.r >= 0 && h[3] ? VH.sdMemGood : VH.sdMemBad, 'mem'), { X: `${h[1]}, ${h[0]}` }); }
    if (a.clause) hi += ' ' + vhF(VH.sdClause[0], { D: vhM(T.dem) });
    else if (a.unsell) hi += ' ' + vhF(vhPick(T, VH.sdUnsell, 'un'), { P: p.ln, D: vhM(T.dem) });
    vhSay(T, 'sd', hi);
  } else vhStartPers(T);
  if (kind !== 'renew' && interest(p, my) + 5 < 0) { vhSay(T, 'ag', vhPick(T, VH.agNo, 'no')); T.ph = 'fail'; }
  return T;
}
function vhStartPers(T) {
  const p = G.players[T.pid]; const my = myClub(); const ag = vhAgent(p); const kind = T.k;
  const yBase = kind === 'pre' ? G.season + 1 : G.season;
  const d = wageDemand(p, my); const er = expRole(p, my);
  const minEnd = kind === 'renew' ? Math.max(G.season + 1, p.ctr + 1) : yBase + 1; const maxEnd = age(p, G.season) < 18 ? yBase + 3 : yBase + 5;
  T.yb = yBase; T.mn = minEnd; T.mx = maxEnd;
  const end = clamp(yBase + prefYears(p), minEnd, maxEnd);
  T.cw = vhR(d * (ag.T.open + vhNoise(T, 'ao', 0.08))); T.afd = vhR(d * ag.T.af * (0.9 + vhNoise(T, 'af', 0.3))); T.hgd = vhR(d * (ag.t === 'gierig' || ag.t === 'zocker' ? 0.5 : 0.25));
  T.apat = ag.T.pat; T.ph = 'pers'; T.er = er;
  T.c = { wage: vhR(d * 0.9), end, role: er, hg: 0, af: 0, cl: 0, bon: 0 };
  const rel = vhRel(ag.k);
  let hi = vhF(vhPick(T, VH.agHi[ag.t], 'ahi'), { N: ag.n, A: ag.ag, P: `${p.fn} ${p.ln}` });
  if (rel.h.length) hi += rel.r >= 0 ? ` Wir hatten ja schon mit ${rel.h[0][1]} miteinander zu tun – das lief gut.` : ` Nach der Geschichte mit ${rel.h[0][1]} hoffe ich, dass es diesmal reibungsloser läuft.`;
  vhSay(T, 'ag', hi);
  vhSay(T, 'ag', vhF(vhPick(T, VH.agAsk, 'ask'), { W: vhM(T.cw), E: end, H: vhM(T.hgd), F: vhM(T.afd) }));
  if (kind !== 'renew') vhSay(T, 'pl', vhPick(T, VH.plHi, 'phi'));
}
// Verkauf: Angebot eines anderen Vereins wird zum Chat
function vhOpenSell(o) {
  const p = G.players[o.pid]; const b = G.clubs[o.from]; if (!p || !b) return null;
  let T = vhInit().ch.find(x => x.k === 'sell' && x.oid === o.id && !['done', 'fail'].includes(x.ph)); if (T) return T;
  T = vhNew(p, 'sell', b.id, { oid: o.id }); const sd = vhSD(b.id);
  const ceil = vhR(o.max * (1 + (sd.t === 'zocker' ? 0.05 : sd.t === 'hart' ? -0.03 : 0) + vhNoise(T, 'ce', 0.06)));
  T.ceil = Math.max(o.fee, Math.min(ceil, orgOf(b).tb || ceil)); T.dem = o.fee; T.pat = sd.T.pat; T.cp = { fee: o.fee, inst: 1 };
  vhSay(T, 'sd', vhF(vhPick(T, VH.buHi, 'bhi'), { N: sd.n, C: b.name, P: `${p.fn} ${p.ln}`, D: vhM(o.fee) }));
  const ag = vhAgent(p); const want = p.wr || interest(p, b) >= 6;
  vhSay(T, 'ag', vhF(want ? vhPick(T, VH.agSellHi, 'sh') : VH.agSellStay[0], { N: ag.n, P: p.ln, C: cityOf(b.id) }));
  if (p.wr) vhSay(T, 'pl', vhPick(T, VH.plWant, 'pw'));
  return T;
}

// ---------- Antworten ----------
function vhMsg(T, ch, txt) {
  txt = String(txt || '').trim(); if (!txt || ['done', 'fail'].includes(T.ph)) return;
  vhSay(T, 'me', `[${ch}] ${txt}`); T.un = T.un || {}; T.un[ch] = 0;
  const P = vhParse(txt, ch);
  try {
    if (ch === 'sd') (T.k === 'sell' ? vhSdSell : vhSdBuy)(T, P);
    else if (ch === 'ag') vhAg(T, P);
    else vhPl(T, P);
  } catch (e) { console.error(e); }
  save();
}
function vhSdBuy(T, P) {
  const p = G.players[T.pid]; const my = myClub(); const sd = vhSD(T.cid); const pn = p.ln;
  if (T.ph !== 'club') { vhSay(T, 'sd', 'Wir sind uns doch einig. Jetzt liegt der Ball beim Berater des Spielers.'); return; }
  if (P.flags.quit) { vhSay(T, 'sd', vhPick(T, VH.sdQuit, 'q')); vhFail(T, sd.k, -3); return; }
  const o = Object.assign({}, T.o);
  let any = false; const E = P.eur;
  if (E.fee != null) { o.fee = vhR(E.fee); any = true; }
  if (E.bon != null) { o.bon = vhR(E.bon); any = true; }
  if (E.bb != null) { o.bb = vhR(E.bb); any = true; }
  if (P.pct != null) { o.rs = clamp(Math.round(P.pct), 0, 50); any = true; }
  if (P.inst != null) { o.inst = P.inst; any = true; }
  if (P.sw) { o.sw = P.sw; any = true; }
  if (P.flags.ok && T.cp) { for (const k in o) delete o[k]; Object.assign(o, { inst: 1 }, T.cp); any = true; }
  if (!any && (P.flags.alt || P.flags.dl || P.flags.fin) && o.fee) any = true;
  if (!any) { vhSay(T, 'sd', P.flags.hi ? vhF(vhPick(T, VH.sdHi[sd.t], 'hi2'), { N: sd.n, P: pn }) : vhPick(T, VH.sdChat, 'ch')); return; }
  if (!o.fee) { vhSay(T, 'sd', vhPick(T, VH.sdChat, 'ch')); return; }
  if (o.fee / (o.inst || 1) > my.tb) { vhSay(T, 'sd', vhPick(T, VH.sdBudget, 'b')); return; }
  T.o = o; T.n = (T.n || 0) + 1;
  if (T.n === 2 && typeof twLeak === 'function' && vhH('lk' + T.id) % 2 === 0) twLeak(p, my, 1);
  if (o.sw) { const q = G.players[o.sw]; const s = G.clubs[T.cid]; const need = starterOvr(s.players.map(id => G.players[id]).filter(Boolean), q.pos); if (ovr(q) < need - 6 || interest(q, s) < -4) { vhSay(T, 'sd', vhF(vhPick(T, VH.sdSwapNo, 'sw'), { S: q.ln })); delete T.o.sw; return; } }
  const v = vhValSell(T, o); const F = T.fl; const r = v / F;
  const okTxt = () => vhF(vhPick(T, VH.sdYes, 'y'), { A: vhPkgTxt(o) });
  if (r >= 1 || (P.flags.ok && T.cp)) { vhSay(T, 'sd', okTxt()); vhClubOk(T); return; }
  // Taktik-Signale
  let conc = sd.T.conc;
  if (P.flags.alt) {
    const real = vhInit().ch.some(x => x !== T && x.k === 'buy' && x.ph !== 'fail' && G.players[x.pid] && G.players[x.pid].pos === p.pos) || (G.watch || []).some(id => id !== p.id && G.players[id] && G.players[id].pos === p.pos && G.players[id].club !== my.id);
    const caught = !real && (vhH(T.id + 'bl' + T.n) % 100) / 100 < sd.T.bl;
    if (caught) { vhSay(T, 'sd', vhPick(T, VH.sdBluffNo, 'bn')); T.pat -= 20; vhRelAdd(sd.k, -4); conc = 0.05; }
    else { vhSay(T, 'sd', vhPick(T, VH.sdBluffYes, 'by')); conc += 0.18; }
  }
  if (P.flags.dl) { vhSay(T, 'sd', vhPick(T, VH.sdDl, 'dl')); if (r >= (sd.t === 'hart' ? 0.99 : 0.95)) { vhSay(T, 'sd', okTxt()); vhClubOk(T); return; } T.pat -= 25; }
  if (P.flags.fin || T.fin) {
    if (r >= 0.97 || (sd.t === 'zocker' && r >= 0.94)) { vhSay(T, 'sd', okTxt()); vhClubOk(T); return; }
    if (T.fin || sd.t === 'hart' || sd.t === 'blick' || r < 0.8) { vhSay(T, 'sd', vhPick(T, VH.sdFinNo, 'fn')); vhFail(T, sd.k, -5); return; }
    T.fin = 1; T.dem = F; T.cp = { fee: vhR(F / (VH_INST[o.inst || 1] || 1)), inst: o.inst || 1 }; vhSay(T, 'sd', vhF(vhPick(T, VH.sdFinLast, 'fl'), { D: vhPkgTxt(T.cp) })); return;
  }
  T.pat -= r < 0.6 ? 30 : r < 0.8 ? 15 : r < 0.92 ? 8 : 5;
  if (T.pat <= 0) { vhSay(T, 'sd', vhPick(T, VH.sdQuit, 'q2')); vhFail(T, sd.k, -6); return; }
  T.dem = vhR(Math.max(F, T.dem - (T.dem - F) * clamp(conc, 0.05, 0.85)));
  const dem = vhR(T.dem / (VH_INST[o.inst || 1] || 1) - (o.bon || 0) * 0.45 - (o.rs || 0) / 100 * marketValue(p) * 0.35);
  T.cp = Object.assign({}, o, { fee: Math.max(dem, vhR(F * 0.6)) });
  const pool = r < 0.6 ? VH.sdInsult : r < 0.88 ? VH.sdLow : VH.sdNear;
  let say = vhF(vhPick(T, pool, 'c'), { D: vhPkgTxt(T.cp) });
  if (sd.t === 'schlitz' && !o.rs && r >= 0.75 && !T.altOff) { T.altOff = 1; const alt = Object.assign({}, o, { fee: vhR(o.fee + (F - v) * 0.4), rs: 15 }); if (vhValSell(T, alt) < F) alt.fee = vhR(alt.fee + F - vhValSell(T, alt)); say += ' ' + vhF(vhPick(T, VH.sdAlt, 'alt'), { A: vhPkgTxt(alt) }); T.cp = alt; }
  if (T.pat < 35) say += ' ' + vhPick(T, VH.sdPat, 'pt');
  vhSay(T, 'sd', say);
}
function vhClubOk(T) {
  const p = G.players[T.pid]; if (typeof twLeak === 'function') twLeak(p, myClub(), 3); T.cp = null; T.fin = 0; vhStartPers(T); T.k = 'buy'; T.ph = 'pers';
  news('transfer', `Einigung mit ${G.clubs[T.cid].name} über ${p.fn} ${p.ln}: ${vhPkgTxt(T.o)}. Jetzt geht es um den Vertrag.`);
}
function vhFail(T, k, dr) {
  const p = G.players[T.pid]; T.ph = 'fail'; vhInit().lock[T.pid] = G.day + 30; vhRelAdd(k, dr, [G.season, p ? p.ln : '?', T.o.fee || 0, 0]);
  const L = vhInit().lock; for (const id in L) if (L[id] < G.day) delete L[id];
  if (p) news('transfer', `Die Verhandlungen über ${p.fn} ${p.ln} sind gescheitert.`);
  if (T.k === 'sell') { G.offers = (G.offers || []).filter(o => o.id !== T.oid); }
  if (p && typeof twKill === 'function') twKill(p, T.k === 'sell' ? G.clubs[T.cid] : myClub());
}
// Verkauf: Gegenforderung an den Käufer
function vhSdSell(T, P) {
  const p = G.players[T.pid]; const my = myClub(); const b = G.clubs[T.cid]; const sd = vhSD(T.cid); const off = (G.offers || []).find(o => o.id === T.oid);
  if (!off) { vhSay(T, 'sd', 'Unser Angebot ist leider nicht mehr gültig.'); T.ph = 'fail'; return; }
  if (P.flags.quit) { vhSay(T, 'sd', 'Schade. Dann suchen wir weiter.'); T.ph = 'fail'; G.offers = G.offers.filter(o => o !== off); vhRelAdd(sd.k, -2); return; }
  const o = Object.assign({ fee: T.dem, inst: 1 }, T.o.fee ? T.o : {}); const E = P.eur; let any = false;
  if (E.fee != null) { o.fee = vhR(E.fee); any = true; } if (E.bon != null) { o.bon = vhR(E.bon); any = true; } if (E.bb != null) { o.bb = vhR(E.bb); any = true; }
  if (P.pct != null) { o.rs = clamp(Math.round(P.pct), 0, 50); any = true; } if (P.inst != null) { o.inst = P.inst; any = true; }
  if (P.flags.ok) { for (const k in o) delete o[k]; Object.assign(o, { inst: 1 }, T.cp || { fee: T.dem }); any = true; }
  if (!any && (P.flags.alt || P.flags.fin) && T.o.fee) any = true;
  if (!any) { vhSay(T, 'sd', `Unser aktuelles Angebot: ${vhPkgTxt(T.cp || { fee: T.dem })}. Was sagen Sie?`); return; }
  T.o = o; T.n = (T.n || 0) + 1; const cost = vhCostBuy(T, o); const C = T.ceil;
  const done = () => { vhSay(T, 'sd', vhF(vhPick(T, VH.buYes, 'y'), { A: vhPkgTxt(o) })); vhSellDone(T, o); };
  if (P.flags.ok || cost <= C * (P.flags.fin ? 1.03 : 1)) { done(); return; }
  if (P.flags.fin && !P.flags.ok) { if (cost <= C * 1.06 && sd.t !== 'hart') { done(); return; } vhSay(T, 'sd', vhPick(T, VH.buNo, 'n')); T.ph = 'fail'; G.offers = G.offers.filter(x => x !== off); vhRelAdd(sd.k, -1); return; }
  T.pat -= cost > C * 1.5 ? 35 : cost > C * 1.2 ? 20 : 10;
  if (T.pat <= 0) { vhSay(T, 'sd', vhPick(T, VH.buNo, 'n2')); T.ph = 'fail'; G.offers = G.offers.filter(x => x !== off); return; }
  const nd = vhR(Math.min(C, T.dem + (C - T.dem) * (sd.T.conc + (P.flags.alt ? 0.15 : 0)))); const reached = nd >= C * 0.995;
  T.dem = nd; off.fee = nd; T.cp = { fee: vhR(nd / (VH_INST[o.inst || 1] || 1) * (o.inst > 1 ? 1 : 1)), inst: o.inst || 1 };
  if ((o.rs || o.bb) && cost > C) { T.cp = { fee: nd, inst: o.inst || 1 }; }
  vhSay(T, 'sd', reached ? vhF(vhPick(T, VH.buMax, 'mx'), { D: vhPkgTxt(T.cp) }) + (o.rs || o.bb ? ' Klauseln wie Weiterverkaufsbeteiligung oder Rückkauf machen wir bei dieser Summe nicht.' : '') : vhF(vhPick(T, VH.buUp, 'up'), { D: vhPkgTxt(T.cp), X: 'Weiter gehen wir kaum.' }));
}
function vhSellDone(T, o) {
  const p = G.players[T.pid]; const b = G.clubs[T.cid]; const my = myClub(); const sd = vhSD(T.cid);
  doTransfer(p, b, o.fee, wageDemand(p, b), contractYearsAI(p), expRole(p, b), { inst: o.inst || 1 });
  if (o.rs) p.rs = { c: my.id, pct: o.rs }; if (o.bb) p.bb = { c: my.id, amt: o.bb, s: G.season + 2 };
  if (o.bon) vhBonusAdd(p, b.id, my.id, o.bon);
  T.ph = 'done'; vhRelAdd(sd.k, 3, [G.season, p.ln, o.fee, 1]);
  news('transfer', `${p.fn} ${p.ln} wechselt zu ${b.name}: ${vhPkgTxt(o)}.`); toast(`Verkauft: ${money(o.fee)} 💰`);
}
// Berater: Vertrag
function vhAg(T, P) {
  const p = G.players[T.pid]; const my = myClub(); const ag = vhAgent(p);
  if (T.k === 'sell') { vhSay(T, 'ag', p.wr ? 'Ich hoffe wirklich, dass Sie meinem Klienten keine Steine in den Weg legen.' : 'Mein Klient fühlt sich wohl bei Ihnen. Machen Sie, was Sie für richtig halten.'); return; }
  if (T.ph === 'club') { vhSay(T, 'ag', `Erst müssen Sie sich mit ${G.clubs[T.cid].name} einigen. Dann reden wir über Gehalt.`); return; }
  if (T.ph !== 'pers') return;
  if (P.flags.quit) { vhSay(T, 'ag', vhPick(T, VH.agQuit, 'q')); vhFail(T, ag.k, -3); return; }
  const c = Object.assign({}, T.c); const E = P.eur; let any = false;
  if (E.wage != null) { c.wage = vhR(E.wage); any = true; } if (E.hg != null) { c.hg = vhR(E.hg); any = true; } if (E.af != null) { c.af = vhR(E.af); any = true; }
  if (E.cl != null) { c.cl = vhR(E.cl); any = true; } else if (/klausel/.test(P.raw) && !c.cl) { c.cl = vhR(Math.max(marketValue(p) * 2.5, 1e6)); any = true; }
  if (E.bon != null) { c.bon = vhR(E.bon); any = true; }
  if (E.fee != null && E.wage == null && !T.c.wage0) { c.wage = vhR(E.fee); any = true; }
  if (P.end) { c.end = clamp(P.end, T.mn, T.mx); any = true; } else if (P.yrs) { c.end = clamp(T.yb + P.yrs, T.mn, T.mx); any = true; }
  if (P.role != null) { c.role = P.role; any = true; }
  if (/kein(e|en)? (berater|honorar|provision|agentur)|ohne (berater|honorar|provision)/.test(P.raw)) { c.af = 0; any = true; }
  if (P.flags.ok && T.cc) { // die eigene Gegenforderung annehmen = Deal
    const cc = Object.assign({}, c, T.cc); const room1 = vhRoom(my) + (T.k === 'renew' ? p.wage : 0);
    if (cc.wage > room1) { vhSay(T, 'me', `[info] Das sprengt den Gehaltsrahmen (frei: ${money(room1)}).`); return; }
    if ((cc.hg || 0) + (cc.af || 0) > Math.max(0, my.tb) && (cc.hg || 0) + (cc.af || 0) > 0) { vhSay(T, 'me', `[info] Handgeld und Honorar übersteigen das Transferbudget (${money(my.tb)}).`); return; }
    T.c = cc; vhSign(T); return; }
  if (!any && (P.flags.alt || P.flags.fin) && T.n2) any = true;
  if (!any) { vhSay(T, 'ag', P.flags.hi ? vhF(vhPick(T, VH.agHi[ag.t], 'h2'), { N: ag.n, A: ag.ag, P: p.ln }) : vhPick(T, VH.agChat, 'c')); return; }
  T.c = c; T.n2 = (T.n2 || 0) + 1;
  const room0 = vhRoom(my) + (T.k === 'renew' ? p.wage : 0); if (c.wage > room0) { vhSay(T, 'me', `[info] Das sprengt den Gehaltsrahmen (frei: ${money(room0)}).`); return; }
  if (c.hg + c.af > Math.max(0, my.tb) && c.hg + c.af > 0) { vhSay(T, 'me', `[info] Handgeld und Honorar übersteigen das Transferbudget (${money(my.tb)}).`); return; }
  const yrs = c.end - T.yb; const hgM = c.wage ? c.hg / c.wage : 0;
  const r = evalContract(p, my, { wage: c.wage + (c.bon || 0) * 0.5 / Math.max(1, yrs), yrs, role: c.role, hg: hgM, cl: !!c.cl });
  const lure = r.lure + (T.pitch || 0);
  if (T.k !== 'renew' && interest(p, my) + lure < 0) { vhSay(T, 'ag', vhPick(T, VH.agNo, 'no')); vhFail(T, ag.k, -2); return; }
  const afR = T.afd ? c.af / T.afd : 1; let v = r.v * (afR >= 1 ? 1 + Math.min(0.06, (afR - 1) * 0.05) : 0.86 + 0.14 * afR) + (T.pitch || 0) * 0.01;
  if (P.flags.alt) { if ((vhH(T.id + 'ab' + T.n2) % 100) < 55) { vhSay(T, 'ag', vhPick(T, VH.agBluffNo, 'bn')); T.apat -= 15; } else v += 0.03; }
  if (v >= 1 && afR >= 0.85) { vhSign(T); return; }
  if (P.flags.fin) { if (v >= 0.96 && afR >= 0.7) { vhSign(T); return; } vhSay(T, 'ag', vhPick(T, VH.agQuit, 'fq')); vhFail(T, ag.k, -4); return; }
  T.apat -= v < 0.7 ? 35 : v < 0.85 ? 18 : 9; if (T.apat <= 0) { vhSay(T, 'ag', vhPick(T, VH.agQuit, 'q2')); vhFail(T, ag.k, -5); return; }
  if (r.v >= 1 && afR < 0.85) { T.cc = Object.assign({}, c, { af: T.afd }); vhSay(T, 'ag', vhF(vhPick(T, VH.agFee, 'f'), { F: vhM(T.afd) })); return; }
  if (c.role > r.er + 1 && age(p, G.season) < 31) { T.cc = Object.assign({}, c, { role: r.er }); vhSay(T, 'ag', vhF(vhPick(T, VH.agRole, 'r'), { R: ROLE_NAMES[r.er] })); return; }
  T.cw = vhR(Math.max(r.needW, T.cw - (T.cw - r.needW) * ag.T.conc)); T.cc = Object.assign({}, c, { wage: T.cw, af: Math.max(c.af, vhR(T.afd * 0.9)) });
  vhSay(T, 'ag', vhF(vhPick(T, v >= 0.9 ? VH.agNear : VH.agLow, 'w'), { W: vhM(T.cw) }) + (T.apat < 35 ? ' ' + vhPick(T, VH.agPat, 'p') : ''));
}
function vhPl(T, P) {
  const p = G.players[T.pid]; const my = myClub();
  if (T.k === 'sell') { vhSay(T, 'pl', p.wr ? 'Bitte, Trainer. Das ist eine riesige Chance für mich.' : 'Ich bin hier glücklich, aber ich respektiere jede Entscheidung.'); return; }
  const er = T.er != null ? T.er : expRole(p, my); let say;
  if (P.role != null) {
    T.c = T.c || {}; T.c.role = P.role;
    if (P.role <= er) { say = vhF(vhPick(T, VH.plRoleOk, 'ro'), { R: ROLE_NAMES[P.role] }); if (!T.pr) { T.pr = 1; T.pitch = (T.pitch || 0) + 2; } }
    else say = vhF(vhPick(T, VH.plRoleLow, 'rl'), { R: ROLE_NAMES[er], X: ROLE_NAMES[P.role] });
  } else if (P.flags.vis) { say = vhPick(T, VH.plVis, 'v'); if (!T.pv) { T.pv = 1; T.pitch = (T.pitch || 0) + 1.5; } }
  else if (P.flags.fan) { say = vhPick(T, VH.plFan, 'f'); if (!T.pf) { T.pf = 1; T.pitch = (T.pitch || 0) + 0.8; } }
  else if (Object.keys(P.eur).length) say = vhPick(T, VH.plCash, 'c');
  else say = P.flags.hi ? vhPick(T, VH.plHi, 'h') : vhPick(T, VH.plChat, 'ch');
  vhSay(T, 'pl', say);
}
// Unterschrift
function vhSign(T) {
  const p = G.players[T.pid]; const my = myClub(); const c = T.c; const ag = vhAgent(p); const yrs = c.end - T.yb; const kind = T.k;
  if (kind === 'buy' && T.o.fee / (T.o.inst || 1) > my.tb) { vhSay(T, 'me', '[info] Das Transferbudget reicht nicht mehr für die Ablöse.'); return; }
  const extra = (c.hg || 0) + (c.af || 0); if (extra) { my.money -= extra; my.tb = Math.max(0, my.tb - extra); book(my, 'trfOut', extra); }
  if (kind === 'renew') { p.wage = c.wage; p.ctr = c.end - 1; p.prom = c.role; p.cl = c.cl || 0; news('vertrag', `${p.fn} ${p.ln} hat bis ${("30.06." + (p.ctr + 1))} verlängert (${money(c.wage)} pro Jahr).`); toast('Vertrag verlängert ✍️'); }
  else if (kind === 'pre') { G.pend = G.pend || []; G.pend.push({ pid: p.id, to: my.id, wage: c.wage, yrs, role: c.role, cl: c.cl || 0 }); news('transfer', `Vorvertrag: ${p.fn} ${p.ln} kommt am 1. Juli ablösefrei von ${G.clubs[p.club].name}.`); toast('Vorvertrag unterschrieben ✍️'); }
  else {
    const fee = kind === 'buy' ? T.o.fee : 0; const fromC = p.club ? G.clubs[p.club] : null; const from = fromC ? fromC.name : 'vereinslos';
    doTransfer(p, my, fee, c.wage, yrs, c.role, { cl: c.cl || 0, inst: kind === 'buy' ? T.o.inst || 1 : 1 });
    if (kind === 'buy' && fromC) {
      if (T.o.rs) p.rs = { c: fromC.id, pct: T.o.rs }; if (T.o.bb) p.bb = { c: fromC.id, amt: T.o.bb, s: G.season + 2 };
      if (T.o.bon) vhBonusAdd(p, my.id, fromC.id, T.o.bon);
      if (T.o.sw && G.players[T.o.sw] && G.players[T.o.sw].club === my.id) { const q = G.players[T.o.sw]; doTransfer(q, fromC, 0, wageDemand(q, fromC), contractYearsAI(q), expRole(q, fromC), { kind: 'Tausch' }); news('transfer', `${q.fn} ${q.ln} wechselt im Rahmen des Deals zu ${fromC.name}.`); }
      vhRelAdd(vhSD(fromC.id).k, 3, [G.season, p.ln, fee, 1]);
    }
    if (c.bon) p.pbon = { amt: c.bon, s: G.season };
    news('transfer', `${p.fn} ${p.ln} ist unser Neuzugang${fee ? ' – ' + vhPkgTxt(T.o) : ' – ablösefrei'} (von ${from}). Vertrag bis ${("30.06." + (p.ctr + 1))}.`); toast('Neuzugang! 🎉');
  }
  vhSay(T, 'ag', vhF(vhPick(T, VH.agYes, 'y'), { X: vhCtrTxt(c) + '.' }));
  if (kind !== 'renew') vhSay(T, 'pl', vhPick(T, ['Ich freue mich riesig! Bis bald auf dem Trainingsplatz.', 'Danke für das Vertrauen, Trainer. Ich gebe alles!', 'Endlich! Ich kann es kaum erwarten.'], 'end'));
  T.ph = 'done'; vhRelAdd(ag.k, 2, [G.season, p.ln, c.wage, 1]);
  if (G.negs) delete G.negs[p.id];
}

// ---------- Klauseln wirken nach ----------
function vhBonusAdd(p, payer, payee, amt) {
  const V = vhInit(); const cond = ['TW', 'IV', 'LV', 'RV', 'ZDM'].includes(p.pos) ? 'ap' : 'g';
  const thr = cond === 'ap' ? 20 : Math.max(4, Math.round(ovr(p) / 9));
  V.bon.push({ pid: p.id, pay: payer, to: payee, amt: vhR(amt), cond, thr, s: G.season + 1 }); if (V.bon.length > 60) V.bon.splice(0, V.bon.length - 60);
}
// beim Weiterverkauf: Beteiligung auszahlen, Rückkaufrecht erlischt
function vhOnTransfer(p, from, to, fee) {
  if (!p) return;
  if (p.rs && from && fee > 0 && to && p.rs.c !== to.id) {
    const R = G.clubs[p.rs.c]; const pay = vhR(fee * p.rs.pct / 100);
    if (R && pay > 0) { const fo = orgOf(from), ro = orgOf(R); fo.money -= pay; book(fo, 'trfOut', pay); ro.money += pay; book(ro, 'trfIn', pay); const my = myClub();
      if (my && (R === my || from === my)) news('transfer', `Weiterverkaufsbeteiligung: ${R.name} erhält ${money(pay)} (${p.rs.pct} %) aus dem Wechsel von ${p.fn} ${p.ln} zu ${to.name}.`); }
  }
  delete p.rs; delete p.bb; delete p.pbon;
}
function vhDay() {
  const V = G.vh; if (!V) return; const my = myClub();
  if (V.bon.length) V.bon = V.bon.filter(b => {
    const p = G.players[b.pid]; if (!p || G.season > b.s) return false; if (p.club !== b.pay) return false;
    const met = b.cond === 'ap' ? p.st.ap >= b.thr : p.st.g >= b.thr; if (!met) return true;
    const A = G.clubs[b.pay], B = G.clubs[b.to]; if (!A || !B) return false;
    orgOf(A).money -= b.amt; book(orgOf(A), 'trfOut', b.amt); orgOf(B).money += b.amt; book(orgOf(B), 'trfIn', b.amt);
    if (my && (A === my || B === my)) news('transfer', `Bonus fällig: ${p.fn} ${p.ln} hat ${b.cond === 'ap' ? b.thr + ' Einsätze' : b.thr + ' Tore'} erreicht – ${A.name} zahlt ${money(b.amt)} an ${B.name}.`);
    return false;
  });
  // Rückkaufoption: KI-Vereine ziehen sie, wenn sich das lohnt
  if (my && inWindow()) for (const id of my.players) { const p = G.players[id]; if (!p || !p.bb) continue; if (G.season > p.bb.s) { delete p.bb; continue; }
    const c = G.clubs[p.bb.c]; if (!c || c === my) continue; if (marketValue(p) > p.bb.amt * 1.35 && orgOf(c).money > p.bb.amt && (vhH('bbz' + p.id + G.day) % 100) < 6) {
      const amt = p.bb.amt; delete p.bb; doTransfer(p, c, amt, wageDemand(p, c), contractYearsAI(p), expRole(p, c), { kind: 'Rückkauf' }); news('transfer', `${c.name} zieht die Rückkaufoption: ${p.fn} ${p.ln} wechselt für ${money(amt)} zurück.`); } }
  // Spielerprämie aus dem Vertrag (eigene Neuzugänge, einmal pro Saison bei Stammplatz)
  if (my) for (const id of my.players) { const p = G.players[id]; if (p && p.pbon && p.pbon.s === G.season && p.st.ap >= 15) { my.money -= p.pbon.amt; book(my, 'wag', p.pbon.amt); news('vertrag', `${p.fn} ${p.ln} erhält seine vertraglich vereinbarte Prämie (${money(p.pbon.amt)}).`); p.pbon.s = G.season + 1; } }
}
// Rückkaufoption des eigenen Vereins ziehen
function vhBuyBack(p) {
  const my = myClub(); if (!p || !p.bb || p.bb.c !== my.id) return 'Keine Rückkaufoption';
  if (!inWindow()) return 'Nur im Transferfenster möglich'; if (p.bb.amt > my.tb) return 'Das Transferbudget reicht nicht';
  const amt = p.bb.amt; const from = G.clubs[p.club]; delete p.bb;
  doTransfer(p, my, amt, Math.max(p.wage, wageDemand(p, my)), contractYearsAI(p), expRole(p, my), { kind: 'Rückkauf' });
  news('transfer', `Rückkaufoption gezogen: ${p.fn} ${p.ln} kommt für ${money(amt)} von ${from ? from.name : '?'} zurück.`); return null;
}
