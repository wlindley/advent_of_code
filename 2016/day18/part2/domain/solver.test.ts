import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2016 Day 18 Part 2 solver', () => {
  it('configures rowCount = 400_000 and solves single-tile and 10-tile inputs', () => {
    expect(solver.rowCount).toBe(400_000);
    expect(executeSolver(solver, '.').answer).toBe('400000');
    expect(executeSolver(solver, ' .^^.^.^^^^\n').answer).toBe('1935478');
  });

  it('produces sampled rolling-window trace frames ending at cumulative safe count 1935478', () => {
    const parsed = solver.parse('.^^.^.^^^^');
    const frames = solver.trace(parsed, { maxSteps: 12 });
    expect(frames).toHaveLength(12);
    expect(frames[0]!.rowIndex).toBe(0);
    expect(frames[11]!.rowIndex).toBe(399_999);
    expect(frames[11]!.windowRows).toHaveLength(40);
    expect(frames[11]!.windowStartRow).toBe(399_960);
    expect(frames[11]!.cumulativeSafeCount).toBe(1935478);
  });
});
