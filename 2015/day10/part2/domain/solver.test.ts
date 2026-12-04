import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

describe('2015 Day 10 Part 2 solver', () => {
  it('computes 50 rounds of Look-and-Say on seed "1"', () => {
    const result = executeSolver(solver, '1');
    expect(result.answer).toBe('1166642');
    expect(solver.trace('1', { maxSteps: 10 })).toHaveLength(10);
  });

  it('rejects non-digit input', () => {
    expect(() => solver.solve('12a')).toThrow(/digits/i);
  });
});
