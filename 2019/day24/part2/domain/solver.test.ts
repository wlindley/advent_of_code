import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_ERIS_INPUT, EXAMPLE_PART2_10MIN_BUGS, createRecursivePolicy } from '../../shared';
import { solver } from './index';

describe('2019 Day 24 Part 2 solver', () => {
  it('matches the official 10-minute 99-bug milestone and 200-minute example total (1922)', () => {
    const grid = solver.parse(EXAMPLE_ERIS_INPUT);
    expect(createRecursivePolicy(10).solve(grid)).toBe(EXAMPLE_PART2_10MIN_BUGS);

    const result = executeSolver(solver, EXAMPLE_ERIS_INPUT);
    expect(result.answer).toBe(1922);
  });

  it('produces full and bounded recursive traces and handles empty grid / invalid inputs', () => {
    const grid = solver.parse(EXAMPLE_ERIS_INPUT);
    const full = solver.trace(grid);
    expect(full[0]?.minute).toBe(0);
    expect(full[0]?.mode).toBe('recursive');
    expect(full[full.length - 1]?.minute).toBe(200);
    expect(full[full.length - 1]?.totalBugs).toBe(1922);

    const bounded = solver.trace(grid, { maxSteps: 6 });
    expect(bounded).toHaveLength(6);
    expect(bounded[5]?.minute).toBe(200);
    expect(bounded[5]?.totalBugs).toBe(1922);

    expect(executeSolver(solver, '.....\n.....\n.....\n.....\n.....').answer).toBe(0);
    expect(() => solver.parse('')).toThrow(/empty/i);
    expect(() => solver.trace(grid, { maxSteps: 0 })).toThrow(RangeError);
  });
});
