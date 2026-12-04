export type RegisterName = 'a' | 'b';

export type Opcode = 'hlf' | 'tpl' | 'inc' | 'jmp' | 'jie' | 'jio';

export type Instruction =
  | { readonly op: 'hlf'; readonly reg: RegisterName; readonly raw: string }
  | { readonly op: 'tpl'; readonly reg: RegisterName; readonly raw: string }
  | { readonly op: 'inc'; readonly reg: RegisterName; readonly raw: string }
  | { readonly op: 'jmp'; readonly offset: number; readonly raw: string }
  | { readonly op: 'jie'; readonly reg: RegisterName; readonly offset: number; readonly raw: string }
  | { readonly op: 'jio'; readonly reg: RegisterName; readonly offset: number; readonly raw: string };

export interface RegisterFile {
  readonly a: bigint;
  readonly b: bigint;
}

export interface RegisterInitPolicy {
  readonly mode: 'zero' | 'one';
  readonly label: string;
  readonly initialRegisters: RegisterFile;
}

export interface ExecutionTraceFrame {
  readonly step: number;
  readonly pc: number;
  readonly nextPc: number;
  readonly instruction: Instruction | null;
  readonly jumped: boolean;
  readonly registers: RegisterFile;
  readonly halted: boolean;
}

export interface ExecutionResult {
  readonly registers: RegisterFile;
  readonly stepsExecuted: number;
  readonly peakA: bigint;
  readonly finalPc: number;
}
