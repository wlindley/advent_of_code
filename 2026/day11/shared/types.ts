export type OperationKind = 'add' | 'reflect';
export type ConditionOp = '<' | '>';

/** Optional accumulator comparison predicate guarding a warehouse instruction. */
export interface GuardCondition {
  readonly op: ConditionOp;
  readonly threshold: bigint;
}

/** Immutable parsed warehouse assembly instruction. */
export interface WarehouseInstruction {
  readonly index: number;
  readonly kind: OperationKind;
  readonly operand: bigint;
  readonly guard: GuardCondition | null;
  readonly raw: string;
}

/** Parsed immutable warehouse logistics program. */
export interface WarehouseProgram {
  readonly instructions: readonly WarehouseInstruction[];
}

/** Single step record produced during forward accumulator execution. */
export interface ExecutionStep {
  readonly instructionIndex: number;
  readonly instructionText: string;
  readonly before: bigint;
  readonly after: bigint;
  readonly applied: boolean;
}

/** Complete immutable execution summary for a given starting accumulator. */
export interface ExecutionResult {
  readonly initialValue: bigint;
  readonly finalValue: bigint;
  readonly appliedCount: number;
  readonly steps: readonly ExecutionStep[];
}

/** Sampled visualization frame across warehouse program execution. */
export interface WarehouseTraceStep {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly instructionIndex: number;
  readonly instructionText: string;
  readonly before: bigint;
  readonly after: bigint;
  readonly applied: boolean;
  readonly detailLabel: string;
  readonly metricValue: bigint;
}
