import { describe, expect, it } from 'vitest';
import { parseGiftBoxes } from './parser';
import { GiftBox } from './types';

describe('parseGiftBoxes', () => {
  it('parses a single LxWxH line into a frozen GiftOrderInput', () => {
    const parsed = parseGiftBoxes('2x3x4');
    expect(Object.isFrozen(parsed)).toBe(true);
    expect(Object.isFrozen(parsed.boxes)).toBe(true);
    expect(parsed.boxes).toHaveLength(1);
    expect(parsed.boxes[0]).toBeInstanceOf(GiftBox);
    expect(parsed.boxes[0]).toEqual({ l: 2, w: 3, h: 4 });
  });

  it('trims lines, skips blank lines, and supports CRLF line endings', () => {
    const parsed = parseGiftBoxes('  2x3x4 \r\n\r\n  1x1x10  \n   \n5x6x7');
    expect(parsed.boxes.map((b) => [b.l, b.w, b.h])).toEqual([
      [2, 3, 4],
      [1, 1, 10],
      [5, 6, 7],
    ]);
  });

  it('rejects empty or whitespace-only input', () => {
    expect(() => parseGiftBoxes('')).toThrow(/at least one/i);
    expect(() => parseGiftBoxes('  \n\t\r\n ')).toThrow(/at least one/i);
  });

  it.each([
    '2x3',
    '2x3x4x5',
    '2 x 3 x 4',
    'axbxc',
    '-2x3x4',
    '2x-3x4',
    '2.5x3x4',
  ])('rejects malformed line %s', (badLine) => {
    expect(() => parseGiftBoxes(badLine)).toThrow(/invalid box dimensions/i);
  });

  it.each([
    '0x3x4',
    '2x0x4',
    '2x3x0',
    '99999999999999999x1x1',
  ])('rejects non-positive or unsafe integer dimensions in %s', (badLine) => {
    expect(() => parseGiftBoxes(badLine)).toThrow(RangeError);
  });
});
