function assertDimension(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 1) {
    throw new RangeError(`${label} must be a positive integer, got ${value}`);
  }
}

function assertRange(start: number, end: number, limit: number, axis: string): void {
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start > end || end > limit) {
    throw new RangeError(`Invalid ${axis} range [${start}, ${end}) for limit ${limit}`);
  }
}

/**
 * Immutable 2D summed-area table (prefix-sum grid) supporting O(1) half-open
 * rectangle sum queries over `[left, right) x [top, bottom)`.
 */
export class SummedAreaTable2D {
  readonly width: number;
  readonly height: number;
  private readonly stride: number;
  private readonly table: Int32Array;

  private constructor(width: number, height: number, table: Int32Array) {
    this.width = width;
    this.height = height;
    this.stride = width + 1;
    this.table = table;
    // Never freeze TypedArrays; freeze only the wrapper object.
    Object.freeze(this);
  }

  /** Builds a 2D summed-area table from 0-indexed cell values `(x, y)`. */
  static fromGrid(
    width: number,
    height: number,
    valueAt: (x: number, y: number) => number,
  ): SummedAreaTable2D {
    assertDimension(width, 'width');
    assertDimension(height, 'height');
    const stride = width + 1;
    const table = new Int32Array(stride * (height + 1));
    for (let y = 0; y < height; y += 1) {
      let rowSum = 0;
      const curRow = (y + 1) * stride;
      const prevRow = y * stride;
      for (let x = 0; x < width; x += 1) {
        rowSum += valueAt(x, y);
        table[curRow + x + 1] = table[prevRow + x + 1]! + rowSum;
      }
    }
    return new SummedAreaTable2D(width, height, table);
  }

  /** Returns the exact sum over half-open `[left, right) x [top, bottom)` with bounds validation. */
  rectSum(left: number, top: number, right: number, bottom: number): number {
    assertRange(left, right, this.width, 'x');
    assertRange(top, bottom, this.height, 'y');
    return this.rectSumUnchecked(left, top, right, bottom);
  }

  /** Hot-path O(1) sum over valid half-open `[left, right) x [top, bottom)` without bounds checks. */
  rectSumUnchecked(left: number, top: number, right: number, bottom: number): number {
    const stride = this.stride;
    return (
      this.table[bottom * stride + right]! -
      this.table[top * stride + right]! -
      this.table[bottom * stride + left]! +
      this.table[top * stride + left]!
    );
  }
}
