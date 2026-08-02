import { create } from 'zustand';
import type { ClaudeOutputEvent, AppPhase } from '../types/claude';

interface AppStore {
  shopPath: string;
  shopName: string;
  apiKey: string;
  isSetupDone: boolean;
  setShopPath: (path: string) => void;
  setApiKey: (key: string) => void;
  setSetupDone: (done: boolean) => void;

  // Editor-Session-Zustand liegt hier (statt in der Editor-Komponente), damit er den
  // Seitenwechsel zu "Verlauf"/"Settings" und zurück übersteht statt verloren zu gehen.
  phase: AppPhase;
  outputLines: ClaudeOutputEvent[];
  changedFiles: string[];
  statusMessage: string;
  setPhase: (phase: AppPhase) => void;
  addOutputLine: (line: ClaudeOutputEvent) => void;
  setOutputLines: (lines: ClaudeOutputEvent[]) => void;
  setChangedFiles: (files: string[] | ((prev: string[]) => string[])) => void;
  setStatusMessage: (message: string) => void;
  resetEditorSession: () => void;
}

export const useAppStore = create<AppStore>((set) => ({
  shopPath: '',
  shopName: '',
  apiKey: '',
  isSetupDone: false,
  setShopPath: (path) => set({ shopPath: path, shopName: path.split('/').pop() || path }),
  setApiKey: (key) => set({ apiKey: key }),
  setSetupDone: (done) => set({ isSetupDone: done }),

  phase: 'idle',
  outputLines: [],
  changedFiles: [],
  statusMessage: '',
  setPhase: (phase) => set({ phase }),
  addOutputLine: (line) => set((s) => ({ outputLines: [...s.outputLines, line] })),
  setOutputLines: (lines) => set({ outputLines: lines }),
  setChangedFiles: (files) =>
    set((s) => ({ changedFiles: typeof files === 'function' ? files(s.changedFiles) : files })),
  setStatusMessage: (message) => set({ statusMessage: message }),
  resetEditorSession: () => set({ phase: 'idle', outputLines: [], changedFiles: [], statusMessage: '' }),
}));
