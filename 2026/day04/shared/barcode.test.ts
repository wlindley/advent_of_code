import { describe, expect, it } from 'vitest';
import { DamagedBarcode, parseBarcodes } from './barcode';
import { DEFAULT_FILL_COLOR } from './types';

function assertConsistentRepair(raw: string, minPeriod: number, pattern: string, repaired: string): void {
  expect(pattern).toHaveLength(minPeriod);
  expect(pattern).toMatch(/^[roygbv]+$/);
  expect(repaired).toHaveLength(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    expect(repaired[i]).toBe(pattern[i % minPeriod]);
    if (raw[i] !== '?') {
      expect(repaired[i]).toBe(raw[i]);
    }
  }
}

describe('DamagedBarcode', () => {
  it.each([
    { raw: 'rgbrgbrgbr', expectedPeriod: 3, expectedPattern: 'rgb', expectedRepaired: 'rgbrgbrgbr' },
    { raw: '?rv', expectedPeriod: 2, expectedPattern: 'vr', expectedRepaired: 'vrv' },
    { raw: 'o??v???y', expectedPeriod: 5, expectedPattern: 'oryvr', expectedRepaired: 'oryvrory' },
    { raw: '??bg?v??', expectedPeriod: 4, expectedPattern: 'rvbg', expectedRepaired: 'rvbgrvbg' },
    { raw: '??b?????', expectedPeriod: 1, expectedPattern: 'b', expectedRepaired: 'bbbbbbbb' },
    { raw: '???', expectedPeriod: 1, expectedPattern: DEFAULT_FILL_COLOR, expectedRepaired: 'rrr' },
  ])('solves AoC example $raw with minPeriod $expectedPeriod', ({ raw, expectedPeriod, expectedPattern, expectedRepaired }) => {
    const barcode = DamagedBarcode.parse(raw);
    const result = barcode.shortestProgram();

    expect(result.raw).toBe(raw);
    expect(result.minPeriod).toBe(expectedPeriod);
    expect(result.pattern).toBe(expectedPattern);
    expect(result.repaired).toBe(expectedRepaired);
    assertConsistentRepair(raw, result.minPeriod, result.pattern, result.repaired);
  });

  it('handles single-symbol and all-distinct barcodes', () => {
    const single = DamagedBarcode.parse('g');
    expect(single.shortestProgram().minPeriod).toBe(1);

    const distinct = DamagedBarcode.parse('roygbv');
    const result = distinct.shortestProgram();
    expect(result.minPeriod).toBe(6);
    expect(result.pattern).toBe('roygbv');
    expect(result.knownCount).toBe(6);
    expect(result.wildcardCount).toBe(0);
  });

  it('computes derived counts and freezes parsed instances', () => {
    const barcode = DamagedBarcode.parse('  ?r?b  ');
    expect(barcode.raw).toBe('?r?b');
    expect(barcode.length).toBe(4);
    expect(barcode.wildcardCount).toBe(2);
    expect(barcode.knownCount).toBe(2);
    expect(Object.isFrozen(barcode)).toBe(true);
  });

  it('rejects empty or invalid barcode lines', () => {
    expect(() => DamagedBarcode.parse('')).toThrow();
    expect(() => DamagedBarcode.parse('   ')).toThrow();
    expect(() => DamagedBarcode.parse('rgbx')).toThrow();
    expect(() => DamagedBarcode.parse('RGB')).toThrow();
  });

  it('validates period bounds and detects residue conflicts', () => {
    const barcode = DamagedBarcode.parse('r?b?');
    expect(barcode.isValidPeriod(1)).toBe(false);
    expect(barcode.isValidPeriod(2)).toBe(false);
    expect(barcode.isValidPeriod(3)).toBe(true);
    expect(barcode.isValidPeriod(4)).toBe(true);

    expect(() => barcode.isValidPeriod(0)).toThrow(RangeError);
    expect(() => barcode.isValidPeriod(-1)).toThrow(RangeError);
    expect(() => barcode.isValidPeriod(5)).toThrow(RangeError);
    expect(() => barcode.isValidPeriod(1.5)).toThrow(RangeError);
  });

  it('rejects building a pattern for a conflicting period or reconstructing empty pattern', () => {
    const barcode = DamagedBarcode.parse('rb');
    expect(() => barcode.buildPattern(1)).toThrow();
    expect(() => barcode.reconstruct('')).toThrow(RangeError);
  });
});

describe('parseBarcodes', () => {
  it('trims lines, ignores blank lines, and freezes the returned array', () => {
    const barcodes = parseBarcodes('\n  rgbrgbrgbr \n\n  ?rv\n  ');
    expect(barcodes).toHaveLength(2);
    expect(barcodes[0]?.raw).toBe('rgbrgbrgbr');
    expect(barcodes[1]?.raw).toBe('?rv');
    expect(Object.isFrozen(barcodes)).toBe(true);
  });

  it('throws on empty input', () => {
    expect(() => parseBarcodes('')).toThrow();
    expect(() => parseBarcodes(' \n \t\n ')).toThrow();
  });
});
