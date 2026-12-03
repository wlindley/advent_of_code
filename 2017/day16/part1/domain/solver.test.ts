import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = 's1,x3/4,pe/b';

describe('2017 Day 16 Part 1 solver', () => {
  it('computes the 16-dancer lineup after one full dance', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    expect(solver.mode).toBe('single-dance');
    expect(solver.solve(parsed)).toBe('paedcbfghijklmno');
  });

  it('produces bounded trace frames ending at the final single-dance order', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(parsed, { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames[0]!.step).toBe(0);
    expect(frames[0]!.lineup).toBe('abcdefghijklmnop');
    expect(frames[frames.length - 1]!.step).toBe(3);
    expect(frames[frames.length - 1]!.lineup).toBe('paedcbfghijklmno');
  });
});
