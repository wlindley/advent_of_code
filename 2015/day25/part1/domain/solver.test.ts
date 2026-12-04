import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2015 Day 25 Part 1 — Weather Machine Solver', () => {
  it('solves the official manual example (row 6, column 6 -> 27995004)', () => {
    const result = executeSolver(
      solver,
      'To continue, please consult the code grid in the manual. Enter the code at row 6, column 6.',
    );
    expect(result.answer).toBe('27995004');
  });

  it('solves base case (1, 1) and emits bounded trace frames', () => {
    const parsed = solver.parse('row 1, column 1');
    expect(solver.solve(parsed)).toBe('20151125');
    expect(solver.trace?.(parsed)).toHaveLength(1);
    expect(solver.trace?.(solver.parse('row 6, column 6'), { maxSteps: 3 })).toHaveLength(3);
  });
});
