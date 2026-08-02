import { useState } from 'react';
import { useAppStore } from '../store/appStore';

interface Props {
  onDone: () => void;
}

export default function Setup({ onDone }: Props) {
  const { setShopPath, setApiKey } = useAppStore();
  const [selectedPath, setSelectedPath] = useState('');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSelectFolder() {
    const path = await window.electronAPI.selectShopFolder();
    if (path) {
      setSelectedPath(path);
    }
  }

  async function handleFinish() {
    setError('');
    if (!selectedPath) {
      setError('Bitte wähle zuerst einen Shop-Ordner.');
      return;
    }
    setLoading(true);
    try {
      await window.electronAPI.saveShopPath(selectedPath);
      await window.electronAPI.setApiKey(apiKeyInput.trim());
      setShopPath(selectedPath);
      setApiKey(apiKeyInput.trim());
      onDone();
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100vh',
      padding: '40px',
    }}>
      <div style={{
        width: '100%',
        maxWidth: '500px',
        textAlign: 'center',
      }}>
        {/* Logo */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{
            width: '72px',
            height: '72px',
            background: 'var(--gold-dim)',
            border: '2px solid var(--gold)',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            fontSize: '32px',
          }}>
            🛍️
          </div>
          <h1 style={{
            fontSize: '26px',
            fontWeight: 700,
            color: 'var(--text-primary)',
            marginBottom: '6px',
          }}>
            Shopify AI Editor
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            by Lang Consulting
          </p>
        </div>

        {/* Step 1: Folder */}
        <div className="card" style={{ textAlign: 'left', marginBottom: '16px' }}>
          <div style={{
            fontSize: '12px',
            fontWeight: 600,
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.8px',
            marginBottom: '12px',
          }}>
            Schritt 1 — Shop-Ordner
          </div>

          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
            Wähle den lokalen Shopify Theme-Ordner, der mit GitHub verbunden ist.
          </p>

          <button className="btn-ghost" onClick={handleSelectFolder} style={{ width: '100%', marginBottom: '10px' }}>
            Ordner auswählen
          </button>

          {selectedPath && (
            <div style={{
              background: 'var(--bg-tertiary)',
              borderRadius: '6px',
              padding: '8px 12px',
              fontSize: '12px',
              color: 'var(--success)',
              fontFamily: "'SF Mono', monospace",
            }}>
              {selectedPath}
            </div>
          )}
        </div>

        {/* Step 2: API Key */}
        <div className="card" style={{ textAlign: 'left', marginBottom: '24px' }}>
          <div style={{
            fontSize: '12px',
            fontWeight: 600,
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.8px',
            marginBottom: '12px',
          }}>
            Schritt 2 — Anthropic API Key (optional)
          </div>

          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
            Nur nötig, falls du kein Claude-Abo per Terminal verbunden hast. Wenn du bereits per{' '}
            <code style={{ fontFamily: "'SF Mono', monospace" }}>claude login</code> angemeldet bist,
            kannst du dieses Feld leer lassen — die App nutzt dann automatisch diese Anmeldung.
          </p>

          <input
            type="password"
            value={apiKeyInput}
            onChange={(e) => setApiKeyInput(e.target.value)}
            placeholder="sk-ant-... (optional)"
            style={{
              width: '100%',
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              padding: '10px 12px',
              color: 'var(--text-primary)',
              fontSize: '14px',
              outline: 'none',
              fontFamily: "'SF Mono', monospace",
            }}
            onFocus={(e) => (e.target.style.borderColor = 'var(--gold)')}
            onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
          />
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
            Falls ausgefüllt: wird sicher auf diesem Mac gespeichert.
          </p>
        </div>

        {error && (
          <div style={{
            color: 'var(--error)',
            fontSize: '13px',
            marginBottom: '16px',
            padding: '10px',
            background: 'rgba(239,68,68,0.1)',
            borderRadius: '6px',
          }}>
            {error}
          </div>
        )}

        <button
          className="btn-gold"
          onClick={handleFinish}
          disabled={loading}
          style={{ width: '100%', padding: '14px' }}
        >
          {loading ? 'Wird gespeichert...' : 'Einrichtung abschließen'}
        </button>
      </div>
    </div>
  );
}
