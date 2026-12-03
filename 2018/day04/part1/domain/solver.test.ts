import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_GUARD_LOG, EXAMPLE_PART1_ANSWER } from '../../shared';
import { solver } from './index';

describe('2018 Day 4 Part 1 solver', () => {
  it('solves the official Part 1 example via solve and executeSolver', () => {
    expect(String(executeSolver(solver, EXAMPLE_GUARD_LOG).answer)).toBe(EXAMPLE_PART1_ANSWER);
    const parsed = solver.parse(EXAMPLE_GUARD_LOG);
    expect(solver.solve(parsed)).toBe(240);
  });

  it('produces bounded trace frames ending with Guard #10 at minute 24', () => {
    const entries = solver.parse(EXAMPLE_GUARD_LOG);
    const frames = solver.trace(entries, { maxSteps: 3 });
    expect(frames.map((frame) => frame.processedIntervals)).toEqual([0, 3, 6]);
    expect(frames[2]?.selection).toEqual({
      guardId: 10,
      minute: 24,
      minuteSleepCount: 2,
      totalMinutesAsleep: 50,
    });
  });

  it('rejects invalid input via parse', () => {
    expect(() => solver.parse('')).toThrow(RangeError);
    expect(() => solver.parse('invalid line')).toThrow(SyntaxError);
  });
});
