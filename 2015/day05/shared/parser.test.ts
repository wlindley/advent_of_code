import { describe, expect, it } from 'vitest';
import { parseCandidateStrings } from './parser';

describe('parseCandidateStrings', () => {
  it('parses non-empty lowercase ASCII lines and skips blank lines', () => {
    const input = parseCandidateStrings('\n  ugknbfddgicrmopn  \r\n\naaa\n   \njchzalrnumimnmhp\n');
    expect(input.lines).toEqual(['ugknbfddgicrmopn', 'aaa', 'jchzalrnumimnmhp']);
    expect(Object.isFrozen(input)).toBe(true);
    expect(Object.isFrozen(input.lines)).toBe(true);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseCandidateStrings('')).toThrow(/at least one/i);
    expect(() => parseCandidateStrings('   \n\r\n  ')).toThrow(/at least one/i);
  });

  it('rejects lines with characters outside lowercase a-z', () => {
    expect(() => parseCandidateStrings('ugkNbf')).toThrow(/line 1/i);
    expect(() => parseCandidateStrings('aaa\nab1c')).toThrow(/line 2/i);
    expect(() => parseCandidateStrings('ab cd')).toThrow(/line 1/i);
    expect(() => parseCandidateStrings('abc!')).toThrow(/line 1/i);
  });
});
