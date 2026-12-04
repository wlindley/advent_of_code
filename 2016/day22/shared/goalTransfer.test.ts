import { describe, expect, it } from 'vitest';
import { DIRS_4 } from '../../../shared/core/grid';
import { solveGoalTransfer, traceGoalTransfer } from './goalTransfer';
import { parseStorageCluster } from './parser';
import { StorageCluster, type ClusterMove, type StorageNode } from './types';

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

function makeNode(x: number, y: number, size: number, used: number): StorageNode {
  return { x, y, size, used, avail: size - used, usePct: Math.floor((used * 100) / size) };
}

function makeRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x1_0000_0000;
  };
}

function bfsOracleSteps(cluster: StorageCluster): number {
  const emptyIdx = cluster.nodes.findIndex((n) => n.used === 0);
  const emptySize = cluster.nodes[emptyIdx]!.size;
  const walls = cluster.nodes.map((n) => n.used > emptySize);
  const v = cluster.nodeCount, w = cluster.width, h = cluster.height;
  const dist = new Int32Array(v * v).fill(-1);
  const start = cluster.goalStartIndex * v + emptyIdx;
  dist[start] = 0;
  const queue = [start];
  for (let head = 0; head < queue.length; head += 1) {
    const state = queue[head]!, eIdx = state % v, gIdx = (state - eIdx) / v;
    if (gIdx === 0) return dist[state]!;
    const ex = eIdx % w, ey = (eIdx - ex) / w;
    for (const [dy, dx] of DIRS_4) {
      const nx = ex + dx, ny = ey + dy;
      if (nx < 0 || nx >= w || ny < 0 || ny >= h) continue;
      const nIdx = ny * w + nx;
      if (walls[nIdx]) continue;
      const nextState = (nIdx === gIdx ? eIdx : gIdx) * v + nIdx;
      if (dist[nextState] !== -1) continue;
      dist[nextState] = dist[state]! + 1;
      queue.push(nextState);
    }
  }
  return -1;
}

function verifyMoves(cluster: StorageCluster, moves: readonly ClusterMove[], wallIndices: readonly number[]): void {
  const walls = new Set(wallIndices);
  let empty = cluster.nodes.findIndex((n) => n.used === 0);
  let goal = cluster.goalStartIndex;
  for (const move of moves) {
    expect(move.toIndex).toBe(empty);
    expect(walls.has(move.fromIndex)).toBe(false);
    const a = cluster.nodeAtIndex(move.fromIndex);
    const b = cluster.nodeAtIndex(move.toIndex);
    expect(Math.abs(a.x - b.x) + Math.abs(a.y - b.y)).toBe(1);
    if (goal === move.fromIndex) goal = move.toIndex;
    empty = move.fromIndex;
  }
  expect(goal).toBe(cluster.targetIndex);
}

function buildObstacleGrid(
  w: number, h: number, emptyX: number, emptyY: number, wallCoords: ReadonlySet<number>,
): StorageCluster {
  const nodes: StorageNode[] = [];
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const idx = y * w + x;
      if (x === emptyX && y === emptyY) nodes.push(makeNode(x, y, 10, 0));
      else if (wallCoords.has(idx)) nodes.push(makeNode(x, y, 50, 40));
      else nodes.push(makeNode(x, y, 10, 6));
    }
  }
  return new StorageCluster(w, h, nodes);
}

describe('solveGoalTransfer', () => {
  it('solves the official 3x3 example in 7 moves with valid transfers', () => {
    const cluster = parseStorageCluster(EXAMPLE_INPUT);
    const sol = solveGoalTransfer(cluster);

    expect(sol.steps).toBe(7);
    expect(sol.moves).toHaveLength(7);
    expect(sol.wallIndices).toEqual([6]);
    verifyMoves(cluster, sol.moves, sol.wallIndices);
  });

  it('matches heuristic-free BFS oracle across 30 seeded random grids with row-0/1 and L-bend walls', () => {
    const rng = makeRng(20162202);
    let solved = 0;
    let attempts = 0;
    while (solved < 30 && attempts < 200) {
      attempts += 1;
      const w = 3 + Math.floor(rng() * 4);
      const h = 3 + Math.floor(rng() * 4);
      const emptyX = Math.floor(rng() * w);
      const emptyY = Math.floor(rng() * h);
      if (emptyX === w - 1 && emptyY === 0) continue;
      const walls = new Set<number>();
      for (let y = 0; y < h; y += 1) {
        for (let x = 0; x < w; x += 1) {
          if ((x === 0 && y === 0) || (x === w - 1 && y === 0) || (x === emptyX && y === emptyY)) continue;
          if (rng() < 0.25) walls.add(y * w + x);
        }
      }
      const cluster = buildObstacleGrid(w, h, emptyX, emptyY, walls);
      const expected = bfsOracleSteps(cluster);
      if (expected === -1) continue;
      const sol = solveGoalTransfer(cluster);
      expect(sol.steps).toBe(expected);
      verifyMoves(cluster, sol.moves, sol.wallIndices);
      solved += 1;
    }
    expect(solved).toBe(30);
  });

  it('handles small grids and rejects invalid or unreachable configurations', () => {
    const oneByOne = new StorageCluster(1, 1, [makeNode(0, 0, 10, 5)]);
    expect(solveGoalTransfer(oneByOne).steps).toBe(0);
    expect(solveGoalTransfer(buildObstacleGrid(2, 1, 0, 0, new Set())).steps).toBe(1);
    expect(() => solveGoalTransfer(buildObstacleGrid(3, 1, 0, 0, new Set()))).toThrow(/cannot reach/i);
    expect(() => solveGoalTransfer(buildObstacleGrid(3, 3, 0, 2, new Set([1, 3, 4])))).toThrow(/cannot reach/i);
    expect(() => solveGoalTransfer(new StorageCluster(2, 1, [makeNode(0, 0, 10, 5), makeNode(1, 0, 10, 5)]))).toThrow(/exactly 1 empty/i);
    expect(() => solveGoalTransfer(new StorageCluster(2, 1, [makeNode(0, 0, 10, 0), makeNode(1, 0, 10, 0)]))).toThrow(/exactly 1 empty/i);
    expect(() => solveGoalTransfer(new StorageCluster(2, 2, [
      makeNode(0, 0, 10, 0), makeNode(1, 0, 8, 5), makeNode(0, 1, 10, 9), makeNode(1, 1, 10, 5),
    ]))).toThrow(/minimum movable/i);
    expect(() => solveGoalTransfer(buildObstacleGrid(2, 2, 0, 1, new Set([1])))).toThrow(/wall/i);
    expect(() => solveGoalTransfer(buildObstacleGrid(2, 2, 0, 1, new Set([0])))).toThrow(/wall/i);
  });
});

describe('traceGoalTransfer', () => {
  it('traces initial and post-move frames with empty and goal trails', () => {
    const cluster = parseStorageCluster(EXAMPLE_INPUT);
    const frames = traceGoalTransfer(cluster, 20);
    expect(frames).toHaveLength(8);
    expect(frames[0]!.movesExecuted).toBe(0);
    expect(frames[0]!.goalIndex).toBe(2);
    expect(frames[0]!.emptyIndex).toBe(4);
    expect(frames[7]!.movesExecuted).toBe(7);
    expect(frames[7]!.goalIndex).toBe(0);
    expect(frames[7]!.goalTrail).toEqual([2, 1, 0]);
    expect(frames[7]!.emptyTrail).toHaveLength(8);
  });

  it('downsamples frames and handles width === 1 with or without empty node', () => {
    const cluster = parseStorageCluster(EXAMPLE_INPUT);
    const sampled = traceGoalTransfer(cluster, 3);
    expect(sampled).toHaveLength(3);
    expect(sampled[2]!.movesExecuted).toBe(7);
    expect(sampled[2]!.goalIndex).toBe(0);
    const f1 = traceGoalTransfer(new StorageCluster(1, 1, [makeNode(0, 0, 10, 0)]), 10);
    expect(f1).toHaveLength(1);
    expect(f1[0]!.emptyIndex).toBe(0);
    const f2 = traceGoalTransfer(new StorageCluster(1, 1, [makeNode(0, 0, 10, 5)]), 10);
    expect(f2).toHaveLength(1);
    expect(f2[0]!.emptyIndex).toBeNull();
    expect(f2[0]!.emptyTrail).toEqual([]);
  });
});
