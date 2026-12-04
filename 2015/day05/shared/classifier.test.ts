import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import { NiceStringsSolver, V1_NICE_POLICY, V2_NICE_POLICY } from './classifier';

describe('V1_NICE_POLICY', () => {
  it('classifies all 5 official Part 1 examples accurately with rule highlights', () => {
    expect(V1_NICE_POLICY.id).toBe('v1');
    const nice1 = V1_NICE_POLICY.evaluate('ugknbfddgicrmopn');
    expect(nice1.nice).toBe(true);
    expect(Object.isFrozen(nice1)).toBe(true);
    expect(Object.isFrozen(nice1.checks)).toBe(true);
    expect(nice1.checks.every((c) => c.passed)).toBe(true);
    expect(nice1.checks[0]!.highlightIndices).toEqual([0, 9, 13]);
    expect(nice1.checks[1]!.highlightIndices).toEqual([6, 7]);
    expect(nice1.checks[2]!.kind).toBe('err');

    expect(V1_NICE_POLICY.evaluate('aaa').nice).toBe(true);

    const noDouble = V1_NICE_POLICY.evaluate('jchzalrnumimnmhp');
    expect(noDouble.nice).toBe(false);
    expect(noDouble.checks[1]!.passed).toBe(false);
    expect(noDouble.checks[1]!.highlightIndices).toEqual([]);

    const forbidden = V1_NICE_POLICY.evaluate('haegwjzuvuyypxyu');
    expect(forbidden.nice).toBe(false);
    expect(forbidden.checks[2]!.passed).toBe(false);
    expect(forbidden.checks[2]!.highlightIndices).toEqual([13, 14]);
    expect(forbidden.checks[2]!.kind).toBe('err');

    const oneVowel = V1_NICE_POLICY.evaluate('dvszwmarrgswjxmb');
    expect(oneVowel.nice).toBe(false);
    expect(oneVowel.checks[0]!.passed).toBe(false);
    expect(oneVowel.checks[0]!.highlightIndices).toEqual([6]);
  });

  it('rejects all four forbidden pairs ab, cd, pq, xy', () => {
    for (const pair of ['ab', 'cd', 'pq', 'xy']) {
      const result = V1_NICE_POLICY.evaluate(`eeii${pair}uu`);
      expect(result.nice).toBe(false);
      expect(result.checks[2]!.passed).toBe(false);
      expect(result.checks[2]!.detail).toContain(pair);
    }
  });
});

describe('V2_NICE_POLICY', () => {
  it('classifies all 4 official Part 2 examples accurately', () => {
    expect(V2_NICE_POLICY.id).toBe('v2');
    const qj = V2_NICE_POLICY.evaluate('qjhvhtzxzqqjkmpb');
    expect(qj.nice).toBe(true);
    expect(qj.checks[0]!.highlightIndices).toEqual([0, 1, 10, 11]);
    expect(qj.checks[1]!.highlightIndices).toEqual([2, 4]);

    expect(V2_NICE_POLICY.evaluate('xxyxx').nice).toBe(true);

    const noRepeat = V2_NICE_POLICY.evaluate('uurcxstgmygtbstg');
    expect(noRepeat.nice).toBe(false);
    expect(noRepeat.checks[0]!.passed).toBe(true);
    expect(noRepeat.checks[1]!.passed).toBe(false);

    const noPair = V2_NICE_POLICY.evaluate('ieodomkazucvgmuy');
    expect(noPair.nice).toBe(false);
    expect(noPair.checks[0]!.passed).toBe(false);
    expect(noPair.checks[1]!.passed).toBe(true);
  });

  it('enforces non-overlapping pair rule on aaa vs aaaa', () => {
    const aaa = V2_NICE_POLICY.evaluate('aaa');
    expect(aaa.nice).toBe(false);
    expect(aaa.checks[0]!.passed).toBe(false);
    expect(aaa.checks[1]!.passed).toBe(true);

    const aaaa = V2_NICE_POLICY.evaluate('aaaa');
    expect(aaaa.nice).toBe(true);
    expect(aaaa.checks[0]!.highlightIndices).toEqual([0, 1, 2, 3]);
  });
});

describe('NiceStringsSolver', () => {
  const v1Samples = [
    'ugknbfddgicrmopn',
    'aaa',
    'jchzalrnumimnmhp',
    'haegwjzuvuyypxyu',
    'dvszwmarrgswjxmb',
  ].join('\n');

  it('counts nice strings for V1 and V2 policies via executeSolver', () => {
    const v1Solver = new NiceStringsSolver(V1_NICE_POLICY);
    expect(executeSolver(v1Solver, v1Samples).answer).toBe('2');

    const v2Solver = new NiceStringsSolver(V2_NICE_POLICY);
    const v2Samples = 'qjhvhtzxzqqjkmpb\nxxyxx\nuurcxstgmygtbstg\nieodomkazucvgmuy';
    expect(executeSolver(v2Solver, v2Samples).answer).toBe('2');
  });

  it('produces full and capped traces with cumulative nice/naughty counts', () => {
    const solver = new NiceStringsSolver(V1_NICE_POLICY);
    const parsed = solver.parse(v1Samples);

    const full = solver.trace(parsed);
    expect(full).toHaveLength(5);
    expect(Object.isFrozen(full)).toBe(true);
    expect(Object.isFrozen(full[0])).toBe(true);
    expect(full[0]).toMatchObject({ stepIndex: 0, lineIndex: 0, totalLines: 5, niceCount: 1, naughtyCount: 0 });
    expect(full[4]).toMatchObject({ stepIndex: 4, lineIndex: 4, totalLines: 5, niceCount: 2, naughtyCount: 3 });

    const capped = solver.trace(parsed, { maxSteps: 2 });
    expect(capped).toHaveLength(2);
    expect(capped[0]!.lineIndex).toBe(0);
    expect(capped[1]).toMatchObject({ stepIndex: 1, lineIndex: 4, niceCount: 2, naughtyCount: 3 });

    expect(() => solver.trace(parsed, { maxSteps: 0 })).toThrow(RangeError);
  });
});
