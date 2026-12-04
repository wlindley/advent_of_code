import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parsePackageWeights } from './parser';
import { solveSleighBalance, traceSleighBalance } from './search';
import {
  DEFAULT_MAX_TRACE_STEPS,
  validatePartitionPolicy,
  type BalanceTraceFrame,
  type PartitionPolicy,
} from './types';

/** Shared AoC 2015 Day 24 sleigh balance solver parameterized by compartment policy. */
export class SleighBalanceSolver implements Required<PuzzleSolver<readonly number[], string, BalanceTraceFrame>> {
  constructor(readonly policy: PartitionPolicy) {
    validatePartitionPolicy(policy);
    Object.freeze(this);
  }

  /** Parses newline-separated positive integer package weights. */
  parse(raw: string): readonly number[] {
    return parsePackageWeights(raw);
  }

  /** Solves for minimum Group 1 quantum entanglement and formats as a decimal string. */
  solve(input: readonly number[]): string {
    return solveSleighBalance(input, this.policy).quantumEntanglement.toString();
  }

  /** Executes the balance search and emits trace frames sampled up to `options.maxSteps`. */
  trace(input: readonly number[], options?: TraceOptions): readonly BalanceTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return traceSleighBalance(input, this.policy, limit);
  }
}
