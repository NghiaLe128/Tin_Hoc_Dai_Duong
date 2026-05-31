const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  clearUserData: () => ipcRenderer.invoke('clear-user-data')
});
