import { create } from 'zustand';
import type { ClaudeOutputEvent, AppPhase } from '../types/claude';
import type { Skill } from '../types/app';

export type DevServerStatus = 'stopped' | 'starting' | 'running' | 'error';

interface AppStore {
  shopPath: string;
  shopName: string;
  apiKey: string;
  storeDomain: string;
  isSetupDone: boolean;
  setShopPath: (path: string) => void;
  setApiKey: (key: string) => void;
  setStoreDomain: (domain: string) => void;
  setSetupDone: (done: boolean) => void;

  // Dev-Server-Status übersteht ebenfalls Seitenwechsel, damit der "Live"-Button in der
  // Titelleiste unabhängig davon korrekt bleibt, welche Seite gerade angezeigt wird.
  devServerStatus: DevServerStatus;
  devServerUrl: string | null;
  setDevServerStatus: (status: DevServerStatus) => void;
  setDevServerUrl: (url: string | null) => void;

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

  // Skills: in Settings verwaltet, im Prompt-Bereich auswählbar. Wird als
  // --append-system-prompt an Claude Code weitergegeben.
  skills: Skill[];
  selectedSkillId: string | null;
  setSkills: (skills: Skill[]) => void;
  setSelectedSkillId: (id: string | null) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  shopPath: '',
  shopName: '',
  apiKey: '',
  storeDomain: '',
  isSetupDone: false,
  setShopPath: (path) => set({ shopPath: path, shopName: path.split('/').pop() || path }),
  setApiKey: (key) => set({ apiKey: key }),
  setStoreDomain: (domain) => set({ storeDomain: domain }),
  setSetupDone: (done) => set({ isSetupDone: done }),

  devServerStatus: 'stopped',
  devServerUrl: null,
  setDevServerStatus: (status) => set({ devServerStatus: status }),
  setDevServerUrl: (url) => set({ devServerUrl: url }),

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

  skills: [],
  selectedSkillId: null,
  setSkills: (skills) => set({ skills }),
  setSelectedSkillId: (id) => set({ selectedSkillId: id }),
}));
