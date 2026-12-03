export const REGISTER_NAMES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;

export type RegisterName = (typeof REGISTER_NAMES)[number];

export const DEFAULT_MAX_VM_STEPS = 5_000_000;
export const DEFAULT_MAX_TRACE_STEPS = 120;
export const RECENT_CHECKS_LIMIT = 14;

export type Operand =
  | { readonly kind: 'reg'; readonly name: RegisterName }
  | { readonly kind: 'imm'; readonly value: bigint };

export type ArithOp = 'set' | 'sub' | 'mul';

export type CoprocessorInstruction =
  | { readonly op: ArithOp; readonly reg: RegisterName; readonly rhs: Operand }
  | { readonly op: 'jnz'; readonly cond: Operand; readonly offset: Operand };

export interface CompositeLoopPattern {
  readonly startIp: number;
  readonly exitIp: number;
  readonly flagReg: RegisterName;
  readonly outerReg: RegisterName;
  readonly innerReg: RegisterName;
  readonly scratchReg: RegisterName;
  readonly targetReg: RegisterName;
}

export interface CoprocessorProgram {
  readonly instructions: readonly CoprocessorInstruction[];
  readonly formattedLines: readonly string[];
  readonly compositeLoop: CompositeLoopPattern | null;
}

export interface FactorCheckRecord {
  readonly candidate: bigint;
  readonly smallestFactor: bigint | null;
}

export type CoprocessorMode = 'debug' | 'release';

export interface CoprocessorTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: CoprocessorMode;
  readonly ip: number;
  readonly executedIp: number | null;
  readonly halted: boolean;
  readonly registers: Readonly<Record<RegisterName, bigint>>;
  readonly mulCount: bigint;
  readonly recentChecks: readonly FactorCheckRecord[];
  readonly eventLabel: string;
  readonly summary: string;
}
