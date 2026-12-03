import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_PART2_ANSWER, EXAMPLE_POLYMER_INPUT } from '../../shared';
import { solver } from './index';

describe('2018 Day 5 Part 2 solver', () => {
  it('solves the official unit-removal polymer example to 4', () => {
    const result = executeSolver(solver, EXAMPLE_POLYMER_INPUT);
    expect(String(result.answer)).toBe(EXAMPLE_PART2_ANSWER);
  });

  it('produces full and bounded optimization traces and rejects invalid inputs', () => {
    const chain = solver.parse(EXAMPLE_POLYMER_INPUT);
    const full = solver.trace(chain);
    expect(full[full.length - 1]?.bestUnitType).toBe('c');
    expect(full[full.length - 1]?.bestLength).toBe(4);

    const bounded = solver.trace(chain, { maxSteps: 5 });
    expect(bounded).toHaveLength(5);
    expect(bounded[4]?.bestLength).toBe(4);

    expect(() => solver.parse('')).toThrow();
    expect(() => solver.trace(chain, { maxSteps: 0 })).toThrow(RangeError);
  });
});
