const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('findApi', {
  run: (text, forward, next) => ipcRenderer.send('find:run', text, forward, next),
  clear: () => ipcRenderer.send('find:clear'),
  close: () => ipcRenderer.send('find:close'),
  onResult: (cb) => ipcRenderer.on('find:result', (e, r) => cb(r)),
  onFocus: (cb) => ipcRenderer.on('find:focus', () => cb())
});
