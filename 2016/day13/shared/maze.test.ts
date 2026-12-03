import { describe, expect, it } from 'vitest';
import {
  CubicleMazeSolver,
  createReachableWithinPolicy,
  createShortestPathPolicy,
  isWall,
} from './maze';

const EXAMPLE_GRID_10 = [
  '.#.####.##',
  '..#..#...#',
  '#....##...',
  '###.#.###.',
  '.##..#..#.',
  '..##....#.',
  '#...##.###',
];

describe('isWall', () => {
  it('matches the 10x7 procedural layout for favoriteNumber = 10', () => {
    for (let y = 0; y < EXAMPLE_GRID_10.length; y += 1) {
      const row = EXAMPLE_GRID_10[y]!;
      for (let x = 0; x < row.length; x += 1) {
        expect(isWall(x, y, 10)).toBe(row[x] === '#');
      }
    }
  });

  it('rejects negative or non-integer coordinates and invalid favoriteNumber', () => {
    expect(() => isWall(-1, 0, 10)).toThrow(RangeError);
    expect(() => isWall(0, -1, 10)).toThrow(RangeError);
    expect(() => isWall(1.5, 0, 10)).toThrow(RangeError);
    expect(() => isWall(0, 1.5, 10)).toThrow(RangeError);
    expect(() => isWall(1, 1, -1)).toThrow(RangeError);
    expect(() => isWall(1, 1, 1.5)).toThrow(RangeError);
  });
});

describe('createShortestPathPolicy', () => {
  it('validates target coordinates and maxVisited', () => {
    expect(() => createShortestPathPolicy(-1, 4, 100)).toThrow(RangeError);
    expect(() => createShortestPathPolicy(7, -1, 100)).toThrow(RangeError);
    expect(() => createShortestPathPolicy(1.5, 4, 100)).toThrow(RangeError);
    expect(() => createShortestPathPolicy(7, 4, 0)).toThrow(RangeError);
    expect(() => createShortestPathPolicy(7, 4, 1.5)).toThrow(RangeError);
  });

  it('solves favoriteNumber = 10 to (7, 4) in 11 steps with valid shortest path', () => {
    const solver = new CubicleMazeSolver(createShortestPathPolicy(7, 4, 500));
    expect(solver.mode).toBe('shortest-path');
    expect(solver.solve(10)).toBe(11);

    const frames = solver.trace(10);
    expect(frames).toHaveLength(12);
    const last = frames[frames.length - 1]!;
    expect(last.depth).toBe(11);
    expect(last.totalWaves).toBe(12);
    expect(last.target).toEqual({ x: 7, y: 4 });
    expect(last.path).toHaveLength(12);
    expect(last.path[0]).toEqual({ x: 1, y: 1 });
    expect(last.path[11]).toEqual({ x: 7, y: 4 });
    for (let i = 1; i < last.path.length; i += 1) {
      const a = last.path[i - 1]!;
      const b = last.path[i]!;
      expect(Math.abs(a.x - b.x) + Math.abs(a.y - b.y)).toBe(1);
      expect(isWall(b.x, b.y, 10)).toBe(false);
    }
  });

  it('returns 0 steps when target equals start (1, 1)', () => {
    const solver = new CubicleMazeSolver(createShortestPathPolicy(1, 1, 10));
    expect(solver.solve(10)).toBe(0);
    const frames = solver.trace(10);
    expect(frames).toHaveLength(1);
    expect(frames[0]!.path).toEqual([{ x: 1, y: 1 }]);
  });

  it('throws when start or target is blocked, maxVisited exceeded, or pocket isolated', () => {
    const solver = new CubicleMazeSolver(createShortestPathPolicy(7, 4, 500));
    expect(() => solver.solve(0)).toThrow(/start/i);

    const blockedTarget = new CubicleMazeSolver(createShortestPathPolicy(1, 0, 500));
    expect(() => blockedTarget.solve(10)).toThrow(/target/i);

    const tightCap = new CubicleMazeSolver(createShortestPathPolicy(7, 4, 5));
    expect(() => tightCap.solve(10)).toThrow(/maxVisited/i);

    const isolated = new CubicleMazeSolver(createShortestPathPolicy(0, 4, 500));
    expect(() => isolated.solve(25)).toThrow(/unreachable/i);
  });
});

describe('createReachableWithinPolicy', () => {
  it('validates maxSteps and start cell openness', () => {
    expect(() => createReachableWithinPolicy(-1)).toThrow(RangeError);
    expect(() => createReachableWithinPolicy(1.5)).toThrow(RangeError);
    const zero = new CubicleMazeSolver(createReachableWithinPolicy(0));
    expect(zero.mode).toBe('reachable-within');
    expect(zero.solve(10)).toBe(1);
    expect(() => zero.solve(0)).toThrow(/start/i);
  });

  it('counts reachable cells up to maxSteps and stops cleanly in finite pockets', () => {
    const within5 = new CubicleMazeSolver(createReachableWithinPolicy(5));
    expect(within5.solve(10)).toBe(11);

    const pocket = new CubicleMazeSolver(createReachableWithinPolicy(50));
    expect(pocket.solve(25)).toBe(4);
    const frames = pocket.trace(25, {});
    expect(frames).toHaveLength(2);
    expect(frames[1]!.target).toBeNull();
    expect(frames[1]!.path).toEqual([]);
    expect(frames[1]!.visitedCount).toBe(4);
  });
});

describe('CubicleMazeSolver trace sampling & immutability', () => {
  it('samples waves via sampleTraceIndices, freezes frames, and validates options', () => {
    const solver = new CubicleMazeSolver(createShortestPathPolicy(7, 4, 500));
    expect(solver.parse(' 10 ')).toBe(10);

    const sampled = solver.trace(10, { maxSteps: 4 });
    expect(sampled).toHaveLength(4);
    expect(sampled.map((f) => f.step)).toEqual([0, 1, 2, 3]);
    expect(sampled[0]!.depth).toBe(0);
    expect(sampled[0]!.frontierCount).toBe(1);
    expect(sampled[0]!.visitedCount).toBe(1);
    expect(sampled[3]!.depth).toBe(11);
    expect(sampled[3]!.visitedCount).toBeGreaterThanOrEqual(12);
    expect(Object.isFrozen(sampled)).toBe(true);
    expect(Object.isFrozen(sampled[0])).toBe(true);
    expect(Object.isFrozen(sampled[0]!.bounds)).toBe(true);
    expect(Object.isFrozen(sampled[0]!.visitedAtOrBeforeDepth)).toBe(true);

    expect(() => solver.trace(10, { maxSteps: 0 })).toThrow(RangeError);
    expect(() => solver.trace(-1)).toThrow(RangeError);
  });
});
