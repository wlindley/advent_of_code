/** Default upper bound for playback frames returned by `RouteSolver.trace`. */
export const DEFAULT_MAX_TRACE_STEPS = 100;

/** Undirected weighted distance edge between two named cities. */
export interface DistanceEdge {
  readonly from: string;
  readonly to: string;
  readonly distance: number;
}

/** Single directed leg along a chosen Hamiltonian route. */
export interface RouteLeg {
  readonly fromIndex: number;
  readonly toIndex: number;
  readonly from: string;
  readonly to: string;
  readonly distance: number;
  readonly cumulativeDistance: number;
}

/** Optimization policy selecting shortest (Part 1) or longest (Part 2) route. */
export interface RouteObjective {
  readonly mode: 'part1' | 'part2';
  readonly label: string;
  readonly identity: number;
  isBetter(candidate: number, current: number): boolean;
}

/** Exact Held-Karp solution containing city order, legs, and DP state count. */
export interface RouteSolution {
  readonly objective: RouteObjective;
  readonly totalDistance: number;
  readonly cityIndices: readonly number[];
  readonly cities: readonly string[];
  readonly legs: readonly RouteLeg[];
  readonly dpStatesEvaluated: number;
}

/** Single playback frame stepping through the optimal Hamiltonian route. */
export interface RouteTraceStep {
  readonly stepIndex: number;
  readonly visitedCount: number;
  readonly totalCities: number;
  readonly visitedIndices: readonly number[];
  readonly activeLeg: RouteLeg | null;
  readonly cumulativeDistance: number;
  readonly totalDistance: number;
}
