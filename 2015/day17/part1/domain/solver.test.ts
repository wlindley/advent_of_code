import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { ALL_COMBINATIONS_POLICY, TARGET_EGGNOG_LITERS } from '../../shared';
import { solver } from './solver';

describe('2015 Day 17 Part 1 solver', () => {
  it('configures the Part 1 policy and 150-liter target', () => {
    expect(solver.policy).toBe(ALL_COMBINATIONS_POLICY);
    expect(solver.targetLiters).toBe(TARGET_EGGNOG_LITERS);
  });

  it('counts all combinations summing to 150 liters for the scaled example', () => {
    const input = ['120', '90', '60', '30', '30'].join('\n');
    expect(executeSolver(solver, input).answer).toBe('4');
  });

  it('produces bounded trace frames ending with totalWays', () => {
    const input = ['120', '90', '60', '30', '30'].join('\n');
    const trace = solver.trace(input, { maxSteps: 4 });
    expect(trace).toHaveLength(4);
    expect(trace[trace.length - 1]!.snapshot.totalWays).toBe(4);
  });
});
