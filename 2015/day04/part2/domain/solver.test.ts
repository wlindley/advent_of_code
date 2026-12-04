import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2015 Day 4 Part 2 solver', () => {
  it('solves fast 6-zero example am -> 39605 with targetZeros = 6', () => {
    expect(solver.targetZeros).toBe(6);
    expect(executeSolver(solver, 'am').answer).toBe('39605');
  });

  it('produces a bounded trace ending at the winning 6-zero digest', () => {
    const frames = solver.trace(solver.parse('am'), { maxSteps: 10 });
    expect(frames.length).toBeLessThanOrEqual(10);
    expect(frames[0]!.nonce).toBe(1);
    const last = frames[frames.length - 1]!;
    expect(last.found).toBe(true);
    expect(last.nonce).toBe(39605);
    expect(last.digest.startsWith('000000')).toBe(true);
  });
});
