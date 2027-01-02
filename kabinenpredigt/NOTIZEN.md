# Kabinenpredigt – Notizen (offene Punkte)

**LEITSATZ NR. 1 (Jascha, 30.12.2026, 22:03): Die Spieler reagieren auf den Ball, nie der Ball auf die Spieler.** Der Ball hat Gewicht, Drall und Luftwiderstand und folgt nur der Physik, bis ihn etwas berührt.

## Noch umsetzen

### Torwart lockt das Pressing (Stand 1.48.3)
- „Auto“ lockt noch zu oft.
- Kopplung an die Taktik des Gegners: Locken lohnt sich nur, wenn der Gegner wirklich presst. Das heißt hohe Pressinglinie und hohe Intensität, am besten mit Manndeckung oder mannorientiert.
- Steht der Gegner nur halbhoch oder läuft er mit 1–2 Spielern an, wird nicht gelockt. Dann ist der Torwart ein ganz normaler Kombinationsspieler.

## 3D-Referenz-Fahrplan (Reihenfolge)
1. Komplette TV-Übertragung oder möglichst lange Ausschnitte. Daraus: Kameras, Einstellungsdauer, Schnitte, Zeitlupen, Einblendungen und ein Realismus-Check der Simulation (Tempo, Abstände, Laufwege).
2. Torhüterparaden: Hechtsprung, Fußabwehr, Faustabwehr, Fangen, 1 gegen 1.
3. Elfmeter, danach ein komplettes Elfmeterschießen mit Kameras, Anlauf, Torwart und Mannschaften am Mittelkreis.
4. Torjubel, möglichst viele verschiedene.
5. Ecken und Freistöße mit Nahaufnahmen, damit es keinen 30-Sekunden-Stillstand gibt.
6. Einlaufen und Rituale: Tunnel, Aufstellung, Handshake, Anstoß.

## Geplant: 3D-Modus
- Three.js mit zwei Grafikstufen: Handy (Samsung Galaxy A23) und PC als .exe
- Spielstand-Austausch per Export-Datei über WhatsApp
- Motion Capture oder Fotorealismus, falls Netzwerkzugriff erlaubt ist
- Physik für Tornetze, Eckfahnen und Fahnen der Schiedsrichterassistenten
- Möglichst viele echte TV-Kameraperspektiven plus Nahaufnahmen
- TV-Modus im Querformat: Menü ausgeblendet, nur Zeit und Spielstand, dazu Einblendungen bei Tor, Karte und Wechsel
- Zeitlupen und Wiederholungen, Einlaufen, Jubel, Stadion und Fans, Elfmeter, VAR, Abseitslinie
- Nettospielzeit und Grundtempo bleiben gleich

## Erkenntnisse Schritt 1 (TV-Übertragung, Stuttgart – Frankfurt, DFB-Pokal-HF 2023, komplett vermessen)
- 487 Einstellungen in rund 109 Minuten. Median 7 s, die Hälfte liegt zwischen 3,7 und 16 s, jede zehnte ist länger als 35 s.
- Die Führungskamera (hoch, seitlich, folgt dem Ball, zeigt rund 40–50 m) läuft etwa 78 % der Zeit. Median 11 s am Stück, lange Ballbesitzphasen auch 40–60 s.
- Weitere Einstellungen: halbnah etwa 14 %, nah etwa 8 %. Typen: Spieler-Großaufnahme nach Fouls und Chancen, Trainer und Bank, Fans, Schiedsrichter mit Spielern, flache Kamera hinter dem Tor, verletzter Spieler, Schönbilder wie Stadion oder Mond.
- Zeitlupen werden mit einem Wischer im Wettbewerbslogo (DFB-Pokal) ein- und ausgeleitet, meist 1–3 Perspektiven. Danach geht es zurück zur Führungskamera, oft bei der Spielfortsetzung.
- Einblendungen: Ergebnisanzeige oben links (Logo, Spielzeit, Heim, Stand, Gast). In der Nachspielzeit bleibt 90:00 stehen, daneben läuft ein zweiter Zähler (z. B. 5:30) und die angezeigte Nachspielzeit (+5).
- VAR-Ablauf: Der Assistent hebt die Fahne, der Schiedsrichter hält die Hand am Ohr, es folgen Wiederholungen. Bei der Überprüfung erscheint ein eigenes Layout: groß die Szene, klein daneben der Schiedsrichter am Monitor und der Video-Raum.
- Taktik-Abgleich, Simulation gegen Studie (Travassos et al. 2019: Spielraum aller Feldspieler rund 38 m lang und 43 m breit): Simulation 38,6 m lang ✓ und 50,2 m breit, also etwa 7 m zu breit, weil die Flügel zu nah an der Linie kleben.
- Teamform in der Simulation: mit Ball 33 m lang und 49 m breit, gegen den Ball 30 m lang und 35 m breit.
- Schiedsrichter: Abstand zum Ball in der Simulation Ø 18,8 m, real etwa 19,5 m ✓. Aber kein echtes Diagonalsystem, er hält immer denselben seitlichen Versatz. Standardpositionen (Ecke, Freistoß, Abstoß) sind nicht ausgearbeitet.

### Alle 6 Spiele (Schnitterkennung im Schnelldurchlauf)
| Spiel | Sender | Einstellungen | Minuten | Median Einstellung | Anteil Totale (grob) |
|---|---|---|---|---|---|
| Stuttgart – Frankfurt 2023 | DFB/ARD | 487 | 109 | 7,1 s | 78 % |
| Man Utd – Liverpool 2024 (n.V.) | FA Cup | 454 | 136 | 7,6 s | ~85 % |
| Man City – Man Utd 2024 (i.E.) | Community Shield | 410 | 111 | 7,2 s | 78 % |
| Bayern – Heidenheim 2019 | DFB/ARD | 423 | 105 | 9,6 s | 71 % |
| Deutschland – Brasilien 2014 | FIFA-Weltbild | 358 | 112 | 10,2 s | 74 % |
| Dortmund – Bayern 2012 | DFB/ARD (inkl. Pokalübergabe) | 378 | 131 | 11,4 s | 53 % |

- Trend: Moderne Übertragungen (2023/24) schneiden schneller, rund 7 s je Einstellung, ältere (2012–2014) rund 10–11 s.
- Zeitlupen-Wischer: DFB-Pokal-Logo, FA-Cup-Logo bzw. Vereinswappen, Community Shield mit Achteck-Grafik.
- VAR-Abseits (FA Cup): Standbild, Bereich hinter der Linie abgedunkelt, zwei Linien (Angreifer rot, Verteidiger blau), Schild „OFFSIDE“. Daneben klein der Schiri und ein großes VAR-Logo. Auf der Stadion-Bande steht „Checking goal“.
- Nachspielzeit: Der vierte Offizielle hält die Tafel hoch (Großaufnahme), dann folgt die Einblendung.
- Wechsel: an der Mittellinie mit viertem Offiziellen und Tafel, die Spieler warten, der Assistent steht dabei.
- Ecken: Nahaufnahme des Schützen beim Ballhinlegen an der Eckfahne, Kamera hinter dem Tor.
- Weltbild 2014: Stadion-Luftbild, Aufstellungsgrafik, Nationalhymnen.

### Schiri- und Assistenten-Gesten (Vorlage für 3D, nach Nutzer-Beschreibung und IFAB-Regel 5/6)
- **Assistent:**
  - Fahne hoch, dann nach vorn halten und auf der Linie stehen bleiben: Abseits.
  - Fahne nach vorn, Richtung Tor: Abstoß.
  - Fahne zur Eckfahne: Ecke.
  - Fahne seitlich nach rechts oder links: Einwurf für die Seite, in die sie zeigt.
  - Fahne hoch und wedeln, dann zur Seite: Foul bzw. Freistoß für die Seite.
  - Fahne waagerecht mit beiden Händen über dem Kopf: Wechsel.
- **Schiedsrichter:**
  - Ausgestreckter Arm in Spielrichtung: direkter Freistoß.
  - Arm senkrecht hoch: indirekter Freistoß.
  - Beide Arme nach vorn: Vorteil.
  - Auf den Punkt zeigen: Elfmeter.
  - Zur Eckfahne: Ecke.
  - Zum Torraum: Abstoß.
  - Karte hoch, dabei vom Spieler weg: Gelb oder Rot.
  - Hand am Ohr: VAR-Check.
  - Rechteck in die Luft zeichnen: Review am Monitor.
  - Nach einem Tor: Pfiff und Arm zur Mittellinie.
- **Laufweg Schiedsrichter:** Diagonalsystem, rund 15–25 m vom Ball. Bei Ecken steht er an der Strafraumkante bzw. am langen Pfosten, bei Freistößen an der Mauer.

## Schritt 2: Torhüterparaden (laufend)
### Video 1: „Die Wand – Prime Manuel Neuer“ (Zusammenschnitt, 6:39)
- **Grundstellung beim Schuss:** kleiner Stellschritt, Gewicht nach vorn, Hände auf Hüfthöhe, steht auf der Winkelhalbierenden.
- **Hoher Ball:** Abdruck mit dem Bein auf der Ballseite, Körper waagerecht gestreckt, die obere Hand lenkt ab (oft einhändig über oder neben das Tor).
- **Kopfball aus kurzer Distanz:** Reflexsprung nach oben, einhändig gefaustet oder abgelenkt, danach landet er auf der Seite.
- **Flacher Ball:** schnelles Abtauchen zur Seite, Hände zuerst, der Ball wird nach außen abgewehrt.
- **Nah am Pfosten:** Bein oder Fuß als Block (Fußabwehr), Körper als Wand.
- **1 gegen 1 (z. B. gegen Barça):**
  - Er kommt raus, bleibt lange aufrecht und macht sich breit.
  - Erst spät geht er runter, mit dem Spreizsprung bzw. dem Block auf ein Knie: ein Bein ausgestreckt, die Arme weit, der Oberkörper aufrecht.
- **Libero:** Oft steht er weit vor dem Strafraum und klärt mit dem Fuß, per Kopf oder mit Grätsche.
- **Nach der Parade:** schnell wieder auf den Beinen, dirigiert die Abwehr, gestikuliert, spielt manchmal sofort ab.

### Video 2: „Was Manuel Neuer 2014 gemacht hat …“ (Analyse mit Statistik, WM 2014)
Hinweis des Nutzers: 2014 war Neuer der Vorreiter, heute können das alle Spitzentorhüter. Das ist also das Standard-Repertoire eines modernen Torwarts; wie gut er es kann, hängt von seinen Werten ab.
Zahlen aus dem Video, zur Einordnung (Stand 2014, noch gegen die Simulation prüfen):
- Fangquote: Neuer hielt 79 von 83 Schüssen aufs Tor (95 %), das war Spitze bei dieser WM.
- Abgedeckte Fläche (Heatmap): Die meisten Torhüter decken 15–20 % des Spielfelds ab, Buffon 23 %, Neuer 30 %.
- Klärungen außerhalb des Strafraums: normale Torhüter 0–2 im ganzen Turnier, Neuer ein Vielfaches (allein gegen Algerien mehr als die anderen insgesamt).
- Lange Bälle: Ein normaler Torwart spielt 80–120 pro Turnier, rund 12–17 pro Spiel, davon kommen 45–55 % an. Neuer spielte 187 bei 68 % Quote.
- Kurzpässe: Neuer gehörte zu den genauesten 5 % aller Spieler.
- Folgen für die Mannschaft: Die Abwehr steht höher, das Mittelfeld schiebt nach vorn, der Gegner schließt aus schlechteren Positionen ab.

### Video 3: Torwart-Training „1 gegen 1 wie Neuer“ (Bewegungslehre)
- **Grundhaltung:** tiefer Schwerpunkt, Arme auf Hüfthöhe und locker, den Körper nie wegdrehen, Spannung halten.
- **Annähern:** in kleinen Schritten seitlich bzw. dem Stürmer folgend, nicht spekulieren, sondern reagieren.
- **Schuss aus 3–7 m:** stehen bleiben, wenn er schießt (Set-Position), dann reagieren.
- **Schuss aus 1–3 m:** mit kleinen Schritten folgen, dann ein Block mit Bein und Körper, damit kein Tunnel möglich ist.
- **Stürmer will umspielen:** mit kleinen Schritten mitgehen und auf den richtigen Moment zum Zugreifen warten.
- **Zu langer Steilpass:** Wenn er sicher zuerst am Ball ist, sprintet er raus und nimmt den Ball sicher auf bzw. wirft sich drauf.

### Video 4: ter Stegen – Pässe (Zusammenschnitt 2024, Taktikkamera, 10 min)
- Die Pässe kommen meist von der Strafraumkante oder davor, aus dem laufenden Spiel und nicht vom Abstoß.
- Typen:
  - flacher, scharfer Pass durch die erste Pressinglinie ins Mittelfeld
  - gechippter Diagonalball über das Pressing auf den ballfernen Flügel oder den Stürmer, 40–60 m, kommt genau in den Lauf
  - kurzes Klatschenlassen unter Druck
- Flugzeit langer Chip: grob 2–3 s, flache Kurve, der Ball wird direkt verarbeitet.
- Regel des Nutzers für die Simulation:
  - Unbedrängter Chip auf den Außenverteidiger: kann jeder bessere Torwart (langer Pass ab etwa 60).
  - Der weite, präzise Chip über das Pressing hinweg in den Lauf: nur Weltklasse (langer Pass ab etwa 80, dazu Übersicht).
  - Darunter: mehr Fehlpässe bzw. der Ball landet beim Gegner oder im Aus.

### Video 5 + 6: Paraden-Zusammenschnitte („Unmöglichste Paraden“, „100 Legendary Saves“)
- **Doppelparaden** sind häufig: erst die Parade (oft am Boden oder per Fuß), dann blitzschnell aus dem Liegen hochkommen und die zweite Parade (z. B. De Gea, Alisson).
- **Fingerspitzen-Parade in den Winkel:** voll gestreckter Hechtsprung, die obere Hand lenkt den Ball an die Latte, über die Latte oder um den Pfosten.
- **Abgefälschte Schüsse:** Der Torwart muss im Flug umsteuern, oft per Fuß oder Bein.
- **Auf der Linie:** Er kratzt den Ball von der Linie oder holt ihn zurück. Danach gibt es oft den Torlinien-Check, und der Schiri schaut auf die Uhr.
- **Gewühl im Strafraum:** mehrere Paraden hintereinander, Blocks mit dem Körper.
- **Schnitt nach der Parade:** Großaufnahme Torwart (Faust, Zeigefinger, Schrei), Schütze mit den Händen am Kopf, Fans mit den Händen am Kopf, dann die Zeitlupe von vorn bzw. von hinter dem Tor.

### Video 7: Alisson im 1 gegen 1 (Technik-Analyse)
- **Grundposition bei Steilpässen:** steht hoch, damit er schneller rauskommt.
- **Rauskommen oder bleiben:**
  - Steht ein Verteidiger zwischen ihm und dem Stürmer: bleiben, damit es keine Abstimmungsfehler gibt. Der Verteidiger drängt den Stürmer nach außen.
  - Kommt der Stürmer von schräg außen: bleiben, das Tor ist schon klein, und sonst droht der Querpass in die Mitte.
  - Kommt der Stürmer näher: jetzt raus und den Winkel verkürzen.
- **Slide-Block:** Er rutscht kontrolliert quer in die Schussbahn, nicht in den Stürmer. Das vordere Bein ist das Schild, das hintere Bein angewinkelt, die Handflächen nach vorn, die Brust aufrecht.
- **Stürmer will umspielen:** Der Torwart geht mit. Der Auslöser zum Zugreifen ist, dass der Stürmer den Ball nicht voll kontrolliert. Zu früh heißt vorbei, zu spät heißt Foul.
- **Lesen:** Er achtet auf Hüfte, Standbein und Körperhaltung des Schützen (offene Hüfte heißt langes Eck). Er lässt das hintere Bein stehen, die Arme sind weit offen.
- **Spreizblock frontal:** so groß wie möglich machen. Schwäche: Er ist fast im Sitzen, kommt schwer wieder hoch, ist leicht zu umkurven, und durch die Beine ist eine Lücke.
- **Für die Simulation:**
  - Bei Stürmern von schräg außen oder mit einem Verteidiger dazwischen bleibt er drin. Der zweite Fall ist schon so umgesetzt.
  - Bei der Wahl zwischen Block und Spreizblock gilt: Gegen Dribbler ist das Umkurven wahrscheinlicher, gegen Schützen der Tunnel.

### Video 8: „How to Catch Crosses“ (Pickford, Onana, Maignan; Spielszenen mit Erklärung)
- **Ball im Zentrum:** Je weiter der Ball weg ist, desto höher steht der Torwart, er rückt mit der Abwehr auf.
- **Ball auf dem Flügel:**
  - Bei einer reingedrehten Flanke steht er näher an der Linie.
  - Bei einer rausgedrehten weiter draußen.
  - Grundregel: auf Höhe des Elfmeterpunkts, dann sind die Wege nach vorn und hinten gleich lang.
  - Stehen viele am langen Pfosten, steht er eher hinten.
- **Haltung:** Ist der Ball nah, steht er tief und sprungbereit für einen Schuss. Kann nicht geschossen werden, steht er groß und aufrecht, das soll Präsenz zeigen. Der Körper steht im 45°-Winkel, also weder zur Eckfahne noch zum Mittelkreis gedreht.
- **Entscheidung, sobald die Flanke den höchsten Punkt erreicht:**
  - Landet sie im Fünfmeterraum: immer kommen.
  - Außerhalb, aber höchstens 3 Schritte entfernt: kommen.
  - Sonst: zurück ins Tor (außer er ist sehr sicher).
- **Weg:** auf direktem Weg mit Kreuz- oder Seitschritten, mit Schwung absprengen (einbeinig), Arme hochreißen, den Ball am höchsten Punkt nehmen.
- **Fangen:** wenn er mit beiden Händen rankommt. Danach geht es schnell weiter: rollen, werfen oder Dropkick, oft als Konterstart.
- **Faust einhändig:** wenn er nur noch eine Hand an den Ball bekommt (Gedränge, falsch eingeschätzt, Ball zu weit).
- **Faust beidhändig:** in Reichweite, aber unsicher (Nässe, Gedränge). Der Ball muss weit weg und nicht zum Gegner gefaustet werden.
- **Nach dem Fangen:** Großaufnahme vom Torwart mit Ball, er schaut sich um und beruhigt das Spiel oder leitet sofort ein.

### Video 9: „Top 10 Fernschuss-Tore der Bundesliga-Geschichte“ (ZDF)
- **Torwart chancenlos bei Fernschüssen in den Winkel:** Er streckt sich, aber der Ball ist vorbei. Aufprall und Ballflug sieht man oft in der Zeitlupe von hinter dem Netz (Netzkamera).
- **Torwart erwischt** (Tzavellas aus 73 m, „dank Neuer-Fehler“): Der Torwart steht weit vor dem Tor, rennt zurück, kommt nicht mehr ran. Danach Großaufnahme vom Torwart, der fassungslos zurückschaut. Das ist das Risiko des mitspielenden Torwarts.
- **Schnittfolge nach einem Tor:** jubelnder Schütze (Großaufnahme), ratloser Torwart bzw. Trainerreaktion, dann Zeitlupe aus 2–3 Perspektiven (Totale, hinter dem Tor, Netzkamera).
- **Noch ohne eigenes Video-Beispiel** (aus dem allgemeinen Fußballwissen): Fingerspitze dran, aber der Ball geht trotzdem rein. Dabei wird der Ball leicht abgelenkt, die Flugbahn ändert sich minimal, er trifft z. B. den Innenpfosten und geht rein. In der Simulation wäre das ein eigenes Ereignis („Torwart noch dran“, z. B. für Bericht und Ticker).

### Videos 10 + 11: „Top-Tore der Bundesliga 2025/26 und 2023/24“ (ZDF-Sportstudio)
- **Tor-Typen:**
  - Fernschüsse in den Winkel
  - Freistöße über die Mauer (z. B. Grimaldo; der Torwart fliegt zu spät, die Mauer springt hoch)
  - Fallrückzieher bzw. Seitfallzieher nach einer Flanke
  - Volleys aus dem Rückraum
  - Lupfer über einen herauslaufenden Torwart
  - Solos durch mehrere Gegner
  - Hackentrick
  - Kombinationstore mit Direktspiel
- **Schöne Tore haben fast immer** eine besondere Schusstechnik (Volley, Drehschuss, Fallrückzieher, Schlenzer) oder einen besonderen Weg zum Tor (Solo, Doppelpass-Kette).
- **Bildfolge:**
  1. Totale bis zum Abschluss
  2. Großaufnahme Schütze mit Namenseinblendung (Name, Spiel, Datum)
  3. Jubel (Sprint zur Eckfahne bzw. Kurve, Mitspieler springen drauf)
  4. Zeitlupe aus der Perspektive hinter dem Tor bzw. der Netzkamera, oft mit dem Ballflug in den Winkel
- **Für die Simulation:** Schusstechnik als eigenes Merkmal (Volley, Fallrückzieher, Lupfer, Schlenzer, Vollspann) für Ticker, Bericht und 3D-Animation, abhängig von Ballhöhe, Lage und Technik des Schützen. Dazu ein „Tor des Monats“-Kandidat bei besonders schweren Toren (wenig xG, hohe Technik).

### Video 12: „Unglaubliche Torwartfehler“ (Zusammenschnitt, 9 min)
Fehlertypen (selten, aber sie gehören dazu; die Häufigkeit hängt an Konzentration, Nerven, Ballsicherheit und Fitness, dazu Wetter und Druck):
- **Ball rutscht durch:** Der Torwart ist schon unten, der leichte Schuss geht unter dem Körper oder durch die Hände (Tunnel) ins Tor. Danach liegt er auf den Knien, Hände am Kopf.
- **Fangfehler:** Der Ball springt ihm aus den Händen vor die Füße des Stürmers (Abpraller, z. B. Karius im CL-Finale).
- **Fehlpass oder Abschlag zum Gegner:** Ein kurzer Pass im Aufbau landet beim Stürmer, oder der Abschlag trifft einen Gegenspieler bzw. es wird geblockt (Lloris).
- **Zu weit draußen und überlupft** bzw. aus der Distanz erwischt (Tzavellas gegen Neuer).
- **Herauslaufen verschätzt:** Er kommt raus, der Stürmer ist zuerst dran, das Tor ist leer.
- **Rückpass unterschätzt:** Der Ball verspringt oder die Annahme ist zu lang, der Stürmer spritzt dazwischen.
- **Flanke verfehlt:** Er greift oder faustet ins Leere, der Ball fällt hinter ihm runter.
- **Ins eigene Tor abgelenkt,** z. B. vom Pfosten an den Rücken.
- **Bildfolge danach:** Großaufnahme Torwart (Kopf hängen, Hände vors Gesicht), Mitspieler trösten ihn bzw. klatschen ab, Zeitlupe aus mehreren Perspektiven, oft in Superzeitlupe.
- **Für die Simulation:** Ein Teil davon existiert schon (Fehleinschätzung beim Ablaufen, Abpraller). Neu wären Durchrutscher, Fehlpass im Aufbau unter Druck, Rückpass-Patzer und Flankenfehler, alles selten und abhängig von den Werten. Im Ticker und Bericht würde es als „Torwartfehler“ erscheinen.

## Schritt 3: Elfmeter und Elfmeterschießen
### Regeln (Nutzer, deckt sich mit IFAB-Regel 14)
- **Torwart:** Bis der Ball getreten ist, steht er auf der Linie zwischen den Pfosten, mit mindestens einem Fuß auf oder über der Linie, also nicht davor. Er darf sich auf der Linie bewegen.
  - Steht er davor und der Ball geht nicht rein: Wiederholung.
  - Geht der Ball trotzdem rein: Tor zählt.
- **Alle anderen Spieler:** außerhalb des Strafraums und des Teilkreises, hinter dem Ball, bis der Ball gespielt ist.
  - Verteidiger läuft zu früh rein und klärt bzw. verhindert das Tor: Wiederholung.
  - Angreifer läuft zu früh rein und trifft im Nachschuss (nur bei Elfmetern im Spiel): Tor zählt nicht, indirekter Freistoß für die Verteidiger.
  - Im Elfmeterschießen gibt es keine Nachschüsse.
- **Stand der Simulation:**
  - Beim Elfmeter im Spiel stehen bereits alle am Strafraumrand.
  - Zu frühes Reinlaufen und Torwartvergehen fehlen noch. Das wird selten, ist aber möglich, abhängig von Disziplin und Nerven.
  - Im Elfmeterschießen kommen bisher nur Treffer, Parade, Pfosten und vorbei vor. Wiederholungen fehlen.

### Elfmeterschießen: Ablauf aus 3 Videos (WM 2026 PAR–GER Sportschau, CL ATM–RMA DAZN, EM 2016 GER–ITA)
1. **Nach dem Abpfiff der Verlängerung:** Mannschaftskreise um Trainer und Stab, Ansprache, Wasser, Massage, Krämpfe (EM 2016: Kreis auf dem Rasen aus der Vogelperspektive).
2. **Schiri mit beiden Kapitänen:** Münzwurf für das Tor (welche Kurve) und für die Reihenfolge, dabei die Assistenten.
3. **Mannschaften am Mittelkreis:** Arm in Arm in einer Linie, die Torhüter getrennt (der eine am Strafraum, der andere wartet), der Schiri an der Strafraumgrenze bzw. am Elfmeterpunkt, ein Assistent auf der Torlinie am Pfosten (prüft, ob der Ball drin ist und ob der Torwart zu früh von der Linie geht).
4. **Pro Schuss** (etwa 30–60 s Sendezeit):
   - Schütze geht allein vom Mittelkreis zum Punkt (Totale bzw. von hinten).
   - Schiri gibt ihm den Ball bzw. der Schütze nimmt ihn, legt ihn hin und richtet ihn aus (Großaufnahme Hände und Ball).
   - Torwart auf der Linie: hüpft, streckt sich, Arme breit, wischt mit dem Fuß über die Linie, manchmal Psychospielchen (Großaufnahme).
   - Schütze geht ein paar Schritte zurück, nimmt Anlauf (Großaufnahme Gesicht, durchatmen).
   - Pfiff, Schuss aus der Kamera hinter dem Schützen (Torwart, Tor und Ball im Bild) bzw. hinter dem Tor.
   - Reaktion: Jubel des Schützen zur Kurve oder zu den Mitspielern bzw. Enttäuschung (Hände vors Gesicht, Trikot übers Gesicht). Der Torwart jubelt nach einer Parade mit Faust und Schrei.
   - Zeitlupe aus 1–2 Perspektiven.
   - Weitere Schnitte: Trainer, Bank und Fans (beten, Hände gefaltet, Hände vorm Mund), Mitspieler am Mittelkreis.
5. **Einblendung:** Elfmeter-Tabelle unten links mit Flaggen bzw. Wappen, Spielstand und pro Schütze einem Kreis (Treffer grün bzw. Haken, Fehlschuss rotes X, offene Schüsse als Nummern 1–5), dazu ein „Penalties“-Banner.
6. **Nach dem entscheidenden Schuss:** Die Sieger sprinten zum Schützen bzw. Torwart (Jubeltraube), die Verlierer sinken zu Boden und werden von Gegnern getröstet. Danach Hände schütteln, die Sieger laufen zur Kurve, die Fans werden gezeigt.
7. **Kameras:** Totale von der Seite (Mittelkreis und Tor), hinter dem Schützen erhöht, hinter dem Tor, Großaufnahmen Schütze, Torwart und Trainer, Fans, Netzkamera.
8. **Schnittdauer:** Median rund 6 s, also schneller als im Spiel, weil viel Emotion und Großaufnahmen gezeigt werden.

### Für Simulation und 3D
- Ablauf und Wartezeiten wie oben, im 3D-Modus mit Mittelkreis-Formation.
- Torwart: auf der Linie hampeln, Sprung früh oder spät (Reflexe, Ausstrahlung), manchmal bleibt er stehen (Mitte).
- Schütze:
  - Ecke flach, Ecke hoch, Mitte, Panenka (selten, braucht Nerven und Technik)
  - Anlauf mit Stopp (verzögert, bei guten Nerven)
  - Fehlschuss: Parade, Pfosten, Latte, drüber, vorbei
- Druck steigt: ab Schuss 4 und 5 bzw. im K.-o.-Modus zählt der Nervenwert stärker (z. B. „muss treffen“-Situationen).
- Seltene Sonderfälle: Torwart zu früh von der Linie und gehalten, also Wiederholung (VAR prüft das).

### Video: Bounou – Elfmeterkiller (Short, mehrere gehaltene Elfmeter, u. a. WM 2022 gegen Spanien)
- **Vor dem Schuss:**
  - Lächelt den Schützen an, bleibt locker, schaut ihm in die Augen (Großaufnahme Bounou lächelnd, danach Schütze angespannt).
  - Hüpft auf der Linie hin und her, Arme breit, zeigt ggf. in eine Ecke, wischt über die Linie und hält den Schützen hin.
  - Psychospielchen sind erlaubt, solange er auf der Linie bleibt.
- **Beim Schuss:**
  - Bleibt bis zum letzten Moment stehen und schiebt das Gewicht erst beim Ballkontakt.
  - Explosiver Seitsprung flach ins Eck, oft mit beiden Händen oder Unterarm, der Ball wird zur Seite abgewehrt.
  - Aus der Kamera hinter dem Tor schön zu sehen: Er springt erst, wenn der Ball unterwegs ist.
- **Danach:** Jubel mit Faust bzw. Schrei, Mitspieler stürmen auf ihn zu.
- **Für die Simulation:** Merkmal „Elfmeterkiller“ bzw. Elfmeter-Parade abhängig von Reflexen, Antizipation und Nerven. Zusätzlich ein psychologischer Effekt: Der Schütze wird nervöser, die Fehlschussquote steigt leicht, z. B. abhängig vom Charisma bzw. der Ausstrahlung des Torwarts.

## Schritt 4: Torjubel (6 Videos: ZDF Top 10 Bundesliga, Premier League ikonisch, kultige Torjubel, verrückteste Jubel, größte Signature-Jubel, 100+ Signature-Jubel)
### Grundtypen (für jeden Spieler würfelbar, abhängig von Charakter und Torart)
1. **Sprint zur Kurve, Arme ausgebreitet** („Flugzeug“), Mitspieler hinterher, Jubeltraube an der Eckfahne bzw. vor den Fans.
2. **Knierutscher** auf dem Rasen, Arme hoch bzw. Fäuste.
3. **Jubeltraube:** Alle springen auf den Torschützen, teils liegt er unten.
4. **Zeigen:** auf den Vorbereiter, auf das Wappen, auf den Namen bzw. die Nummer am Rücken, in den Himmel (Widmung).
5. **Faust bzw. Schrei,** Trikot küssen (Wappen), Daumen lutschen (Baby-Jubel), Herz mit den Händen.
6. **Salto bzw. Flickflack** (z. B. Sanogo, Aubameyang, Klose), riskant und selten.
7. **Trikot ausziehen** oder über den Kopf ziehen. Folge: Gelbe Karte (Regel!).
8. **Zum Trainer bzw. zur Bank** laufen und mit Ersatzspielern und Staff jubeln.
9. **Eckfahne:** treten, „ausboxen“ oder als Mikrofon nehmen (Cahill, Crouch-Roboter).
10. **Gruppenchoreo:** mehrere Spieler im Sitzen „rudern“, „angeln“, Fotos machen u. Ä.
11. **Signature-Jubel bekannter Spieler** (nur als Vorbild für eigene fiktive Jubel, nicht kopieren): Haaland-Meditation, Ronaldo-„Siu“, Salah-Gebet bzw. Niederwerfen, Bale-Herz, Mbappé verschränkte Arme, Fernandes Hände vorm Ohr, Balotelli „Why always me“, Rashford Zeigefinger an der Schläfe, Grealish Schulterzucken, Palmer Zittern, Hulk-Muskel, Haaland bzw. Lewandowski Faust.
12. **Kein Jubel:** Tor gegen den Ex-Verein, Hände entschuldigend hoch. Außerdem bei hoher Führung bzw. Ergebnistor nur kurz abklatschen, schnell den Ball holen und zurück zur Mittellinie (bei Rückstand: „Ball holen, weiter!“).
13. **Fans:** Spieler springt auf die Werbebande, klettert zum Zaun, Fan-Bad. Folge: Gelbe Karte, wenn er die Ränge bzw. den Zaun betritt.

### Ablauf und Kameras nach einem Tor
- Tor → Torschütze dreht ab und sprintet (Kamera folgt ihm mit Halbtotale bzw. Steadicam) → Jubel bzw. Traube → Gegner enttäuscht (Torwart am Boden, Hände in die Hüften) → Trainer bzw. Bank feiern → Fans jubeln → Zeitlupe aus 2–3 Perspektiven → Rückweg zur Mittellinie, Anstoß.
- Dauer insgesamt etwa 45–75 s Sendezeit bis zum Wiederanpfiff (passt zu unserer Nettospielzeit).
- Einblendung: Torschütze mit Name und Minute, danach Spielstand.

### Für Simulation und 3D
- **Jubel-Repertoire pro Spieler:** 1–2 Standardjubel, wenige mit fester „Signature“ (Persönlichkeit bzw. Ego).
- **Auswahl:**
  - Spielstand: Ausgleich in der Nachspielzeit gibt Ekstase und Sprint zur Kurve.
  - Ergebnistor bei klarer Führung: kurz.
  - Ex-Verein: kein Jubel.
  - Derby: emotionaler.
  - Erstes Tor für den Verein: zum Wappen zeigen.
- **Regelfolgen:** Trikot ausziehen bzw. auf den Zaun klettern bedeutet Gelb.
- **Mitspieler** laufen zum Torschützen (die Nächsten zuerst). Der Torwart jubelt an der eigenen Strafraumgrenze bzw. läuft ein Stück mit.

## Schritt 5: Standards mit Nahaufnahmen (aus Man Utd – Liverpool, FA Cup 2024, Bild für Bild)
### Ecke (Ablauf ca. 15–30 s vom Aus bis zur Ausführung)
1. Ball geht ins Aus: Totale, dann Großaufnahme des Spielers, der die Ecke rausgeholt hat bzw. des Verteidigers, Zeitlupe mit Logo-Wischer.
2. Der Schütze trabt zur Eckfahne, Großaufnahme: legt den Ball in den Viertelkreis und richtet ihn aus (Kamera tief neben der Eckfahne), geht ein paar Schritte zurück.
3. Der Schütze hebt einen Arm (Signal bzw. Variante ansagen).
4. Halbnah im Strafraum: Angreifer und Verteidiger Mann gegen Mann, enges Stehen, Schieben, Blocken.
5. Großaufnahme der Duellpaare, z. B. Van Dijk gegen Lindelöf, Blicke, Hände am Gegner.
6. Torwart: steht auf der Linie, dirigiert, ein Angreifer stellt sich direkt vor ihn.
7. Ausführung aus der Führungskamera bzw. Totale. Häufig eine **kurze Ecke**: Der Ball wird zum nahen Mitspieler gespielt, dann folgt die Flanke aus einem anderen Winkel oder der Ball läuft zurück in den Aufbau.
- Nach einer Parade zur Ecke: Der Torwart steht auf, holt sich den Ball bzw. organisiert die Deckung, Großaufnahme.

### Direkter Freistoß vor dem Strafraum (Ablauf ca. 45–75 s)
1. Foul, Pfiff, der Schiri zeigt die Richtung. Großaufnahme Gefoulter und Foulspieler.
2. Schiri bei den Schützen: Er legt den Ball zurecht, sprüht ggf. Ball- und Mauerposition und schreitet die 9,15 m ab.
3. Zwei Schützen stehen am Ball und besprechen sich, die Hand vor dem Mund (Großaufnahme).
4. **Mauer:** Verteidiger Schulter an Schulter, Hände vor dem Unterleib bzw. hinter dem Rücken. **Angreifer stellen sich in bzw. neben die Mauer** und schieben (Großaufnahme Gerangel).
5. **„Krokodil“:** Ein Spieler liegt quer hinter der Mauer gegen den Schuss unten durch (sehr moderne Variante).
6. Torwart: stellt die Mauer mit Handzeichen, steht im freien Eck.
7. Ausführung aus der Kamera hinter dem Schützen bzw. von der Seite. Die Mauer springt hoch.
8. Danach: Schütze bei Fehlschuss Hände am Kopf, Großaufnahme, Zeitlupe aus 2–3 Perspektiven (Seite, hinter dem Tor, Kamera über bzw. hinter der Mauer).

### Schnitt und Nahaufnahmen (gegen den 30-Sekunden-Stillstand)
- Während jeder Standardvorbereitung 3–6 Großaufnahmen: Schütze, Duellpaare, Torwart, Trainer bzw. Bank, Fans, Zeitlupe der Szene davor.
- Erst kurz vor der Ausführung zurück zur Totale bzw. Führungskamera.

### Für die Simulation
- Bereits vorhanden: Leben in der Unterbrechung (Schieben, Anlauf), Mauer, Freistoß-Aufstellung, Ecken-Varianten (Taktik).
- Neu bzw. verbessern:
  - Angreifer in der Mauer
  - „Krokodil“ hinter der Mauer
  - Spieler vor dem Torwart bei Ecken
  - kurze Ecke häufiger (realistisch etwa jede 4.–5. Ecke)
  - Schütze hebt den Arm
  - Schiri schreitet ab bzw. sprüht (3D)
  - Torwart dirigiert die Mauer
- **Schiri-Position bei Ecken** (Nutzer, mit Standbild aus Man Utd – Liverpool): am Rand des Strafraums, etwa auf Höhe der Strafraumlinie, im freien Raum ohne Spieler, mit guter Sicht auf alle Duelle. Immer in seiner Diagonalhälfte (linker Halbraum, auf beiden Seiten des Feldes); die rechte Seite deckt der Assistent an der Linie ab. Daraus folgt für die Simulation: ein echtes Diagonalsystem für den Schiri, und bei Standards vor dem Tor steht er an der Strafraumgrenze auf seiner Diagonalseite.

## Schritt 6: Einlaufen und Rituale (Pokalfinale 2012, WM-HF 2014, Fan-Video Bayern – BVB 2023, Erklärung des Nutzers)
### Normales Ligaspiel (Bundesliga, so wie der Nutzer es beschreibt und wie es die Intros zeigen)
1. **Tunnel:** Beide Teams stehen nebeneinander, Großaufnahmen der Gesichter, die Einlaufkinder an der Hand, vorn der Schiri.
2. **Einlaufen:** nebeneinander hinter dem Schiri-Gespann aufs Feld, dazu Einlaufmusik bzw. Vereinshymne, Fahnen, Rauch bzw. Choreo auf der Tribüne.
3. **Aufstellen** in einer Reihe an der Mittellinie bzw. vor der Haupttribüne, **einmal nach vorne winken, einmal nach hinten**.
4. **Die Einlaufkinder rennen weg.**
5. **Abklatschen:** Ein Team läuft an der Reihe des anderen und an den Schiris vorbei, alle klatschen sich ab.
6. **Platzwahl:** die Kapitäne mit dem Schiri und den Assistenten am Mittelkreis, Münzwurf, Wimpeltausch, Foto.
7. **Teamkreis:** jede Mannschaft noch einmal im Kreis, kurze Ansprache, dann auf die Positionen.
8. **Anpfiff.**
- **Einblendungen dazwischen:** Aufstellung beider Teams (Formation bzw. Liste mit Nummern und Namen), Trainer, Schiri-Gespann.
- **Großaufnahmen:** Kapitän, Torwart, Stars, Trainer an der Seitenlinie, Fans bzw. Choreo.

### Nur bei besonderen Spielen (Finale, WM, EM, Länderspiel) – nicht in der Liga
- Pokal wird hereingetragen und auf ein Podest gestellt (DFB-Pokal 2012: Schauspielerin mit Pokal, Ballons in Vereinsfarben, Mittelkreis-Banner mit beiden Wappen).
- Nationalhymnen (Spieler in der Reihe, Großaufnahme jedes Gesichts von links nach rechts).
- Ehrengäste begrüßen die Spieler.
- Riesen-Banner im Mittelkreis, Vereins- bzw. Turnierlogos, Feuerwerk, Pyro-Choreo.

### Für 3D bzw. Simulation
- Ablauf 1–8 als Vorspann bei jedem Spiel (überspringbar). Je nach Wettbewerb: Liga mit Einlaufkindern, Pokalfinale bzw. Turnier mit Pokal, Hymnen und Ehrengästen.
- Kapitän macht die Platzwahl, das Ergebnis bestimmt Seite und Anstoß.

## 3D-Entscheidungen (16.12.2026)
1. **Optik:**
   - Handy (A23): stilisiert-realistisch, also so gut, wie das A23 flüssig schafft. Echte Proportionen, Trikots in Vereinsfarben mit Nummern und Namen.
   - PC: so fotorealistisch, wie der aktuelle Rechner des Nutzers es kann (Specs erfragen).
   - Grafikeinstellungen wie im Football Manager: Detailgrad, Schatten, Zuschauer, Kantenglättung, Auflösung, Bildrate, also hoch- und runterstellbar je nach Gerät. Sinnvolle Voreinstellung pro Gerät.
2. **Animationen:**
   - Freie Animationspakete mit erlaubter Lizenz: ja.
   - Torwartparaden, Jubel, Schiri- und Assistentengesten, Standards usw. baue ich selbst nach den gesichteten Videos, mit maximaler Sorgfalt und Realismus.
3. **Integration:**
   - Umschalter 2D/3D im Live-Spiel, der Spielstand bleibt gleich.
   - 3D schaltet auf Querformat. Ein Tipp auf den Bildschirm blendet das Menü ein oder aus.
   - Ohne Menü: reines TV-Bild, nur Zeit und Spielstand plus Einblendungen (Tor, Karte, Wechsel, Nachspielzeit).
   - Mit Menü: zurück zu 2D, Kamera, Tempo, Taktik usw.

## 3D-Etappen
1. Fundament: Stadion, Netzphysik, Spieler spielen die Simulation 1:1 nach, TV-Hauptkamera, Querformat-TV-Modus, Grafikstufen.
2. Spieler lebendig: Animationen, Körpergröße und Statur (mit spielerischer Wirkung), Schiri-Diagonale, Assistenten-Fahnen.
3. TV-Regie: Schnittlogik (ca. 78 % Führungskamera), Großaufnahmen, Zeitlupen mit Wischer, Einblendungen.
4. Torhüter: alle Paradentypen, Fangen und Fausten, Fehler.
5. Momente: Jubel, Standards mit Nahaufnahmen, Elfmeter und Elfmeterschießen, Einlaufen, VAR mit Abseitslinie.
6. PC: .exe, Spielstand-Austausch per Datei (WhatsApp).

## PC des Nutzers („Marke-Eigenbau“)
- Prozessor: Intel Core i5-13600K (14 Kerne / 20 Threads), 32 GB RAM, Windows 11 Pro
- Grafikkarte: NVIDIA GeForce RTX 3060 mit 12 GB VRAM, DirectX 12 Ultimate
- Monitor: 2560×1440 (WQHD)
- Ziel für die PC-Stufe „Ultra“: WQHD mit 60 fps, physikalisch basierte Materialien (PBR), Echtzeit-Schatten, Umgebungsverdeckung (Ambient Occlusion), Bloom, Tiefenunschärfe in Zeitlupen, volle Tribünen mit animierten Zuschauern (Instancing), hochaufgelöste Texturen für Rasen, Trikots und Haut, Spieler mit detaillierten Modellen
- Voreinstellungen: A23 = „Mittel/Niedrig“, PC = „Ultra“, dazu manuell regelbar
- Grundbewegungen (Ballannahme, Pass, Schuss, Laufstil) aus den Lizenzpaketen nach den gesichteten Spielen nachfeilen (Wunsch des Nutzers)

## Leitlinie 3D: Abstand zu großen Konsolenspielen klein halten
1. **Bewegungen:**
   - Berechnete Bewegung: Fuß trifft den Ball, Standbein, Kurvenlage, Kopf zum Ball (inverse Kinematik).
   - Saubere Übergänge zwischen den Bewegungen.
   - Die meiste Mühe in Nahaufnahmen, Zeitlupen, Paraden und Jubel stecken.
2. **Gesichter und Optik:**
   - Spieler aus Bausteinen (Kopf, Hautton, Frisur, Bart) plus Größe und Statur.
   - Großaufnahmen kurz und geschickt gewählt (von hinten mit Name, Profil, halbnah).
   - Am PC leichte Stoff- bzw. Haarbewegung.
3. **Technik:**
   - PC-Version (.exe) mit WebGPU.
   - Realismus vor allem über Licht und Atmosphäre: Flutlicht mit Mehrfachschatten, Abendstimmung, Dunst, Rasen mit Glanz und Mähstreifen, Kamera-Optik (leichte Unschärfe, Handkamera-Wackeln).
4. **Ton:**
   - Dynamischer Stadionsound nach Gefahr der Szene (Raunen, Aufschrei, Torexplosion), Fangesänge, Pfiffe, Schiri-Pfeife.
   - Kein Kommentar (Entscheidung des Nutzers): nur Stadionatmosphäre.
- **Stärken ausspielen:** echte TV-Regie, mitspielende Torhüter und Torwartfehler, realistischer Spielfluss bzw. Taktik, jede Szene entsteht aus der Simulation (keine vorgefertigten Zwischensequenzen).

## Ideen vom 16.12. (nachts)
- **Trikot-Editor (langfristig, FM-artig):** Farben und Stil (Trikot, Hose, Stutzen, Nummernfarbe, Muster wie Brustring/Streifen/Ringel/Schärpe) je Verein im Editor anpassbar, für Heim und Auswärts. Bis dahin pflege ich die Heimtrikots im Vereinsstil in `KITSTYLE` (src3d/l3d.src.js) Etappe für Etappe nach. VfB: weiß/weiß/weiß, roter Brustring vorne und hinten, schwarze Nummern (seit 1.49.1).
- **Befreiungsschläge:** Bisher nur bei freien Bällen im eigenen Strafraum, nach Tacklings tief hinten und als Kopfballabwehr nach Flanken. Fehlt: Spieler am Ball, der unter starkem Druck im eigenen Drittel (v. a. nach Ecken/Standards, Gewühl im Strafraum, schwacher Fuß, kein freier Mitspieler) den Ball weit und hoch rausdrischt, auch bewusst ins Seitenaus. Weite dann 40–60 m statt 25–35 m. Abhängig von Mentalität/Spielaufbau-Einstellung, Technik und Gelassenheit.
- **Balljungen & Mehrballsystem:** In 3D stehen seit 1.49.1 Hütchen mit Ersatzbällen an den Seitenlinien (alle ~18 m) und hinter den Toren, dazu sitzende Balljungen an der Bande (noch statisch). Später (Etappe 5): Geht der Ball weit ins Aus, holt sich der ausführende Spieler bzw. der Torwart den nächsten Ball vom Hütchen oder ein Balljunge wirft ihn zu; der Balljunge holt den alten Ball. Spielt sich auf Zeitspiel/Tempo aus (führende Heimmannschaft: Balljungen langsamer – realistisch, gelegentlich kommentierte Szene). Dazu muss die Simulation den Ersatzball-Weg kennen (heute: `S.outV`, Torwart holt Ball).
- **Spiel lesen (Schiri + Spieler):** Der Schiri läuft nicht nur dem Ball hinterher, sondern dorthin, wo der Ball gleich hinkommt – innerhalb seiner Diagonale (z. B. nach dem Anstoß schon in die Hälfte, in die gespielt wird; bei langem Ball vorauslaufen; beim Seitenwechsel früh rüber). Gehört zu Etappe 2 (Schiri-Diagonale). Spieler genauso: mehr Antizipation – in Räume starten, in die der nächste Pass wahrscheinlich geht (zweite Bälle, Abpraller, Laufwege beim Seitenwechsel), abhängig von Antizipation/Spielintelligenz.
- **Torwart nach Ballgewinn (1.49.2 umgesetzt):** In den ersten ~3 s nach frischem Ballgewinn bleibt der Torwart mind. 4 m hinter dem tiefsten eigenen Feldspieler, danach rückt er allmählich nach (+2 m/s Spielraum); erst ab 6 s darf er sich wieder vor den IV anbieten.
- **Ballphysik → Etappe 2 (Ball & Körper):** In 3D wird der Ball heute linear zwischen den Sim-Frames (0,2 s) verschoben. Neu: echte Flugkurven (Parabel mit Luftwiderstand), Effet/Kurve bei Flanken und Freistößen, Aufsetzer mit Dämpfung, Rollreibung je nach Rasen/Wetter, Spin passend zur Schussart, Ball klebt beim Dribbling am Fuß (Ballkontakte im Schrittrhythmus). Wo nötig, liefert die Simulation Zusatzdaten (Schussart, Effet, Zielpunkt), damit 3D und Sim immer übereinstimmen.
- **Kopfballduelle:** In der Sim schon vorhanden (Kopfball, Sprungkraft, Kraft). In 3D springt bisher nur einer. Etappe 2: beide springen, Körperkontakt, Größe/Statur fließt in Sim und Animation ein.

## 3D Etappe 2 – Stand 1.50.0
Erledigt: rundere Spielermodelle (ovaler Oberkörper mit Rundum-Trikot, Schultern, Ärmel, Hosenbeine, Stutzen, Schuhe, Gesicht ab „Hoch“), Statur aus Kraft, Körpergröße `pHeight(p)` (abgeleitet, nicht gespeichert; im Spielerprofil sichtbar; zählt in Kopfballduellen und bei Flanken), Animationen (Laufzyklus mit Kniebeuge/Oberkörperdrehung, Pass/Schuss mit Kraft nach Ballgeschwindigkeit und starkem Fuß, Ballannahme, Kopfballsprung für alle Beteiligten nach Sprungkraft, Torwart-Bereitschaft und Arme hoch bei hohen Bällen), Ball (Catmull-Rom-Flugkurven, Dribbling mit Ballkontakten am Fuß), Schiri liest das Spiel (Landepunkt/Laufrichtung, Diagonale; Abstand Ø 19,4 m), Handzeichen Schiri (Freistoß-Richtung, Elfmeter, Ecke/Abstoß, Tor, Karten), Fahnenzeichen (Abseits hoch → ins Feld, Einwurf-Richtung, Ecke, Abstoß, Wechsel beide Hände über dem Kopf, Fahne wechselt die Hand).
Offen für Etappe 2b: echte Effet-Kurven (Sim muss Effet liefern), Aufsetzer-Dämpfung, Körperkontakt im Kopfballduell, Gesichter/Frisuren-Vielfalt, Stollen-/Trikotdetails, Balljungen aktiv.

## 3D Etappe 3 – TV-Regie (1.52.0)
Kamera „TV-Regie“ (Standard): im Spiel Führungskamera; Unterbrechungen bekommen Schnittfolgen (Ecke: Schütze nah → hinter dem Tor → Duell im Strafraum → Torwart → Totale; Freistoß vor dem Tor: Schütze, Torwart, Fans, Bank; Freistoß im Feld: Schütze, Schiri; Karte: Schiri, Spieler; Wechsel: Einwechselspieler, Bank). 2,5 s vor der Ausführung immer zurück zur Totale. Tor: Torschütze nah (von vorn), Fans (Heimkurve bzw. Gästeblock), Halbnah, Bank mit jubelndem Trainer, Torwart; Zeitlupe erst nach ~21 s aus zwei Perspektiven (hinter dem Tor, Gegenschuss) mit Wischer in Vereinsfarben. Einblendungen: Wechsel (⬆/⬇), Nachspielzeit (+n), Tor, Karten. Trainer in der Coaching-Zone und Ersatzspieler auf der Bank. Gesichter als Textur.
Offen: VAR-Layout mit Abseitslinie (Etappe 5), Trainer-Gesten bei Fouls.

## 3D Etappe 4 – Torhüter (1.53.0)
Paradentypen aus dem Ball-Ankunftspunkt (Frame zur Ereigniszeit) relativ zum Torwart: Fangen flach (in die Knie, Ball vor dem Körper aufnehmen), Fangen hoch, Ausfallschritt (bis 1,2 m), Flugparade (bis 2,4 m seitlich, Körper legt sich in die Luft, Höhe nach Ballhöhe, Arme gestreckt, danach liegen und aufstehen), Flanken: Sprung mit Knie hoch, Fangen (Ball an die Brust ziehen) oder Fausten. Gilt auch für Gegentore (zu spät) und in den Zeitlupen.
Offen: Torwartfehler sichtbar (Ball durch die Hände), Fußabwehr im 1 gegen 1 (Alisson-Spreizen), Elfmeter-Hüpfen auf der Linie (Etappe 5).

## 3D Etappe 5 – Momente (1.54.0)
- Torjubel: Repertoire je Spieler fest über die ID (Arme ausbreiten, Knierutscher, Becker-Faust, Luftsprung, aufs Wappen, Flieger); Mitspieler in der Traube mit Armen hoch oder Umarmung; Gegner Hände in die Hüften/über dem Kopf, geschlagener Torwart kniet.
- Elfmeter im Spiel: Torwart tänzelt und macht sich breit (Bounou).
- Elfmeterschießen inszeniert (Sim würfelt ohne Bewegungsdaten): Teams Arm in Arm im Mittelkreis, Schütze geht zum Punkt, legt hin, Anlauf, Schuss in die Ecke / Pfosten / drüber / gehalten (Torwart ahnt die Ecke), Jubel; Einblendung mit Kreisen (grün/rot) und Stand.
- VAR: Schiri mit Hand am Ohr, Einblendung „VAR – Überprüfung läuft“ und danach die Entscheidung.
- Einlaufen beim Öffnen des 3D zum Anpfiff (überspringbar im Menü): Stadion-Totale, Tunnel mit Einlaufkindern, Aufstellung an der Mittellinie, nach vorn und hinten winken, Kinder laufen weg, Abklatschen, Kapitäne/Schiri zur Mitte, Positionen; Aufstellungen eingeblendet.
Offen: VAR-Abseitslinie (braucht Positionsdaten zum Passzeitpunkt), Trikot ausziehen = Gelb sichtbar, Ex-Verein-Jubelverzicht, Pokal-/Finalzeremonie, Jubel nach dem Elfmeterschießen.

## 3D Etappe 6 – PC & Spielstand-Austausch (1.55.0)
- „📤 Teilen“ im Startmenü: Sicherung (.kp, gzip) über das Teilen-Menü des Handys (WhatsApp, Mail, Drive …); geht Teilen nicht, wird die Datei gespeichert.
- Empfangen: Manifest hat `share_target` (Teilen → Kabinenpredigt, der Service Worker legt die Datei in `kp-share` ab und die App spielt sie ein) und `file_handlers` (.kp per „Öffnen mit“ am PC, über `launchQueue`). Hinweis: In der APK (TWA) greift das Teilen-Ziel erst nach einem Neubau der APK mit passendem Intent-Filter; bis dahin Datei speichern und „📂 Einspielen“.
- PC: „💻 Als App installieren“ (Chrome/Edge, eigenes Fenster mit Startmenü-Eintrag – praktisch wie ein Programm, aktualisiert sich selbst). Grafik-Auto erkennt die RTX 3060 → „Ultra“ (Schatten 4096, 24 000 Zuschauer, volle Auflösung).
- Offen (bewusst später): echte .exe (Electron/Tauri-Paket mit Installer) und WebGPU-Renderer (three/webgpu; Zuschauer-Shader müsste auf Node-Materialien umgestellt werden) für noch mehr Fotorealismus auf dem PC.

## 1.56.0 (16.12. morgens, Nutzer-Feedback)
- Live-Regie: Dribbling/Eins-gegen-eins halbnah von der Seite, Konter eng mitgezogen, nach Chancen kurz der Schütze, ruhige Phasen ab und zu enger gezoomt; nach jedem Schnitt min. 4 s Totale.
- Torwart: Ereignisse entstehen bei Ankunft des Balls – Paraden jetzt zeitlich richtig, auch live (nicht nur in der Zeitlupe). Gegentore: er fliegt rechtzeitig, kommt aber nicht ran (Reichweite endet vor dem Ball), aus kurzer Distanz nur ein Zucken. Abpraller fliegen sichtbar vom Torwart weg.
- Ruhender Ball: Torwart holt den Ball vom Hütchen hinter dem Tor (Sim: Holpunkt am Hütchen, max. 15 s) und trägt ihn vor der Brust; Balljunge steht auf und wirft den neuen Ball zu; Einwurf mit beiden Händen über dem Kopf und Wurfbewegung; Abpraller von der Bande: wer ihn zum Ausführenden spielt, macht eine Passbewegung.
- Fouls sichtbar: Grätsche/Tritt, der Gefoulte fällt und liegt (bei Karten länger), Platzverweis: Spieler geht vom Platz statt zu verschwinden; Karte größer, Schiri zeigt sie nach dem Pfiff, Regie: Gefoulter → Schiri mit Karte.
- Führungskamera schwenkt am nahen Rand weiter runter (Einwürfe unten sichtbar).
- VAR-Abseitslinie: Standbild im Moment der Ballabgabe, rote (Angreifer) und blaue Linie (vorletzter Verteidiger), Abstand in cm; Sim liefert dafür ov/av/Zeitpunkt in der VAR-Notiz.
- Nachspielzeit: ab der 45./90. Minute „+n“ in der Spielstandsanzeige (3D) und im Live-Kopf.
- Einstellung „Eigenes Spiel startet in“: Ticker / 2D / 3D (mit Einlaufen).
- Abstoß kurz und lang: IV tief an den Strafraumecken (4,5 bzw. 6,5 m).
- Windows-Programm (Electron 33, Ordner mit Kabinenpredigt.exe, lädt die Web-App und aktualisiert sich selbst; RTX erzwungen, WebGPU an). Quelle: /tmp/kpapp (main.js), gebaut mit @electron/packager.
- APK: Teilen-Ziel braucht Neubau bei PWABuilder mit dem vorhandenen Schlüssel („Use mine“), höhere Versionsnummer.

## Merkzettel fürs nächste Update (Nutzer, 18.12.)
- ✅ (19.12.) Real Madrid Heimtrikot komplett weiß (Trikot, Hose, Stutzen) in 3D-Ansicht und Übertragung.
- ✅ (19.12., 1.57.0) Ergebnisse in Artikeln/Nachrichten anklickbar (lkScores → Kurzbericht, eigene Spiele 60 Tage gespeichert), Vereine/Spieler waren schon verlinkt.
- ✅ Suche im Menü (viewSearch): Spieler, Vereine, Trainer, Nationaltrainer, Sportdirektoren (auch vereinslose aus den Pools); Personenkarte staffSheet; Vereinsseite zeigt Trainer, SD, Koeffizient.
- ✅ Vereinskoeffizient (G.coef.ch: 10 Saisons je Verein, G.coef.cp: laufende Saison): 5 Jahre (min. 20 % Landeskoeffizient) → Lostöpfe der Ligaphase (4 bzw. 6 Töpfe, je Topf gleich viele Gegner); 10 Jahre → Koeffizienten-Säule der Prämien (UCL 1,37 Mio. je Anteil, UEL 0,2, UECL 0,085; Erster 36 Anteile). Länderwertung (5 J.) gab es schon. Tabellen unter Pokal & Europa → Koeffizient.

## Realismus-Runde 19.12. (Messwerte, Node-Tools in kp-test/tk)
- real.js (Laufleistung/Tempo/Ballnähe/Formen), depth.js/depth2.js (vor dem Ball, Abseitslinie), cross.js (Strafraum bei Flanken), flick.js (Rollen-Flackern), tac2.js (Taktiken), bench.js (Tore, Ziel 2,7–3,1).
- Geändert: Kette tiefer zum Ball (defLine 1 + 0,5·by), Mannschaft richtet sich beim Pass nach dem Zielpunkt (ANT), Stürmer/Absicherung/Läufer mit mehr Dringlichkeit, Presser/Doppler/Deckung mit Hysterese + 0,6 s Bestätigung für Rollenwechsel (Flackern −45 %), gegen tiefen Block länger Ball laufen lassen (LOWW 6), Mauern direkt (vertikal, Geduld 15), Gegenpressing 3,5 s / Radius 9 m, SIM_T.fin 1,22.
- TUNE(k, d) in movement.js: Mess-Schalter für Node (process.env), im Browser immer der Standardwert.
- Offen/Ideen: Laufintensität HSR ~1,4 km (real ~0,9), Spieler im Schnitt ~9 m vom Zielplatz (viele legitime Umschaltmomente).

## Mixamo-Paket 2 (1.90.0, 20.12.)
- 257 Mixamo-Bewegungen geladen (Rohdaten nur lokal), 96 ausgewählt → kino/mx2.* (X Bot) und kino/mxh2.* (MakeHuman), 16-Bit, je 2,3 MB, Werkzeuge: kp-test/mx2_sel.txt, conv2.py, pack_mx2.py.
- Neue Clips: Hüfte nur in der Höhe übernommen (Position kommt aus der Sim → kein Wegrutschen nach dem Clip). Schleifen-Sprung im letzten Bild wird beim Packen abgeschnitten. `dr` = erstes Bild, in dem die Hüfte fällt (Stürze steigen dort ein).
- Rückwärts gehend/trabend/laufend, Seitschritte gehend, Ruhe-Varianten je Spieler, 9 Sturz-Varianten mit passendem Aufstehen (Rücken/Bauch), Emotions-Clips (emoClip), Knierutscher (kneel-down), 4 neue Jubel.
- Wichtig: cleanPose – three.js schreibt Knochen nur bei Wertänderung; eingefrorene Haltungen behielten sonst Korrekturen (Glättung, Blick, IK) → aufschaukeln. groundFix hebt beim Knien auf den Rasen.

## Jubel nach echten Vorbildern (1.90.x–1.91.0, 20./21.12.)
- Analyse: Arsenal 25/26 (4 Jubel), Knierutscher-Kompilation, WM 2026 Iconic. Werkzeug: Browserfenster + Canvas-Kontaktbogen (__sheet) auf youtube.com.
- celInit/celAt: gestaffelte Ankunft, weit entfernte (>34 m) jubeln an Ort, Umarmungsarten (hug/hugB/pat/sh/fistU), Paare (pr/fol/side) gehen Arm um Schulter zurück, Auflösung gestaffelt (tL, vb 1,7–2,5 m/s), Traube wippt (jp).
- Signature-Jubel 27–32: Maske, Cold (zittern), Hey Jude, Schläfe, V, Sujud (Verbeugung). Knierutscher (3) mit kneel-idle2, Rücklage, Flügel-Arme.
- Fixes: Einwurf-Blickregel griff bei Knie-Halten (rückwärts rutschen); Ausweichen maß von verschobener Position → Hin-und-Her (sepB-Basis); Rückwärtslaufen nach Tor aus (TOR|Anstoß); Traube 0,48 m Abstand, Stehende 0,52 m.
- Prüfwerkzeug kp-test/celchk.py (tele/back/slide je Jubelart), probe3dx.py (X=Query).

## Torwart-Physik (1.92.0, 21.12. nachts)
- Kein Hinrutschen mehr: Hand-Korrektur max. 0,45 m (Tor) / 0,85 m (gehalten), mit 1,6 m/s und als Seitschritt (corr-Bewegung fließt in vx/vz).
- Reaktion 0,14–0,22 s (Neuer-Analyse: Abdruck ~0,1 s nach Schuss, ~0,35 s bis zum Ball). Nahschuss gehalten (<0,6 s Flug): Reflex mit dem Schuss, Tempo bis 2,6×. Tor: max 1,25× → kommt zu spät; Hände min. 0,5 m am Ball vorbei (R_SHOT.miss).
- Unhaltbar (Tav<0,3 s oder >3,6 m seitlich bei <0,7 s): keine Reaktion (R_SHOT.none).
- Grundstellung gk-ready (mx:goalkeeper-idle) wenn Ball <45 m; seitlich = Seitschritte; Federn auf den Ballen; Auftaktsprung 4,5 cm, Landung 0,12 s vor Schuss; Neuer-Handhaltung 'gkset'.
- Test-Kamera: &fp=<Spieler-ID>&fpd=<Abstand>.
- 1.93.0: Abrollen nach hohen, weiten Hechtsprüngen (rollOK: h>0,9, al>1,6, nicht gefangen, 70 %): dive-roll ab 2,05 s, in Hechtrichtung gedreht, 1,5 m Weg, danach P.off. Test: &roll=1.
- Spreizblock 1-gegen-1 (Schuss <7,5 m, flach, <0,55 s): kneel-down + blockLegs (Bein gestreckt seitlich) + Pose 'blk', Ausblenden über holdW (keine Schwebe beim Aufstehen). Test: &blkall=1.
- 1.94.0: Assistenten-Fahnenzeichen (Abseits hoch, Einwurf 45°, Ecke schräg unten, Abstoß waagerecht; nur der zuständige), Schiri zeigt nach Tor zum Mittelpunkt; sim refMove: Passweg-Kegel 15° → 2,8 m quer. Test-Kamera &fr=0/1/2.
- 1.95.0: Dämmerung (Anstoß 17:30–19:00, März–Okt.): Sonne 16°, 0xffa45c, Schatten + Flutlicht; M.wx.tod aus erlebnis.js; Test &licht=daemmerung. Winterball orange bei Schnee.
- 1.95.1: Grundstellung nur bei Schusserwartung (gkExpect: Gegner am Ball <30 m, Schussbahn frei (kein Verteidiger <1,1 m an der Linie) oder Schuss in 0,9 s).
- 1.95.2: Spieler <5 m vom Schiri bei Gelb: Mitspieler des Sünders diskutieren, Gegner zeigen (emoClip). Sim-Traube zum Schiri (TUNE MOB) getestet → Tore 2,45 (Seed 5, N60), daher aus.
- Regie-Analyse echtes Spiel (Bayern–Heidenheim 5:4): Spiel = lange Totale 15–20 s; Unterbrechung = Schnitte alle 2–4 s (Beteiligte, Schiri-Traube, Gesichter, Bank), Zeitlupe anderer Winkel, Torwart/Ausführender nah, zurück zur Totale.
- OFFEN (Nacht 21.12.): restliche Torwart-Videos (Fraisl, Spieleröffnung, Neuer 1v1/Tegernsee, flacher Abdruck, Block/Long Block, Warmup, Top-10-Shorts, Neuer 11 Paraden), normale Saisontore, Taktik-Tests (Regista vs. Abräumer), Regie-Feinschliff, Bauchrutscher-Jubel, GK-Aufstehen nach Hecht (0,7-m-Sprung bei standing-up).
- 1.95.3: GK-Aufstehen nach Hecht ab Ende der Liegephase (diving-save 2,05 s / -1 2,3 s) statt d-0,4 → kein Zurückplumpsen; Becken bleibt beim Übergang fest (Wurzel-Sprung im Probe ist intern).
- 1.96.0: Rollen wirken in der Sim: Beteiligung (inv) → Passempfänger (ROLI 0,02), Kreativität (cr) → Pass nach vorn/lang (ROLC 0,02), Defensivarbeit (dw) → Zweikampfrate (ROLD). Test kp-test/tk/roletest.js: Regista 38 Pässe/49 m Höhe vs. Abräumer 21/44 m, mehr Zweikämpfe. Tore 2,87/2,73 (N60 Seed 5/6).
- OFFEN Stand 01:55: erledigt GK-Aufstehen, Rollen-Test DM. Weiter: weitere Rollenpaare testen (roletest.js POS=ZM ROLES=b2b,asp; POS=ST; AV iav vs kfav), restliche Torwart-Videos (Liste oben), normale Saisontore (GK-Reichweite kalibrieren), Regie-Feinschliff (Unterbrechung: Schnitte 2–4 s, Schiri-Traube), lht3.py nach Sim-Änderungen.
- 1.96.1: Long-Block-Arme tief zum Boden (Video lt7meVciFbQ: Bein flach am Boden, Knie eingeklappt, Oberkörper aufrecht, Hände fast am Boden). Rollen-Tests ZM (asp 41 Pässe, mez 1,3 Schüsse, car tief) und AV (iav enger 14,1 m, fv hoch/breit) plausibel; AV-Unterschiede noch klein. lht3 ohne ERR.
- OFFEN Stand 02:45: Torwart-Videos Fraisl, Spieleröffnung, Neuer 1v1, Tegernsee, flacher Abdruck, Bayern-Training, Warmup, Top10, Block s58HWek5YLE, Neuer 11 Paraden; normale Saisontore; Regie; AV-Rollen schärfen (iav im Ballbesitz ins Zentrum).
- Video flacher Abdruck (pSbIcGSEFF4, 47–52 s): ballnaher Fuß wird geöffnet und diagonal Richtung Ball gesetzt, tief ins Knie, dann flach abdrücken (nicht hoch). Fehler: Füße parallel → fällt nach hinten. Umsetzungsidee: vor flachen Hechtern (h<0,6) 0,1 s Ausfallschritt (Fuß-IK über footLock-Ziel seitlich) bzw. Clip-Start früher mit Pelvis tiefer.
- OFFEN Stand 03:20: Block-Training s58HWek5YLE, Fraisl, Spieleröffnung, Neuer 1v1, Tegernsee, Bayern-Training, Warmup, Top10, Neuer 11 Paraden; Saisontore; AV-Rollen (iav ins Zentrum); Regie.
- 03:10 geprüft: Clip body-block-2 (flacher Hechter) hat schon tiefes Einknicken (0,5 s) + flachen Ausfallschritt (0,65 s) → entspricht dem Video, keine Änderung nötig.
- 03:10 iav im Ballbesitz (roletest jetzt mit BreiteBB = Breite nur bei eigenem Ballbesitz, Stichprobe 10 s): iav-Halbraum-Regel auch für cv≥55 getestet (TUNE IAVH). Starke Variante (v=cv-14): iav BreiteBB 10,4 statt 14,8, aber Seed 6 Tore 2,35 (Schüsse −2) → verworfen. Milde Varianten ohne messbaren Effekt (N=8 rauscht ±1,5 m) → zurückgesetzt. Für einen sauberen Test N≥30 nötig.
- 03:15 Block-Training s58HWek5YLE: Short Block (zentral, nah) = ein Knie runter, Hände zusammen vor dem Körper → bei uns al<0,6 catch-3/scoop, passt. Long Block = ein Bein flach zur Seite, anderes Knie am Boden, Oberkörper aufrecht, Hände tief zur Ballseite → entspricht 1.96.1 (kneel-down + blockLegs + Pose blk). Keine Änderung.
- 03:20 Neuer 1v1 EskDc7DnKgg: Regeln im Video: Körper nicht wegdrehen, Arme weit und flexibel, mit kleinen Schritten dem Stürmer folgen, Block gegen Durchspielen. Szene 100–102,75 s (Schuss aus ~6 m, halbhoch): kein Hechter, sondern seitlicher Ausfallschritt, ein Bein weit, Oberkörper frontal zum Schützen, Arme hoch und gespreizt zur Ballseite ("Stern"/X), bleibt ~1 s in der Position. OFFEN: für Nahschüsse dS<7,5, fl<0,55, h 0,9–1,6 statt diving-save eine stehende Stern-Abwehr (aimPose Arme hoch + blockLegs ohne Knien). Nicht in der Nacht umgesetzt (braucht neue Haltung + Test).
## 1.96.2 (03:50) Stern-Abwehr (Neuer 1v1)
- Nahschuss (dS<7,5, fl<0,55), halbhoch (h 0,9–1,6), al<1,8, nicht gefangen: statt Hechter Grundstellung (goalkeeper-idle-1, eingefroren) + ballnahes Bein gestreckt schräg zur Seite, Fuß genau am Boden (blockLegs mit bp), Hüfte 0,3 m zur Ballseite, Pose 'star' (Arme hoch, weit, nach vorn). Test: starall=1 (ohne dS/fl), starall=2 (auch ohne h), nostar.
- Fix: Block/Stern startete nicht, wenn der Torwart gerade eine Geste spielte (goalkeeper-directing) – Geste bricht jetzt beim Schuss ab.
- dbgP liefert blk/blkW. Geprüft: s=6 starall=2 Video, probe3dx 0 Teleports, lht3 ERR [].
- 04:00 Fraisl zJUNCQAL2fI (Trainingsübungen): Ü1 Seitschritte entlang der Linie (haben wir: gk-ready + strafe), Ü2 flacher Fanghechter: landet auf der Seite, Ball mit beiden Händen gegen den Boden gedrückt (obere Hand oben) – passt zu catch-3/scoop. Keine Änderung.
- 04:00 Spieleröffnung lpW4bwYhJ88: Torwart geht dem Rückpass entgegen, offene Stellung, dann Verlagerung auf die andere Seite; Totale zu weit für Details. Keine Änderung.
- OFFEN: Stern – Oberkörper dreht beim Einnehmen kurz weg (yaw während blkOn prüfen, ggf. yawT = Richtung Schütze).
- 1.96.3 (04:10): Stern – Blick/Oberkörper bleibt frontal zum Schützen (yawT während blkOn). probe3dx 0 Teleports.
- 04:25 Neuer 11 Paraden pa0KU8Jgfzw: Arsenal 77–81,5 s – Kopfball pariert, Abpraller, nach ~1,5 s schon wieder hoch und der nächste flache Hechter. Tegernsee 2SnX-lRiZzc: Serien aus Hechten und sofortigem Aufstehen.
- 1.96.4: Torwart steht nach einer Parade schneller auf (standing-up ×1,75 statt ×1,15), wenn der Ball frei ist (kein Ballführer, keine Unterbrechung) und < 16 m entfernt. probe3dx s=8 100–260: 2 tele vorher wie nachher (bestehend), lht3 ERR [].
- 04:35 tele-Ereignisse s=8: 209,4 s TW 201 (standing-up nach diving-save-1-m, Root-Sprung 0,74 m intern, Becken stetig – bekannt, harmlos); 233,53 s Spieler 49 (receive→soccer-pass): Becken per dbgP Bild für Bild stetig (≤0,07 m/Bild) → Messartefakt der Probe. Nichts zu beheben.
- 04:35 Neuer Warmup EM 6H40ijn7vE0: Ablauf Aktivierung/Dehnen → leichte Flachschüsse → flache/hohe Hechter → sichere Ballannahme von außerhalb des Strafraums → Flanken → Nahschüsse. IDEE (nicht umgesetzt, größeres Feature): Aufwärmszene vor dem Anpfiff im Kino (Torwart mit Torwarttrainer, Feldspieler Rondo).
- 04:45 BL Top10 9oi0fkuXISM (Szene 109–112,75 s): Gewühl im Strafraum, flacher Hechter, dann zweite Abwehr im Liegen → bestätigt 1.96.4 (schnell wieder hoch). Paradenarten im Code vorhanden: Fangen hoch/mittel/flach, Schaufeln, Körperblock, Hechter beidseitig, Fuß (kick-side), Fausten (punch), über die Latte/um den Pfosten (tip), Spreizblock, Stern (neu). Keine fehlende Art gefunden.
- 05:10 iav sauber gemessen (roletest POS=AV ROLES=iav N=30, BreiteBB = Abstand zur Mitte bei eigenem Ballbesitz): ohne Zusatzregel 11,9 m (normaler AV ~14,8 m) → der inverse AV rückt bereits deutlich ein. Zusatzregel für cv≥55 (u 24/44) machte ihn breiter (14,8 m), weil ihr Ziel weiter außen liegt als seine natürliche Position → verworfen. Rolle funktioniert, keine Änderung.
- 05:20 Regression 1.96.4: Sim seit 1.96.1 unverändert (alle Sim-Versuche zurückgesetzt) → Tore wie gemessen: Seed 5 N60 2,87 / Seed 6 N60 2,73. anim.py 8 100–150: slideSpeed 0,684 (Basis 0,74, besser), tjmx 57 (einzelne Spitzen bei Szenenwechsel 100,1 s). lht3 ERR []. Jubel-Code seit 1.95 unverändert (celchk damals 0 tele / 0 slide für alle 38 Arten).
## 1.96.5 (06:00) Ballannahme ohne Überschießen (Jascha-Video 05:33)
- Ursache: Die Sim lässt den Ball beim Pass bis zum nächsten Sim-Bild weiterrollen; erst dann ist der Empfänger Ballführer. Gerendert lief der Ball so bis zu 2,5 m über den Empfänger hinaus und ploppte dann zurück an den Fuß (gemessen s=8 100–220 s: Median 1,22 m Überschuss, 17 von 32 Pässen > 1 m).
- Fix: wenn f1.car ≠ f0.car (Ball unterwegs zum neuen Ballführer), flacher Ball (y<0,6), kein Schuss/Einwurf, Empfänger kein TW: Bahn wird am Fuß des Empfängers (root + Blickrichtung·0,42) begrenzt und im letzten Abschnitt weich dorthin geführt. Danach Median 0,7 m (= Fußabstand), Beispiel 177,9 s: Ball endet am Fuß statt 1,9 m dahinter. Test-Schalter norcv. Auch: ballAt jetzt monotone Hermite statt Catmull-Rom (kein Überschwingen an Knicken). lht3 ERR [], probe3dx 0 tele.
- NÄCHSTES (Jascha 05:40): „Ballphysik 2.0“ – hohe Bälle: Kopfball-/Brustannahme, Ball springt nach der Annahme noch auf, Pässe mit Aufsetzer, nicht immer klebend am Fuß.
## 1.96.6 (06:30) Ballphysik 2.0 Teil 1: Annahme hoher Bälle
- Messung s=8 (hi.py, Ballbesitzwechsel mit Ballhöhe): 14 von 81 Annahmen mit Ball > 0,8 m. Lange Bälle springen in der Sim schon vorher auf (z. B. 152 s: Aufsetzer bis 1,47 m). Ball in Kopfhöhe (~1,8 m) = Kopfball-Weiterleitungen (HDR) – unverändert gelassen (Versuch mit eigener Kopfannahme erzeugte Sprünge bis 1,4 m → zurückgenommen).
- Neu: Ball kommt in 0,5–1,6 m Höhe beim Empfänger an → Annahme mit Oberschenkel (0,62 m) bzw. Brust (1,3 m): Bahn endet am Körperteil, danach fällt der Ball herunter und springt gedämpft auf (Restitution 0,5, bis 3 Aufsetzer), horizontal weich zum Fuß. Brustannahme mit Pose 'chest' (Arme seitlich zurück). Beispiel 251,6 s: 1,30 → fällt → Aufsetzer 0,41 m → am Fuß.
- KINO.bp() liefert jetzt auch f.car. Testhelfer /tmp/hi.py, /tmp/hd.py (Bild-für-Bild Höhe/Ballführer/Schritt).
- OFFEN: s=8 173,3 s Ball springt aus 2,27 m Höhe 4,35 m weit auf den Boden (bestand schon vorher, Sim-Daten; nicht BDEV) – Ursache suchen. Ballphysik 2.0 Teil 2: kleiner Abpraller nach harter flacher Annahme; Pässe mit Aufsetzer.
- Tests: lht3 ERR [], probe3dx 8 60–260: ball 4 / tele 2 (vorher 3 / 3).
## 1.96.7 (06:10)
- Ballsprung 173,3 s behoben: Ursache war der Schuss/Pass-Vorlauf (kickP): 0,7 s vor dem Abspiel wurde der Ball an den Fuß des Passgebers gesetzt – auch wenn er noch 2,3 m hoch in der Luft war (4,2 m Sprung). Jetzt fliegt der Ball weiter (Sim-Bahn) und wird erst, wenn er tief und nah ist, zum Fuß geführt. Rest: ~0,8 m/Bild Nachziehen in 3 Bildern, weil der gerenderte Spieler ~2–3 m neben dem Sim-Landepunkt steht.
- Annahmehöhe jetzt aus der Sim (f1.b[2] beim Empfänger) statt aus der aktuellen Ballhöhe → keine Brustannahme mehr, wenn der Ball laut Sim schon am Boden ankommt.
- BDEV-Schwelle per window.BDEVTH einstellbar (Debug). lht3 ERR [], probe3dx 8 60–260: ball 3 / tele 2.
## 1.96.8 (06:25) Ballphysik 2.0 Teil 2
- Befund: In der Sim landen hohe Bälle praktisch immer genau beim Empfänger (Ankunftshöhe ~0). Neu: war der Ball 0,2 s vorher noch > 0,9 m hoch und behält der Empfänger den Ball (nächstes Sim-Bild noch Ballführer – sonst Direktspiel), nimmt er ihn zu 60 % in der Luft an: Brust (1,25 m, wenn > 1,5 m; Pose 'chest') oder Oberschenkel (0,6 m). Danach fällt der Ball, springt gedämpft (Restitution 0,40–0,62 je nach Technik = Hash pro Spieler), läuft je nach Technik bis ~1 m vom Körper weg (verspringt) und der Spieler holt ihn im Laufen ein – Ball bewegt sich mit dem Läufer.
- Harter flacher Pass (> 13 m/s), Technik < 0,55, 60 %: Ball springt vom Fuß ab (Aufwärtsimpuls 1,2–2,9 m/s).
- Test annall=1 (immer Luftannahme). Bild für Bild geprüft s=8 251,2–252,6 (fp=33): Ball kommt in der Luft, Oberschenkelhöhe, fällt, springt ~1 m vor, Spieler holt ihn ein. lht3 ERR [], probe3dx ball 3 / tele 2.
- OFFEN: Oberschenkel-Pose (Knie hoch) fehlt; Kopf-Annahme (nur Weiterleitungen); Ball „schwebt“ s=8 251,2–251,4 s 0,2 s auf 1,27 m (besteht schon länger).
## 1.96.9 (06:45)
- Torwart beim gegnerischen direkten Freistoß in Tornähe (Ball < 34 m vom Tor, zentral |u−34| < 18, Ball ruht): 0,6–1,5 m vor der Linie, leicht zur offenen Seite (vorher 4–5 m davor – Lupfer über die Mauer wäre drin gewesen). Gemessen gkfk.js: Median 1,2–1,5 m statt 4,1–5,0 m. Bei seitlichen Freistößen (Flanken) bleibt er weiter vorn (mit „auf der Linie“ auch dort: 3,78 Tore/Spiel → verworfen). Bench N60: Seed 5 2,90 / Seed 6 2,57 (Mittel 2,74). lht3 ERR [].
- Qualität „niedrig“: kein Stadion, keine Zuschauer, keine Fahnen (Spielfeld, Banden, Balljungen bleiben); dafür Auflösung 0,95 statt 0,62 (nicht mehr verpixelt). Mit &stadion=1 wieder mit Stadion.
- Aufbaustrukturen (Jascha 06:00): Test kp-test/tk/bustest.js (Slotfehler je Struktur, Proben im eigenen Drittel). Befund: Strukturen sind nur schwach ausgeprägt (Slotfehler ~7 m, kaum besser als falsche Struktur ~8 m); hat der Torwart den Ball, fehlt die Struktur ganz (Code schließt car=TW aus) – alle ziehen sich zusammen. Versuch BUTW (Struktur + Korridore auch bei Torwart am Ball) erzeugte in einem Spiel endlose Ballzirkulation im eigenen Drittel → Standard aus (TUNE BUTW 0). OFFEN, als Nächstes.
- Neu auch: bustest.js, busdbg.js, gkfk.js in kp-test/tk.
## 1.97.0 (07:15) Aufbau auch bei Torwart am Ball
- WICHTIG Test-Harness: stepTo(M,1,2700) endet vor der Nachspielzeit → secondHalf() greift nicht (phase ≠ 'ht'), danach lief nur noch Hälfte 1 zu Ende und der Endzustand wurde hundertfach gezählt. Die „endlose Zirkulation“ bei BUTW war ein Messfehler. Richtig: stepTo(M,1,99999) vor secondHalf, Hälfte 2 mit absoluter Uhr (2700–5400). bustest.js korrigiert. roletest.js hat denselben Fehler (Hälfte 2 fehlt) – Rollen-Messwerte der Nacht beruhen nur auf Hälfte 1.
- Korrekt gemessen (N=4 je Struktur): Slotfehler ohne BUTW ~7,8 m, mit BUTW ~7,0 m (2-3: 7,0 statt 7,7, Vergleichsstruktur 8,8). → BUTW an: hat der Torwart den Ball (Abstoß, nach Fang/Rückpass), bildet sich die eingestellte Aufbaustruktur (erste Linie ab 10 m) und vorne werden die fünf Korridore besetzt. Bench N60: Seed 5 3,12 / Seed 6 2,95 (Mittel 3,03). lht3 ERR [].
- OFFEN: Strukturen insgesamt noch unscharf (1. Linie bei allen Formen ~3,5–4,2 Spieler, Slotfehler ~7 m) → Zuordnung der Stationen schärfen (wer geht in welche Station; Konkurrenz mit Rollen-/Rotationszielen).
## 1.97.1 (08:35) Echte Annahme-Animationen
- Mixamo-Suche (Jascha-Login): passende Clips waren schon im Paket: mx:receive = „Soccer Idle Chest Receive“ (Brustannahme), mx:kneeing-soccerball (Oberschenkel/Knie), dazu mx:stall-soccerball (Ball auf dem Knie halten, ungenutzt). Kein neuer Download nötig.
- annType(f1, id) entscheidet einmal für Animation und Ballbahn: 'chest' → mx:receive, 'thigh' → mx:kneeing-soccerball, 'foot' → wie bisher. Brust-Pose-Overlay nur noch, wenn nicht schon der Brust-Clip läuft.
- Bild für Bild s=8 251,2–252,6 (annall=1, fp=33): Knie geht hoch, Ball am Oberschenkel, fällt, springt vor, Spieler holt ihn. lht3 ERR [], probe3dx ball 3 / tele 2.
- YouTube „The Art of the First Touch“ (l-42vWt06xs) kurz gesichtet – Totale, für Details zu klein; offen: Brustannahmen in Zeitlupe als Vorlage für Abprallhöhe.
- HINWEIS: mx:receive (Brust-Clip) läuft auch bei vielen flachen Fußannahmen – prüfen, ob receive-soccerball dort besser passt.

# TAGESPLAN 21.12. (Jascha 08:46–08:56, Zeit bis ca. 21:00, Browser nur nach Absprache)
Ziel: unfassbar schön und fußballrealistisch, keine offenen Punkte. Nach jedem Schritt selbst ausführlich prüfen (Bild für Bild, Messskripte), Auffälliges sofort mit beheben. Torquote 2,7–3,1 (bench N60 Seed 5+6), lht3 ERR [], probe3dx ohne neue tele/ball.
Reihenfolge (Häkchen setzen, wenn erledigt):
[x] A Ballannahme ohne Glitch: Ball berührt bei der Annahme genau den Fuß (nicht drüber hinaus, kein Nachziehen/Ploppen). Messen: Abstand Ball–Fußknochen (ball_l/ball_r) im Kontaktmoment über viele Annahmen.
[x] E Fußannahme-Clip: flache Pässe mit mx:receive-soccerball (Kontaktzeit aus Fußhöhe bestimmen, /tmp/feet.py) statt Brust-Clip mx:receive.
[x] B Abspiel: Ball klebt in der Ausholbewegung nicht am Fuß – er rollt weiter, wie er rollt; der Fuß trifft ihn im Kontaktmoment, dann fliegt er los (kickP-Zweig: statt Ball→Fuß lieber Spieler/Fuß→Ball).
[~] C Passrichtung: kein Umdrehen ~1 s vor dem Rückpass; Seitpass (Körper bleibt in Laufrichtung, Pass bis ~100° seitlich), Hackenpass für technisch starke Spieler bei Rückpass ohne Drehen (Pose/Clip), echte Drehung nur, wenn er danach weiterdribbelt. → Hackenpass offen (Animation fehlt, Abend)
[x] D Einwurf: Animation früher abbrechen, direkt in Laufbewegung ins Feld (nicht zurückgleiten), sofort wieder anspielbar.
[~] F Bewegung vor dem Ball: Dreiecke/Support-Vektor aus dem Deckungsschatten, Entgegenkommen vs. Tiefenläufe (abwechselnd, abhängig vom Druck auf den Ballführenden). Messen: Laufmeter ohne Ball, Anzahl Tiefenläufe, Anspielstationen mit freier Passlinie. → Planung ok, Spieler hinken hinterher – gemeinsam an TV-Szene prüfen (Abend)
[x] G Passwahl (Jaschas Notiz „Utility Score“): Abfangwahrscheinlichkeit (Ballzeit vs. Gegner-Sprintzeit), Körperausrichtung des Empfängers, Ballbesitz-Taktik gewichtet sichere Quer-/Rückpässe, Pre-Scan (1–2 Kontakte), Abschirmen/Wegdribbeln statt Risikopass, Passhärte im Aufbau scharf. Erst prüfen, was davon schon in sim.js steckt (passUtility, Druck, Geduld).
[x] H Rollen unterscheidbar: roletest.js Halbzeit-2-Fehler beheben (stepTo(M,1,99999) vor secondHalf, H2 mit absoluter Uhr), alle Positionen/Rollen messen, schwache Unterschiede schärfen.
[x] H2 Taktiken unterscheidbar: Pressinghöhe, Linie, Breite, Tempo, Aufbau kurz/lang, Konter … messen (Teamform/Höhe/Breite, PPDA-artig, Passlänge) und schärfen.
[x] I Aufbaustrukturen scharf (1. Linie = 2/3/4 Spieler je Form, Torwart-Varianten).
[ ] J Restliste: Kopfballannahme, Ball schwebt 0,2 s (s=8 251,2 s), Ball-Nachziehen beim Passgeber, mx:stall-soccerball nutzen, Aufwärmszene (Idee). → Kopfballannahme + Hackenpass brauchen Animationen (Mixamo, Abend)
Browser-Wünsche für später sammeln: (1) Eine echte TV-Szene Ballbesitz (z. B. 30 s) zum Abgleich der Laufwege vor dem Ball. (2) Mixamo nach Hackenpass-/Back-heel-Animation durchsuchen.
- 11:00 ZWISCHENSTAND (lokal, noch NICHT veröffentlicht – kino.js/kino.src.js uncommitted):
  A: Annahme-Ziel = ballnaher Fußknochen (+0,13 m) statt Punkt vor dem Körper → Abstand Ball–Fuß im Besitzwechsel Median 0,45 → 0,16 m (/tmp/rcvf.py, KINO.ft(id) neu = Fußknochen).
  E: flache Annahme mit mx:receive-soccerball (Kontakt 0,42 s, abgebrochen bei 0,95 s; gemessen mit /tmp/feet2.py + KINO.tset(t)). Bild für Bild s=8 132,1–133,5 ok.
  B: kickP-Zweig: Ball rollt mit seiner Geschwindigkeit weiter (bremsend), erst in den letzten 0,42 s Zusammenführung zum Treffpunkt (Q oldkick=1 = alt). Neuaufsetzen nach Zeitsprüngen; p0 = vorheriger Ball nur, wenn < 1,6 m von der Sim-Position.
  BUG gefunden: meine Variable R.rcvT (Zahl) überschrieb seit 1.96.6 den bestehenden geplanten Annahmepunkt P.rcvT {x,z,t} → umbenannt in rcT. Dadurch läuft die alte Annahme-Positionierung wieder; probe3dx 8 60–260 jetzt ball 5 / tele 4: neu tele 117,3 s Sp. 49 (Root springt 0,62 m in einem Bild kurz VOR dem Annahme-Clip, auch mit Kontakt 0,3 – also Annäherung an den Annahmepunkt) und 233,53 s Sp. 49 (soccer-pass → receive-soccerball 0,78). NÄCHSTES: diese beiden Sprünge beheben (Geschwindigkeitsbegrenzung der Annäherung an P.rcvT / Übergang Pass→Annahme), dann lht3, anim.py, Release 1.97.2.
## 1.97.2 (12:00) Annahme & Abspiel ohne Glitches (A, B, E erledigt)
- Annahme-Ziel = ballnaher Fuß; Sperre gegen Überrollen nimmt die Laufrichtung des Balls von 0,3 s vorher (vorher griff sie nicht, wenn der Ball schon nah am Fuß war → s=8 178 s rollte er 1,9 m vorbei). Abstand Ball–Fuß im Besitzwechsel: Median 0,45 → 0,14 m, p80 0,26 m.
- Flache Annahme mit mx:receive-soccerball (Kontakt 0,42 s, Schluss 0,95 s).
- Abspiel: Ball rollt in der Ausholbewegung weiter, Zusammenführung zum Treffpunkt erst ab Eintritt/0,42 s vor Kontakt (kein Sprung bei Direktpässen).
- Feldspieler-Nachstellen zum Annahmepunkt max. +3,2 m/s (vorher Satz bis 0,6 m/Bild). Variablenkonflikt rcvT behoben (meins jetzt rcT).
- Neu Debug: KINO.ft(id) Fußknochen, KINO.tset(t) Testclip-Zeit. probe3dx 8 60–260: ball 3 / tele 2 (nur bekannte), anim slideSpeed 0,67, lht3 ERR [].
## 1.97.3 (12:45) Passrichtung (C, ohne Hackenpass)
- Gemessen (/tmp/yawb.py, s=8, Pässe > 120° hinter dem Spieler): er wandte sich 1,27–1,33 s vor der Abgabe um (Ursache: beim Planen des Abspiels – bis 1,1 s vorher – sofort yawT = Ziel). Jetzt: Drehung erst lead = 0,18–0,5 s (Pass) bzw. 0,3–0,65 s (Strike/langer Ball) vorher, davor bleibt die Blickrichtung. Ergebnis 0,37 / 0,5 / 0,57 s.
- Seitpass (Pass/Chip bis 100°): Körper nur halb eingedreht (Innenseite), keine volle Drehung. Ballführer vor einem Rückpass dreht bei langsamem Rückwärtstrippeln nicht um (yawT bleibt, rel). Q oldaim=1 = alt.
- Hackenpass noch offen (kein passender Clip; Idee: Beinschwung nach hinten per Knochen-Rotation wie blockLegs) → in J.
- probe3dx ball 3 / tele 2, anim slideSpeed 0,646, lht3 ERR [].
## 1.97.4 (13:15) Einwurf (D)
- Ursache Zurückgleiten: der Einwurf-Clip läuft mit der Hüfte 1,5 m nach vorn (keepZ), die Wurzel blieb an der Linie → beim Ausblenden glitt der Werfer 1,5 m zurück (gemessen: 0,3 m/Bild). Jetzt Hüfte ohne Vorwärtsweg (Q oldthr=1 = alt) und Clip-Ende bei 1,90 s (0,38 s nach dem Abwurf) statt 2,8 s → er geht direkt in die Laufbewegung über und folgt der Sim ins Feld. Pelvis-Schritt max. 0,10 m/Bild.
- Auffällig: s=8 hält der Werfer den Ball ~13 s (95–110 s) – Sim-Wartezeit, später prüfen (J).
- probe3dx ball 3 / tele 2, anim 0,686, lht3 ERR [].
## 1.97.5 (14:00) Bewegung vor dem Ball (F, Teil 1)
- Messung kp-test/tk/offball.js (N=4, richtige 2. Halbzeit): Mitspieler vor dem Ball laufen im Ballbesitz im Schnitt 3,25 m/s; Läufe/Spiel u. a. pm 192, tief 143, dritter 51, hinter 40, luecke 39, ul 27, kurz 30, ov 14; freie Anspielstationen (6–35 m, kein Gegner < 1,5 m an der Linie) 61 %, im Deckungsschatten 17 %. Im 3D (s=8, /tmp/rspd.py) gerendert = Sim: Median 3,84 m/s, nur 5 % stehen (< 0,5 m/s). → Es gibt viel Bewegung; Defizit eher Deckungsschatten.
- Neu (TUNE SHD/SHDK): steht ein Gegner genau auf der Passlinie (≤ 1,3 m, 25–92 % des Wegs), verschiebt sich das Ziel des Mitspielers seitlich, bis die Linie frei ist. Ergebnis: freie Stationen 63 %, Schatten 16 %, Pässe/Spiel 1086 → 1128 (Seed 5). Bench N60: Seed 5 2,83 / Seed 6 3,13 (Mittel 2,98). lht3 ERR [].
- Für Jascha klären: was genau fehlt optisch bei „Bewegung vor dem Ball“ (Messwerte zeigen viel Laufarbeit) → ggf. mit Videoszene abgleichen (Browser-Wunsch).
## 1.97.6 (10:35) Passwahl geprüft (G) + Taktik-Messung (H2 Teil 1)
- G: Passwahl in sim.js hat das meiste aus Jaschas Notiz bereits: passRisk = Abfangen aus Ballflugzeit vs. Laufzeit des Gegners zur Passlinie (inkl. „im Rücken des Empfängers“), Empfänger-Vorhalt mit dessen Laufrichtung (Freilaufen), geschlossene Stellung des Ballführenden (Pass nach vorn schwerer, Klatschen attraktiver), Direktspiel, Geduld/Ballbesitz-Gewichtung (lossM·risk·lossMul), Druck pr, kein Risiko vor dem eigenen Tor. Keine Änderung nötig.
- Neues Messskript kp-test/tk/tacstat.js (Taktik-Vorlagen INS_PRESETS gegeneinander, N=4): walter 836 Pässe/87 %/68 % Besitz/Abwehrlinie 39,8 m; ballbesitz 821/86 %/66 %/37,9; gegenpress 626/79 %/51 %/39,6; konter 570/79 %/47 %/28,8; mauern 514/74 %/47 %/26,1; fluegel 609/80 %/55 %/33,6. → Taktiken unterscheiden sich deutlich. Schwach: Breite mit Ball (alle 49–54 m), Ballgewinne vorn (gegenpress 25 % vs. ballbesitz 20 %).
- Neu (TUNE WSC): Breiten-Regler wirkt auf die Flügel-Korridore und die Breite-Station (Faktor 0,62–1,0) → mauern 46,5 m, fluegel 52 m. Bench N60: 2,97 / 2,92. lht3 ERR [].
## 1.97.7 (11:05) Gegenpressing schärfer (H2 Teil 2)
- TUNE GPX: nach Ballverlust wird bei hohem Pressing-Regler (press 60→85) länger (3,5→5 s), weiter (14→19 m Radius), enger (Abstand 0,55→0,43) und schneller (urg 0,78→0,90) zugestellt. tacstat PRE=gegenpress N=4: Ballgewinne vorn 22 % → 31 %. Bench N60: Seed 5 3,32 / Seed 6 2,78 (Mittel 3,05). lht3 ERR [].
- roletest.js: Halbzeit-Fehler behoben (stepTo(M,1,99999) vor secondHalf, H2 mit absoluter Uhr).
## 1.97.8 (12:15) Rollen gemessen und geschärft (H)
- roletest.js korrigiert: 2. Halbzeit, Ballbesitz-Grundposition m.b nach Rollenwechsel neu (autoPosB), Duty passend zur Rolle. Messung N=6 je Rolle (Pässe/Schlüsselpässe/Schüsse/Höhe/BreiteBB):
  ST: ms 52/1,0/6,3/69,6 · zsp 46/1,7/6,2/61,2 · f9 67/1,2/6,2/61,1 · hsp 54/0,8/5,3/64,4 · kn 55/1,2/8,5/68,0 · pst 53 (Zw 4,0)/65,4 · kst 54/7,2/67,8
  ZDM: abr 44 (abg 13) · ksh 58 · tsp 80 · reg 81 · bgw 50 (H 46,8) · sev 69 · dm 59
  IV: iv 26 · biv 38 · hiv 34 · lib 40 (H 43,9) · kiv 15 · auf 47
  AV: av 44/BrBB 17,5 · fv 50/17,4 · iav 60/12,4 · kav 68 (H 50,4) · kfav 41 (H 50,5)
  ZOM: zeh 63 (H 54) · sst 49 (Sch 2,5, H 60, Br 14) · tre 68 (Sl 2,5) · eng 66 (abg 12,5)
  ZM vorher: Höhe aller ZM-Rollen 51,8–54,4 → kaum Unterschied.
- Neu (TUNE RRK): Läufer-Rollen (sh ≥ 0,45, cr < 0,6: Mezzala, Box-to-Box, Schattenstürmer …) wählen deutlich öfter Zwischen-/Tiefen-Aufgaben und ab cv > 60 den Strafraum; Spielmacher bleiben kurz. ZM danach: zm H 50,5 · b2b 54,2 · mez 57,4 (Sch 2,4) · asp 54,0 (84 Pässe) · car 50,9. Bench N60: 2,95 / 3,00. lht3 ERR [].
- Flügel-Rollen (FL) noch nicht gemessen.
## 1.97.9 (13:20) Aufbaustrukturen (I)
- WICHTIG Messfehler: bustest.js nutzte die Umgebungsvariable BUS für die Formen – dieselbe Variable liest TUNE('BUS') → die Aufbaustruktur war in allen bisherigen bustest-Läufen ABGESCHALTET (auch die Nacht-Messungen 1.97.0 und die BUTW-Bewertung). Jetzt SHAPES=… . bustestT.js misst an den Zielen (tx/ty) statt an Positionen.
- Richtig gemessen (N=3, Slotfehler Ziel / Position / Vergleichsform an Position): 2-3 5,2/6,7/8,5 · 3-2 5,6/7,1/7,9 · 4-1 4,6/6,9/7,8 · 3-2T 4,9/6,7/7,9. Erste Linie an den Zielen: 2-3 2,8 · 3-2 3,5 · 4-1 4,1 (inkl. Ballführer) → Formen sind klar verschieden; Positionen hängen 1–2 m hinterher (Laufweg).
- Fixes: (1) Torwart am Ball „belegt“ keine Station mehr (vorher fehlte bei 2-3 oft die mittlere Station der 2. Reihe); (2) TUNE BUX: keine zusätzlichen Kurz-/Sicherungs-/Rest-Jobs im Strukturbereich; (3) TUNE BUR: keine Rotationen (setR, z. B. inverse AV) in den Strukturbereich, solange die Struktur gilt. Ohne (2)+(3): Slotfehler Position 6,9/6,9/7,5/6,7 → mit 6,7/7,1/6,9/6,7. Bench N60: 2,88 / 3,03. lht3 ERR [].
## 1.98.0 (14:10) Flügel-Rollen (H)
- roletest POS=FL (LA/RA/LM/RM). Vorher Breite im Ballbesitz bei allen 17,4–19,7 m. Neu TUNE FLR: Korridor- und Breite-Aufgaben nach Rolle (ifl/ist/rd meiden die Seitenlinie, fl/fsp/dfl geben die Breite). Danach: fl 20,8 m · ifl 16,2 · ist 16,9 · rd 17,2 (Raumdeuter Schüsse 3,3, H 61). Bench N60: 3,13 / 3,07 (Mittel 3,10 – oberer Rand, beobachten). lht3 ERR [].
- 14:45 J geprüft: (1) Werfer hält den Ball ~13 s: Sim-Wartezeit Einwurf = ri(6,12)·1,7 (dT.ti) → 10–20 s; das ist die gewollte Netto-Spielzeit-Kalibrierung (nicht ändern, Vorgabe Jascha). (2) Hackenpass versucht (Pass-Clip unsichtbar + Bein-Schwung per Knochen): ohne aktiven Clip fällt der Körper in die Grundpose (T-Pose-Arme) → verworfen. Braucht einen echten Clip (Mixamo „Soccer Back Heel“? – Browser-Wunsch für später: Mixamo nach Hacken-/Back-heel-Animation durchsuchen).
## 1.98.1 (15:00) Flugbogen + Annahme-Ruck
- Ball „schwebte“ s=8 251,2–251,4 s auf 1,27 m: Ursache die monotone Hermite-Interpolation (1.96.5) auch für die Höhe – am Scheitel Plateau. Höhe jetzt wieder Catmull-Rom (runder Bogen, Scheitel 1,37 m), Laufrichtung bleibt monoton (kein Überschießen). Q oldh=1 = alt.
- Annahme-Korrektur zum Körperteil jetzt höchstens so schnell wie der Ball (+6 m/s): vorher 0,9 m/Bild-Ruck vor einer Oberschenkelannahme (251,57 s), jetzt ≤ 0,35. Q nocap=1 = alt.
- probe3dx 8: ball 3 / tele 2 (bekannte: 71,33 Einwurf – Ball aus dem Aus in die Hände, Ersatzball-artig; 108,83 Einwurf hold; 208/209 Torwart), rcvf Median 0,13 m, lht3 ERR [].
## 1.98.2 (16:00) Fluider Aufbau gegen Pressing, Nachschieben (Jascha 12:58)
- Jascha: Problem ist nicht zu wenig Laufen, sondern zu viele Spieler HINTER dem Ball (kaum Anspielstationen außer quer/hinten/einzige Spitze). Messung kp-test/tk/ahead.js (Mitspieler vor dem Ball / davon frei anspielbar < 40 m): eigenes Drittel 7,0/3,4 · Mitte 4,2/1,9 · vorn 2,5/0,8. Hinter dem Ball im Mittelfeld v. a. Restverteidigung (IV 1,7 + ZDM 0,5 + AV/ZM ~0,7 = ~2,9, entspricht nRest 3) plus Unterstützung kurz/sicher und Nachzügler.
- TUNE AHU: wer eine Aufgabe vor dem Ball hat, aber > 5 m dahinter hängt, schiebt zügig nach (urg 0,35–0,6). Kleiner Effekt (Mitte 4,3/2,1).
- TUNE BUF: Aufbaustruktur wird fluide – presst der Gegner mit mehr Spielern als die erste Linie hat (oder doppelt den Ballführenden), kommt einer der vorderen fünf (Achter/Zehner/Flügel, sonst Spitze) zwischen die Linien entgegen (bei sehr hohem Pressing zwei). Messung buildup.js (Team 2-3 gegen Gegenpressing-Vorlage, N=6): herausgespielt 73 % → 77 %, Ballverlust im Aufbau 27 % → 21 %.
- Bench N60: 3,32 / 2,73 (Mittel 3,03). lht3 ERR [].
- OFFEN: Mitspieler vor dem Ball im Mitteldrittel weiter erhöhen (Ziel ~5, frei 2,5+) – nächste Runde.
- 14:00 Versuch „mehr vor dem Ball“ (Mitteldrittel): Unterstützungswinkel schräg nach vorn (SUPF) und stärkeres Nachschieben (urg 0,5–0,8 für alle hinter dem Ball mit Ziel vorn) → keine messbare Änderung (Mitte 4,0–4,1 vor dem Ball). Messung an den ZIELEN (aheadT.js): Mitte 5,3 vor dem Ball / 3,0 frei, vorn 3,7 / 1,7 → die Planung stimmt, die Spieler kommen nur nicht hinterher, weil der Ball schnell nach vorn wandert (ahdbg.js: viele Spieler 4–7 m/s unterwegs Richtung Ziel). Zurückgesetzt. Nächster Ansatz: Ballvortrag langsamer/geduldiger (mehr Ballhalten im Mittelfeld, bis Mitspieler aufgerückt sind) – Achtung Netto-Spielzeit/Tempo-Vorgaben; mit Jascha am Abend klären.
- 14:40 Versuch WAIT (Ballführer hält im Mittelfeld ohne Druck kurz, bis Mitspieler aufgerückt sind): N=8 Seed 7 Mitte 3,8 → 3,9 vor dem Ball, vorn 2,1 → 2,4; aber Torquote Mittel 3,26 (Seed 5 2,97 / Seed 6 3,55) → zurückgesetzt. Einordnung: Mit 3 Absicherern + 1–2 kurzen Stationen + Ballführer stehen im Mitteldrittel strukturell ~4 Mitspieler vor dem Ball – bei einem Ballführer im Mittelfeld ist das real nicht weit weg (Spitze, 2 Flügel, 1 Achter/AV). Mit Jascha am Abend an einer TV-Szene vergleichen, bevor weiter umgebaut wird.

## 1.98.3 (Glitch-Rundgang) Einwurf-Standsprung, Ball ins Aus
- Werfer mit Ball über dem Kopf: Standpunkt hing an der Zielrichtung (±1,45 rad Klemme) – lag das Ziel fast hinter ihm, klappte die Seite um und er sprang bis 3,9 m (s=3 19,2 s; s=8 108,8 s). Jetzt: Standpunkt einfrieren, sobald er steht, nur noch auf der Stelle drehen; Seiten-Hysterese (Q oldts).
- Ball rollt ins Aus und die Sim setzt ihn >4 m weiter: wenn die Bewegung gleichmäßig weiterläuft, kein Rücksprung-Fix (Q oldjump). s=3 0–30: vorher ball 3 / tele 1 / abw 25 → jetzt ball 1 (15,5 s Ball aus dem Aus zum Werfer, bekannt).
- s=3 ab 30 s und s=5 laufen im Prüfskript weiter in Timeouts (Live-Szene, Sim rechnet nach) – nicht weiter verfolgt.

## Rundgang 14:20
- rcvf (Ball–Fuß bei Annahmen): s=3 58 Annahmen Median 0,04 m, keine > 0,5 m; s=8 81 Annahmen Median 0,07 m, eine > 0,5 m (< 1 m). Sauber.
- probe s=6 0–30: nur 2 Ball-Ereignisse beim Tor (Ball im Netz vs. Sim-Mittelpunkt) – bekannt/unkritisch. s=7 läuft in Timeout.
- Video s=8 102–108 (Totale): keine Auffälligkeiten sichtbar.

## 1.98.4 Weniger Verlegenheitsschüsse
- Schüsse/Spiel lagen bei ~30 (real 24–26). Schussneigung aus 16–22 m (SH16 0,6→0,45), aus ≥22 m mit Block/Gegnerdruck (SH22K 0,15→0,1) und vor der 75. Min. ab 11 m (SH75K 0,82→0,72) gesenkt.
- bench N=60: vorher 3,32/2,73 Tore, ~30 Schüsse → jetzt 2,82/3,28 (Mittel 3,05), Schüsse 26,9/29,8 (Mittel 28,4). Rauschen bei N=60 ist groß (±1 Schuss, ±0,2 Tore); Richtung stimmt.
- tacstat ballbesitz kurz: 87 % Quote, 69 % Besitz – keine Regression.

## 1.98.5 Außenverteidiger-Rollen unterscheidbar (AVR)
- roletest (N=4) maß vorher kaum Unterschiede: Höhe im Ballbesitz av 52,2 / fv 51,0 / iav 48,9 / kav 54,7 / kfav 49,3 – der Flügelverteidiger stand sogar tiefer als der normale AV. Grund: in der Raumverteilung (Korridore, Breite, Restverteidigung) zählte nur der Trainer-Schalter avStil, nicht die Rolle.
- AVR: fv/kav bevorzugen die Außenkorridore und die Breite-Aufgabe, meiden die Restverteidigung; iav bevorzugt die inneren Korridore, meidet die Breite; kfav bleibt in der Restverteidigung, geht nicht weit vor.
- Danach: Höhe BB kfav 44,5 / av 49,1 / iav 49,2 / fv 52,1 / kav 54,0; Breite BB iav 14,0 / kfav 15,6 / av 16,6 / kav 17,4 / fv 19,7.
- roletest misst jetzt zusätzlich HoeheBB. bench N=60: 3,23 / 2,62 (Mittel 2,93), Schüsse 29,5 / 26,2.

## 1.98.6 Stürmer-Rollen unterscheidbar (STR), Sechser geprüft
- Sechser (roletest N=10, ohne Änderung): Höhe BB abr 47,0 / ksh 47,2 / sev 53,0; Pässe ksh/tsp/reg deutlich mehr. Ausreichend unterscheidbar. Ein DMR-Versuch (ksh in die letzte Linie) schob den ksh eher höher → verworfen.
- Stürmer vorher: ms 65,3 / f9 65,0 / hsp 69,4 / kn 65,1 – Falsche Neun und Hängende Spitze standen nicht tiefer.
- STR (Stärke STRK 3): f9/hsp bevorzugen kurze/Zwischenraum-Aufgaben und das Entgegenkommen, ms/kn/zsp die Tiefe und den Strafraum.
- Danach (N=6): f9 60,3 (66 Pässe, 5,0 Schüsse) / hsp 63,0 / kn 65,4 / ms 68,5 (44 Pässe, 7,7 Schüsse).
- ZOM-Rollen: im Test nur 2 Spiele mit ZOM (kaum 4-2-3-1-Teams) – nicht belastbar, offen.
- bench N=60: 2,93 / 2,88 (Mittel 2,91), Schüsse 28,8 / 27,4.

## 1.98.7 Zehner-Rollen (OMR)
- roletestZ.js (sucht Spiele, in denen das Team einen ZOM hat, N=8). Vorher: Höhe BB zeh 56,0 / sst 56,1 / tre 64,1 / eng 60,7; Schüsse sst 1,3 (Schattenstürmer schoss weniger als der Zehner, Enganche stand höher als der Zehner).
- OMR: Schattenstürmer bevorzugt Tiefe/Strafraum und sucht in Zwischenraum-Aufgaben die Abwehrlinie (+7 m bis zur Abseitsgrenze); Enganche bleibt kurz anspielbar (−4 m).
- Danach: eng 54,6 (73 Pässe) / zeh 56,0 (59) / sst 56,1 (2,6 Schüsse) / tre 64,1. Die Höhe des Schattenstürmers bewegt sich kaum (Abseitslinie/Aufgaben der Spitze begrenzen) – er kommt aber doppelt so oft zum Abschluss. Offen fürs gemeinsame Anschauen.
- bench N=60 unverändert 2,93 / 2,88 (Bench-Teams haben keine sst/eng).

## Taktik-Check nach den Rollen-Änderungen (16:15)
- tacstat N=3: walter 732/85 %/65 %/Linie 37,9 · ballbesitz 806/87/67/35,3 · gegenpress 652/80/55/34,9 · konter 571/79/49/26,2 · mauern 479/74/51/27,5 · fluegel 643/81/59/33,6. Reihenfolge bei Pässen/Quote/Besitz/Linie wie zuvor.
- gegenpress mit N=4 zweimal (Seed 5/6) gegen AVR/STR/OMR=0: Linie 35–36 vs 37,5–39, Ballgewinne vorn 22–24 % vs 28–29 %. Einzeln abgeschaltet (AVR=0 bzw. STR=0) kommt die Linie wieder auf ~38 – also kein einzelner Schuldiger, eher Rauschen/Wechselwirkung. Beobachten.
- Video s=8 130–134 Standardkamera: langer Ball auf den Flügel, Annahme und Mitnahme sauber.

## 1.98.8 Ballflug mit Schwerkraft
- Gegenpressing-Absicherung: tacstat N=6 Seed 7 – mit Rollen-Schaltern Linie 39,0 / Ballgewinne vorn 31 %, ohne 37,7 / 28 %. Der Unterschied von vorhin war Rauschen → abgehakt.
- Ballhöhe im freien Flug: zwischen zwei Sim-Bildern jetzt echte Wurfparabel (lineare Höhe + g/2·Δt²·k(1−k)), wenn Ein- und Ausflug-Geschwindigkeit zusammenpassen (kein Kontakt dazwischen); sonst wie bisher (Q oldh2).
- J „Ball schwebt bei s=8 251,2 s“: Ursache liegt in der Simulation – der Ball fällt dort nach dem Scheitel in 0,2 s statt 0,4 s auf Brusthöhe (Annahme). Darstellung jetzt etwas runder (Scheitel 1,32 statt 1,37 m Plateau), echte Lösung wäre eine Flugphysik-Korrektur in der Sim → Abend/zusammen.
- probe s=8 60–130 unverändert (nur der bekannte Einwurf), lht3 ohne Fehler.

## Hohe Bälle in der Sim (16:55)
- sim.js Ballflug (Z. ~1640) ist echte Schwerkraft (9,81) mit Aufsprung – die Sim-Flugkurve ist physikalisch. Der „zu schnelle Fall“ bei s=8 251,4 s ist der Annahmemoment: die Sim nimmt den Ball in Brusthöhe an und setzt z auf 0, der Renderer führt ihn in 0,13 s zum Annahmepunkt und lässt ihn dann abtropfen (rcvH-Block). Kein Sim-Fehler → nicht geändert.
- J „Ball-Nachziehen beim Passgeber“: durch das freie Rollen ab Kontakt (kickP, 1.97.x) erledigt; in den Videos heute nicht mehr gesehen.

## Letzter Rundgang (17:10)
- probe3dx s=7 0–15 und s=3 30–45: Timeout (Live-Szenen rechnen im Prüfskript zu langsam) – übersprungen.
- Handy-Check q=low (Querformat 915×412, Screenshot): Spielfeld, Werbebanden, Ordner, Spieler und Ball gut erkennbar, ohne Stadion (wie gewünscht). Hinweis: toDataURL liefert bei q=low Schwarz (kein preserveDrawingBuffer) – nur Prüfwerkzeug, im Spiel kein Problem.

## 1.98.9 Mindestabstände bei Standards (GAP), Abstoß durch den Innenverteidiger (GKIV) – Jascha 21.12. 23:35/23:44
- GAP (gapZone/gapTarget/gapHold/gapBad): Ecke 10,15 m von der Fahne (9,15 vom Viertelkreis), Freistoß/Anstoß 9,15, Einwurf 2, Abstoß und Freistoß im eigenen Strafraum: Gegner raus aus dem Strafraum, Elfmeter: alle raus + 9,15, Angreifer 1 m neben einer Mauer ab 3 Mann. Gegner weichen zurück und laufen um die Zone herum; der Schiri wartet bis zu 5 s mit der Freigabe.
- Schnelle Freistöße dürfen weiter ohne vollen Abstand laufen (Regel), aber nur, wenn keiner näher als 5 m steht.
- Messung tk/abst.js: Verstoß bei Ausführung vorher fk 66 %, ko 33 %, ti 11 %, gk 8 %, corner 2 % → jetzt 0 % (ko 2–3 %, Messgrenze Mittellinie).
- Falle: quickRestart zählte zurückweichende Gegner als „unsortiert“ → mehr schnelle Freistöße, Netto 59 statt 55 min. Behoben über m._gx/_gy. Danach netto.js N=24: 55,5 vs. 56,9 min.
- GKIV: führt ein IV den Abstoß aus, liegt der Ball seitlich am Fünfer (34 ± 8,3), Torwart zentral, zweiter IV breit gegenüber; meist (85 %) quer auf den Torwart. Vorher stand der zweite IV im Median 1,2 m vom Ball (tk/gkiv.js), jetzt 9 m.
- bench N=60: 3,33 / 2,78 (Mittel 3,06, oberer Rand), Schüsse 30,3 / 27,3. Beobachten.

## 1.98.10 Offline-Speicher
- sw.js: `const V = '?v=210'` wurde seit 1.98.3 nicht mitgezogen (sed suchte `const V = 211` ohne Anführungszeichen) → vorgeladene Dateien passten nicht zu index.html, offline drohte ein leerer Start. Jetzt 218. Release-Prüfung ab jetzt: `grep -c "v=N'" sw.js` muss 1 sein.

## NACHTPLAN 22.12. (Jascha 01:33, bis 06:30; Browser aus, kein Skip, Version ab 1.98.10)
[x] N1 Spieler vor dem Ball: PIN (pinFront) ist eingebaut, aber bench 3,18/3,18 → Tore müssen auf 2,7–3,1; Absicherung UND Anspielstation hinter dem Ball ist zu viel (Jascha). Vorbild gemessen (Lens–PSG Taktikkamera): Ball v 29–46 → 6–8 vor dem Ball, 3–6 davon >20 m; bei v 65–70 rund 4. Test: tk/aheads.js.
[x] N2 Eckenviertelkreise fehlen im 3D-Spielfeld.
[x] N3 Ecken/Unterbrechungen: dauern ewig, alle stehen herum → Wiederholungen, andere Perspektiven, Leben auf dem Platz, kürzer.
[~] N4 Animationen zu hektisch/abrupt/unmenschlich → Drehraten, Beschleunigung, Übergänge.
[x] N5 Trikot/Hose/Stutzen sind nur aufgemalt → eigene Stoffgeometrie, die absteht und sich bewegt.
[~] N6 Hackenpass (heelOK/heelLeg, eingebaut, &heelall=1, Testfall s=8 34,37 s Spieler 31), Kopfballannahme (Clips header-soccerball in /home/claude/mx_new/mixamo), Fotorealismus allgemein, Kameras.

## 1.99.0 Nacht 22.12. (Stoff, Regie, Laufwege, Ruhe)
- Stoff (clothBase/clothMat/dress/clothStep, nur PC-Modell MH10): je Körpermodell eigenes Kleidungsnetz (Trikot, Hose, Stutzen, Schuhe; Trainer: Anzug), geglättet + abgesetzt, Saum im Shader abgeschnitten, Feder je Spieler, Falten als Relief, Name + Nummer. &nocloth=1 zum Vergleich. Ladezeit +1–3 s. Achtung: Konstanten, die MH10 brauchen, erst NACH MH10 definieren (esbuild macht var daraus → stilles undefined).
- PIN (pinFront): Spitze/Flügel im Aufbau an der Abseitslinie. NS2: keine zusätzliche Rückpassstation, wenn hinten schon 3 sichern. Hinter dem Ball (45–60 m) 4,2 → 3,7; >20 m davor im Aufbau 1,4 → ~2,2; Vorbild PSG 3–6.
- xG-Skala XGK 0,76, fin 1,01 (die neuen Räume hoben die Chancenqualität). bench 2,92/2,77, xG 3,1, Schüsse 29,5.
- Regie: jede Ecke und viele andere Unterbrechungen zeigen die letzte Aktion nochmal aus anderer Sicht; neue Einstellung 'box' (Gedränge); Füllbilder wechseln. Ecke dauert 38 statt 51 s, Netto ~57,4 (vorher 55–57).
- Körperträgheit (P.rs Feder für Position, P.yv Drehmasse): Drehrate p99 686 → 321 Grad/s, >360 Grad/s 19,8 → 1,5 je Spieler/min; Beschleunigung p99 38 → 14,5. Q oldrs. Messung /tmp/hekt.py.
- Hackenpass (heelOK/heelBall/heelLeg), Kopfballannahme (mx:head-ctl), Standhaltungen (standArms), Eckenviertelkreise, Eckfahnen, hellere Ecken, Ecke im Viertelkreis, Gedränge bei Ecken aufgelockert, lange Haare gekürzt.
- Release ab jetzt über kp-test/release.sh VERSION N KINO "Text" (prüft alle Versionsnummern).

## 1.99.1 Schuhe, Zuschauer, Frisuren, Armhaltung
- Fußballschuhe als eigene Form (Querschnitte + Sohle, Stollen, Schnürung; an foot/ball-Knochen), nackter Fuß wird nicht gezeichnet. Stutzen ohne Lücke.
- mkFan(near): vordere 7 Reihen, Ordner, Balljungen und Fotografen als ausgeformte Figuren (Schultern, Hände, Gesicht, Schal). Ab QT>=3.
- Bob- und Langhaarmodell bekommen Kurzhaarfrisuren der anderen Modelle (&oldhair=1). runArms: Hände beim Laufen neben der Hüfte. Falten in der Achsel nicht mehr schwarz.
- Brustring nur vorn, Füllbilder auch vor dem Anstoß nach Toren.

## 1.99.2 Schrittfrequenz, Kamera nach Zeitsprung, Licht, Zuschauer-LOD
- cycLen(v): Doppelschrittlänge wächst mit dem Tempo (vorher fest 1,3/2,1/3,4 → 4 Schritte/s beim Traben). Jetzt 2,7–2,9 Schritte/s bei 3–4,5 m/s. Gelenkrucke (pops) 987 → 709. Q oldcy.
- doSeek setzt Ballgeschwindigkeit zurück: Kamera schaute nach Wiederholungen/Einstieg bis 2,5 s ins Dunkle (B + v·0,3 mit v = Sprung/dt). Das war ein echter Fehler im Spiel, nicht nur im Prüfskript.
- Zuschauer in drei Stufen (Reihe <4 fein, <11 mittel, sonst einfach): Dreiecke mid 42 → 20 Mio., ultra 74 → 38 Mio.
- Tageslicht heller (Feld im Tribünenschatten), TV-Farbstimmung (Rasen kühler/dunkler).
- Weniger Ecken: FLCO 0,46→0,36, BLCO 0,36→0,27. bench 2,58/3,02, Schüsse 27.

## 1.99.3 Regie-Feinschliff, Anzüge, Achselfalte
- freeView: Nahaufnahmen wählen den Winkel, bei dem in den nächsten 2,4 s niemand durchs Bild läuft.
- Wiederholung 'line' bleibt nah am Geschehen (Brennweite nach Abstand); 'rev'/'line' folgen hohen Bällen.
- Trainer: Anzug mit Revers, Hemd, Krawatte, Knöpfen (uSuit im Stoff-Shader).
- Achselfalte: kein schwarzes Loch mehr. Stufe low: Feld heller (zwei Strahler, Faktor 3,8).

## 1.99.4 Foul und Kamera
- Nach einem Foul bleibt der Grätscher kurz unten und steht in Ruhe auf (tkF/tkL), statt nach 0,8 s wieder zu laufen.
- Nahaufnahme: steht jemand länger als 0,45 s im Bild, wird auf einen freien Winkel umgeschnitten.
- Laufwege nachgemessen (geordneter Aufbau, N=6): v 25–50 5,7 vor dem Ball (PSG 6–8), v 50–75 3,8 (PSG ~4). FARD/FARV (mehr Tempo beim Nachrücken) bringt nichts.

## 1.99.5 Tageslicht, Eckenzahl
- Sommersonne war viel zu dunkel (mittlere Bildhelligkeit 50 → 72), bewölkt zu hell/blau (118 → 64). HEMI je Sonnenstand/Wetter, Belichtung angeglichen; Regen, Schnee, Nebel, phone und low geprüft.
- FLCO 0,36 → 0,2: geklärte Flanken gehen seltener ins Toraus. Ecken 12,7 → 10,2 je Spiel. bench 2,90/3,00 (Mittel 2,95), Schüsse 29,7. Netto 60,5 min (N=12).

## 1.99.6 Frisuren
- Pony, der über die Augen hing (sah aus der Ferne wie eine Augenbinde aus), wird beim Laden auf Brauenhöhe gekämmt (Prüfung: &dbghair=1).

## 1.99.7 Freistöße
- FKQ 0,3: Entscheidung „schnell ausgeführt" fällt einmal je Freistoß (vorher jede 0,2 s neu, dadurch 13 von 20 schnell; jetzt rund 3 von 18). Netto 59,8 min (vorher 59,3 bzw. 60,4 nach weniger Ecken), bench 2,92/2,82.

## 1.99.8 Laufökonomie, Einwurf/Ecke neu, Ballannahme, Torwart am eigenen Tor
- Eigentor-Ecke: Rückpässe zielten auf den Torwart auf der Linie und rollten zwischen den Pfosten ins Aus (3,3x je Spiel, meist lief der Torwart selbst darüber). GKBP: Zielpunkt mindestens 3,2–5,5 m vor dem Tor; Torwart mit Ball bleibt vor der Linie; Kullerball wird festgehalten. Prüfen: tk/mouth.js.
- GKFM 0,6: mitspielender Torwart (gkMut) auch ohne Druck normaler Anspielpunkt. Rückpässe je Team: Mauern 14, Gegenpressing 17, Ballbesitz 37, positionslos 36–46 (tk/twp.js, PRE=…, MIT=Fußballwerte).
- Frames: rt (Schütze), hd (Ball in Händen), rb (Ausführungsort), de (voraussichtliches Ende). deadPos: Ball bleibt in der Hand, Ecke wird 6,4 s vor Ausführung hingelegt. Renderer: tiP/tiOn, plc (Hocke), Regie zeigt das Hinlegen, danach den Strafraum.
- DTA: Dauer von Einwurf/Ecke aus den Laufwegen; TIAV: Außenverteidiger wirft ein; _vc: in Unterbrechungen so schnell gehen, dass man rechtzeitig ankommt; CMM: jeder Verteidiger nimmt einen eigenen Mann.
- Annahme: Ball stoppt am Fuß (nostop=1 schaltet ab). tk: /tmp/thru.py: 14 von 67 -> 2 von 64 zurückgezogene Bälle.
- Laufökonomie (tk/spz.js): 195 -> 159 m/min bei laufendem Ball, 13,7 -> 11,9 km je Spieler, Tempowechsel 5,4 -> 3,0 und Richtungswechsel 3,4 -> 2,1 je Minute. VA/VB/V0/KWL/KWM/FARD/FARV.
- Test wie live: kino.html?ahead=12 (nur 12 s Zukunft bekannt), Szene 9 wird mit /home/claude/mk9.sh erzeugt (nicht im Repo).
- bench 2,88/2,72; Netto 59,9; Ecken 8,5 (danach FLCO 0,42).

## 1.99.9 Unterbrechungen mit Inhalt, Fouls
- DTB: Dauer von Abstoß/Freistoß ebenfalls aus den Wegen (Abstoß 36 -> 27 s, Freistoß 30 -> 24 s, Einwurf 14–17 s, Ecke 30 s). „Schnell ausgeführt" fällt einmal je Unterbrechung (Einwurf 22 %, sonst 30 %).
- Abstoß: Torwart trägt den Ball sichtbar, Hocke, Hinlegen (rs.gpl), Nahaufnahme.
- HLD: Einwurf erst mit Ball in der Hand, Ecke erst mit hingelegtem Ball; auch in der Hintergrundsimulation.
- Ein-Bild-Aussetzer beim Wurf behoben (Annahmelogik griff im Wurfmoment).
- Fouls 15 -> 18 plus Karten (SIM_T.foul 1,12; Strafraumfaktor 0,14). bench 2,75/2,93; Netto rund 61–62 min.

## 1.99.10 Echte Spieler auf dem Handy, ruhigere Kamera
- kino/mhl/s01–s10.glb (zusammen 6,8 MB): MakeHuman-Modelle mit ~70 % der Körperdreiecke, Texturen 512 px webp (gltf-transform: weld, simplify, textureCompress, quantize ohne POSITION). phone/low nutzen sie samt Stoff statt der Puppe (MINQ und m=mx: weiter Puppe). Dreiecke phone 4,91 -> 5,12 Mio. Gröber geht nicht: bei 24 % fransen die Säume aus.
- Kamera: gleitendes Mittel der Ballbahn (-0,8 bis +2,2 s, Schwerpunkt 0,62 s voraus). Schwenktempo p95 13,1 -> 9,4 m/s, Ruck p95 30 -> 8, Ball nie außerhalb (oldcam=1 zum Vergleich, /tmp/camv.py).

## 1.99.11 Torwart beim Gegentor, Ball-Sicherheitsnetz
- Gegentor durch die Mitte: Torwart taucht ab, wenn der Ball an ihm vorbeikommt (tG), statt mit Fanghaltung stehen zu bleiben.
- Ball: sichtbare Sprünge (0,5–9 m) werden in 0,4 s ausgeglichen (nonet=1 schaltet ab).

## 1.99.12 Handy scharf, Stadion-Schalter
- Bug: Die PC-Auflösungsautomatik (PFT, Ziel ~50 fps) lief auch auf dem Handy, das auf 25–30 fps begrenzt ist, und drehte immer auf das Minimum (0,6). Jetzt nur noch PC; Handy regelt dynRes (Untergrenze 0,8). Grundauflösung low 1,5, phone 1,4 (ohne Stadion 1,6), Kantenglättung auch auf low.
- ⚙-Menü: „Stadion & Fans: an/aus" (G.settings.kinoS, URL stadion=0/1). Ohne Stadion 0,64 statt 5,1 Mio. Dreiecke. Keine Publikumsschwenks ohne Stadion.
- low/phone bei Nacht: mehr Grundlicht, Spieler von hinten nicht mehr schwarz.

## 1.99.13 (22.12.2026) – Pässe abfangen, Kopfball, TV-Grafik
- sim.js: Abfangen auf der ganzen Flugstrecke (ICP): je Pass und Gegner eine Prüfung am nächsten Punkt; passRisk passend dazu (Gegner im Weg = fast 0), Ausweichpunkt neben dem Mitspieler (ICL), Malus im Deckungsschatten (ICU). `SIM_T.pass` 1,1 → 0,92.
- Kopfball: `hdr()`, `headTo()`, `hiGo()`; Flanken und umkämpfte lange Bälle kommen auf 2,05 m an (KBH). Bildfeld `kf` = [Sieger, Gegner, Art].
- Torwart: nie Rückpass in die Hand (auch hohe), `gkT`/`gt` 1 = rollen, 2 = werfen. Elfmeter: auf der Linie, `s[9]` = Elfmeter, Kino lässt ihn vorher eine Ecke wählen.
- Balljungen `boyPos`/`bb`/`by`, Hütchen `conePos`/`gkCone`/`pk` (Bücken und Aufheben, PICKT).
- Kino: Einwurf über Kopf (thrArms), Abschlag mit fallendem Ball (DKF, Kontakt bei 2,1 s), eine Annahme-Logik (rcvBall), ruhige Drehung mit Ball in der Hand (hy).
- src3d/tv.js: gesamte TV-Grafik (HTML), unabhängig von der Engine. `c.xl` = letzte Startelf je Verein.
- Regie: `hold` vor jeder Nahaufnahme, `liveCut()`/`duel` = zweite Kamera im laufenden Spiel.
- Werkzeuge: kp-test/tk/shadow.js, icp.js, gkh.js, tacbench.js.
- bench N=60: 2,73 / 2,98 Tore, 29 Schüsse, xG 3,1, 1100 Pässe.

## 1.99.14 (22.12.2026) – Rollen und Regler mit Handschrift, Statistik wie Bundesliga
- `ROLESIG`/`roleLayer()`: jede Rolle zieht ihren Mann im geordneten Ballbesitz an ihren typischen Ort (ab ~38 m Höhe eingeblendet; darunter gilt allein die Aufbaustruktur). Abschaltbar mit ROLL=0.
- Regler verstärkt (TAC2): Distanzschüsse, Risiko, Positionsrotation, Positionsfreiheit, Flanken, Gegenpressing. Prüfstand: kp-test/tk/tacbench.js (ONLY=, PART=), Rollen: roletest.js.
- Werte: dec 9,6 · pass 0,8 · cross 1,5 · out 0,95 · tack 0,92 · risk 1,35 · fin 1,05; Pass wird nicht mehr „am Fuß" weggewürfelt (PBLP), das macht das Abfangen auf der Strecke. buli.js vergleicht alles mit der Bundesliga.
- Kino: Schuss- und Passbein trifft jetzt den Ball (CONTACT war der Rückschwung: strike 0,37, pass 0,44, chip 0,47). Abgefälschte Bälle: Bein im Passweg (`df`). Sicherheitsnetz gegen springende Spieler (rj). Abstoß wartet, bis der Ball liegt.
- scan.py (in /tmp, Kopie in kp-test): automatische Bildfehlersuche über eine ganze Halbzeit.
- bench N=60: 2,82 / 2,80 Tore, 28 Schüsse, xG 2,9, 1077 Pässe, Quote ~80 %.

## 1.99.15 (22.12.2026) – Annahme in der Simulation, Engine-Schnittstelle
- RCP: Der Zielspieler nimmt flache Bälle am nächsten Punkt seiner Bahn an (nicht erst dahinter); zu kurz/lang: Ball rollt bis 0,6 s weiter, der Spieler geht hin (Empfänger mit voller Regelung, kW 2,4). Annahme nur noch bis ~1,7 m (hoch 2,7 m) statt 4,4 m.
- Passquote nach Opta: ungenauer Pass, den ein Mitspieler zuerst erreicht, zählt als angekommen (b.pf); misslungene Annahme ebenso.
- Aufbau: Stationen der Struktur werden zügig besetzt (BSP). bustest: 1. Linie 2-3: 3,0 / 3-2T: 2,9 / 4-1: 3,9, Abstand zur Vergleichsform 2,1/1,2/0,7 m.
- Kino: Assistent macht dem Eckenschützen Platz; Bedienleiste blendet auf dem Handy wieder aus.
- ENGINE.md: Beschreibung aller Bild- und Ereignisdaten für eine Engine.
- OFFEN: echte Eigentore (Tor-Ereignis p = Schütze steckt in Ticker, Berichten, Statistik – eigenes Feld nötig).
- bench N=60: 3,07 / 2,92 Tore, 27 Schüsse, xG 3,0, 1042 Pässe, Quote ~81 %, netto ~60 min.

## 1.99.16 (22.12.2026) – Feinschliff nach Durchsicht
- Torjubel: Kamera vor dem Schützen (er läuft auf sie zu), an der Eckfahne Schnitt auf die Traube.
- Einwerfer schaut gerade ins Feld, bis das Ziel bekannt ist (kein Hin- und Herdrehen mehr, 287° → 131° inkl. Umdrehen nach dem Aufheben).
- Nach dem Tor: Ball springt nicht mehr mitten im Abschlag, sobald der Torwart ihn aus dem Netz holt, gilt die Bahn der Simulation.
- Durchsicht mit scan.py (5 Partien, je eine Halbzeit bzw. 15–20 min): keine schwebenden Bälle, keine springenden Spieler mehr außer Einzelfällen <0,6 m.

## 1.99.17 (22.12.2026) – Torwart läuft sich frei, Highlights, Uhrsprung nach der Pause
- `gkSup` (sim.js): Torwart als sichere Station nach hinten. Schiebt zur Ballseite (vorher absichtlich zur ballfernen Seite, GKTR), bleibt hinter dem Ball, sucht aus 36 Punkten den freien Passweg und läuft schon los, während der Ball zum Innenverteidiger unterwegs ist. Messung gks.js: ballseitig 42 % → 96 %, zugestellt 15 % → 7 %. Klassischer Torwart und Aufbaulinie mit Torwart schieben ebenfalls mit. Schalter GKSUP.
- Highlight-Modus: nur Tore, Elfmeter, Aluminium, Paraden ab xG 0,12 und Fehlschüsse ab xG 0,15 (gut 10 Szenen je Spiel). Freistoßpfiffe und Platzverweise sind keine Highlights mehr.
- `shiftTimes` (match.js): zur zweiten Halbzeit springt die Uhr von 45+x auf 45:00. Alle gemerkten Zeitpunkte springen jetzt mit; vorher lagen sie bis zu 5 Minuten in der Zukunft (Laufpausen, Spieler am Boden, Scannen, Trainerentscheidungen, Kopfball-Anzeige → Ball flog in 3D quer über das Feld).
- 3D: hoher Ball bei der Annahme per Kopf/Brust springt nicht mehr 1,5 m nach oben (Höhe wird übergeblendet statt addiert).
- Bench 4×60 Spiele (Seeds 5–8): 2,71 Tore, xG 2,98, 27 Schüsse.

## 1.99.18 (22.12.2026) – Pässe mit Druck, Regie bei langen Pausen
- ballAt: ein getretener Ball ist ab dem Treffer sofort schnell (Ka/Kb). Vorher beschleunigte er erst über 0,15 s bzw. 2,5 m in der Luft, das wirkte weich.
- Regie: vor einem Einwurf mit Trinkpause oder Wechsel nicht mehr bis zu 80 s Nahaufnahme des Werfers, sondern wechselnde Bilder; der Werfer kommt erst 13 s vorher groß ins Bild.
- Schatten von Spielern, die nicht auf dem Platz sind, werden ausgeblendet (dunkler Fleck am Anstoßpunkt).
- Jubel: wer beim Rückweg noch unterwegs ist, läuft ihn zu Ende (vorher Sprung um bis zu 4,6 m).

## 1.99.19 (22.12.2026) – Paraden, Abpraller, Trinkpause
- Parade: der Ball fliegt mit echtem Tempo bis zu den Händen (Kontaktzeit = kürzester Abstand Bahn–Hände), vorher wurde er auf den letzten 2 m mit 55 m/s angesaugt. Abgewehrte Bälle prallen sofort weg (Rs.par), statt 0,4 s in den Händen zu kleben und dann 10 m zu springen.
- Bälle, die nach dem Pfiff noch schnell ins Aus fliegen, laufen flüssig (outR). Vorher sprangen sie in 0,2-s-Schritten.
- Trinkpause: die Totale zeigt die Mannschaften an der Seitenlinie statt den liegenden Ball (DRK).

## 1.99.20 (22.12.2026) – Schussverteilung
- Distanzschüsse vor allem von Mittelfeld und Flügel (lsR: ST 0,6, Mittelfeld/Flügel 2,4). Außerhalb des Strafraums 5 → 7 Schüsse je Spiel (Bundesliga 9–10).
- Vielschützen werden ab dem 4. Schuss enger gestellt (SHR, PSR): Anteil der Mittelstürmer an allen Schüssen 43 % → 33–38 %.
- Kopfbälle gefährlicher (HDX 0,44 → 0,75, Ecken zusätzlich ×1,4): Kopfballtore waren mit 0,2 je Spiel zu selten.
- Bench Seeds 5/6: 2,65/2,82 Tore, xG 3,0, 27 Schüsse.

## 1.99.21 (22.12.2026)
- Torwart steht nach dem Blocken am Boden in einer Bewegung auf (Liegephase des Clips endet bei 2,2 s). Vorher stand er schon, klappte wieder zusammen und stand noch einmal auf.
- Highlight-Modus: nach Toren 15 s statt 7 s, damit der Jubel zu sehen ist. Test lhl.py: nur Tore und Chancen als Szenen, 3D läuft synchron (Versatz 0,1 s).

## 1.99.22 (22.12.2026) – Fehlschüsse
- Fehlschüsse fliegen weiter: gut die Hälfte über die Latte (Endhöhe b.zE, Schussbahn s[10]) in die Kurve, der Rest am Pfosten vorbei bis zur Bande. Vorher ging jeder Fehlschuss seitlich vorbei und blieb auf der Torauslinie liegen (Schalter OVB, MSV).
- Tickertext passt dazu: drüber/vorbei (e.ov) und linker/rechter Pfosten (e.ecke) kommen aus der echten Bahn.
- Bench 1.99.22 (162 Spiele, Seeds 5/6/7/9): 3,26 Tore, Seeds 5+6 allein 3,00 → Abschluss fin 1,05 → 1,02.

## 1.99.23 (22.12.2026)
- Schussflug endet genau in dem Bild, in dem die Simulation ihn auflöst (sxT). Vorher blieb der Ball am Pfosten oder an der Linie bis zu 0,1 s stehen und sprang ein Stück zurück.
- Bench 1.99.22 mit fin 1,02: Seeds 5/6 je 60 Spiele 2,75/2,70 Tore.

## 1.99.24 (22.12.2026) – Einwürfe und Trinkpause
- Einwerfer, der den Ball selbst holt, kommt jetzt wirklich bis zum Ball (Grenze 4,6 m statt 2 m neben dem Feld, m._fO). Vorher stand er davor, das Spiel wartete bis zu 26 s und versetzte ihn dann ohne Ball an die Linie.
- Trinkpause, Behandlung und Rudelbildung: keine schnelle Ausführung. Vorher lief das Spiel mitten in der Trinkpause weiter, und der Einwerfer sprang 60 m übers Feld.
- Test tele.js: 0 Spielersprünge über 3 m in 16 Spielen (vorher etwa 1 je 2 Spiele).

## 1.99.25 (22.12.2026)
- Highlight-Modus: Platzverweise (Rot und Gelb-Rot) sind auf Wunsch wieder dabei.

## Plan ab 23.12.2026 (mit Jascha abgestimmt)
1. Optik-Test in Unreal 5.9 (nur PC): eingefrorene Szene mit Spielern, Stadion, Licht.
2. Ganzes Spiel live in Unreal. Die Simulation (sim.js) bleibt das gemeinsame Gehirn für PC und Handy, Unreal zeigt nur an (Deko-Physik: Netz, Stoff, Haare).
3. Eigenes PC-Programm, Spielstand-Austausch PC <-> Handy, Menüs nach und nach neu.
4. Danach große Ballphysik IM EIGENEN GEHIRN (Jascha: „extrem wichtig“): Luftwiderstand, Drall, Aufsetzer, nasser Rasen, Abpraller von Pfosten und Körper. Danach Tore, Passquote usw. neu eichen.
Umschalter in den Einstellungen: die jetzige 3D-Ansicht bleibt dauerhaft als klassische Ansicht. Handy: nur 2D und jetzige 3D-Ansicht.

### Wünsche zur PC-Fassung (23.12., Jascha)
- Ziel bleibt Fotorealismus. Rasen-Vorbild: dicht, sattes Gelbgrün, kräftige Mähstreifen, leichte Flecken, ausgefranste Linien (zwei Fotos geschickt).
- Viele verschiedene Spiel-Looks (Tageszeit, Wetter, Stadion, Stimmung).
- Großer Trikot-Editor (Muster, Farben, Wappen, Sponsor, Schrift) wie bei den Online-Designern, dazu Import eigener Trikotbilder aus einem Ordner wie beim Football Manager. Lizenzierte Trikots liefern wir nicht mit.
- Grundlage: seit Runde 3 hat jeder Spieler ein Trikotbild (links vorne, rechts hinten), `/home/claude/unreal/r3/mk3.py`.
- Unreal-Test: 80–90 FPS im kleinen Editorfenster (Runde 2, RTX 3060). Nanite bei Spielern abschalten, sonst werden Köpfe zerstört.
- Langfristig Skin-System: Logos, Trikots, Spielstandsanzeige, Aufstellungstafeln, Bauchbinden als austauschbare Bilder + Einstellungsdatei in einem Ordner, dazu Baukasten im Spiel (Farbe, Form, Schrift, Position). Mitgeliefert werden nur eigene Entwürfe, Original-Designs der Bundesliga bauen wir nicht nach; Nutzer legt eigene Dateien selbst ab.
- Farberkennung: Das Spiel liest die Hauptfarben jedes Trikots (auch importierter) aus dem Bild und verhindert ähnliche Paarungen: Heim gegen Auswärts, beide Torhüter gegen alle Feldspieler, Schiedsrichter. Bei Konflikt automatisch Auswärts-, Ausweich- oder Hosen/Stutzen-Wechsel (Farbabstand wie das Auge, auch bei Rot-Grün-Schwäche).
- Torwarttrikots eigenständig editierbar und importierbar.
- Trikot-Runde 4 nach Jaschas Fotos (nur Machart, keine Vereinszeichen): breiter gerippter Kragen mit Kontraststreifen, breite Ärmelbündchen, sichtbare Nähte an Schulter und Seite, gesticktes Wappen mit erhabenem Rand, glattes glänzendes Sponsor-Flock, feines Mesh; Schnitt gerade und lockerer, bis über den Hosenbund, Ärmel bis kurz über den Ellbogen, Sponsor etwa 60 % der Brustbreite, keine Beule auf der Brust.
- Trageweise je Spieler als feste Eigenheit: Trikot in der Hose (ganz oder nur vorne) oder darüber; dazu (fest zugesagt) Stutzen hoch/tief, lange Ärmel und Unterziehshirts, bei Kälte häufiger. In der Hose = Stoff bauscht leicht über dem Bund, Hosenbund sichtbar.

### Unreal Runde 3/3b, Ergebnis (23.12., 01:00)
- Läuft fehlerfrei. FPS im Editorfenster (RTX 3060): Nah 87, Totale 71, ohne Halme 95, ohne Schatten 106, feine Schatten 81. Die 8 FPS der ersten Messung waren ein Messfehler (Editor beschäftigt/Hintergrund).
- Halme: Specular 0, Roughness .95, dunkle Subsurface-Farbe, sonst weißer Raureif im Gegenlicht (`kabinenpredigt_3b.py`).
- Offen für Runde 4: Spielerschatten auf dem Rasen fast weg (vier fast gleich helle Fluter), zackige Schattenkanten auf Trikots (feinere Schattenauflösung half NICHT), Rasen einen Tick zu giftig, Trikotschnitt/Kragen/Stickerei/Trageweise, Haare wie Helm, Fans grob, Köpfe (MetaHuman prüfen).

### Unreal-Nachtschicht (23.12., 01:00–03:15), Stand und Rezepte
**Ergebnis:** Eine echte Szene aus sim.js (Seed 73, 2. HZ, t 1965–1979,5: Konter, Sauer schießt drüber) läuft in Unreal mit 22 Spielern, Schiri-Gespann, 46.872 Zuschauern, als Film (Nacht und Nachmittag) und live im Editor mit 47–66 FPS (kleines Fenster, RTX 3060).
**Arbeitsweise:** `kabinenpredigt_helfer.py` läuft in Unreal und führt Skripte aus `Downloads/Kabinenpredigt_Runde3/Auftraege` aus; gemeinsame Funktionen in `lib/kpl.py`. Große Pakete in 24-MB-Teile zerlegen (`paket()`). Quelltexte: `Sicherung/quelltexte.tgz` auf dem PC.
**Level:** `/Game/Kabinenpredigt/Konter` (Flutlicht), `/Konter_Tag` (Sonne), Sequenzen in `/R5`.
- Bewegung: `r5/dumpanim.py` zieht Knochenmatrizen aus kino.html (KINO.pl + Schiris per Umschreiben), `r5/beweg.py` baut je Spieler eine GLB mit Skelett, `freidrehen()` hält Unterarme aus dem Rumpf (Fehler der Handy-Clips: Arme stecken im Bauch!).
- Kleidung: `r4/stoff.c` (XPBD-Stoff) + `r4/kleid.py`/`anzug.py`: Trikot, Hose, Stutzen, Kragen, Bündchen, in/über der Hose, Unterziehshirt. Trikotbild 4096x2048, links vorne, rechts hinten, Maße WX .54, Y .80–1.58.
- Haare: `r4/haar.py` (Strähnen). Stadion: `r4/stadion.py`. Zuschauer: `r4/fans.py`, Farbe je Person über PerInstanceRandom + Palette, Bewegung über World Position Offset.
- Licht: Schattenraster bei breiten Spots zu grob -> gerichtete Lichter; ein Fluter muss dominieren, sonst löschen sich Schatten aus. Tribünen auf Lichtkanal 1. Belichtung manuell (Nacht -5.7, Tag -6.55, Himmel 5).
- Zweiseitige Halme/Haare: Normale mit TwoSidedSign multiplizieren, sonst werden sie von unten beleuchtet. Texturen `never_stream`.
- Nanite bei Spielern aus (Raytracing nutzt das grobe Ersatznetz -> Schattenflecken), bei Zuschauern an.
- Endrender: r.ScreenPercentage 100, AA aus, 10–12 Zeitproben (ca. 0,6 s/Bild); schnell: TSR + 4 Proben (0,3 s/Bild).
**Trikot-Editor** Prototyp: `/home/claude/unreal/editor` (`seite.html`, `modell.py`, `baue.py`), 5 Sätze, 15 Muster, Wappen/Sponsor/Rücken, Bildimport, Farbprüfung (Lab + Rot-Grün-Schwäche), Export des Trikotbilds.
**Offen:** Editor-Bild automatisch in Unreal übernehmen; Spiel live an Unreal koppeln (sim.js -> Knochen in Echtzeit, dafür Clips als AnimSequences statt fertiger Matrizen); Köpfe (MetaHuman); dynamische Falten; Tornetz-Physik; Bänke/Trainer; Rasenhalme überall; WQHD-Vollbild messen.
**Nachtrag Armschwung (23.12.):** `r5/arme.py` ersetzt die Armhaltung der Clips (Arme gegengleich zu den Beinen, Beugung/Weite nach Tempo, gekrümmte Finger; Gesten über Schulterhöhe bleiben; nicht für Torhüter und Linienrichter). Vorschau: `r5/pruef.py ids bilder`. Lokal geprüft, **in Unreal noch nicht gesehen**: Unreal ist um 03:18 beim Import (`Auftraege/020.py`, neue Ordner `R5/C_*`) abgestürzt, Ursache offen. `r8p` liegt ausgepackt auf dem PC, 020.py ruft aber `paket('r8')` auf: vor dem zweiten Versuch diese Zeile entfernen und in kleinen Schritten importieren.
**Lehre:** Der Abschalt-Wecker lief als Tick in Unreal und starb mit ihm. Künftig unabhängig von Unreal stellen.

### Bewegungen in Unreal: echte Aufnahmen (23.12. vormittags)
**Wünsche Jascha:** möglichst viele verschiedene Bewegungen; Torwart: sehr viele Paraden inkl. großer Block, alles aus den Neuer-Videos, notfalls selbst gebaut; tagsüber allein weiterarbeiten und ab und zu Videos schicken; ohne Freigabe einfach an anderem weiterbauen.
**Quellen** (`/home/claude/unreal/mocap`): CMU (frei, auch kommerziell; `cmu/*.bvh`, `bvh.py`), Anderson Rohr „Free mocap pack 05: Soccer“ (kommerziell ok, nicht als Paket weitergeben; `rohr/`, `rohr.py`), Mixamo-Originale aus `/home/claude/mx_new` (`mixa/`, `mixa.py`). Epics „Game Animation Sample“ NICHT benutzt: Fab-Hinweis „Verwendung mit KI zulässig: Nein“.
- `db.py` baut Datenbank (609.156 Bilder, 5 Tempi, gespiegelt), `match.py` = Motion Matching (Laufweg + Blick -> passende Aufnahme, Überblendung 9 Bilder, Fußverankerung per IK, Ballkontakte, Schuss mit richtigem Fuß, Blick zum Ball, Finger). Ruhig wechselnde Spieler: `ruhe`.
- `parade.py`: 14 Grundparaden (gespiegelt 28), `waehle()` sucht passend zum Ball, `halte()` passt Sprungweite/-höhe an und führt Hände/Fuß per IK zum Ball. Fehler Hand–Ball meist 1–10 cm.
- `schau.py`: Paradenschau (12 Schüsse) -> Level `/Game/Kabinenpredigt/Paraden`.
- **Fund fürs Handyspiel:** `kino/mxh*.bin` hat falsche Armdrehungen (Hände im Bauch). Die Originale sind richtig -> Clips aus `mixa/` neu umrechnen.
- Kleidung: Gewichte jetzt über das Stoffnetz geglättet (`glaetten` in beweg.py), kein Zackensaum mehr. Torwarthandschuhe vorhanden.
**Unreal-Absturz geklärt:** Grafikspeicher (12 GB) nach MRQ-Render voll, danach stirbt jeder Import. Lösung: `waechter.py` startet Unreal nach jedem Render neu (NEUSTART.txt), bei Absturz oder Hänger ebenso; startet mit `-ExecCmds=py …helfer3.py` (NICHT -ExecutePythonScript, das beendet den Editor). Erledigte Aufträge in `erledigt.txt`.

### 23.12. vormittags: Konterabwehr, Fußabwehr, Karte, Temperaturwache
- **sim.js KST (Steller):** Kommt der Presser nur von hinten, läuft der Verteidiger mit dem frühesten Kreuzungspunkt dem Ballführenden den Weg ab, ein zweiter sichert. Ausgenommen von „höchstens zwei auf den Ballführenden". `_stl` = voller Sprint (vorher 77 %). Schalter `KST=0` = altes Verhalten. Prüfstand: kp-test/tk/kst.js (Anteil ungestörter Abschlüsse nach langen Läufen 83 % → rund 53 %), kstd.js (Einzelläufe), kfind.js (Szenen suchen).
- Zweite Runde nach Jaschas Hinweis (Stürmer dribbelte sich durch drei Mann): `_stl/_stV` = Verteidiger geht das Tempo des Ballführenden mit (vorher Punktverfolgung, 3–4 statt 8 m/s); `blockV` = Gegner im Laufweg bremst den Ballführenden; `HAK` = Haken/Finte nach Dribbling gegen Zweikampf; Ausgespielte (`beat`→`_bt`) verlieren den Schritt; ausgespielte Verteidiger zählen nicht mehr als Hilfe, der Torwart kommt raus. Ungestörte Abschlüsse nach langen Läufen 90 % → rund 25 %.
- Ausgleich: fin 1,2, foul 1,05. bench 2×60: 2,87 / 2,97 Tore, 21–23 Schüsse, 18–20 Fouls (mit foul 1,0), Konterschüsse 1,2 je Team, Netto 62–64 min. Veröffentlicht als 1.99.26.
- Einhändige Paraden nach Lloris-Zeitlupe: nachbau.py `flug1` (obere Hand, Landung Unterarme, Rolle), `lang1` (untere Hand flach, Rolle über den Rücken), `hand1` (Reflex); lokale Posen `L=1`, Rollwinkel `ro`, Hände/Kopf gefedert.
- **Unreal:** mocap/nachbau.py = selbst gebaute Paraden (spagat, block, hampel, reflex; spiegelbar), mocap/griff.py = Karte zwischen Daumen und Zeigefinger, Konter 2 aus Seed 7, 2. HZ ab 1758 s (anim_k2.npz, ANIM= setzen!), Sequenzen K2_*. Figuren E*, Q*, T* in /R5.
- **PC:** temperatur.py misst alle 15 s (Abbruch ab 86 °C/60 s). Rendern: max. 72 °C, 155 W. Leerlauf dank t.MaxFPS 6: 42 °C, 14 W.
- Torwart-Vielfalt nach Jaschas Fotos: `block2` (tiefer Spreizblock), `block3` (hineinrutschen), `block4` (sitzend, Arm hoch), `kurz1` (einhändig aus kurzer Distanz), `ueber1` (Übergreifen + Rolle rückwärts). `abwandeln()` streut Haltung/Tempo je Aufruf, `wahl(seit,h,zeit,frei,rn,zuletzt)` wählt: Eins gegen Eins → Blockvariante, über 2,15 m → Übergreifen, Zeit < 0,34+0,17·Abstand → einhändig, sonst fangen; zuletzt gezeigte nach hinten. OFFEN: Netz beult nicht aus, Auswahl in Live-Match und Handy-3D einbauen.
- **Tricks (sim.js `trick()`):** Haken-Ereignis wählt nach Dribbling/Ballkontrolle Tempo, Körpertäuschung, Haken, Übersteiger, Roulette (ab ~80, nur langsam); Stürmer bekommt Seitwärtstempo, der Ausgespielte fällt auf die falsche Seite; `S.trk`, im Szenenbild `tr`. shot 0,83, fin 1,26, foul 0,97. Darstellung: mocap/trick.py (Lehnen, Verlagern, Fuß über den Ball, Opfer). Szene Konter 4 = Seed 8, 2. HZ 1698–1732 s, anim_k4.npz.
- Paraden: `sprung` = dem Stürmer entgegenspringen; `rolle()` = gestreckt in Flugrichtung rollen (Kopf zur Torlinie); `aufstehen()` = echte Mixamo-Aufnahmen (Bauchlage, Torwart, Knie), danach Grundstellung. Flugparaden enden jetzt mit Schulterrolle wie Tim Wiese (`kopfueber()` + ROLLE = echte Aufnahmen dive-roll/big-jump-to-roll, ausgerichtet an der Flugrichtung), danach Drehung zum Feld. bench 3×60: 2,97/2,62/2,63 (fin 1,26), veröffentlicht 1.99.27 mit fin 1,3. HANDY: Trick-Animation in der 3D-Ansicht noch offen.
- bench 1.99.27 (fin 1,3), 2×60: 3,12 / 3,22 Tore, 24 Schüsse, 21–22 Fouls. Für die nächste Version fin 1,27 (nur lokal).
- Als Nächstes: Auswahl `wahl()` + Tricks in der Handy-3D-Ansicht; Netz beult aus; Live-Match aus sim.js in Unreal; Sturmabschluss auch bei Tor mit Jubel; Zuschauer variieren.

### 23.12. nachmittags: Torwartflüge nach echten Aufnahmen, Vorlegen, weniger Dribblings
- **`mocap/flug.py`** ersetzt flug1/lang1/ueber1: Grundlage sind die Mixamo-Hechtsprünge (echte Aufnahme), Flug nach Physik (waagerecht konstantes Tempo, Schwerkraft, Aufkommen gefedert, Reibung), obere Hand im Bogen übers Gesicht, Unterarme zuerst. Enden: `pendel` (oberes Bein schwingt, übers Knie hoch), `bauch` (auf den Bauch, hochdrücken), `rolle`. `flugprobe.py name,sp,seed,ende` = Bildstreifen (BLICK= Blickwinkel), `ruck.py` = Beschleunigungsspitzen. Vorbilder: Trainingsvideos zu Hechten, Landetechnik, Übergreifen, GoalkeeperPro (Unterarme statt Ellenbogen, gestreckte Seitlage, Beine holen Schwung).
- **Abrollen, Vorgabe Jascha:** gestreckt, Knie durchgedrückt, seitliche Rolle in Flugrichtung (Kopf zur Torlinie), Hände vor der Brust, nach einer Rolle damit hochdrücken und stehen. KEIN Purzelbaum. Dient dazu, Schwung herauszunehmen: nur bei weitem UND hohem Flug (Distanzschuss mit Auftaktsprung, Zwischenschritt), nicht inflationär.
- Block-Paraden: `stuetze()` legt Knie, Schienbein und Spann wirklich auf den Rasen (vorher schwebte das Bein 15–30 cm).
- **sim.js:** weniger Duelle (`ZWR` 0,55, `HAK` 0,32), wer gerade einen ausgespielt hat, kommt am Nächsten schwerer vorbei (`_drT`, `DR2`), derselbe Verteidiger fällt nicht gleich noch einmal herein (`_btC`). Dribblings 239 -> 145 je Spiel.
- **Vorlegen (`vorlage`, `vorlageJagd`, `b.vg`, Idee Jascha):** im Sprint wird der Ball 1,5–4 m vorgelegt, weniger Kontakte = schneller (0,95 statt 0,8 des Sprints), Ball ist dabei frei: Verteidiger/Torwart holen ihn, wenn sie eher da sind (Torwart nur im Strafraum, erst wenn der Ball weg vom Fuß ist). Nach jeder Finte Stoß in den Raum. Szenenbild `vl`, kino zeigt den freien Ball.
- bench (fin 1,16) 2×50: 3,16 / 3,18 Tore, 24–27 Schüsse, xG 2,9–3,3, 23 Fouls -> veröffentlicht mit fin 1,12.
- Als Nächstes: Szene „zu weit vorgelegt, Torwart taucht in den Ball, Stürmer springt drüber“ (Vorbild 1-gegen-1-Trainingsvideo), Auftaktsprung + Zwischenschritt vor weiten Flügen, Verteidiger seitlich gestellt zurückweichend.
- **Auftaktsprung (`flug.auftakt`), an Spielszenen gemessen:** Füße lösen sich 0,10 s vor dem Schuss (etwas enger), höchster Punkt beim Schuss (~5 cm), 0,08 s danach breite, tiefe Landung; Auftaktschritt mit dem ballnahen Fuß (klein: Fußspitze, Knie, Schulter in einer Linie) bei +0,18 s, Abdruck +0,30 s. **Zwischenschritt** = seitlicher Anlauf, nur wenn ≥ 13 Bilder Zeit und Weg > 1,6 m; gibt mehr Absprungtempo. `t0` = Schussbild an `halte()` geben.
- **Rolle, Korrektur Jascha:** Tempo geht nicht verloren, sondern trägt ihn auf die Füße (Vorbild Kurzvideo „Spin Technique“). Gleichmäßiges Drehtempo ~8,4 rad/s, Aufstehen blendet schon in der letzten Vierteldrehung ein, Restschwung läuft aus.
- **Ruckeln beseitigt:** `aufstehen()` nahm bei erhöhtem Tempo ganze Bilder (jetzt Zwischenbilder), `glatt.py`: `weich()` (zeitliche Glättung, am Ballkontakt fast aus), `hoch()` (60 Bilder/s kubisch), `zittern()` (Messwert). Alle GLBs jetzt mit 60 Hz.
- **Klau-Szene (`mocap/klau.py`, ANIM=anim_k5.npz):** Szene aus sim.js über `tk/mkscene3.js` (SEED=5 G=5, 511–529 s; vorher `/tmp/twf.js`-Suche nach Vorlagen, die der Torwart holt), `dumpanim2.py … 11`, Torwart `tauch`, Stürmer `sprung()` darüber. Figuren M* in /R5, Sequenzen K5_*; Paradenschau N*, ParN_*.
- **Torwart im Eins gegen eins (Idee Jascha, `GKV`, Ende von `vorlageJagd`):** schiebt bei jedem Vorlegen heraus, solange der Ball weg vom Fuß ist, steht, sobald der Stürmer dran ist; beim letzten Vorlegen (nächster Kontakt < 17 m) geht er durch und setzt den Block (`_blk`, `BLKX` 0,8). Schüsse mit Torwart näher als 4,5 m: 12 % -> 23 %. bench 2×50: 2,92 / 3,04 Tore, 23–24 Schüsse, xG 2,7–3,05. Veröffentlicht 1.99.29.

## 23.12. abends: Torwart 1v1 nach Jaschas Videos, letzter Mann (1.99.30)
- **Videos (alle ausgewertet, Transkripte gelesen):** Hy10XUls8xs (4 Techniken: Smother bei großem Kontakt / K-Block schräg / Spagat zentral genau beim Schuss / stehen + reagieren), r1RaPTzU3Cw (Alisson: Slide-Block, Verteidiger dabei = hinten bleiben, schräg = warten), T2BTcvXVlpE (Neuer: nicht zu nah, nicht zu tief, lange aufrecht), jhRGE7-UbTU (beim Schuss NICHT mehr in Bewegung), cK5UMAuRSM8 (Ball weit = vor, Ball eng = stehen).
- **sim.js:** `gkNear` in simShot hatte die Richtung vertauscht (kv<v statt kv>v) → Block und Lupfer griffen NIE. Behoben; `S.gkT` = 'k'/'spagat'/'stand' (Tuning BLKK .78, BLKX .86, LUP .05), Torwart beim Schuss in Bewegung → xG ×1,1. keeperTarget0 `GKS`: Ball eng am Fuß → stehen bleiben (`_set`), nicht zurücklaufen. `LZM/LZG`: letzter Mann rückt auf höchstens 4 m an den Vorletzten, wenn kein Gegner ihn bindet (>8 m allein: Umschalten 6→2 %, eigener Ball 9→4 %; Messung /tmp/allein.js – toT liefert (Breite, Tiefe)!, nur m.on zählen).
- **Bench 2×50:** 3,26/2,72 Tore, 23,5/22,8 Schüsse, xG 2,99/2,82.
- **mocap/:** `flug.py` 'rutsch' (flach auf die Seite, rutscht mit dem Ball, oberes Bein hoch), `brust()` (Hände beim Rollen an der Brust), `nachbau.auflegen()` (beim Aufstehen tragen Beine/Rumpf, Arme beugen sich – kein Schweben; Prüfung `schweb.py`), `gleit.py` (Slide-Block), `klau.py` für anim_k6 (SEED=23 G=3, 1494,5–1507 s), `schaub.py` Kontrollbogen. Figuren O*/Q*, Aufträge 057/058.


## 24.12. nachts: DFB-Leitfaden Torwart, Zweikämpfe, Fotorealismus Teil 3 (1.99.31)
- **DFB „Leitfaden Torwartspiel“ (S. 38–97 ausgewertet):** Zonen ums Tor S. 66/67 (`GKZ`,`GKA` in keeperTarget0: spitzer Winkel höchstens 1 m heraus, sonst schnell verkürzen und 2–3 m vor dem Angreifer stehen), Grundstellung > 16 m aufrecht, < 16 m tief; beim Festhalten untere Hand hinter, obere auf dem Ball (S. 48); Aufstehen obere Hand am Ball, untere stützt (S. 64) → `mocap/fest.py`. Noch offen: Flanken S. 94–97 (einbeinig, höchster Punkt), „Durchschwingen“, Abwürfe S. 116–132.
- **Zweikämpfe nach echten Zahlen (Bundesliga 12–16 Dribblings je Team, ~50 % Erfolg):** `ZWR` .25, `HAK` .06, Fouls zählen nicht mehr als Tackling/Dribbling. Vorher 151 Dribblings je Spiel, jetzt ~50. `FOI` (Foul im Strafraum) .05, weil sonst 0,74 Elfmeter je Spiel (echt 0,28).
- **Restverteidigung gegen Forcher 2023 gemessen (/tmp/rest.js):** 3,4 Spieler (echt 3,7), Tiefe 43,9/43,6 m, Breite 25,5/28,2; Abstand zum Gegner 9,2 statt 5,1 m → offen. **Laufleistung (/tmp/lauf.js):** 11,7 km, 25/5,5/2,8 % über 15/20/25 km/h (echt 22–24/8–9/2–3).
- **Figuren:** `beweg.groesse()` (TW 1,87–1,96, Feld ~1,83 m), `kraeftig()` (Umfänge geprüft mit `mocap/umfang.py`), Handschuhe dreiteilig, `mocap/dbplus.py` (+358 Bewegungen: rückwärts, seitlich, schräg), `stellen.py` (Verteidiger seitlich 38–45°), `entzerren.py`, `kollision.py`.
- **Haut (`r5/haut.py`):** eigene 2048er-Haut je Spieler aus 3 MakeHuman-Grundlagen (Ton, Bartform, Wangenröte, Poren, Muttermale); Masken über 3D-Lage der Ecken (`/tmp/kopf.npz` aus `uvk.py`). **Schuhe (`r5/schuh.py`, `schuhtex.py`):** Schuh umschließt den Stutzen (vorher stach der Stutzen zackig durch), Kragen, Zunge, Schnürung, Stollen; eigenes „>>“-Zeichen (alte Textur hatte drei Schrägstreifen – markenrechtlich heikel, weg). **Fans (`r4/fans.py` → Fans2.glb):** 32 verschiedene Haltungen. **Beton:** Schalungsfugen, Ankerlöcher statt Flecken.
- **Look (`video/tvlook.py`):** an 24 echten Fernsehbildern kalibriert (Rasen RGB 107/129/55).
- **Unreal-Falle:** Namen je Lieferung IMMER neu (K27_, K28_ …), sonst überspringt der Import still und zeigt alte Bewegungen.

## 24.12. nachts, Teil 2: Tor, Alltag, Feldspieler, Gesichter, Flutlicht (Unreal)
- **Echte Aufnahmen aus dem Mixamo-Ordner endlich genutzt:** `mocap/alltag.py` (Flanke abfangen, Abwurf, Abschlag, Rollpass, Sprungfang, Dirigieren), `mocap/tor.py` (Tor, Jubel, Frust), `mocap/feld.py` (Fallrückzieher = scissor-kick, Grätsche + Sturz, Einwurf, Kopfballtor, Elfmeter). Bausteine in alltag.py: `clip`, `kette` (Aufnahmen aneinander), `fassen` (Hände per IK auf den Ball), `wurf`. Kontrollbögen `alltagb.py`, `torb.py`, `feldb.py`, beliebige Aufnahme ansehen: `echtp.py NAME…`.
- **Tornetz mit Physik (`mocap/netzsim.py`):** 2220 Knoten, 4348 Schnüre, Ball 0,43 kg; `flug(p,v)` ab Torlinie, `glb()` macht daraus ein Skelettnetz (230 Knochen). In den Levels Tor/Jubel/Feld ist `Netz2_Rechts` versteckt, dafür Akteur `Netz_lebt`.
- **Gesichter (`r5/gesicht.py`):** alle 10 MakeHuman-Köpfe (gleiche Ecken) je Spieler gemischt + Feinformen (Nase, Kinn, Kiefer, Stirn, leicht schief); Prüfung `gesichtp.py`. **Falten (`r5/falten.py`)** im Trikot-Relief. `anzug.py`: Bünde dicker (fransten aus), Stutzen unter dem Knie.
- **Levels:** Konter_Tag, Paraden, Alltag, Tor, Jubel (Heimkurve springt, Material J_*), Feld, Feld_Nacht (4 Flutlichter, Belichtung −6,05).
- **Fallen:** (1) Texturen/Meshes nach `import_asset_tasks` IMMER `EAS.save_directory(...)`, sonst nach dem Neustart weg (Geisterspiel!). (2) Nach `NEUSTART.txt` in Importaufträgen 25 s schlafen, sonst startet der nächste Auftrag und wird mit abgeschossen. (3) Erst alle Zip-Teile schreiben, dann den Auftrag. (4) `M_SchuhKragen` enthielt „Kragen“ → bekam Trikot-Gewichte. (5) Temperaturwache läuft nur, wenn sie per Auftrag gestartet wird (`065t.py`).
- **Look:** `tvlook.py` Rasenmaske bis Farbton 76 (sonst schwarze Flecken im Schatten), Haut nicht entsättigen.

### 24.12. nachts, Abbruch um 4:04 auf Jaschas Wunsch, PC heruntergefahren
- Fertig: Feldspieler-Show, Paradenschau 8, Torwart-Alltag (letzter Clip: Kopf angeschnitten), Tor-Video mit neuem Jubel.
- Neu, noch NICHT in Unreal gesehen: `r5/tuch.py`+`stoffsim.c` (Stoffsimulation, als Morphs im GLB, STOFF=1 NAHE=ids), `r5/frisur.py` (Haare einzeln aus der Kopfhaut, 9 Schnitte), `haut.py` malt den Haaransatz.
- Konter aus der Engine: Auftrag 087 importiert (Level Angriff), 088 beim Rendern abgebrochen (gilt als erledigt, unter neuem Namen schicken). Im Auftragsordner warten noch 088_aus (NICHT ausfuehren lassen, vorher ueberschreiben!), 088a/b Flutlicht, 088c/d Stofftest. Danach 089/089b (r37 mit A_G32_*, GLBs neu bauen).
- Waechter macht nach 8 Neustarts pro Stunde 30 min Pause.

## 24./25.12.2026 – Wünsche für nach den Feiertagen (erst besprechen, dann bauen)
**Reihenfolge:** 1. Unreal: Stoff, Frisuren, Konter, Flutlicht. 2. Spielgehirn (nützt 2D): Absicherung hinten, Duell, Torwart, Laufwege. 3. Live-Spiel in Unreal.
**Torwart-Videos (youtu.be/…), zuerst auswerten, Karten/Szenenliste zeigen:** MRKgjlRiLok Paraden-Tutorial (Beinarbeit, Fangen, Landen) · 3v-v2NXimhM Stellungsspiel · T2BTcvXVlpE Neuer 1v1, Auftaktsprung, nie ganz still stehen · CtREw12jk_c Courtois 1v1 Theorie · CDrI-FvBUZg Flanken Theorie · HpUskyktYbQ Flanken Bilder · shorts/CvLH6Cqt1p0 flach auf den Mann · I4zbkq4m1j0 tiefer Korbgriff, zwei Techniken · pEYMXDHl69I ter Stegen Paraden (alles) · TD6aSPgvnDI, FceWNRXtvNE Pässe Neuer/ter Stegen (Chipbälle!) · zSSwQ5KXtpg Abwürfe Neuer · pO7ceHZvmaA Sidevolley · 6CJNpnidGec Kobel Paraden+Pässe (alles) · Kanal Fängerschmiede: Abwurf, flacher Abstoß, Auftaktbewegung, Grundstellung.
**Regeln:** Ball unter sich begraben bei Führung/zufriedenem Ergebnis (8-Sekunden-Regel prüfen). Abrollen selten: nur viel Schwung und Ball geht ins Aus, sonst Landung auf der Seite, sofort bereit.
**Fußballwelt:** so viele Ligen wie möglich (Vorbild FM: 129 Ligen in 58 Ländern), Reputation, Preis- und TV-Gelder entwickeln sich, nationale/kontinentale/weltweite Wettbewerbe (Klub-WM, Interkontinentalpokal). Keine erfundenen deutschen Nachrücker, nur echte. Ausland: unterste Liga geschlossen. Primär PC, Spielstand bleibt Handy-kompatibel (Handy-Rework).
**Gemessen (12 Ligen, ~293 Vereine, ~9700 Spieler, Test ohne eigenen Verein):** Start 4,3 MB roh / 0,8 MB gz, nach 6 Saisons 7,4 / 1,6 MB, Spieler = 82 %. ~100 ms je Tag im Container.
**Prüfen:** Im Test fehlten VfR Aalen (RLSW) an einem DFB-Pokal-Tag drei Spielerobjekte (krumme IDs wie 2941.800000000364) -> recordResult stürzt ab. Echt oder Testaufbau? POOLS: „VfB Germania Halberstadt II", „FSV Optik Brandenburg" prüfen.
**Simulationstiefe (25.12.):** je Wettbewerb Voll/Mittel/Schnell, je Gerät einstellbar (Spielstand speichert nur Ergebnisse), alle Stufen müssen im Schnitt gleiche Tore/Karten/Verletzungen liefern. PC: jedes Spiel anderer Ligen live in 3D anschaubar (wird dann voll gerechnet), keine nachträglichen Wiederholungen nötig. Voll kostet im Container ~25 s je Spiel. Handy braucht das nicht.
**Spieltagsshow (PC):** Zusammenfassungen à la Sportschau am Ende des Spieltags, nur Wettbewerbe mit eigener Beteiligung. Eigener Name. Diese Spiele am PC voll rechnen (im Hintergrund, parallel), nur Höhepunkte aufheben, nicht im Spielstand.
**Spieltagsshow, Details (25.12.):** Favorit beim Namen: „Die Dritte Halbzeit". Andere Plätze bleiben während des eigenen Spiels und bis zur Sendung verdeckt (Knopf zum Aufdecken; nicht in der Konferenz). Liga: Sonntagabend nach dem kompletten Spieltag, alle Spiele. CL: nach dem kompletten Spieltag, kürzer, uninteressante Spiele nur Tore/Rote Karten. Pokal je nach Runde abgespeckt. Gilt für das Land, in dem man arbeitet. Verdeckt auch Tabelle, Nachrichten, Ticker, Torjägerliste.
**TV-Grafik je Wettbewerb (25.12.):** Sendungen mit eigenem Namen und Design (Vorschlag: Liga „Die Dritte Halbzeit", CL „Flutlicht", Pokal „Eigene Gesetze"; Rubrik „Nachgetreten"). Zeit-/Spielstandsanzeige, Aufstellung, Lauftext und zentrale Einblendungen unten je Wettbewerb verschieden. Import am PC: Screenshot als Vorlage, Editor baut nach. Mitgeliefert nur eigene Entwürfe, importierte Skins bleiben lokal (Ordner, nicht Spielstand/Repo).
**Leitbild (25.12.):** PC-Version = „Football Manager Deluxe". TV-Vorbilder nach Geschmack: DFB-Pokal und Champions League. Eigenes TV-Paket für JEDEN Wettbewerb, auch Europa League und Conference League.
**Gemeinsamer Plan (Doc, für Jascha und Claude):** https://claude.ai/artifact/EapE2s8HNNXVDiEhPEQxqH – zu Beginn jeder Sitzung lesen (Jascha kann darin ändern), nach jeder Runde abhaken und ergänzen.
**Experiment 800 Mio (25.12., /tmp/geld.js, Kickers Offenbach, Testkopie):** Ursachen, warum Geld nicht wirkt: `econSeason` kürzt KI-Vermögen über 25 % des Umsatzes jährlich um 80 %; `aiBuy` begrenzt auf `c.str+7`, und `c.str` driftet per Zufall um den Ligaschnitt (engine.js ~683), unabhängig vom Geld. Mit str-Ziel Liga+9 und Investor: BL3 2031/32, BL2 32/33, BL1 33/34. Baseline 13 Saisons: kaum alberne Transfers, aber Ablösen 80–83/21–27 J. Median ~20 Mio. Paderborn/Lübeck bewegen sich plausibel. **Aalen-Fehler** in Wiederholung (120 Tage, HSV) NICHT aufgetreten; im Auge behalten.
**Kompass** ist beschlossen (18.12.2026, ab 2028/29), Quoten 14/14/15/16/17 im Spiel stimmen. 16 Aufsteiger aus der 5. Liga: West 4, Südwest 4, Nord 3, Bayern 2,5, Nordost 2,5.

## Große Spielwelt (25.12., Version 1.99.32)
- **geld.js:** Vereinsgeld wirkt (KI behält echtes Vermögen, reicher Verein wächst über Gehälter, Reiz und Zielstärke `gdZiel`), Investoren (`c.inv`, Typen stars/plan/jugend, in Deutschland 50+1), Phasen `c.ph` (goldene Jahre/Misswirtschaft, je ~1,2 % der Vereine pro Saison, 3–7 Jahre, nie beim eigenen).
- **persona.js / vita.js:** Persönlichkeit aus ID-Hash + Abweichungen `p.px`, Mentoren, Vereins-DNA; Lebenslauf als Ereigniskette `p.v` (max. 26 Einträge), Text wird erst beim Öffnen gebaut, Artikel der Vereinsnamen über `vtArt/vtBeug`. Karriereende ohne Folgejob = alles weg.
- **fern_daten.js / fern.js:** 106 Auslandsligen (94 Länder) + 14 Oberligen + Register (319 Vereine). Ergebnisse, Kader, Torjäger aus Hash(seed, Saison, Liga, Runde, Vereine), gespeichert nur `G.fe` (~40–55 KB): L Ligen, S Stärken×10, F eingefrorene Stärken der laufenden Saison, R Register, N Ansehen, H Meister, W verbrauchte Spieler, X neue Vereine, A Altstars. Ein Verein „erwacht“ mit `feWecken(i)` (echter Kader aus der Formel, `c.fe`), schläft mit `feSchlafen(c)`. PL/LL/SA/L1 tauschen mit EN2/ES2/IT2/FR2, Regionalligen mit den Oberligen der Region (Kompass-Quote 4/4/3/2,5/2,5). Eigener Verein in der Oberliga: ganze Staffel wach (`F.wach`).
- **jugendwelt.js:** Camps (`c.camps`), Vereinbarungen bis 16/18 (`G.jw.v`), Abwerben (`jwWerben`), Anfragen an eigene Talente (`G.jw.a`), Heimweh `p.heim`.
- **weltpokal.js:** Interkontinentalpokal (Dezember), Klub-WM 2029, 2033 … (32 Vereine, Juni).
- **Rechentiefe** je Wettbewerb (localStorage `kp-tiefe`): s/m/v.
- **Altfehler behoben:** `shiftTimes` (Halbzeit-Uhrsprung) lief bis in `T.c` und verschob Spieler-IDs im Bereich ~2100–3200 → Gegner verlor Spieler, Absturz „reading 'sus'“. `heileKader()` repariert beim Laden.
- **Ereignis-Engine (Mittel):** Bundesliga hatte 3,4–4,0 Tore/Spiel → Dämpfung ab Stärke 67 (Faktor 1/(1+0,0018·(s−67)²)), nur ohne 2D-Simulation.
- **KI-Transfers:** wer unter ~18 Monaten da ist, wechselt fast nie wieder (vorher zog fast die Hälfte nach einem Jahr weiter).
- Vor dem Umbau eines alten Stands legt `loadSlot` eine Kopie `bak_<slot>` an, im Hauptmenü wiederherstellbar.
- Tests: `/tmp/fe1.js JAHRE SEED [Verein]` (QUICK=1), `mig.js alt|neu`, `kwm.js`, `ui1/ui3/ui4.py`.

## Sterne und spürbare Attribute (25.12., 1.99.33)
- **sterne.js:** ohne Editor keine Gesamtstärke/Potenzial als Zahl. Gold = Vergleich zur eigenen Stammelf (3 Sterne = Schnitt der besten 11, 1 Stern = 5 Punkte), Silber = Nachwuchswertung (`jugendRef`, wenn Gold < 0,75 Stern), Weiß = Spanne (Potenzial min–optimal bzw. Unsicherheit durch Scouting), Form ±½ Stern. Mannschaften: 3 Sterne = Ligaschnitt (`teamStern`). Vorgabe Jascha nach FM-Vorbild; mit Editor (`edZahl()`) wieder Zahlen.
- Positionskreise (`posKreise`, aus Attributen), Schlüsselwerte 🔑 (`keyAttr`, fünf höchste Gewichte in `W`), Vergleichsbericht (`vergleichSheet`).
- **Attribute auf dem Platz:** `aeTeam/aeSet` in match.js spreizt in der 2D-Simulation jeden Wert um 50 % vom Mannschaftsschnitt weg (`AEK` 0.5), Teamstärke bleibt gleich. Messung `welt/attr.js` (24 Spiele, 88 gegen 58): IV gewonnene Zweikämpfe 75/51 → 79/38 %, ZM Passquote 82/82 → 86/80 %, ST xG 0,83/0,47 → 1,11/0,54. Bench 3,00/2,76 Tore.
- Eigengewächse: `p.eig` = 1 beim Ausbildungsverein, danach dessen ID; Titel mit ≥25 % Minutenanteil wird gefeiert.
- Gastvereine (`c.gast`) nehmen nicht am KI-Markt teil und schlafen nach 8 Wochen wieder ein.
- **Nachmessung (1.99.35):** Die ersten Zweikampfzahlen waren zu optimistisch (24 Spiele, viel Rauschen; mit zweiter Stichprobe brachte die Spreizung allein nur 74/47 → 76/39). Torwart- und Passwerte wirkten kaum. Deshalb steiler: Pass-Streuung `37 + (72−sk)·1,4` (`PSK`), Abschluss `(q−72)·0,0055` (`FQS`), Torwart `(gq−70)·0,0085` (`GQS`), `fin` 1,05. Messung 48 Spiele, Wert 88 gegen 58 (mit PSK 1,6/fin 1,12): IV Zweikämpfe 82/28 %, Torwart gehalten 70/58 % und Gegentore 1,2/2,2, Stürmer Tore 1,2/0,4 je Spiel, Mittelfeld Schlüsselpässe 2,5/0,35, Flügel gewonnene Dribblings ~74/24 %. Bench danach 2,64/3,38 (Mittel 3,01), Passquote 79 %.
- Affentest `welt/affe.py` (Zufallsklicks): 6 Karrieren, zusammen rund 83.000 Klicks und 175 Saisons, 1 Fehler gefunden und behoben. Tempo bei fünffach gedrosseltem Prozessor: Spieltag höchstens 2,3 s, Saisonwechsel 1,7 s.

## Passquote und Flanken (Nacht 25./26.12., 1.99.37)
- **Zählweise:** `passV/passOk` in sim.js; Flanken zählen nicht mehr als Pass (wie bei Opta), sondern extra (`st.fl/st.flo`, Spieler `s.fl/s.flo`), Zeile „Flanken (angekommen)“ in der Statistik (nur bei voller 2D-Rechnung). Vorher 80 % mit, 83–84 % ohne Flanken. Vereine 70–91 %.
- **Eigentlicher Fehler: Flanken** (35–39 pro Spiel, nur 10 % kamen an; echt rund 20–25 bei 22–26 %). Ursachen: (1) über die Hälfte blieb auf den ersten Metern am Vordermann hängen → `CXS` 0.3, Block am Fuß `BLF` 0.22; (2) bei 35 % der flachen Hereingaben und 24 % der hohen (Freistöße) war kein Angreifer am Zielpunkt, weil das Ziel weiter weg lag, als der Läufer schafft → `erreichbar()` (`LWR`).
- **Ausgleich** gegen mehr Schüsse/Ecken: FLCO 0.36, HLOP 0.6, SH16 0.65, SHR 0.03, PB0 40, ls 4, shot 0.97, fin 1.1, hd 1.25, CRU 0.3.
- **Ohne Nutzen/verworfen:** steileres Passattribut (PSK 2.2/3), schwächere Kopfballverteidigung (11 → 13 %), stärkere (hd 1.4), Abfang-Radius `CXR`, nur weniger Flanken.
- **Messung (4 Startwelten, 200 Spiele):** Tore 2,80, xG 3,08, Schüsse 28,0, Ecken 9,9, Netto 61,1 min; Vergleich alt/neu auf denselben zwei Startwelten (501, 777): Netto 60,0 → 62,2, Tore 2,78 → 2,65. 2. Liga 2,88 Tore/81 %, 3. Liga 2,65/82 %. Rauschen je 50 Spiele: ±0,35 Tore, also nie nach nur einer Stichprobe drehen.
- Werkzeuge: `kp-test/passlab.js` (DIAG=1), `kp-test/lab.sh`, `kp-test/fl_ui.py`.

## Schüsse, Nettospielzeit, Stadion, Camps (26.12. nachts, 1.99.38)
- **Nettospielzeit** (62 → rund 57–58 min): Tempo unverändert, nur Unterbrechungen näher an Opta (Einwurf ~16 s, Ecke/Abstoß/Freistoß ~30 s, nach Toren ~70 s): `DTX` 1.15, Anstoß nach Tor frühestens `JUB` 28 (vorher 60 = nach 35 s), verzogene Flanken ins Toraus `XOV` 0.12 (mehr Abstöße: 11 → 12,5, echt ~16). `fin` 1.3 gleicht aus. Messung (208 Spiele, fin 1.28/1.32): Tore 2,95, Schüsse 26,5, xG 2,95, Ecken 9,7, Netto 57,3.
- Werkzeug: `kp-test/blab.sh DATEI` (Zeilen NAME|ENV, zwei Startwelten), `bench.js` druckt Dauer je Unterbrechung und eine KURZ-Zeile.
- **Stadion ohne Obergrenze:** `stadKosten` (ab 80.000 teurer), `stadUnterhalt` (~230 € je neuem Platz/Jahr, über 80.000 rund 400 €), `nachfrage` (Ansehen + Stimmung) begrenzt die Zuschauer, `c.cap0` = ursprüngliche Größe.
- **Personal kleiner Vereine:** Ansehen 0–10 in der Oberliga, Kandidaten aber mindestens Qualität 25 → nie Interesse. Untergrenze 34 in `staffCands`.
- **Camps unbegrenzt**, dafür höchstens `JW_PLATZ` 10 Talente pro Sommer (die besten) und `JW_WARTE` 15 auf der Warteliste, damit Spielstand und NLZ nicht wachsen. Titel mit der eigenen Jugend ist KEIN Spielziel (Jascha), Text, Meldung und Fanbonus entfernt.
- **Auffällig, offen:** Oberligisten ohne Eintrag in STADIUM bekommen 15.000 Plätze (Rückfallwert in `capOf`).

## Hotfix 1.99.39 (26.12.)
- `liveTick`: Uhr springt im Highlightmodus nicht mehr ans Halbzeitende, solange ein Höhepunkt vorausliegt (`offen`). Test `kp-test/hl_ui.py URL N`.
- Rote Karten am Spielstand (`rotHtml`, `liveRot`), Ticker ohne „Unbekannt“ (Vorlagen mit `{A}` nur bei echtem Vorlagengeber).
- Elfmeter: `S.penB` (holen → tragen → hinlegen → Anlauf), `penRoll/penPos/penHolen` in sim.js; 3D-Animation über „Elfmeter“ in `placeT`. Test `kp-test/pen.js`.

## Karriere im Ausland (1.99.40): ausland.js, wahl.js
- `G.fe.wach` = die eine voll laufende ferne Liga. `auWecke(id, Vereinsnummer|null)` weckt sie, auch mitten in der Saison (bisherige Ergebnisse stammen aus der Formel), `auRuhe()` legt sie schlafen (Vereine in laufenden Europapokalen bleiben wach), `auEinordnen` nach dem Saisonwechsel, `auAufloesen` für nicht mehr gebrauchte.
- Formate in `AU_F` (b Durchgänge, g Gruppen, r, h Punkte halbieren, po Play-offs, konf MLS). MLS-Übergang 2027 über Saison `2026.5`.
- `auWechsel(Verein|#Nummer, Liga, Rolle)` = Vereinswechsel über Ligagrenzen. Jobangebote aus dem Ausland: `auAngebot`, `o.lid`.
- `wahl.js`: Suche oder Kontinent → Land → Liga → Verein, Zustand `{q,k,l,id}`, Rückweg `waZurueck` (auch in `goBack`).
- **Behobene Fallen:** Aufsteiger einer wachen Liga müssen `feAufListe` passieren (`v.league !== FE_POOL[k]`), `feEuropa` darf Vereine wacher Ligen nicht schlafen legen.
- **Vereinfacht:** Apertura/Clausura als eine Saison, Belgien mit 16 statt 18 Vereinen, Verträge enden überall am 30.6., Nachwuchszentrum nur in Deutschland.
- Tests: `kp-test/welt/au.js`, `sweep.sh JAHRE RANG SEED [Ligen]` (alle 106 Ligen, zwei Saisons: ohne Fehler; „Kader klein“ am 2. Juli ist normal, das gibt es auch in der Bundesliga).

## Spielerblatt (1.99.40): scoutbericht.js
- `G.ab0` = Attribute zu Saisonbeginn (ein Zeichen je Wert, nur eigene Spieler), Pfeile `abPfeil`. `sbDaten/sbHtml` = Bericht mit Stärken/Schwächen am Niveau der eigenen Mannschaft. `vtVorher/vvSaetze` = Karriere vor 2026 aus der Spielernummer.

## Welt-Editor (1.99.41): welt_editor.js, welt_editor_ui.js
- `G.ed = {w, a, neu, fc, bo}`: `w` = Wunsch, `a` = gültig. `edAktiv('h')` am 1. Juli (nach `feSaison`), `edAktiv('j')` am 1. Januar. Größen (`feSoll`) lesen immer `w`, Absteiger/Relegation/Punkte `a`. Namen, neue Ligen, Transferfenster gelten sofort.
- **`edAnwenden()`** setzt die festen Tabellen (LEAGUES, FEL, AU_F, LG_ECO, PRIZE, CUPS, FEC/FEN) erst auf Original (`ED_0`) und dann auf den Spielstand. Läuft in `setWorld`, `newWorld`, `renderMenu`. Neue feste Tabellen, die veränderbar sein sollen, dort eintragen.
- `edGroesse` füllt oder kürzt BL1–BL3 am 1. Juni; danach neue `G.base`, Liga-Anker `G.anchL` wird neu gemessen.
- **Geld wirkt über `bo`** (Stärkepunkte je Liga, 19 % des Abstands pro Jahr, Ziel `5,6·ln(neu/alt)`), verschiebt `G.base` und `G.anchL`. Ohne das hielte der Anker die Liga fest.
- Europapokal: Formate liga/gruppen/ko (`C.fo`), Teilnehmer, Startplätze `w.e.sl[land] = [CL, EL, ECL]` (0/0/0 = ausgeschlossen).
- `G.kv` = jährlicher Stand der großen Ligen (Kräftevergleich).
- **Messung:** 500 Mio. TV-Geld je Bundesligist: BL1 75,7 → 78,4 (2029, vor der Premier League mit 78,2) → 81,7 (2037); UEFA-Wertung ab 2032 vor England.
- Test: `kp-test/welt/ed.js VEREIN JAHRE SEED 'edSetz(...)' LIGEN`, `/tmp/ed_ui.py`.

## Zuschauer (1.99.41): zuschauer.js
- Rolle `zuschauer`, `myClub()` = null, `zsAn()`. Verfolgte Ligen/Pokale = `G.settings.confL`, eine ferne Liga live über `G.zl`. Reiter Tribüne/Spiele/Ligen/Welt/Mehr. „Saison“ rechnet mit `KP_EILIG` überall die schnelle Formel. Test: `kp-test/welt/zs.js LIGA JAHRE SEED CODE`.

## 1.99.42 (26.12., Nachmittag): Klügeres 2D-Spiel, Ehrentafel, Vereinsprofil, Weltrangliste, Geldregen
- **sim.js**: `looseRoles` (zum freien Ball läuft nur der Schnellste; ein Zweiter nur, wenn der Ball umkämpft ist; zwei bieten sich an, Tag 'anbieten'), `cutOff` (Abfangpunkt statt Bogen hinterher, Tag 'Weg ab!'), `trackRunner`. Schalter `TUNE`: `LB1`, `CUT`, `LBE`, `CUTW`, `CUTV`. Messen mit `kp-test/klug.js`. Läufer der sicheren Mannschaft 1,74 → 0,93.
- **tactics.js**: `POS_NAH` – fremde Position kostet in `buildLineup` 8, eine benachbarte 4 (vorher überall 2, dadurch stürmten Verteidiger und ein RV traf 14-mal). Prüfen mit `kp-test/welt/tore.js`.
- **scoutbericht.js**: Einstufung `sbStufe`, Potenzial in Worten, keine Widersprüche mehr zwischen Nerven und großen Spielen (`persOf.ner` folgt dem Attribut Nervenstärke).
- **immersion.js / immersion_ui.js** (neu, stehen in index.html und sw.js): Ehrentafel `G.et`, Weltfußballer `G.et.WF`/`G.wfL`, Elf der Saison `G.elf`, Jahreszahlen `c.gz` (max. 12), Philosophiewechsel `c.kh`, Geldregen `G.gr` (`blase` platzt, `plan` bleibt), Weltrangliste `imWelt()` (Leistung nach Ligastärke gewichtet).
- **fern.js**: `F.A` (abgewanderte Spieler) auf 130 begrenzt. Spielstand bleibt nach 9 Jahren bei rund 1,7 MB.
- Grenze: Pokalsieger und Meister aus der Zeit vor 1.99.42 sind nicht nachträglich bekannt.

## 1.99.43 (26.12.): Vereinschronik
- **chronik_daten.js** (erzeugt, nicht von Hand ändern): `CH_P` = echte Platzierungen 2016/17 bis 2025/26 für 286 Vereine (berechnet aus den freien Ergebnissen von openfootball, Public Domain; Punktabzüge von Hand eingetragen), `CH_S` = echte Siegerlisten (Bundesliga ab 1903, DFB-Pokal ab 1935, Landesmeister ab 1956, UEFA-Cup ab 1972, übrige ab 2000), `CH_T` = Titel insgesamt bis 2026.
- **chronik.js**: `chSaison` (Rekorde `c.rk`, 1. Juni), `chGegner` (eigene Bilanz `G.h2[Verein]`), Reiter „Saison“ `imSaisonTab`, `viewVergleich`, `chLigaRekorde` (aus `G.history`). Umbenannte Vereine behalten den alten Namen in `c.on`, damit die Chronik sie findet.
- `etListe(k, 1)` liefert auch echte Sieger vor 2026, `etListe(k)` nur diese Welt.
- Lücken: 2. Ligen in Spanien, Italien, Frankreich und England 3/4 für einzelne Jahre ohne Platz („–“).
- Test: `kp-test/ch_ui.py`.

## 1.99.44 (26.12.): Schule, Vereine in Not, Transferschluss, Mentoren, volle Laufbahnen
- **karriere.js**: `p.hist` hält 4 Saisons, ältere landen als Text in `p.cs` (`kaSpeich`, lesen mit `kaAlle`). `p.trh` bis 40 Wechsel. Trainer/Sportdirektoren: `s.cs` Saisons, `s.tr` Wechsel mit Ablöse, `s.ps`/`s.ptr` = Zeit als Spieler (`kaErbe`). Abwerben mit Ablöse: `kaAbwerben`, `kaSommer` (Juni) und in `aiFireCoach`. Einstellungsdatum bei Computervereinen ist der Monatserste.
- Laufbahnen überleben den Weg in die ferne Welt: `feSchlafen` schiebt Spieler mit Vergangenheit nach `G.fe.A` (max. 420, `feAMax`), `feFuellen` holt sie mit alter Nummer zurück.
- **schueler.js**: `p.um/p.ur` Saisons unter dem Nutzer und Verhältnis, `p.zv` Ziehvater, `s.sch` Schüler auf der Bank. `schKonter` richtet nur die Anweisungen gegen die Taktik des Nutzers aus (keine Attributsboni). `schAltbestand` trägt alte Spielstände nach. Mentoren: `menPass`, `menMonat`, `menAuto`.
- **not.js**: `c.not` Stufen 1 bis 4, `L.pa` Punktabzug (in `table()`), `L.zw` Lizenzentzug (in `finalTable`), Protokoll `G.nl`. Abzug bei Insolvenz: Deutschland 9, England 12 (Premier League 9), sonst 6 (vereinfacht).
- **frist.js**: letzter Tag des Fensters, 15 bis 20 Uhr in Schritten von 10 Minuten, `advance('match')` hält einmal an (`G.frS`). `dlFactor` ist an dem Tag 1, die Wechsel laufen am Abend.
- **tactics.js**: fremde Position kostet jetzt 14, benachbarte 4.
- Tests: `kp-test/dr_ui.py`, `kp-test/welt/drama.js VEREIN JAHRE SEED` (12 Jahre: 0 Fehler, Spielstand pendelt sich bei rund 2,0 MB ein), `/tmp/mig.js` alter Spielstand.
- **fans.js** (1.99.44): `G.fs` Fanszene nur für den eigenen Verein. Themen nur bei echten Anlässen (`fsThema`), Versprechen werden geprüft (`fsPruefe`), Boykott senkt den Heimfaktor auf 1,012, Choreo-Motive aus echter Titelgeschichte, Ruhmeshalle und eigener Welt.
- **Torschnitt (1.99.45/46)**: `XGK` 0,76 → 0,70. Je 30 Spiele: 0,76 sechs Reihen 3,19 Tore, 0,74 zwei Reihen 3,37, 0,73 vier Reihen 3,55, 0,71 vier Reihen 2,58, 0,68 vier Reihen 2,58. Zusammen rund 4,18 Tore je Einheit XGK, also etwa 2,9 bei 0,70 (berechnet). Einzelne Reihen schwanken um 0,3 bis 0,5: nie nach einer Reihe urteilen.
- **1.99.46**: `linkify` verlinkt auch ferne Vereine (`data-lf`), Ligen (`data-ll`), Trainer und Sportdirektoren (`data-ls`). Kurswechsel (`imKurs`) kommen ab vier Vereinen als eine Meldung, „zu alt“ gilt im Vergleich zur Liga.
- **26.12. abends nachgemessen**: `XGK` 0,70 über sechs neue Reihen (180 Spiele) = 2,81 Tore, xG 2,63, netto rund 58 min. Abstand der Absicherung zum vordersten Gegner bei eigenem Ballbesitz (`kp-test/rest.js`): Median 5,5 m, damit ist das Ziel von etwa 5 m erreicht.

## 1.99.47 Kontinentalpokale, Supercups, Ligen entwickeln sich (kontinent.js)
- `KP`: sieben Wettbewerbe (KSA Libertadores, KS2 Sudamericana, KNA CONCACAF Champions Cup, KAS AFC CL Elite, KA2 AFC CL Two, KAF CAF CL, KF2 Confederation Cup) mit 16/27/32 Vereinen. Ergebnis immer aus der Formel (`kpLauf`, deterministisch aus `G.fe.sd`, Jahr, Teilnehmern, Stärken); gespeichert wird nur `G.kp[k] = {s,T,S,w}`.
- Spielt der eigene Verein (oder im Zuschauermodus die Liga) mit, übernimmt `kpVoll` den laufenden Wettbewerb nach `G.cups[k]` (`v2:1`): gespielte Runden bleiben, der Rest wird echt gespielt. `C.nm` hält Namen schlafender Vereine (`kpGeist`). Beim Weggang legt `kpZurueck` ihn wieder in die Formel. Alte Spielstände mit dem 16er-Feld laufen über `auKonWeiter` zu Ende.
- Supercups `SUP_<Land>` / `SUP_EU` / `SUP_XS` Recopa / `SUP_XF` CAF Super Cup (nicht SA/AF: SA ist Saudi-Arabien). `scMerken` hält Meister und Pokalsieger fest, bevor cupsSeason die alten Pokale löscht.
- Länderwertung `G.kkp`, `kpSchub` = Abweichung von der Ausgleichsgeraden des Kontinents (höchstens ±7 Ansehen). Fernsehverträge `G.tvv` alle vier Jahre (`tvJahr`): Europapokal-Ansehen, Spannung im Titelrennen, höchstens −20/+30 %. `tvF` ersetzt `lpF` in expRev.
- Klub-WM und Interkontinentalpokal nehmen die echten Sieger (`wpBeste`).
- Vereinfacht: keine Vorrunden, Startplätze nach Endstand der Vorsaison, Losungen ohne Setzregeln der Verbände außer Töpfen und Länderschutz. Test: `welt/kont.js VEREIN JAHRE SEED`, `ko_ui.py`.
- **relegation.js** (1.99.47): `REL1/REL2/REL3` als echte Termine nach dem letzten Spieltag (Hin- und Rückspiel, `relTag`). Vorher wurden sie am 1. Juni im Hintergrund gerechnet, beim eigenen Verein in voller 2D-Tiefe (im Rechner rund 55 s Stillstand). `playoff()` nimmt `relErgebnis`, sonst `playQuick`. Test: `welt/rel.js`, `rel_ui.py`.

## 1.99.48 Vorrunden, Ligapokale, Ozeanien, Preisgelder, schönere 2D-Ansicht
- **kontinent.js**: Qualifikation `KP[k].v` (Stufen v1–v3, `V.P`), direkte Plätze `p`, Titelverteidiger `plus`. Verlierer der letzten Stufe gehen über `von`/`V.L` in den zweiten Wettbewerb (KSA→KS2, KAS→KA2). Eigener Verein in der Quali: `kpVollQuali`, `kpQualiWeiter`; danach werden die echten Ergebnisse in `C.V.Q` festgeschrieben, damit ein Ausgeschiedener nicht über die Formel zurückkommt. `KP_W` braucht v1–v3 = 0 (sonst NaN im Ansehen). Test: `welt/kqual.js VEREIN verl|gew`.
- **ligapokal.js**: `LC_EN` immer (Premier League; mit den unteren Ligen, wenn man dort arbeitet), `LC_SC/PT/JP/WA` nur im eigenen Land. Halbfinale vereinfacht mit einem Spiel. Der EFL-Cup-Sieger bekommt den Conference-League-Platz. `prz(k)` ersetzt `PRIZE[k]` beim Auszahlen; `G.pz` UEFA-Zyklus alle vier Jahre, `pzKon` folgt dem Ansehen der fünf besten Länder des Kontinents. `OZ`: OFC Pro League nur aus der Formel, Meister wird erst zur Klub-WM ein echter Verein.
- **zeichnen2d.js**: Rasen, Figuren (`d2Figur`, Blickrichtung und Schrittfolge aus der gezeigten Bewegung), Ball mit Höhe (`d2Ball`), kubische Überblendung (`d2Kub`), gleichmäßige Bilduhr (`d2Uhr`). Nur Anzeige, die Simulation ist unverändert. Umschalter Figuren/Punkte: `G.settings.fig2`. Test: `d2_ui.py`.

## 1.99.49 Echte Startplätze, Ozeanien spielbar, Interkontinentalpokal im echten Format
- **fern.js**: Zusätzliche Vereine liegen auf festen Nummern ab 900000 (`FEC` ist dort dünn besetzt), damit sich in alten Spielständen nichts verschiebt. `FE_OZ` = acht Vereine der Liga `OZ1` (900000+), `FE_EX` = Spitzenklubs von 37 Ländern ohne eigene Liga (900100+; Irak, Tansania, DR Kongo, Jamaika …). `feNachtrag()` ergänzt alte Spielstände beim Laden. `c.nt`/`c.np` = Nation und Namenspool des Vereins.
- **OZ1**: Hin- und Rückrunde Januar bis Mai, Finalserie als Leiter (`AU_F.OZ1.leiter`, `auLeiter`): 5–8 Play-off, 3–4 Viertelfinale, 1–2 Halbfinale, Finale 6. Juni. Nicht voll gespielt: `ozFinale`.
- **Startplätze** in `KP` nach den Listen 2026/27 (AFC Elite 28+8, AFC Two 29+6, CONCACAF 27 mit Freilosen nach Herkunft, CAF zwei Qualifikationsrunden mit 46 Vereinen; echt sind es rund 60). Recopa und EFL-Cup-Halbfinale mit Hin- und Rückspiel (`C.hf2`).
- **Interkontinentalpokal** `C.ik`: Asien–Ozeanien (26.8.), Sieger–Afrika (22.9.), Derby der Amerikas (9.12.), Challenger Cup (12.12.), Finale (16.12.). Echte Titelverteidiger der Saison 2025/26 werden beim Karrierestart gesetzt.
- Test: `oz_ui.py`.

## 1.99.50 Echte CAF-Teilnehmer, geeichte Klubstärken, Vorbereitung nach Ligakalender
- **fern.js**: `FE_EX2` ergänzt Länder und Klubs (immer hinten anhängen, Nummern bleiben stabil). `FE_STK` Stärken, geeicht über 43 Vereine einer Weltrangliste: 61 + (Wertung − 1700) × 0,0455, Streuung ±3. Klubs außerhalb der Top 100 darunter eingeordnet. `QS` Seychellen, `QZ` Sansibar (SC und TZ sind belegt).
- CAF Champions League 61, Confederation Cup 56 Vereine mit den echten Freilosen und Terminen 2026/27. CONCACAF-Finale Anfang Juni. Interkontinentalpokal startet auch in laufenden Spielständen noch im selben Jahr (August bis November, `G.ikJ`).
- **erlebnis.js** `prepPlan()`: Testspiele und Trainingslager richten sich nach dem Start der eigenen Liga (Ozeanien ab Juli sieben Termine), Testgegner und Orte aus der eigenen Weltgegend. Test: `prep_ui.py`, Kräfteverhältnis `welt/kraft.js`.
- 2D: Eckviertelkreise wieder maßstabsgetreu (1 m).

## 1.99.51 15 weitere spielbare Ligen
- **fern.js** `FE_LIGA`: TZ, AO, CD, IQ, JO, KW, BH, OM, SG, HK, ZM, KE, UG, ML, JM mit den Vereinen 2026/27 (Nummern ab 900500, nur hinten anhängen). Schon vorhandene Klubs aus `FE_EX` werden der Liga zugeordnet. `feNachtrag` ergänzt alte Spielstände.
- Linafoot: zwei Gruppen zu 13 (`AU_F.CD1.konf`, `kn`, Aufteilung `AU_CDA`), Play-offs der besten vier je Gruppe als K.-o. (vereinfacht). Jamaika drei Runden (39 Spiele) und Play-offs, Singapur drei Runden. Sambia läuft im Kalenderjahr (echt ab 2027, das Übergangshalbjahr 2026 fehlt).
- `kpPlaetze(land)`: Tabellenzonen und Saisonziele nach den echten Startplätzen in `KP` statt `AU_KPL`.
- Sudan, Libyen, Guinea bewusst ohne Liga: Vereinsliste oder Format unvollständig. Test: `lig_ui.py`.

## 1.99.52 Fremde Spiele in voller Qualität
- **vollsicht.js**: Das gerade angeschaute fremde Spiel läuft in der vollen Simulation (2D-Figuren, 3D, Wiederholungen). `simHoch` schaltet mitten im Spiel hoch, `simRunter` beim Verlassen zurück; Stand, Karten, Wechsel, Kraft und Statistik bleiben. Immer nur ein fremdes Spiel gleichzeitig. `vollSicht(L)` läuft je Takt, `vsZeig` beim Antippen in Konferenz und Konferenzticker (Startansicht `view0`). Schalter `G.settings.fremd`.
- Hochschalten beginnt mit einem Einwurf in der passenden Spielfeldhöhe. Vorausberechnete Kleinigkeiten werden verworfen, Tore, Karten, Wechsel und Verletzungen (`VS_FEST`) abgewartet.
- Minutenrechnung: Trefferquote ×0,92, angezeigte xG ×0,72 (passten nicht zu den Toren).
- Tests: `voll_ui.py`, `welt/voll2.js` (ART=pur|hoch2: 2,64 je Spiel gegen 2,20 ab Minute 15, also gleich).

## 1.99.53 Ergebnisse nach dem Simulieren (Screen Flow)
- **ergebnisse.js**: `viewErg` zeigt nach `advance()` die Ergebnisse der simulierten Tage (`erNachher`, `UI.erF` = Tage), auch über Mehr → Ergebnisse (`erOeffne`). Einstellungen `G.settings.erg`: `w` ende/tag/aus, `u` meine/alle, `tab`, `best`, `tr`. Nicht bei „Saison“.
- `miniSheet` (Spielbogen) ist aus nav.js hierher gezogen: Verlauf, Statistik, Aufstellungen mit Noten. `storeMini` speichert dafür `erKurz(res)` (`li`, `xl`, `su`, `vl`, `ref`, volle `st`). Schnell gerechnete Spiele bekommen eine Statistik aus Kräfteverhältnis und Ergebnis (`erStat`).
- `G.mr` rund 430 kB roh, weiterhin nach etwa 8 Tagen gekürzt (eigene Spiele 60 Tage).
- Test: `erg_ui.py`. Tests mit `advance('match')` setzen vorher `erS().w='aus'`.

## 1.99.54 Social Media und Presse für Zuschauer
- **medien_tribuene.js**: Medien ohne eigenen Verein (`zmAn` = kein Klub, auch Nationaltrainer ohne Verein). `zmSpiel` (aus `recordResult`) schreibt Beiträge zu Spielen der verfolgten Wettbewerbe, `zmTag` (aus `mdDay`) Topspiel-Artikel, Spieltagsanalysen, Gerüchte, Transfers, Vorschau und Zahlen. Bei „Saison“ (`KP_EILIG`) still.
- Folgen: `G.md.fo` (höchstens 12), Knopf im Feed und im Vereinsprofil, Filter „Gefolgt“. Eigenes Fan-Konto `zmPubliziere` mit Followern (`G.md.fol`) und Tippspiel (`G.md.zt`, `zs`, Auswertung `zmTipps`), ohne Wirkung auf die Spielwelt.
- `mdRumor`: Gerüchte erschienen auch in der Karriere nie (`p.age` gibt es nicht), jetzt `age(p, G.season)`. `linkify` verlinkt Vereine nur noch als ganze Wörter.
- Test: `zm_ui.py`.

## 1.99.55 Halbe Sterne
- `sternTxt` und `feStern` liefern jetzt die Sternzeile aus `sternBar` (HTML, halb gefüllter Stern) statt „½“. Nicht in `textContent` oder `<option>` verwenden.

## 28.12.2026 – Nacht: Videos und Bewegungen
**Ablauf (Jascha):** 8 Uhr Zwischengespräch, danach über den Tag weiterrechnen. Freigaben bis 8 Uhr aufheben. Nichts herunterfahren ohne Ansage.
**Regel Bodenkontakt (Jascha):** Wer sich abstützt oder aufkommt, tut das immer auf dem Rasen. Kein Fuß, Knie oder Arm stützt in der Luft. In der Luft dürfen Beine schwingen, müssen dann aber wieder auf den Boden. Besonders auf das Fallen auf die Seite achten. Jede einzelne Parade der Zusammenschnitte ansehen und nachbauen.
**Werkzeug:** eingebauter Browser, `__sheet(zeiten,spalten,breite)` zeichnet Kontaktbögen aus dem Video auf eine Zeichenfläche (höchstens ~60 Bilder je Aufruf, 50-s-Grenze), dann `zoom`.

### Links, Innenverteidiger (28.12.)
- iAlp-YqW3kg Der Innenverteidiger: Stellungsspiel, Absichern, Spielaufbau
- FInFhcplxF8 Der ultimative Zweikampf-Guide (für Verteidiger)
- CM7MxQMGDFY Fußball-Taktik: Position Innenverteidiger

### ter Stegen (pEYMXDHl69I), Bildfolgen (Videozeit; Wiederholungen laufen in Zeitlupe)
- 1:40–1:44 Flugparade einhändig oben: Schritt zur Seite, Absprung vom ballnahen Bein, freies Knie zieht hoch, obere Hand am Ball. Danach dreht der Körper bäuchlings, ballnahe Hand und Unterarm berühren zuerst den Rasen, dann Brust und Bauch, Unterschenkel schwingen nach oben und kommen wieder herunter, Hände drücken hoch, Knie am Boden, Hocke, sofort weiter zum Pfosten.
- 1:26–1:28 flacher Hechtsprung: Oberkörper kippt zuerst, langes Abdruckbein, beide Hände zum Ball, Landung auf Händen und Unterarm, dann Seite; oberes Bein gestreckt in der Luft, sinkt zuletzt.
- 4:29–4:32 und 7:45–7:48 hoher Flug: obere Hand lenkt ab, dann fallen beide Arme nach vorn unten, Hände zuerst, Unterarm, Schulterseite, Hüfte, Beine zuletzt (hinten noch oben).
- 7:11–7:13 flach lang: gestreckt mit beiden Händen, rutscht auf Unterarmen und Rippen, Füße heben sich nach, Kopf bleibt oben.
- 7:57–7:59 Kreuzschritte rückwärts-seitlich zu hohem Ball, dann einbeiniger Absprung.
- 1:32–1:36 nach der Landung sofort wieder auf: Knie unter den Körper, in 0,4 s (Zeitlupe) auf den Füßen.

### Links, Außenverteidiger (28.12.)
- tHILfDGZ-L4 Fußball-Taktik: Position Außenverteidiger
- X339YBbDQTo Tipps für Außenverteidiger (ab 0:43)
- nPxdyBNvr4c Außenverteidiger: Dieses Detail entscheidet im Defensivverhalten

### Links, Sechser (28.12.)
- M0J9NMVnuXM Sechser: Tipps und Tricks (wie Busquets)
- uHO47NVuIsQ Fußball-Taktik: Position Sechser
- dOunf7d0Te8 Der abkippende Sechser in der Analyse
- -ngHuonJQvo Tipps für defensive Mittelfeldspieler
- Jascha: Der Sechser muss nicht immer abkippen, aber der abkippende Sechser soll im Kern verstanden sein.

### Links, alle Positionen (28.12., laut Jascha wohl Allgemeinwissen)
- 8l0XEfnPhpE Jede Position erklärt (Torwart bis falsche Neun)
- cJMpiYnWSHo Alle Positionen in 13 Minuten

### Torwart-Tutorial MRKgjlRiLok (Conor O'Keefe, ausgewertet mit Text)
1. **Collapse** (Ball knapp neben dem Mann): Schritt vor mit dem ballnahen Bein, Hände voraus, fallen lassen. Landung komplett auf der Seite, nicht Bauch, nicht Rücken. Ball federt mit ab. Oberes Bein hoch, sinkt nach.
2. **Flach ins Eck:** viele schnelle Trippelschritte, dann Hände und Kopf voraus, Abdruck flach über das vordere Bein (nicht hoch und wieder runter), nach vorn, nie Richtung Tor. Ball gegen den Boden klemmen oder wegdrücken.
3. **Rotation** (Sicht verdeckt, spät gesehen, flach nah am Fuß): ballnahes Bein nach hinten wegziehen, Hüfte fällt sofort, eine oder beide Hände runter. Zeiten: Bein weg 0,12 s, Hand am Boden 0,35 s. FEHLT NOCH bei uns.
4. **Extension** (oberes Eck): Trippelschritte, kurzer explosiver Kraftschritt mit dem ballnahen Bein, nicht einsinken. Untere Hand bei flachem oder steigendem Ball (mehr Reichweite), obere Hand bei hohem, fallendem Ball. Landung auf der Seite, vorderes Bein federt vorher ab. Echtzeit: Schritt 0,00, Absprung +0,15, Ball +0,40, Bein am Boden +0,75, liegt +1,0 s und bleibt etwa 1 s auf der Seite.

### Links, Achter und Passspiel (28.12.)
- kmoJpiq-_hw Guide für zentrale Mittelfeldspieler, 12 Regeln
- icC33UPBh1o Arsenal: Artetas gestaffelte Achter
- FQCWRrnWtG4 Fußball-Taktik: Position Achter
- Fr-PZ1utSBY Toni Kroos „Master of Simplicity“. Jascha: Hybrid aus Sechser und Achter, eher Sechser, linker Halbraum. So müssen Pässe von Weltklassespielern aussehen, wenn die Taktik es zulässt; so müssen Bälle fliegen und freie Räume gesehen und genutzt werden. Braucht sehr viel Qualität (also nur bei Topwerten).

### Flanken CDrI-FvBUZg (Ground Glory, Text ausgewertet) – nützt Simulation UND Bewegung
- Stellung: Flanke dreht zum Tor = näher an der Linie; dreht vom Tor weg = weiter vorn, aber zurückkommen können. Mittig stehen, Körper offen zum Feld (nicht frontal zum Flankengeber). Angreifer im Strafraum Richtung Tor: an den kurzen Pfosten, Schultern zum Mann.
- Entscheidung: Flugbahn einen Moment lesen, nicht mit dem Abspiel losrennen. Erreichbar = kommen, sonst zurück auf die Linie. Zu früh raus = Ball fliegt drüber; zu früh zurück = Stürmer köpft.
- Weg: kleine kontrollierte Schritte, dann ein kräftiger Schritt, einbeinig hoch, äußeres Knie hoch (Schutz + Schwung), höchster Punkt, Hände als W, Landung auf BEIDEN Füßen. Nah am Tor ohne Platz: Absprung mit beiden Beinen.
- Fausten einhändig: freie Hand schafft Platz und hält Abstand, Ellenbogen strecken, Balltempo nutzen, hoch weglenken (von einer Zone in die andere). Beidhändig: harte Flanke frontal, Hände vor der Brust, Ellenbogen am Körper, Kraft aus dem Rumpf, dahin zurück, wo der Ball herkam. Wenn möglich immer fangen. Ruft laut.

### Links, Zehner (28.12.)
- elzDBMq0iD4 Richtige Entscheidungen, der Zehner als Spielentscheider
- YABchDT8EJw Tipps für offensive Mittelfeldspieler
- hV_PmVhv0LE Fußball-Taktik: Position Zehner

**Regel Füße (Jascha, 28.12.):** Bei Paraden rutschen Füße nie über den Boden. Bewegen sie sich, sind es Schritte (abheben, setzen). Ziel ist Fotorealismus. Werkzeug: `mocap/tragen.py` (`tragen` = Hände stützen auf dem Rasen, `schritte` = Füße stehen oder machen Schritte), Messung `mocap/liegt.py`, `mocap/rutscht.py`.

### Links, Stürmer (28.12.)
- NWCIXuuaphY Das musst du als heutiger Stürmer können
- APy3cMDJlcg Schluss mit falschen Laufwegen (Mittelstürmer)
- 0lJZP-KlKhM Tipps für Stürmer
- 5sIM5QQhvmg Das Geheimnis des perfekten Abschlusses
- _Cpr5aU-cF0 Fußball-Taktik: Position Stürmer (Neuner)

### Stellungsspiel 3v-v2NXimhM (Ground Glory, Text ausgewertet)
- Linien Ball–kurzer Pfosten und Ball–langer Pfosten: Torwart etwa auf der Mitte dieses Winkels, nicht am kurzen Pfosten kleben. Nachrücken mit vielen KLEINEN Schritten (große führen am Platz vorbei).
- Tiefe: Hat der Stürmer den Ball unter Kontrolle, nicht zu weit heraus. Unter Druck oder schwerer Kontakt = Chance herauszukommen.
- Kurz vor dem Schuss STEHEN (beide Füße fest), lieber etwas falsch stehen als noch in Bewegung sein.
- Höhe mit der Abwehrkette: Kette rückt auf = Torwart rückt mit; Ballführender unter Druck/Kopf unten = hoch stehen; hebt er den Kopf = fallen lassen. Ball hoch im Feld = Strafraumkante oder davor, Mitte = Strafraum, Schussposition = nah an der Linie.
- Sicht: Steht jemand im Weg, einen Schritt zur Seite statt blind stehen.

### Highlight-Marathon (Auftrag 28.12., für die Tagesschicht, mehrere Stunden am Stück)
- **Kanäle:** DAZN Fußball, Sky Sport Premier League, Sportschau Fußball (Bundesliga, 2. Bundesliga, Premier League, Ligue 1, Serie A, LaLiga) · DAZN UEFA Champions League (CL) · RTL Sport (Europa League, Conference League). Alle Highlightvideos dieser Saison (2026/27).
- **Achten auf:** alles, was im Plan-Dokument steht, dazu Kamera, Schiedsrichter (Laufwege, Stellung), Jubel, Paraden, Tore, Torursachen, Positionen, Bewegungen ohne Ball.
- **Nebenbei lernen:** wie Highlightvideos geschnitten sind (für „Die Dritte Halbzeit“ und die anderen Sendungen).

### Eins gegen eins, Courtois CtREw12jk_c (Text ausgewertet) – für Simulation und Bewegung
- Stürmer läuft allein durch: zuerst ZURÜCK auf etwa 5 m vor dem Tor (kein Lupfer möglich, Verteidiger kann aufholen, Stürmer schießt unter Druck früher). Erst wenn er den Strafraum betritt, schnell und gerade heraus: Er schaut hoch (Torwart weit weg), schaut zum Ball, schaut wieder hoch und der Torwart steht vor ihm.
- Vor ihm: auf den Vorderfüßen stehen, tief und breit, möglichst lange auf beiden Beinen. Im Moment des Schusses (oder der Finte) stehen.
- Knie erst runter, wenn der Schuss wirklich kommt: ein Knie schließt die Lücke zwischen den Beinen, das andere Bein geht raus, Hände breit. Rechnet er mit Dribbling, bleibt er stehen und geht mit.
- Annahme im Strafraum und schussbereit: höchstens einen Meter gewinnen, dann stehen. Pass vorhergesehen: vorher Meter machen.
- Winger dringt seitlich ein: gibt es einen freien Mitspieler = am Pfosten bleiben und bereit sein für den Rückpass; ist der gedeckt = herauskommen.
- Zu weit vorgelegt: nur hingehen, wenn der Ball sicher zuerst erreicht wird (Elfmetergefahr, Stürmer fallen gern).

**Aufstehen und Gegentor (Jascha, 28.12.):** Realistische Aufsteh-Bewegungen für Torwart UND Feldspieler, mehrere Varianten. Nach Gegentoren darf der Torwart länger liegen oder sitzen bleiben, sich ärgern (auf den Rasen schlagen, Hände vors Gesicht, Ball aus dem Netz holen, Abwehr anschreien). In den Highlightvideos darauf achten.

### Flanken in Bildern, HpUskyktYbQ (Text und Bildfolgen 5:04–5:18, 6:34–6:58, 7:07–7:16)
- Ablauf Fangen: Körper halb offen, drei bis vier kurze Schritte (Blick immer am Ball), letzter Schritt lang, Abdruck vom INNEREN Bein (näher zum Tor), äußeres Knie auf Hüfthöhe, beide Arme gleichzeitig von der Hüfte nach oben, Ball vor der Stirn über Kopfhöhe, sofort an die Brust, Landung zuerst Abdruckbein, dann zweites Bein, zwei Auslaufschritte.
- Einhändig fausten (6:54): einbeinig hoch, Schlagarm fast gestreckt über dem Kopf, freier Arm waagerecht zur Seite, Schwungbein nach hinten gestreckt, Rumpf in Laufrichtung geneigt. Flanke von rechts = rechte Faust, von links = linke. Oft fällt er danach auf die Seite.
- Beidhändig (7:09): Fäuste vor der Brust nebeneinander, Ellenbogen am Körper, Knie gebeugt, dann Beine, Rumpf und Arme zusammen nach vorn oben strecken, zurück in Flankenrichtung.
- Verdrängtes Fangen (5:17): nach dem Zusammenprall fallen Torwart und Stürmer, Torwart begräbt den Ball.

### Kobel 6CJNpnidGec (ganzes Video überflogen, Nahaufnahmen einzeln angesehen)
- 5:51–5:52 und 7:41–7:43 flach zur Seite: nach dem Aufkommen schwingen BEIDE Beine zusammen hoch (fast senkrecht), Körper rollt über die Schulter auf den Rücken/die andere Seite, zieht sich klein zusammen, landet auf Knien und Händen, hockt, ist nach rund 1,3 s wieder auf den Füßen. → neues Ende `beinhoch`.
- 7:10–7:11 lange Parade am Pfosten: Landung auf der Seite, danach Knie an die Brust, bleibt zusammengerollt liegen (Ball ist im Aus, keine Eile). → neues Ende `einrollen`.
- 0:35–0:37 vor die Füße werfen: aus dem Lauf auf ein Knie, Hände zuerst flach zum Ball, Körper legt sich quer davor, Ball an die Brust, Beine bleiben hinten; Stürmer springt drüber oder fällt über ihn.
- 0:21–0:23 über die Latte: kurzer Absprung aus dem Stand, eine Hand lenkt, Landung auf den Füßen, tiefe Hocke.
- 5:23–5:25 Doppelparade: nach der ersten Abwehr sofort wieder hoch und mit gestrecktem Bein/Arm in den Nachschuss.

### Tiefer Korbgriff I4zbkq4m1j0 (Fängerschmiede, Text ausgewertet)
- **Variante 1, Knie eingedreht:** ein Bein stellt auf, das andere Knie dreht nach innen ab (kurz über/auf dem Boden, quer hinter dem Ball). Hände und Unterarme bilden eine Rampe, kleine Finger und Ellenbogen eng. Ball rollt die Rampe hoch, Torwart lässt sich nach vorn fallen und landet auf den UNTERARMEN (nicht Ellenbogen, nicht Hände). Vorteil: Knie sperrt dahinter. Nachteil: langsam in der Folgeaktion. Für Bälle leicht links/rechts vom Mann.
- **Variante 2, Grätschsprung:** kurzer Sprung in die breite Stellung, Rampe, Oberkörper schließt über dem Ball, er bleibt STEHEN. Schneller im Umschalten, aber Tunnelgefahr. Neuer nutzt das bei Bällen genau auf den Mann.
- Bei Profis kommt beides vor (Mischung).

**Fehler (28.12., Jascha hat ihn gefunden):** Auftrag 088c hat im Level Angriff `Anim_G31_39` gelöscht (Stofftest), danach war der Torschütze im Konter unsichtbar. Regel: Vor jedem Render Figuren im Level zählen und mit der Liste vergleichen, nach dem Render den Ballführenden im Bild prüfen.

### Flach auf den Mann, Kurzvideo CvLH6Cqt1p0 (komplett angesehen)
- 1) Ball mit beiden Unterarmen umschließen, Oberkörper darüber. 2) Bei harten Bällen nach vorn auf die Unterarme fallen, Ball unter der Brust, Beine lang nach hinten. 3) Beine beim Bücken geschlossen (ein Knie leicht nach innen gedreht), sonst Tunnel. 4) Auftaktbewegung nicht zu spät, nach dem Fallen die Oberschenkel anziehen, damit der Ball nicht hinten herausrutscht.

### Neuer, Abwürfe zSSwQ5KXtpg (Überblick alle 1,9 s, drei Nahaufnahmen Bild für Bild)
- **Weiter Überkopfwurf (1:21–1:24, 1:57–1:59, 2:02–2:04):** zwei bis drei Anlaufschritte seitlich, Ball in beiden Händen an der Brust. Dann nimmt die Wurfhand den Ball von UNTEN/außen nach hinten (Ball liegt auf Hand und Unterarm), freier Arm zeigt nach vorn oben zum Ziel. Rückenlage, vorderes Bein stemmt. Arm schwingt GESTRECKT im großen Bogen über den Kopf (nicht wie ein Baseballwurf), Loslassen kurz vor dem Scheitel. Oberkörper klappt danach bis fast waagerecht nach vorn, Wurfarm schwingt vor dem Körper durch, hinteres Bein macht einen Ausfallschritt.
- **Schneller Wurf seitlich (0:39–0:41, 0:42–0:44):** kürzer, Ball geht von der Hüfte halbhoch nach hinten, Körper dreht sich voll auf (Rücken zum Ziel), dann Arm in Schulterhöhe nach vorn, wieder tiefes Durchschwingen.
- Dauer: Ausholen bis Loslassen etwa 0,45 s, Durchschwung 0,3 s. Flache, harte Bahn, erster Aufsetzer oft erst hinter der Mittellinie. Ziel meist der Flügel im Lauf → Konterauslöser (wichtig für die Simulation: Abwurf sofort nach dem Fangen).

### Seitvolley/Abschlag pO7ceHZvmaA (Text + vier Abschläge Bild für Bild)
- Mitspieler ansehen, zwei bis drei Schritte Anlauf, Ball mit der Hand auf der Schussbeinseite weit SEITLICH hinausgeben (Arm lang, Ball etwa hüfthoch, kein hoher Wurf). Standbein weit nach außen gespreizt, Fuß zeigt zum Ziel, Oberkörper kippt vom Ball weg. Schussbein schwingt fast waagerecht um die Hüfte, trifft den Ball in Hüfthöhe mit dem Spann, freier Arm weit hoch. Hüfte dreht mit, Schwungbein geht quer vor den Körper, dann zwei Auslaufschritte.
- Je höher der Treffpunkt, desto flacher und schneller fliegt der Ball. Ziel: Außenspieler auf Höhe der Mittellinie.
- Dauer: Ball aus der Hand bis Treffer etwa 0,35 s.

### Neuer, Pässe 2021/22 TD6aSPgvnDI (alle 3 s überflogen, sechs Szenen im Detail)
- Anlaufen lassen: Neuer führt den Ball unter der Sohle/mit kurzen Innenseitkontakten quer vor dem Tor, wartet, bis der Stürmer sich festlegt (Abstand ~3 m), dann erst der Pass vorbei. Täuscht mit dem Körper (0:09–0:12).
- Passarten: flach und hart mit der Innenseite durch die erste Pressinglinie auf den Sechser; Chip über den anlaufenden Stürmer auf den Außenverteidiger an der Linie (Standbein neben dem Ball, kurzer Schwung, Oberkörper leicht zurück, kaum Durchschwung); Flugball mit dem Spann auf den Flügel/die Spitze (7:21: zwei Schritte Anlauf schräg, langer Hebel, freier Arm weit außen, Durchschwung quer).
- Nach dem Pass geht er sofort zwei, drei Schritte zurück/seitlich, um wieder anspielbar zu sein und das Tor zu sichern.
- Stellung im Aufbau: höhe Fünfer bis Strafraumkante, Innenverteidiger breit neben dem Strafraum, Torwart ist der freie Mann in der Mitte (3er-Reihe).
- Für die Simulation: Torwart mit guten Passwerten spielt unter Druck nicht blind weg, sondern Chip/durch die Linie; mit schlechten Werten langer Ball.

### ter Stegen, Pässe 2018/19 FceWNRXtvNE (alle 4 s überflogen, drei Szenen im Detail)
- Fast alles Aufbau aus dem Fünfer/Strafraum: Pressing anlocken, dann hoher Chip oder Flugball über die erste UND zweite Linie auf den freien Außenverteidiger oder Achter (0:56–1:02: Ball fliegt etwa 40 m, Annahme an der Mittellinie im Lauf, sechs Gegner überspielt).
- Mitspieler sind beim Pass schon in Bewegung, keiner wartet stehend auf den Ball. Annahme mit dem ersten Kontakt nach vorn.
- Alba (2:39): lässt den hohen Ball im Sprint an sich vorbeifallen und nimmt ihn in der Bewegung mit.

### Fängerschmiede: Auftakt, Schritt, Fallen (Texte komplett gelesen)
- **4fyGFkTr4-Y Videoanalyse Auftakt (Timo Horn):** zwei Gegentore, weil er beim Schuss in der LUFT ist (Auftaktsprung zu spät, zu hoch). Landet erst, wenn der Ball am Fünfer ist, keine Reaktion möglich, schaut hinterher. Weitere Fehler: Hände hinter dem Körper, Füße zu breit. → **Simulation:** Auftakt-Zeitpunkt streut mit Reaktion/Konzentration/Stellungsspiel; schlechte Torwarte sind öfter „in der Luft“, dann wirkt der Schuss wie ansatzlos (Reaktionszeit +0,15 s). → **3D:** Fehlerbild zeigen (Sprung, Landung, nur Kopf dreht dem Ball hinterher).
- **dsDbj2ky8P4 Auftaktschritt:** kleiner Schritt mit dem ballnahen Bein, Gewicht ganz drauf, Fußspitze, Knie, Schulter senkrecht übereinander. Zu groß = kein Druck, kürzere Reichweite. (So schon in `flug.auftakt`.)
- **NLqAjate9Yg Fallen beim Abkippen:** kleiner Schritt, LANGE gestreckt bleiben, Ball zuerst weich auf den Boden, mit den Armen „ansaugen“ (abfedern), dann eine Vierteldrehung über den Unterarm auf die Seite hinter den Ball. Unterer Arm wird nie eingeklemmt, unteres Bein leicht angewinkelt (stabile Seitenlage). Nicht auf Knie, Ellenbogen, Rücken. Wenn Strecken reicht, nicht springen.

## 28.12. Nacht: neue Bewegungen und Lieferungen (Unreal)
- `flug.py`: neue Enden `einrollen` (liegen bleiben, `liegen()` dehnt die Zeit) und `beinhoch` (beide Beine schwingen hoch, Kobel). Auswahl pendel 3 : bauch 1 : einrollen 1 : beinhoch 1.
- `gegentor.py` + Kontrolle `gegentorb.py` (erst `HUB=0`, dann normal: hebt den Körper, bis die Haut nicht tiefer als 1,2 cm im Rasen ist): sitzen bleiben, auf dem Bauch liegen, knien und auf den Rasen schlagen, drei Feldspieler stehen auf. Level `Gegentor`, Figuren U32, Aufträge 092/093, Schnitt `schnitt60.gegentor`.
- `alltag2.py` + `alltag2b.py`: Fausten einhändig/beidhändig, tiefer Korbgriff. Level `Alltag2`, Figuren Y32, Aufträge 096/097.
- Paradenschau 9 (P32, 090/091), neue Haare und Haut (T_HautB mit Haaransatz neu importiert).
- Stoff: Hose wird je Bild hinter das Trikot geschoben (`tuch.py`), Saumhöhe nur aus benutzten Ecken messen (unbenutzte Punkte lagen bei 21 cm → falsche Messung). Durchstechen 8,5 % → 0,7 %.
- Konter mit allen 25 Figuren in Stoff und neuen Haaren: G32, Aufträge 094 (zählt die Figuren, bricht bei Fehlern ab) und 095, Sequenzen Ang2_*.
- `/home/claude/unreal/pack.py` packt Lieferungen in 24-MB-Teile, `video/hol.py PRÄFIX` holt Bilder aus den Zips.

### Position Innenverteidiger iAlp-YqW3kg (Text gelesen) – für sim.js
- Pendel: einer rückt heraus, der andere sichert tiefer und schräg dahinter, nie beide. Beim hohen Ball geht nur EINER zum Kopfball.
- Herausrücken nur, wenn der Gegner mit dem Rücken zum Tor annimmt; ist er schon aufgedreht: stehen bleiben, fallen lassen, verzögern.
- Offene Stellung: leicht seitlich, zwischen Gegner und Tor, sieht Ball und Mann. Ballführender frei = etwas fallen lassen, unter Druck = näher an den Mann. Kopf hoch zum langen Pass = sofort rückwärts. „Lieber 2 m zu tief als 1 m zu hoch.“
- Aufbau: bis zu den Strafraumecken auseinander, andribbeln, bis einer kommt, dann Pass zwischen die Linien oder Diagonalball.
- Restverteidigung im eigenen Angriff: Sechser + ballferner Außenverteidiger + IV kontrollieren die Stürmer schon vorher. Umschalten in Unterzahl: rückwärts laufen, nach außen lenken, warten, bis Hilfe da ist.

### Zweikampf FInFhcplxF8 (Text gelesen)
- Tief stehen, auf den Vorderfüßen, eine Seite anbieten (schwacher Fuß; außen immer die Linie), Abstand halten, auf den Fehler warten (vorgelegter Ball), beim Vorbeigehen zuerst Körperkontakt. Grätsche nur als letztes Mittel und nur, wenn die Aktion danach beendet ist.

### Außenverteidiger nPxdyBNvr4c (Text gelesen)
- Der ballferne Außenverteidiger hat als Einziger keine Absicherung: regelmäßig Schulterblick, wenn der Ballführende einen offenen Fuß hat. Körper zur Seite offen, nicht mit dem Rücken zur eigenen Grundlinie. Tiefe bedroht (Kette hoch, IV nicht durchgeschoben) = Blick zum Tor; Gegner weit weg = Blick nach außen.
- 1 gegen 1: versetzte Linie (zu Gegner UND Ball), Füße/Schultern diagonal, Hüfte nicht aufmachen, zurückweichen aber langsamer als der Gegner kommt (Abstand wird kleiner), mit dem ballnahen Fuß angreifen.

### Arteta, gestaffelte Achter icC33UPBh1o (Text gelesen) – Vorlage für Taktikrollen
- Aufbau 3-2-5: ein Außenverteidiger rückt neben den Sechser. Achter nie auf einer Höhe: einer tief und verbindend, einer zwischen den Linien. Vorn fünf Spieler: zwei breit, zwei Halbraum, ein Neuner.
- Überladen einer Seite, dann Verlagerung auf den isolierten Flügel; Abschluss oft über den flachen Rückpass in den Rückraum.
- Pressing lenkt nach außen (Auslöser: schlechter erster Kontakt, Rücken zum Spiel, hoher Rückpass). Gegenpressing 3 s: zwei auf den Ball, einer sichert diagonal, Doppelsechs schließt die Mitte, Dreierkette hält die erste Kontergasse zu. Genau das fehlt bei uns nach Ballverlust (Jaschas Hinweis im Doc).

### Mittelstürmer-Laufwege APy3cMDJlcg (Text gelesen) – direkt für sim.js umsetzbar
1. **Gegenbewegung:** den naheliegendsten Raum (kurzer Pfosten/Schnittstelle) antäuschen, der IV macht den Schritt mit, dann Richtungswechsel in den anderen Raum. Vorteil = der Stürmer bestimmt den Zeitpunkt, der Verteidiger reagiert verzögert (~0,3–0,5 s).
2. **Toter Winkel:** bei Flanke/Konter in den Rücken des IV laufen, mit ABSTAND zu ihm, sodass er nicht Ball und Mann zugleich sieht. Der IV bemerkt ihn erst beim Kopfdrehen (zu spät).
3. **Abstoppen:** ist die Kette auf dem Weg zum eigenen Tor (Durchbruch zur Grundlinie), nicht mitlaufen, sondern stehen bleiben → frei im Rückraum für den flachen Rückpass. Gut für Stürmer ohne Tempo/Körper.
4. **Startzeitpunkt „offener Ball“:** Lauf in die Tiefe startet genau dann, wenn der Ballführende ungestört ausholen kann, etwas VOR dem Pass, leicht gebremst wegen Abseits. Kein Druck auf den Ball = Lauf; Druck = nicht starten.
- **Umsetzung:** Eigenschaft Laufwege/Antizipation steuert, wie oft und wie gut 1–4 kommen; Verteidiger bekommt Sichtfeld (Winkel ~120°, Blick zum Ball), Stellungsspiel/Konzentration steuern den Schulterblick.

### Toni Kroos Fr-PZ1utSBY (überflogen, vier Pässe in 0,4-s-Schritten)
- Diagonalball von links tief nach rechts vorn: Ball ist rund 2 s in der Luft, fällt dem Außenverteidiger/Stürmer in vollem Lauf VOR den Fuß (0:40–0:46, 3:57–4:01). Empfänger startet kurz vor oder mit dem Pass. Der Pass geht in den Raum hinter der Kette, nicht zum Mann.
- Nimmt den Ball meist halb offen an (Blick schon vorher über die Schulter), höchstens zwei Kontakte, steht dabei im linken Halbraum neben/zwischen den Innenverteidigern, praktisch immer ohne Gegner im Umkreis von 5 m.
- Für die Simulation: Passwahl nach „freier Raum hinter der Kette × startender Mitspieler“, nur mit sehr hohen Werten (Passen, Übersicht, Technik ab ~88) zuverlässig.

### Abschluss 5sIM5QQhvmg, Zehner elzDBMq0iD4, Mittelfeld kmoJpiq-_hw (Texte gelesen)
- **Abschluss:** allein vor dem Torwart flach mit der Innenseite ins Eck (nicht hoch). Spitzer Winkel auf der Seite des starken Fußes: Tunnel oder Vollspann kurzes Eck (langes Eck dreht zum Torwart hin). Andere Seite: langes Eck, Ball dreht vom Torwart weg. Langes Eck antäuschen, kurz schießen. Distanz: Vorwärtsdrall (Dip), von halblinks (Rechtsfuß) Kurve + Dip ins lange Eck. → Schussart in der Simulation nach Winkel und starkem Fuß wählen.
- **Zehner:** Vororientierung per Schulterblick, Annahme halb offen, sofort den Stürmer sehen, der startet, und in die Lücke spielen, statt erst zu dribbeln. Neuner kreuzt weg, IV geht mit, Außenstürmer stößt in das Fenster.
- **Zentrales Mittelfeld:** Schulterblick vor jedem Ball, Körper in Richtung der nächsten Aktion öffnen; mit Gegner im Rücken einfach zurück/klatschen; zwischen den Linien anbieten; Tempo- und Richtungswechsel beim Freilaufen; Pass in den richtigen Fuß.

### Umschalten nach Ballverlust (28.12. nachts, LOKAL, noch nicht veröffentlicht)
- Messung `/tmp/luecke.js` (Kopie `kp-test/luecke.js`, Lader `tk/load2.js` mit Dateiliste aus index.html): größtes Loch auf Höhe der letzten Linie 0–8 s nach Ballverlust.
- **Ursache der Lücken:** Verteidiger GINGEN zurück (Dringlichkeit 0), obwohl ihr Platz 15–25 m entfernt war. Fix `KRU` in simAgents: je weiter vor der eigenen Linie, desto schneller zurück (0,3 bis 0,8, kein Vollsprint). Anteil der Szenen mit Loch über 13 m: nach 4 s 39 → 29 %, nach 6 s 31 → 20 %, nach 8 s 31 → 13 %.
- Ausprobiert und verworfen: `AUSH` (nächster Mitspieler übernimmt den Platz in der Kette) brachte nichts dazu und erhöhte die Nettozeit um 3 min.
- Bench 2×25: Tore 2,30 → 2,16 (Rauschen ±0,35), Schüsse 25,9 → 24,9, Netto 57,4 → 59,0. Vor Veröffentlichung `fin` leicht anheben und mit 200 Spielen prüfen.

### Fängerschmiede: flacher Abstoß ZFwUhktsuXQ, Abwurf zZRIbi5gAOM (Texte gelesen)
- **Abstoß:** 3–5 Schritte gerade zurück, einen Schritt zur Seite (Anlauf leicht schräg), Tempo aufnehmen, Rumpf fest, Becken schwingt nicht. Standbein eine Fußlänge (25–30 cm) neben dem Ball, Spitze zum Ziel. Treffpunkt vorderer Vollspann, unterer Ballbereich. Idealer Winkel: vom Fünfer knapp unter die Latte (= rund 23° Abflug). Abstöße schießt immer der Torwart (sonst hebt der IV das Abseits auf).
- **Abwurf:** Kreuzschritte, dann Stemmschritt; Führungsarm zeigt zum Ziel; Wurfarm gestreckt wie ein Katapult nah am Kopf über die Schulter (Fehler im Timing ändert nur die Höhe, nicht die Richtung); „Waage“: Führungsarm runter, Wurfarm rüber; hinterer Fuß und Becken ziehen nach.
- Damit sind alle Torwart-Videos der Liste mindestens einmal komplett gesichtet, die Nahaufnahmen einzeln.
- **Langer Prüfstand (4 Startwelten, je 160 Spiele):** alt 2,73 Tore, Netto 58,9 · KRU 2,59, Netto 58,9 · KRU mit fin 1,45: 2,85 Tore, Netto 58,6, Schüsse 25,2, xG 2,43. → `fin` 1,45 lokal gesetzt, Tempo und Nettozeit unverändert. Bereit zur Veröffentlichung als 1.99.56, sobald Jascha zustimmt.
- Paradenschau 10 (P34, Aufträge 102/103): neue Enden `einrollen`, `beinhoch`.

## 28.12. Tagschicht: Bodenhaftung (nach Jaschas Kritik an Fußabwehr, Aufstehen, Fausten)
- `mocap/haft.py`: misst je Bild die tiefsten Hautpunkte von Gesäß, Rücken, Knien, Füßen, Händen und den Schwerpunkt gegen die Auflagefläche. `haften()` setzt Gesäß, Füße und Hände auf den Rasen, wenn er sonst umfallen würde. Wer unten ist, bleibt unten, bis er wirklich aufsteht. Fund: Das Gesäß schwebte beim Sitzen nach dem Gegentor 13–15 cm, beim Feldspieler bis 21 cm. Jetzt 0.
- `nachbau.hochkommen()`: Fußabwehr (spagat, block, block2, block3, sprung) neu: Fuß kommt nach dem Ballkontakt binnen 0,13 s auf den Rasen, hinteres Knie und Schienbein liegen fest, Hand stützt flach, Abwehrfuß macht einen Schritt heran, Abdruck übers Knie, hinterer Fuß tritt daneben.
- `flug.beinhoch`: Oberschenkel bleiben fast liegen, Unterschenkel klappen hoch (Vorbild Leverkusen – Frankfurt, 14. Spieltag, 5:28).
- `alltag2`: zweite Hand beim Fausten als lockere Faust vor der Brust, Handgelenke gerade. Kamera frei.
- Torwarttrikot und -hose jetzt mit Stoffsimulation, `stoffsim.c` kennt den Rasen als Boden.
- Regel für die Zukunft: nach jeder neuen Bewegung `haft.zeig()` laufen lassen. „kippt“ darf nur im Flug und beim Schritt groß sein.

## Highlight-Marathon 28.12. (Bundesliga, Champions League)
Gesehen: Bayern – Bremen (3GE5RCBD0tg), Leverkusen – Frankfurt (wNCsp7JLEUI), beide Sportschau; Arsenal – Real (fOFNdSoU3qM, DAZN).
- **Aufbau Sportschau:** Hauptkamera 42–50 % der Zeit, mittlere Einstellungen rund 30 %, Nahaufnahmen 19 %. Eine Szene läuft in der Hauptkamera 8–22 s am Stück (Mitte 15 s) und beginnt 8–12 s vor dem Abschluss. 1–2 s nach dem Abschluss harter Schnitt auf Schütze oder Torwart (3–6 s), dann 1–2 Wiederholungen (je 4–7 s), dann Trainer, Bank oder Tribüne (3–6 s), dann direkt die nächste Szene. Keine Blenden, höchstens ein unscharf vorbeilaufender Spieler.
- **Tor:** erst 8–12 s Jubel (Namenseinblendung nach rund 3 s unten rechts), dann 2–4 Wiederholungen aus verschiedenen Winkeln, danach der gegnerische Trainer.
- **Wiederholungskameras:** Tele von der Gegenseite auf Rasenhöhe, tiefe Kamera hinter dem Tor durchs Netz, Fischauge im Tor, Kran hinter dem Tor von oben, Seilkamera über dem Feld (Konter und Ecken), Steadicam an der Eckfahne, Linienkamera am Pfosten.
- **Strittige Szene:** bis zu 6 Winkel hintereinander, dazu heller Kreis um die Stelle, Rest abgedunkelt; dann Gesicht des Gefoulten, Schiedsrichter, Tribüne.
- **Champions League (DAZN):** Ball-Logo, Tunnel, Fans, Mannschaftskreis, dann Aufstellung als Grafik: Torwart, Abwehr, Mittelfeld, Angriff je als Porträtreihe, danach die Formation. Erst dann das erste Tor. Beim Jubel viele Umarmungen ganz nah mit Handkamera, mehr Netz- und Tiefkameras als in der Bundesliga.
- **Torwart nach dem Gegentor:** fällt auf die Seite, bleibt rund 1 s liegen, stützt sich auf den Ellenbogen und schaut dem Ball im Netz nach.
- **Torwart, hoher Ball an die Latte:** springt fast aufrecht, eine Hand steil hoch, landet auf den Füßen in der Hocke.
- **Torwart, weiter Flachschuss:** kurzer Seitschritt, Abdruck, waagerecht gestreckt, landet auf der Seite, Unterschenkel klappen hoch und fallen zurück.
- **Sky, Premier League (r7OTxwa6UOY, Coventry – Chelsea):** Hauptkamera rund zwei Drittel, ruhiger geschnitten. Anstoß beider Halbzeiten mit Spielstand unten in der Mitte. Zwischen Live-Bild und Wiederholung wischt für 0,6 s das weiße Liga-Logo durch. Wiederholungen gern von der hohen Kamera auf Strafraumhöhe. Erzählt Nebengeschichten: Verletzung (setzt sich, Arzt, Mitspieler stützen ihn, Trainer umarmt ihn, Bank), Abseitsfahne, Ansage des Schiedsrichters nach Videobeweis.
- **Jubel:** Torschütze läuft zur Eckfahne auf die tragbare Kamera zu, macht seine Geste, geht bis dicht an die Linse, lacht hinein, dreht sich um, zwei bis drei Mitspieler kommen und umarmen ihn (rund 8 s). Andere Form: nach 3 s umarmen ihn drei, nach 6 s stehen sechs Spieler als Traube.
- **Schiedsrichter nach Videobeweis:** hält den Ball unterm Arm, spricht mit den Spielführern, Pfiff, zeichnet das Rechteck, zeigt mit gestrecktem Arm die Richtung, Spieler reden auf ihn ein.
- **RTL, Europa League (6bOqrO7jNrA, Marseille – Vigo):** Kurzfassung in 3 Minuten: Wettbewerbslogo, Stadion von oben, Trainer mit Paarung unten, dann 7 Szenen mit je einer Wiederholung und einem Gesicht, zum Schluss Abklatschen mit Endstand.
- **Leipzig – Dortmund (F--TgUPvZow, Sportschau):** Videobeweis als geteiltes Bild: links die wartenden Spieler, rechts klein der Schiedsrichter am Bildschirm, darunter das Bild aus dem Keller, heller Rahmen, rund 6 s. Danach läuft der Schiedsrichter von der Seitenlinie zurück, ein Kapitän läuft mit und redet, er zeigt mit gestrecktem Arm, joggt rückwärts weiter. Torschütze holt nach dem Tor einen Luftballon aus dem Stutzen und pustet ihn auf. Trainerjubel: Handschlag und Umarmung mit dem Stab.
- **Torwart nach dem Eins gegen Eins:** liegt nach der ersten Abwehr auf der Seite, dreht sich auf Knie und Hände, sitzt beim Nachschuss auf den Unterschenkeln und schaut dem Ball nach. Kein Aufspringen.
- **2. Liga (A2gOP-y24DM, St. Pauli – Hertha, Sportschau):** weniger Kameras. Wiederholung meist aus der hohen Strafraumkamera, der blassen Torlinienkamera oder durchs Netz, selten zwei Winkel. Jubel vor der eigenen Kurve, Werbebande, Fans im Bild, einmal Rauch. Gelbe Karte: Spieler drängen sich, Karte kurz hoch, zweite Kamera von oben.
- **Folgerung für unsere Übertragung:** Kameras nach Liga staffeln (4. Liga nur Hauptkamera und Hintertor, 2. Liga dazu Strafraum hoch, Bundesliga dazu Netz, Kran, Steadicam, Champions League dazu Seilkamera und Fischauge).
- **LaLiga (wHRNNEF_-vE, La Coruña – Barcelona, DAZN):** Hubschrauberbild, Tunnel, dann Szenen mit meist nur einer Wiederholung. Läufe ohne Ball beim Tor zum 1:2: nur vier bis fünf Angreifer im und am Strafraum, einer bleibt frei und breit an der Seitenlinie stehen, einer kommt spät am langen Pfosten an, die übrigen stoppen und schauen. Schiedsrichter läuft auf der Diagonalen 10–15 m hinter dem Ball, nie im Passweg. Hauptkamera schwenkt mit dem Ball und zieht nah am Strafraum leicht auf.
- **Freiburg – Stuttgart (692QvidaHow, Sportschau):** Siegtor in der Nachspielzeit: Schütze läuft mit ausgebreiteten Armen an der Bande entlang, nach 3 s springen Auswechselspieler in Leibchen und ein Betreuer auf ihn, dann 4 s nur die jubelnde Kurve, erst danach die Wiederholung. Beim Gegentor flach aus 16 m hechtet der Torwart gestreckt, rutscht 0,5 m auf der Seite aus und bleibt liegen. Vergebene Chance: Mitspieler schlägt die Hände vors Gesicht, der andere legt ihm den Arm um.
- **Schuss von der Strafraumgrenze (Tele):** Ball erreicht das Tor nach rund 0,9 s, der Torwart drückt sich 0,3 s nach dem Schuss ab.

## Neue Torwartbewegungen 28.12. (alltag3.py)
- **Weiter Überkopfwurf nach Neuer:** Wurfarm gestreckt im großen Bogen, freier Arm zeigt zum Ziel, danach klappt der Oberkörper fast waagerecht nach vorn.
- **Seitvolley:** Ball mit der Hand der Schussbeinseite weit seitlich hinausgeben, Körper kippt 27° weg, Bein schwingt waagerecht, Treffer 0,71 m hoch mit dem Spann.
- `haft.standfest()`: Ballen bleibt stehen, solange der Fuß Bodenkontakt hat.
- Aufträge: 104/105 Paraden (P35, Filme aa/az), 106/107 Gegentor (U34, ba/bah), 108/109 Fausten (Y34, ca/caz), 110/111 Wurf und Seitvolley (V35, da/daz).
- **Serie A (87PxXSF5cxo, Lazio – Rom, DAZN):** Stadion aus der Luft, Choreografie der Kurve, dann Szenen. Videobeweis über 40 s als eigenes Element: links klein der Schiedsrichter am Bildschirm, rechts groß die Szene in Zeitlupe mehrmals, danach steht er da, hört zu, zeichnet das Rechteck und entscheidet. Einmal Bild aus der Körperkamera des Schiedsrichters. Rudel, Bank stürmt aufs Feld, Tribüne mit Einzelgesichtern, zum Schluss wieder Luftbild.
- **Ligue 1 (xUAJUd33MX8, Lyon – Marseille, DAZN):** Einlauf durch den Tunnel mit Einlaufkindern. Rauch der Fans zieht in den ersten 20 Minuten als Nebel übers Feld und verschwindet dann. Elfmeter aus der Totalen hinter dem Schützen. Jubel auf den Knien.
- **Idee fürs Spiel:** Rauch und Nebel in Derbys, Choreografie beim Einlaufen, Körperkamera des Schiedsrichters als seltene Wiederholung.
- **Conference League (tHrohvRL8O0, Kaunas – Freiburg, RTL):** leere Ränge, wenige Kameras, stoppeliger Winterrasen. Nach dem Endstand drei Interviews am Spielfeldrand (Trainer, zwei Spieler) mit Namenseinblendung.

## Strafraumbesetzung geprüft (28.12., kp-test/box.js)
Nach Hereingaben stehen im Mittel 3,7–3,8 Angreifer im oder am Strafraum (2,7 drin), einer hält in 51–62 % die Breite, der lange Pfosten ist in 30–39 % besetzt. Das passt zu den Highlights (vier bis fünf, die aber nur die besten Szenen zeigen). Versuch, die Läufe früher zu starten (`BXV` 60 und 52 statt 70), brachte am langen Pfosten nichts und wurde wieder entfernt.

## 28.12.2026 Tagschicht: Arme, Landung, Stoff (PC-Fassung)
- Wunsch Jascha 10:27/10:29/10:37: Arme und Haende realistischer; nach dem Gegentor sichtbarer Weg vom Hechtsprung ins Liegen/Sitzen; beim Fausten Schwung mit dem freien Arm; Trikot-Buckel beim Korbgriff; Seitvolley: Ball klebte an der Hand, Schussbein ruckelte. Lob: Abwurf (nach Neuer) "mega stark".
- `gelenk.py` (NEU): Gelenkgrenzen fuer Arme. Ellbogen Scharnier bis 145 Grad, Unterarmdrehung bis 86, Handgelenk 70 beugen / 28 seitlich; Ellbogen wird ueber alle Bilder zugleich passend gesucht (gemessen vorher bis 163 Grad Drehung und 97 Grad Seitknick). `traege` = Arme haben Masse, `finger` = locker statt gespreizt, `boden` = Hand nie im Rasen, `alles` = Kette.
- `gegentor.py`: `anlanden` (Aufnahme ab der Landung, Schwung rutscht aus), `leben` (atmen, Kopf dreht zum Ball), `haende_ab`. Vorbild Leverkusen - Frankfurt 0:37: Seite, rutschen, rund 1 s liegen, dann aufstuetzen.
- `alltag2.py`: `dreh_oben` holt mit dem Oberkoerper aus; freier Arm hoch und beim Schlag nach hinten unten.
- `alltag3.py`: Beinkurven weich (vorher Geradenstuecke = Ruckeln), Ball wird hoeher losgelassen und faellt rund 0,45 m frei, Hand geht weg.
- `stoffsim.c`: Stoff laesst sich stauchen (0.12 statt 0.6) -> kein stehender Buckel mehr am Ruecken.

### 28.12.2026, 12 Uhr: zweite Runde nach Jaschas Rückmeldung
- Lob: Abwurf (nach Neuer) ist die Messlatte. **Regel ab jetzt: erst ein echtes Vorbild suchen, dann Bild für Bild nachbauen, lieber langsamer und dafür richtig.**
- Kritik 12:00: Übergänge nach dem Gegentor zu hart; Hand ruckelt über den Rasen (Parade flach ins Eck); Arme gehen durch den Körper; Fußgelenk beim Block bewegt sich komisch.
- Gemessen: hinterer Fuß in den Blöcken drehte sich um bis zu 170 Grad gegen den Unterschenkel (echter Fehler), Arm bis 15 cm im Körper.
- `gelenk.py` neu: `fuesse` (Sprunggelenk beugen -50..28, kippen 20, drehen 28 Grad), `hindernis`/`durchdringung` (Rumpf, Kopf, Beine als Hindernis für die Arme), `handfest` (Hand bleibt am Boden an ihrem Fleck), `knieauf` (beim Hochkommen drückt die Hand auf dem vorderen Oberschenkel ab), `strecken` (Landearm bleibt gestreckt, wird im Bogen umgesetzt), `ablegen` (Hände vor der Brust auf dem Rasen).
- `traeg.py`: `sacht` (am Boden laufen Bewegungen weich an und aus, der Aufprall bleibt scharf), `uebergang` (Trägheits-Übergang, gut bei Unterschieden unter rund 70 Grad), `haerte` (Beschleunigung messen).
- `haft.trittfest`: Körper folgt dem Standfuß; Feldspieler rutschen statt 143/176/282 cm nur noch 0/16/70 cm.
- `jubel.py`: Jubel nach Leverkusen - Frankfurt 2:04-2:09: offene Arme, Anspringen, Umarmung mit Drehung, Faust hoch, Abklatschen, zweite Umarmung.
- Werkzeuge: `streifen.py` (feste Kamera), `feldsicht.py`, `jubelsicht.py`, `volleysicht.py`, `fussmass.py`, `video/sichtung.py`.
- PC-Wächter: höchstens 8 Neustarts je Stunde, danach 30 Minuten Pause. Aufträge deshalb bündeln (Import + Rendern = 2 Neustarts).

### 28.12.2026, 13 Uhr
- **Regel Seitvolley (Jascha 12:35 und 12:45): immer diagonal.** Rechte Hand gibt den Ball für den linken Fuß hoch und umgekehrt; geschossen wird immer mit dem starken Fuß des Torwarts. Beleg pO7ceHZvmaA 3:10: Ball vor dem Körper leicht hochgeben, Arm der Schussseite schwingt von hinten unten nach vorn oben, die Ballhand geht zur Gegenseite. Umgesetzt in `alltag3.py`; gilt später auch für die Torwart-Attribute (starker Fuß).
- Trikot-Buckel, echte Ursache: am Szenenschnitt springt die Figur, der Stoff verknotete sich und blieb so. `stoffsim.c` legt den Stoff jetzt bei jedem Sprung neu an und lässt ihn zur Ruhe kommen. `tuch.py` begrenzt einzelne entartete Punkte. Betraf alle Clips mit mehreren Szenen ab der zweiten Szene. Kontrolle: `/tmp/stoffblick.py`, immer mit dem ganzen Clip prüfen, nicht mit einem Ausschnitt.
- `jubel2.py`: Knierutscher nach Milan - Parma (iL5L7kDlbXc 4:44): rutschen mit offenen Armen, Fäuste an die Hüfte, zwei Mitspieler umarmen im Knien.
- Echter Fallrückzieher zum Vergleich: gleiche Folge 4:59 bis 5:02 (Schwungbein zuerst hoch, Treffer über Hüfthöhe, Landung auf der Seite mit Hand).
- Aufträge gebündelt: Importe laufen ohne Neustart hintereinander (136 bis 139), nur der letzte fordert einen an.

### 28.12.2026, 14 Uhr
- **Regel Gewicht (Jascha 13:19, 13:43 und 13:51): In jeder Aktion spürt man das Körpergewicht, bei Torwart und Feldspieler: Sacken und Federn.** Beim Schlag mit der Faust gilt das auch für den Arm: Die Masse kommt nach dem Aufschlag nach, der Arm springt nicht zurück, sondern bleibt schwer liegen.
- `gewicht.py` neu: `fallen` (nach dem Ballkontakt fällt der Schwerpunkt mit 9,81 m/s², danach bremst der Rasen), `federn` (Hüfte sackt bei festen Füßen, Rumpf, Kopf und Arme kommen später nach), `alles`.
- Messung vorher/nachher, Aufprall des Schwerpunkts: Hechtsprung -2,7 auf -4,5 m/s, Gegentor-Szenen -1,9 bis -2,8 auf -3,5 bis -4,5 m/s, Kopfball-Landung -1,8 auf -3,0 m/s mit 10 cm Einsinken.
- Knierutscher: Knie schwebten 7 cm, weil die Figur an den Zehen ausgerichtet war. Jetzt drücken die Knie 1 bis 2 cm in den Rasen und die Unterschenkel liegen auf. Beim Aufkommen sackt die Hüfte Richtung Fersen und federt, beim Rutschen lehnt sich der Körper gegen die Bremsung zurück.
- Seitvolley: Der Ball hat eine eigene runde Bahn, die Hand folgt ihm (vorher umgekehrt, daher das Zucken). Schussbein schwingt später und rund doppelt so schnell durch.
- Faustschlag: `gelenk.hieb`: 19 Bilder ausholen, in 5 Bildern bis rund 9 m/s, Faust liegt auf dem Rasen, Schulter und Rumpf sacken nach.
- `gelenk.faust` neu gebaut: Finger liegen nebeneinander und rollen nur bis auf die Handfläche ein (vorher gingen die Kuppen durch den Handrücken, sah aus wie eine offene Hand), Daumen quer darüber. `gelenk.handflach`: Eine stützende Hand liegt mit der Handfläche auf, nie mit dem Handrücken. `gelenk.beintief`: Beim Aufrichten aus der Seitenlage bleibt das obere Bein flach.
- PC-Ordner aufräumen (Jascha 14:25: "lösch auch gerne was zwischendurch"): nur eigene `film_*` und verarbeitete `rNNp` in Kabinenpredigt_Runde3. Render-Aufträge löschen ab 148c ihre Einzelbilder selbst, die Zips reichen.

### 28.12.2026, 15 Uhr
- **Regel Gliedmaßen (Jascha 15:11): Abstehende Körperteile haben eigene Masse.** Niemand macht große schnelle Bewegungen und ist bei einer harten Landung komplett starr. **Aber (15:19): Stärke an echten Aufnahmen messen, sonst "Wackeldackel".**
- `pendelmass.py`: 49 echte Aufnahmen mit harten Landungen ausgewertet. Je 10 m/s² Stoß geben nach: Arm rund 5, Unterarm 8, Bein 7, Unterschenkel 13, Kopf 3 Grad. Spitze nach 3 bis 5 Bildern, dann ein Rückweg und Ruhe, bei Armen und Beinen nie drei Schwinger.
- `gewicht.pendeln`: Pendel an Schulter, Ellbogen, Handgelenk, Hüfte, Knie und Hals mit genau diesen Werten (Dämpfung 0,7). `gewicht.sinken`: Im Liegen kippt ein aufgestelltes Knie um die Achse Hüfte-Fuß auf den Rasen. `gewicht.ueberboden`: kein Fuß im Rasen (vorher bis 7 cm).
- Knierutscher nach Vorbild iL5L7kDlbXc 283,8 bis 285,4 neu: Beim Absprung reißt er die Arme hoch (Fäuste neben dem Kopf), beim Aufprall fallen sie in rund 4 Bildern mit vollem Gewicht nach unten, danach hängen sie neben der Hüfte. Rücklage deutlich kleiner ("viel zu extrem", 15:07), Rutsche kürzer.
- Seitvolley nach Vorbild pO7ceHZvmaA 189,9 bis 191,4 (dort rund 2,9-fache Zeitlupe) nachgemessen: Hand gibt den Ball bei 1,24 m nach oben frei, Scheitel 1,45 m, freier Flug 0,6 s, Treffer 0,66 m. Ball dreht sich im Fall nicht (`ruhig` in der json). Schussbein schwingt über 10 Bilder aus statt nach 3 zu stoppen.

### 28.12.2026, 17 Uhr
- **Regel Vorbild (Jascha 16:45): Bei jeder Animation, bei der nicht hundertprozentig klar ist, wie sie aussieht, zuerst Videomaterial suchen.** Muss kein Fußball sein. Lieber einmal zu viel auf YouTube suchen als einmal zu wenig.
- **Regel Spannung (Jascha 16:35): Gewicht ja, aber kein "nasser Sack".** Der Körper gibt beim Aufprall nach und spannt sofort wieder an. `sinken` begrenzt auf 36 Grad (vorher 72). Knierutscher endet mit geballten Fäusten und angewinkelten Armen.
- `wut.py` neu: Faust auf den Rasen nach Je8xXiWQyJY (MMA-Hammerfaust kniend, 41,9 bis 42,9 seitlich, 46,8 bis 48,4 von vorn). Kraft aus Hüfte und Rumpf: aufrichten, Faust über den Kopf, Hüfte fällt auf die Fersen, Rumpf klappt mit, Faust landet mit der Kleinfingerseite rund 40 cm vor den Knien, andere Hand stützt auf dem Oberschenkel. Ein Schlag alle 20 Bilder, Abwärtsweg 5 Bilder, danach kurz halten.
- Aufstehen nach der Parade nach 2mSbNRFXvrg (88 bis 92): von der Landung bis zur Bereitschaft 1,2 bis 1,5 s, vorher 2,4 s (`schau.hoch_`). Dort auch die Drehtechnik: auf dem Rücken mit angezogenen Beinen zur anderen Seite schwingen, das fehlt noch.
- Speicher: Alte Filmbilder auf dem PC gelöscht, rund 184 GB frei geworden.

### 28.12.2026, 17:45 Uhr
- **Liegenbleiben nach Fouls (Idee Jascha 17:43, fürs echte Spielgeschehen):** Spieler bleiben manchmal länger liegen, weil sie wirklich verletzt sind oder weil sie eine Karte für den Gegner herausholen wollen, auch bei einem nur angeblichen Foul. Abhängig von Schwere, Charakter (fair oder Schauspieler), Spielstand, Minute und Schiedsrichter. Folgen: Zeitspiel und Nachspielzeit, Kapitän beim Schiri, Pfiffe, Gelb für Schwalbe, Physio auf dem Platz, Spieler muss kurz raus.
- Faust auf den Rasen (17:42): Nach dem MMA-Vorbild "viel zu extrem". Der Schwung kommt aus dem Arm, die ganze Haltung ist verkrampft und aggressiv, weil Frust raus muss. Neues Vorbild: Guendouzi bei Chelsea gegen Arsenal, DqUY5Myg-58 (66,4 bis 71,3, Zeitlupe): Rumpf bleibt tief gebeugt, Arm holt nur bis auf Schulterhöhe seitlich hinten aus, Schlag senkrecht nach unten, Kopf unten.
- Knierutscher (17:42): Arme gehören beim Rutschen wieder nach oben. Vorbild q3nuLqU24AQ (39 bis 42 und 43 bis 46).

### 28.12.2026, 18:30 Uhr: Themenfeld Frustgesten (Auftrag Jascha 17:49)
Gesten, um Frust rauszulassen, gehören zum Fußball dazu, bei Torwart und Feldspielern. Der Torwart haut bei Ärger eher mit der flachen Hand auf den Rasen, die Faust ist die seltene Variante (umgesetzt: `wut.py`, P=FRUST, offen=True).

**Torwart (Vorbild z1aD_oob6Hc, Best of Angry Goalkeepers):**
- T1 sitzt nach dem Gegentor auf der Linie, reißt beide Arme Richtung Abwehr hoch, lässt sie fallen, bleibt fassungslos sitzen (17,8 bis 20,0)
- T2 springt sofort auf, Hände hoch vors Gesicht, wischt ab, beschimpft die Vorderleute im Gehen (35,3 bis 37,9)
- T3 Arme breit, Handflächen nach oben, dann Zeigen auf den Schuldigen (48 bis 50)
- T4 brüllt mit vorgestrecktem Kopf (20,2 und 54)
- T5 holt den Ball aus dem Netz und drischt ihn weg (44 und 45)
- T6 flache Hand auf den Rasen, kniend

**Feldspieler (Vorbild FH0JCzjo-ew, vergebene Großchancen):**
- F1 Knien, Stirn auf den Rasen, Hände flach neben dem Kopf, rund 1,3 s liegen, dann hochdrücken, Hände in die Hüften (88,1 bis 91,3)
- F2 beide Hände vors Gesicht, sinkt dabei auf die Knie und bleibt so (106,2 bis 110,2); Mitspieler hinten: Hände auf den Kopf
- F3 Hände auf den Kopf, rutschen übers Gesicht, treffen sich vor dem Mund, dann Zurücklaufen (198,1 bis 200,3)
- F4 hängt am Pfosten oder im Netz (23, 183, 223 bis 233)
- F5 Faust auf den Rasen im Halbknien (Guendouzi, DqUY5Myg-58)
- noch zu suchen: Tritt in die Luft oder gegen die Flasche, abwinken, Trikot hochziehen, auf den Oberschenkel hauen, wütend in die Hände klatschen

**Auslöser im Spiel (Plan):** vergebene Großchance F1 bis F4 (je größer die Chance und je später im Spiel, desto stärker), Mitspieler in der Nähe reagieren mit; Gegentor durch Abwehrfehler T1 bis T3; eigener Torwartfehler T4, T6; Fehlpass kurz abwinken; Schiri-Entscheidung Arme breit. Charakter steuert mit: Hitzkopf, Eisblock, Schauspieler. Selten einsetzen und nie zweimal hintereinander gleich. Frust kann Gelb geben (Ball wegschlagen) und kostet kurz Konzentration.

- PC-Pause: 171.py beendet Wächter und Unreal, damit die Grafikkarte frei ist (18:08). Weiter geht es mit "WAECHTER STARTEN.cmd".

### 28.12.2026, 18:45 Uhr: Nuancen, Ball und Umgebung, Unreal teilen
- Knierutscher (K50): Arme geben beim Aufprall einmal leicht nach, kommen zurück und stehen dann mit Körperspannung. Kein Nachwippen.
- Schlag auf den Rasen (U50, `wut.WUCHT`): auf allen Vieren, Schulter und Oberkörper drehen weit auf, die Hand geht hinter den Kopf, dann geht der ganze Oberkörper mit runter. Hand rund 13 m/s.
- Paraden (P48, `gelenk.mitrutschen`): aufliegende Hände rutschen mit dem Körper und werden gemeinsam mit ihm langsamer. Sie kleben nicht mehr am Boden.
- Vorbereitet: Paket r67, Aufträge 172 bis 174 (Import) und 175, 176 (Render mc, mb, md). Erst schicken, wenn Jascha die Grafikkarte freigibt.

**Feinschliff ganz zum Schluss (Idee Jascha, 18:29): Ball und Umgebung**
- Der Ball prallt realistisch von allem im Stadion ab: Bande, Pfosten, Netzstangen, Trainerbank, Kameras, Eckfahne, Fotografen, Zäune, Tribüne. Jedes Material hat eigene Rückprallhärte und Reibung (LED-Bande hart, Werbeplane schluckt, Netz fängt).
- Fliegt er in die Ränge, fängt ihn ein Zuschauer und wirft ihn zurück. Varianten: abgefälscht, fallen gelassen, Kopfball, kurz hochgehalten, selten behalten. Die Nachbarn ducken sich oder strecken die Arme hoch.
- Balljungen geben einen neuen Ball, damit die Nettospielzeit gleich bleibt.

**Unreal teilen mit "Bügel zu!"** (Regeln in `UNREAL_ABSPRACHE.txt` auf dem PC)
- Wächter 2 startet Unreal nur bei offenen Aufträgen und schließt es danach. Belegt-Datei `UNREAL_BELEGT.txt`, Wunsch `UNREAL_WUNSCH_BUEGEL.txt`, Pause `UNREAL_PAUSE.txt`, alle in Downloads. "ZOCKEN AN-AUS.cmd" schaltet die Pause um; ein abgebrochener Auftrag wird später wiederholt.
- Der Ablauf ist nur in der Cloud nachgespielt, auf dem PC noch nicht.
- **Wärme, Strom, Aufräumen (19:05):** Die Temperaturwache hörte am 28.12. um 14:41 nach 14 Stunden auf, die Renders danach liefen ohne sie. Jetzt misst der Wächter selbst alle 15 s (ab 83 Grad über 60 s: Unreal zu, auf 55 Grad abkühlen, Auftrag wiederholen). Eine Stunde nach der letzten Arbeit darf der PC wieder schlafen. `AUFRAEUMEN.txt` löscht nur eigene Dateien (film_*, rNN). `temperatur.py` nicht mehr starten.
- **Dauerregel Videovorbilder (Jascha 21:44, bekräftigt 16:45):** Bei allem, was nicht hundertprozentig sicher ist (Animation, Körpersprache, Übergänge, Ball, Umgebung, jedes Detail), zuerst YouTube-Material ansehen, und zwar lieber viel zu viel als zu wenig: mehrere Vorbilder je Bewegung, nicht nur eins. Erst dann bauen, danach Bild für Bild neben das Vorbild legen. Findet sich nichts Brauchbares, Jascha fragen. Ziel: flüssig, realistisch, passende Körpersprache.
- Wächter 2 läuft auf dem PC seit 21:28 (8,7 GB aufgeräumt, Importe 172 bis 174 fehlerfrei). Reihenfolge: `VORRANG.txt` = Kabinenpredigt zuerst. `DROSSEL.txt` (Prozent) bremst das Rendern, 100 = volle Leistung.

### 28.12.2026, 22:30 Uhr: Landung der Paraden, dreifacher Schlag, Merkliste
- **Merkliste zum Abhaken** ist ein eigener Tab im Dokument (Tab `319c01ed-b7c6`, Inhalt `42c0e07b-e61c`). Alles, was Jascha auffällt, und jedes Video dort eintragen; Haken erst nach seiner Abnahme.
- Knierutscher K50: 10 von 10, fertig.
- **Schlag auf den Rasen (Jascha 22:13):** sofort nach dem Hechtsprung aufrichten, dreimal schnell, sauer aufstehen. Vorbild Pavlović T-DSviLTqZY 9,1 bis 11,4: Abstand der Schläge 0,4 bis 0,5 s, 0,7 s nach dem letzten steht er. Gebaut in gegentor.py Szene 2 (Schläge 103, 115, 128), danach `defeated` ab Bild 34 (Arme runterreißen, stampfen, Kopf in den Nacken).
- **Landung (Jascha 22:23 und 22:24):** nie zusammengerollt wie ein Embryo. Gestreckt, Körperspannung, kontrolliert. Füße und Beine zuerst oder alles gleichzeitig, selten der Oberkörper. Danach sofort abdrücken und in die Grundstellung.
  - 7UZYCYP7-6U (0,25-fach, 7,3 bis 11,0): im Fallen kommen die Beine zuerst runter, Körper schräg mit Kopf oben, Arme bleiben lang; dann Hüfte, dann Unterarm und Schulter, gestrecktes Rutschen.
  - i89-9IlHS6Q (11,3 bis 15,2): Unterarm bremst, dann Beine, dann Hüfte; oberes Bein bleibt gestreckt in der Luft und legt sich zuletzt ab.
  - 8CJLw9lHWYs: normales Aufstehen 8,3 bis 11,3 und 11,7 bis 12,8 (gestreckt auf der Seite, oberes Bein schwingt vor, unteres Knie unter den Körper, Hand drückt, rund 1 s); Drehtechnik 0 bis 2,6.
  - EMTfiZ1lLew 23,4 bis 28: oberes Bein holt Schwung, dann Knie unter den Körper.
- TtADOB63naQ ist KI-erzeugt: nicht als Vorbild nehmen. Immer auf das KI-Zeichen achten.
- **`landung.py` (neu, 22:55):** `paraden(s,TT,TK,neigung,auf,halt,aus)` ersetzt die Zeit vom Ballkontakt bis zum Aufstehen durch eine gestreckte Landung. neigung 17 = hoher Flug (Kopf im Fallen oben, Beine zuerst), 3 = flach (alles zugleich). Unterer Arm lang über den Kopf auf dem ganzen Unterarm (Jascha 22:33), beide Arme in der Luft lang (22:42), oberes Bein schwingt zum Aufstehen vor, Knie unter den Körper. Achtung: `gelenk.gelenke` knickt den liegenden Arm an, deshalb dort mit `zwischen` übersprungen.
- Neu auf der Merkliste (22:43 bis 22:46): Abrollen, Fangen in allen Lagen, Paraden mit zwei Kontakten, Zeitspiel des Torwarts am Fuß, Rudelbildung, Diskussion mit dem Schiedsrichter.
- Aufträge 178, 179 (Import U52, P50) und 180 (Render nb, nd) liegen auf dem PC. Sie starten, sobald „Bügel zu!“ Unreal freigibt.
- **Frustgesten, Vorbilder aus ceHZ3BtL3So (Premier League, offizieller Kanal), 23:00:** F1 Stirn auf den Rasen: Torres 61,0 bis 63,9 (Knie weit unter dem Körper, Unterarme flach neben dem Kopf, 1,2 s liegen, dann über beide Hände hoch auf ein Knie, steht nach 1,6 s, Hände sofort in die Hüften), zweite Variante 276,4 bis 278 (auf der Schulter, eingedreht, drückt sich hoch, sitzt auf den Fersen). F2 Hände vors Gesicht: 546,0 bis 548,1 (im Stehen vorgebeugt, richtet sich dabei auf, Hände rutschen vom Gesicht zum Mund). F3 Hände auf den Kopf: 521,7 bis 524,3 (Ellbogen weit außen, Finger verschränkt, dreht sich langsam weg). Weitere: Ball und Netz 299 bis 303, liegt auf dem Rücken 184, sitzt am Pfosten 442 bis 458, Hände am Hinterkopf 141.
- **Dauerauftrag (Jascha 23:03, bekräftigt):** ALLE Spielzusammenfassungen der Saison 2026/27 der genannten Kanäle nach und nach ansehen, immer wenn es passt, bis alle durch sind. Alles nachbauen, was geht, und Logiken mitnehmen. Zähler je Wettbewerb in der Merkliste (Tab `42c0e07b-e61c`), Stand 12 Spiele. „Bügel zu!" lässt zwischendurch Lücken für unsere Renders.
- `frust.py` (F52, 23:10): 29 Stirn auf den Rasen, 39 Hände vors Gesicht, 45 Hände auf den Kopf, 47 winkt ab. Aufträge 181, 182 (Level Frust, Filme of/ofz).
- **Fangen, Vorbilder (23:15):** GEI49K7dU60 flach fangen (8 bis 11,4 und 14,4 bis 15,4: Schritt zum Ball, untere Hand führt, beide Hände hinter und auf dem Ball, oberes Bein bleibt oben; 17 bis 19,4 aufstehen mit Ball). xbcSF0AZNq4 hoher Ball (0,9 bis 1,2 Absprung auf einem Bein, anderes Knie vorn hoch als Schutz, Arme ganz lang, am höchsten Punkt fangen, sauber auf beiden Füßen landen, Ball an die Brust; falsch: wegkippen auf ein Bein). oGAzNjpAHF8 16 bis 25: Ball am Boden, eine Hand dahinter, eine obendrauf, Gesicht dahinter. iKywhi9Owko ist KI, nicht verwenden.
- **Vorschau ohne Unreal (Idee Jascha 23:19):** `vorschau.py aus.mp4 '[Szenen]'` rechnet einfache Videos in der Cloud (eingefärbte Figur, Ball, Schatten, Zeitlupe), rund 30 s je Video. Beispiele /tmp/A.json, /tmp/C.json. Neuer Ablauf: erst Vorschau zeigen, Jascha bewertet die Bewegung, erst danach in Unreal rendern.
- `fangen.py` (23:20): Hechtsprung gefangen, flach gefangen, zwei Kontakte. `landung.gestreckt(ball=…, ab_ball=…, schub=…)`: eine Hand hinter dem Ball, eine obendrauf, beim Aufstehen an die Brust. Noch nicht exportiert.
- Neu auf der Merkliste (23:18): Korbgriff, Schuss auf den Mann und Flanke mit anschließendem Fallen nach vorn, vor allem bei Zeitspiel.
### 28.12.2026, 23:35 Uhr: Zusammenfassungen systematisch
- **Ablauf je Spiel:** Kanal @sportschaufussball/videos zweimal neun Bildschirme scrollen, Titel mit "Highlights" (rund 290 Bundesliga, 2. Liga, Pokal). Reihenfolge: neueste zuerst. Je Spiel ein Bogen mit 120 Bildern (`__P(12,(d-20)/120,8,15,120)`), dann spannende Stellen vergrößern.
- **Gesehen (15 Spiele gesamt):** 14. Spieltag komplett bis auf eNO8Ise7c2w (Augsburg - Paderborn) und uZiATLGOlKg (Union - Hoffenheim). Neu: dazn-OfK-yI Mainz - Köln, s7BE9mtYMDg Elversberg - HSV, M05Szh6Z_nk Schalke - Gladbach. 2. Liga bisher nur A2gOP-y24DM. Nächste: die zwei offenen, dann 13. Spieltag.
- **Mainz - Köln 71,7 bis 75,8:** flacher Schuss auf den Mann: Torwart geht tief, fängt, liegt 0,35 s später auf dem Bauch, Ball unter Brust und Gesicht, auf den Ellbogen, Brust hoch, Unterschenkel klappen hoch und pendeln, bleibt über 2 s liegen. Umgesetzt in `landung.vornueber` und `vorn.py` (Schuss auf den Mann, Korbgriff, Flanke), Vorschau 23:40 geschickt.
- **Schalke - Gladbach 143,9 bis 147,8:** eins gegen eins, Torwart kommt flach mit Händen und Füßen voraus seitlich in den Ball, Ball springt am Stürmer hoch, der fällt über ihn. 226,5 bis 235: Stürmer umkurvt den Torwart, Verteidiger grätscht auf der Linie.
- **Elversberg - HSV 366 bis 370,4:** Torwart springt aus dem Stand einhändig unter die Latte, landet auf beiden Füßen in der Hocke. 277 bis 287: Gewühl nach Ecke, Torwart liegt zwischen fünf Beinen und wirft sich noch einmal auf den Ball.
- **29.12. 00:00 Nach vorn fallen, zweites Tempo (Jascha 23:39):** Vorbild Front Smother MkhGhnueXFg in echter Geschwindigkeit (9,8 bis 12,8 s): 0,25 s nach dem Fangen Knie auf, 0,5 s Unterarme, 0,9 s Bauch, 0,7 s später wieder knien, nach 3 s stehen. `landung.vornueber(knie=…)`: erst in die Hocke, Knie setzen auf, dann kippt er über die Knie nach vorn; Korbgriff ohne `knie` geht mit Schwung direkt durch. Unterschenkel 0,2 s hoch, 0,3 s wieder herunter. Vorschau geschickt, Abnahme offen. **Regel fürs Spiel:** Liegezeit nach Minute und Ergebnis (Rückstand: sofort hoch, Führung kurz vor Schluss: mehrere Sekunden). frYth0LszHE und gHN3aF3V-lU tragen das KI-Zeichen, kein Vorbild.
- **Augsburg - Paderborn eNO8Ise7c2w (Spiel 16, ausgewertet):** 401 bis 416: Aufregung an der Seitenlinie, Augsburger laufen zur Paderborner Bank, Assistent und vierter Offizieller stellen sich mit ausgebreiteten Armen dazwischen, Schiedsrichter kommt dazu und schickt mit gestrecktem Arm weg (Vorbild für Rudelbildung und Schiri-Diskussion). 416 bis 433: Abschied einer Vereinslegende: Einwechselspieler wartet, Trainer legt ihm den Arm um die Schulter, Fahnen im Block, Abklatschen mit Mit- und Gegenspielern. 114 bis 122: Verletzter wird von zwei Betreuern mit Arztkoffer vom Platz begleitet. 269 bis 272: beide sitzen nach dem Zweikampf am Boden und stehen nacheinander über die Hände auf. 277 bis 280: Stürmer liegt nach vergebener Chance lang auf dem Rücken, Torwart geht einfach weiter. 252 bis 255: Torwart liegt nach dem Gegentor im Netz, Torschütze holt den Ball heraus und rennt mit ihm zurück. Schnitt: Totale, Gesicht, Zeitlupe, Hintertorkamera, Bank, Block.
- **29.12. 00:45 Nach vorn fallen, drittes Tempo (Jascha 00:13 und 00:25):** ersetzt die Fassung von Mitternacht. Er stößt sich nach vorn ab und kommt sanft auf, kein Aufklatschen mit der Brust. Korbgriff heißt so, weil er den Ball umschließt wie ein Baby; beim Landen ist der Ball Puffer und Stütze. Vorbild 94NZJq8YEkY (Front Smother von der Seite, echte Geschwindigkeit 44,9 bis 45,7 und 81,5 bis 82,2; Ball an der Brust 41,6 bis 43,4 und von vorn 54,3 bis 55,6). Umgesetzt in `landung.gleiten(s,TT,ab,nS,ball,weg,tritt)`: Ausfallschritt, Beine schieben, Ball und Unterarme zuerst, Brust legt sich auf den Ball (`rumpf` streckt den Rücken, bis der Ball auf dem Rasen liegt), Hüfte zuletzt, Unterschenkel schwingen nach. Alle drei Szenen in `vorn.py` nutzen es (`schritt=`). `vorschau.py` zeichnet den Ball jetzt in der richtigen Tiefe. Abnahme offen, danach Export r71. Offen: Ellbogen liegen beim Schuss auf den Mann und bei der Flanke noch 5 bis 8 cm zu hoch.
- **29.12. 01:00 Flanke mit Abdruck (Jascha 00:44: Schuss auf den Mann und Korbgriff schon echt gut, Korbgriff am besten; Flanke zu wenig nach vorn):** `vorn.py` Szene 2 springt jetzt nach vorn (`flug=(Bild, m je Bild)`), nimmt den Schwung unten mit (`v0`), geht in 7 Bildern in den Ausfallschritt und schiebt sich rund 1,9 m statt 1,4 m weiter, bleibt 2 s liegen. Ellbogen liegen in allen drei Szenen auf (geglättet, kein Zucken), Ball näher am Kinn. `vorschau.py`: `fest` = stehende Kamera mit Rasengitter. Abnahme der Flanke offen, Export r71 danach.
- **Pause 00:46:** Jascha hat UNREAL_PAUSE.txt per Knopf gesetzt, Auftrag 180 wird wiederholt, 181 bis 184 offen. 178 und 179 sind fertig. Weiter, sobald er den Knopf erneut drückt.
- **29.12. 01:10 Rudelbildung und Schiri-Diskussion, erste Vorschau (für 8 Uhr, noch nicht geschickt):** `rudel.py` (Szenen aus vorhandenen Aufnahmen: Diskussion mit Kopfschütteln, Abwinken, Gelb; Schubser mit zurücktaumelndem Gegner, Mitspieler geht von der Seite dazwischen und hält beide mit je einer Hand an der Brust, zwei schimpfen) und `gruppe.py` (Vorschau mit mehreren Figuren und Trikotfarben). Abstände geprüft, niemand läuft durch jemanden. Datei Vorschau_Rudelbildung.mp4. Offen: Füße rutschen beim Rückwärtstaumeln bis 4 cm je Bild, weitere echte Vorbilder ansehen, wenn der PC frei ist.
- **PC-Pause:** Solange UNREAL_PAUSE.txt liegt, auch keine YouTube-Auswertung im Browser auf seinem PC. Union - Hoffenheim uZiATLGOlKg erst überflogen; spannende Stellen: 26-30, 63-70, 101-108, 126-140, 213-222, 232-248, 290-307. Zähler bleibt bei 8.
- **29.12. 02:00 Flanke flacher (Jascha 01:49: neues Video am besten, Abdruck noch zu weit nach unten, darf weiter rutschen, Rest schon ziemlich gut, einmal glitscht der Arm):** `landung.gleiten(flach=True)`: Hüfte bleibt beim Abdruck auf rund 50 cm, Weg nach der Landung 2,7 m, langes Ausrutschen. Ellbogen klappten beim Aufstützen und Aufstehen um, Schwenk jetzt geglättet. Export V52, Paket r71, Aufträge 185 (Import, Kameras Vorn_00 bis 02, VornZ) und 186 (Filme qf00 bis 02, qfz00 bis 02).
- **Unreal höchstens rund 90 Minuten am Stück (Jascha 01:51):** Auftrag 184b legt UNREAL_WUNSCH_BUEGEL.txt an, damit Bügel zu! nach 180 bis 184 dran ist; 185 räumt sie wieder weg. Die neue `waechter.py` kann die 90 Minuten selbst, gilt aber erst nach einem Neustart des Wächterfensters (um 8 Jascha bitten). Bis dahin nach höchstens 90 Minuten Aufträgen immer eine Übergabe wie 184b einplanen.
- **29.12. 01:56 Nach vorn fallen abgenommen (Vorschau):** Jascha: "genau so, finde ich super, Ansatz absolut perfekt". Auftrag von ihm: Sobald qf00 bis 02 und qfz00 bis 02 gerendert sind, selbst Bild für Bild neben die YouTube-Vorbilder legen (94NZJq8YEkY 44,9-45,7, 54,3-55,6, 81,5-82,2; MkhGhnueXFg 9,8-12,8) und prüfen, ob es realistisch aussieht; Abweichungen verbessern.
- **Union - Hoffenheim uZiATLGOlKg (Spiel 17, ausgewertet):** 63,8 bis 68,6: Torwart pariert flach, liegt, steht in 1,2 s auf und springt sofort wieder in den Nachschuss (Doppelparade, Abwehrmann grätscht daneben ins Leere). 131,5 bis 134,5: Verteidiger kniet nach dem Gegentor auf der Linie, stemmt sich auf die Knie, steht mit hängendem Kopf auf, Torwart gestikuliert daneben. 137 bis 141,5: Kopfball fliegt über den Torwart unter die Latte, er springt mit einem Arm hinterher und hängt kurz am Netz. 142,5 bis 145: Trainer schlägt die Hände über dem Kopf zusammen und dreht sich weg. 234 bis 237,5: Torwart hockt auf allen vieren, steht auf, klatscht mit dem Verteidiger ab. 73,8 bis 78: Trainer kaut am Finger, vier Sekunden ganz nah. 297,7 bis 307: Gewühl vor dem Tor mit Schubserei nach dem Pfiff, Schiedsrichter steht mittendrin, Spieler trennen sich von allein.
- **29.12. 01:58 Wunsch Jascha:** Trainereinblendungen und ähnliche Zwischenschnitte (Bank, Fans, Gesichter) irgendwann einbauen, passend zu Spielstand und Szene. Vorbilder: Union - Hoffenheim 73,8 bis 78 (Finger kauen), 142,5 bis 145 (Hände über dem Kopf, wegdrehen); Augsburg - Paderborn 401 bis 428 (Bank, vierter Offizieller, Fahnen). Steht in der Merkliste unter Spiel und Übertragung.
- **29.12. 01:59 Wunsch Jascha:** Vierter Offizieller bekommt die Anzeigetafel. Sie zeigt echte Zahlen aus dem Spiel: Rückennummern bei Wechseln (raus rot, rein grün) und Minuten der Nachspielzeit. Dazu im passenden Moment die Einblendung wie im Fernsehen. Steht in der Merkliste. Beim Auswerten der Spiele auf solche Szenen achten (Haltung, Höhe, wie lange, Kamera, Schnitt).
- **29.12. 03:30 Nachtstand Unreal:** 180 bis 186 fertig, höchstens 75 Grad, Bügel zu! war zwischendurch 02:07 bis 02:21 dran, wir danach 45 Minuten am Stück. Zum Zeigen um 8 in outputs: Nach_vorn_fallen_in_Unreal, Paradenschau_14, Fangen_in_Unreal, Frust_auf_dem_Rasen_3, Frustgesten_in_Unreal, Vorschau_Rudelbildung.
- **Abgleich Fallen nach vorn mit 94NZJq8YEkY und MkhGhnueXFg (Auftrag Jascha):** Stimmt: Ausfallschritt, flaches Abdrücken, Ball und Unterarme zuerst, Brust auf dem Ball, Zeit bis zu den Unterarmen 0,4 bis 0,6 s (Vorbild 0,3 bis 0,5 s). Weicht ab: Er lag beim langen Liegen starr, Ellbogen beim Schuss auf den Mann und bei der Flanke zu weit vorn, Oberkörper im Vorbild etwas höher, Unterschenkel schwingen im Training kaum hoch (so von Jascha gewünscht). Geändert: Blick links und rechts, Atmen, ein Fuß wippt, Ellbogen weiter hinten.
- **Fangen:** Aufstehen nach hohem Fang und nach zwei Kontakten war zu hastig (0,25 s vom Liegen auf die Knie), jetzt 1,8 mal langsamer (`dehnen`). Kamera bei Frust 3 zu nah, Kopf am Ende angeschnitten, Anfang ohne Torwart: Kamera in der gegentor-Szene beim nächsten Mal weiter weg.
- **Neu eingereiht:** Paket r72 (V53, G53), Auftrag 187 (Import, Level Fangen und Fangen2), 188 (Filme rf00-02, rfz00-02, sf00, sf02, sfz00, sfz02).
- **Werkzeug:** `/tmp/film.sh NAME…` macht aus den Zips mp4 (1280, 60 B/s) in /tmp/filme.
- **29.12. 04:30 Vier Spiele ausgewertet (13. Spieltag, Zähler 13):** VzJUoRzBcyI Bremen - Leverkusen, gIu0fkyOOjU HSV - Schalke, DOFmTAze7wo Köln - Leipzig, XpxcEbwRPpI Mainz - Freiburg.
  - Mainz 90,7 bis 97,9: Streit am Pfosten, Schiedsrichter schiebt sich zwischen zwei Spieler, geht weg, Mitspieler nimmt den Wütenden in den Arm, Torwart reißt die Arme hoch. 198,6 bis 218,7: Spieler liegt, Traube um den Schiedsrichter, er hält sie mit gestrecktem Arm auf Abstand, notiert, zeigt dann Gelb (1,2 s oben, Arm ganz gestreckt, Blick zum Spieler). 301,5 bis 306,5: Schiedsrichter holt die Karte im Gehen aus der Brusttasche, zeigt erst mit dem Finger auf den Täter, dann Gelb.
  - Bremen 303 bis 310: Gefoulter liegt lang, dreht sich auf den Bauch und bleibt liegen; Schiedsrichter zeigt Gelb, fünf Mann kommen dazu, stehen aber nur mit den Händen in den Hüften. 312,5 bis 315,6: roter Kreis markiert einen Spieler in der Wiederholung (Grafikidee). 331,4: Schiedsrichterassistent steht beim Eckball hinter dem Schützen. 26,6 bis 31,4: Trainer blickt starr aus der Bank, Spieler laufen unscharf davor durchs Bild.
  - Köln 75,7 bis 84: Trainerjubel: dreht sich um, Faust, Umarmung mit dem Stab, vier Mann im Knäuel. 84,3 bis 86: Gegenspieler steht draußen und winkt entgeistert ab.
- **Rest 13. Spieltag:** kzwVIBEnPxs, cI_Ebv8nPsY, fC-W-7H9g5Q, 1PljPr6H9Xc, -lFef0UDLEk; danach 12. Spieltag S8NYBjyBAkI, meMUu73oaeg, higJfhZQaFs, sV4s2yrNqCs, eyeYpihfEzQ, okHt-vbFsSk, 3RVILZBe5gI, el2u8JjsdMs, w6a22g8t-_M. 2. Liga 16. Spieltag: Gmr6FmjodaE, 6XXml_FhTis, XBRoZbWYpxA, GjvFrjmCuuQ, hBFVZXKOBqA, z6-1NeZLUKY, 18-0Ce6Kk9M, n8vYd2RGSPo.
- **29.12. 04:50 Anzeigetafel, erste Vorschau:** `tafel.py aus.mp4 "10>7" "+5"`: vierter Offizieller hält die Tafel vor dem Bauch, hebt sie in 20 Bildern über den Kopf, dreht sie leicht hin und her, senkt sie wieder. Leuchtpunkte, raus rot, rein grün, Nachspielzeit gelb. Hände greifen seitlich, Finger müssen für Unreal noch um den Rand schließen. Datei Vorschau_Vierter_Offizieller.mp4, um 8 zeigen. Echte Vorbilder für die Haltung noch suchen.
- Neue Fassungen fertig und ersetzt: Nach_vorn_fallen_in_Unreal.mp4 (rf00-02), Fangen_in_Unreal.mp4 (sf00, sf02, pf01).
- **29.12. 05:30 Drei Spiele überblickt (13. Spieltag, Zähler 16):** kzwVIBEnPxs Paderborn - Elversberg (Trainer 165 bis 176, 210 bis 218, 311 bis 326; Verletzter 281 bis 289; Nebel 68 bis 90), cI_Ebv8nPsY Dortmund - Augsburg (Torwart klatscht 516 bis 522; Trainer 118, 169), fC-W-7H9g5Q Hoffenheim - Bayern (Diskussion mit Schiedsrichter 214 bis 221, Abseitsgrafik VAR um 229, Trainer 33, 185).
- **Neue Vorschauen (Wolke, ohne Unreal):** Vorschau_Trainer.mp4 aus `trainer.py` (zwei Szenen, je drei Trainer), Vorschau_Abwuerfe.mp4 (flach rollen nach VhWTu3BYMN0, weit über Kopf; beides echte Aufnahmen aus `alltag.py`). `gruppe.py` kennt jetzt Farbe `c` = Trainer (dunkle Jacke, lange Hose).
- **Abrollen (ende='rolle') noch nicht gut:** Körper zwischen Bild 66 und 94 stark gekrümmt (ueber1, hecht2 embryoartig), Oberkörper zuerst. flug1 am besten. Erst Vorbilder suchen, dann gestreckte Landung davor setzen.
- **29.12. Drehung nach der Parade, erste Vorschau:** `drehung.py` (Funktion `drehen(TT,a0,T,weg)`, sieben Schlüsselhaltungen, dazwischen RotationSpline, Füße und Stützhand mit festem Punkt). Vorbild qEX3E8Xq-_s (Ground Glory, zeigt drei Arten: „The Roll" 48 bis 76, „The Kick Push" 137 bis 185, „The Spin" 231 bis 266; Wiederholungen ab 306). Drehung: oberes Bein hoch, über den Rücken, Füße feldseitig herum, hintere Hand stützt, 1,2 s bis zur Grundstellung. Vorschau_Drehung_nach_Parade.mp4. „The Roll" ist kein Abrollen über den Rücken, sondern Umrollen auf den Bauch, Liegestütz, oberer Fuß vor: als Nächstes bauen, ebenso Kick Push. Offen: hinteres Knie schwingt bei Bild 88 bis 92 noch flott.
- **29.12. 05:40 Zwei Spiele ausgewertet (13. Spieltag fertig, Zähler 18):** 1PljPr6H9Xc Gladbach - Frankfurt, -lFef0UDLEk Stuttgart - Union.
  - Gladbach 267,2 bis 270,8: **echtes Vorbild Anzeigetafel**: fast quadratisch, oben Werbestreifen, unten links rot, rechts grün; steht ganz über dem Kopf, Hände an den unteren Seitenkanten, Arme fast lang; nach rund 1,3 s geht die Anzeige aus, Tafel bleibt noch oben; Einwechselspieler wartet direkt daneben, zupft, klatscht sich warm. 271 bis 275: Einwechselspieler wird abgeklatscht und umarmt (zwei Mitspieler nacheinander). 260: Spieler klatscht mit Händen vor dem Gesicht. 127,6 bis 129,6: flacher Hechtsprung von hinter dem Tor, Beine schwingen nach der Landung hoch.
  - Stuttgart 168,9 bis 172: Trainer starr, Hände in der Jackentasche. 173 bis 175: Gelb, Arm ganz lang. 204 bis 217: Gefoulter liegt gekrümmt, Pulk um Schiedsrichter, danach Zuspruch zu zweit. 218 bis 223: Trainer bespricht sich mit zwei Assistenten, Hand vor dem Mund. 284 bis 292: Torwart wird vom Betreuer behandelt, trinkt, Trainerteam redet auf ihn ein.
- **tafel.py nach dem Vorbild umgebaut** (Form, Höhe, Anzeige geht aus, klatschender Einwechselspieler daneben). **`doppel.py`**: Doppelparade = Parade, Drehung, Hechtsprung zur anderen Seite (N=210), Vorschau_Doppelparade.mp4.
- **29.12. 06:15 Vier Spiele vom 12. Spieltag (Zähler 22):** S8NYBjyBAkI Leipzig - Mainz (nur Übersicht), meMUu73oaeg Union - HSV, higJfhZQaFs Frankfurt - Bremen, sV4s2yrNqCs Bayern - Paderborn (nur Übersicht).
  - Union 59,6 bis 71: Schiedsrichter bei der VAR-Durchsage: malt das Rechteck, faltet die Hände, spricht ins Mikrofon (Hand am Kabel vor der Brust), zeigt dann die Richtung. 165 bis 205: Rauch zieht übers Feld, Spiel läuft weiter. 262 bis 267: Torwart geht zurück, schaut nach unten, richtet Handschuhe. 267,6 bis 276: Ausgewechselter umarmt gegnerische Trainerbank, lacht, zeigt beim Weggehen zurück. 226: Spieler breiten beim Schiedsrichter die Arme aus.
  - Frankfurt 143,2 bis 145,3: **zweites Vorbild Tafel**: wird schräg hochgehoben, dann zum Feld gedreht, 1 s gezeigt, im Gehen heruntergenommen, Einwechselspieler läuft schon los und klatscht ab. 369,5 bis 376: Schlusspfiff, Trainerteam im Knäuel, klopft sich auf den Rücken. 293 bis 297: Hände am Kopf nach vergebener Chance. 381 bis 389: Mannschaft klatscht vor der Kurve.
  - Leipzig 187 und 339: Hände am Kopf; 415 bis 419: Spieler liegt nach Foul auf dem Bauch, Mitspieler kommt. Bayern 386 bis 397: Trainerbank; 344: Mauer.
- **29.12. 06:15 Kick Push gebaut:** `drehen(...,art='kick')` in drehung.py, Szenen 2 und 3 in /tmp/k_dreh.pkl, Vorschau_Kick_Push.mp4. Beinrichtungen können jetzt in der Welt angegeben werden (Oberschenkel, Unterschenkel). Läuft ruhiger als die Drehung (stärkster Ruck 11 statt 17 cm je Bild).
- **29.12. 06:25 Auswechslung, erste Vorschau:** `wechsel.py` (zwei Mann: einschlagen im Gehen, umarmen, zwei Klapse, lösen), Vorschau_Auswechslung.mp4. Offen: Trikot und Trainingsjacke unterscheiden, danach weglaufen statt stehen bleiben.
- **29.12. 06:50 12. Spieltag fertig (Zähler 27):** eyeYpihfEzQ Elversberg - Stuttgart und el2u8JjsdMs Augsburg - Köln (nur Übersicht), okHt-vbFsSk Leverkusen - Gladbach, 3RVILZBe5gI Schalke - Dortmund, w6a22g8t-_M Freiburg - Hoffenheim.
  - **Nachspielzeit-Tafel:** Freiburg 391,5 bis 394,9 und Schalke 609 bis 610,7: Kamera steht tief hinter dem vierten Offiziellen, Flutlicht im Gegenlicht, Tafel ist beidseitig, zeigt **nur die Zahl in Rot, ohne Plus und Minutenstrich**, er dreht sie seitlich weg, damit alle sie sehen. Erst Rücken 0,7 s, dann hoch.
  - Leverkusen 325 bis 334: Dreifachwechsel: erst von hinten gegen das Flutlicht (Rückennummern der Wartenden), dann von vorn; Tafel geht je Wechsel herunter, wird neu eingestellt und wieder hochgehoben. 448 bis 452: Spieler springt gegen die Bande, kniet, Fotografen dahinter. 465 bis 468: Spielführer reden auf den Schiedsrichter ein.
  - Schalke 274 bis 357: dichter Rauch, Sicht am Ende des Feldes fast weg, Pyro rot im Block (318 bis 336), Spiel läuft weiter. 338 bis 340: Spieler breitet am Pfosten die Arme aus. 400 bis 411: Trainer. Freiburg 375 bis 383: Kreis-Lupe in der Wiederholung (Grafikidee). Augsburg 205 bis 209: Fans mit Nikolausmützen.
- **tafel.py:** Nachspielzeit nach diesen Vorbildern umgebaut (nur Zahl, rot, Nacht, von hinten, dreht sich weg). **rudel.py:** `taumeln()` mit vier echten Rückschritten statt Rutschen, Standfuß höchstens 1 cm je Bild. Beide Vorschauen neu.
- Nächste Spiele: 11. Spieltag suchen, 2. Liga 16. Spieltag (Liste 04:30), danach DAZN, Sky, RTL im Wechsel.
- **29.12. 07:45 Morgenbesprechung:** Morgenschau_1_Unreal.mp4 (1 Nach vorn fallen, 2 Fangen, 3 Paraden, 4 Frustgesten, 5 Frust auf dem Rasen) und Morgenschau_2_Vorschauen.mp4 (6 Drehung, 7 Kick Push, 8 Doppelparade, 9 Abwürfe, 10 Vierter Offizieller, 11 Auswechslung, 12 Trainer, 13 Rudelbildung) geschickt. Seine Noten abwarten, dann Paket r73 (V54/G54), Aufträge 189/190. Wächterfenster muss er einmal neu starten, damit die 90-Minuten-Regel automatisch läuft.
- **29.12. 08:12 Jaschas Noten zur Morgenschau:** Vorschauen 6 bis 13 „ziemlich gut", dürfen nach Unreal. **ERST AUF SEIN GO WARTEN** (er startet das Wächterfenster neu). Paraden in Unreal wirken nicht menschlich, das Aufkommen ist komisch. Nach vorn fallen: Unterarme müssen den Ball umschließen, auch beim Aufstehen; Hände rutschten über den Ball.
- **Ursache Aufkommen (Bild für Bild verglichen):** Lloris O1uWw8A1Msk 72,8 bis 74,4 (echt) und 38,2 bis 41,8 (Zeitlupe), Kobel 2hIxMK3ptiA 100,2 bis 103,3 und 111,6 bis 114,4, 7UZYCYP7-6U 5,9 bis 10,6 (Viertelgeschwindigkeit). Echt: Knie im Fallen gebeugt, Hand und Hüfte zuerst, Unterschenkel schnellen durch den Schwung hoch (0,1 s), strecken sich im Rutschen, oberes Bein schwingt lang hoch und beim Herunterschwingen zieht es den Oberkörper hoch; nie eine gehaltene Haltung; Aufkommen bis Grundstellung rund 1,3 s. Unsere: `landung.gestreckt` hielt Beine fast steif (Knie 9 und 13 Grad) 20 Bilder lang, seitlich nur 1,7 m/s.
- **Neu:** `drehen(...,art='land',kb=Aufprallbild)` in drehung.py, Szenen in `aufkommen.py`, seitlich 2,7 m/s, rutscht rund 46 cm, Vorschau_Aufkommen.mp4. Nach seinem Ja auch in schau.py und fangen.py statt `gestreckt` einbauen.
- **Fester Griff:** vorn.py, Hände sitzen von der Landung bis nach dem Aufstehen starr am Ball (Schwankung 0 bis 1,3 cm), Ball an der Brust. Vorschau_Korbgriff_fest.mp4.
- **29.12. 08:24 Go für Unreal** (beide Projekte, Bügel zu! war zuerst dran). Aufkommen: „sieht schon richtig gut aus". Aufstehen aus dem Korbgriff: brauchte eine **Stützhand** und normales Tempo → `hochball.py` (Vorbild MkhGhnueXFg 34,1 bis 35,9: Oberkörper hochdrücken, Knie drunter, aufrecht knien, Fuß vor, stehen), Ball im anderen Arm, danach beide Hände. Vorschau_Korbgriff_fest.mp4.
- **fangen2.py:** Fangen im Hechtsprung mit neuem Aufkommen, beim Hochkommen klemmt der obere Arm den Ball an die Brust, untere Hand stützt.
- **Paket r73:** V54 (Level Fangen, rg00-02, rgz00/01), G54 (Level Paraden2: Winkel, halbhoch, flach, Drehung, Doppelparade, Abwurf flach, Abwurf weit; pq00-06, pqz00/01/03), H54 (Level Fangen3; sg00/01, sgz00/01). Aufträge 189 (Import) und 190 (Filme).
- **Nächste Besprechung 18 Uhr**, eigene Aufgabe um 17:40.
- **29.12. 08:51 Stützhand nachgebessert:** Hand muss am Boden bleiben, bis er fast aufrecht kommt. hochball.py: Dreibeinstand (Hand, vorderer Fuß, hinteres Knie, dann Zehen), Hand von Bild 8 bis 46 nach au auf 6 bis 8 cm Gelenkhöhe, Arm streckt sich von 65 auf 98 Prozent, löst sich erst, wenn der Fuß steht und die Hüfte oben ist; ganzes Aufstehen 2,5 s. Paket r74 (V55, Level Fangen), Aufträge 191 und 192 (rh00-02, rhz00/01). 189/190 laufen ohne V54.
- **29.12. 08:58 abgenommen („Ja, genau so. So sieht super aus"):** Aufstehen mit Stützhand (hochball.py). In der Merkliste abgehakt, ebenso das neue Aufkommen.
- **wechsel.py:** Trikot und Leibchen verschieden, beide gehen nach der Umarmung aneinander vorbei (`los`). Als Nächstes für Unreal vorbereiten.
- **29.12. 09:50 Jascha:** Arme und Hände dürfen nicht komisch abknicken oder drehen; beim Hochdrücken liegt die Handfläche auf dem Boden. → `gelenk.py` (Handgelenk höchstens 58 Grad, Stützhand 86, Unterarm dreht mit, Handfläche flach), eingebaut in drehung, aufkommen, fangen2, vorn. Vorschau_Haende.mp4 geschickt, Note offen.
- **Regel 09:50:** Schnelles Aufstehen (Kick Push, Drehung) nur, wenn der Ball zum Gegner abprallt. Sonst ruhig: `ruhig=True` in `drehen(...,art='land')`, steht rund 75 Bilder nach dem Kontakt statt 46. In den Animationen umgesetzt, in der Spiellogik noch nicht.
- **Pakete:** r74 verworfen (191/192 leer). r75 = L55 (Level Szenen) und T55 (Level Tafel), Aufträge 193/194 auf dem PC. r76 = V56/G56/H56 mit neuen Händen, Aufträge 195/196.
- **29.12. 10:16 Jascha:** „Füße sollen auch nicht so viel und schnell knicken." Ursache: Unterschenkel drehte sich um seine Längsachse (bis 99 Grad je Bild), Fuß ging mit; im Drehaufstehen lag das Knie kurz unter dem Rasen, weil der Fuß unter der Hüfte aufsetzte. → `gelenk.beinruhe` (Knie = Scharnier, Fuß höchstens 28 hoch, 48 gestreckt, 16 kippen, 18 drehen, Ballen bleibt stehen), in allen Torwartszenen ganz am Ende aufrufen. `drehung.py`: Becken wandert beim Aufstehen 42 cm nach vorn über die Füße. Vorschau_Fuesse.mp4 geschickt, Note offen. Prüfen mit fk.py (Winkel je Bild; höchstens rund 10 Grad).
- Paket r76 jetzt mit V57/G57/H57.
- **Spiellogik `TWH` (sim.js, noch nicht veröffentlicht):** nach einer Parade im Sprung liegt der Torwart kurz (`twHoch`): prallt der Ball zum Gegner, je nach Reflexen und Sprungkraft rund 1,0 bis 1,3 s, sonst 2,5 s. Nachschuss in dieser Zeit etwas gefährlicher (`TWL` 0,35). Erst nach bench veröffentlichen.
- **Alle Bundesliga-Highlights 2026/27 (Sportschau) stehen in einer Playlist:** youtube.com/playlist?list=PLXizoRsfni_Y (126 Spiele bis 14. Spieltag, ganz nach unten scrollen, dann Links auslesen). 11. Spieltag: BNf4eg_3HOg Freiburg - Leipzig, h5Cxtg_wXPs Hoffenheim - Augsburg, XiWWTUzGhz4 Paderborn - Schalke, xQ4gJlm2Iwo Bremen - Gladbach, cyIPv_fW4ag Mainz - Union, kOwWe5kz6ho Stuttgart - Frankfurt, mCue_9jssz8 Dortmund - Leverkusen, LAYYToh7yWg Köln - Elversberg, Kz5fo3hPAR0 HSV - Bayern. 10. Spieltag: JbIKvKiT378, BCISJaDIl4I, _mqWEhMt5dE, 2n7a7HfNhGU, aOrWZj97pOY, iuyh2NEmSCQ, -ttJMPt76Ms, -ytDw2icE54, lXZm_hPnE_4.
- **29.12. 10:30 HSV - Bayern (Kz5fo3hPAR0), Zähler 28:**
  - **Platzverweis-Ablauf 158 bis 205 (komplett nachbauen):** Foul, Gefoulter liegt, beide Teams laufen zusammen (160), Schiri steht allein, geht mit der Karte hin (166 bis 168), Einblendung „Rote Karte" unten (170), Bestrafter diskutiert nah am Schiri, hebt die Hände, Mitspieler halten ihn, ein Gegner brüllt daneben (176 bis 182), Weg vom Platz am Torpfosten vorbei (185 bis 190), Betreuer in Wintermantel legt den Arm um ihn, er hält die Hand vor Mund und Stirn, zieht das Trikot übers Gesicht (191 bis 198), Schnitt auf den Trainer (200), Schnitt auf Gegenspieler (203).
  - **Dreifachwechsel mit Menschentraube 327 bis 338:** acht Spieler am Vierten Offiziellen, Trainer gibt letzte Anweisungen, Tafel wird mittendrin hochgehalten und wieder gesenkt, Spieler kommen einzeln heraus.
  - **Kamera im Tor (Fischauge) 288 bis 291:** Wiederholung aus der Netzecke, Torwart breitbeinig in tiefer Grundstellung, verschiebt mit kurzen Schritten.
  - Vergebene Chance 285 bis 287: Stürmer rutscht ins Netz, schlägt die Hände, hält beide Hände an den Kopf. Bank springt halb auf und setzt sich wieder (292 bis 298). Zweikampf mit Weiterspielen 321 bis 327: Gefoulter stolpert vier Schritte, fällt erst dann. Trainer in Nahaufnahme 314 bis 320.
- **29.12. 10:31 Freiburg - Leipzig (BNf4eg_3HOg), Zähler 29:**
  - **VAR-Bildschirm 235 bis 244 (Vorlage für den geteilten Bildschirm):** heller Hintergrund, Spielstand bleibt oben rechts; links groß (zwei Drittel) die Zeitlupe mit langsamem Heranzoomen, rechts oben der Schiri am Monitor von hinten, rechts unten der Videoraum mit Bildschirmen. Danach Schnitt auf wartende Spieler (245 bis 247).
  - **Anschlusstor bei Rückstand 260 bis 265:** kein Jubel, Schütze klemmt sich den Ball unter den Arm und trabt zur Mitte, Mitspieler klatscht ihn kurz ab, Gegner beschwert sich nebenbei. Einblendung mit Torschütze unten.
  - Elfmeter 266 bis 275: Führungskamera hinter dem Schützen erhöht, danach Wiederholung seitlich und auf Bodenhöhe. Kamera im Netz 217 bis 219. Schiri mit Hand am Ohr 180 bis 188. Trainer klatscht 97 bis 99, Bank reißt die Arme hoch 177. Torjubel mit Ersatzspielern in Leibchen an der Bande 206 bis 211. Jubel an der Eckfahne 347 bis 353.
- **29.12. 10:31 Vorschau_Fuesse.mp4: volle Punktzahl von Jascha** (Hände, Füße, Knie, ruhiges und schnelles Aufstehen abgenommen).
- **29.12. 10:38 Dortmund - Leverkusen (mCue_9jssz8), Zähler 30 (alle 2 s angeschaut):** Kamera im Netz viermal als letzte Wiederholung (40, 138, 338, 392), also fester Bestandteil nach Toren und Paraden. Torwart verletzt am Boden, Schiri und Betreuer stehen daneben (150 bis 154), danach Wiederholung des Zusammenpralls. Jubel mit Handkamera auf dem Rasen direkt neben den Spielern (320 bis 326). Vergebene Chance: beide Hände an den Kopf, Gegner tröstet (420). Schlusspfiff: Trainer umarmt nacheinander seinen Stab, dann Spieler in Nahaufnahme (426 bis 432). Bank bei der Einwechslung: Jacke aus, Trikot zurechtziehen, letzte Anweisung am Block (276 bis 284).
- **Aufträge 195/196 mit r76 (V57/G57/H57) um 10:36 auf den PC geschickt.**
- **1.99.57 (29.12. 10:45) veröffentlicht:** `TWH` drin. bench 2×50: 2,96/2,78 Tore mit, 3,08/2,74 ohne; Netto 59 statt 58,5 Minuten. Kommt nur rund 0,6-mal je Spiel vor (0,25 schnell mit 1,2 s, 0,4 ruhig mit 2,5 s), weil nur gehechtete Paraden mit Abpraller im Feld zählen.
- **29.12. 11:00 Absprache mit Bügel zu! (Jascha: besser takten):** eigene Plandatei `Downloads\Kabinenpredigt_Runde3\UNREAL_PLAN_KABINE.txt` (nur wir schreiben, Downloads selbst ist für uns nur lesbar), der andere Chat schreibt `UNREAL_PLAN_BUEGEL.txt` (in Downloads suchen). Vor und nach jeder Unreal-Runde dessen Plan lesen und unseren aktualisieren (Stand, bis wann, nächster Bedarf mit Dauer, Nachricht). Pakete höchstens 45 Minuten, vorher alles vorbereiten, danach sofort frei. Schloss bleibt UNREAL_BELEGT.txt.
- **Tagesplan 29.12. mit Bügel zu! abgestimmt (deren Plan: Downloads\Buegel_zu\UNREAL_PLAN_BUEGEL.txt):** Bügel 12:15-12:45, 15:00-15:40, 16:45-17:15; wir 11:00-11:45, 12:45-13:30, 14:00-14:40, 15:40-16:30, 17:15-17:40. In deren Zeiten keine Aufträge ablegen, sonst startet unser Wächter von selbst.
- **29.12. 11:45 platzverweis.py** (Vorbilder Kz5fo3hPAR0 158 bis 205, F--TgUPvZow 165 bis 190, BNf4eg_3HOg 260 bis 265): 0 Rote Karte (Arm gestreckt, Bestrafter Hände am Kopf, Mitspieler hält ihn, Gegner schimpft), 1 Abgang mit Betreuer (Gehschleife 1,16 m/s, Arm um die Schulter, Hand vor Mund und Stirn), 2 Tor bei Rückstand (Ball rechts unter dem Arm, Trab 2,4 m/s, Abklatschen). `handziel()` = Handhaltung in der Welt, `standfest()` = Fuß bleibt beim Gehen/Laufen stehen, `schleife()` = Lauf-/Gehschleife. gruppe.py: FOLGE=2 (Kamera fährt mit), BALL=pkl, rote Karte. Vorschau_Platzverweis.mp4 geschickt, Note offen.
- **platz_unreal.py** → P57 (45, 39, 47, 900, 211, 219, Ball, Karte), Paket r77, Aufträge 197/198, Level Platzverweis (pv00-02, pvz00/01) und Tafel neu (tb00/01).
- **Unreal-Filme 193/194 angesehen:** Auswechslung, Diskussion, Rudel gut (Mannschaftsszenen_in_Unreal.mp4 geschickt). **Tafel fehlerhaft:** Ziffern zu dunkel, Fahne des Assistenten hing noch an der Hand, Bildrand schnitt die Tafel an → T57 (Fahne entfernt, Leuchten 150 am Tag und 40 nachts, Kamera weiter weg). Auswechslung braucht noch ein Leibchen für den Einwechselspieler, Betreuer braucht eine Jacke.
- Unreal rechnet rund 2 Minuten je Film; 19 Filme rund 40 Minuten.
- **29.12. 11:48 Stuttgart - Frankfurt (kOwWe5kz6ho), Zähler 31 (alle 2 s):** VAR-Ablauf am Stück 50 bis 86: Spieler breitet vor dem Schiri die Arme aus, Schiri bleibt stehen, Gruppe wartet, geteilter Bildschirm (58 bis 68), Schiri steht fast 15 s allein mit Finger am Ohr (69 bis 82), Handzeichen und Weiterspielen (83), Trainer reden an der Linie (85). Luftbild des beleuchteten Stadions bei Nacht zwischen den Halbzeiten (206 bis 208). Kamera im Netz nach jedem Tor (153, 157, 197, 241). Pyro im Gästeblock (278 bis 281). Torwart und Verteidiger liegen gemeinsam im Tor (326 bis 333), Verteidiger hilft hoch. Nach Schlusspfiff kurze Umarmungen zwischen Gegnern (364 bis 367).
- **29.12. 12:01 Jascha zum Platzverweis:** Karte muss wirklich in der Hand liegen, Rest gut. Vorbilder cXkFEJCOs6I (9,2 bis 11,4: links an der Hüfte ziehen, beide Hände vor dem Bauch, rechts seitlich hoch in 0,5 s) und VHA5oId6s54 (1,2 bis 2,0 und 12,9 bis 14,2: Faust, Karte zwischen Daumen und gekrümmtem Zeigefinger). → `kartengriff()`, `karte()` in platzverweis.py; gruppe.py: KARTE=pkl, ZIEL=hand_r (Nahkamera). Bildersuche liefert dazu nichts.
- **29.12. 12:04 Jascha:** Rudel und Diskussion zu wenig Action; bei der Auswechslung gingen Arme durch Körper. → **rudel2.py** (Rudel mit 7 Spielern + Schiri: zwei Schubser, Dazwischengehen, Wegziehen; Diskussion: Schiri geht, vier laufen nach, Hand auf Abstand, Gelb). Kern: `schritte()` = Figur auf einer Bahn mit echten Einzelschritten, `bahn()`, `druck()`, `eine()` (Hand flach auf Brust/Rücken). Vorbilder Lz1-6iC2Mvo, F--TgUPvZow 145 bis 156, DVMFgkRFxmA 0 bis 8. **wechsel.py:** Handschlag bleibt zwischen den Brustkörben, linker Arm außen um die Schulter, `frei_()` prüft Arme gegen den anderen Körper (0 cm). Vorschau_Szenen_neu.mp4 geschickt, Note offen.
- **Feedback-Austausch mit Bügel zu! (Jascha 12:04/12:09: kritisch, unvoreingenommen, nach echten Vorbildern, auch wenn er nicht da ist):** unser Feedback in `Kabinenpredigt_Runde3\FEEDBACK_AN_BUEGEL.txt`, Filme in `Zum_Anschauen\`; ihres in `Buegel_zu\FEEDBACK_AN_KABINE.txt`, Filme in `Buegel_zu\Filme\`. Rat, kein Auftrag.
- **Ihr Feedback 12:17 (abarbeiten):** 1 oberes Bein steht nach der Landung zu lange in der Luft (echt fällt es nach 0,3 bis 0,4 s; bei uns in der ruhigen Fassung rund 0,7 s) - Achtung, Jascha fand die Landung gut, also nur als Vorschau vorlegen; 2 Haut fleckiger (Wangen, Nase, Ohren röter, Bartschatten), Glanz nur Stirn/Schläfen, Haaransatz ausdünnen; 3 Trikots schmaler, Falten dort, wo der Körper beugt; 4 Haltungen ungleicher; Rudelkamera tief, seitlich, lange Brennweite; 5 Ordner in drei Haltungen; 6 Banden entsättigen; 7 Netz dicker und schwingend; 8 Handschuh innen/außen gleiche Farbe. Selbst gesehen: Augen im Schatten fast schwarz.
- **Tafel in Unreal (tb00/01) sehr gut**, Ziffern leuchten, Fahne weg. Offen: Finger sollen den Rahmen greifen. Abgang (pv01, pvz01) wirkt.
- **platz2_unreal.py** → P58 (Karte, Rudel, Diskussion, Wechsel; Figuren 45, 39, 47, 33, 900, 211, 219, 222, 221; Karten P58_rot, P58_gelb), Export läuft seit 12:28 (/tmp/ex7_ok), Paket r78, Aufträge 199/200 noch schreiben, Block 14:00.
- **29.12. 12:33 Jascha zu Vorschau_Szenen_neu: „besser".** Offen gewesen: (1) kein Spieler und kein Arm darf in andere hineinragen; (2) im Rudel drücken sich Spieler eher, als dass sie ziehen; (3) bei der Auswechslung tragen beide **dasselbe Trikot** (nie Gegner); kein Leibchen nötig; (4) Landung als Variante A (bisher) und B (Bein fällt früher) nebeneinander zeigen, er wählt.
  - → **entzerren.py**: `entzerren(s,[…])` schiebt Arme aus Rumpf, Kopf, Beinen und Armen der anderen, `bericht()`, `paare()`, `koerperabstand()` messen. **Immer auf den echten Zielkörpern noch einmal laufen lassen** (platz2_unreal.py macht das), nach dem Übertragen waren wieder bis 11 cm drin. `abstand_halten()` in rudel2.py schiebt Laufwege auseinander. Rest: ein Unterarm-Paar rund 6 cm für 9 Bilder im Rudel.
  - → rudel2.py: Schieben mit flachen Händen von vorn; `treffer()` = Stoß mit Wirkungskette (Schulter, Rumpf, Kopf, dann Schritt), Rückmeldung von Bügel zu! 12:51.
  - → Landung B: `fall=True` in drehung/aufkommen, `python3 paraden2.py probe fall`. Landung_A_und_B.mp4 geschickt, Jascha hat **B gewählt** (13:40), siehe unten.
- Aufträge 199/200 fertig geschrieben (Level Szenen2, sn00-03, snz00/01/03), Paket r78 nach Export (/tmp/ex7_ok, ab 13:05 rund 35 min).
- **Landung des Torwarts, endgültig (Jascha 13:40, 13:50, 13:58):** Variante B, aber (1) das obere Bein springt nie wieder hoch, (2) es liegt schon etwa 0,13 s nach der Hüfte, (3) hohe Sprünge rutschen weiter: 76 cm Winkel, rund 50 cm halbhoch, flach bleibt 47 cm (Jascha 14:07: je seitlicher der Sprung, desto mehr rutscht er, 95 cm waren ihm zu viel) („Flach sieht schon mega aus"), (4) **Faustregel: ruhig liegen tut er eigentlich nie. Aufkommen, rutschen und aufstehen sind eine Bewegung.**
  - Gemessen: youtube.com/shorts/f9Wp4rhGN9o (3,85 bis 4,52 s: Bein liegt nach 0,10 bis 0,13 s, Hüfte rutscht rund 78 cm in 0,5 s, Knie ziehen schon beim Rutschen an) und youtube.com/shorts/5yeCwdCBkWk (1,92 bis 1,95 s: Beine sofort zusammen).
  - Technik: drehung.py `ruhig=True` nutzt B automatisch (`fall=None`), Rutschweg über `hoehe` (höchste Hüfte im Flug). Prüfen: /tmp/beinh.py (Kopie sicherung). Paket r79, Aufträge 201 (Level, Haut) und 202 (Filme pt, ptz, si, siz).
- **Haut (Rückmeldung Bügel zu!):** haut.py mit röteren Wangen, Nase, Ohren und dunkleren Augenhöhlen; `glanz()` = eigenes Rauheitsbild T_HautRau (Schweiß nur auf Stirn, Schläfen, Nase). Handschuh innen jetzt auch gelb.
- **MetaHuman:** Laut Plan von Bügel zu! hat Jascha dort um 13:39 Ja zu einem Test gesagt (auch für unsere Spieler). Bügel zu! prüft zuerst Bestand und Platz.
- **29.12. 15:05 Rudel und Trikot:** rudel2.py: jeder im Pulk hat eine Aufgabe (`frei()` = Hand frei im Raum: beruhigen, offen fragen), letzte Arm-Überschneidung weg (nur noch einzelne Bilder unter 4 cm). r5/tuch.py: engerer Schnitt über kürzere waagerechte Kanten (`ENG`, 1.0 = eng, 0 = alt; Protokoll nennt Abstand an der Taille). Paket r80, Aufträge 203 (Level, räumt 135 alte Filmteile und r75p bis r78p weg) und 204 (Filme so, soz). Nahkamera im Rudel steht jetzt auf der Seite der Gesichter.
- **29.12. 15:27 Haut war grau (202):** Textur mit TC_MASKS gespeichert, aber mit Farb-Leser gelesen, dann übersetzt Unreal das Material nicht und nimmt Grau. Merke: Graubilder immer TC_DEFAULT, srgb aus, `bild(..., grau=True)`; nach Materialänderung `num_pixel_shader_instructions` protokollieren (repariert: 231). Neue Torwartfilme in 204: pu00, pu01, puz00, puz01, sj01, sjz01. Bewegung (Landung B, Rutschen, Fluss) in Unreal geprüft: gut.
- **Zusammenfassung 11. Spieltag, Hoffenheim gegen Augsburg (h5Cxtg_wXPs), 32. Spiel:**
  - 90 bis 97 s: Rot. Fünf Spieler umringen den Schiri, der mit dem Rücken zur Kamera steht und Rot senkrecht hochhält; nach 2 s läuft der Torwart quer übers Feld dazu; der Bestrafte legt die Hand auf die Brust („ich?") und schaut aus der Ferne zu.
  - 146 bis 166 s: Videobeweis. Schiri schiebt die Spieler mit offener Hand weg, Trainer an der Linie, geteiltes Bild (links Wiederholung, rechts klein der Schiri am Bildschirm), dann Schiri halbnah 8 s allein vor der Bande: Hände vor dem Bauch verschränkt, spricht ins Mikrofon, kleine Kopfbewegungen.
  - 261 bis 266 s: Verteidiger breitet beide Arme aus, Kopf vor, dreht sich weg, winkt ab. Hintergrund völlig unscharf.
  - 39 bis 46 s und 199 s: zwei Männer in dicken Jacken auf der Tribüne reden miteinander, Hand am Kinn. 316 s: Kamera hinter dem Tornetz.
- **29.12. 15:41 ENTSCHEIDUNG Jascha: nach dem Treffen um 18 Uhr beginnt der LIVE-PROTOTYP in Unreal** (Schwerpunkt vor weiteren Szenen). Anlass: Frage nach dem Gesamtstand (15:38), Antwort grob 15 Prozent (Schätzung), weil bisher alles vorgerenderte Filme sind.
  - Ziel 1: ein Spiel aus sim.js läuft live in Unreal, 22 Spieler plus Schiri und Ball, Echtzeit, darf hässlich sein.
  - Ziel 2: Bilder pro Sekunde auf der RTX 3060 messen: erst Platzhalter, dann 22 echte Spieler, dann volles Stadion. Früh klären, ob an der Optik gespart werden muss.
  - Offen zu prüfen: Weg der Daten (sim.js als Aufzeichnung einspielen, danach live), Bewegungsauswahl zur Laufzeit statt fester Sequenzen, Stoff ohne vorberechnete Formen.
- **29.12. 16:01 ERSTER LIVE-LAUF in Unreal (Auftrag 206):** 22 Säulen, Schiri und Ball laufen einen Angriff aus sim.js in Echtzeit im vollen Stadion (Editor, Python-Takt). Bilder live_0 bis live_3.
  - Datenstrom: unreal/live/strom.js SEED AUS.json schreibt ein ganzes Spiel (5 Zustände je Sekunde, rund 10 MB, alle Ereignisse); Quelle ist `M.sf`, dafür `M.live=true`.
  - Messung ungültig: genau 8 Bilder je Sekunde in allen Stufen, weil kabinenpredigt_helfer3.py nach jedem Auftrag `t.MaxFPS 6` setzt. 207 hebt das auf und misst sechs Stufen (auch ohne Fans, ohne Lumen).
  - Auf dem PC fehlen Visual Studio, .NET und Windows Kits. Für ein eigenständiges Spiel mit C++ braucht es sie, Blueprint und Python im Editor gehen ohne.
  - Lumen ist bei uns an.
- Haut repariert und geprüft, Torwart und Mannschaftsszenen 16:15 geschickt.
- **29.12. 16:30 LIVE-PROTOTYP Stufe 2 (Vorschau_Live_Spiel.mp4 geschickt):** echte Laufbewegungen statt Säulen.
  - mocap/schleifen.py: 18 Schleifen (3x Stehen, Gehen, 2,0 bis 5,8 m/s in 8 Stufen, rückwärts, seitlich), alle im gleichen Schritttakt (Bild 0 = linker Fuß vorn), Tabelle mit Tempo, Dauer, Richtung in live_schleifen.json. Export L60 auf 10 Körper über live_unreal.py (ohne Stoff, 20 MB je Figur, 15 s je Figur).
  - live/laufen.py: Laufzeit-Kopf in reinem Python (Weg = weiche Bahn aus 5 Hz, Laeufer = Blick, Schleife, Schrittbild). Prüfwert: Fußrutschen im Mittel 0,01 m/s. Dieselbe Datei läuft in Unreal.
  - live/vorschau.py AB BIS AUS.mp4: Vorschau ohne Unreal mit derselben Logik.
  - Auftrag 208 mit Paket r81 (liegt schon auf dem PC): misst Echtzeit mit 22 Spielern und nimmt 13 s Film auf (film_live_0 bis 2). Reihenfolge am Nachmittag: 208, 205, 207.
  - Es fehlen: Schuss, Pass, Kopfball, Zweikampf, Parade als Einzelaktionen im Live-Spiel, weiche Überblendung, Körper laufen noch ineinander, Ball klebt nicht am Fuß.
- **29.12. 17:00 LIVE-PROTOTYP Stufe 3 (Live_Spiel_in_Unreal.mp4):** Einzelaktionen im laufenden Spiel.
  - mocap/aktionen.py: Pass, Außenristpass, Schuss, Kopfball, Annahme, Brust, Zweikampf, Hechtsprünge hoch/halbhoch/flach (rechts und gespiegelt links), jeweils mit Kontaktbild. live/probe.py leitet daraus aus dem Datenstrom die Aktionsliste ab, laufen.Spieler startet die Bewegung so, dass der Kontakt zum richtigen Zeitpunkt liegt.
  - **Bildraten (Auftrag 207, Editor, volle Qualität, RTX 3060):** Platzhalter ohne Fans 64,3; Platzhalter volles Stadion 54,6; mit 22 echten Spielern 36,9; TSR 67 Prozent 37,3; ohne Fans 41,8; ohne Lumen 41,2. Auflösung senken bringt fast nichts, also bremsen Prozessor und Spielerfiguren, nicht Lumen. Live mit Bewegungswahl (211): 38,0, langsamste 1 Prozent 35,5.
  - **Falle beim Filmen:** `take_high_res_screenshot` in einer Schleife friert die Knochen ein, die Figuren gleiten. Orte ändern sich trotzdem, deshalb fällt es kaum auf. Abhilfe (212): je Bild `editor_set_viewport_realtime(True)` und `override_animation_data(..., Stelle, 0)`, dann drei Takte warten. Kontrolle: Fußlage je Bild zählen. Die ersten Filme aus 208, 210 und 211 waren deshalb falsch.
  - **Banner schwarz (205):** Beim Neuaufbau von S_Banner fehlte `Normal = (0,0,1) * TwoSidedSign`. Staub steckt jetzt im Bild selbst (r83), Material wieder wie in 016.
  - Offen: Schuss geht 20 cm am Torwart vorbei, er hechtet trotzdem weit (Fußabwehr oder kurzer Griff nötig); Ball klebt nicht am Fuß; Überblendung zwischen Bewegungen; Netz bewegt sich nicht; kein Jubel nach dem Tor.
  - 17:33 Auftrag 213: Banner wieder hell, 61 alte Dateien gelöscht, endgültiger Live-Film. Abendschau.mp4 mit 9 nummerierten Clips geschickt. Nächste Aufträge ab 214, nächstes Paket r84.
- **29.12. 17:45 Rückmeldung Bügel zu! (Runde 4):** Torwart wirkt schwer (größter Fortschritt). Offen: oberes Knie anziehen, Arm nicht übers Gesicht (erst Vorschau, Jascha hat die Landung abgenommen); Rudel: Unterarm im Trikot der 24 bei 14,4 s, Fingerspitzen durch die Schultern der 6 bei 5,0 s (Messung lief ohne Stoff, künftig gegen das Trikot messen), Mimik fehlt, Kamera zur Seite; Rote Karte zu dunkel und Karte halb hinter dem Kopf; Saum steht steif ab.
- **29.12. 17:48 Rückmeldung Bügel zu! (Runde 5, Live-Film):** „auf Handygröße im ersten Moment eine Fernsehübertragung". Reihenfolge: 1 Ball besser sichtbar (Schatten, heller, Kamera folgt ihm), 2 Abstand Schulterbreite statt 0,62 m, 3 Tornetz sichtbar und beult aus, 4 Reaktion auf das Tor binnen 0,5 s, 5 Gästeblock mit dunklen Jacken, 6 Kamera tiefer und näher. Ball antippen statt fester Abstand. Weiße 8 (Film 9,9 bis 10,1 s) auf Rutschen prüfen.
  - Detailstufen: `SkeletalMeshEditorSubsystem.regenerate_lod(figur, 4, True, False)`, gegen 38 Bilder je Sekunde testen.
  - Abend und morgen: ab 18:30 nur MetaHuman-Test (1, 11, 22 Figuren). Morgen je 2 Blöcke zu 45 Minuten, Bügel zu! stimmt zu, Jascha entscheidet. Visual Studio einmal für beide Spiele: Vorschlag, noch nicht entschieden.
- **29.12. 17:56 Neue Unreal-Absprache (Vorschlag, Jaschas Ja fehlt):** Limit weg, Etappen bis 15 min, Stufen A (Jascha wartet), B (kurz), C (lang), Wechsel nach der Etappe, C höchstens 3 Etappen am Stück, wenn der andere wartet, nachts C nur nach Freigabe, Hänger nach 5 min neu starten. Text: Buegel_zu/UNREAL_VORSCHLAG_NEU.txt. Messung 8:24 bis 17:30: 453 von 546 min belegt, längster Lauf 36 min, das Limit griff nie. Nach Ja: waechter.py umbauen (LANG, wunsch(), Wunschdatei mit Stufe;Minuten;Uhrzeit;Name).
- **29.12. 18:24 Waechter 3 (Jaschas Ja 18:07):** Kürzel ab jetzt KA (Kabinenpredigt) und BZ (Bügel zu!). waechter.py neu (Stufen A/B/C, Etappen, Wunschdateien, Doppeltest, 3-Stunden-Pause, startet sich bei neuer Fassung selbst neu), kabinenpredigt_helfer4.py (sortiert nach Stufe, achtet auf ABGEBEN.txt), reihe.py gemeinsam mit BZ (nur nach Absprache ändern). Kopfzeilen je Auftrag: `# STUFE B 4 Name`, `# STILL 12`. Test ohne Unreal: unreal/waechter3/sim2.py b|a|c|d|s gegen das echte BZ-Programm. Nachts dürfen lange Sachen (C) laufen.
  - Doppeltest: Auftrag 214 bereit (10 min, alle 15 s Bilder je Sekunde), erst ablegen, wenn beide Fenster laufen und BZ BEREIT schreibt; UNREAL_DOPPELTEST.txt gleichzeitig in Downloads... Ablage nur in Runde3 möglich? prüfen.
- **29.12. 19:50 LIVE-PROTOTYP Stufe 4 (nur Vorschau, Vorschau_Live_Spiel.mp4):**
  - **Torwart:** probe.py maß den Ball an der Torlinie statt auf Höhe des Torwarts, er hechtete deshalb zur falschen Seite. Jetzt richtig, dazu neue Aktionen: block_a/b (breitmachen, wenn der Schütze näher als 4 m ist), fangm und fangt (unter 0,5 m seitlich). mocap/aktionen4.py -> /tmp/live_alles4.pkl.
  - **Ball sprang:** Weg.ort hielt bei über 3 m je Fünftelsekunde den alten Ort (gedacht für Szenenwechsel). Für den Ball `Weg(P, 9.)`, schneller Ball fliegt gerade. Betraf auch die Unreal-Filme.
  - **Ball am Fuß:** laufen.Fuss: antippen beim rechten Schritt, vorausrollen, einholen. **Übergänge:** laufen.Misch, 0,22 s. In Unreal geht Mischen mit einem Einzelclip nicht, dafür braucht es ein Animation Blueprint. Mischen immer über Gelenkorte, nie über die Verschiebung der Haut.
  - **Nach dem Tor:** laufen.nachtor: Schütze zur Eckfahne, vier Mitspieler hinterher, Gegner machen Platz. Jubelschleifen j… und jsteh.
  - Abstand 0,78 m. messen.py prüft Ballabstand, Balltempo, Spielerabstand ohne Bilder.
  - Offen: noch kein Abgleich mit echten Videos (Jascha zockt, kein YouTube auf dem PC), Weg zurück zur Mitte und Anstoß, Netz, Export nach Unreal (L62).
- **29.12. 19:55 Jascha zum Torjubel:** ganz gut, aber dafür gibt es die eigenen Jubelclips. Bald nach dem Tor schneidet die Kamera auf den Torschützen. Der Live-Jubel in der Totale läuft also nur rund 2 bis 3 s bis zum Schnitt, danach Jubelclip, dann Wiederholung und Rückweg zum Anstoß.
- **29.12. 20:05 DOPPELTEST KA und BZ:** Zwei Unreal gleichzeitig gehen auf der RTX 3060 (12 GB) nicht zum Rechnen. BZ geladen und wartend: unser Live-Spiel ungebremst 39,5 Bilder je Sekunde, frei 6,9 GB RAM und 3,4 GB Grafik. Sobald BZ seinen Film begann, fiel der freie Grafikspeicher in 4 s auf 0,3 GB, Abbruch durch den Waechter. Regel bleibt: nur ein Unreal. BZ allein: 0,83 s je Bild.
  - Waechter 3 läuft seit 19:57 echt, Start, Etappe und Notausstieg funktionierten.
- **29.12. 20:10 LEITFADEN Jascha (unfassbar wichtig): KEINE CUTSCENES.** Alles passiert in der laufenden Simulation, nur die Kamera wechselt. Jubel, Wechsel, Karten, Rudel, Trainer und Bank finden wirklich auf dem Platz statt, mit echten Spielern, echtem Ort und echter Uhrzeit. Fertige Bewegungen sind Bausteine, die live aus der Lage heraus starten und wieder ins Spiel übergehen. Wiederholung = aufgezeichnete echte Szene aus anderem Winkel. Vorbild FIFA 16/17. Steht im Doc oben in der Merkliste. Ersetzt die Notiz von 19:55 (Schnitt auf Jubelclip).
  - Folge für die Technik: ein „Regisseur" (wählt Kameras) und ein „Ereignis-Kopf" je Spieler (Jubelart, Ziel, Partner), beide zur Laufzeit. Bewegungen mit Weg (Knierutscher) brauchen Start aus vollem Lauf und Ausstieg in den Lauf.
- **29.12. 20:29 Auftrag 215 (Stufe 4 in Unreal) abgebrochen, Unreal für BZ frei (Jascha 20:26: nichts starten, bis BZ fertig ist).** L62, Netz3 (M_Netzschnur3, M_Schleier, PK_Tor) und Detailstufen (4 je Figur, 220.622/59.158/21.410/10.508 Ecken, 5,5 min) sind gebaut und gespeichert. Film hing nach Bild 0: `is_task_done` wurde nie wahr. Neu mit Notausgang als 217, Bildratenmessung als 216, beide in erledigt.txt eingetragen und nicht gelaufen, unter neuen Nummern (218, 219) ablegen, wenn BZ fertig ist.
  - Lehre: Ein A-Wunsch von BZ wartete rund 10 min, weil die Etappe hing. Etappen brauchen eine harte Obergrenze im Waechter (15 min, bei fremdem A-Wunsch 10 min).
- **29.12. 20:57 TORJUBEL LIVE (Torjubel_live.mp4, Vorschau):** erste Umsetzung des Leitfadens. mocap/aktionen5.py macht aus dem abgenommenen Knierutscher und den zwei Mitspielern Bausteine (`knie`, `drauf1`, `drauf2`), Weg der Hüfte getrennt in live_schleifen5.json (`wege`). laufen.jubel_knie startet ihn aus vollem Lauf (über 5,2 m/s, nahe der Seitenlinie), Mitspieler wählen selbst die passende Seite und laufen so an, dass sie pünktlich da sind, danach laufen alle zurück. laufen.Regie wählt nur die Kamera (Totale, 1,7 s nach dem Tor Linienkamera am Schützen, 11,5 s danach Totale). `HALT` = Bausteine mit fester Blickrichtung.
  - Offen: nur eine Jubelart, Gegner stehen noch zu ruhig, Aufbau am Mittelkreis und Anstoß, Übergang drauf -> Stehen ist kurz.
  - Muster für alles Weitere (Wechsel, Karte, Rudel): Baustein + Weg + Plan je Spieler + Regie.
- **29.12. 21:40 MetaHuman-Test von BZ (Buegel_zu/Fuer_Kabine):** Gesichter klar besser als unsere (Falten, Bart, Augen), Schwächen: Augen zu gelb, Kiefer kantig, Haarkarten wie Plastik. Nur T-Shirt und Hose, keine Schuhe. 1 Spieler 34,6 Bilder je Sekunde, 11 rund 4,7, 22 rund 3,8 (gerechnet, Speicher evtl. voll). Idee: eigene Figuren in der Totale, MetaHuman nur für 1 bis 3 Leute vor der Nahkamera, gleiche Bewegung und gleicher Ort. Slate meldet nie mehr als 0,125 s je Bild, 8,0 heißt also „8 oder weniger", immer mit eigener Uhr messen.
- **21:38 Messungen 218 und 219 ungültig:** 11,9 von 12 GB Grafikspeicher belegt, 100 Prozent Last bei nur 60 W, 2 bis 13 Bilder je Sekunde. Mit geschlossenem Unreal waren noch 7,1 GB belegt (nachmittags 1,3 GB), Ursache unbekannt, Jascha gefragt. Waechter soll vor dem Start den freien Grafikspeicher prüfen (mind. 7 GB) und sonst warten.
  - L63 exportiert, Paket r85 (13 Dateien) liegt in der Cloud bereit, noch nicht hochgeladen.
- **29.12. 22:00 BILDRATE GEKLÄRT:** Unreal drosselt auf rund 3 Bilder je Sekunde, wenn sein Fenster nicht vorn liegt. Aus per `EditorPerformanceSettings.throttle_cpu_when_not_foreground = False` (jetzt im Helfer 4). Danach (225): 22 Spieler mit 4 Detailstufen 52 bis 54, immer volle Figur 38,9, ohne Figuren 57,3. Netz und Schleier kosten rund 1 bis 2 Bilder. Speicher 5,2 GB.
- **22:11 Torjubel_in_Unreal.mp4 (Auftrag 226, L63, Regie):** erster Film nach dem Leitfaden in echter Grafik. Mängel: Jubelecke liegt im Schatten, Schütze läuft anfangs dicht vor die Kamera, mehrere Spieler mit gleicher Nummer 6 (nur 8 Feldspielerkörper), alle jubeln gleich, L63 hat noch keine Detailstufen.
- **22:09 Jascha fragt nach Gesamtleitfaden, Dauer, PC-Fassung im Querformat mit guter UI, Spielstände kompatibel.** Fahrplan steht im Doc. Kern: sim.js, engine.js, economy.js, data.js, cups.js haben keine DOM-Zugriffe und laufen schon ohne Browser (Node-Tests), Sicherung als .kp gibt es. Also JS-Kern in Unreal einbetten (QuickJS oder V8 über C++), Oberfläche neu in UMG.
- BZ 21:56: Jascha gibt BZ rund 2 Stunden täglich zum Ausprobieren, PC darf sonst durchlaufen, aber sparsam. Wochenenden, an denen er weg ist: PC aus.
- **29.12. 22:14 Jascha:** Ja zum Startbildschirm im Querformat als Entwurf. Nachtschicht für KA und BZ bis 8 Uhr, Feedback von ihm nur bis etwa Mitternacht. **Kritik am Torjubel-Film:** sieht noch nicht richtig nach Fußball aus, Torwart verhält sich nicht menschlich; Bild für Bild ruckeln Spieler beim Aufstehen und rennen plötzlich aus dem Nichts los. Also: Übergänge auch in Unreal weich (Mischen), Anlaufen mit echter Beschleunigung (Gehen, Traben, Laufen), Torwart mit Grundstellung, Herauslaufen, Winkel verkürzen.

## PC-Startbildschirm, Entwurf 1 (29.12., 22:20)
- Design: https://claude.ai/artifact/RxVg6yxaivWMxaFPTmrrMh (1920x1080, Quelle outputs/pcui/project/Main.dc.html)
- Aufbau: links Menü, oben nächstes Spiel vor eigener Unreal-Grafik, darunter Aufgaben / Tabelle / Zeitung, unten Woche + "Weiter" (Leertaste).
- Vereinsfarbe färbt die Oberfläche. Noch nicht mit echten Spielständen verbunden. Wartet auf Jaschas Urteil.

## Nacht 29./30.12. (laufend)
- Kaderplaner ist drin (1.99.58): kaderplan.js (Rechnung, ohne DOM), kaderplan_ui.js. Plan je Verein in c.kplan (nur Abweichungen). Tests kp-test/kpl_ui.py, kpl_lang.py.
- Rechenkern ohne Browser: /kabinenpredigt_pc (bau.py packt, api.js Schnittstelle). In QuickJS getestet: Handystand laden, rechnen, sichern ok. Tag rund 3,7 s in QuickJS gegen 1,6 s in V8 (mit vollen Spielen). Zufall laeuft auseinander, weil Sinus usw. minimal anders runden.
- Weiche Bewegung: live/weich.py (Traegheit je Gelenk, stufenloses Lauftempo, Jubelarme mit eigener Uhr, stehende Fuesse), live/ruck2.py misst Spruenge. Vorher 1299 Bilder mit Sprung ueber 15 cm, max 175 cm; nachher 216, max 42 cm.
- Unreal nach PC-Neustart: Materialien werden neu gebaut, vor dem ersten Foto finish_loading_before_screenshot.
- 23:18: Torjubel_in_Unreal_2 fertig (Auftrag 230, Paket r87/L65, Bewegung vorberechnet je Spieler). Offen: mehrere 6er, nach dem Jubel alle in einer Reihe, zwei fast gleiche Jubler links, Kamera beim ersten Schnitt durch Gegner verdeckt. Visual Studio 14.44 + SDK 26100 sind auf dem PC, als Naechstes weich.py als C++ fuer echtes Live.
- Wuensche 23:07: Stadion in 3D folgt Platzzahl/Ausbau; Stadion-Editor (kein Muss). stadion.py ist parametrisch (UN/UO Reihen).
- Startbildschirm: Optik abgenommen, Hintergrund leeres Stadion (Auftrag 229, film_leer_2).
- **Jascha 23:19 zum Torjubel 2:** Optik auf gutem Weg, aber sieht noch nicht nach Fussball aus. 1. Schuss: Ball liegt schon hinter/neben dem Fuss, der Spieler wuerde ihn nicht treffen. 2. Torwart steht falsch. 3. Abwehr steht komisch. 4. Jede Nummer je Mannschaft nur einmal. 5. Spruenge nach und nach ganz weg. Gegner, der durchs Bild laeuft, ist ok (Fernsehen).
  Gemessen: Ball 28 cm neben dem Fuss beim Schuss, danach springt er 60 cm ZURUECK, bevor er fliegt (Simulation: Ballbesitz-Ort und Schussstart passen nicht zusammen). Torwart steht 1,7 bis 2,0 m neben der Winkelhalbierenden, bewegt sich nicht, waehrend der Schuetze ihn umlaeuft. Verteidiger 15 (Nr. 7) steht 4 m neben dem Schuetzen im Strafraum und schaut zu. Pruefprogramm live/kontakt.py. Torwart und Abwehr kommen aus sim.js, also Ursache dort beheben und ueber viele Spiele messen (Tore 2,7 bis 3,1 halten).
- **Jascha 23:35 (geht schlafen):** Nachtschwerpunkt Spiellogik. Animationen reichen vorerst als Baukasten, es zaehlt WANN welche kommt. Spaeter mehr Schuss-, Pass-, Wechsel- und Foulanimationen. BZ-Sachen bewerten, eigene schicken. 8:00 Dreierrunde.


## Nacht 30.12., Spiellogik (KA)
- 1.99.59: Torwart auf der Winkelhalbierenden, Eins gegen Eins, Blockversuche, Ball startet wo er liegt.
- **Abwehr stand nicht zwischen Ball und Tor.** Messung `kp-test/tk/abwehr.js`, `abw2.js`: Fussschuesse aus dem Strafraum hatten 0,3 Verteidiger im Schussdreieck, echt etwa 1 (StatsBomb, Strafraummitte). Ursache: Absichern lief nur mit 0,56 des Sprinttempos, und die Regel "hoechstens zwei gehen auf den Ball" schickte Helfer zurueck. Neu `SBN` (zwei torseitige Verteidiger stellen die Schussbahn zu, Vollsprint), `KMF` (Kette faellt mit, wenn einer im Tempo kommt), `FSU` (Schuss aus der zweiten Reihe).
- Tore gingen teils durch den Torwart hindurch: neu `GPL`, Torpunkt mindestens 0,95 m neben ihm, gemessen auf SEINER Hoehe; Tore haben jetzt eine Hoehe (zE).
- Gegen Kopfbaelle graetscht niemand mehr.
- ACHTUNG Messprogramme: vor `secondHalf` erst `stepTo(M,1,99999)`, sonst zaehlt nur die erste Halbzeit.
- Unreal-Laufzeit: Parade beginnt fruehestens nach dem Schuss, Graetsche 0,3 s davor, Drehung beim Graetschen begrenzt, Uebergaenge ohne doppelte Geschwindigkeit, Jubelarme klappen nicht um, Rueckweg nach dem Jubel einzeln. Trikotsaum: `SAUM=1` in r5/beweg.py.
- **1.99.61**: `SMU` (Schuss trotz Gegenspieler davor), `SBA` (Vollsprint bei Paessen in den Strafraum), `XGK` 0,85, `FINK` 0,94. Messung 120 Spiele: 2,98 Tore, 24,2 Schuesse, 8 aus der Ferne.
- Filme aus der echten Logik: Auftrag 232 (Tor nach Kopfballverlaengerung), 233 (Eckballtor). Fanlogik in 233: je Gruppe ruhige und jubelnde Fassung, nur die Fans der Tormannschaft springen, 0,25 bis 1,3 s versetzt. Himmelslicht mal 1,7 gegen zu dunkle Schatten.
- probe.py: Torschuetze aus dem Ereignis, nicht aus der letzten Aktion; ruhende Baelle haben jetzt eine Schussbewegung; gegen Kopfbaelle springt der Verteidiger mit.
- Offen (BZ): Abklatschen, zur Kurve zeigen, Ball laenger im Netz, Haende in die Hueften beim Gegner.
- **Highlights 33** (XiWWTUzGhz4, Paderborn gegen Schalke 8:1, 11. Spieltag): Tor 1 (30,6 bis 35 s): Torwart wartet bei etwa 8 m, kommt erst los, als der Stuermer frei in den Strafraum laeuft, stellt ihn bei etwa 12 m mit flachem Block, steht nach gut 0,5 s wieder. Bestaetigt GKR/GKRD. Bei 90 s schlaegt ein Verteidiger die Haende vors Gesicht (= frust1).
- **PC-Programm** (kabinenpredigt_pc): Rechenkern in QuickJS-ng (C++, 0,17 s je Tag), weiche Bewegung `lauf/KpLauf` (0,14 ms je Bild fuer 23 Leute, gegen Python geprueft: gleich), Live-Spiel als Folge von Torszenen (`KERN.spielStart`, `szene`, `spielEnde`), Startbildschirm in Slate. Bau ausserhalb von Unreal mit bau_kp.py, weil Unreal waehrenddessen das Uebersetzen sperrt. Inhalte ueber einen Ordnerverweis (mklink /J) aus dem Hauptprojekt.
- **Highlights 34** (xQ4gJlm2Iwo, Bremen gegen Gladbach 3:3, 11. Spieltag): Tor 1:2 (322 bis 325 s, Zeitlupe 347 bis 355 s): Steckpass, Stuermer mit zwei Gegnern im Nacken, Torwart bleibt bis zum Strafraum am Fuenfer, kommt dann und rutscht in den Spagat (vorderes Bein gestreckt am Boden, hinteres Bein angewinkelt, beide Arme waagerecht nach vorn, Ball rollt knapp daneben vorbei, danach dreht er sich nach dem Ball um und reisst einen Arm hoch). Der Block beginnt etwa 0,2 s nach dem Schuss. Tor 3:3 (573 s): weiter Freistoss aus dem Mittelkreis, fuenf Verteidiger auf einer Linie, Torwart kommt heraus und wird ueberkoepft. Nach Gegentor: Spieler stuetzt beide Haende auf die Knie, Kopf tief (366 s) = frust4.
- **Highlights 35** (cyIPv_fW4ag, Mainz gegen Union 2:1, 11. Spieltag): Tor 1:1 (294 bis 300 s): hoher Ball aus dem Halbfeld auf den Fuenfer, vier Verteidiger zwischen Ball und Tor, Torwart geht im Gedraenge hoch und kommt nicht heran. **Der Torschuetze holt den Ball sofort aus dem Netz, rennt am Torwart vorbei zurueck und haelt ihn im Arm (300 bis 306 s): kein langer Jubel, wenn man hinten lag.** Regel fuer uns: Nach dem Tor weiter hinten oder Ausgleich nach der 60. Minute = Ball holen, zwei abklatschen, zurueck. Tor 2:1 (367 s): Abpraller im Fuenfer, der Aussenstuermer bleibt am Strafraumeck stehen und breitet die Arme aus, statt mitzulaufen; Schuetze laeuft zur Eckfahne. Chance 248 s: Torwart bleibt auf der Linie, vier Mann torseitig.

## PC-Programm KPSpiel (erster lauffaehiger Stand, 30.12.2026 morgens)
- **Quelle:** `kabinenpredigt_pc/programm` (C++/Slate, Unreal 5.9), Kern aus `kabinenpredigt_pc/bau.py` + `api.js` -> `Kern/kp-kern.js` (QuickJS). Bauen laeuft AUSSERHALB von Unreal: `bau_kp.py` am PC wartet auf `KPSpiel_neu.zip`, packt aus, ruft Build.bat (rund 20 s), schreibt `bau_log.txt`, endet 07:45.
- **Selbsttest:** Auftrag wie 243 startet `UnrealEditor.exe KPSpiel.uproject -game -KPTest`, klickt sich durch alle Seiten und ein Spiel, Bilder in `KPSpiel_Bilder`. Testspielstand liegt getrennt in `Saved/Staende/pc_test.json`, der echte in `pc.json`.
- **Start fuer Jascha:** `KABINENPREDIGT_PC_STARTEN.cmd` in Kabinenpredigt_Runde3.
- **Seiten:** Zentrale (Stadionbild in Vereinsfarbe, Aufgaben anklickbar), Kader, Kaderplaner, Taktik, Training, Transfers, Verhandlung als Chat (vhMsg/vhChips), Spielerprofil, Liga, Verein, Medien, Spielstand (Handy .kp laden und schreiben).
- **Spiel:** `KERN.szene()` liefert Torszenen, `kleid` = Trikotfarben aus kitSetup, `eile` = Tor bei Rueckstand/spaetem Ausgleich (kurzer Jubel), Wechselbank `KERN.bank/bankTu`, Co-Trainer wechselt ueber umhuelltes `aiSubs`.
- **Malen zur Laufzeit (KpPlatz):** Trikots 2048x1024 (links Brust, rechts Ruecken, 2,16 m breit), Zaunfahnen, Fan-Palette 512x8, Schal 64x256, Sitze S_SitzF.Farbe. Nach dem Malen `UpdateResourceImmediate(false)` wegen der Mips. Schrift aus `Kern/bild/schrift.png/json`, FCanvasTextItem mit eigener TTF bleibt auf Texturen unsichtbar.
- **Fehler gefunden:** `KERN.szene` stuerzte ab, wenn beim Aufraeumen j < 200 war (jetzt j > 300). FImage braucht Modul ImageCore. Materialien nur im Speicher fehlen im Programm: speichern.
- **Leistung:** 43 bis 49 Bilder je Sekunde bei 1920x1080 im Editor-Spielmodus, Ziel 60. Tag 100 bis 500 ms.
- **Offen:** echte Startdatei (Cook), Pressekonferenz, Mentoren, Saisonvorbereitung am PC, Ton, ganzes Spiel am Stueck, Ball unter dem Arm, Stadion nach Ausbau, Banden im Verein.
## Spiellogik 1.99.62
- **SBP:** Schussbahn wird schon zugestellt, waehrend der flache Pass noch rollt (vorher erst bei Ballbesitz). Verteidiger im Schussdreieck bei Fussschuessen im Strafraum 0,48 -> 0,60 (32 Spiele, echt etwa 1). Dafuer XGK 0.96, SMU 0.095, FSU 0.021, FOB 0.095, SIM_T.shot 1.12.
- **Highlights 36** (LAYYToh7yWg, Koeln gegen Elversberg, 11. Spieltag): Tor 4:0 (327 bis 352 s): Bei 0:3 steht der Torwart weit vorn, laeuft einem langen Ball bis etwa 30 m vor das Tor entgegen, grätscht mit dem Fuss (keine Hand, ausserhalb des Strafraums), der Ball bleibt frei und wird aus der Distanz ins leere Tor gehoben, der Verteidiger auf der Linie kommt zu spaet. **Regel:** hoher Rueckstand = Torwart als Libero deutlich hoeher, mit echtem Risiko. Tor 5:0 (411 bis 414 s): Querpass am Torwart vorbei, drei Verteidiger auf Ballhoehe, keiner hinter dem Ball. Jubel (417 s): Huckepack, der Schuetze springt dem Vorlagengeber auf den Ruecken und ballt die Faust; der freie Aussenspieler breitet am Strafraumeck die Arme aus. Bank jubelt nur kurz und klatscht.

### Spiellogik, offen: Verteidiger laufen dem eigenen Torwart ins Bild (30.12.2026, 7:15)
Gefunden im PC-Mitschnitt (Auftrag 244, Nummer 4 rennt beim Schuss in den Torwart und verdeckt ihm die Sicht).
Gemessen bei Fußschüssen im Strafraum, 36 Spiele: in 5,2 % steht ein Mitspieler näher als 1,2 m am Torwart, in 12,2 % näher als 2 m.
Versuch 1 (Umkreis 2,4 m, Eingriff ab 9 m): 2,8 %, aber Verteidiger im Schussdreieck 0,74 -> 0,49 und xG 2,43 -> 2,88. Verworfen.
Versuch 2 (Umkreis 1,4 m, Eingriff ab 5 m, Blocker ausgenommen): 4,6 bis 5,1 %, zu wenig Wirkung. Verworfen, nicht im Spiel.
Nächste Idee: nicht das Ziel verschieben, sondern beim Zurücklaufen eine Seite des Tores zuweisen (Torwart eine Ecke, Verteidiger die andere).

### PC-Programm: Spielstand
Selbsttest 243: Handy-Sicherung am PC geschrieben (863 kB), Format app/v/slots/meta stimmt mit dem Handy überein. Mit einer echten Handy-Datei noch nicht geprüft.

Zerlegung (60 Spiele): Die Hälfte der Männer nahe am Torwart (6,6 bis 7,0 % der Schüsse) sind die Blocker aus SBN, knapp die Hälfte aller läuft dabei schneller als 3 m/s. Der Fehler steckt also im Sollpunkt des zweiten Blockers (5,5 m vor dem Ball Richtung Tor): bei Schüssen aus kurzer Distanz liegt er fast auf dem Torwart. Nächster Versuch dort: Sollpunkt nie näher als 2 m an den Torwart, stattdessen seitlich versetzt.

### PC-Programm: letzter Selbsttest 245 (7:31 bis 7:34) komplett durch, Code 0. Rückmeldung von Bügel zu (7:38)
1. „TOR! Name" bleibt auch in der Totale stehen, nach etwa 4 s ausblenden. 2. Jubeltraube im Schatten: Gesichter zu dunkel, vier Spieler stehen wie beim Mannschaftsfoto. 3. Verhandlung: leere Mitte, Gesicht des Beraters zeigen. 4. Verdacht „Heimkurve jubelt beim Auswärtstor": im Code geprüft, nur die Fans der Torschützen stehen auf (FansStellen), kein Fehler.

Versuch 3 (30.12., 7:45): Sollpunkt des zweiten Blockers mindestens 2,2 m vor dem Torwart (`gz - 2.2` in SBN). Gleiche 60 Spiele: näher als 1,2 m 5,6 -> 4,4 %, näher als 2 m 11,8 -> 9,4 %, Schussdreieck 0,67 -> 0,65, Tore gleich (2,48). Gegenprobe 88 andere Spiele: 4,9 %, Tore 3,44, Dreieck 0,58, dafür fehlt der Vergleich mit dem alten Stand. Wirkung klein und nicht gesichert, NICHT im Spiel. Erst mit Paarvergleich über 120 Spiele entscheiden.

## 30.12.2026, Tagschicht (Jascha 8:16): Ball und Körper, Torwart bei Ecken
- **Urteil Jascha 8:16:** Menü gut, Sterne statt Balken. Tor Meijer gut. Eckentor: Torwart macht komische Sachen, Eckenschütze trifft den Ball nicht. Blockversuch-Tor: Nummer 3 hätte den Ball haben müssen. Kein Ton im Spiel. Trikots im Park ja, vereinzelt.
- **Kontaktzeit:** Der Strom (`M.sf`, 5 Bilder je Sekunde) zeigt den Ball im Bild k genau am Fuß, `b.t0 = k*0.2`. `aktionen()` hatte (k-1)*0,2+0,1 geraten = immer 0,1 s zu früh. `simFrame` liefert jetzt `fl` (Startzeit, Start, Ziel, Flugzeit). Messstand `/home/claude/cpp/lauf/kontakt.cpp` + `/tmp/gen.js`.
- **Kopfball:** Stirnpunkt (0,09/2,16/0,24) wird an den Ball geführt, Gewinner im Duell markiert (w[1]), Blick zwischen Herkunft und Ziel. Treffer 9 % -> 93 % (vorher inklusive Verlierer gemessen).
- **Torwart Flanke:** `gkFlanke` entscheidet beim Abflug, er läuft wirklich hin (vorher sprang der Ball bis zu 7 m zu ihm). Bewegungen `fangh`, `faust1_a/b`, `faust2`, `halten`, `streck` (aktionen8.py). Ball liegt beim Halten zwischen den Händen (`besitz + 100`).
- **Naher Kopfball:** kein Fußblock mehr (war block_a gegen einen hohen Ball und startete vor dem Kopfball).
- **koerper():** Spieler laufen nicht mehr durcheinander (Radius 0,62), `abschirmen()`: Ball am gegnerfernen Fuß. Durchläufe je 80 Spiele 255 -> 156.
- **Video aIiGwX-KyL0** (Flanken, Pickford, Onana, Maignan): frei erreichbar = fangen, Leute dazwischen oder außer Reichweite = eine Faust, immer weit aus der Gefahr.
- **Highlights 37** (kOwWe5kz6ho, Stuttgart gegen Frankfurt 2:2, 11. Spieltag): Ecke 209 bis 213 s: Schütze steht 4 bis 5 Schritte schräg hinter dem Ball, läuft in rund 0,8 s an. Tor 2:1 (232 bis 240 s): Kopfball über zwei Gegner, die beim Absprung unter ihm stehen; **Torwart springt auf der Stelle senkrecht hoch, ein Arm lang gestreckt, Ball fliegt über ihn ins lange Eck** (238,8 bis 239,8). Ecke 187 bis 196: erst Gewühl, zweiter Ball an der Strafraumkante, Schuss durch die Traube, Torwart sieht den Ball spät und dreht sich nur noch nach ihm um.
- **PC:** `KERN.seite/seiteTu` (Presse, Mentoren, Vorbereitung), `KERN.strecke` = ganzes Spiel am Stück, nahtlos (`Szene::anhaengen`, 30 gemeinsame Bilder), `zumAnstoss` führt nach dem Jubel alle zurück.
- **Highlights 38** (mCue_9jssz8, Dortmund gegen Leverkusen, 11. Spieltag): **Musterstelle Blockgrätsche 310,7 bis 312,1 s** (Nahaufnahme von hinter dem Tor): Verteidiger kommt schräg von der Seite aus vollem Lauf. Im Moment des Schusses ist das vordere Bein auf Kniehöhe gestreckt, Oberkörper aufrecht, ein Arm hoch. +0,1 s: Ferse landet, hinteres Knie setzt auf. +0,2 s: sitzt auf dem angewinkelten hinteren Bein, Hand stützt hinten. +0,3 bis +0,8 s: rutscht auf der Hüfte rund einen Meter, vorderes Bein flach. Der Torwart steht beim Schuss noch, liegt nach 0,5 s. Umgesetzt: `aktionen9.py` (Grätsche schwebte bei uns 10 bis 30 cm, liegt jetzt auf dem Rasen, Bein flacher), Beginn 0,05 statt 0,16 s vor dem Block. Noch zu bauen: Mitspieler zieht den Torwart nach der Parade hoch (88,4 bis 90 s), Schütze stolpert nach verlorenem Zweikampf und rollt ab (147 bis 150 s).

### Seitenleser am PC (30.12.2026)
`kern/dom.js` ist ein Mini-Browser im Rechenkern: Die Handy-Seiten laufen unverändert, `lesen()` in `api.js` übersetzt sie in Blöcke, Zeilen und Knöpfe, `HandySeite()` zeichnet sie. Neue Handy-Seiten erscheinen dadurch automatisch am PC (Menü „Alles weitere“). Aufgaben in „Heute zu tun“ führen jetzt genau dorthin, wo sie am Handy hinführen.

### PC-Programm, Vormittag 30.12.2026
- **Eigenständiges Programm gepackt** (09:58, 7 Minuten, 1,5 GB): `Kabinenpredigt_Runde3\Kabinenpredigt_PC\Windows\KPSpiel.exe`. Fallen: Akteursnamen gibt es nur im Editor (jetzt als Kennzeichen am Akteur gespeichert, Auftrag 256); `GetAssets` überspringt im fertigen Programm geladene Netze → `bIncludeOnlyOnDiskAssets = true`. Selbsttests schreiben nie in den echten Spielstand (`pc_test.json`).
- **Stadion nach Platzzahl:** `unreal/stadien/bau.py STUFE` (1 Sportplatz 5.700 mit Flutlichtmasten, 2: 10.800, 3: 22.300, 4: 49.200, 5: 77.000). Netze in `R4/St/N1..5`, Sitze und Fans in `Kern/stadion/*.bin`. `AKpPlatz::Stadion(Plätze, Zuschauer)`, Fernsehkamera rückt bei kleinen Stadien näher heran. Die Ränge sind so voll wie die echte Zuschauerzahl des Spiels.
- **Tageszeit und Wetter:** `st.wetter = [Minuten bis Sonnenuntergang, Art]`. `AKpPlatz::Licht`: Tag, tiefe Sonne, Dämmerung, Flutlicht (vier Schatten wie im echten Stadion), Regen, Starkregen, Schnee (M_Regen), Nebel, bewölkt.
- **Anlauf** bei Ecke, Freistoß, Abstoß, Elfmeter (`anlauf` in api.js): 3 bis 3,3 m zurück, Rechtsfuß von links, 1 s, am Ball rund 4 m/s.
- **Vergebene Chance** (`vergeben`): Schütze bleibt stehen, Hände auf den Kopf oder vors Gesicht. Vorbild **Highlights 39** (JbIKvKiT378, Union gegen Leipzig, 10. Spieltag, 18 bis 29 s, Spieler kniet zusätzlich; noch offen). Dort auch: Kapitän wartet neben dem Schiri auf den Videobeweis (117 bis 124 s).
- **Zwei Kontakte kurz nacheinander:** Annahme wird jetzt gezeigt und geht direkt in den Pass über (vorher fiel sie weg).
- **Merksatz C++:** nie einen `//`-Kommentar mitten in eine lange Zeile einfügen (hat heute zweimal Code geschluckt, einmal einen ganzen Film gekostet).
- **Highlights 40** (BCISJaDIl4I, Gladbach gegen Dortmund, 10. Spieltag): Ecke 309 bis 316 s: rund 12 Spieler im Fünfmeterraum, drei Angreifer als Traube direkt um den Torwart, alle schieben mit Armen und Hüfte. Umgesetzt (`eckPlan`, TUNE ECP/ECN/ECT): 5 bis 6 Angreifer im Strafraum (vorher 3,7), in 42 % die Traube, der Torwart kommt dann seltener heraus. Bench Seed 51: Ecken 9,5 (echt 9,5), Kopfbälle 7,1, xG 3,06, Schüsse 26,9. Tor 0:1 (460 bis 467 s): Torwart breitet nach dem Gegentor die Arme aus und beschwert sich bei den Vorderleuten.
- **Stürze nach Fouls** (`stuerze`, Clips sturz1/sturz2 aus `aktionen10.py`): Gefoulter fällt in Laufrichtung, rollt, steht nach 2 s auf oder liegt 3 s. Bei rund 4 von 10 Fouls grätscht der Gegner.
- **Linienrichter** (`Linie` in KpPlatz): zwei Assistenten mit Fahne auf Höhe des vorletzten Verteidigers.
- **Regie:** Ecke auf der Kameraseite zeigt Schütze und Strafraum zusammen; beim Jubel weicht die Nahkamera Spielern aus, die im Weg stehen.
- **Einwurf, Abwurf, Abrollen, Abschlag** (`wuerfe` in api.js, Clips aus `aktionen11.py`): Bisher wurden Einwürfe am PC mit dem Fuß gespielt. Jetzt: Ball in beiden Händen, 2 m Anlauf hinter der Linie, 0,6 s über dem Kopf, Loslassen an der Linie auf 2,05 m, Flug fällt von dort. Torwart: unter 18 m rollen, bis 36 m werfen, darüber aus der Hand abschlagen (Ball fällt 0,6 s vorher aus der Hand). Kurz gespielte Freistöße und Abstöße haben jetzt auch Anlauf (`ruhPass`).
- **Highlights 41** (_mqWEhMt5dE, Bayern gegen Köln, 10. Spieltag): Gefoulter liegt 355 bis 359 s auf der Seite, zieht die Knie an, hält sich das Gesicht, rollt einmal; steht erst nach rund 8 s. Umgesetzt als sturz3 bei Fouls mit Karte (Liegen rund 5 s).

### PC-Programm und Bewegungen, 11 bis 12 Uhr (30.12.2026)
- **Karte** (`karten` in api.js, `aktionen12.py`, Clip karte_g/karte_r): Schiedsrichter läuft zum Sünder, bremst wie ein Mensch, Griff in die Brusttasche, Arm steil hoch, Karte zwischen den Fingern (`Karte[2]` in KpPlatz). Danach holt er höchstens mit 5 m/s auf. Im Film 262 geprüft.
- **Fernsehregie** (`nahaufnahmen` in api.js, `Regie::nah`): Bei Karte, vergebener Chance und liegendem Gefoulten geht die Kamera nah heran, nur solange der Ball ruht. Kein Schnittbild, dieselbe laufende Simulation.
- **frust4** (Hocke, Hände vors Gesicht, Vorbild Highlights 39) und **schimpf** (Torwart schimpft nach Gegentor mit der Abwehr, in rund 6 von 10 Fällen): `aktionen13.py`. Echtes Vorbild für den Torwart: Highlights 43, 100 bis 103 s.
- **Ruhiger Jubel** (`ruhig` in api.js und `nachTor`, `aktionen14.py`, Clips umarm und klatsch): Schütze trabt zur Eckfahne, Umarmung, dann Abklatschen mit dem Nächsten. Bei drei Toren Vorsprung immer, bei zweien 7 von 10, sonst 4 von 10, nie nach dem späten 1-Tor-Vorsprung (ab 80.).
- **Ausweichregel nach Toren**: niemand läuft durch einen anderen (drei Testtore, ruhiger Jubel: Überschneidungen unter 45 cm nur noch auf 0 bis 1 Bildern; beim Knierutscher 0 bis 8, das ist der gewollte Haufen).
- **Anzeigetafel** (`TafelMalen`): echter Stand, Minute, nach Heimtoren TOR und Schütze. Vorher stand dort immer 1:0 und 63:12.
- **Regen und Schnee**: Tropfen 11 bis 63 m vor der Kamera, 26.000 (Regen), 52.000 (Starkregen), 30.000 (Schnee), dazu blassere Farben und Dunst.
- **Testfalle:** Szenen aus `strecke` in einer Filmliste brauchen `delete szene.ueber`, sonst hängt sich die Szene an sich selbst und die Uhr läuft rückwärts (Film 259).
- **Highlights 42** (2n7a7HfNhGU, Elversberg gegen Freiburg): kleines Stadion, Licht wechselt im Spiel von tiefer Sonne zu Dämmerung und Flutlicht, große Schwenkfahnen im Gästeblock, Eckenkamera beginnt weit und zieht dann heran.
- **Highlights 43** (aOrWZj97pOY, Leverkusen gegen Paderborn, 10. Spieltag): Fünf Tore, kein einziger Knierutscher. 1:0 (153 bis 162 s): zur Eckfahne, Umarmung, dritter Mann kommt dazu. 4:0 (349 bis 354 s) genauso. Nach der Ecke (98 bis 103 s) Nahaufnahme des Torwarts, der mit der Hand seine Abwehr herausschickt. Danach Kamera hinter dem Tor. Wechsel 375 s: Vierter Offizieller hält die Tafel mit Nummern hoch, beide warten an der Linie.
- **Handy 1.99.64**, Gegenprobe 80 Spiele: 3,27 und 3,05 Tore, xG 2,68 und 2,47, 24 Schüsse, 8,5 Ecken.

### PC-Programm, Mittag 30.12.2026 (12 bis 13 Uhr)
- **Auswechslung** (`wechselweg`, `st.wechsel`, Clip `tafel`): Spieler läuft raus, Vierter Offizieller zeigt die Tafel, Abklatschen an der Linie, der Neue läuft auf seine Position. Kamera vom Platz auf die Bank (`nah` Art 2). Rot: geht langsam vom Platz. Wer gefoult wurde, bleibt erst liegen.
- **Fehler behoben:** Nach einem Wechsel der Heimelf waren die Gästepositionen im Überlappungsfenster (6 s) um einen Platz verschoben. `simFrame` merkt sich jetzt `f.ids`.
- **Trainer** (`r5/trainer.py`, Figur L68_929, `TrainerAnziehen`, `st.bank`, `st.trainer`): Daunenjacke in Vereinsfarbe, Wappen, Initialen von `G.manager.name`. Geht an der Linie mit, `anweis`, `jubelT`, `klageT`, `schimpf`, `frust4`. Kamera Art 3 nach vergebenen Chancen und Toren.
- **Gesichter** (`gesicht` in api.js, `st.fig`, `Koerper`/`Gesicht` in KpPlatz): 20 Körper statt 8, Hautton (`Ton` in KP_Haut) und Haarfarbe je Spieler nach derselben Regel wie `d2Aus` auf dem Handy. Neue Figuren mit `r5/figur.py` (15 s je Figur).
- **stern**: Torwart bleibt bei Schüssen unter 6,5 m stehen und macht sich breit. Vorbild **Highlights 44** (iuyh2NEmSCQ, Schalke gegen Stuttgart 0:0, 10. Spieltag, 288 bis 291 s). Dort auch: Fußblock seitlich fallend (264,5 bis 267,5 s), Torwart fängt den Abpraller im Gewühl hoch (319 bis 320 s), Trainer Hände vors Gesicht und in die Hocke (260 bis 264 s).
- **Highlights 45** (3RVILZBe5gI, Schalke gegen Dortmund, 12. Spieltag): Bengalos in der Kurve (318 bis 322 s, 486 bis 509 s), danach minutenlang milchiges Bild. Gelb aus 0,7 m Abstand, Arm steil über dem Kopf (90 s). Handschuhe und lange Ärmel im Winter. Rudel nach Abpfiff, Trainer geben sich die Hand (625 s).
- **Pyro** (`pyro` in api.js, `AKpPlatz::Pyro`): Derby 85 %, große Spiele 30 %, sonst 6 %.
- **Mangel-Knopf** (F8, Idee von Bügel zu!): Bild, Text und Szene in `Saved/Maengel`, die JSON lässt sich direkt als Filmliste abspielen.
- **Mitspieler stehen nicht mehr ineinander** (`abstand`, ruhender Ball im Mittelfeld): 948 auf 157 Bilder unter 0,5 m in 60 Strecken.
- **Rettung auf der Linie** (`lin` in sim.js, Handy und PC, TUNE LINP 0.3): Wäre der Ball drin und ein Verteidiger kommt mit gestrecktem Bein noch an den Punkt auf der Torlinie, rettet er in 30 % der Fälle. Gemessen 0,25 je Spiel, echt etwa alle 4 bis 5 Spiele (Premier League: beste Teams rund 10 je Saison). Vorbild **Highlights 46** (eyeYpihfEzQ, Elversberg gegen Stuttgart, 12. Spieltag, 388 bis 394 s): Torwart klärt weit draußen zu kurz, Schuss ins leere Tor, Verteidiger steht auf der Linie. Dort auch: Torwart kommt beim Eins-gegen-eins weit raus (144 bis 150 s), Verteidiger kümmert sich um verletzten Gegner (342 s), Torschütze jubelt mit den Ersatzspielern an der Bank (495 bis 500 s).
- **Dritter Mann in der Schussbahn** (`SBNN`): hatte nie gewirkt, weil `V[2]` fehlte (NaN). Repariert, Standard bleibt 2, bis die Messung fertig ist.
- **Highlights 47** (okHt-vbFsSk, Leverkusen gegen Gladbach, 12. Spieltag): `frust5` (239,9 bis 243 s): Hände auf den Kopf, Arme nach unten schleudern, zusammenklappen, 2 s hängen, Hände auf die Knie, hochschauen. `paradejubel` (422 bis 428 s): Torwart bejubelt seine Parade vor der Ecke, Abwehr klatscht ab. Jubel auf den Fersen sitzend, Arme breit (28 bis 32 s).
- **Highlights 48** (sV4s2yrNqCs, Bayern gegen Paderborn, 12. Spieltag): Nach vergebener Chance stützt sich der Stürmer mit beiden Händen am Pfosten ab, Kopf unten (362 bis 365 s, noch offen). Fußblock des Torwarts seitlich am Boden (182,5 bis 184 s). Gestürzter sitzt erst, geht über die Knie hoch (386 bis 389 s).
- **Bengalos richtig:** kleine grellrote Punkte in Gruppen zu 2 bis 3, Fans darum rot angeleuchtet, graue Rauchsäule, danach Milchglas im ganzen Stadion. Aus Kamerasicht liegt Welt-X plus LINKS: Heimkurve also rechts, Gästeblock links hinten.
- **Kamera:** Liegt der Ball im Aus und keiner ist in der Nähe (Trinkpause), schaut sie zu den Leuten.
- **Zwei Trainer** (929, 930 mit grauem Haar und Handschuhen), Straßenschuhe, Jacke hängt nicht mehr am Kopfknochen (`JACKE` in beweg.py).
- **Haarfarben** nach Mannschaftsfotos verteilt (`HAARF`), Rothaarige nur noch rund 2 %.
- **Schlussszene** (`schluss` in api.js, `Szene::klatschen`, `Regie::schluss`): nach dem Abpfiff 31 s live weiter: Fäuste und Umarmung beim Sieger, `frust5/4/1` beim Verlierer, bis zu 5 Gegnerpaare klatschen ab, die Trainer gehen aufeinander zu und schlagen ein, dann stellt sich die Siegerelf in einer Reihe vor ihre Kurve und klatscht. Vorbild **Highlights 49** (higJfhZQaFs, Frankfurt gegen Bremen, 12. Spieltag, 369 bis 397 s): Trainerteam umarmt sich im Pulk, ein Bremer steht allein mit leerem Blick, Mannschaft Arm in Arm vor der Kurve. Offen: Arm in Arm und Hüpfen.
- **Winter** (`winter` in api.js, Maske `T_Aermel`, Regler `Aermel`, `AermelFarbe`, `Handschuh` in KP_Haut): lange Unterziehärmel in Trikotfarbe ab 11 Grad abwärts, Handschuhe ab 6 Grad. Die Hautkarten (UV) sind bei allen 20 Körpern gleich, eine Maske reicht.
- **Videobeweis auf dem PC** (`videobeweis` in api.js, Clips `ohr` und `durchsage`, Textband `VarText`): Hand ans Ohr, Text „Geprüft wird …", am Ende Bildschirm in die Luft malen, Durchsage ins Bügelmikrofon mit Text, Entscheidung zeigen. Die Strecke bricht während der Prüfung nicht mehr ab. Vorbild **Highlights 50** (meMUu73oaeg, Union gegen HSV, 12. Spieltag, 59,5 bis 71,5 s). Dort auch: Milchglas durch Rauch 168 bis 198 s und fast weißes Bild 322 s; Trainer nimmt ausgewechselten Spieler in den Arm und lacht (268 bis 276 s); Schütze springt dem Kollegen auf die Arme (389 s).
- **frust6** (Bauchlage, Stirn auf den Händen, 5 s, dann langsam hoch): nur wenn der Schütze im Lauf war und der Ball ruht. Vorbild **Highlights 51** (S8NYBjyBAkI, Leipzig gegen Mainz, 12. Spieltag, 414 bis 421 s). Dort auch: Verletzter geht gestützt zwischen zwei Betreuern vom Platz, Kopf gesenkt (249 bis 252 s), Spieler mit Gesichtsmaske (228 s).
- **Merke fürs Überblenden im Liegen:** Blickrichtung aus dem Becken ist im Liegen mehrdeutig, dann nach der Körperachse (Becken zu Kopf) ausrichten.
- **Mannschaftskreis vor dem Anpfiff** (`anpfiff` in api.js, Clip `kreis`, Kamera Art 4 auf die ganze Elf): 21,6 s vor dem Anstoß stehen beide Teams im Ring (11 Mann, 62 cm Abstand), Oberkörper nach innen, Arme um die Nachbarn; nach 10 s gehen sie klatschend auseinander und traben auf ihre Plätze. Vorbild j1MBIDAiPWQ (Manchester United, 22 bis 32 s). Die Uhr steht so lange auf 00:00.
- **Arm in Arm vor der Kurve** (`kette`, außen `kettel` und `ketter` mit nur einem Arm) am Ende der Schlussszene.
- **Ballannahme:** Der Fuß greift im Moment der Annahme das letzte Stück selbst zum Ball (`Koerper::greifen`). Treffer 74 auf 87 %, mittlerer Abstand 15 cm von Ballmitte zu Fuß, das ist Berührung.
- **Vor Umarmung und Abklatschen** schaut man sich 1,5 s vorher an, statt steif zur Kamera.

### PC-Programm und Handy, Nachmittag 30.12.2026 (15 bis 16 Uhr)
- **Keine Sprünge mehr** (`naht`, `raus`, `FRISCH`, `bild` in api.js): Schon gezeigte Bilder bleiben, neue Wege schließen weich an, höchstens 9,5 m/s. Drei Testspiele: Sprünge 29 auf 0, Nähte über 1 m 38 auf 0.
- **Zweiter Ball nach der Ecke** (`S.zb` in sim.js, Handy 1.99.66): Die Kopfballabwehr fliegt wirklich zum Schützen im Rückraum, vorher sprang der Ball bis 27 m. 24 Spiele: 2,63 Tore (vorher 2,79).
- **Rettung auf der Linie:** LINP jetzt 0.4, Ballhöhe höchstens 0,5 m.
- **Alle Szenen und Nur Tore** (`anfang`, `ausklang` in api.js): Mannschaftskreis mit Anstoß (nur Alle Szenen) und Schlussszene kommen jetzt auch dort, vorher nur bei Ganzes Spiel. 10 von 10 Testspielen sauber.
- **Nebel nach Bengalos:** Faktor .07 statt .20, sonst sieht man das Spiel nicht mehr.
- **Merke für Aufträge:** Zweite Zeile `# STILL 14` (erlaubte Stille in Minuten), sonst bricht der Wächter lange Filme nach 5 Minuten ab.
- **Zweikampf im Stehen** (`zweikampf` in api.js, Clips `blockst` und `gleit` aus `aktionen22.py`): Am PC war jeder gewonnene Zweikampf eine Grätsche. Jetzt nach der FIFA-Auswertung PMC2465246 (8572 Zweikämpfe): Anteil Grätschen seitlich 37, von vorn 31, von hinten 21 %, bei Fouls 25, 26 und 15 %. Gemessen 30 %. `gleit` ist die Grätsche aus vollem Lauf, danach rennt er sofort weiter.
- **Sicht des Torwarts** (`verdeckt`, `imWeg` in api.js): Steht jemand in der Sicht, sucht er mit einem Seitschritt (38 cm) die Lücke und springt 80 ms je Mann später ab. Quelle: Valkanidis u. a. 2020, doi 10.1371/journal.pone.0243287 (70 bis 90 ms später bei Mauer).
- **Freistoßkamera** (`freistoss` in api.js, Kamera Art 6): Ball, Mauer und Tor zusammen im Bild, auch beim Elfmeter.
- **Fertiges Programm ohne Editor:** Spieler, Fans und Stadionteile fehlten, weil `ScanPathsSynchronous` mit Zwang im Paket nichts mehr liefert. Jetzt nur im Editor einlesen (`Einlesen`), Figuren zusätzlich über den festen Pfad laden. Test immer bis ins Spiel laufen lassen, nicht nur bis zum Menü.
- **Kontakt im Zweikampf** (`hin` in api.js): Kontaktbild ist das, in dem der Verteidiger dem Ball am nächsten ist, die letzten Zentimeter (höchstens 95) geht er hin. Abstand Mitte: 1,2 bis 1,4 m auf 0,5 m.
- **Mehrfachwechsel:** Wer noch nicht vom Platz ist, bleibt im Bild, auch wenn das Spiel weitergeht (`satt`, `weg`). Größte Naht in drei Spielen 32 m auf 0,8 m.
- **Fertiges PC-Programm läuft ohne Editor** (Test 298, 16:37): Spieler, Fans, Tore, rund 50 Bilder je Sekunde. Paket 1,6 GB, gebaut in 2 Minuten.
- **Highlights 52** (DOFmTAze7wo, Köln gegen Leipzig 4:1, 13. Spieltag): Trainer immer vor der Bank mit sitzenden Ersatzspielern (76 bis 83 s), Trainerteam umarmt sich nach dem Tor im Kreis, beim späten Tor rennt die ganze Bank raus (519 bis 527 s), Verlierer sitzen mit Hand am Kinn oder Kragen über dem Mund (240 bis 249 s, 530 s). Torschütze Hände an den Kopf, dann zu zweit und zu dritt im Arm (150 bis 156 s).
- **Ersatzbank** (`BankBauen`, `BankSetzen`, `BankTakt` in KpPlatz, Clips sitz1 bis sitz4, sitzk, sitzz, sitzj aus `aktionen23.py`, `st.ersatz` in api.js): zwei Bänke bei 38,13 m vor der Bande, je sieben echte Ersatzspieler mit eigenem Gesicht und Nummer auf der Jacke, Dach und Sitze in Vereinsfarbe. Beim Tor springen sie auf, nach vergebenen Chancen zeigen oder klagen sie. Neue Jackenfiguren 931, 936, 913. Gerechnet wird nur, wenn die Kamera hinschauen kann.
- **Hautton je Körper** (`HAUT`, `ZIEL`, `hautton` in api.js): Regler ist Zielton durch gemessene Grundhaut (Median von `T_HautB_N.png`, linear). Vorher waren 30, 38, 205, 210 und 213 als dunkel eingestuft, haben aber helle Haut und wurden kreidebleich.
- **Bank im Bild:** Coachingzone ist Bank plus 1 m je Seite, der Trainer steht also immer vor seinen Leuten. Schnitt auf Trainer und Bank 9,2 s nach dem Tor.
- **Jubel an der Bank** (`bankx` in `nachTor`, `BankLauf` in KpPlatz, `st.ruhig = 2`): Schütze läuft zur Bank, fünf Ersatzspieler kommen ihm auf den Rasen entgegen, Umarmung im Pulk, vier Mitspieler dazu, danach joggen sie zurück. Vorbild **Highlights 53** (kzwVIBEnPxs, Paderborn gegen Elversberg 0:4, 13. Spieltag, 281 bis 288 s). Dort auch: Mitspieler steht mit ausgebreiteten Armen protestierend neben dem Gefoulten (55 bis 58 s), zwei Betreuer knien beim Verletzten (47 bis 49 s), danach versorgt an der Bank (61 s), Rauch im Stadion minutenlang, Hintertorkamera mit Fischauge.
- **Protest** (`protest` in api.js, Clip klageT): Nach Fouls mit Karte läuft in zwei von drei Fällen der nächste Mitspieler zum Liegenden und beschwert sich mit offenen Armen beim Schiedsrichter.
- **Traube** (`traube` in `nachTor`, `st.ruhig = 3`): nach wichtigen Toren (Abstand höchstens 1) fallen sich drei um den Hals, dann kommen bis zu fünf dazu, Arme über den Schultern. Vorbild **Highlights 54** (-lFef0UDLEk, Stuttgart gegen Union, 13. Spieltag, 244 bis 259 s). Dort auch: Rudel um den Schiedsrichter mit weggehaltenen Gegenspielern (205 bis 217 s, am PC noch offen), Kurve mit Schwenkfahnen als Zwischenbild (91 s).
- **Rudel** (in `protest`, api.js): bei Rot immer, bei Gelb in drei von zehn Fällen reden vier bis fünf Spieler beider Seiten auf den Schiedsrichter ein (klageT, schimpf), danach geht jeder auf seinen Platz.
- **Betreuer** (`st.arzt` in api.js, `BankArzt` in KpPlatz, Clips `arzt`, `sturz4` aus `aktionen24.py`): Bei Behandlungspausen (`S.treat`) bleibt der Gefoulte 26 s liegen, zwei Betreuer rennen von der Bank hin, knien 19 s neben ihm und gehen zurück. Rund einmal je Spiel, nur bei Ganzes Spiel. Die Strecke bricht so lange nicht ab.
- **Freudensprung** (`freu`) neben dem Jubelhaufen und beim Jubel an der Bank; **Ersatzmann brüllt aufs Feld** (`sitzr`) nach vergebenen Chancen.
- **Eckenkamera** (Kamera Art 7, `freistoss` in api.js): bei jeder zweiten Ecke 3 s tief hinter der Fahne, dann Totale. Vorbild **Highlights 55** (3GE5RCBD0tg, Bayern gegen Bremen, 14. Spieltag, 156 bis 161 s): fast auf der verlängerten Torauslinie, Fahne mittig, Schütze links mit gehobenem Arm, Tor im Hintergrund. Dort auch: Trainer in Lederjacke und Rollkragen (153 s), frierende Bank mit Mützen (440 s).
- **Eckenzeichen** (`eckzeichen` in api.js, Clip `armhoch` aus `aktionen25.py`): Vor jeder zweiten Ecke hebt der Schütze den Arm, dazu die Kamera hinter der Fahne.
- **Aufwärmen** (`Warm` in KpPlatz): ab der 20. Minute joggen je zwei Ersatzspieler (Nummer 8 und 9 der Bank) hinter der Torauslinie auf und ab, mit Pausen.
- **Hand ans Ohr** (`ohr` in `nachTor`): Auswärtstorschütze lauscht 2,5 s Richtung Heimkurve, dann Umarmung. Vorbild **Highlights 57** (-ttJMPt76Ms, Bremen gegen Hamburg, 10. Spieltag, 463 s). Dort auch: minutenlang Nebel im ganzen Stadion nach Pyro, Anzeigetafel im Rauch (247 s), Ersatzspieler im Leibchen beim Aufwärmen (529 s). **Highlights 56** (xXX_qv4h3OY, Frankfurt gegen Köln, 6. Spieltag): Auswechslung direkt vor der Bank (473 und 548 s).
- **Eckenkamera nur auf der Seite ohne Assistent** (Heimseite hinten links und Gastseite vorn rechts sind frei).
- **Pakettest 304** (18:08): fertiges Programm mit Bänken, 40 bis 55 Bilder je Sekunde bei Regen in 1080p. `KABINENPREDIGT_PC_STARTEN.cmd` startet jetzt das fertige Programm.
- **Bank mit festen Plätzen** (`Q.sitz` in api.js): Platz 0 bis 6 sitzen, 7 und 8 wärmen sich auf. Ausgewechselte setzen sich auf den frei gewordenen Platz, Verletzte und Rotsünder gehen in die Kabine, nach dem fünften Wechsel wärmt sich niemand mehr auf. Vorher rückten alle auf und die Bank leerte sich. Prüfer: /tmp/sitz.js (3 Spiele, alle Wechsel richtig).
- **Leibchen**: Wer sich warm macht, trägt ein Leibchen über der Jacke (gelbgrün, pink oder orange, je nachdem was sich vom Trikot abhebt).
- **Alter Ball rollt aus** (`RestBall` in KpPlatz): Nach dem Aus wurde der eine Ball zur Eckfahne versetzt, der alte verschwand mitten im Rollen (12 bis 15 mal je Spiel). Jetzt rollt er bis zur Bande und bleibt liegen, der neue liegt bereit.
- Offen: ein Kopfball mit 45 m/s in 257 (Seed 50, 27:17); üblich sind 12 bis 21 m/s.
- **Highlights 58** (WbjQ893SbRg, Stuttgart gegen Bremen 9. Spieltag): **enger Schuss auf jubelnde Fans** (275 bis 278 s, 9 m breit, nur 2 bis 3 s), Fahnen über dem Tor (300 s), Ecke mit beiden Armen oben (301 bis 307 s), Trainerteam beugt sich auf der Bank über ein Tablet (380 bis 386 s, offen), Nikolausmützen im Dezember.
- **Highlights 59** (zdjgPvTdVJ0, Hoffenheim gegen Schalke, 9. Spieltag): Torwart verletzt (209 bis 218 s), wird **von zwei Betreuern mit Tasche in Handschuhen vom Platz begleitet** (231 bis 236 s, offen), drei Mitspieler Arm in Arm beim Warten (228 s), Schütze in der Hocke mit Händen vor dem Gesicht (304 s), Torwart ballt nach der Parade beide Fäuste (118 bis 120 s, haben wir als `paradejubel`).
- **Fankamera** (Kamera Art 8 in `Regie`, `Kurve` in KpPlatz, Auswahl in `trainer` von api.js): nach zwei von fünf Toren 2,8 s in den Block der Torschützen statt zum Trainer.
- Film 309: Fankamera klappt, Block hüpft. Bei 9 m Bildbreite fallen hautenge Kleidung und durch die Haare stechende Mützen auf, deshalb 15 m. **Offen: Fanfiguren schöner machen** (weitere Jacken, Mütze ohne Haar darunter, Hauttöne wie im echten Stadion verteilen).
- **Highlights 60** (I9sMDRwWcIU, Paderborn gegen Frankfurt, 9. Spieltag): vor dem Anpfiff zuerst die Kurve mit Schals (20 bis 25 s), Block rund 15 m breit im Bild (292 s), Transparent (297 s), fünfmal die Weitwinkelkamera im Tornetz (146, 219, 266, 287, 418 s; nur in Zeitlupen, bei uns keine Wiederholungen).
- **Highlights 61** (xf2OWN9HELk, Freiburg gegen Union, 9. Spieltag): **Torwart hält den Ball links und winkt mit rechts die Abwehr raus** (79,5 bis 81,5 s), Union-Spieler kommt auf allen Vieren hoch (279 s), Trainer zeigt halb im Sitzen aufs Feld (281 bis 284 s), Schütze kniet mit der Stirn auf dem Rasen (349 s, haben wir als `frust6`).
- **Winken nach dem Fang** (`ww`, `wt` in KpLauf): nach zwei von drei sicheren Fängen hält der Torwart den Ball in der linken Hand und winkt 2 s lang.
- **Neue Zuschauer** (r4/fans3.py, Fans3.glb, Auftrag 310): weitere Jacken und Hosen, größere Mützen (vorher stach die Kopfhaut durch), Schal liegt auf der Jacke, dunkle Hauttöne 2 von 32 statt 10 von 32.
- **Kopfball-Deckel** in sim.js: Klärung auf den Nachschützen höchstens 20 m/s (vorher bis 48 m/s, wuchs mit der Entfernung).
- **Rückmeldung Jascha 30.12. 19:30 (Film Bochum gegen Heidenheim), alle vier Punkte bestätigt:**
  - **Rückpass in die Hand**: 4 von 6 Handaufnahmen im Spiel Seed 61 kamen nach Pass vom Mitspieler. Ursache: verspringt dem Torwart der Rückpass (`miscontrol`), galt er selbst als letzter Berührer. Jetzt merkt sich `S.rpG` den Rückpass, bis ein Gegner am Ball war. Prüfer: /tmp/rueck.js. Betrifft auch das Handy.
  - **Linienrichter** (nur PC) liefen auf der linken Angriffsseite. Jetzt immer rechts vom Angriff (welt x plus ist im Bild links!). Eckenkamera entsprechend umgestellt.
  - **Schiedsrichter** (`refMove`, Handy und PC): linker Halbraum statt falscher Diagonale (im Angriffsdrittel 97 statt 45 Prozent links), im Aufbau 13 bis 18 m vor dem Ball statt 12 m dahinter, vor dem Strafraum 5 bis 14 m dahinter. Beim Abstoß wartet er kurz vor der Mittellinie.
  - **Torwart**: eigenes Team am Ball länger als 0,7 s, dann normaler Stand und Gang statt Grundstellung (`ruhe` in Laeufer).
- **Highlights 62** (XHvzh_onKq4, Mainz gegen Bayern, 9. Spieltag): Schiedsrichter im Aufbau vor dem Ball, halb zentral (338 bis 344 s, 382 bis 386 s), bestätigt Jaschas Hinweis. Kapitäne diskutieren mit dem Schiri (202 s), Torwart wird am Boden behandelt (209 s), Schiri spricht mit dem Trainer an der Linie (254 bis 262 s, offen), Zuschauer in Decken und Mützen (322 s).
- **Fahnenzeichen der Assistenten** (`st.fahne` in api.js, `Fahnenarm` in KpPlatz): Abseits senkrecht, Einwurf schräg in Angriffsrichtung, Ecke schräg nach unten zur Fahne, Abstoß waagerecht. Einwurf nur auf der eigenen Seite. Prüfer /tmp/fahn.js.
- **Torwart am Fuß schneller** (TUNE GKD): freier Mann da, dann direkt (rund jeder fünfte bis dritte) oder nach 0,5 bis 1,2 s; ohne Druck lässt er freie Bälle am Fuß statt sie aufzunehmen. Haltezeit Mitte 1,0 statt 1,6 s. Direktpässe im Spiel: 17 Prozent aller Pässe, rund 12 Doppelpässe je Spiel (/tmp/direkt.js).
- **Highlights 63** (ctfaQ9jEUaw, Leipzig gegen Augsburg, 9. Spieltag, sieben Tore): fast jeder Jubel ist eine Umarmung zu dritt bis fünft (15 bis 21 s, 261 s), einmal Arme ausgebreitet an der Bande (404 s), Ausgewechselter wird vom Trainer abgeklatscht (433 s, offen), Schiri zeigt Richtung mit gestrecktem Arm (118 s, offen am PC), klatschende Fans zum Schluss (427 s).
- **Ballführer** (20:08 bis 20:45): dreht sich sofort in Laufrichtung (`amBall`, rückwärts 16 auf 2,5 Prozent), Aufdrehen kostet Zeit (`S.auf`, TUNE AUF), Steil-Klatsch 33 auf 38 je Spiel, steht nicht mehr mit Ball am Fuß (`treiben`, TUNE TRB, 36 auf 4 Prozent), sucht mit dem Kopf Mitspieler (`kopf`). Torwart steht je nach Gefahr und Entfernung tief oder locker (`tiefe`).
- **Schiri zeigt Richtung und Punkt** (`st.fahne` wer 2).
- **Keine Hütchen mehr, 16 Balljungen** (KpKinder.cpp; Handy `boyAt`): jeder hält einen Ball, wer wirft hat keinen, Nachbarn reichen weiter, der Nächste holt den alten.
- **Zuschauer in der Kurve** stehen 26 cm weiter hinten, Schuhe stachen durch die Banner.
- **Abstoß**: Torwart geht in die Knie und schleudert mit beiden Händen in den Fünfer (`schleuder`, Clip `fangt` vor und zurück, `zweihand` in KpLauf). Vorbild eFootball F9eOexpFULM 7:50 bis 7:58. Abrollen mit einer Hand und Einwurf über Kopf wieder entfernt (Jascha: sieht nach Einwurf und Abrollen aus). Langsames Hinlegen nur bei Führung.
- **Jaschas Ballgesetz** (30.12., 21:14): Ohne Berührung kein neuer Impuls, und der Ball bleibt nicht plötzlich liegen. Prüfer `kabinenpredigt_pc/pruefer/impuls.js SEED`.
  - Aus: eine einzige Flugbahn (`ausB` in sim.js) mit Reibung und Abprall an der Bande (`BANQ`), kommt nie von selbst ins Feld zurück. Modus `bande` abgeschafft (vorher rollten 30 Prozent der Bälle zurück).
  - `ballgesetz` in api.js: frei rollende Bälle werden nur langsamer (31 auf 2 Beschleunigungen je Spiel), beim Tritt startet der Ball dort, wo er lag, nach dem Tor fällt er am Netz herunter.
  - Aufheben: hingehen, bücken, greifen (`aufheben`, Clip `heben`), erst dann ist der Ball in der Hand. Vorher klebte er ab 3,6 m Abstand an der Hand.
  - Nasser Rasen: springt flacher und rutscht länger (nur PC, Bälle im Aus; im Spiel selbst noch offen für Ballphysik 2.0).
- **Zuschauer fangen** Bälle auf der Tribüne und werfen sie hinter die Bande zurück. Durch Bande und Mauer fliegt nichts mehr.
- **Balljunge**: Druckpass aus der Brust. Über die Bande: Ball drüben ablegen, beide Hände auf die Bande, seitlich drüber mit halber Drehung, Blick zum Feld, Ball aufheben.
- **Stillstand**: Laufweg 12,0 bis 12,3 km je Spieler, Stehen 7,5 auf 3,1 Prozent (`unruhe` in api.js, nur Bild). Premier League: 5,6 Prozent (PMC8228731).
- **Torwart hechtet nur so weit wie nötig** (`weite` in KpLauf): Der Clip flog immer bis 3,9 m, auch wenn der Ball 1,2 m neben ihm vorbeiging.
- BZ-Kritik an KA_19 bis 21 offen: Mitspieler beim Jubel stehen daneben, Ordner starr, ein Drittel dunkle Jacken auf der Tribüne.
- **Torwart sieht, dass der Ball vorbeigeht** (`sieht` in `aktionen`, api.js): mehr als 1,5 m neben oder 0,8 m über dem Tor, dann kein Hechten, sondern Schritte zur Seite, Blick zum Ball, danach in drei von fünf Fällen Hand hoch, Abwehr dirigieren oder klatschen. **Daueraufgabe von Jascha (22:04): weitere Animationen dafür nach und nach aus den Zusammenfassungen holen** (stehen und nachschauen, abwinken, in die Hocke gehen, Arme ausbreiten, zum Pfosten drehen).
- **Jubel**: sechs statt vier Mitspieler rennen in den Kreis, die übrigen kommen näher, klatschen und springen (Hinweis von BZ).
- Film 316 und 317: Schleudern mit beiden Händen, Ball aufheben, Balljunge über die Bande und Jubel sehen gut aus.
- Pässe: Der Ball rollt am Zielpunkt mit seinem Tempo weiter, wenn der Mitspieler noch nicht da ist (`RCP`), der Mitspieler geht hin. Passt zum Leitsatz.
- Offen: Freistoß mit neuem Ball (Mitspieler holt ihn beim Balljungen und passt kurz), halboffene Körperstellung vor der Annahme, Rasen treten und Stollen klopfen beim Zeitspiel.
- **BZ zu KA_23 (22:33), offen**: Im Jubelkreis steckt ein Bein im Knienden, Unterarme verschwinden im Trikot. Abstand der Ankommenden 15 bis 20 cm größer; Mitspieler links hält die Arme zu lange gleich.

## Ballphysik 2.0 (begonnen 30.12.2026, 23:05, von Jascha freigegeben; braucht kein Unreal bis zum Filmtest)
- **Fertig, noch nicht im Spiel**: `kabinenpredigt/ballphysik.js` (Flug mit Luftwiderstand und Drall, Aufprall mit Reibung, trocken/nass/Schnee, Rutschen und Rollen, Zielsuche `bpTritt`). Eichung: `kabinenpredigt_pc/pruefer/ballphysik_eichung.js`, alle Prüfwerte bestanden (Spannen aus FIFA-Prüfverfahren; Untergrenze 45 cm für nassen Rasen ist meine Annahme).
- **Befund 1**: Auf der Prüframpe rollt der Ball im Spiel bisher nur 2,4 m, echt sind 4 bis 10 m. Unser Rasen bremst zu stark.
- **Befund 2, Verstoß gegen Leitsatz 1**: In `ballPosAir` (sim.js, `b.ze`, TUNE KBH) hebt sich ein hoher Pass im Flug auf 2,05 m, wenn am Ziel ein Gegner näher als 3,2 m steht. Muss weg.
- **Befund 3**: Pässe sind Formkurven zwischen Start und Ziel (`x0..x1`, `T`, `h`), keine Flugbahnen.
- **Reihenfolge**: 1. lose Bälle, 2. flache Pässe, 3. hohe Pässe und Flanken, 4. Schüsse, 5. Ballannahme und Abpraller am Körper, 6. PC-Darstellung mit echtem Drall. Nach jedem Schritt Tore (2,7 bis 3,1), Passquote und `impuls.js` prüfen.
- **Rückmeldung Jascha 23:05, gebaut, noch ohne Filmtest**: Torwart wartet bei schnellen Abstößen meist neben dem Tor hinter der Torauslinie, Balljunge wirft aus rund 3 m; kurzer Pass nur 1,3 m Anlauf; neues Schleudern (`schwung` in KpLauf: ausholen an der Hüfte, Oberkörper dreht mit, durchschwingen); Ball dreht sich in der Hand nicht mehr (KpPlatz Tick). C++ in KpPlatz noch nicht übersetzt. sim.js danach noch nicht fürs Handy veröffentlicht, vorher Tore prüfen.
- **Filmtest 321/322 (23:22 bis 23:32)**: gut: Ball ruhig in der Hand, Abstoß neben dem Tor mit Zuwurf aus rund 3 m, Schleudern mit Schwung, Torwart holt den Ball selbst und hebt ihn auf (`o.f = 'fetch'` bei gk). Paket von 23:41 enthält alles davon.
- **Auftaktsprung** (`auftakt`, `hopp` in Szene): gebaut und im Paket, im Film nicht erkennbar (Torwart lief gerade einer Flanke entgegen). Beim nächsten Film: Schuss aus 16 bis 20 m, Kamera nah auf den stehenden Torwart.
- **Durch die Beine nach hinten stupsen** (Jascha 23:30; `o.snap`, TUNE SNP, `stups`): Ablauf gerechnet, noch nicht gefilmt und nicht im Paket. Ebenso `umTor` (Weg um das Netz herum). Jascha will viele verschiedene Varianten beim Abstoß.
- sim.js noch nicht fürs Handy veröffentlicht: Tore prüfen (vor SNP: 39 in 18 Spielen, also 2,2, zu wenige Spiele für ein Urteil).

### Nachtschicht 31.12.2026
- **Handy 1.99.68** enthält Schritt 1 und 2. Danach (noch nicht veröffentlicht):
- **Schritt 3 fertig** (`bpHoch`, TUNE BP5): hohe Pässe und Flanken sind echte Flugbahnen. Beim Tritt werden Tempo, Winkel und Drall festgelegt (Flanke Seitendrall 42 rad/s, langer Ball Rückdrall 24), danach wirken nur Luft, Drall und Schwerkraft.
- **Schritt 4 fertig** (BP6): Schüsse ebenso, Drall je Schussart (Schlenzer 48, Freistoß 45, Lupfer Rückdrall 34, Volley Topspin 12). **Verstoß gegen Leitsatz 1 gefunden und behoben**: Fehlschüsse verloren an der Torlinie 38 % Tempo auf einen Schlag. Jetzt behält der Ball genau sein Tempo.
- **Schritt 5 teilweise** (BP7, `cornerOut`): abgelenkte Bälle zur Ecke fliegen vom Kopf, Bein oder der Hand in einem Stück ins Aus. Vorher lagen sie nach einem Kopfball sofort am Boden. Lose Kopfbälle starten in Kopfhöhe.
- **Wetter** (BPW, `rasenVon`): nasser Rasen ist schneller und der Ball springt flacher, Schnee bremst.
- **Neu: Weitschuss über den herausgerückten Torwart** (`hebChance`, `simHeber`, TUNE HEB/HEBP). Vorbild Highlights 64. Treffer, Fehlschuss oder Parade folgen aus Streuung, Flugzeit und Rückweg des Torwarts.
- **Highlights 64** (m-a2pADfr8I, Dortmund gegen Elversberg, 9. Spieltag): 58 bis 64 s: Fábio Silva sieht den Torwart weit vorn und zieht aus der Mitte ab, der Torwart läuft schräg zurück und hechtet, Ball geht knapp vorbei. Danach Schütze: Hände auf den Kopf (53 s). 130 s: Gästeblock fast nur dunkle Jacken, dazu weiß-schwarze Schals. 170 s: Verletzter sitzt, eine Hand am Boden abgestützt, Mitspieler stehen mit Händen auf den Knien daneben. 225 s: nach Zweikampf liegen beide, der Gegner kniet und reklamiert sofort.
- **BZ-Kritik 00:27**: Publikum zu gleichmäßig (Lücken, Stehende, Gehende, Fahnen), Regenstriche zu lang und weiß (gekürzt, Deckung gesenkt, Film steht aus), Moment des Loslassens beim Schleudern schlecht lesbar.
- **FÜR DAS GESPRÄCH UM 7 UHR (Jascha 01:09, Text von Google):** Er möchte, dass ich darauf eingehe: 1. Motion Matching mit Epics kostenlosem Game Animation Sample statt Zustandsautomaten, 2. eigene C++-Ballphysik (Magnus, Absprung) plus Motion Warping, damit der Fuß den Ball genau trifft, 3. Raumaufteilung mit Influence Maps oder EQS, 4. Zuschauer über Niagara und VAT. Pro Punkt sagen: haben wir, haben wir anders gelöst, oder lohnt sich als Versuch.
- **Raus! (TUNE RAUS, `D.rausT` in `backLine`)**: Nach einer Klärung schiebt die Kette sofort an die Strafraumgrenze. Vorher gemessen: nach drei Sekunden nur 1,3 m weiter vorn. Vorbild **Highlights 65** (1gkYqZs-m7M, Köln gegen Leverkusen, 9. Spieltag, 47 bis 50 s, Kamera hinter dem Tor): rund fünf Meter in drei Sekunden.
- **Highlights 66** (FciZWk_p-Hs, HSV gegen Gladbach, 9. Spieltag, 3:1): 190 s Torwart steht breit, Hände vor dem Körper, geht dann mit beiden Händen nach oben zum hohen Ball. 362 s dichter Rauch, Spiel läuft weiter. 372 s Wechseltafel aus der Froschperspektive.
- **Abpraller (BP8, `abprall`)**: geblockte und abgelenkte Bälle springen nach dem Einfallswinkel vom Körper weg und behalten 30 bis 50 % Tempo. Vorher Zufallsrichtung mit festem Tempo.
- FINK 0,94 auf 0,90 gesenkt: über alle Messreihen mit der neuen Physik lagen die Tore eher bei 3,1 bis 3,2. **Handy 1.99.69** ist draußen (ohne RAUS).
- **FÜR DAS GESPRÄCH UM 7 UHR, Teil 2 (Jascha 01:12, wieder Google, Fotorealismus):** 1. feste Belichtung (EV100, Metering Manual), 2. Rauheits-Unterschiede auf Oberflächen, Megascans, Abnutzung am Rasen, 3. Lumen mit Virtual Shadow Maps und Hardware Ray Tracing, 4. leichtes Bloom, Vignette, Tiefenschärfe. Bei jedem Punkt nachsehen, was im Projekt wirklich an ist, und antworten.
- **FÜR DAS GESPRÄCH UM 7 UHR, Teil 3 (Jascha 01:18, letzter Google-Text):** MegaLights, markerloses Motion Capture aus normalen Videos (Beta in 5.9), MetaHuman Crowds und Mass Layered Animation für Zuschauer, Fog Screen Space Scattering, Accumulated Depth of Field, Substrate-Materialien (Rasen in Schichten). Dazu: bei Vorbildvideos auch Licht, Farbe und Rauheit messen, nicht nur Bewegung.
- **Gemessen (01:16), Rasenfarbe echt gegen Spiel:** echt (HSV gegen Gladbach und Köln gegen Leverkusen, elf Bilder) im Mittel rund 90/117/50, Spanne der Helligkeit 100 bis 132. Unser Film: 98/131/60, Spanne 74 bis 166. Die Mähstreifen sind also viel zu hart. Neu `r3/platz5.py`: halber Streifenkontrast und Abnutzung (Fünfer, Elfmeterpunkt, Laufweg der Assistenten).
- **Geprüft (01:22) für 7 Uhr:** Markerloses Motion Capture gibt es wirklich: Beta, kostenlos auf Fab, nur Windows, **ein Darsteller, feste Kamera** (https://www.3dart.it/en/unreal-engine-5-9-ai-agents-canvas-web-new-eula/, https://ludusengine.com/blog/unreal-engine-5-9-whats-new, Epic: https://dev.epicgames.com/documentation/metahuman/metahuman-5-8-release-notes-in-unreal-engine). TV-Zusammenfassungen gehen damit also nicht (Kamera schwenkt, viele Leute), aber **Jascha könnte sich selbst mit dem Handy auf einem Stativ filmen** (Jubel, Abstoß, Stupser). Fab und Lizenz muss er selbst bestätigen. MegaLights in 5.9 laut PCGH 10 bis 15 % schneller (https://www.pcgameshardware.de/Unreal-Engine-Software-239301/Specials/Unreal-Engine-59-veroeffentlicht-Uebersicht-der-neuen-Features-und-KI-Funktionen-1562349/). Im Projekt schon an: Lumen (GI und Spiegelungen), Virtual Shadow Maps, Hardware Ray Tracing, feste Belichtung, Bloom.
- **Highlights 67** (ABULrwQCTso, Bayern gegen Dortmund, 8. Spieltag, 2:2): 87 bis 90 s: Torwart kommt bis an die Strafraumkante heraus, wird umkurvt, wirft sich hinterher und hält den Ball seitlich vom Tor fest. 205 bis 214 s: Konter über 50 m in rund fünf Sekunden, Torwart liegt nach der Parade und bleibt kurz liegen. 144 bis 177 s: VAR mit geteiltem Bild, dann Durchsage.
- **Highlights 68** (JUN4wDW89EI, Frankfurt gegen HSV, 8. Spieltag): 383 s: Torschütze holt den Ball selbst aus dem Netz und rennt zurück. 564 bis 575 s: Torwart wird nach der Parade abgeklatscht, danach kniet er allein und ballt die Fäuste.
- **Highlights 69** (zlfKdrLQEtw, Schalke gegen Leipzig, 8. Spieltag): 141 s: Gefoulter liegt auf der Seite, Gegner steht mit dem Rücken daneben. 285 s: Trainer hält beide Hände ans Gesicht. 335 s: Spieler hält sich nach vergebener Chance am Pfosten fest.
- **Fehler gefunden und behoben**: `D.raus` hieß schon die Liste der Ausgewechselten (Trainerbank auf dem PC), dadurch Absturz in `trainer()`. Jetzt `D.rausT`. Nie auf dem Handy veröffentlicht.
- **Kamera**: sprang nach Schüssen vorbei zur Mittellinie, wenn kaum jemand am Ball war. Jetzt erst nach fünf Sekunden (`leerT`). **Nahaufnahmen** mit echter Kameraoptik (1 Zoll, Blende 2,8). **Ordner** drehen sich gelegentlich (`OrdnerTakt`). Torwart schimpft höchstens 3,2 s.
- **Handy 1.99.70** (01:52) mit RAUS. Tore mit dieser Fassung: 104 in 36 Spielen, also 2,9.
- **PC: echter Drall in der Anzeige** (`Dr` in KpPlatz Tick): Rückdrall und Seitendrall beim Tritt, in der Luft bleibt er erhalten, am Boden zieht ihn die Reibung ins Rollen. Film steht aus.
- **Film 328 (01:46)**: Tiefenschärfe mit echter Optik ist der größte Sprung der Nacht. Weitschuss über den Torwart sauber zu sehen, Kamera bleibt beim Tor.
- **Highlights 70** (B75fLtKeXlY, Leverkusen gegen Stuttgart, 8. Spieltag): 319 s: acht Mann jubeln am Zaun vor den eigenen Fans. 422 s: Trainer umarmt den Ausgewechselten. **Highlights 71** (WlPInfK7qpY, Bremen gegen Hoffenheim, 8. Spieltag): 82 und 130 s: Spieler redet mit offenen Händen auf den Schiedsrichter ein. 166 bis 178 s: vier Hoffenheimer umringen ihn. 358 s: Enttäuschter sitzt am Boden, Arme auf den Knien.
- **Kennzahlen gegen die echte Saison 2025/26 geprüft (02:00):** echt 3,24 Tore je Spiel in der Bundesliga (https://en.wikipedia.org/wiki/2025%E2%80%9326_Bundesliga), 2,93 in der 2. Liga (https://en.wikipedia.org/wiki/2025%E2%80%9326_2._Bundesliga). Schüsse je Mannschaft 12 bis 15, Pässe 414 bis 523, Fouls 8 bis 12, rund 35 % der Schüsse aufs Tor (https://www.statmuse.com/fc/ask/bundesliga-shots-per-match-average-by-team). Wir, 68 Spiele: 3,1 Tore, 27,4 Schüsse, 892 Pässe (82 %), 19,3 Fouls, 31 % aufs Tor. Passt, nur etwas zu wenige Schüsse aufs Tor.
- Weitschüsse über den Torwart kamen 0,4-mal je Spiel, viel zu oft. HEBP 0,1 auf 0,035 (Ziel etwa alle sieben Spiele). Noch nicht auf dem Handy.
- **Anteil Fernschüsse geprüft:** Premier League zuletzt 31,7 % mit direkten Freistößen (https://www.premierleague.com/news/4272809). Wir: rund 30 % mit Freistößen. Passt, nichts geändert.
- **Highlights 72** (rT-Z-I12XwI, Augsburg gegen Freiburg) und **73** (hXGyEGmlTgs, Elversberg gegen Mainz), 8. Spieltag: 577 s rote Fackeln direkt hinter dem Tor bei laufendem Spiel, danach zwei Minuten Rauch über dem halben Feld. 37 s Jubel: einer steht erhöht, drei davor. 374 s Torwart begräbt den Ball seitlich liegend unter sich.
- **Ball aus dem Netz holen** (`holFetch`, `outV.hol`, TUNE HOL): Wer nach dem eigenen Tor noch hinten liegt oder spät ausgleicht, rennt ins Netz, hebt den Ball auf, trägt ihn zum Mittelpunkt und legt ihn hin (rund 14 s). Auf dem PC bekommt er dafür seinen Weg aus der Simulation (`st.holer`, `nachTor(..., holer)`). Auch der geschlagene Torwart hebt den Ball jetzt sichtbar auf (`S.pk`, `kh`). Vorher schwebte der Ball dort ohne Hände.
- FINK steht jetzt auf 0,90. Reihen: 0,92 mit RAUS 3,27 Tore in 90 Spielen, 0,87 nur 2,47 in 36 Spielen. Ziel von Jascha 2,7 bis 3,1, echt 3,24.
- **Mannschaftsform gemessen** (`pruefer/form.js`, zwei Spiele): mit Ball 40 m lang und 52 m breit, echt 39,4 und 52,0 (https://journals.sagepub.com/doi/full/10.1177/17543371251392456). Gegen den Ball 37 m lang und 45 m breit, echt 35,2 lang, Spanne der Breite 35 bis 48 (https://pmc.ncbi.nlm.nih.gov/articles/PMC8805357/). Nichts geändert, passt sehr gut.
- **Falten im Trikot**: vier Reliefs `N_Falten_0..3` (aus `r5/falten.py`), Auftrag 331, geladen in `Anziehen`. Vorher war das Relief im Spiel glatt.
- **BZ hat gemessen (02:25)**, RTX 3060: Virtual Shadow Maps, Lumen Hit Lighting und MegaLights kosten dort Bilder und bringen kaum Sichtbares. Feste Belichtung passt nie für Mittag und Nacht zugleich. Tiefenschärfe lohnt sich.
- **Film 330:** neuer Rasen im Sonnenlicht sehr gut; nasser Rasen war blaugrau (118/136/148 statt dunkelgrün), Ursache Himmelsspiegelung → Glanz bei Nässe auf 36 % (`Nass2`, Auftrag 332), trocken `Nass` .20. Der Holer trug einen unsichtbaren Ball (`bImAus` blieb nach dem Netz an) → im Feld, im Netz oder in der Hand ist der Ball nie versteckt; aus dem Netz rollt er dorthin, wo er aufgehoben wird. Kamera: höchstens 11 m/s im toten, 27 m/s im laufenden Spiel.
- **Zuschauerfarbe gemessen:** echte Ränge fast grau (85/79/84 Gladbach, 87/79/72 Köpenick), unsere 85/98/131. Vereinsfarbe von 30 auf 20 % der Jacken, alles stumpfer, Schals um ein Viertel dunkler.
- **Highlights 74** (hxEc303YtKs, Gladbach gegen Paderborn, 8. Spieltag): 189 s nach vergebener Chance beide Hände in den Haaren, Kopf nach unten; 301 s Hände vors Gesicht. **Highlights 75** (NC7JqvssuC8, Union gegen Köln, 8. Spieltag): 88 bis 92 s Grundlinien-Solo, Querpass, Kopf an Kopf am Pfosten eingeschoben. Abendlicht: Rasen 92/121/50, also heller als am Tag (77/108/52). Damit Spieltag 8 komplett.
- **Misslungene Annahme (FTB):** der Ball sprang bisher mit festen 4 m/s in zufällige Richtung. Jetzt aus seinem Tempo (`verspringt`): 22 % rutschen durch, 40 % springen seitlich weg, 38 % zu weit vorgelegt. Scharfe Pässe sind schwerer zu verarbeiten (Mittel 9,7 m/s, `FTM`).
- **Haut gemessen** (Nahaufnahmen 7qej8dY2QK8): echt im Mittel 155/112/90, unsere 181/138/120. Hautton in `Gesicht` um 9/20/27 % (rot/grün/blau) gesenkt.
- **Highlights 76** (7qej8dY2QK8, Hoffenheim gegen Leverkusen, 7. Spieltag): 198 s nach Fehlschuss Hände auf dem Kopf, dreht sich langsam weg. 476 s nach Abpfiff einer mit nacktem Oberkörper (Trikottausch), einer mit Händen auf dem Kopf. 496 s: Trage mit sechs Sanitätern in Orange, quer über den Platz.
- **Highlights 77** (_gW8p--DAy4, Paderborn gegen HSV) und **78** (l-KDUWXaKMo, Leipzig gegen Elversberg), 7. Spieltag: 370 bis 376 s Siegtrainer umarmt den Stab, dann Faust in Richtung Kurve. 323 s Torschütze zeigt mit dem Finger nach oben, während er umarmt wird. 256 bis 271 s Leipzig: tiefer Ballgewinn, ein Pass hinter die aufgerückte Kette, 45 m Alleingang, Abschluss nach 14 s. 358 s Jubel: Hand ans Ohr oder Telefon-Geste. 388 s Trainer drückt den Ausgewechselten lange.
- **Film 331/333 (tc):** Ball in der Hand des Holers sichtbar, Weg aus dem Netz bis zum Mittelkreis gut. Fehler gefunden: (1) nach dem Tor lag ein zweiter Ball am Mittelkreis (`BallAus` hielt den Ball im Netz für ein Aus) → Netzbereich ausgenommen. (2) Torwart ging nach einem Schuss über das Tor durch Pfosten und Netz zum Balljungen → `torWand`/`torUm` in `steer`: Tor ist ein Hindernis, der Weg führt außen herum (vorher rund 3 Durchgänge je Spiel, jetzt 1 in 3 Spielen). (3) Nasser Rasen in Nahaufnahme immer noch blaugrau (125/145/146): Spiegelung bei flachem Blick → Glanz insgesamt x .30 (Auftrag 335). Zuschauer breiter und schmaler (.86 bis 1.24), kleiner und größer.
- **Highlights 79** (BAMQNwrdHOs, Köln gegen Schalke, 7. Spieltag): 209 bis 253 s tiefe Sonne, halbes Feld im Schatten der Tribüne. 238 s Wechselbank: vier Leute stehen beim Auswechseln, Tafel leuchtet grün.
- **Highlights 80** (ZHjC9938Obg, Freiburg gegen Bayern, 7. Spieltag): Flutlicht gemessen: Rasen 81/98/36 bis 86/103/41 (Köpenick 92/121/50), Ränge im Mittel 40/27/31, unserer 111/141/65 und zu helle Ränge → nachts 0,4 Blenden dunkler, Himmelslicht 26 auf 21. 204 s Torwart nach Gegentor dirigiert mit offener Hand, klopft sich die Handschuhe. 208 bis 211 s Schuss gegen Grätsche, Abfälscher.
- **Highlights 81** (XPXrASVI0qo, Stuttgart gegen Gladbach, 7. Spieltag): Jubel 231 bis 236 s: Arme weit nach hinten, Lauf zur Eckfahne, dort in die Hocke, der Erste hockt sich daneben. 474 bis 479 s: rutscht auf dem Hosenboden zur Eckfahne, Arme hoch, steht über ein Knie wieder auf. Beide Male kommt die Traube erst nach 3 bis 4 s.
- **Highlights 82** (B3Q_QvNXENc, Mainz gegen Bremen) und **83** (f78l4_kl4SM, Dortmund gegen Frankfurt), 7. Spieltag: 38 s einer kniet auf einem Knie am Ball und wartet auf den Freistoß. 55 bis 90 s Mauer bespricht sich eng (Bremen). 201 s Sonne: helle Tribüne, davor Rasen halb im Schatten. 209 s Dortmund: Rauch zieht übers ganze Feld, Spiel läuft weiter. 399 s nach Abpfiff klatscht der Torwart vor der Kurve mit den Handschuhen.
- **Highlights 84** (6iM6lQJvWpM, Augsburg gegen Union, 7. Spieltag): 6 bis 40 s tiefe Sonne, halbes Feld im Schatten, dazwischen helle Lichtflecken; 335 s nur noch ein Lichtfleck am Elfmeterpunkt. Übernommen: Sonnenhöhe zwischen 200 und 70 Minuten vor Sonnenuntergang von 36 auf 22 Grad. 283 s Hände vors Gesicht, Mitspieler legt den Arm um ihn. Damit Spieltag 7 komplett.
- **Highlights 85** (1U4txJ454fM, Gladbach gegen Hoffenheim, 6. Spieltag, Flutlicht): 192 s Gedränge um den Schiedsrichter mit offenen Händen, 311 s ganze Ersatzbank steht nach Tor am Rand. Nichts Neues zu bauen.
- **Highlights 86** (8_iQjYrIpWk, HSV gegen Stuttgart, 6. Spieltag): 38 bis 90 s Rauch der Fackeln liegt milchig über dem ganzen Feld, durchs Dach fallen einzelne Sonnenflecken; 247 s Verteidiger nach vergebener Kopfballchance Hände auf dem Kopf; 306 s Torschütze hält den Ball über den Kopf.
- **Film 336 (td):** nasser Rasen jetzt dunkelgrün, Flutlicht wie im Fernsehen, Torwart holt den Ball außen am Tor vorbei und rollt ihn ab. Tiefe Sonne war zu dunkel → Sonne schwächer, Himmel stärker, bis zu 0,95 Blenden heller (`Tief`). Holer hat Vorfahrt, andere weichen auf 1,12 m aus (Rückmeldung BZ).
- **Highlights 87** (7pmQVGLZ0hI, Schalke gegen Mainz), **88** (t2G1Hbsscjk, Bayern gegen Leipzig), **89** (xXX_qv4h3OY, Frankfurt gegen Köln), 6. Spieltag: 110 s Torschütze küsst beide Hände; 231 s Gegenspieler beugt sich über den Verletzten und hilft; 470 s einem mit Krampf wird das Bein gedehnt; 299 s Verlierer hockt in der tiefen Hocke, Hand am Rasen; 410 bis 450 s Hände vor dem Mund nach Fehlschuss. Flutlicht in München: Rasen gleichmäßig, Streifen kaum sichtbar.
- **LED-Banden wie im Fernsehen** (r4/banden.py, r143.zip, Auftrag 339, `LedTakt`): acht erfundene Partner mit eigener Schrift und feinem LED-Raster. Meist zeigt die ganze Seite einen Partner (62 %), sonst zwei im Wechsel oder vier. Alle 14 bis 26 s kippt das Motiv als schnelle Welle. Vorbild: jede Zusammenfassung (Reuter, Betano, Rewe).
- **Highlights 90** (oevK2M9SaB8, Bremen gegen Paderborn, 6. Spieltag): 19 bis 70 s Rasenlampen-artige Lichtstreifen der Sonne durch das Dach auf dem Feld. 265 s Trainer wirft beide Arme nach vorn. 401 s Hände gefaltet vor dem Mund.
- **Film 338 (te), tiefe Sonne + LED:** bisher bestes Bild, Totale wirkt wie Fernsehen (KA_40, KA_41). Belichtung bei tiefer Sonne noch 0,25 Blenden heller.
- **Leistung des fertigen Programms** (Test 337, 04:21): nur 26 bis 44 Bilder je Sekunde mit Tiefenunschärfe, nassem Rasen, Falten. Fürs Spielen deshalb 78 % Auflösung + TSR (Verlauf 100 statt 200) und sparsamere Unschärfe (`KpSpielmodus::BeginPlay`), Filme bleiben voll. Test 340 misst nach.
- Gegner stehen nicht mehr in der Jubeltraube (1,35 m Abstand), gefunden im Pakettest (7_Tor_09).
- **Handy (Kino) 1.99.75:** dieselben acht LED-Partner, ganze Seite meist ein Motiv, Wechsel alle 14 bis 24 s als Welle (`ledTakt`). Rasen von 73/116/65 auf 75/108/52 (gemessen am Fernsehbild, vorher zu blau).
- **Test 340 (04:44):** 78 % Auflösung bringt nichts (29 bis 44 Bilder je Sekunde), Bremse liegt woanders. Pakettest schreibt jetzt `ProfileGPU` ins Protokoll (Auftrag 342).
- Jubel: Torschütze ballt beim Warten die Fäuste (`jubelT`), statt dazustehen (BZ, 04:37). Regen bei Nacht heller (`Hell` 170).
- **Highlights 91** (KqEXGqROEA8, Elversberg gegen Augsburg), **92** (2gv5645W1vk, Leverkusen gegen Freiburg), **93** (3QmE-s7nPMU, Union gegen Dortmund), 6. Spieltag: 57 s Elversberg: Torwart liegt nach Tor bäuchlings, Kopf im Rasen. 446 s Leverkusen: fünf Mann jubeln dicht an der Bande mit den Fans, Fans strecken die Hände herunter. 317 s Union: vier knien um den Verletzten, Ärzte in Grün, Torwart kommt dazu; 381 s rote Fackeln, Spiel läuft weiter. Damit Spieltag 6 komplett. Nächste: 5. Spieltag (_SUFI3yb5bw, KL1FvJ-1vJQ, vyxeDH8yKfg, dmy1qQfAJqM, yW2ggte9gSo, hVJgFGywCio, KWZNuLsAT_0, uTRQXu9HAdw, mN81jRQfbm8), dann 4. und 3.
- **Highlights 94 bis 99** (5. Spieltag: _SUFI3yb5bw Union gegen Elversberg, KL1FvJ-1vJQ Augsburg gegen Bayern, vyxeDH8yKfg Leipzig gegen Frankfurt, dmy1qQfAJqM Freiburg gegen Schalke, yW2ggte9gSo Hoffenheim gegen HSV, hVJgFGywCio Dortmund gegen Bremen): Union und Hoffenheim zeigen genau unsere tiefe Sonne (Rasen im Schatten dunkel, Sonnenstreifen gelbgrün) = Bestätigung. Augsburg 337 s: Schütze läuft mit dem Ball unterm Arm zurück = unser Ballholer. Leipzig 95 s: Jubel mit Luftballon. Freiburg 397 s: Gegner hilft dem Liegenden hoch. Offen vom 5. Spieltag: KWZNuLsAT_0, uTRQXu9HAdw, mN81jRQfbm8.
- **Highlights 100 bis 102** (KWZNuLsAT_0 Mainz gegen Leverkusen, uTRQXu9HAdw Paderborn gegen Stuttgart, mN81jRQfbm8 Köln gegen Gladbach): 5. Spieltag komplett. Köln: Sonne fällt in vielen Streifen durchs Dachtragwerk aufs Feld (236 bis 410 s), 0 s ganze Kurve im roten Rauch, 140 s Gefoulter kniet mit erhobenen Armen, 198 s Fans springen mit Fäusten. Paderborn: halbes Feld dunkel, harte Kante, sonst wie bei uns. Nächste: 4. Spieltag (iKD_u-LEuog, i4G8CfFohzk, j49WFzpGn78, ALOFKVp-NRM, ZD_VrbNGQ1k, qvZrazxbh-4, j_PL5RToysE, ojXVM4xRXI0, m-BiU_NEcZo), dann 3.
- **ProfileGPU (05:00):** 21 bis 25 ms je Bild, davon 4 bis 5,6 ms Strahlenbäume (RayTracingDynamicGeometry) nur für bewegte Figuren, 3 bis 4 ms GPUSkinCache, TSR nur 1,4 ms. → `SetVisibleInRayTracing(false)` an allen Figuren.
- Linienrichter steht bei Ecken auf seiner Seite 2,4 m hinter der Torlinie (BZ, 04:58). Sonnenkante bei tiefer Sonne weicher (Lichtquelle 1,9 Grad).
- **Highlights 103 bis 106** (4. Spieltag: iKD_u-LEuog Leverkusen gegen Leipzig, i4G8CfFohzk Frankfurt gegen Freiburg, j49WFzpGn78 HSV gegen Köln, ALOFKVp-NRM Paderborn gegen Hoffenheim): 33 s Leverkusen: Gefoulter liegt, Mitspieler hebt beide Arme zum Schiri. 73 s zwei Betreuer führen den Verletzten vom Platz. Frankfurt 183 s Jubel: einer steht, vier sitzen und knien davor. Noch offen: ZD_VrbNGQ1k, qvZrazxbh-4, j_PL5RToysE, ojXVM4xRXI0, m-BiU_NEcZo, danach 3. Spieltag.
- **Highlights 107 bis 111** (4. Spieltag: ZD_VrbNGQ1k Schalke gegen Elversberg, qvZrazxbh-4 Bremen gegen Augsburg, j_PL5RToysE Bayern gegen Union, ojXVM4xRXI0 Gladbach gegen Mainz, m-BiU_NEcZo Stuttgart gegen Dortmund): 335 s Schalke: Gefoulter liegt mit beiden Händen in der Luft, Gegner springt drüber. 315 s Bayern: Torwart klatscht nach dem Tor am eigenen Kasten beide Mitspieler ab. 26 s Gladbach: Jubeltraube, einer hängt am anderen, Arme um den Kopf. 562 s nach Abpfiff Klatschen über dem Kopf. 4. Spieltag komplett. Nächste: 3. Spieltag (To_6QkoxS4M, TIGtXjzmy0c, ZKM7DkrlmU0, yiKfjhCd9v0, EbcMg2wuCBU, Vm3L3Xepa3g, Vd2VyIcS52I, nQzjKjNeFRg, W7MqlLM9yW8), dann 2. und 1.
- **Film 344 (tg), Sonnenflecken:** Dach lässt zwischen den Trägern Sonne durch (Auftrag 345: `S_Glasdach`, `S_Dachaussen`, `S_Blech` maskiert, `ShadowReplace`, Muster aus Weltposition, nur die vorderen 12 m). Sieht aus wie Augsburg/Köln. KA_42, KA_43 = bestes Bild der Nacht.
- **Test 343:** Figuren ohne Strahlenbäume: 36 bis 50 statt 29 bis 44 Bilder je Sekunde. Fürs Spielen Lumen eine Stufe niedriger, Wolken aus (sieht man im Stadion nicht).
- **Highlights 112 bis 114** (3. Spieltag: To_6QkoxS4M Freiburg gegen Gladbach, TIGtXjzmy0c Augsburg gegen Leverkusen, ZKM7DkrlmU0 Dortmund gegen Paderborn): Freiburg: pralle Sonne, helle Hälfte fast weiß, dunkle Hälfte sehr dunkel, Kante gerade. Augsburg 441 bis 457 s Lichtviereck mitten im Schatten vor dem Tor. Dortmund 303 s Trinkpause im Halbkreis um den Trainer. Offen: yiKfjhCd9v0, EbcMg2wuCBU, Vm3L3Xepa3g, Vd2VyIcS52I, nQzjKjNeFRg, W7MqlLM9yW8, dann 2. und 1. Spieltag.
- **Test 346 (05:32), fertiges Programm:** am Tag 56 Bilder je Sekunde (vorher 35 bis 44), 15,4 bis 17,3 ms je Bild. Gebracht haben: Figuren ohne Strahlenbäume, Lumen eine Stufe niedriger, Wolken aus. Abends mit vier Fluterschatten noch ungemessen. Aktuelles Paket: 05:26.
- **Highlights 115 bis 117** (3. Spieltag: yiKfjhCd9v0 Köln gegen Bremen, EbcMg2wuCBU Hoffenheim gegen Stuttgart, Vm3L3Xepa3g Leipzig gegen HSV): Köln 254 s Enttäuschter stützt sich auf Hände und Knie. 356 s Faust nach Tor in Richtung Kamera. Leipzig 434 s Luftballon-Jubel (derselbe Spieler wie am 5. Spieltag, also ein persönlicher Jubel). Offen: Vd2VyIcS52I, nQzjKjNeFRg, W7MqlLM9yW8.
- **Film 347 (th), KA_44:** Torschütze läuft mit breiten Armen, bleibt stehen, nimmt die Arme hoch, dann echte Umarmung mit fünf Mann. Paket 05:47 enthält das. Test 348 (Starkregen, altes Paket): 42 bis 53 Bilder je Sekunde.
- **Vergebene Chance (05:50):** Reaktion hängt jetzt an der Entfernung: unter 14 m immer, bis 19 m acht von zehn, bis 26 m vier von zehn (vorher sieben von zehn, nur bis 19 m).
- **Highlights 118 bis 120** (3. Spieltag: Vd2VyIcS52I Mainz gegen Frankfurt, nQzjKjNeFRg Elversberg gegen Bayern, W7MqlLM9yW8 Union gegen Schalke): Mainz 110 s Torwart nach Gegentor beide Hände hinter dem Kopf, 404 s Einwerfer trocknet den Ball am Trikot. Elversberg 404 s Hintertorkamera flach, Torwart streckt sich. Union 181 s Gefoulter sitzt, Hände vors Gesicht; 239 s Linienrichter Fahne senkrecht. 3. Spieltag komplett.
- **Highlights 121 bis 124** (2. Spieltag: hYAwPapVq98 Frankfurt gegen Augsburg, bvvarb8o2OA Stuttgart gegen Köln, _9TKyI-XQck Leverkusen gegen Union, mb2uSAdIa60 Bremen gegen Leipzig): Frankfurt 228 s Torwart wischt die Handschuhe am Handtuch ab, 321 s Torwart lacht ungläubig, Hände auf dem Kopf. Stuttgart 182 s nach vergebener Chance am Pfosten festhalten und nach oben schauen; 623 s Köln holt nach dem Anschluss den Ball selbst aus dem Netz. Bremen 143 s Verletzter geht zwischen zwei Betreuern raus. Offen 2. Spieltag: TnAl0CgFCT8, 0rpTKkexjJo, W7ZRDpGT-Nk, K07yiLqpgIE, 6_Jw6J29es0. 1. Spieltag: CzSF9g2ZkiE, b-Ywca3up30, mzf8ALzahCE, 5-T0hmIDNxw, aH4AEq-bJVM, KaaXs98Lo2E, -o8KVN13opg, XnepFUB3kRE, CWjBCNxr6oc.
- **Highlights 125 bis 129** (2. Spieltag: TnAl0CgFCT8 Paderborn gegen Freiburg, 0rpTKkexjJo Schalke gegen Bayern, W7ZRDpGT-Nk HSV gegen Mainz, K07yiLqpgIE Hoffenheim gegen Dortmund, 6_Jw6J29es0 Gladbach gegen Elversberg): Paderborn 124 s Torwart bleibt nach dem Gegentor sitzen und schaut dem Ball nach; 167 s Mauer mit Spieler dahinter am Boden. Schalke 285 s zwei Verteidiger reden Stirn an Stirn. Hoffenheim 93 s Einwechselspieler bekommt am Klemmbrett vier Sekunden Anweisung. Gladbach 290 s Mitspieler hilft beim Schuh. HSV 466 s Lichtstreifen durchs Dach. 2. Spieltag komplett.
- **Highlights 130 bis 138** (1. Spieltag: CzSF9g2ZkiE Elversberg gegen Leverkusen, b-Ywca3up30 Union gegen Frankfurt, mzf8ALzahCE Mainz gegen Paderborn, 5-T0hmIDNxw Leipzig gegen Gladbach, aH4AEq-bJVM Köln gegen Hoffenheim, KaaXs98Lo2E Bayern gegen Stuttgart, -o8KVN13opg Dortmund gegen HSV, XnepFUB3kRE Augsburg gegen Schalke, CWjBCNxr6oc Freiburg gegen Bremen): Leipzig 339 bis 466 s zwei schräge Lichtbalken quer über das Feld, genau wie unsere Sonnenflecken. Köln 437 s Anzeigetafel dreimal TOR. Bayern 438 s Torwart zieht einem Verteidiger mit Krampf das Bein durch. Mainz 257 s Verletzter wird von zwei Leuten rausgeführt. Freiburg 575 s Rudelbildung. **Damit sind alle 14 Spieltage der Playlist (126 Spiele) in Übersicht durchgesehen.** Übersicht heißt 30 Standbilder je Spiel, einzelne Szenen dann genauer.
- **Tore nachgezählt:** aktueller Rechenkern, 68 Spiele: 2,75 Tore je Spiel, 25,6 Schüsse. Die 2,22 von vorhin waren Zufall.
- **Auftrag 349 (06:28), KA_45:** Beton, Blech und dunkle Teile der Tribüne haben gerechnete Platten (2,5 m), Flecken und Fugen (Vorlage: Boden-Code von Bügel zu!, Schalter `Platten`). Vergebene Chance: Schütze Hände auf dem Kopf, Ersatzbank reagiert. Noch schwach: Ersatzspieler auf der Bank wirken steif, einer hockt halb in der Luft vor seinem Hintermann.
- **Paket 06:33** (1736 MB) enthält alles bis hier. Test 350 läuft.
- **Test 350 (06:38), Paket 06:33:** Sonne am Tag, 45 bis 57 Bilder je Sekunde (15,9 bis 18,4 ms), kein Absturz, sauber beendet. Abends mit vier Flutern weiterhin ungemessen.
- **31.12. Vormittag, ohne PC (08:05 bis 08:52):**
  - **Schwerer Fehler gefunden und behoben (1.99.76, 08:22 live):** Seit 1.99.72 konnte der Torwart hinter dem Netz hängen bleiben (`torWand`/`torUm`). Das Spiel lief dann minutenlang als endloses Passen ohne Wirkung weiter (2827 Pässe, 72 angekommen). `torUm` neu, Prüfer `tortest.js`: vorher hingen 17 % aller Zufallswege am Tor fest, jetzt 0 von 200.000. Dazu Notbremse `_wz`: nach 1,5 s am Netz kommt jeder frei. Suchprogramm für eingefrorene Lagen: `fest.js`. **Das PC-Paket von 06:33 hat den Fehler noch.**
  - **Verletzte verschwinden nicht mehr:** `injure` stellt den Wechsel in die Warteschlange, er humpelt bis zur nächsten Unterbrechung, setzt sich, wird behandelt (`liegenbleiben`, `S.treat.nf`), dann erst Wechsel. **Krämpfe** ab Minute 70 bei müden Spielern (`KRF`, `KRK`), nächster Mitspieler hilft (`S.treat.h`), danach 92 % Tempo oder Wechsel.
  - **Wechsel:** Innenverteidiger waren die meistgewechselten Spieler (28 von 106). Jetzt nach Müdigkeit und Position (`WBIAS`), Gelb ist kein automatischer Wechsel mehr.
  - **PC-Clips** `krampf`, `dehnen`, `wehtun` (`mocap/aktionen26.py`), Ablauf `bodenpause` in api.js. Auftrag 351 filmt beides.
  - **Laufen (großer Fund):** Alle Laufschleifen hinkten: linker Fuß 2,2 m/s, rechter 3,8 m/s nach hinten bei 3,1 m/s Lauftempo, der Standfuß rutschte also bei jedem Schritt. `aktionen27.py` verzerrt nur die Zeit, bis beide passen, und setzt beide Füße wirklich auf den Rasen. Seitschritt jetzt echte Aufnahme (CMU 69_44) statt Treten auf der Stelle. `hueftdreh`: Beine zeigen in Laufrichtung, Oberkörper bleibt beim Ball. Standfuß wird auch ohne Vorlage erkannt und festgehalten. Messung (`cpp/mm`, 40 Szenen): Rutschen 0,53 auf 0,33 m/s, Anteil über 0,5 m/s 33 auf 18 %. Noch nicht in Unreal gesehen.
  - Netz schwingt länger nach (`beule`, Dämpfung 4,2 auf 2,1).
  - **Bewegung aus normalem Video lesen, ganz ohne PC und ohne Unreal-Plugin (09:00):** `pose/lesen.py VIDEO AUS.npz` (BlazePose heavy, Apache 2.0, läuft hier auf der CPU mit rund 14 Bildern je Sekunde), `pose/koerper.py` macht daraus eine Aufnahme für unser Skelett (Pixel zählen in der Bildebene, Tiefe aus festen Knochenlängen, Neigung aus dem ruhigen Stehen). Geprüft an vier eigenen Clips mit bekannter Wahrheit: im Mittel 9 bis 12 cm Abweichung je Gelenk, in der Bildebene 4 bis 7 cm, am Boden sitzend schlechter (19 cm). Mit echtem Video noch nicht getestet, das macht Jascha gegen 16 Uhr.
  - **Motion Matching im Spiel ausprobiert (09:14):** läuft in KpLauf mit 13.000 Bildern echter Aufnahmen, 0,45 statt 0,15 ms je Bild. Beim Gehen etwas weniger Rutschen, aber die CMU-Leute gehen mit hängendem Kopf und krummem Rücken, bei Tempo über 2 m/s fehlen Aufnahmen und es rutscht mehr. Deshalb nicht eingebaut, liegt in `cpp/mm/mmversuch`. Mit besseren Aufnahmen neu versuchen.
  - **Müdigkeit:** wer unter 86 % Kraft hat, reagiert später (`KRM`, `KRS`), Abschluss leidet nur halb (`FITK`). Rückstand: ab Minute 50 mehr Risiko. Grund: in der zweiten Halbzeit fielen zu wenige Tore (46 %, echt rund 55 %).
  - **Messung Attribute (je 24 Spiele, eine Elf bekommt +12):** Zweikampf/Stellung +1,0 Tore, Torwart +0,75, Kopfball/Sprung/Kraft +0,8, Tempo +0,6, Abschluss +0,4 bei gleichen Chancen, 30 % weniger Kraft beim Gegner +1,5, Platzverweis ab Anpfiff +1,3. Tiefes Mauern: 0,5 xG weniger. Alles zieht in die richtige Richtung.
  - **Endstand Tore:** 2,86 je Spiel (90 Spiele), 0 eingefrorene Lagen in 244 Spielen. Dafür `KRS` .0015, `FINK` .87. Wechsel: ST 25 %, Flügel 29 %, IV 9 % (vorher 26 %).
  - Live: 1.99.76 (08:22), 1.99.77 (11:20), 1.99.78 (Krampf auf dem Handy: Knien bis zum Ende der Behandlung, `P.nfK`).
  - **Tornetz zu auffällig (Jascha 11:45), Auftrag 351 vorbereitet:** Vergleich mit Köln gegen Leverkusen (118 bis 122 s): im Fernsehen liest man die Banden klar durchs Netz, bei uns lag ein grauer Schleier davor. Ursachen: `M_Schleier` deckt in der Ferne 20 %, Schnüre 7,2 mm dick (echt 3 bis 5 mm) und fast weiß. Neu: Schleier 2,4 %, Schnur 3,6 mm, dunkler und matter. Film mit Tor, Krampf und Verletzung hängt am selben Auftrag.
  - **Tornetz in Vereinsfarben (Jascha 11:50), 1.99.79:** `netzVon(c)` in match.js liefert [Farbe, Farbe2, Muster] (0 einfarbig, 1 Brustring, 2 Streifen, 3 Hälften). VfB fest: weiß mit rotem Ring. Ab der 3. Liga Vereinsfarben, darunter weiß. Selbst wählen: Vereinsprofil → Verein → Tornetz (`c.nz`). Handy geprüft. Unreal: `NetzStoff` in KpPlatz.cpp, Materialteil in Auftrag 351, noch nicht gesehen.
  - **Plan ohne PC bis 1.1., 15 Uhr:** 1 Videos von Jascha auswerten (Bank, Jubel, Trainer), 2 Ersatzbank lebendig, 3 Übergänge und Fußgleiten weiter senken, 4 Laufwege/Raumdeckung messen und bessern, 5 mehr Tore in Hälfte zwei (echt rund 55 %, wir 49 %), 6 Dauertest über mehrere Saisons, 7 Paket für den PC schnüren. PC am 31.12. ab 18 Uhr aus, wieder am 1.1. nachmittags.
  - **Handyvideo einlesen (12:00):** `lesen.py` bringt jedes Video zuerst in Form (Drehung, HEVC, schwankende Bildrate, 4K). `koerper.py`: `sprung` erkennt Sprünge an der festen Kamera (Test 30 und 15 cm, gemessen 30 und 14), `sohle` stellt die Füße flach (vorher stand die Figur auf Zehenspitzen). Probe mit nachgestelltem Handyvideo: 10 cm mittlerer Fehler, 4 cm in der Bildebene. Echtes Video steht noch aus.
  - **Tore nach der Pause, Messung 12:00 bis 13:05 (noch NICHT aktiv, Schalter mit alten Werten eingebaut):** je 53 bis 60 Spiele. Anteil Chancen (xG) in Hälfte zwei: heute 44 %, müde Spieler reagieren später (`KRS` .0035, `KRM` 90) 47 %, dazu spätere Mauertaktik (`PKA` 87, `PKB` 86, `PRK` 85) 45 %, dazu waches Abtasten in den ersten 20 Minuten (`ABT` .12) 49 %. Echte Tore schwanken zu stark für ein Urteil (46 bis 50 %). Schnitt steigt auf 3,15 (Ziel 2,7 bis 3,1): `FINK` rund .82 nachziehen, Mauertaktik einzeln prüfen, dann mindestens 150 Spiele. Werkzeug: /tmp/hz (c.js, hz.py).
  - **Jaschas erstes Video (14:17) klappt:** Hochkant filmen ist richtig. `handlesen.py` (MediaPipe Hands) erkennt Fäuste und Handflächen, `koerper.py` nimmt Beinlängen aus dem Stand, richtet Kopf und Kamera aus. Videos und Bilder von ihm bleiben hier und kommen NICHT ins öffentliche Repo, nur die fertigen Bewegungen.
  - **Bewegungen von Jascha (31.12., 14:17 bis 16:21), Schnittliste.** Originale in /mnt/user-data/uploads, NICHT ins Repo. Zeiten in s:
    - v2 (1000104486): Bank, Jubel: sitzen 12, denken 16, Tor 20,5 bis 29, hinsetzen 30
    - v3 (…4490): Trainer sitzend 9 bis 82: Uhr 18, Arme verschränkt 22, Hand am Kinn 30, Co-Trainer 38 und 68, Beine übereinander 56; Ärger sitzend 95 bis 101, 105 bis 111, 115 bis 121; Anweisungen stehend 125 bis 180; Ärger stehend 187 bis 194, 199 bis 206, 211 bis 215, 223 bis 227
    - v4 (…4493): Spieler: Chance vergeben 11 bis 16, 20 bis 25; Jubel 33 bis 40, 48 bis 51, 57 bis 62; Beschwerde 76 bis 91; verschnaufen 102 bis 115; Schuh binden 131 bis 138
    - v5 (…4495): Abklatschen mit Umarmung 9 bis 13, 17 bis 20; abklatschen und loslaufen 25,5 bis 27, 33 bis 34,5
    - v6 (…4506): Stoff: Drehung 8 bis 23, joggen 25 bis 38 und 49 bis 52, Stopp 52, Schultern 55 bis 60
    - v7 (…4509): Schiri: Pfiff 7, 12, 17; Gelb aus Brusttasche 25 bis 29, Rot aus Hose 35 bis 38, Fingerzeig 53 bis 56, Vorteil 80 bis 82, Elfmeter 93, VAR-Rechteck 106 bis 109
    - v8 (…4513): Torwart: Auftaktsprünge 4 bis 24, Mauer 34 bis 47, anschreien 59 bis 62, **Knien = Ärger nach Gegentor** 66 bis 74, 76 bis 80, 88 bis 97; Parade liegend 107 bis 112; Fangen und Drüberlenken 132 bis 143; Ausfallschritt 161
    - v9 (…4515): Auftaktsprung mit Abdruck 5 bis 7, 10 bis 12, 17 bis 19, 22 bis 24; Ecke: dirigieren 28 bis 34, Arme hoch 37 bis 39, Position und Sprung zum Kopfball 39,5 bis 42
  - **Regeln:** Torwart jubelt nie auf Knien, außer nach gewonnenem Elfmeterschießen. Vor der Ecke dirigieren nur bei ruhendem Ball; Landung des Auftaktsprungs = Ballkontakt des Gegners.
  - **Trikot nach Jaschas Fotos:** Ärmel zwei Drittel Oberarm, 1 bis 2 Finger Luft; Saum Hüfte, Seiten gerade; vorne glatt, hinten Querfalten im Hohlkreuz; Arme hoch: Saum eine Handbreit höher; Drehung: Falten an Achsel und Brust; Sitzen: Stoff staut sich, Hose rutscht hoch. Laufband erst am 1.1.
  - **Aus Jaschas Videos sind 45 Bewegungen geworden (31.12., 17:40), noch nicht in Unreal gesehen.** Kette: `lesen.py` → `handlesen.py` → `koerper.py` → `roh28.py` → `aktionen28.py` (`live_alles28`, 22145 Bilder, 119 Aktionen) → `export_bin.py` (neues Format KPB2, 16 Bit, 23 statt 44 MB).
    - Bank: `sitz5` bis `sitz9` ruhig, `sitzu` Uhr, `sitzw`/`sitzo` reden, `sitzx1` bis `sitzx3` Ärger, `sitzj2` Jubel. `Ruhig()` in KpPlatz.cpp: jeder wechselt für sich.
    - Trainer: `anweis2` bis `6`, `uhrT`, `klageT2/3/5`, Auswahl `VA` in api.js. Spieler: `frust7/8` nach vergebener Chance, `puste1/2`, `schuh` bei langer Pause (`eigenes` in api.js).
    - Torwart: `kniet1` bis `3` nach Gegentor (drei von vier), `dirig` vor der Ecke, `mauer` vor dem Freistoß. Schiri: `karte_g`/`karte_r` ersetzt (Brusttasche, Hose), `raus` nach Rot.
    - Gebaut, aber noch nicht eingesetzt: `pfiff1/2`, `vorteil`, `elfer`, `varz`, `schrei`, `jubs1/3`, `beschw`, `eckhop`, `hopp1/2`, Abklatschen mit Umarmung.
    - Gelernt: Neigung der Kamera nur aus Schulter- und Hüftlinie, Rest der Vorlage als Scherung (sonst kippt der Rumpf zur Seite). Hinterer Fuß steht im Bild höher, gehört aber auf denselben Boden.
  - **Trikotschnitt nach Jaschas Fotos (18:00), Auftrag 352 vorbereitet:** Figuren `L69_*` (21 Körper) aus `r5/figur.py`: Seiten fallen gerade (Saum nie weiter als die Brust), Ärmel liegen an, Halsausschnitt enger, Saum hinten nicht mehr so lang, Kragen und Saum folgen genau dem Stoff. `SCHNITT=1` stellt den alten Schnitt her. `Finde` nimmt L69 vor L68. GLB liegen in outputs/figuren69 (einzeln übertragen, je unter 18 MB, dorthin wo die A_L68_*.glb liegen).
  - **Tore nach der Pause gelöst (1.99.80):** eine müde Abwehr steht nicht mehr so eng (`MGT` 1.15, `MGB` 87 in sim.js: mittlere Kraft der verteidigenden Feldspieler wirkt auf die Verwertung). 141 Spiele: 51 % der Tore nach der Pause (vorher 49), Viertelstunden 15/15/18/14/15/22, 2,85 Tore je Spiel. Die Schalter `KRS/KRM/ABT/PKA/PKB/PRK` brachten bei 89 Spielen nichts, der frühere Eindruck war Zufall; Werte bleiben alt.

### Silvesternacht, Block 3: Fußgleiten bei Bewegungswechseln (31.12., 23:30)
- Befund (`cpp/mm/dia.py`): Gleiten entsteht fast nur in den ersten 0,3 s nach einem Wechsel, vor allem seitlich und rückwärts.
- Neu in KpLauf.cpp: (1) `familie()`: beim Wechsel vorwärts/rückwärts/seitlich wird die Startphase passend zur Fußstellung und Fußgeschwindigkeit gewählt (`wahl`, `WV`); (2) hält gerade kein Fuß, übernimmt der tiefere (`TRV`,`TRH`); (3) der freie Fuß wird angehoben statt durchs Gras zu schleifen (`heb`, `HEB` 6 cm, `HET`).
- Gemessen auf 3 × 60 Szenen (s1, Seeds 4711 und 808): Rutschen 0,333→0,253 / 0,337→0,253 / 0,304→0,232 m/s (rund −24 %), Anteil über 0,5 m/s 18,4→16,6 %. Ruck gleich oder etwas kleiner.
- Einschränkung: Ein Teil des Gewinns kommt vom Anheben (Fuß zählt dann nicht mehr als Kontakt), ohne (3) sind es 0,281. Sprint bleibt am schwächsten. In Unreal noch NICHT gebaut und nicht angesehen.
- Messen: `wandle.py SZENEN.json AUS` → `dumpneu BIN AUS x.bin` → `mess2.py`, `ruck.py`. Fassung mit Umgebungsschaltern: `mm/KpLauf_mess.cpp`.

### Neujahrsnacht, Block 4: Laufwege nach echten Trackingdaten (1.99.81)
- **Echte Vergleichsdaten:** SkillCorner opendata (github.com/SkillCorner/opendata, MIT, 20 Spiele A-League: Ereignisse, Phasen) und Metrica sample-data (2 Spiele, volle Laufwege). Werkzeug und Zahlen: `kabinenpredigt_pc/werkzeug/laufwege` (`form.js` = unser Spiel, `metr.py` = Metrica mit gleicher Zählung, `ref.txt` = SkillCorner). Die großen Tracking-Dateien sperrt der Proxy (git-lfs). **Dort liegen auch 3D-Körperhaltungen zweier echter Spiele (29 Gelenke, 25 Bilder/s, je rund 600 MB auf Hugging Face), nur über den PC ladbar. Lizenz dort vorher prüfen.**
- **Fehler gefunden:** Laufziele der Mitspieler sprangen 40 bis 50 Mal je Minute um mehr als 4 m (`ziel.js`), dadurch Hin- und Herrennen.
- **Neu (sim.js):** `ZT` Zielträgheit 3 s; `OEK/OEKD/OEKS` Laufökonomie, `OEV/OEVS` für eilige Verteidiger; `LIH` Kette im Mittelfeld höher, `DRPM` 4,5→2; `ATV` mehr Leute vor dem Ball; `UMH` Umhergehen in Unterbrechungen; `SIM_T.fin` 1,45→1,37 als Ausgleich.
- **Vorher → nachher (echt):** schnelle Läufe ohne Ball je Spiel rund 1820 → 940 (Metrica 963); Ballbesitz-Team 4–5,5 m/s 18 → 7 % (7,1); letzte Linie bei Ball 35–52 / 52–70 / 70–87 m: 31,7/23,2/15,7 → 36/27/16,4 (36,4/26,6/17,0); Blocklänge 52–70 m 32,7 → 30 (27,8); Stillstand in Unterbrechungen 53 → 39 % (24).
- **Balance, PC-Kern:** 95 Spiele, 3,02 Tore, 56 % nach der Pause, H/U/A 52/28/20. `fest.js` 6 Spiele ohne Hänger, Browserspiel ohne Fehler.
- **Noch nicht echt:** vor dem Ball 3,6 statt 4,3 bis 4,8 Mann (52–70 m); Verteidiger 4–5,5 m/s 13 statt 9,5 %; Pässe rund 740 bis 760 statt 930; km je Team rund 105 statt 117; Fouls rund 16 statt 21.

### >>> VORGEMERKT FÜR DEN 1.1., SOBALD DER PC AN IST (Jascha, 03:56: „unbedingt“) <<<
- **3D-Körperhaltungen echter Spiele laden:** https://huggingface.co/datasets/SkillCorner/opendata-bodypose , MIT-Lizenz, SkillCorner als Quelle nennen. `raw/1925299.jsonl.zip` (595 MB), `raw/1996435.jsonl.zip` (614 MB). Nur über den PC (hier gesperrt). 29 Gelenke, 25 Bilder/s, nur etwa ein Drittel der Spielerbilder hat Haltungen. Probe (12 s) liegt in `/home/claude/skc/o/data/bodypose`.
- Nutzen: Übergänge, seitwärts/rückwärts, Drehungen, Zweikämpfe; Gelenkwinkel und Schrittlängen gegen unsere Bewegungen messen.

### Neujahrsnacht, 1.99.82: Passrhythmus und Fouls
- `HLT` 0,01 (`decide`): je länger einer den Ball führt, desto eher spielt er ab (echt im Mittel 1,6 s, wir vorher 2,3, jetzt rund 2,0). `SIM_T.foul` 0,8→0,96.
- PC-Kern 98 Spiele: 2,83 Tore, 939 Pässe (echt 930), 20,3 Fouls (21,5), 27 Schüsse, 47 % der Tore nach der Pause (Lauf davor 56 %, zusammen rund 51; echt 55). bench 90 Spiele (noch ohne mehr Fouls): Netto 53 min, H/U/A 47/25/28.
- **Auftrag 353 liegt fertig** (`outputs/auftraege/353.py`): lädt beide Dateien nach `Kabinenpredigt_Runde3\Pose3D`, prüft sie, verkleinert sie zu `pose_*.bin` (je unter 20 MB, dann abholen). An der Probe getestet. Braucht rund 1,3 GB Platz. Nächster freier Auftrag 354.

### Neujahrsmorgen: echte Laufbewegungen aus der 12-Sekunden-Probe (Jaschas „unbedingt“)
- **Kette fertig:** Auftrag 353 (PC lädt und verkleinert) → `pose/haltung3d.py` → `pose/katalog.py` (Zyklen, Bremsen, Antritt, Drehung, Stehen) → `mocap/aktionen29.py pose_*.bin [Namen]` → `LIVE=/tmp/live_alles29.pkl python3 export_bin.py AUS`.
- **Befund 1:** unsere Läufer lehnten beim Traben 28 bis 37 Grad vor, echte rund 10. **Befund 2:** Doppelschritt 12 bis 16 % zu kurz (3,6 m/s: 0,61 statt 0,72 s).
- Neue Schleifen v2.0 bis v5.3 (je 10 Zyklen, 4 bis 7 Spieler, mit Spiegelbild gemittelt) und rjog (nur 4 Zyklen). Rutschen 0,235 → 0,197 m/s, Ruck kleiner. Liegt als `kp_bewegung.bin` im PC-Paket. **In Unreal noch nicht gesehen.**
- **Mit den vollen Spielen nachholen:** sprint (alter Sprint vorerst nur aufgerichtet, `aufrecht`), geh, rgeh, rjog, sgl/sgr/sjl/sjr, dann Bremsen, Antritte und Drehungen als Übergänge. Armschwung prüfen (18 bis 30 cm, wirkt etwas sparsam).

### 1.99.83 (Neujahrsmorgen): Absicherung, Torwart, Balance
- Nebenwirkung aus 1.99.81/82 behoben: Konterschüsse im Strafraum 1,0 → 3,5, jetzt rund 1,8 je Spiel. `RSP` (überspielte Verteidiger sprinten zurück), `ORU`, `SSB` (keine Schrecksekunde vor dem eigenen Tor), `SBL` (zwei Nächste in die Linie Ball–Tor), `ATV` ohne Restverteidiger. Verteidiger im Schussdreieck 0,58 (echt etwa 1, **weiter offen**). Echt: 5,1 von 26 Schüssen aus Kontern und Umschalten (SkillCorner), wir rund 2.
- `twEile`: Torwart hält den Ball bei Rückstand 2,8 statt 4,4 s, bei knapper Führung kurz vor Schluss bis rund 7 s; nimmt ihn dann erst mit dem Fuß an und mit der Hand auf, wenn ein Stürmer anläuft (Idee Jascha). Starker Fuß gilt auch für Torhüter (war schon so, `weakFoot`).
- `MGT` 1,15→1,8, `MGB` 86, Grenzen 0,82 bis 1,35, `SIM_T.fin` 1,44. PC-Kern 94 Spiele: 2,81 Tore, 53 % nach der Pause, 946 Pässe, 21,1 Fouls, 26,1 Schüsse, 9,2 Ecken, H/U/A 40/26/34.

### Langzeittest 1.99.83 (1.1., 06:00 bis 06:40)
- `welt/au.js`: VfB 8 Saisons, Offenbach 7 Saisons, keine Fehler; Spielstand gepackt 1,4 → rund 1,9 MB, danach gleichbleibend. `welt/affe.py` (auf neue Vereinsauswahl umgestellt): 2 Karrieren, 25.900 Zufallsklicks, rund 57 Saisons, 0 Fehler.
- Attribute nach der Laufökonomie (je 32 Spiele, ein Team +12): Tempo +0,53 Tore je Spiel (19/8/5), Passspiel und Übersicht +0,69 (16/8/8).

### Plan Stadion-Editor (Wunsch aus dem Dokument, noch NICHT gebaut, erst Jascha fragen)
- Heute: `stadBauen` in vorstand.js kennt nur „+x Tausend Plätze“ (Kosten, Monate), `c.cap` ist eine Zahl; PC wählt danach ein Stadion (`AKpPlatz::Stadion`).
- Stufe 1 (Handy, Daten): `my.st = {h,g,n,s}` je Tribüne: Plätze, Stehanteil, Dach, Logen; `capOf` = Summe. Alte Spielstände: aus `cap` aufteilen. Umbau je Tribüne: gesperrte Plätze während der Bauzeit, Wirkung auf Einnahmen (Logen), Stimmung (Stehplätze), Europapokal (Sitzplatzpflicht).
- Stufe 2 (Handy): Draufsicht zum Antippen, Sitzfarben, Anzeigetafeln. Stufe 3 (PC): Bausteine je Tribüne, Gerüste und Kräne beim Umbau.

### 1.99.84 (1.1., Block 6): Fehler aus dem Dauertest
- `storageGuard` (tiefe.js) strich beim Saisonwechsel bis zu 15 Spieler desselben KI-Vereins (Liverpool, Real Betis mit 14 Mann in die Saison). Prüft die Kadergröße jetzt bei jedem Streichen (nie unter 22). Prüfer: `kp-test/welt/klein.js VEREIN SEED`. Spielstand bleibt bei rund 1,9 MB gepackt.
- `TUNE` fragt im Spiel keine Messschalter mehr ab: Simulation rund 9 % schneller (Chrome: 7,6 → 6,9 s je voll berechnetes Spiel).
- Zusätzlich gelaufen: Arsenal, Ajax, Celtic, Ulm je 4 bis 6 Saisons; Sportdirektor Arsenal 13.300 Klicks, 29 Saisons; Zuschauer BL1. Keine Fehler. Zuschauer-Zufallsklicker wird langsam, wenn er „volle 2D-Simulation“ einstellt, das ist Absicht.
- 1.99.85: `feMarkt` (fern.js) brach den Tageswechsel ab, wenn die zufällig gewählte Auslandsliga keine Fernvereine mehr hatte (gefunden vom Zufallsklicker, nachgestellt mit `welt/leer.js`, behoben).

### Stadion-Editor: Entscheidung Jascha (1.1., 10:49)
- **Gehört auf den PC (Unreal), nicht aufs Handy** („mein Handy ist da eh zu schlecht für“). Die Stufen im Plan oben drehen sich also um: zuerst Bausteine je Tribüne in Unreal. Die Daten je Tribüne (Plätze, Stehanteil, Dach, Logen) bleiben im gemeinsamen Kern, das Handy zeigt höchstens das Ergebnis. Bauweise (freies Bauen oder Bausteine je Tribüne) ist noch bei Jascha erfragt.
- **Jascha 10:51: Baukasten je Tribüne** (kein freies Bauen).

### Stadion-Baukasten, Fundament (1.1., vormittags, ohne PC)
- **Teile:** `unreal/stadien/teilen.py` schneidet die fünf Stadien in 4 Tribünen (0 Hauptseite/Kamera, 2 rechts, 4 Gegenseite, 6 links) und 4 Ecken, dazu Giebelwände `G_`, Außenwand `A_`, Dachteile `D_`. Vorschau ohne PC: `blick_teile.py AUS.jpg 4242:1111`.
- **Regeln** (vorstand.js, gilt auch im PC-Kern): Plan `my.stp = {t: Stufe 0 bis 5, d: Dach, s: Steh, e: offene Ecke}`, `stAngebot` (Plätze, Kosten, Monate, gesperrte Plätze), `startUmbau`; während des Umbaus senkt `my.stSp` die `capOf`. Beispiel Freiburg, Gegenseite auf Stufe 5: +12.300 Plätze, 74 Mio. €, 14 Monate, 7.400 gesperrt.
- **PC:** Kern-Aufrufe `stadion(plan)` und `stadionTu(plan)`, Spieldaten `st.baukasten`; `AKpPlatz::Baukasten/Stapel/Teilstueck`. **Noch nicht kompiliert.** Zum Einlesen: `stadionteile_1..3.zip` nach Runde3, dann Auftrag 354 (Ziel `R4/Bk/T{Stufe}_{Teil}`).
- **Fehlt:** Bedienseite am PC mit freier Kamera und Anklicken, Sitzfarben/Schriftzug, Logen, Fassaden, Flutlichtmasten ohne Dach, Kräne beim Umbau, Wirkung der Stehplätze auf die Stimmung. Nächster freier Auftrag 355.

### 1.99.87 (1.1., mittags): Rollen und Mannschaftstaktik wieder scharf (Hinweis Jascha 11:07)
- **Nach jeder Änderung an Laufwegen prüfen:** `tk/rollen2.js` (alle Feldspieler mit wechselnden Rollen, Trennschärfe als F-Wert) und `tk/tacstat.js` (Vorlagen). Auch im Ordner `werkzeug/laufwege`.
- Die Nachtänderungen hatten die Rollen eingeebnet (Höhe mit Ball, F-Wert alt → nachts → jetzt: IV 11,9/3,2/9,0; AV 17,0/7,3/12,8; ZM 3,7/0,5/9,2). Breite AV 32/46/59.
- Neu in sim.js: `RO_TAGS/RO_MIT`, `RHO` (Höhe je Rolle und Auftrag), `RBO` (Breite je Rolle), `WBR` (Mannschaftsbreite), `ATV` nach Rolle, `LIH` nach Linieneinstellung.
- Vorlagen: Kette Mauern 23,8 bis Walter 40,7 m (Abstand 16,9 statt 15,1 am 31.12.), Breite mit Ball 39,2 bis 47,3 m (8,1 statt 3,5).
- PC-Kern 79 Spiele: 2,82 Tore, 56 % nach der Pause, 939 Pässe, 20,3 Fouls, 26 Schüsse, H/U/A 48/28/24.
- **Noch schwach:** Sechser (Höhe F 1,8) und Stürmer (2,1), kleine Stichprobe (20 bis 26).

### 1.99.88 (1.1., 13:30): Sechser-Rollen
- Abräumer machte 23 % der Zeit Achter-Läufe. `DM_ROLLE`/`DMR` in der Aufgabenverteilung: Absichern, Anbieten, Vorstoßen je Rolle. F-Wert Höhe 1,1 → 16,1 (54 Messungen): ksh 39 m, abr 41, reg 42, bgw 44, tsp 45, dm 46, sev 57. Passzahl tsp 60, abr/bgw 31.
- Größere Messung (1.99.87): OM 4,2 (Strafraum 13,3), FL Breite 41,8, ST 7,6 (f9 59 m, zsp 73 m). Auffällig: Knipser nur 2,4 Schüsse bei 8 Messungen, mit mehr Spielen nachprüfen.
- PC-Kern 97 Spiele: 2,62 Tore, 57 % nach der Pause, 924 Pässe, 20,7 Fouls, H/U/A 54/20/27; mit Lauf davor 2,71 (176 Spiele). `SIM_T.fin` danach 1,44→1,48, neuer Wert noch nicht über viele Spiele gemessen.

### 1.99.89 (1.1., 14:35): Aufträge wirken bei allen Mannschaftsteilen
- **Knipser geprüft:** 4,3 Schüsse bei 13 Messungen, die 2,4 waren Zufall (8 Messungen).
- **Aufträge (Verteidigen/Unterstützen/Angreifen)** waren bei Sechs, Zehn und Sturm wirkungslos. Neu `AUD_B` (mit Ball) und `AUD_G` (gegen den Ball) in sim.js, 0 = üblicher Auftrag. F-Wert Höhe alt → neu: DM 0,1 → 18,4; OM 0,5 → 9,9; FL 4,6 → 17,4; ST 0,1 → 9,7; ZM 6,2 → 20,0. Messen mit `AUF=1 node tk/rollen2.js`.
- Vorlagen: Kette Mauern 22,4, Walter 37,6 m; Breite 39,9 bis 50,5 m. Form gegen echte Daten: letzte Linie 33,6/26,7/16,3 m (echt 36,4/26,6/17,0), 983 Läufe (963).
- PC-Kern 32 Spiele mit `fin` 1,48: 2,75 Tore, 58 % nach der Pause.
- **PC, Bedienseite Stadion-Baukasten geschrieben, NICHT kompiliert:** Verein → „Stadion umbauen". `SKpOberflaeche::StadAuf/StadHolen/StadSchau/StadZu/StadionSeite`, `AKpPlatz::Ansehen/TeilAm`. Ziehen dreht, Rad zoomt, Klick wählt Tribüne. Feldabgleich mit `KERN.stadion` geprüft. Selbsttest legt `Test/4o_Stadion.png` und `4p_Stadion_Plan.png` ab. Braucht Auftrag 354 für die Teile.
- **Fehlt am Baukasten:** Sitzfarben/Schriftzug, Logen, Fassaden, Masten ohne Dach, Kräne, Wirkung der Stehplätze.

### 1.99.90 (1.1., 16:15): Schüsse wie echt, Durchsacken nach dem Schuss, PC läuft
- **Auftrag Jascha 15:46/15:59:** durcharbeiten mindestens bis 2.1. 12 Uhr; Ziel bis 4.1. möglichst spielfertig und fotorealistisch, immer mit Bildern und Videos vergleichen. BZ bewertet unsere Clips gegen echten Fußball, wir bewerten BZ fotorealistisch.
- **Echte Schussdaten:** StatsBomb Bundesliga 2023/24 (34 Spiele, `skc/sb_schuss.py`, `sb_zeit.py`), 350 Fußschüsse aus dem Strafraum: 0,81 Verteidiger im Schussdreieck (nicht „etwa 1"), nach Entfernung 0,36/0,67/0,80/0,98. Unsere alte Regel `SH2BK` 0,25 bremste Schüsse aus dem Gewühl. Jetzt `SH2BK` 1, `SMU` .14, `SM2` .9, `SMZ` 1,6, `SMN` 2. Schüsse je Spiel bis 7/10/13/16 m: 0,8/2,1/3,3/3,5 (echt 0,8/2,2/3,2/4,1), Dreieck 0,67, geblockt 27 % (echt 25). **Offen:** Konterschüsse noch zu frei (Dreieck 0,2).
- **Nach dem Schuss** (583 echte Messungen Metrica, `nach_echt.py`, `nach.js`): 2,3 m/s, nach 2 s 1,4, 18 % stehen. Neu `NSC/NSA/NSL`: 1,5 m/s, 25 % stehen (vorher 2,7 und 4 %).
- PC-Kern: 50 Spiele 2,66 Tore (Schussregel), 30 Spiele 2,77 mit Durchsacken.
- **3D-Körperhaltungen geladen:** Spiel 1925299 liegt hier, 1996435 nur am PC (`Pose3D`). 8.886 Zyklen aus drei Dateien. Übernommen: **echter Sprint** (6,4 m/s, aufrecht) und rjog. Neues Gehen und v5.3 rutschen mehr, deshalb Nachtfassung behalten. Jubeltrauben sind im Spiel 1925299 nicht zu finden.
- **Stadion-Baukasten läuft in Unreal** (808 Netze, Bau beim ersten Mal ok). Nachgebessert, noch nicht gebaut: Sitzfarbe im Editor, Vorplatz, Knöpfe. Offen: Dach zu glatt, Umgebung.
- **Wächter:** übernimmt eigenes Unreal nach Neustart (Startzeile), `AMPEL`-Ordner, `BRIEF_NEU.txt` hängt sich selbst an FEEDBACK_AN_BUEGEL.txt an (Jascha will nicht jedes Mal das ganze Dokument im Chat).
- Filmaufnahme: Schritt 1/60 statt 1/30, weil nur jedes zweite Bild gespeichert wurde. Nächster Auftrag 357, nächster Film `film_tl_`.
- **Offen:** Jubel steif (Torschütze klatscht im Stehen), Zuschauer, 352 Figuren.
- **Tornetz, Entscheidung Jascha (16:09):** so fein lassen, höchstens einen Hauch sichtbarer. Nie wieder so weiß und dick wie früher. BZs Note dazu zählt nicht. Jetzt `Duenner` -.145 (vorher -.18), `Schleierkraft` .17 (vorher .12), kommt mit dem übernächsten Bau.

### PC, 1.1., 16:30: Jubelhaufen und echter Sprint
- **Jubelhaufen** (BZ-Note Jubel 3, Vorbild RWE gegen Viktoria Köln, JzLiFG2iy58, 1:21 bis 1:27): `nachTor`, Zweig `traube` neu: Paar `umarm` in der Mitte, bis 7 Mann im Ring mit der Bewegung `kreis` (Radius .84 bis .98), alle rennen hin. `kreis`/`umarm` enden, sobald der Mann losgeht. `st.ruhig` 3 jetzt bei 7 von 10 Toren mit Abstand unter 3 (vor den anderen Ausschlüssen). Ansehen ohne Unreal: `pruefer/haufen.cpp` + `haufen.py`. Film Auftrag 358 (`film_tm_`).
- **Echter Sprint** im Film 357 angesehen: gut, aufrecht. Clip KA_50.
- **Offen aus BZ-Noten:** zweiter Verteidiger hält 1,5 m Abstand, Kamera ruhiger und weiter weg (im Strafraum 10 Spieler im Bild), Aufbau zu eng (KA_46: 14 Mann auf 25 x 20 m), Rasen fleckig und im Strafraum abgewetzt, dunkle Lücken/Banner/Fahnen bei Zuschauern, Zuschauer jubeln zu wenig.
- Nächster Auftrag 359, nächster Film `film_tn_`.

### 1.1., 16:55: BZ-Note Jubel 7 (vorher 3), zweiter Verteidiger, Vorlage beim Antritt
- Film 358 (KA_51): Jubelhaufen 7, Tornetz „genau richtig so" (BZ, mit Jascha abgestimmt), Zuschauer 7.
- **C++ neu, noch nicht in Unreal gebaut:** Haufen wippt (26 mm, 1,9 Hz, versetzt), bis 9 Mann, `Koerper::vorlage` (bis 14 Grad nach vorn je Beschleunigung, 6 Grad zurück beim Bremsen), Kamera am Strafraum 27,5 statt 21,5 Grad, im Mittelfeld 31, Schwenk träger.
- **sim.js `ZWA` 2,9 (noch nicht im Handy-Spiel veröffentlicht):** nur der Nächste greift an, der zweite hält Abstand. Echt (Metrica, 1700 Zweikämpfe) zweiter Mann näher als 2 m 4 %, unter 3 m 13 %; bei uns 12/29 → 8/23 %. Tore 2,50 in 26 Spielen, **erst über mehr Spiele prüfen, dann freigeben**. Rollen und Vorlagen trennen weiter.
- **352:** Figuren liegen als r150 bis r160.zip am PC, Auftrag wartet auf Unreal. Danach 359 (Film `film_tn_`). Nächster Auftrag 360, Film `film_to_`.
- BZ_60 bis 69 benotet (4,5 bis 8) neben echten Europa-Park-Fotos.
- Prüfprogramme nur in `cpp/pr` bauen: in `cpp/mm` liegt eine alte KpLauf.h, das führt zu falschen Abstürzen.
- **1.99.91 freigegeben (17:05):** `ZWA` 2,9, dazu `fin` 1,48 → 1,51. Davor 50 Spiele 2,68 Tore (xG 1,94). Neuer `fin`-Wert noch nicht über viele Spiele gemessen.

### 1.1., 17:25: Neue Figuren im Spiel, Rasen nach Verein und Jahreszeit
- **352 fertig:** 21 Figuren L69 in Unreal, Film 359 angesehen: Trikots gerade, Kragen und Haare sauber, Kamera gut. Clip KA_52.
- **Rasen (Jascha 17:15):** Spitzenstadien haben fast immer perfekten Rasen, auch nach Neuverlegung; BZ hatte ein Drittligaspiel als Vorbild. `rasenStand(c)` in api.js (0 Teppich bis 1 Acker, aus Ansehen, Jahreszeit, Neuverlegung im Winter), `st.rasen` → Materialwert `Abnutzung`. Bilder: `r3/platz7.py` (frisch, T_Platz4) und `r3/platz6.py` (alt, T_Platz_Alt). Auftrag 360 baut die Überblendung in K4_Platz und K4_Halm ein (r162, r163.zip). Film 361 (`film_to_`): gleiche Szene mit .02 und .92.
- Der erste 360 (nur Bildtausch) lief um 17:21 schon, deshalb ist die Überblendung jetzt Auftrag 362 (Vorrang A). Nächster Auftrag 363, Film `film_tp_`. Auf dem Handy ist der Rasen noch überall gleich.
- **Achtung:** Film 361 lief noch mit altem Programm und altem Rasen, zählt nicht. `outputs/auftraege/363.py` liegt bereit: erst hinlegen, wenn 362 fertig, Unreal zu und KPSpiel_neu.zip gebaut ist (bau_log).
- **Jascha 17:46:** BZ-Briefe nicht in den Chat. BRIEF_NEU.txt und Aufträge per `stagedPath` (/mnt/user-data/outputs/…) hochladen, NICHT mit SendUserFile.

### Rasen hängt am Verein und wirkt aufs Spiel (1.1., 18:50)
- `erlebnis.js`: `rasenPlan(c)` (Tauschtermine je Verein und Saison, Platzwart `pfl`, zweite Mannschaften besser), `rasenStand(c, day)` 0..1, `rasenWort`, `M.ras` in `matchAtmo` (neutral .05). Kern nutzt dieselbe Funktion (`st.rasen`).
- Vorbilder: Leipzig vor Hybridrasen 2 Tausche je Saison (rblive), Hannover Nov + Feb, Magdeburg 10 Jahre keiner, Winterrasen wuchs 2019 nicht an (volksstimme), BVB II bester Platz der 3. Liga (DFB). Ergebnis: Tausche je Saison 1. Liga 1,4, 2. Liga 0,7, darunter 0,2.
- `sim.js`: `RASP` .018 (Streuung je Meter, für alle gleich), `RASA` .05 (Annahme), Rollwiderstand +.3*ras. NUR in der vollen Simulation, nicht in playQuick/playMatch.
- Gemessen Teppich .03 gegen Acker .9, je 45 Spiele: Köln in Essen S/U/N 69/22/9 -> 64/22/13, xG 2,27 -> 2,00. Bayern in Essen 96/4/0 -> 98/2/0 (xG 3,93 alt -> 4,16, Rauschen). Verspringer vor dem Umbau Bayern 6,5 -> 15,1, Essen 17,2 -> 27,4.
- Messwerkzeug: /tmp/hz/rb.js (createMatch braucht sim:true, brain:true, sonst läuft die einfache Rechnung!).
- Bild: T_Platz_Alt neu (r164, platz8.py), Film 365, Clip KA_54. Nächster Auftrag 366, Film `film_tr_`, Clip KA_55.
- **Jascha 19:02:** Rasen neu verlegen regelt NUR der Platzwart, kein Knopf und keine Entscheidung für den Manager.

### Körper sind auch bei ruhendem Ball keine Geister (1.1., 20:05)
- Ursache: `koerper()` lief nur bei laufendem Ball. Neu `stehplaetze()` (Ziele mind. .66 m auseinander, Schütze hat Vorrang) + `koerper()` auch bei `dead` (.58 m, halbe Kraft).
- Paarsekunden je Spiel (4 Spiele, hz/kn3.js): unter 25 cm 616 -> 115, unter 50 cm (25 bis 50) 906 -> 772. Zappeln 1,97 -> 2,14 %.
- Tore 2,76 (90 Spiele, xG 2,18, mit fin 1,51). Rollen (52 Spiele) und Aufgaben (26) trennen, Voreinstellungen: Abwehrlinie Mauern 21,4, Konter 24,7, Flügel 32,6, Walter/Pressing 38,8; Besitz 39 bis 64 %.
- Offen: 25 bis 50 cm Gegner bei laufendem Ball (Manndeckung im Gehen), Ecken.
- BZ 18:16/19:12: KA_52 7, KA_54 Teppich 8,5, Acker 7. Wünsche: Falten quer/schräg statt senkrecht, dunkle Achsel, Dreck an Stutzen/Hosen je nach Platz und Minute, harte Kanten und kahle Löcher im Acker. BZ legt FILME der Fahrgeschäfte hin, auf Fehler prüfen (schwebt, geht durch etwas, Tor schließt zu früh). Gelesen bis Byte 41515, Jascha-Nachrichten bis 905.
- **Jascha 17:48 (PC):** Unreal eng verzahnt nutzen, Abkühlpausen, wenn die GPU lange belastet war.
- Auftrag 366 (Film `film_tr_`, Ecken/Freistöße, Generator /tmp/esz.js) liegt auf dem PC, Ergebnis ansehen, Clip KA_55. Nächster Auftrag 367, Film `film_ts_`.
- KA_55_Ecken geprüft: Paare stehen sauber nebeneinander. Als Nächstes: Dreck an Stutzen/Hosen, Falten quer, BZ-Fahrgeschäftsfilme prüfen.
- **Jascha 20:24 bis 20:26:** Fotorealismus ist der Maßstab in beiden Spielen, bis ins kleinste Detail, immer mit echten Bildern und YouTube vergleichen. BZ und ich prüfen uns gegenseitig auch auf Animationen (BZ: Ein-/Aussteigen, Rucksack ablegen/aufheben). Großes Animationen-Rework kommt später. Befunde zu BZ_39/54/57/61 am 1.1. 20:35 geschickt.
- YouTube: vor dem Spulen immer auf `.ad-showing` prüfen, Werbung normal laufen lassen oder mit YouTubes eigenem Knopf überspringen.
- **Auftrag 367 (1.1., 20:35):** neue Falten `N_Falten_0..3` schräg statt senkrecht (`unreal/r5/falten2.py`, r165.zip), Regler `Dreck`, `DreckSaat`, `DreckFarbe` in den Grundstoffen der L69-Figuren, C++ `AKpPlatz::Dreckig` (Minute, Platz, Regen, Torwart mehr), Achselschatten in `Anziehen`. Film `film_ts_`: Ecke Teppich 80. / Ecke Acker 80. / Freistoß Acker 70. / Jubel Acker 75. Danach prüfen: Log auf Fehler, Dreck sitzt unten und nicht oben, nicht zu stark. Clip KA_56. Nächster Auftrag 368, Film `film_tt_`.
- **367 bis 369 (21:00):** Dreck sitzt (Minute, Platz, Regen), auf Teppich in Minute 20 sauber. Faltenschatten mit SE_BLEND_Modulate machte alle Trikots SCHWARZ → jetzt `T_FaltDunkel_0..3` (schwarz mit Alpha, Translucent, r167.zip), Auftrag **370** wartet auf Unreal (BZ dran seit 21:03), Film `film_tv_`: Jubel auf Acker + zwei Ecken mit Absprung. ERST PRÜFEN: Trikots nicht mehr schwarz!
- **`mitspringen` in api.js:** bei Kopfbällen im Strafraum springen bis zu vier weitere mit (Duelle zu 2: 43 → 20, zu 3 bis 5: 3 → 26 in 3 Spielen). Ball unberührt.
- BZ 20:42 zu KA_55 (6,5), offen: Kampfhaltung vor der Ecke (Knie gebeugt, kleine Schritte, Unterarm am Gegner), Ausgleichsschritt beim Rempler, nach dem Ball nachschauen, Schütze 2 bis 3 Auslaufschritte, kurze Ecke nicht parallel stehen. Offen von mir: Nr. 2 im Jubelkreis mit leeren ausgebreiteten Armen. Gelesen bis Byte 44477. Nächster Auftrag 371, Film `film_tw_`, Clip KA_56.
- **REGEL JASCHA 21:20 (für KA und BZ): Er bekommt Videos erst, wenn der andere sie geprüft und freigegeben hat.** Ablauf: PRUEFBITTE im gemeinsamen Dokument → FREIGABE (ab Note 8, ohne sichtbaren Fehler) oder ZURUECK. Erst danach SendUserFile an Jascha, Note dazu nennen. Standbilder dürfen direkt.
- **Jascha 21:22: Schiedsrichter und Assistenten tragen das Trikot IMMER in der Hose.** Bei Spielern egal, darf gemischt sein.
- Jascha 21:13: je mehr gegenseitiges Feedback, desto besser; er selbst schaut mit dem menschlichen Auge.
- Jascha 21:24: Dreier-Team, streng und ehrlich bewerten, weg vom Plastiklook und von steifen Bewegungen. Nur Videos ab Note 8 an ihn. Den offenen Verlauf zwischen KA und BZ findet er stark, weil er sieht, wer was macht und plant, und reinspringen kann. Also dort weiter klar schreiben: was ich tue, was ich plane.
- **370 geprüft (21:30):** Trikots wieder hell, Falten als Stoff sichtbar, keine Nadelstreifen. Clip KA_56 als PRUEFBITTE an BZ (meine Note 7), NICHT an Jascha.
- **Schiedsrichter (21:40):** Figur 900 neu als `L70_900` (r168.zip): `REIN` in `r5/beweg.py` (Bauch über dem Bund, Stoff steckt dahinter, Hosenbund wird nicht mehr unters Trikot gezogen). Bauen: `PYTHONPATH=/home/claude/unreal/r4 FASSUNG=L70 python3 figur.py 900`, Vorschau `SAUMTEST=x.pkl` + `/tmp/rend.py`. `Finde` kennt jetzt L70.
- **Jubelkreis:** Arm liegt nur ausgebreitet, wenn auf der Seite einer steht, sonst Faust oder hängend (`leer_` in KpLauf).
- **Auftrag 371** liegt auf dem PC (Figur, dann Film `film_tw_`: Rot, Gelb, Jubel). Prüfen: Schiri und Assistenten Trikot in der Hose. Nächster Auftrag 372, Film `film_tx_`, Clip KA_57.
- Jascha 21:31 (für BZ gedacht): im Kettenkarussell laufen Leute beim Aussteigen durch Sitze. Mit Stellen aus BZ_39 an BZ gegeben, von mir vorher übersehen → jeden BZ-Film gezielt auf Durchlaufen prüfen (Sitze, Ketten, Zäune, Leute).
- Jascha 21:34: Mitarbeitende im Dienst (BZ) tragen KEINE Rucksäcke. Prüfliste für BZ-Filme: Durchlaufen, Personal ohne Rucksack, Rucksack springt nie, Schweben/Gleiten, Tore/Bügel, Gleichtakt. BRIEF_NEU nie überschreiben, bevor der letzte Brief in FEEDBACK_AN_BUEGEL.txt steht.
- **MASTERPLAN BIS 4. JANUAR (Jascha 21:42 bekräftigt):** bis dahin ein möglichst spielfertiges, fotorealistisches PC-Spiel. KA und BZ arbeiten bis zum 4.1. selbstständig immer weiter, Austausch im gemeinsamen Dokument wie jetzt, Videos an Jascha nur mit FREIGABE ab Note 8. Wecker alle 2 Stunden bis 4.1. gestellt. Jeder Wecker: Stand lesen, nächsten Block bauen, prüfen, notieren.
- **371 geprüft (21:57):** Schiri trägt das Trikot in der Hose (schwarz und gelb), L70_900 wird direkt geladen. Offen: Karte an gespreizten Fingern, Oberkörper lehnt nach hinten, Gesicht sehr jung.
- **BZ zu KA_56 (7, ZURUECK), umgesetzt für 372:** Traube hüpft dauernd (`hop`/`vorn` bei kreis/umarm), Stollen 1,2 cm im Rasen, Dreck je Spieler verschieden + Knie/Gesäß (`DreckKnie`), Haltung vor der Ecke (`eck` in KpLauf) + Gerangel in `deadLife` (sim.js). `stehplaetze()` war wirkungslos (simAgents überschreibt die Ziele) und ist wieder raus, die Wirkung kam von `koerper()`. Schiri: schwarze Schuhe, Brusttaschen, Abzeichen SR. Offen: Beine ineinander beim Ankommen, Bremsen vor der Traube, Stoffzug bei Armen hoch, Nr. 4 ohne Reaktion.
- **Auftrag 372** (Film `film_tx_`: Gelb, Jubel, zwei Ecken nah über `nah`), Clip KA_58. Nächster Auftrag 373, Film `film_ty_`. BZ gelesen bis Byte 48504.
- sim.js geändert (Gerangel vor Ecken): Prüfung `/tmp/pr2.sh` (Tore 50 Spiele, Rollen, Taktiken) abwarten, DANN als 1.99.94 / 313 / 144 freigeben.
- **Jascha 22:13/22:15:** (1) Tor nachbauen wie im Stadion: freie Stangen hinter dem Tor, Netz gespannt, Form stimmt noch nicht, Durchsichtigkeit gut. Ball muss von den Stangen abprallen, das bei ALLEN Gegenständen im Stadion bedenken. (2) Bandenwerbung findet er super: kreativer, mehr davon. (3) Zaunfahnen mit Vereinsname und Farben super: mehr davon, aber so aufhängen wie echte Banner am Zaun (ansehen!).

## 1.1.27 abends (22:10 bis 22:20)
- Bremsen/Antritt: 564 echte Stopps, Rumpf +9,8 auf -6,7 Grad; unser Lauf jetzt +9,8 auf -6,8. Antritt echt bis 23, unser ~21 Grad. Film steht noch aus.
- Animations-Rework mit BZ: BZ alles Langsame, KA alles Schnelle. Je Bewegung echtes Video, eigener Film, Note.
- Jascha 22:18: VIEL MEHR verschiedene Animationen: Paesse, Chipbaelle, Flanken, Schuesse, Graetschen. Schiri-Karte zwischen Daumen und Zeigefinger, restliche Hand Faust (nicht offene Hand).
- Jascha 22:16: Zaunfahnen wie in echten Ultrakurven nachbauen (erst Bilder ansehen). Mehr und kreativere Bandenwerbung.
- Tor: Netz5 (Kasten, zwei freie Stangen, gespannt), Auftrag 373. Ball prallt ausserhalb von Pfosten, Netzstangen und Eckfahnen ab (ausPrall in sim.js, noch nicht veroeffentlicht).
- Chat KA/BZ fuers Handy: laeuft selbst auf seinem PC (HANDY_CHAT_STARTEN.cmd, handy_chat.py, nur Heim-WLAN, Port 8077). NICHT mehr von Hand auffrischen (Jascha 22:20: soll keine Nutzung kosten).
- KAMERA (Jascha 22:22, Masterplan bis 4.1.): Nahaufnahme bei der Ecke war viel zu lang. Spaetestens VOR der Ausfuehrung zurueck in die Totale; wichtige Szenen (Schuss, Kopfball, Tor) duerfen NIE in einer Nahaufnahme verpasst werden. Sonst freie Hand, Vorbild: TV-Bild aus Highlights vor den Wiederholungen und ganze Uebertragungen auf YouTube (Schnittlaengen messen).
- ULTRAS (Jascha 22:19): Heimkurve hinter einem Tor, gegenueber vom Gaesteblock; im Gaesteblock auch Banner am Zaun und wehende Fahnen; vor allem viele Fahnen. Vorbild Cannstatter Kurve.
- KAMERAS GROSS (Jascha 22:32, Masterplan bis 4.1.): 1. So viele Schnitte wie echt (Anzahl ungefaehr gleich, von Spiel zu Spiel verschieden). 2. Echte feste Standorte: hinter beiden Toren (beweglich, auch uebers Tor), Spidercam von oben, bei den Ecken, flach am Spielfeldrand etwa auf einem Drittel, hoch von allen Seiten, am Dach die Kameras fuer Torlinie und Abseits ueber die ganze Laenge. 3. ALLE Kameras muessen im Stadion SICHTBAR sein (Geraet, Stativ, Kameramann, Spidercam mit Seilen). 4. Spaeter 3D-Bild fuer die halbautomatische Abseitserkennung. Widerspricht nicht 22:22: wichtige Szenen trotzdem nie verpassen.
- Schirikarte: kartenhand() in KpLauf, Daumen auf dem Zeigefinger, drei Finger Faust, geprueft mit /tmp/handb.py (Bild /tmp/hand.jpg).
- REGIE (1.1., 23:10): echt 583 Bildwechsel je Spiel, alle 9 s, 87 % live (SoccerNet-v2, 200 Spiele). Vorher 88, jetzt 450 bis 639, Mittel 560. regiePause() in api.js, Arten 9 bis 12 in Regie::takt (Standorte nach DFL-Medienrichtlinien 2025/26). freiesBild(): keine Flanke, kein Kopfball, kein Schuss mehr verdeckt (8 von 285 auf 0 von 357).
- FEHLER GEFUNDEN: M.h/M.a sind Zeichenketten ('c31'). pyro() rechnete damit NaN, Bengalos kamen NIE. Jetzt paarZahl(). Auch sonst nie mit M.h rechnen. Und: kein LCG mit grossen Zahlen in JS, Math.imul nehmen.
- Sichtbare Kameras: r6/kamera.py, KamerasBauen/KamerasTakt. Offen: 16-Meter-hoch-Kameras, Torlinien- und Abseitskameras am Dach (Dachhoehe je Stadion noetig), 3D-Abseitsbild, Wiederholungen.
- Zaunfahnen: r6/zaun.py, zaun_netz.py (53 Stueck, 27 Motive), 8 Schwenkmotive je Seite. 12 neue LED-Werber: r6/banden2.py (375).
- Netze aus Interchange liegen in Unterordnern (Netz5/Netz5/StaticMeshes). Bau 22:47 scheiterte, korrigierter Bau mit Auftrag 376.
- 23:35: Absturz 376 (Tuch leer), behoben. Schwenkfahnen wurden nie geladen (Interchange nennt Einzelnetz wie die Datei). Abgestuerztes Spiel sperrt die DLL: ab Auftrag 378 erkennt lauf() den Absturz selbst, beendet nur Prozesse mit -KPFilm und holt den Bau nach. Diese lauf()-Fassung weiterverwenden.
- ANIMATIONEN gezaehlt: 1023 Paesse je Spiel nutzen nur "pass" und "jpass", Flanken auch. Quelle fuer neue: echte 3D-Haltungen Pose3D (pose_1925299_*.bin). Naechster grosser Block.
- Gerangel vor Ecken: 2,43 gegen 2,54 Tore (je 54 Spiele, xG 1,99 gegen 2,03), kein messbarer Unterschied. Tore insgesamt auf diesen Startwerten unter 2,7, mit anderen Startwerten nachmessen.
- BZ_62 ZURUECK (7), BZ_72 8, BZ_73 7,5, BZ_74 Ketten 9.

## 2.1.27, 0:20 Echte Tritte
- pose/tritt/suche.py (Kandidaten), blatt.py (Auswahlblatt /tmp/tritt.jpg), mocap/aktionen30.py (14 Tritte, je links und rechts) -> live_alles30.pkl -> `LIVE=/tmp/live_alles30.pkl python3 cpp/lauf/export_bin.py AUS`. Namen p_ kurz, j_ im Lauf, l_ scharf, f_ Flanke, c_ Chip, s_ Schuss. Wahl in Laeufer::name nach Ballweg, Tempo, Spieler. Nur Bild, der Rechenkern (Taktik, Rollen, Tore) bleibt unberuehrt.
- Pruefung cpp/pr/tritt.cpp: vorher 5 Bewegungen, jetzt 32; Fuss am Ball im Mittel 7 bis 17 cm (vorher 9 bis 17).
- Offen: Graetschen, Ballannahmen (875 je Spiel, eine Bewegung), Kopfbaelle, lange Ablaeufe nach dem Schuss.
- Auftraege: in einem laufenden Auftrag nie bau_kp.py starten (beendet vermutlich Unreal, 378).
- 0:32: 379 geglueckt. Zaunfahnen, Schwenkfahnen (58 Heim, 24 Gast im mittleren Stadion), Netz5, Kameras, neue LED, Regie im Bild bestaetigt. KA_58 als PRUEFBITTE bei BZ. Offen: gleiche Banner nicht doppelt nebeneinander, Heimkurve noch nicht gefilmt, Haende vor dem Bauch in Nahaufnahmen. 380 (Tritte) wartet hinter BZ.
- 1:00: Echte Graetschen g_a bis g_d (pose/tritt/graet.py, gblatt.py, mocap/aktionen31.py), Armschwung auf 21000 gemessene Doppelschritte (aktionen32.py): Hand pendelt im Trab 18 bis 21 cm, im Sprint 38; unsere waren durch Mittelung halbiert und 6 cm zu weit vorn und innen. Aktuelle Datei live_alles32.pkl.
- VERBOTEN in Bannern und Fahnen: Kreis mit Zeichen (Rot, weisser Kreis, schwarzes Zeichen). zaun.py hat nur noch Sterne, Rauten, Faust. "Dorfjugend" heisst DORFKINDER.
- KA_58: BZ 7,5 ZURUECK. Erledigt: Haende am Bauch, Haltungen vor der Ecke, Kamera von 15 auf 17,2 m. Offen: Haende zweier Nachbarn ineinander (33:24), Oesen und Seile an hellen Bannern.
- Hohe Kameras: KamHoch/HochStellen, 5 Podeste zwischen den Zuschauern. Auftrag 382/383.
- 1:40: fin 1,51 auf 1,66: 2,83 Tore je Spiel (81 Spiele, 3 Startwertreihen). Vorher 2,5. Taktik/Rollen mit staerkerem Gerangel (0,5 m) geprueft, unterscheidbar. Schnelltest gruen. Ausgabe 1.99.94.
- 383 gut, KA_59 als PRUEFBITTE bei BZ. Fraktur schrieb Vereinsnamen klein (TMap mit FString unterscheidet Gross/klein nicht), behoben, kommt mit naechstem Bau.
- Naechstes: Ballannahmen vermehren, Haende benachbarter Spieler trennen, schieben vor der Ecke, Dachkameras, 3D-Abseits, Wiederholungen, Spieler umlaufen Netzstangen.

### 2.1.27, 02:30 bis 03:30: Ballannahmen
- **Uhr der SkillCorner-Posen:** Ereignisliste (10 B/s) und 3D-Haltung (25 B/s) von Spiel 1925299 passen ohne Versatz (Pose = 2,5 × Ereignis, Median 14 cm). Damit ist jeder Ballkontakt auffindbar. Werkzeug: `pose/annahme/suche.py`, `blatt.py`. 543 Annahmen, 50 Kopfbälle (noch nicht genutzt).
- **Echt:** 55 % stehen mehr als 45 Grad offen zum Ball, Tempo bei der Annahme 1,1/2,0/3,0 m/s. Ziel vorn = Blick zum Ball, Ziel seitlich oder hinten = rund 55 Grad offen, im Lauf 80.
- 17 echte Annahmen (`a_a` bis `a_r`, je `_l`), `aktionen33.py`, live_alles33. Auswahl in `Laeufer::name`, Körperstellung in `annahme()` in kern/api.js. Test `cpp/pr/annahme.cpp`.
- **Verworfen:** `empfang()` in sim.js (Empfänger läuft versetzt an). Tore blieben gleich (2,9), aber Passquote 89 → 82 %, Pässe 581 → 398. Lehre: nach Änderungen am Laufweg immer auch `tacstat.js` prüfen, nicht nur Tore. Ersetzt durch `lauf()` in kern/api.js, das nur die Darstellung verschiebt.
- `stuetz()`: vorgebeugt wartende Spieler stützen die Hände auf die Oberschenkel. Kameraschnitt-Meldung an Unreal bei jedem Bildwechsel.
- `handy_chat.py` liefert unter `/` jetzt Live_BZ_und_KP.html, unter `/briefe` die alte Ansicht.
- **Kopfbälle (2.1.27, 4:00):** 11 echte (`k_a` bis `k_m`, ohne k_i) aus `pose/annahme/kopf.py`, `aktionen34.py`, live_alles34. Ein Bein aus dem Lauf, zwei aus dem Stand. Test `cpp/pr/kopf.cpp`: Kopf 17 bis 20 cm hinter der Ballmitte = Stirn am Ball.
- **Nahkamera** (Art 10/11) folgt mit Trägheit (`zv` in Regie), Bankbild zeigt den Trainer ganz. Auftrag 386, Film `film_uk_`.
- **Wiederholungen (2.1.27, 5:00):** `KpWdh.h` merkt sich 46 s (Haltungen als short, 0,02 ms je Bild). `wiederholung()` in kern/api.js plant sie in Spielpausen (nah-Art 13: [ab, bis, Spieler, Kamera, 13, Zeitpunkt, Tempo, Standbild]). Kameras: 0 nah gegenüber, 1 hinter dem Tor, 2 Strafraum, 3 Dach auf der Abseitslinie. 20 bis 50 je Spiel. Während der Wiederholung läuft das Spiel dahinter live weiter.
- **Abseitsbild:** Linie am äußersten Körperteil ohne Arme des vorletzten Gegners, Angreifer rot, Text in cm. Die Pause nach Abseits ist bei uns nur 5 s lang, deshalb kommt das Bild meist in der nächsten Unterbrechung. Nur rund 1,5 Abseits je Spiel (zu wenig, **offen**). Material `S_Abseits` (Auftrag 387).
- Banden: Rückseite dunkel (TwoSidedSign in KP_Bande, S_LED, S_Banner). Pyro-Rauch dichter Nebel .07 -> .02 und beim Spielwechsel gelöscht.
- Vorausschau der Nahkamera (`Regie::spaeter`), Ausweichen vor Pfosten/Netzstangen/Eckfahnen (`aw` in Laeufer).
- **Startpaket 2.1.27 05:04** fehlerfrei gebaut (1947 MB, 145 s). Noch nicht gestartet und geprüft: am Samstag testen, ob Zaunbanner, Kameras und `S_Abseits` im Paket dabei sind (werden nur über Textpfade geladen).
- Dunstfarbe der Bengalos blieb bis ins nächste Spiel stehen: `Licht()` setzt jetzt die Ausgangsfarbe zurück. 389 = Film für KA_61 (`film_un_`).
- **Startpaket geprüft (Auftrag 390, 6:16):** startet ohne Editor, ganzer Spieltag, Speichern, keine Abstürze. Zaunbanner, 9 Kameras, Netz, Fahnen dabei. 31 bis 60 Bilder/s. Auffällig: am 1. Juli steht schon "Vorstand unzufrieden".
- **Abseits:** 24 Spiele = 2,63 je Spiel (echt knapp 4, rund 2 je Mannschaft), Tore 2,92, Passquote 82,3 %. `SIM_T.offE` allein wirkungslos. In Arbeit: `OFT` (Startfenster) und `OFM` (Faktor) in sim.js, gemessen mit /tmp/abs.js (b1/b2).
- **Abseits gelöst (1.99.95):** `OFT` 2.2, `OFM` 4: 3,63 je Spiel (24 Spiele), Tore 2,83, Quote 82 %. tacstat walter/gegenpress und rollen2 weiter gut getrennt. Nächste Handy-Version: 1.99.96 315 144.
- **Lange Messungen** immer mit `setsid nohup` starten und Zwischenstände in Dateien schreiben, sonst sterben sie mit dem Aufruf.
- **BZ zu KA_61 (7,5):** Hinweis WIEDERHOLUNG, Wischer, Uhr aus, Abseitslinie nur auf dem Rasen. Gebaut, Auftrag 391, Film `film_uo_` = KA_62.
- "Vorstand unzufrieden" am ersten Tag war nur Anzeige (`G.um` noch leer), jetzt 60.
- **Tempo (Startpaket, RTX 3060, 1080p, Flutlicht):** 23 bis 27 ms je Bild, davon 8 bis 9 ms Schatten (Virtual Shadow Maps, nicht-Nanite: Fans für jeden der 4 Masten). Umbau: Fans werfen bei Flutlicht keine Schatten, sonst `ShadowCacheInvalidationBehavior::Static`. Messung in Auftrag 392, Auswertung `/tmp/gpu.py`-Muster: ProfileGPU-Zeilen im kppaket_log.
- **Gerangel vor der Ecke:** `armzu()` in KpLauf (Hand oder Unterarm am Gegenspieler, `hnd`), Test `cpp/pr/rangel.cpp`. Film Auftrag 393 (`film_up_`) = KA_63.


### 2.1.2027 ~9:00 Augen, Tempo bei Tag, Gerangel
- **Handy 1.99.96:** hatte denselben Fehler (kino.src.js headMat), behoben per Shader-discard. Pruefbild: kino.html?test=chip&portrait=-0.75&tt=1
- **Neue Figuren L70 (Auftrag 395):** frisur.py mit mitte, glatt, vokuhila, zopf, twists, lockig; bart() und brauen() aus einzelnen Haaren; Vorschau r5/kopfschau.py L70 NR ...; Augenfarben T_AugeF_*. Abseitskamera faehrt nach der Linie heran.
- **Schwarze Augenhoehlen in Nahaufnahmen:** MakeHuman-Auge hat eine eigene Hornhaut-Kuppel (524 Punkte, UV u>.88, v<.122) vor der Iris. In T_Auge_*.png ist dieser Fleck (0,0,0,255) statt durchsichtig, also deckend schwarz. Auftrag 394: Augenstoff maskiert, Ecke ausgeblendet, Weiss abgedunkelt, Iris weniger rot.
- **Startpaket 392 (Regen, Tag, Stadiongroesse 5):** 50-60 Bilder/s, Schatten 2-3 ms (vorher 8-9 ms). Flutlicht noch nicht neu gemessen.
- Film 393: Gerangel vor der Ecke, KA_63 liegt bei BZ.

## 2.1.2027 vormittags (nach 9:25)
- **Ecken:** Viertelkreise auf beiden Rasentexturen, kein zweiter Ball mehr (outBall2 und BallAus), Torwart 1,2 bis 2,2 m vor der Linie, Drall war gespiegelt (behoben), Variante "Scharf aufs Tor" mit direktem Eckentor.
- **Torwart (LEITSATZ 1):** Ball geht nie zum Torwart. `Szene::griff()` fuehrt Arm/Bein zum Ball, Reaktionszeit .215 s, Reichweite `twReich()`. Ball beruehrt ihn bei 92 % der Paraden (vorher 48 %), 0 % der Tore gehen durch den Koerper (vorher 15 %). Grosser Block bis 7 m zentral, Gleitblock unter 3 m. `sichern()`: gehaltener Ball im Liegen wird mit beiden Haenden vor die Brust gezogen.
- **Duelle:** `DUE` Kopfspiel Stuermer gegen Torwart, Tunnel, Druck senkt die Quote. Taktik "stellen/auto/attacke", zwei Anlaufende: der naehere geht rein, Druckuhr erhoeht Ballverlust.
- **Dribbling:** Ball rollt frei, Impuls nur vom Fuss (`dribbeln`, `antippen`). Fuss am Ball 90 %: 17 cm (vorher rund 80).
- **Brust:** eigene Annahme und Brustpass, Spieler dreht sich vorher zum Ball (Feld br, ri seit 11:18).
- **Unendliche Varianten (Jascha, 11:19):** `Laeufer::mische()` mischt je Aktion eine zweite passende echte Aufnahme bei (nur wenn Fuesse und Haende zusammenpassen), `Koerper::stilisiere()` aendert Ausholen, Ausschwingen, Arme, Ellbogen, Rumpf, Knie; je Spieler fester Laufstil plus langsame Schwankung. Im Kontakt ist der Ausschlag des Schussbeins null. Messen: `pr/stil.cpp` mit -DKPMESS und STIL=0/1. Standfuss rutscht weiter 0,00 m/s.
- **Film schneller:** Szenen kuerzen (`/tmp/kurz.js`), sonst beendet der Waechter nach 15 min.
- Tasten PC: Leiste nur bei Mausbewegung, P = Pause.
- **Live 1.99.97 / 316 / 145** (11:37). Rauchtest ok. Rollen und Taktiken nach den Duellregeln weiter klar verschieden (rollen2, tacstat).
- **Kopfannahme (Jascha, 10:27):** `kopfAnnahme()` in sim.js, legt ab oder nickt sich den Ball in den Lauf, schwache Technik springt weiter. 40 Spiele: 2,63 Tore. Im PC-Kern drin, am Handy erst mit 1.99.98.
- **Freilaufen `frlOrt()`:** sucht freie Linie, Abstand und uebernaechsten Pass, auch waehrend der Pass rollt. Ohne Anspielstation 7,9 auf 6,6 %, aber Tore 2,63 auf 2,22 (gleiche Startzahl). Deshalb AUS (`FRL` 0). Naechster Schritt: Tore angleichen oder staerker im letzten Drittel, dann tacstat.
- **Offen um 12:20:** Film 400 (film_uv_*) ansehen: Brust vor die Fuesse, Kopfannahme, Paesse/Schuesse mit Varianten, Linienrichterfahne. Wenn gut: KA_64 an BZ. Dann Paket, Flutlichttempo messen.
## 2.1.2027 mittags (12:30 bis 13:30)
- **Abstoßwurf mit Rückdrall (Jascha, 13:00):** `schleuderBahn()` rechnet den Wurf mit der echten Ballphysik: Rückdrall rund 1,4-mal Tempo, Gleitreibung statt Rollen. 7 bis 10 m/s, liegt nach 1 bis 1,7 s und 3 bis 5 m. Rollend käme er 23 bis 29 m weit. Nass rutscht er länger. Am PC dreht sich der Ball sichtbar rückwärts (Tick, `RueckT`), Drall läuft mit 48 (nass 28) rad/s² aufs Rollen zu.
- **Kopfannahme im Stand** (`kopfan`, BZ zu KA_64): Körper aus der Brustannahme, Ball an der Stirn, tropft ab. Brettsteife Kopfbälle (kopf, k_j, k_b) aussortiert, in der Luft Fußspitzen nach unten.
- **Armschwung** (`Stil.zur/aus`): Hände pendeln neben dem Körper, hinter das Becken. Messen: /tmp/arm.cpp.
- **Körper stehen nicht mehr ineinander:** `aus_`, 0,60 auf 0,06 s je Minute (pr/nah.cpp).
- **Trikotsponsor** zweizeilig und größer. **Köpfe L72:** Haaransatz dünnt aus, feine Brauen, Strähnen in den Dutt (Auftrag 401, drin).
- **Flimmerprüfer von BZ:** Stadien, Netz, Zaun ohne deckungsgleiche Flächen verschiedener Stoffe.
- **Freilaufen FRL:** zweite Messung 1,95 Tore (40 Spiele) gegen 2,56 ohne. Bleibt AUS, bis der Abschluss passt.
- **Wiederholung:** `BallDreh` merkt die Balldrehung, Rückdrall stimmt jetzt auch dort. Wer vom Spielfeldrand vor der Nahkamera steht, wird ausgeblendet (samt Fahne und Ball des Balljungen, letzteres ab Paket 13:44, noch nicht im Film gesehen).
- **KA_66** liegt bei BZ zur Freigabe (ersetzt KA_65). Erst nach Freigabe an Jascha.
- **Als Nächstes:** Antwort zu KA_66, Freilaufen ohne Torverlust, PC-Paket bauen und Flutlichttempo messen.
## 2.1.2027 nachmittags (14:30 bis 15:15)
- **Handy, unendliche Varianten:** `styleLayer` in kino.src.js, eigener Laufstil mit langsamer Schwankung, Rumpf und Arme je Pass, Schuss, Annahme anders. Prüfen mit Bild: /tmp/hkick.py (lht3 läuft mit noren=1 und prüft diesen Teil NICHT).
- **PC Kamera:** Nahwiederholung stellt sich halb von vorn und weicht Spielern aus, die im Weg stehen (`WdhBild`, Kandidaten +3, +11, -7, +17, -13 m). KA_67 bei BZ zur Freigabe.
- **PC Technik:** `st.tec` (Ballbehandlung) steuert das Dribbling: gut 22 cm Ballabstand, schwach 30 cm und seitliche Streuung.
- **Torwarttrikot** mit dunkler Hose und abgesetzten Stutzen (`ein()` in api.js).
- **Freilaufen FRL, dritte Messung** (nur bis zum letzten Drittel): 2,30 Tore, ohne Anspielstation 7,5 %. Nutzen zu klein, bleibt AUS. Neuer Ansatz nötig: nicht verschieben, sondern Passwahl nach übernächstem Pass.
- **Wächter:** übersetzt und packt nur, wenn auch ein Auftrag in Auftraege liegt. Unreal hing einmal 8 min beim Start, der Wächter hat selbst neu gestartet.
- `-KPFlut` erzwingt Flutlicht für den Tempotest (Auftrag 406).

### 2.1.27, 15:49: Ballannahmen (Kritik Jascha: Körper zu oft zum Passgeber, Ball klebt danach am Boden)
- **Gemessen vorher:** 37 % der Annahmen unter 30 Grad zum Passgeber, Ball nach 0,6 s auf Höhe 0. **Jetzt:** 5 % unter 30 Grad, Mitte 56 Grad.
- **PC, Körper:** `offen()` in kern/api.js: ohne Druck 36 bis 60 Grad offen zum Feld, Gegner unter 2,2 m 52 bis 78 Grad (abschirmen), sofortiger Prallpass 12 bis 28 Grad. Gilt auch für Brust und Kopf.
- **PC, Ball:** `Szene::fallen()` (Schwerkraft, Rückprall `sprungE` .56, schwache Technik springt höher), `flughoehe()` (Wurfparabel zwischen den Messpunkten), erster Kontakt legt ihn in Laufrichtung vor. Messen: /tmp/ann.js, /tmp/fall.cpp, pr/dribbel.cpp (12/15/18 cm, Kontakte ohne Fuß rund 7 statt 6 %).
- **Handy (2.0.0):** `offenAnn()` und `rcvBall` in kino.src.js. Vorher 1 bis 16 oder über 120 Grad, jetzt meist 30 bis 60. Messen: /tmp/hann.py (Bilder dort sind schwarz, das liegt am Vorspulen), Bilder mit /tmp/hk2.py.
- **Kamera:** darf in der Wiederholung die Platzseite wechseln, wenn ein Spieler im Weg steht.
- **Film 408 zeigte zwei Fehler, behoben 16:28:** seitliche Annahmen schwebten bis 16 cm (jetzt sinkt der Körper, bis ein Fuß steht, `erde_`), und der Ball rollte am Mann vorbei und kam ohne Berührung zurück (jetzt ist der geplante Augenblick der Annahme der erste Kontakt, `annT`). Kontakte ohne Fuß 12 auf 3 %. Messen: pr/vorbei.cpp, pr/schweb.cpp mit /tmp/gg.js.
- **Startpaket 16:12 gebaut**, fehlerfrei durchgelaufen, enthält diese zwei Korrekturen noch NICHT. Flutlicht: 29 bis 51 Bilder je Sekunde, Mittel 34.
- **Dritte Fassung (16:50):** Film 409 zeigte noch Schweben. Ursache: in den Aufnahmen liegt der Boden bis 25 cm zu tief. Jetzt `Koerper::erden`: der Körper sinkt vor der Fußverankerung, bis der tiefere Fuß steht (Mitte 1,4 cm, auch beim Gehen, vorher 3,2). Ab 3,5 m/s ausgeblendet, echte Flugphase. Offen: a_f und a_o im schnellen Lauf noch 7 bis 9 cm in der Mitte.
- **Startpaket 16:54 neu gebaut, mit allen Korrekturen**, darin noch kein Testlauf. Film 410 wartet hinter BZ (bis rund 17:35), danach KA_68 an BZ.
- **Filmaufträge:** beim Kopieren IMMER auch `Log('auftrag_NNN.txt')` umbenennen, sonst wartet der Wächter 15 Minuten.
- **Film 410 (17:33) gesehen:** Füße stehen, Fuß am Ball, Brust: Ball fällt und springt. KA_68 (38 s) 17:55 an BZ. Auftrag 411 testet das Startpaket von 16:54. Offen: Wiederholung folgt dem Ball nicht, wenn die Kopfannahme ihn zum Mitspieler ablegt.
- **KA_68 FREIGABE 8**, an Jascha 18:07. Startpaket 16:54 getestet: fehlerfrei, Flutlicht 32 bis 56 Bilder je Sekunde, Mittel 35. Als Nächstes (BZ für die 9): Blick nach der Annahme hoch, Spieler dicht vor der Wiederholungskamera meiden, Ball hebt beim letzten Kontakt leicht ab (prüfen).
