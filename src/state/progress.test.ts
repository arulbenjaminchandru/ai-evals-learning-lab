import { describe, expect, it } from 'vitest';
import { emptyProgress, parseProgress } from './progress';
describe('parseProgress', () => {
  it('survives missing and corrupt data', () => {
    for (const bad of [null, '', '{', '5', 'null', '[]']) expect(parseProgress(bad).threshold).toBe(75);
    expect(parseProgress('{"completed":[1],"attempts":{}}')).toEqual(emptyProgress);
  });
  it('round-trips and clamps the threshold', () => {
    const d = { ...emptyProgress, completed: { a: 1 }, threshold: 80, name: 'Sam' };
    expect(parseProgress(JSON.stringify(d))).toEqual(d);
    expect(parseProgress('{"threshold":5}').threshold).toBe(50);
  });
});
