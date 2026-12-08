import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import {
  extractPasswordWindow,
  REVERSE_SLICE_RULE,
  tracePositionToSeed,
  type ExtensionRule,
} from './extension';
import { parseWordPassSpec } from './parser';
import type { WordPassSpec, WordPassTraceStep } from './types';

export const DEFAULT_MAX_TRACE_STEPS = 128;

/** Polymorphic policy customizing extension rule and spec transformations. */
export interface WordPassPolicy {
  readonly metricLabel: string;
  readonly rule: ExtensionRule;
  evaluate(spec: WordPassSpec): string;
  trace(spec: WordPassSpec, maxSteps: number): readonly WordPassTraceStep[];
}

function buildWindowTrace(
  spec: WordPassSpec,
  rule: ExtensionRule,
  maxSteps: number,
): readonly WordPassTraceStep[] {
  const fullPassword = extractPasswordWindow(spec, rule);
  const total = fullPassword.length;
  const indices = sampleTraceIndices(total, maxSteps);
  const steps = indices.map((charIndex, stepIndex) =>
    Object.freeze({
      stepIndex,
      totalSteps: indices.length,
      charIndex,
      totalChars: total,
      seed: spec.seed,
      lineage: tracePositionToSeed(spec.seed, spec.passwordStart + BigInt(charIndex), rule),
      passwordSoFar: fullPassword.slice(0, charIndex + 1),
    }),
  );
  return Object.freeze(steps);
}

/** Builds a WordPassPolicy combining an ExtensionRule with a spec transformation. */
export function createWindowPolicy(
  metricLabel: string,
  rule: ExtensionRule,
  transformSpec: (spec: WordPassSpec) => WordPassSpec,
): WordPassPolicy {
  return Object.freeze({
    metricLabel,
    rule,
    evaluate: (spec: WordPassSpec): string => extractPasswordWindow(transformSpec(spec), rule),
    trace: (spec: WordPassSpec, maxSteps: number): readonly WordPassTraceStep[] =>
      buildWindowTrace(transformSpec(spec), rule, maxSteps),
  });
}

/** Part 1 policy resolving the direct password slice from the extended string. */
export const PART1_PASSWORD_POLICY: WordPassPolicy = createWindowPolicy(
  'Pass Password',
  REVERSE_SLICE_RULE,
  (spec: WordPassSpec): WordPassSpec => spec,
);

/** Policy-driven solver for 2026 Day 8 Word Pass specifications. */
export class WordPassSolver
  implements Required<PuzzleSolver<WordPassSpec, string, WordPassTraceStep>>
{
  private readonly policy: WordPassPolicy;

  constructor(policy: WordPassPolicy) {
    this.policy = policy;
    Object.freeze(this);
  }

  parse(raw: string): WordPassSpec {
    return parseWordPassSpec(raw);
  }

  solve(spec: WordPassSpec): string {
    return this.policy.evaluate(spec);
  }

  trace(spec: WordPassSpec, options?: TraceOptions): readonly WordPassTraceStep[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return this.policy.trace(spec, maxSteps);
  }
}
