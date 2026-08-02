import type { CommitEntry } from '../types/app';

interface Props {
  commits: CommitEntry[];
  onUndo: (hash: string) => void;
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const hours = diff / (1000 * 60 * 60);
    if (hours < 1) return 'Gerade eben';
    if (hours < 24) return `Heute ${d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}`;
    if (hours < 48) return `Gestern ${d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}`;
    return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

export default function CommitHistory({ commits, onUndo }: Props) {
  if (commits.length === 0) {
    return (
      <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 20px' }}>
        Noch keine Commits gefunden.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {commits.map((commit, i) => (
        <div key={commit.hash + i} style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: '8px',
          padding: '14px 16px',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '12px',
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{ color: 'var(--success)', fontSize: '12px' }}>✓</span>
              <code style={{
                fontFamily: "'SF Mono', monospace",
                fontSize: '11px',
                color: 'var(--gold)',
                background: 'var(--gold-dim)',
                padding: '1px 6px',
                borderRadius: '4px',
              }}>
                {commit.hash}
              </code>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                {formatDate(commit.date)}
              </span>
            </div>
            <div style={{
              fontSize: '14px',
              color: 'var(--text-primary)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}>
              {commit.message}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
              {commit.author}
            </div>
          </div>

          <button
            className="btn-ghost"
            onClick={() => onUndo(commit.hash)}
            style={{ fontSize: '12px', padding: '6px 12px', flexShrink: 0 }}
            title="Diesen Commit rückgängig machen"
          >
            ↩ Rückgängig
          </button>
        </div>
      ))}
    </div>
  );
}
