import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2016 Day 14 Part 1 solver', () => {
  it('configures standard mode targeting 64 keys and solves abc as 22728', () => {
    expect(solver.mode).toBe('standard');
    expect(solver.targetKeyCount).toBe(64);
    const result = executeSolver(solver, 'abc');
    expect(result.answer).toBe(22728);
  });

  it('produces bounded trace frames ending at key #64 (index 22728)', () => {
    const salt = solver.parse('abc');
    const frames = solver.trace(salt, { maxSteps: 16 });
    expect(frames).toHaveLength(16);
    expect(frames[0]!.keyNumber).toBe(1);
    expect(frames[0]!.index).toBe(39);
    const last = frames[frames.length - 1]!;
    expect(last.keyNumber).toBe(64);
    expect(last.totalKeys).toBe(64);
    expect(last.index).toBe(22728);
  });
});
