import { describe, expect, it } from 'vitest';
import { solver } from './index';

const EXAMPLE_INPUT = [
  '0 <-> 2',
  '1 <-> 1',
  '2 <-> 0, 3, 4',
  '3 <-> 2, 4',
  '4 <-> 2, 3, 6',
  '5 <-> 6',
  '6 <-> 4, 5',
].join('\n');

describe('2017 Day 12 Part 1 solver', () => {
  it('computes group 0 size (6) for the official example', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    expect(solver.solve(parsed)).toBe(6);
    expect(solver.mode).toBe('group-zero-size');
  });

  it('produces bounded trace frames ending at group 0 size 6', () => {
    const parsed = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(parsed, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    expect(frames[frames.length - 1]!.groupZeroSize).toBe(6);
  });
});
