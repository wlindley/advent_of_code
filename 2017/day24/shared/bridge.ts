import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseBridgeComponents } from './parser';
import { searchOptimalBridge } from './search';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type BridgeComponent,
  type BridgeImprovement,
  type BridgeMode,
  type BridgeObjectivePolicy,
  type BridgeTraceFrame,
} from './types';

export { searchOptimalBridge, type BridgeObjectivePolicy };

export const STRONGEST_BRIDGE_POLICY: BridgeObjectivePolicy = {
  mode: 'strongest',
  isBetter: (length, strength, bestLength, bestStrength) =>
    strength > bestStrength || (strength === bestStrength && length > bestLength),
  formatSummary: (length, strength, statesExplored) =>
    `Strongest bridge: strength ${strength} (${length} components) at ${statesExplored} states`,
};

export const LONGEST_STRONGEST_POLICY: BridgeObjectivePolicy = {
  mode: 'longest',
  isBetter: (length, strength, bestLength, bestStrength) =>
    length > bestLength || (length === bestLength && strength > bestStrength),
  formatSummary: (length, strength, statesExplored) =>
    `Longest bridge: length ${length}, strength ${strength} at ${statesExplored} states`,
};

function buildTraceFrames(
  components: readonly BridgeComponent[],
  policy: BridgeObjectivePolicy,
  maxSteps: number,
): readonly BridgeTraceFrame[] {
  const result = searchOptimalBridge(components, policy);
  const milestones: readonly BridgeImprovement[] =
    result.improvements.length === 0
      ? [Object.freeze({ statesExplored: result.statesExplored, strength: 0, length: 0, path: Object.freeze([]) })]
      : [Object.freeze({ statesExplored: 0, strength: 0, length: 0, path: Object.freeze([]) }), ...result.improvements];
  const totalSteps = milestones.length - 1;
  const indices = sampleTraceIndices(milestones.length, maxSteps);
  const frames = indices.map((idx) => {
    const milestone = milestones[idx]!;
    return Object.freeze({
      step: idx,
      totalSteps,
      mode: policy.mode,
      statesExplored: milestone.statesExplored,
      strength: milestone.strength,
      length: milestone.length,
      path: milestone.path,
      componentCount: components.length,
      summary: policy.formatSummary(milestone.length, milestone.strength, milestone.statesExplored),
    });
  });
  return Object.freeze(frames);
}

/** Polymorphic PuzzleSolver optimizing magnetic bridges under an objective policy. */
export class ElectromagneticMoatSolver
  implements PuzzleSolver<readonly BridgeComponent[], number, BridgeTraceFrame>
{
  private readonly policy: BridgeObjectivePolicy;

  constructor(policy: BridgeObjectivePolicy) {
    this.policy = policy;
  }

  get mode(): BridgeMode {
    return this.policy.mode;
  }

  parse(raw: string): readonly BridgeComponent[] {
    return parseBridgeComponents(raw);
  }

  solve(input: readonly BridgeComponent[]): number {
    return searchOptimalBridge(input, this.policy).bestStrength;
  }

  trace(input: readonly BridgeComponent[], options?: TraceOptions): readonly BridgeTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return buildTraceFrames(input, this.policy, limit);
  }
}
