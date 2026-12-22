# Schnittstelle Simulation → Darstellung (für eine Engine)

Die Simulation (`sim.js`, `match.js`) kennt keine Grafik. Jede Darstellung (2D-Tafel, Kino/Three.js, später eine Engine) liest nur zwei Dinge: **Bilder** `M.sf` und **Ereignisse** `M.ev`.

## Takt und Koordinaten
- 5 Bilder pro Spielsekunde (`SDT` = 0,2 s), Zwischenwerte rechnet die Darstellung (Catmull-Rom).
- Feld: x 0–68 m (Breite), y 0–105 m (Länge), z Höhe in m. Heim spielt in Hälfte 1 Richtung y = 105. In Hälfte 2 dreht die Darstellung alles um 180° (x → 68−x, y → 105−y).
- Live läuft die Simulation 12 s voraus (`KINO_AHEAD`): so können Bewegungen vor dem Ballkontakt beginnen.

## Ein Bild (`M.sf[i]`)
| Feld | Bedeutung |
|---|---|
| `h`, `c` | Halbzeit, Spielsekunde |
| `b` | Ball [x, y, z]; z < 0 = nicht im Spiel sichtbar (liegt auf dem Hütchen / beim Balljungen) |
| `b2` | zweiter Ball (der alte, der liegen bleibt oder ins Aus gespielt wird) |
| `p`, `n` | alle Spieler als x,y-Paare, `n` = Anzahl je Team; NaN = nicht auf dem Feld |
| `car` | Spieler-ID am Ball (0 = Ball unterwegs) |
| `t` | Zielpunkt des laufenden Passes |
| `s` | Schuss [x0, y0, x1, y1, Bogenhöhe, Startzeit, Dauer, Schütze, Kopfball, Elfmeter] |
| `kf` | Kopfballkontakt [Sieger, Gegner, Art: shot / clear / knock / lay] |
| `df` | dieser Spieler hat den Ball abgefälscht oder weggespitzelt |
| `tk` | Zweikampf [Täter, Gegner, Ausgang: 0 fair, 1 Foul, 2 Gelb, 3 Rot, 4 Ermahnung] |
| `ih` | Torwart hält den Ball in den Händen |
| `gt` | Abwurf: 1 rollen, 2 werfen (sonst Abschlag) |
| `call` | Unterbrechung im Klartext (Einwurf, Ecke, Freistoß, Abstoß, TOR …), sonst null |
| `rt`, `rb`, `de` | Schütze, Ausführungsort, Zeitpunkt der Ausführung |
| `hd` | Schütze hat den Ball in den Händen |
| `pk` | Ball aufheben [x, y, Zeit, Spieler] |
| `by`, `bb` | Balljunge steht bei [x, y]; Wurf [x, y, Zeit, Flugdauer] |
| `r` | Schiedsrichter [x, y] und beide Assistenten (y) |
| `wf` | mit dem schwachen Fuß gespielt |

## Ereignisse (`M.ev`)
`{ c, h, t, side, … }` mit t = goal, save, miss, post, foul, yel, red, gelbrot, pen, off, sub, inj, treat, corner, cross, counter, ko, ht, ft … – Personen immer als Spieler-ID (`p`, `as`, `k`, `inn`, `out`).

## Was die Darstellung selbst entscheidet
Animationen, exakter Treffpunkt von Fuß/Kopf/Hand (max. ~2,5 m Versatz weich ausblenden), Ballbahn zwischen den Bildern (Schwerkraft), Kamera/Regie, Publikum. Referenz dafür: `src3d/kino.src.js` (rcvBall, headBall, thrArms, gkDropArms, boyStep, dirStep/liveCut).

## Fertige Bausteine ohne Engine-Bindung
- `src3d/tv.js`: komplette TV-Grafik als HTML-Overlay (Anzeige, Tafeln, Lauftext, Statistik).
- Szenen exportieren: `kp-test/tk/mkscene.js` schreibt Bilder + Ereignisse als JSON – ideal, um eine Engine ohne das Spiel zu füttern.
