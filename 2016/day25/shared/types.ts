export const DEFAULT_MAX_CANDIDATE_A = 10_000;
export const DEFAULT_MAX_VM_STEPS = 200_000;
export const DEFAULT_MAX_OUTPUTS = 256;
export const DEFAULT_MAX_TRACE_FRAMES = 240;

export type CandidateOutcomeReason =
  | 'cycle-proven'
  | 'mismatch'
  | 'halted'
  | 'step-limit'
  | 'output-limit';

export interface ClockCandidateFrame {
  readonly stepIndex: number;
  readonly initialA: number;
  readonly valid: boolean;
  readonly reason: CandidateOutcomeReason;
  readonly outputs: readonly number[];
  readonly cycleStartIndex: number | null;
  readonly cyclePeriod: number | null;
  readonly mismatchAt: number | null;
  readonly stepsExecuted: number;
}
