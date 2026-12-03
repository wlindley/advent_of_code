import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2017 Day 3 Part 2 solver', () => {
  it('solves official stress-test thresholds via executeSolver', () => {
    expect(solver.mode).toBe('stress-test');
    expect(executeSolver(solver, '1').answer).toBe(2);
    expect(executeSolver(solver, '23').answer).toBe(25);
    expect(executeSolver(solver, '747').answer).toBe(806);
  });

  it('produces bounded stress-test trace frames', () => {
    const parsed = solver.parse('747');
    const frames = solver.trace(parsed, { maxSteps: 6 });
    expect(frames).toHaveLength(6);
    expect(frames[5]!.resultValue).toBe(806);
  });
});
