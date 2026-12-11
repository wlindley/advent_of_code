import { describe, expect, it } from 'vitest';
import { executeProgram, parseWarehouseProgram } from '../../shared';
import { computePreimage, countIntervalSet, singletonIntervalSet, type IntervalSet } from './preimage';

const EXAMPLE_PROGRAM = [
  'acc = acc + 48 if acc < 460',
  'acc = 1538 - acc',
  'acc = 2109 - acc if acc > 1055',
  'acc = acc + 513',
  'acc = acc + -8 if acc > 1554',
  'acc = 3937 - acc',
  'acc = 4773 - acc if acc > 2385',
  'acc = acc + 1 if acc > 2380',
  'acc = 4765 - acc if acc < 2382',
  'acc = acc + -1 if acc < 2384',
  'acc = 4769 - acc if acc < 2385',
  'acc = acc + -359',
].join('\n');

const EXPECTED_IDS = [
  412n, 415n, 416n, 421n, 422n, 423n, 424n, 429n, 430n, 433n,
  438n, 441n, 442n, 447n, 448n, 449n, 450n, 455n, 456n, 459n,
  460n, 463n, 464n, 469n, 470n, 471n, 472n, 477n, 478n, 481n,
  486n, 489n, 490n, 495n, 496n, 497n, 498n, 503n, 504n, 507n,
];

function expandIntervals(set: IntervalSet): bigint[] {
  const out: bigint[] = [];
  for (let i = 0; i < set.lo.length; i += 1) {
    for (let x = set.lo[i]!; x <= set.hi[i]!; x += 1n) out.push(x);
  }
  return out;
}

function assertIntervalInvariant(set: IntervalSet): void {
  expect(set.lo.length).toBe(set.hi.length);
  for (let i = 0; i < set.lo.length; i += 1) {
    expect(set.lo[i]! <= set.hi[i]!).toBe(true);
    if (i > 0) expect(set.hi[i - 1]! + 1n < set.lo[i]!).toBe(true);
  }
}

function nextRand(rng: { s: number }): number {
  rng.s = (Math.imul(rng.s, 1664525) + 1013904223) >>> 0;
  return rng.s;
}

function generateBoundedProgram(seed: number): string {
  const rng = { s: seed >>> 0 };
  const lines: string[] = [];
  for (let i = 0; i < 6; i += 1) {
    const isAdd = nextRand(rng) % 2 === 0;
    const op = isAdd ? (nextRand(rng) % 51) - 25 : (nextRand(rng) % 81) - 40;
    const body = isAdd ? `acc = acc + ${op}` : `acc = ${op} - acc`;
    const mode = nextRand(rng) % 3;
    if (mode === 0) lines.push(body);
    else lines.push(`${body} if acc ${mode === 1 ? '<' : '>'} ${(nextRand(rng) % 61) - 30}`);
  }
  return lines.join('\n');
}

describe('2026 day11 part2 backward interval preimage', () => {
  it('reconstructs the exact 40 preimage IDs for the official 12-line example', () => {
    const prog = parseWarehouseProgram(EXAMPLE_PROGRAM);
    const result = computePreimage(prog, 2026n);
    assertIntervalInvariant(result.intervals);
    expect(result.totalCount).toBe(40n);
    expect(expandIntervals(result.intervals)).toEqual(EXPECTED_IDS);

    const brute: bigint[] = [];
    for (let x = -100n; x <= 1000n; x += 1n) {
      if (executeProgram(prog, x).finalValue === 2026n) brute.push(x);
    }
    expect(brute).toEqual(EXPECTED_IDS);
  });

  it('handles empty, seam-merging, non-merging, and clipped preimages cleanly', () => {
    const singleton = singletonIntervalSet(5n);
    expect(countIntervalSet(singleton)).toBe(1n);

    // Both branches empty -> 0
    const emptyRes = computePreimage(parseWarehouseProgram('acc = acc + 10 if acc > 100'), 105n);
    expect(emptyRes.totalCount).toBe(0n);

    // Right empty, left non-empty
    const leftOnly = computePreimage(parseWarehouseProgram('acc = acc + 2 if acc < 10'), 8n);
    expect(expandIntervals(leftOnly.intervals)).toEqual([6n]);

    // Seam merge ([9,9] + [10,10] -> [9,10])
    const merged = computePreimage(parseWarehouseProgram('acc = acc + 1 if acc < 10'), 10n);
    assertIntervalInvariant(merged.intervals);
    expect(merged.intervals.lo).toEqual([9n]);
    expect(merged.intervals.hi).toEqual([10n]);

    // Same-count interval split (count stays 2, intervalCount rises from 1 to 2)
    const splitSameCount = computePreimage(
      parseWarehouseProgram('acc = acc + 2 if acc < 10\nacc = acc + 0 if acc > 9'),
      10n,
    );
    expect(splitSameCount.totalCount).toBe(2n);
    expect(splitSameCount.intervals.lo).toEqual([8n, 10n]);
  });

  it('matches brute-force enumeration over [-300, 300] across 25 seeded random programs', () => {
    for (let seed = 1; seed <= 25; seed += 1) {
      const prog = parseWarehouseProgram(generateBoundedProgram(seed));
      const res = computePreimage(prog, 10n);
      assertIntervalInvariant(res.intervals);
      const brute: bigint[] = [];
      for (let x = -300n; x <= 300n; x += 1n) {
        if (executeProgram(prog, x).finalValue === 10n) brute.push(x);
      }
      expect(expandIntervals(res.intervals)).toEqual(brute);
      expect(res.totalCount).toBe(BigInt(brute.length));
    }
  });
});
