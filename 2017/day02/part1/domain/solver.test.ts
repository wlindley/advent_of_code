import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

describe('2017 Day 2 Part 1 solver', () => {
  it('solves the official spreadsheet example (18)', () => {
    const execution = executeSolver(solver, '5 1 9 5\n7 5 3\n2 4 6 8');
    expect(execution.answer).toBe(18);
  });

  it('uses min-max-diff mode and emits bounded trace frames', () => {
    expect(solver.mode).toBe('min-max-diff');
    const grid = solver.parse('5\t1\t9\t5\n7\t5\t3\n2\t4\t6\t8');
    const frames = solver.trace(grid, { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames[2]!.runningTotal).toBe(18);
  });
});
