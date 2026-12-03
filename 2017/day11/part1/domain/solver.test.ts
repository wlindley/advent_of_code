import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2017 Day 11 Part 1 solver', () => {
  it('solves all four official Advent of Code examples', () => {
    expect(executeSolver(solver, 'ne,ne,ne').answer).toBe(3);
    expect(executeSolver(solver, 'ne,ne,sw,sw').answer).toBe(0);
    expect(executeSolver(solver, 'ne,ne,s,s').answer).toBe(2);
    expect(executeSolver(solver, 'se,sw,se,sw,sw').answer).toBe(3);
  });

  it('uses final-distance mode and generates bounded trace frames', () => {
    expect(solver.mode).toBe('final-distance');
    const frames = solver.trace(solver.parse('se,sw,se,sw,sw'), { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames[2]!.distance).toBe(3);
  });
});
