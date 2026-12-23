import { describe, expect, it } from 'vitest';
import * as s from './stats';

describe('confusion metrics', () => {
  it('matches a hand-worked example', () => {
    const m = s.confusionMetrics({ tp: 8, fp: 2, fn: 4, tn: 86 });
    expect(m.accuracy).toBeCloseTo(0.94); expect(m.precision).toBeCloseTo(0.8);
    expect(m.recall).toBeCloseTo(8 / 12); expect(m.f1).toBeCloseTo((2 * 0.8 * (2 / 3)) / (0.8 + 2 / 3));
  });
  it('returns null, not 0, for undefined ratios', () => {
    const m = s.confusionMetrics({ tp: 0, fp: 0, fn: 20, tn: 980 });
    expect(m.precision).toBeNull(); expect(m.accuracy).toBeCloseTo(0.98); expect(m.recall).toBe(0);
  });
  it('builds counts from pairs', () => {
    expect(s.confusionFrom([{ actual: true, predicted: true }, { actual: true, predicted: false }, { actual: false, predicted: true }, { actual: false, predicted: false }]))
      .toEqual({ tp: 1, fp: 1, fn: 1, tn: 1 });
  });
});
describe('kappa', () => {
  it('matches the textbook 50-item example (0.4)', () => {
    expect(s.cohenKappa({ tp: 20, fp: 5, fn: 10, tn: 15 })).toBeCloseTo(0.4);
  });
  it('is 0 when a rater always gives one answer', () => expect(s.cohenKappa({ tp: 0, fp: 0, fn: 2, tn: 98 })).toBeCloseTo(0));
});
describe('intervals and tests', () => {
  it('Wilson 40/50 is about 67% to 89%', () => {
    const [l, u] = s.wilson(40, 50); expect(l).toBeCloseTo(0.67, 2); expect(u).toBeCloseTo(0.888, 2);
  });
  it('Wilson stays within 0..1 at the edges', () => {
    const [l, u] = s.wilson(20, 20); expect(l).toBeCloseTo(0.839, 2); expect(u).toBeCloseTo(1, 10);
  });
  it('Newcombe reproduces the published 56/70 vs 48/80 example', () => {
    const [l, u] = s.diffInterval(48, 80, 56, 70); expect(l).toBeCloseTo(0.0524, 3); expect(u).toBeCloseTo(0.3339, 3);
  });
  it('McNemar exact', () => {
    expect(s.mcnemarExact(1, 9)).toBeCloseTo(0.0215, 4); expect(s.mcnemarExact(5, 5)).toBe(1); expect(s.mcnemarExact(0, 0)).toBe(1);
  });
  it('pass@k and pass^k', () => {
    expect(s.passHatK(0.75, 3)).toBeCloseTo(0.4219, 4); expect(s.passAtK(0.5, 2)).toBeCloseTo(0.75);
    expect(s.passAtK(0.6, 1)).toBeCloseTo(s.passHatK(0.6, 1));
  });
});
describe('sampling', () => {
  it('softmax sums to 1 and is greedy at temperature 0', () => {
    expect(s.softmax([2, 1, 0], 0.7).reduce((a, b) => a + b)).toBeCloseTo(1); expect(s.softmax([2, 1, 0], 0)).toEqual([1, 0, 0]);
  });
  it('higher temperature flattens', () => expect(s.softmax([2, 1, 0], 2)[0]).toBeLessThan(s.softmax([2, 1, 0], 0.5)[0]));
  it('seeded rng and shuffle repeat', () => {
    expect(s.rng(7)()).toBe(s.rng(7)()); expect(s.shuffle([1, 2, 3, 4], 9)).toEqual(s.shuffle([1, 2, 3, 4], 9));
    expect([...s.shuffle([1, 2, 3, 4], 9)].sort()).toEqual([1, 2, 3, 4]);
  });
  it('percentile interpolates', () => { expect(s.percentile([1, 2, 3, 4], 50)).toBe(2.5); expect(s.percentile([10], 95)).toBe(10); });
});
describe('text and retrieval', () => {
  it('normalised exact match ignores case, articles and punctuation', () => {
    expect(s.exactMatch('The refund takes 5 days.', 'refund takes 5 days')).toBe(true); expect(s.exactMatch('$5.95', '$59.5')).toBe(false);
  });
  it('token F1', () => {
    const r = s.tokenF1('refund in 5 days', 'refund within 5 business days');
    expect(r.precision).toBeCloseTo(0.75); expect(r.recall).toBeCloseTo(0.6); expect(r.f1).toBeCloseTo(2 / 3);
  });
  it('retrieval metrics', () => {
    const r = s.retrievalMetrics(['x', 'a', 'y', 'b'], ['a', 'b', 'c'], 3);
    expect(r.precision).toBeCloseTo(1 / 3); expect(r.recall).toBeCloseTo(1 / 3); expect(r.reciprocalRank).toBeCloseTo(0.5);
  });
  it('weighted score', () => { expect(s.weightedScore([1, 0], [3, 1])).toBeCloseTo(0.75); expect(s.weightedScore([1], [0])).toBe(0); });
});
