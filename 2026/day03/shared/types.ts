/** 2D integer lattice coordinate within a forest grid. */
export interface ForestPoint {
  readonly x: number;
  readonly y: number;
}

/** Freeze a 2D coordinate into an immutable value object. */
function freezePoint(point: ForestPoint): ForestPoint {
  return Object.freeze({ x: point.x, y: point.y });
}

/**
 * Immutable 4-corner tree square in cyclic perimeter order
 * (`c0 -> c1 -> c2 -> c3 -> c0`), supporting both axis-aligned and rotated squares.
 */
export class TreeSquare {
  readonly corners: readonly [ForestPoint, ForestPoint, ForestPoint, ForestPoint];

  constructor(corners: readonly [ForestPoint, ForestPoint, ForestPoint, ForestPoint]) {
    this.corners = Object.freeze([
      freezePoint(corners[0]),
      freezePoint(corners[1]),
      freezePoint(corners[2]),
      freezePoint(corners[3]),
    ]) as readonly [ForestPoint, ForestPoint, ForestPoint, ForestPoint];
    Object.freeze(this);
  }

  /** Squared edge length `(c1.x - c0.x)^2 + (c1.y - c0.y)^2` derived dynamically. */
  get sideSquared(): number {
    const dx = this.corners[1].x - this.corners[0].x;
    const dy = this.corners[1].y - this.corners[0].y;
    return dx * dx + dy * dy;
  }

  /** True when edges align with the coordinate axes (horizontal or vertical first edge). */
  get isAxisAligned(): boolean {
    return this.corners[0].x === this.corners[1].x || this.corners[0].y === this.corners[1].y;
  }
}

/**
 * Immutable rectangular forest grid encapsulating a dense `Uint8Array` cell buffer
 * (`1 = '#'`, `0 = '.'`) alongside precomputed tree coordinates and per-row x-indices.
 */
export class ForestGrid {
  readonly width: number;
  readonly height: number;
  private readonly cells: Uint8Array;
  readonly trees: readonly ForestPoint[];
  readonly rowTreeXs: readonly (readonly number[])[];

  constructor(
    width: number,
    height: number,
    cells: Uint8Array,
    trees: readonly ForestPoint[],
    rowTreeXs: readonly (readonly number[])[],
  ) {
    this.width = width;
    this.height = height;
    // Never freeze TypedArrays (throws TypeError in JS); defensive copy protects encapsulation.
    this.cells = new Uint8Array(cells);
    this.trees = Object.freeze(trees.map(freezePoint));
    this.rowTreeXs = Object.freeze(rowTreeXs.map((row) => Object.freeze([...row])));
    Object.freeze(this);
  }

  /** O(1) bounds-safe tree presence check at `(x, y)`. */
  hasTree(x: number, y: number): boolean {
    return (
      x >= 0 &&
      x < this.width &&
      y >= 0 &&
      y < this.height &&
      this.cells[y * this.width + x] === 1
    );
  }

  /** Total number of trees derived from the immutable tree coordinate list. */
  get treeCount(): number {
    return this.trees.length;
  }

  /** Returns an isolated copy of the underlying binary cell buffer. */
  extractCellsCopy(): Uint8Array {
    return new Uint8Array(this.cells);
  }
}
