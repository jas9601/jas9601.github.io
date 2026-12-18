# Krachkeller – Entwicklungs-Notizen

Krachkeller ist ein Mini-Studio für Windows (Electron-Hülle + Web-Audio-App).

## Wo liegt was
- `../update/` – die Programm-Dateien (index.html, app.js, engine.js, presets.js, analysis.js,
  baukasten.js, help.js, sounds.js, logo.svg) + `version.json`. Das ist gleichzeitig der Quellcode
  und die Update-Quelle: Die App lädt beim Start `version.json` und bietet neuere Versionen an.
- `dev/` – Windows-Hülle (`main.js`, `preload.js`, `package.json`), Build- und Veröffentlichungs-Skripte, Logo.

## Regeln für jede Änderung
1. **Handbuch pflegen:** Jede neue oder geänderte Funktion bekommt in `help.js` ein Thema
   (oder ein bestehendes wird angepasst): Titel, Suchwörter, „Wo“, Erklärung, „Siehe auch“.
   Das Handbuch soll am Ende alles abdecken.
2. **Version hochzählen** in `version.json` (`version`), mit verständlichen „Was ist neu?“-Notizen.
3. `shell` nur erhöhen, wenn sich `main.js`/`preload.js` ändern – dann braucht es eine neue ZIP
   (SHELL_VERSION in main.js anpassen).
4. Lizenzen: nur Sounds mit klarer, freier Lizenz einbauen; Quelle in Handbuch und LIESMICH nennen.
5. Nutzerdaten (eigene Kits/Sounds, Einstellungen) liegen in `%APPDATA%\Klangkeller` und der
   IndexedDB „klangkeller“ unter dem Schema `klang://` – diese Namen nicht ändern, sonst gehen Daten verloren.

## Bauen / Veröffentlichen
- `build.sh` baut `Krachkeller-Windows.zip` (Electron v33.2.1 win32-x64, Icon via resedit).
- `publish.py` kopiert die Programm-Dateien nach `krachkeller/update/` und schreibt `version.json` mit Prüfsummen.

## KI-Trennung (ab 1.17 / Hülle 1.10)
- Modell: Demucs v4 `htdemucs_6s` (MIT). `modell-export.py` exportiert den Kern (ohne STFT) nach ONNX,
  `modell-pack.py` packt Graph + fp16-Gewichte + ONNX-Runtime-Web (WASM/WebGPU) in `krachkeller-trenner.kkm`.
- STFT/iSTFT, Stückelung (7,8 s, 25 % Überlappung) und Normalisierung macht `separate.js` – exakt wie Demucs
  (getestet: Abweichung < −42 dB).
- Die Hülle liefert `klang://app/models/…` aus dem Programmordner und setzt COOP/COEP (→ alle CPU-Kerne).
  Ohne neue Hülle: .kkm über den Knopf im Aufteilen-Fenster installieren (liegt dann in IndexedDB „models“).
- Die .kkm-Datei gehört NICHT ins Pages-Repo (zu groß) – sie steckt in der Windows-ZIP.
