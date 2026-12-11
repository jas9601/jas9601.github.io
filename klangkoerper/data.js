// Klangkörper – Inhalte: Übungen, Dehnungen, Akkorde, Lektionen, Lieder, Coach-Wissen
'use strict';

/* ================= FITNESS ================= */
// r = Wiederholungsbereich, s = Sekundenbereich, db = mit Hanteln, side = je Seite
const EX = {
  // Drücken
  wallpu:{n:'Wand-Liegestütz',r:[8,15],c:['Hände schulterbreit an die Wand, Körper gerade wie ein Brett','Brust zur Wand, dann kräftig wegdrücken','Je weiter die Füße weg, desto schwerer']},
  inclpu:{n:'Liegestütz erhöht (Arbeitsplatte, stabiler Tisch)',r:[6,12],c:['Hände auf eine feste Kante, die nicht rutscht','Körper bleibt gerade, Po nicht hochstrecken','Ellbogen etwa 45° vom Körper, nicht seitlich abspreizen']},
  kneepu:{n:'Knie-Liegestütz',r:[6,12],c:['Auf den Knien, Hüfte gestreckt, nicht abknicken','Brust bis knapp über den Boden','Langsam runter (2 Sek.), zügig hoch']},
  pu:{n:'Liegestütz',r:[5,12],c:['Körper bildet eine Linie von Kopf bis Ferse','Bauch und Po anspannen','Brust fast bis zum Boden, Ellbogen nah am Körper']},
  dmpu:{n:'Liegestütz an den Hanteln (tiefer)',r:[6,12],db:1,c:['Hanteln als Griffe, dadurch mehr Bewegungsweg','Nur wenn die Hanteln nicht wegrollen (Sechskant)','Unten kurz halten']},
  declpu:{n:'Liegestütz, Füße erhöht',r:[6,12],c:['Füße auf Stuhl oder Sofa','Mehr Last auf Schultern und oberer Brust','Körperspannung halten, kein Hohlkreuz']},
  // Beine
  chairsq:{n:'Kniebeuge zum Stuhl',r:[8,15],c:['Füße schulterbreit, Po nach hinten zum Stuhl','Kurz antippen, nicht hinplumpsen','Knie zeigen in Richtung Fußspitzen']},
  sq:{n:'Kniebeuge',r:[10,20],c:['Gewicht auf der ganzen Fußsohle','So tief, wie es mit geradem Rücken geht','Brust raus, Blick nach vorn']},
  goblet:{n:'Goblet Squat (Hantel vor der Brust)',r:[8,12],db:1,c:['Eine Hantel senkrecht vor der Brust halten','Ellbogen zwischen die Knie absenken','Aus den Fersen hochdrücken']},
  splitsq:{n:'Split Squat mit Hanteln',r:[8,12],db:1,side:1,c:['Großer Schritt, beide Füße bleiben stehen','Hinteres Knie senkrecht Richtung Boden','Oberkörper aufrecht, Hanteln seitlich']},
  bss:{n:'Bulgarian Split Squat',r:[6,12],db:1,side:1,c:['Hinterer Fuß liegt auf einem Stuhl','Vorderes Bein macht die Arbeit','Zur Not erst ohne Hanteln']},
  // Hüfte
  bridge:{n:'Glute Bridge (Po heben)',r:[10,20],c:['Rückenlage, Füße nah am Po','Po hochdrücken bis Knie-Hüfte-Schulter eine Linie bilden','Oben 1 Sek. Po fest anspannen']},
  slbridge:{n:'Einbeinige Glute Bridge',r:[8,12],side:1,c:['Ein Bein gestreckt in der Luft','Becken bleibt gerade, kippt nicht ab','Ferse in den Boden drücken']},
  rdl:{n:'Rumänisches Kreuzheben mit Hanteln',r:[8,12],db:1,c:['Knie leicht gebeugt, Po weit nach hinten schieben','Hanteln dicht an den Beinen runtergleiten lassen','Rücken bleibt gerade! Dehnung hinten im Oberschenkel spüren']},
  slrdl:{n:'Einbeiniges Kreuzheben mit Hantel',r:[6,10],db:1,side:1,c:['Auf einem Bein, das andere geht gestreckt nach hinten','Hüfte bleibt waagrecht','Am Anfang eine Hand an die Wand']},
  // Ziehen
  row:{n:'Vorgebeugtes Rudern mit Hanteln',r:[8,12],db:1,c:['Oberkörper etwa 45° vorgebeugt, Rücken gerade','Ellbogen eng zur Hüfte ziehen','Schulterblätter oben zusammendrücken']},
  row1:{n:'Einarmiges Rudern (Hand auf Stuhl)',r:[8,12],db:1,side:1,c:['Eine Hand und ein Knie auf dem Stuhl abstützen','Hantel Richtung Hosentasche ziehen','Nicht mit dem Oberkörper schwingen']},
  rowp:{n:'Rudern mit 2 Sek. Halten',r:[8,12],db:1,c:['Wie Vorgebeugtes Rudern','Oben 2 Sekunden halten','Langsam ablassen (3 Sek.)']},
  // Schultern
  spress:{n:'Schulterdrücken im Sitzen',r:[8,12],db:1,c:['Aufrecht sitzen, Hanteln auf Schulterhöhe','Nach oben drücken, ohne ins Hohlkreuz zu gehen','Kontrolliert zurück']},
  press:{n:'Schulterdrücken im Stehen',r:[8,12],db:1,c:['Po und Bauch fest, damit der Rücken stabil bleibt','Hanteln über den Kopf strecken','Kopf leicht nach vorn, wenn die Arme oben sind']},
  pikepu:{n:'Pike-Liegestütz (Po hoch)',r:[5,10],c:['Wie ein umgedrehtes V','Kopf Richtung Boden zwischen die Hände','Für starke Schultern ohne Gewichte']},
  // Rumpf
  deadbug:{n:'Dead Bug (Käfer)',r:[6,10],side:1,c:['Rückenlage, Arme zur Decke, Knie 90°','Gegengleich Arm und Bein langsam ausstrecken','Unterer Rücken bleibt am Boden!']},
  plankk:{n:'Unterarmstütz auf den Knien',s:[20,45],c:['Ellbogen unter den Schultern','Körper von Knie bis Kopf gerade','Ruhig weiteratmen']},
  plank:{n:'Unterarmstütz (Plank)',s:[20,60],c:['Ellbogen unter den Schultern','Po weder hoch noch durchhängen','Bauch fest, als käme gleich ein Stups']},
  plankl:{n:'Plank mit Beinheben',s:[30,60],c:['Im Plank abwechselnd ein Bein kurz anheben','Becken bleibt ruhig','Langsam, nicht hektisch']},
  sidek:{n:'Seitstütz auf den Knien',s:[15,40],side:1,c:['Ellbogen unter der Schulter','Knie angewinkelt, Hüfte hoch','Körper nicht nach vorn kippen']},
  sidep:{n:'Seitstütz',s:[20,45],side:1,c:['Füße übereinander oder versetzt','Hüfte hochhalten, gerade Linie','Freie Hand an die Hüfte']},
  // Arme & Waden
  curl:{n:'Bizeps-Curls',r:[8,12],db:1,c:['Ellbogen bleiben am Körper','Nicht schwingen','Langsam ablassen']},
  hammer:{n:'Hammer-Curls',r:[8,12],db:1,c:['Daumen zeigt nach oben','Ellbogen fest am Körper','Gut für Unterarme, die greifen auch Akkorde 😉']},
  calf:{n:'Wadenheben',r:[12,20],c:['Auf beide Fußballen hochdrücken','Oben 1 Sek. halten','Zum Festhalten eine Hand an die Wand']},
  calf1:{n:'Einbeiniges Wadenheben',r:[10,15],side:1,c:['Auf einer Treppenstufe geht noch mehr Weg','Langsam runter','Hand an Wand oder Geländer']},
  lunge0:{n:'Ausfallschritt rückwärts (mit Halt)',r:[6,10],side:1,c:['Eine Hand an Stuhl oder Wand','Ein Bein großen Schritt nach hinten','Hinteres Knie fast bis zum Boden']},
  lunge:{n:'Ausfallschritt rückwärts',r:[8,12],side:1,c:['Ohne Festhalten','Oberkörper aufrecht','Vorderes Knie bleibt über dem Fuß']},
  dblunge:{n:'Ausfallschritt rückwärts mit Hanteln',r:[8,12],db:1,side:1,c:['Hanteln seitlich hängen lassen','Ruhig und kontrolliert','Kraft kommt aus der vorderen Ferse']},
  // Einzelübungen für das Fokus-Training
  ohext:{n:'Trizepsdrücken über Kopf',r:[8,12],db:1,c:['Eine Hantel mit beiden Händen hinter dem Kopf','Ellbogen zeigen nach oben und bleiben eng','Nur die Unterarme bewegen']},
  dips:{n:'Trizeps-Dips am Stuhl',r:[6,12],c:['Hände auf die Stuhlkante, Finger nach vorn','Po dicht am Stuhl runter, bis die Ellbogen ca. 90° haben','Stuhl an die Wand stellen, damit er nicht rutscht']},
  kick:{n:'Trizeps-Kickbacks',r:[10,15],db:1,c:['Vorgebeugt, Oberarm parallel zum Körper','Unterarm nach hinten strecken','Oben kurz halten']},
  conc:{n:'Konzentrations-Curls',r:[8,12],db:1,side:1,c:['Im Sitzen, Ellbogen innen am Oberschenkel','Langsam hoch und runter','Nicht mit dem Oberkörper helfen']},
  closepu:{n:'Enge Liegestütz (zur Not auf Knien)',r:[5,12],c:['Hände nur eine Handbreit auseinander','Ellbogen streifen am Körper entlang','Der Trizeps macht die Arbeit']},
  lat:{n:'Seitheben',r:[10,15],db:1,c:['Leichte Hanteln, Arme fast gestreckt','Seitlich bis Schulterhöhe heben','Schultern nicht hochziehen']},
  front:{n:'Frontheben',r:[10,12],db:1,c:['Hanteln vor dem Körper bis Schulterhöhe','Abwechselnd oder beide gleichzeitig','Nicht schwingen']},
  rfly:{n:'Vorgebeugtes Seitheben (hintere Schulter)',r:[10,15],db:1,c:['Oberkörper weit vorgebeugt, Rücken gerade','Arme seitlich öffnen wie Flügel','Gut für Haltung und Gitarrenschultern']},
  floorpress:{n:'Bodendrücken mit Hanteln',r:[8,12],db:1,c:['Rückenlage, Knie angewinkelt','Hanteln von der Brust nach oben drücken','Ellbogen tippen unten kurz den Boden an']},
  fly:{n:'Fliegende am Boden',r:[10,12],db:1,c:['Rückenlage, Arme leicht gebeugt','Weit öffnen bis die Ellbogen den Boden berühren','Wie eine große Umarmung zurück']},
  superman:{n:'Superman (Rückenstrecker)',r:[10,15],c:['Bauchlage, Arme lang nach vorn','Arme und Beine gleichzeitig leicht anheben','Blick zum Boden, kurz halten']},
  glutekick:{n:'Po-Kickbacks im Vierfüßlerstand',r:[12,15],side:1,c:['Ein Bein angewinkelt Richtung Decke drücken','Rücken bleibt gerade','Oben Po anspannen']},
  sumo:{n:'Sumo-Kniebeuge mit Hantel',r:[10,15],db:1,c:['Breiter Stand, Fußspitzen nach außen','Hantel hängt zwischen den Beinen','Knie zeigen nach außen']},
  wallsit:{n:'Wandsitzen',s:[30,60],c:['Rücken an die Wand, Knie 90°','Wie auf einem unsichtbaren Stuhl','Brennt! Ist gewollt 🔥']},
  stepup:{n:'Step-ups auf Stuhl oder Stufe',r:[8,12],side:1,c:['Ganzer Fuß auf die Erhöhung','Aus dem oberen Bein hochdrücken, nicht abspringen','Stabilen Untergrund nehmen']},
  crunch:{n:'Crunches',r:[12,20],c:['Rückenlage, Knie angewinkelt','Schultern leicht abheben, Blick zur Decke','Nicht am Kopf ziehen']},
  legraise:{n:'Beinheben im Liegen',r:[8,15],c:['Hände unter den Po','Beine langsam heben und senken','Unterer Rücken bleibt am Boden']},
  russian:{n:'Russian Twist',r:[16,30],c:['Sitzend, Oberkörper leicht nach hinten','Abwechselnd links und rechts drehen (zählt je Seite)','Mit Hantel schwerer']},
  bicycle:{n:'Fahrrad-Crunch',r:[16,30],c:['Ellbogen zum gegenüberliegenden Knie','Langsam, nicht reißen','Zählt je Seite']}
};
// Progressionsketten: Wer oben ankommt, steigt eine Stufe auf
const CHAINS = {
  push:{n:'Drücken (Brust, Trizeps)',l:['wallpu','inclpu','kneepu','pu','dmpu','declpu']},
  squat:{n:'Beine (Kniebeuge)',l:['chairsq','sq','goblet','splitsq','bss']},
  hinge:{n:'Po & Rückseite',l:['bridge','slbridge','rdl','slrdl']},
  row:{n:'Ziehen (Rücken)',l:['row','row1','rowp']},
  press:{n:'Schultern',l:['spress','press','pikepu']},
  lunge:{n:'Ausfallschritte',l:['lunge0','lunge','dblunge']},
  core:{n:'Bauch & Rumpf',l:['deadbug','plankk','plank','plankl']},
  side:{n:'Seitlicher Rumpf',l:['sidek','sidep']},
  arms:{n:'Arme',l:['curl','hammer']},
  calf:{n:'Waden',l:['calf','calf1']}
};
// ch = Pflicht, x = kommt dazu, wenn Zeit ist
const WORKOUTS = {
  A:{n:'Ganzkörper A',ch:['squat','push','row','core'],x:['hinge','calf','arms']},
  B:{n:'Ganzkörper B',ch:['lunge','hinge','press','row'],x:['push','side','arms']},
};


// Fokus-Training: „Ich will heute … trainieren“. ch: = aktuelle Stufe einer Kette, sonst Einzelübung
const FOCUS = {
  arme:{n:'Arme',ic:'💪',k:['arm','bizeps','trizeps','oberarm','unterarm'],l:['ch:arms','ohext','dips','conc','kick','closepu'],st:['shoulder','wrist','chest']},
  brust:{n:'Brust',ic:'🦾',k:['brust','pecs'],l:['ch:push','floorpress','fly','closepu'],st:['chest','shoulder']},
  schultern:{n:'Schultern',ic:'🏔️',k:['schulter','delta','nacken'],l:['ch:press','lat','front','rfly'],st:['shoulder','neck','chest']},
  ruecken:{n:'Rücken',ic:'🦴',k:['rücken','ruecken','haltung','kreuz'],l:['ch:row','rfly','superman','ch:hinge'],st:['cat','child','thread']},
  beine:{n:'Beine',ic:'🦵',k:['bein','oberschenkel','wade','knie'],l:['ch:squat','ch:lunge','sumo','stepup','wallsit','ch:calf'],st:['quad','ham','calf','hipflex']},
  po:{n:'Po',ic:'🍑',k:['po!','popo','hintern','gesäß','gesaess','glute'],l:['ch:hinge','glutekick','sumo','ch:lunge','stepup'],st:['fig4','hipflex','ham']},
  bauch:{n:'Bauch & Rumpf',ic:'🍫',k:['bauch','sixpack','six-pack','core','rumpf','abs!'],l:['ch:core','crunch','ch:side','legraise','russian','bicycle'],st:['cobra','child','twist']},
  oben:{n:'Oberkörper',ic:'👕',k:['oberkörper','oberkoerper','upper'],l:['ch:push','ch:row','ch:press','ch:arms','rfly','dips'],st:['chest','shoulder','thread']},
  unten:{n:'Unterkörper',ic:'👖',k:['unterkörper','unterkoerper','lower'],l:['ch:squat','ch:hinge','ch:lunge','glutekick','ch:calf'],st:['quad','ham','fig4','calf']},
  ganz:{n:'Ganzkörper',ic:'🏋️',k:['ganz','alles','komplett','full'],l:['ch:squat','ch:push','ch:row','ch:hinge','ch:press','ch:core'],st:['quad','ham','chest','child']},
  ausdauer:{n:'Ausdauer',ic:'🫀',k:['ausdauer','cardio','kardio','puste','kondition','schwitzen','fett','abnehmen'],cardio:1},
  dehnen:{n:'Beweglichkeit',ic:'🧘',k:['dehn','beweglich','mobil','stretch','yoga','locker'],mob:1},
};

const WARMUP = [
  {n:'Auf der Stelle marschieren',s:45,c:['Knie locker anheben, Arme mitschwingen']},
  {n:'Armkreisen',s:30,c:['Erst vorwärts, nach der Hälfte rückwärts']},
  {n:'Hüftkreisen',s:30,c:['Hände in die Hüften, große Kreise, Richtungswechsel']},
  {n:'Hampelmann (oder Step-Jack ohne Sprung)',s:30,c:['Locker, nicht Vollgas','Ohne Sprung: abwechselnd ein Bein zur Seite tippen']},
  {n:'Kniebeugen ohne Gewicht, ganz langsam',s:30,c:['Gelenke ölen, nicht auspowern']},
  {n:'Katze-Kuh im Vierfüßlerstand',s:30,c:['Rücken rund machen, dann sanft durchhängen lassen']},
];

const CARDIO = [
  {n:'Marschieren mit hohen Knien',c:['Arme aktiv mitnehmen']},
  {n:'Hampelmann',c:['Ohne Sprung geht auch: Step-Jack']},
  {n:'Kniebeuge + Strecken',c:['Runter in die Kniebeuge, hoch und Arme zur Decke']},
  {n:'Schattenboxen',c:['Leicht auf den Fußballen, schnelle Geraden']},
  {n:'Bergsteiger (langsam)',c:['Liegestützposition, Knie abwechselnd zur Brust']},
  {n:'Skater-Schritte',c:['Seitlich von einem Bein aufs andere, wie Eisschnelllauf']},
  {n:'Anfersen',c:['Fersen Richtung Po, locker auf der Stelle']},
  {n:'Burpee ohne Sprung',c:['Hinhocken, Beine nach hinten setzen, zurück, aufstehen']},
];
// [Belastung, Pause] in Sekunden je Level
const CARDIO_LV = [[30,30],[30,25],[35,25],[35,20],[40,20],[40,15],[45,15],[50,10]];

const STRETCH = {
  cat:{n:'Katze-Kuh',s:40,c:['Vierfüßlerstand, Rücken rund und wieder hohl','Mit dem Atem bewegen']},
  child:{n:'Kindhaltung',s:40,c:['Po zu den Fersen, Arme lang nach vorn','Tief in den Rücken atmen']},
  hipflex:{n:'Hüftbeuger-Dehnung',s:35,side:1,c:['Kniender Ausfallschritt','Becken nach vorn schieben, Po anspannen','Dehnung vorne an der Hüfte des hinteren Beins']},
  ham:{n:'Rückseite Oberschenkel',s:40,c:['Im Sitzen Beine lang, mit geradem Rücken nach vorn','Knie dürfen leicht gebeugt sein']},
  quad:{n:'Vorderseite Oberschenkel',s:30,side:1,c:['Im Stehen Ferse zum Po ziehen, Knie zeigen nach unten','Zum Festhalten an die Wand']},
  fig4:{n:'Gesäß-Dehnung (Figur 4)',s:35,side:1,c:['Rückenlage, Knöchel aufs andere Knie legen','Unteres Bein zur Brust ziehen']},
  twist:{n:'Drehdehnung im Liegen',s:35,side:1,c:['Rückenlage, Knie zur Seite fallen lassen','Schultern bleiben am Boden, Blick zur anderen Seite']},
  chest:{n:'Brust am Türrahmen',s:35,side:1,c:['Unterarm an den Türrahmen, Ellbogen auf Schulterhöhe','Langsam nach vorn drehen']},
  shoulder:{n:'Arm vor der Brust',s:30,side:1,c:['Gestreckten Arm mit der anderen Hand heranziehen','Schulter unten lassen']},
  neck:{n:'Nacken seitlich',s:25,side:1,c:['Ohr Richtung Schulter, gegenüberliegende Schulter sinkt','Ganz sanft, kein Ziehen']},
  calf:{n:'Wade an der Wand',s:30,side:1,c:['Hände an die Wand, ein Bein lang nach hinten','Ferse bleibt am Boden']},
  wrist:{n:'Handgelenke & Unterarme',s:40,c:['Arm strecken, Finger sanft nach hinten ziehen, dann nach unten','Hände ausschütteln','Perfekt vor und nach dem Gitarrespielen 🎸']},
  thread:{n:'Nadelöhr (Brustwirbelsäule)',s:30,side:1,c:['Vierfüßlerstand, einen Arm unter dem Körper durchfädeln','Schulter und Schläfe ablegen']},
  dog:{n:'Herabschauender Hund',s:40,c:['Po hoch, umgedrehtes V','Knie dürfen gebeugt sein, Rücken lang']},
  cobra:{n:'Kobra (sanft)',s:30,c:['Bauchlage, mit den Händen den Oberkörper sanft hochdrücken','Hüfte bleibt am Boden']},
  fingers:{n:'Finger spreizen & Fäuste',s:30,c:['Abwechselnd Finger weit spreizen und lockere Faust','Gut gegen steife Greifhand']},
};
const ROUTINES = {
  full:{n:'Komplett-Dehnen',ic:'🧘',d:'Einmal durch alles, ca. 15 Min.',l:['cat','child','dog','cobra','hipflex','ham','quad','fig4','twist','chest','shoulder','neck','calf','wrist']},
  cool:{n:'Abkühlen nach dem Training',ic:'❄️',d:'Kurz und wirksam, ca. 5 Min.',l:['quad','ham','chest','child','wrist']},
  back:{n:'Rücken-Retter',ic:'🦴',d:'Gegen „Ich hab Rücken“, ca. 8 Min.',l:['cat','child','thread','twist','fig4','cobra','hipflex']},
  hands:{n:'Gitarrenhände',ic:'🖐️',d:'Vor dem Üben, ca. 3 Min.',l:['wrist','fingers','shoulder','neck']},
  desk:{n:'Schreibtisch-Pause',ic:'💺',d:'Nacken, Brust, Hüfte, ca. 5 Min.',l:['neck','chest','shoulder','hipflex','wrist']},
};

/* ================= GITARRE ================= */
// f: Bünde von tiefer E-Saite bis hoher E-Saite (x = nicht spielen), g: Finger, b: Barré-Bund
const CHORDS = {
  Em:{f:'022000',g:'023000',d:'Der leichteste Akkord überhaupt. Alle 6 Saiten spielen.'},
  E:{f:'022100',g:'023100',d:'Wie Em, nur der Zeigefinger kommt auf die G-Saite.'},
  Am:{f:'x02210',g:'x02310',d:'Gleiche Form wie E, nur eine Saite tiefer. Tiefe E-Saite nicht spielen.'},
  A:{f:'x02220',g:'x01230',d:'Drei Finger nebeneinander im 2. Bund. Eng, aber machbar.'},
  C:{f:'x32010',g:'x32010',d:'Von Am aus wandert nur der Ringfinger eine Saite nach oben.'},
  G:{f:'320003',g:'210003',d:'Alle 6 Saiten. Der kleine Finger oder Ringfinger auf die hohe E-Saite.'},
  D:{f:'xx0232',g:'xx0132',d:'Nur 4 Saiten spielen. Sieht aus wie ein kleines Dreieck.'},
  Dm:{f:'xx0231',g:'xx0231',d:'Wie D, aber traurig. Nur 4 Saiten.'},
  E7:{f:'020100',g:'020100',d:'E ohne den Ringfinger. Zwei Finger, fertig.'},
  A7:{f:'x02020',g:'x02030',d:'A ohne den Mittelfinger auf der G-Saite.'},
  D7:{f:'xx0212',g:'xx0213',d:'Ein umgedrehtes D-Dreieck.'},
  G7:{f:'320001',g:'320001',d:'Leitet perfekt zu C über.'},
  C7:{f:'x32310',g:'x32410',d:'C plus kleiner Finger auf der G-Saite.'},
  B7:{f:'x21202',g:'x21304',d:'Klassiker vor Em. Vier Finger, am Anfang knifflig.'},
  Fmaj7:{f:'xx3210',g:'xx3210',d:'Das „kleine F“, ohne Barré. Super Vorstufe.'},
  F:{f:'133211',g:'134211',b:1,d:'Der Endgegner für Anfänger. Zeigefinger liegt über alle Saiten.'},
  Bm:{f:'x24432',g:'x13421',b:2,d:'Barré im 2. Bund, ab der A-Saite.'},
  Asus2:{f:'x02200',g:'x01200',d:'Offen und schwebend.'},
  Dsus4:{f:'xx0233',g:'xx0134',d:'D mit kleinem Finger obendrauf, schöne Verzierung.'},
  Cadd9:{f:'x32033',g:'x21034',d:'Moderner Pop-Klang, passt super zu G.'},
  Fm:{f:'133111',g:'134111',b:1,d:'Barré wie F, nur ohne Mittelfinger.'},
  'F#m':{f:'244222',g:'134111',b:2,d:'Fm-Form, einen Bund höher.'},
  Gm:{f:'355333',g:'134111',b:3,d:'Barré im 3. Bund.'},
  Cm:{f:'x35543',g:'x13421',b:3,d:'Hm-Form im 3. Bund.'},
  'C#m':{f:'x46654',g:'x13421',b:4,d:'Hm-Form im 4. Bund.'},
  Bb:{f:'x13331',g:'x12341',b:1,d:'A-Form mit Barré im 1. Bund.'},
  Bm7:{f:'x20202',g:'x10203',d:'Leichte Variante ohne Barré.'},
  Dm7:{f:'xx0211',g:'xx0211',d:'Zeigefinger liegt über H- und E-Saite.'},
  Cmaj7:{f:'x32000',g:'x32000',d:'C ohne Zeigefinger. Klingt verträumt.'},
  Esus4:{f:'022200',g:'023400',d:'E mit kleinem Finger obendrauf.'},
  Asus4:{f:'x02230',g:'x01230',d:'A mit Spannung, löst sich gern nach A auf.'},
  Dsus2:{f:'xx0230',g:'xx0130',d:'D ohne Mittelfinger.'},
  'G/B':{f:'x20003',g:'x10004',d:'G mit H im Bass. Für Basslauf G → G/B → C.'},
  'D/F#':{f:'2x0232',g:'1x0243',d:'D mit F♯ im Bass. Daumen oder Zeigefinger auf der tiefen E-Saite.'},
  'C/G':{f:'332010',g:'342010',d:'C mit G im Bass.'},
  Em7:{f:'020000',g:'020000',d:'Ein Finger! Klingt weich.'},
  Am7:{f:'x02010',g:'x02010',d:'Am ohne Ringfinger.'},
  E5:{f:'022xxx',g:'013xxx',d:'Powerchord: nur 3 Saiten. Mit Verzerrung der Rock-Sound schlechthin.'},
  A5:{f:'x022xx',g:'x013xx',d:'Powerchord auf der A-Saite.'},
  D5:{f:'xx023x',g:'xx013x',d:'Powerchord auf der D-Saite.'},
  G5:{f:'355xxx',g:'134xxx',d:'Verschiebbare Powerchord-Form im 3. Bund.'},
  F5:{f:'133xxx',g:'134xxx',d:'Gleiche Form, 1. Bund.'},
};
// Anschlagmuster: 8 Achtel, D = abwärts, U = aufwärts, - = Pause (Hand bewegt sich trotzdem weiter!)
const PATTERNS = {
  p1:{n:'Viertel abwärts',s:'D-D-D-D-',d:'Auf jeden Schlag einmal runter. Ruhig und gleichmäßig.'},
  p2:{n:'Ab und auf',s:'DUDUDUDU',d:'Durchgehend Achtel. Das Handgelenk pendelt locker.'},
  p3:{n:'Lagerfeuer-Rhythmus',s:'D-DU-UDU',d:'DER Begleit-Rhythmus. Bei den Pausen schwingt die Hand trotzdem, trifft nur nicht.'},
  p4:{n:'Walzer (3/4)',s:'D-DUDU',d:'Für Lieder im Dreiertakt wie Amazing Grace.'},
  p5:{n:'Rock-Achtel (nur abwärts)',s:'DDDDDDDD',d:'Alles abwärts, kurz und knackig. Perfekt für Powerchords.'},
  p6:{n:'Zupfen p-i-m-a',s:'BGHE',pick:1,d:'Daumen auf den Bass, dann Zeige-, Mittel- und Ringfinger auf G-, H- und E-Saite.'},
};
// Lernpfad. pairs = Akkordwechsel, cpm = Ziel-Wechsel pro Minute
const LESSONS = [
  {t:'Erste Schritte',ch:['Em'],pairs:[],pat:'p1',cpm:0,
   learn:['Gitarre auf den rechten Oberschenkel, Hals leicht nach oben','Saiten von dick nach dünn: E – A – D – G – H – E („Eine Alte Dame Geht Heute Einkaufen“)','Daumen der Greifhand hinten am Hals, Finger kommen von oben wie Hämmerchen','Direkt hinter dem Bundstäbchen greifen, nicht mittendrauf','Mit dem Stimmgerät stimmen. Das machst du ab jetzt vor jedem Üben'],
   goal:'Em klingt auf allen 6 Saiten sauber, ohne Schnarren.'},
  {t:'A-Moll dazu',ch:['Am'],pairs:[['Em','Am']],pat:'p1',cpm:20,
   learn:['Am hat die gleiche Form wie E, nur eine Saite tiefer','Von Em zu Am: Finger als Gruppe „mitnehmen“, nicht einzeln abheben','Jede Saite einzeln anzupfen und prüfen: klingt sie?'],
   goal:'20 Wechsel Em ↔ Am in einer Minute.'},
  {t:'C-Dur',ch:['C'],pairs:[['Am','C'],['C','Em']],pat:'p1',cpm:25,
   learn:['Von Am nach C bewegt sich nur der Ringfinger! Zeige- und Mittelfinger bleiben liegen (Ankerfinger)','Tiefe E-Saite bei C nicht anschlagen','Fingerkuppen tun weh? Normal. Nach 2–3 Wochen bildet sich Hornhaut'],
   goal:'25 Wechsel Am ↔ C pro Minute.'},
  {t:'G-Dur',ch:['G'],pairs:[['G','C'],['G','Em'],['G','Am']],pat:'p2',cpm:30,
   learn:['G nutzt alle 6 Saiten. Hohe E-Saite mit Ring- oder kleinem Finger','Neues Muster: Ab und auf, durchgehend. Die Hand pendelt immer','Erstes Lied mit Am und G: Drunken Sailor 🍻'],
   goal:'30 Wechsel G ↔ C pro Minute.'},
  {t:'D-Dur & die drei Zauberakkorde',ch:['D'],pairs:[['D','G'],['D','Em'],['C','D']],pat:'p3',cpm:30,
   learn:['G, C und D: Mit diesen drei spielst du hunderte Lieder','Bei D nur die 4 dünnen Saiten spielen','Lagerfeuer-Rhythmus: D - D U - U D U. Erst ganz langsam mit Metronom'],
   goal:'30 Wechsel D ↔ G pro Minute, Lagerfeuer-Rhythmus bei 70 BPM.'},
  {t:'A, E & D-Moll',ch:['A','E','Dm'],pairs:[['A','D'],['E','A'],['Dm','Am']],pat:'p3',cpm:35,
   learn:['A: Drei Finger im 2. Bund. Alternativ mit einem Finger quer, wenn die Finger dick sind','E und Am sind dieselbe Form, nur verschoben. Merk dir sowas, das spart Lernzeit','Dm klingt traurig, passt mit Am zusammen'],
   goal:'35 Wechsel E ↔ A pro Minute.'},
  {t:'Septakkorde',ch:['E7','A7','D7','G7','B7'],pairs:[['D7','G'],['B7','Em'],['G7','C']],pat:'p3',cpm:35,
   learn:['Septakkorde klingen „unfertig“ und wollen weiter. Das macht Lieder lebendig','B7 heißt in deutschen Liederbüchern H7','B7 → Em ist der Klassiker in Moll-Liedern'],
   goal:'35 Wechsel B7 ↔ Em pro Minute.'},
  {t:'Begleiten & Singen',ch:[],pairs:[['G','D'],['C','G'],['Am','D']],pat:'p3',cpm:40,
   learn:['Jetzt wird zusammengeführt: Spielen UND singen','Erst den Rhythmus ganz automatisch, dann summen, dann singen','Rhythmus wichtiger als perfekte Akkorde. Bei Fehlern einfach weiterspielen!','Im Songbuch: Lied wählen, Tonart mit ±-Knöpfen an deine Stimme anpassen'],
   goal:'Ein Lied komplett spielen und dazu singen, ohne anzuhalten.'},
  {t:'Fmaj7 → F',ch:['Fmaj7'],pairs:[['C','Fmaj7'],['Am','Fmaj7']],pat:'p3',cpm:30,
   learn:['Fmaj7 ist das kleine F ohne Barré','Der Zeigefinger lernt hier schon, zwei Saiten zu drücken','Klingt in vielen Liedern auch statt F richtig gut'],
   goal:'30 Wechsel C ↔ Fmaj7 pro Minute.'},
  {t:'Kapodaster & Transponieren',ch:['Asus2','Dsus4','Cadd9','Em7'],pairs:[['G','Cadd9'],['D','Dsus4']],pat:'p3',cpm:35,
   learn:['Ein Kapodaster verschiebt alle Akkorde nach oben. Gleiche Griffe, höhere Tonart','Lied zu tief zum Singen? Kapo drauf. Zu hoch? Anders transponieren','Im Songbuch rechnet die App dir aus, welcher Kapo leichte Griffe ergibt'],
   goal:'Ein Lied mit Kapo in deiner Stimmlage spielen.'},
  {t:'Barré: F & Hm',ch:['F','Bm'],pairs:[['F','C'],['Bm','G'],['F','Am']],pat:'p3',cpm:20,
   learn:['Zeigefinger flach über alle Saiten, ganz nah am Bundstäbchen','Kraft kommt nicht aus dem Daumen, sondern aus dem Arm, der leicht nach hinten zieht','Frust ist normal. Jeden Tag 2 Minuten, nach ein paar Wochen klingt es','Bm heißt auf Deutsch Hm'],
   goal:'20 Wechsel F ↔ C pro Minute mit klingendem F.'},
  {t:'Zupfen (Fingerpicking)',ch:[],pairs:[['C','Am'],['G','Em']],pat:'p6',cpm:30,
   learn:['Daumen (p) spielt den Grundton auf den tiefen Saiten','Zeige- (i), Mittel- (m) und Ringfinger (a) für G-, H- und hohe E-Saite','Erst ganz langsam, dann gleichmäßig werden'],
   goal:'Ein Lied gezupft begleiten.'},
  {t:'E-Gitarre: Powerchords',ch:['E5','A5','D5','G5','F5'],pairs:[['E5','A5'],['G5','A5'],['E5','G5']],pat:'p5',cpm:40,
   learn:['Powerchords: nur 2–3 Saiten, Grundton + Quinte. Klingt mit Verzerrung fett','Die Form ist verschiebbar: gleicher Griff, anderer Bund = anderer Akkord','Palm Muting: Handballen der Schlaghand leicht auf die Saiten am Steg legen = „Tschugga-Tschugga“','Ab hier lohnt sich eine E-Gitarre. Akkorde kannst du dann schon 💪'],
   goal:'40 Wechsel E5 ↔ A5 pro Minute mit Rock-Achteln.'},
];

// Gemeinfreie Lieder (vor 1929). [Akkord] steht vor der Silbe, auf die er fällt.
const SONGS = [
  {id:'jakob',t:'Bruder Jakob',by:'trad.',bpm:80,pat:'p1',txt:`[C]Bruder Jakob, Bruder Jakob,
[C]schläfst du noch? Schläfst du noch?
[C]Hörst du nicht die Glocken? Hörst du nicht die Glocken?
[C]Ding, dang, dong. Ding, dang, dong.`},
  {id:'sailor',t:'Drunken Sailor',by:'trad.',bpm:100,pat:'p2',txt:`[Am]What shall we do with a drunken sailor,
[G]what shall we do with a drunken sailor,
[Am]what shall we do with a drunken sailor,
[G]early in the [Am]morning?

[Am]Way hay and up she rises,
[G]way hay and up she rises,
[Am]way hay and up she rises,
[G]early in the [Am]morning!`},
  {id:'voegel',t:'Alle Vögel sind schon da',by:'Hoffmann von Fallersleben, 1835',bpm:90,pat:'p2',txt:`[G]Alle Vögel [D]sind schon [G]da, alle Vögel, [D]al[G]le!
Welch ein Singen, [D]Musiziern, [G]Pfeifen, Zwitschern, [D]Tiriliern!
[G]Frühling will nun [D]einmarschiern, [G]kommt mit Sang und [D]Schal[G]le.`},
  {id:'gedanken',t:'Die Gedanken sind frei',by:'Volkslied, um 1800',bpm:100,pat:'p4',txt:`Die [G]Gedanken sind [D]frei, wer [G]kann sie er[D]raten?
Sie [G]fliehen vor[D]bei wie [G]nächtliche [D]Schatten.
Kein [C]Mensch kann sie [G]wissen, kein [C]Jäger er[G]schießen.
Es [C]bleibet da[G]bei: Die Ge[D]danken sind [G]frei.`},
  {id:'land',t:'Kein schöner Land',by:'A. W. von Zuccalmaglio, 1840',bpm:80,pat:'p4',txt:`[G]Kein schöner Land in [D]dieser [G]Zeit,
als [C]hier das unsre [D]weit und [G]breit,
wo [D]wir uns [G]finden
[D]wohl unter [G]Linden
zur [C]A[D]bend[G]zeit.`},
  {id:'mond',t:'Der Mond ist aufgegangen',by:'Matthias Claudius, 1779',bpm:70,pat:'p1',txt:`[D]Der Mond ist [G]aufge[D]gangen,
die [G]goldnen [D]Sternlein [A]prangen
am [D]Himmel [A]hell und [D]klar.
Der [D]Wald steht [G]schwarz und [D]schweiget,
und [G]aus den [D]Wiesen [A]steiget
der [D]weiße [G]Nebel [A]wunder[D]bar.`},
  {id:'voeglein',t:'Wenn ich ein Vöglein wär',by:'Volkslied, 1778',bpm:90,pat:'p4',txt:`[G]Wenn ich ein [D]Vöglein [G]wär
und auch zwei [D]Flügel [G]hätt,
flög [D]ich zu [G]dir.
[D]Weil's aber nicht kann [G]sein,
[D]weil's aber nicht kann [G]sein,
[C]bleib [D]ich all[G]hier.`},
  {id:'grace',t:'Amazing Grace',by:'John Newton, 1779',bpm:80,pat:'p4',txt:`A[G]mazing [G7]grace, how [C]sweet the [G]sound,
that saved a wretch like [D]me.
I [G]once was [G7]lost, but [C]now am [G]found,
was [Em]blind, but [D]now I [G]see.`},
  {id:'susanna',t:'Oh! Susanna',by:'Stephen Foster, 1848',bpm:110,pat:'p3',txt:`I [G]come from Alabama with my [D]banjo on my knee,
I'm [G]going to Louisiana, my [D]true love for to [G]see.

[C]Oh, Su[G]sanna, oh don't you [D]cry for me,
for I [G]come from Alabama with my [D]banjo on my [G]knee.`},
  {id:'chariot',t:'Swing Low, Sweet Chariot',by:'Spiritual, 19. Jh.',bpm:70,pat:'p3',txt:`[G]Swing low, sweet [C]chari[G]ot,
coming for to carry me [D]home.
[G]Swing low, sweet [C]chari[G]ot,
coming [D]for to carry me [G]home.`},
  {id:'scarb',t:'Scarborough Fair',by:'trad.',bpm:90,pat:'p4',txt:`[Am]Are you going to [G]Scarborough [Am]Fair?
[C]Parsley, [Am]sage, rose[D]mary and [Am]thyme.
Re[Am]member [C]me to one who [G]lives there,
[Am]she once [G]was a true love of [Am]mine.`},
  {id:'auld',t:'Auld Lang Syne',by:'Robert Burns, 1788',bpm:80,pat:'p3',txt:`Should [G]auld acquaintance [D]be for[G]got,
and [G7]never [C]brought to [G]mind?
Should [G]auld acquaintance [D]be for[G]got,
and [Em]auld [C]lang [D]syne[G]?

For [G]auld lang [D]syne, my [G]dear,
for [G7]auld [C]lang [G]syne,
we'll [G]tak a cup o' [D]kindness [G]yet,
for [Em]auld [C]lang [D]syne[G].`},
];

/* ================= SINGEN ================= */
const INTERVALS = [
  {n:'Prime',s:0,m:'gleicher Ton'},{n:'kleine Sekunde',s:1,m:'„Der weiße Hai“-Motiv'},{n:'große Sekunde',s:2,m:'„Alle meine Entchen“ (1. → 2. Ton)'},
  {n:'kleine Terz',s:3,m:'„Kuckuck, Kuckuck“ umgedreht'},{n:'große Terz',s:4,m:'„Oh when the Saints“ (Oh → when)'},
  {n:'Quarte',s:5,m:'„O Tannenbaum“ (O → Tan-)'},{n:'Tritonus',s:6,m:'„Maria“ aus West Side Story'},
  {n:'Quinte',s:7,m:'„Morgen kommt der Weihnachtsmann“ (Mor-gen → kommt)'},{n:'kleine Sexte',s:8,m:'Love Story-Thema'},
  {n:'große Sexte',s:9,m:'„My Bonnie lies over the ocean“ (My → Bon-)'},{n:'kleine Septime',s:10,m:'„Star Trek“-Titelmelodie'},
  {n:'große Septime',s:11,m:'fast Oktave, reibt stark'},{n:'Oktave',s:12,m:'„Somewhere over the Rainbow“ (Some → where)'},
];
const IV_LEVELS = [[0,7,12],[0,4,5,7,12],[2,3,4,5,7,12],[1,2,3,4,5,7,9,12],[1,2,3,4,5,6,7,8,9,10,11,12]];

const WARMSING = [
  {n:'Lockern',s:40,c:['Schultern kreisen, Kiefer locker hängen lassen','Gähnen ist ausdrücklich erlaubt 🥱']},
  {n:'Atmen: 4 ein – 8 aus auf „sss“',s:60,breath:[4,0,8],c:['Durch die Nase einatmen, der Bauch wird rund (nicht die Schultern heben!)','Auf „sss“ ganz gleichmäßig ausatmen']},
  {n:'Lippenflattern',s:40,c:['Lippen locker flattern lassen wie ein Pferd: „brrr“','Mit Ton dazu, hoch und runter wie eine Sirene','Klappt nicht? Finger sanft an die Mundwinkel']},
  {n:'Summen auf „mmm“',s:40,c:['Lippen zu, Zähne auseinander','Spür das Kribbeln an Lippen und Nase: Das ist Resonanz','Bequeme Tonhöhe, nicht pressen']},
  {n:'Sirene auf „ng“',s:40,c:['Wie am Ende von „sing“: Zunge hinten oben','Von ganz tief nach ganz hoch gleiten und zurück','Keine Brüche erzwingen, einfach gleiten']},
  {n:'Gähn-Seufzer',s:30,c:['Gähnen und auf „haaa“ von oben nach unten seufzen','Öffnet den Rachen für mehr Klang']},
];
const SCALES = [
  {n:'5-Ton auf und ab',st:[0,2,4,5,7,5,4,2,0],sil:'ma'},
  {n:'Dreiklang',st:[0,4,7,4,0],sil:'no'},
  {n:'Oktavsprung',st:[0,12,11,9,7,5,4,2,0],sil:'ja'},
];

/* ================= COACH ================= */
const GOALS = [
  {id:'pushup',a:'fit',e:'💪',n:'10 echte Liegestütze',fit:{str:1},tip:'Liegestütze kommen in beide Ganzkörper-Einheiten. Du arbeitest dich von der Wand bis zum Boden hoch. Realistisch: 8–12 Wochen.'},
  {id:'muscle',a:'fit',e:'🏋️',n:'Sichtbar Muskeln aufbauen',fit:{str:1},tip:'3× Kraft pro Woche, jede Woche ein bisschen mehr (Wiederholungen oder Gewicht). Iss genug Eiweiß (Quark, Linsen, Eier, Fisch) und schlaf ausreichend. Muskeln wachsen in der Pause.'},
  {id:'cardio',a:'fit',e:'🫀',n:'Mehr Puste & Ausdauer',fit:{car:1},tip:'Mehr Intervall-Einheiten, Pausen werden mit der Zeit kürzer. Zusätzlich zählt jeder zügige Spaziergang. Trag ihn unter „Üben“ ein.'},
  {id:'flex',a:'fit',e:'🧘',n:'Beweglicher werden',fit:{mob:1},tip:'Kurz und oft schlägt lang und selten. Jeden Tag 5–10 Minuten, dann merkst du nach 3–4 Wochen deutlich was.'},
  {id:'back',a:'fit',e:'🦴',n:'Rücken stärken',fit:{str:1,mob:1},tip:'Rudern, Kreuzheben, Glute Bridge und Plank stärken genau die richtigen Muskeln. Der „Rücken-Retter“ als Dehnroutine dazu.'},
  {id:'campfire',a:'git',e:'🔥',n:'Am Lagerfeuer begleiten',git:1,tip:'Fokus auf G, C, D, Em, Am und den Lagerfeuer-Rhythmus. Wechselgeschwindigkeit ist wichtiger als viele Akkorde. Mit 30 Wechseln pro Minute bist du lagerfeuerfähig.'},
  {id:'singplay',a:'git',e:'🎤',n:'Mich selbst beim Singen begleiten',git:1,sing:1,tip:'Rhythmus muss automatisch laufen, bevor du singst. Übe Lieder erst nur gespielt, dann summend, dann singend. Und nutz Transponieren, damit das Lied in deiner Lage liegt.'},
  {id:'intune',a:'sing',e:'🎯',n:'Töne sicher treffen',sing:1,tip:'Täglich 5 Minuten „Ton treffen“ und Tonleitern mit Live-Kurve. Das Gehör ist ein Muskel. Nach ein paar Wochen siehst du in der Kurve, wie du ruhiger wirst.'},
  {id:'range',a:'sing',e:'📈',n:'Höher/tiefer singen können',sing:1,tip:'Stimmumfang wächst langsam, durch lockeres Einsingen (Sirenen, Lippenflattern), nicht durch Pressen. Miss alle 2–3 Wochen neu.'},
  {id:'electric',a:'git',e:'⚡',n:'E-Gitarre / Rock',git:1,tip:'Erst die offenen Akkorde bis Lektion 5, dann Powerchords. Die kommen in der letzten Lektion, da geht es um Rock-Achtel und Palm Muting.'},
];

const FAQ = [
  {a2:'git',q:'Wie lange dauert es, bis Akkorde sitzen?',a:'Die ersten Akkorde klingen meist nach 1–2 Wochen, flüssige Wechsel kommen nach 4–8 Wochen täglichem Üben. Entscheidend ist <b>täglich kurz</b> statt einmal lang: Das Gehirn baut die Bewegungen im Schlaf ein.',go:['git:changes']},
  {a2:'git',q:'Meine Fingerkuppen tun weh',a:'Ganz normal am Anfang! Nach 2–3 Wochen bildet sich Hornhaut. Bis dahin: lieber 2× 10 Minuten statt 1× 30, nicht mit nassen Händen spielen (weicht die Haut auf), und nicht stärker drücken als nötig. Taste dich ran: Drück nur so fest, dass der Ton gerade sauber klingt.'},
  {a2:'git',q:'Ein Akkord schnarrt oder einzelne Saiten klingen nicht',a:'Prüf jede Saite einzeln: <br>• <b>Schnarren</b> = Finger zu weit vom Bundstäbchen weg oder zu wenig Druck.<br>• <b>Dumpf</b> = ein anderer Finger berührt die Saite. Finger steiler stellen, wie Hämmerchen.<br>• Daumen hinten tiefer am Hals, dann kommen die Finger besser von oben.'},
  {a2:'fit',q:'Muskelkater – trotzdem trainieren?',a:'Leichter Muskelkater: ja, Bewegung hilft sogar. Mach dann eher Ausdauer oder Dehnen statt derselben Muskeln. Starker Muskelkater: Pause für diese Muskeln. Muskelkater ist übrigens <b>kein</b> Zeichen für gutes Training, nur für ungewohntes.',go:['fit:mob']},
  {a2:'fit',q:'Kann ich jeden Tag Kraft trainieren?',a:'Als Anfänger sind 2–3 Ganzkörper-Einheiten pro Woche ideal, mit mindestens einem Tag Pause dazwischen. Muskeln wachsen in der Pause. An den anderen Tagen plant die App Ausdauer und Dehnen ein. So trainierst du trotzdem täglich.'},
  {a2:'fit',q:'Welches Gewicht soll ich bei den Hanteln nehmen?',a:'So schwer, dass die letzten 2 Wiederholungen eines Satzes anstrengend sind, aber die Technik noch sauber bleibt. Schaffst du in allen Sätzen die obere Zahl, schlägt die App vor, schwerer zu werden.'},
  {a2:'sing',q:'Wie atme ich richtig beim Singen?',a:'In den Bauch: Beim Einatmen wird der Bauch rund, die Schultern bleiben unten. Beim Singen lässt du die Luft gleichmäßig raus, als würdest du eine Kerze nicht ausblasen. Die „sss“-Atemübung im Einsingen trainiert genau das.',go:['sing:warm']},
  {a2:'sing',q:'Ich treffe die Töne nicht. Bin ich unmusikalisch?',a:'Fast sicher nicht! Echte Tonblindheit ist sehr selten. Töne treffen ist Übungssache, wie Zielen beim Darts. Die Live-Kurve zeigt dir sofort, ob du drüber oder drunter liegst. Das ist das schnellste Feedback, das es gibt.',go:['sing:hit']},
  {a2:'git',q:'Das Lied ist zu hoch oder zu tief zum Singen',a:'Im Songbuch mit <b>−/+</b> transponieren, bis es passt. Die App sucht dir dann automatisch eine Kapo-Position mit leichten Griffen. Faustregel: Mit −2 bis −5 landen viele Lieder für tiefere Stimmen gut.',go:['git:songs']},
  {a2:'git',q:'Wie spiele und singe ich gleichzeitig?',a:'1. Rhythmus spielen, bis er ohne Nachdenken läuft. 2. Dazu summen. 3. Dazu sprechen im Rhythmus. 4. Singen. Wenn es hakt: Rhythmus vereinfachen (nur Viertel abwärts), nicht anhalten!',go:['git:songs']},
  {a2:'all',q:'Ich hab mal keine Zeit / bin unterwegs',a:'Trag den Tag im Kalender ein: für Sport, Gitarre oder Singen einzeln, oder ganz frei. Der Plan rutscht dann weiter, nichts geht verloren. Und: 10 Minuten sind besser als 0. Gitarre greifen geht sogar beim Fernsehen 😉',go:['tab:kal']},
  {a2:'git',q:'Wie importiere ich Lieder mit Akkorden?',a:'Im Songbuch gibt es zwei Wege:<br>• <b>Einfügen:</b> Auf einer Akkord-Seite (z.&nbsp;B. Ultimate Guitar) den Text mit den Akkorden markieren, kopieren und unter „Lied einfügen“ einsetzen. Akkorde über dem Text, Abschnitte wie [Chorus] und die Formatierung der Seiten erkennt die App selbst.<br>• <b>Datei:</b> Textdateien oder ChordPro-Dateien (.txt, .cho, .chopro) über „Datei importieren“, gern mehrere auf einmal.',go:['git:songs']},
  {a2:'git',q:'Wann sollte ich eine E-Gitarre kaufen?',a:'Wenn du die Akkorde bis Lektion 5 flüssig kannst. Dann ist der Umstieg leicht. Auf der E-Gitarre sind die Saiten dünner, alles greift sich leichter. Dazu brauchst du einen kleinen Verstärker oder Kopfhörer-Amp.'},
];
