import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

describe('2015 Day 11 Part 2 solver', () => {
  it('computes the second valid password rotation after abcdefgh', () => {
    const result = executeSolver(solver, 'abcdefgh');
    expect(result.answer).toBe('abcdffbb');
    expect(solver.trace('abcdefgh', { maxSteps: 10 }).length).toBeLessThanOrEqual(10);
  });

  it('rejects malformed passwords', () => {
    expect(() => solver.solve('abc')).toThrow(/8-letter lowercase/i);
  });
});
