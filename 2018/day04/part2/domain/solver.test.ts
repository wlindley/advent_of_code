import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_GUARD_LOG, EXAMPLE_PART2_ANSWER } from '../../shared';
import { solver } from './index';

describe('2018 Day 4 Part 2 solver', () => {
  it('solves the official Strategy 2 example to 4455', () => {
    const result = executeSolver(solver, EXAMPLE_GUARD_LOG);
    expect(String(result.answer)).toBe(EXAMPLE_PART2_ANSWER);
  });

  it('produces full and bounded traces and rejects malformed logs or invalid options', () => {
    const entries = solver.parse(EXAMPLE_GUARD_LOG);
    const full = solver.trace(entries);
    expect(full[full.length - 1]?.selection?.guardId).toBe(99);
    expect(full[full.length - 1]?.selection?.minute).toBe(45);

    const bounded = solver.trace(entries, { maxSteps: 3 });
    expect(bounded).toHaveLength(3);
    expect(bounded[2]?.selection?.minute).toBe(45);

    expect(() => solver.parse('')).toThrow();
    expect(() => solver.trace(entries, { maxSteps: 0 })).toThrow(RangeError);
  });
});
