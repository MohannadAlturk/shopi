import { ipcMain, BrowserWindow } from 'electron';
import { spawn, ChildProcess } from 'child_process';

let claudeProcess: ChildProcess | null = null;

// Solange am selben Shop weitergearbeitet wird, wird die Session per `--resume` fortgesetzt,
// damit Claude sich an vorheriges Feedback ("das war nicht sauber, mach's besser") erinnert.
// Bei Shop-Wechsel (anderer shopPath) beginnt automatisch eine frische Session.
let lastSessionId: string | null = null;
let lastSessionShopPath: string | null = null;

// `claude --output-format stream-json` liefert Events als {type: "assistant"|"user"|"result"|"system", ...},
// der eigentliche Inhalt (Text, Tool-Aufrufe, Tool-Ergebnisse) steckt verschachtelt in message.content[].
function formatToolInput(name: string, input: Record<string, unknown> | undefined): string {
  if (!input) return '';
  switch (name) {
    case 'Bash':
      return (input.description ? `${input.description}: ` : '') + (input.command || '');
    default:
      return (input.file_path as string) || JSON.stringify(input).slice(0, 300);
  }
}

function stringifyToolResult(content: unknown): string {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content.map(c => (typeof c === 'string' ? c : (c as { text?: string }).text || JSON.stringify(c))).join('\n');
  }
  return JSON.stringify(content);
}

export function setupClaudeHandlers(window: BrowserWindow) {

  ipcMain.handle('claude:start', async (_event, { shopPath, prompt, apiKey }) => {
    // Verhindert, dass zwei Läufe gleichzeitig Events in dieselbe UI schreiben (z.B. bei
    // versehentlichem Doppelklick). Statt den laufenden Prozess still zu killen und zu
    // überschreiben, wird der neue Aufruf klar abgelehnt.
    if (claudeProcess) {
      throw new Error('Claude läuft bereits — bitte warten oder abbrechen.');
    }

    return new Promise((resolve, reject) => {
      const env = { ...process.env };
      if (apiKey) {
        env.ANTHROPIC_API_KEY = apiKey;
      }
      // Ohne apiKey nutzt die `claude` CLI automatisch die lokale Session aus `claude login`.

      // Verhindert, dass von Claudes Bash-Tool ausgeführte Befehle (z.B. `git commit` ohne -m)
      // einen interaktiven Editor/Pager wie vim öffnen und den headless-Prozess blockieren.
      env.GIT_EDITOR = 'true';
      env.EDITOR = 'true';
      env.VISUAL = 'true';
      env.GIT_TERMINAL_PROMPT = '0';
      env.GIT_PAGER = 'cat';
      env.PAGER = 'cat';

      const isResuming = !!(lastSessionId && lastSessionShopPath === shopPath);
      const resumeArgs = isResuming ? ['--resume', lastSessionId as string] : [];

      claudeProcess = spawn('claude', [
        '--print',
        '--output-format', 'stream-json',
        '--verbose',
        '--dangerously-skip-permissions',
        ...resumeArgs,
        prompt,
      ], {
        cwd: shopPath,
        env,
        stdio: ['ignore', 'pipe', 'pipe'],
      });

      let fullOutput = '';
      const changedFiles: string[] = [];

      claudeProcess.stdout?.on('data', (data: Buffer) => {
        const text = data.toString();
        fullOutput += text;

        const lines = text.split('\n').filter(Boolean);
        for (const line of lines) {
          let event: any;
          try {
            event = JSON.parse(line);
          } catch {
            window.webContents.send('claude:output', { type: 'text', content: line });
            continue;
          }

          if (event.session_id) {
            lastSessionId = event.session_id;
            lastSessionShopPath = shopPath;
          }

          if (event.type === 'assistant' && event.message?.content) {
            for (const block of event.message.content) {
              if (block.type === 'text' && block.text) {
                window.webContents.send('claude:output', { type: 'text', content: block.text });
              } else if (block.type === 'tool_use') {
                window.webContents.send('claude:output', {
                  type: 'tool_use',
                  toolName: block.name,
                  content: formatToolInput(block.name, block.input),
                  filePath: block.input?.file_path,
                });
                if ((block.name === 'Write' || block.name === 'Edit') && block.input?.file_path) {
                  if (!changedFiles.includes(block.input.file_path)) changedFiles.push(block.input.file_path);
                }
              }
            }
          } else if (event.type === 'user' && event.message?.content) {
            for (const block of event.message.content) {
              if (block.type === 'tool_result') {
                window.webContents.send('claude:output', {
                  type: 'tool_result',
                  content: stringifyToolResult(block.content),
                });
              }
            }
          } else if (event.type === 'result') {
            window.webContents.send('claude:output', { type: 'text', content: event.result });
          } else if (event.type === 'system' && event.subtype === 'init') {
            window.webContents.send('claude:output', {
              type: 'system',
              content: isResuming ? 'Unterhaltung fortgesetzt' : 'Neue Session gestartet',
            });
          }
        }
      });

      claudeProcess.stderr?.on('data', (data: Buffer) => {
        window.webContents.send('claude:output', {
          type: 'error',
          content: data.toString(),
        });
      });

      claudeProcess.on('close', (code) => {
        claudeProcess = null;
        if (code === 0 || code === null) {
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

  ipcMain.handle('claude:cancel', () => {
    if (claudeProcess) {
      claudeProcess.kill('SIGINT');
      claudeProcess = null;
    }
  });
}
