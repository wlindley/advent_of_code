import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './index';

const EXAMPLE_INPUT = [
  'Filesystem            Size  Used  Avail  Use%',
  '/dev/grid/node-x0-y0   10T    8T     2T   80%',
  '/dev/grid/node-x0-y1   11T    6T     5T   54%',
  '/dev/grid/node-x0-y2   32T   28T     4T   87%',
  '/dev/grid/node-x1-y0    9T    7T     2T   77%',
  '/dev/grid/node-x1-y1    8T    0T     8T    0%',
  '/dev/grid/node-x1-y2   11T    7T     4T   63%',
  '/dev/grid/node-x2-y0   10T    6T     4T   60%',
  '/dev/grid/node-x2-y1    9T    8T     1T   88%',
  '/dev/grid/node-x2-y2    9T    6T     3T   66%',
].join('\n');

describe('2016 Day 22 Part 2 solver', () => {
  it('solves the official 3x3 example to 7 transfer steps', () => {
    const result = executeSolver(solver, EXAMPLE_INPUT);
    expect(result.answer).toBe('7');
    expect(solver.mode).toBe('goal-transfer');
  });

  it('produces goal-transfer trace frames ending at target (0, 0)', () => {
    const cluster = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(cluster);
    expect(frames).toHaveLength(8);
    expect(frames[7]!.goalIndex).toBe(0);
    expect(frames[7]!.stepIndex).toBe(7);
  });
});
