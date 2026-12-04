export const RACE_DURATION_SECONDS = 2503;
export const DEFAULT_MAX_TRACE_STEPS = 250;

export interface ReindeerStanding {
  readonly name: string;
  readonly distanceKm: number;
  readonly leadPoints: number;
  readonly isFlying: boolean;
  readonly isDistanceLeader: boolean;
}

export interface RaceTraceStep {
  readonly stepIndex: number;
  readonly second: number;
  readonly totalSeconds: number;
  readonly leaderDistanceKm: number;
  readonly leaderPoints: number;
  readonly standings: readonly ReindeerStanding[];
}

export interface RaceScoringPolicy {
  readonly mode: 'part1' | 'part2';
  readonly label: string;
  readonly unit: string;
  scoreOf(standing: ReindeerStanding): number;
  winningMetric(step: RaceTraceStep): number;
}
