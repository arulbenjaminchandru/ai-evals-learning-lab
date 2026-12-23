import type { Question } from '../../content/types';
import { hash, shuffle } from '../../lib/stats';

/** Answer: option text (mcq/scenario), 'true'/'false', chosen line index, typed number, or matches keyed by left item. */
export type Answer = string | Record<string, string>;

export function isCorrect(q: Question, a: Answer | undefined): boolean {
  if (a === undefined || a === '') return false;
  switch (q.type) {
    case 'mcq': case 'scenario': return a === q.options[0][0];
    case 'tf': return a === String(q.answer);
    case 'spot': return a === String(q.wrong);
    case 'number': { const v = parseFloat(String(a).replace(/[%,$\s]/g, '')); return Number.isFinite(v) && Math.abs(v - q.answer) <= q.tolerance + 1e-9; }
    case 'match': return typeof a === 'object' && q.pairs.every(([l, r]) => a[l] === r);
  }
}
export function isAnswered(q: Question, a: Answer | undefined): boolean {
  if (a === undefined) return false;
  if (q.type === 'match') return typeof a === 'object' && q.pairs.every(([l]) => !!a[l]);
  if (q.type === 'number') return Number.isFinite(parseFloat(String(a).replace(/[%,$\s]/g, '')));
  return a !== '';
}
/** Stable order for one question, so the right answer is never always in the same place. */
export const optionOrder = (q: Extract<Question, { options: unknown }>) => shuffle(q.options, hash(q.id));
export const matchOrder = (q: Extract<Question, { type: 'match' }>) => shuffle(q.pairs.map((p) => p[1]), hash(q.id) + 3);
export const answerText = (q: Question): string => {
  switch (q.type) {
    case 'mcq': case 'scenario': return q.options[0][0];
    case 'tf': return q.answer ? 'True' : 'False';
    case 'spot': return q.lines[q.wrong];
    case 'number': return `${q.answer}${q.unit ?? ''}`;
    case 'match': return q.pairs.map(([l, r]) => `${l} → ${r}`).join('; ');
  }
};
export const TYPE_NAME: Record<Question['type'], string> = { mcq: 'Multiple choice', scenario: 'Scenario', tf: 'True or false', match: 'Match the concept', spot: 'Find the error', number: 'Mini challenge' };
