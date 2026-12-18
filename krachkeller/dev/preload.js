// Krachkeller – sichere Brücke zwischen Programm-Oberfläche und Update-Funktion
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('kkUpdate', {
  check: () => ipcRenderer.invoke('kk-check'),
  install: () => ipcRenderer.invoke('kk-install'),
  onProgress: (cb) => ipcRenderer.on('kk-progress', (_e, p) => cb(p)),
});
