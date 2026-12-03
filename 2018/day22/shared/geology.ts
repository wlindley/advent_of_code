import {
  CaveSpec,
  EROSION_MOD,
  X_AXIS_MULT,
  Y_AXIS_MULT,
  type RegionType,
} from './types';

function assertPositiveInt(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 1) {
    throw new RangeError(`${label} must be a positive integer, got ${value}`);
  }
}

/** Immutable cave geological erosion and region-type grid (TypedArrays remain unfrozen). */
export class CaveRegionGrid {
  readonly spec: CaveSpec;
  readonly width: number;
  readonly height: number;
  readonly #erosion: Uint16Array;
  readonly #types: Uint8Array;

  constructor(
    spec: CaveSpec,
    width: number,
    height: number,
    erosion: Uint16Array,
    types: Uint8Array,
  ) {
    assertPositiveInt(width, 'width');
    assertPositiveInt(height, 'height');
    const size = width * height;
    if (erosion.length !== size || types.length !== size) {
      throw new RangeError(
        `Expected ${size} cells, got erosion=${erosion.length} types=${types.length}`,
      );
    }
    this.spec = spec;
    this.width = width;
    this.height = height;
    this.#erosion = new Uint16Array(erosion);
    this.#types = new Uint8Array(types);
    Object.freeze(this);
  }

  private indexOf(x: number, y: number): number {
    if (!Number.isInteger(x) || x < 0 || x >= this.width) {
      throw new RangeError(`x out of bounds [0, ${this.width - 1}]: ${x}`);
    }
    if (!Number.isInteger(y) || y < 0 || y >= this.height) {
      throw new RangeError(`y out of bounds [0, ${this.height - 1}]: ${y}`);
    }
    return y * this.width + x;
  }

  erosionAt(x: number, y: number): number {
    return this.#erosion[this.indexOf(x, y)]!;
  }

  typeAt(x: number, y: number): RegionType {
    return this.#types[this.indexOf(x, y)]! as RegionType;
  }

  extractTypesCopy(): Uint8Array {
    return new Uint8Array(this.#types);
  }

  computeTargetRiskLevel(): number {
    if (this.width <= this.spec.targetX || this.height <= this.spec.targetY) {
      throw new RangeError(
        `Grid ${this.width}x${this.height} does not cover target (${this.spec.targetX}, ${this.spec.targetY})`,
      );
    }
    let risk = 0;
    for (let y = 0; y <= this.spec.targetY; y += 1) {
      const row = y * this.width;
      for (let x = 0; x <= this.spec.targetX; x += 1) {
        risk += this.#types[row + x]!;
      }
    }
    return risk;
  }
}

function geologicIndexMod(
  x: number,
  y: number,
  width: number,
  spec: CaveSpec,
  erosion: Uint16Array,
): number {
  if (x === 0 && y === 0) return 0;
  if (x === spec.targetX && y === spec.targetY) return 0;
  if (y === 0) return (x * X_AXIS_MULT) % EROSION_MOD;
  if (x === 0) return (y * Y_AXIS_MULT) % EROSION_MOD;
  const idx = y * width + x;
  return (erosion[idx - 1]! * erosion[idx - width]!) % EROSION_MOD;
}

/** Builds an immutable `CaveRegionGrid` of dimensions `width x height` for `spec`. */
export function buildCaveRegionGrid(
  spec: CaveSpec,
  width: number,
  height: number,
): CaveRegionGrid {
  assertPositiveInt(width, 'width');
  assertPositiveInt(height, 'height');
  const size = width * height;
  const erosion = new Uint16Array(size);
  const types = new Uint8Array(size);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const idx = y * width + x;
      const geo = geologicIndexMod(x, y, width, spec, erosion);
      const level = (geo + spec.depth) % EROSION_MOD;
      erosion[idx] = level;
      types[idx] = level % 3;
    }
  }
  return new CaveRegionGrid(spec, width, height, erosion, types);
}
