import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_CLAIMS_INPUT, EXAMPLE_PART2_ANSWER } from '../../shared';
import { solver } from './index';

describe('2018 Day 3 Part 2 solver', () => {
  it('solves the official intact-claim example to 3', () => {
    const result = executeSolver(solver, EXAMPLE_CLAIMS_INPUT);
    expect(String(result.answer)).toBe(EXAMPLE_PART2_ANSWER);
  });

  it('produces full and bounded traces and rejects plans without a unique intact claim', () => {
    const plan = solver.parse(EXAMPLE_CLAIMS_INPUT);
    const full = solver.trace(plan);
    expect(full[full.length - 1]?.intactClaim?.id).toBe(3);

    const bounded = solver.trace(plan, { maxSteps: 2 });
    expect(bounded).toHaveLength(2);
    expect(bounded[1]?.intactClaim?.id).toBe(3);

    expect(() => solver.solve(solver.parse('#1 @ 0,0: 2x2\n#2 @ 0,0: 2x2'))).toThrow(RangeError);
    expect(() => solver.solve(solver.parse('#1 @ 0,0: 2x2\n#2 @ 3,0: 2x2'))).toThrow(RangeError);
    expect(() => solver.trace(plan, { maxSteps: 0 })).toThrow(RangeError);
  });
});
