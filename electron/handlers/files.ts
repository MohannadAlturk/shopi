import { ipcMain, dialog } from 'electron';
import fs from 'fs';

export function setupFileHandlers() {

  ipcMain.handle('files:read', async (_event, filePath: string) => {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      return { success: true, content };
    } catch (err) {
      return { success: false, error: String(err) };
    }
  });

  ipcMain.handle('files:select', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openFile', 'multiSelections'],
      title: 'Dateien an den Prompt anhängen',
    });

    if (result.canceled) {
      return [];
    }

    return result.filePaths;
  });
}
