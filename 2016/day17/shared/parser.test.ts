import { describe, expect, it } from 'vitest';
import { parsePasscode } from './parser';

describe('parsePasscode', () => {
  it('parses trimmed printable ASCII passcode strings', () => {
    expect(parsePasscode('ihgpwlah')).toBe('ihgpwlah');
    expect(parsePasscode('  qljzarfv\r\n')).toBe('qljzarfv');
    expect(parsePasscode('!~09Az_-')).toBe('!~09Az_-');
  });

  it('rejects empty or whitespace-only inputs', () => {
    expect(() => parsePasscode('')).toThrow(/empty/i);
    expect(() => parsePasscode('   \t\r\n ')).toThrow(/empty/i);
  });

  it('rejects inputs containing internal whitespace', () => {
    expect(() => parsePasscode('abc def')).toThrow(/whitespace/i);
    expect(() => parsePasscode('abc\tdef')).toThrow(/whitespace/i);
    expect(() => parsePasscode('abc\ndef')).toThrow(/whitespace/i);
  });

  it('rejects non-ASCII or control characters', () => {
    expect(() => parsePasscode('abc\x00def')).toThrow(/printable ASCII/i);
    expect(() => parsePasscode('abc\x1fdef')).toThrow(/printable ASCII/i);
    expect(() => parsePasscode('abc\x7f')).toThrow(/printable ASCII/i);
    expect(() => parsePasscode('abcé')).toThrow(/printable ASCII/i);
  });
});
