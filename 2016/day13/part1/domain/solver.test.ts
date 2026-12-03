import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2016 Day 13 Part 1 solver', () => {
  it('binds shortest-path mode targeting (31, 39) and solves favoriteNumber = 31 in 74 steps', () => {
    expect(solver.mode).toBe('shortest-path');
    const result = executeSolver(solver, '31');
    expect(result.answer).toBe(74);
  });

  it('produces bounded trace frames ending at (31, 39) with a 75-point shortest path', () => {
    const favoriteNumber = solver.parse('31');
    const frames = solver.trace(favoriteNumber, { maxSteps: 20 });
    expect(frames).toHaveLength(20);
    const last = frames[frames.length - 1]!;
    expect(last.depth).toBe(74);
    expect(last.totalWaves).toBe(75);
    expect(last.target).toEqual({ x: 31, y: 39 });
    expect(last.path).toHaveLength(75);
    expect(last.path[0]).toEqual({ x: 1, y: 1 });
    expect(last.path[74]).toEqual({ x: 31, y: 39 });
  });
});
