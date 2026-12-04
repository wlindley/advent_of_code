export const PASSWORD_LENGTH = 8;

export interface PasswordAudit {
  readonly password: string;
  readonly straightStart: number | null;
  readonly forbiddenIndices: readonly number[];
  readonly pairStarts: readonly number[];
  readonly hasStraight: boolean;
  readonly hasNoForbidden: boolean;
  readonly hasTwoDistinctPairs: boolean;
  readonly isValid: boolean;
}

export type TraceEventKind = 'start' | 'forbidden-skip' | 'candidate' | 'accepted';

export interface PasswordTraceStep {
  readonly stepIndex: number;
  readonly event: TraceEventKind;
  readonly rotation: number;
  readonly targetRotations: number;
  readonly candidatesChecked: number;
  readonly skippedByJump: number;
  readonly audit: PasswordAudit;
}

export interface PasswordRotationResult {
  readonly finalPassword: string;
  readonly acceptedPasswords: readonly string[];
  readonly totalCandidatesChecked: number;
  readonly totalSkippedByJump: number;
  readonly steps: readonly PasswordTraceStep[];
}
