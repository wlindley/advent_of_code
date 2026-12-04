import {
  popcount32, sampleTraceIndices, validateMaxSteps,
  type PuzzleSolver, type TraceOptions,
} from '../../../shared/core';
import { parseTrapFloor } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS, WINDOW_ROWS,
  type TrapFloorFrame, type TrapFloorInput,
} from './types';

interface TraceWindow { startRow: number; lastRow: number; rows: string[]; }
interface RowBuffers { cur: Uint32Array; next: Uint32Array; }

function lastWordBitMask(width: number): number {
  const rem = width & 31;
  return rem === 0 ? 0xffffffff : 0xffffffff >>> (32 - rem);
}

function countPackedTraps(words: Uint32Array): number {
  let traps = 0;
  for (let w = 0; w < words.length; w += 1) traps += popcount32(words[w]!);
  return traps;
}

/** Packs a `.`/`^` row string into a little-endian `Uint32Array` bitset (`1` = `^` trap). */
export function packRow(row: string): Uint32Array {
  const words = new Uint32Array(Math.ceil(row.length / 32));
  for (let i = 0; i < row.length; i += 1) {
    if (row.charCodeAt(i) === 94) words[i >>> 5]! |= 1 << (i & 31);
  }
  return words;
}

/** Unpacks a packed `Uint32Array` bitset back into a `.`/`^` string of length `width`. */
export function unpackRow(words: Uint32Array, width: number): string {
  const chars = new Array<string>(width);
  for (let i = 0; i < width; i += 1) {
    chars[i] = ((words[i >>> 5]! >>> (i & 31)) & 1) === 1 ? '^' : '.';
  }
  return chars.join('');
}

/** Advances one Rule 90 (`left !== right`) row in-place and returns its trap count. */
export function advanceRow(prev: Uint32Array, next: Uint32Array, lastWordMask: number): number {
  const len = prev.length;
  let traps = 0;
  for (let w = 0; w < len; w += 1) {
    const cur = prev[w]!;
    const left = (cur << 1) | (w > 0 ? prev[w - 1]! >>> 31 : 0);
    const right = (cur >>> 1) | (w + 1 < len ? (prev[w + 1]! & 1) << 31 : 0);
    const raw = (left ^ right) >>> 0;
    const word = w + 1 === len ? (raw & lastWordMask) >>> 0 : raw;
    next[w] = word;
    traps += popcount32(word);
  }
  return traps;
}

function solveTotalSafeTiles(input: TrapFloorInput, rowCount: number): number {
  let cur = packRow(input.initialRow);
  let next: Uint32Array = new Uint32Array(cur.length);
  const mask = lastWordBitMask(input.width);
  let safeCount = input.width - countPackedTraps(cur);
  for (let r = 1; r < rowCount; r += 1) {
    safeCount += input.width - advanceRow(cur, next, mask);
    const tmp = cur;
    cur = next;
    next = tmp;
  }
  return safeCount;
}

function pushWindowRow(win: TraceWindow, rowIndex: number, rowStr: string): void {
  if (win.lastRow !== rowIndex - 1) {
    win.rows = [];
    win.startRow = rowIndex;
  } else if (win.rows.length === WINDOW_ROWS) {
    win.rows.shift();
    win.startRow += 1;
  }
  win.rows.push(rowStr);
  win.lastRow = rowIndex;
}

function createFrame(
  rowIndex: number, totalRows: number, currentRow: string, win: TraceWindow,
  rowSafeCount: number, rowTrapCount: number, cumulativeSafeCount: number, cumulativeTrapCount: number,
): TrapFloorFrame {
  return Object.freeze({
    rowIndex, totalRows, currentRow,
    windowStartRow: win.startRow, windowRows: Object.freeze(win.rows.slice()),
    rowSafeCount, rowTrapCount, cumulativeSafeCount, cumulativeTrapCount,
  });
}

function advanceTraceRow(rowIndex: number, buffers: RowBuffers, mask: number): number {
  if (rowIndex === 0) return countPackedTraps(buffers.cur);
  const traps = advanceRow(buffers.cur, buffers.next, mask);
  const tmp = buffers.cur;
  buffers.cur = buffers.next;
  buffers.next = tmp;
  return traps;
}

function buildTraceFrames(
  input: TrapFloorInput, rowCount: number, sampled: readonly number[],
): readonly TrapFloorFrame[] {
  const initial = packRow(input.initialRow);
  const buffers: RowBuffers = { cur: initial, next: new Uint32Array(initial.length) };
  const mask = lastWordBitMask(input.width);
  const win: TraceWindow = { startRow: 0, lastRow: -1, rows: [] };
  const frames: TrapFloorFrame[] = [];
  let samplePos = 0;
  let cumulativeSafe = 0;
  let cumulativeTrap = 0;

  for (let r = 0; r < rowCount; r += 1) {
    const rowTrapCount = advanceTraceRow(r, buffers, mask);
    const rowSafeCount = input.width - rowTrapCount;
    cumulativeSafe += rowSafeCount;
    cumulativeTrap += rowTrapCount;
    const nextSample = sampled[samplePos]!;
    if (r + WINDOW_ROWS > nextSample) {
      const rowStr = unpackRow(buffers.cur, input.width);
      pushWindowRow(win, r, rowStr);
      if (r === nextSample) {
        frames.push(createFrame(r, rowCount, rowStr, win, rowSafeCount, rowTrapCount, cumulativeSafe, cumulativeTrap));
        samplePos += 1;
      }
    }
  }
  return Object.freeze(frames);
}

/** Bitset-packed Rule 90 cellular automaton solver for AoC 2016 Day 18. */
export class TrapFloorSolver implements PuzzleSolver<TrapFloorInput, string, TrapFloorFrame> {
  readonly rowCount: number;

  constructor(rowCount: number) {
    if (!Number.isInteger(rowCount) || rowCount < 1) {
      throw new RangeError(`rowCount must be a positive integer, got ${rowCount}`);
    }
    this.rowCount = rowCount;
  }

  parse(raw: string): TrapFloorInput { return parseTrapFloor(raw); }
  solve(input: TrapFloorInput): string { return String(solveTotalSafeTiles(input, this.rowCount)); }

  trace(input: TrapFloorInput, options?: TraceOptions): readonly TrapFloorFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return buildTraceFrames(input, this.rowCount, sampleTraceIndices(this.rowCount, limit));
  }
}
