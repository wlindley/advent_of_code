import { describe, expect, it } from 'vitest';
import { MAX_HELD_KARP_NODES, solveHeldKarp } from './tsp';

const TRIANGLE = [
  [0, 464, 518],
  [464, 0, 141],
  [518, 141, 0],
];

const SYMMETRIC_4 = [
  [0, 10, 15, 20],
  [10, 0, 35, 25],
  [15, 35, 0, 30],
  [20, 25, 30, 0],
];

describe('shared/core/tsp solveHeldKarp', () => {
  it('handles single-node trivial tours', () => {
    const res = solveHeldKarp({
      nodeCount: 1,
      weight: () => 0,
      goal: 'min',
      closedCycle: true,
    });
    expect(res).toEqual({ totalWeight: 0, order: [0], statesEvaluated: 1 });
  });

  it('solves minimum and maximum open Hamiltonian paths with free start', () => {
    const minRes = solveHeldKarp({
      nodeCount: 3,
      weight: (u, v) => TRIANGLE[u]![v]!,
      goal: 'min',
      closedCycle: false,
    });
    const maxRes = solveHeldKarp({
      nodeCount: 3,
      weight: (u, v) => TRIANGLE[u]![v]!,
      goal: 'max',
      closedCycle: false,
    });
    expect(minRes.totalWeight).toBe(605);
    expect(minRes.order).toHaveLength(3);
    expect(new Set(minRes.order).size).toBe(3);
    expect(maxRes.totalWeight).toBe(982);
    expect(maxRes.statesEvaluated).toBe(12);
  });

  it('solves open paths with fixedStart and closed cycles with signed weights', () => {
    const fixedOpen = solveHeldKarp({
      nodeCount: 4,
      weight: (u, v) => SYMMETRIC_4[u]![v]!,
      goal: 'min',
      closedCycle: false,
      fixedStart: 0,
    });
    expect(fixedOpen.order[0]).toBe(0);
    expect(fixedOpen.totalWeight).toBe(65);

    const closedMin = solveHeldKarp({
      nodeCount: 4,
      weight: (u, v) => SYMMETRIC_4[u]![v]!,
      goal: 'min',
      closedCycle: true,
    });
    expect(closedMin.order[0]).toBe(0);
    expect(closedMin.totalWeight).toBe(80);

    const signed = [
      [0, 137, -141, 44],
      [137, 0, 53, -70],
      [-141, 53, 0, 96],
      [44, -70, 96, 0],
    ];
    const closedMax = solveHeldKarp({
      nodeCount: 4,
      weight: (u, v) => signed[u]![v]!,
      goal: 'max',
      closedCycle: true,
    });
    expect(closedMax.totalWeight).toBe(330);
    expect(closedMax.order).toHaveLength(4);
  });

  it('validates nodeCount and fixedStart bounds', () => {
    expect(() =>
      solveHeldKarp({ nodeCount: 0, weight: () => 0, goal: 'min', closedCycle: false }),
    ).toThrow(/nodeCount/i);
    expect(() =>
      solveHeldKarp({
        nodeCount: MAX_HELD_KARP_NODES + 1,
        weight: () => 0,
        goal: 'min',
        closedCycle: false,
      }),
    ).toThrow(/nodeCount/i);
    expect(() =>
      solveHeldKarp({ nodeCount: 3, weight: () => 0, goal: 'min', closedCycle: false, fixedStart: 3 }),
    ).toThrow(/fixedStart/i);
    expect(() =>
      solveHeldKarp({ nodeCount: 3, weight: () => 0, goal: 'min', closedCycle: false, fixedStart: -1 }),
    ).toThrow(/fixedStart/i);
  });
});
