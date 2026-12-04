import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { evaluateJsonLedger, parseJsonDocument, traceJsonLedger } from './ledger';
import { DEFAULT_MAX_TRACE_STEPS, type LedgerTraceStep, type ObjectFilterPolicy } from './types';

/** Parameterized Advent of Code 2015 Day 12 JSON accounting ledger solver. */
export class AccountingLedgerSolver implements Required<PuzzleSolver<string, string, LedgerTraceStep>> {
  readonly policy: ObjectFilterPolicy;

  constructor(policy: ObjectFilterPolicy) {
    this.policy = policy;
    Object.freeze(this);
  }

  parse(raw: string): string {
    return raw;
  }

  solve(input: string): string {
    const doc = parseJsonDocument(input);
    return String(evaluateJsonLedger(doc, this.policy).totalSum);
  }

  trace(input: string, options?: TraceOptions): readonly LedgerTraceStep[] {
    const doc = parseJsonDocument(input);
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return traceJsonLedger(doc, this.policy, maxSteps);
  }
}
