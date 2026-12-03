import { sampleTraceIndices, validateMaxSteps, type TraceOptions } from '../../../shared/core';
import {
  CELL_EAST,
  CELL_EMPTY,
  CELL_SOUTH,
  SeafloorMap,
  type SeafloorStepResult,
  type SeafloorTraceFrame,
  type SimulationOptions,
  type SimulationResult,
  type StepMoveCounts,
} from './types';

export const DEFAULT_MAX_SIMULATION_STEPS = 100_000;
export const DEFAULT_MAX_TRACE_STEPS = 80;

interface WrapTables {
  readonly nextCol: Int32Array;
  readonly nextRowOffset: Int32Array;
}

function createWrapTables(width: number, height: number): WrapTables {
  const nextCol = new Int32Array(width);
  for (let c = 0; c < width; c += 1) nextCol[c] = (c + 1) % width;
  const nextRowOffset = new Int32Array(height);
  for (let r = 0; r < height; r += 1) nextRowOffset[r] = ((r + 1) % height) * width;
  return { nextCol, nextRowOffset };
}

function advanceEast(
  current: Uint8Array, scratch: Uint8Array, width: number, height: number, nextCol: Int32Array,
): number {
  scratch.set(current);
  let moved = 0;
  for (let r = 0; r < height; r += 1) {
    const rowOffset = r * width;
    for (let c = 0; c < width; c += 1) {
      const idx = rowOffset + c;
      if (current[idx] === CELL_EAST) {
        const target = rowOffset + nextCol[c]!;
        if (current[target] === CELL_EMPTY) {
          scratch[idx] = CELL_EMPTY;
          scratch[target] = CELL_EAST;
          moved += 1;
        }
      }
    }
  }
  return moved;
}

function advanceSouth(
  scratch: Uint8Array, current: Uint8Array, width: number, height: number, nextRowOffset: Int32Array,
): number {
  current.set(scratch);
  let moved = 0;
  for (let r = 0; r < height; r += 1) {
    const rowOffset = r * width;
    const nextOffset = nextRowOffset[r]!;
    for (let c = 0; c < width; c += 1) {
      const idx = rowOffset + c;
      if (scratch[idx] === CELL_SOUTH) {
        const target = nextOffset + c;
        if (scratch[target] === CELL_EMPTY) {
          current[idx] = CELL_EMPTY;
          current[target] = CELL_SOUTH;
          moved += 1;
        }
      }
    }
  }
  return moved;
}

function advanceInPlace(
  current: Uint8Array, scratch: Uint8Array, width: number, height: number, tables: WrapTables,
): StepMoveCounts {
  const eastMoved = advanceEast(current, scratch, width, height, tables.nextCol);
  const southMoved = advanceSouth(scratch, current, width, height, tables.nextRowOffset);
  return { eastMoved, southMoved };
}

/** Executes a single simultaneous east-then-south toroidal step on a `SeafloorMap`. */
export function stepSeafloor(map: SeafloorMap): SeafloorStepResult {
  const tables = createWrapTables(map.width, map.height);
  const current = map.copyCells();
  const scratch = new Uint8Array(current.length);
  const counts = advanceInPlace(current, scratch, map.width, map.height, tables);
  return { ...counts, map: new SeafloorMap(map.width, map.height, current) };
}

/** Simulates seafloor steps until no cucumber moves and returns the deadlock summary. */
export function simulateUntilDeadlock(map: SeafloorMap, options?: SimulationOptions): SimulationResult {
  const maxSteps = validateMaxSteps(options?.maxSimulationSteps, DEFAULT_MAX_SIMULATION_STEPS);
  const tables = createWrapTables(map.width, map.height);
  const current = map.copyCells();
  const scratch = new Uint8Array(current.length);
  let totalEastMoves = 0;
  let totalSouthMoves = 0;

  for (let step = 1; step <= maxSteps; step += 1) {
    const counts = advanceInPlace(current, scratch, map.width, map.height, tables);
    totalEastMoves += counts.eastMoved;
    totalSouthMoves += counts.southMoved;
    if (counts.eastMoved + counts.southMoved === 0) {
      return {
        deadlockStep: step,
        finalMap: new SeafloorMap(map.width, map.height, current),
        totalEastMoves,
        totalSouthMoves,
      };
    }
  }
  throw new RangeError(`Seafloor simulation did not reach deadlock within ${maxSteps} steps`);
}

/** Generates a bounded trace from step 0 through deadlock while preserving endpoints. */
export function traceSeafloorSimulation(
  map: SeafloorMap,
  options?: TraceOptions & SimulationOptions,
): readonly SeafloorTraceFrame[] {
  const maxTraceSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const { deadlockStep } = simulateUntilDeadlock(map, options);
  const indices = sampleTraceIndices(deadlockStep + 1, maxTraceSteps);
  const tables = createWrapTables(map.width, map.height);
  const current = map.copyCells();
  const scratch = new Uint8Array(current.length);
  const frames: SeafloorTraceFrame[] = [];
  let cursor = 0;

  if (indices[cursor] === 0) {
    frames.push({ step: 0, deadlockStep, eastMoved: 0, southMoved: 0, map });
    cursor += 1;
  }
  for (let step = 1; step <= deadlockStep; step += 1) {
    const { eastMoved, southMoved } = advanceInPlace(current, scratch, map.width, map.height, tables);
    if (indices[cursor] === step) {
      frames.push({ step, deadlockStep, eastMoved, southMoved, map: new SeafloorMap(map.width, map.height, current) });
      cursor += 1;
    }
  }
  return Object.freeze(frames);
}
