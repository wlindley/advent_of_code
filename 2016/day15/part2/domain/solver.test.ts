import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE = [
  'Disc #1 has 5 positions; at time=0, it is at position 4.',
  'Disc #2 has 2 positions; at time=0, it is at position 1.',
].join('\n');

describe('2016 Day 15 Part 2 solver', () => {
  it('uses extra-disc mode, appends 11-position disc -> 85n, and emits drop trace', () => {
    expect(solver.mode).toBe('extra-disc');
    expect(executeSolver(solver, EXAMPLE).answer).toBe(85n);
    const discs = solver.parse(EXAMPLE);
    const frames = solver.trace(discs, { maxSteps: 10 });
    expect(frames).toHaveLength(4);
    expect(frames[0]!.pressTime).toBe(85n);
    expect(frames[3]!.discs[2]!.currentPosition).toBe(0);
  });
});
