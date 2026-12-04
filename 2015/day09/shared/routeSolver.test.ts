import { describe, expect, it } from 'vitest';
import { DistanceGraph } from './graph';
import {
  buildRouteTrace,
  LONGEST_ROUTE_OBJECTIVE,
  RouteSolver,
  SHORTEST_ROUTE_OBJECTIVE,
  solveHamiltonianPath,
} from './routeSolver';
import type { RouteObjective } from './types';

const EXAMPLE_3 = [
  'London to Dublin = 464',
  'London to Belfast = 518',
  'Dublin to Belfast = 141',
].join('\n');

const ASYMMETRIC_4 = [
  'A to B = 7',
  'A to C = 31',
  'A to D = 13',
  'B to C = 19',
  'B to D = 43',
  'C to D = 5',
].join('\n');

function bruteForceOptimalDistance(graph: DistanceGraph, objective: RouteObjective): number {
  const n = graph.cityCount;
  const used = new Array<boolean>(n).fill(false);
  let best = objective.identity;

  function dfs(depth: number, last: number, total: number): void {
    if (depth === n) {
      if (objective.isBetter(total, best)) best = total;
      return;
    }
    for (let next = 0; next < n; next += 1) {
      if (used[next]) continue;
      used[next] = true;
      dfs(depth + 1, next, total + graph.distance(last, next));
      used[next] = false;
    }
  }

  for (let start = 0; start < n; start += 1) {
    used[start] = true;
    dfs(1, start, 0);
    used[start] = false;
  }
  return best;
}

describe('solveHamiltonianPath', () => {
  it('solves the 3-city example for shortest (605) and longest (982) routes', () => {
    const graph = DistanceGraph.parse(EXAMPLE_3);
    const shortest = solveHamiltonianPath(graph, SHORTEST_ROUTE_OBJECTIVE);
    expect(shortest.totalDistance).toBe(605);
    expect(shortest.cities).toHaveLength(3);
    expect(shortest.legs).toHaveLength(2);
    expect(shortest.legs[1]!.cumulativeDistance).toBe(605);
    expect(shortest.dpStatesEvaluated).toBeGreaterThan(0);
    expect(Object.isFrozen(shortest)).toBe(true);

    const longest = solveHamiltonianPath(graph, LONGEST_ROUTE_OBJECTIVE);
    expect(longest.totalDistance).toBe(982);
    expect(longest.legs[1]!.cumulativeDistance).toBe(982);
  });

  it('matches brute-force permutation oracle on a 4-city graph for both min and max', () => {
    const graph = DistanceGraph.parse(ASYMMETRIC_4);
    for (const objective of [SHORTEST_ROUTE_OBJECTIVE, LONGEST_ROUTE_OBJECTIVE]) {
      const solution = solveHamiltonianPath(graph, objective);
      expect(solution.totalDistance).toBe(bruteForceOptimalDistance(graph, objective));
      expect(new Set(solution.cityIndices).size).toBe(4);
      const legSum = solution.legs.reduce((acc, leg) => acc + leg.distance, 0);
      expect(legSum).toBe(solution.totalDistance);
    }
  });
});

describe('buildRouteTrace', () => {
  it('builds full per-city trace steps starting with null activeLeg', () => {
    const solution = solveHamiltonianPath(DistanceGraph.parse(EXAMPLE_3), SHORTEST_ROUTE_OBJECTIVE);
    const steps = buildRouteTrace(solution, 100);

    expect(steps).toHaveLength(3);
    expect(steps[0]!.activeLeg).toBeNull();
    expect(steps[0]!.visitedCount).toBe(1);
    expect(steps[0]!.cumulativeDistance).toBe(0);
    expect(steps[2]!.visitedCount).toBe(3);
    expect(steps[2]!.cumulativeDistance).toBe(605);
    expect(steps[2]!.totalDistance).toBe(605);
    expect(steps[2]!.activeLeg).toEqual(solution.legs[1]);
  });

  it('samples trace steps when maxSteps < cityCount and rejects invalid maxSteps', () => {
    const solution = solveHamiltonianPath(DistanceGraph.parse(ASYMMETRIC_4), SHORTEST_ROUTE_OBJECTIVE);
    const sampled = buildRouteTrace(solution, 2);
    expect(sampled).toHaveLength(2);
    expect(sampled[0]!.stepIndex).toBe(0);
    expect(sampled[0]!.visitedCount).toBe(1);
    expect(sampled[1]!.stepIndex).toBe(1);
    expect(sampled[1]!.visitedCount).toBe(4);
    expect(() => buildRouteTrace(solution, 0)).toThrow(RangeError);
  });
});

describe('RouteSolver', () => {
  it('implements parse, solve, and trace for shortest and longest objectives', () => {
    const part1 = new RouteSolver(SHORTEST_ROUTE_OBJECTIVE);
    const part2 = new RouteSolver(LONGEST_ROUTE_OBJECTIVE);
    expect(part1.parse(EXAMPLE_3)).toBe(EXAMPLE_3);
    expect(part1.solve(EXAMPLE_3)).toBe('605');
    expect(part2.solve(EXAMPLE_3)).toBe('982');
    expect(part1.trace(ASYMMETRIC_4)).toHaveLength(4);
    expect(part1.trace(ASYMMETRIC_4, { maxSteps: 2 })).toHaveLength(2);
  });
});
