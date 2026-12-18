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
