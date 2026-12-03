export const DEFAULT_MAX_TRACE_STEPS = 41;

export const EXAMPLE_PART1_ANSWER = 'HI';
export const EXAMPLE_PART2_ANSWER = '3';

export const EXAMPLE_STARS_INPUT = [
  'position=< 9,  1> velocity=< 0,  2>',
  'position=< 7,  0> velocity=<-1,  0>',
  'position=< 3, -2> velocity=<-1,  1>',
  'position=< 6, 10> velocity=<-2, -1>',
  'position=< 2, -4> velocity=< 2,  2>',
  'position=<-6, 10> velocity=< 2, -2>',
  'position=< 1,  8> velocity=< 1, -1>',
  'position=< 1,  7> velocity=< 1,  0>',
  'position=<-3, 11> velocity=< 1, -2>',
  'position=< 7,  6> velocity=<-1, -1>',
  'position=<-2,  3> velocity=< 1,  0>',
  'position=<-4,  3> velocity=< 2,  0>',
  'position=<10, -3> velocity=<-1,  1>',
  'position=< 5, 11> velocity=< 1, -2>',
  'position=< 4,  7> velocity=< 0, -1>',
  'position=< 8, -2> velocity=< 0,  1>',
  'position=<15,  0> velocity=<-2,  0>',
  'position=< 1,  6> velocity=< 1,  0>',
  'position=< 8,  9> velocity=< 0, -1>',
  'position=< 3,  3> velocity=<-1,  1>',
  'position=< 0,  5> velocity=< 0, -1>',
  'position=<-2,  2> velocity=< 2,  0>',
  'position=< 5, -2> velocity=< 1,  2>',
  'position=< 1,  4> velocity=< 2,  1>',
  'position=<-2,  7> velocity=< 2, -2>',
  'position=< 3,  6> velocity=<-1, -1>',
  'position=< 5,  0> velocity=< 1,  0>',
  'position=<-6,  0> velocity=< 2,  0>',
  'position=< 5,  9> velocity=< 1, -2>',
  'position=<14,  7> velocity=<-2,  0>',
  'position=<-3,  6> velocity=< 2, -1>',
].join('\n');

export interface StarPoint {
  readonly x: number;
  readonly y: number;
  readonly vx: number;
  readonly vy: number;
}

export interface SkyBounds {
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
  readonly width: number;
  readonly height: number;
  readonly area: bigint;
}

export interface StarTraceFrame {
  readonly stepIndex: number;
  readonly time: number;
  readonly alignedTime: number;
  readonly bounds: SkyBounds;
  readonly points: readonly (readonly [number, number])[];
  readonly isAligned: boolean;
  readonly decodedMessage: string | null;
}

/** Immutable collection of stars with initial positions and velocities. */
export class StarField {
  readonly stars: readonly StarPoint[];

  constructor(stars: readonly StarPoint[]) {
    if (stars.length === 0) {
      throw new RangeError('StarField requires at least one star');
    }
    this.stars = Object.freeze(stars.map((s) => Object.freeze({ ...s })));
    Object.freeze(this);
  }

  get count(): number {
    return this.stars.length;
  }

  positionsAt(time: number): readonly (readonly [number, number])[] {
    const out: (readonly [number, number])[] = [];
    for (const s of this.stars) {
      out.push(Object.freeze([s.x + s.vx * time, s.y + s.vy * time] as const));
    }
    return Object.freeze(out);
  }

  boundsAt(time: number): SkyBounds {
    const first = this.stars[0]!;
    let minX = first.x + first.vx * time;
    let maxX = minX;
    let minY = first.y + first.vy * time;
    let maxY = minY;
    for (let i = 1; i < this.stars.length; i += 1) {
      const s = this.stars[i]!;
      const px = s.x + s.vx * time;
      const py = s.y + s.vy * time;
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const width = maxX - minX + 1;
    const height = maxY - minY + 1;
    const area = BigInt(width) * BigInt(height);
    return Object.freeze({ minX, maxX, minY, maxY, width, height, area });
  }
}
