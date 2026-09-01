import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron';
import path from 'path';
import { execSync } from 'child_process';
import { setupClaudeHandlers } from './handlers/claude';
import { setupGitHandlers } from './handlers/git';
import { setupFileHandlers } from './handlers/files';
import { setupShopHandlers } from './handlers/shop';
import { setupShopifyDevHandlers } from './handlers/shopifyDev';
import { setupSkillsHandlers } from './handlers/skills';

let mainWindow: BrowserWindow | null = null;

// Aus dem Finder gestartete Apps erben nicht das PATH der Login-Shell (z.B. /usr/local/bin,
// wo `claude` per npm/Homebrew installiert ist) — nur das minimale launchd-PATH. Deshalb hier
// einmalig das echte Shell-PATH nachladen, sonst schlägt spawn('claude', ...) mit ENOENT fehl.
function fixPath() {
  if (process.platform !== 'darwin') return;
  try {
    const shell = process.env.SHELL || '/bin/zsh';
    const shellPath = execSync(`${shell} -ilc 'echo -n $PATH'`, { encoding: 'utf-8' }).trim();
    if (shellPath) {
      const merged = [...new Set([...shellPath.split(':'), ...(process.env.PATH || '').split(':')])];
      process.env.PATH = merged.join(':');
    }
  } catch {
    // Fallback: bereits vorhandenes PATH unverändert lassen.
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 650,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#0a0a0a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  fixPath();
  createWindow();
  setupClaudeHandlers(mainWindow!);
  setupGitHandlers();
  setupFileHandlers();
  setupShopHandlers();
  setupShopifyDevHandlers(mainWindow!);
  setupSkillsHandlers();
  ipcMain.handle('shell:open-external', (_event, url: string) => shell.openExternal(url));
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
