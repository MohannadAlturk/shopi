import type { AppPhase } from '../types/claude';

interface Props {
  phase: AppPhase;
  message: string;
}

const PHASE_CONFIG: Record<AppPhase, { color: string; label: string }> = {
  idle:     { color: 'var(--text-muted)',    label: 'Bereit' },
  running:  { color: 'var(--gold)',          label: 'Claude läuft' },
  awaiting: { color: 'var(--warning)',       label: 'Warte auf Bestätigung' },
  pushing:  { color: 'var(--info)',          label: 'Pushe zu GitHub' },
  done:     { color: 'var(--success)',       label: 'Erfolgreich gepusht' },
  error:    { color: 'var(--error)',         label: 'Fehler' },
};

export default function StatusBar({ phase, message }: Props) {
  const config = PHASE_CONFIG[phase];

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      padding: '8px 4px',
      borderTop: '1px solid var(--border)',
      marginTop: 'auto',
    }}>
      <span style={{
        width: '6px',
        height: '6px',
        borderRadius: '50%',
        background: config.color,
        flexShrink: 0,
        boxShadow: phase === 'running' ? `0 0 6px ${config.color}` : 'none',
      }} />
      <span style={{ fontSize: '12px', color: config.color, fontWeight: 500 }}>
        {config.label}
      </span>
      {message && (
        <>
          <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>—</span>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{message}</span>
        </>
      )}
    </div>
  );
}
