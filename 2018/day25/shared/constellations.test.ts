import { describe, expect, it } from 'vitest';
import { clusterConstellations, manhattan4D, traceConstellations } from './constellations';
import { parsePoints } from './parser';
import { CONSTELLATION_MAX_DIST, type Point4D } from './types';

const EXAMPLE_1 = ` 0,0,0,0
 3,0,0,0
 0,3,0,0
 0,0,3,0
 0,0,0,3
 0,0,0,6
 9,0,0,0
12,0,0,0`;

const EXAMPLE_2 = `-1,2,2,0
0,0,2,-2
0,0,0,-2
-1,2,0,0
-2,-2,-2,2
3,0,2,-1
-1,3,2,2
-1,0,-1,0
0,2,1,-2
3,0,0,0`;

const EXAMPLE_3 = `1,-1,0,1
2,0,-1,0
3,2,-1,0
0,0,3,1
0,0,-1,-1
2,3,-2,0
-2,2,0,0
2,-2,0,-1
1,-1,0,-1
3,2,0,2`;

const EXAMPLE_4 = `1,-1,-1,-2
-2,-2,0,1
0,2,1,3
-2,3,-2,1
0,2,3,-2
-1,-1,1,-2
0,-2,-1,0
-2,2,3,-1
1,2,2,0
-1,-2,0,-2`;

function bfsOracle(points: readonly Point4D[]): { count: number; largestSize: number } {
  const visited = new Uint8Array(points.length);
  let count = 0;
  let largestSize = 0;
  for (let start = 0; start < points.length; start += 1) {
    if (visited[start] === 1) continue;
    visited[start] = 1;
    count += 1;
    const queue = [start];
    let size = 0;
    while (queue.length > 0) {
      const curr = queue.pop()!;
      size += 1;
      for (let next = 0; next < points.length; next += 1) {
        if (visited[next] === 0 && manhattan4D(points[curr]!, points[next]!) <= CONSTELLATION_MAX_DIST) {
          visited[next] = 1;
          queue.push(next);
        }
      }
    }
    largestSize = Math.max(largestSize, size);
  }
  return { count, largestSize };
}

function makeSeededCloud(seed: number, count: number): readonly Point4D[] {
  let state = seed >>> 0;
  const nextInt = (): number => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return (state % 11) - 5;
  };
  return Array.from({ length: count }, (_, index) => ({
    index,
    x: nextInt(),
    y: nextInt(),
    z: nextInt(),
    t: nextInt(),
  }));
}

describe('manhattan4D', () => {
  it('computes L1 distance across all four coordinates', () => {
    const a: Point4D = { index: 0, x: -1, y: 2, z: -3, t: 4 };
    const b: Point4D = { index: 1, x: 2, y: -1, z: 0, t: 1 };
    expect(manhattan4D(a, b)).toBe(12);
  });
});

describe('clusterConstellations', () => {
  it.each([
    [1, EXAMPLE_1, 2, 6],
    [2, EXAMPLE_2, 4, 4],
    [3, EXAMPLE_3, 3, 8],
    [4, EXAMPLE_4, 8, 2],
  ])('clusters official AoC example %i into %i constellations', (_id, raw, expectedCount, expectedLargest) => {
    const result = clusterConstellations(parsePoints(raw));
    expect(result.count).toBe(expectedCount);
    expect(result.largestSize).toBe(expectedLargest);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.edges)).toBe(true);
    expect(Object.isFrozen(result.componentIds)).toBe(true);
  });

  it('merges two constellations when a bridge point 6,0,0,0 is added', () => {
    const bridged = clusterConstellations(parsePoints(`${EXAMPLE_1}\n6,0,0,0`));
    expect(bridged.count).toBe(1);
    expect(bridged.largestSize).toBe(9);
  });

  it('handles a single isolated point with zero spanning-forest edges', () => {
    const result = clusterConstellations(parsePoints('4,-2,1,0'));
    expect(result.count).toBe(1);
    expect(result.largestSize).toBe(1);
    expect(result.edges).toEqual([]);
    expect(result.componentIds).toEqual([0]);
  });

  it('rejects empty point lists', () => {
    expect(() => clusterConstellations([])).toThrow(/at least one 4D point/i);
  });

  it('matches an independent BFS oracle over 25 seeded 4D clouds', () => {
    for (let seed = 1; seed <= 25; seed += 1) {
      const cloud = makeSeededCloud(seed * 97, 12 + (seed % 9));
      const dsuResult = clusterConstellations(cloud);
      const oracle = bfsOracle(cloud);
      expect(dsuResult.count).toBe(oracle.count);
      expect(dsuResult.largestSize).toBe(oracle.largestSize);
      expect(dsuResult.edges.length).toBe(cloud.length - dsuResult.count);
    }
  });
});

describe('traceConstellations', () => {
  it('emits full step-by-step trace when within maxSteps', () => {
    const points = parsePoints(EXAMPLE_1);
    const frames = traceConstellations(points, 12);
    expect(frames.length).toBe(7);
    expect(frames[0]!.constellationCount).toBe(8);
    expect(frames[0]!.lastMergedEdge).toBeNull();
    expect(frames[0]!.edges).toEqual([]);
    expect(frames[6]!.constellationCount).toBe(2);
    expect(frames[6]!.edges.length).toBe(6);
    expect(frames[6]!.lastMergedEdge).not.toBeNull();
    expect(Object.isFrozen(frames)).toBe(true);
  });

  it('samples endpoints when maxSteps is 1 or smaller than full trace', () => {
    const points = parsePoints(EXAMPLE_1);
    const single = traceConstellations(points, 1);
    expect(single.length).toBe(1);
    expect(single[0]!.constellationCount).toBe(2);
    expect(single[0]!.step).toBe(0);
    expect(single[0]!.totalSteps).toBe(1);

    const sampled = traceConstellations(points, 4);
    expect(sampled.length).toBe(4);
    expect(sampled[0]!.constellationCount).toBe(8);
    expect(sampled[3]!.constellationCount).toBe(2);
  });

  it('rejects invalid maxSteps and empty point arrays', () => {
    const points = parsePoints('0,0,0,0');
    expect(() => traceConstellations(points, 0)).toThrow(/positive integer/i);
    expect(() => traceConstellations([], 4)).toThrow(/at least one 4D point/i);
  });
});
