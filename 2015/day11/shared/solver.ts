import type { PuzzleSolver, TraceOptions } from '../../../shared/core';
import { codesToPassword, findNextPasswords, parsePasswordCodes } from './password';
import type { PasswordTraceStep } from './types';

const DEFAULT_TRACE_STEPS = 120;

/** Parameterized Advent of Code 2015 Day 11 password expiration solver. */
export class PasswordExpirationSolver implements PuzzleSolver<string, string, PasswordTraceStep> {
  readonly rotations: number;

  constructor(rotations: number) {
    if (!Number.isInteger(rotations) || rotations < 1) {
      throw new RangeError(`rotations must be a positive integer, got ${rotations}`);
    }
    this.rotations = rotations;
    Object.freeze(this);
  }

  parse(raw: string): string {
    return codesToPassword(parsePasswordCodes(raw));
  }

  solve(input: string): string {
    return findNextPasswords(input, this.rotations, 1).finalPassword;
  }

  trace(input: string, options?: TraceOptions): readonly PasswordTraceStep[] {
    return findNextPasswords(input, this.rotations, options?.maxSteps ?? DEFAULT_TRACE_STEPS).steps;
  }
}
