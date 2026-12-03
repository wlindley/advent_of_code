import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2017 Day 9 Part 2 solver', () => {
  it('solves all official Part 2 garbage-counting examples via executeSolver', () => {
    expect(solver.mode).toBe('garbage-chars');
    expect(executeSolver(solver, '<>').answer).toBe(0);
    expect(executeSolver(solver, '<random characters>').answer).toBe(17);
    expect(executeSolver(solver, '<<<<>').answer).toBe(3);
    expect(executeSolver(solver, '<{!>}>').answer).toBe(2);
    expect(executeSolver(solver, '<!!>').answer).toBe(0);
    expect(executeSolver(solver, '<!!!>>').answer).toBe(0);
    expect(executeSolver(solver, '<{o"i!a,<{i<a>').answer).toBe(10);
  });

  it('produces bounded garbage-lexer trace frames', () => {
    const parsed = solver.parse('<{o"i!a,<{i<a>');
    const frames = solver.trace(parsed, { maxSteps: 5 });
    expect(frames).toHaveLength(5);
    expect(frames[4]!.garbageCount).toBe(10);
  });
});
