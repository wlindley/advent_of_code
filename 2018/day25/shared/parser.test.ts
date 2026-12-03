import { describe, expect, it } from 'vitest';
import { parsePoints } from './parser';

describe('parsePoints', () => {
  it('parses trimmed 4D coordinates, normalizes -0, and skips blank lines', () => {
    const raw = ' 0,0,0,0\r\n\r\n -1,2,-3,4 \n-0,5,6,-7\n';
    const points = parsePoints(raw);

    expect(points).toEqual([
      { index: 0, x: 0, y: 0, z: 0, t: 0 },
      { index: 1, x: -1, y: 2, z: -3, t: 4 },
      { index: 2, x: 0, y: 5, z: 6, t: -7 },
    ]);
    expect(Object.is(points[2]!.x, 0)).toBe(true);
    expect(Object.isFrozen(points)).toBe(true);
    expect(Object.isFrozen(points[0])).toBe(true);
  });

  it('rejects empty or blank-only input', () => {
    expect(() => parsePoints('')).toThrow(/at least one 4D point/i);
    expect(() => parsePoints(' \r\n \n ')).toThrow(/at least one 4D point/i);
  });

  it('rejects malformed coordinate lines', () => {
    expect(() => parsePoints('1,2,3')).toThrow(/invalid 4D point/i);
    expect(() => parsePoints('1,2,3,4,5')).toThrow(/invalid 4D point/i);
    expect(() => parsePoints('1,2,foo,4')).toThrow(/invalid 4D point/i);
    expect(() => parsePoints('1, 2, 3, 4')).toThrow(/invalid 4D point/i);
  });

  it('rejects coordinates exceeding safe integer bounds', () => {
    expect(() => parsePoints('9007199254740992,0,0,0')).toThrow(/unsafe integer/i);
    expect(() => parsePoints('0,0,0,-9007199254740992')).toThrow(/unsafe integer/i);
  });
});
