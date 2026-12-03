export const CELL_EMPTY = 0 as const;
export const CELL_EAST = 1 as const;
export const CELL_SOUTH = 2 as const;

export type SeafloorCell = typeof CELL_EMPTY | typeof CELL_EAST | typeof CELL_SOUTH;

export const CELL_CHAR_BY_CODE = Object.freeze({
  0: '.',
  1: '>',
  2: 'v',
} as const);

export interface StepMoveCounts {
  readonly eastMoved: number;
  readonly southMoved: number;
}

export interface SeafloorStepResult extends StepMoveCounts {
  readonly map: SeafloorMap;
}

export interface SimulationOptions {
  readonly maxSimulationSteps?: number;
}

export interface SimulationResult {
  readonly deadlockStep: number;
  readonly finalMap: SeafloorMap;
  readonly totalEastMoves: number;
  readonly totalSouthMoves: number;
}

export interface SeafloorTraceFrame {
  readonly step: number;
  readonly deadlockStep: number;
  readonly eastMoved: number;
  readonly southMoved: number;
  readonly map: SeafloorMap;
}

function assertPositiveInt(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 1) {
    throw new RangeError(`${label} must be a positive integer, got ${value}`);
  }
}

function assertInRange(value: number, limit: number, label: string): void {
  if (!Number.isInteger(value) || value < 0 || value >= limit) {
    throw new RangeError(`${label} must be an integer in [0, ${limit - 1}], got ${value}`);
  }
}

function countCellType(cells: Uint8Array, target: SeafloorCell): number {
  let count = 0;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] === target) count += 1;
  }
  return count;
}

/** Immutable toroidal grid of east-facing and south-facing sea cucumbers. */
export class SeafloorMap {
  readonly #width: number;
  readonly #height: number;
  readonly #cells: Uint8Array;

  constructor(width: number, height: number, cells: Uint8Array) {
    assertPositiveInt(width, 'width');
    assertPositiveInt(height, 'height');
    if (cells.length !== width * height) {
      throw new RangeError(`cells length (${cells.length}) must equal ${width * height}`);
    }
    const copy = new Uint8Array(cells);
    for (let i = 0; i < copy.length; i += 1) {
      if (copy[i]! > CELL_SOUTH) {
        throw new RangeError(`Invalid seafloor cell code at index ${i}: ${copy[i]}`);
      }
    }
    this.#width = width;
    this.#height = height;
    this.#cells = copy;
    Object.freeze(this);
  }

  get width(): number {
    return this.#width;
  }

  get height(): number {
    return this.#height;
  }

  get cellCount(): number {
    return this.#cells.length;
  }

  get eastCount(): number {
    return countCellType(this.#cells, CELL_EAST);
  }

  get southCount(): number {
    return countCellType(this.#cells, CELL_SOUTH);
  }

  get emptyCount(): number {
    return this.#cells.length - this.eastCount - this.southCount;
  }

  cellAt(row: number, col: number): SeafloorCell {
    assertInRange(row, this.#height, 'row');
    assertInRange(col, this.#width, 'col');
    return this.#cells[row * this.#width + col] as SeafloorCell;
  }

  copyCells(): Uint8Array {
    return new Uint8Array(this.#cells);
  }

  toAscii(): string {
    const rows: string[] = [];
    for (let r = 0; r < this.#height; r += 1) {
      let line = '';
      const rowOffset = r * this.#width;
      for (let c = 0; c < this.#width; c += 1) {
        line += CELL_CHAR_BY_CODE[this.#cells[rowOffset + c] as SeafloorCell];
      }
      rows.push(line);
    }
    return rows.join('\n');
  }
}
