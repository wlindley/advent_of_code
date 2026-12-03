import { describe, expect, it } from 'vitest';
import { simulateLobbyFloor, traceInitialFlips, traceLivingExhibit } from './engine';
import { parseLobbyPlan } from './hex';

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

describe('engine module', () => {
  it('simulates initial floor (0 days) and living exhibit (100 days)', () => {
    const plan = parseLobbyPlan(EXAMPLE);
    expect(simulateLobbyFloor(plan, 0)).toBe(10);
    expect(simulateLobbyFloor(plan, 100)).toBe(2208);
  });

  it('traces initial flips with full sampling, bounded sampling, and maxSteps=1', () => {
    const plan = parseLobbyPlan(EXAMPLE);
    const full = traceInitialFlips(plan, 101);
    expect(Object.isFrozen(full)).toBe(true);
    expect(full.length).toBe(21);
    expect(full[0]!.phase).toBe('flip');
    expect(full[0]!.step).toBe(0);
    expect(full[0]!.focusTile).toBeNull();
    expect(full[0]!.blackCount).toBe(0);
    expect(full[20]!.step).toBe(20);
    expect(full[20]!.isFinal).toBe(true);
    expect(full[20]!.blackCount).toBe(10);

    const bounded = traceInitialFlips(plan, 5);
    expect(bounded.length).toBe(5);
    expect(bounded[0]!.step).toBe(0);
    expect(bounded[4]!.step).toBe(20);

    const single = traceInitialFlips(plan, 1);
    expect(single.length).toBe(1);
    expect(single[0]!.step).toBe(20);
    expect(single[0]!.focusTile).toEqual(plan.paths[19]!.target);
    expect(single[0]!.blackCount).toBe(10);
  });

  it('traces living exhibit days with sampling and rejects invalid maxSteps', () => {
    const plan = parseLobbyPlan(EXAMPLE);
    const frames = traceLivingExhibit(plan, 100, 6);
    expect(Object.isFrozen(frames)).toBe(true);
    expect(frames.length).toBe(6);
    expect(frames[0]!.phase).toBe('exhibit');
    expect(frames[0]!.step).toBe(0);
    expect(frames[0]!.blackCount).toBe(10);
    expect(frames[5]!.step).toBe(100);
    expect(frames[5]!.isFinal).toBe(true);
    expect(frames[5]!.blackCount).toBe(2208);

    const single = traceLivingExhibit(plan, 4, 1);
    expect(single.length).toBe(1);
    expect(single[0]!.step).toBe(4);
    expect(single[0]!.blackCount).toBe(14);

    expect(() => traceInitialFlips(plan, 0)).toThrow(RangeError);
    expect(() => traceLivingExhibit(plan, 10, 0)).toThrow(RangeError);
  });
});
