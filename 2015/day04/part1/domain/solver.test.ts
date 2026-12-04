import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2015 Day 4 Part 1 solver', () => {
  it('solves example abcdef -> 609043 with targetZeros = 5', () => {
    expect(solver.targetZeros).toBe(5);
    expect(executeSolver(solver, 'abcdef').answer).toBe('609043');
  });

  it('produces a bounded trace ending at the winning 5-zero digest', () => {
    const frames = solver.trace(solver.parse('abcdef'), { maxSteps: 10 });
    expect(frames.length).toBeLessThanOrEqual(10);
    expect(frames[0]!.nonce).toBe(1);
    const last = frames[frames.length - 1]!;
    expect(last.found).toBe(true);
    expect(last.nonce).toBe(609043);
    expect(last.digest.startsWith('00000')).toBe(true);
  });
});
