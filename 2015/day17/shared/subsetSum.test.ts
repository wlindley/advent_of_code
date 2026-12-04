import { describe, expect, it } from 'vitest';
import {
  ALL_COMBINATIONS_POLICY,
  MIN_CONTAINERS_POLICY,
  parseContainerCapacities,
  runEggnogDp,
} from './subsetSum';

describe('parseContainerCapacities', () => {
  it('parses positive integer lines, preserves duplicates, and freezes result', () => {
    const caps = parseContainerCapacities(' 20\n\n15\r\n10\n5\n5 \n');
    expect(caps).toEqual([20, 15, 10, 5, 5]);
    expect(Object.isFrozen(caps)).toBe(true);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseContainerCapacities('')).toThrow(/at least one container/i);
    expect(() => parseContainerCapacities(' \n\t\n ')).toThrow(/at least one container/i);
  });

  it('rejects zero, negative, non-numeric, or unsafe-integer capacities', () => {
    expect(() => parseContainerCapacities('0')).toThrow(/positive integer/i);
    expect(() => parseContainerCapacities('-5')).toThrow(/positive integer/i);
    expect(() => parseContainerCapacities('12.5')).toThrow(/positive integer/i);
    expect(() => parseContainerCapacities('abc')).toThrow(/positive integer/i);
    expect(() => parseContainerCapacities('9007199254740992')).toThrow(/positive integer/i);
  });
});

describe('runEggnogDp & counting policies', () => {
  it('computes exact combinations and min-container counts for the 25-liter AoC example', () => {
    const steps = runEggnogDp([20, 15, 10, 5, 5], 25, 10);
    expect(steps).toHaveLength(6);
    expect(steps[0]).toMatchObject({
      stepIndex: 0,
      containersProcessed: 0,
      totalContainers: 5,
      addedCapacity: null,
      targetLiters: 25,
    });
    expect(steps[0]!.snapshot.totalWays).toBe(0);
    expect(steps[0]!.snapshot.waysByVolume[0]).toBe(1);

    const last = steps[steps.length - 1]!;
    expect(last.containersProcessed).toBe(5);
    expect(last.addedCapacity).toBe(5);
    expect(last.snapshot.totalWays).toBe(4);
    expect(last.snapshot.minContainerCount).toBe(2);
    expect(last.snapshot.minContainerWays).toBe(3);
    expect(last.snapshot.waysByCount).toEqual([0, 0, 3, 1, 0, 0]);
    expect(last.snapshot.waysByVolume[25]).toBe(4);
    expect(ALL_COMBINATIONS_POLICY.extractAnswer(last.snapshot)).toBe(4);
    expect(MIN_CONTAINERS_POLICY.extractAnswer(last.snapshot)).toBe(3);
    expect(Object.isFrozen(last)).toBe(true);
    expect(Object.isFrozen(last.snapshot)).toBe(true);
    expect(Object.isFrozen(last.snapshot.waysByCount)).toBe(true);
    expect(Object.isFrozen(last.snapshot.waysByVolume)).toBe(true);
  });

  it('computes exact combinations for the 6x scaled 150-liter example', () => {
    const steps = runEggnogDp([120, 90, 60, 30, 30], 150, 1);
    expect(steps).toHaveLength(1);
    const snap = steps[0]!.snapshot;
    expect(snap.totalWays).toBe(4);
    expect(snap.minContainerCount).toBe(2);
    expect(snap.minContainerWays).toBe(3);
    expect(ALL_COMBINATIONS_POLICY.mode).toBe('part1');
    expect(MIN_CONTAINERS_POLICY.mode).toBe('part2');
  });

  it('handles unreachable targets and containers larger than target cleanly', () => {
    const steps = runEggnogDp([40, 20], 15, 10);
    const snap = steps[steps.length - 1]!.snapshot;
    expect(snap.totalWays).toBe(0);
    expect(snap.minContainerCount).toBeNull();
    expect(snap.minContainerWays).toBe(0);
    expect(snap.waysByCount).toEqual([0, 0, 0]);
  });

  it('handles targetLiters = 0 base case (1 way using 0 containers)', () => {
    const steps = runEggnogDp([10, 20], 0, 10);
    const snap = steps[steps.length - 1]!.snapshot;
    expect(snap.totalWays).toBe(1);
    expect(snap.minContainerCount).toBe(0);
    expect(snap.minContainerWays).toBe(1);
    expect(snap.waysByCount).toEqual([1, 0, 0]);
    expect(snap.waysByVolume).toEqual([1]);
  });

  it('samples frames monotonically up to maxSteps when containers exceed maxSteps', () => {
    const steps = runEggnogDp([10, 20, 30, 40, 50], 60, 3);
    expect(steps).toHaveLength(3);
    expect(steps.map((s) => s.stepIndex)).toEqual([0, 1, 2]);
    expect(steps[0]!.containersProcessed).toBe(0);
    expect(steps[2]!.containersProcessed).toBe(5);
  });

  it('rejects empty capacities, negative/non-integer targets, and invalid maxSteps', () => {
    expect(() => runEggnogDp([], 10, 5)).toThrow(/at least one container/i);
    expect(() => runEggnogDp([10], -1, 5)).toThrow(/non-negative integer/i);
    expect(() => runEggnogDp([10], 1.5, 5)).toThrow(/non-negative integer/i);
    expect(() => runEggnogDp([10], 10, 0)).toThrow(RangeError);
    expect(() => runEggnogDp([10], 10, 2.5)).toThrow(RangeError);
  });
});
