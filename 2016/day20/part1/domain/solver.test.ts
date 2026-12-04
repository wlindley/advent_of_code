import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { LOWEST_ALLOWED_IP_POLICY, MAX_IPV4 } from '../../shared';
import { solver } from './index';

describe('2016 Day 20 Part 1 solver', () => {
  it('uses LOWEST_ALLOWED_IP_POLICY on full IPv4 space and solves example', () => {
    expect(solver.policy).toBe(LOWEST_ALLOWED_IP_POLICY);
    expect(solver.maxIp).toBe(MAX_IPV4);
    expect(executeSolver(solver, '5-8\n0-2\n4-7').answer).toBe('3');
    expect(executeSolver(solver, '1-10').answer).toBe('0');
  });

  it('produces sweep-line trace frames up to the final allowed IP', () => {
    const frames = solver.trace(solver.parse('5-8\n0-2\n4-7'));
    expect(frames).toHaveLength(4);
    expect(frames[3]!.lowestAllowed).toBe(3n);
    expect(frames[3]!.mergedCount).toBe(2);
  });
});
