import { describe, expect, it } from 'vitest';
import { solver } from './index';

describe('2017 Day 17 Part 2 solver', () => {
  it('computes the exact value after 0 after 50,000,000 insertions for step size 3', () => {
    const parsed = solver.parse('3');
    expect(solver.mode).toBe('after-zero');
    expect(solver.solve(parsed)).toBe(1222153);
  });

  it('produces bounded trace frames ending at the final index-1 value', () => {
    const parsed = solver.parse('3');
    const frames = solver.trace(parsed, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[frames.length - 1]!.focusValue).toBe(1222153);
  });
});
