import { useState, useEffect } from 'react';
import { useAppStore } from './store/appStore';
import Setup from './pages/Setup';
import Editor from './pages/Editor';
import History from './pages/History';
import './styles/globals.css';

type Page = 'editor' | 'history' | 'settings';

export default function App() {
  const { shopPath, shopName, setShopPath, setApiKey, setStoreDomain, isSetupDone, setSetupDone, setSkills } = useAppStore();
  const [page, setPage] = useState<Page>('editor');
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function init() {
      try {
        const savedPath = await window.electronAPI.getSavedShopPath();
        const savedKey = await window.electronAPI.getApiKey();
        const savedDomain = await window.electronAPI.getStoreDomain();
        setStoreDomain(savedDomain || '');
        // apiKey ist optional (claude login als Alternative) — nur der Shop-Ordner ist Pflicht.
        if (savedPath) {
          setShopPath(savedPath);
          setApiKey(savedKey || '');
          setSetupDone(true);
        }
        const skills = await window.electronAPI.getSkills();
        setSkills(skills);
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <DevServerButton />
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

function DevServerButton() {
  const {
    shopPath, storeDomain, setStoreDomain,
    devServerStatus, devServerUrl,
    setDevServerStatus, setDevServerUrl,
  } = useAppStore();
  const [showDomainModal, setShowDomainModal] = useState(false);
  const [domainInput, setDomainInput] = useState('');

  useEffect(() => {
    const unsubscribe = window.electronAPI.onShopifyDevStatus((status) => {
      setDevServerStatus(status.running ? 'running' : status.error ? 'error' : 'stopped');
      setDevServerUrl(status.url);
    });
    return unsubscribe;
  }, []);

  async function startWithDomain(domain: string) {
    setDevServerStatus('starting');
    try {
      const result = await window.electronAPI.startShopifyDev({ shopPath, storeDomain: domain });
      setDevServerStatus('running');
      setDevServerUrl(result.url);
    } catch {
      setDevServerStatus('error');
      setDevServerUrl(null);
    }
  }

  async function handleClick() {
    if (devServerStatus === 'running') {
      await window.electronAPI.stopShopifyDev();
      setDevServerStatus('stopped');
      setDevServerUrl(null);
      return;
    }
    if (devServerStatus === 'starting') return;

    if (!storeDomain) {
      setDomainInput('');
      setShowDomainModal(true);
      return;
    }

    startWithDomain(storeDomain);
  }

  async function handleDomainSubmit() {
    const domain = domainInput.trim();
    if (!domain) return;
    setStoreDomain(domain);
    await window.electronAPI.setStoreDomain(domain);
    setShowDomainModal(false);
    startWithDomain(domain);
  }

  const dotColor =
    devServerStatus === 'running' ? 'var(--success)'
    : devServerStatus === 'starting' ? 'var(--warning)'
    : devServerStatus === 'error' ? 'var(--error)'
    : 'var(--text-muted)';

  const label =
    devServerStatus === 'running' ? 'Live'
    : devServerStatus === 'starting' ? 'Startet…'
    : devServerStatus === 'error' ? 'Fehler'
    : 'Live schalten';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <button
        onClick={handleClick}
        disabled={devServerStatus === 'starting'}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          background: 'transparent',
          border: '1px solid var(--border)',
          borderRadius: '6px',
          padding: '4px 10px',
          color: 'var(--text-muted)',
          fontSize: '12px',
          cursor: devServerStatus === 'starting' ? 'default' : 'pointer',
        }}
      >
        <span style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          background: dotColor,
          boxShadow: devServerStatus === 'running' ? `0 0 5px ${dotColor}` : 'none',
          flexShrink: 0,
        }} />
        {label}
      </button>

      {devServerStatus === 'running' && devServerUrl && (
        <span
          onClick={() => window.electronAPI.openExternal(devServerUrl)}
          title="Im Browser öffnen"
          style={{
            fontSize: '11px',
            color: 'var(--text-muted)',
            fontFamily: "'SF Mono', monospace",
            cursor: 'pointer',
          }}
        >
          {devServerUrl}
        </span>
      )}

      {showDomainModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div className="card" style={{ width: '360px', textAlign: 'left' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '10px' }}>
              An welchen Shopify-Store live schalten?
            </div>
            <input
              type="text"
              autoFocus
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleDomainSubmit(); if (e.key === 'Escape') setShowDomainModal(false); }}
              placeholder="mein-shop.myshopify.com"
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
                marginBottom: '14px',
              }}
            />
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button className="btn-ghost" onClick={() => setShowDomainModal(false)} style={{ fontSize: '13px', padding: '8px 14px' }}>
                Abbrechen
              </button>
              <button className="btn-gold" onClick={handleDomainSubmit} style={{ fontSize: '13px', padding: '8px 14px' }}>
                Live schalten
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingsPage() {
  const { apiKey, shopPath, storeDomain, setApiKey, setStoreDomain, setSetupDone } = useAppStore();
  const [keyInput, setKeyInput] = useState('');
  const [saved, setSaved] = useState(false);
  const [domainInput, setDomainInput] = useState(storeDomain);
  const [domainSaved, setDomainSaved] = useState(false);

  async function handleSave() {
    if (!keyInput.trim()) return;
    await window.electronAPI.setApiKey(keyInput.trim());
    setApiKey(keyInput.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function handleSaveDomain() {
    const domain = domainInput.trim();
    await window.electronAPI.setStoreDomain(domain);
    setStoreDomain(domain);
    setDomainSaved(true);
    setTimeout(() => setDomainSaved(false), 2000);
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

      <div className="card" style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '12px' }}>
          Shopify-Store (für "Live schalten")
        </div>
        <input
          type="text"
          value={domainInput}
          onChange={(e) => setDomainInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSaveDomain(); }}
          placeholder="mein-shop.myshopify.com"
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
        <button className="btn-gold" onClick={handleSaveDomain} style={{ fontSize: '13px', padding: '8px 16px' }}>
          {domainSaved ? 'Gespeichert!' : 'Speichern'}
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

      <div style={{ marginTop: '16px' }}>
        <SkillsManager />
      </div>
    </div>
  );
}

function SkillsManager() {
  const { skills, setSkills } = useAppStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState('');
  const [contentInput, setContentInput] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function startNew() {
    setEditingId('new');
    setNameInput('');
    setContentInput('');
  }

  function startEdit(skill: { id: string; name: string; content: string }) {
    setEditingId(skill.id);
    setNameInput(skill.name);
    setContentInput(skill.content);
  }

  function cancelEdit() {
    setEditingId(null);
    setNameInput('');
    setContentInput('');
  }

  async function handleSaveSkill() {
    if (!nameInput.trim() || !contentInput.trim()) return;
    const updated = await window.electronAPI.saveSkill({
      id: editingId && editingId !== 'new' ? editingId : undefined,
      name: nameInput.trim(),
      content: contentInput.trim(),
    });
    setSkills(updated);
    cancelEdit();
  }

  async function handleDeleteSkill(id: string) {
    const updated = await window.electronAPI.deleteSkill(id);
    setSkills(updated);
    setDeletingId(null);
  }

  return (
    <div className="card">
      <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>
        Skills
      </div>
      <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' }}>
        Wiederverwendbare Anweisungen (Markdown), die beim Prompt per 🧩-Button ausgewählt werden können —
        z.B. "keine Bestätigung erwarten, direkt umsetzen".
      </p>

      {skills.length > 0 && editingId === null && (
        <div style={{ marginBottom: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {skills.map(skill => (
            <div
              key={skill.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                background: 'var(--bg-tertiary)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                padding: '8px 10px',
              }}
            >
              <span style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{skill.name}</span>
              <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                {deletingId === skill.id ? (
                  <>
                    <span style={{ fontSize: '12px', color: 'var(--error)', alignSelf: 'center' }}>Sicher?</span>
                    <button className="btn-ghost" onClick={() => handleDeleteSkill(skill.id)} style={{ fontSize: '12px', padding: '4px 8px' }}>Ja</button>
                    <button className="btn-ghost" onClick={() => setDeletingId(null)} style={{ fontSize: '12px', padding: '4px 8px' }}>Nein</button>
                  </>
                ) : (
                  <>
                    <button className="btn-ghost" onClick={() => startEdit(skill)} style={{ fontSize: '12px', padding: '4px 8px' }}>Bearbeiten</button>
                    <button className="btn-ghost" onClick={() => setDeletingId(skill.id)} style={{ fontSize: '12px', padding: '4px 8px' }}>Löschen</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {editingId === null ? (
        <button className="btn-ghost" onClick={startNew} style={{ fontSize: '13px' }}>
          + Neuer Skill
        </button>
      ) : (
        <div>
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Name (z.B. 'Keine Bestätigung erwarten')"
            style={{
              width: '100%',
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              padding: '10px 12px',
              color: 'var(--text-primary)',
              fontSize: '14px',
              outline: 'none',
              marginBottom: '8px',
            }}
          />
          <textarea
            value={contentInput}
            onChange={(e) => setContentInput(e.target.value)}
            placeholder="Anweisung in Markdown, z.B.: Führe alle Änderungen direkt aus, ohne Rückfragen zu stellen..."
            rows={6}
            style={{
              width: '100%',
              background: 'var(--bg-tertiary)',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              padding: '10px 12px',
              color: 'var(--text-primary)',
              fontSize: '13px',
              fontFamily: "'SF Mono', monospace",
              outline: 'none',
              resize: 'vertical',
              marginBottom: '10px',
            }}
          />
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn-gold" onClick={handleSaveSkill} style={{ fontSize: '13px', padding: '8px 16px' }}>
              Speichern
            </button>
            <button className="btn-ghost" onClick={cancelEdit} style={{ fontSize: '13px', padding: '8px 16px' }}>
              Abbrechen
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
