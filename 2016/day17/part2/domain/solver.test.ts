import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2016 Day 17 Part 2 solver', () => {
  it('uses longest mode, solves official ihgpwlah -> 370, and emits sampled trace', () => {
    expect(solver.mode).toBe('longest');
    expect(executeSolver(solver, 'ihgpwlah').answer).toBe(370);
    const passcode = solver.parse('ihgpwlah');
    const frames = solver.trace(passcode, { maxSteps: 10 });
    expect(frames).toHaveLength(10);
    expect(frames[9]!.atVault).toBe(true);
    expect(frames[9]!.pathSoFar).toHaveLength(370);
  });
});
