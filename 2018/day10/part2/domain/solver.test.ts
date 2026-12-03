import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_PART2_ANSWER, EXAMPLE_STARS_INPUT } from '../../shared';
import { solver } from './index';

describe('2018 Day 10 Part 2 solver', () => {
  it('solves the official alignment-seconds example to 3', () => {
    const result = executeSolver(solver, EXAMPLE_STARS_INPUT);
    expect(String(result.answer)).toBe(EXAMPLE_PART2_ANSWER);
  });

  it('produces full and bounded alignment traces and rejects invalid inputs', () => {
    const field = solver.parse(EXAMPLE_STARS_INPUT);
    const full = solver.trace(field);
    expect(full.some((frame) => frame.isAligned && frame.time === 3)).toBe(true);

    const bounded = solver.trace(field, { maxSteps: 3 });
    expect(bounded).toHaveLength(3);
    expect(bounded.some((frame) => frame.isAligned)).toBe(true);

    expect(() => solver.parse('')).toThrow();
    expect(() => solver.trace(field, { maxSteps: 0 })).toThrow(RangeError);
  });
});
