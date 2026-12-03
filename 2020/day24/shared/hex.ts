export type HexDirection = 'e' | 'se' | 'sw' | 'w' | 'nw' | 'ne';

export interface HexCoord {
  readonly q: number;
  readonly r: number;
}

export interface HexBounds {
  readonly minQ: number;
  readonly maxQ: number;
  readonly minR: number;
  readonly maxR: number;
}

export const HEX_DIRECTION_VECTORS: Readonly<Record<HexDirection, HexCoord>> = Object.freeze({
  e: Object.freeze({ q: 1, r: 0 }),
  se: Object.freeze({ q: 0, r: 1 }),
  sw: Object.freeze({ q: -1, r: 1 }),
  w: Object.freeze({ q: -1, r: 0 }),
  nw: Object.freeze({ q: 0, r: -1 }),
  ne: Object.freeze({ q: 1, r: -1 }),
});

export const HEX_NEIGHBOR_DELTAS: readonly HexCoord[] = Object.freeze(
  Object.values(HEX_DIRECTION_VECTORS),
);

function assertInt(value: number, name: string): void {
  if (!Number.isInteger(value)) {
    throw new RangeError(`${name} must be an integer, got ${value}`);
  }
}

/** Validates that axial hex bounds have integer endpoints with min <= max. */
export function assertValidHexBounds(bounds: HexBounds): void {
  assertInt(bounds.minQ, 'minQ');
  assertInt(bounds.maxQ, 'maxQ');
  assertInt(bounds.minR, 'minR');
  assertInt(bounds.maxR, 'maxR');
  if (bounds.minQ > bounds.maxQ) {
    throw new RangeError(`minQ (${bounds.minQ}) must be <= maxQ (${bounds.maxQ})`);
  }
  if (bounds.minR > bounds.maxR) {
    throw new RangeError(`minR (${bounds.minR}) must be <= maxR (${bounds.maxR})`);
  }
}

/** Immutable sequence of axial hex steps starting from the reference origin (0, 0). */
export class HexPath {
  readonly directions: readonly HexDirection[];

  constructor(directions: readonly HexDirection[]) {
    if (directions.length === 0) {
      throw new RangeError('HexPath must contain at least one direction');
    }
    this.directions = Object.freeze([...directions]);
    Object.freeze(this);
  }

  get stepCount(): number {
    return this.directions.length;
  }

  get target(): HexCoord {
    let q = 0;
    let r = 0;
    for (const dir of this.directions) {
      const vec = HEX_DIRECTION_VECTORS[dir];
      q += vec.q;
      r += vec.r;
    }
    return Object.freeze({ q, r });
  }
}

/** Immutable parsed lobby layout plan holding one HexPath per instruction line. */
export class LobbyPlan {
  readonly paths: readonly HexPath[];

  constructor(paths: readonly HexPath[]) {
    if (paths.length === 0) {
      throw new RangeError('LobbyPlan must contain at least one path');
    }
    this.paths = Object.freeze([...paths]);
    Object.freeze(this);
  }

  get instructionCount(): number {
    return this.paths.length;
  }

  get initialBounds(): HexBounds {
    let minQ = 0;
    let maxQ = 0;
    let minR = 0;
    let maxR = 0;
    for (const path of this.paths) {
      const { q, r } = path.target;
      if (q < minQ) minQ = q;
      if (q > maxQ) maxQ = q;
      if (r < minR) minR = r;
      if (r > maxR) maxR = r;
    }
    return Object.freeze({ minQ, maxQ, minR, maxR });
  }
}

/** Prefix-free scanner parsing a single line of hex step tokens. */
export function parseHexDirections(line: string): readonly HexDirection[] {
  if (line.length === 0) {
    throw new Error('Hex direction line must not be empty');
  }
  const result: HexDirection[] = [];
  let i = 0;
  while (i < line.length) {
    const ch = line[i]!;
    if (ch === 'e' || ch === 'w') {
      result.push(ch);
      i += 1;
    } else if (ch === 'n' || ch === 's') {
      if (i + 1 >= line.length) {
        throw new Error(`Truncated hex direction "${ch}" at index ${i}`);
      }
      const next = line[i + 1]!;
      if (next !== 'e' && next !== 'w') {
        throw new Error(`Invalid hex direction "${ch}${next}" at index ${i}`);
      }
      result.push(`${ch}${next}` as HexDirection);
      i += 2;
    } else {
      throw new Error(`Unknown character "${ch}" at index ${i}`);
    }
  }
  return Object.freeze(result);
}

/** Parses newline-delimited lobby path instructions into an immutable LobbyPlan. */
export function parseLobbyPlan(raw: string): LobbyPlan {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    throw new Error('Lobby layout input must contain at least one path');
  }
  const lines = trimmed.split(/\r?\n/);
  const paths = lines.map((line) => new HexPath(parseHexDirections(line.trim())));
  return new LobbyPlan(paths);
}
