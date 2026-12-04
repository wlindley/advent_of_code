import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { StringLiteral } from './literal';
import {
  DECODE_OVERHEAD_POLICY,
  ENCODE_OVERHEAD_POLICY,
  MatchsticksSolver,
} from './policies';

const AOC_SAMPLE = ['""', '"abc"', '"aaa\\"aaa"', '"\\x27"'].join('\n');

describe('Matchsticks policies', () => {
  it('computes decode overhead metrics and preview for Part 1', () => {
    const lit = StringLiteral.parse('"aaa\\"aaa"');
    expect(DECODE_OVERHEAD_POLICY.mode).toBe('part1');
    expect(DECODE_OVERHEAD_POLICY.primaryLength(lit)).toBe(10);
    expect(DECODE_OVERHEAD_POLICY.secondaryLength(lit)).toBe(7);
    expect(DECODE_OVERHEAD_POLICY.delta(lit)).toBe(3);
    expect(DECODE_OVERHEAD_POLICY.transformedPreview(lit)).toBe('aaa"aaa');
  });

  it('computes encode overhead metrics and preview for Part 2', () => {
    const lit = StringLiteral.parse('"\\x27"');
    expect(ENCODE_OVERHEAD_POLICY.mode).toBe('part2');
    expect(ENCODE_OVERHEAD_POLICY.primaryLength(lit)).toBe(11);
    expect(ENCODE_OVERHEAD_POLICY.secondaryLength(lit)).toBe(6);
    expect(ENCODE_OVERHEAD_POLICY.delta(lit)).toBe(5);
    expect(ENCODE_OVERHEAD_POLICY.transformedPreview(lit)).toBe('"\\"\\\\x27\\""');
  });
});

describe('MatchsticksSolver', () => {
  it('solves AoC sample for Part 1 (12) and Part 2 (19)', () => {
    const part1 = new MatchsticksSolver(DECODE_OVERHEAD_POLICY);
    const part2 = new MatchsticksSolver(ENCODE_OVERHEAD_POLICY);
    expect(executeSolver(part1, AOC_SAMPLE).answer).toBe('12');
    expect(executeSolver(part2, AOC_SAMPLE).answer).toBe('19');
  });

  it('produces complete cumulative trace steps when lines <= maxSteps', () => {
    const solver = new MatchsticksSolver(DECODE_OVERHEAD_POLICY);
    const steps = solver.trace(AOC_SAMPLE);
    expect(Object.isFrozen(steps)).toBe(true);
    expect(steps).toHaveLength(4);
    expect(steps.map((s) => s.cumulativeDelta)).toEqual([2, 4, 7, 12]);
    expect(steps[3]).toMatchObject({
      stepIndex: 3,
      lineIndex: 3,
      totalLines: 4,
      linePrimary: 6,
      lineSecondary: 1,
      lineDelta: 5,
      cumulativePrimary: 23,
      cumulativeSecondary: 11,
      cumulativeDelta: 12,
    });
  });

  it('samples trace steps while preserving exact cumulative totals', () => {
    const input = ['""', '"a"', '"bb"', '"ccc"', '"\\x27"', '"a\\"b"'].join('\n');
    const solver = new MatchsticksSolver(ENCODE_OVERHEAD_POLICY);
    const steps = solver.trace(input, { maxSteps: 3 });
    expect(steps).toHaveLength(3);
    expect(steps[0]?.lineIndex).toBe(0);
    expect(steps[2]?.lineIndex).toBe(5);
    expect(steps[2]?.cumulativeDelta).toBe(Number(solver.solve(input)));

    const tailOnly = solver.trace(input, { maxSteps: 1 });
    expect(tailOnly).toHaveLength(1);
    expect(tailOnly[0]?.lineIndex).toBe(5);
    expect(tailOnly[0]?.cumulativeDelta).toBe(Number(solver.solve(input)));
  });

  it('rejects invalid maxSteps values', () => {
    const solver = new MatchsticksSolver(DECODE_OVERHEAD_POLICY);
    expect(() => solver.trace(AOC_SAMPLE, { maxSteps: 0 })).toThrow(RangeError);
    expect(() => solver.trace(AOC_SAMPLE, { maxSteps: -2 })).toThrow(RangeError);
    expect(() => solver.trace(AOC_SAMPLE, { maxSteps: 1.5 })).toThrow(RangeError);
  });
});
