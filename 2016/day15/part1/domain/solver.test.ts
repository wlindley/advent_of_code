import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = [
  'Disc #1 has 5 positions; at time=0, it is at position 4.',
  'Disc #2 has 2 positions; at time=0, it is at position 1.',
].join('\n');

describe('2016 Day 15 Part 1 solver', () => {
  it('configures standard mode and solves the 2-disc example as 5n', () => {
    expect(solver.mode).toBe('standard');
    const result = executeSolver(solver, EXAMPLE_INPUT);
    expect(result.answer).toBe(5n);
  });

  it('produces drop-simulation frames starting at pressTime and clearing all discs', () => {
    const discs = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(discs);
    expect(frames).toHaveLength(3);
    expect(frames[0]!.capsuleDepth).toBe(0);
    expect(frames[0]!.currentTime).toBe(5n);
    const last = frames[frames.length - 1]!;
    expect(last.capsuleDepth).toBe(2);
    expect(last.currentTime).toBe(7n);
    expect(last.discs[1]!.capsuleAtDisc).toBe(true);
    expect(last.discs[1]!.aligned).toBe(true);
  });
});
