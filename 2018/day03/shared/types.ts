export const DEFAULT_MAX_TRACE_STEPS = 80;
export const EXAMPLE_CLAIMS_INPUT = '#1 @ 1,3: 4x4\n#2 @ 3,1: 4x4\n#3 @ 5,5: 2x2';
export const EXAMPLE_PART1_ANSWER = '4';
export const EXAMPLE_PART2_ANSWER = '3';

export type FabricMode = 'overlap-area' | 'intact-claim';

function assertMinInt(value: number, min: number, label: string): number {
  if (!Number.isInteger(value) || value < min) {
    throw new RangeError(`${label} must be an integer >= ${min}, got ${value}`);
  }
  return value;
}

/** Immutable rectangular fabric claim with 1-based positive ID and integer coordinates. */
export class FabricClaim {
  readonly id: number;
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;

  constructor(id: number, left: number, top: number, width: number, height: number) {
    this.id = assertMinInt(id, 1, 'claim id');
    this.left = assertMinInt(left, 0, 'left');
    this.top = assertMinInt(top, 0, 'top');
    this.width = assertMinInt(width, 1, 'width');
    this.height = assertMinInt(height, 1, 'height');
    Object.freeze(this);
  }

  get right(): number {
    return this.left + this.width;
  }

  get bottom(): number {
    return this.top + this.height;
  }

  get area(): number {
    return this.width * this.height;
  }
}

/** Immutable validated collection of unique fabric claims. */
export class FabricPlan {
  readonly claims: readonly FabricClaim[];

  constructor(claims: readonly FabricClaim[]) {
    if (claims.length === 0) {
      throw new RangeError('FabricPlan requires at least one claim');
    }
    const seenIds = new Set<number>();
    for (let i = 0; i < claims.length; i += 1) {
      const claim = claims[i]!;
      if (seenIds.has(claim.id)) {
        throw new RangeError(`Duplicate claim ID #${claim.id}`);
      }
      seenIds.add(claim.id);
    }
    this.claims = Object.freeze([...claims]);
    Object.freeze(this);
  }

  get count(): number {
    return this.claims.length;
  }

  get boundsWidth(): number {
    let maxRight = 0;
    for (let i = 0; i < this.claims.length; i += 1) {
      const right = this.claims[i]!.right;
      if (right > maxRight) maxRight = right;
    }
    return maxRight;
  }

  get boundsHeight(): number {
    let maxBottom = 0;
    for (let i = 0; i < this.claims.length; i += 1) {
      const bottom = this.claims[i]!.bottom;
      if (bottom > maxBottom) maxBottom = bottom;
    }
    return maxBottom;
  }
}

/** Immutable encapsulation of a 2D per-square-inch claim coverage grid (never freezes TypedArray). */
export class FabricCoverageMap {
  readonly width: number;
  readonly height: number;
  private readonly counts: Uint16Array;

  constructor(width: number, height: number, counts: Uint16Array) {
    this.width = assertMinInt(width, 1, 'width');
    this.height = assertMinInt(height, 1, 'height');
    if (counts.length !== this.width * this.height) {
      throw new RangeError(`Expected ${this.width * this.height} coverage cells, got ${counts.length}`);
    }
    this.counts = new Uint16Array(counts);
    Object.freeze(this);
  }

  countAt(x: number, y: number): number {
    if (!Number.isInteger(x) || x < 0 || x >= this.width) {
      throw new RangeError(`x coordinate ${x} out of bounds [0, ${this.width})`);
    }
    if (!Number.isInteger(y) || y < 0 || y >= this.height) {
      throw new RangeError(`y coordinate ${y} out of bounds [0, ${this.height})`);
    }
    return this.counts[y * this.width + x]!;
  }

  copyCounts(): Uint16Array {
    return new Uint16Array(this.counts);
  }
}

export interface FabricTraceFrame {
  readonly stepIndex: number;
  readonly appliedCount: number;
  readonly totalClaims: number;
  readonly mode: FabricMode;
  readonly latestClaim: FabricClaim | null;
  readonly overlapInches: number;
  readonly intactClaim: FabricClaim | null;
  readonly coverage: FabricCoverageMap;
}
