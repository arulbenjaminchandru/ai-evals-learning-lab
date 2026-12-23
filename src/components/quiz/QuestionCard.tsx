import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Question } from '../../content/types';
import { useProgress } from '../../state/progress';
import { cx, Tag } from '../ui/kit';
import { Rich } from '../ui/Rich';
import { answerText, isAnswered, isCorrect, matchOrder, optionOrder, TYPE_NAME, type Answer } from './grade';

interface InputProps { q: Question; value: Answer | undefined; onChange: (a: Answer) => void; reveal: boolean }

/** The answer controls only. Shared by lesson checks, quizzes and the final assessment. */
export function AnswerInput({ q, value, onChange, reveal }: InputProps) {
  const row = (key: string, label: string, right: boolean, letter?: string) => {
    const chosen = value === key;
    return (
      <button key={key} type="button" aria-pressed={chosen} disabled={reveal} onClick={() => onChange(key)}
        className={cx('flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition-colors disabled:cursor-default',
          reveal && right ? 'border-good bg-good/10' : reveal && chosen ? 'border-bad bg-bad/10' : chosen ? 'border-cyan bg-cyan/10' : 'border-edge bg-night/40 enabled:hover:border-accent/50')}>
        <span className={cx('num mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-sm', chosen ? 'bg-cyan text-night' : 'bg-raised text-muted')}>{reveal && right ? '✓' : reveal && chosen ? '✕' : letter}</span>
        <span className="text-ink"><Rich text={label} /></span>
      </button>
    );
  };
  if (q.type === 'mcq' || q.type === 'scenario')
    return <div role="group" aria-label="Answers" className="space-y-2">{optionOrder(q).map(([t], i) => row(t, t, t === q.options[0][0], 'ABCDE'[i]))}</div>;
  if (q.type === 'tf')
    return <div role="group" aria-label="Answers" className="grid gap-2 sm:grid-cols-2">{row('true', 'True', q.answer, 'T')}{row('false', 'False', !q.answer, 'F')}</div>;
  if (q.type === 'spot')
    return <div role="group" aria-label="Choose the line with the error" className="space-y-2">{q.lines.map((l, i) => row(String(i), l, i === q.wrong, String(i + 1)))}</div>;
  if (q.type === 'number')
    return (
      <div className="flex max-w-xs items-center gap-2">
        <input className="field num" inputMode="decimal" aria-label="Your answer" disabled={reveal} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="Type a number" />
        {q.unit && <span className="text-ink">{q.unit}</span>}
      </div>
    );
  const v = (typeof value === 'object' ? value : {}) as Record<string, string>;
  return (
    <div className="space-y-2">
      {q.pairs.map(([l, r]) => (
        <label key={l} className="grid items-center gap-2 rounded-xl bg-night/40 p-3 sm:grid-cols-2">
          <span className="font-medium text-ink">{l}</span>
          <span>
            <select className={cx('field', reveal && (v[l] === r ? '!border-good' : '!border-bad'))} disabled={reveal} value={v[l] ?? ''} onChange={(e) => onChange({ ...v, [l]: e.target.value })}>
              <option value="">Choose a match</option>{matchOrder(q).map((o) => <option key={o}>{o}</option>)}
            </select>
            {reveal && v[l] !== r && <span className="mt-1 block text-sm text-good">Correct: {r}</span>}
          </span>
        </label>
      ))}
    </div>
  );
}

/** Explains why the chosen answer is right or wrong. */
export function Feedback({ q, value }: { q: Question; value: Answer | undefined }) {
  const ok = isCorrect(q, value);
  const own = (q.type === 'mcq' || q.type === 'scenario') && !ok ? q.options.find((o) => o[0] === value)?.[1] : undefined;
  return (
    <div className={cx('rounded-xl p-4', ok ? 'bg-good/10' : 'bg-bad/10')}>
      <p className={cx('font-semibold', ok ? 'text-good' : 'text-bad')}>{ok ? '✓ Correct' : value === undefined ? '✕ Not answered' : '✕ Not quite'}</p>
      {own && <p className="mt-1"><b className="text-ink">Your choice:</b> <Rich text={own} /></p>}
      {!ok && q.type !== 'match' && <p className="mt-1"><b className="text-ink">Answer:</b> <Rich text={answerText(q)} /></p>}
      <p className="mt-1"><Rich text={q.why} /></p>
    </div>
  );
}
export function QuestionText({ q, n }: { q: Question; n?: string }) {
  return (
    <div className="mb-4">
      <div className="mb-2 flex items-center gap-2"><Tag tone="violet">{TYPE_NAME[q.type]}</Tag>{n && <span className="text-sm text-muted">{n}</span>}</div>
      {q.scenario && <p className="mb-3 max-w-read rounded-xl bg-night/60 p-4"><Rich text={q.scenario} /></p>}
      <p className="max-w-read text-lg font-medium leading-snug text-ink"><Rich text={q.prompt} /></p>
      {q.type === 'number' && q.hint && <p className="mt-1 text-sm text-muted">{q.hint}</p>}
    </div>
  );
}

/** One question with immediate feedback and unlimited retries. Only the first try counts towards the knowledge score. */
export function QuestionCard({ q, n, onDone }: { q: Question; n?: string; onDone?: (ok: boolean) => void }) {
  const { record } = useProgress();
  const [value, setValue] = useState<Answer>();
  const [checked, setChecked] = useState(false);
  const submit = () => { const ok = isCorrect(q, value); setChecked(true); record(q.id, ok); onDone?.(ok); };
  return (
    <section className="panel p-5 sm:p-6" aria-label={`Question ${n ?? ''}`}>
      <QuestionText q={q} n={n} />
      <AnswerInput q={q} value={value} onChange={setValue} reveal={checked} />
      <div className="mt-4" aria-live="polite">
        <AnimatePresence initial={false}>{checked && <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}><Feedback q={q} value={value} /></motion.div>}</AnimatePresence>
      </div>
      <div className="mt-4 flex gap-2">
        {!checked ? <button className="btn btn-primary" disabled={!isAnswered(q, value)} onClick={submit}>Check answer</button>
          : !isCorrect(q, value) && <button className="btn btn-quiet" onClick={() => { setChecked(false); setValue(undefined); }}>Try again</button>}
      </div>
    </section>
  );
}
