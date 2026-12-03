import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

describe('2017 Day 10 Part 2 solver', () => {
  it('solves all four official Knot Hash test vectors via executeSolver', () => {
    expect(solver.mode).toBe('dense-knot-hash');
    expect(executeSolver(solver, '').answer).toBe('a2582a3a0e66e6e86e3812dcb672a272');
    expect(executeSolver(solver, 'AoC 2017').answer).toBe('33efeb34ea91902bb2f59c9920caa6cd');
    expect(executeSolver(solver, '1,2,3').answer).toBe('3efbe78a8d82f29979031a4aa0b16a9d');
    expect(executeSolver(solver, '1,2,4').answer).toBe('63960835bcdc130f0b66d7ff4f6a5a8e');
  });

  it('produces bounded 64-round dense hash trace frames', () => {
    const parsed = solver.parse('AoC 2017');
    const frames = solver.trace(parsed, { maxSteps: 6 });
    expect(frames).toHaveLength(6);
    const last = frames[frames.length - 1]!;
    expect(last.round).toBe(64);
    expect(last.denseHex).toBe('33efeb34ea91902bb2f59c9920caa6cd');
  });
});
