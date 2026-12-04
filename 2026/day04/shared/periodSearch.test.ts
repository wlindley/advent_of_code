import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { DamagedBarcode } from './barcode';
import {
  extractKnownPositions,
  findMinimumPeriod,
  findPeriodConflict,
  GiantBarcodeSolver,
  parseConcatenatedBarcode,
} from './periodSearch';
import { PATTERN_PREVIEW_LIMIT } from './types';

const PART2_EXAMPLE = [
  'rro??',
  '?g',
  '?g???',
  '??r?????',
  '??g?',
  '??',
  'yy?v?o',
  '???v',
  'b?g??',
  '?y??v?or',
  '????r?o',
  '??',
  '?????',
  '?r??v?r',
].join('\n');

const SYMBOLS = ['r', 'o', 'y', 'g', 'b', 'v', '?', '?'] as const;

function referenceMinPeriod(raw: string): number {
  const barcode = DamagedBarcode.parse(raw);
  for (let p = 1; p < raw.length; p += 1) {
    if (barcode.isValidPeriod(p)) return p;
  }
  return raw.length;
}

describe('periodSearch', () => {
  it('solves the official 14-line Part 2 example to 16 and reproduces all known colors', () => {
    const solver = new GiantBarcodeSolver();
    expect(solver.parse(PART2_EXAMPLE)).toBe(PART2_EXAMPLE);
    expect(solver.solve(PART2_EXAMPLE)).toBe('16');
    expect(executeSolver(solver, PART2_EXAMPLE).answer).toBe('16');

    const joined = parseConcatenatedBarcode(PART2_EXAMPLE);
    expect(joined.length).toBe(70);
    const pattern = joined.buildPattern(16);
    const repaired = joined.reconstruct(pattern);
    for (let i = 0; i < joined.raw.length; i += 1) {
      if (joined.raw[i] !== '?') {
        expect(repaired[i]).toBe(joined.raw[i]);
      }
    }
  });

  it('handles all-wildcard, all-same, and full-length period cases', () => {
    const solver = new GiantBarcodeSolver();
    expect(solver.solve('???\n???')).toBe('1');
    expect(solver.solve('bb\n?b')).toBe('1');
    expect(solver.solve('roygbv')).toBe('6');
  });

  it('produces bounded trace steps and truncates long pattern previews', () => {
    const solver = new GiantBarcodeSolver();
    const steps = solver.trace(PART2_EXAMPLE, { maxSteps: 5 });
    expect(steps).toHaveLength(5);
    expect(steps[0]?.period).toBe(1);
    expect(steps[0]?.valid).toBe(false);
    expect(steps[0]?.conflict).not.toBeNull();
    expect(steps[0]?.patternPreview).toBeNull();

    const last = steps[steps.length - 1]!;
    expect(last.period).toBe(16);
    expect(last.valid).toBe(true);
    expect(last.conflict).toBeNull();
    expect(last.patternPreview).toHaveLength(16);

    const longInput = `o${'r'.repeat(49)}`;
    const longSteps = solver.trace(longInput, { maxSteps: 3 });
    const winStep = longSteps[longSteps.length - 1]!;
    expect(winStep.period).toBe(50);
    expect(winStep.patternPreview).toBe(`${'o'}${'r'.repeat(PATTERN_PREVIEW_LIMIT - 1)}…`);

    const singleSteps = solver.trace('???\n???');
    expect(singleSteps).toHaveLength(1);
    expect(singleSteps[0]?.period).toBe(1);
    expect(singleSteps[0]?.valid).toBe(true);
  });

  it('matches DamagedBarcode.isValidPeriod across 30 seeded random barcodes', () => {
    let seed = 0x13579bdf;
    const nextInt = (mod: number): number => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed % mod;
    };

    for (let t = 0; t < 30; t += 1) {
      const len = 5 + nextInt(36);
      let raw = '';
      for (let i = 0; i < len; i += 1) {
        raw += SYMBOLS[nextInt(SYMBOLS.length)];
      }
      expect(findMinimumPeriod(raw)).toBe(referenceMinPeriod(raw));
    }
  });

  it('reports exact conflict details and validates error inputs', () => {
    const known = extractKnownPositions('r?b');
    const stamp = new Int32Array(3);
    const seenColor = new Uint8Array(3);
    const seenIndex = new Int32Array(3);
    expect(findPeriodConflict(known, 1, stamp, seenColor, seenIndex)).toEqual({
      residue: 0,
      firstIndex: 0,
      secondIndex: 2,
      firstColor: 'r',
      secondColor: 'b',
    });
    expect(findPeriodConflict(known, 3, stamp, seenColor, seenIndex)).toBeNull();
    expect(() => findPeriodConflict(known, 0, stamp, seenColor, seenIndex)).toThrow(RangeError);
    expect(() => findPeriodConflict(known, 4, stamp, seenColor, seenIndex)).toThrow(RangeError);
    expect(() => findMinimumPeriod('')).toThrow(RangeError);

    expect(() => parseConcatenatedBarcode(' \n\t ')).toThrow(SyntaxError);
    expect(() => parseConcatenatedBarcode('r x g')).toThrow(SyntaxError);
    const solver = new GiantBarcodeSolver();
    expect(() => solver.trace(PART2_EXAMPLE, { maxSteps: 0 })).toThrow(RangeError);
  });
});
