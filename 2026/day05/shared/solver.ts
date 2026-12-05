import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseMicrowaveButtons } from './buttons';
import { exploreReachable, type ReachableCatalog } from './catalog';
import type { MicrowaveButton, MicrowaveTraceStep } from './types';

export const DEFAULT_MAX_TRACE_STEPS = 120;

/** Polymorphic policy parameterizing press budget, starting display, and catalog summary. */
export interface MicrowavePolicy {
  readonly maxPresses: number;
  readonly initialValue: bigint;
  readonly summaryLabel: string;
  summarize(catalog: ReachableCatalog): bigint;
}

/** Creates the standard sum-of-distinct-reachable-numbers policy. */
export function createSumReachablePolicy(
  maxPresses: number,
  initialValue: bigint,
): MicrowavePolicy {
  return Object.freeze({
    maxPresses,
    initialValue,
    summaryLabel: 'Reachable Sum',
    summarize: (catalog: ReachableCatalog): bigint => catalog.sum,
  });
}

function buildTraceStep(
  catalog: ReachableCatalog,
  value: bigint,
  stepIndex: number,
  totalSteps: number,
  maxPresses: number,
  buttonLabels: readonly string[],
  discoveredCount: number,
  runningSum: bigint,
): MicrowaveTraceStep {
  const entry = catalog.entryOf(value)!;
  return Object.freeze({
    stepIndex,
    totalSteps,
    depth: entry.depth,
    maxPresses,
    buttonLabels,
    activeButtonLabel: entry.buttonLabel,
    sourceValue: entry.parent,
    discoveredValue: value,
    discoveredCount,
    runningSum,
    levelCounts: catalog.levelCounts,
    path: catalog.reconstructPath(value),
  });
}

/** Samples a ReachableCatalog into endpoint-preserving MicrowaveTraceStep frames. */
export function sampleCatalogTrace(
  catalog: ReachableCatalog,
  buttons: readonly MicrowaveButton[],
  maxPresses: number,
  options?: TraceOptions,
): readonly MicrowaveTraceStep[] {
  const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const buttonLabels = Object.freeze(buttons.map((b) => b.label));
  const sampled = sampleTraceIndices(catalog.size, maxSteps);
  const steps: MicrowaveTraceStep[] = [];
  let runningSum = 0n;
  let cursor = 0;

  for (let i = 0; i < catalog.size; i += 1) {
    const value = catalog.values[i]!;
    runningSum += value;
    if (sampled[cursor] === i) {
      steps.push(
        buildTraceStep(
          catalog, value, steps.length, sampled.length,
          maxPresses, buttonLabels, i + 1, runningSum,
        ),
      );
      cursor += 1;
    }
  }

  return Object.freeze(steps);
}

/** Generic BFS microwave reachability solver parameterized by a `MicrowavePolicy`. */
export class MicrowaveReachabilitySolver
  implements Required<PuzzleSolver<readonly MicrowaveButton[], string, MicrowaveTraceStep>>
{
  private readonly policy: MicrowavePolicy;

  constructor(policy: MicrowavePolicy) {
    this.policy = policy;
    Object.freeze(this);
  }

  parse(raw: string): readonly MicrowaveButton[] {
    return parseMicrowaveButtons(raw);
  }

  solve(buttons: readonly MicrowaveButton[]): string {
    const catalog = exploreReachable(buttons, this.policy.maxPresses, this.policy.initialValue);
    return this.policy.summarize(catalog).toString();
  }

  trace(
    buttons: readonly MicrowaveButton[],
    options?: TraceOptions,
  ): readonly MicrowaveTraceStep[] {
    const catalog = exploreReachable(buttons, this.policy.maxPresses, this.policy.initialValue);
    return sampleCatalogTrace(catalog, buttons, this.policy.maxPresses, options);
  }
}
