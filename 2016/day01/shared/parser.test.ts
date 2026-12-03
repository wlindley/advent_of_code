import { describe, expect, it } from 'vitest';
import { parseTaxicabInstructions } from './parser';

describe('parseTaxicabInstructions', () => {
  it('parses comma-separated turn-and-walk tokens into frozen instructions', () => {
    const parsed = parseTaxicabInstructions('  R2, L13 , R5\n');
    expect(parsed).toEqual([
      { turn: 'R', blocks: 2 },
      { turn: 'L', blocks: 13 },
      { turn: 'R', blocks: 5 },
    ]);
    expect(Object.isFrozen(parsed)).toBe(true);
    expect(Object.isFrozen(parsed[0])).toBe(true);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseTaxicabInstructions('')).toThrow(/empty/i);
    expect(() => parseTaxicabInstructions('  \n\t ')).toThrow(/empty/i);
  });

  it.each([
    'R2, ',
    ', L3',
    'R2,,L3',
  ])('rejects empty token in %j', (raw) => {
    expect(() => parseTaxicabInstructions(raw)).toThrow(/empty instruction/i);
  });

  it.each([
    'U3',
    'r3',
    'R-2',
    'R2.5',
    'R',
    '12',
    'R2 L3',
  ])('rejects malformed instruction %j', (raw) => {
    expect(() => parseTaxicabInstructions(raw)).toThrow(/invalid instruction/i);
  });

  it.each([
    'R0',
    'L00',
    'R99999999999999999',
  ])('rejects zero or unsafe block counts in %j', (raw) => {
    expect(() => parseTaxicabInstructions(raw)).toThrow(/positive integer/i);
  });
});
