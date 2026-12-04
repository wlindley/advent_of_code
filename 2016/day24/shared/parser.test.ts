import { describe, expect, it } from 'vitest';
import { parseDuctMap } from './parser';

const EXAMPLE = [
  '',
  '###########',
  '#0.1.....2#',
  '#.#######.#',
  '#4.......3#',
  '###########',
  '',
].join('\n');

describe('parseDuctMap', () => {
  it('parses the official example into a frozen rectangular grid with sorted POIs', () => {
    const map = parseDuctMap(EXAMPLE);
    expect(map.rows).toBe(5);
    expect(map.cols).toBe(11);
    expect(map.walls.length).toBe(55);
    expect(map.walls[0]).toBe(true);
    expect(map.walls[12]).toBe(false);
    expect(map.pois.map((p) => [p.id, p.digit, p.row, p.col])).toEqual([
      [0, '0', 1, 1],
      [1, '1', 1, 3],
      [2, '2', 1, 9],
      [3, '3', 3, 9],
      [4, '4', 3, 1],
    ]);
    expect(Object.isFrozen(map)).toBe(true);
    expect(Object.isFrozen(map.walls)).toBe(true);
    expect(Object.isFrozen(map.pois)).toBe(true);
    expect(Object.isFrozen(map.pois[0])).toBe(true);
  });

  it('sorts out-of-order digits and handles single-POI grids', () => {
    const map = parseDuctMap('9.0\r\n...');
    expect(map.pois.map((p) => p.digit)).toEqual(['0', '9']);
    expect(map.pois[0]!.id).toBe(0);
    expect(map.pois[1]!.id).toBe(1);

    const single = parseDuctMap('0');
    expect(single.rows).toBe(1);
    expect(single.cols).toBe(1);
    expect(single.pois).toEqual([{ id: 0, digit: '0', row: 0, col: 0 }]);
  });

  it('rejects empty input and blank-only input', () => {
    expect(() => parseDuctMap('')).toThrow(/empty/i);
    expect(() => parseDuctMap('\n  \n\t\n')).toThrow(/empty/i);
  });

  it('rejects jagged non-rectangular rows and blank interior rows', () => {
    expect(() => parseDuctMap('#0#\n##')).toThrow(/rectangular|length/i);
    expect(() => parseDuctMap('#0#\n\n###')).toThrow(/rectangular|length/i);
  });

  it('rejects invalid characters, duplicate digits, and missing origin 0', () => {
    expect(() => parseDuctMap('#0#\n#X#')).toThrow(/invalid character/i);
    expect(() => parseDuctMap('#0#\n#0#')).toThrow(/duplicate/i);
    expect(() => parseDuctMap('#1#\n#2#')).toThrow(/0/);
    expect(() => parseDuctMap('###\n#.#')).toThrow(/0/);
  });
});
