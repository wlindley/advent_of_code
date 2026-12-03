import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseKeypadLines } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS, type KeypadLayout, type KeypadMode,
  type KeypadPos, type KeypadTraceFrame, type MoveDir,
} from './types';

const MOVE_DELTAS: Record<MoveDir, readonly [number, number]> = {
  U: [-1, 0], D: [1, 0], L: [0, -1], R: [0, 1],
};

function freezeLayout(
  mode: KeypadMode,
  cells: readonly (readonly (string | null)[])[],
  startPos: KeypadPos,
): KeypadLayout {
  const frozenRows = Object.freeze(cells.map((row) => Object.freeze([...row])));
  return Object.freeze({
    mode,
    rows: frozenRows.length,
    cols: frozenRows[0]!.length,
    cells: frozenRows,
    startPos: Object.freeze({ ...startPos }),
  });
}

export const STANDARD_KEYPAD: KeypadLayout = freezeLayout(
  'standard-3x3',
  [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9']],
  { row: 1, col: 1 },
);

export const DIAMOND_KEYPAD: KeypadLayout = freezeLayout(
  'diamond-5x5',
  [
    [null, null, '1', null, null],
    [null, '2', '3', '4', null],
    ['5', '6', '7', '8', '9'],
    [null, 'A', 'B', 'C', null],
    [null, null, 'D', null, null],
  ],
  { row: 2, col: 0 },
);

interface StepSnapshot {
  readonly lineIndex: number;
  readonly moveIndex: number;
  readonly lastMove: MoveDir | null;
  readonly wasBlocked: boolean;
  readonly pos: KeypadPos;
  readonly key: string;
  readonly codeSoFar: string;
  readonly justPressed: boolean;
}

function tryStep(
  pos: KeypadPos,
  dir: MoveDir,
  layout: KeypadLayout,
): { readonly pos: KeypadPos; readonly wasBlocked: boolean } {
  const [dr, dc] = MOVE_DELTAS[dir];
  const row = pos.row + dr;
  const col = pos.col + dc;
  const outOfBounds = row < 0 || row >= layout.rows || col < 0 || col >= layout.cols;
  if (outOfBounds || layout.cells[row]![col] === null) {
    return { pos, wasBlocked: true };
  }
  return { pos: Object.freeze({ row, col }), wasBlocked: false };
}

/** Decodes a bathroom code by walking each instruction line on `layout` from its start key. */
export function decodeBathroomCode(lines: readonly (readonly MoveDir[])[], layout: KeypadLayout): string {
  let pos = layout.startPos;
  let code = '';
  for (let li = 0; li < lines.length; li += 1) {
    const line = lines[li]!;
    for (let mi = 0; mi < line.length; mi += 1) {
      pos = tryStep(pos, line[mi]!, layout).pos;
    }
    code += layout.cells[pos.row]![pos.col]!;
  }
  return code;
}

function appendLineSnapshots(
  snapshots: StepSnapshot[],
  line: readonly MoveDir[],
  lineIndex: number,
  layout: KeypadLayout,
): void {
  let { pos, codeSoFar } = snapshots[snapshots.length - 1]!;
  for (let mi = 0; mi < line.length; mi += 1) {
    const dir = line[mi]!;
    const moved = tryStep(pos, dir, layout);
    pos = moved.pos;
    const key = layout.cells[pos.row]![pos.col]!;
    const justPressed = mi === line.length - 1;
    if (justPressed) codeSoFar += key;
    snapshots.push(Object.freeze({
      lineIndex, moveIndex: mi, lastMove: dir, wasBlocked: moved.wasBlocked,
      pos, key, codeSoFar, justPressed,
    }));
  }
}

function collectSnapshots(
  lines: readonly (readonly MoveDir[])[],
  layout: KeypadLayout,
): readonly StepSnapshot[] {
  const pos = layout.startPos;
  const snapshots: StepSnapshot[] = [
    Object.freeze({
      lineIndex: -1, moveIndex: -1, lastMove: null, wasBlocked: false,
      pos, key: layout.cells[pos.row]![pos.col]!, codeSoFar: '', justPressed: false,
    }),
  ];
  for (let li = 0; li < lines.length; li += 1) {
    appendLineSnapshots(snapshots, lines[li]!, li, layout);
  }
  return snapshots;
}

function formatSummary(step: number, totalSteps: number, snap: StepSnapshot): string {
  if (snap.lineIndex < 0) {
    return `Start on key ${snap.key} (${snap.pos.row}, ${snap.pos.col})`;
  }
  const blocked = snap.wasBlocked ? ' (blocked)' : '';
  const action = snap.justPressed ? `press ${snap.key} (code: ${snap.codeSoFar})` : snap.key;
  return `[${step}/${totalSteps}] L${snap.lineIndex + 1}:${snap.lastMove}${blocked} -> ${action}`;
}

function buildTraceFrames(
  snapshots: readonly StepSnapshot[],
  layout: KeypadLayout,
  maxSteps: number,
): readonly KeypadTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const totalSteps = snapshots.length - 1;
  const sampled = sampleTraceIndices(snapshots.length, limit);
  const frames: KeypadTraceFrame[] = [];
  for (const idx of sampled) {
    const snap = snapshots[idx]!;
    frames.push(Object.freeze({
      step: idx, totalSteps, mode: layout.mode, layout,
      lineIndex: snap.lineIndex, moveIndex: snap.moveIndex,
      lastMove: snap.lastMove, wasBlocked: snap.wasBlocked,
      currentPos: snap.pos, currentKey: snap.key,
      codeSoFar: snap.codeSoFar, justPressed: snap.justPressed,
      summary: formatSummary(idx, totalSteps, snap),
    }));
  }
  return Object.freeze(frames);
}

/** Reusable Advent of Code 2016 Day 2 solver parameterized by keypad layout. */
export class BathroomSecuritySolver
  implements Required<PuzzleSolver<readonly (readonly MoveDir[])[], string, KeypadTraceFrame>>
{
  private readonly layout: KeypadLayout;

  constructor(layout: KeypadLayout) {
    this.layout = layout;
  }

  get mode(): KeypadMode { return this.layout.mode; }
  parse(raw: string): readonly (readonly MoveDir[])[] { return parseKeypadLines(raw); }
  solve(lines: readonly (readonly MoveDir[])[]): string { return decodeBathroomCode(lines, this.layout); }

  trace(lines: readonly (readonly MoveDir[])[], options?: TraceOptions): readonly KeypadTraceFrame[] {
    const maxSteps = options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps;
    return buildTraceFrames(collectSnapshots(lines, this.layout), this.layout, maxSteps);
  }
}
