import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import {
  EXAMPLE_COORDS_INPUT,
  EXAMPLE_PART2_EXAMPLE_LIMIT_ANSWER,
  EXAMPLE_PART2_LIMIT,
  createSafeRegionPolicy,
} from '../../shared';
import { solver } from './index';

describe('2018 Day 6 Part 2 solver', () => {
  it('matches the official threshold-32 example (16) and solves threshold-10000 exactly', () => {
    const field = solver.parse(EXAMPLE_COORDS_INPUT);
    expect(String(createSafeRegionPolicy(EXAMPLE_PART2_LIMIT).solve(field))).toBe(EXAMPLE_PART2_EXAMPLE_LIMIT_ANSWER);

    const result = executeSolver(solver, EXAMPLE_COORDS_INPUT);
    expect(result.answer).toBe(5554416);
  });

  it('produces full and bounded safe-region traces and rejects invalid inputs', () => {
    const field = solver.parse(EXAMPLE_COORDS_INPUT);
    const full = solver.trace(field);
    expect(full[0]?.mode).toBe('safe-region');
    expect(full[full.length - 1]?.safeRegionSize).toBe(5554416);

    const bounded = solver.trace(field, { maxSteps: 5 });
    expect(bounded).toHaveLength(5);
    expect(bounded[4]?.safeRegionSize).toBe(5554416);

    expect(() => solver.parse('')).toThrow();
    expect(() => solver.trace(field, { maxSteps: 0 })).toThrow(RangeError);
  });
});
