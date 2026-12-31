
### Silvesternacht, Block 3: Fußgleiten bei Bewegungswechseln (31.12., 23:30)
- Befund (`cpp/mm/dia.py`): Gleiten entsteht fast nur in den ersten 0,3 s nach einem Wechsel, vor allem seitlich und rückwärts.
- Neu in KpLauf.cpp: (1) `familie()`: beim Wechsel vorwärts/rückwärts/seitlich wird die Startphase passend zur Fußstellung und Fußgeschwindigkeit gewählt (`wahl`, `WV`); (2) hält gerade kein Fuß, übernimmt der tiefere (`TRV`,`TRH`); (3) der freie Fuß wird angehoben statt durchs Gras zu schleifen (`heb`, `HEB` 6 cm, `HET`).
- Gemessen auf 3 × 60 Szenen (s1, Seeds 4711 und 808): Rutschen 0,333→0,253 / 0,337→0,253 / 0,304→0,232 m/s (rund −24 %), Anteil über 0,5 m/s 18,4→16,6 %. Ruck gleich oder etwas kleiner.
- Einschränkung: Ein Teil des Gewinns kommt vom Anheben (Fuß zählt dann nicht mehr als Kontakt), ohne (3) sind es 0,281. Sprint bleibt am schwächsten. In Unreal noch NICHT gebaut und nicht angesehen.
- Messen: `wandle.py SZENEN.json AUS` → `dumpneu BIN AUS x.bin` → `mess2.py`, `ruck.py`. Fassung mit Umgebungsschaltern: `mm/KpLauf_mess.cpp`.
