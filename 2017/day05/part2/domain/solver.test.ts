import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2017 Day 5 Part 2 solver', () => {
  it('solves the official Part 2 example via executeSolver', () => {
    expect(solver.mode).toBe('stranger-offset');
    expect(executeSolver(solver, '0\n3\n0\n1\n-3').answer).toBe(10);
  });

  it('produces bounded stranger-offset trace frames', () => {
    const parsed = solver.parse('0\n3\n0\n1\n-3');
    const frames = solver.trace(parsed, { maxSteps: 5 });
    expect(frames).toHaveLength(5);
    const last = frames[frames.length - 1]!;
    expect(last.executedSteps).toBe(10);
    expect(last.exited).toBe(true);
    expect(last.windowOffsets).toEqual([2, 3, 2, 3, -1]);
  });
});
