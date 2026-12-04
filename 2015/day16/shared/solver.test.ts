import { describe, expect, it } from 'vitest';
import {
  EXACT_MFCSAM_POLICY,
  MFCSAM_READING,
  RETROENCABULATOR_MFCSAM_POLICY,
} from './mfcsam';
import { AuntSueSolver } from './solver';

const SYNTHETIC_SUES = [
  'Sue 1: children: 2, cats: 7, goldfish: 5',
  'Sue 2: cars: 2, perfumes: 2, trees: 3',
  'Sue 3: children: 3, cats: 7, goldfish: 5',
  'Sue 4: children: 3, cats: 9, goldfish: 2',
  'Sue 5: samoyeds: 1, akitas: 0, vizslas: 0',
].join('\n');

describe('2015 Day 16 AuntSueSolver', () => {
  it('solves Part 1 and Part 2 uniquely on the shared 5-Sue dataset', () => {
    const part1 = new AuntSueSolver(EXACT_MFCSAM_POLICY, MFCSAM_READING);
    const part2 = new AuntSueSolver(RETROENCABULATOR_MFCSAM_POLICY, MFCSAM_READING);

    expect(part1.parse(SYNTHETIC_SUES)).toBe(SYNTHETIC_SUES);
    expect(part1.solve(SYNTHETIC_SUES)).toBe('3');
    expect(part2.solve(SYNTHETIC_SUES)).toBe('4');
  });

  it('rejects inputs with zero matching Sues or multiple matching Sues', () => {
    const part1 = new AuntSueSolver(EXACT_MFCSAM_POLICY, MFCSAM_READING);
    const noMatch = 'Sue 1: children: 9, cats: 1\nSue 2: perfumes: 8';
    const multiMatch = 'Sue 1: children: 3\nSue 2: cats: 7';

    expect(() => part1.solve(noMatch)).toThrow(/No Aunt Sue matched/);
    expect(() => part1.solve(multiMatch)).toThrow(/Multiple Aunt Sues matched/);
    expect(() => part1.trace(noMatch)).toThrow(/No Aunt Sue matched/);
    expect(() => part1.trace(multiMatch)).toThrow(/Multiple Aunt Sues matched/);
  });

  it('traces up to the winning Sue with default and bounded maxSteps', () => {
    const part1 = new AuntSueSolver(EXACT_MFCSAM_POLICY, MFCSAM_READING);

    const fullTrace = part1.trace(SYNTHETIC_SUES);
    expect(fullTrace).toHaveLength(3);
    expect(fullTrace[0]).toMatchObject({
      stepIndex: 0,
      sueIndex: 0,
      totalSues: 5,
      matched: false,
      eliminatedCount: 1,
      matchedSueId: null,
    });
    expect(fullTrace[2]).toMatchObject({
      stepIndex: 2,
      sueIndex: 2,
      totalSues: 5,
      matched: true,
      eliminatedCount: 2,
      matchedSueId: 3,
    });

    const bounded = part1.trace(SYNTHETIC_SUES, { maxSteps: 2 });
    expect(bounded).toHaveLength(2);
    expect(bounded[0]!.sueIndex).toBe(0);
    expect(bounded[1]!.stepIndex).toBe(1);
    expect(bounded[1]!.matchedSueId).toBe(3);

    expect(() => part1.trace(SYNTHETIC_SUES, { maxSteps: 0 })).toThrow(RangeError);
  });
});
