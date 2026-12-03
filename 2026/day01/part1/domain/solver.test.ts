import { describe, expect, it } from 'vitest';
import { compareMostCommon, multiplyIds, tallyIdFrequencies } from '../../shared';
import { DEFAULT_MAX_TRACE_STEPS, LEADERBOARD_LIMIT, solver, TOP_COMMON_COUNT } from './index';

const EXAMPLE_INPUT = [
  57, 57, 55, 57, 76, 78, 57, 45, 43, 78, 43, 76, 43, 78, 57, 45, 57, 76, 43, 43, 76,
].join('\n');

function nextSeeded(state: number): number {
  return (Math.imul(state, 1664525) + 1013904223) >>> 0;
}

describe('2026 day01 part1 solver', () => {
  it('solves the official 21-line example to 186276n', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    expect(solver.solve(parsed)).toBe(186276n);
  });

  it('handles 0n, >2^63 BigInts, and tie-breaking by smaller ID', () => {
    const bigA = (1n << 70n) + 11n;
    const bigB = (1n << 70n) + 3n;
    const zeroInv = solver.parse(`0\n0\n${bigA}\n${bigB}`);
    expect(solver.solve(zeroInv)).toBe(0n);

    const tieInv = solver.parse(`${bigA}\n${bigA}\n${bigB}\n${bigB}\n9\n9\n5\n5`);
    expect(solver.solve(tieInv)).toBe(5n * 9n * bigB);
  });

  it('throws RangeError when fewer than 3 distinct IDs exist', () => {
    expect(() => solver.solve(solver.parse('7\n7\n8'))).toThrow(RangeError);
  });

  it('matches a full-sort oracle across 50 seeded random trials', () => {
    let seed = 0x20260101;
    for (let trial = 0; trial < 50; trial += 1) {
      const ids: bigint[] = [];
      for (let i = 0; i < 40; i += 1) {
        seed = nextSeeded(seed);
        ids.push(BigInt(seed % 9));
      }
      const raw = ids.join('\n');
      const sortedTop = [...tallyIdFrequencies(ids)].sort(compareMostCommon).slice(0, TOP_COMMON_COUNT);
      expect(solver.solve(solver.parse(raw))).toBe(multiplyIds(sortedTop));
    }
  });

  it('traces scan progress with step sampling, leaderboard cap, and validation', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const fullFrames = solver.trace!(parsed);
    expect(fullFrames).toHaveLength(parsed.count + 1);
    expect(DEFAULT_MAX_TRACE_STEPS).toBe(120);
    expect(fullFrames[0]).toEqual({
      step: 0,
      totalCrates: 21,
      currentId: null,
      currentIdCount: 0,
      distinctCount: 0,
      leaderboard: [],
      topProduct: null,
    });
    expect(fullFrames[2]?.topProduct).toBeNull();
    expect(fullFrames[parsed.count]?.topProduct).toBe(186276n);

    const single = solver.trace!(parsed, { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]?.step).toBe(21);

    const sampled = solver.trace!(parsed, { maxSteps: 5 });
    expect(sampled.map((frame) => frame.step)).toEqual([0, 5, 11, 16, 21]);

    const manyIds = solver.parse(Array.from({ length: 15 }, (_, i) => String(i + 1)).join('\n'));
    const capped = solver.trace!(manyIds);
    expect(capped[manyIds.count]?.leaderboard).toHaveLength(LEADERBOARD_LIMIT);

    expect(() => solver.trace!(parsed, { maxSteps: 0 })).toThrow(RangeError);
  });
});
