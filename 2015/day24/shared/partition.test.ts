import { describe, expect, it } from 'vitest';
import { partitionEqualGroups } from './partition';

function verifyGroups(
  inputDesc: readonly number[],
  groups: readonly (readonly number[])[] | null,
  expectedCount: number,
  target: number,
): void {
  expect(groups).not.toBeNull();
  expect(groups!.length).toBe(expectedCount);
  const flat: number[] = [];
  for (const group of groups!) {
    const sum = group.reduce((acc, w) => acc + w, 0);
    expect(sum).toBe(target);
    flat.push(...group);
  }
  expect([...flat].sort((a, b) => b - a)).toEqual([...inputDesc]);
}

describe('2015 Day 24 partitionEqualGroups', () => {
  it('handles m = 1 by returning a frozen singleton group', () => {
    const groups = partitionEqualGroups([11, 5, 2], 1, 18);
    expect(groups).toEqual([[11, 5, 2]]);
    expect(Object.isFrozen(groups)).toBe(true);
    expect(Object.isFrozen(groups![0])).toBe(true);
  });

  it('handles m = 2 including need = 0 single-item group, skipping large weights, and infeasible cases', () => {
    const singleton = partitionEqualGroups([5, 3, 2], 2, 5);
    verifyGroups([5, 3, 2], singleton, 2, 5);
    expect(singleton![0]).toEqual([5]);

    const skippedLarge = partitionEqualGroups([8, 7, 3, 2], 2, 10);
    verifyGroups([8, 7, 3, 2], skippedLarge, 2, 10);

    const multi = partitionEqualGroups([6, 5, 4, 2, 1], 2, 9);
    verifyGroups([6, 5, 4, 2, 1], multi, 2, 9);

    expect(partitionEqualGroups([7, 4, 4, 3], 2, 9)).toBeNull();
  });

  it('handles m = 3 with backtracking across candidate G2 splits, duplicates, and infeasible cases', () => {
    // [10, 8, 2] fails 2-way partition of [9, 9, 7, 6, 6, 3], backtracking to [10, 7, 3]
    const backtracked = partitionEqualGroups([10, 9, 9, 8, 7, 6, 6, 3, 2], 3, 20);
    verifyGroups([10, 9, 9, 8, 7, 6, 6, 3, 2], backtracked, 3, 20);

    // Hits duplicate skip & suffix sum pruning in m = 3 search before returning null
    expect(partitionEqualGroups([9, 9, 6, 6, 6, 6, 6, 3], 3, 17)).toBeNull();
  });
});
