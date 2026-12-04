import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2016 Day 16 Part 2 solver', () => {
  it('uses diskLength 35651584, solves example seed 10000, and emits bounded trace frames', () => {
    expect(solver.diskLength).toBe(35_651_584);
    expect(executeSolver(solver, '10000').answer).toBe('10111110011110111');
    const seed = solver.parse('10000');
    const frames = solver.trace(seed, { maxSteps: 5 });
    expect(frames).toHaveLength(5);
    expect(frames[4]!.checksumSoFar).toBe('10111110011110111');
  });
});
