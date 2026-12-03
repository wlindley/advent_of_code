import { popcount32, sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parsePatternMask, parseRuleBook } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS, MAX_PREVIEW_GRID_SIZE, PART1_ITERATIONS, PART2_ITERATIONS, START_PATTERN,
  type FractalMode, type FractalTraceFrame, type PixelGrid, type RuleBook,
} from './types';

const START_MASK = parsePatternMask(START_PATTERN, 3);

function lookupRule(table: Int32Array, mask: number, blockSize: number): number {
  const out = table[mask]!;
  if (out < 0) throw new Error(`Missing ${blockSize}x${blockSize} rule for mask ${mask}`);
  return out;
}

function writeGridBlock(pixels: Uint8Array, gridSize: number, row0: number, col0: number, size: number, mask: number): void {
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) pixels[(row0 + r) * gridSize + (col0 + c)] = (mask >>> (r * size + c)) & 1;
  }
}

function extractGridBlock(grid: PixelGrid, row0: number, col0: number, size: number): number {
  let mask = 0;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) if (grid.pixels[(row0 + r) * grid.size + (col0 + c)]! !== 0) mask |= 1 << (r * size + c);
  }
  return mask;
}

/** Creates the initial 3x3 pixel grid (`.#./..#/###`). */
export function createInitialGrid(): PixelGrid {
  const pixels = new Uint8Array(9);
  writeGridBlock(pixels, 3, 0, 0, 3, START_MASK);
  return { size: 3, pixels };
}

/** Applies one full-grid fractal enhancement iteration (`2x2 -> 3x3` or `3x3 -> 4x4`). */
export function enhanceGrid(grid: PixelGrid, book: RuleBook): PixelGrid {
  const { size } = grid;
  if (size % 2 !== 0 && size % 3 !== 0) throw new RangeError(`Grid size must be divisible by 2 or 3, got ${size}`);
  const inSize = size % 2 === 0 ? 2 : 3;
  const outSize = inSize + 1;
  const table = inSize === 2 ? book.rules2 : book.rules3;
  const blocks = size / inSize;
  const nextSize = blocks * outSize;
  const nextPixels = new Uint8Array(nextSize * nextSize);
  for (let br = 0; br < blocks; br += 1) {
    for (let bc = 0; bc < blocks; bc += 1) {
      const outMask = lookupRule(table, extractGridBlock(grid, br * inSize, bc * inSize, inSize), inSize);
      writeGridBlock(nextPixels, nextSize, br * outSize, bc * outSize, outSize, outMask);
    }
  }
  return { size: nextSize, pixels: nextPixels };
}

function extractMaskSub(mask: number, fullSize: number, row0: number, col0: number, subSize: number): number {
  let out = 0;
  for (let r = 0; r < subSize; r += 1) {
    for (let c = 0; c < subSize; c += 1) {
      if (((mask >>> ((row0 + r) * fullSize + (col0 + c))) & 1) !== 0) out |= 1 << (r * subSize + c);
    }
  }
  return out;
}

function step3toFour3x3(mask: number, book: RuleBook): readonly [number, number, number, number] {
  const g4 = lookupRule(book.rules3, mask, 3);
  return [
    lookupRule(book.rules2, extractMaskSub(g4, 4, 0, 0, 2), 2),
    lookupRule(book.rules2, extractMaskSub(g4, 4, 0, 2, 2), 2),
    lookupRule(book.rules2, extractMaskSub(g4, 4, 2, 0, 2), 2),
    lookupRule(book.rules2, extractMaskSub(g4, 4, 2, 2, 2), 2),
  ];
}

function bitAt6(quads: readonly [number, number, number, number], r: number, c: number): number {
  const qIdx = (r >= 3 ? 2 : 0) + (c >= 3 ? 1 : 0);
  return (quads[qIdx]! >>> ((r >= 3 ? r - 3 : r) * 3 + (c >= 3 ? c - 3 : c))) & 1;
}

/** Expands a single 3x3 block across 3 iterations (`3x3 -> 4x4 -> 6x6 -> 9x9`) into 9 independent 3x3 child masks. */
export function expand3x3ThreeSteps(mask: number, book: RuleBook): readonly number[] {
  const quads = step3toFour3x3(mask, book);
  const children: number[] = [];
  for (let br = 0; br < 3; br += 1) {
    for (let bc = 0; bc < 3; bc += 1) {
      const r0 = br * 2;
      const c0 = bc * 2;
      const m2 = bitAt6(quads, r0, c0) | (bitAt6(quads, r0, c0 + 1) << 1) |
        (bitAt6(quads, r0 + 1, c0) << 2) | (bitAt6(quads, r0 + 1, c0 + 1) << 3);
      children.push(lookupRule(book.rules2, m2, 2));
    }
  }
  return children;
}

function litRemainder(mask: number, rem: number, book: RuleBook): number {
  if (rem === 0) return popcount32(mask);
  if (rem === 1) return popcount32(lookupRule(book.rules3, mask, 3));
  const [a, b, c, d] = step3toFour3x3(mask, book);
  return popcount32(a) + popcount32(b) + popcount32(c) + popcount32(d);
}

function advanceCountsThreeSteps(
  counts: Map<number, number>, book: RuleBook, cache: Map<number, readonly number[]>,
): Map<number, number> {
  const next = new Map<number, number>();
  for (const [mask, mult] of counts) {
    const cached = cache.get(mask);
    const children = cached !== undefined ? cached : expand3x3ThreeSteps(mask, book);
    if (cached === undefined) cache.set(mask, children);
    for (const child of children) {
      const prev = next.get(child);
      next.set(child, (prev === undefined ? 0 : prev) + mult);
    }
  }
  return next;
}

/** Counts lit (`#`) pixels after `iterations >= 0` using exact 3-step super-block decomposition. */
export function countLitAfterIterations(book: RuleBook, iterations: number): number {
  if (!Number.isInteger(iterations) || iterations < 0) {
    throw new RangeError(`iterations must be a non-negative integer, got ${iterations}`);
  }
  const cycles = Math.floor(iterations / 3);
  const rem = iterations % 3;
  let counts = new Map<number, number>([[START_MASK, 1]]);
  const cache = new Map<number, readonly number[]>();
  for (let c = 0; c < cycles; c += 1) counts = advanceCountsThreeSteps(counts, book, cache);
  let total = 0;
  for (const [mask, mult] of counts) total += litRemainder(mask, rem, book) * mult;
  return total;
}

function cropTopLeftGrid(grid: PixelGrid, targetSize: number): PixelGrid {
  const pixels = new Uint8Array(targetSize * targetSize);
  for (let r = 0; r < targetSize; r += 1) pixels.set(grid.pixels.subarray(r * grid.size, r * grid.size + targetSize), r * targetSize);
  return { size: targetSize, pixels };
}

function makeFrame(step: number, totalSteps: number, mode: FractalMode, iter: number, grid: PixelGrid, book: RuleBook): FractalTraceFrame {
  const rem = iter % 3;
  const gridSize = (rem === 0 ? 3 : rem === 1 ? 4 : 6) * 3 ** Math.floor(iter / 3);
  const litPixels = countLitAfterIterations(book, iter);
  const isCropped = grid.size > MAX_PREVIEW_GRID_SIZE;
  const preview = isCropped ? cropTopLeftGrid(grid, MAX_PREVIEW_GRID_SIZE) : grid;
  const cropNote = isCropped ? ` (top-left ${preview.size}x${preview.size})` : '';
  return {
    step, totalSteps, mode, iteration: iter, gridSize, litPixels,
    previewSize: preview.size, previewPixels: preview.pixels, isCropped,
    summary: `Iter ${iter}: ${gridSize}x${gridSize}, ${litPixels} lit${cropNote}`,
  };
}

function buildTrace(book: RuleBook, mode: FractalMode, iterations: number, limit: number): readonly FractalTraceFrame[] {
  const sampled = new Set(sampleTraceIndices(iterations + 1, limit));
  let grid = createInitialGrid();
  const frames: FractalTraceFrame[] = [];
  for (let iter = 0; iter <= iterations; iter += 1) {
    if (sampled.has(iter)) frames.push(makeFrame(frames.length + 1, sampled.size, mode, iter, grid, book));
    if (iter < iterations) {
      if (iter % 3 === 0 && grid.size > MAX_PREVIEW_GRID_SIZE) grid = cropTopLeftGrid(grid, MAX_PREVIEW_GRID_SIZE);
      grid = enhanceGrid(grid, book);
    }
  }
  return Object.freeze(frames);
}

export interface FractalPolicy { readonly mode: FractalMode; readonly iterations: number; }
export const ITER_5_POLICY: FractalPolicy = { mode: 'iter-5', iterations: PART1_ITERATIONS };
export const ITER_18_POLICY: FractalPolicy = { mode: 'iter-18', iterations: PART2_ITERATIONS };

/** Configurable AoC 2017 Day 21 Fractal Art solver parameterized by `FractalPolicy`. */
export class FractalArtSolver implements PuzzleSolver<RuleBook, number, FractalTraceFrame> {
  private readonly policy: FractalPolicy;
  constructor(policy: FractalPolicy) { this.policy = policy; }
  get mode(): FractalMode { return this.policy.mode; }
  parse(raw: string): RuleBook { return parseRuleBook(raw); }
  solve(book: RuleBook): number { return countLitAfterIterations(book, this.policy.iterations); }
  trace(book: RuleBook, options?: TraceOptions): readonly FractalTraceFrame[] {
    const requested = options === undefined ? undefined : options.maxSteps;
    return buildTrace(book, this.policy.mode, this.policy.iterations, validateMaxSteps(requested, DEFAULT_MAX_TRACE_STEPS));
  }
}
