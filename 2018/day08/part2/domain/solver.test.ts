import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_LICENSE_INPUT, EXAMPLE_PART2_ANSWER } from '../../shared';
import { solver } from './index';

describe('2018 Day 8 Part 2 solver', () => {
  it('solves the official root-value example to 66', () => {
    const result = executeSolver(solver, EXAMPLE_LICENSE_INPUT);
    expect(String(result.answer)).toBe(EXAMPLE_PART2_ANSWER);
  });

  it('produces full and bounded post-order traces and rejects malformed inputs', () => {
    const tree = solver.parse(EXAMPLE_LICENSE_INPUT);
    const full = solver.trace(tree);
    expect(full[0]?.mode).toBe('root-value');
    expect(full[full.length - 1]?.runningTotal).toBe(66);

    const bounded = solver.trace(tree, { maxSteps: 2 });
    expect(bounded).toHaveLength(2);
    expect(bounded[1]?.runningTotal).toBe(66);

    expect(() => solver.parse('')).toThrow();
    expect(() => solver.trace(tree, { maxSteps: 0 })).toThrow(RangeError);
  });
});
