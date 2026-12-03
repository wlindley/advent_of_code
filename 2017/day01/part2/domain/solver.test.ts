import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2017 Day 1 Part 2 solver', () => {
  it('solves all official Part 2 examples via executeSolver', () => {
    expect(solver.mode).toBe('halfway-digit');
    expect(executeSolver(solver, '1212').answer).toBe(6);
    expect(executeSolver(solver, '1221').answer).toBe(0);
    expect(executeSolver(solver, '123425').answer).toBe(4);
    expect(executeSolver(solver, '123123').answer).toBe(12);
    expect(executeSolver(solver, '12131415').answer).toBe(4);
  });

  it('produces bounded halfway-chord trace frames', () => {
    const parsed = solver.parse('123123');
    const frames = solver.trace(parsed, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[3]!.runningSum).toBe(12);
  });
});
