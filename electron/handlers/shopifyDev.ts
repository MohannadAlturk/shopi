import { ipcMain, BrowserWindow } from 'electron';
import { spawn, ChildProcess } from 'child_process';
import http from 'http';

const DEV_PORT = 9292;
const DEV_URL = `http://127.0.0.1:${DEV_PORT}`;

let devProcess: ChildProcess | null = null;

// Shopify CLI rendert eine formatierte Box-UI statt schlichter Textzeilen — statt das zu
// parsen, pollen wir einfach den fest vergebenen Port, bis der Dev-Server antwortet.
function waitUntilReady(timeoutMs: number): Promise<boolean> {
  const start = Date.now();
  return new Promise((resolve) => {
    const tryOnce = () => {
      const req = http.get(DEV_URL, (res) => {
        res.destroy();
        resolve(true);
      });
      req.on('error', () => {
        if (Date.now() - start > timeoutMs) {
          resolve(false);
        } else {
          setTimeout(tryOnce, 1000);
        }
      });
      req.setTimeout(2000, () => req.destroy());
    };
    tryOnce();
  });
}

export function setupShopifyDevHandlers(window: BrowserWindow) {

  ipcMain.handle('shopify-dev:start', async (_event, { shopPath, storeDomain }) => {
    if (devProcess) {
      throw new Error('Dev-Server läuft bereits.');
    }
    if (!storeDomain) {
      throw new Error('Kein Shopify-Store konfiguriert (siehe Settings).');
    }

    devProcess = spawn('shopify', [
      'theme', 'dev',
      '--store', storeDomain,
      '--path', shopPath,
      '--port', String(DEV_PORT),
      '--no-color',
    ], {
      cwd: shopPath,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    devProcess.stdout?.on('data', (d: Buffer) => window.webContents.send('shopify-dev:log', d.toString()));
    devProcess.stderr?.on('data', (d: Buffer) => window.webContents.send('shopify-dev:log', d.toString()));

    devProcess.on('exit', () => {
      devProcess = null;
      window.webContents.send('shopify-dev:status', { running: false, url: null });
    });

    devProcess.on('error', (err) => {
      devProcess = null;
      window.webContents.send('shopify-dev:status', { running: false, url: null, error: err.message });
    });

    const ready = await waitUntilReady(90000);
    if (!ready) {
      devProcess?.kill('SIGINT');
      devProcess = null;
      throw new Error('Dev-Server hat nicht rechtzeitig geantwortet.');
    }

    return { url: DEV_URL };
  });

  ipcMain.handle('shopify-dev:stop', () => {
    if (devProcess) {
      devProcess.kill('SIGINT');
      devProcess = null;
    }
    return { success: true };
  });

  window.on('closed', () => {
    devProcess?.kill('SIGINT');
    devProcess = null;
  });
}
