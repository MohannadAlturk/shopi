import { useRef } from 'react';
import { useAppStore } from '../store/appStore';
import PromptInput from '../components/PromptInput';
import LiveOutput from '../components/LiveOutput';
import PlanPreview from '../components/PlanPreview';
import ConfirmBar from '../components/ConfirmBar';
import StatusBar from '../components/StatusBar';

export default function Editor() {
  const {
    shopPath, apiKey,
    phase, outputLines, changedFiles, statusMessage,
    setPhase, addOutputLine, setOutputLines, setChangedFiles, setStatusMessage, resetEditorSession,
  } = useAppStore();

  // Wird bei jedem Submit hochgezählt. Falls währenddessen abgebrochen wird (handleCancel
  // zählt ebenfalls hoch), erkennt das noch ausstehende `startClaude`-Promise anhand der
  // veralteten runId, dass sein Ergebnis nicht mehr gilt, und überschreibt den Abbruch nicht
  // nachträglich mit "fertig"/"Fehler".
  const runIdRef = useRef(0);

  async function handleSubmit(prompt: string, skillPrompt?: string) {
    if (phase === 'running' || phase === 'pushing') return;

    const runId = ++runIdRef.current;
    setPhase('running');
    setOutputLines([]);
    setChangedFiles([]);
    setStatusMessage('');

    const unsubscribe = window.electronAPI.onClaudeOutput((event) => {
      if (runIdRef.current !== runId) return;
      addOutputLine(event);

      if (event.type === 'tool_use') {
        if (event.toolName === 'write_file' || event.toolName === 'Write' || event.toolName === 'Edit') {
          if (event.filePath) {
            setChangedFiles(prev => [...new Set([...prev, event.filePath!])]);
          }
        }
      }
    });

    try {
      const result = await window.electronAPI.startClaude({ shopPath, prompt, apiKey, skillPrompt });
      if (runIdRef.current !== runId) return; // inzwischen abgebrochen — Ergebnis verwerfen
      if (result.changedFiles?.length) {
        setChangedFiles(prev => [...new Set([...prev, ...result.changedFiles])]);
      }
      setPhase('awaiting');
    } catch (err) {
      if (runIdRef.current !== runId) return; // inzwischen abgebrochen — Ergebnis verwerfen
      setPhase('error');
      setStatusMessage(String(err));
    } finally {
      unsubscribe();
    }
  }

  async function handleConfirm() {
    setPhase('pushing');
    setStatusMessage('');
    try {
      const firstText = outputLines.find(l => l.type === 'text')?.content;
      const message = `[LC Editor] ${firstText?.substring(0, 60) || 'Shop-Änderung'}`;
      const result = await window.electronAPI.confirmAndPush({ shopPath, message });
      setStatusMessage(result.message);
      setPhase(result.success ? 'done' : 'error');
    } catch (err) {
      setPhase('error');
      setStatusMessage(String(err));
    }
  }

  async function handleCancel() {
    runIdRef.current++;
    await window.electronAPI.cancelClaude();
    if (changedFiles.length > 0) {
      await window.electronAPI.discardChanges(shopPath);
    }
    resetEditorSession();
  }

  function handleReset() {
    resetEditorSession();
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
      height: '100%',
    }}>
      <PromptInput
        onSubmit={handleSubmit}
        disabled={phase === 'running' || phase === 'pushing'}
        phase={phase}
      />

      {outputLines.length > 0 && (
        <LiveOutput lines={outputLines} phase={phase} />
      )}

      {phase === 'awaiting' && changedFiles.length > 0 && (
        <PlanPreview files={changedFiles} shopPath={shopPath} />
      )}

      {(phase === 'running' || phase === 'awaiting') && (
        <ConfirmBar
          phase={phase}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
          changedFiles={changedFiles}
          shopPath={shopPath}
        />
      )}

      {phase === 'done' && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(34,197,94,0.08)',
          border: '1px solid rgba(34,197,94,0.3)',
          borderRadius: '10px',
          padding: '14px 20px',
        }}>
          <span style={{ color: 'var(--success)', fontWeight: 500 }}>
            {statusMessage || 'Erfolgreich gepusht!'}
          </span>
          <button className="btn-ghost" onClick={handleReset}>Neuer Prompt</button>
        </div>
      )}

      {phase === 'error' && (
        <div style={{
          background: 'rgba(239,68,68,0.08)',
          border: '1px solid rgba(239,68,68,0.3)',
          borderRadius: '10px',
          padding: '14px 20px',
        }}>
          <div style={{ color: 'var(--error)', fontWeight: 500, marginBottom: '8px' }}>Fehler</div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '12px' }}>
            {statusMessage}
          </div>
          <button className="btn-ghost" onClick={handleReset}>Erneut versuchen</button>
        </div>
      )}

      <StatusBar phase={phase} message={phase === 'done' || phase === 'error' ? '' : statusMessage} />
    </div>
  );
}
