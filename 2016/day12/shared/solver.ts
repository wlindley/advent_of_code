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

/** Configurable Assembunny solver for AoC 2016 Day 12 ("Leonardo's Monorail"). */
export class MonorailSolver
  implements PuzzleSolver<readonly AssembunnyInstruction[], number, AssembunnyTraceFrame>
{
  private readonly _initialRegisters: RegisterState;

  constructor(initialRegisters: RegisterState) {
    this._initialRegisters = initialRegisters;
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

  solve(program: readonly AssembunnyInstruction[]): number {
    return runAssembunny(program, this.buildRunOptions()).registers.a;
  }

  trace(
    program: readonly AssembunnyInstruction[],
    options?: TraceOptions,
  ): readonly AssembunnyTraceFrame[] {
    const maxTraceFrames = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_FRAMES);
    return traceAssembunny(program, this.buildRunOptions(), maxTraceFrames);
  }
}
