import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const CORRIDOR_1005 = `^${'E'.repeat(1005)}$`;

describe('2018 Day 20 Part 2 solver', () => {
  it('counts rooms at shortest-path distance >= 1000 and emits bounded wave trace', () => {
    expect(solver.mode).toBe('distant-rooms');
    expect(executeSolver(solver, CORRIDOR_1005).answer).toBe(6);

    const map = solver.parse(CORRIDOR_1005);
    const frames = solver.trace(map, { maxSteps: 10 });
    expect(frames).toHaveLength(10);
    expect(frames[frames.length - 1]!.distantRoomsCount).toBe(6);
  });

  it('rejects malformed regex input', () => {
    expect(() => solver.parse('WNE')).toThrow(SyntaxError);
  });
});
