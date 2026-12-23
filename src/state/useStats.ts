import { lessons, modules, totalMinutes } from '../content/modules';
import type { ProgressData } from './progress';

export function courseStats(d: ProgressData) {
  const done = lessons.filter((l) => d.completed[l.key]);
  const tries = Object.values(d.firstTry), right = tries.filter(Boolean).length;
  const best = d.attempts.reduce((m, a) => Math.max(m, a.score), 0);
  /** Judged against today's threshold, so changing the setting is reflected everywhere. */
  const passed = d.attempts.filter((a) => a.score >= d.threshold).sort((a, b) => b.score - a.score)[0];
  const moduleDone = (id: string) => { const ls = lessons.filter((l) => l.module.id === id); return ls.filter((l) => d.completed[l.key]).length / ls.length; };
  const next = lessons.find((l) => l.key === d.last && !d.completed[l.key]) ?? lessons.find((l) => !d.completed[l.key]);
  const all = (...ids: string[]) => ids.every((i) => moduleDone(i) === 1);
  const milestones = [
    { t: 'First step', d: 'Complete one lesson', ok: done.length > 0 },
    { t: 'Foundations', d: 'Finish modules 1 to 4', ok: all('what-are-evals', 'model-vs-product', 'framework', 'datasets') },
    { t: 'Measurement', d: 'Finish modules 5 and 6', ok: all('metrics-methods', 'reading-results') },
    { t: 'Real systems', d: 'Finish modules 7 to 9', ok: all('production', 'rag-agents', 'safety') },
    { t: 'Whole syllabus', d: `Complete all ${lessons.length} lessons`, ok: done.length === lessons.length },
    { t: 'Assessed', d: 'Pass the final assessment', ok: !!passed },
  ];
  return {
    done: done.length, total: lessons.length, share: done.length / lessons.length, minutesLeft: totalMinutes - done.reduce((a, l) => a + l.lesson.minutes, 0),
    knowledge: tries.length ? right / tries.length : null, answered: tries.length, right, best, passed, moduleDone, next, milestones, modulesDone: modules.filter((m) => moduleDone(m.id) === 1).length,
  };
}
export const hours = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60 ? `${min % 60} min` : ''}`.trim());
