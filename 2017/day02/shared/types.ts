export const DEFAULT_MAX_TRACE_STEPS = 48;

export type ChecksumMode = 'min-max-diff' | 'even-divisor';

export interface RowEvaluation {
  readonly rowIndex: number;
  readonly value: number;
  readonly primaryCol: number;
  readonly secondaryCol: number;
  readonly primaryValue: number;
  readonly secondaryValue: number;
  readonly expression: string;
}

export interface ChecksumResult {
  readonly total: number;
  readonly rows: readonly RowEvaluation[];
}

export interface ChecksumTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: ChecksumMode;
  readonly grid: readonly (readonly number[])[];
  readonly completedRows: readonly RowEvaluation[];
  readonly activeRow: RowEvaluation | null;
  readonly runningTotal: number;
  readonly summary: string;
}
