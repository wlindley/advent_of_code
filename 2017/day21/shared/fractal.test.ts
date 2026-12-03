import { describe, expect, it } from 'vitest';
import {
  countLitAfterIterations,
  createInitialGrid,
  enhanceGrid,
  expand3x3ThreeSteps,
  FractalArtSolver,
  ITER_5_POLICY,
  ITER_18_POLICY,
} from './fractal';
import { parseRuleBook } from './parser';
import { MAX_PREVIEW_GRID_SIZE } from './types';

const OFFICIAL_EXAMPLE = [
  '../.# => ##./#../...',
  '.#./..#/### => #..#/..../..../#..#',
].join('\n');

const CLOSED_EXAMPLE = [
  '../.. => .#./..#/###',
  '../.# => ##./#../...',
  '##/.. => .#./..#/###',
  '#./.# => .#./..#/###',
  '##/#. => .#./..#/###',
  '##/## => .#./..#/###',
  '.#./..#/### => #..#/..../..../#..#',
  '##./#../... => #..#/..../..../#..#',
].join('\n');

function countGridLit(pixels: Uint8Array): number {
  let lit = 0;
  for (let i = 0; i < pixels.length; i += 1) {
    lit += pixels[i]!;
  }
  return lit;
}

describe('2017 Day 21 fractal engine', () => {
  it('matches the official 2-iteration example (12 lit pixels)', () => {
    const book = parseRuleBook(OFFICIAL_EXAMPLE);
    let grid = createInitialGrid();
    expect(grid.size).toBe(3);
    expect(countGridLit(grid.pixels)).toBe(5);

    grid = enhanceGrid(grid, book);
    expect(grid.size).toBe(4);
    grid = enhanceGrid(grid, book);
    expect(grid.size).toBe(6);
    expect(countGridLit(grid.pixels)).toBe(12);
    expect(countLitAfterIterations(book, 2)).toBe(12);
  });

  it('differentially matches full-grid enhanceGrid for iterations 0..6 and expands 3x3 -> 9 children', () => {
    const book = parseRuleBook(CLOSED_EXAMPLE);
    const children = expand3x3ThreeSteps(0b111100010, book);
    expect(children).toHaveLength(9);

    let grid = createInitialGrid();
    for (let iter = 0; iter <= 6; iter += 1) {
      expect(countLitAfterIterations(book, iter)).toBe(countGridLit(grid.pixels));
      if (iter < 6) {
        grid = enhanceGrid(grid, book);
      }
    }
  });

  it('validates grid dimensions, iteration counts, and missing rules', () => {
    const partial = parseRuleBook('../.# => ##./#../...');
    expect(() => enhanceGrid({ size: 5, pixels: new Uint8Array(25) }, partial)).toThrow(RangeError);
    expect(() => enhanceGrid(createInitialGrid(), partial)).toThrow(/Missing 3x3 rule/);
    expect(() => enhanceGrid({ size: 2, pixels: new Uint8Array(4) }, partial)).toThrow(/Missing 2x2 rule/);
    expect(() => countLitAfterIterations(partial, -1)).toThrow(RangeError);
    expect(() => countLitAfterIterations(partial, 1.5)).toThrow(RangeError);
  });

  it('traces iter-5 and iter-18 with exact top-left 81x81 cropping past gridSize > 81', () => {
    const book = parseRuleBook(CLOSED_EXAMPLE);
    const solver5 = new FractalArtSolver(ITER_5_POLICY);
    expect(solver5.mode).toBe('iter-5');
    expect(solver5.solve(solver5.parse(CLOSED_EXAMPLE))).toBe(countLitAfterIterations(book, 5));

    const frames5 = solver5.trace(book, { maxSteps: 4 });
    expect(frames5).toHaveLength(4);
    expect(frames5[0]!.iteration).toBe(0);
    expect(frames5[3]!.iteration).toBe(5);
    expect(frames5[3]!.isCropped).toBe(false);

    const solver18 = new FractalArtSolver(ITER_18_POLICY);
    expect(solver18.mode).toBe('iter-18');
    const frames18 = solver18.trace(book);
    expect(frames18).toHaveLength(19);
    const last18 = frames18[18]!;
    expect(last18.gridSize).toBe(2187);
    expect(last18.previewSize).toBe(MAX_PREVIEW_GRID_SIZE);
    expect(last18.isCropped).toBe(true);
    expect(last18.litPixels).toBe(solver18.solve(book));

    // Verify iter=10 cropped preview matches exact top-left 81x81 of full 108x108 enhanceGrid
    let full10 = createInitialGrid();
    for (let i = 0; i < 10; i += 1) full10 = enhanceGrid(full10, book);
    const frame10 = frames18[10]!;
    expect(frame10.gridSize).toBe(108);
    expect(frame10.isCropped).toBe(true);
    for (let r = 0; r < MAX_PREVIEW_GRID_SIZE; r += 1) {
      for (let c = 0; c < MAX_PREVIEW_GRID_SIZE; c += 1) {
        expect(frame10.previewPixels[r * MAX_PREVIEW_GRID_SIZE + c]).toBe(full10.pixels[r * 108 + c]);
      }
    }
  });
});
