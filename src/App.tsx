import { useState, useEffect } from 'react';
import { useAppStore } from './store/appStore';
import Setup from './pages/Setup';
import Editor from './pages/Editor';
import History from './pages/History';
import './styles/globals.css';

type Page = 'editor' | 'history' | 'settings';

export default function App() {
  const { shopPath, shopName, setShopPath, setApiKey, isSetupDone, setSetupDone } = useAppStore();
  const [page, setPage] = useState<Page>('editor');
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function init() {
      try {
        const savedPath = await window.electronAPI.getSavedShopPath();
        const savedKey = await window.electronAPI.getApiKey();
        if (savedPath && savedKey) {
          setShopPath(savedPath);
          setApiKey(savedKey);
          setSetupDone(true);
        }
      } catch {
        // first launch
      } finally {
        setChecking(false);
      }
    }
    init();
  }, []);

  if (checking) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        color: 'var(--text-muted)',
        fontSize: '14px',
      }}>
        Wird gestartet...
      </div>
    );
  }

  if (!isSetupDone) {
    return <Setup onDone={() => setSetupDone(true)} />;
  }

  const navItems: { id: Page; label: string; icon: string }[] = [
    { id: 'editor',   label: 'Editor',   icon: '⚡' },
    { id: 'history',  label: 'Verlauf',  icon: '📋' },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      overflow: 'hidden',
    }}>
      {/* Sidebar */}
      <div style={{
        width: '200px',
        flexShrink: 0,
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        paddingTop: '44px', // Mac traffic lights space
      }}>
        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 8px' }}>
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 12px',
                borderRadius: '6px',
                border: 'none',
                background: page === item.id ? 'var(--gold-dim)' : 'transparent',
                color: page === item.id ? 'var(--gold)' : 'var(--text-secondary)',
                fontSize: '14px',
                fontWeight: page === item.id ? 600 : 400,
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background 0.1s, color 0.1s',
                fontFamily: 'inherit',
                marginBottom: '2px',
              }}
              onMouseEnter={(e) => {
                if (page !== item.id) {
                  (e.currentTarget as HTMLElement).style.background = 'var(--bg-hover)';
                  (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)';
                }
              }}
              onMouseLeave={(e) => {
                if (page !== item.id) {
                  (e.currentTarget as HTMLElement).style.background = 'transparent';
                  (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)';
                }
              }}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Shop Info */}
        <div style={{
          padding: '16px 12px',
          borderTop: '1px solid var(--border)',
        }}>
          <div style={{
            fontSize: '11px',
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.6px',
            marginBottom: '6px',
          }}>
            Aktiver Shop
          </div>
          <div style={{
            fontSize: '13px',
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            marginBottom: '8px',
            overflow: 'hidden',
          }}>
            <span style={{ flexShrink: 0 }}>📁</span>
            <span style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {shopName || shopPath.split('/').pop() || 'Unbekannt'}
            </span>
          </div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '11px',
            color: 'var(--success)',
          }}>
            <span style={{
              width: '5px', height: '5px',
              borderRadius: '50%',
              background: 'var(--success)',
              flexShrink: 0,
            }} />
            Verbunden
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>
        {/* Title Bar */}
        <div style={{
          height: '44px',
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingLeft: '80px', // space for traffic lights
          paddingRight: '20px',
          borderBottom: '1px solid var(--border)',
        } as React.CSSProperties}>
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
            Shopify AI Editor
          </span>
          <div>
            <button
              onClick={async () => {
                const newPath = await window.electronAPI.selectShopFolder();
                if (newPath) {
                  setShopPath(newPath);
                  await window.electronAPI.saveShopPath(newPath);
                }
              }}
              style={{
                background: 'transparent',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                padding: '4px 10px',
                color: 'var(--text-muted)',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              Shop wechseln
            </button>
          </div>
        </div>

        {/* Page Content */}
        <div style={{
          flex: 1,
          overflow: 'hidden',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
        }}>
          {page === 'editor'  && <Editor />}
          {page === 'history' && <History />}
          {page === 'settings' && <SettingsPage />}
        </div>
      </div>
    </div>
  );
}

function SettingsPage() {
  const { apiKey, shopPath, setApiKey, setShopPath, setSetupDone } = useAppStore();
  const [keyInput, setKeyInput] = useState('');
  const [saved, setSaved] = useState(false);

  async function handleSave() {
    if (!keyInput.trim()) return;
    await window.electronAPI.setApiKey(keyInput.trim());
    setApiKey(keyInput.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function handleReset() {
    await window.electronAPI.setApiKey('');
    setSetupDone(false);
  }

  return (
    <div style={{ maxWidth: '480px' }}>
      <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '24px' }}>Einstellungen</h2>

      <div className="card" style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '12px' }}>
          API Key ändern
        </div>
        <input
          type="password"
          value={keyInput}
          onChange={(e) => setKeyInput(e.target.value)}
          placeholder="sk-ant-..."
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
            marginBottom: '10px',
          }}
          onFocus={(e) => (e.target.style.borderColor = 'var(--gold)')}
          onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
        />
        <button className="btn-gold" onClick={handleSave} style={{ fontSize: '13px', padding: '8px 16px' }}>
          {saved ? 'Gespeichert!' : 'Speichern'}
        </button>
      </div>

      <div className="card">
        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
          Shop-Ordner
        </div>
        <div style={{
          fontFamily: "'SF Mono', monospace",
          fontSize: '12px',
          color: 'var(--text-muted)',
          marginBottom: '12px',
          wordBreak: 'break-all',
        }}>
          {shopPath || '—'}
        </div>
        <button className="btn-ghost" onClick={() => handleReset()} style={{ fontSize: '13px' }}>
          Einrichtung neu starten
        </button>
      </div>
    </div>
  );
}
