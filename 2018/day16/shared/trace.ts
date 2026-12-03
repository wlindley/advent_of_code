import { popcount32, sampleTraceIndices } from '../../../shared/core';
import { applyInstructionInPlace, type OpcodeName } from '../../shared/wristDevice';
import { ALL_OPCODES_MASK, matchingMaskForSample, peelNextOpcode } from './classifier';
import {
  ClassificationInput,
  ClassificationTraceFrame,
  OPCODE_COUNT,
  PART1_MIN_MATCHES,
  type RegisterTuple,
  type TracePhase,
} from './types';

const ZERO_REGS: RegisterTuple = Object.freeze([0, 0, 0, 0] as const);

interface TraceCursor {
  readonly candidates: number[];
  readonly resolved: Array<OpcodeName | null>;
  readonly frames: ClassificationTraceFrame[];
  readonly picked: readonly number[];
  readonly totalEvents: number;
  ambiguousCount: number;
  pickCursor: number;
  eventIdx: number;
}

function createTraceCursor(totalEvents: number, maxSteps: number): TraceCursor {
  return {
    candidates: new Array<number>(OPCODE_COUNT).fill(ALL_OPCODES_MASK),
    resolved: new Array<OpcodeName | null>(OPCODE_COUNT).fill(null),
    frames: [],
    picked: sampleTraceIndices(totalEvents, maxSteps),
    totalEvents,
    ambiguousCount: 0,
    pickCursor: 0,
    eventIdx: 0,
  };
}

function maybeCapture(cursor: TraceCursor, build: (isFinal: boolean) => ClassificationTraceFrame): void {
  if (cursor.pickCursor < cursor.picked.length && cursor.picked[cursor.pickCursor] === cursor.eventIdx) {
    cursor.frames.push(build(cursor.eventIdx === cursor.totalEvents - 1));
    cursor.pickCursor += 1;
  }
  cursor.eventIdx += 1;
}

function makeFrame(
  cursor: TraceCursor,
  phase: TracePhase,
  stepLabel: string,
  sampleIndex: number,
  processedSamples: number,
  registers: RegisterTuple,
  programIndex: number,
  activeCode: number | null,
  activeMatchedMask: number,
  targetAnswer: number | null,
): ClassificationTraceFrame {
  return new ClassificationTraceFrame({
    phase,
    stepLabel,
    sampleIndex,
    processedSamples,
    ambiguousCount: cursor.ambiguousCount,
    candidateMasks: cursor.candidates,
    resolvedMap: cursor.resolved,
    registers,
    programIndex,
    activeCode,
    activeMatchedMask,
    targetAnswer,
  });
}

function stepSamples(input: ClassificationInput, cursor: TraceCursor, finishOnSamples: boolean): void {
  const total = input.samples.length;
  for (let idx = 0; idx < total; idx += 1) {
    const sample = input.samples[idx]!;
    const matchMask = matchingMaskForSample(sample);
    if (popcount32(matchMask) >= PART1_MIN_MATCHES) cursor.ambiguousCount += 1;
    cursor.candidates[sample.instruction.code] = cursor.candidates[sample.instruction.code]! & matchMask;
    const label = `Sample ${idx + 1}/${total} (code ${sample.instruction.code} -> ${popcount32(matchMask)} matches)`;
    const regs = finishOnSamples ? sample.after : ZERO_REGS;
    maybeCapture(cursor, (isFinal) => {
      const done = finishOnSamples && isFinal;
      return makeFrame(
        cursor,
        done ? 'complete' : 'sample',
        label,
        idx,
        idx + 1,
        regs,
        -1,
        sample.instruction.code,
        matchMask,
        done ? cursor.ambiguousCount : null,
      );
    });
  }
}

function stepDeduce(sampleCount: number, cursor: TraceCursor): void {
  for (let step = 0; step < OPCODE_COUNT; step += 1) {
    const { code, op, bitMask } = peelNextOpcode(cursor.candidates, cursor.resolved);
    maybeCapture(cursor, (isFinal) =>
      makeFrame(
        cursor,
        isFinal ? 'complete' : 'deduce',
        `Deduce ${code} -> ${op}`,
        -1,
        sampleCount,
        ZERO_REGS,
        -1,
        code,
        bitMask,
        isFinal ? 0 : null,
      ),
    );
  }
}

function stepProgram(input: ClassificationInput, cursor: TraceCursor): void {
  const opcodeMap = cursor.resolved as OpcodeName[];
  const regs = [0, 0, 0, 0];
  const totalProg = input.program.length;
  for (let idx = 0; idx < totalProg; idx += 1) {
    const inst = input.program[idx]!;
    const op = opcodeMap[inst.code]!;
    applyInstructionInPlace(op, inst.a, inst.b, inst.c, regs);
    const snap: RegisterTuple = [regs[0]!, regs[1]!, regs[2]!, regs[3]!] as const;
    maybeCapture(cursor, (isFinal) =>
      makeFrame(
        cursor,
        isFinal ? 'complete' : 'program',
        `Exec ${idx + 1}/${totalProg}: ${op} ${inst.a} ${inst.b} ${inst.c}`,
        -1,
        input.samples.length,
        snap,
        idx,
        inst.code,
        cursor.candidates[inst.code]!,
        isFinal ? snap[0] : null,
      ),
    );
  }
}

/** Builds a bounded trace for Part 1 sample classification. */
export function buildSampleTrace(input: ClassificationInput, maxSteps: number): readonly ClassificationTraceFrame[] {
  const cursor = createTraceCursor(input.samples.length, maxSteps);
  stepSamples(input, cursor, true);
  return Object.freeze(cursor.frames);
}

/** Builds a bounded 3-phase trace (samples -> deduction -> program execution) for Part 2. */
export function buildProgramTrace(input: ClassificationInput, maxSteps: number): readonly ClassificationTraceFrame[] {
  const totalEvents = input.samples.length + OPCODE_COUNT + input.program.length;
  const cursor = createTraceCursor(totalEvents, maxSteps);
  stepSamples(input, cursor, false);
  stepDeduce(input.samples.length, cursor);
  stepProgram(input, cursor);
  return Object.freeze(cursor.frames);
}
