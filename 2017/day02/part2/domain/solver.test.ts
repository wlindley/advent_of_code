import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const PART2_EXAMPLE = '5 9 2 8\n9 4 7 3\n3 8 6 5';

describe('2017 Day 2 Part 2 solver', () => {
  it('solves the official Part 2 example via executeSolver', () => {
    expect(solver.mode).toBe('even-divisor');
    expect(executeSolver(solver, PART2_EXAMPLE).answer).toBe(9);
  });

  it('produces bounded spreadsheet trace frames', () => {
    const parsed = solver.parse(PART2_EXAMPLE);
    const frames = solver.trace(parsed, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[3]!.runningTotal).toBe(9);
  });
});
