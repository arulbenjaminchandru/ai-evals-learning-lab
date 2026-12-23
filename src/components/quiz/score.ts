import type { Question } from '../../content/types';
import { isCorrect, type Answer } from './grade';
export function scoreAssessment(qs: Question[], a: Record<string, Answer>) {
  const byTopic: Record<string, [number, number]> = {}, answers: Record<string, boolean> = {};
  let right = 0;
  for (const q of qs) { const ok = isCorrect(q, a[q.id]), t = (byTopic[q.topic!] ??= [0, 0]); answers[q.id] = ok; t[1]++; if (ok) { t[0]++; right++; } }
  /** Rounded down, so 74.9% never passes a 75% threshold. */
  return { score: Math.floor((right / qs.length) * 100), right, byTopic, answers };
}
