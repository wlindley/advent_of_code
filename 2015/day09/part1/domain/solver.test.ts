import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const EXAMPLE_INPUT = [
  'London to Dublin = 464',
  'London to Belfast = 518',
  'Dublin to Belfast = 141',
].join('\n');

describe('2015 Day 9 Part 1 solver', () => {
  it('solves the 3-city AoC example to shortest distance 605 and builds trace', () => {
    const result = executeSolver(solver, EXAMPLE_INPUT);
    expect(result.answer).toBe('605');

    const trace = solver.trace(EXAMPLE_INPUT, { maxSteps: 2 });
    expect(trace).toHaveLength(2);
    expect(trace[1]?.cumulativeDistance).toBe(605);
  });

  it('rejects incomplete graphs', () => {
    expect(() => solver.solve('London to Dublin = 464\nDublin to Belfast = 141')).toThrow(
      /incomplete graph/i,
    );
  });
});
