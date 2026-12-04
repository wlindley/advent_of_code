export const DEFAULT_MAX_TRACE_STEPS = 240;

export type ElevatorMode = 'final-floor' | 'first-basement';

export type ElevatorInstruction = '(' | ')';

export interface ElevatorInput {
  readonly instructions: string;
}

export interface ElevatorFrame {
  readonly stepIndex: number;
  readonly position: number;
  readonly totalSteps: number;
  readonly instruction: ElevatorInstruction | null;
  readonly floor: number;
  readonly minFloor: number;
  readonly maxFloor: number;
  readonly firstBasementPosition: number | null;
  readonly recentFloors: readonly number[];
}

export interface ElevatorPolicy {
  readonly mode: ElevatorMode;
  readonly label: string;
  evaluate(instructions: string): number;
}
