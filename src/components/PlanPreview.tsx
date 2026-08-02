interface Props {
  files: string[];
  shopPath: string;
}

export default function PlanPreview({ files, shopPath }: Props) {
  if (files.length === 0) return null;

  function relativePath(fp: string) {
    return fp.startsWith(shopPath) ? fp.slice(shopPath.length + 1) : fp;
  }

  return (
    <div style={{
      background: 'var(--bg-secondary)',
      border: '1px solid var(--gold-dim)',
      borderLeft: '3px solid var(--gold)',
      borderRadius: '10px',
      padding: '16px',
    }}>
      <div style={{
        fontSize: '13px',
        fontWeight: 600,
        color: 'var(--gold)',
        marginBottom: '10px',
      }}>
        Claude hat {files.length} {files.length === 1 ? 'Datei' : 'Dateien'} geändert:
      </div>
      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {files.map((f, i) => (
          <li key={i} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: 'var(--text-secondary)',
            fontSize: '13px',
          }}>
            <span style={{ color: 'var(--success)' }}>•</span>
            <code style={{
              fontFamily: "'SF Mono', 'Fira Code', monospace",
              background: 'var(--bg-tertiary)',
              padding: '2px 6px',
              borderRadius: '4px',
              fontSize: '12px',
            }}>
              {relativePath(f)}
            </code>
          </li>
        ))}
      </ul>
    </div>
  );
}
