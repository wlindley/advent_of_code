import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { ALLOWED_IP_COUNT_POLICY, MAX_IPV4 } from '../../shared';
import { solver } from './index';

describe('2016 Day 20 Part 2 solver', () => {
  it('uses ALLOWED_IP_COUNT_POLICY on full IPv4 space and solves example', () => {
    expect(solver.policy).toBe(ALLOWED_IP_COUNT_POLICY);
    expect(solver.maxIp).toBe(MAX_IPV4);
    expect(executeSolver(solver, '5-8\n0-2\n4-7').answer).toBe('4294967288');
    expect(executeSolver(solver, '0-4294967295').answer).toBe('0');
  });

  it('produces sweep-line trace frames with remaining allowed IP counts', () => {
    const frames = solver.trace(solver.parse('5-8\n0-2\n4-7'));
    expect(frames).toHaveLength(4);
    expect(frames[3]!.allowedCount).toBe(4_294_967_288n);
    expect(frames[3]!.mergedCount).toBe(2);
  });
});
