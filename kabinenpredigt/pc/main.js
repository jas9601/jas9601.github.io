// Kabinenpredigt für Windows: eigenes Programmfenster um die Web-App. Updates kommen automatisch (wie auf dem Handy), offline läuft sie aus dem Zwischenspeicher.
const { app, BrowserWindow, shell, Menu, globalShortcut } = require('electron');
const path = require('path');
const URL0 = 'https://jas9601.github.io/kabinenpredigt/';
app.commandLine.appendSwitch('force_high_performance_gpu'); // die RTX statt der Onboard-Grafik
app.commandLine.appendSwitch('enable-unsafe-webgpu');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
function create() {
  const win = new BrowserWindow({ width: 1600, height: 900, minWidth: 900, minHeight: 600, backgroundColor: '#0b0f14', title: 'Kabinenpredigt', icon: path.join(__dirname, 'icon.png'), autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true, backgroundThrottling: false } });
  Menu.setApplicationMenu(null);
  win.loadURL(URL0);
  win.webContents.setWindowOpenHandler(({ url }) => { if (!url.startsWith(URL0)) { shell.openExternal(url); return { action: 'deny' }; } return { action: 'allow' }; });
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } if (i.type === 'keyDown' && i.key === 'F5') { win.webContents.reload(); e.preventDefault(); } });
  win.webContents.on('did-fail-load', () => setTimeout(() => win.loadURL(URL0), 3000)); // ohne Netz beim allerersten Start: erneut versuchen
}
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
