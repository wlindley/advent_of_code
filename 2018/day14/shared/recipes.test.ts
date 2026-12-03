import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import {
  ChocolateChartsSolver,
  DEFAULT_MAX_TRACE_STEPS,
  FIRST_MATCH_POLICY,
  NEXT_TEN_POLICY,
  parseRecipeSpec,
  recipesBeforeSequence,
  scoresAfterPractice,
  traceRecipes,
} from './index';

describe('2018 Day 14 recipe spec parser', () => {
  it('parses valid ASCII digits while preserving leading zeros', () => {
    const spec = parseRecipeSpec('  01245 \n');
    expect(spec.digitsText).toBe('01245');
    expect(spec.practiceCount).toBe(1245);
    expect(spec.digitCount).toBe(5);
    expect(Array.from(spec.toDigitsCopy())).toEqual([0, 1, 2, 4, 5]);
  });

  it('rejects empty, negative, multi-token, and non-digit inputs', () => {
    for (const bad of ['', '   \n', '-5', '12 34', 'abc', '12a']) {
      expect(() => parseRecipeSpec(bad)).toThrow(SyntaxError);
    }
  });

  it('rejects integers outside the safe integer range', () => {
    expect(() => parseRecipeSpec('99999999999999999')).toThrow(RangeError);
  });
});

describe('2018 Day 14 scoreboard simulation', () => {
  it('computes all official Part 1 examples', () => {
    expect(scoresAfterPractice(9, 10)).toBe('5158916779');
    expect(scoresAfterPractice(5, 10)).toBe('0124515891');
    expect(scoresAfterPractice(18, 10)).toBe('9251071085');
    expect(scoresAfterPractice(2018, 10)).toBe('5941429882');
    expect(scoresAfterPractice(0, 1)).toBe('3');
    expect(scoresAfterPractice(0, 2)).toBe('37');
  });

  it('rejects invalid practice counts and window sizes', () => {
    expect(() => scoresAfterPractice(-1, 10)).toThrow(RangeError);
    expect(() => scoresAfterPractice(1.5, 10)).toThrow(RangeError);
    expect(() => scoresAfterPractice(9, 0)).toThrow(RangeError);
    expect(() => scoresAfterPractice(9, 1.5)).toThrow(RangeError);
  });

  it('computes all official Part 2 examples and boundary matches', () => {
    expect(recipesBeforeSequence([5, 1, 5, 8, 9], 100)).toBe(9);
    expect(recipesBeforeSequence([0, 1, 2, 4, 5], 100)).toBe(5);
    expect(recipesBeforeSequence([9, 2, 5, 1, 0], 100)).toBe(18);
    expect(recipesBeforeSequence([5, 9, 4, 1, 4], 10_000)).toBe(2018);
    expect(recipesBeforeSequence([3], 100)).toBe(0);
    expect(recipesBeforeSequence([7], 100)).toBe(1);
    expect(recipesBeforeSequence([3, 7], 100)).toBe(0);
    // Ends on the tens digit '1' of sum 16 (before units digit '6' is appended).
    expect(recipesBeforeSequence([5, 8, 9, 1], 100)).toBe(11);
  });

  it('grows the buffer past 65,536 and throws when maxRecipes is exceeded', () => {
    expect(() => recipesBeforeSequence([9, 9, 9, 9, 9, 9, 9], 100_000)).toThrow(RangeError);
    expect(() => recipesBeforeSequence([], 100)).toThrow(RangeError);
    expect(() => recipesBeforeSequence([5], 1)).toThrow(RangeError);
    expect(() => recipesBeforeSequence([9, 9], 4)).toThrow(RangeError);
  });
});

describe('2018 Day 14 policies, solver, and bounded trace', () => {
  it('solves both Part 1 and Part 2 policies via ChocolateChartsSolver', () => {
    const part1 = new ChocolateChartsSolver(NEXT_TEN_POLICY);
    const part2 = new ChocolateChartsSolver(FIRST_MATCH_POLICY);

    expect(part1.mode).toBe('next-ten');
    expect(part1.policyLabel).toBe('Next 10 Scores (Part 1)');
    expect(executeSolver(part1, '9').answer).toBe('5158916779');

    expect(part2.mode).toBe('first-match');
    expect(part2.policyLabel).toBe('First Match (Part 2)');
    expect(executeSolver(part2, '01245').answer).toBe('5');
  });

  it('produces exact and sampled bounded trace frames for both modes', () => {
    const smallPart1 = new ChocolateChartsSolver(NEXT_TEN_POLICY);
    const spec9 = smallPart1.parse('9');
    const fullFrames = smallPart1.trace(spec9);
    expect(fullFrames.length).toBeGreaterThan(2);
    expect(fullFrames.length).toBeLessThanOrEqual(DEFAULT_MAX_TRACE_STEPS);
    expect(fullFrames[0]!.round).toBe(0);
    expect(fullFrames[0]!.highlightStart).toBeNull();
    const lastPart1 = fullFrames[fullFrames.length - 1]!;
    expect(lastPart1.highlightStart).toBe(9);
    expect(lastPart1.highlightLength).toBe(10);
    expect(lastPart1.answerSoFar).toBe('5158916779');

    const sampled = smallPart1.trace(smallPart1.parse('1000'), { maxSteps: 12 });
    expect(sampled).toHaveLength(12);
    expect(sampled[0]!.round).toBe(0);
    expect(sampled[11]!.answerSoFar).toBe(scoresAfterPractice(1000, 10));

    const zeroRoundFrames = traceRecipes(parseRecipeSpec('37'), 'first-match', 10);
    expect(zeroRoundFrames).toHaveLength(1);
    expect(zeroRoundFrames[0]!.highlightStart).toBe(0);
    expect(zeroRoundFrames[0]!.highlightLength).toBe(2);
    expect(zeroRoundFrames[0]!.answerSoFar).toBe('0');

    const matchFrames = traceRecipes(parseRecipeSpec('01245'), 'first-match', 50);
    const lastMatch = matchFrames[matchFrames.length - 1]!;
    expect(lastMatch.highlightStart).toBe(5);
    expect(lastMatch.highlightLength).toBe(5);
    expect(lastMatch.answerSoFar).toBe('5');
  });

  it('rejects invalid trace maxSteps bounds', () => {
    const spec = parseRecipeSpec('9');
    expect(() => traceRecipes(spec, 'next-ten', 0)).toThrow(RangeError);
    expect(() => traceRecipes(spec, 'next-ten', -3)).toThrow(RangeError);
    expect(() => traceRecipes(spec, 'next-ten', 1.5)).toThrow(RangeError);
  });
});
