import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseLightInstructions } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  PREVIEW_SIZE,
  type LightControlPolicy,
  type LightGridFrame,
  type LightGridInput,
  type LightInstruction,
} from './types';

export { BINARY_LIGHT_POLICY, BRIGHTNESS_LIGHT_POLICY } from './policies';

function applyInstruction(
  grid: Uint16Array,
  inst: LightInstruction,
  gridSize: number,
  policy: LightControlPolicy,
): void {
  if (inst.x2 >= gridSize || inst.y2 >= gridSize) {
    throw new RangeError(`Instruction "${inst.text}" exceeds gridSize ${gridSize}`);
  }
  for (let y = inst.y1; y <= inst.y2; y += 1) {
    policy.applyRow(grid, y * gridSize, inst.x1, inst.x2, inst.action);
  }
}

function sumGrid(grid: Uint16Array): number {
  let total = 0;
  for (let i = 0; i < grid.length; i += 1) total += grid[i]!;
  return total;
}

function measureBlock(
  grid: Uint16Array,
  gridSize: number,
  xStart: number,
  xEnd: number,
  yStart: number,
  yEnd: number,
): readonly [number, number] {
  let sum = 0;
  let max = 0;
  for (let y = yStart; y < yEnd; y += 1) {
    const rowOffset = y * gridSize;
    for (let x = xStart; x < xEnd; x += 1) {
      const value = grid[rowOffset + x]!;
      sum += value;
      if (value > max) max = value;
    }
  }
  return [sum, max];
}

export interface GridDownsample {
  readonly preview: Float32Array;
  readonly totalValue: number;
  readonly maxCellValue: number;
}

/** Computes exact total, max cell value, and block-averaged preview cells in one pass. */
export function downsampleGrid(grid: Uint16Array, gridSize: number, previewSize: number): GridDownsample {
  const preview = new Float32Array(previewSize * previewSize);
  let totalValue = 0;
  let maxCellValue = 0;

  for (let py = 0; py < previewSize; py += 1) {
    const yStart = Math.floor((py * gridSize) / previewSize);
    const yEnd = Math.floor(((py + 1) * gridSize) / previewSize);
    for (let px = 0; px < previewSize; px += 1) {
      const xStart = Math.floor((px * gridSize) / previewSize);
      const xEnd = Math.floor(((px + 1) * gridSize) / previewSize);
      const [sum, max] = measureBlock(grid, gridSize, xStart, xEnd, yStart, yEnd);
      preview[py * previewSize + px] = sum / ((yEnd - yStart) * (xEnd - xStart));
      totalValue += sum;
      if (max > maxCellValue) maxCellValue = max;
    }
  }

  return Object.freeze({ preview, totalValue, maxCellValue });
}

function buildFrame(
  stepIndex: number,
  instructionIndex: number | null,
  totalInstructions: number,
  currentInstruction: LightInstruction | null,
  grid: Uint16Array,
  gridSize: number,
  previewSize: number,
): LightGridFrame {
  const summary = downsampleGrid(grid, gridSize, previewSize);
  return Object.freeze({
    stepIndex,
    instructionIndex,
    totalInstructions,
    currentInstruction,
    totalValue: summary.totalValue,
    maxCellValue: summary.maxCellValue,
    previewCells: summary.preview,
    previewSize,
    gridSize,
  });
}

/** Policy-parameterized solver and bounded trace generator for AoC 2015 Day 6. */
export class LightGridSolver implements PuzzleSolver<LightGridInput, string, LightGridFrame> {
  constructor(
    readonly policy: LightControlPolicy,
    readonly gridSize: number,
  ) {
    if (!Number.isInteger(gridSize) || gridSize < 1) {
      throw new RangeError(`gridSize must be a positive integer, got ${gridSize}`);
    }
  }

  parse(raw: string): LightGridInput {
    return parseLightInstructions(raw);
  }

  solve(input: LightGridInput): string {
    const grid = new Uint16Array(this.gridSize * this.gridSize);
    for (const inst of input.instructions) {
      applyInstruction(grid, inst, this.gridSize, this.policy);
    }
    return String(sumGrid(grid));
  }

  trace(input: LightGridInput, options?: TraceOptions): readonly LightGridFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const totalInstructions = input.instructions.length;
    const sampled = sampleTraceIndices(totalInstructions + 1, maxSteps);
    const previewSize = Math.min(PREVIEW_SIZE, this.gridSize);
    const grid = new Uint16Array(this.gridSize * this.gridSize);
    const frames: LightGridFrame[] = [];
    let cursor = 0;

    if (sampled[cursor] === 0) {
      frames.push(buildFrame(0, null, totalInstructions, null, grid, this.gridSize, previewSize));
      cursor += 1;
    }
    for (let i = 0; i < totalInstructions; i += 1) {
      const inst = input.instructions[i]!;
      applyInstruction(grid, inst, this.gridSize, this.policy);
      if (sampled[cursor] === i + 1) {
        frames.push(buildFrame(cursor, i, totalInstructions, inst, grid, this.gridSize, previewSize));
        cursor += 1;
      }
    }
    return Object.freeze(frames);
  }
}
