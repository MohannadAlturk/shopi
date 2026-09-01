import { useState, useRef, KeyboardEvent } from 'react';
import type { AppPhase } from '../types/claude';
import { useAppStore } from '../store/appStore';

interface Props {
  onSubmit: (prompt: string, skillPrompt?: string) => void;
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
  const { skills, selectedSkillId, setSelectedSkillId } = useAppStore();
  const [value, setValue] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<string[]>([]);
  const [showSkillMenu, setShowSkillMenu] = useState(false);
  // Einmal fest wählen statt bei jedem Re-Render neu — sonst wechselt der Platzhalter
  // z.B. während Claude live Events schickt und wirkt wie neu eingegebener Text.
  const [placeholder] = useState(() => EXAMPLES[Math.floor(Math.random() * EXAMPLES.length)]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const selectedSkill = skills.find(s => s.id === selectedSkillId) || null;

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

    onSubmit(finalPrompt, selectedSkill?.content);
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

      {selectedSkill && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'var(--gold-dim)',
              border: '1px solid var(--gold)',
              borderRadius: '20px',
              padding: '4px 10px',
              fontSize: '12px',
              color: 'var(--gold)',
            }}
          >
            <span>🧩 {selectedSkill.name}</span>
            <button
              onClick={() => setSelectedSkillId(null)}
              disabled={disabled}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--gold)',
                cursor: disabled ? 'default' : 'pointer',
                fontSize: '14px',
                lineHeight: 1,
                padding: 0,
              }}
            >
              ×
            </button>
          </div>
        </div>
      )}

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
          <div style={{ position: 'relative', flex: 1, display: 'flex' }}>
            <button
              className="btn-ghost"
              onClick={() => setShowSkillMenu(v => !v)}
              disabled={disabled}
              title="Skill auswählen"
              style={{ flex: 1, padding: 0, width: '100%' }}
            >
              🧩 Skill
            </button>

            {showSkillMenu && (
              <>
                <div
                  onClick={() => setShowSkillMenu(false)}
                  style={{ position: 'fixed', inset: 0, zIndex: 10 }}
                />
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '4px',
                  width: '220px',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                  zIndex: 11,
                  overflow: 'hidden',
                }}>
                  <div
                    onClick={() => { setSelectedSkillId(null); setShowSkillMenu(false); }}
                    style={{
                      padding: '9px 12px',
                      fontSize: '13px',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      borderBottom: '1px solid var(--border)',
                    }}
                  >
                    Kein Skill
                  </div>
                  {skills.length === 0 && (
                    <div style={{ padding: '9px 12px', fontSize: '12px', color: 'var(--text-muted)' }}>
                      Keine Skills vorhanden — anlegen unter Settings.
                    </div>
                  )}
                  {skills.map(skill => (
                    <div
                      key={skill.id}
                      onClick={() => { setSelectedSkillId(skill.id); setShowSkillMenu(false); }}
                      style={{
                        padding: '9px 12px',
                        fontSize: '13px',
                        color: skill.id === selectedSkillId ? 'var(--gold)' : 'var(--text-primary)',
                        cursor: 'pointer',
                        fontWeight: skill.id === selectedSkillId ? 600 : 400,
                      }}
                    >
                      {skill.name}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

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
