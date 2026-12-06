import { describe, expect, it } from 'vitest';
import { parseWiringManual } from './parser';
import { unfoldSquareGrid } from './unfold';
import type { LightGraph } from './types';

const EXAMPLE_INPUT = [
  '7-8',
  '6-9,8',
  '1-4,6',
  '5-7,6,2',
  '9-2,4',
  '3-1',
  '8-3',
].join('\n');

function createPrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function generateShuffledGridManual(
  side: number,
  rand: () => number,
): { readonly manual: string; readonly centerId: string; readonly corners: readonly string[] } {
  const total = side * side;
  const ids = Array.from({ length: total }, (_, i) => String(i + 1));
  for (let i = ids.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [ids[i], ids[j]] = [ids[j]!, ids[i]!];
  }
  const edges = new Map<string, string[]>();
  const add = (a: string, b: string): void => {
    const list = edges.get(a) ?? [];
    list.push(b);
    edges.set(a, list);
  };
  for (let r = 0; r < side; r += 1) {
    for (let c = 0; c < side; c += 1) {
      const u = ids[r * side + c]!;
      if (c + 1 < side) {
        const v = ids[r * side + (c + 1)]!;
        if (rand() < 0.5) add(u, v);
        else add(v, u);
      }
      if (r + 1 < side) {
        const v = ids[(r + 1) * side + c]!;
        if (rand() < 0.5) add(u, v);
        else add(v, u);
      }
    }
  }
  const lines = [...edges.entries()].map(([u, vs]) => `${u}-${vs.join(',')}`);
  const mid = (side - 1) >> 1;
  return {
    manual: lines.join('\n'),
    centerId: ids[mid * side + mid]!,
    corners: [ids[0]!, ids[side - 1]!, ids[(side - 1) * side]!, ids[total - 1]!].sort(),
  };
}

function bfsCenterOracle(graph: LightGraph, side: number): string {
  const corners = [...graph.entries()].filter(([, ns]) => ns.size === 2).map(([u]) => u);
  const dists = corners.map((start) => {
    const dist = new Map<string, number>([[start, 0]]);
    const queue = [start];
    for (let i = 0; i < queue.length; i += 1) {
      const cur = queue[i]!;
      const d = dist.get(cur)!;
      for (const next of graph.get(cur)!) {
        if (!dist.has(next)) {
          dist.set(next, d + 1);
          queue.push(next);
        }
      }
    }
    return dist;
  });
  const target = side - 1;
  const matches = [...graph.keys()].filter((u) => dists.every((d) => d.get(u) === target));
  expect(matches.length).toBe(1);
  return matches[0]!;
}

describe('2026 day06 shared square grid unfolding', () => {
  it('unfolds the 3x3 example grid and identifies center 6 and all four corners', () => {
    const grid = unfoldSquareGrid(parseWiringManual(EXAMPLE_INPUT));
    expect(Object.isFrozen(grid)).toBe(true);
    expect(grid.side).toBe(3);
    expect(grid.size).toBe(9);
    expect(grid.centerId).toBe('6');
    expect([...grid.corners].sort()).toEqual(['2', '3', '4', '7']);
    expect(grid.positionOf('6')).toEqual({ row: 1, col: 1 });
    expect(grid.positionOf('999')).toBeUndefined();
    expect(grid.at(1, 1)).toBe('6');
    expect(grid.rowIds(1).length).toBe(3);
    expect(grid.colIds(1).length).toBe(3);
  });

  it('unfolds a 2x2 even grid and rejects centerId on even dimensions', () => {
    const grid = unfoldSquareGrid(parseWiringManual('a-b,c\nd-b,c'));
    expect(grid.side).toBe(2);
    expect(grid.size).toBe(4);
    expect([...grid.corners].sort()).toEqual(['a', 'b', 'c', 'd']);
    expect(() => grid.centerId).toThrow(/even/i);
  });

  it('matches known coordinates and an independent 4-corner BFS oracle across 30 seeded grids', () => {
    const rand = createPrng(20260601);
    for (let trial = 0; trial < 30; trial += 1) {
      const side = 3 + 2 * (trial % 5); // 3, 5, 7, 9, 11
      const fixture = generateShuffledGridManual(side, rand);
      const graph = parseWiringManual(fixture.manual);
      const grid = unfoldSquareGrid(graph);

      expect(grid.side).toBe(side);
      expect(grid.centerId).toBe(fixture.centerId);
      expect(grid.centerId).toBe(bfsCenterOracle(graph, side));
      expect([...grid.corners].sort()).toEqual(fixture.corners);
    }
  });

  it('rejects non-square, wrong-corner, broken-edge, and extra-edge graphs', () => {
    expect(() => unfoldSquareGrid(parseWiringManual('1-2\n2-3'))).toThrow(/square/i);
    expect(() => unfoldSquareGrid(parseWiringManual('1-2\n2-3\n3-4'))).toThrow(/4 corners/i);

    const brokenTop = [
      '1-2,4', '2-5,6', '3-5,6', '4-5,8', '5-8', '6-7,9', '7-8', '8-9',
    ].join('\n');
    expect(() => unfoldSquareGrid(parseWiringManual(brokenTop))).toThrow(/top border/i);

    const brokenLeft = [
      '1-2,4', '2-3,5', '3-6', '4-5,7,8', '5-6,8', '6-9', '7-8', '8-9',
    ].join('\n');
    expect(() => unfoldSquareGrid(parseWiringManual(brokenLeft))).toThrow(/left border/i);

    const brokenSquare = [
      '1-2,4', '2-3,5', '3-6', '4-5,7', '5-6,7', '6-9', '7-8', '8-9',
    ].join('\n');
    expect(() => unfoldSquareGrid(parseWiringManual(brokenSquare))).toThrow(/grid square/i);

    const extraWire = `${EXAMPLE_INPUT}\n1-5`;
    expect(() => unfoldSquareGrid(parseWiringManual(extraWire))).toThrow(/wire mismatch/i);
  });
});
