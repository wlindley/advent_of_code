import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2016 Day 13 Part 2 solver', () => {
  it('uses reachable-within mode, counts 50-step flood for example 10 -> 151, and emits waves', () => {
    expect(solver.mode).toBe('reachable-within');
    expect(executeSolver(solver, '10').answer).toBe(151);
    const fav = solver.parse('10');
    const frames = solver.trace(fav, { maxSteps: 10 });
    expect(frames).toHaveLength(10);
    expect(frames[0]!.visitedCount).toBe(1);
    expect(frames[9]!.visitedCount).toBe(151);
  });
});
