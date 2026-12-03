import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_CALIBRATION_INPUT, EXAMPLE_PART2_ANSWER } from '../../shared';
import { solver } from './index';

describe('2018 Day 1 Part 2 solver', () => {
  it('solves all official repeated-frequency examples via executeSolver', () => {
    expect(String(executeSolver(solver, EXAMPLE_CALIBRATION_INPUT).answer)).toBe(EXAMPLE_PART2_ANSWER);
    expect(executeSolver(solver, '+1, -1').answer).toBe(0);
    expect(executeSolver(solver, '+3, +3, +4, -2, -4').answer).toBe(10);
    expect(executeSolver(solver, '-6, +3, +8, +5, -6').answer).toBe(5);
    expect(executeSolver(solver, '+7, +7, -2, -7, -4').answer).toBe(14);
  });

  it('produces full and bounded traces and rejects non-repeating or malformed inputs', () => {
    const drift = solver.parse(EXAMPLE_CALIBRATION_INPUT);
    const full = solver.trace(drift);
    expect(full[0]?.frequency).toBe(0);
    expect(full[full.length - 1]?.frequency).toBe(2);
    expect(full[full.length - 1]?.repeated).toBe(true);

    const bounded = solver.trace(drift, { maxSteps: 4 });
    expect(bounded).toHaveLength(4);
    expect(bounded[3]?.repeated).toBe(true);

    expect(() => solver.solve(solver.parse('+1\n+2'))).toThrow(RangeError);
    expect(() => solver.parse('')).toThrow(RangeError);
    expect(() => solver.trace(drift, { maxSteps: 0 })).toThrow(RangeError);
  });
});
