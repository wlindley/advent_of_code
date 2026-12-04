import { describe, expect, it } from 'vitest';
import {
  auditPassword,
  codesToPassword,
  findNextPasswords,
  incrementCodes,
  parsePasswordCodes,
  skipForbiddenLetters,
} from './password';

describe('2015 Day 11 password rules & odometer', () => {
  it('parses and formats 8-letter lowercase passwords and rejects invalid inputs', () => {
    const codes = parsePasswordCodes('  abcdefgh \n');
    expect(codesToPassword(codes)).toBe('abcdefgh');
    expect(() => parsePasswordCodes('')).toThrow(/8-letter lowercase/);
    expect(() => parsePasswordCodes('abcdefg')).toThrow(/8-letter lowercase/);
    expect(() => parsePasswordCodes('abcdefghi')).toThrow(/8-letter lowercase/);
    expect(() => parsePasswordCodes('Abcdefgh')).toThrow(/8-letter lowercase/);
    expect(() => parsePasswordCodes('abcd1234')).toThrow(/8-letter lowercase/);
  });

  it('audits all Security-Elf policy criteria including AoC examples and overlapping pairs', () => {
    const forbidden = auditPassword(parsePasswordCodes('hijklmmn'));
    expect(forbidden.hasStraight).toBe(true);
    expect(forbidden.straightStart).toBe(0);
    expect(forbidden.hasNoForbidden).toBe(false);
    expect(forbidden.forbiddenIndices).toEqual([1, 4]);
    expect(forbidden.isValid).toBe(false);

    const noStraight = auditPassword(parsePasswordCodes('abbceffg'));
    expect(noStraight.hasStraight).toBe(false);
    expect(noStraight.straightStart).toBeNull();
    expect(noStraight.hasTwoDistinctPairs).toBe(true);
    expect(noStraight.pairStarts).toEqual([1, 5]);
    expect(noStraight.isValid).toBe(false);

    const onePair = auditPassword(parsePasswordCodes('abbcegjk'));
    expect(onePair.hasTwoDistinctPairs).toBe(false);
    expect(onePair.pairStarts).toEqual([1]);

    const sameLetterPairs = auditPassword(parsePasswordCodes('aaaaefgh'));
    expect(sameLetterPairs.hasStraight).toBe(true);
    expect(sameLetterPairs.hasTwoDistinctPairs).toBe(false);
    expect(sameLetterPairs.pairStarts).toEqual([0]);
    expect(sameLetterPairs.isValid).toBe(false);

    const straightOnlyOnePair = auditPassword(parsePasswordCodes('abcdefgg'));
    expect(straightOnlyOnePair.hasStraight).toBe(true);
    expect(straightOnlyOnePair.hasNoForbidden).toBe(true);
    expect(straightOnlyOnePair.hasTwoDistinctPairs).toBe(false);
    expect(straightOnlyOnePair.isValid).toBe(false);

    const valid = auditPassword(parsePasswordCodes('abcdffaa'));
    expect(valid.hasStraight).toBe(true);
    expect(valid.hasNoForbidden).toBe(true);
    expect(valid.hasTwoDistinctPairs).toBe(true);
    expect(valid.isValid).toBe(true);
    expect(Object.isFrozen(valid)).toBe(true);
  });

  it('increments base-26 odometer with carry and zzzzzzzz wraparound', () => {
    const simple = parsePasswordCodes('aaaaaaaz');
    incrementCodes(simple);
    expect(codesToPassword(simple)).toBe('aaaaaaba');

    const wrap = parsePasswordCodes('zzzzzzzz');
    incrementCodes(wrap);
    expect(codesToPassword(wrap)).toBe('aaaaaaaa');
  });

  it('skips forbidden letters (i, o, l) and computes exact skipped combination counts', () => {
    const clean = parsePasswordCodes('abcdefgh');
    expect(skipForbiddenLetters(clean)).toBe(0);
    expect(codesToPassword(clean)).toBe('abcdefgh');

    const withI = parsePasswordCodes('ghijklmn');
    const skippedI = skipForbiddenLetters(withI);
    expect(codesToPassword(withI)).toBe('ghjaaaaa');
    expect(skippedI).toBe(7_585_071);

    const withLastO = parsePasswordCodes('aaaaaaao');
    expect(skipForbiddenLetters(withLastO)).toBe(1);
    expect(codesToPassword(withLastO)).toBe('aaaaaaap');

    const withL = parsePasswordCodes('aalzzzzz');
    expect(skipForbiddenLetters(withL)).toBe(1);
    expect(codesToPassword(withL)).toBe('aamaaaaa');
  });

  it('finds AoC next valid passwords and supports multi-rotation + bounded tracing', () => {
    const ex1 = findNextPasswords('abcdefgh', 1, 120);
    expect(ex1.finalPassword).toBe('abcdffaa');
    expect(ex1.acceptedPasswords).toEqual(['abcdffaa']);
    expect(ex1.totalSkippedByJump).toBe(5_391);
    expect(ex1.steps[0]?.event).toBe('start');
    expect(ex1.steps.at(-1)?.event).toBe('accepted');

    const ex2 = findNextPasswords('ghijklmn', 1, 60);
    expect(ex2.finalPassword).toBe('ghjaabcc');
    expect(ex2.totalSkippedByJump).toBeGreaterThan(7_585_071);
    expect(ex2.steps.some((s) => s.event === 'forbidden-skip')).toBe(true);

    const twoRot = findNextPasswords('abcdffaa', 2, 2);
    expect(twoRot.finalPassword).toBe('abcdffcc');
    expect(twoRot.acceptedPasswords).toEqual(['abcdffbb', 'abcdffcc']);
    expect(twoRot.steps).toHaveLength(2);

    const singleFrame = findNextPasswords('ghjaabca', 1, 1);
    expect(singleFrame.finalPassword).toBe('ghjaabcc');
    expect(singleFrame.steps).toHaveLength(1);
    expect(singleFrame.steps[0]?.audit.password).toBe('ghjaabcc');
  });

  it('validates rotations and maxTraceSteps bounds', () => {
    expect(() => findNextPasswords('abcdefgh', 0, 10)).toThrow(RangeError);
    expect(() => findNextPasswords('abcdefgh', -1, 10)).toThrow(RangeError);
    expect(() => findNextPasswords('abcdefgh', 1.5, 10)).toThrow(RangeError);
    expect(() => findNextPasswords('abcdefgh', 1, 0)).toThrow(RangeError);
    expect(() => findNextPasswords('abcdefgh', 1, 2.5)).toThrow(RangeError);
  });
});
