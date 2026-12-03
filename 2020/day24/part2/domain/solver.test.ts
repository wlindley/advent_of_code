import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { HEX_NEIGHBOR_DELTAS } from '../../shared';
import { solver } from './index';

const OFFICIAL_EXAMPLE = [
  'sesenwnenenewseeswwswswwnenewsewsw',
  'neeenesenwnwwswnenewnwwsewnenwseswesw',
  'seswneswswsenwwnwse',
  'nwnwneseeswswnenewneswwnewseswneseene',
  'swweswneswnenwsewnwneneseenw',
  'eesenwseswswnenwswnwnwsewwnwsene',
  'sewnenenenesenwsewnenwwwse',
  'wenwwweseeeweswwwnwwe',
  'wsweesenenewnwwnwsenewsenwwsesesenwne',
  'neeswseenwwswnwswswnw',
  'nenwswwsewswnenenewsenwsenwnesesenew',
  'enewnwewneswsewnwswenweswnenwsenwsw',
  'sweneswneswneneenwnewenewwneswswnese',
  'swwesenesewenwneswnwwneseswwne',
  'enesenwswwswneneswsenwnewswseenwsese',
  'wnwnesenesenenwwnenwsewesewsesesew',
  'nenewswnwewswnenesenwnesewesw',
  'eneswnwswnwsenenwnwnwwseeswneewsenese',
  'neswnwewnwnwseenwseesewsenwsweewe',
  'wseweeenwnesenwwwswnew',
].join('\n');

const OFFICIAL_MILESTONES: readonly (readonly [number, number])[] = [
  [0, 10], [1, 15], [2, 12], [3, 25], [4, 14], [5, 23],
  [6, 28], [7, 41], [8, 37], [9, 49], [10, 37], [20, 132],
  [30, 259], [40, 406], [50, 566], [60, 788], [70, 1106],
  [80, 1373], [90, 1844], [100, 2208],
];

function sparseStepOracle(black: ReadonlySet<string>): Set<string> {
  const neighborCounts = new Map<string, number>();
  for (const key of black) {
    const [qs, rs] = key.split(',');
    const q = Number(qs);
    const r = Number(rs);
    for (const d of HEX_NEIGHBOR_DELTAS) {
      const nk = `${q + d.q},${r + d.r}`;
      neighborCounts.set(nk, (neighborCounts.get(nk) ?? 0) + 1);
    }
  }
  const next = new Set<string>();
  for (const key of black) {
    const n = neighborCounts.get(key) ?? 0;
    if (n === 1 || n === 2) next.add(key);
  }
  for (const [key, n] of neighborCounts) {
    if (!black.has(key) && n === 2) next.add(key);
  }
  return next;
}

describe('2020 Day 24 Part 2 solver', () => {
  it('matches every official Day 0..100 milestone and solves the example to 2208', () => {
    const plan = solver.parse(OFFICIAL_EXAMPLE);
    expect(executeSolver(solver, OFFICIAL_EXAMPLE).answer).toBe(2208);

    const frames = solver.trace(plan, { maxSteps: 101 });
    expect(frames).toHaveLength(101);
    for (const [day, expected] of OFFICIAL_MILESTONES) {
      expect(frames[day]!.step).toBe(day);
      expect(frames[day]!.phase).toBe('exhibit');
      expect(frames[day]!.blackCount).toBe(expected);
    }
  });

  it('handles extinction, default/bounded traces, and matches sparse Set oracle', () => {
    expect(executeSolver(solver, 'e').answer).toBe(0);

    const plan = solver.parse('e\nw\nse\nnw\nne\nsw');
    const full = solver.trace(plan);
    expect(full).toHaveLength(101);

    let oracle = new Set<string>(['1,0', '-1,0', '0,1', '0,-1', '1,-1', '-1,1']);
    for (let day = 1; day <= 12; day += 1) {
      oracle = sparseStepOracle(oracle);
      expect(full[day]!.blackCount).toBe(oracle.size);
    }

    const bounded = solver.trace(plan, { maxSteps: 6 });
    expect(bounded).toHaveLength(6);
    expect(bounded[0]!.step).toBe(0);
    expect(bounded[5]!.step).toBe(100);
  });

  it('rejects malformed inputs and invalid trace maxSteps', () => {
    expect(() => solver.parse('')).toThrow();
    expect(() => solver.parse('en')).toThrow();
    expect(() => solver.trace(solver.parse(OFFICIAL_EXAMPLE), { maxSteps: 0 })).toThrow(RangeError);
  });
});
