// Krachkeller – Windows-Hülle (Electron). Läuft offline; sucht beim Start nach Updates.
const { app, BrowserWindow, protocol, net, session, Menu, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { pathToFileURL } = require('url');

const SHELL_VERSION = '1.11.0';   // Version dieser Hülle (main.js/preload.js). Programm-Dateien kommen per Update.
const UPDATE_URL = process.env.KK_UPDATE_URL || 'https://jas9601.github.io/krachkeller/update/';

// Daten (eigene Kits, Einstellungen, Updates) bleiben im bisherigen Ordner – so geht beim Umbenennen nichts verloren
app.setPath('userData', path.join(app.getPath('appData'), 'Klangkeller'));

protocol.registerSchemesAsPrivileged([{ scheme: 'klang', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

const bundledRoot = path.join(__dirname, 'app');
let updRoot, ROOT;
const readVer = (dir) => { try { return JSON.parse(fs.readFileSync(path.join(dir, 'version.json'), 'utf8')).version; } catch { return null; } };
const cmpVer = (a, b) => { const pa = String(a).split('.').map(Number), pb = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0); return 0; };
function activeRoot() { const b = readVer(bundledRoot) || '0.0.0', u = readVer(updRoot); return (u && cmpVer(u, b) > 0) ? updRoot : bundledRoot; }

async function fetchManifest() {
  const r = await net.fetch(UPDATE_URL + 'version.json?t=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error('Update-Server antwortet nicht (' + r.status + ')');
  return r.json();
}

ipcMain.handle('kk-check', async () => {
  const cur = readVer(ROOT);
  const v = await fetchManifest();
  const total = (v.files || []).reduce((a, f) => a + (f.size || 0), 0);
  return { current: cur, latest: v.version, newer: cmpVer(v.version, cur) > 0, notes: v.notes || '', size: total,
           needsShell: v.shell && cmpVer(v.shell, SHELL_VERSION) > 0, shell: SHELL_VERSION };
});

ipcMain.handle('kk-install', async (e) => {
  const v = await fetchManifest();
  if (v.shell && cmpVer(v.shell, SHELL_VERSION) > 0) throw new Error('Dieses Update braucht eine neue Programm-Hülle – bitte einmal die neue ZIP herunterladen.');
  const tmp = updRoot + '-tmp'; fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
  const total = v.files.reduce((a, f) => a + f.size, 0); let done = 0;
  for (const f of v.files) {
    if (!/^[A-Za-z0-9._-]+$/.test(f.name)) throw new Error('Ungültiger Dateiname im Update');
    const r = await net.fetch(UPDATE_URL + f.name + '?v=' + encodeURIComponent(v.version), { cache: 'no-store' });
    if (!r.ok) throw new Error('Download fehlgeschlagen: ' + f.name);
    const buf = Buffer.from(await r.arrayBuffer());
    if (crypto.createHash('sha256').update(buf).digest('hex') !== f.sha256) throw new Error('Datei beschädigt angekommen: ' + f.name);
    fs.writeFileSync(path.join(tmp, f.name), buf);
    done += f.size; e.sender.send('kk-progress', done / total);
  }
  fs.writeFileSync(path.join(tmp, 'version.json'), JSON.stringify({ version: v.version, shell: v.shell, notes: v.notes }));
  const old = updRoot + '-old'; fs.rmSync(old, { recursive: true, force: true });
  if (fs.existsSync(updRoot)) fs.renameSync(updRoot, old);
  fs.renameSync(tmp, updRoot); fs.rmSync(old, { recursive: true, force: true });
  ROOT = activeRoot();
  return { ok: true, version: v.version };
});


function createWindow() {
  const w = new BrowserWindow({
    width: 1500, height: 920, minWidth: 1100, minHeight: 650, show: false,
    backgroundColor: '#0f1013', title: 'Krachkeller', icon: path.join(__dirname, 'icon.png'),
    webPreferences: { contextIsolation: true, sandbox: true, backgroundThrottling: false, preload: path.join(__dirname, 'preload.js') }
  });
  w.once('ready-to-show', () => { w.maximize(); w.show(); });
  w.loadURL('klang://app/index.html');
  w.webContents.on('will-prevent-unload', (e) => {
    const c = dialog.showMessageBoxSync(w, { type: 'question', buttons: ['Fortfahren', 'Abbrechen'], defaultId: 1, cancelId: 1,
      title: 'Krachkeller', message: 'Nicht gespeicherte Änderungen gehen verloren.', detail: 'Abbrechen und vorher speichern? (Strg+S)' });
    if (c === 0) e.preventDefault();
  });
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('klang://')) e.preventDefault(); });
}

app.whenReady().then(async () => {
  try { await session.defaultSession.clearCache(); } catch (e) {}   // nach Updates immer frische Programmdateien
  updRoot = path.join(app.getPath('userData'), 'update-app');
  ROOT = activeRoot();
  protocol.handle('klang', async (req) => {
    let p = decodeURIComponent(new URL(req.url).pathname || '/');
    if (p === '/') p = '/index.html';
    // Das KI-Trennmodell liegt fest im Programmordner (nicht im Update-Ordner)
    const base = p.startsWith('/models/') ? path.join(__dirname, 'models') : ROOT;
    const file = path.normalize(path.join(base, p.startsWith('/models/') ? p.slice(8) : p));
    if (!file.startsWith(base)) return new Response('nope', { status: 403 });
    if (!fs.existsSync(file)) return new Response('fehlt', { status: 404 });
    const r = await net.fetch(pathToFileURL(file).toString());
    // Isolation: erlaubt der KI-Trennung, alle Prozessorkerne zu nutzen
    const h = new Headers(r.headers); h.set('Cross-Origin-Opener-Policy', 'same-origin'); h.set('Cross-Origin-Embedder-Policy', 'require-corp'); h.set('Cache-Control', 'no-store');   // nie alte Programmdateien aus dem Zwischenspeicher
    return new Response(r.body, { status: r.status, headers: h });
  });
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(perm === 'media'));
  session.defaultSession.setPermissionCheckHandler((wc, perm) => perm === 'media');
  Menu.setApplicationMenu(null);
  createWindow();
});
app.on('window-all-closed', () => app.quit());
