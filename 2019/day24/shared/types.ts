export const GRID_SIZE = 5;
export const CELL_COUNT = GRID_SIZE * GRID_SIZE;
export const CENTER_CELL = 12;
export const CENTER_MASK = 1 << CENTER_CELL;
export const ALL_CELLS_MASK = (1 << CELL_COUNT) - 1;
export const PART2_MINUTES = 200;
export const DEFAULT_MAX_TRACE_STEPS = 120;

export const EXAMPLE_ERIS_INPUT = '....#\n#..#.\n#..##\n..#..\n#....';
export const EXAMPLE_PART1_ANSWER = '2129920';
export const EXAMPLE_PART2_10MIN_BUGS = 99;

/** Branch-free SWAR 25-bit population count. */
export function popcount25(mask: number): number {
  let x = mask & ALL_CELLS_MASK;
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  x = (x + (x >>> 4)) & 0x0f0f0f0f;
  return Math.imul(x, 0x01010101) >>> 24;
}

/** Immutable 5x5 Eris grid wrapping a 25-bit bug mask (equal to its biodiversity rating). */
export class ErisGrid {
  readonly mask: number;

  constructor(mask: number) {
    if (!Number.isInteger(mask) || mask < 0 || mask > ALL_CELLS_MASK) {
      throw new RangeError(`ErisGrid mask must be a 25-bit integer, got ${mask}`);
    }
    this.mask = mask;
  }

  get bugCount(): number {
    return popcount25(this.mask);
  }

  hasBugAt(row: number, col: number): boolean {
    if (
      !Number.isInteger(row) ||
      row < 0 ||
      row >= GRID_SIZE ||
      !Number.isInteger(col) ||
      col < 0 ||
      col >= GRID_SIZE
    ) {
      throw new RangeError(`Cell (${row}, ${col}) out of 5x5 bounds`);
    }
    return (this.mask & (1 << (row * GRID_SIZE + col))) !== 0;
  }

  toLines(): readonly string[] {
    const lines: string[] = [];
    for (let r = 0; r < GRID_SIZE; r += 1) {
      let row = '';
      for (let c = 0; c < GRID_SIZE; c += 1) {
        row += this.hasBugAt(r, c) ? '#' : '.';
      }
      lines.push(row);
    }
    return Object.freeze(lines);
  }
}

export interface ErisLevelSlice {
  readonly depth: number;
  readonly mask: number;
}

export interface ErisTraceFrame {
  readonly minute: number;
  readonly mode: 'flat' | 'recursive';
  readonly focusMask: number;
  readonly levels: readonly ErisLevelSlice[];
  readonly totalBugs: number;
  readonly biodiversity: number;
  readonly isRepeated: boolean;
  readonly minDepth: number;
  readonly maxDepth: number;
}
