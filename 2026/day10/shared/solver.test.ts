import { describe, expect, it } from 'vitest';
import { executeSolver } from '../../../shared/core';
import type { IceExpanse } from './region';
import {
  DEFAULT_MAX_TRACE_STEPS,
  IceExpanseSolver,
  INDIVIDUAL_ROUTING_POLICY,
  multiplyRegionCounts,
  type ExpanseRoutingPolicy,
} from './solver';

const EXAMPLE_3 = [
  '###################',
  '#@#...#@....#@....#',
  '#.#.#.#.###.#.#####',
  '#...#.#.#.#.#.#...#',
  '#.#####.#.#.#.#.#.#',
  '#....S#...#S#...#S#',
  '###################',
  '',
  '#########################',
  '#@..#.#@....#@..#.#@....#',
  '#.###.#.#####.#.#.#####.#',
  '#.....#.#...#.#.#.#.#...#',
  '#####.#.#.###.###.#.#.###',
  '#....S#....S#....S#....S#',
  '#########################',
  '',
  '#########################',
  '#@..#...#@....#.#@......#',
  '#.#.#.#.#.#####.#.#.#####',
  '#.#...#.#.#.....#.#.....#',
  '#.#######.#.###.#.#####.#',
  '#...#...#.#...#.#.#...#.#',
  '#.#.#.###.###.#.#.###.#.#',
  '#.#....S#.....#S#...#..S#',
  '#########################',
].join('\n');

describe('2026 day10 shared IceExpanseSolver', () => {
  it('solves the 3-region official example to 48384n', () => {
    const solver = new IceExpanseSolver(INDIVIDUAL_ROUTING_POLICY);
    expect(Object.isFrozen(solver)).toBe(true);
    expect(executeSolver(solver, EXAMPLE_3).answer).toBe(48384n);
    expect(multiplyRegionCounts([])).toBe(1n);
  });

  it('produces complete and sampled traces with endpoint product 48384n', () => {
    const solver = new IceExpanseSolver(INDIVIDUAL_ROUTING_POLICY);
    const expanse = solver.parse(EXAMPLE_3);
    const sampled = solver.trace(expanse, { maxSteps: 6 });
    expect(Object.isFrozen(sampled)).toBe(true);
    expect(sampled).toHaveLength(6);
    expect(sampled[0]?.regionIndex).toBe(0);
    expect(sampled.at(-1)?.productSoFar).toBe(48384n);

    const single = solver.trace(expanse, { maxSteps: 1 });
    expect(single).toHaveLength(1);
    expect(single[0]?.productSoFar).toBe(48384n);

    expect(DEFAULT_MAX_TRACE_STEPS).toBeGreaterThan(0);
    expect(() => solver.trace(expanse, { maxSteps: 0 })).toThrow(/positive integer/i);
  });

  it('supports custom polymorphic ExpanseRoutingPolicy instances', () => {
    const customPolicy: ExpanseRoutingPolicy = Object.freeze({
      metricLabel: 'Custom Metric',
      solveExpanse: (expanse: IceExpanse) =>
        Object.freeze({
          regions: expanse.regions.map((reg) =>
            Object.freeze({
              regionIndex: reg.index,
              minInstructions: 5n,
              frames: Object.freeze([{ positions: reg.robots, actionLabel: 'Hold' }]),
            }),
          ),
          answer: 25n,
        }),
    });
    const solver = new IceExpanseSolver(customPolicy);
    expect(executeSolver(solver, '#####\n#@.S#\n#####\n\n#####\n#@.S#\n#####').answer).toBe(25n);
  });
});
