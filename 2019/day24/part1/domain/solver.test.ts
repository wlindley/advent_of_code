import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_ERIS_INPUT, EXAMPLE_PART1_ANSWER } from '../../shared';
import { solver } from './index';

describe('2019 Day 24 Part 1 solver', () => {
  it('solves the official example via executeSolver', () => {
    const result = executeSolver(solver, EXAMPLE_ERIS_INPUT);
    expect(String(result.answer)).toBe(EXAMPLE_PART1_ANSWER);
  });

  it('produces bounded flat trace frames and rejects invalid input or maxSteps', () => {
    const grid = solver.parse(EXAMPLE_ERIS_INPUT);
    const frames = solver.trace(grid, { maxSteps: 10 });
    expect(frames.length).toBeLessThanOrEqual(10);
    expect(frames[0]?.minute).toBe(0);
    expect(frames[0]?.mode).toBe('flat');
    expect(frames[0]?.isRepeated).toBe(false);
    expect(frames[frames.length - 1]?.isRepeated).toBe(true);
    expect(frames[frames.length - 1]?.biodiversity).toBe(Number(EXAMPLE_PART1_ANSWER));

    expect(() => solver.parse('')).toThrow();
    expect(() => solver.trace(grid, { maxSteps: 0 })).toThrow(RangeError);
  });
});
