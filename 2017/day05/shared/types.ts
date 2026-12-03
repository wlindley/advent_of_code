export const DEFAULT_MAX_TRACE_STEPS = 48;
export const MAX_LOCAL_WINDOW = 21;

export type TrampolineMode = 'increment-always' | 'stranger-offset';

export interface TrampolineTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: TrampolineMode;
  readonly executedSteps: number;
  readonly pc: number;
  readonly exited: boolean;
  readonly tapeLength: number;
  readonly maxPcReached: number;
  readonly windowStart: number;
  readonly windowOffsets: readonly number[];
  readonly summary: string;
}
