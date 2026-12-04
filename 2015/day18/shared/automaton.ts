import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import type { CornerPolicy, LightGridSpec, YardTraceStep } from './types';

function validateGenerations(generations: number): void {
  if (!Number.isInteger(generations) || generations < 0) {
    throw new RangeError(`generations must be a non-negative integer, got ${generations}`);
  }
}

function parseRowCells(row: string, y: number, width: number, target: Uint8Array): void {
  if (row.length !== width) {
    throw new Error(`Row ${y} has width ${row.length}, expected ${width}`);
  }
  const rowOffset = y * width;
  for (let x = 0; x < width; x += 1) {
    const ch = row[x]!;
    if (ch !== '#' && ch !== '.') {
      throw new Error(`Invalid character "${ch}" at (${x}, ${y}); expected "#" or "."`);
    }
    target[rowOffset + x] = ch === '#' ? 1 : 0;
  }
}

/** Parses a rectangular `#`/`.` light grid into a row-major `Uint8Array`. */
export function parseLightGrid(input: string): LightGridSpec {
  const lines = input.trim().split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 0);
  if (lines.length === 0) throw new Error('Light grid input must not be empty');
  const width = lines[0]!.length;
  const height = lines.length;
  const initialCells = new Uint8Array(width * height);
  for (let y = 0; y < height; y += 1) {
    parseRowCells(lines[y]!, y, width, initialCells);
  }
  return Object.freeze({ width, height, initialCells });
}

export const STANDARD_CORNER_POLICY: CornerPolicy = Object.freeze({
  mode: 'part1',
  label: 'Standard Life (B3/S23)',
  cornersStuckOn: false,
  apply: () => {},
});

export const STUCK_CORNERS_POLICY: CornerPolicy = Object.freeze({
  mode: 'part2',
  label: 'Four Stuck Corners',
  cornersStuckOn: true,
  apply(padded: Uint8Array, width: number, height: number): void {
    const stride = width + 2;
    padded[stride + 1] = 1;
    padded[stride + width] = 1;
    padded[height * stride + 1] = 1;
    padded[height * stride + width] = 1;
  },
});

function createPaddedGrid(spec: LightGridSpec): Uint8Array {
  const { width, height, initialCells } = spec;
  const stride = width + 2;
  const padded = new Uint8Array(stride * (height + 2));
  for (let y = 0; y < height; y += 1) {
    padded.set(initialCells.subarray(y * width, (y + 1) * width), (y + 1) * stride + 1);
  }
  return padded;
}

function stepPaddedGrid(cur: Uint8Array, next: Uint8Array, spec: LightGridSpec, policy: CornerPolicy): void {
  const { width, height } = spec;
  const stride = width + 2;
  for (let y = 1; y <= height; y += 1) {
    const row = y * stride;
    const prevRow = row - stride;
    const nextRow = row + stride;
    for (let x = 1; x <= width; x += 1) {
      const idx = row + x;
      const neighbors =
        cur[prevRow + x - 1]! + cur[prevRow + x]! + cur[prevRow + x + 1]! +
        cur[row + x - 1]! + cur[row + x + 1]! +
        cur[nextRow + x - 1]! + cur[nextRow + x]! + cur[nextRow + x + 1]!;
      next[idx] = neighbors === 3 || (cur[idx] === 1 && neighbors === 2) ? 1 : 0;
    }
  }
  policy.apply(next, width, height);
}

function measureGeneration(
  prev: Uint8Array | null,
  cur: Uint8Array,
  width: number,
  height: number,
): { litCount: number; births: number; deaths: number } {
  const stride = width + 2;
  let litCount = 0;
  let births = 0;
  let deaths = 0;
  for (let y = 1; y <= height; y += 1) {
    const row = y * stride;
    for (let x = 1; x <= width; x += 1) {
      const idx = row + x;
      const nextVal = cur[idx]!;
      litCount += nextVal;
      if (prev !== null) {
        const prevVal = prev[idx]!;
        if (prevVal === 0 && nextVal === 1) births += 1;
        else if (prevVal === 1 && nextVal === 0) deaths += 1;
      }
    }
  }
  return { litCount, births, deaths };
}

function extractCompactCells(padded: Uint8Array, width: number, height: number): Uint8Array {
  const stride = width + 2;
  const cells = new Uint8Array(width * height);
  for (let y = 0; y < height; y += 1) {
    const srcOffset = (y + 1) * stride + 1;
    cells.set(padded.subarray(srcOffset, srcOffset + width), y * width);
  }
  return cells;
}

function buildTraceStep(
  stepIndex: number,
  generation: number,
  totalGenerations: number,
  spec: LightGridSpec,
  prev: Uint8Array | null,
  cur: Uint8Array,
): YardTraceStep {
  const { width, height } = spec;
  const { litCount, births, deaths } = measureGeneration(prev, cur, width, height);
  const cells = extractCompactCells(cur, width, height);
  return Object.freeze({ stepIndex, generation, totalGenerations, width, height, litCount, births, deaths, cells });
}

/** Simulates the yard light automaton and returns uniformly sampled generation snapshots. */
export function simulateYardLife(
  spec: LightGridSpec,
  generations: number,
  policy: CornerPolicy,
  maxSteps: number,
): readonly YardTraceStep[] {
  validateGenerations(generations);
  const sampled = sampleTraceIndices(generations + 1, validateMaxSteps(maxSteps, maxSteps));
  let cur: Uint8Array = createPaddedGrid(spec);
  let next: Uint8Array = new Uint8Array(cur.length);
  policy.apply(cur, spec.width, spec.height);

  const steps: YardTraceStep[] = [];
  let cursor = 0;
  if (sampled[cursor] === 0) {
    steps.push(buildTraceStep(cursor, 0, generations, spec, null, cur));
    cursor += 1;
  }
  for (let g = 1; g <= generations; g += 1) {
    stepPaddedGrid(cur, next, spec, policy);
    if (cursor < sampled.length && sampled[cursor] === g) {
      steps.push(buildTraceStep(cursor, g, generations, spec, cur, next));
      cursor += 1;
    }
    [cur, next] = [next, cur];
  }
  return Object.freeze(steps);
}

/** Fast zero-snapshot runner returning the final lit-cell count after `generations` steps. */
export function countLitAfterGenerations(
  spec: LightGridSpec,
  generations: number,
  policy: CornerPolicy,
): number {
  validateGenerations(generations);
  let cur: Uint8Array = createPaddedGrid(spec);
  let next: Uint8Array = new Uint8Array(cur.length);
  policy.apply(cur, spec.width, spec.height);
  for (let g = 1; g <= generations; g += 1) {
    stepPaddedGrid(cur, next, spec, policy);
    [cur, next] = [next, cur];
  }
  return measureGeneration(null, cur, spec.width, spec.height).litCount;
}
