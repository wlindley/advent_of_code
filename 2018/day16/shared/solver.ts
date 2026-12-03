import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseClassificationInput } from './parser';
import type { ClassificationPolicy } from './policy';
import {
  ClassificationInput,
  ClassificationTraceFrame,
  DEFAULT_MAX_TRACE_STEPS,
  type ClassificationMode,
} from './types';

/** Policy-parameterized solver for AoC 2018 Day 16 ("Chronal Classification"). */
export class ChronalClassificationSolver
  implements Required<PuzzleSolver<ClassificationInput, number, ClassificationTraceFrame>>
{
  readonly #policy: ClassificationPolicy;

  constructor(policy: ClassificationPolicy) {
    this.#policy = policy;
  }

  get mode(): ClassificationMode {
    return this.#policy.mode;
  }

  get policyLabel(): string {
    return this.#policy.label;
  }

  parse(raw: string): ClassificationInput {
    return parseClassificationInput(raw);
  }

  solve(input: ClassificationInput): number {
    return this.#policy.solve(input);
  }

  trace(input: ClassificationInput, options?: TraceOptions): readonly ClassificationTraceFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return this.#policy.trace(input, maxSteps);
  }
}
