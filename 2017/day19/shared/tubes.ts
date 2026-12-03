import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseTubeDiagram } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type TubeDiagram,
  type TubeDir,
  type TubeMode,
  type TubePoint,
  type TubeTraceFrame,
  type TubeWalkResult,
} from './types';

const DELTA_ROW: Readonly<Record<TubeDir, number>> = { up: -1, down: 1, left: 0, right: 0 };
const DELTA_COL: Readonly<Record<TubeDir, number>> = { up: 0, down: 0, left: -1, right: 1 };
const PERP_DIRS: Readonly<Record<TubeDir, readonly [TubeDir, TubeDir]>> = {
  up: ['left', 'right'],
  down: ['left', 'right'],
  left: ['up', 'down'],
  right: ['up', 'down'],
};

function isTrackCell(diagram: TubeDiagram, row: number, col: number): boolean {
  return (
    row >= 0 &&
    row < diagram.rows &&
    col >= 0 &&
    col < diagram.cols &&
    diagram.grid[row]![col] !== ' '
  );
}

function findTurnDirection(
  diagram: TubeDiagram,
  row: number,
  col: number,
  dir: TubeDir,
): TubeDir | null {
  const [d0, d1] = PERP_DIRS[dir];
  const ok0 = isTrackCell(diagram, row + DELTA_ROW[d0], col + DELTA_COL[d0]);
  const ok1 = isTrackCell(diagram, row + DELTA_ROW[d1], col + DELTA_COL[d1]);
  if (ok0 && ok1) {
    throw new Error(`Ambiguous corner at (${row}, ${col})`);
  }
  if (ok0) return d0;
  if (ok1) return d1;
  return null;
}

/** Walks the routing diagram from the unique top entry pipe until the path terminates. */
export function walkTubes(diagram: TubeDiagram): TubeWalkResult {
  const path: TubePoint[] = [];
  const letters: string[] = [];
  const cycleLimit = diagram.rows * diagram.cols * 4;
  let row = 0;
  let col = diagram.startCol;
  let dir: TubeDir = 'down';

  while (true) {
    path.push(Object.freeze({ row, col }));
    if (path.length > cycleLimit) {
      throw new Error('Tube path exceeded cycle step limit');
    }
    const ch = diagram.grid[row]![col]!;
    if (ch >= 'A' && ch <= 'Z') letters.push(ch);
    if (ch === '+') {
      const nextDir = findTurnDirection(diagram, row, col, dir);
      if (nextDir === null) break;
      dir = nextDir;
    }
    const nextRow = row + DELTA_ROW[dir];
    const nextCol = col + DELTA_COL[dir];
    if (!isTrackCell(diagram, nextRow, nextCol)) break;
    row = nextRow;
    col = nextCol;
  }

  return Object.freeze({
    letters: letters.join(''),
    totalSteps: path.length,
    path: Object.freeze(path),
  });
}

export interface TubeMetricPolicy<TAnswer extends string | number> {
  readonly mode: TubeMode;
  evaluate(result: TubeWalkResult): TAnswer;
  formatSummary(stepsSoFar: number, lettersSoFar: string, totalSteps: number): string;
}

export const LETTERS_POLICY: TubeMetricPolicy<string> = {
  mode: 'letters',
  evaluate: (result) => result.letters,
  formatSummary: (stepsSoFar, lettersSoFar, totalSteps) =>
    `Step ${stepsSoFar}/${totalSteps} — Collected: ${lettersSoFar.length > 0 ? lettersSoFar : 'none'}`,
};

export const STEP_COUNT_POLICY: TubeMetricPolicy<number> = {
  mode: 'steps',
  evaluate: (result) => result.totalSteps,
  formatSummary: (stepsSoFar, lettersSoFar, totalSteps) =>
    `Step ${stepsSoFar}/${totalSteps} — Letters: ${lettersSoFar.length > 0 ? lettersSoFar : 'none'}`,
};

function buildPrefixLetters(diagram: TubeDiagram, path: readonly TubePoint[]): readonly string[] {
  const prefix: string[] = [];
  let acc = '';
  for (let i = 0; i < path.length; i += 1) {
    const pt = path[i]!;
    const ch = diagram.grid[pt.row]![pt.col]!;
    if (ch >= 'A' && ch <= 'Z') acc += ch;
    prefix.push(acc);
  }
  return prefix;
}

function directionAt(path: readonly TubePoint[], index: number): TubeDir {
  if (index === 0) return 'down';
  const prev = path[index - 1]!;
  const curr = path[index]!;
  const dr = curr.row - prev.row;
  if (dr === -1) return 'up';
  if (dr === 1) return 'down';
  return curr.col - prev.col === -1 ? 'left' : 'right';
}

/** Policy-parameterized solver for AoC 2017 Day 19 ("A Series of Tubes"). */
export class TubesSolver<TAnswer extends string | number>
  implements PuzzleSolver<TubeDiagram, TAnswer, TubeTraceFrame>
{
  constructor(private readonly policy: TubeMetricPolicy<TAnswer>) {}

  get mode(): TubeMode {
    return this.policy.mode;
  }

  parse(raw: string): TubeDiagram {
    return parseTubeDiagram(raw);
  }

  solve(input: TubeDiagram): TAnswer {
    return this.policy.evaluate(walkTubes(input));
  }

  trace(input: TubeDiagram, options?: TraceOptions): readonly TubeTraceFrame[] {
    const maxStepsOpt = options === undefined ? undefined : options.maxSteps;
    const limit = validateMaxSteps(maxStepsOpt, DEFAULT_MAX_TRACE_STEPS);
    const result = walkTubes(input);
    const prefixLetters = buildPrefixLetters(input, result.path);
    const indices = sampleTraceIndices(result.path.length, limit);
    const frames = indices.map((pathIndex) => {
      const lettersSoFar = prefixLetters[pathIndex]!;
      const stepsSoFar = pathIndex + 1;
      return Object.freeze({
        step: stepsSoFar,
        totalSteps: result.totalSteps,
        mode: this.policy.mode,
        diagram: input,
        pathIndex,
        visitedPath: Object.freeze(result.path.slice(0, pathIndex + 1)),
        currentPos: result.path[pathIndex]!,
        direction: directionAt(result.path, pathIndex),
        lettersSoFar,
        stepsSoFar,
        summary: this.policy.formatSummary(stepsSoFar, lettersSoFar, result.totalSteps),
      });
    });
    return Object.freeze(frames);
  }
}
