import { ipcMain } from 'electron';
import simpleGit from 'simple-git';

export function setupGitHandlers() {

  ipcMain.handle('git:commit-and-push', async (_event, { shopPath, message }) => {
    const git = simpleGit(shopPath);

    const status = await git.status();
    if (status.files.length === 0) {
      return { success: false, message: 'Keine Änderungen gefunden.' };
    }

    await git.add('.');

    const commitMsg = message || `[LC Editor] ${new Date().toLocaleDateString('de-DE')}`;
    const result = await git.commit(commitMsg);

    await git.push();

    return {
      success: true,
      commitHash: result.commit,
      changedFiles: status.files.map(f => f.path),
      message: `Gepusht: ${result.commit.substring(0, 7)}`,
    };
  });

  ipcMain.handle('git:undo', async (_event, shopPath) => {
    const git = simpleGit(shopPath);
    await git.reset(['--soft', 'HEAD~1']);
    await git.push(['--force-with-lease']);
    return { success: true };
  });

  ipcMain.handle('git:discard', async (_event, shopPath) => {
    const git = simpleGit(shopPath);
    await git.checkout(['.']);
    return { success: true };
  });

  ipcMain.handle('git:history', async (_event, shopPath) => {
    const git = simpleGit(shopPath);
    try {
      const log = await git.log({ maxCount: 20 });
      return log.all.map(commit => ({
        hash: commit.hash.substring(0, 7),
        message: commit.message,
        date: commit.date,
        author: commit.author_name,
      }));
    } catch {
      return [];
    }
  });
}
