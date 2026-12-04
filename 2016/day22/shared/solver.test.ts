import { describe, expect, it } from 'vitest';
import { GOAL_TRANSFER_STEPS_POLICY, GridClusterSolver, VIABLE_PAIRS_POLICY } from './solver';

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

describe('GridClusterSolver', () => {
  it('solves and traces viable pairs via VIABLE_PAIRS_POLICY', () => {
    const solver = new GridClusterSolver(VIABLE_PAIRS_POLICY);
    const cluster = solver.parse(EXAMPLE_INPUT);

    expect(solver.mode).toBe('viable-pairs');
    expect(solver.solve(cluster)).toBe('7');

    const full = solver.trace(cluster);
    expect(full).toHaveLength(9);
    expect(full[8]!.cumulativeViablePairs).toBe(7);

    const capped = solver.trace(cluster, { maxSteps: 3 });
    expect(capped).toHaveLength(3);
    expect(capped[2]!.cumulativeViablePairs).toBe(7);
  });

  it('solves and traces minimum goal transfer moves via GOAL_TRANSFER_STEPS_POLICY', () => {
    const solver = new GridClusterSolver(GOAL_TRANSFER_STEPS_POLICY);
    const cluster = solver.parse(EXAMPLE_INPUT);

    expect(solver.mode).toBe('goal-transfer');
    expect(solver.solve(cluster)).toBe('7');

    const full = solver.trace(cluster);
    expect(full).toHaveLength(8);
    expect(full[7]!.movesExecuted).toBe(7);
    expect(full[7]!.goalIndex).toBe(0);

    const capped = solver.trace(cluster, { maxSteps: 4 });
    expect(capped).toHaveLength(4);
    expect(capped[3]!.movesExecuted).toBe(7);
  });

  it('rejects invalid trace maxSteps values', () => {
    const solver = new GridClusterSolver(VIABLE_PAIRS_POLICY);
    const cluster = solver.parse(EXAMPLE_INPUT);

    expect(() => solver.trace(cluster, { maxSteps: 0 })).toThrow(RangeError);
    expect(() => solver.trace(cluster, { maxSteps: -2 })).toThrow(RangeError);
    expect(() => solver.trace(cluster, { maxSteps: 2.5 })).toThrow(RangeError);
  });
});
