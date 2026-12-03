export const DEFAULT_INITIAL_TAPE_SIZE = 16384;
export const DEFAULT_MAX_TRACE_STEPS = 48;
export const TAPE_WINDOW_RADIUS = 12;

export type TapeDirection = -1 | 1;

export interface StateBranch {
  readonly writeValue: 0 | 1;
  readonly move: TapeDirection;
  readonly nextState: string;
}

export interface StateRule {
  readonly name: string;
  readonly onZero: StateBranch;
  readonly onOne: StateBranch;
}

export interface TuringBlueprint {
  readonly startState: string;
  readonly checksumSteps: number;
  readonly states: readonly StateRule[];
}

export interface TuringTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly executedSteps: number;
  readonly checksumSteps: number;
  readonly currentState: string;
  readonly cursorPos: number;
  readonly onesCount: number;
  readonly windowStartPos: number;
  readonly windowBits: readonly (0 | 1)[];
  readonly summary: string;
}
