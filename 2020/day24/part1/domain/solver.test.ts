import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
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

describe('2020 Day 24 Part 1 solver', () => {
  it('solves the official Lobby Layout example to 10', () => {
    const result = executeSolver(solver, OFFICIAL_EXAMPLE);
    expect(result.answer).toBe(10);
  });

  it('traces initial tile flips with omitted and bounded maxSteps', () => {
    const plan = solver.parse(OFFICIAL_EXAMPLE);
    const full = solver.trace(plan);
    expect(full.length).toBe(21);
    expect(full[0]!.step).toBe(0);
    expect(full[20]!.blackCount).toBe(10);

    const bounded = solver.trace(plan, { maxSteps: 6 });
    expect(bounded.length).toBe(6);
    expect(bounded[0]!.step).toBe(0);
    expect(bounded[5]!.step).toBe(20);
  });

  it('rejects malformed inputs and invalid trace maxSteps', () => {
    expect(() => solver.parse('')).toThrow();
    expect(() => solver.parse('en')).toThrow();
    expect(() => solver.trace(solver.parse(OFFICIAL_EXAMPLE), { maxSteps: 0 })).toThrow(RangeError);
  });
});
