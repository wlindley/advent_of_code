import { describe, expect, it } from 'vitest';
import { parseSeed } from './parser';

describe('parseSeed', () => {
  it('trims whitespace and returns valid binary seeds', () => {
    expect(parseSeed('10000')).toBe('10000');
    expect(parseSeed('  10010000000110000 \n')).toBe('10010000000110000');
  });

  it('rejects empty or whitespace-only inputs', () => {
    expect(() => parseSeed('')).toThrow('non-empty binary seed');
    expect(() => parseSeed('   \n\t  ')).toThrow('non-empty binary seed');
  });

  it('rejects inputs containing non-binary characters or multiple lines', () => {
    expect(() => parseSeed('10201')).toThrow("only '0' and '1'");
    expect(() => parseSeed('abc')).toThrow("only '0' and '1'");
    expect(() => parseSeed('101\n010')).toThrow("only '0' and '1'");
  });
});
