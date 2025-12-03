import { app, BrowserWindow } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 900,
    titleBarStyle: 'hiddenInset', // Mac style
    backgroundColor: '#050505',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false, // Simple setup for local tools
    },
  });

  // Check if we are in dev mode (looking for dev script args or env)
  // But a simpler check for built files existence is often robust enough for starters
  // OR typically we check process.env.NODE_ENV
  
  // For 'npm run electron:dev', usually we want to load localhost
  // But since we didn't setup concurrently, 'electron .' runs alongside 'vite' manually? 
  // A robust pattern is:
  
  if (!app.isPackaged) {
    // Development: Load standard Vite port
    win.loadURL('http://localhost:5173');
    win.webContents.openDevTools();
  } else {
    // Production: Load built file
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});