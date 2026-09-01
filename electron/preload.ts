import { contextBridge, ipcRenderer } from 'electron';

export interface ClaudeOutputEvent {
  type: string;
  content?: string;
  toolName?: string;
  filePath?: string;
}

export interface ShopifyDevStatus {
  running: boolean;
  url: string | null;
  error?: string;
}

export interface Skill {
  id: string;
  name: string;
  content: string;
}

contextBridge.exposeInMainWorld('electronAPI', {
  selectShopFolder: () => ipcRenderer.invoke('shop:select-folder'),

  startClaude: (params: { shopPath: string; prompt: string; apiKey?: string; skillPrompt?: string }) =>
    ipcRenderer.invoke('claude:start', params),

  cancelClaude: () => ipcRenderer.invoke('claude:cancel'),

  confirmAndPush: (params: { shopPath: string; message: string }) =>
    ipcRenderer.invoke('git:commit-and-push', params),

  undoLastCommit: (shopPath: string) =>
    ipcRenderer.invoke('git:undo', shopPath),

  getHistory: (shopPath: string) =>
    ipcRenderer.invoke('git:history', shopPath),

  discardChanges: (shopPath: string) =>
    ipcRenderer.invoke('git:discard', shopPath),

  onClaudeOutput: (callback: (data: ClaudeOutputEvent) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, data: ClaudeOutputEvent) => callback(data);
    ipcRenderer.on('claude:output', listener);
    return () => ipcRenderer.removeListener('claude:output', listener);
  },

  readFile: (filePath: string) => ipcRenderer.invoke('files:read', filePath),
  selectFiles: () => ipcRenderer.invoke('files:select'),

  getApiKey: () => ipcRenderer.invoke('shop:get-api-key'),
  setApiKey: (key: string) => ipcRenderer.invoke('shop:set-api-key', key),
  getSavedShopPath: () => ipcRenderer.invoke('shop:get-path'),
  saveShopPath: (shopPath: string) => ipcRenderer.invoke('shop:save-path', shopPath),

  getStoreDomain: () => ipcRenderer.invoke('shop:get-store-domain'),
  setStoreDomain: (domain: string) => ipcRenderer.invoke('shop:set-store-domain', domain),

  startShopifyDev: (params: { shopPath: string; storeDomain: string }) =>
    ipcRenderer.invoke('shopify-dev:start', params),
  stopShopifyDev: () => ipcRenderer.invoke('shopify-dev:stop'),
  onShopifyDevStatus: (callback: (data: ShopifyDevStatus) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, data: ShopifyDevStatus) => callback(data);
    ipcRenderer.on('shopify-dev:status', listener);
    return () => ipcRenderer.removeListener('shopify-dev:status', listener);
  },

  openExternal: (url: string) => ipcRenderer.invoke('shell:open-external', url),

  getSkills: (): Promise<Skill[]> => ipcRenderer.invoke('skills:get-all'),
  saveSkill: (skill: { id?: string; name: string; content: string }): Promise<Skill[]> =>
    ipcRenderer.invoke('skills:save', skill),
  deleteSkill: (id: string): Promise<Skill[]> => ipcRenderer.invoke('skills:delete', id),
});
