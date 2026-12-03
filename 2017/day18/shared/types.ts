export const DEFAULT_MAX_TRACE_STEPS = 200;
export const DEFAULT_MAX_INSTRUCTIONS = 5_000_000;
export const QUEUE_PREVIEW_LIMIT = 8;

export type RegisterName = string;

export type Operand =
  | { readonly kind: 'reg'; readonly name: RegisterName }
  | { readonly kind: 'imm'; readonly value: bigint };

export type BinaryArithOp = 'set' | 'add' | 'mul' | 'mod';

export type DuetInstruction =
  | { readonly op: 'snd'; readonly value: Operand }
  | { readonly op: 'rcv'; readonly target: Operand }
  | { readonly op: 'jgz'; readonly cond: Operand; readonly offset: Operand }
  | { readonly op: BinaryArithOp; readonly reg: RegisterName; readonly rhs: Operand };

export interface DuetProgram {
  readonly instructions: readonly DuetInstruction[];
  readonly registers: readonly RegisterName[];
}

export type VmStatus = 'running' | 'waiting' | 'halted' | 'recovered';

export interface VmSnapshot {
  readonly id: number;
  readonly ip: number;
  readonly status: VmStatus;
  readonly registers: Readonly<Record<string, bigint>>;
  readonly sendCount: number;
  readonly lastSound: bigint | null;
  readonly inboxLength: number;
  readonly inboxPreview: readonly bigint[];
}

export type DuetMode = 'sound' | 'dual';

export type DualScheduleMode = 'lockstep' | 'greedy-p0' | 'greedy-p1';

export interface DuetTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: DuetMode;
  readonly vms: readonly VmSnapshot[];
  readonly recoveredFrequency: bigint | null;
  readonly eventLabel: string;
  readonly summary: string;
}
