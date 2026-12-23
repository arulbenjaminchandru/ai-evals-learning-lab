import { describe, expect, it } from 'vitest';
import { isCorrect, answerText, optionOrder, type Answer } from '../components/quiz/grade';
import { plain } from '../components/ui/Rich';
import { simIds } from '../components/sims/registry';
import { judgeCases, judgeScore } from '../data/judge';
import { logs, flagged } from '../data/logs';
import { pool } from '../data/datasetPool';
import { cohenKappa, confusionFrom, wilson } from '../lib/stats';
import { assessment } from './assessment';
import { caseStudies } from './cases';
import { glossary, termById } from './glossary';
import { lessonByKey, lessons, moduleById, modules } from './modules';
import { quizSets } from './quizzes';
import { refById, references } from './references';
import type { Question } from './types';

const lessonQs = lessons.flatMap((l) => l.lesson.check), quizQs = quizSets.flatMap((q) => q.questions);
const all: Question[] = [...lessonQs, ...quizQs, ...assessment];
const right = (q: Question): Answer => q.type === 'match' ? Object.fromEntries(q.pairs) : q.type === 'tf' ? String(q.answer) : q.type === 'spot' ? String(q.wrong) : q.type === 'number' ? String(q.answer) : q.options[0][0];
const uniq = (a: string[]) => new Set(a).size === a.length;

describe('course content', () => {
  it('has unique ids', () => {
    expect(uniq(all.map((q) => q.id))).toBe(true); expect(uniq(lessons.map((l) => l.key))).toBe(true);
    expect(uniq(glossary.map((g) => g.id))).toBe(true); expect(uniq(references.map((r) => r.id))).toBe(true);
  });
  it('completes the seven-step pattern in every lesson', () => {
    for (const { key, lesson: l } of lessons) {
      expect(l.simple.length && l.why.length && l.example.length && l.visual.caption.length, key).toBeTruthy();
      expect(l.check.length, key).toBeGreaterThanOrEqual(3); expect(l.takeaways.length, key).toBeGreaterThanOrEqual(3); expect(l.refs.length, key).toBeGreaterThan(0);
      expect(simIds, key).toContain(l.exercise.sim);
      expect(l.simple.some((b) => typeof b === 'object' && 'note' in b && b.note === 'analogy'), `${key} analogy`).toBe(true);
    }
  });
  it('resolves every glossary, reference and lesson link', () => {
    const text = JSON.stringify([modules, caseStudies, quizSets, assessment]);
    for (const m of text.matchAll(/\{\{([^}"]+)\}\}/g)) if (!['input', 'output'].includes(m[1])) expect(refById[m[1]], m[1]).toBeDefined();
    for (const m of text.matchAll(/\[\[([a-z0-9-]+)\|/g)) expect(termById[m[1]], m[1]).toBeDefined();
    lessons.forEach((l) => l.lesson.refs.forEach((r) => expect(refById[r], r).toBeDefined()));
    glossary.forEach((g) => g.related.forEach((r) => expect(termById[r], `${g.id} -> ${r}`).toBeDefined()));
    [...quizQs, ...assessment].forEach((q) => expect(lessonByKey[q.lesson!], q.id).toBeDefined());
    assessment.forEach((q) => expect(moduleById[q.topic!], q.id).toBeDefined());
  });
  it('covers every module in the assessment', () => expect(new Set(assessment.map((q) => q.topic)).size).toBe(modules.length));
  it('contains no placeholder text', () => expect(JSON.stringify([modules, glossary, caseStudies, quizSets, assessment])).not.toMatch(/lorem|TODO|TBD|coming soon/i));
});
describe('questions', () => {
  it('marks right answers right and wrong answers wrong', () => {
    for (const q of all) {
      expect(isCorrect(q, right(q)), q.id).toBe(true); expect(isCorrect(q, undefined), q.id).toBe(false); expect(answerText(q).length, q.id).toBeGreaterThan(0); expect(q.why.length, q.id).toBeGreaterThan(20);
      if ('options' in q) q.options.slice(1).forEach((o) => expect(isCorrect(q, o[0]), q.id).toBe(false));
      if (q.type === 'spot') expect(q.lines[q.wrong], q.id).toBeDefined();
      if (q.type === 'match') expect(uniq(q.pairs.map((p) => p[1])), q.id).toBe(true);
    }
  });
  it('explains every wrong option in lessons, quizzes and cases', () => {
    for (const q of [...lessonQs, ...quizQs]) if ('options' in q) { expect(q.options[0][1], q.id).toBe(''); q.options.slice(1).forEach((o) => expect(o[1].length, `${q.id}: ${o[0]}`).toBeGreaterThan(10)); }
    caseStudies.forEach((c) => c.question.options.slice(1).forEach((o) => expect(o[1].length, c.id).toBeGreaterThan(10)));
  });
  it('spreads the right answer over positions', () => {
    const pos = [0, 0, 0, 0]; all.forEach((q) => { if ('options' in q) pos[optionOrder(q).findIndex((o) => o === q.options[0])]++; });
    const n = pos.reduce((a, b) => a + b); pos.forEach((p) => expect(p / n).toBeLessThan(0.42));
  });
  it('does not give the answer away by length', () => {
    const o = all.filter((q) => 'options' in q) as Extract<Question, { options: unknown }>[];
    const longest = o.filter((q) => q.options.slice(1).every((x) => plain(q.options[0][0]).length > plain(x[0]).length)).length;
    expect(longest / o.length).toBeLessThan(0.4);
  });
  it('accepts numbers typed with symbols', () => { const q = all.find((x) => x.type === 'number')!; expect(isCorrect(q, `${(q as { answer: number }).answer} %`)).toBe(true); });
});
describe('simulation data supports what the text says', () => {
  const run = (c: { correct: number; complete: number; polite: number; lengthBias: number; passMark: number }) => confusionFrom(judgeCases.map((x) => ({ actual: x.human === 'fail', predicted: judgeScore(x, c) < c.passMark })));
  it('a focused rubric beats a vague one', () => {
    const v = run({ correct: 1, complete: 1, polite: 5, lengthBias: 3, passMark: 60 }), f = run({ correct: 5, complete: 4, polite: 1, lengthBias: 0, passMark: 65 });
    expect(cohenKappa(v)!).toBeLessThan(0.3); expect(cohenKappa(f)!).toBeGreaterThan(0.8); expect(v.fn).toBeGreaterThan(2);
  });
  it('logs: 12 problems, thumbs-down misses most, some have no signal', () => {
    const bad = logs.filter((l) => l.problem), keys = ['thumbsDown', 'retries', 'dropped', 'toolError', 'bigRefund'];
    expect(bad.length).toBe(12); expect(bad.filter((l) => l.thumbsDown).length).toBeLessThan(6);
    const found = bad.filter((l) => flagged(l, keys)).length; expect(found).toBeGreaterThan(6); expect(found).toBeLessThan(12);
  });
  it('dataset pool has 24 cases with 6 copies of one', () => { expect(pool.length).toBe(24); expect(pool.filter((p) => p.behaviour === 'track').length).toBe(6); });
  it('case study arithmetic', () => {
    caseStudies.forEach((c) => { c.outputs.forEach((o) => expect(o.marks.length, c.id).toBe(c.criteria.length)); c.results.forEach((r) => { expect(r.before[1]).toBe(r.after[1]); expect(r.after[0]).toBeLessThanOrEqual(r.after[1]); }); });
    const [l, u] = wilson(14, 15); expect(l).toBeCloseTo(0.7, 2); expect(u).toBeCloseTo(0.99, 2);
  });
});
