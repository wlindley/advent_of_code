import {
  createPoint,
  formatPoint,
  type InstructionKind,
  type LocationInstruction,
  type Point2D,
} from './types';

const EMPTY_DEPS: readonly string[] = Object.freeze([]);

/** Retrieves a resolved dependency coordinate or throws a clear diagnostic error. */
export function requirePoint(resolved: ReadonlyMap<string, Point2D>, name: string): Point2D {
  const point = resolved.get(name);
  if (point === undefined) {
    throw new Error(`Missing resolved coordinate for dependency: ${name}`);
  }
  return point;
}

/** Formats a signed BigInt offset with explicit `+` or `-` prefix. */
export function formatSignedDelta(value: bigint): string {
  return value >= 0n ? `+${value}` : `${value}`;
}

/** Fixed coordinate assignment: `X is at x,y`. */
export class AbsoluteInstruction implements LocationInstruction {
  readonly kind: InstructionKind = 'at';
  readonly dependencies: readonly string[] = EMPTY_DEPS;
  readonly target: string;
  readonly point: Point2D;
  readonly lineIndex: number;

  constructor(target: string, point: Point2D, lineIndex: number) {
    this.target = target;
    this.point = point;
    this.lineIndex = lineIndex;
    Object.freeze(this);
  }

  evaluateForward(): Point2D {
    return this.point;
  }

  describe(): string {
    return `at ${formatPoint(this.point)}`;
  }
}

/** Relative translation: `Y is dx,dy from X`. */
export class OffsetInstruction implements LocationInstruction {
  readonly kind: InstructionKind = 'offset';
  readonly dependencies: readonly string[];
  readonly target: string;
  readonly dx: bigint;
  readonly dy: bigint;
  readonly origin: string;
  readonly lineIndex: number;

  constructor(target: string, dx: bigint, dy: bigint, origin: string, lineIndex: number) {
    this.target = target;
    this.dx = dx;
    this.dy = dy;
    this.origin = origin;
    this.dependencies = Object.freeze([origin]);
    this.lineIndex = lineIndex;
    Object.freeze(this);
  }

  evaluateForward(resolved: ReadonlyMap<string, Point2D>): Point2D {
    const base = requirePoint(resolved, this.origin);
    return createPoint(base.x + this.dx, base.y + this.dy);
  }

  describe(): string {
    return `${formatSignedDelta(this.dx)},${formatSignedDelta(this.dy)} from ${this.origin}`;
  }
}

/** Exact integer midpoint: `Z is between X and Y`. */
export class MidpointInstruction implements LocationInstruction {
  readonly kind: InstructionKind = 'between';
  readonly dependencies: readonly string[];
  readonly target: string;
  readonly first: string;
  readonly second: string;
  readonly lineIndex: number;

  constructor(target: string, first: string, second: string, lineIndex: number) {
    this.target = target;
    this.first = first;
    this.second = second;
    this.dependencies = Object.freeze([first, second]);
    this.lineIndex = lineIndex;
    Object.freeze(this);
  }

  evaluateForward(resolved: ReadonlyMap<string, Point2D>): Point2D {
    const a = requirePoint(resolved, this.first);
    const b = requirePoint(resolved, this.second);
    const sumX = a.x + b.x;
    const sumY = a.y + b.y;
    if (sumX % 2n !== 0n || sumY % 2n !== 0n) {
      throw new Error(`Non-integer midpoint for ${this.target} between ${this.first} and ${this.second}`);
    }
    return createPoint(sumX / 2n, sumY / 2n);
  }

  describe(): string {
    return `between ${this.first} & ${this.second}`;
  }
}
