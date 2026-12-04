import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { STEAL_ACROSS_POLICY } from '../../shared';
import { solver } from './index';

describe('2016 Day 19 Part 2 solver', () => {
  it('uses STEAL_ACROSS_POLICY and solves example and boundary inputs', () => {
    expect(solver.policy).toBe(STEAL_ACROSS_POLICY);
    expect(executeSolver(solver, '5').answer).toBe('2');
    expect(executeSolver(solver, ' 1\n').answer).toBe('1');
    expect(executeSolver(solver, '3000000').answer).toBe('1405677');
  });

  it('produces simulation trace for small N and analytic trace for large N', () => {
    const smallFrames = solver.trace(solver.parse('5'));
    expect(smallFrames).toHaveLength(5);
    expect(smallFrames[0]!.mode).toBe('simulation');
    expect(smallFrames[4]!.winner).toBe(2);

    const largeFrames = solver.trace(solver.parse('3000000'));
    expect(largeFrames).toHaveLength(4);
    expect(largeFrames[0]!.mode).toBe('analytic');
    expect(largeFrames[3]!.winner).toBe(1405677);
  });
});
