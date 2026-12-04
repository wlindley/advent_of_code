import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

describe('2015 Day 20 Part 2 solver', () => {
  it('finds the lowest house reaching target presents under the 50-house elf cap', () => {
    expect(executeSolver(solver, '150').answer).toBe('8');
    expect(executeSolver(solver, '2000').answer).toBe('72');
    const trace = solver.trace('2000', { maxSteps: 5 });
    expect(trace).toHaveLength(5);
    expect(trace[trace.length - 1]!.houseNumber).toBe(72);
  });

  it('rejects non-positive targets', () => {
    expect(() => solver.solve('0')).toThrow(/positive integer/i);
  });
});
