import { describe, expect, it } from 'vitest';
import { DIRECTIONS, parseIceExpanse, type Direction, type IceRegion, type RobotFrame } from '../../shared';
import { solveBroadcastRegion } from './broadcast';

const EXAMPLE_3 = [
  '###################', '#@#...#@....#@....#', '#.#.#.#.###.#.#####', '#...#.#.#.#.#.#...#', '#.#####.#.#.#.#.#.#', '#....S#...#S#...#S#', '###################',
  '',
  '#########################', '#@..#.#@....#@..#.#@....#', '#.###.#.#####.#.#.#####.#', '#.....#.#...#.#.#.#.#...#', '#####.#.#.###.###.#.#.###', '#....S#....S#....S#....S#', '#########################',
  '',
  '#########################', '#@..#...#@....#.#@......#', '#.#.#.#.#.#####.#.#.#####', '#.#...#.#.#.....#.#.....#', '#.#######.#.###.#.#####.#', '#...#...#.#...#.#.#...#.#', '#.#.#.###.###.#.#.###.#.#', '#.#....S#.....#S#...#..S#', '#########################',
].join('\n');

function pureBroadcastBfsOracle(region: IceRegion): number {
  const shelterSet = new Set(region.shelters);
  const visited = new Set<string>([region.robots.join(',')]);
  const queue: { pos: readonly number[]; dist: number }[] = [{ pos: region.robots, dist: 0 }];
  for (let head = 0; head < queue.length; head += 1) {
    const cur = queue[head]!;
    if (cur.pos.every((p) => shelterSet.has(p))) return cur.dist;
    for (const dir of DIRECTIONS) {
      const nxt = cur.pos.map((p) => region.stepFrom(p, dir));
      const key = nxt.join(',');
      if (!visited.has(key)) { visited.add(key); queue.push({ pos: nxt, dist: cur.dist + 1 }); }
    }
  }
  return -1;
}

function verifyBroadcastFrames(region: IceRegion, frames: readonly RobotFrame[], count: bigint): void {
  expect(frames.length).toBe(Number(count) + 1);
  expect(frames[0]!.positions).toEqual(region.robots);
  for (let f = 1; f < frames.length; f += 1) {
    const prev = frames[f - 1]!.positions;
    const label = frames[f]!.actionLabel;
    const dir = label.replace('ALL: ', '') as Direction;
    const expected = prev.map((p) => region.stepFrom(p, dir));
    expect(frames[f]!.positions).toEqual(expected);
  }
  const shelterSet = new Set(region.shelters);
  for (const pos of frames.at(-1)!.positions) expect(shelterSet.has(pos)).toBe(true);
}

describe('2026 day10 part2 broadcast search', () => {
  it('matches all three official example regions (21, 16, 34) and verifies broadcast frames', () => {
    const expanse = parseIceExpanse(EXAMPLE_3);
    const expected = [21n, 16n, 34n];
    for (let i = 0; i < expanse.regions.length; i += 1) {
      const plan = solveBroadcastRegion(expanse.regions[i]!);
      expect(Object.isFrozen(plan)).toBe(true);
      expect(plan.minInstructions).toBe(expected[i]);
      verifyBroadcastFrames(expanse.regions[i]!, plan.frames, plan.minInstructions);
    }
  });

  it('matches independent pure BFS oracle across K=1, K=2 diamond loops, and K=3', () => {
    const grids = [
      '######\n#@...#\n#.#.##\n#..S.#\n######',
      '#######\n#@...##\n#.#.#@#\n#..S#S#\n#######',
      '###################\n##....#.##..#.#...#\n#@....#.#...#...#.#\n#..#.###@...#.S#.##\n#..S###..#..#.#..##\n####.###S.#.#.@#..#\n###################',
      '###################\n#@#...#@....#@....#\n#.#.#.#.###.#.#####\n#...#.#.#.#.#.#...#\n#.#####.#.#.#.#.#.#\n#....S#...#S#...#S#\n###################',
    ];
    for (const raw of grids) {
      const region = parseIceExpanse(raw).regions[0]!;
      const plan = solveBroadcastRegion(region);
      expect(plan.minInstructions).toBe(BigInt(pureBroadcastBfsOracle(region)));
      verifyBroadcastFrames(region, plan.frames, plan.minInstructions);
    }
  });

  it('rejects shared-component, bad-shelter-count, and unsolvable K=2/K=3 regions', () => {
    expect(() => solveBroadcastRegion(parseIceExpanse('#####\n#@@S#\n#..S#\n#####').regions[0]!)).toThrow(
      /isolated components/i,
    );
    expect(() => solveBroadcastRegion(parseIceExpanse('#####\n#@#S#\n#####').regions[0]!)).toThrow(
      /exactly one shelter/i,
    );
    expect(() => solveBroadcastRegion(parseIceExpanse('######\n#@.SS#\n######').regions[0]!)).toThrow(
      /exactly one shelter/i,
    );
    expect(() => solveBroadcastRegion(parseIceExpanse('#######\n#@S#S@#\n#######').regions[0]!)).toThrow(
      /no broadcast/i,
    );
    expect(() =>
      solveBroadcastRegion(parseIceExpanse('##########\n#@S#S@#@S#\n##########').regions[0]!),
    ).toThrow(/no broadcast/i);
  });
});
