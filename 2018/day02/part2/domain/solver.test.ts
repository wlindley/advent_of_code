import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_PART2_ANSWER, EXAMPLE_PART2_INPUT } from '../../shared';
import { solver } from './index';

describe('2018 Day 2 Part 2 solver', () => {
  it('solves the official prototype fabric box pair example to fgij', () => {
    const result = executeSolver(solver, EXAMPLE_PART2_INPUT);
    expect(result.answer).toBe(EXAMPLE_PART2_ANSWER);
  });

  it('produces full and bounded traces and rejects invalid inventories', () => {
    const inv = solver.parse(EXAMPLE_PART2_INPUT);
    const full = solver.trace(inv);
    expect(full[full.length - 1]?.match?.commonLetters).toBe('fgij');

    const bounded = solver.trace(inv, { maxSteps: 2 });
    expect(bounded).toHaveLength(2);
    expect(bounded[1]?.match?.commonLetters).toBe('fgij');

    expect(() => solver.solve(solver.parse('abcde\nabcde'))).toThrow(RangeError);
    expect(() => solver.parse('')).toThrow(RangeError);
    expect(() => solver.trace(inv, { maxSteps: 0 })).toThrow(RangeError);
  });
});
