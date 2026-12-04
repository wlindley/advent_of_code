export interface SeatingPair {
  readonly leftIndex: number;
  readonly rightIndex: number;
  readonly left: string;
  readonly right: string;
  readonly leftDelta: number;
  readonly rightDelta: number;
  readonly mutualDelta: number;
  readonly cumulativeHappiness: number;
}

export interface SeatingSolution {
  readonly mode: 'part1' | 'part2';
  readonly label: string;
  readonly totalHappiness: number;
  readonly seatIndices: readonly number[];
  readonly seatNames: readonly string[];
  readonly pairs: readonly SeatingPair[];
  readonly dpStatesEvaluated: number;
}

export interface SeatingTraceStep {
  readonly stepIndex: number;
  readonly placedCount: number;
  readonly totalGuests: number;
  readonly seatedIndices: readonly number[];
  readonly activePair: SeatingPair | null;
  readonly closesTable: boolean;
  readonly cumulativeHappiness: number;
  readonly totalHappiness: number;
}

export const DEFAULT_MAX_TRACE_STEPS = 100;
