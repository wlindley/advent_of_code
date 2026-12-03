import { describe, expect, it } from 'vitest';
import {
  AXIS_ALIGNED_SQUARE_POLICY,
  collectAxisAlignedSquares,
  countAxisAlignedSquares,
  findAxisAlignedSquares,
  FoggyForestSolver,
  ForestGrid,
  parseForestGrid,
  traceForestDetection,
  TreeSquare,
} from './index';

const SINGLE_SQUARE_EXAMPLES = [
  '#...#\n.....\n.....\n.....\n#...#',
  '.#..#\n.....\n.....\n.#..#\n.....',
  '.....\n.....\n.##..\n.##..\n.....',
  '#.###\n.##.#\n##.##\n.#.#.\n.##.#',
] as const;

const TWO_SQUARE_EXAMPLES = [
  '#..#\n.##.\n.##.\n#..#',
  '#...#\n.....\n..#.#\n.....\n#.#.#',
  '#...#..\n.......\n..#...#\n.......\n#...#..\n.......\n..#...#',
  '.##..\n.##.#\n.....\n#.##.\n..##.',
] as const;

const FIVE_SQUARE_EXAMPLE = '#.#.#\n.....\n#.#.#\n.....\n#.#.#';
const THIRTY_SQUARE_EXAMPLE = '#####\n#####\n#####\n#####\n#####';

function bruteForceAxisSquares(grid: ForestGrid): number {
  let count = 0;
  const maxSide = Math.min(grid.width, grid.height) - 1;
  for (let y = 0; y < grid.height; y += 1) {
    for (let x = 0; x < grid.width; x += 1) {
      if (!grid.hasTree(x, y)) continue;
      for (let d = 1; d <= maxSide && x + d < grid.width && y + d < grid.height; d += 1) {
        if (grid.hasTree(x + d, y) && grid.hasTree(x, y + d) && grid.hasTree(x + d, y + d)) {
          count += 1;
        }
      }
    }
  }
  return count;
}

describe('2026 day03 shared forest domain', () => {
  it('counts all 10 official AoC 2026 Day 3 examples accurately', () => {
    for (const raw of SINGLE_SQUARE_EXAMPLES) {
      expect(countAxisAlignedSquares(parseForestGrid(raw))).toBe(1);
    }
    for (const raw of TWO_SQUARE_EXAMPLES) {
      expect(countAxisAlignedSquares(parseForestGrid(raw))).toBe(2);
    }
    expect(countAxisAlignedSquares(parseForestGrid(FIVE_SQUARE_EXAMPLE))).toBe(5);
    expect(countAxisAlignedSquares(parseForestGrid(THIRTY_SQUARE_EXAMPLE))).toBe(30);
  });

  it('handles zero-square and 1x1 forests cleanly', () => {
    const emptyForest = parseForestGrid('...\n.#.\n...');
    expect(countAxisAlignedSquares(emptyForest)).toBe(0);
    expect(findAxisAlignedSquares(emptyForest)).toEqual([]);

    const tiny = parseForestGrid('#');
    expect(tiny.width).toBe(1);
    expect(tiny.height).toBe(1);
    expect(tiny.treeCount).toBe(1);
    expect(countAxisAlignedSquares(tiny)).toBe(0);
  });

  it('matches O(W*H*min(W,H)) brute-force oracle across seeded sparse & dense forests', () => {
    let seed = 0x9e3779b9;
    const nextByte = (): number => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed & 255;
    };
    for (let trial = 0; trial < 40; trial += 1) {
      const w = 2 + (nextByte() % 11);
      const h = 2 + (nextByte() % 11);
      const threshold = trial % 2 === 0 ? 70 : 190;
      const rows: string[] = [];
      for (let y = 0; y < h; y += 1) {
        let row = '';
        for (let x = 0; x < w; x += 1) row += nextByte() < threshold ? '#' : '.';
        rows.push(row);
      }
      const grid = parseForestGrid(rows.join('\n'));
      expect(countAxisAlignedSquares(grid)).toBe(bruteForceAxisSquares(grid));
      expect(findAxisAlignedSquares(grid)).toHaveLength(countAxisAlignedSquares(grid));
    }
  });

  it('rejects empty, ragged, and invalid-character inputs with SyntaxError', () => {
    expect(() => parseForestGrid('')).toThrow(SyntaxError);
    expect(() => parseForestGrid('  \n\t \n ')).toThrow(SyntaxError);
    expect(() => parseForestGrid('##.\n##')).toThrow(SyntaxError);
    expect(() => parseForestGrid('##\n#X')).toThrow(SyntaxError);
    const trimmed = parseForestGrid('\r\n  #.\r\n  .# \r\n\r\n');
    expect(trimmed.width).toBe(2);
    expect(trimmed.height).toBe(2);
    expect(trimmed.treeCount).toBe(2);
  });

  it('enforces ForestGrid bounds, immutability, and extractCellsCopy isolation', () => {
    const grid = parseForestGrid('#.\n.#');
    expect(grid.hasTree(-1, 0)).toBe(false);
    expect(grid.hasTree(2, 0)).toBe(false);
    expect(grid.hasTree(0, -1)).toBe(false);
    expect(grid.hasTree(0, 2)).toBe(false);
    expect(grid.hasTree(1, 0)).toBe(false);
    expect(grid.hasTree(0, 0)).toBe(true);
    expect(Object.isFrozen(grid)).toBe(true);
    expect(Object.isFrozen(grid.trees)).toBe(true);

    const copy = grid.extractCellsCopy();
    copy[1] = 1;
    expect(grid.hasTree(1, 0)).toBe(false);
  });

  it('computes TreeSquare sideSquared and isAxisAligned dynamically', () => {
    const horizFirst = new TreeSquare([
      { x: 0, y: 0 },
      { x: 2, y: 0 },
      { x: 2, y: 2 },
      { x: 0, y: 2 },
    ]);
    expect(horizFirst.sideSquared).toBe(4);
    expect(horizFirst.isAxisAligned).toBe(true);
    expect(Object.isFrozen(horizFirst)).toBe(true);

    const vertFirst = new TreeSquare([
      { x: 0, y: 0 },
      { x: 0, y: 3 },
      { x: 3, y: 3 },
      { x: 3, y: 0 },
    ]);
    expect(vertFirst.sideSquared).toBe(9);
    expect(vertFirst.isAxisAligned).toBe(true);

    const rotated = new TreeSquare([
      { x: 1, y: 0 },
      { x: 2, y: 1 },
      { x: 1, y: 2 },
      { x: 0, y: 1 },
    ]);
    expect(rotated.sideSquared).toBe(2);
    expect(rotated.isAxisAligned).toBe(false);
  });

  it('supports bounded collection and trace frames across empty and populated forests', () => {
    const fiveGrid = parseForestGrid(FIVE_SQUARE_EXAMPLE);
    expect(collectAxisAlignedSquares(fiveGrid, 0)).toEqual([]);
    expect(collectAxisAlignedSquares(fiveGrid, 2)).toHaveLength(2);
    expect(AXIS_ALIGNED_SQUARE_POLICY.findSampleSquares(fiveGrid, 3)).toHaveLength(3);

    const zeroTrace = traceForestDetection(parseForestGrid('..'), AXIS_ALIGNED_SQUARE_POLICY, 10);
    expect(zeroTrace).toHaveLength(1);
    expect(zeroTrace[0]).toMatchObject({ stepIndex: 0, totalSteps: 1, discoveredCount: 0, totalSquares: 0, activeSquare: null });
    expect(() => traceForestDetection(fiveGrid, AXIS_ALIGNED_SQUARE_POLICY, 0)).toThrow(RangeError);

    const thirtyGrid = parseForestGrid(THIRTY_SQUARE_EXAMPLE);
    const sampled = traceForestDetection(thirtyGrid, AXIS_ALIGNED_SQUARE_POLICY, 5);
    expect(sampled).toHaveLength(5);
    expect(sampled[0]!.discoveredCount).toBe(6);
    expect(sampled[4]!.discoveredCount).toBe(30);
    expect(sampled[4]!.totalSquares).toBe(30);
    expect(sampled[4]!.activeSquare).not.toBeNull();
  });

  it('runs FoggyForestSolver with omitted, empty, and explicit trace options', () => {
    const solver = new FoggyForestSolver(AXIS_ALIGNED_SQUARE_POLICY);
    const grid = solver.parse(FIVE_SQUARE_EXAMPLE);
    expect(solver.solve(grid)).toBe(5);
    expect(solver.trace(grid)).toHaveLength(5);
    expect(solver.trace(grid, {})).toHaveLength(5);
    expect(solver.trace(grid, { maxSteps: 2 })).toHaveLength(2);
  });
});
