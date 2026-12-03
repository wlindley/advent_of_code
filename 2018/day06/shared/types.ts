export const PART2_DISTANCE_LIMIT = 10_000;
export const EXAMPLE_PART2_LIMIT = 32;
export const DEFAULT_MAX_TRACE_STEPS = 60;
export const EXAMPLE_COORDS_INPUT = '1, 1\n1, 6\n8, 3\n3, 4\n5, 5\n8, 9';
export const EXAMPLE_PART1_ANSWER = '17';
export const EXAMPLE_PART2_EXAMPLE_LIMIT_ANSWER = '16';

export type ChronalMode = 'voronoi' | 'safe-region';

export interface CoordPoint {
  readonly id: number;
  readonly x: number;
  readonly y: number;
}

export interface CoordBounds {
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
}

export function assertInt(value: number, label: string): number {
  if (!Number.isInteger(value)) {
    throw new RangeError(`${label} must be an integer, got ${value}`);
  }
  return value;
}

export function assertPositiveInt(value: number, label: string): number {
  const n = assertInt(value, label);
  if (n < 1) {
    throw new RangeError(`${label} must be >= 1, got ${n}`);
  }
  return n;
}

function assertAxisSpan(min: number, max: number, axis: string): number {
  const a = assertInt(min, `min${axis}`);
  const b = assertInt(max, `max${axis}`);
  if (a > b) {
    throw new RangeError(`Invalid ${axis} bounds: ${a} > ${b}`);
  }
  return b - a + 1;
}

function assertInRange(value: number, min: number, max: number, label: string): number {
  const n = assertInt(value, label);
  if (n < min || n > max) {
    throw new RangeError(`${label} coordinate ${n} out of bounds [${min}, ${max}]`);
  }
  return n - min;
}

/** Immutable collection of unique integer coordinate points with dynamic bounds. */
export class CoordinateField {
  readonly points: readonly CoordPoint[];

  constructor(points: readonly CoordPoint[]) {
    if (points.length === 0) {
      throw new RangeError('CoordinateField requires at least one coordinate');
    }
    const seen = new Set<string>();
    const frozen: CoordPoint[] = [];
    for (let i = 0; i < points.length; i += 1) {
      const p = points[i]!;
      const id = assertInt(p.id, 'point id');
      if (id < 0) throw new RangeError(`point id must be >= 0, got ${id}`);
      const x = assertInt(p.x, 'x');
      const y = assertInt(p.y, 'y');
      const key = `${x},${y}`;
      if (seen.has(key)) throw new RangeError(`Duplicate coordinate (${x}, ${y})`);
      seen.add(key);
      frozen.push(Object.freeze({ id, x, y }));
    }
    this.points = Object.freeze(frozen);
    Object.freeze(this);
  }

  get count(): number {
    return this.points.length;
  }

  get bounds(): CoordBounds {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < this.points.length; i += 1) {
      const p = this.points[i]!;
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    return Object.freeze({ minX, maxX, minY, maxY });
  }
}

/** Immutable 2D cell grid wrapping a private Int16Array (never freeze TypedArray). */
export class VoronoiGridSnapshot {
  readonly bounds: CoordBounds;
  readonly width: number;
  readonly height: number;
  private readonly owners: Int16Array;

  constructor(bounds: CoordBounds, owners: Int16Array) {
    this.width = assertAxisSpan(bounds.minX, bounds.maxX, 'X');
    this.height = assertAxisSpan(bounds.minY, bounds.maxY, 'Y');
    this.bounds = Object.freeze({
      minX: bounds.minX,
      maxX: bounds.maxX,
      minY: bounds.minY,
      maxY: bounds.maxY,
    });
    if (owners.length !== this.width * this.height) {
      throw new RangeError(
        `Expected ${this.width * this.height} grid cells, got ${owners.length}`,
      );
    }
    this.owners = new Int16Array(owners);
    Object.freeze(this);
  }

  ownerAt(x: number, y: number): number {
    const dx = assertInRange(x, this.bounds.minX, this.bounds.maxX, 'x');
    const dy = assertInRange(y, this.bounds.minY, this.bounds.maxY, 'y');
    return this.owners[dy * this.width + dx]!;
  }

  copyOwners(): Int16Array {
    return new Int16Array(this.owners);
  }
}

export interface ChronalTraceFrame {
  readonly stepIndex: number;
  readonly mode: ChronalMode;
  readonly revealCount: number;
  readonly totalPoints: number;
  readonly bounds: CoordBounds;
  readonly snapshot: VoronoiGridSnapshot;
  readonly bestPointId: number | null;
  readonly largestFiniteArea: number;
  readonly safeRegionSize: number;
  readonly distanceLimit: number | null;
  readonly infiniteIds: readonly number[];
}
