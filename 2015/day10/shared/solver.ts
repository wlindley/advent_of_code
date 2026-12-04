import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { lookAndSayStep, parseSeedDigits, runLookAndSay } from './sequence';
import type { LookAndSayStep } from './types';

const DEFAULT_MAX_TRACE_STEPS = 100;

/** Shared AoC 2015 Day 10 solver parameterized by the iteration count `rounds`. */
export class LookAndSaySolver implements PuzzleSolver<string, string, LookAndSayStep> {
  constructor(readonly rounds: number) {
    if (!Number.isInteger(rounds) || rounds < 0) {
      throw new RangeError(`rounds must be a non-negative integer, got ${rounds}`);
    }
    Object.freeze(this);
  }

  parse(raw: string): string {
    return raw;
  }

  solve(input: string): string {
    let current = parseSeedDigits(input);
    for (let round = 0; round < this.rounds; round += 1) {
      current = lookAndSayStep(current);
    }
    return String(current.length);
  }

  trace(input: string, options?: TraceOptions): readonly LookAndSayStep[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const result = runLookAndSay(parseSeedDigits(input), this.rounds);
    const indices = sampleTraceIndices(result.steps.length, limit);
    const sampled = indices.map((rawIdx, stepIndex) =>
      Object.freeze({ ...result.steps[rawIdx]!, stepIndex }),
    );
    return Object.freeze(sampled);
  }
}
