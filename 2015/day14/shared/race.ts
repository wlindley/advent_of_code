import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseReindeerRoster, type Reindeer } from './reindeer';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type RaceScoringPolicy,
  type RaceTraceStep,
  type ReindeerStanding,
} from './types';

export const DISTANCE_SCORING_POLICY: RaceScoringPolicy = Object.freeze({
  mode: 'part1',
  label: 'Winning Distance',
  unit: 'km',
  scoreOf: (standing: ReindeerStanding): number => standing.distanceKm,
  winningMetric: (step: RaceTraceStep): number => step.leaderDistanceKm,
});

export const LEAD_POINTS_SCORING_POLICY: RaceScoringPolicy = Object.freeze({
  mode: 'part2',
  label: 'Winning Points',
  unit: 'pts',
  scoreOf: (standing: ReindeerStanding): number => standing.leadPoints,
  winningMetric: (step: RaceTraceStep): number => step.leaderPoints,
});

function assertNonEmptyRoster(reindeer: readonly Reindeer[]): void {
  if (reindeer.length === 0) {
    throw new Error('Roster must contain at least one reindeer');
  }
}

function assertPositiveDuration(durationSeconds: number): void {
  if (!Number.isInteger(durationSeconds) || durationSeconds < 1) {
    throw new RangeError(`durationSeconds must be a positive integer, got ${durationSeconds}`);
  }
}

/** Computes maximum distance reached by any reindeer in O(N) using closed-form cycle math. */
export function maxRaceDistance(reindeer: readonly Reindeer[], durationSeconds: number): number {
  assertNonEmptyRoster(reindeer);
  if (!Number.isInteger(durationSeconds) || durationSeconds < 0) {
    throw new RangeError(`durationSeconds must be a non-negative integer, got ${durationSeconds}`);
  }
  let best = 0;
  for (const deer of reindeer) {
    best = Math.max(best, deer.distanceAt(durationSeconds));
  }
  return best;
}

function advanceRaceSecond(
  reindeer: readonly Reindeer[],
  distances: Int32Array,
  points: Int32Array,
  second: number,
): number {
  let maxDist = 0;
  for (let i = 0; i < reindeer.length; i += 1) {
    const deer = reindeer[i]!;
    if (deer.isFlyingDuring(second)) {
      distances[i] = distances[i]! + deer.speedKmPerSec;
    }
    if (distances[i]! > maxDist) {
      maxDist = distances[i]!;
    }
  }
  for (let i = 0; i < reindeer.length; i += 1) {
    if (distances[i]! === maxDist) {
      points[i] = points[i]! + 1;
    }
  }
  return maxDist;
}

function buildTraceStep(
  reindeer: readonly Reindeer[],
  distances: Int32Array,
  points: Int32Array,
  second: number,
  totalSeconds: number,
  leaderDistanceKm: number,
  stepIndex: number,
): RaceTraceStep {
  let leaderPoints = 0;
  const standings: ReindeerStanding[] = [];
  for (let i = 0; i < reindeer.length; i += 1) {
    const deer = reindeer[i]!;
    const distanceKm = distances[i]!;
    const leadPoints = points[i]!;
    if (leadPoints > leaderPoints) {
      leaderPoints = leadPoints;
    }
    standings.push(
      Object.freeze({
        name: deer.name,
        distanceKm,
        leadPoints,
        isFlying: deer.isFlyingDuring(second),
        isDistanceLeader: distanceKm === leaderDistanceKm,
      }),
    );
  }
  return Object.freeze({
    stepIndex,
    second,
    totalSeconds,
    leaderDistanceKm,
    leaderPoints,
    standings: Object.freeze(standings),
  });
}

/** Simulates second-by-second reindeer racing and returns bounded trace snapshots. */
export function simulateRace(
  reindeer: readonly Reindeer[],
  durationSeconds: number,
  maxSteps: number,
): readonly RaceTraceStep[] {
  assertNonEmptyRoster(reindeer);
  assertPositiveDuration(durationSeconds);
  const limit = validateMaxSteps(maxSteps, maxSteps);
  const sampled = sampleTraceIndices(durationSeconds, limit);
  const distances = new Int32Array(reindeer.length);
  const points = new Int32Array(reindeer.length);
  const steps: RaceTraceStep[] = [];
  let sampleCursor = 0;
  for (let second = 1; second <= durationSeconds; second += 1) {
    const leaderDistanceKm = advanceRaceSecond(reindeer, distances, points, second);
    if (sampleCursor < sampled.length && sampled[sampleCursor] === second - 1) {
      steps.push(
        buildTraceStep(reindeer, distances, points, second, durationSeconds, leaderDistanceKm, sampleCursor),
      );
      sampleCursor += 1;
    }
  }
  return Object.freeze(steps);
}

/** Shared AoC 2015 Day 14 solver parameterized by a distance or lead-points scoring policy. */
export class ReindeerRaceSolver implements Required<PuzzleSolver<string, string, RaceTraceStep>> {
  constructor(
    readonly policy: RaceScoringPolicy,
    readonly durationSeconds: number,
  ) {
    assertPositiveDuration(durationSeconds);
    Object.freeze(this);
  }

  parse(raw: string): string {
    return raw;
  }

  solve(input: string): string {
    const roster = parseReindeerRoster(input);
    if (this.policy.mode === 'part1') {
      return String(maxRaceDistance(roster, this.durationSeconds));
    }
    const steps = simulateRace(roster, this.durationSeconds, 1);
    return String(steps[steps.length - 1]!.leaderPoints);
  }

  trace(input: string, options?: TraceOptions): readonly RaceTraceStep[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return simulateRace(parseReindeerRoster(input), this.durationSeconds, limit);
  }
}
