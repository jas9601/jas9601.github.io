'use strict';
/* ============================================================
   KRACHKELLER – Handbuch
   REGEL FÜR DIE WEITERENTWICKLUNG: Jede neue oder geänderte Funktion
   bekommt hier ein Thema (oder ein bestehendes wird angepasst).
   Aufbau: {id, cat, t: Titel, k: Suchwörter, wo: wo im Programm, x: Erklärung (HTML), see: verwandte Themen}
   ============================================================ */
const HELP_CATS=['Los geht\'s','Spuren & Song','Schlagzeug','Gitarre','Bass','Sampler','Baukasten','Aufnehmen','Sound & Effekte','Mischen & Master','Werkzeuge','Export & Austausch','Einstellungen & Sounds','Probleme lösen','Begriffe erklärt'];
const HELP=[
/* ---------- Los geht's ---------- */
{id:'start',cat:'Los geht\'s',t:'Erste Schritte',k:'anfang beginnen einstieg tutorial schnellstart',wo:'Beim Start · oben „🎸 Vorlagen“',
 x:`<ol><li>Beim Start eine <b>Vorlage</b> wählen (z. B. „Punk '95“) – dann steht sofort ein ganzer Song mit Schlagzeug, Gitarre und Bass da.</li><li><span class="kbd">Leertaste</span> drücken und zuhören.</li><li>Eine Spur links anklicken – unten im <b>✏️ Editor</b> siehst du ihre Noten und kannst sie ändern.</li><li>Unter <b>🔊 Sound &amp; Effekte</b> den Klang ändern, im <b>🧱 Baukasten</b> neue Teile dazubauen.</li><li>Speichern mit <span class="kbd">Strg+S</span>.</li></ol>Tipp: Wenn du mit der Maus über etwas fährst, erklärt die Leiste ganz unten, was es macht.`,see:['aufbau','vorlagen','baukasten']},
{id:'aufbau',cat:'Los geht\'s',t:'Der Bildschirm im Überblick',k:'oberfläche fenster aufbau bereiche layout',wo:'—',
 x:`<ul><li><b>Oben:</b> Abspielen/Stopp/Aufnahme, Position, Tempo, Takte, Swing, Schleife, Klick, Rückgängig sowie Vorlagen, Datei, Export, Einstellungen, Eingang, Hilfe. Ganz rechts die Lautstärke-Anzeige.</li><li><b>Mitte:</b> dein Song von links nach rechts. Jede Zeile ist eine <b>Spur</b>, jedes Kästchen ein Takt. Gelbe Linie = Abspielposition.</li><li><b>Unten:</b> Bearbeiten der ausgewählten Spur – Tabs 🧱 Baukasten, ✏️ Editor, 🔊 Sound &amp; Effekte, 🎚 Mixer, 🏁 Master. Die Trennlinie kannst du hoch- und runterziehen.</li><li><b>Ganz unten:</b> die Info-Leiste mit Erklärungen zu allem, worauf die Maus zeigt.</li></ul>`,see:['spuren','editor-patterns']},
{id:'transport',cat:'Los geht\'s',t:'Abspielen, Stopp, Position, Schleife',k:'play pause stopp start abspielen position springen loop schleife wiederholen anfang ende',wo:'Oben links: ⏮ ▶ ⏹ ⏺ · 🔁',
 x:`<ul><li><b>▶ / ⏸</b> spielt ab bzw. pausiert (<span class="kbd">Leertaste</span>).</li><li><b>⏹</b> stoppt und springt zurück an die Stelle, wo du gestartet hast (<span class="kbd">Enter</span>).</li><li><b>⏮</b> springt zum Anfang (<span class="kbd">Pos1</span>). Mit <span class="kbd">←</span>/<span class="kbd">→</span> springst du taktweise.</li><li>Ins <b>Lineal</b> (Taktzahlen über den Spuren) klicken setzt die Position.</li><li><b>🔁 Schleife</b>: der Song wiederholt sich endlos.</li></ul>Alle Tasten kannst du selbst festlegen.`,see:['tasten','klick']},
{id:'tempo',cat:'Los geht\'s',t:'Tempo, Takte, Swing und „Mensch“',k:'bpm tempo geschwindigkeit takte länge swing shuffle menschlich humanize groove',wo:'Oben: Tempo · Takte · Swing · Mensch',
 x:`<ul><li><b>Tempo</b> in BPM (Schläge pro Minute). Punk 160–210, Rock 110–150, Funk 90–110, Doom 60–80.</li><li><b>Takte</b>: wie lang der Song ist.</li><li><b>Swing</b>: jede zweite 16tel kommt etwas später – macht's groovig, viel davon klingt nach Shuffle.</li><li><b>Mensch</b>: kleine Ungenauigkeiten in Timing und Lautstärke wie bei echten Musikern. 0 = Maschine.</li></ul>`,see:['begriffe']},
{id:'klick',cat:'Los geht\'s',t:'Klick (Metronom) und Einzählen',k:'metronom klick takt zählen einzählen 1234 count in',wo:'Oben: 🕒 Klick · 1-2-3-4',
 x:`<b>🕒 Klick</b> spielt beim Abspielen einen Metronom-Klick (wird nicht exportiert). <b>1-2-3-4</b> zählt vor einer Aufnahme einen Takt ein.`,see:['aufnehmen']},
{id:'undo',cat:'Los geht\'s',t:'Rückgängig und Wiederholen',k:'rückgängig undo redo wiederholen fehler zurück',wo:'Oben: ↶ ↷ · Strg+Z / Strg+Y',
 x:`Fast alles lässt sich rückgängig machen: <span class="kbd">Strg+Z</span>, wiederholen mit <span class="kbd">Strg+Y</span>. Praktisch zum Vergleichen, z. B. nach Auto-Master oder Tonkorrektur: einmal zurück, einmal vor.`,see:[]},
{id:'speichern',cat:'Los geht\'s',t:'Projekt speichern, öffnen, neu, umbenennen',k:'speichern öffnen laden neu datei projekt krach klang umbenennen name',wo:'Oben: 📁 Datei',
 x:`<ul><li><b>💾 Speichern</b> (<span class="kbd">Strg+S</span>) erzeugt eine <b>.krach</b>-Datei. Darin steckt alles: Noten, Einstellungen, Aufnahmen und deine eigenen Sounds – das Projekt klingt also auch auf einem anderen PC gleich.</li><li><b>📂 Öffnen</b> lädt .krach-Dateien (und ältere .klang-Dateien).</li><li><b>🆕 Neu</b> öffnet die Vorlagen-Auswahl.</li><li><b>✏️ Song umbenennen</b> ändert den Namen (wird auch für Export-Dateien benutzt).</li></ul>`,see:['vorlagen']},
{id:'vorlagen',cat:'Los geht\'s',t:'Song-Vorlagen',k:'vorlage template stil genre punk metal funk grunge',wo:'Oben: 🎸 Vorlagen',
 x:`Fertige Songs in 11 Stilen (Punk '95, Melodic Hardcore, Rock'n'Roll-Punk, Pop-Punk, Funk, Modern Metal, Hardcore, Garage, Grunge, Stoner Doom, Surf-Punk) – jeweils mit passendem Sound, an echten Referenz-Songs abgestimmt. „XY-Vibe“ heißt: inspiriert vom Sound, keine Kopie. Eine Vorlage ersetzt das aktuelle Projekt (Strg+Z holt es zurück).`,see:['baukasten']},
{id:'updates',cat:'Los geht\'s',t:'Updates',k:'update aktualisieren neue version download',wo:'Automatisch beim Start · ❓ Hilfe / ⚙ Einstellungen → „Nach Updates suchen“',
 x:`Krachkeller schaut beim Start im Internet nach neuen Versionen und fragt dich. Geladen werden nur die Programmdateien; Projekte, eigene Sounds und Einstellungen bleiben. Ohne Internet läuft alles normal. Nur wenn sich die Programm-Hülle ändert, braucht es einmal eine neue ZIP – das sagt dir Krachkeller dann.`,see:[]},

/* ---------- Spuren & Song ---------- */
{id:'spuren',cat:'Spuren & Song',t:'Spuren hinzufügen und verwalten',k:'spur track neu hinzufügen löschen name mute solo stumm lautstärke',wo:'Oben links über den Spuren: ＋ Spur · Spur-Kopf links',
 x:`<b>＋ Spur</b> bietet: 🥁 Schlagzeug, 🎸 Gitarre, 🪕 Bass, 🎹 Sampler (programmieren mit der Maus) sowie Aufnahme-Spuren für E-Gitarre, E-Bass und Gesang.<br>Im <b>Spur-Kopf</b>: Name (reinklicken zum Umbenennen), <b>M</b> = stumm, <b>S</b> = solo (nur diese hören), <b>●</b> = scharf schalten für Aufnahmen, Schieberegler = Lautstärke (Doppelklick = Standard), <b>✕</b> = löschen (Strg+Z holt sie zurück).`,see:['editor-patterns','aufnehmen']},
{id:'editor-patterns',cat:'Spuren & Song',t:'Patterns: Bausteine eines Songs',k:'pattern muster takt baustein a b c malen arrangement anordnen',wo:'Unten ✏️ Editor (Pattern A–Z) · Mitte: in die Spur klicken',
 x:`Programmierte Spuren bestehen aus <b>Patterns</b> – je ein Takt, benannt A bis Z (z. B. A = Strophe, B = Refrain, C = Fill).<ol><li>Unten im Editor ein Pattern wählen und bearbeiten.</li><li>Oben in der Spur <b>klicken oder ziehen</b> = dieses Pattern in die Takte malen.</li><li>Nochmal klicken oder <b>Rechtsklick</b> = Takt leeren. <b>Doppelklick</b> auf einen Takt = dieses Pattern im Editor öffnen.</li></ol>Ein blauer Strich unter einem Buchstaben zeigt: wird im Song benutzt.`,see:['patternleiste','baukasten']},
{id:'patternleiste',cat:'Spuren & Song',t:'Pattern-Leiste: Anhören, Kopieren, Leeren, Überall',k:'anhören kopieren leeren überall name pattern vorhören schleife',wo:'Unten ✏️ Editor, obere Zeile',
 x:`<ul><li><b>▶ Anhören</b>: spielt nur dieses Pattern in Schleife – Änderungen hörst du sofort (<span class="kbd">P</span>).</li><li><b>📋 Kopieren nach</b>: auf einen anderen Buchstaben kopieren, um eine Variante zu bauen.</li><li><b>🗑 Leeren</b>: alle Noten weg.</li><li><b>🖌 Überall</b>: in alle leeren Takte setzen.</li><li>Namensfeld: Pattern benennen (z. B. „Refrain“).</li><li>Pattern wechseln auch mit <span class="kbd">Bild↑</span>/<span class="kbd">Bild↓</span>.</li></ul>`,see:['editor-patterns']},
{id:'zoom',cat:'Spuren & Song',t:'Zoom, Lineal und Song-Abschnitte',k:'zoom vergrößern verkleinern lineal abschnitt strophe refrain marker',wo:'Schieberegler neben ＋ Spur · Lineal über den Spuren',
 x:`Mit dem Schieberegler neben „＋ Spur“ (oder <span class="kbd">´</span>/<span class="kbd">ß</span>) werden Takte breiter oder schmaler. Die gelben Namen im Lineal (INTRO, STROPHE, REFRAIN …) zeigen Song-Abschnitte – sie entstehen durch Vorlagen und Baukasten.`,see:[]},

/* ---------- Schlagzeug ---------- */
{id:'drums',cat:'Schlagzeug',t:'Schlagzeug programmieren',k:'drums schlagzeug beat programmieren kästchen raster 16tel bassdrum snare',wo:'Schlagzeug-Spur wählen → ✏️ Editor',
 x:`Jede Zeile ist eine Trommel oder ein Becken, jede Spalte eine 16tel (die Zahlen 1–4 sind die Schläge im Takt).<ul><li>Klick ins Kästchen = Schlag setzen, nochmal = weg, <b>ziehen</b> = viele auf einmal, Rechtsklick = löschen.</li><li>Auf einen <b>Namen links</b> klicken = probehören (und unten dessen Lautstärke-Balken zeigen).</li><li>Typischer Rock-Beat: Bassdrum auf 1 und 3, Snare auf 2 und 4, Hi-Hat auf allen Achteln.</li></ul>`,see:['velocity','grooves','hihat']},
{id:'velocity',cat:'Schlagzeug',t:'Lautstärke jedes Schlags (Balken)',k:'lautstärke velocity balken anschlag stärke laut leise klickhöhe betont ghost akzent crescendo',wo:'✏️ Editor: Werkzeuge „SCHLAG“ und Balken unter dem Raster',
 x:`<ul><li><b>Balken unter dem Raster</b>: hoch = laut, niedrig = leise. Auf die gewünschte Höhe klicken oder über mehrere Balken ziehen (z. B. für ein Crescendo). Beim Schlagzeug gelten die Balken für die links angeklickte Trommel.</li><li>Werkzeug <b>↕ Nach Klickhöhe</b>: oben ins Kästchen klicken = laut, unten = leise.</li><li><b>● Normal</b>, <b>⬤ Betont</b> (Akzent), <b>· Leise (Ghost)</b>: feste Stärken. Ghost-Notes machen Funk lebendig.</li><li>Die Kästchen sind so hoch gefüllt, wie der Schlag laut ist.</li></ul>Gibt es auch für Gitarre, Bass und Sampler.`,see:['drums','gtr']},
{id:'grooves',cat:'Schlagzeug',t:'Grooves, Fills und Zufall',k:'groove fill zufall würfel beat vorlage d-beat skate blast polka',wo:'✏️ Editor: 📚 Grooves · 🎲 Zufall',
 x:`<b>📚 Grooves</b> setzt einen fertigen Beat ins aktuelle Pattern: Rock, Punk-Achtel, Skate, Polka, D-Beat, Thrash, Blast, Galopp, Half-Time, Funk, Disco, Surf, Shuffle, Ride sowie Fills und Enden. <b>🎲 Zufall</b> würfelt einen Beat mit kleinen Extras. Mehr Auswahl im 🧱 Baukasten.`,see:['baukasten']},
{id:'hihat',cat:'Schlagzeug',t:'Wie sich Hi-Hat und Becken verhalten',k:'hihat offen geschlossen choke abwürgen becken ausklingen maschinengewehr',wo:'—',
 x:`Wie bei einem echten Schlagzeug: Die <b>offene</b> Hi-Hat klingt aus; ein neuer Schlag regt sie weich neu an. Die <b>geschlossene</b> Hi-Hat und das Pedal würgen sie ab. Becken klingen immer natürlich aus. Krachkeller spielt nie zweimal hintereinander dieselbe Aufnahme – schnelle Hi-Hats und Wirbel klingen deshalb nicht nach Maschinengewehr.`,see:[]},
{id:'kit',cat:'Schlagzeug',t:'Drum-Kit und Kit-Regler',k:'kit schlagzeug set studio black pearl red zeppelin stimmung druck klick ausklang breite',wo:'Schlagzeug-Spur → 🔊 Sound & Effekte → Drum-Kit',
 x:`<ul><li><b>Schlagzeug</b>: Studio-Kit (trocken, druckvoll), Black Pearl (moderner Rock), Red Zeppelin (groß, roh, 70er) oder deine importierten Kits.</li><li><b>Laut</b>/<b>Stimmung</b> je Gruppe, <b>Bassdrum Druck</b> (Wumms) und <b>Klick</b> (Schlägel-Klack, Metal), <b>Snare Bauch</b> und <b>Knack</b>.</li><li><b>Druck (parallel)</b>: eine stark komprimierte Kopie der Trommeln wird dazugemischt – macht fett, ohne platt zu machen.</li><li><b>Ausklang kürzen</b>: trockener Funk-Sound. <b>Stereo-Breite</b>: wie weit Toms und Becken verteilt sind.</li></ul>`,see:['kitimport','presets']},
{id:'kitimport',cat:'Schlagzeug',t:'Eigenes Schlagzeug importieren',k:'kit import eigene samples drumkit laden ordner dateien',wo:'🔊 Sound & Effekte → Drum-Kit → ＋ Eigenes Schlagzeug importieren',
 x:`Dateien oder einen ganzen Ordner eines Drum-Kits wählen (WAV, MP3, FLAC, OGG). Krachkeller erkennt an den Dateinamen, was Bassdrum, Snare, Hi-Hat usw. ist – falsch Erkanntes per Auswahlliste korrigieren. Mehrere Dateien pro Trommel werden nach Lautstärke sortiert. Name, <b>Lizenz</b> und Quelle angeben → Speichern. Fehlende Teile spielt das Studio-Kit.`,see:['lizenzen','perc']},
{id:'perc',cat:'Schlagzeug',t:'Eigene Sounds als Zeile (Rassel, Shaker …)',k:'rassel shaker tamburin percussion eigener sound zeile hinzufügen effekt geräusch',wo:'Schlagzeug-Spur → ✏️ Editor → ＋ Eigener Sound',
 x:`Fügt dem Schlagzeug eine eigene Zeile hinzu – aus deiner Bibliothek oder neu importiert. Mehrere Aufnahmen desselben Sounds (leise bis laut) nutzt Krachkeller je nach Lautstärke und abwechselnd. Die Zeile funktioniert wie jede andere: Raster, Lautstärke-Balken, MIDI-Export. ✕ entfernt die Zeile aus dem Schlagzeug (der Sound bleibt in der Bibliothek).`,see:['meinesounds','lizenzen']},

/* ---------- Gitarre ---------- */
{id:'gtr',cat:'Gitarre',t:'Gitarre programmieren',k:'gitarre akkord anschlag strum programmieren downstroke upstroke runter hoch',wo:'Gitarren-Spur → ✏️ Editor',
 x:`Jede Zeile ist ein <b>Akkord</b> (Grundton + Art wählen, ▶ = probehören), jede Spalte eine 16tel. Mit dem gewählten <b>Werkzeug</b> klicken:<ul><li><b>↓↑ Auto</b>: wie eine echte Schlaghand – gerade 16tel runter, ungerade hoch. <b>Auto gedämpft</b> = dasselbe mit Palm Mute.</li><li><b>↓ Runter</b> / <b>↑ Hoch</b>: Ab- und Aufschlag.</li><li><b>↓ PM</b> / <b>↑ PM</b>: mit dem Handballen gedämpft – kurz und fett (Punk/Metal-Chug).</li><li><b>✕ Schrabbel</b>: tonloser Percussion-Schlag („chk“, Funk).</li><li><b>■ Abdämpfen</b>: Akkord verstummt.</li></ul>Pro Spalte klingt ein Akkord, und er klingt, bis der nächste kommt. <b>＋ Akkord</b> fügt Zeilen hinzu (max. 10).`,see:['akkordarten','teppich','velocity']},
{id:'akkordarten',cat:'Gitarre',t:'Akkordarten',k:'powerchord dur moll septakkord 9 einzelton oktave akkord art quinte',wo:'Gitarren-Editor: Auswahl neben jedem Akkord',
 x:`<ul><li><b>Powerchord</b>: Grundton + Quinte + Oktave – DER Punk/Rock-Akkord, klingt mit Verzerrung am besten. „5“ im Namen (E5).</li><li><b>Powerchord (2 Saiten)</b>: noch knackiger.</li><li><b>Dur</b> fröhlich, <b>Moll</b> traurig (Am).</li><li><b>7</b>, <b>Moll 7</b>, <b>Funky 9</b>: für Blues und Funk.</li><li><b>Einzelton</b>, <b>Oktave</b>: für Riffs und Melodien.</li></ul>`,see:['gtr']},
{id:'teppich',cat:'Gitarre',t:'Anschlag-Tempo, Teppich und Doppeln',k:'teppich wand doppeln breite stereo strum anschlagtempo ramones quad',wo:'Gitarren-Editor: Anschlag-Tempo · 🔊 Sound & Effekte → Verstärker',
 x:`<ul><li><b>Anschlag-Tempo</b>: wie schnell die Saiten nacheinander erklingen – links hart und tight, rechts lockeres Schrammeln.</li><li><b>Teppich</b>: Anschläge gehen weich ineinander über und verschwimmen zu einer durchgehenden Wand (Ramones). Ab 50 % wird viermal statt zweimal eingespielt. Wenig = jeder Anschlag einzeln hörbar (Funk).</li><li><b>Doppeln</b>: die Gitarre wird zweimal leicht unterschiedlich links und rechts gespielt – die klassische Studio-Gitarrenwand.</li></ul>`,see:['amp']},
{id:'gtrrhythmen',cat:'Gitarre',t:'Rhythmen-Bibliothek und Zufall',k:'rhythmus vorlage achtel galopp chug funk ska offbeat tremolo',wo:'Gitarren-Editor: 📚 Rhythmen · 🎲 Zufall',
 x:`<b>📚 Rhythmen</b> setzt einen fertigen Anschlag-Rhythmus mit dem gelb markierten Akkord: Ramones-Achtel, Palm Mute, Galopp, Chug, Tremolo, Rock-Strum, Pop-Punk, Funk, Ska-Offbeat, Stops, Vorzieher … <b>🎲 Zufall</b> würfelt einen Rhythmus mit deinen Akkorden.`,see:['baukasten']},

/* ---------- Bass ---------- */
{id:'bass',cat:'Bass',t:'Bass programmieren',k:'bass basslinie ton dead note stopp plektrum finger spielweise',wo:'Bass-Spur → ✏️ Editor',
 x:`Jede Zeile ist ein Ton (E1 = tiefe E-Saite), jede Spalte eine 16tel. Werkzeuge: <b>● Ton</b>, <b>◦ Dead Note</b> (abgedämpft, perkussiv – Funk), <b>■ Stopp</b>. <b>Spielweise</b>: Plektrum (knurrig, Punk) oder Finger (rund, Funk). <b>📚 Rhythmen</b>: fertige Basslinien. <b>＋ Ton</b>: Zeile hinzufügen.`,see:['ausgitarre','velocity']},
{id:'ausgitarre',cat:'Bass',t:'Basslinie aus der Gitarre bauen',k:'aus gitarre folgen grundton automatisch basslinie',wo:'Bass-Editor: 🔗 Aus Gitarre',
 x:`Baut in einer Sekunde eine passende Basslinie: gleiche Grundtöne wie die Gitarre, gleiche Song-Struktur. Wahlweise im Rhythmus der Gitarre, in Achteln, Vierteln oder Galopp. Danach im Editor verfeinern.`,see:['bass']},

/* ---------- Sampler ---------- */
{id:'sampler',cat:'Sampler',t:'Sampler-Spur: eigenes Instrument spielen',k:'sampler klavier piano orgel synth instrument melodie keyboard',wo:'＋ Spur → 🎹 Sampler',
 x:`Spielt ein Instrument aus deinen eigenen Aufnahmen. Zeilen = Töne, Spalten = 16tel; pro Spalte dürfen <b>mehrere Töne</b> klingen (Akkorde!).<ul><li><b>Ausklingen lassen</b>: Ton klingt, bis dieselbe Zeile wieder spielt. <b>Kurz</b>: nur so lang wie das Kästchen. <b>Einstimmig</b>: jeder Ton beendet den vorigen.</li><li><b>Oktave −/＋</b> verschiebt alles.</li><li><b>🎼 Zeilen = Tonleiter</b>: Zeilen mit einer Dur-/Moll-Tonleiter füllen – dann passt jeder Klick.</li></ul>`,see:['instrimport']},
{id:'instrimport',cat:'Sampler',t:'Instrument importieren',k:'instrument import sample ton grundton tonhöhe datei laden',wo:'Sampler-Editor: ＋ Instrument importieren',
 x:`Ein einzelner Ton reicht (z. B. Klavier-C) – Krachkeller macht daraus alle anderen. Mehrere Töne (C2, C3, C4 …) klingen echter. Die Tonhöhe erkennt Krachkeller am Dateinamen (z. B. „Piano_C4.wav“) oder durch Hinhören; du kannst sie korrigieren. Name, Lizenz und Quelle angeben → Speichern.`,see:['lizenzen','meinesounds']},

/* ---------- Baukasten ---------- */
{id:'baukasten',cat:'Baukasten',t:'Baukasten: Songs aus Bausteinen bauen',k:'baukasten loops bausteine samples music maker schnell song bauen strophe refrain',wo:'Unten: Tab 🧱 Baukasten',
 x:`Über 200 fertige Bausteine: komplette Band-Teile (Intro, Strophe, Refrain, Breakdown, Schluss) aus allen Stilen sowie einzelne Beats, Fills, Gitarren-Rhythmen und Basslinien.<ol><li>Links <b>Art</b> und <b>Stil</b> wählen.</li><li>Baustein anklicken, rechts <b>Akkorde</b> wählen.</li><li><b>▶</b> = anhören (Schleife), <b>＋</b> = einfügen.</li></ol>Der nächste Baustein landet automatisch dahinter. Danach ist alles im Editor veränderbar. Gleiche Takte teilen sich ein Pattern.`,see:['bk-akkorde','bk-einfuegen']},
{id:'bk-akkorde',cat:'Baukasten',t:'Akkorde eingeben und Akkordfolgen',k:'akkorde eingeben tonart akkordfolge progression e5 am powerchord schreibweise',wo:'🧱 Baukasten → rechts „Akkorde“',
 x:`Akkorde nacheinander mit Leerzeichen eintippen; jeder Takt nimmt sich den nächsten (manche Bausteine brauchen zwei pro Takt). Schreibweise: <code>E5</code> = Powerchord, <code>A</code> = Dur, <code>Am</code> = Moll, <code>D7</code>, <code>Em7</code>, <code>A9</code>, <code>F#</code>, <code>Bb</code> (H geht auch). Oder Tonart wählen und eine Folge anklicken: Punk I–IV–V–IV, Pop-Punk I–V–vi–IV, Rock, Moll, Metal, Melancholisch, Blues (12 Takte), Doom. <b>Powerchords</b>-Haken macht aus Dur/Moll Powerchords. <b>↺ Akkorde der Vorlage</b> stellt die Original-Akkorde wieder her.`,see:['akkordarten']},
{id:'bk-einfuegen',cat:'Baukasten',t:'Einfügen: Position, Wiederholen, Stil',k:'einfügen ab takt ende wiederholen tempo sound stil übernehmen pattern voll',wo:'🧱 Baukasten → rechts „Einfügen“',
 x:`<b>ab Takt</b>: wohin (Standard: Abspielposition; „ans Ende“ = hinter den letzten belegten Takt). <b>Wiederholen</b>: 1–8 Mal. <b>Tempo &amp; Sound des Stils übernehmen</b>: bei leerem Song Tempo, Swing und Presets des Stils. Fehlende Spuren werden angelegt. Jede Spur hat 26 Pattern-Plätze (A–Z) – sind sie voll, sagt Krachkeller Bescheid.`,see:['baukasten']},

/* ---------- Aufnehmen ---------- */
{id:'eingang',cat:'Aufnehmen',t:'Eingang einstellen: Interface, Klinke, Mikrofon',k:'eingang audio interface klinke mikrofon mikro gitarre anschließen kanal pegel verstärkung',wo:'Oben: 🎛 Eingang',
 x:`<ul><li><b>Audio-Interface</b> (beste Wahl): Gitarre/Bass in den „Inst/Hi-Z“-Eingang. Meist liegt sie auf <b>Kanal Links</b>.</li><li><b>Klinke in den Mikro-Eingang</b>: geht zum Üben, klingt leiser/dumpfer. Verstärkung hochdrehen und in Windows die „Mikrofonverbesserungen“ ausschalten.</li><li><b>Mikrofon</b> für Gesang.</li><li><b>Pegel</b>: hart anschlagen – Anzeige bis in den gelben Bereich, nie ganz rechts.</li></ul>`,see:['aufnehmen','latenz']},
{id:'aufnehmen',cat:'Aufnehmen',t:'Aufnehmen',k:'aufnehmen aufnahme record rec scharf mithören kopfhörer re-amping',wo:'Oben ⏺ (Taste R) · Spur-Kopf ●',
 x:`<ol><li>Aufnahme-Spur anlegen (＋ Spur) und mit <b>●</b> scharf schalten.</li><li><b>⏺</b> oder <span class="kbd">R</span> – mit „1-2-3-4“ wird ein Takt eingezählt.</li><li>Nochmal ⏺ = fertig.</li></ol><b>🎧 Mithören</b> (in der Aufnahme-Spur oder unter Eingang): du hörst dich live durch den Amp – nur mit Kopfhörern. Aufgenommen wird trocken; den Amp-Sound kannst du später ändern („Re-Amping“).`,see:['eingang','clips','latenz']},
{id:'latenz',cat:'Aufnehmen',t:'Latenz-Ausgleich (Aufnahme klingt zu spät)',k:'latenz verzögerung zu spät versetzt timing ausgleich',wo:'🎛 Eingang → Latenz-Ausgleich',
 x:`Der PC braucht ein paar Millisekunden, bis der Ton ankommt. Liegt die Aufnahme hinter dem Beat → Wert erhöhen, liegt sie davor → verringern. „Automatisch“ schätzt den Wert.`,see:['aufnehmen']},
{id:'clips',cat:'Aufnehmen',t:'Aufnahmen bearbeiten (Clips)',k:'clip verschieben teilen schneiden duplizieren normalisieren lauter leiser löschen audio',wo:'Aufnahme-Spur: Clip anklicken / Rechtsklick',
 x:`<ul><li><b>Ziehen</b> = verschieben (rastet auf 16tel; mit <span class="kbd">Alt</span> frei), auf eine andere Aufnahme-Spur ziehen = umziehen.</li><li><b>Rechtsklick</b>: Tonkorrektur, Akkorde erkennen, teilen (<span class="kbd">S</span>, am Abspielpunkt), duplizieren (<span class="kbd">Strg+D</span>), normalisieren (optimale Lautstärke), lauter/leiser, löschen (<span class="kbd">Entf</span>).</li></ul>`,see:['tonkorrektur','akkorderkennung']},
{id:'import',cat:'Aufnehmen',t:'Audio-Dateien importieren',k:'import mp3 wav datei laden reinziehen drag drop audio',wo:'📁 Datei → 🎵 Audio-Datei importieren · oder Datei in eine Spur ziehen',
 x:`WAV, MP3, OGG, FLAC: einfach in eine Spur ziehen (landet dort, wo du loslässt) oder über das Datei-Menü laden. Krachkeller legt bei Bedarf eine Aufnahme-Spur an.`,see:['clips']},

/* ---------- Sound & Effekte ---------- */
{id:'presets',cat:'Sound & Effekte',t:'Presets (fertige Sounds)',k:'preset sound vorlage klang einstellung ramones metallica social bad religion',wo:'Spur wählen → 🔊 Sound & Effekte → Preset',
 x:`Fertige Sounds je Spur-Art: Schlagzeug, Gitarre, Bass, Gesang, Sampler und Master – u. a. im Stil von Ramones, Bad Religion, Social Distortion, RHCP und Metallica. Durchklicken, hören, nachregeln. „↺ Preset neu laden“ setzt zurück.`,see:['amp','eq']},
{id:'amp',cat:'Sound & Effekte',t:'Verstärker (Amp)',k:'amp verstärker zerre gain verzerrung crunch metal fuzz clean box lautsprecher',wo:'Gitarre/Bass → 🔊 Sound & Effekte → Verstärker',
 x:`Macht aus dem dünnen Gitarrensignal einen Gitarrensound. <b>Typ</b>: Clean, Crunch (Punk/Rock), Rock/Lead, Metal (High Gain, straff), Fuzz. <b>Zerre</b> = wie stark übersteuert. <b>Bässe/Mitten/Höhen</b> wie am echten Amp – Punk mag viele Mitten, Metal oft weniger. <b>Box</b>: größer = mehr Bass und Druck.`,see:['teppich','presets']},
{id:'eq',cat:'Sound & Effekte',t:'Equalizer (Klangregler)',k:'eq equalizer bässe mitten höhen low cut high cut frequenz klang brummen zischeln matsch',wo:'🔊 Sound & Effekte → Equalizer',
 x:`<ul><li><b>Low-Cut</b>: schneidet Brummen/Rumpeln weg (Gitarre/Gesang 80–150 Hz).</li><li><b>Bässe</b>: Bauch und Wumms. <b>Mitten</b>: Kern des Sounds. <b>Mitten-Frequenz</b>: ~300 Hz = Matsch, ~800 Hz = Kern, 2–4 kHz = Biss.</li><li><b>Höhen</b>: Glanz. <b>High-Cut</b>: nervige Höhen weg.</li></ul>Faustregel: lieber wegnehmen als dazugeben.`,see:['autoclean']},
{id:'dynamik',cat:'Sound & Effekte',t:'Kompressor und Sättigung',k:'kompressor sättigung zerre dynamik druck wärme dreck',wo:'🔊 Sound & Effekte → Dynamik & Dreck',
 x:`<b>Kompressor</b>: gleicht laut und leise aus – dichter, druckvoller. Zu viel klingt platt. <b>Sättigung</b>: wenig = Wärme, viel = Dreck (auch auf Drums und Gesang).`,see:[]},
{id:'raum',cat:'Sound & Effekte',t:'Hall und Echo',k:'hall reverb raum echo delay',wo:'🔊 Sound & Effekte → Raum · 🏁 Master → Raum & Echo',
 x:`Pro Spur stellst du ein, <b>wie viel</b> Hall und Echo sie bekommt. <b>Welcher</b> Raum (kleiner Raum bis große Halle) und welche Echo-Zeit, stellst du im 🏁 Master ein – für alle Spuren gemeinsam.`,see:['master']},
{id:'autoclean',cat:'Sound & Effekte',t:'Auto-Clean',k:'auto clean aufräumen automatisch dröhnen brummen analyse',wo:'🔊 Sound & Effekte → ✨ Auto-Clean',
 x:`Räumt den Sound automatisch auf: schneidet Brummen, Matsch und nervige Höhen weg. Bei Aufnahmen wird der Klang analysiert und eine dröhnende Frequenz gezielt abgesenkt.`,see:['eq','automaster']},

/* ---------- Mischen & Master ---------- */
{id:'mixer',cat:'Mischen & Master',t:'Mixer',k:'mixer mischen fader lautstärke panorama links rechts mute solo',wo:'Unten: 🎚 Mixer',
 x:`Alle Spuren auf einen Blick: Fader (Lautstärke), Panorama (links/rechts), M/S, Pegelanzeige. Doppelklick setzt zurück. Faustregel: erst Drums, dann Bass, dann Gitarren, dann Gesang. Soll alles lauter werden: am Master, nicht an jeder Spur.`,see:['automix']},
{id:'automix',cat:'Mischen & Master',t:'Auto-Mix',k:'auto mix automatisch mischen lautstärken balance',wo:'🎚 Mixer oder 🏁 Master → 🎚 Auto-Mix',
 x:`Misst jede Spur einzeln und stellt die Lautstärken so ein, wie ein Tontechniker als Startpunkt – danach automatisch Auto-Master. Anschließend nach Gehör feintunen.`,see:['automaster']},
{id:'master',cat:'Mischen & Master',t:'Master: Gesamtklang',k:'master summe gesamtklang lautheit zusammenkleben bus limiter',wo:'Unten: 🏁 Master',
 x:`Der Master ist die Summe aller Spuren – das, was man am Ende hört und exportiert. <b>Bässe/Höhen</b> für den ganzen Song, <b>Zusammenkleben</b> (Bus-Kompressor: klingt wie eine Band statt Einzelteile), <b>Lautheit</b> (lauter ohne Übersteuern – zu viel klingt platt), Hall-Art, Echo-Zeit und -Wiederholungen. Master-Presets: Natürlich, Laut &amp; Punk, Warm Vintage, Modern fett, Leise.`,see:['automaster','referenz']},
{id:'automaster',cat:'Mischen & Master',t:'Auto-Master (Mastering-Assistent)',k:'auto master mastering lautheit automatisch',wo:'🏁 Master → ✨ Auto-Master',
 x:`Hört sich den ganzen Song an, gleicht Bässe und Höhen aus und bringt ihn auf eine gute Lautstärke – ohne Übersteuern. Vergleichen mit Strg+Z / Strg+Y.`,see:['referenz']},
{id:'referenz',cat:'Mischen & Master',t:'Referenz-Song angleichen',k:'referenz vergleich lieblingssong angleichen match eq klingen wie',wo:'🏁 Master → 🎯 Referenz-Song angleichen',
 x:`Lade einen Song, der so klingt, wie du klingen willst. Krachkeller misst Bässe, Mitten, Höhen und Lautheit und gleicht deinen Mix daran an – wie Profis mit Referenz-Tracks. Vom Song selbst wird nichts übernommen, nur die Klangbalance. „Angleichen aus“ macht es rückgängig.`,see:['master']},

/* ---------- Werkzeuge ---------- */
{id:'akkorderkennung',cat:'Werkzeuge',t:'Akkorde aus einem Song erkennen',k:'akkorde erkennen heraushören chords tonart tempo song analysieren nachspielen',wo:'📁 Datei → 🎼 Akkorde aus einem Song erkennen · Rechtsklick auf einen Clip',
 x:`Krachkeller hört den Song an und schreibt <b>Tonart, Tempo und Akkorde Takt für Takt</b>. Die Schläge folgen dem Original. Passen die Takte nicht: Tempo halbieren/verdoppeln oder das Raster um einen Schlag verschieben. Mit einem Klick wird daraus ein Projekt mit Gitarre, Bass und Schlagzeug – optional mit dem Original zum Mitspielen. Oder als Text kopieren. Ein Spickzettel: bei schnellen Riffs und Soli mit dem Ohr gegenchecken.`,see:[]},
{id:'tonkorrektur',cat:'Werkzeuge',t:'Tonkorrektur für Gesang',k:'tonkorrektur autotune pitch correction schief singen gesang intonation melodyne',wo:'Aufnahme-Spur → 🎯 Tonkorrektur · Rechtsklick auf einen Clip',
 x:`Zeigt jeden gesungenen Ton als Balken (rot = daneben, mit Cent-Angabe). Jeder Ton wird als Ganzes Richtung richtigen Ton geschoben – Vibrato, Gleiten und Stimmfarbe bleiben, deshalb hört man es nicht. <b>Tonart</b>: automatisch, chromatisch oder selbst wählen. <b>Stärke</b> 60–85 % klingt am natürlichsten. Balken hoch/runter ziehen = Ton von Hand festlegen, Doppelklick = zurück. ▶ Original / ▶ Korrigiert vergleichen, „Original wiederherstellen“ jederzeit.`,see:['clips']},

/* ---------- Export ---------- */
{id:'export',cat:'Export & Austausch',t:'Exportieren: WAV, Stems, MIDI',k:'export wav mp3 stems midi logic cubase music maker austausch exportieren datei',wo:'Oben: ⬇ Export',
 x:`<ul><li><b>🎧 Song als WAV</b>: die fertige Mischung.</li><li><b>📦 Stems</b>: jede Spur als eigene WAV-Datei (ZIP) – in Logic, Cubase, Music Maker &amp; Co. alle gleichzeitig an den Anfang ziehen und das Tempo einstellen.</li><li><b>🎹 MIDI</b>: die Noten von Drums, Gitarre, Bass und Sampler (mit Lautstärken) zum Weiterbearbeiten mit anderen Instrumenten.</li></ul>Enthält der Song „nur private“ Sounds, warnt Krachkeller.`,see:['lizenzen']},

/* ---------- Einstellungen ---------- */
{id:'tasten',cat:'Einstellungen & Sounds',t:'Tastenkürzel',k:'tasten tastatur shortcut kürzel hotkey belegen ändern',wo:'Oben: ⚙ Einstellungen → Tastenkürzel',
 x:`Alle Tasten sind frei belegbar: „Ändern“ klicken, Taste drücken (gern mit Strg/Umschalt/Alt), Esc = keine Taste. Doppelt vergebene Tasten werden automatisch entfernt. Standard: Leertaste Play/Pause · Enter Stopp · R Aufnahme · Pos1/Ende · ←/→ Takt zurück/vor · L Schleife · K Klick · P Pattern anhören · Bild↑/↓ Pattern wechseln · ↑/↓ Spur wechseln · ´/ß Zoom · Strg+Z/Y/S · S teilen · Strg+D duplizieren · Entf löschen · F1 Hilfe.`,see:[]},
{id:'meinesounds',cat:'Einstellungen & Sounds',t:'Meine Sounds (Bibliothek)',k:'bibliothek meine sounds importiert löschen verwalten kits instrumente',wo:'⚙ Einstellungen → Meine Sounds',
 x:`Alle importierten Kits, Percussion-Sounds und Instrumente mit Lizenz und Quelle. Löschen entfernt sie aus der Bibliothek. Sie bleiben auch bei Updates erhalten und werden beim Speichern ins Projekt gepackt.`,see:['lizenzen']},
{id:'lizenzen',cat:'Einstellungen & Sounds',t:'Lizenzen: frei, Namensnennung, nur privat',k:'lizenz rechte veröffentlichen copyright cc0 cc-by frei privat namensnennung',wo:'Beim Importieren · überall beim Sound angezeigt',
 x:`<ul><li><b>✅ Frei verwendbar</b> (z. B. CC0): auch in veröffentlichter Musik.</li><li><b>✅ Frei mit Namensnennung</b> (z. B. CC-BY): veröffentlichen, wenn du die Quelle nennst (Booklet, Beschreibung).</li><li><b>⚠️ Nur privat</b>: zum Üben okay, nicht veröffentlichen.</li><li><b>❓ Unklar</b>: wie „nur privat“ behandeln, bis geprüft.</li></ul>Die eingebauten Sounds sind alle frei (mit Namensnennung): Virtuosity Drums (CC0), AVL Drumkits von Glen MacArthur (CC-BY-SA 4.0), MusyngKite-Soundfont (CC-BY-SA 3.0). Krachkeller warnt beim Export, wenn ein Song Sounds mit „nur privat“ oder „unklar“ enthält.`,see:['meinesounds','export']},

/* ---------- Probleme ---------- */
{id:'p-kein-ton',cat:'Probleme lösen',t:'Ich höre nichts',k:'kein ton stumm nichts hören problem lautsprecher',wo:'—',
 x:`<ul><li>Einmal ins Programm klicken (Windows weckt den Ton erst nach einem Klick).</li><li>Spuren auf <b>M</b>/<b>S</b> prüfen – ist irgendwo Solo an, hörst du nur diese Spur.</li><li>Lautstärke der Spur und Windows-Lautstärke prüfen.</li><li>Ausgabegerät in Windows prüfen (Kopfhörer/Boxen).</li></ul>`,see:[]},
{id:'p-pfeifen',cat:'Probleme lösen',t:'Es pfeift beim Aufnehmen',k:'pfeifen rückkopplung feedback quietschen',wo:'—',
 x:`Rückkopplung: Mithören ist an und der Ton kommt über Lautsprecher zurück ins Mikro. Kopfhörer benutzen oder 🎧 Mithören ausschalten.`,see:['aufnehmen']},
{id:'p-windows',cat:'Probleme lösen',t:'Windows: „Der Computer wurde geschützt“',k:'windows schutz smartscreen warnung start signiert',wo:'Beim ersten Start',
 x:`Krachkeller ist nicht digital signiert (das kostet Geld). Auf „Weitere Informationen“ → „Trotzdem ausführen“ klicken. Nur beim ersten Start einer neuen ZIP.`,see:[]},
{id:'p-bass',cat:'Probleme lösen',t:'Den Bass hört man kaum',k:'bass leise handy laptop lautsprecher hört man nicht',wo:'—',
 x:`Handy- und Laptop-Lautsprecher geben tiefe Töne kaum wieder. Mit Kopfhörern oder Boxen prüfen. Für mehr Durchsetzung: beim Bass die Mitten anheben oder ein Preset mit mehr Biss wählen.`,see:['eq']},
{id:'p-voll',cat:'Probleme lösen',t:'„Alle Pattern-Plätze sind voll“',k:'pattern voll plätze 26 kein platz',wo:'—',
 x:`Jede Spur hat 26 Patterns (A–Z). Nicht benutzte Patterns leeren (blauer Strich fehlt) oder ähnliche Takte zu einem Pattern zusammenlegen.`,see:['editor-patterns']},
{id:'p-anderer-pc',cat:'Probleme lösen',t:'Projekt auf einem anderen PC öffnen',k:'anderer pc rechner übertragen kit fehlt sound fehlt',wo:'—',
 x:`.krach-Datei kopieren und öffnen – eigene Percussion-Sounds und Instrumente stecken drin und werden automatisch übernommen. Importierte <b>Drum-Kits</b> musst du auf dem anderen PC einmal importieren; bis dahin spielt das Studio-Kit.`,see:['speichern']},

/* ---------- Begriffe ---------- */
{id:'begriffe',cat:'Begriffe erklärt',t:'Kleines Musik-Wörterbuch',k:'begriffe glossar bpm takt 16tel pattern powerchord palm mute ghost note velocity stems midi latenz kompressor eq daw',wo:'—',
 x:`<dl><dt>BPM</dt><dd>Schläge pro Minute – das Tempo.</dd><dt>Takt</dt><dd>4 Schläge (1-2-3-4). Ein Kästchen in der Spur.</dd><dt>16tel</dt><dd>Ein Viertel eines Schlags – eine Spalte im Editor.</dd><dt>Pattern</dt><dd>Ein Takt Noten, wiederverwendbar (A–Z).</dd><dt>Powerchord</dt><dd>Akkord aus Grundton und Quinte – Punk/Rock-Standard.</dd><dt>Palm Mute (PM)</dt><dd>Saiten mit dem Handballen gedämpft – kurz, fett, „chug“.</dd><dt>Ghost Note</dt><dd>Ganz leiser Zwischenschlag.</dd><dt>Lautstärke / Velocity</dt><dd>Wie hart ein Schlag gespielt wird.</dd><dt>Stems</dt><dd>Einzelspuren als Audio-Dateien.</dd><dt>MIDI</dt><dd>Noten-Daten ohne Klang – jedes Programm kann sie lesen.</dd><dt>Latenz</dt><dd>Verzögerung zwischen Spielen und Hören.</dd><dt>Kompressor</dt><dd>Gleicht laut und leise aus.</dd><dt>EQ</dt><dd>Klangregler für Bässe, Mitten, Höhen.</dd><dt>Master</dt><dd>Die Summe aller Spuren.</dd></dl>`,see:[]},
];

/* ---------- Suche ---------- */
const norm=s=>String(s).toLowerCase().replace(/<[^>]+>/g,' ').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[^a-z0-9#+ ]/g,' ');
const STOP=new Set('ich du er sie es wir ihr man wie wo was wann warum geht gehts kann koennen konnen mach mache machen will moechte mochte bitte der die das den dem des ein eine einen einem einer und oder mit zu zum zur im in am an auf fuer von vom ist sind wird werden hat habe haben mein meine meinen mir mich dich nicht kein keine so auch noch mal finde finden gibt es ueber unter bei aus nach wenn dann'.split(' '));
function helpSearch(q){
  const words=norm(q).split(/\s+/).filter(w=>w.length>1&&!STOP.has(w)); if(!words.length) return [];
  const stem=w=>w.length>5?w.slice(0,w.length-2):w;
  const res=[];
  for(const h of HELP){ const T=norm(h.t), K=norm(h.k), X=norm(h.x+' '+h.wo); let sc=0, hits=0;
    for(const w0 of words){ const w=stem(w0); let s=0; if(T.includes(w)) s+=10; if(K.includes(w)) s+=6; if(X.includes(w)) s+=1+Math.min(4,X.split(w).length-2); if(s){ hits++; sc+=s; } }
    if(hits) res.push([sc+(hits===words.length?100:0),h,hits]); }
  const all=res.filter(r=>r[2]===words.length);
  return (all.length?all:res).sort((a,b)=>b[0]-a[0]).slice(0,25).map(r=>r[1]);
}
/* Welches Thema passt zum Bereich, in dem man gerade ist? */
function contextTopic(){
  const tr=selTrack();
  if(UI.tab==='kasten') return 'baukasten'; if(UI.tab==='mixer') return 'mixer'; if(UI.tab==='master') return 'master';
  if(UI.tab==='sound') return tr&&tr.type==='drums'?'kit':(tr&&(tr.role==='guitar'||tr.role==='bass')?'amp':'presets');
  if(!tr) return 'start';
  return {drums:'drums',guitar:'gtr',bass:'bass',sampler:'sampler',audio:'aufnehmen'}[tr.type]||'start';
}
function openHelp(topic){
  openModal(`<h1>Hand<b>buch</b></h1>
  <div class="tool"><input type="text" id="hSearch" placeholder="Suchen – z. B. „Palm Mute“, „Aufnahme zu spät“, „Rassel“, „lauter“" style="flex:1;min-width:260px;font-size:15px;padding:8px 10px"><span class="pdesc" style="margin:0">Version ${esc(typeof APP_VERSION!=='undefined'?APP_VERSION:'?')}</span><button id="helpUpd">🔄 Nach Updates suchen</button></div>
  <div class="hwrap"><nav id="hNav"></nav><article id="hBody"></article></div>`);
  const nav=$('#hNav');
  for(const c of HELP_CATS){ nav.appendChild(el('div','hcat',esc(c))); for(const h of HELP.filter(x=>x.cat===c)){ const a=el('a','',esc(h.t)); a.dataset.id=h.id; a.onclick=()=>show(h.id); nav.appendChild(a); } }
  const show=id=>{ const h=HELP.find(x=>x.id===id)||HELP[0];
    $('#hBody').innerHTML=`<div class="hcrumb">${esc(h.cat)}</div><h2>${esc(h.t)}</h2>${h.wo&&h.wo!=='—'?`<p class="hwo">📍 <b>Wo:</b> ${esc(h.wo)}</p>`:''}<div class="htext">${h.x}</div>${(h.see||[]).length?`<p class="hsee">Siehe auch: ${h.see.map(s=>{const o=HELP.find(x=>x.id===s);return o?`<a data-go="${o.id}">${esc(o.t)}</a>`:'';}).join(' · ')}</p>`:''}`;
    $('#hBody').querySelectorAll('[data-go]').forEach(a=>a.onclick=()=>show(a.dataset.go));
    nav.querySelectorAll('a').forEach(a=>a.classList.toggle('on',a.dataset.id===h.id)); $('#hBody').scrollTop=0;
    const on=nav.querySelector('a.on'); if(on) on.scrollIntoView({block:'nearest'}); };
  const search=()=>{ const q=$('#hSearch').value.trim(); if(!q){ show(topic||'start'); return; }
    const r=helpSearch(q); const B=$('#hBody');
    B.innerHTML=`<div class="hcrumb">Suche</div><h2>${r.length} Treffer für „${esc(q)}“</h2>`+(r.length?r.map(h=>`<div class="hres" data-go="${h.id}"><b>${esc(h.t)}</b><small>${esc(h.cat)}${h.wo&&h.wo!=='—'?' · 📍 '+esc(h.wo):''}</small><span>${esc(norm(h.x).slice(0,0))}${esc(h.x.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,150))}…</span></div>`).join(''):'<p>Nichts gefunden. Versuch ein anderes Wort – oder schau links im Inhaltsverzeichnis.</p>');
    B.querySelectorAll('[data-go]').forEach(a=>a.onclick=()=>show(a.dataset.go)); };
  $('#hSearch').oninput=search; setTimeout(()=>$('#hSearch').focus(),50);
  $('#helpUpd').onclick=()=>{ closeModal(); checkUpdate(true); };
  show(topic||'start');
}
