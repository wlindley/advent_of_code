import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

describe('2016 Day 1 Part 1 solver', () => {
  it.each([
    ['R2, L3', 5],
    ['R2, R2, R2', 2],
    ['R5, L5, R5, R3', 12],
  ])('solves official example %s -> %i', (input, expected) => {
    expect(executeSolver(solver, input).answer).toBe(expected);
  });

  it('uses final-destination mode and emits bounded trace frames', () => {
    expect(solver.mode).toBe('final-destination');
    const instructions = solver.parse('R5, L5, R5, R3');
    const frames = solver.trace(instructions, { maxSteps: 3 });
    expect(frames).toHaveLength(3);
    expect(frames[2]!.distance).toBe(12);
    expect(frames[2]!.position).toEqual({ x: 10, y: 2 });
  });
});
