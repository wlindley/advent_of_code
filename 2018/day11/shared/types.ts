export const DEFAULT_GRID_SIZE = 300;
export const DEFAULT_MAX_TRACE_STEPS = 200;

export type ChargeMode = 'fixed-3x3' | 'any-size';

/** Immutable 1-indexed square region on a Chronal Charge fuel grid. */
export class FuelSquare {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly totalPower: number;

  constructor(x: number, y: number, size: number, totalPower: number) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.totalPower = totalPower;
    Object.freeze(this);
  }

  /** Inclusive 1-indexed right edge coordinate. */
  get xEnd(): number {
    return this.x + this.size - 1;
  }

  /** Inclusive 1-indexed bottom edge coordinate. */
  get yEnd(): number {
    return this.y + this.size - 1;
  }
}

function assertGridCoord(coord: number, max: number, label: string): void {
  if (!Number.isInteger(coord) || coord < 1 || coord > max) {
    throw new RangeError(`${label} must be an integer in 1..${max}, got ${coord}`);
  }
}

/** Precomputed fuel cell grid backed by a 2D summed-area table for O(1) square sums. */
export class FuelGrid {
  readonly serialNumber: number;
  readonly size: number;
  private readonly powers: Int8Array;
  private readonly sat: Int32Array;

  constructor(serialNumber: number, size: number, powers: Int8Array, sat: Int32Array) {
    this.serialNumber = serialNumber;
    this.size = size;
    this.powers = powers;
    this.sat = sat;
    // Never freeze TypedArrays; freeze only the wrapper object.
    Object.freeze(this);
  }

  /** 1-indexed cell power lookup in [-5, 4]. */
  powerAt(x: number, y: number): number {
    assertGridCoord(x, this.size, 'x');
    assertGridCoord(y, this.size, 'y');
    return this.powers[(y - 1) * this.size + (x - 1)]!;
  }

  /** O(1) total power for the square of side `squareSize` with top-left `(x, y)`. */
  squareSum(x: number, y: number, squareSize: number): number {
    assertGridCoord(squareSize, this.size, 'squareSize');
    const maxStart = this.size - squareSize + 1;
    assertGridCoord(x, maxStart, 'x');
    assertGridCoord(y, maxStart, 'y');
    const stride = this.size + 1;
    const x0 = x - 1;
    const y0 = y - 1;
    const x1 = x0 + squareSize;
    const y1 = y0 + squareSize;
    return (
      this.sat[y1 * stride + x1]! -
      this.sat[y0 * stride + x1]! -
      this.sat[y1 * stride + x0]! +
      this.sat[y0 * stride + x0]!
    );
  }

  /** Defensive row-major Int8Array copy of cell powers for visualization. */
  extractPowersCopy(): Int8Array {
    return this.powers.slice();
  }

  /** Finds the highest-power square of side `squareSize` on row `y`. */
  bestSquareOnRow(y: number, squareSize: number): FuelSquare {
    assertGridCoord(squareSize, this.size, 'squareSize');
    const limit = this.size - squareSize + 1;
    assertGridCoord(y, limit, 'y');
    const stride = this.size + 1;
    const y0Offset = (y - 1) * stride;
    const y1Offset = (y - 1 + squareSize) * stride;
    let bestX = 1;
    let bestPower = -Infinity;
    for (let x = 1; x <= limit; x += 1) {
      const x0 = x - 1;
      const x1 = x0 + squareSize;
      const sum =
        this.sat[y1Offset + x1]! -
        this.sat[y0Offset + x1]! -
        this.sat[y1Offset + x0]! +
        this.sat[y0Offset + x0]!;
      if (sum > bestPower) {
        bestPower = sum;
        bestX = x;
      }
    }
    return new FuelSquare(bestX, y, squareSize, bestPower);
  }

  /** Finds the global highest-power square of side `squareSize` in O((N-S)^2). */
  bestSquareForSize(squareSize: number): FuelSquare {
    assertGridCoord(squareSize, this.size, 'squareSize');
    const limit = this.size - squareSize + 1;
    const stride = this.size + 1;
    let bestX = 1;
    let bestY = 1;
    let bestPower = -Infinity;
    for (let y = 1; y <= limit; y += 1) {
      const y0Offset = (y - 1) * stride;
      const y1Offset = (y - 1 + squareSize) * stride;
      for (let x = 1; x <= limit; x += 1) {
        const x0 = x - 1;
        const x1 = x0 + squareSize;
        const sum =
          this.sat[y1Offset + x1]! -
          this.sat[y0Offset + x1]! -
          this.sat[y1Offset + x0]! +
          this.sat[y0Offset + x0]!;
        if (sum > bestPower) {
          bestPower = sum;
          bestX = x;
          bestY = y;
        }
      }
    }
    return new FuelSquare(bestX, bestY, squareSize, bestPower);
  }
}

export interface ChargeTraceFrame {
  readonly mode: ChargeMode;
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly progressLabel: string;
  readonly candidateSquare: FuelSquare;
  readonly bestSoFar: FuelSquare;
  readonly scannedCount: number;
  readonly totalCount: number;
  readonly peakPowerBySize: readonly number[];
}

export interface ChargeSolveResult {
  readonly square: FuelSquare;
  readonly formatted: string;
  readonly serialNumber: number;
  readonly gridSize: number;
}
