import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2016 Day 18 Part 1 solver', () => {
  it('configures rowCount = 40 and solves single-tile and 10-tile inputs', () => {
    expect(solver.rowCount).toBe(40);
    expect(executeSolver(solver, '.').answer).toBe('40');
    expect(executeSolver(solver, ' .^^.^.^^^^\n').answer).toBe('185');
  });

  it('produces 40 trace frames ending at cumulative safe count 185', () => {
    const parsed = solver.parse('.^^.^.^^^^');
    const frames = solver.trace(parsed);
    expect(frames).toHaveLength(40);
    expect(frames[0]!.rowIndex).toBe(0);
    expect(frames[0]!.currentRow).toBe('.^^.^.^^^^');
    expect(frames[39]!.rowIndex).toBe(39);
    expect(frames[39]!.windowRows).toHaveLength(40);
    expect(frames[39]!.cumulativeSafeCount).toBe(185);
  });
});
