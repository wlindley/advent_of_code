import { describe, expect, it } from 'vitest';
import {
  auditSue,
  EXACT_MFCSAM_POLICY,
  MFCSAM_READING,
  parseAuntSue,
  parseAuntSues,
  RETROENCABULATOR_MFCSAM_POLICY,
} from './mfcsam';
import { COMPOUND_NAMES } from './types';

describe('2015 Day 16 MFCSAM parser and policies', () => {
  it('defines the 10 expected MFCSAM readings', () => {
    expect(MFCSAM_READING).toEqual({
      children: 3,
      cats: 7,
      samoyeds: 2,
      pomeranians: 3,
      akitas: 0,
      vizslas: 0,
      goldfish: 5,
      trees: 3,
      cars: 2,
      perfumes: 1,
    });
  });

  it('parses valid Aunt Sue lines and ignores blank lines in batch parsing', () => {
    const profile = parseAuntSue('  Sue 42: cars: 2, akitas: 0, goldfish: 5  ');
    expect(profile).toEqual({
      id: 42,
      facts: [
        { compound: 'cars', value: 2 },
        { compound: 'akitas', value: 0 },
        { compound: 'goldfish', value: 5 },
      ],
    });
    expect(Object.isFrozen(profile)).toBe(true);
    expect(Object.isFrozen(profile.facts)).toBe(true);

    const list = parseAuntSues('\nSue 1: cars: 9\n\nSue 2: perfumes: 1\n');
    expect(list).toHaveLength(2);
    expect(list[1]!.id).toBe(2);
    expect(Object.isFrozen(list)).toBe(true);
  });

  it('rejects malformed lines, unknown compounds, duplicates, and empty input', () => {
    expect(() => parseAuntSue('Not a Sue line')).toThrow(/Invalid Aunt Sue line/);
    expect(() => parseAuntSue('Sue 1: cars 2')).toThrow(/Invalid compound fact/);
    expect(() => parseAuntSue('Sue 1: cars: -1')).toThrow(/Invalid compound fact/);
    expect(() => parseAuntSue('Sue 1: dragons: 3')).toThrow(/Unknown compound/);
    expect(() => parseAuntSue('Sue 1: cars: 2, cars: 3')).toThrow(/Duplicate compound/);
    expect(() => parseAuntSues('   \n  ')).toThrow(/At least one Aunt Sue/);
    expect(() => parseAuntSues('Sue 5: cars: 2\nSue 5: trees: 3')).toThrow(/Duplicate Sue ID 5/);
  });

  it('evaluates exact equality under Part 1 policy and range rules under Part 2 policy', () => {
    for (const compound of COMPOUND_NAMES) {
      expect(EXACT_MFCSAM_POLICY.operatorFor(compound)).toBe('=');
    }
    expect(EXACT_MFCSAM_POLICY.mode).toBe('part1');
    expect(RETROENCABULATOR_MFCSAM_POLICY.mode).toBe('part2');
    expect(RETROENCABULATOR_MFCSAM_POLICY.operatorFor('cats')).toBe('>');
    expect(RETROENCABULATOR_MFCSAM_POLICY.operatorFor('trees')).toBe('>');
    expect(RETROENCABULATOR_MFCSAM_POLICY.operatorFor('pomeranians')).toBe('<');
    expect(RETROENCABULATOR_MFCSAM_POLICY.operatorFor('goldfish')).toBe('<');
    expect(RETROENCABULATOR_MFCSAM_POLICY.operatorFor('children')).toBe('=');

    const boundaryCats = { compound: 'cats' as const, value: 7 };
    expect(EXACT_MFCSAM_POLICY.evaluateFact(boundaryCats, MFCSAM_READING).matched).toBe(true);
    expect(RETROENCABULATOR_MFCSAM_POLICY.evaluateFact(boundaryCats, MFCSAM_READING).matched).toBe(false);
    expect(RETROENCABULATOR_MFCSAM_POLICY.evaluateFact({ compound: 'cats', value: 8 }, MFCSAM_READING).matched).toBe(true);

    expect(RETROENCABULATOR_MFCSAM_POLICY.evaluateFact({ compound: 'trees', value: 4 }, MFCSAM_READING).matched).toBe(true);
    expect(RETROENCABULATOR_MFCSAM_POLICY.evaluateFact({ compound: 'pomeranians', value: 2 }, MFCSAM_READING).matched).toBe(true);
    expect(RETROENCABULATOR_MFCSAM_POLICY.evaluateFact({ compound: 'pomeranians', value: 3 }, MFCSAM_READING).matched).toBe(false);
    expect(RETROENCABULATOR_MFCSAM_POLICY.evaluateFact({ compound: 'goldfish', value: 4 }, MFCSAM_READING).matched).toBe(true);
    expect(RETROENCABULATOR_MFCSAM_POLICY.evaluateFact({ compound: 'children', value: 3 }, MFCSAM_READING).matched).toBe(true);
    expect(RETROENCABULATOR_MFCSAM_POLICY.evaluateFact({ compound: 'children', value: 2 }, MFCSAM_READING).matched).toBe(false);
  });

  it('audits full Aunt Sue profiles against a policy', () => {
    const sue3 = parseAuntSue('Sue 3: children: 3, cats: 7, goldfish: 5');
    const sue4 = parseAuntSue('Sue 4: children: 3, cats: 9, goldfish: 2');

    const p1s3 = auditSue(sue3, EXACT_MFCSAM_POLICY, MFCSAM_READING);
    expect(p1s3.matched).toBe(true);
    expect(p1s3.checks).toHaveLength(3);

    const p2s3 = auditSue(sue3, RETROENCABULATOR_MFCSAM_POLICY, MFCSAM_READING);
    expect(p2s3.matched).toBe(false);
    expect(p2s3.checks.map((c) => c.matched)).toEqual([true, false, false]);

    const p2s4 = auditSue(sue4, RETROENCABULATOR_MFCSAM_POLICY, MFCSAM_READING);
    expect(p2s4.matched).toBe(true);
  });
});
