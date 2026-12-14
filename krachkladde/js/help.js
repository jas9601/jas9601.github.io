// Krachkladde – Hilfe: geführte Tour mit Markierungen und „Wo finde ich …?“-Suche mit „Zeig's mir“
'use strict';
const HELP = (() => {
  const needSongFor = () => { if (!song()) { const s = createSong({ title: 'Beispielsong', genre: LS.get('set', {}).genre || 'punk' }); addSong(s); S.part = firstLyricPart(s).id; } };
  const openDet = sel => () => { const d = $(sel); if (d && d.tagName === 'DETAILS') d.open = true; };
  // Tour: Schritte mit Ansicht, Element und Text
  const TOUR = [
    { v: 'songs', sel: '#nsong', t: 'Hier legst du einen neuen Song an. Entweder mit dem Assistenten Schritt für Schritt oder direkt.' },
    { v: 'songs', sel: '#hTitle', t: 'Oben steht immer der offene Song. Antippen öffnet die Song-Übersicht: Aufbau und Reihenfolge, Export (Text, PDF, MP3), Versionen und Sprachmemos.' },
    { v: 'texten', sel: '#pchips', t: 'Die Teile deines Songs: Strophe, Refrain, Bridge … Antippen zum Wechseln, ＋ für einen neuen Teil.' },
    { v: 'texten', sel: '#lyr', t: 'Hier schreibst du. Darunter zeigt die App automatisch Silben (mit Ampel), Reimschema und in welchem Takt jede Zeile landet.' },
    { v: 'texten', sel: '#tools', t: 'Dein Werkzeugkasten: Reime, schlauer klingen, Wortspiele, Perspektive, Feedback, Flow-Raster für Rap und die Notbremse.' },
    { v: 'texten', sel: '#toMusik', t: 'Akkorde, Beat und Gitarre für genau diesen Teil? Ein Tipp hier, und du bist im Musik-Bereich.' },
    { v: 'musik', sel: '#songSet', t: 'Tonart, Tempo, Genre und Gitarren-Stimmung für den ganzen Song. Wechselst du die Tonart, wandert alles mit.' },
    { v: 'musik', sel: '#bars', t: 'Die Akkorde, ein Feld pro Takt. Antippen zeigt dir, was als Nächstes passt, und erklärt warum.' },
    { v: 'musik', sel: '#prog', t: '„Folgen“ = fertige Akkordfolgen für diesen Teil zum Anhören und Übernehmen. „Einspielen“ = Gitarre ans Mikro halten, die App erkennt die Akkorde.' },
    { v: 'musik', sel: '#soundSet', t: 'Der Sound für den ganzen Teil: Drum-Beat, Fills, wie die Gitarre spielt, Klang (Clean bis High Gain) und Bass. Daneben der Beat-Editor für eigene Grooves.' },
    { v: 'musik', sel: '#arrCard', t: 'Der Arranger: Takt für Takt Bausteine setzen. Fills (auch nur auf Schlag 4), Stopps, Breaks, Sticks-Einzähler, Feedback. „Ganzer Song“ zeigt alles als Zeitleiste.' },
    { v: 'musik', sel: '#melCard', t: 'Melodie als Balken: Skizzen vorschlagen lassen, selbst einsummen oder Töne ins Raster tippen.' },
    { v: 'ideen', sel: '#qBtns', t: 'Schnell eine Idee festhalten: Text, Summen, Akkorde oder Riff. Landet im Zettelkasten und kann später in jeden Song.' },
    { v: 'lernen', sel: '#nav [data-v=lernen]', t: 'Musiktheorie zum Mitmachen: 12 kurze Lektionen mit Hörbeispielen, ein Akkord-Lexikon und ein Tonart-Finder.' },
    { v: null, sel: '#hPlay', t: '▶ spielt den ganzen Song ab. 🎙 daneben versteht Sprachbefehle wie „Spiel den Refrain“ oder „Tempo 160“.' },
    { v: null, sel: '#hHelp', t: 'Und wenn du was suchst: ❓ antippen und eintippen, z. B. „Fill“ oder „Tempo“. Die App zeigt dir, wo es ist. Viel Spaß! 🤘' }
  ];
  // Wo finde ich …?
  const FAQ = [
    { q: 'Melodie-Bausteine', k: 'melodie bausteine motiv hook frage antwort treppe', a: 'Musik → Karte „Melodie“ → „🧩 Bausteine“. Motiv wählen, anhören, einsetzen. Oder den ganzen Teil mit zwei Bausteinen füllen.', v: 'musik', sel: '#melCard' },
    { q: 'Ramones-Builder', k: 'ramones punk bauplan mixer zufall blitzkrieg rockaway sedated', a: 'Songs → „+ Neuer Song“ → „🤘 Ramones-Builder“. Im Texten-Bereich gibt es dann die „🤘 Ramones-Kiste“ mit Text-Bausteinen.', v: 'songs', sel: '#nsong' },
    { q: 'Theorie-Check für den Song', k: 'theorie check analyse prüfen kontrast tipps', a: 'Musik → „🔎 Theorie-Check“ oder Songtitel → Aufbau. Die App prüft Kontrast, Übergänge, Schluss, fremde Akkorde und Energie.', v: 'musik', sel: '#tcheck' },
    { q: 'Würze: sus, add9, Umkehrungen', k: 'würze sus add9 umkehrung slash bass orgelpunkt variante', a: 'Musik → Takt antippen → „🌶 Würze“ zeigt Varianten des Akkords mit Erklärung.', v: 'musik', sel: '#bars' },
    { q: 'Tonart-Sprung (letzter Refrain höher)', k: 'tonart sprung modulation höher rückung finale', a: 'Musik → „🔎 Theorie-Check“ → ganz unten „Tonart-Sprung“.', v: 'musik', sel: '#tcheck' },
    { q: 'Melodie: welche Töne passen?', k: 'melodie farben passt ton akkordton', a: 'In der Melodie-Rolle: grün = Akkordton, gelb = Tonleiterton, rot = fremd. Ton antippen zeigt die Erklärung.', v: 'musik', sel: '#melCard' },
    { q: 'Akkorde ändern', k: 'akkord chord harmonie takt ändern', a: 'Musik → Teil wählen → Takt im Akkord-Raster antippen. Du siehst passende Akkorde mit Erklärung, kannst einen eigenen eintippen oder den Takt halbieren.', v: 'musik', sel: '#bars' },
    { q: 'Fertige Akkordfolgen', k: 'folge progression vorschlag', a: 'Musik → „💡 Folgen“. Zum Anhören und Übernehmen.', v: 'musik', sel: '#prog' },
    { q: 'Powerchords an/aus', k: 'powerchord power 5 volle akkorde', a: 'Musik → Knopf „Powerchords“ bzw. „Volle Akkorde“ unter dem Raster. Für neue Vorschläge: Song-Einstellungen → Akkord-Standard.', v: 'musik', sel: '#pwT' },
    { q: 'Drum-Beat ändern', k: 'drums beat schlagzeug rhythmus groove', a: 'Musik → „Drums“ gilt für den ganzen Teil. Für einzelne Takte: Arranger → Zeile „Drums“.', v: 'musik', sel: '#dPat' },
    { q: 'Fill setzen', k: 'fill fills wirbel tom break übergang', a: 'Musik → Arranger → Zeile „Fill“ → Takt antippen → Fill und Position (ganzer Takt, ab Schlag 3, nur Schlag 4). Unter „Fills“ kannst du die automatischen ausschalten („nur meine“).', v: 'musik', sel: '#arrCard' },
    { q: 'Stopp, Pause, Break, Sticks, Feedback', k: 'stopp pause break sticks einzähler feedback crash extra', a: 'Musik → Arranger → Zeile „Extras“ → Takt antippen.', v: 'musik', sel: '#arrCard' },
    { q: 'Gitarre anders spielen lassen', k: 'gitarre spielweise anschlag strum palm mute chug riff', a: 'Musik → „Gitarre spielt“ für den Teil, im Arranger Zeile „Gitarre“ für einzelne Takte.', v: 'musik', sel: '#gPat' },
    { q: 'Gitarrenklang (Clean bis High Gain)', k: 'klang verzerrung distortion clean crunch sound', a: 'Musik → „Gitarren-Klang“. Im Arranger auch pro Takt.', v: 'musik', sel: '#gTone' },
    { q: 'Bass ändern', k: 'bass bassist', a: 'Musik → „Bass“. Im Arranger auch pro Takt.', v: 'musik', sel: '#bPat' },
    { q: 'Eigenen Beat bauen', k: 'beat editor eigener groove programmieren', a: 'Musik → „🥁 Beat-Editor“. Speichern setzt ihn direkt im Teil ein.', v: 'musik', sel: '#beatEd' },
    { q: 'Tempo ändern', k: 'tempo bpm schneller langsamer tap', a: 'Musik → oben die Song-Einstellungen aufklappen → Tempo (mit TAP-Knopf). Oder per Sprachbefehl „Tempo 160“.', v: 'musik', sel: '#songSet', prep: openDet('#songSet') },
    { q: 'Tonart / Transponieren', k: 'tonart transponieren höher tiefer sänger key', a: 'Musik → Song-Einstellungen → Grundton. Alle Akkorde und Melodien wandern mit.', v: 'musik', sel: '#songSet', prep: openDet('#songSet') },
    { q: 'Gitarren-Stimmung (Drop D …)', k: 'stimmung tuning drop d c', a: 'Musik → Song-Einstellungen → Gitarren-Stimmung. Die Griffbilder passen sich an.', v: 'musik', sel: '#songSet', prep: openDet('#songSet') },
    { q: 'Griffbilder', k: 'griff greifen griffbild lexikon', a: 'Musik → „✋ Griffe“ für die Akkorde des Teils. Alle Akkorde: Lernen → Akkord-Lexikon.', v: 'musik', sel: '#dia' },
    { q: 'Akkorde einspielen (Mikro)', k: 'einspielen mikro erkennen gitarre aufnehmen', a: 'Musik → „🎸 Einspielen“. Mit Klick, 1 Takt Einzähler.', v: 'musik', sel: '#recCh' },
    { q: 'Melodie', k: 'melodie gesang summen noten balken', a: 'Musik → Karte „Melodie“: Skizzen, Einsummen, Zeichnen, Abspielen.', v: 'musik', sel: '#melCard' },
    { q: 'Riff als Tabs', k: 'riff tabs tabulatur', a: 'Musik → „Riff / Tabs“ aufklappen → „Riff einspielen“.', v: 'musik', sel: '#riffD', prep: openDet('#riffD') },
    { q: 'Instrument stummschalten', k: 'stumm mute mixer', a: 'Musik → ganz unten „Stumm“. Lautstärken unter ⚙.', v: 'musik', sel: '#muteCard' },
    { q: 'Reime finden', k: 'reim reime reimen', a: 'Texten → Cursor in eine Zeile → „🔤 Reime“. Tabs: rein, unrein, mehrsilbig, ★ schlau.', v: 'texten', sel: '#tRh' },
    { q: 'Schlauer klingen / Klischees', k: 'schlau klischee füllwort wortschatz fremdwort', a: 'Texten → „🧠 Schlauer“.', v: 'texten', sel: '#tBo' },
    { q: 'Wortspiele', k: 'wortspiel doppeldeutig redewendung', a: 'Texten → „🎭 Wortspiel“.', v: 'texten', sel: '#tWs' },
    { q: 'Flow für Rap-Parts', k: 'flow rap raster silben beat', a: 'Texten → „🥁 Flow“.', v: 'texten', sel: '#tFl' },
    { q: 'Ich komm nicht weiter', k: 'notbremse blockade hilfe zeile vorschlag ki', a: 'Texten → „🆘 Notbremse“ (braucht Internet).', v: 'texten', sel: '#tNb' },
    { q: 'Silben & Takte pro Zeile', k: 'silben takt ansicht ampel zeile', a: 'Texten → unter dem Text die Ampel. „📏 Takt-Ansicht“ zeigt Zeilen und Akkorde zusammen.', v: 'texten', sel: '#taktD', prep: openDet('#taktD') },
    { q: 'Diktieren', k: 'diktat sprechen diktieren', a: 'Texten → „🎤 Diktat“. „Neue Zeile“ sagen für einen Zeilenumbruch.', v: 'texten', sel: '#tDict' },
    { q: 'Teil hinzufügen, umbenennen, löschen', k: 'teil hinzufügen strophe refrain bridge umbenennen löschen takte', a: 'Texten oder Musik → ＋ bei den Teilen. Umbenennen, Takte, Löschen: ⋯ neben dem Teil-Namen.', v: 'texten', sel: '#pchips' },
    { q: 'Reihenfolge im Song', k: 'reihenfolge ablauf aufbau struktur', a: 'Songtitel oben antippen → „Aufbau“.', v: 'songs', sel: '#arr', prep: () => { if (song()) { S.detail = song().id; } } },
    { q: 'Export (Text, PDF, MP3)', k: 'export teilen pdf mp3 whatsapp band demo', a: 'Songtitel oben antippen → „Export“.', v: 'songs', sel: '#exTxt', prep: () => { if (song()) S.detail = song().id; } },
    { q: 'Alte Version zurückholen', k: 'version zurück rückgängig', a: 'Songtitel oben antippen → „Versionen“.', v: 'songs', sel: '#vSave', prep: () => { if (song()) S.detail = song().id; } },
    { q: 'Sprachmemo', k: 'memo aufnahme sprachmemo', a: 'Songtitel → „Sprachmemos“, oder Ideen → „🎤 Summen“.', v: 'songs', sel: '#memoRec', prep: () => { if (song()) S.detail = song().id; } },
    { q: 'Sicherung / Backup', k: 'sicherung backup speichern', a: '⚙ → „Sicherung“.', v: null, sel: '#hSet' },
    { q: 'KI einrichten', k: 'ki link helfer cloudflare', a: '⚙ → „Link-Helfer“. Derselbe wie in der Vorratskammer.', v: null, sel: '#hSet' },
    { q: 'Schnelle Idee festhalten', k: 'idee zettel notiz schnell', a: 'Ideen → oben die vier Knöpfe. Oder lange aufs App-Icon drücken.', v: 'ideen', sel: '#qBtns' },
    { q: 'Musiktheorie lernen', k: 'theorie lernen kurs lektion', a: 'Lernen → Lektionen mit Hörbeispielen und Quiz.', v: 'lernen', sel: '#nav [data-v=lernen]' }
  ];
  let bubble = null, spotEl = null;
  function clear() { if (spotEl) { spotEl.classList.remove('spot'); spotEl = null; } if (bubble) { bubble.remove(); bubble = null; } }
  async function show(step, { idx = null, total = null, onNext = null, onEnd = null } = {}) {
    clear(); sheets.slice().forEach(s => s.close());
    if (step.v === 'songs' && !step.prep) S.detail = null;
    if (step.prep) step.prep();
    if (step.v && (S.view !== step.v || step.prep)) { if (step.v !== 'songs') needSongFor(); go(step.v); }
    await sleep(120);
    const el = $(step.sel); if (el) { el.scrollIntoView({ block: 'center', behavior: 'instant' }); await sleep(60); el.classList.add('spot'); spotEl = el; }
    bubble = document.createElement('div'); bubble.className = 'bubble';
    bubble.innerHTML = `${idx != null ? `<div class="mini" style="color:var(--chord)">${idx + 1} / ${total}</div>` : ''}<div>${esc(step.t || step.a)}</div><div class="row" style="margin-top:10px">${onEnd ? '<button class="sm gh" data-b="end">Beenden</button>' : ''}<span class="sp"></span><button class="sm pri" data-b="next">${onNext ? 'Weiter' : 'Alles klar'}</button></div>`;
    document.body.appendChild(bubble);
    const r = el ? el.getBoundingClientRect() : { top: 200, bottom: 200 }; const vh = innerHeight;
    if (r.bottom + 190 < vh - 70) bubble.style.top = Math.max(70, r.bottom + 12) + 'px'; else bubble.style.top = Math.max(64, r.top - bubble.offsetHeight - 12) + 'px';
    $('[data-b=next]', bubble).addEventListener('click', () => { clear(); onNext && onNext(); });
    const e = $('[data-b=end]', bubble); e && e.addEventListener('click', () => { clear(); onEnd && onEnd(); });
  }
  function tour(i = 0) {
    if (i >= TOUR.length) { LS.set('tourDone', 1); toast('Tour fertig. ❓ hilft dir jederzeit weiter.'); return; }
    show(TOUR[i], { idx: i, total: TOUR.length, onNext: () => tour(i + 1), onEnd: () => LS.set('tourDone', 1) });
  }
  function open(q = '') {
    sheet(`<h2>❓ Wo finde ich …?</h2><input id="hQ" placeholder="z. B. Fill, Tempo, Akkorde, Reime" value="${esc(q)}"><div id="hL" class="list" style="margin-top:8px"></div>
      <button class="pri" id="hT" style="width:100%;margin-top:12px">🧭 Geführte Tour starten</button>`, (el, api) => {
      const draw = () => {
        const t = $('#hQ', el).value.toLowerCase().trim(); const words = t.split(/\s+/).filter(Boolean);
        const L = FAQ.filter(f => !words.length || words.every(w => (f.q + ' ' + f.k + ' ' + f.a).toLowerCase().includes(w)));
        $('#hL', el).innerHTML = L.length ? L.map((f, i) => `<div style="padding:10px 2px"><b>${esc(f.q)}</b><div class="small mute" style="margin:2px 0 6px">${esc(f.a)}</div><button class="sm" data-i="${FAQ.indexOf(f)}">👉 Zeig's mir</button></div>`).join('') : '<p class="mini">Nichts gefunden. Probier ein anderes Wort oder starte die Tour.</p>';
        $$('[data-i]', el).forEach(b => b.addEventListener('click', () => { api.close(); show(FAQ[+b.dataset.i]); }));
      };
      $('#hQ', el).addEventListener('input', draw); draw();
      $('#hT', el).addEventListener('click', () => { api.close(); tour(0); });
      if (!q) setTimeout(() => $('#hQ', el).focus(), 80);
    });
  }
  function firstRun() {
    if (LS.get('tourDone', 0) || LS.get('tourAsked', 0)) return;
    LS.set('tourAsked', 1);
    setTimeout(async () => { if (await ask('Kurze Tour? 🧭', 'Ich zeig dir in 16 kleinen Schritten, wo alles steckt. Dauert zwei Minuten. Später findest du die Tour und eine Suche unter ❓ oben.', 'Los geht\'s', 'Später')) tour(0); }, 900);
  }
  return { open, tour, firstRun, show };
})();
