export type PipeChar = '|' | '-' | 'F' | '7' | 'L' | 'J';
export type TileChar = PipeChar | '#' | '.';
export type EdgeState = -1 | 0 | 1;

export const EDGE_BLOCKED: EdgeState = -1;
export const EDGE_UNKNOWN: EdgeState = 0;
export const EDGE_CONNECT: EdgeState = 1;

/** Directional connection bitmasks (`N=1, E=2, S=4, W=8`) for each trace shape. */
export const PIPE_MASK: Readonly<Record<PipeChar, number>> = Object.freeze({
  '|': 5,
  '-': 10,
  F: 6,
  '7': 12,
  L: 3,
  J: 9,
});

/** Reverse lookup from 4-bit directional connection mask to canonical trace glyph. */
export const MASK_TO_PIPE: Readonly<Record<number, PipeChar>> = Object.freeze({
  5: '|',
  10: '-',
  6: 'F',
  12: '7',
  3: 'L',
  9: 'J',
});

/** Base PCB print duration in microseconds for each trace glyph. */
export const BASE_PRINT_TIME: Readonly<Record<PipeChar, bigint>> = Object.freeze({
  '|': 2n,
  '-': 3n,
  F: 5n,
  '7': 7n,
  L: 11n,
  J: 13n,
});

/** Returns `true` when `ch` is one of the six valid two-way trace glyphs. */
export function isPipeChar(ch: string): ch is PipeChar {
  return Object.hasOwn(PIPE_MASK, ch);
}

/** Computes exact BigInt print time (`base * (1 + row + 1000 * col)`) for a trace tile. */
export function tilePrintTime(pipe: PipeChar, row: number, col: number): bigint {
  return BASE_PRINT_TIME[pipe] * (1n + BigInt(row) + 1000n * BigInt(col));
}

/** Single tile resolved during constraint deduction. */
export interface DeducedCell {
  readonly index: number;
  readonly row: number;
  readonly col: number;
  readonly tile: PipeChar;
}

/** Batch of tiles resolved together in one wave. */
export interface DeductionWave {
  readonly waveIndex: number;
  readonly cells: readonly DeducedCell[];
}

/** Immutable deduction output across all waves plus total print time. */
export interface DeductionResult {
  readonly tiles: readonly TileChar[];
  readonly waves: readonly DeductionWave[];
  readonly totalPrintTime: bigint;
}

/** Sampled wave snapshot consumed by interactive PCB visualizers. */
export interface MainboardTraceStep {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly waveNumber: number;
  readonly totalWaves: number;
  readonly tiles: readonly TileChar[];
  readonly activeCells: readonly number[];
  readonly newlyDeducedCount: number;
  readonly knownCount: number;
  readonly totalTraceTiles: number;
  readonly printTimeSoFar: bigint;
  readonly width: number;
  readonly height: number;
}
