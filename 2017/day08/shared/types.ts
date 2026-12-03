export const DEFAULT_MAX_TRACE_STEPS = 48;

export type RegisterMode = 'final-max' | 'all-time-max';

export type RegisterOp = 'inc' | 'dec';

export type ComparisonOp = '>' | '<' | '>=' | '<=' | '==' | '!=';

export interface RegisterInstruction {
  readonly index: number;
  readonly target: string;
  readonly op: RegisterOp;
  readonly amount: number;
  readonly condReg: string;
  readonly condOp: ComparisonOp;
  readonly condValue: number;
}

export interface RegisterEntry {
  readonly name: string;
  readonly value: number;
}

export interface ExecutionSummary {
  readonly finalMax: number;
  readonly allTimeMax: number;
  readonly appliedCount: number;
  readonly registers: readonly RegisterEntry[];
}

export interface RegisterTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: RegisterMode;
  readonly executedCount: number;
  readonly appliedCount: number;
  readonly lastInstruction: RegisterInstruction | null;
  readonly lastApplied: boolean;
  readonly registers: readonly RegisterEntry[];
  readonly currentMax: number;
  readonly allTimeMax: number;
  readonly summary: string;
}
