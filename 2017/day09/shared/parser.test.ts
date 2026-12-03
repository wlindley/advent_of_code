import { describe, expect, it } from 'vitest';
import { parseStream } from './parser';

describe('parseStream', () => {
  it('returns the trimmed character stream for valid input', () => {
    expect(parseStream('{{{},{},{{}}}}')).toBe('{{{},{},{{}}}}');
  });

  it('strips leading and trailing whitespace and newlines', () => {
    expect(parseStream('  \n\t{<a>,<a>}\r\n  ')).toBe('{<a>,<a>}');
  });

  it('throws when input is empty or whitespace-only', () => {
    expect(() => parseStream('')).toThrow(/empty/i);
    expect(() => parseStream('   \r\n\t  ')).toThrow(/empty/i);
  });
});
