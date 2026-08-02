import { useState, useRef, KeyboardEvent } from 'react';
import type { AppPhase } from '../types/claude';

interface Props {
  onSubmit: (prompt: string) => void;
  disabled: boolean;
  phase: AppPhase;
}

const EXAMPLES = [
  'Mach den Kaufen-Button grün',
  'Ändere die Headline-Schriftgröße auf 48px',
  'Füge einen roten Banner oben auf der Seite hinzu',
  'Entferne den Newsletter-Bereich im Footer',
];

export default function PromptInput({ onSubmit, disabled, phase }: Props) {
  const [value, setValue] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<string[]>([]);
  // Einmal fest wählen statt bei jedem Re-Render neu — sonst wechselt der Platzhalter
  // z.B. während Claude live Events schickt und wirkt wie neu eingegebener Text.
  const [placeholder] = useState(() => EXAMPLES[Math.floor(Math.random() * EXAMPLES.length)]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleSubmit();
    }
  }

  async function handleAttach() {
    const paths = await window.electronAPI.selectFiles();
    if (paths.length > 0) {
      setAttachedFiles(prev => [...new Set([...prev, ...paths])]);
    }
  }

  function handleRemoveFile(path: string) {
    setAttachedFiles(prev => prev.filter(p => p !== path));
  }

  function handleSubmit() {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;

    const finalPrompt = attachedFiles.length > 0
      ? `${trimmed}\n\nAngehängte Dateien (bitte lesen und als Referenz nutzen):\n${attachedFiles.map(f => `- ${f}`).join('\n')}`
      : trimmed;

    onSubmit(finalPrompt);
    setValue('');
    setAttachedFiles([]);
  }

  const isRunning = phase === 'running' || phase === 'pushing';

  return (
    <div style={{
      background: 'var(--bg-secondary)',
      border: '1px solid var(--border)',
      borderRadius: '10px',
      padding: '16px',
    }}>
      <label style={{
        display: 'block',
        fontSize: '12px',
        fontWeight: 600,
        color: 'var(--text-secondary)',
        marginBottom: '8px',
        textTransform: 'uppercase',
        letterSpacing: '0.8px',
      }}>
        Was soll Claude ändern?
      </label>

      {attachedFiles.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
          {attachedFiles.map(path => (
            <div
              key={path}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border)',
                borderRadius: '20px',
                padding: '4px 10px',
                fontSize: '12px',
                color: 'var(--text-secondary)',
                fontFamily: "'SF Mono', monospace",
              }}
            >
              <span>{path.split('/').pop()}</span>
              <button
                onClick={() => handleRemoveFile(path)}
                disabled={disabled}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: disabled ? 'default' : 'pointer',
                  fontSize: '14px',
                  lineHeight: 1,
                  padding: 0,
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: '10px', alignItems: 'stretch' }}>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder}
          rows={3}
          style={{
            flex: 1,
            background: 'var(--bg-tertiary)',
            border: '1px solid var(--border)',
            borderRadius: '6px',
            padding: '12px',
            color: 'var(--text-primary)',
            fontSize: '15px',
            resize: 'none',
            outline: 'none',
            fontFamily: 'inherit',
            transition: 'border-color 0.15s',
          }}
          onFocus={(e) => (e.target.style.borderColor = 'var(--gold)')}
          onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '96px', flexShrink: 0 }}>
          <button
            className="btn-ghost"
            onClick={handleAttach}
            disabled={disabled}
            title="Datei anhängen"
            style={{ flex: 1, padding: 0 }}
          >
            📎 Anhängen
          </button>

          <button
            className="btn-gold"
            onClick={handleSubmit}
            disabled={disabled || !value.trim()}
            style={{ flex: 1, whiteSpace: 'nowrap', padding: 0 }}
          >
            {isRunning ? '⟳ Läuft...' : '▶ Starten'}
          </button>
        </div>
      </div>

      <div style={{
        fontSize: '11px',
        color: 'var(--text-muted)',
        marginTop: '6px',
      }}>
        ⌘ + Enter zum Absenden
      </div>
    </div>
  );
}
