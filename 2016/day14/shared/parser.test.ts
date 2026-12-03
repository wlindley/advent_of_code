import { describe, expect, it } from 'vitest';
import { parseSalt } from './parser';

describe('parseSalt', () => {
  it('parses trimmed printable ASCII salt strings up to 40 characters', () => {
    expect(parseSalt('abc')).toBe('abc');
    expect(parseSalt('  ihaygndm\r\n')).toBe('ihaygndm');
    expect(parseSalt('!~09Az_-')).toBe('!~09Az_-');
    const maxLenSalt = 'a'.repeat(40);
    expect(parseSalt(maxLenSalt)).toBe(maxLenSalt);
  });

  it('rejects empty or whitespace-only inputs', () => {
    expect(() => parseSalt('')).toThrow(/empty/i);
    expect(() => parseSalt('   \t\r\n ')).toThrow(/empty/i);
  });

  it('rejects inputs containing internal whitespace', () => {
    expect(() => parseSalt('abc def')).toThrow(/whitespace/i);
    expect(() => parseSalt('abc\tdef')).toThrow(/whitespace/i);
    expect(() => parseSalt('abc\ndef')).toThrow(/whitespace/i);
  });

  it('rejects non-ASCII or control characters', () => {
    expect(() => parseSalt('abc\x00def')).toThrow(/printable ASCII/i);
    expect(() => parseSalt('abc\x1fdef')).toThrow(/printable ASCII/i);
    expect(() => parseSalt('abc\x7f')).toThrow(/printable ASCII/i);
    expect(() => parseSalt('abcé')).toThrow(/printable ASCII/i);
  });

  it('rejects salts longer than 40 characters', () => {
    expect(() => parseSalt('a'.repeat(41))).toThrow(/maximum 40/i);
  });
});
