set -e
cd /home/claude/kk/electron
rm -rf out && mkdir -p out/Krachkeller
cd out/Krachkeller && unzip -q ../../electron.zip && cd ../..
mv out/Krachkeller/electron.exe out/Krachkeller/Krachkeller.exe
rm -f out/Krachkeller/resources/default_app.asar
mkdir -p out/Krachkeller/resources/app/app
cp src/main.js src/preload.js src/package.json icon.png out/Krachkeller/resources/app/
cp ../app/index.html ../app/app.js ../app/engine.js ../app/presets.js ../app/sounds.js ../app/inst.js ../app/grooves.js ../app/analysis.js ../app/baukasten.js ../app/help.js ../app/drummer.js ../app/separate.js ../app/select.js ../app/version.json ../app/logo.svg out/Krachkeller/resources/app/app/

mkdir -p out/Krachkeller/resources/app/models && cp /home/claude/sep/krachkeller-trenner.kkm /home/claude/kits/krachkeller-drs-kit.kkd /home/claude/kits/krachkeller-muldjord-kit.kkd out/Krachkeller/resources/app/models/
node seticon.js out/Krachkeller/Krachkeller.exe
cat > out/Krachkeller/LIESMICH.txt <<'TXT'
KRACHKELLER – Mini-Studio
=========================
Starten: Doppelklick auf "Krachkeller.exe".
Tipp: Rechtsklick auf Krachkeller.exe -> "Senden an" -> "Desktop (Verknüpfung erstellen)".

Läuft komplett offline. Keine Installation, keine Treiber nötig.
Beim ersten Start fragt Windows evtl. nach Mikrofon-Zugriff (nur für Aufnahmen nötig).
Falls Windows "Der Computer wurde durch Windows geschützt" meldet:
"Weitere Informationen" -> "Trotzdem ausführen" (das Programm ist nicht digital signiert).

Updates: Krachkeller sucht beim Start selbst nach neuen Versionen.

Sounds: Virtuosity Drums (Versilian Studios, CC0) · AVL Drumkits Black Pearl & Red Zeppelin (Glen MacArthur, CC-BY-SA 4.0) · MusyngKite-Soundfont E-Gitarre/E-Bass (CC-BY-SA 3.0) · DRS-Kit (DrumGizmo-Team & Jes Eiler/DRSDrums, CC-BY 4.0).
KI-Trennung: Demucs v4 / htdemucs_6s (Meta Platforms, MIT-Lizenz) · ONNX Runtime Web (Microsoft, MIT-Lizenz).
Programm-Hülle: Electron (MIT-Lizenz).
TXT
cd out && rm -f ../Krachkeller-Windows.zip && zip -qr -9 ../Krachkeller-Windows.zip Krachkeller && cd .. && ls -la Krachkeller-Windows.zip
