import { describe, expect, it } from 'vitest';
import { parseKeypadLines } from './parser';

describe('parseKeypadLines', () => {
  it('parses multi-line UDLR instructions into frozen nested arrays', () => {
    const parsed = parseKeypadLines('ULL\nRRDDD\nLURDL\nUUUUD');
    expect(parsed).toEqual([
      ['U', 'L', 'L'],
      ['R', 'R', 'D', 'D', 'D'],
      ['L', 'U', 'R', 'D', 'L'],
      ['U', 'U', 'U', 'U', 'D'],
    ]);
    expect(Object.isFrozen(parsed)).toBe(true);
    expect(Object.isFrozen(parsed[0])).toBe(true);
  });

  it('trims outer blank lines, CRLF endings, and surrounding whitespace per line', () => {
    const parsed = parseKeypadLines('\n  \r\n  UL \r\n DR  \n\n  ');
    expect(parsed).toEqual([
      ['U', 'L'],
      ['D', 'R'],
    ]);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseKeypadLines('')).toThrow(/empty/i);
    expect(() => parseKeypadLines('  \n\t\r\n ')).toThrow(/empty/i);
  });

  it('rejects empty inner lines between instruction lines', () => {
    expect(() => parseKeypadLines('UL\n\nDR')).toThrow(/empty line/i);
    expect(() => parseKeypadLines('UL\n   \nDR')).toThrow(/empty line/i);
  });

  it.each([
    'uLL',
    'U L',
    'UXR',
    '123',
    'U,L',
  ])('rejects invalid characters in line %j', (raw) => {
    expect(() => parseKeypadLines(raw)).toThrow(/invalid move/i);
  });
});
