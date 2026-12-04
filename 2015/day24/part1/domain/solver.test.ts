import { describe, expect, it } from 'vitest';
import { SleighBalanceSolver, THREE_GROUP_POLICY, type PartitionPolicy } from '../../shared';
import { solver } from './index';

const EXAMPLE_INPUT = '1\n2\n3\n4\n5\n7\n8\n9\n10\n11';

describe('2015 Day 24 Part 1 domain solver', () => {
  it('parses, solves, and traces the official 3-group example', () => {
    expect((solver as SleighBalanceSolver).policy).toBe(THREE_GROUP_POLICY);
    const weights = solver.parse(EXAMPLE_INPUT);
    expect(solver.solve(weights)).toBe('99');

    const defaultTrace = solver.trace(weights);
    expect(defaultTrace.length).toBeGreaterThanOrEqual(2);
    expect(defaultTrace[defaultTrace.length - 1]!.bestQe).toBe(99n);

    const sampledTrace = solver.trace(weights, { maxSteps: 2 });
    expect(sampledTrace.length).toBe(2);
    expect(() => solver.trace(weights, { maxSteps: 0 })).toThrow(RangeError);
  });

  it('validates policy on SleighBalanceSolver construction', () => {
    const invalidPolicy: PartitionPolicy = {
      id: 'bad',
      label: 'Bad',
      groupCount: 1,
      compartmentLabels: ['Only'],
    };
    expect(() => new SleighBalanceSolver(invalidPolicy)).toThrow(RangeError);
  });
});
