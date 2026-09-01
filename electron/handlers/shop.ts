import { ipcMain, dialog } from 'electron';
import Store from 'electron-store';

const store = new Store<{ shopPath: string; apiKey: string; storeDomain: string }>();

export function setupShopHandlers() {

  ipcMain.handle('shop:select-folder', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory'],
      title: 'Shopify Shop-Ordner auswählen',
    });

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    const shopPath = result.filePaths[0];
    store.set('shopPath', shopPath);
    return shopPath;
  });

  ipcMain.handle('shop:get-path', () => {
    return store.get('shopPath', null);
  });

  ipcMain.handle('shop:save-path', (_event, shopPath: string) => {
    store.set('shopPath', shopPath);
  });

  ipcMain.handle('shop:get-api-key', () => {
    return store.get('apiKey', '');
  });

  ipcMain.handle('shop:set-api-key', (_event, key: string) => {
    store.set('apiKey', key);
  });

  ipcMain.handle('shop:get-store-domain', () => {
    return store.get('storeDomain', '');
  });

  ipcMain.handle('shop:set-store-domain', (_event, domain: string) => {
    store.set('storeDomain', domain);
  });
}
