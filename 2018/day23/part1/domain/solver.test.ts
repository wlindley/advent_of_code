import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const PART1_EXAMPLE = `pos=<0,0,0>, r=4
pos=<1,0,0>, r=1
pos=<4,0,0>, r=3
pos=<0,2,0>, r=1
pos=<0,5,0>, r=3
pos=<0,0,3>, r=1
pos=<1,1,1>, r=1
pos=<1,1,2>, r=1
pos=<1,3,1>, r=1`;

describe('2018 Day 23 Part 1 solver', () => {
  it('solves the official Part 1 example via executeSolver', () => {
    expect(solver.mode).toBe('strongest-range');
    expect(executeSolver(solver, PART1_EXAMPLE).answer).toBe('7');
  });

  it('produces bounded trace frames', () => {
    const parsed = solver.parse(PART1_EXAMPLE);
    const frames = solver.trace(parsed, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[3]!.inRangeCount).toBe(7);
  });
});
