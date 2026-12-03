import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import {
  OPTIMAL_POINT_POLICY,
  STRONGEST_RANGE_POLICY,
  TeleportationSolver,
} from './policies';
import { DEFAULT_MAX_TRACE_STEPS } from './types';

const PART1_EXAMPLE = `pos=<0,0,0>, r=4
pos=<1,0,0>, r=1
pos=<4,0,0>, r=3
pos=<0,2,0>, r=1
pos=<0,5,0>, r=3
pos=<0,0,3>, r=1
pos=<1,1,1>, r=1
pos=<1,1,2>, r=1
pos=<1,3,1>, r=1`;

const PART2_EXAMPLE = `pos=<10,12,12>, r=2
pos=<12,14,12>, r=2
pos=<12,12,14>, r=2
pos=<16,12,12>, r=4
pos=<14,14,14>, r=6
pos=<50,50,50>, r=200
pos=<10,10,10>, r=5`;

describe('2018 Day 23 Teleportation policies and solver', () => {
  it('exposes frozen Part 1 and Part 2 policies', () => {
    expect(Object.isFrozen(STRONGEST_RANGE_POLICY)).toBe(true);
    expect(Object.isFrozen(OPTIMAL_POINT_POLICY)).toBe(true);
    expect(STRONGEST_RANGE_POLICY.mode).toBe('strongest-range');
    expect(OPTIMAL_POINT_POLICY.mode).toBe('optimal-point');
  });

  it('solves Part 1 and Part 2 via TeleportationSolver and executeSolver', () => {
    const p1 = new TeleportationSolver(STRONGEST_RANGE_POLICY);
    expect(p1.mode).toBe('strongest-range');
    expect(p1.policyLabel).toBe(STRONGEST_RANGE_POLICY.label);
    expect(executeSolver(p1, PART1_EXAMPLE).answer).toBe('7');

    const p2 = new TeleportationSolver(OPTIMAL_POINT_POLICY);
    expect(p2.mode).toBe('optimal-point');
    expect(p2.policyLabel).toBe(OPTIMAL_POINT_POLICY.label);
    expect(executeSolver(p2, PART2_EXAMPLE).answer).toBe('36');
  });

  it('supports omitted, empty, and explicit TraceOptions in trace()', () => {
    const p1 = new TeleportationSolver(STRONGEST_RANGE_POLICY);
    const parsed1 = p1.parse(PART1_EXAMPLE);
    expect(p1.trace(parsed1).length).toBeLessThanOrEqual(DEFAULT_MAX_TRACE_STEPS);
    expect(p1.trace(parsed1, {}).length).toBeLessThanOrEqual(DEFAULT_MAX_TRACE_STEPS);
    expect(p1.trace(parsed1, { maxSteps: 3 })).toHaveLength(3);

    const p2 = new TeleportationSolver(OPTIMAL_POINT_POLICY);
    const parsed2 = p2.parse(PART2_EXAMPLE);
    expect(p2.trace(parsed2, { maxSteps: 5 }).length).toBeLessThanOrEqual(5);
  });
});
