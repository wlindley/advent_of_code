import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

describe('2017 Day 3 Part 1 solver', () => {
  it('solves all official Manhattan spiral examples', () => {
    expect(executeSolver(solver, '1').answer).toBe(0);
    expect(executeSolver(solver, '12').answer).toBe(3);
    expect(executeSolver(solver, '23').answer).toBe(2);
    expect(executeSolver(solver, '1024').answer).toBe(31);
  });

  it('produces bounded trace frames ending at the Manhattan distance', () => {
    const frames = solver.trace(solver.parse('1024'), { maxSteps: 6 });
    expect(frames).toHaveLength(6);
    expect(frames[5]!.resultValue).toBe(31);
  });
});
