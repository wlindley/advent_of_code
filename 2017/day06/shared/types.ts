export const DEFAULT_MAX_TRACE_STEPS = 48;

export type ReallocationMode = 'cycles-to-repeat' | 'loop-length';

export interface CycleDetectionResult {
  readonly cyclesToRepeat: number;
  readonly firstSeenCycle: number;
  readonly loopLength: number;
  readonly repeatedState: readonly number[];
}

export interface ReallocationTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: ReallocationMode;
  readonly cycle: number;
  readonly banks: readonly number[];
  readonly sourceBank: number | null;
  readonly redistributedBlocks: number;
  readonly firstSeenCycle: number | null;
  readonly loopLength: number | null;
  readonly isRepeat: boolean;
  readonly summary: string;
}
