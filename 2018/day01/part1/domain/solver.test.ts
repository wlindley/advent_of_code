import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_CALIBRATION_INPUT, EXAMPLE_PART1_ANSWER } from '../../shared';
import { solver } from './index';

describe('2018 Day 1 Part 1 solver', () => {
  it('solves all official Part 1 examples via solve and executeSolver', () => {
    expect(String(executeSolver(solver, EXAMPLE_CALIBRATION_INPUT).answer)).toBe(EXAMPLE_PART1_ANSWER);
    expect(solver.solve(solver.parse('+1\n+1\n+1'))).toBe(3);
    expect(solver.solve(solver.parse('+1\n+1\n-2'))).toBe(0);
    expect(solver.solve(solver.parse('-1\n-2\n-3'))).toBe(-6);
  });

  it('produces bounded trace frames ending at the final frequency', () => {
    const drift = solver.parse(EXAMPLE_CALIBRATION_INPUT);
    const frames = solver.trace(drift, { maxSteps: 3 });
    expect(frames.map((frame) => frame.stepIndex)).toEqual([0, 2, 4]);
    expect(frames[2]?.frequency).toBe(3);
    expect(frames[2]?.repeated).toBe(false);
  });

  it('rejects invalid input via parse', () => {
    expect(() => solver.parse('')).toThrow(RangeError);
    expect(() => solver.parse('+1\nbad')).toThrow(SyntaxError);
  });
});
