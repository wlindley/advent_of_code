import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { INITIAL_FLOOR_POLICY, LIVING_EXHIBIT_POLICY } from './policies';
import { LobbyLayoutSolver } from './solver';

const EXAMPLE = [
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

describe('LobbyLayoutSolver', () => {
  it('solves and traces both policies cleanly', () => {
    const part1 = new LobbyLayoutSolver(INITIAL_FLOOR_POLICY);
    const part2 = new LobbyLayoutSolver(LIVING_EXHIBIT_POLICY);
    expect(Object.isFrozen(part1)).toBe(true);
    expect(executeSolver(part1, EXAMPLE).answer).toBe(10);
    expect(executeSolver(part2, EXAMPLE).answer).toBe(2208);

    const plan = part1.parse(EXAMPLE);
    expect(part1.trace(plan).length).toBe(21);
    expect(part2.trace(plan).length).toBe(101);
    expect(part2.trace(plan, { maxSteps: 5 }).length).toBe(5);
    expect(() => part1.trace(plan, { maxSteps: 0 })).toThrow(RangeError);
  });
});
