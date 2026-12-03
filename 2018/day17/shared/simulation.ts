import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import type { ReservoirPolicy } from './policy';
import {
  CELL_CLAY, CELL_FLOW, CELL_REST, CELL_SAND, GroundScan, ReservoirResult,
  ReservoirTraceFrame, SPRING_X, SPRING_Y, type CellKind,
} from './types';

interface TraceCollector {
  readonly scan: GroundScan;
  readonly sampled: readonly number[];
  readonly frames: ReservoirTraceFrame[];
  readonly finalAnswer: number;
  cursor: number;
}

function isSolid(cell: number): boolean {
  return cell === CELL_CLAY || cell === CELL_REST;
}

function cellAt(grid: Uint8Array, scan: GroundScan, x: number, y: number): number {
  return grid[y * scan.width + (x - scan.minX)]!;
}

function countWater(grid: Uint8Array, scan: GroundScan): { readonly settled: number; readonly flowing: number } {
  let settled = 0;
  let flowing = 0;
  const { minX, maxX, minY, maxY, width } = scan;
  for (let y = minY; y <= maxY; y += 1) {
    const rowOffset = y * width - minX;
    for (let x = minX; x <= maxX; x += 1) {
      const cell = grid[rowOffset + x]!;
      if (cell === CELL_REST) settled += 1;
      else if (cell === CELL_FLOW) flowing += 1;
    }
  }
  return { settled, flowing };
}

function fallColumn(grid: Uint8Array, scan: GroundScan, sx: number, startY: number): number {
  let y = startY;
  while (true) {
    grid[y * scan.width + (sx - scan.minX)] = CELL_FLOW;
    if (y === scan.maxY) return -1 - y;
    const below = cellAt(grid, scan, sx, y + 1);
    if (below === CELL_SAND) {
      y += 1;
      continue;
    }
    return below === CELL_FLOW ? -1 - y : y;
  }
}

function scanEdge(
  grid: Uint8Array, scan: GroundScan, startX: number, y: number, step: -1 | 1,
): { readonly x: number; readonly bounded: boolean } {
  let x = startX;
  while (isSolid(cellAt(grid, scan, x, y + 1)) && cellAt(grid, scan, x + step, y) !== CELL_CLAY) {
    x += step;
  }
  const bounded = isSolid(cellAt(grid, scan, x, y + 1)) && cellAt(grid, scan, x + step, y) === CELL_CLAY;
  return { x, bounded };
}

function fillSpan(grid: Uint8Array, scan: GroundScan, lx: number, rx: number, y: number, kind: CellKind): void {
  const rowOffset = y * scan.width - scan.minX;
  for (let x = lx; x <= rx; x += 1) grid[rowOffset + x] = kind;
}

function spreadAndRise(grid: Uint8Array, scan: GroundScan, sx: number, startY: number, stack: number[]): number {
  let cy = startY;
  while (cy >= 0) {
    const left = scanEdge(grid, scan, sx, cy, -1);
    const right = scanEdge(grid, scan, sx, cy, 1);
    const bounded = left.bounded && right.bounded;
    fillSpan(grid, scan, left.x, right.x, cy, bounded ? CELL_REST : CELL_FLOW);
    if (bounded) {
      cy -= 1;
      continue;
    }
    if (!left.bounded && cellAt(grid, scan, left.x, cy + 1) === CELL_SAND) stack.push(left.x, cy + 1);
    if (!right.bounded && cellAt(grid, scan, right.x, cy + 1) === CELL_SAND) stack.push(right.x, cy + 1);
    return cy;
  }
  return 0;
}

function recordTraceSample(collector: TraceCollector, stepIndex: number, activeY: number, grid: Uint8Array): void {
  if (collector.sampled[collector.cursor] !== stepIndex) return;
  const counts = countWater(grid, collector.scan);
  const totalFrames = collector.sampled.length;
  const targetAnswer = collector.cursor === totalFrames - 1 ? collector.finalAnswer : null;
  collector.frames.push(
    new ReservoirTraceFrame(
      collector.cursor, totalFrames, activeY, collector.scan, grid.slice(),
      counts.settled, counts.flowing, targetAnswer,
    ),
  );
  collector.cursor += 1;
}

function runSimulation(scan: GroundScan, collector: TraceCollector | null): { readonly grid: Uint8Array; readonly steps: number } {
  const grid = scan.buildGrid();
  const stack: number[] = [SPRING_X, SPRING_Y];
  let steps = 0;

  while (stack.length > 0) {
    const sy = stack.pop()!;
    const sx = stack.pop()!;
    if (isSolid(cellAt(grid, scan, sx, sy))) continue;
    const fallOutcome = fallColumn(grid, scan, sx, sy);
    const activeY = fallOutcome < 0 ? -1 - fallOutcome : spreadAndRise(grid, scan, sx, fallOutcome, stack);
    if (collector !== null) recordTraceSample(collector, steps, activeY, grid);
    steps += 1;
  }

  return { grid, steps };
}

/** Runs iterative stack-based water flow simulation for a parsed `GroundScan`. */
export function simulateReservoir(scan: GroundScan): ReservoirResult {
  const { grid } = runSimulation(scan, null);
  const counts = countWater(grid, scan);
  return new ReservoirResult(scan, grid, counts.settled, counts.flowing);
}

/** Generates up to `maxSteps` bounded water-flow trace frames for playback. */
export function traceReservoir(scan: GroundScan, policy: ReservoirPolicy, maxSteps: number): readonly ReservoirTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, maxSteps);
  const { grid: finalGrid, steps } = runSimulation(scan, null);
  const counts = countWater(finalGrid, scan);
  const finalResult = new ReservoirResult(scan, finalGrid, counts.settled, counts.flowing);
  const finalAnswer = policy.extractAnswer(finalResult);
  const sampled = sampleTraceIndices(steps, limit);

  if (sampled.length === 0) {
    return Object.freeze([
      new ReservoirTraceFrame(0, 1, SPRING_Y, scan, finalGrid, counts.settled, counts.flowing, finalAnswer),
    ]);
  }

  const collector: TraceCollector = { scan, sampled, frames: [], finalAnswer, cursor: 0 };
  runSimulation(scan, collector);
  return Object.freeze(collector.frames);
}
