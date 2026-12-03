import { describe, expect, it } from 'vitest';
import { solver } from './index';

describe('2017 Day 17 Part 1 solver', () => {
  it('computes 638 immediately after 2017 for stepSize 3', () => {
    const parsed = solver.parse('3');
    expect(solver.mode).toBe('after-last');
    expect(solver.solve(parsed)).toBe(638);
  });

  it('produces bounded trace frames ending at step 2017 with focusValue 638', () => {
    const parsed = solver.parse('3');
    const frames = solver.trace(parsed, { maxSteps: 8 });
    expect(frames).toHaveLength(8);
    expect(frames[0]!.step).toBe(0);
    expect(frames[0]!.windowValues).toEqual([0]);
    expect(frames[7]!.step).toBe(2017);
    expect(frames[7]!.focusValue).toBe(638);
  });
});
