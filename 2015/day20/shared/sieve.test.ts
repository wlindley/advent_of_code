import { describe, expect, it } from 'vitest';
import {
  countEligibleDivisors,
  findLowestHouse,
  LIMITED_50_DELIVERY_POLICY,
  parseTargetPresents,
  presentsAtHouse,
  UNLIMITED_DELIVERY_POLICY,
} from './sieve';

describe('parseTargetPresents', () => {
  it('parses trimmed positive integer strings up to 1_000_000_000', () => {
    expect(parseTargetPresents('150')).toBe(150);
    expect(parseTargetPresents('  1000000000\n')).toBe(1_000_000_000);
  });

  it('rejects empty, non-integer, non-positive, and out-of-range inputs', () => {
    expect(() => parseTargetPresents('')).toThrow(/target presents/i);
    expect(() => parseTargetPresents('   ')).toThrow(/target presents/i);
    expect(() => parseTargetPresents('0')).toThrow(/positive integer/i);
    expect(() => parseTargetPresents('-5')).toThrow(/positive integer/i);
    expect(() => parseTargetPresents('12.5')).toThrow(/positive integer/i);
    expect(() => parseTargetPresents('abc')).toThrow(/positive integer/i);
    expect(() => parseTargetPresents('1000000001')).toThrow(/1,000,000,000/);
  });
});

describe('countEligibleDivisors and presentsAtHouse', () => {
  it('matches the AoC example table for houses 1 through 9 under unlimited policy', () => {
    const expected = [10, 30, 40, 70, 60, 120, 80, 150, 130];
    const actual = expected.map((_, idx) => presentsAtHouse(idx + 1, UNLIMITED_DELIVERY_POLICY));
    expect(actual).toEqual(expected);
  });

  it('handles perfect square houses and excludes divisors exceeding maxHousesPerElf', () => {
    expect(countEligibleDivisors(36, null)).toBe(9);
    expect(presentsAtHouse(36, UNLIMITED_DELIVERY_POLICY)).toBe(910);

    // House 2652 = 51 * 52: d=51 fails 2652 <= 51*50, and d=1..50 fail 2652 <= d*50
    expect(countEligibleDivisors(2652, 50)).toBe(11);
    expect(countEligibleDivisors(6, 1)).toBe(1);
    expect(presentsAtHouse(6, { ...LIMITED_50_DELIVERY_POLICY, maxHousesPerElf: 1 })).toBe(66);
  });
});

describe('findLowestHouse', () => {
  it('finds the lowest house for AoC sample targets under Part 1 policy', () => {
    expect(findLowestHouse(10, UNLIMITED_DELIVERY_POLICY, false).winningHouse).toBe(1);
    expect(findLowestHouse(70, UNLIMITED_DELIVERY_POLICY, false).winningHouse).toBe(4);
    expect(findLowestHouse(120, UNLIMITED_DELIVERY_POLICY, false).winningHouse).toBe(6);

    const res = findLowestHouse(150, UNLIMITED_DELIVERY_POLICY, true);
    expect(res.winningHouse).toBe(8);
    expect(res.winningPresents).toBe(150);
    expect(res.sieveLimit).toBe(15);
    expect(res.records.map((r) => [r.houseNumber, r.presents])).toEqual([
      [1, 10],
      [2, 30],
      [3, 40],
      [4, 70],
      [6, 120],
      [8, 150],
    ]);
    expect(res.records[0]!.reachedTarget).toBe(false);
    expect(res.records[res.records.length - 1]!.reachedTarget).toBe(true);
    expect(res.records[res.records.length - 1]!.activeDivisorCount).toBe(4);
    expect(res.records[res.records.length - 1]!.totalRecords).toBe(6);
  });

  it('differentially matches presentsAtHouse under Part 2 50-house limit past house 50', () => {
    const target = 2000;
    const res = findLowestHouse(target, LIMITED_50_DELIVERY_POLICY, true);
    expect(res.winningHouse).toBeGreaterThan(50);
    expect(res.winningPresents).toBeGreaterThanOrEqual(target);
    expect(res.winningPresents).toBe(presentsAtHouse(res.winningHouse, LIMITED_50_DELIVERY_POLICY));

    for (let h = 1; h < res.winningHouse; h += 1) {
      expect(presentsAtHouse(h, LIMITED_50_DELIVERY_POLICY)).toBeLessThan(target);
    }
    expect(res.records.every((r) => r.presents === presentsAtHouse(r.houseNumber, LIMITED_50_DELIVERY_POLICY))).toBe(true);
  });

  it('triggers progressive doubling when cap must grow past 16384', () => {
    const res = findLowestHouse(800_000, UNLIMITED_DELIVERY_POLICY, false);
    expect(res.sieveLimit).toBeGreaterThan(16384);
    expect(res.winningHouse).toBeLessThanOrEqual(res.sieveLimit);
    expect(res.winningPresents).toBe(presentsAtHouse(res.winningHouse, UNLIMITED_DELIVERY_POLICY));
    expect(presentsAtHouse(res.winningHouse - 1, UNLIMITED_DELIVERY_POLICY)).toBeLessThan(800_000);
    expect(res.records).toEqual([]);
  });
});
