# Markt- & Saisonverkauf + Markthilfe – Hinweise für die Weiterentwicklung

## Feste Regeln (Wunsch der Nutzerin)
- **Jede Neuerung kommt auch in die Anleitung der jeweiligen App**, damit alles intuitiv bleibt:
  - Haupt-App: `saisonverkauf/help.js` → `GUIDE` (Kapitel) und bei Bedarf `TOUR` (Schritte der geführten Tour)
  - Markthilfe: `markthilfe/mh.js` → `MH_GUIDE`
  - Wo passend auch in die **Tutorial-Kampagne** (Haupt-App: `saisonverkauf/missionen.js` → `MISSIONS`, Markthilfe: `MH_MISSIONS` in `mh.js`) und in die **Tour** (`TOUR` in `help.js`, jeder Schritt öffnet sein Fenster selbst).
- Features erst genau besprechen, gebaut wird erst nach einem ausdrücklichen „los“.
- Knopfnamen in der Anleitung genau so schreiben, wie sie in der App heißen.

## Aufbau
- `saisonverkauf/`: Haupt-App. `core.js` (Daten, Hilfsfunktionen, Blätter), `kasse.js` (Verkauf – wird auch von der Markthilfe geladen), `numpad.js` (eigener Zahlenblock für alle Betragsfelder: `<input ${NUM}>`, auch Markthilfe), `qr.js` (QR-Abgleich, auch Markthilfe), `views.js` (Ansichten), `lists.js` (PDFs), `help.js` (Anleitung, Tour, Übungsmodus), `kampagne.js` (Kampagnen-Motor, auch Markthilfe), `missionen.js` (10 Missionen), `lib/` (jsQR Apache-2.0, qrcode-generator MIT).
- `markthilfe/`: Helfer-App, lädt `core.js`, `kasse.js`, `qr.js` und `app.css` aus `../saisonverkauf/`.
- Bei jedem Update: `?v=` in beiden `index.html`, `V` in beiden `sw.js`, `QR_V` in `qr.js` und die Versionsnummern (`VERSION` in core.js, `MH_VERSION` in mh.js) hochzählen.
