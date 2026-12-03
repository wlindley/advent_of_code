import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2016 Day 2 Part 1 solver', () => {
  it('solves official example ULL / RRDDD / LURDL / UUUUD -> 1985', () => {
    const result = executeSolver(solver, 'ULL\nRRDDD\nLURDL\nUUUUD');
    expect(result.answer).toBe('1985');
  });

  it('uses standard-3x3 mode and emits bounded trace frames', () => {
    expect(solver.mode).toBe('standard-3x3');
    const lines = solver.parse('ULL\nRRDDD\nLURDL\nUUUUD');
    const frames = solver.trace(lines, { maxSteps: 5 });
    expect(frames).toHaveLength(5);
    expect(frames[4]!.codeSoFar).toBe('1985');
    expect(frames[4]!.currentKey).toBe('5');
    expect(frames[4]!.justPressed).toBe(true);
  });
});
