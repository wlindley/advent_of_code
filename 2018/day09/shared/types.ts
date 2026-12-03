export const SCORING_MULTIPLE = 23;
export const COUNTER_CLOCKWISE_REMOVAL = 7;
export const PART1_MULTIPLIER = 1;
export const PART2_MULTIPLIER = 100;
export const DEFAULT_MAX_TRACE_STEPS = 80;
export const LOCAL_WINDOW_RADIUS = 8;

export const EXAMPLE_MARBLE_INPUT = '9 players; last marble is worth 25 points';
export const EXAMPLE_PART1_ANSWER = '32';

export type MarbleMode = 'standard' | 'hundred-x';

export interface PlayerScoreEntry {
  readonly player: number;
  readonly score: number;
}

export interface MarbleTraceFrame {
  readonly stepIndex: number;
  readonly marble: number;
  readonly totalMarbles: number;
  readonly activePlayer: number;
  readonly currentMarble: number;
  readonly circleSize: number;
  readonly scoredThisTurn: number;
  readonly removedMarble: number | null;
  readonly highScore: number;
  readonly leadingPlayer: number | null;
  readonly windowMarbles: readonly number[];
  readonly topScores: readonly PlayerScoreEntry[];
}

function assertPositiveSafeInteger(value: number, label: string): number {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new RangeError(`${label} must be a positive safe integer, got ${value}`);
  }
  return value;
}

/** Immutable validated specification for an AoC 2018 Day 9 Marble Mania game. */
export class MarbleGameSpec {
  readonly players: number;
  readonly lastMarble: number;

  constructor(players: number, lastMarble: number) {
    this.players = assertPositiveSafeInteger(players, 'players');
    this.lastMarble = assertPositiveSafeInteger(lastMarble, 'lastMarble');
    Object.freeze(this);
  }
}
