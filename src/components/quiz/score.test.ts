import { describe, expect, it } from 'vitest';
import { assessment } from '../../content/assessment';
import { contentMap, enrichment } from '../../content/contentMap';
import { lessonByKey, lessons } from '../../content/modules';
import { emptyProgress } from '../../state/progress';
import { courseStats } from '../../state/useStats';
import { scoreAssessment } from './score';
import type { Answer } from './grade';
const key = Object.fromEntries(assessment.map((q) => [q.id, (q.type === 'match' ? Object.fromEntries(q.pairs) : q.type === 'tf' ? String(q.answer) : q.type === 'spot' ? String(q.wrong) : q.type === 'number' ? String(q.answer) : q.options[0][0]) as Answer]));
describe('assessment scoring', () => {
  it('gives 100, 0 and partial scores', () => {
    expect(scoreAssessment(assessment, key).score).toBe(100); expect(scoreAssessment(assessment, {}).score).toBe(0);
    const { f01: _a, f03: _b, f13: _c, ...rest } = key, r = scoreAssessment(assessment, rest);
    expect(r.right).toBe(27); expect(r.score).toBe(90); expect(r.byTopic['what-are-evals']).toEqual([1, 2]); expect(r.answers.f13).toBe(false);
  });
  it('rounds down, so a near miss does not pass', () => { const r = scoreAssessment(assessment, Object.fromEntries(Object.entries(key).slice(0, 22))); expect(r.score).toBe(73); });
});
describe('course stats', () => {
  const at = (score: number) => ({ at: 1, score, threshold: 75, byTopic: {}, answers: {} });
  it('needs a passing attempt at the current threshold', () => {
    expect(courseStats({ ...emptyProgress, attempts: [at(80)] }).passed?.score).toBe(80); expect(courseStats({ ...emptyProgress, attempts: [at(80)], threshold: 85 }).passed).toBeUndefined();
  });
  it('tracks completion and the next lesson', () => {
    const d = { ...emptyProgress, completed: Object.fromEntries(lessons.slice(0, 2).map((l) => [l.key, 1])), firstTry: { a: true, b: false } }, s = courseStats(d);
    expect(s.done).toBe(2); expect(s.next?.key).toBe(lessons[2].key); expect(s.moduleDone('what-are-evals')).toBe(1); expect(s.knowledge).toBe(0.5);
  });
});
it('maps every lesson to the guide or to an enrichment entry', () => {
  const used = new Set([...contentMap.flatMap((c) => c.topics.map((t) => t[1])), ...enrichment.map((e) => e[1])]);
  used.forEach((k) => expect(lessonByKey[k], k).toBeDefined()); lessons.forEach((l) => expect(used.has(l.key), l.key).toBe(true));
});
