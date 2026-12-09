import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { computeBoardPrintTime, parseMainboard, type MainboardGrid } from './board';
import { propagateLocalDegrees } from './constraints';
import {
  isPipeChar,
  type DeductionResult,
  type DeductionWave,
  type MainboardTraceStep,
  type TileChar,
} from './types';

export const DEFAULT_MAX_TRACE_STEPS = 48;

/** Polymorphic deduction strategy for mainboard trace reconstruction. */
export interface MainboardDeductionPolicy {
  readonly metricLabel: string;
  deduce(board: MainboardGrid): DeductionResult;
}

/** Part 1 policy: strictly local degree-2 edge constraint propagation. */
export const LOCAL_DEGREE_POLICY: MainboardDeductionPolicy = Object.freeze({
  metricLabel: 'Print Time (µs)',
  deduce: propagateLocalDegrees,
});

function countKnownTiles(tiles: readonly TileChar[]): number {
  let count = 0;
  for (const ch of tiles) if (isPipeChar(ch)) count += 1;
  return count;
}

function buildWaveSnapshots(
  board: MainboardGrid,
  waves: readonly DeductionWave[],
): {
  readonly boards: readonly (readonly TileChar[])[];
  readonly activeSets: readonly (readonly number[])[];
} {
  const cur: TileChar[] = [...board.cells];
  const boards: (readonly TileChar[])[] = [Object.freeze([...cur])];
  const activeSets: (readonly number[])[] = [Object.freeze([])];

  for (const wave of waves) {
    const active: number[] = [];
    for (const cell of wave.cells) {
      cur[cell.index] = cell.tile;
      active.push(cell.index);
    }
    boards.push(Object.freeze([...cur]));
    activeSets.push(Object.freeze(active));
  }
  return { boards, activeSets };
}

/** Builds endpoint-preserving trace snapshots across deduction waves. */
export function buildDeductionTrace(
  board: MainboardGrid, result: DeductionResult, maxSteps: number,
): readonly MainboardTraceStep[] {
  const { boards, activeSets } = buildWaveSnapshots(board, result.waves);
  const indices = sampleTraceIndices(boards.length, maxSteps);
  const totalTraceTiles = board.cellCount - board.obstructionCount;
  const totalWaves = result.waves.length;
  const steps = indices.map((waveNumber, stepIndex) => {
    const tiles = boards[waveNumber]!;
    const activeCells = activeSets[waveNumber]!;
    return Object.freeze({
      stepIndex, totalSteps: indices.length, waveNumber, totalWaves,
      tiles, activeCells, newlyDeducedCount: activeCells.length,
      knownCount: countKnownTiles(tiles), totalTraceTiles,
      printTimeSoFar: computeBoardPrintTime(tiles, board.width, board.height),
      width: board.width, height: board.height,
    });
  });
  return Object.freeze(steps);
}

/** Policy-driven solver for 2026 Day 9 PCB trace deduction. */
export class MainboardSolver
  implements Required<PuzzleSolver<MainboardGrid, bigint, MainboardTraceStep>>
{
  private readonly policy: MainboardDeductionPolicy;

  constructor(policy: MainboardDeductionPolicy) {
    this.policy = policy;
    Object.freeze(this);
  }

  parse(raw: string): MainboardGrid {
    return parseMainboard(raw);
  }

  solve(board: MainboardGrid): bigint {
    return this.policy.deduce(board).totalPrintTime;
  }

  trace(board: MainboardGrid, options?: TraceOptions): readonly MainboardTraceStep[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const result = this.policy.deduce(board);
    return buildDeductionTrace(board, result, maxSteps);
  }
}
