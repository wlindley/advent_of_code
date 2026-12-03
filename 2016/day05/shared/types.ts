export const DEFAULT_MAX_TRACE_STEPS = 500;
export const MAX_DOOR_ID_LENGTH = 40;

export type PasswordPolicyMode = 'sequential' | 'positional';

export type HitStatus = 'init' | 'accepted' | 'ignored-range' | 'ignored-filled';

export interface PolicyDecision {
  readonly accepted: boolean;
  readonly status: Exclude<HitStatus, 'init'>;
  readonly position: number;
  readonly char: string;
}

export interface PasswordPolicy {
  readonly mode: PasswordPolicyMode;
  evaluateHit(
    sixthNibble: number,
    seventhNibble: number,
    slots: readonly (string | null)[],
    filledCount: number,
  ): PolicyDecision;
}

export interface DoorTraceFrame {
  readonly step: number;
  readonly totalHits: number;
  readonly index: number | null;
  readonly candidateInput: string | null;
  readonly hashHex: string | null;
  readonly position: number | null;
  readonly char: string | null;
  readonly status: HitStatus;
  readonly slots: readonly (string | null)[];
  readonly filledCount: number;
}
