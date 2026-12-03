import { describe, expect, it } from 'vitest';
import { parsePassphrases } from './parser';

describe('parsePassphrases', () => {
  it('parses valid multi-line passphrases into frozen arrays', () => {
    const parsed = parsePassphrases('aa bb cc dd ee\naa bb cc dd aa\n');
    expect(parsed).toEqual([
      ['aa', 'bb', 'cc', 'dd', 'ee'],
      ['aa', 'bb', 'cc', 'dd', 'aa'],
    ]);
    expect(Object.isFrozen(parsed)).toBe(true);
    expect(Object.isFrozen(parsed[0])).toBe(true);
  });

  it('normalizes CRLF, extra spaces, and blank lines', () => {
    const parsed = parsePassphrases('  abc   def \r\n\r\n   ghi jkl  \r\n');
    expect(parsed).toEqual([
      ['abc', 'def'],
      ['ghi', 'jkl'],
    ]);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parsePassphrases('')).toThrow(/empty/i);
    expect(() => parsePassphrases(' \r\n  \n\t ')).toThrow(/empty/i);
  });

  it('rejects invalid tokens containing uppercase letters, digits, or symbols', () => {
    expect(() => parsePassphrases('aa Bb cc')).toThrow(/invalid/i);
    expect(() => parsePassphrases('aa b2 cc')).toThrow(/invalid/i);
    expect(() => parsePassphrases('aa b-b cc')).toThrow(/invalid/i);
  });
});
