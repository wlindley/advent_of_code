import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

const SAMPLE_LITERALS = ['""', '"abc"', '"aaa\\"aaa"', '"\\x27"'].join('\n');

describe('2015 Day 8 Part 2 solver', () => {
  it('computes re-encoded minus original code length across the AoC sample', () => {
    const result = executeSolver(solver, SAMPLE_LITERALS);
    expect(result.answer).toBe('19');
    expect(solver.trace(SAMPLE_LITERALS, { maxSteps: 2 })).toHaveLength(2);
  });

  it('rejects unquoted input lines', () => {
    expect(() => solver.solve('abc')).toThrow(/double quotes/i);
  });
});
