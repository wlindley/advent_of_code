import { describe, expect, it } from 'vitest';
import {
  ANY_ROTATION_SQUARE_POLICY,
  collectAnyRotationSquares,
  countAnyRotationSquares,
  parseForestGrid,
  type ForestPoint,
} from './index';

const OFFICIAL_ONE_SQUARES = [
  ['#...#', '.....', '.....', '.....', '#...#'].join('\n'),
  ['.#...', '....#', '.....', '#....', '...#.'].join('\n'),
  ['..#..', '.....', '#...#', '.....', '..#..'].join('\n'),
  ['....#..', '.......', '#......', '.......', '......#', '.......', '..#....'].join('\n'),
];

const OFFICIAL_SIX_SQUARES = [
  ['#..#..#', '.......', '.......', '#..#..#', '.......', '.......', '#..#..#'].join('\n'),
  ['..#....', '....#..', '.#....#', '...#...', '#....#.', '..#....', '....#..'].join('\n'),
];

const OFFICIAL_FIVE = ['#.###', '.##.#', '##.##', '.#.#.', '.##.#'].join('\n');
const OFFICIAL_FULL_7X7 = Array.from({ length: 7 }, () => '#######').join('\n');

function distSq(a: ForestPoint, b: ForestPoint): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return dx * dx + dy * dy;
}

function isFourPointSquare(a: ForestPoint, b: ForestPoint, c: ForestPoint, d: ForestPoint): boolean {
  const ds = [
    distSq(a, b),
    distSq(a, c),
    distSq(a, d),
    distSq(b, c),
    distSq(b, d),
    distSq(c, d),
  ].sort((u, v) => u - v);
  return (
    ds[0]! > 0 &&
    ds[0] === ds[1] &&
    ds[1] === ds[2] &&
    ds[2] === ds[3] &&
    ds[4] === ds[5] &&
    ds[4] === 2 * ds[0]!
  );
}

function bruteForceAllSquares(pts: readonly ForestPoint[]): number {
  let count = 0;
  for (let a = 0; a < pts.length; a += 1) {
    for (let b = a + 1; b < pts.length; b += 1) {
      for (let c = b + 1; c < pts.length; c += 1) {
        for (let d = c + 1; d < pts.length; d += 1) {
          if (isFourPointSquare(pts[a]!, pts[b]!, pts[c]!, pts[d]!)) count += 1;
        }
      }
    }
  }
  return count;
}

describe('Any-rotation lattice square detection', () => {
  it('matches all official AoC 2026 Day 3 Part 2 examples', () => {
    for (const map of OFFICIAL_ONE_SQUARES) {
      const grid = parseForestGrid(map);
      expect(countAnyRotationSquares(grid)).toBe(1);
      expect(collectAnyRotationSquares(grid, 10)).toHaveLength(1);
    }
    for (const map of OFFICIAL_SIX_SQUARES) {
      expect(countAnyRotationSquares(parseForestGrid(map))).toBe(6);
    }
    expect(countAnyRotationSquares(parseForestGrid(OFFICIAL_FIVE))).toBe(5);
    expect(countAnyRotationSquares(parseForestGrid(OFFICIAL_FULL_7X7))).toBe(196);
  });

  it('respects maxSquares cap and matches O(T^4) brute-force oracle on seeded grids', () => {
    const full7 = parseForestGrid(OFFICIAL_FULL_7X7);
    expect(collectAnyRotationSquares(full7, 0)).toHaveLength(0);
    expect(ANY_ROTATION_SQUARE_POLICY.findSampleSquares(full7, 15)).toHaveLength(15);
    expect(ANY_ROTATION_SQUARE_POLICY.count(full7)).toBe(196);

    let seed = 20260302;
    const nextRand = (): number => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0x100000000;
    };
    for (let trial = 0; trial < 12; trial += 1) {
      const rows: string[] = [];
      for (let y = 0; y < 6; y += 1) {
        let row = '';
        for (let x = 0; x < 6; x += 1) {
          row += nextRand() < 0.55 ? '#' : '.';
        }
        rows.push(row);
      }
      const grid = parseForestGrid(rows.join('\n'));
      const expected = bruteForceAllSquares(grid.trees);
      expect(countAnyRotationSquares(grid)).toBe(expected);
      const collected = collectAnyRotationSquares(grid, 1000);
      expect(collected).toHaveLength(expected);
      for (const sq of collected) {
        expect(
          isFourPointSquare(sq.corners[0], sq.corners[1], sq.corners[2], sq.corners[3]),
        ).toBe(true);
      }
    }
  });
});
