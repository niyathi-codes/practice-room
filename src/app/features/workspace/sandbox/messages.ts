export type ConsoleLevel = 'log' | 'info' | 'warn' | 'error';

export type SandboxMessage =
  | { channel: string; type: 'ready' }
  | { channel: string; type: 'console'; level: ConsoleLevel; text: string }
  | { channel: string; type: 'check-result'; id: number; passed: boolean; message?: string };

export function isSandboxMessage(data: unknown, channel: string): data is SandboxMessage {
  return typeof data === 'object' && data !== null && (data as SandboxMessage).channel === channel;
}
