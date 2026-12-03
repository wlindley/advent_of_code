import { describe, expect, it } from 'vitest';
import { manhattanDist, originDist } from './geometry';
import {
  compareSearchNodes,
  findOptimalTeleportPoint,
  findStrongestNanobot,
  findStrongestRange,
  traceOptimalPoint,
  traceStrongestRange,
  type SearchNode,
} from './octree';
import { parseNanobots } from './parser';
import type { Nanobot } from './types';

const PART1_EXAMPLE = `pos=<0,0,0>, r=4
pos=<1,0,0>, r=1
pos=<4,0,0>, r=3
pos=<0,2,0>, r=1
pos=<0,5,0>, r=3
pos=<0,0,3>, r=1
pos=<1,1,1>, r=1
pos=<1,1,2>, r=1
pos=<1,3,1>, r=1`;

const PART2_EXAMPLE = `pos=<10,12,12>, r=2
pos=<12,14,12>, r=2
pos=<12,12,14>, r=2
pos=<16,12,12>, r=4
pos=<14,14,14>, r=6
pos=<50,50,50>, r=200
pos=<10,10,10>, r=5`;

function bruteForceOracle(bots: readonly Nanobot[]): { count: number; dist: number } {
  let minX = 0, maxX = 0, minY = 0, maxY = 0, minZ = 0, maxZ = 0;
  for (const b of bots) {
    minX = Math.min(minX, b.x - b.r); maxX = Math.max(maxX, b.x + b.r);
    minY = Math.min(minY, b.y - b.r); maxY = Math.max(maxY, b.y + b.r);
    minZ = Math.min(minZ, b.z - b.r); maxZ = Math.max(maxZ, b.z + b.r);
  }
  let bestCount = -1;
  let bestDist = Infinity;
  for (let x = minX; x <= maxX; x += 1) {
    for (let y = minY; y <= maxY; y += 1) {
      for (let z = minZ; z <= maxZ; z += 1) {
        let count = 0;
        for (const b of bots) {
          if (Math.abs(x - b.x) + Math.abs(y - b.y) + Math.abs(z - b.z) <= b.r) count += 1;
        }
        const d = Math.abs(x) + Math.abs(y) + Math.abs(z);
        if (count > bestCount || (count === bestCount && d < bestDist)) {
          bestCount = count;
          bestDist = d;
        }
      }
    }
  }
  return { count: bestCount, dist: bestDist };
}

function makeSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function assertMatchesOracle(bots: readonly Nanobot[]): void {
  const oracle = bruteForceOracle(bots);
  const res = findOptimalTeleportPoint(bots);
  expect(res.inRangeCount).toBe(oracle.count);
  expect(res.originDist).toBe(oracle.dist);
  expect(originDist(res.point)).toBe(oracle.dist);
  let actualCount = 0;
  for (const b of bots) {
    if (manhattanDist(res.point, b) <= b.r) actualCount += 1;
  }
  expect(actualCount).toBe(oracle.count);
}

describe('2018 Day 23 octree and strongest-range solver', () => {
  it('solves Part 1 example and rejects empty bot lists', () => {
    expect(() => findStrongestNanobot([])).toThrow(RangeError);
    expect(() => findOptimalTeleportPoint([])).toThrow(RangeError);
    const laterStrongest = findStrongestNanobot(parseNanobots('pos=<0,0,0>, r=1\npos=<2,0,0>, r=5'));
    expect(laterStrongest.index).toBe(1);
    const bots = parseNanobots(PART1_EXAMPLE);
    const res = findStrongestRange(bots);
    expect(res.strongest.index).toBe(0);
    expect(res.strongest.r).toBe(4);
    expect(res.inRangeCount).toBe(7);
    expect(res.inRangeIndices).toEqual([0, 1, 2, 3, 5, 6, 7]);
    expect(Object.isFrozen(res)).toBe(true);
  });

  it('compares search nodes by activeBots desc, minOriginDist asc, then box size asc', () => {
    const b1: Nanobot = { index: 0, x: 0, y: 0, z: 0, r: 1 };
    const b2: Nanobot = { index: 1, x: 1, y: 0, z: 0, r: 1 };
    const boxSmall = { minX: 0, minY: 0, minZ: 0, size: 1 };
    const boxLarge = { minX: 0, minY: 0, minZ: 0, size: 4 };
    const nMore: SearchNode = { box: boxLarge, activeBots: [b1, b2], minOriginDist: 5 };
    const nNear: SearchNode = { box: boxLarge, activeBots: [b1], minOriginDist: 1 };
    const nFar: SearchNode = { box: boxLarge, activeBots: [b1], minOriginDist: 3 };
    const nTiny: SearchNode = { box: boxSmall, activeBots: [b1], minOriginDist: 3 };
    expect(compareSearchNodes(nMore, nNear)).toBeLessThan(0);
    expect(compareSearchNodes(nNear, nFar)).toBeLessThan(0);
    expect(compareSearchNodes(nTiny, nFar)).toBeLessThan(0);
  });

  it('solves Part 2 example, edge cases, huge spans, and 30 seeded worlds vs oracle', () => {
    const p2 = findOptimalTeleportPoint(parseNanobots(PART2_EXAMPLE));
    expect(p2.point).toEqual({ x: 12, y: 12, z: 12 });
    expect(p2.inRangeCount).toBe(6);
    expect(p2.originDist).toBe(36);
    expect(p2.boxesPopped).toBeGreaterThan(1);

    assertMatchesOracle(parseNanobots('pos=<0,0,0>, r=0'));
    assertMatchesOracle(parseNanobots('pos=<10,0,0>, r=5'));
    assertMatchesOracle(parseNanobots('pos=<-5,-4,-3>, r=4'));
    assertMatchesOracle(parseNanobots('pos=<-3,0,0>, r=1\npos=<3,0,0>, r=1'));

    const huge = findOptimalTeleportPoint(parseNanobots('pos=<1500000000,0,0>, r=500000000'));
    expect(huge.originDist).toBe(1_000_000_000);

    const rand = makeSeededRng(201823);
    for (let w = 0; w < 30; w += 1) {
      const count = 2 + Math.floor(rand() * 5);
      const bots: Nanobot[] = [];
      for (let i = 0; i < count; i += 1) {
        bots.push(Object.freeze({
          index: i,
          x: Math.floor(rand() * 9) - 4,
          y: Math.floor(rand() * 9) - 4,
          z: Math.floor(rand() * 9) - 4,
          r: Math.floor(rand() * 5),
        }));
      }
      assertMatchesOracle(bots);
    }
  });

  it('generates bounded traces for both modes and validates maxSteps', () => {
    const p1Bots = parseNanobots(PART1_EXAMPLE);
    expect(() => traceStrongestRange(p1Bots, 0)).toThrow(RangeError);
    expect(() => traceOptimalPoint(p1Bots, 1.5)).toThrow(RangeError);

    const p1Frames = traceStrongestRange(p1Bots, 4);
    expect(p1Frames).toHaveLength(4);
    expect(p1Frames[0]!.currentRadius).toBe(0);
    expect(p1Frames[3]!.currentRadius).toBe(4);
    expect(p1Frames[3]!.inRangeCount).toBe(7);

    const p2Bots = parseNanobots(PART2_EXAMPLE);
    const p2Frames = traceOptimalPoint(p2Bots, 6);
    expect(p2Frames.length).toBeLessThanOrEqual(6);
    expect(p2Frames[0]!.optimalPoint).toBeNull();
    const last = p2Frames[p2Frames.length - 1]!;
    expect(last.optimalPoint).toEqual({ x: 12, y: 12, z: 12 });
    expect(last.originDist).toBe(36);

    const single = traceOptimalPoint(parseNanobots('pos=<0,0,0>, r=0'), 4);
    expect(single).toHaveLength(1);
    expect(single[0]!.optimalPoint).toEqual({ x: 0, y: 0, z: 0 });
  });
});
