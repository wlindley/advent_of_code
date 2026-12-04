import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import {
  parseAssembunnyProgram,
  runAssembunny,
  traceAssembunny,
  type AssembunnyInstruction,
  type AssembunnyRunOptions,
  type AssembunnyTraceFrame,
  type RegisterState,
} from '../../shared/assembunny';

export const DEFAULT_MAX_VM_STEPS = 10_000_000;
export const DEFAULT_MAX_TRACE_FRAMES = 500;

/** Configurable Assembunny solver for AoC 2016 Day 23 ("Safe Cracking"). */
export class SafeCrackingSolver
  implements PuzzleSolver<readonly AssembunnyInstruction[], string, AssembunnyTraceFrame>
{
  private readonly _initialRegisters: RegisterState;

  constructor(readonly initialEggs: number) {
    if (!Number.isSafeInteger(initialEggs)) {
      throw new RangeError(`initialEggs must be a safe integer, got ${initialEggs}`);
    }
    this._initialRegisters = Object.freeze({ a: initialEggs, b: 0, c: 0, d: 0 });
  }

  get initialRegisters(): RegisterState {
    return this._initialRegisters;
  }

  private buildRunOptions(): AssembunnyRunOptions {
    return {
      initialRegisters: this._initialRegisters,
      maxSteps: DEFAULT_MAX_VM_STEPS,
      enablePeephole: true,
      onOutput: null,
    };
  }

  parse(rawInput: string): readonly AssembunnyInstruction[] {
    return parseAssembunnyProgram(rawInput);
  }

  solve(program: readonly AssembunnyInstruction[]): string {
    return String(runAssembunny(program, this.buildRunOptions()).registers.a);
  }

  trace(
    program: readonly AssembunnyInstruction[],
    options?: TraceOptions,
  ): readonly AssembunnyTraceFrame[] {
    const maxTraceFrames = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_FRAMES);
    return traceAssembunny(program, this.buildRunOptions(), maxTraceFrames);
  }
}
