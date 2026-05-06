const { app, BrowserWindow, Tray, Menu, nativeImage, Notification, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow = null;
let tray = null;

const STATS_FILE = path.join(app.getPath('userData'), 'pomodoro-stats.json');

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 420,
    height: 600,
    resizable: false,
    title: '番茄钟',
    icon: path.join(__dirname, 'src', 'assets', 'icons', 'app-icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
    show: false,
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createTray() {
  const iconPath = path.join(__dirname, 'src', 'assets', 'icons', 'tray-idle.png');
  const icon = nativeImage.createFromPath(iconPath);
  tray = new Tray(icon);
  tray.setToolTip('番茄钟');

  const contextMenu = Menu.buildFromTemplate([
    { label: '显示窗口', click: () => { mainWindow && mainWindow.show(); } },
    { type: 'separator' },
    { label: '退出', click: () => { app.isQuitting = true; app.quit(); } },
  ]);
  tray.setContextMenu(contextMenu);

  tray.on('click', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
        mainWindow.focus();
      }
    }
  });
}

app.whenReady().then(() => {
  createWindow();
  createTray();
});

app.on('window-all-closed', () => {
  // Do not quit on window close (minimize to tray)
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  } else {
    mainWindow.show();
  }
});

// --- IPC Handlers ---

ipcMain.handle('stats:load', async () => {
  try {
    if (fs.existsSync(STATS_FILE)) {
      const data = fs.readFileSync(STATS_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Failed to load stats:', err);
  }
  return { daily: {}, sessions: [], lastUpdated: null };
});

ipcMain.handle('stats:save', async (_event, data) => {
  try {
    const tmp = STATS_FILE + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmp, STATS_FILE);
    return true;
  } catch (err) {
    console.error('Failed to save stats:', err);
    return false;
  }
});

ipcMain.handle('notification:show', async (_event, title, body) => {
  try {
    const notif = new Notification({ title, body });
    notif.show();
    return true;
  } catch (err) {
    console.error('Notification failed:', err);
    return false;
  }
});

ipcMain.on('tray:update', (_event, iconName, tooltip) => {
  if (tray) {
    const iconPath = path.join(__dirname, 'src', 'assets', 'icons', iconName);
    try {
      const icon = nativeImage.createFromPath(iconPath);
      if (!icon.isEmpty()) {
        tray.setImage(icon);
      }
    } catch (_) {
      // ignore icon errors
    }
    tray.setToolTip(tooltip);
  }
});

ipcMain.handle('tray:toggle-window-ready', () => {
  if (mainWindow) {
    mainWindow.webContents.send('tray:toggle-window');
  }
});
