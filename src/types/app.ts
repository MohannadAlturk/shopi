export interface CommitEntry {
  hash: string;
  message: string;
  date: string;
  author: string;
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

export interface ElectronAPI {
  selectShopFolder: () => Promise<string | null>;
  startClaude: (params: { shopPath: string; prompt: string; apiKey?: string; skillPrompt?: string }) => Promise<{
    success: boolean;
    changedFiles: string[];
    output: string;
  }>;
  cancelClaude: () => Promise<void>;
  confirmAndPush: (params: { shopPath: string; message: string }) => Promise<{
    success: boolean;
    message: string;
    commitHash?: string;
    changedFiles?: string[];
  }>;
  undoLastCommit: (shopPath: string) => Promise<{ success: boolean }>;
  getHistory: (shopPath: string) => Promise<CommitEntry[]>;
  discardChanges: (shopPath: string) => Promise<{ success: boolean }>;
  onClaudeOutput: (callback: (data: import('./claude').ClaudeOutputEvent) => void) => () => void;
  readFile: (filePath: string) => Promise<{ success: boolean; content?: string; error?: string }>;
  selectFiles: () => Promise<string[]>;
  getApiKey: () => Promise<string>;
  setApiKey: (key: string) => Promise<void>;
  getSavedShopPath: () => Promise<string | null>;
  saveShopPath: (shopPath: string) => Promise<void>;

  getStoreDomain: () => Promise<string>;
  setStoreDomain: (domain: string) => Promise<void>;
  startShopifyDev: (params: { shopPath: string; storeDomain: string }) => Promise<{ url: string }>;
  stopShopifyDev: () => Promise<{ success: boolean }>;
  onShopifyDevStatus: (callback: (data: ShopifyDevStatus) => void) => () => void;
  openExternal: (url: string) => Promise<void>;

  getSkills: () => Promise<Skill[]>;
  saveSkill: (skill: { id?: string; name: string; content: string }) => Promise<Skill[]>;
  deleteSkill: (id: string) => Promise<Skill[]>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
