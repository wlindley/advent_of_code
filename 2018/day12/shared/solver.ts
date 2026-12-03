import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { evolveGenerations, traceEvolution } from './automaton';
import { parseTunnelConfig } from './parser';
import type { SustainabilityPolicy } from './policy';
import {
  DEFAULT_MAX_TRACE_STEPS,
  TunnelConfig,
  type EvolutionResult,
  type GardenTraceFrame,
  type SustainabilityMode,
} from './types';

/** Reusable Advent of Code 2018 Day 12 solver parameterized by generation horizon policy. */
export class SubterraneanSolver
  implements Required<PuzzleSolver<TunnelConfig, string, GardenTraceFrame>>
{
  private readonly policy: SustainabilityPolicy;

  constructor(policy: SustainabilityPolicy) {
    this.policy = policy;
    Object.freeze(this);
  }

  get mode(): SustainabilityMode {
    return this.policy.mode;
  }

  get targetGenerations(): bigint {
    return this.policy.targetGenerations;
  }

  get policyLabel(): string {
    return this.policy.label;
  }

  parse(raw: string): TunnelConfig {
    return parseTunnelConfig(raw);
  }

  solveDetailed(config: TunnelConfig): EvolutionResult {
    return evolveGenerations(
      config,
      this.policy.targetGenerations,
      this.policy.maxSimulationSteps,
    );
  }

  solve(config: TunnelConfig): string {
    return this.solveDetailed(config).finalState.potSum.toString();
  }

  trace(config: TunnelConfig, options?: TraceOptions): readonly GardenTraceFrame[] {
    const requested = options === undefined ? undefined : options.maxSteps;
    const limit = validateMaxSteps(requested, DEFAULT_MAX_TRACE_STEPS);
    return traceEvolution(
      config,
      this.policy.targetGenerations,
      this.policy.mode,
      limit,
    );
  }
}
