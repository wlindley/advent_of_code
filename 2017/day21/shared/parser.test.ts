import { describe, expect, it } from 'vitest';
import { d4Orientations, parsePatternMask, parseRuleBook } from './parser';

const OFFICIAL_EXAMPLE = [
  '../.# => ##./#../...',
  '.#./..#/### => #..#/..../..../#..#',
].join('\n');

describe('2017 Day 21 parser', () => {
  it('parses row-major pattern bitmasks and rejects invalid dimensions or characters', () => {
    expect(parsePatternMask('../.#', 2)).toBe(0b1000);
    expect(parsePatternMask('.#./..#/###', 3)).toBe(0b111100010);
    expect(parsePatternMask('#..#/..../..../#..#', 4)).toBe((1 << 0) | (1 << 3) | (1 << 12) | (1 << 15));

    expect(() => parsePatternMask('../..', 3)).toThrow(RangeError);
    expect(() => parsePatternMask('.../..', 2)).toThrow(RangeError);
    expect(() => parsePatternMask('.x/..', 2)).toThrow(SyntaxError);
  });

  it('computes all 8 D4 orientations for 2x2 and 3x3 masks and rejects other sizes', () => {
    const corner2 = parsePatternMask('#./..', 2);
    expect(new Set(d4Orientations(corner2, 2))).toEqual(
      new Set([
        parsePatternMask('#./..', 2),
        parsePatternMask('.#/..', 2),
        parsePatternMask('../.#', 2),
        parsePatternMask('../#.', 2),
      ]),
    );
    expect(d4Orientations(corner2, 2)).toHaveLength(8);

    const glider = parsePatternMask('.#./..#/###', 3);
    const uniqueGlider = new Set(d4Orientations(glider, 3));
    expect(uniqueGlider.size).toBe(8);
    expect(uniqueGlider.has(parsePatternMask('.#./#../###', 3))).toBe(true);
    expect(uniqueGlider.has(parsePatternMask('###/#../.#.', 3))).toBe(true);

    expect(() => d4Orientations(0, 4)).toThrow(RangeError);
  });

  it('parses rule books with D4 symmetry expansion and rejects invalid inputs', () => {
    const book = parseRuleBook(OFFICIAL_EXAMPLE);
    expect(book.ruleCount).toBe(2);
    expect(book.rules2[parsePatternMask('#./..', 2)]).toBe(parsePatternMask('##./#../...', 3));
    expect(book.rules2[parsePatternMask('../#.', 2)]).toBe(parsePatternMask('##./#../...', 3));
    expect(book.rules3[parsePatternMask('.#./#../###', 3)]).toBe(parsePatternMask('#..#/..../..../#..#', 4));

    // Identical rule output across duplicate orientation is allowed
    const dupSame = parseRuleBook('../.# => ##./#../...\n#./.. => ##./#../...');
    expect(dupSame.ruleCount).toBe(2);

    expect(() => parseRuleBook('  \n  ')).toThrow(/empty/i);
    expect(() => parseRuleBook('../.# -> ##./#../...')).toThrow(SyntaxError);
    expect(() => parseRuleBook('# => ##')).toThrow(RangeError);
    expect(() => parseRuleBook('../.# => ##./#../...\n#./.. => .../.../...')).toThrow(/conflict/i);
  });
});
