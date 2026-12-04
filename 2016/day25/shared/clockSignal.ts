import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import {
  parseAssembunnyProgram,
  runAssembunny,
  type AssembunnyInstruction,
  type RegisterState,
} from '../../shared/assembunny';
import {
  DEFAULT_MAX_TRACE_FRAMES,
  type CandidateOutcomeReason,
  type ClockCandidateFrame,
} from './types';

class ClockSignalMonitor {
  private readonly seen = new Map<string, number>();
  readonly outputs: number[] = [];
  cycleStartIndex: number | null = null;
  cyclePeriod: number | null = null;
  mismatchAt: number | null = null;

  constructor(private readonly maxOutputs: number) {}

  handleOutput(value: number, registers: RegisterState, ip: number): boolean {
    const index = this.outputs.length;
    const expectedBit = index & 1;
    this.outputs.push(value);
    if (value !== expectedBit) {
      this.mismatchAt = index;
      return false;
    }
    const key = `${ip}:${registers.a}:${registers.b}:${registers.c}:${registers.d}:${expectedBit}`;
    const prevIndex = this.seen.get(key);
    if (prevIndex !== undefined) {
      this.cycleStartIndex = prevIndex;
      this.cyclePeriod = index - prevIndex;
      return false;
    }
    if (index + 1 >= this.maxOutputs) return false;
    this.seen.set(key, index);
    return true;
  }
}

function assertNoTgl(program: readonly AssembunnyInstruction[]): void {
  if (program.some((inst) => inst.op === 'tgl')) {
    throw new RangeError('Clock signal programs cannot contain tgl instructions');
  }
}

function resolveOutcomeReason(monitor: ClockSignalMonitor, halted: boolean): CandidateOutcomeReason {
  if (monitor.mismatchAt !== null) return 'mismatch';
  if (monitor.cyclePeriod !== null) return 'cycle-proven';
  if (halted) return 'halted';
  return 'output-limit';
}

function freezeCandidateFrame(
  initialA: number,
  reason: CandidateOutcomeReason,
  monitor: ClockSignalMonitor,
  stepsExecuted: number,
): ClockCandidateFrame {
  return Object.freeze({
    stepIndex: initialA - 1,
    initialA,
    valid: reason === 'cycle-proven',
    reason,
    outputs: Object.freeze(monitor.outputs),
    cycleStartIndex: monitor.cycleStartIndex,
    cyclePeriod: monitor.cyclePeriod,
    mismatchAt: monitor.mismatchAt,
    stepsExecuted,
  });
}

/** Runs `program` with `a = initialA` and classifies whether it proves an infinite alternating clock signal. */
export function evaluateClockCandidate(
  program: readonly AssembunnyInstruction[],
  initialA: number,
  maxVmSteps: number,
  maxOutputs: number,
): ClockCandidateFrame {
  assertNoTgl(program);
  const validA = validateMaxSteps(initialA, initialA);
  const validSteps = validateMaxSteps(maxVmSteps, maxVmSteps);
  const validOutputs = validateMaxSteps(maxOutputs, maxOutputs);
  const monitor = new ClockSignalMonitor(validOutputs);

  try {
    const result = runAssembunny(program, {
      initialRegisters: { a: validA, b: 0, c: 0, d: 0 },
      maxSteps: validSteps,
      enablePeephole: true,
      onOutput: (value, registers, ip) => monitor.handleOutput(value, registers, ip),
    });
    return freezeCandidateFrame(validA, resolveOutcomeReason(monitor, result.halted), monitor, result.steps);
  } catch {
    return freezeCandidateFrame(validA, 'step-limit', monitor, validSteps);
  }
}

/** Searches positive register `a` candidates to prove an infinite `0, 1, 0, 1, ...` Assembunny clock signal. */
export class ClockSignalSolver
  implements PuzzleSolver<readonly AssembunnyInstruction[], string, ClockCandidateFrame>
{
  readonly maxCandidateA: number;
  readonly maxVmSteps: number;
  readonly maxOutputs: number;

  constructor(maxCandidateA: number, maxVmSteps: number, maxOutputs: number) {
    this.maxCandidateA = validateMaxSteps(maxCandidateA, maxCandidateA);
    this.maxVmSteps = validateMaxSteps(maxVmSteps, maxVmSteps);
    this.maxOutputs = validateMaxSteps(maxOutputs, maxOutputs);
  }

  private searchCandidates(
    program: readonly AssembunnyInstruction[],
    collect: ClockCandidateFrame[] | null,
  ): ClockCandidateFrame {
    assertNoTgl(program);
    for (let a = 1; a <= this.maxCandidateA; a += 1) {
      const frame = evaluateClockCandidate(program, a, this.maxVmSteps, this.maxOutputs);
      if (collect !== null) collect.push(frame);
      if (frame.valid) return frame;
    }
    throw new Error(`No valid clock signal found within candidate range 1..${this.maxCandidateA}`);
  }

  parse(rawInput: string): readonly AssembunnyInstruction[] {
    return parseAssembunnyProgram(rawInput);
  }

  solve(program: readonly AssembunnyInstruction[]): string {
    return String(this.searchCandidates(program, null).initialA);
  }

  trace(
    program: readonly AssembunnyInstruction[],
    options?: TraceOptions,
  ): readonly ClockCandidateFrame[] {
    const maxTraceFrames = validateMaxSteps(
      options === undefined ? undefined : options.maxSteps,
      DEFAULT_MAX_TRACE_FRAMES,
    );
    const frames: ClockCandidateFrame[] = [];
    this.searchCandidates(program, frames);
    const indices = sampleTraceIndices(frames.length, maxTraceFrames);
    return Object.freeze(indices.map((idx) => frames[idx]!));
  }
}
