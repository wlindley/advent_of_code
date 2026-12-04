import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const SAMPLE_DISTANCES = [
  'London to Dublin = 464',
  'London to Belfast = 518',
  'Dublin to Belfast = 141',
].join('\n');

describe('2015 Day 9 Part 2 solver', () => {
  it('computes the longest open route across the AoC sample', () => {
    const result = executeSolver(solver, SAMPLE_DISTANCES);
    expect(result.answer).toBe('982');
    expect(solver.trace(SAMPLE_DISTANCES, { maxSteps: 2 })).toHaveLength(2);
  });

  it('rejects malformed distance inputs', () => {
    expect(() => solver.solve('London -> Dublin = 464')).toThrow(/malformed distance line/i);
  });
});
