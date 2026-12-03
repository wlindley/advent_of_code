import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_NIC_PROGRAM, EXAMPLE_PART1_ANSWER } from '../../shared';
import { solver } from './index';

describe('2019 Day 23 Part 1 solver', () => {
  it('solves the synthetic 50-NIC example via executeSolver', () => {
    const result = executeSolver(solver, EXAMPLE_NIC_PROGRAM);
    expect(String(result.answer)).toBe(EXAMPLE_PART1_ANSWER);
  });

  it('produces bounded trace frames and rejects invalid programs', () => {
    const frames = solver.trace(solver.parse(EXAMPLE_NIC_PROGRAM), { maxSteps: 5 });
    expect(frames.length).toBeGreaterThanOrEqual(2);
    expect(frames.length).toBeLessThanOrEqual(5);
    expect(frames[0]?.phase).toBe('boot');
    expect(frames[frames.length - 1]?.phase).toBe('done');
    expect(frames[frames.length - 1]?.deliveredY).toBe(142n);

    expect(() => solver.parse('')).toThrow();
    expect(() => solver.solve(solver.parse('99'))).toThrow(/idle before any packet reached NAT/i);
  });
});
