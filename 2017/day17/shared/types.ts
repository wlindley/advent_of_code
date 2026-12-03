export const PART1_INSERTIONS = 2017;
export const PART2_INSERTIONS = 50_000_000;
export const DEFAULT_MAX_TRACE_STEPS = 32;

export type SpinlockMode = 'after-last' | 'after-zero';

export interface SpinlockInput {
  readonly stepSize: number;
}

export interface SpinlockTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: SpinlockMode;
  readonly insertedValue: number;
  readonly bufferLength: number;
  readonly currentPos: number;
  readonly focusValue: number;
  readonly windowValues: readonly number[];
  readonly windowFocusOffset: number;
  readonly summary: string;
}
