import { useEffect, useRef } from 'react';
import type { ClaudeOutputEvent, AppPhase } from '../types/claude';

const EVENT_META: Record<string, { icon: string; color: string; label: string }> = {
  read_file:   { icon: '📖', color: 'var(--info)',           label: 'Lesen' },
  write_file:  { icon: '✏️',  color: 'var(--gold)',           label: 'Schreiben' },
  Read:        { icon: '📖', color: 'var(--info)',           label: 'Lesen' },
  Write:       { icon: '✏️',  color: 'var(--gold)',           label: 'Schreiben' },
  Edit:        { icon: '✏️',  color: 'var(--gold)',           label: 'Bearbeiten' },
  Bash:        { icon: '⚡',  color: 'var(--warning)',        label: 'Terminal' },
  text:        { icon: '💭', color: 'var(--text-secondary)', label: 'Denken' },
  tool_result: { icon: '✅', color: 'var(--success)',        label: 'Ergebnis' },
  error:       { icon: '❌', color: 'var(--error)',          label: 'Fehler' },
  system:      { icon: '🔧', color: 'var(--text-muted)',     label: 'System' },
};

function getEventMeta(event: ClaudeOutputEvent) {
  if (event.type === 'tool_use' && event.toolName) {
    return EVENT_META[event.toolName] || EVENT_META['text'];
  }
  return EVENT_META[event.type] || EVENT_META['text'];
}

function getDisplayContent(event: ClaudeOutputEvent): string {
  if (event.content) {
    const text = String(event.content).trim();
    return text.length > 400 ? text.substring(0, 400) + '…' : text;
  }
  if (event.filePath) return event.filePath;
  return '';
}

interface Props {
  lines: ClaudeOutputEvent[];
  phase: AppPhase;
}

export default function LiveOutput({ lines, phase }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  return (
    <div style={{
      background: 'var(--terminal-bg)',
      border: '1px solid var(--border)',
      borderRadius: '10px',
      padding: '16px',
      fontFamily: "'SF Mono', 'Fira Code', 'Fira Mono', 'Roboto Mono', monospace",
      fontSize: '13px',
      lineHeight: '1.6',
      maxHeight: '320px',
      overflowY: 'auto',
      flex: 1,
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '12px',
        paddingBottom: '10px',
        borderBottom: '1px solid var(--border)',
      }}>
        {phase === 'running' && (
          <span style={{ color: 'var(--terminal-gold)', animation: 'pulse 1.5s infinite' }}>⟳</span>
        )}
        <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
          {phase === 'running' ? 'Claude arbeitet...' : phase === 'awaiting' ? 'Bereit zur Bestätigung' : 'Fertig'}
        </span>
      </div>

      {lines.map((line, i) => {
        const meta = getEventMeta(line);
        const content = getDisplayContent(line);
        if (!content) return null;

        return (
          <div key={i} style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px',
            padding: '3px 0',
            color: 'var(--terminal-text)',
          }}>
            <span style={{ flexShrink: 0, width: '20px' }}>{meta.icon}</span>
            <span style={{
              color: meta.color,
              flexShrink: 0,
              width: '80px',
              fontSize: '11px',
              fontWeight: 500,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              paddingTop: '1px',
            }}>
              [{meta.label}]
            </span>
            <span
              title={String(line.content ?? '')}
              style={{
                color: line.type === 'text' ? 'var(--text-secondary)' : 'var(--terminal-text)',
                fontStyle: line.type === 'text' ? 'italic' : 'normal',
                wordBreak: 'break-word',
                whiteSpace: 'pre-wrap',
              }}
            >
              {content}
            </span>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
