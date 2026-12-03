export const DEFAULT_MAX_TICKS = 100_000;
export const DEFAULT_MAX_TRACE_STEPS = 300;

/** Cardinal cart heading: 0 = Up (^), 1 = Right (>), 2 = Down (v), 3 = Left (<). */
export type Direction = 0 | 1 | 2 | 3;

/** Next intersection turn state: 0 = Left, 1 = Straight, 2 = Right. */
export type TurnChoice = 0 | 1 | 2;

export type CartSimulationMode = 'first-crash' | 'last-survivor';

export interface CartPoint {
  readonly x: number;
  readonly y: number;
}

export interface CartSnapshot {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly dir: Direction;
  readonly nextTurn: TurnChoice;
  readonly alive: boolean;
}

/** Immutable parsed mine track grid and initial cart roster. */
export class TrackMap {
  readonly width: number;
  readonly rows: readonly string[];
  readonly initialCarts: readonly CartSnapshot[];

  constructor(width: number, rows: readonly string[], initialCarts: readonly CartSnapshot[]) {
    this.width = width;
    this.rows = Object.freeze([...rows]);
    this.initialCarts = Object.freeze([...initialCarts]);
    Object.freeze(this);
  }

  get height(): number {
    return this.rows.length;
  }

  get cartCount(): number {
    return this.initialCarts.length;
  }
}

export interface CartSimulationResult {
  readonly mode: CartSimulationMode;
  readonly ticksElapsed: number;
  readonly target: CartPoint;
  readonly crashes: readonly CartPoint[];
  readonly survivors: readonly CartSnapshot[];
}

export interface CartTraceFrame {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly tick: number;
  readonly mode: CartSimulationMode;
  readonly carts: readonly CartSnapshot[];
  readonly crashes: readonly CartPoint[];
  readonly target: CartPoint | null;
}
