import { rng } from '../lib/stats';
export interface Log { id: number; thumbsDown: boolean; retries: boolean; dropped: boolean; toolError: boolean; bigRefund: boolean; problem: boolean }
export const SIGNALS: { k: Exclude<keyof Log, 'id' | 'problem'>; label: string; kind: string }[] = [
  { k: 'thumbsDown', label: 'Thumbs down', kind: 'Explicit signal' }, { k: 'retries', label: 'Asked 3 or more times', kind: 'Implicit signal' }, { k: 'dropped', label: 'Left mid-conversation', kind: 'Implicit signal' },
  { k: 'toolError', label: 'A tool call failed', kind: 'Business logic' }, { k: 'bigRefund', label: 'Refund over £100', kind: 'Business logic' },
];
/** 60 simulated conversations, 12 with a real problem. Signals are more common in problem chats, but imperfect. */
export const logs: Log[] = (() => {
  const r = rng(2026);
  return Array.from({ length: 60 }, (_, i) => {
    const problem = i % 5 === 2;
    const p = (bad: number, ok: number) => r() < (problem ? bad : ok);
    return { id: i + 1, thumbsDown: p(0.3, 0.04), retries: p(0.5, 0.08), dropped: p(0.45, 0.2), toolError: p(0.3, 0.05), bigRefund: p(0.25, 0.08), problem };
  });
})();
export const flagged = (l: Log, on: string[]) => on.some((k) => l[k as keyof Log] === true);
