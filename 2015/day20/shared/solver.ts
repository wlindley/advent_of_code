import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { findLowestHouse, parseTargetPresents } from './sieve';
import { DEFAULT_MAX_TRACE_STEPS, type DeliveryPolicy, type HouseRecordStep } from './types';

/** Shared Advent of Code 2015 Day 20 solver parameterized by elf delivery policy. */
export class ElfDeliverySolver implements Required<PuzzleSolver<string, string, HouseRecordStep>> {
  constructor(readonly policy: DeliveryPolicy) {
    Object.freeze(this);
  }

  /** Preserves raw input string so `solve` and `trace` validate identically. */
  parse(raw: string): string {
    return raw;
  }

  /** Finds the lowest house number receiving at least the target number of presents. */
  solve(input: string): string {
    const target = parseTargetPresents(input);
    return String(findLowestHouse(target, this.policy, false).winningHouse);
  }

  /** Produces uniformly sampled record-high house milestones up to the winning house. */
  trace(input: string, options?: TraceOptions): readonly HouseRecordStep[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const target = parseTargetPresents(input);
    const result = findLowestHouse(target, this.policy, true);
    const indices = sampleTraceIndices(result.records.length, limit);
    return Object.freeze(
      indices.map((recordIdx, stepIndex) => Object.freeze({ ...result.records[recordIdx]!, stepIndex })),
    );
  }
}
