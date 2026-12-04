import { describe, expect, it } from 'vitest';
import { computeQuantumEntanglement } from './parser';
import { solveSleighBalance, traceSleighBalance } from './search';
import { DEFAULT_MAX_TRACE_STEPS, FOUR_GROUP_POLICY, THREE_GROUP_POLICY, type BalanceSolution, type PartitionPolicy } from './types';

const OFFICIAL_EXAMPLE = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11];
const TWO_GROUP_POLICY: PartitionPolicy = { id: 'two', label: '2 Groups', groupCount: 2, compartmentLabels: ['Left', 'Right'] };

function assertValidSolution(weights: readonly number[], policy: PartitionPolicy, solution: BalanceSolution): void {
  const target = weights.reduce((acc, w) => acc + w, 0) / policy.groupCount;
  expect(solution.targetWeight).toBe(target);
  expect(solution.groups.length).toBe(policy.groupCount);
  for (const group of solution.groups) expect(group.reduce((acc, w) => acc + w, 0)).toBe(target);
  expect(solution.groups.flat().sort((a, b) => a - b)).toEqual([...weights].sort((a, b) => a - b));
  expect(computeQuantumEntanglement(solution.groups[0]!)).toBe(solution.quantumEntanglement);
}

function canPartitionRestBrute(items: readonly number[], groupCount: number, target: number): boolean {
  if (groupCount === 1) return items.reduce((a, b) => a + b, 0) === target;
  const used = new Uint8Array(items.length);
  const dfs = (start: number, rem: number): boolean => {
    if (rem === 0) return canPartitionRestBrute(items.filter((_, idx) => used[idx] === 0), groupCount - 1, target);
    for (let i = start; i < items.length; i += 1) {
      if (items[i]! > rem) continue;
      used[i] = 1;
      if (dfs(i + 1, rem - items[i]!)) return true;
      used[i] = 0;
    }
    return false;
  };
  used[0] = 1;
  return dfs(1, target - items[0]!);
}

function bruteForceOracle(weights: readonly number[], groupCount: number): { readonly minSize: number; readonly minQe: bigint } {
  const target = weights.reduce((a, b) => a + b, 0) / groupCount;
  const n = weights.length;
  for (let size = 1; size <= Math.floor(n / groupCount); size += 1) {
    let bestQe: bigint | null = null;
    const chosen = new Uint8Array(n);
    const search = (start: number, count: number, rem: number, prod: bigint): void => {
      if (count === 0) {
        if (rem === 0 && canPartitionRestBrute(weights.filter((_, idx) => chosen[idx] === 0), groupCount - 1, target)) {
          if (bestQe === null || prod < bestQe) bestQe = prod;
        }
        return;
      }
      for (let i = start; i <= n - count; i += 1) {
        if (weights[i]! > rem) continue;
        chosen[i] = 1;
        search(i + 1, count - 1, rem - weights[i]!, prod * BigInt(weights[i]!));
        chosen[i] = 0;
      }
    };
    search(0, size, target, 1n);
    if (bestQe !== null) return { minSize: size, minQe: bestQe };
  }
  throw new Error('Oracle found no partition');
}

function makeSeededInstance(seedInput: number, groupCount: number): readonly number[] {
  let state = seedInput >>> 0;
  const nextInt = (max: number): number => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state % max;
  };
  const target = 10 + nextInt(9);
  const weights: number[] = [];
  for (let g = 0; g < groupCount; g += 1) {
    for (let rem = target; rem > 0; ) {
      const piece = rem <= 4 ? rem : 1 + nextInt(Math.min(rem - 1, 7));
      weights.push(piece);
      rem -= piece;
    }
  }
  for (let i = weights.length - 1; i > 0; i -= 1) {
    const j = nextInt(i + 1);
    [weights[i], weights[j]] = [weights[j]!, weights[i]!];
  }
  return weights;
}

describe('2015 Day 24 sleigh balance search & trace', () => {
  it('solves official Part 1 (k = 3 -> 99) and Part 2 (k = 4 -> 44) examples with valid witnesses', () => {
    const sol3 = solveSleighBalance(OFFICIAL_EXAMPLE, THREE_GROUP_POLICY);
    assertValidSolution(OFFICIAL_EXAMPLE, THREE_GROUP_POLICY, sol3);
    expect(sol3.groups[0]!.length).toBe(2);
    expect(sol3.quantumEntanglement).toBe(99n);

    const sol4 = solveSleighBalance(OFFICIAL_EXAMPLE, FOUR_GROUP_POLICY);
    assertValidSolution(OFFICIAL_EXAMPLE, FOUR_GROUP_POLICY, sol4);
    expect(sol4.groups[0]!.length).toBe(2);
    expect(sol4.quantumEntanglement).toBe(44n);
  });

  it('rejects infeasible min-QE candidates for k = 3 and k = 4', () => {
    const adv3 = [9, 9, 6, 6, 6, 6, 6, 6, 6, 3];
    const sol3 = solveSleighBalance(adv3, THREE_GROUP_POLICY);
    assertValidSolution(adv3, THREE_GROUP_POLICY, sol3);
    expect(sol3.quantumEntanglement).toBe(324n);

    const adv4 = [9, 9, 9, 6, 6, 6, 6, 6, 6, 6, 6, 6, 3];
    const sol4 = solveSleighBalance(adv4, FOUR_GROUP_POLICY);
    assertValidSolution(adv4, FOUR_GROUP_POLICY, sol4);
    expect(sol4.quantumEntanglement).toBe(324n);
  });

  it('matches an independent brute-force oracle across 25 seeded instances for k = 2, 3, 4', () => {
    const policies = [TWO_GROUP_POLICY, THREE_GROUP_POLICY, FOUR_GROUP_POLICY];
    for (let i = 0; i < 25; i += 1) {
      const policy = policies[i % policies.length]!;
      const weights = makeSeededInstance(1000 + i * 7919, policy.groupCount);
      const actual = solveSleighBalance(weights, policy);
      const expected = bruteForceOracle(weights, policy.groupCount);
      assertValidSolution(weights, policy, actual);
      expect(actual.groups[0]!.length).toBe(expected.minSize);
      expect(actual.quantumEntanglement).toBe(expected.minQe);
    }
  });

  it('handles size-1 Group 1, custom k = 2 policy, and > 2^63 BigInt quantum entanglement', () => {
    const singleton = solveSleighBalance([10, 6, 4], TWO_GROUP_POLICY);
    assertValidSolution([10, 6, 4], TWO_GROUP_POLICY, singleton);
    expect(singleton.groups[0]).toEqual([10]);
    expect(singleton.quantumEntanglement).toBe(10n);

    const bigWeights = [101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 128, 128, 128, 128, 128, 128, 128, 128, 96, 96];
    const bigSol = solveSleighBalance(bigWeights, TWO_GROUP_POLICY);
    assertValidSolution(bigWeights, TWO_GROUP_POLICY, bigSol);
    expect(bigSol.quantumEntanglement > 2n ** 63n).toBe(true);
  });

  it('rejects invalid weight arrays and unpartitionable totals', () => {
    expect(() => solveSleighBalance([5, 5], THREE_GROUP_POLICY)).toThrow(/at least 3/i);
    expect(() => solveSleighBalance([0, 3, 3], THREE_GROUP_POLICY)).toThrow(/positive safe integer/i);
    expect(() => solveSleighBalance([1, 2, 4], THREE_GROUP_POLICY)).toThrow(/divisible/i);
    expect(() => solveSleighBalance([10, 1, 1], THREE_GROUP_POLICY)).toThrow(/exceeds target/i);
    expect(() => solveSleighBalance([5, 5, 5, 3], THREE_GROUP_POLICY)).toThrow(/no balanced package partition/i);
  });

  it('emits lifecycle trace events and samples cleanly to maxSteps', () => {
    const advFrames = traceSleighBalance([9, 9, 6, 6, 6, 6, 6, 6, 6, 3], THREE_GROUP_POLICY, DEFAULT_MAX_TRACE_STEPS);
    expect(advFrames[0]!.kind).toBe('start');
    expect(advFrames.some((f) => f.kind === 'size-start')).toBe(true);
    expect(advFrames.some((f) => f.kind === 'candidate-infeasible')).toBe(true);
    expect(advFrames.some((f) => f.kind === 'candidate-accepted')).toBe(true);
    expect(advFrames[advFrames.length - 1]!.kind).toBe('complete');

    const sampled = traceSleighBalance(OFFICIAL_EXAMPLE, THREE_GROUP_POLICY, 2);
    expect(sampled.map((f) => f.step)).toEqual([0, 1]);
    expect(sampled[1]!.bestQe).toBe(99n);

    const prunedTrace = traceSleighBalance([9, 8, 6, 6, 6, 5, 5, 5, 4, 3, 3], THREE_GROUP_POLICY, DEFAULT_MAX_TRACE_STEPS);
    expect(prunedTrace[prunedTrace.length - 1]!.prunedByQe).toBeGreaterThan(0);
    expect(() => traceSleighBalance(OFFICIAL_EXAMPLE, THREE_GROUP_POLICY, 0)).toThrow(RangeError);
  });
});
