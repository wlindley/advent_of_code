import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../../shared/core';
import { solver } from './solver';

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

describe('2016 Day 22 Part 1 solver', () => {
  it('solves the official 3x3 example to 7 viable pairs', () => {
    const result = executeSolver(solver, EXAMPLE_INPUT);
    expect(result.answer).toBe('7');
    expect(solver.mode).toBe('viable-pairs');
  });

  it('produces sampled viable-pair scan trace frames', () => {
    const cluster = solver.parse(EXAMPLE_INPUT);
    const frames = solver.trace(cluster, { maxSteps: 5 });
    expect(frames).toHaveLength(5);
    expect(frames[4]!.cumulativeViablePairs).toBe(7);
  });
});
