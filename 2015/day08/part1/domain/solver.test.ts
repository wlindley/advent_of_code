import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const SAMPLE_LITERALS = ['""', '"abc"', '"aaa\\"aaa"', '"\\x27"'].join('\n');

describe('2015 Day 8 Part 1 solver', () => {
  it('solves the four AoC example literals to 12', () => {
    const result = executeSolver(solver, SAMPLE_LITERALS);
    expect(result.answer).toBe('12');
    const trace = solver.trace(SAMPLE_LITERALS, { maxSteps: 2 });
    expect(trace).toHaveLength(2);
    expect(trace[1]?.cumulativeDelta).toBe(12);
  });

  it('rejects malformed literals without closing quote', () => {
    expect(() => solver.solve('"unterminated')).toThrow(/wrapped in double quotes/i);
  });
});
