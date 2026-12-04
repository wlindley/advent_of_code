import type { DeliveryPolicy, HouseRecordStep, HouseSearchResult } from './types';

const INITIAL_SIEVE_CAP = 16_384;
const MAX_TARGET_PRESENTS = 1_000_000_000;

export const UNLIMITED_DELIVERY_POLICY: DeliveryPolicy = Object.freeze({
  mode: 'part1',
  label: '10× Presents, Unlimited Houses',
  presentsPerElf: 10,
  maxHousesPerElf: null,
});

export const LIMITED_50_DELIVERY_POLICY: DeliveryPolicy = Object.freeze({
  mode: 'part2',
  label: '11× Presents, Max 50 Houses/Elf',
  presentsPerElf: 11,
  maxHousesPerElf: 50,
});

/** Validates and parses a strictly positive integer target presents threshold. */
export function parseTargetPresents(input: string): number {
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    throw new Error('Target presents input cannot be empty.');
  }
  if (!/^[1-9]\d*$/.test(trimmed)) {
    throw new Error(`Target presents must be a positive integer, got "${trimmed}".`);
  }
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value) || value > MAX_TARGET_PRESENTS) {
    throw new Error(`Target presents must be at most 1,000,000,000, got ${trimmed}.`);
  }
  return value;
}

function summarizeEligibleDivisors(
  house: number,
  maxHousesPerElf: number | null,
): { readonly count: number; readonly sum: number } {
  let count = 0;
  let sum = 0;
  const root = Math.floor(Math.sqrt(house));
  for (let d = 1; d <= root; d += 1) {
    if (house % d !== 0) continue;
    if (maxHousesPerElf === null || house <= d * maxHousesPerElf) {
      count += 1;
      sum += d;
    }
    const other = house / d;
    if (other !== d && (maxHousesPerElf === null || house <= other * maxHousesPerElf)) {
      count += 1;
      sum += other;
    }
  }
  return { count, sum };
}

/** Counts divisors `d | house` whose elf still visits `house` under `maxHousesPerElf`. */
export function countEligibleDivisors(house: number, maxHousesPerElf: number | null): number {
  return summarizeEligibleDivisors(house, maxHousesPerElf).count;
}

/** Computes exact presents delivered to `house` under `policy` in O(sqrt(house)) time. */
export function presentsAtHouse(house: number, policy: DeliveryPolicy): number {
  return policy.presentsPerElf * summarizeEligibleDivisors(house, policy.maxHousesPerElf).sum;
}

function fillDivisorSieve(cap: number, maxHousesPerElf: number | null): Uint32Array {
  // Store divisor sum sigma(h) in Uint32Array (never Object.freeze a TypedArray).
  const totals = new Uint32Array(cap + 1);
  for (let elf = 1; elf <= cap; elf += 1) {
    const limit = maxHousesPerElf === null ? cap : Math.min(cap, elf * maxHousesPerElf);
    for (let house = elf; house <= limit; house += elf) {
      totals[house] = totals[house]! + elf;
    }
  }
  return totals;
}

function findFirstMeetingTarget(totals: Uint32Array, requiredSum: number): number {
  for (let h = 1; h < totals.length; h += 1) {
    if (totals[h]! >= requiredSum) return h;
  }
  return -1;
}

function collectRecordHouses(
  totals: Uint32Array,
  winningHouse: number,
  targetPresents: number,
  policy: DeliveryPolicy,
): readonly HouseRecordStep[] {
  const hits: Array<{ readonly house: number; readonly sum: number }> = [];
  let bestSum = 0;
  for (let h = 1; h <= winningHouse; h += 1) {
    const sum = totals[h]!;
    if (sum > bestSum) {
      bestSum = sum;
      hits.push({ house: h, sum });
    }
  }
  const totalRecords = hits.length;
  return Object.freeze(
    hits.map((hit, idx) =>
      Object.freeze({
        stepIndex: idx,
        recordIndex: idx,
        totalRecords,
        houseNumber: hit.house,
        presents: hit.sum * policy.presentsPerElf,
        targetPresents,
        activeDivisorCount: countEligibleDivisors(hit.house, policy.maxHousesPerElf),
        reachedTarget: hit.house === winningHouse,
      }),
    ),
  );
}

/** Finds the lowest house reaching `targetPresents` via progressive-doubling harmonic sieve. */
export function findLowestHouse(
  targetPresents: number,
  policy: DeliveryPolicy,
  collectRecords: boolean,
): HouseSearchResult {
  const requiredSum = Math.ceil(targetPresents / policy.presentsPerElf);
  let cap = Math.min(requiredSum, INITIAL_SIEVE_CAP);

  while (true) {
    const totals = fillDivisorSieve(cap, policy.maxHousesPerElf);
    const winningHouse = findFirstMeetingTarget(totals, requiredSum);
    if (winningHouse !== -1) {
      const records = collectRecords
        ? collectRecordHouses(totals, winningHouse, targetPresents, policy)
        : Object.freeze([]);
      return Object.freeze({
        winningHouse,
        winningPresents: totals[winningHouse]! * policy.presentsPerElf,
        sieveLimit: cap,
        records,
      });
    }
    cap = Math.min(requiredSum, cap * 2);
  }
}
