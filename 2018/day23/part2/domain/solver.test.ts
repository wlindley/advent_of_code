import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const PART2_EXAMPLE = `pos=<10,12,12>, r=2
pos=<12,14,12>, r=2
pos=<16,12,12>, r=4
pos=<14,14,14>, r=6
pos=<50,50,50>, r=200
pos=<10,10,10>, r=5`;

describe('2018 Day 23 Part 2 solver', () => {
  it('solves the official Part 2 example via executeSolver', () => {
    expect(solver.mode).toBe('optimal-point');
    expect(executeSolver(solver, PART2_EXAMPLE).answer).toBe('36');
  });

  it('produces bounded octree convergence trace frames', () => {
    const parsed = solver.parse(PART2_EXAMPLE);
    const frames = solver.trace(parsed, { maxSteps: 6 });
    expect(frames.length).toBeGreaterThan(0);
    expect(frames.length).toBeLessThanOrEqual(6);
    const last = frames[frames.length - 1]!;
    expect(last.optimalPoint).toEqual({ x: 12, y: 12, z: 12 });
    expect(last.inRangeCount).toBe(5);
    expect(last.originDist).toBe(36);
  });
});
