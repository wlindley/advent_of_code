import { describe, expect, it } from 'vitest';
import { parseIceExpanse } from './region';
import { DIR_DELTA, DIRECTIONS, isCellChar } from './types';

const SAMPLE_MULTI = [
  '###################',
  '#@#...#@....#@....#',
  '#.#.#.#.###.#.#####',
  '#...#.#.#.#.#.#...#',
  '#.#####.#.#.#.#.#.#',
  '#....S#...#S#...#S#',
  '###################',
  '',
  '#########################',
  '#@..#.#@....#@..#.#@....#',
  '#.###.#.#####.#.#.#####.#',
  '#.....#.#...#.#.#.#.#...#',
  '#####.#.#.###.###.#.#.###',
  '#....S#....S#....S#....S#',
  '#########################',
].join('\n');

describe('2026 day10 shared types & region parser', () => {
  it('validates cell characters and direction tables', () => {
    expect(isCellChar('.')).toBe(true);
    expect(isCellChar('#')).toBe(true);
    expect(isCellChar('@')).toBe(true);
    expect(isCellChar('S')).toBe(true);
    expect(isCellChar('X')).toBe(false);
    expect(DIRECTIONS).toEqual(['U', 'D', 'L', 'R']);
    expect(DIR_DELTA.U).toEqual([-1, 0]);
    expect(DIR_DELTA.R).toEqual([0, 1]);
  });

  it('parses multi-region grids and exposes bounds-safe movement helpers', () => {
    const expanse = parseIceExpanse(`\r\n${SAMPLE_MULTI}\r\n`);
    expect(Object.isFrozen(expanse)).toBe(true);
    expect(expanse.regions).toHaveLength(2);

    const r0 = expanse.regions[0]!;
    expect(Object.isFrozen(r0)).toBe(true);
    expect(r0.index).toBe(0);
    expect(r0.height).toBe(7);
    expect(r0.width).toBe(19);
    expect(r0.cellCount).toBe(133);
    expect(r0.robots).toHaveLength(3);
    expect(r0.shelters).toHaveLength(3);

    const bot0 = r0.robots[0]!;
    expect(r0.rowOf(bot0)).toBe(1);
    expect(r0.colOf(bot0)).toBe(1);
    expect(r0.at(1, 1)).toBe('@');
    expect(r0.isWalkable(1, 1)).toBe(true);
    expect(r0.isWalkable(-1, 0)).toBe(false);
    expect(r0.isWalkable(0, 19)).toBe(false);
    expect(r0.isWalkable(0, 0)).toBe(false);

    // Wall/out-of-bounds stays in place; open cell advances.
    expect(r0.stepFrom(bot0, 'U')).toBe(bot0);
    expect(r0.stepFrom(bot0, 'D')).toBe(2 * r0.width + 1);
  });

  it('rejects empty, non-rectangular, invalid chars, zero robots, and too few shelters', () => {
    expect(() => parseIceExpanse('  \n\t ')).toThrow(/empty/i);
    expect(() => parseIceExpanse('###\n#')).toThrow(/rectangular/i);
    expect(() => parseIceExpanse('#@X#\n#.S#')).toThrow(/invalid/i);
    expect(() => parseIceExpanse('###\n#S#\n###')).toThrow(/robot/i);
    expect(() => parseIceExpanse('####\n#@@#\n#.S#\n####')).toThrow(/shelter/i);
  });
});
