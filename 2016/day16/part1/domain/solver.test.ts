import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2016 Day 16 Part 1 solver', () => {
  it('configures diskLength = 272 and solves the trimmed example seed', () => {
    expect(solver.diskLength).toBe(272);
    const result = executeSolver(solver, ' 10000\n');
    expect(result.answer).toBe('11010011110011010');
  });

  it('produces 17 block-reduction trace frames ending at the full checksum', () => {
    const seed = solver.parse('10000');
    const frames = solver.trace(seed);
    expect(frames).toHaveLength(17);
    expect(frames[0]!.blockStart).toBe(0);
    expect(frames[0]!.blockEnd).toBe(16);
    expect(frames[0]!.reductionRounds).toBe(4);
    expect(frames[16]!.checksumSoFar).toBe('11010011110011010');
  });
});
