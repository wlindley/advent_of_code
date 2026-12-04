export type RegisterName = 'a' | 'b' | 'c' | 'd';

export const REGISTER_NAMES = Object.freeze(['a', 'b', 'c', 'd'] as const);

export const REGISTER_INDEX: Readonly<Record<RegisterName, number>> = Object.freeze({
  a: 0,
  b: 1,
  c: 2,
  d: 3,
});

export type Operand =
  | { readonly kind: 'reg'; readonly reg: RegisterName }
  | { readonly kind: 'lit'; readonly value: number };

export type Opcode = 'cpy' | 'inc' | 'dec' | 'jnz' | 'tgl' | 'out';

export interface AssembunnyInstruction {
  readonly op: Opcode;
  readonly arg1: Operand;
  readonly arg2: Operand | null;
}

export interface RegisterState {
  readonly a: number;
  readonly b: number;
  readonly c: number;
  readonly d: number;
}

export type AssembunnyOutputCallback = (
  value: number,
  registers: RegisterState,
  ip: number,
) => boolean;

export interface AssembunnyRunOptions {
  readonly initialRegisters: RegisterState;
  readonly maxSteps: number;
  readonly enablePeephole: boolean;
  readonly onOutput: AssembunnyOutputCallback | null;
}

export interface AssembunnyTraceFrame {
  readonly step: number;
  readonly executedCycles: number;
  readonly ip: number;
  readonly instructionText: string;
  readonly accelerated: string | null;
  readonly registers: RegisterState;
  readonly halted: boolean;
}

export interface AssembunnyRunResult {
  readonly registers: RegisterState;
  readonly steps: number;
  readonly halted: boolean;
  readonly outputs: readonly number[];
}
