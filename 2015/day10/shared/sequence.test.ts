import { describe, expect, it } from 'vitest';
import {
  countDigitBreakdown,
  formatDigitPrefix,
  lookAndSayStep,
  parseSeedDigits,
  runLookAndSay,
} from './sequence';
import { PREVIEW_LIMIT } from './types';

function decodeDigits(digits: Uint8Array): string {
  return Array.from(digits, (d) => String(d)).join('');
}

describe('parseSeedDigits', () => {
  it('trims whitespace and encodes ASCII digits into Uint8Array 0..9', () => {
    const parsed = parseSeedDigits('  0123456789\n ');
    expect(parsed).toBeInstanceOf(Uint8Array);
    expect(Array.from(parsed)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('rejects empty or non-digit inputs', () => {
    expect(() => parseSeedDigits('')).toThrow(/digit/i);
    expect(() => parseSeedDigits('   \n\t ')).toThrow(/digit/i);
    expect(() => parseSeedDigits('12a34')).toThrow(/digit/i);
    expect(() => parseSeedDigits('12 34')).toThrow(/digit/i);
  });
});

describe('lookAndSayStep', () => {
  it('produces all 5 canonical AoC 2015 Day 10 example steps starting from "1"', () => {
    const expected = ['1', '11', '21', '1211', '111221', '312211'];
    let current = parseSeedDigits(expected[0]!);
    for (let i = 1; i < expected.length; i += 1) {
      current = lookAndSayStep(current);
      expect(decodeDigits(current)).toBe(expected[i]);
    }
  });

  it('encodes multi-digit run lengths (>= 10) correctly', () => {
    const twelveOnes = parseSeedDigits('1'.repeat(12));
    expect(decodeDigits(lookAndSayStep(twelveOnes))).toBe('121');

    const hundredFives = parseSeedDigits('5'.repeat(100));
    expect(decodeDigits(lookAndSayStep(hundredFives))).toBe('1005');
  });

  it('throws on an empty Uint8Array', () => {
    expect(() => lookAndSayStep(new Uint8Array(0))).toThrow(/empty/i);
  });
});

describe('formatDigitPrefix and countDigitBreakdown', () => {
  it('formats prefixes up to limit and counts 1/2/3/other buckets', () => {
    const digits = parseSeedDigits('122333049');
    expect(formatDigitPrefix(digits, 5)).toBe('12233');
    expect(formatDigitPrefix(digits, PREVIEW_LIMIT)).toBe('122333049');
    expect(countDigitBreakdown(digits)).toEqual({
      ones: 1,
      twos: 2,
      threes: 3,
      others: 3,
    });
  });
});

describe('runLookAndSay', () => {
  it('handles rounds = 0 with null growthRatio and untruncated preview', () => {
    const result = runLookAndSay(parseSeedDigits('21'), 0);
    expect(result.rounds).toBe(0);
    expect(result.finalLength).toBe(2);
    expect(result.steps).toHaveLength(1);
    expect(result.steps[0]).toEqual({
      stepIndex: 0,
      round: 0,
      totalRounds: 0,
      length: 2,
      growthRatio: null,
      digits: { ones: 1, twos: 1, threes: 0, others: 0 },
      prefixPreview: '21',
      truncated: false,
    });
  });

  it('records growthRatio for rounds 1..N and marks truncated previews beyond PREVIEW_LIMIT', () => {
    const seed = parseSeedDigits('1'.repeat(PREVIEW_LIMIT + 2));
    const result = runLookAndSay(seed, 2);
    expect(result.rounds).toBe(2);
    expect(result.steps).toHaveLength(3);
    expect(result.steps[0]!.truncated).toBe(true);
    expect(result.steps[0]!.prefixPreview).toHaveLength(PREVIEW_LIMIT);
    expect(result.steps[1]!.round).toBe(1);
    expect(result.steps[1]!.length).toBe(3); // "501"
    expect(result.steps[1]!.growthRatio).toBeCloseTo(3 / (PREVIEW_LIMIT + 2));
    expect(result.steps[1]!.truncated).toBe(false);
    expect(result.steps[2]!.length).toBe(6); // "151011"
    expect(result.finalLength).toBe(6);
  });

  it('rejects negative or non-integer rounds and empty seeds', () => {
    const seed = parseSeedDigits('1');
    expect(() => runLookAndSay(seed, -1)).toThrow(/non-negative integer/i);
    expect(() => runLookAndSay(seed, 1.5)).toThrow(/non-negative integer/i);
    expect(() => runLookAndSay(seed, Number.NaN)).toThrow(/non-negative integer/i);
    expect(() => runLookAndSay(new Uint8Array(0), 0)).toThrow(/empty/i);
  });
});
