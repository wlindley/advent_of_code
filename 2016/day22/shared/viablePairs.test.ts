import { describe, expect, it } from 'vitest';
import { parseStorageCluster } from './parser';
import { StorageCluster, type StorageNode } from './types';
import { countViablePairs, traceViablePairs } from './viablePairs';

const EXAMPLE_INPUT = [
  'Filesystem            Size  Used  Avail  Use%',
  '/dev/grid/node-x0-y0   10T    8T     2T   80%',
  '/dev/grid/node-x0-y1   11T    6T     5T   54%',
  '/dev/grid/node-x0-y2   32T   28T     4T   87%',
  '/dev/grid/node-x1-y0    9T    7T     2T   77%',
  '/dev/grid/node-x1-y1    8T    0T     8T    0%',
  '/dev/grid/node-x1-y2   11T    7T     4T   63%',
  '/dev/grid/node-x2-y0   10T    6T     4T   60%',
  '/dev/grid/node-x2-y1    9T    8T     1T   88%',
  '/dev/grid/node-x2-y2    9T    6T     3T   66%',
].join('\n');

function bruteForceViablePairs(cluster: StorageCluster): number {
  let total = 0;
  for (let i = 0; i < cluster.nodeCount; i += 1) {
    const a = cluster.nodeAtIndex(i);
    if (a.used === 0) continue;
    for (let j = 0; j < cluster.nodeCount; j += 1) {
      if (i !== j && a.used <= cluster.nodeAtIndex(j).avail) {
        total += 1;
      }
    }
  }
  return total;
}

function makeRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

function buildRandomCluster(rng: () => number, width: number, height: number): StorageCluster {
  const nodes: StorageNode[] = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const size = 10 + Math.floor(rng() * 40);
      const roll = rng();
      const used = roll < 0.12 ? 0 : Math.floor(rng() * (size + 1));
      const avail = size - used;
      const usePct = Math.floor((used * 100) / size);
      nodes.push({ x, y, size, used, avail, usePct });
    }
  }
  return new StorageCluster(width, height, nodes);
}

describe('countViablePairs', () => {
  it('counts 7 viable pairs on the official 3x3 example', () => {
    const cluster = parseStorageCluster(EXAMPLE_INPUT);
    expect(countViablePairs(cluster)).toBe(7);
  });

  it('excludes self-pairs when 0 < used <= avail and skips empty sources', () => {
    const nodes: StorageNode[] = [
      { x: 0, y: 0, size: 10, used: 3, avail: 7, usePct: 30 },
      { x: 1, y: 0, size: 10, used: 4, avail: 6, usePct: 40 },
      { x: 0, y: 1, size: 10, used: 0, avail: 10, usePct: 0 },
      { x: 1, y: 1, size: 10, used: 9, avail: 1, usePct: 90 },
    ];
    const cluster = new StorageCluster(2, 2, nodes);
    expect(countViablePairs(cluster)).toBe(bruteForceViablePairs(cluster));
    expect(countViablePairs(cluster)).toBe(5);
  });

  it('matches O(N^2) oracle across 50 seeded random clusters', () => {
    const rng = makeRng(20162201);
    for (let trial = 0; trial < 50; trial += 1) {
      const width = 2 + Math.floor(rng() * 7);
      const height = 2 + Math.floor(rng() * 7);
      const cluster = buildRandomCluster(rng, width, height);
      expect(countViablePairs(cluster)).toBe(bruteForceViablePairs(cluster));
    }
  });
});

describe('traceViablePairs', () => {
  it('emits full scan frames with active targets, walls, and cumulative counts', () => {
    const cluster = parseStorageCluster(EXAMPLE_INPUT);
    const frames = traceViablePairs(cluster, 20);

    expect(frames).toHaveLength(9);
    expect(frames[0]!.activeSourceIndex).toBe(0);
    expect(frames[0]!.emptyIndex).toBe(4);
    expect(frames[0]!.wallIndices).toEqual([6]);
    expect(frames[0]!.viableTargetsForSource).toEqual([4]);
    expect(frames[4]!.viableTargetsForSource).toEqual([]);
    expect(frames[6]!.viableTargetsForSource).toEqual([]);
    expect(frames[8]!.cumulativeViablePairs).toBe(7);
  });

  it('downsamples frames while preserving exact final cumulative viable pair count', () => {
    const cluster = parseStorageCluster(EXAMPLE_INPUT);
    const frames = traceViablePairs(cluster, 4);

    expect(frames).toHaveLength(4);
    expect(frames.map((f) => f.activeSourceIndex)).toEqual([0, 3, 5, 8]);
    expect(frames[3]!.cumulativeViablePairs).toBe(7);
  });

  it('handles grids with no empty nodes gracefully', () => {
    const cluster = new StorageCluster(1, 1, [{ x: 0, y: 0, size: 10, used: 5, avail: 5, usePct: 50 }]);
    const frames = traceViablePairs(cluster, 10);

    expect(frames).toHaveLength(1);
    expect(frames[0]!.emptyIndex).toBeNull();
    expect(frames[0]!.cumulativeViablePairs).toBe(0);
    expect(frames[0]!.wallIndices).toEqual([]);
  });
});
