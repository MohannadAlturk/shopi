import { useState } from 'react';
import type { AppPhase } from '../types/claude';
import DiffViewer from './DiffViewer';

interface Props {
  phase: AppPhase;
  onConfirm: () => void;
  onCancel: () => void;
  changedFiles: string[];
  shopPath: string;
}

export default function ConfirmBar({ phase, onConfirm, onCancel, changedFiles, shopPath }: Props) {
  const [showDiff, setShowDiff] = useState(false);

  if (phase !== 'running' && phase !== 'awaiting') return null;

  return (
    <>
      <div style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border)',
        borderRadius: '10px',
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        flexWrap: 'wrap',
      }}>
        <div>
          {phase === 'running' ? (
            <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
              Claude läuft... Du kannst jederzeit abbrechen.
            </span>
          ) : (
            <span style={{ color: 'var(--text-primary)', fontSize: '14px', fontWeight: 500 }}>
              {changedFiles.length > 0
                ? `Bereit zum Pushen — ${changedFiles.length} ${changedFiles.length === 1 ? 'Datei' : 'Dateien'} geändert`
                : 'Claude ist fertig, hat aber keine Dateien geändert. Nichts zum Pushen.'}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: '10px', flexShrink: 0 }}>
          {phase === 'awaiting' && changedFiles.length > 0 && (
            <button
              className="btn-ghost"
              onClick={() => setShowDiff(true)}
              style={{ fontSize: '13px', padding: '8px 14px' }}
            >
              Änderungen ansehen
            </button>
          )}

          <button
            className="btn-danger"
            onClick={onCancel}
            style={{ fontSize: '13px', padding: '8px 14px' }}
          >
            {phase === 'running' ? 'Abbrechen' : 'Verwerfen'}
          </button>

          {phase === 'awaiting' && changedFiles.length > 0 && (
            <button
              className="btn-gold"
              onClick={onConfirm}
              style={{ fontSize: '13px', padding: '8px 18px' }}
            >
              Bestätigen & Pushen
            </button>
          )}
        </div>
      </div>

      {showDiff && (
        <DiffViewer
          files={changedFiles}
          shopPath={shopPath}
          onClose={() => setShowDiff(false)}
        />
      )}
    </>
  );
}
