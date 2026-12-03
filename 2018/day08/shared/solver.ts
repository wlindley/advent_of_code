import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseLicenseTree } from './parser';
import type { LicensePolicy } from './policy';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type LicenseMode,
  type LicenseTraceFrame,
  type LicenseTree,
} from './types';

/** Reusable Advent of Code 2018 Day 8 solver parameterized by license evaluation policy. */
export class MemoryManeuverSolver
  implements Required<PuzzleSolver<LicenseTree, number, LicenseTraceFrame>>
{
  private readonly policy: LicensePolicy;

  constructor(policy: LicensePolicy) {
    this.policy = policy;
    Object.freeze(this);
  }

  get policyLabel(): string {
    return this.policy.label;
  }

  get mode(): LicenseMode {
    return this.policy.id;
  }

  parse(raw: string): LicenseTree {
    return parseLicenseTree(raw);
  }

  solve(tree: LicenseTree): number {
    return this.policy.solve(tree);
  }

  trace(tree: LicenseTree, options?: TraceOptions): readonly LicenseTraceFrame[] {
    const requested = options === undefined ? undefined : options.maxSteps;
    const limit = validateMaxSteps(requested, DEFAULT_MAX_TRACE_STEPS);
    return this.policy.trace(tree, limit);
  }
}
