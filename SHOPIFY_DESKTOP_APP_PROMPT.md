# 🖥️ Shopify AI Editor — Mac Desktop App
### Vollständige Baupläne für Claude Code

> **Auftraggeber:** Lang Consulting GmbH  
> **Ziel:** Eine native Mac Desktop-App (.dmg) die Shopify Theme-Dateien per Claude Code bearbeitet, Live-Output zeigt, und automatisch auf GitHub pusht — ohne Terminal, ohne Git-Kenntnisse.

---

## 🎯 Was die App macht (Kurzversion)

1. User öffnet die App (wie jede andere Mac-App)
2. Gibt einen Prompt ein: *"Mach den Kaufen-Button grün"*
3. App startet Claude Code im Hintergrund auf dem lokalen Shop-Ordner
4. **Live-Output:** User sieht in Echtzeit was Claude Code gerade liest/schreibt (wie ein Terminal, aber schön)
5. Claude zeigt einen Plan: *"Ich werde diese 3 Dateien ändern..."*
6. User klickt **"Bestätigen"** oder **"Abbrechen"**
7. Nach Bestätigung: automatischer `git add . && git commit && git push`
8. Shopify sieht den Push → Shop updated live

---

## 🛠️ Tech Stack — Begründung

| Was | Womit | Warum |
|---|---|---|
| **Desktop Framework** | **Electron 34+** | VS Code, Slack, Figma nutzen es. Bewährt. `.dmg` mit einem Befehl. Kein Rust nötig. |
| **Frontend UI** | **React 18 + TypeScript** | Komponent-basiert, große Community, passt zu Electron |
| **Styling** | **Tailwind CSS** | Schnell, kein CSS schreiben, Dark Mode nativ |
| **Build Tool** | **Vite** | Extrem schnell, perfekt für Electron+React |
| **Packaging** | **electron-builder** | Erstellt `.dmg` für Mac, signiert die App, Auto-Updates möglich |
| **Claude Integration** | **`@anthropic-ai/claude-code-sdk`** | Offizielles SDK um Claude Code als Subprozess zu steuern |
| **Git** | **`simple-git`** (npm) | Git-Operationen aus Node.js ohne Terminal |
| **Code-Highlighting** | **`@uiw/react-codemirror`** | Schöner Code-Editor/Viewer mit Syntax-Highlighting für Liquid/CSS |
| **Diff-Ansicht** | **`react-diff-viewer-continued`** | Zeigt Vorher/Nachher der Änderungen |

---

## 📁 Projektstruktur

```
shopify-ai-editor-desktop/
├── electron/
│   ├── main.ts                  # Electron Hauptprozess — startet das Fenster
│   ├── preload.ts               # Brücke zwischen Electron und React (IPC)
│   └── handlers/
│       ├── claude.ts            # Claude Code SDK — startet/stoppt Claude
│       ├── git.ts               # Git add/commit/push via simple-git
│       ├── files.ts             # Lokale Dateien lesen/schreiben
│       └── shop.ts              # Shopify-Ordner öffnen/verwalten
├── src/
│   ├── App.tsx                  # Root Komponente, Router
│   ├── main.tsx                 # React Entry Point
│   ├── pages/
│   │   ├── Setup.tsx            # Erster Start: Shop-Ordner auswählen
│   │   ├── Editor.tsx           # Haupt-Editor (Prompt + Live-Output)
│   │   └── History.tsx          # Commit-Historie
│   ├── components/
│   │   ├── PromptInput.tsx      # Textfeld für den Prompt
│   │   ├── LiveOutput.tsx       # Echtzeit Claude Code Output (Terminal-Style)
│   │   ├── PlanPreview.tsx      # "Claude will folgende Dateien ändern..."
│   │   ├── DiffViewer.tsx       # Vorher/Nachher Code-Vergleich
│   │   ├── ConfirmBar.tsx       # Bestätigen / Abbrechen Buttons
│   │   ├── StatusBar.tsx        # Unten: aktueller Status
│   │   ├── ShopSelector.tsx     # Shop-Ordner wechseln
│   │   └── CommitHistory.tsx    # Liste der letzten Commits
│   ├── store/
│   │   └── appStore.ts          # Zustand der App (Zustand library)
│   ├── types/
│   │   ├── claude.ts            # Claude Output Types
│   │   └── app.ts               # App State Types
│   └── styles/
│       └── globals.css          # CSS Variables (Lang Consulting Design)
├── public/
│   ├── icon.png                 # App-Icon (512x512, Gold auf Schwarz)
│   └── icon.icns               # Mac-spezifisches Icon Format
├── electron-builder.config.js   # Build-Konfiguration für .dmg
├── vite.config.ts               # Vite + Electron Plugin Config
├── tailwind.config.ts
├── tsconfig.json
├── tsconfig.node.json
└── package.json
```

---

## 🎨 Design (Lang Consulting Style)

### CSS Variables — `src/styles/globals.css`

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

:root {
  /* Hintergründe */
  --bg-primary:    #0a0a0a;
  --bg-secondary:  #111111;
  --bg-tertiary:   #1a1a1a;
  --bg-hover:      #222222;

  /* Gold-Akzent (Lang Consulting Markenfarbe) */
  --gold:          #C9A84C;
  --gold-light:    #E0C070;
  --gold-dim:      rgba(201, 168, 76, 0.15);

  /* Text */
  --text-primary:  #FFFFFF;
  --text-secondary:#A0A0A0;
  --text-muted:    #555555;

  /* Borders */
  --border:        #2a2a2a;
  --border-focus:  #C9A84C;

  /* Status */
  --success:       #22c55e;
  --error:         #ef4444;
  --warning:       #f59e0b;
  --info:          #3b82f6;

  /* Live-Output Terminal */
  --terminal-bg:   #0d0d0d;
  --terminal-text: #e2e8f0;
  --terminal-green:#4ade80;
  --terminal-blue: #60a5fa;
  --terminal-gold: #fbbf24;
}

* { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: 'Inter', -apple-system, sans-serif;
  background: var(--bg-primary);
  color: var(--text-primary);
  /* Mac-typisches: kein User-Select auf UI-Elementen */
  -webkit-user-select: none;
  user-select: none;
}

/* Text in Input-Feldern und Code-Blöcken darf selektiert werden */
input, textarea, code, pre, .selectable {
  -webkit-user-select: text;
  user-select: text;
}
```

### Schriften & Abstände
- Font: `Inter` (wie langconsulting.de)
- Basis-Padding: `20px`
- Border-Radius: `10px` Karten, `6px` Buttons/Inputs
- Fenster-Mindestgröße: `900px × 650px`

---

## 🏗️ Electron Hauptprozess — `electron/main.ts`

```typescript
import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron';
import path from 'path';
import { setupClaudeHandlers } from './handlers/claude';
import { setupGitHandlers } from './handlers/git';
import { setupFileHandlers } from './handlers/files';

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 650,
    titleBarStyle: 'hiddenInset',   // Mac: schöne native Titelleiste
    backgroundColor: '#0a0a0a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,        // Sicherheit: aus
      contextIsolation: true,        // Sicherheit: an
    },
  });

  // Im Dev-Modus: Vite Dev Server laden
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    // Im Prod-Modus: gebautes React laden
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();
  setupClaudeHandlers(mainWindow!);
  setupGitHandlers();
  setupFileHandlers();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
```

---

## 🔌 Preload-Script (IPC Brücke) — `electron/preload.ts`

```typescript
import { contextBridge, ipcRenderer } from 'electron';

// Definiert was React vom Electron-Backend aufrufen darf
contextBridge.exposeInMainWorld('electronAPI', {
  
  // Shop-Ordner auswählen (öffnet nativen Mac Ordner-Dialog)
  selectShopFolder: () => ipcRenderer.invoke('shop:select-folder'),
  
  // Claude Code starten
  startClaude: (params: { shopPath: string; prompt: string }) =>
    ipcRenderer.invoke('claude:start', params),
  
  // Claude abbrechen
  cancelClaude: () => ipcRenderer.invoke('claude:cancel'),
  
  // Änderungen bestätigen und auf GitHub pushen
  confirmAndPush: (params: { shopPath: string; message: string }) =>
    ipcRenderer.invoke('git:commit-and-push', params),
  
  // Letzten Commit rückgängig machen
  undoLastCommit: (shopPath: string) =>
    ipcRenderer.invoke('git:undo', shopPath),
  
  // Commit-Historie laden
  getHistory: (shopPath: string) =>
    ipcRenderer.invoke('git:history', shopPath),
  
  // Echtzeit-Events von Claude Code empfangen (Streaming)
  onClaudeOutput: (callback: (data: ClaudeOutputEvent) => void) => {
    ipcRenderer.on('claude:output', (_event, data) => callback(data));
    return () => ipcRenderer.removeAllListeners('claude:output');
  },
  
  // Dateiinhalt lesen (für Diff-Ansicht)
  readFile: (filePath: string) => ipcRenderer.invoke('files:read', filePath),
});
```

---

## 🤖 Claude Code Handler — `electron/handlers/claude.ts`

Das ist das Herzstück. Startet Claude Code als Subprozess und streamt den Output zurück an React.

```typescript
import { ipcMain, BrowserWindow } from 'electron';
import { spawn, ChildProcess } from 'child_process';
import path from 'path';

let claudeProcess: ChildProcess | null = null;

export function setupClaudeHandlers(window: BrowserWindow) {
  
  ipcMain.handle('claude:start', async (_event, { shopPath, prompt }) => {
    // Falls Claude noch läuft, erst abbrechen
    if (claudeProcess) {
      claudeProcess.kill();
      claudeProcess = null;
    }

    return new Promise((resolve, reject) => {
      // Claude Code als Subprozess starten
      // claude ist das CLI-Tool von Anthropic (muss installiert sein: npm install -g @anthropic-ai/claude-code)
      claudeProcess = spawn('claude', [
        '--print',           // Nicht-interaktiv: gibt Output als Text aus
        '--output-format', 'stream-json',  // Strukturiertes JSON-Streaming
        prompt
      ], {
        cwd: shopPath,       // WICHTIG: Im Shop-Ordner ausführen
        env: {
          ...process.env,
          ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
        },
      });

      let fullOutput = '';
      const changedFiles: string[] = [];

      // stdout: Claude's Output in Echtzeit lesen
      claudeProcess.stdout?.on('data', (data: Buffer) => {
        const text = data.toString();
        fullOutput += text;

        // Jede Zeile parsen (stream-json gibt eine JSON-Zeile pro Event)
        const lines = text.split('\n').filter(Boolean);
        for (const line of lines) {
          try {
            const event = JSON.parse(line);
            
            // Event an React schicken (für Live-Output)
            window.webContents.send('claude:output', {
              type: event.type,           // 'text', 'tool_use', 'tool_result', etc.
              content: event.content,
              toolName: event.tool_name,  // z.B. 'write_file', 'read_file'
              filePath: event.file_path,  // Welche Datei wird gerade bearbeitet
            });

            // Geänderte Dateien tracken
            if (event.type === 'tool_use' && event.tool_name === 'write_file') {
              changedFiles.push(event.file_path);
            }
          } catch {
            // Kein JSON (normaler Text) — direkt weiterleiten
            window.webContents.send('claude:output', {
              type: 'text',
              content: line,
            });
          }
        }
      });

      // stderr: Fehler
      claudeProcess.stderr?.on('data', (data: Buffer) => {
        window.webContents.send('claude:output', {
          type: 'error',
          content: data.toString(),
        });
      });

      // Prozess beendet
      claudeProcess.on('close', (code) => {
        claudeProcess = null;
        if (code === 0) {
          resolve({ success: true, changedFiles, output: fullOutput });
        } else {
          reject(new Error(`Claude beendet mit Code ${code}`));
        }
      });

      claudeProcess.on('error', (err) => {
        reject(new Error(`Claude konnte nicht gestartet werden: ${err.message}`));
      });
    });
  });

  // Claude abbrechen
  ipcMain.handle('claude:cancel', () => {
    if (claudeProcess) {
      claudeProcess.kill('SIGINT');
      claudeProcess = null;
    }
  });
}
```

---

## 📦 Git Handler — `electron/handlers/git.ts`

```typescript
import { ipcMain } from 'electron';
import simpleGit from 'simple-git';

export function setupGitHandlers() {

  // Commit + Push
  ipcMain.handle('git:commit-and-push', async (_event, { shopPath, message }) => {
    const git = simpleGit(shopPath);
    
    // Status prüfen
    const status = await git.status();
    if (status.files.length === 0) {
      return { success: false, message: 'Keine Änderungen gefunden.' };
    }

    // Alle Änderungen stagen
    await git.add('.');
    
    // Commit mit automatischer Nachricht
    const commitMsg = message || `[LC Editor] ${new Date().toLocaleDateString('de-DE')}`;
    const result = await git.commit(commitMsg);
    
    // Auf Remote pushen
    await git.push();
    
    return {
      success: true,
      commitHash: result.commit,
      changedFiles: status.files.map(f => f.path),
      message: `✅ Gepusht: ${result.commit.substring(0, 7)}`,
    };
  });

  // Letzten Commit rückgängig (soft reset — Dateien bleiben geändert)
  ipcMain.handle('git:undo', async (_event, shopPath) => {
    const git = simpleGit(shopPath);
    await git.reset(['--soft', 'HEAD~1']);
    await git.push(['--force-with-lease']);
    return { success: true };
  });

  // Commit-Historie laden
  ipcMain.handle('git:history', async (_event, shopPath) => {
    const git = simpleGit(shopPath);
    const log = await git.log({ maxCount: 20 });
    return log.all.map(commit => ({
      hash: commit.hash.substring(0, 7),
      message: commit.message,
      date: commit.date,
      author: commit.author_name,
    }));
  });
}
```

---

## 🖥️ React Frontend — Haupt-Editor `src/pages/Editor.tsx`

```typescript
import { useState, useRef, useEffect } from 'react';
import PromptInput from '../components/PromptInput';
import LiveOutput from '../components/LiveOutput';
import PlanPreview from '../components/PlanPreview';
import ConfirmBar from '../components/ConfirmBar';
import StatusBar from '../components/StatusBar';

type AppPhase = 
  | 'idle'          // Warte auf Prompt
  | 'running'       // Claude läuft gerade
  | 'awaiting'      // Claude fertig, warte auf Bestätigung
  | 'pushing'       // Git push läuft
  | 'done'          // Fertig
  | 'error';        // Fehler

export default function Editor() {
  const [phase, setPhase] = useState<AppPhase>('idle');
  const [outputLines, setOutputLines] = useState<OutputLine[]>([]);
  const [changedFiles, setChangedFiles] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState('');
  const shopPath = useAppStore(s => s.shopPath);

  async function handleSubmit(prompt: string) {
    setPhase('running');
    setOutputLines([]);
    setChangedFiles([]);

    // Live-Output Events abonnieren
    const unsubscribe = window.electronAPI.onClaudeOutput((event) => {
      setOutputLines(prev => [...prev, event]);
      if (event.type === 'tool_use' && event.toolName === 'write_file') {
        setChangedFiles(prev => [...new Set([...prev, event.filePath])]);
      }
    });

    try {
      await window.electronAPI.startClaude({ shopPath, prompt });
      setPhase('awaiting');
    } catch (err) {
      setPhase('error');
      setStatusMessage(String(err));
    } finally {
      unsubscribe();
    }
  }

  async function handleConfirm() {
    setPhase('pushing');
    try {
      const result = await window.electronAPI.confirmAndPush({
        shopPath,
        message: `[LC Editor] ${outputLines.find(l => l.type === 'text')?.content?.substring(0, 60) || 'Shop-Änderung'}`,
      });
      setStatusMessage(result.message);
      setPhase('done');
    } catch (err) {
      setPhase('error');
      setStatusMessage(String(err));
    }
  }

  async function handleCancel() {
    await window.electronAPI.cancelClaude();
    setPhase('idle');
    setOutputLines([]);
  }

  return (
    <div className="editor-layout">
      {/* Oben: Prompt-Eingabe */}
      <PromptInput
        onSubmit={handleSubmit}
        disabled={phase === 'running' || phase === 'pushing'}
        phase={phase}
      />

      {/* Mitte: Live-Output */}
      {outputLines.length > 0 && (
        <LiveOutput lines={outputLines} phase={phase} />
      )}

      {/* Geänderte Dateien Vorschau */}
      {phase === 'awaiting' && changedFiles.length > 0 && (
        <PlanPreview files={changedFiles} shopPath={shopPath} />
      )}

      {/* Bestätigen / Abbrechen */}
      {(phase === 'running' || phase === 'awaiting') && (
        <ConfirmBar
          phase={phase}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          changedFilesCount={changedFiles.length}
        />
      )}

      {/* Status-Leiste unten */}
      <StatusBar phase={phase} message={statusMessage} />
    </div>
  );
}
```

---

## ⚡ Live-Output Komponente — `src/components/LiveOutput.tsx`

Das ist das coolste Feature. Zeigt in Echtzeit was Claude gerade tut — wie ein Terminal, aber schön und verständlich.

```typescript
// Jedes Event bekommt eine eigene Zeile mit Icon und Farbe:

// 📖 [Lesen]    sections/header.liquid          → Blau
// ✏️ [Schreiben] assets/base.css                → Gold
// 💭 [Denken]   "Ich analysiere die Struktur..." → Grau (Italic)
// ✅ [Fertig]   3 Dateien wurden geändert        → Grün
// ❌ [Fehler]   Datei nicht gefunden             → Rot

const EVENT_ICONS: Record<string, string> = {
  read_file:    '📖',
  write_file:   '✏️',
  text:         '💭',
  tool_result:  '✅',
  error:        '❌',
};

const EVENT_COLORS: Record<string, string> = {
  read_file:  'var(--info)',
  write_file: 'var(--gold)',
  text:       'var(--text-secondary)',
  error:      'var(--error)',
};

// Design: schwarzer Terminal-Hintergrund, Monospace-Font, smooth scroll
// Neue Zeilen erscheinen unten, automatisches Scrollen
```

**Visual Design der Live-Output Box:**
```
┌─────────────────────────────────────────────────────────┐
│  🔄 Claude arbeitet...                         [Abbrechen]│
├─────────────────────────────────────────────────────────┤
│  💭  Ich analysiere deinen Shop-Header...               │
│  📖  Lese sections/header.liquid                        │
│  📖  Lese assets/base.css                               │
│  💭  Der Button ist in Zeile 234 der base.css...        │
│  ✏️   Schreibe assets/base.css                    [Gold] │
│  💭  Ich ändere .btn-primary background zu #22c55e      │
│  ✅  Fertig — 1 Datei geändert                          │
└─────────────────────────────────────────────────────────┘
```

---

## ✅ Bestätigungs-Flow — `src/components/ConfirmBar.tsx`

Nachdem Claude fertig ist:

```
┌─────────────────────────────────────────────────────────────┐
│  Claude hat 2 Dateien geändert:                             │
│    • assets/base.css                                        │
│    • sections/main-product.liquid                           │
│                                                             │
│  [🔍 Änderungen ansehen]  [❌ Verwerfen]  [✅ Bestätigen & Pushen] │
└─────────────────────────────────────────────────────────────┘
```

- **"Änderungen ansehen"** → öffnet DiffViewer Modal (Vorher/Nachher)
- **"Verwerfen"** → `git checkout .` (alle Änderungen rückgängig)
- **"Bestätigen & Pushen"** → `git add . && git commit && git push`

---

## 🔍 Diff-Viewer Modal — `src/components/DiffViewer.tsx`

Zeigt für jede geänderte Datei den Vorher/Nachher-Vergleich:

```typescript
import ReactDiffViewer from 'react-diff-viewer-continued';

// Vorher: roter Hintergrund für entfernte Zeilen
// Nachher: grüner Hintergrund für neue Zeilen
// Syntax-Highlighting für CSS, Liquid, JavaScript
// Toggle: Unified View / Split View
```

---

## 🚀 Erster Start — `src/pages/Setup.tsx`

Beim allerersten Start der App:

```
┌─────────────────────────────────────────────────────────┐
│              🛍️ Shopify AI Editor                       │
│              by Lang Consulting                         │
│                                                         │
│  Schritt 1: Wähle deinen Shopify Shop-Ordner            │
│  (Der Ordner der mit GitHub verbunden ist)              │
│                                                         │
│           [ 📁 Ordner auswählen ]                       │
│                                                         │
│  Schritt 2: Anthropic API Key                           │
│  ┌──────────────────────────────────────────────┐      │
│  │ sk-ant-...                                   │      │
│  └──────────────────────────────────────────────┘      │
│                                                         │
│              [ ✅ Einrichtung abschließen ]              │
└─────────────────────────────────────────────────────────┘
```

- Shop-Ordner wird im `localStorage` / Electron `store` gespeichert
- API Key wird sicher im macOS Keychain gespeichert (via `keytar` npm package)
- Beim nächsten Start: direkt zum Editor

---

## 🏠 App-Layout mit Sidebar — `src/App.tsx`

```
┌──────────────────────────────────────────────────────────────┐
│  ● ● ●   Shopify AI Editor                    [Shop wechseln] │  ← Mac Traffic Lights
├──────────────────────────────────────────────────────────────┤
│         │                                                      │
│  [⚡ Editor]  │          HAUPT-EDITOR BEREICH                  │
│  [📋 Verlauf] │                                                │
│  [⚙️ Settings]│                                                │
│               │                                                │
│  ──────────── │                                                │
│  📁 mein-shop  │                                               │
│  ✅ Verbunden  │                                               │
│               │                                                │
└──────────────────────────────────────────────────────────────┘
```

Sidebar-Breite: `200px`, fest. Hauptbereich: flexibel.

---

## 📋 Verlauf-Seite — `src/pages/History.tsx`

Zeigt die letzten 20 Git-Commits:

```
┌─────────────────────────────────────────────────────┐
│  Letzte Änderungen                                  │
├─────────────────────────────────────────────────────┤
│  ✅ a3f82c1  Mach den Button grün         heute 14:32│
│             assets/base.css                         │
│             [↩ Rückgängig]                          │
├─────────────────────────────────────────────────────┤
│  ✅ b2e91d0  Ändere Headline Text         heute 11:15│
│             sections/header.liquid                  │
│             [↩ Rückgängig]                          │
├─────────────────────────────────────────────────────┤
│  ...                                                │
└─────────────────────────────────────────────────────┘
```

---

## 🔧 Build-Konfiguration — `electron-builder.config.js`

```javascript
module.exports = {
  appId: 'de.langconsulting.shopify-ai-editor',
  productName: 'Shopify AI Editor',
  copyright: 'Copyright © 2024 Lang Consulting GmbH',
  
  mac: {
    category: 'public.app-category.developer-tools',
    icon: 'public/icon.icns',
    // Für interne Verteilung (kein App Store) — kein Signing nötig
    // Für App Store: hier Apple Developer Zertifikat eintragen
    target: [
      { target: 'dmg', arch: ['x64', 'arm64'] }  // Intel + Apple Silicon
    ],
  },

  dmg: {
    title: 'Shopify AI Editor',
    background: 'public/dmg-background.png',  // Optional: Custom Background
    contents: [
      { x: 130, y: 220 },                      // App-Icon Position
      { x: 410, y: 220, type: 'link', path: '/Applications' }  // Applications-Link
    ],
  },

  files: [
    'dist/**/*',       // Gebautes React
    'dist-electron/**/*',  // Gebautes Electron
    'package.json',
  ],

  extraResources: [
    // Nichts nötig — Claude Code wird systemweit installiert
  ],
};
```

---

## 📦 `package.json` Scripts

```json
{
  "name": "shopify-ai-editor",
  "version": "1.0.0",
  "description": "Shopify Theme Editor powered by Claude Code",
  "main": "dist-electron/main.js",
  "scripts": {
    "dev": "vite",
    "build:react": "vite build",
    "build:electron": "tsc -p tsconfig.node.json",
    "build": "npm run build:react && npm run build:electron",
    "package": "npm run build && electron-builder",
    "package:mac": "npm run build && electron-builder --mac",
    "start": "electron .",
    "dev:electron": "concurrently \"vite\" \"wait-on http://localhost:5173 && electron .\""
  },
  "dependencies": {
    "@anthropic-ai/claude-code": "latest",
    "electron-store": "^8.0.0",
    "keytar": "^7.9.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-diff-viewer-continued": "^3.3.1",
    "simple-git": "^3.19.0",
    "zustand": "^4.4.0",
    "@uiw/react-codemirror": "^4.21.0",
    "@codemirror/lang-css": "^6.2.0",
    "@codemirror/lang-javascript": "^6.2.0"
  },
  "devDependencies": {
    "electron": "^34.0.0",
    "electron-builder": "^24.0.0",
    "vite": "^5.0.0",
    "vite-plugin-electron": "^0.28.0",
    "typescript": "^5.2.0",
    "@types/react": "^18.2.0",
    "@types/node": "^20.0.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.0",
    "concurrently": "^8.2.0",
    "wait-on": "^7.0.0"
  }
}
```

---

## ⚙️ Vite Config — `vite.config.ts`

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import electron from 'vite-plugin-electron';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    electron([
      {
        // Electron Hauptprozess
        entry: 'electron/main.ts',
        onstart(options) {
          options.startup();
        },
        vite: {
          build: {
            outDir: 'dist-electron',
            lib: { entry: 'electron/main.ts', formats: ['cjs'] },
          },
        },
      },
      {
        // Preload Script
        entry: 'electron/preload.ts',
        vite: {
          build: {
            outDir: 'dist-electron',
            lib: { entry: 'electron/preload.ts', formats: ['cjs'] },
          },
        },
      },
    ]),
  ],
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
});
```

---

## 🚀 Schritt-für-Schritt Bauplan für Claude Code

```bash
# Schritt 1: Projekt anlegen
mkdir shopify-ai-editor-desktop && cd shopify-ai-editor-desktop
npm create vite@latest . -- --template react-ts

# Schritt 2: Alle Dependencies installieren
npm install electron electron-builder vite-plugin-electron
npm install simple-git zustand keytar electron-store
npm install react-diff-viewer-continued @uiw/react-codemirror
npm install @codemirror/lang-css @codemirror/lang-javascript
npm install tailwindcss autoprefixer postcss
npm install concurrently wait-on
npx tailwindcss init -p
```

**Buildreihenfolge:**
1. `vite.config.ts` einrichten (Electron + React)
2. `electron/main.ts` — Fenster erstellen
3. `electron/preload.ts` — IPC Brücke definieren
4. `electron/handlers/git.ts` — Git-Operationen
5. `electron/handlers/claude.ts` — Claude Code Subprozess
6. `src/styles/globals.css` — Design Variables
7. `src/pages/Setup.tsx` — Erster-Start Seite
8. `src/components/LiveOutput.tsx` — Echtzeit-Output
9. `src/components/PromptInput.tsx` — Prompt-Eingabe
10. `src/components/ConfirmBar.tsx` — Bestätigen/Abbrechen
11. `src/components/DiffViewer.tsx` — Code-Diff
12. `src/pages/Editor.tsx` — Haupt-Editor
13. `src/pages/History.tsx` — Verlauf
14. `electron-builder.config.js` — DMG-Konfiguration
15. `npm run package:mac` → `.dmg` wird in `release/` erstellt

---

## 📋 Voraussetzungen auf dem Mac

Folgendes muss auf JEDEM Mac installiert sein der die App nutzt:

```bash
# 1. Node.js (für Claude Code)
brew install node

# 2. Claude Code CLI (Anthropic's offizielles Tool)
npm install -g @anthropic-ai/claude-code

# 3. Git (normalerweise schon drauf auf Mac)
# Prüfen: git --version

# 4. Claude Code einmalig authentifizieren
claude auth login
```

**Die App selbst:** Wird als `.dmg` verteilt — per E-Mail, AirDrop, geteiltem Ordner. Öffnen, in Applications ziehen, fertig.

---

## ✅ Definition of Done

- [ ] App startet als natives Mac-Fenster (kein Browser)
- [ ] Erster-Start: Shop-Ordner auswählen + API Key eingeben
- [ ] Prompt eingeben → Claude Code startet im Shop-Ordner
- [ ] Live-Output: User sieht in Echtzeit welche Dateien gelesen/geschrieben werden
- [ ] Bestätigungs-Screen zeigt welche Dateien geändert wurden
- [ ] Optional: Diff-Ansicht (Vorher/Nachher)
- [ ] Bestätigen → automatischer Git Commit + Push
- [ ] Shopify updated den Shop live
- [ ] Verlauf zeigt letzte 20 Commits mit Rückgängig-Option
- [ ] Design: Schwarz/Gold, Lang Consulting Style
- [ ] `.dmg` lässt sich auf allen Team-Macs installieren (Intel + Apple Silicon)
- [ ] Keine Terminal-Kenntnisse nötig für den End-User

---

## 🔮 Phase 2 (später)

- **Auto-Update:** App updated sich selbst (electron-updater)
- **Multi-Shop:** Mehrere Shop-Ordner wechseln
- **Prompt-Templates:** Vorlagen wie "Füge Trust-Badges hinzu"
- **Preview-Link:** Shopify Preview-URL direkt in der App öffnen
- **Team-Sync:** Gemeinsame Prompt-Historie im Team

---

*Erstellt für Lang Consulting GmbH | Shopify AI Editor Desktop v1.0 | Mac*
