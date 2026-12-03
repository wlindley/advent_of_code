import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2017 Day 11 Part 2 solver', () => {
  it('computes furthest distance reached along hex walks via executeSolver', () => {
    expect(solver.mode).toBe('furthest-distance');
    expect(executeSolver(solver, 'ne,ne,ne').answer).toBe(3);
    expect(executeSolver(solver, 'ne,ne,sw,sw').answer).toBe(2);
    expect(executeSolver(solver, 'ne,ne,s,s').answer).toBe(2);
    expect(executeSolver(solver, 'se,sw,se,sw,sw').answer).toBe(3);
  });

  it('produces bounded furthest-distance hex trace frames', () => {
    const parsed = solver.parse('ne,ne,sw,sw');
    const frames = solver.trace(parsed, { maxSteps: 5 });
    expect(frames).toHaveLength(5);
    const last = frames[frames.length - 1]!;
    expect(last.distance).toBe(0);
    expect(last.maxDistance).toBe(2);
  });
});
