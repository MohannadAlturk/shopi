import { useState, useEffect } from 'react';
import type { CommitEntry } from '../types/app';
import { useAppStore } from '../store/appStore';
import CommitHistory from '../components/CommitHistory';

export default function History() {
  const { shopPath } = useAppStore();
  const [commits, setCommits] = useState<CommitEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!shopPath) return;
    loadHistory();
  }, [shopPath]);

  async function loadHistory() {
    setLoading(true);
    try {
      const history = await window.electronAPI.getHistory(shopPath);
      setCommits(history);
    } catch {
      setCommits([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleUndo(_hash: string) {
    setMessage('');
    try {
      await window.electronAPI.undoLastCommit(shopPath);
      setMessage('Letzter Commit erfolgreich rückgängig gemacht.');
      await loadHistory();
    } catch (err) {
      setMessage(`Fehler: ${String(err)}`);
    }
  }

  if (!shopPath) {
    return (
      <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '60px 20px' }}>
        Kein Shop ausgewählt.
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Letzte Änderungen</h2>
        <button className="btn-ghost" onClick={loadHistory} style={{ fontSize: '12px', padding: '6px 12px' }}>
          Aktualisieren
        </button>
      </div>

      {message && (
        <div style={{
          padding: '10px 14px',
          background: message.startsWith('Fehler') ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.1)',
          borderRadius: '6px',
          color: message.startsWith('Fehler') ? 'var(--error)' : 'var(--success)',
          fontSize: '13px',
        }}>
          {message}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
          Wird geladen...
        </div>
      ) : (
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <CommitHistory commits={commits} onUndo={handleUndo} />
        </div>
      )}
    </div>
  );
}
