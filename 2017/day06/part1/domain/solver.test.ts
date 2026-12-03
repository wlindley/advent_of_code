import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

describe('2017 Day 6 Part 1 solver', () => {
  it('solves the official example 0 2 7 0 in 5 redistribution cycles', () => {
    expect(executeSolver(solver, '0 2 7 0').answer).toBe(5);
  });

  it('produces bounded trace frames ending at the repeated state at cycle 5', () => {
    const frames = solver.trace(solver.parse('0 2 7 0'), { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[3]!.cycle).toBe(5);
    expect(frames[3]!.isRepeat).toBe(true);
    expect(frames[3]!.banks).toEqual([2, 4, 1, 2]);
  });
});
