import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

describe('2015 Day 10 Part 1 solver', () => {
  it('runs 40 Look-and-Say iterations on seed "1" to produce length 82350', () => {
    const result = executeSolver(solver, '1');
    expect(result.answer).toBe('82350');

    const trace = solver.trace('1', { maxSteps: 5 });
    expect(trace).toHaveLength(5);
    expect(trace[0]?.round).toBe(0);
    expect(trace[4]?.round).toBe(40);
    expect(trace[4]?.length).toBe(82350);
  });

  it('rejects non-digit or empty inputs', () => {
    expect(() => solver.solve('')).toThrow(/digit/i);
    expect(() => solver.solve('12x')).toThrow(/digit/i);
  });
});
