import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE =
  '57\n57\n55\n57\n76\n78\n57\n45\n43\n78\n43\n76\n43\n78\n57\n45\n57\n76\n43\n43\n76';

function oracleLeastThreeProduct(ids: readonly bigint[]): bigint {
  const counts = new Map<bigint, number>();
  for (const id of ids) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  const sorted = [...counts.entries()].sort((a, b) =>
    a[1] !== b[1] ? a[1] - b[1] : a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0,
  );
  return sorted[0]![0] * sorted[1]![0] * sorted[2]![0];
}

function makeSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state;
  };
}

describe('2026 Day 1 Part 2 solver', () => {
  it('solves the official Dusty Shed Part 2 example (45 * 78 * 55 = 193050)', () => {
    expect(executeSolver(solver, EXAMPLE).answer).toBe(193050n);
  });

  it('handles tie-breaks ascending, zero IDs, and > 2^63 BigInts', () => {
    const tied = solver.parse('40\n30\n20\n10\n99\n99\n99');
    expect(solver.solve(tied)).toBe(10n * 20n * 30n);

    const withZero = solver.parse('0\n5\n6\n7\n7');
    expect(solver.solve(withZero)).toBe(0n);

    const huge = solver.parse(
      '10000000000000000001\n10000000000000000003\n10000000000000000007\n9\n9\n9',
    );
    expect(solver.solve(huge)).toBe(
      10000000000000000001n * 10000000000000000003n * 10000000000000000007n,
    );
  });

  it('matches an independent full-sort oracle across 40 seeded PRNG inventories', () => {
    const next = makeSeededRandom(20260102);
    for (let trial = 0; trial < 40; trial += 1) {
      const cardinality = 3 + (next() % 25);
      const length = cardinality + (next() % 80);
      const base = trial % 5 === 0 ? 10000000000000000000n : 1n;
      const lines: string[] = [];
      for (let i = 0; i < cardinality; i += 1) {
        lines.push((base + BigInt(i)).toString());
      }
      for (let i = cardinality; i < length; i += 1) {
        lines.push((base + BigInt(next() % cardinality)).toString());
      }
      const inv = solver.parse(lines.join('\n'));
      const expected = oracleLeastThreeProduct(inv.ids);
      expect(solver.solve(inv)).toBe(expected);
      const frames = solver.trace!(inv, { maxSteps: 10 });
      expect(frames[frames.length - 1]!.topProduct).toBe(expected);
    }
  });

  it('rejects fewer than 3 distinct IDs and invalid trace maxSteps', () => {
    expect(() => solver.solve(solver.parse('5\n5\n6'))).toThrow(RangeError);
    expect(() => solver.trace!(solver.parse(EXAMPLE), { maxSteps: 0 })).toThrow(RangeError);
  });
});
