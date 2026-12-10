import { describe, expect, it } from 'vitest';
import { parseIceExpanse, type IceRegion } from './region';
import { solveIndividualRegion } from './routing';
import type { RobotFrame } from './types';

const EXAMPLE_3 = [
  '###################',
  '#@#...#@....#@....#',
  '#.#.#.#.###.#.#####',
  '#...#.#.#.#.#.#...#',
  '#.#####.#.#.#.#.#.#',
  '#....S#...#S#...#S#',
  '###################',
  '',
  '#########################',
  '#@..#.#@....#@..#.#@....#',
  '#.###.#.#####.#.#.#####.#',
  '#.....#.#...#.#.#.#.#...#',
  '#####.#.#.###.###.#.#.###',
  '#....S#....S#....S#....S#',
  '#########################',
  '',
  '#########################',
  '#@..#...#@....#.#@......#',
  '#.#.#.#.#.#####.#.#.#####',
  '#.#...#.#.#.....#.#.....#',
  '#.#######.#.###.#.#####.#',
  '#...#...#.#...#.#.#...#.#',
  '#.#.#.###.###.#.#.###.#.#',
  '#.#....S#.....#S#...#..S#',
  '#########################',
].join('\n');

function multiRobotBfsOracle(region: IceRegion): number {
  const shelterSet = new Set(region.shelters);
  const start = [...region.robots].sort((a, b) => a - b);
  const visited = new Set<string>([start.join(',')]);
  const queue: { pos: number[]; dist: number }[] = [{ pos: start, dist: 0 }];
  for (let head = 0; head < queue.length; head += 1) {
    const cur = queue[head]!;
    if (cur.pos.every((p) => shelterSet.has(p))) return cur.dist;
    const occ = new Set(cur.pos);
    for (let i = 0; i < cur.pos.length; i += 1) {
      const r = region.rowOf(cur.pos[i]!), c = region.colOf(cur.pos[i]!);
      for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
        const nr = r + dr, nc = c + dc;
        if (!region.isWalkable(nr, nc)) continue;
        const np = nr * region.width + nc;
        if (occ.has(np)) continue;
        const nxt = cur.pos.slice();
        nxt[i] = np;
        nxt.sort((a, b) => a - b);
        const key = nxt.join(',');
        if (!visited.has(key)) { visited.add(key); queue.push({ pos: nxt, dist: cur.dist + 1 }); }
      }
    }
  }
  return -1;
}

function verifyCollisionFreeFrames(region: IceRegion, frames: readonly RobotFrame[], count: bigint): void {
  expect(frames.length).toBe(Number(count) + 1);
  expect(frames[0]!.positions).toEqual(region.robots);
  for (let f = 1; f < frames.length; f += 1) {
    const prev = frames[f - 1]!.positions;
    const cur = frames[f]!.positions;
    expect(new Set(cur).size).toBe(cur.length);
    let moved = 0;
    for (let r = 0; r < cur.length; r += 1) {
      const p = prev[r]!, q = cur[r]!;
      expect(region.isWalkable(region.rowOf(q), region.colOf(q))).toBe(true);
      if (p !== q) {
        moved += 1;
        const dr = Math.abs(region.rowOf(p) - region.rowOf(q));
        const dc = Math.abs(region.colOf(p) - region.colOf(q));
        expect(dr + dc).toBe(1);
        expect(new Set(prev).has(q)).toBe(false);
      }
    }
    expect(moved).toBe(1);
  }
  const shelterSet = new Set(region.shelters);
  for (const pos of frames.at(-1)!.positions) expect(shelterSet.has(pos)).toBe(true);
}

describe('2026 day10 shared BFS + Hungarian + collision-free routing', () => {
  it('matches all three official example regions (28, 36, 48) with valid schedules', () => {
    const expanse = parseIceExpanse(EXAMPLE_3);
    const expected = [28n, 36n, 48n];
    for (let i = 0; i < expanse.regions.length; i += 1) {
      const plan = solveIndividualRegion(expanse.regions[i]!);
      expect(Object.isFrozen(plan)).toBe(true);
      expect(plan.minInstructions).toBe(expected[i]);
      verifyCollisionFreeFrames(expanse.regions[i]!, plan.frames, plan.minInstructions);
    }
  });

  it('matches an independent multi-robot state-space BFS oracle across tricky connected grids', () => {
    const trickyGrids = [
      '#####\n#@@S#\n#..S#\n#####',
      '#######\n#@.@.S#\n###S###',
      '#######\n#@@.SS#\n#######',
      '#####\n#@S.#\n#.S@#\n#####',
      '#######\n#@S.S@#\n#######',
      '#########\n#@@S.S.S#\n#########',
    ];
    for (const raw of trickyGrids) {
      const region = parseIceExpanse(raw).regions[0]!;
      const plan = solveIndividualRegion(region);
      const oracleCost = BigInt(multiRobotBfsOracle(region));
      expect(plan.minInstructions).toBe(oracleCost);
      verifyCollisionFreeFrames(region, plan.frames, plan.minInstructions);
    }
  });

  it('throws when no feasible robot-to-shelter assignment exists', () => {
    const blocked = parseIceExpanse('#####\n#@#S#\n#####').regions[0]!;
    expect(() => solveIndividualRegion(blocked)).toThrow(/no feasible/i);
  });
});
