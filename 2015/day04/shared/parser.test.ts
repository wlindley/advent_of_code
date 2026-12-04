import { describe, expect, it } from 'vitest';
import { parseSecretKey } from './parser';

describe('parseSecretKey', () => {
  it('trims outer whitespace and freezes a valid ASCII key', () => {
    const parsed = parseSecretKey('  abcdef\r\n');
    expect(parsed).toEqual({ secretKey: 'abcdef' });
    expect(Object.isFrozen(parsed)).toBe(true);
  });

  it('accepts keys up to 40 printable ASCII characters', () => {
    const key = 'A'.repeat(40);
    expect(parseSecretKey(key)).toEqual({ secretKey: key });
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseSecretKey('')).toThrow();
    expect(() => parseSecretKey('   \n\t ')).toThrow();
  });

  it('rejects keys longer than 40 characters', () => {
    expect(() => parseSecretKey('a'.repeat(41))).toThrow();
  });

  it('rejects internal whitespace, multi-line input, and non-ASCII characters', () => {
    expect(() => parseSecretKey('abc def')).toThrow();
    expect(() => parseSecretKey('abc\ndef')).toThrow();
    expect(() => parseSecretKey('abc\tdef')).toThrow();
    expect(() => parseSecretKey('café')).toThrow();
  });
});
