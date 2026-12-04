import { describe, expect, it } from 'vitest';
import { solveHeldKarpTour } from './tsp';

const EXAMPLE_DISTANCES = [
  [0, 2, 8, 10, 2],
  [2, 0, 6, 8, 4],
  [8, 6, 0, 2, 10],
  [10, 8, 2, 0, 8],
  [2, 4, 10, 8, 0],
];

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function buildRandomMetricMatrix(k: number, rng: () => number): number[][] {
  const mat = Array.from({ length: k }, () => Array<number>(k).fill(0));
  for (let i = 0; i < k; i += 1) {
    for (let j = i + 1; j < k; j += 1) {
      const w = 1 + Math.floor(rng() * 25);
      mat[i]![j] = w;
      mat[j]![i] = w;
    }
  }
  for (let m = 0; m < k; m += 1) {
    for (let i = 0; i < k; i += 1) {
      for (let j = 0; j < k; j += 1) {
        const via = mat[i]![m]! + mat[m]![j]!;
        if (via < mat[i]![j]!) mat[i]![j] = via;
      }
    }
  }
  return mat;
}

function bruteForceOptimalCost(distances: readonly (readonly number[])[], returnToOrigin: boolean): number {
  const k = distances.length;
  if (k === 1) return 0;
  const rest = Array.from({ length: k - 1 }, (_, idx) => idx + 1);
  let best = Infinity;

  function permute(start: number): void {
    if (start === rest.length) {
      let cost = distances[0]![rest[0]!]!;
      for (let i = 1; i < rest.length; i += 1) {
        cost += distances[rest[i - 1]!]![rest[i]!]!;
      }
      if (returnToOrigin) cost += distances[rest[rest.length - 1]!]![0]!;
      if (cost < best) best = cost;
      return;
    }
    for (let i = start; i < rest.length; i += 1) {
      [rest[start], rest[i]] = [rest[i]!, rest[start]!];
      permute(start + 1);
      [rest[start], rest[i]] = [rest[i]!, rest[start]!];
    }
  }

  permute(0);
  return best;
}

function tourCost(distances: readonly (readonly number[])[], order: readonly number[]): number {
  let total = 0;
  for (let i = 1; i < order.length; i += 1) {
    total += distances[order[i - 1]!]![order[i]!]!;
  }
  return total;
}

describe('solveHeldKarpTour', () => {
  it('solves the official example for open tour and return-to-origin', () => {
    const open = solveHeldKarpTour(EXAMPLE_DISTANCES, false);
    expect(open.totalSteps).toBe(14);
    expect(open.order[0]).toBe(0);
    expect(new Set(open.order).size).toBe(5);
    expect(tourCost(EXAMPLE_DISTANCES, open.order)).toBe(14);
    expect(Object.isFrozen(open)).toBe(true);
    expect(Object.isFrozen(open.order)).toBe(true);

    const closed = solveHeldKarpTour(EXAMPLE_DISTANCES, true);
    expect(closed.totalSteps).toBe(20);
    expect(closed.order[0]).toBe(0);
    expect(closed.order[closed.order.length - 1]).toBe(0);
    expect(new Set(closed.order).size).toBe(5);
    expect(tourCost(EXAMPLE_DISTANCES, closed.order)).toBe(20);
  });

  it('handles trivial single-node and empty matrices', () => {
    expect(solveHeldKarpTour([[0]], false)).toEqual({ totalSteps: 0, order: [0] });
    expect(solveHeldKarpTour([[0]], true)).toEqual({ totalSteps: 0, order: [0] });
    expect(() => solveHeldKarpTour([], false)).toThrow(/empty/i);
  });

  it('matches brute-force permutation search across 10 seeded random symmetric metric matrices (K=1..7)', () => {
    const rng = createSeededRng(201624);
    for (let trial = 0; trial < 10; trial += 1) {
      const k = 1 + (trial % 7);
      const matrix = buildRandomMetricMatrix(k, rng);
      for (const returnToOrigin of [false, true]) {
        const expected = bruteForceOptimalCost(matrix, returnToOrigin);
        const actual = solveHeldKarpTour(matrix, returnToOrigin);
        expect(actual.totalSteps).toBe(expected);
        expect(tourCost(matrix, actual.order)).toBe(expected);
        expect(actual.order[0]).toBe(0);
        if (k > 1 && returnToOrigin) {
          expect(actual.order[actual.order.length - 1]).toBe(0);
        }
      }
    }
  });
});
