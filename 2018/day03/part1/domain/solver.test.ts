import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_CLAIMS_INPUT, EXAMPLE_PART1_ANSWER } from '../../shared';
import { solver } from './index';

describe('2018 Day 3 Part 1 solver', () => {
  it('solves the official Part 1 example via solve and executeSolver', () => {
    expect(String(executeSolver(solver, EXAMPLE_CLAIMS_INPUT).answer)).toBe(EXAMPLE_PART1_ANSWER);
    expect(solver.solve(solver.parse('#1 @ 0,0: 3x3\n#2 @ 1,1: 2x2'))).toBe(4);
    expect(solver.solve(solver.parse('#1 @ 0,0: 2x2\n#2 @ 2,2: 2x2'))).toBe(0);
  });

  it('produces bounded overlap trace frames ending at final overlap area', () => {
    const plan = solver.parse(EXAMPLE_CLAIMS_INPUT);
    const frames = solver.trace(plan, { maxSteps: 3 });
    expect(frames.map((frame) => frame.appliedCount)).toEqual([0, 2, 3]);
    expect(frames[2]?.overlapInches).toBe(4);
    expect(frames[2]?.intactClaim).toBeNull();
  });

  it('rejects invalid input via parse', () => {
    expect(() => solver.parse('')).toThrow(RangeError);
    expect(() => solver.parse('#1 @ 1,3: 4x4\ninvalid')).toThrow(SyntaxError);
  });
});
