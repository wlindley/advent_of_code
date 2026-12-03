import { assertValidHexBounds, type HexBounds, type HexCoord } from './hex';

/** 0 = white, 1 = surviving black, 2 = born / flipped black, 3 = dying / flipped white. */
export type TileVisualState = 0 | 1 | 2 | 3;

export type LobbyTracePhase = 'flip' | 'exhibit';

export const DEFAULT_MAX_TRACE_STEPS = 101;

export interface LobbyTraceFrameInit {
  readonly phase: LobbyTracePhase;
  readonly step: number;
  readonly totalSteps: number;
  readonly focusTile: HexCoord | null;
  readonly snapshot: HexFloorSnapshot;
}

function countTileState(cells: Uint8Array, target: TileVisualState): number {
  let count = 0;
  for (const v of cells) {
    if (v === target) count += 1;
  }
  return count;
}

/** Immutable axial bounding-box snapshot of the lobby tile floor. */
export class HexFloorSnapshot {
  readonly bounds: HexBounds;
  readonly #cells: Uint8Array;

  constructor(bounds: HexBounds, cells: Uint8Array) {
    assertValidHexBounds(bounds);
    const width = bounds.maxQ - bounds.minQ + 1;
    const height = bounds.maxR - bounds.minR + 1;
    if (cells.length !== width * height) {
      throw new RangeError(`cells length (${cells.length}) must equal ${width * height}`);
    }
    this.bounds = Object.freeze({ ...bounds });
    this.#cells = Uint8Array.from(cells);
    Object.freeze(this);
  }

  get width(): number {
    return this.bounds.maxQ - this.bounds.minQ + 1;
  }

  get height(): number {
    return this.bounds.maxR - this.bounds.minR + 1;
  }

  get survivingCount(): number {
    return countTileState(this.#cells, 1);
  }

  get bornCount(): number {
    return countTileState(this.#cells, 2);
  }

  get dyingCount(): number {
    return countTileState(this.#cells, 3);
  }

  get blackCount(): number {
    return this.survivingCount + this.bornCount;
  }

  stateAt(q: number, r: number): TileVisualState {
    if (!Number.isInteger(q) || !Number.isInteger(r)) {
      throw new RangeError(`Tile coordinates must be integers, got (${q}, ${r})`);
    }
    if (q < this.bounds.minQ || q > this.bounds.maxQ || r < this.bounds.minR || r > this.bounds.maxR) {
      return 0;
    }
    return this.#cells[(r - this.bounds.minR) * this.width + (q - this.bounds.minQ)]! as TileVisualState;
  }
}

/** Immutable step frame in a lobby flip or living-art exhibit trace. */
export class LobbyTraceFrame {
  readonly phase: LobbyTracePhase;
  readonly step: number;
  readonly totalSteps: number;
  readonly focusTile: HexCoord | null;
  readonly snapshot: HexFloorSnapshot;

  constructor(init: LobbyTraceFrameInit) {
    if (!Number.isInteger(init.totalSteps) || init.totalSteps < 0) {
      throw new RangeError(`totalSteps must be a non-negative integer, got ${init.totalSteps}`);
    }
    if (!Number.isInteger(init.step) || init.step < 0 || init.step > init.totalSteps) {
      throw new RangeError(`step (${init.step}) must be an integer in [0, ${init.totalSteps}]`);
    }
    this.phase = init.phase;
    this.step = init.step;
    this.totalSteps = init.totalSteps;
    this.focusTile = init.focusTile ? Object.freeze({ ...init.focusTile }) : null;
    this.snapshot = init.snapshot;
    Object.freeze(this);
  }

  get blackCount(): number {
    return this.snapshot.blackCount;
  }

  get survivingCount(): number {
    return this.snapshot.survivingCount;
  }

  get bornCount(): number {
    return this.snapshot.bornCount;
  }

  get dyingCount(): number {
    return this.snapshot.dyingCount;
  }

  get isFinal(): boolean {
    return this.step >= this.totalSteps;
  }
}
