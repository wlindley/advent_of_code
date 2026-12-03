import { OPCODE_NAMES, type OpcodeName } from '../../shared/wristDevice';

export const REGISTER_COUNT = 4;
export const OPCODE_COUNT = OPCODE_NAMES.length;
export const DEFAULT_MAX_TRACE_STEPS = 400;
export const PART1_MIN_MATCHES = 3;

export type RegisterTuple = readonly [number, number, number, number];
export type ClassificationMode = 'count-ambiguous' | 'run-program';
export type TracePhase = 'sample' | 'deduce' | 'program' | 'complete';

/** Immutable raw numeric instruction (`opcode 0..15`, operands `a`, `b`, `c`). */
export class RawInstruction {
  readonly code: number;
  readonly a: number;
  readonly b: number;
  readonly c: number;

  constructor(code: number, a: number, b: number, c: number) {
    if (!Number.isInteger(code) || code < 0 || code >= OPCODE_COUNT) {
      throw new RangeError(`Opcode number must be in 0..${OPCODE_COUNT - 1}, got ${code}`);
    }
    if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b) || !Number.isSafeInteger(c)) {
      throw new RangeError(`Operands must be safe integers, got (${a}, ${b}, ${c})`);
    }
    this.code = code;
    this.a = a;
    this.b = b;
    this.c = c;
    Object.freeze(this);
  }
}

/** Immutable Before/Instruction/After observation sample. */
export class OpcodeSample {
  readonly before: RegisterTuple;
  readonly instruction: RawInstruction;
  readonly after: RegisterTuple;

  constructor(before: RegisterTuple, instruction: RawInstruction, after: RegisterTuple) {
    this.before = Object.freeze([before[0], before[1], before[2], before[3]] as const);
    this.instruction = instruction;
    this.after = Object.freeze([after[0], after[1], after[2], after[3]] as const);
    Object.freeze(this);
  }
}

/** Immutable parsed Day 16 input containing samples and optional test program. */
export class ClassificationInput {
  readonly samples: readonly OpcodeSample[];
  readonly program: readonly RawInstruction[];

  constructor(samples: readonly OpcodeSample[], program: readonly RawInstruction[]) {
    this.samples = Object.freeze(samples.slice());
    this.program = Object.freeze(program.slice());
    Object.freeze(this);
  }
}

export interface TraceFrameInit {
  readonly phase: TracePhase;
  readonly stepLabel: string;
  readonly sampleIndex: number;
  readonly processedSamples: number;
  readonly ambiguousCount: number;
  readonly candidateMasks: readonly number[];
  readonly resolvedMap: readonly (OpcodeName | null)[];
  readonly registers: RegisterTuple;
  readonly programIndex: number;
  readonly activeCode: number | null;
  readonly activeMatchedMask: number;
  readonly targetAnswer: number | null;
}

/** Immutable playback frame capturing candidate matrix, deduced map, and live registers. */
export class ClassificationTraceFrame {
  readonly phase: TracePhase;
  readonly stepLabel: string;
  readonly sampleIndex: number;
  readonly processedSamples: number;
  readonly ambiguousCount: number;
  readonly candidateMasks: readonly number[];
  readonly resolvedMap: readonly (OpcodeName | null)[];
  readonly registers: RegisterTuple;
  readonly programIndex: number;
  readonly activeCode: number | null;
  readonly activeMatchedMask: number;
  readonly targetAnswer: number | null;

  constructor(init: TraceFrameInit) {
    this.phase = init.phase;
    this.stepLabel = init.stepLabel;
    this.sampleIndex = init.sampleIndex;
    this.processedSamples = init.processedSamples;
    this.ambiguousCount = init.ambiguousCount;
    this.candidateMasks = Object.freeze(init.candidateMasks.slice());
    this.resolvedMap = Object.freeze(init.resolvedMap.slice());
    this.registers = Object.freeze([
      init.registers[0],
      init.registers[1],
      init.registers[2],
      init.registers[3],
    ] as const);
    this.programIndex = init.programIndex;
    this.activeCode = init.activeCode;
    this.activeMatchedMask = init.activeMatchedMask;
    this.targetAnswer = init.targetAnswer;
    Object.freeze(this);
  }

  get resolvedCount(): number {
    let count = 0;
    for (const op of this.resolvedMap) {
      if (op !== null) count += 1;
    }
    return count;
  }
}
