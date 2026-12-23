import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

const KEY = 'ai-evals-lab:v1';
export interface Attempt { at: number; score: number; threshold: number; byTopic: Record<string, [number, number]>; answers: Record<string, boolean> }
export interface ProgressData {
  completed: Record<string, number>;
  /** First-try result for each question answered outside the final assessment. */
  firstTry: Record<string, boolean>;
  attempts: Attempt[];
  threshold: number;
  name: string;
  last: string | null;
}
export const emptyProgress: ProgressData = { completed: {}, firstTry: {}, attempts: [], threshold: 75, name: '', last: null };

/** Tolerates missing, corrupt or partial saved data. */
export function parseProgress(raw: string | null): ProgressData {
  if (!raw) return emptyProgress;
  try {
    const d = JSON.parse(raw);
    if (!d || typeof d !== 'object') return emptyProgress;
    const obj = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
    return {
      completed: obj(d.completed) as ProgressData['completed'],
      firstTry: obj(d.firstTry) as ProgressData['firstTry'],
      attempts: Array.isArray(d.attempts) ? d.attempts : [],
      threshold: Number.isFinite(d.threshold) ? Math.min(100, Math.max(50, d.threshold)) : 75,
      name: typeof d.name === 'string' ? d.name : '',
      last: typeof d.last === 'string' ? d.last : null,
    };
  } catch { return emptyProgress; }
}

interface Ctx {
  data: ProgressData;
  complete: (id: string) => void;
  visit: (id: string) => void;
  record: (questionId: string, correct: boolean) => void;
  addAttempt: (a: Attempt) => void;
  set: (p: Partial<Pick<ProgressData, 'threshold' | 'name'>>) => void;
  reset: () => void;
}
const C = createContext<Ctx | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<ProgressData>(() => {
    try { return parseProgress(localStorage.getItem(KEY)); } catch { return emptyProgress; }
  });
  const memory = useRef(data), saving = useRef(true);

  /** Applies each change to the latest saved data, so two open tabs never overwrite each other. */
  const update = useCallback((change: (d: ProgressData) => ProgressData) => {
    let base = memory.current;
    if (saving.current) try { base = parseProgress(localStorage.getItem(KEY) ?? JSON.stringify(base)); } catch { /* use memory */ }
    const next = change(base);
    memory.current = next; setData(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); saving.current = true; } catch { saving.current = false; /* storage blocked: progress lasts for this visit only */ }
  }, []);
  useEffect(() => {
    const sync = (e: StorageEvent) => { if (e.key === KEY || e.key === null) { memory.current = parseProgress(e.newValue); setData(memory.current); } };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const complete = useCallback((id: string) => update((d) => (d.completed[id] ? d : { ...d, completed: { ...d.completed, [id]: Date.now() } })), [update]);
  const visit = useCallback((id: string) => update((d) => (d.last === id ? d : { ...d, last: id })), [update]);
  const record = useCallback((q: string, ok: boolean) => update((d) => (q in d.firstTry ? d : { ...d, firstTry: { ...d.firstTry, [q]: ok } })), [update]);
  const addAttempt = useCallback((a: Attempt) => update((d) => ({ ...d, attempts: [...d.attempts, a].slice(-50) })), [update]);
  const set = useCallback((p: Partial<ProgressData>) => update((d) => ({ ...d, ...p })), [update]);
  const reset = useCallback(() => update(() => emptyProgress), [update]);
  const v = useMemo(() => ({ data, complete, visit, record, addAttempt, set, reset }), [data, complete, visit, record, addAttempt, set, reset]);
  return <C.Provider value={v}>{children}</C.Provider>;
}
export function useProgress() {
  const c = useContext(C);
  if (!c) throw new Error('useProgress must be used inside ProgressProvider');
  return c;
}
