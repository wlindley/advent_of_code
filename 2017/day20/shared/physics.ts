import { bigintIsqrt } from '../../../shared/core';
import type { Particle, Vec3 } from './types';

interface AsymptoticRank {
  readonly id: number;
  readonly c2: number;
  readonly c1: number;
  readonly c0: number;
}

interface AxisPoly {
  readonly a: bigint;
  readonly b: bigint;
  readonly c: bigint;
}

interface CollisionEvent {
  readonly tick: number;
  readonly idA: number;
  readonly idB: number;
}

function ultimateSign(a: number, v: number, p: number): number {
  if (a !== 0) return Math.sign(a);
  return v !== 0 ? Math.sign(v) : Math.sign(p);
}

function computeRank(pt: Particle): AsymptoticRank {
  const sx = ultimateSign(pt.a.x, pt.v.x, pt.p.x);
  const sy = ultimateSign(pt.a.y, pt.v.y, pt.p.y);
  const sz = ultimateSign(pt.a.z, pt.v.z, pt.p.z);
  return {
    id: pt.id,
    c2: Math.abs(pt.a.x) + Math.abs(pt.a.y) + Math.abs(pt.a.z),
    c1: sx * (2 * pt.v.x + pt.a.x) + sy * (2 * pt.v.y + pt.a.y) + sz * (2 * pt.v.z + pt.a.z),
    c0: 2 * (sx * pt.p.x + sy * pt.p.y + sz * pt.p.z),
  };
}

function isBetterRank(a: AsymptoticRank, b: AsymptoticRank): boolean {
  if (a.c2 !== b.c2) return a.c2 < b.c2;
  if (a.c1 !== b.c1) return a.c1 < b.c1;
  if (a.c0 !== b.c0) return a.c0 < b.c0;
  return a.id < b.id;
}

function makeAxisPoly(dp: number, dv: number, da: number): AxisPoly {
  const a = BigInt(da);
  return { a, b: 2n * BigInt(dv) + a, c: 2n * BigInt(dp) };
}

function axisDiffPolys(p1: Particle, p2: Particle): readonly AxisPoly[] {
  return [
    makeAxisPoly(p1.p.x - p2.p.x, p1.v.x - p2.v.x, p1.a.x - p2.a.x),
    makeAxisPoly(p1.p.y - p2.p.y, p1.v.y - p2.v.y, p1.a.y - p2.a.y),
    makeAxisPoly(p1.p.z - p2.p.z, p1.v.z - p2.v.z, p1.a.z - p2.a.z),
  ];
}

function solveAxisCandidates(poly: AxisPoly): readonly bigint[] {
  const { a, b, c } = poly;
  if (a === 0n) {
    if (b === 0n || -c % b !== 0n) return [];
    const t = -c / b;
    return t >= 0n ? [t] : [];
  }
  const disc = b * b - 4n * a * c;
  if (disc < 0n) return [];
  const root = bigintIsqrt(disc);
  if (root * root !== disc) return [];
  const den = 2n * a;
  const nums = root === 0n ? [-b] : [-b - root, -b + root];
  const out: bigint[] = [];
  for (const num of nums) {
    if (num % den !== 0n) continue;
    const t = num / den;
    if (t >= 0n) out.push(t);
  }
  return out;
}

function collectCollisionEvents(particles: readonly Particle[]): CollisionEvent[] {
  const events: CollisionEvent[] = [];
  for (let i = 0; i < particles.length; i += 1) {
    for (let j = i + 1; j < particles.length; j += 1) {
      const a = particles[i]!;
      const b = particles[j]!;
      for (const tick of findPairCollisionTicks(a, b)) {
        events.push({ tick, idA: a.id, idB: b.id });
      }
    }
  }
  events.sort((x, y) => x.tick - y.tick);
  return events;
}

/** Exact integer position `p + v*t + a*t*(t+1)/2` at non-negative integer `tick`. */
export function positionAtTick(particle: Particle, tick: number): Vec3 {
  if (!Number.isInteger(tick) || tick < 0) {
    throw new RangeError(`tick must be a non-negative integer, got ${tick}`);
  }
  const s = (tick * (tick + 1)) / 2;
  return Object.freeze({
    x: particle.p.x + particle.v.x * tick + particle.a.x * s,
    y: particle.p.y + particle.v.y * tick + particle.a.y * s,
    z: particle.p.z + particle.v.z * tick + particle.a.z * s,
  });
}

/** Returns the id of the particle staying closest to `<0,0,0>` as `t -> +infinity`. */
export function findLongTermClosest(particles: readonly Particle[]): number {
  if (particles.length === 0) {
    throw new Error('Particle list must not be empty');
  }
  let best = computeRank(particles[0]!);
  for (let i = 1; i < particles.length; i += 1) {
    const candidate = computeRank(particles[i]!);
    if (isBetterRank(candidate, best)) best = candidate;
  }
  return best.id;
}

/** Returns ascending non-negative integer ticks where `p1` and `p2` occupy identical 3D positions. */
export function findPairCollisionTicks(p1: Particle, p2: Particle): readonly number[] {
  const axes = axisDiffPolys(p1, p2);
  const firstNonZero = axes.find((ax) => ax.a !== 0n || ax.b !== 0n || ax.c !== 0n);
  if (firstNonZero === undefined) return Object.freeze([0]);
  const matches = solveAxisCandidates(firstNonZero)
    .filter((t) => axes.every((ax) => ax.a * t * t + ax.b * t + ax.c === 0n))
    .map((t) => Number(t))
    .sort((a, b) => a - b);
  return Object.freeze(matches);
}

/** Resolves all simultaneous pairwise collisions in chronological order and counts survivors. */
export function resolveCollisions(particles: readonly Particle[]): {
  readonly survivors: number;
  readonly destroyedAtTick: ReadonlyMap<number, number>;
  readonly lastCollisionTick: number;
} {
  const events = collectCollisionEvents(particles);
  const destroyedAtTick = new Map<number, number>();
  let lastCollisionTick = 0;
  let idx = 0;
  while (idx < events.length) {
    const tick = events[idx]!.tick;
    const doomed = new Set<number>();
    while (idx < events.length && events[idx]!.tick === tick) {
      const ev = events[idx]!;
      if (!destroyedAtTick.has(ev.idA) && !destroyedAtTick.has(ev.idB)) {
        doomed.add(ev.idA);
        doomed.add(ev.idB);
      }
      idx += 1;
    }
    if (doomed.size > 0) {
      lastCollisionTick = tick;
      for (const id of doomed) destroyedAtTick.set(id, tick);
    }
  }
  return { survivors: particles.length - destroyedAtTick.size, destroyedAtTick, lastCollisionTick };
}
