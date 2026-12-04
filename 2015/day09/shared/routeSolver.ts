import {
  sampleTraceIndices,
  solveHeldKarp,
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
  const result = solveHeldKarp({
    nodeCount: graph.cityCount,
    weight: (from, to) => graph.distance(from, to),
    goal: objective.mode === 'part1' ? 'min' : 'max',
    closedCycle: false,
  });
  const cities = Object.freeze(result.order.map((idx) => graph.cities[idx]!));
  const legs = buildRouteLegs(graph, result.order);
  return Object.freeze({
    objective,
    totalDistance: result.totalWeight,
    cityIndices: result.order,
    cities,
    legs,
    dpStatesEvaluated: result.statesEvaluated,
  });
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
