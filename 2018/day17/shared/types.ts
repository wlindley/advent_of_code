export const SPRING_X = 500;
export const SPRING_Y = 0;
export const DEFAULT_MAX_TRACE_STEPS = 80;

export const CELL_SAND = 0;
export const CELL_CLAY = 1;
export const CELL_FLOW = 2;
export const CELL_REST = 3;

export type CellKind = 0 | 1 | 2 | 3;
export type ReservoirMode = 'all-reachable' | 'settled-only';

const CELL_GLYPHS = ['.', '#', '|', '~'] as const;

/** Immutable clay vein segment from puzzle input (`x=N, y=A..B` or `y=N, x=A..B`). */
export class ClayVein {
  readonly axis: 'x' | 'y';
  readonly fixed: number;
  readonly start: number;
  readonly end: number;

  constructor(axis: 'x' | 'y', fixed: number, start: number, end: number) {
    this.axis = axis;
    this.fixed = fixed;
    this.start = start;
    this.end = end;
    Object.freeze(this);
  }
}

/** Parsed ground scan bounding clay veins and the water spring column. */
export class GroundScan {
  readonly veins: readonly ClayVein[];
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;

  constructor(veins: readonly ClayVein[], minX: number, maxX: number, minY: number, maxY: number) {
    this.veins = Object.freeze([...veins]);
    this.minX = minX;
    this.maxX = maxX;
    this.minY = minY;
    this.maxY = maxY;
    Object.freeze(this);
  }

  get width(): number {
    return this.maxX - this.minX + 1;
  }

  get height(): number {
    return this.maxY + 1;
  }

  /** Allocates a fresh `Uint8Array` grid stamped with all clay veins. */
  buildGrid(): Uint8Array {
    const grid = new Uint8Array(this.width * this.height);
    for (const vein of this.veins) {
      if (vein.axis === 'x') {
        const col = vein.fixed - this.minX;
        for (let y = vein.start; y <= vein.end; y += 1) {
          grid[y * this.width + col] = CELL_CLAY;
        }
      } else {
        const rowOffset = vein.fixed * this.width;
        for (let x = vein.start; x <= vein.end; x += 1) {
          grid[rowOffset + (x - this.minX)] = CELL_CLAY;
        }
      }
    }
    return grid;
  }
}

/** Final reservoir simulation state and water tile counts within `minY..maxY`. */
export class ReservoirResult {
  readonly scan: GroundScan;
  readonly grid: Uint8Array;
  readonly settledCount: number;
  readonly flowingCount: number;

  constructor(scan: GroundScan, grid: Uint8Array, settledCount: number, flowingCount: number) {
    this.scan = scan;
    this.grid = grid;
    this.settledCount = settledCount;
    this.flowingCount = flowingCount;
    Object.freeze(this);
  }

  get reachableCount(): number {
    return this.settledCount + this.flowingCount;
  }

  cellAt(x: number, y: number): CellKind {
    return this.grid[y * this.scan.width + (x - this.scan.minX)] as CellKind;
  }

  formatAscii(): string {
    const rows: string[] = [];
    const { minX, maxX, width, height } = this.scan;
    for (let y = 0; y < height; y += 1) {
      let row = '';
      for (let x = minX; x <= maxX; x += 1) {
        const isSpring = y === SPRING_Y && x === SPRING_X;
        row += isSpring ? '+' : CELL_GLYPHS[this.grid[y * width + (x - minX)]!]!;
      }
      rows.push(row);
    }
    return rows.join('\n');
  }
}

/** Single sampled frame of the reservoir simulation for playback visualization. */
export class ReservoirTraceFrame {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly activeY: number;
  readonly scan: GroundScan;
  readonly grid: Uint8Array;
  readonly settledCount: number;
  readonly flowingCount: number;
  readonly targetAnswer: number | null;

  constructor(
    stepIndex: number,
    totalSteps: number,
    activeY: number,
    scan: GroundScan,
    grid: Uint8Array,
    settledCount: number,
    flowingCount: number,
    targetAnswer: number | null,
  ) {
    this.stepIndex = stepIndex;
    this.totalSteps = totalSteps;
    this.activeY = activeY;
    this.scan = scan;
    this.grid = grid;
    this.settledCount = settledCount;
    this.flowingCount = flowingCount;
    this.targetAnswer = targetAnswer;
    Object.freeze(this);
  }

  get reachableCount(): number {
    return this.settledCount + this.flowingCount;
  }
}
