const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pomodoroAPI', {
  stats: {
    save: (data) => ipcRenderer.invoke('stats:save', data),
    load: () => ipcRenderer.invoke('stats:load'),
  },
  notification: {
    show: (title, body) => ipcRenderer.invoke('notification:show', title, body),
  },
  tray: {
    update: (iconName, tooltip) => ipcRenderer.send('tray:update', iconName, tooltip),
    onToggleWindow: (callback) => ipcRenderer.on('tray:toggle-window', callback),
  },
});
