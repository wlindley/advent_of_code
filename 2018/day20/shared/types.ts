export const DIR_N = 1;
export const DIR_E = 2;
export const DIR_S = 4;
export const DIR_W = 8;

export const COORD_BIAS = 32768;
export const COORD_STRIDE = 65536;
export const DEFAULT_MAX_TRACE_STEPS = 400;

export type FacilityMode = 'furthest-room' | 'distant-rooms';

export interface FacilityTraceFrame {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly mode: FacilityMode;
  readonly waveDist: number;
  readonly maxDistance: number;
  readonly reachedRooms: number;
  readonly distantRoomsCount: number;
  readonly threshold: number;
}

/** Validated, immutable regular-expression route specification (`^...$`). */
export class RouteRegex {
  readonly pattern: string;

  constructor(pattern: string) {
    this.pattern = pattern;
    Object.freeze(this);
  }

  get body(): string {
    return this.pattern.slice(1, -1);
  }
}

function assertPositiveInt(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 1) {
    throw new RangeError(`${label} must be a positive integer, got ${value}`);
  }
}

function assertOriginInBounds(minX: number, minY: number, width: number, height: number): void {
  if (!Number.isInteger(minX) || !Number.isInteger(minY)) {
    throw new RangeError(`Map origin offset (${minX}, ${minY}) must be integers`);
  }
  if (minX > 0 || minX + width <= 0 || minY > 0 || minY + height <= 0) {
    throw new RangeError(`Origin (0, 0) out of bounds for [${minX}..${minX + width - 1}]x[${minY}..${minY + height - 1}]`);
  }
}

/** Immutable compact facility room graph with exact BFS distances from `(0, 0)`. */
export class FacilityMap {
  readonly minX: number;
  readonly minY: number;
  readonly width: number;
  readonly height: number;
  readonly #doors: Uint8Array;
  readonly #distances: Int32Array;

  constructor(
    minX: number,
    minY: number,
    width: number,
    height: number,
    doors: Uint8Array,
    distances: Int32Array,
  ) {
    assertPositiveInt(width, 'width');
    assertPositiveInt(height, 'height');
    const size = width * height;
    if (doors.length !== size || distances.length !== size) {
      throw new RangeError(`Expected ${size} cells, got doors=${doors.length} distances=${distances.length}`);
    }
    assertOriginInBounds(minX, minY, width, height);
    this.minX = minX;
    this.minY = minY;
    this.width = width;
    this.height = height;
    this.#doors = new Uint8Array(doors);
    this.#distances = new Int32Array(distances);
    Object.freeze(this);
  }

  get originX(): number {
    return 0 - this.minX;
  }

  get originY(): number {
    return 0 - this.minY;
  }

  get roomCount(): number {
    let count = 0;
    for (let i = 0; i < this.#distances.length; i += 1) {
      if (this.#distances[i]! >= 0) count += 1;
    }
    return count;
  }

  get maxDistance(): number {
    let maxDist = 0;
    for (let i = 0; i < this.#distances.length; i += 1) {
      const d = this.#distances[i]!;
      if (d > maxDist) maxDist = d;
    }
    return maxDist;
  }

  doorMaskAt(x: number, y: number): number {
    return this.#doors[this.#cellIndex(x, y)]!;
  }

  distanceAt(x: number, y: number): number {
    return this.#distances[this.#cellIndex(x, y)]!;
  }

  countRoomsAtLeast(minDoors: number): number {
    let count = 0;
    for (let i = 0; i < this.#distances.length; i += 1) {
      const d = this.#distances[i]!;
      if (d >= 0 && d >= minDoors) count += 1;
    }
    return count;
  }

  extractDoorsCopy(): Uint8Array {
    return new Uint8Array(this.#doors);
  }

  extractDistancesCopy(): Int32Array {
    return new Int32Array(this.#distances);
  }

  #cellIndex(x: number, y: number): number {
    if (!Number.isInteger(x) || !Number.isInteger(y)) {
      throw new RangeError(`Coordinates (${x}, ${y}) must be integers`);
    }
    const gx = x - this.minX;
    const gy = y - this.minY;
    if (gx < 0 || gx >= this.width || gy < 0 || gy >= this.height) {
      throw new RangeError(`Coordinate (${x}, ${y}) out of bounds`);
    }
    return gy * this.width + gx;
  }
}
