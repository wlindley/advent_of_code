import { describe, expect, it } from 'vitest';
import { md5Hex } from '../../../shared/core';
import { AdventCoinSolver, countLeadingZeroNibbles, ZERO_PREFIX_MASKS } from './miner';
import { DEFAULT_MAX_NONCE } from './types';

describe('countLeadingZeroNibbles', () => {
  it.each([
    [0x00000010, 0],
    [0x00000001, 1],
    [0x00001000, 2],
    [0x00000100, 3],
    [0x00100000, 4],
    [0x00010000, 5],
    [0x10000000, 6],
    [0x01000000, 7],
    [0x00000000, 8],
  ])('returns %i for little-endian word0=0x%s', (word0, expected) => {
    expect(countLeadingZeroNibbles(word0)).toBe(expected);
  });

  it('defines masks for 0..8 leading hex zeros', () => {
    expect(ZERO_PREFIX_MASKS).toHaveLength(9);
  });
});

describe('AdventCoinSolver', () => {
  it('validates targetZeros and maxNonce bounds', () => {
    expect(() => new AdventCoinSolver(0, 100)).toThrow(RangeError);
    expect(() => new AdventCoinSolver(9, 100)).toThrow(RangeError);
    expect(() => new AdventCoinSolver(1.5, 100)).toThrow(RangeError);
    expect(() => new AdventCoinSolver(5, 0)).toThrow(RangeError);
    expect(() => new AdventCoinSolver(5, -1)).toThrow(RangeError);
  });

  it.each([
    ['abcdef', '609043'],
    ['pqrstuv', '1048970'],
  ])('solves Part 1 example %s -> %s', (key, expected) => {
    const solver = new AdventCoinSolver(5, DEFAULT_MAX_NONCE);
    const ans = solver.solve(solver.parse(key));
    expect(ans).toBe(expected);
    expect(md5Hex(`${key}${ans}`).startsWith('00000')).toBe(true);
  });

  it.each([1, 2, 3, 4])('solves targetZeros=%i matching md5Hex', (zeros) => {
    const solver = new AdventCoinSolver(zeros, 200_000);
    const ans = solver.solve(solver.parse('advent'));
    const prefix = '0'.repeat(zeros);
    expect(md5Hex(`advent${ans}`).startsWith(prefix)).toBe(true);
    const n = Number(ans);
    for (let k = 1; k < n; k += 1) {
      expect(md5Hex(`advent${k}`).startsWith(prefix)).toBe(false);
    }
  });

  it('throws RangeError when maxNonce is exceeded in solve or trace', () => {
    const solver = new AdventCoinSolver(5, 10);
    const input = solver.parse('abcdef');
    expect(() => solver.solve(input)).toThrow(RangeError);
    expect(() => solver.trace(input)).toThrow(RangeError);
  });

  it('records bounded milestone frames ending at the winning nonce', () => {
    const solver5 = new AdventCoinSolver(5, DEFAULT_MAX_NONCE);
    const frames5 = solver5.trace(solver5.parse('abcdef'));
    expect(Object.isFrozen(frames5)).toBe(true);
    expect(Object.isFrozen(frames5[0])).toBe(true);
    expect(frames5[0]!.nonce).toBe(1);
    expect(frames5[0]!.stepIndex).toBe(0);
    const last5 = frames5[frames5.length - 1]!;
    expect(last5.found).toBe(true);
    expect(last5.nonce).toBe(609043);
    expect(last5.digest.startsWith('00000')).toBe(true);
    expect(last5.bestZerosSoFar).toBeGreaterThanOrEqual(5);

    const solver3 = new AdventCoinSolver(3, 50_000);
    const frames3 = solver3.trace(solver3.parse('advent'), {});
    expect(frames3.length).toBeGreaterThan(1);
    expect(frames3[frames3.length - 1]!.found).toBe(true);
  });

  it('caps trace frames cleanly via maxSteps while preserving endpoints', () => {
    const solver = new AdventCoinSolver(3, 50_000);
    const input = solver.parse('advent');
    const ans = Number(solver.solve(input));

    const capped = solver.trace(input, { maxSteps: 2 });
    expect(capped).toHaveLength(2);
    expect(capped[0]!.nonce).toBe(1);
    expect(capped[1]!.found).toBe(true);
    expect(capped[1]!.nonce).toBe(ans);
    expect(capped[1]!.stepIndex).toBe(1);

    const single = solver.trace(input, { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]!.found).toBe(true);
    expect(single[0]!.nonce).toBe(ans);
  });
});
