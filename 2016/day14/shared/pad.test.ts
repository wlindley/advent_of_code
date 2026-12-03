import { describe, expect, it } from 'vitest';
import { md5Hex } from '../../../shared/core';
import { computePadHashHex, OneTimePadSolver } from './pad';
import { STANDARD_PAD_POLICY, STRETCHED_PAD_POLICY } from './types';

describe('computePadHashHex', () => {
  it('computes standard single-round MD5 hex matching md5Hex', () => {
    expect(computePadHashHex('abc', 0, STANDARD_PAD_POLICY)).toBe(md5Hex('abc0'));
    expect(computePadHashHex('abc', 18, STANDARD_PAD_POLICY)).toContain('888');
    expect(computePadHashHex('abc', 39, STANDARD_PAD_POLICY)).toContain('eee');
  });

  it('computes official 2016-round stretched MD5 vector for abc0', () => {
    expect(computePadHashHex('abc', 0, STRETCHED_PAD_POLICY)).toBe(
      'a107ff634856bb300138cac6568c0f24',
    );
  });

  it('rejects negative or non-integer indices', () => {
    expect(() => computePadHashHex('abc', -1, STANDARD_PAD_POLICY)).toThrow(RangeError);
    expect(() => computePadHashHex('abc', 1.5, STANDARD_PAD_POLICY)).toThrow(RangeError);
  });
});

describe('OneTimePadSolver', () => {
  it('rejects invalid policy stretch rounds or targetKeyCount in constructor', () => {
    expect(() => new OneTimePadSolver(STANDARD_PAD_POLICY, 0)).toThrow(RangeError);
    expect(() => new OneTimePadSolver(STANDARD_PAD_POLICY, -5)).toThrow(RangeError);
    expect(() => new OneTimePadSolver(STANDARD_PAD_POLICY, 2.5)).toThrow(RangeError);
    expect(
      () => new OneTimePadSolver({ mode: 'stretched', extraStretchRounds: -1 }, 1),
    ).toThrow(RangeError);
    expect(
      () => new OneTimePadSolver({ mode: 'stretched', extraStretchRounds: 1.2 }, 1),
    ).toThrow(RangeError);
  });

  it('exposes mode, targetKeyCount, and salt parsing', () => {
    const solver = new OneTimePadSolver(STANDARD_PAD_POLICY, 64);
    expect(solver.mode).toBe('standard');
    expect(solver.targetKeyCount).toBe(64);
    expect(solver.parse('  abc\n')).toBe('abc');
  });

  it('skips unconfirmed index 18 and confirms index 39 as first key for abc', () => {
    const solver = new OneTimePadSolver(STANDARD_PAD_POLICY, 2);
    const frames = solver.trace('abc');
    expect(frames).toHaveLength(2);
    expect(frames[0]).toEqual({
      step: 0,
      totalKeys: 2,
      keyNumber: 1,
      index: 39,
      confirmingIndex: 816,
      gap: 777,
      digitChar: 'e',
      keyHash: md5Hex('abc39'),
      confirmingHash: md5Hex('abc816'),
    });
    expect(frames[1]!.index).toBe(92);
    expect(frames[1]!.confirmingIndex).toBe(200);
    expect(frames[1]!.digitChar).toBe('9');
  });

  it('solves the 64th standard key for abc as 22728', () => {
    const solver = new OneTimePadSolver(STANDARD_PAD_POLICY, 64);
    expect(solver.solve('abc')).toBe(22728);
  });

  it('solves the 1st stretched key for abc at index 10 quickly', () => {
    const solver = new OneTimePadSolver(STRETCHED_PAD_POLICY, 1);
    expect(solver.mode).toBe('stretched');
    expect(solver.solve('abc')).toBe(10);
  }, 30_000);

  it('produces frozen, sampled trace frames and validates maxSteps', () => {
    const solver = new OneTimePadSolver(STANDARD_PAD_POLICY, 64);
    const full = solver.trace('abc');
    expect(Object.isFrozen(full)).toBe(true);
    expect(Object.isFrozen(full[0])).toBe(true);
    expect(full).toHaveLength(64);
    expect(full[63]!.keyNumber).toBe(64);
    expect(full[63]!.index).toBe(22728);

    for (const frame of full) {
      expect(frame.gap).toBe(frame.confirmingIndex - frame.index);
      expect(frame.gap).toBeGreaterThanOrEqual(1);
      expect(frame.gap).toBeLessThanOrEqual(1000);
      expect(frame.keyHash).toContain(frame.digitChar.repeat(3));
      expect(frame.confirmingHash).toContain(frame.digitChar.repeat(5));
    }

    const sampled = solver.trace('abc', { maxSteps: 5 });
    expect(sampled).toHaveLength(5);
    expect(sampled[0]!.keyNumber).toBe(1);
    expect(sampled[4]!.keyNumber).toBe(64);
    expect(sampled[4]!.index).toBe(22728);

    expect(() => solver.trace('abc', { maxSteps: 0 })).toThrow(RangeError);
    expect(() => solver.trace('abc', { maxSteps: 1.5 })).toThrow(RangeError);
  });
});
