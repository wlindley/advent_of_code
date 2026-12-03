export const ACRE_OPEN = 0;
export const ACRE_TREES = 1;
export const ACRE_LUMBER = 2;

export type AcreKind = typeof ACRE_OPEN | typeof ACRE_TREES | typeof ACRE_LUMBER;
export type LumberMode = 'ten-minutes' | 'one-billion';

export const DEFAULT_MAX_TRACE_STEPS = 400;

const ACRE_GLYPHS = ['.', '|', '#'] as const;

export interface LumberCycleInfo {
  readonly startMinute: number;
  readonly detectedAtMinute: number;
  readonly period: number;
}

export interface LumberEvolutionResult {
  readonly finalArea: LumberArea;
  readonly cycle: LumberCycleInfo | null;
  readonly simulatedMinutes: number;
}

export interface LumberTraceFrame {
  readonly minute: number;
  readonly area: LumberArea;
  readonly resourceHistory: readonly number[];
  readonly cycle: LumberCycleInfo | null;
  readonly jumpedToTarget: boolean;
}

/** Immutable snapshot of the North Pole lumber collection area. */
export class LumberArea {
  readonly width: number;
  readonly height: number;
  readonly #cells: Uint8Array;

  constructor(width: number, height: number, cells: Uint8Array) {
    if (!Number.isInteger(width) || width < 1 || !Number.isInteger(height) || height < 1) {
      throw new RangeError(`Dimensions must be positive integers, got ${width}x${height}`);
    }
    if (cells.length !== width * height) {
      throw new RangeError(`Expected ${width * height} cells, got ${cells.length}`);
    }
    this.width = width;
    this.height = height;
    this.#cells = new Uint8Array(cells);
    Object.freeze(this);
  }

  cellAt(x: number, y: number): AcreKind {
    if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || x >= this.width || y < 0 || y >= this.height) {
      throw new RangeError(`Coordinate (${x}, ${y}) out of bounds for ${this.width}x${this.height}`);
    }
    return this.#cells[y * this.width + x] as AcreKind;
  }

  extractCellsCopy(): Uint8Array {
    return new Uint8Array(this.#cells);
  }

  toKey(): string {
    let key = '';
    for (let i = 0; i < this.#cells.length; i += 1) {
      key += this.#cells[i];
    }
    return key;
  }

  renderAscii(): string {
    const rows: string[] = [];
    for (let y = 0; y < this.height; y += 1) {
      let row = '';
      const offset = y * this.width;
      for (let x = 0; x < this.width; x += 1) {
        row += ACRE_GLYPHS[this.#cells[offset + x] as AcreKind];
      }
      rows.push(row);
    }
    return rows.join('\n');
  }

  get treeCount(): number {
    return this.#countKind(ACRE_TREES);
  }

  get lumberyardCount(): number {
    return this.#countKind(ACRE_LUMBER);
  }

  get resourceValue(): number {
    return this.treeCount * this.lumberyardCount;
  }

  #countKind(kind: AcreKind): number {
    let count = 0;
    for (let i = 0; i < this.#cells.length; i += 1) {
      if (this.#cells[i] === kind) count += 1;
    }
    return count;
  }
}
