import { describe, expect, it } from 'vitest';
import { parseParticles } from './parser';
import {
  findLongTermClosest,
  findPairCollisionTicks,
  positionAtTick,
  resolveCollisions,
} from './physics';
import type { Particle } from './types';

function makeP(id: number, p: [number, number, number], v: [number, number, number], a: [number, number, number]): Particle {
  return {
    id,
    p: { x: p[0], y: p[1], z: p[2] },
    v: { x: v[0], y: v[1], z: v[2] },
    a: { x: a[0], y: a[1], z: a[2] },
  };
}

function bigDistAtTick(pt: Particle, t: bigint): bigint {
  const s = (t * (t + 1n)) / 2n;
  const ax = BigInt(pt.p.x) + BigInt(pt.v.x) * t + BigInt(pt.a.x) * s;
  const ay = BigInt(pt.p.y) + BigInt(pt.v.y) * t + BigInt(pt.a.y) * s;
  const az = BigInt(pt.p.z) + BigInt(pt.v.z) * t + BigInt(pt.a.z) * s;
  return (ax < 0n ? -ax : ax) + (ay < 0n ? -ay : ay) + (az < 0n ? -az : az);
}

describe('positionAtTick', () => {
  it('computes exact position at t = 0 and positive ticks, rejecting invalid ticks', () => {
    const p = makeP(0, [3, -1, 2], [2, 0, -1], [-1, 2, 0]);
    expect(positionAtTick(p, 0)).toEqual({ x: 3, y: -1, z: 2 });
    expect(positionAtTick(p, 3)).toEqual({ x: 3, y: 11, z: -1 });
    expect(() => positionAtTick(p, -1)).toThrow(RangeError);
    expect(() => positionAtTick(p, 1.5)).toThrow(RangeError);
  });
});

describe('findLongTermClosest', () => {
  it('solves the official Part 1 example and rejects empty input', () => {
    const particles = parseParticles(
      'p=< 3,0,0>, v=< 2,0,0>, a=<-1,0,0>\np=< 4,0,0>, v=< 0,0,0>, a=<-2,0,0>',
    );
    expect(findLongTermClosest(particles)).toBe(0);
    expect(() => findLongTermClosest([])).toThrow(/empty/i);
  });

  it('breaks |a| ties using exact c1 even when |v| is larger but opposes a', () => {
    // Particle 0: a=(2,0,0), v=(-10,0,0) -> c1 = +1*(2*(-10)+2) = -18 (smaller long-term distance)
    // Particle 1: a=(2,0,0), v=(1,0,0) -> c1 = +1*(2*1+2) = +4 (larger long-term distance despite smaller |v|)
    const p0 = makeP(0, [0, 0, 0], [-10, 0, 0], [2, 0, 0]);
    const p1 = makeP(1, [0, 0, 0], [1, 0, 0], [2, 0, 0]);
    expect(findLongTermClosest([p1, p0])).toBe(0);
    const t = 10_000_000n;
    expect(bigDistAtTick(p0, t) < bigDistAtTick(p1, t)).toBe(true);
  });

  it('breaks ties with a = 0, a = v = 0, and identical kinematics by lowest id', () => {
    const constVelA = makeP(0, [100, 0, 0], [1, 0, 0], [0, 0, 0]);
    const constVelB = makeP(1, [0, 0, 0], [2, 0, 0], [0, 0, 0]);
    expect(findLongTermClosest([constVelB, constVelA])).toBe(0);

    const stillFar = makeP(2, [5, -4, 0], [0, 0, 0], [0, 0, 0]);
    const stillNear = makeP(3, [-2, 3, 1], [0, 0, 0], [0, 0, 0]);
    expect(findLongTermClosest([stillFar, stillNear])).toBe(3);

    const dupA = makeP(4, [1, 2, 3], [0, 0, 0], [0, 0, 0]);
    const dupB = makeP(7, [1, 2, 3], [0, 0, 0], [0, 0, 0]);
    expect(findLongTermClosest([dupB, dupA])).toBe(4);
  });
});

describe('findPairCollisionTicks', () => {
  it('handles identical particles and constant-offset non-colliding pairs', () => {
    const a = makeP(0, [1, 2, 3], [4, 5, 6], [7, 8, 9]);
    expect(findPairCollisionTicks(a, makeP(1, [1, 2, 3], [4, 5, 6], [7, 8, 9]))).toEqual([0]);
    expect(findPairCollisionTicks(a, makeP(2, [2, 2, 3], [4, 5, 6], [7, 8, 9]))).toEqual([]);
  });

  it('handles linear collisions (integer, fractional, negative, and axis mismatch)', () => {
    const base = makeP(0, [0, 0, 0], [0, 0, 0], [0, 0, 0]);
    expect(findPairCollisionTicks(base, makeP(1, [-6, 0, 0], [3, 0, 0], [0, 0, 0]))).toEqual([2]);
    expect(findPairCollisionTicks(base, makeP(2, [-5, 0, 0], [2, 0, 0], [0, 0, 0]))).toEqual([]);
    expect(findPairCollisionTicks(base, makeP(3, [6, 0, 0], [3, 0, 0], [0, 0, 0]))).toEqual([]);
    expect(findPairCollisionTicks(base, makeP(4, [-6, 1, 0], [3, 0, 0], [0, 0, 0]))).toEqual([]);
  });

  it('handles quadratic collisions across all discriminant and root cases', () => {
    const origin = makeP(0, [0, 0, 0], [0, 0, 0], [0, 0, 0]);
    // 2 positive roots: p(t) = t(t+1)/2 - 3t + 2 = 0 -> (t-1)(t-4) = 0 -> t = 1, 4
    expect(findPairCollisionTicks(origin, makeP(1, [2, 0, 0], [-3, 0, 0], [1, 0, 0]))).toEqual([1, 4]);
    // 1 positive + 1 negative root: p(t) = (t-2)(t+3)/2 -> a=1, 2v+a=1 -> v=0, p=-3 -> t=2
    expect(findPairCollisionTicks(origin, makeP(2, [-3, 0, 0], [0, 0, 0], [1, 0, 0]))).toEqual([2]);
    // Repeated root D = 0: a=2, v=-3, p=1 -> 2(t-1)^2 = 0 -> t=1
    expect(findPairCollisionTicks(origin, makeP(3, [1, 0, 0], [-3, 0, 0], [2, 0, 0]))).toEqual([1]);
    // Negative discriminant D < 0: a=1, v=0, p=5
    expect(findPairCollisionTicks(origin, makeP(4, [5, 0, 0], [0, 0, 0], [1, 0, 0]))).toEqual([]);
    // Non-square discriminant: a=1, v=0, p=-2 -> t^2+t-4=0 (D=17)
    expect(findPairCollisionTicks(origin, makeP(5, [-2, 0, 0], [0, 0, 0], [1, 0, 0]))).toEqual([]);
    // Fractional root with square D: 4t^2 + 2t - 2 = 0 -> D=36, roots t = -1, 0.5
    expect(findPairCollisionTicks(origin, makeP(6, [-1, 0, 0], [-1, 0, 0], [4, 0, 0]))).toEqual([]);
    // Valid on x at t=1,4 but fails on y
    expect(findPairCollisionTicks(origin, makeP(7, [2, 9, 0], [-3, 0, 0], [1, 0, 0]))).toEqual([]);
  });
});

describe('resolveCollisions', () => {
  it('solves the official Part 2 example and handles no-collision swarms', () => {
    const example = parseParticles([
      'p=<-6,0,0>, v=< 3,0,0>, a=< 0,0,0>',
      'p=<-4,0,0>, v=< 2,0,0>, a=< 0,0,0>',
      'p=<-2,0,0>, v=< 1,0,0>, a=< 0,0,0>',
      'p=< 3,0,0>, v=<-1,0,0>, a=< 0,0,0>',
    ].join('\n'));
    const res = resolveCollisions(example);
    expect(res.survivors).toBe(1);
    expect(res.lastCollisionTick).toBe(2);
    expect(res.destroyedAtTick.get(0)).toBe(2);
    expect(res.destroyedAtTick.get(3)).toBeUndefined();

    const peaceful = resolveCollisions([makeP(0, [0, 0, 0], [0, 0, 0], [0, 0, 0])]);
    expect(peaceful.survivors).toBe(1);
    expect(peaceful.lastCollisionTick).toBe(0);
  });

  it('prevents chained collisions after an earlier elimination and matches tick simulation', () => {
    // A(0) & B(1) collide at t=1 (x=1); C(2) would collide with B at t=3 (x=3) if B survived
    const swarm = [
      makeP(0, [0, 0, 0], [1, 0, 0], [0, 0, 0]),
      makeP(1, [2, 0, 0], [-1, 0, 0], [0, 0, 0]),
      makeP(2, [3, 0, 0], [-2, 0, 0], [1, 0, 0]),
      makeP(3, [10, 0, 0], [0, 0, 0], [1, 0, 0]),
      makeP(4, [15, 0, 0], [-2, 0, 0], [1, 0, 0]), // collides with 3? diff: p=5, v=-2, a=0 -> no
      makeP(5, [14, 0, 0], [-2, 0, 0], [1, 0, 0]), // collides with 3 at t=2 (x=13)
    ];
    const res = resolveCollisions(swarm);
    // Differential oracle: tick-by-tick simulation over t = 0..100
    const alive = new Set(swarm.map((p) => p.id));
    for (let t = 0; t <= 100; t += 1) {
      const buckets = new Map<string, number[]>();
      for (const p of swarm) {
        if (!alive.has(p.id)) continue;
        const pos = positionAtTick(p, t);
        const key = `${pos.x},${pos.y},${pos.z}`;
        const list = buckets.get(key) ?? [];
        list.push(p.id);
        buckets.set(key, list);
      }
      for (const ids of buckets.values()) {
        if (ids.length > 1) ids.forEach((id) => alive.delete(id));
      }
    }
    expect(res.survivors).toBe(alive.size);
    expect(res.destroyedAtTick.get(2)).toBeUndefined();
    expect(res.destroyedAtTick.get(3)).toBe(2);
    expect(res.destroyedAtTick.get(5)).toBe(2);
  });
});
