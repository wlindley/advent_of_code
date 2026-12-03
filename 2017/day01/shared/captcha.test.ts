import { describe, expect, it } from 'vitest';
import {
  HALFWAY_DIGIT_POLICY,
  InverseCaptchaSolver,
  NEXT_DIGIT_POLICY,
  evaluateCaptcha,
  traceCaptcha,
} from './captcha';
import { parseDigitRing } from './parser';
import { DEFAULT_MAX_TRACE_STEPS } from './types';

describe('captcha policies & evaluateCaptcha', () => {
  it.each([
    ['1122', 3],
    ['1111', 4],
    ['1234', 0],
    ['91212129', 9],
    ['111', 3],
  ])('evaluates Part 1 next-digit example %s -> %i', (raw, expected) => {
    const result = evaluateCaptcha(parseDigitRing(raw), NEXT_DIGIT_POLICY);
    expect(result.sum).toBe(expected);
    expect(result.offset).toBe(1);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.matches)).toBe(true);
  });

  it.each([
    ['1212', 6],
    ['1221', 0],
    ['123425', 4],
    ['123123', 12],
    ['12131415', 4],
  ])('evaluates Part 2 halfway-digit example %s -> %i', (raw, expected) => {
    const digits = parseDigitRing(raw);
    const result = evaluateCaptcha(digits, HALFWAY_DIGIT_POLICY);
    expect(result.sum).toBe(expected);
    expect(result.offset).toBe(digits.length / 2);
  });

  it('records exact DigitMatch objects on matched indices', () => {
    const result = evaluateCaptcha(parseDigitRing('1122'), NEXT_DIGIT_POLICY);
    expect(result.matches).toEqual([
      { index: 0, partnerIndex: 1, digit: 1 },
      { index: 2, partnerIndex: 3, digit: 2 },
    ]);
    expect(Object.isFrozen(result.matches[0])).toBe(true);
  });

  it('rejects rings with fewer than 2 digits for both policies', () => {
    expect(() => NEXT_DIGIT_POLICY.computeOffset(0)).toThrow(RangeError);
    expect(() => evaluateCaptcha([5], NEXT_DIGIT_POLICY)).toThrow(RangeError);
    expect(() => HALFWAY_DIGIT_POLICY.computeOffset(1)).toThrow(RangeError);
  });

  it('rejects odd-length rings for HALFWAY_DIGIT_POLICY', () => {
    expect(() => evaluateCaptcha([1, 2, 1], HALFWAY_DIGIT_POLICY)).toThrow(RangeError);
  });
});

describe('traceCaptcha', () => {
  it('traces initial uninspected state and every inspection step when within maxSteps', () => {
    const frames = traceCaptcha(parseDigitRing('1122'), NEXT_DIGIT_POLICY, 10);
    expect(Object.isFrozen(frames)).toBe(true);
    expect(frames).toHaveLength(5);
    expect(frames[0]).toMatchObject({
      step: 0,
      totalSteps: 4,
      mode: 'next-digit',
      offset: 1,
      inspectedCount: 0,
      activeIndex: null,
      activePartnerIndex: null,
      activeMatched: false,
      matchesSoFar: [],
      runningSum: 0,
    });
    expect(frames[1]).toMatchObject({
      step: 1,
      inspectedCount: 1,
      activeIndex: 0,
      activePartnerIndex: 1,
      activeMatched: true,
      runningSum: 1,
    });
    expect(frames[2]).toMatchObject({
      step: 2,
      inspectedCount: 2,
      activeIndex: 1,
      activePartnerIndex: 2,
      activeMatched: false,
      runningSum: 1,
    });
    expect(frames[4]).toMatchObject({
      step: 4,
      inspectedCount: 4,
      activeIndex: 3,
      activePartnerIndex: 0,
      activeMatched: false,
      runningSum: 3,
    });
    expect(frames[4]!.matchesSoFar).toHaveLength(2);
    expect(Object.isFrozen(frames[4])).toBe(true);
    expect(Object.isFrozen(frames[4]!.matchesSoFar)).toBe(true);
  });

  it('samples accurately for maxSteps = 1 and maxSteps = 5 while accumulating matches', () => {
    const digits = parseDigitRing('91212129');
    const single = traceCaptcha(digits, NEXT_DIGIT_POLICY, 1);
    expect(single).toHaveLength(1);
    expect(single[0]!.step).toBe(8);
    expect(single[0]!.runningSum).toBe(9);
    expect(single[0]!.activeIndex).toBe(7);
    expect(single[0]!.activePartnerIndex).toBe(0);
    expect(single[0]!.activeMatched).toBe(true);

    const sampled = traceCaptcha(digits, HALFWAY_DIGIT_POLICY, 5);
    expect(sampled).toHaveLength(5);
    expect(sampled[0]!.step).toBe(0);
    expect(sampled[4]!.step).toBe(8);
    expect(sampled[4]!.runningSum).toBe(6);
  });

  it('throws RangeError for invalid maxSteps values', () => {
    const digits = parseDigitRing('1122');
    expect(() => traceCaptcha(digits, NEXT_DIGIT_POLICY, 0)).toThrow(RangeError);
    expect(() => traceCaptcha(digits, NEXT_DIGIT_POLICY, -3)).toThrow(RangeError);
    expect(() => traceCaptcha(digits, NEXT_DIGIT_POLICY, 2.5)).toThrow(RangeError);
  });
});

describe('InverseCaptchaSolver', () => {
  it('exposes mode, policyLabel, parse, solve, and trace options handling', () => {
    const part1 = new InverseCaptchaSolver(NEXT_DIGIT_POLICY);
    expect(part1.mode).toBe('next-digit');
    expect(part1.policyLabel).toContain('Next');
    const digits = part1.parse('91212129');
    expect(part1.solve(digits)).toBe(9);
    expect(part1.trace(digits)).toHaveLength(9);
    expect(part1.trace(digits, {})).toHaveLength(9);
    expect(part1.trace(digits, { maxSteps: 5 })).toHaveLength(5);

    const part2 = new InverseCaptchaSolver(HALFWAY_DIGIT_POLICY);
    expect(part2.mode).toBe('halfway-digit');
    expect(part2.policyLabel).toContain('Halfway');
    expect(part2.solve(part2.parse('123123'))).toBe(12);
    expect(DEFAULT_MAX_TRACE_STEPS).toBe(48);
  });
});
