import { describe, expect, it } from 'vitest';
import {
  ANAGRAM_CANONICAL_POLICY,
  auditPassphrases,
  evaluatePassphrase,
  EXACT_WORD_POLICY,
  PassphraseSolver,
  tracePassphrases,
} from './passphrase';

const PART1_EXAMPLES = [
  ['aa', 'bb', 'cc', 'dd', 'ee'],
  ['aa', 'bb', 'cc', 'dd', 'aa'],
  ['aa', 'bb', 'cc', 'dd', 'aaa'],
] as const;

const PART2_EXAMPLES = [
  ['abcde', 'fghij'],
  ['abcde', 'xyz', 'ecdab'],
  ['a', 'ab', 'abc', 'abd', 'abf', 'abj'],
  ['iiii', 'oiii', 'ooii', 'oooi', 'oooo'],
  ['oiii', 'ioii', 'iioi', 'iiio'],
] as const;

describe('evaluatePassphrase', () => {
  it('detects exact duplicate indices under EXACT_WORD_POLICY', () => {
    expect(evaluatePassphrase(PART1_EXAMPLES[0], 0, EXACT_WORD_POLICY)).toEqual({
      lineIndex: 0,
      words: ['aa', 'bb', 'cc', 'dd', 'ee'],
      valid: true,
      collisionKey: null,
      collisionIndices: [],
    });
    const dup = evaluatePassphrase(['aa', 'bb', 'aa', 'aa'], 1, EXACT_WORD_POLICY);
    expect(dup).toEqual({
      lineIndex: 1,
      words: ['aa', 'bb', 'aa', 'aa'],
      valid: false,
      collisionKey: 'aa',
      collisionIndices: [0, 2, 3],
    });
    expect(Object.isFrozen(dup)).toBe(true);
    expect(Object.isFrozen(dup.collisionIndices)).toBe(true);
  });

  it('detects anagram collisions under ANAGRAM_CANONICAL_POLICY', () => {
    const check = evaluatePassphrase(PART2_EXAMPLES[1], 1, ANAGRAM_CANONICAL_POLICY);
    expect(check.valid).toBe(false);
    expect(check.collisionKey).toBe('abcde');
    expect(check.collisionIndices).toEqual([0, 2]);
  });
});

describe('auditPassphrases', () => {
  it('audits all official Part 1 examples (2 valid, 1 invalid)', () => {
    const audit = auditPassphrases(PART1_EXAMPLES, EXACT_WORD_POLICY);
    expect(audit.validCount).toBe(2);
    expect(audit.invalidCount).toBe(1);
    expect(audit.checks.map((c) => c.valid)).toEqual([true, false, true]);
    expect(Object.isFrozen(audit)).toBe(true);
    expect(Object.isFrozen(audit.checks)).toBe(true);
  });

  it('audits all official Part 2 examples (3 valid, 2 invalid)', () => {
    const audit = auditPassphrases(PART2_EXAMPLES, ANAGRAM_CANONICAL_POLICY);
    expect(audit.validCount).toBe(3);
    expect(audit.invalidCount).toBe(2);
    expect(audit.checks.map((c) => c.valid)).toEqual([true, false, true, true, false]);
  });

  it('rejects empty phrase lists', () => {
    expect(() => auditPassphrases([], EXACT_WORD_POLICY)).toThrow(/empty/i);
  });
});

describe('tracePassphrases and PassphraseSolver', () => {
  it('traces all steps when maxSteps covers totalPhrases + 1 and bounds recentChecks to 12', () => {
    const many = Array.from({ length: 15 }, (_, i) => ['word', `w${String.fromCharCode(97 + i)}`]);
    const frames = tracePassphrases(many, EXACT_WORD_POLICY, 48);
    expect(frames).toHaveLength(16);
    expect(frames[0]!.inspectedCount).toBe(0);
    expect(frames[0]!.activeCheck).toBeNull();
    expect(frames[0]!.recentChecks).toEqual([]);
    expect(frames[15]!.inspectedCount).toBe(15);
    expect(frames[15]!.recentChecks).toHaveLength(12);
    expect(frames[15]!.recentChecks[0]!.lineIndex).toBe(3);
    expect(frames[15]!.validCount).toBe(15);
    expect(Object.isFrozen(frames)).toBe(true);
  });

  it('samples frames when maxSteps is smaller than totalSteps, including maxSteps = 1', () => {
    const solver = new PassphraseSolver(ANAGRAM_CANONICAL_POLICY);
    expect(solver.mode).toBe('anagram-canonical');
    expect(solver.policyLabel).toBe('Anagram Canonical Uniqueness');
    const parsed = solver.parse('abcde fghij\nabcde xyz ecdab\na ab\niiii oiii\noiii ioii\n');
    expect(solver.solve(parsed)).toBe(3);

    const single = solver.trace(parsed, { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]!.inspectedCount).toBe(5);
    expect(single[0]!.validCount).toBe(3);
    expect(single[0]!.invalidCount).toBe(2);

    const sampled = solver.trace(parsed, { maxSteps: 4 });
    expect(sampled).toHaveLength(4);
    expect(sampled[0]!.inspectedCount).toBe(0);
    expect(sampled[3]!.inspectedCount).toBe(5);
    expect(sampled[3]!.totalSteps).toBe(6);

    expect(solver.trace(parsed)).toHaveLength(6);
    expect(solver.trace(parsed, {})).toHaveLength(6);
  });

  it('validates maxSteps and rejects invalid bounds', () => {
    expect(() => tracePassphrases(PART1_EXAMPLES, EXACT_WORD_POLICY, 0)).toThrow(RangeError);
    expect(() => tracePassphrases(PART1_EXAMPLES, EXACT_WORD_POLICY, 1.5)).toThrow(RangeError);
    expect(() => tracePassphrases([], EXACT_WORD_POLICY, 4)).toThrow(/empty/i);
  });
});
