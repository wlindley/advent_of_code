import {
  sampleTraceIndices,
  solveHeldKarp,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { SeatingGraph } from './seatingGraph';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type SeatingPair,
  type SeatingSolution,
  type SeatingTraceStep,
} from './types';

export interface SeatingPolicy {
  readonly mode: 'part1' | 'part2';
  readonly label: string;
  prepareGraph(base: SeatingGraph): SeatingGraph;
}

export const GUESTS_ONLY_POLICY: SeatingPolicy = Object.freeze({
  mode: 'part1',
  label: 'Invited Guests',
  prepareGraph: (base: SeatingGraph): SeatingGraph => base,
});

export const INCLUDE_HOST_POLICY: SeatingPolicy = Object.freeze({
  mode: 'part2',
  label: 'Include Host (Me)',
  prepareGraph: (base: SeatingGraph): SeatingGraph => base.withNeutralGuest('Me'),
});

function buildSeatingPairs(graph: SeatingGraph, seatIndices: readonly number[]): readonly SeatingPair[] {
  const n = seatIndices.length;
  const pairs: SeatingPair[] = [];
  let cumulativeHappiness = 0;
  for (let i = 0; i < n; i += 1) {
    const leftIndex = seatIndices[i]!;
    const rightIndex = seatIndices[(i + 1) % n]!;
    const leftDelta = graph.directedDelta(leftIndex, rightIndex);
    const rightDelta = graph.directedDelta(rightIndex, leftIndex);
    const mutualDelta = leftDelta + rightDelta;
    cumulativeHappiness += mutualDelta;
    pairs.push(
      Object.freeze({
        leftIndex,
        rightIndex,
        left: graph.guests[leftIndex]!,
        right: graph.guests[rightIndex]!,
        leftDelta,
        rightDelta,
        mutualDelta,
        cumulativeHappiness,
      }),
    );
  }
  return Object.freeze(pairs);
}

/** Solves maximum-happiness circular dinner seating using exact Held-Karp bitmask DP. */
export function solveOptimalSeating(baseGraph: SeatingGraph, policy: SeatingPolicy): SeatingSolution {
  const graph = policy.prepareGraph(baseGraph);
  const result = solveHeldKarp({
    nodeCount: graph.guestCount,
    weight: (u, v) => graph.mutualHappiness(u, v),
    goal: 'max',
    closedCycle: true,
  });
  const seatNames = Object.freeze(result.order.map((idx) => graph.guests[idx]!));
  const pairs = buildSeatingPairs(graph, result.order);
  return Object.freeze({
    mode: policy.mode,
    label: policy.label,
    totalHappiness: result.totalWeight,
    seatIndices: result.order,
    seatNames,
    pairs,
    dpStatesEvaluated: result.statesEvaluated,
  });
}

function createTraceFrame(
  solution: SeatingSolution,
  rawIdx: number,
  stepIndex: number,
): SeatingTraceStep {
  const totalGuests = solution.seatIndices.length;
  const closesTable = rawIdx === totalGuests;
  const placedCount = closesTable ? totalGuests : rawIdx + 1;
  const activePair = rawIdx === 0 ? null : solution.pairs[rawIdx - 1]!;
  return Object.freeze({
    stepIndex,
    placedCount,
    totalGuests,
    seatedIndices: Object.freeze(solution.seatIndices.slice(0, placedCount)),
    activePair,
    closesTable,
    cumulativeHappiness: activePair === null ? 0 : activePair.cumulativeHappiness,
    totalHappiness: solution.totalHappiness,
  });
}

/** Builds bounded step-by-step circular table seating trace frames. */
export function buildSeatingTrace(
  solution: SeatingSolution,
  maxSteps: number,
): readonly SeatingTraceStep[] {
  const limit = validateMaxSteps(maxSteps, maxSteps);
  const sampled = sampleTraceIndices(solution.seatIndices.length + 1, limit);
  return Object.freeze(
    sampled.map((rawIdx, stepIndex) => createTraceFrame(solution, rawIdx, stepIndex)),
  );
}

/** Shared AoC 2015 Day 13 solver parameterized by a seating policy. */
export class DinnerTableSolver implements Required<PuzzleSolver<string, string, SeatingTraceStep>> {
  constructor(readonly policy: SeatingPolicy) {
    Object.freeze(this);
  }

  parse(raw: string): string {
    return raw;
  }

  solve(input: string): string {
    return String(solveOptimalSeating(SeatingGraph.parse(input), this.policy).totalHappiness);
  }

  trace(input: string, options?: TraceOptions): readonly SeatingTraceStep[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const solution = solveOptimalSeating(SeatingGraph.parse(input), this.policy);
    return buildSeatingTrace(solution, limit);
  }
}
