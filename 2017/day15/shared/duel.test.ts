import { describe, expect, it } from 'vitest';
import {
  countGeneratorMatches,
  DuelingGeneratorsSolver,
  nextGeneratorValue,
  PICKY_JUDGE_POLICY,
  UNFILTERED_JUDGE_POLICY,
  type GeneratorJudgePolicy,
} from './duel';
import { DEFAULT_MAX_TRACE_STEPS, GEN_A_FACTOR, GEN_B_FACTOR, type GeneratorSeeds } from './types';

const EXAMPLE_RAW = 'Generator A starts with 65\nGenerator B starts with 8921';
const EXAMPLE_SEEDS: GeneratorSeeds = { startA: 65, startB: 8921 };

describe('dueling generator primitives', () => {
  it('produces the exact first 5 unfiltered pairs and 1 match for (65, 8921)', () => {
    const expectedPairs: readonly (readonly [number, number])[] = [
      [1092455, 430625591],
      [1181022009, 1233683848],
      [245556042, 1431495498],
      [1744312007, 137874439],
      [1352636452, 285222916],
    ];
    let a = EXAMPLE_SEEDS.startA;
    let b = EXAMPLE_SEEDS.startB;
    for (const [expA, expB] of expectedPairs) {
      a = nextGeneratorValue(a, GEN_A_FACTOR, 0);
      b = nextGeneratorValue(b, GEN_B_FACTOR, 0);
      expect([a, b]).toEqual([expA, expB]);
    }
    expect(countGeneratorMatches(EXAMPLE_SEEDS, 5, 0, 0)).toBe(1);
  });

  it('produces the exact first picky pair and first match at pair 1056', () => {
    expect(nextGeneratorValue(EXAMPLE_SEEDS.startA, GEN_A_FACTOR, 3)).toBe(1352636452);
    expect(nextGeneratorValue(EXAMPLE_SEEDS.startB, GEN_B_FACTOR, 7)).toBe(1233683848);
    expect(countGeneratorMatches(EXAMPLE_SEEDS, 1055, 3, 7)).toBe(0);
    expect(countGeneratorMatches(EXAMPLE_SEEDS, 1056, 3, 7)).toBe(1);
  });

  it('supports asymmetric filtering (maskA=0, maskB=7) and rejects invalid pairCount', () => {
    expect(countGeneratorMatches(EXAMPLE_SEEDS, 10, 0, 7)).toBe(0);
    expect(() => countGeneratorMatches(EXAMPLE_SEEDS, 0, 0, 0)).toThrow(RangeError);
    expect(() => countGeneratorMatches(EXAMPLE_SEEDS, -3, 0, 0)).toThrow(RangeError);
    expect(() => countGeneratorMatches(EXAMPLE_SEEDS, 1.5, 0, 0)).toThrow(RangeError);
  });
});

describe('DuelingGeneratorsSolver', () => {
  it('solves Part 1 example (40M unfiltered pairs -> 588)', () => {
    const solver = new DuelingGeneratorsSolver(UNFILTERED_JUDGE_POLICY);
    expect(solver.mode).toBe('all-pairs');
    const parsed = solver.parse(EXAMPLE_RAW);
    expect(solver.solve(parsed)).toBe(588);
  });

  it('solves Part 2 example (5M picky pairs -> 309)', () => {
    const solver = new DuelingGeneratorsSolver(PICKY_JUDGE_POLICY);
    expect(solver.mode).toBe('filtered-pairs');
    expect(solver.solve(EXAMPLE_SEEDS)).toBe(309);
  });

  it('traces filtered pairs with default maxSteps and detects first match at pair 1056', () => {
    const pickyPrefix: GeneratorJudgePolicy = {
      mode: 'filtered-pairs',
      pairCount: 1056,
      maskA: 3,
      maskB: 7,
    };
    const solver = new DuelingGeneratorsSolver(pickyPrefix);
    const frames = solver.trace(EXAMPLE_SEEDS);
    expect(frames).toHaveLength(DEFAULT_MAX_TRACE_STEPS);
    expect(frames[0]!.pairIndex).toBe(1);
    expect(frames[0]!.valueA).toBe(1352636452);
    expect(frames[0]!.valueB).toBe(1233683848);
    expect(frames[frames.length - 1]!.pairIndex).toBe(1056);
    expect(frames[frames.length - 1]!.matched).toBe(true);
    expect(frames[frames.length - 1]!.matchesSoFar).toBe(1);
  });

  it('handles small pair counts, maxSteps=1, empty options, and invalid maxSteps', () => {
    const smallPolicy: GeneratorJudgePolicy = {
      mode: 'all-pairs',
      pairCount: 5,
      maskA: 0,
      maskB: 0,
    };
    const solver = new DuelingGeneratorsSolver(smallPolicy);
    const allFrames = solver.trace(EXAMPLE_SEEDS, {});
    expect(allFrames).toHaveLength(5);
    expect(allFrames.map((f) => f.pairIndex)).toEqual([1, 2, 3, 4, 5]);
    expect(allFrames[2]!.matched).toBe(true);
    expect(allFrames[4]!.matchesSoFar).toBe(1);

    const singleFrame = solver.trace(EXAMPLE_SEEDS, { maxSteps: 1 });
    expect(singleFrame).toHaveLength(1);
    expect(singleFrame[0]!.pairIndex).toBe(5);
    expect(singleFrame[0]!.matchesSoFar).toBe(1);

    expect(() => solver.trace(EXAMPLE_SEEDS, { maxSteps: 0 })).toThrow(RangeError);
    expect(() => solver.trace(EXAMPLE_SEEDS, { maxSteps: -2 })).toThrow(RangeError);
  });
});
