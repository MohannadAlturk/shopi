import { useState, useEffect } from 'react';
import ReactDiffViewer, { DiffMethod } from 'react-diff-viewer-continued';

interface Props {
  files: string[];
  shopPath: string;
  onClose: () => void;
}

interface FileContent {
  path: string;
  before: string;
  after: string;
}

export default function DiffViewer({ files, shopPath, onClose }: Props) {
  const [fileContents, setFileContents] = useState<FileContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [splitView, setSplitView] = useState(true);

  useEffect(() => {
    async function loadFiles() {
      const results: FileContent[] = [];
      for (const fp of files) {
        const result = await window.electronAPI.readFile(fp);
        results.push({
          path: fp.startsWith(shopPath) ? fp.slice(shopPath.length + 1) : fp,
          before: '',
          after: result.content || '',
        });
      }
      setFileContents(results);
      setLoading(false);
    }
    loadFiles();
  }, [files, shopPath]);

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.85)',
      zIndex: 100,
      display: 'flex',
      flexDirection: 'column',
    }}>
      <div style={{
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border)',
        padding: '14px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontWeight: 600, fontSize: '15px' }}>Änderungen ansehen</span>
          <span style={{
            background: 'var(--gold-dim)',
            color: 'var(--gold)',
            padding: '2px 8px',
            borderRadius: '20px',
            fontSize: '12px',
          }}>
            {files.length} {files.length === 1 ? 'Datei' : 'Dateien'}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button
            className="btn-ghost"
            onClick={() => setSplitView(!splitView)}
            style={{ padding: '6px 12px', fontSize: '12px' }}
          >
            {splitView ? 'Unified' : 'Split'}
          </button>
          <button className="btn-ghost" onClick={onClose}>✕ Schließen</button>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
            Dateien werden geladen...
          </div>
        ) : (
          fileContents.map((fc, i) => (
            <div key={i} style={{ marginBottom: '24px' }}>
              <div style={{
                fontFamily: "'SF Mono', monospace",
                fontSize: '13px',
                color: 'var(--gold)',
                marginBottom: '8px',
                padding: '6px 12px',
                background: 'var(--gold-dim)',
                borderRadius: '6px',
                display: 'inline-block',
              }}>
                {fc.path}
              </div>
              <ReactDiffViewer
                oldValue={fc.before}
                newValue={fc.after}
                splitView={splitView}
                compareMethod={DiffMethod.LINES}
                styles={{
                  variables: {
                    dark: {
                      diffViewerBackground: '#0d0d0d',
                      addedBackground: 'rgba(34,197,94,0.1)',
                      addedColor: '#4ade80',
                      removedBackground: 'rgba(239,68,68,0.1)',
                      removedColor: '#f87171',
                      wordAddedBackground: 'rgba(34,197,94,0.2)',
                      wordRemovedBackground: 'rgba(239,68,68,0.2)',
                      codeFoldBackground: '#111',
                      emptyLineBackground: '#0d0d0d',
                    },
                  },
                  line: { fontSize: '12px', fontFamily: "'SF Mono', monospace" },
                }}
                useDarkTheme
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
