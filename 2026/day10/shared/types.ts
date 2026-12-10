export type CellChar = '.' | '#' | '@' | 'S';
export type Direction = 'U' | 'D' | 'L' | 'R';

export const DIRECTIONS: readonly Direction[] = Object.freeze(['U', 'D', 'L', 'R']);

export const DIR_DELTA: Readonly<Record<Direction, readonly [number, number]>> = Object.freeze({
  U: Object.freeze([-1, 0] as const),
  D: Object.freeze([1, 0] as const),
  L: Object.freeze([0, -1] as const),
  R: Object.freeze([0, 1] as const),
});

const VALID_CELLS: Readonly<Record<string, true>> = Object.freeze({
  '.': true,
  '#': true,
  '@': true,
  S: true,
});

/** Returns `true` when `ch` is a valid Icy Expanse map cell token. */
export function isCellChar(ch: string): ch is CellChar {
  return Object.hasOwn(VALID_CELLS, ch);
}

/** Single collision-free state snapshot inside an expanse region schedule. */
export interface RobotFrame {
  readonly positions: readonly number[];
  readonly actionLabel: string;
}

/** Routing result for a single isolated expanse region. */
export interface RegionPlan {
  readonly regionIndex: number;
  readonly minInstructions: bigint;
  readonly frames: readonly RobotFrame[];
}

/** Complete multi-region expanse routing solution and product score. */
export interface ExpansePlan {
  readonly regions: readonly RegionPlan[];
  readonly answer: bigint;
}

/** Sampled visualization frame across expanse regions. */
export interface ExpanseTraceStep {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly regionIndex: number;
  readonly regionCount: number;
  readonly regionInstruction: number;
  readonly regionTotalInstructions: number;
  readonly actionLabel: string;
  readonly positions: readonly number[];
  readonly productSoFar: bigint;
}
