import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { EXAMPLE_NIC_PROGRAM, EXAMPLE_PART2_ANSWER } from '../../shared';
import { solver } from './index';

describe('2019 Day 23 Part 2 solver', () => {
  it('solves the synthetic 50-NIC NAT wakeup example via executeSolver', () => {
    const result = executeSolver(solver, EXAMPLE_NIC_PROGRAM);
    expect(String(result.answer)).toBe(EXAMPLE_PART2_ANSWER);
  });

  it('produces full and bounded NAT wakeup traces and rejects invalid programs', () => {
    const program = solver.parse(EXAMPLE_NIC_PROGRAM);
    const full = solver.trace(program);
    expect(full[0]?.phase).toBe('boot');
    expect(full.some((frame) => frame.phase === 'idle-nat')).toBe(true);
    expect(full[full.length - 1]?.phase).toBe('done');
    expect(full[full.length - 1]?.deliveredY).toBe(200n);
    expect(full[full.length - 1]?.natDeliveries).toBeGreaterThanOrEqual(2);

    const bounded = solver.trace(program, { maxSteps: 6 });
    expect(bounded.length).toBeLessThanOrEqual(6);
    expect(bounded[bounded.length - 1]?.deliveredY).toBe(200n);

    expect(() => solver.parse('')).toThrow();
    expect(() => solver.solve(solver.parse('99'))).toThrow(/idle before any packet reached NAT/i);
    expect(() => solver.trace(program, { maxSteps: 0 })).toThrow(RangeError);
  });
});
