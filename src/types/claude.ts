export interface ClaudeOutputEvent {
  type: 'text' | 'tool_use' | 'tool_result' | 'error' | 'read_file' | 'write_file' | string;
  content?: string;
  toolName?: string;
  filePath?: string;
}

export type AppPhase =
  | 'idle'
  | 'running'
  | 'awaiting'
  | 'pushing'
  | 'done'
  | 'error';
