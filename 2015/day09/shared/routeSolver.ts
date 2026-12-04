import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { DistanceGraph } from './graph';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type RouteLeg,
  type RouteObjective,
  type RouteSolution,
  type RouteTraceStep,
} from './types';

export const SHORTEST_ROUTE_OBJECTIVE: RouteObjective = Object.freeze({
  mode: 'part1',
  label: 'Shortest Route',
  identity: Number.POSITIVE_INFINITY,
  isBetter: (candidate: number, current: number) => candidate < current,
});

export const LONGEST_ROUTE_OBJECTIVE: RouteObjective = Object.freeze({
  mode: 'part2',
  label: 'Longest Route',
  identity: Number.NEGATIVE_INFINITY,
  isBetter: (candidate: number, current: number) => candidate > current,
});

function relaxFromCity(
  mask: number,
  last: number,
  graph: DistanceGraph,
  objective: RouteObjective,
  dp: Float64Array,
  parent: Int8Array,
): void {
  const n = graph.cityCount;
  const curDist = dp[mask * n + last]!;
  for (let next = 0; next < n; next += 1) {
    if ((mask & (1 << next)) !== 0) continue;
    const nextIdx = (mask | (1 << next)) * n + next;
    const candidate = curDist + graph.distance(last, next);
    if (objective.isBetter(candidate, dp[nextIdx]!)) {
      dp[nextIdx] = candidate;
      parent[nextIdx] = last;
    }
  }
}

function relaxMask(
  mask: number,
  graph: DistanceGraph,
  objective: RouteObjective,
  dp: Float64Array,
  parent: Int8Array,
): number {
  let evaluated = 0;
  for (let last = 0; last < graph.cityCount; last += 1) {
    if ((mask & (1 << last)) === 0) continue;
    evaluated += 1;
    relaxFromCity(mask, last, graph, objective, dp, parent);
  }
  return evaluated;
}

function findBestEndingCity(
  dp: Float64Array,
  n: number,
  fullMask: number,
  objective: RouteObjective,
): { readonly bestLast: number; readonly totalDistance: number } {
  let bestLast = 0;
  let totalDistance = dp[fullMask * n]!;
  for (let last = 1; last < n; last += 1) {
    const candidate = dp[fullMask * n + last]!;
    if (objective.isBetter(candidate, totalDistance)) {
      totalDistance = candidate;
      bestLast = last;
    }
  }
  return { bestLast, totalDistance };
}

function reconstructCityIndices(parent: Int8Array, n: number, fullMask: number, bestLast: number): readonly number[] {
  const indices = new Array<number>(n);
  let mask = fullMask;
  let curr = bestLast;
  for (let pos = n - 1; pos >= 0; pos -= 1) {
    indices[pos] = curr;
    const prev = parent[mask * n + curr]!;
    mask ^= 1 << curr;
    curr = prev;
  }
  return Object.freeze(indices);
}

function buildRouteLegs(graph: DistanceGraph, cityIndices: readonly number[]): readonly RouteLeg[] {
  const legs: RouteLeg[] = [];
  let cumulativeDistance = 0;
  for (let i = 0; i < cityIndices.length - 1; i += 1) {
    const fromIndex = cityIndices[i]!;
    const toIndex = cityIndices[i + 1]!;
    const distance = graph.distance(fromIndex, toIndex);
    cumulativeDistance += distance;
    legs.push(
      Object.freeze({
        fromIndex,
        toIndex,
        from: graph.cities[fromIndex]!,
        to: graph.cities[toIndex]!,
        distance,
        cumulativeDistance,
      }),
    );
  }
  return Object.freeze(legs);
}

/** Exact Held-Karp bitmask DP solver for open Hamiltonian paths on complete graphs. */
export function solveHamiltonianPath(graph: DistanceGraph, objective: RouteObjective): RouteSolution {
  const n = graph.cityCount;
  const totalMasks = 1 << n;
  const dp = new Float64Array(totalMasks * n).fill(objective.identity);
  const parent = new Int8Array(totalMasks * n).fill(-1);
  for (let i = 0; i < n; i += 1) dp[(1 << i) * n + i] = 0;

  let dpStatesEvaluated = 0;
  for (let mask = 1; mask < totalMasks; mask += 1) {
    dpStatesEvaluated += relaxMask(mask, graph, objective, dp, parent);
  }

  const fullMask = totalMasks - 1;
  const { bestLast, totalDistance } = findBestEndingCity(dp, n, fullMask, objective);
  const cityIndices = reconstructCityIndices(parent, n, fullMask, bestLast);
  const cities = Object.freeze(cityIndices.map((idx) => graph.cities[idx]!));
  const legs = buildRouteLegs(graph, cityIndices);
  return Object.freeze({ objective, totalDistance, cityIndices, cities, legs, dpStatesEvaluated });
}

/** Builds bounded step-by-step playback frames along the optimal route. */
export function buildRouteTrace(solution: RouteSolution, maxSteps: number): readonly RouteTraceStep[] {
  const limit = validateMaxSteps(maxSteps, maxSteps);
  const totalCities = solution.cityIndices.length;
  const sampled = sampleTraceIndices(totalCities, limit);
  const steps = sampled.map((rawIdx, stepIndex) => {
    const visitedCount = rawIdx + 1;
    const activeLeg = rawIdx === 0 ? null : solution.legs[rawIdx - 1]!;
    return Object.freeze({
      stepIndex,
      visitedCount,
      totalCities,
      visitedIndices: Object.freeze(solution.cityIndices.slice(0, visitedCount)),
      activeLeg,
      cumulativeDistance: activeLeg === null ? 0 : activeLeg.cumulativeDistance,
      totalDistance: solution.totalDistance,
    });
  });
  return Object.freeze(steps);
}

/** Shared AoC 2015 Day 9 solver parameterized by a `RouteObjective`. */
export class RouteSolver implements PuzzleSolver<string, string, RouteTraceStep> {
  constructor(readonly objective: RouteObjective) {
    Object.freeze(this);
  }

  parse(raw: string): string {
    return raw;
  }

  solve(input: string): string {
    return String(solveHamiltonianPath(DistanceGraph.parse(input), this.objective).totalDistance);
  }

  trace(input: string, options?: TraceOptions): readonly RouteTraceStep[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const solution = solveHamiltonianPath(DistanceGraph.parse(input), this.objective);
    return buildRouteTrace(solution, limit);
  }
}
