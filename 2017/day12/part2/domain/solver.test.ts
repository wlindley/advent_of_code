import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE = [
  '0 <-> 2',
  '1 <-> 1',
  '2 <-> 0, 3, 4',
  '3 <-> 2, 4',
  '4 <-> 2, 3, 6',
  '5 <-> 6',
  '6 <-> 4, 5',
].join('\n');

describe('2017 Day 12 Part 2 solver', () => {
  it('solves the official Part 2 example via executeSolver', () => {
    expect(solver.mode).toBe('total-groups');
    expect(executeSolver(solver, EXAMPLE).answer).toBe(2);
  });

  it('produces bounded connected-component trace frames', () => {
    const parsed = solver.parse(EXAMPLE);
    const frames = solver.trace(parsed, { maxSteps: 4 });
    expect(frames).toHaveLength(4);
    const last = frames[frames.length - 1]!;
    expect(last.groupCount).toBe(2);
    expect(last.groupZeroSize).toBe(6);
  });
});
