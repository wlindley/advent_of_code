import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseGuardLog } from './parser';
import type { GuardPolicy } from './policy';
import { buildSleepProfiles, extractSleepIntervals, traceGuardSchedule } from './schedule';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type GuardLogEntry,
  type GuardTraceFrame,
} from './types';

/** Reusable Advent of Code 2018 Day 4 solver parameterized by guard selection strategy. */
export class ReposeRecordSolver
  implements Required<PuzzleSolver<readonly GuardLogEntry[], number, GuardTraceFrame>>
{
  private readonly policy: GuardPolicy;

  constructor(policy: GuardPolicy) {
    this.policy = policy;
  }

  get policyLabel(): string {
    return this.policy.label;
  }

  parse(raw: string): readonly GuardLogEntry[] {
    return parseGuardLog(raw);
  }

  solve(entries: readonly GuardLogEntry[]): number {
    const intervals = extractSleepIntervals(entries);
    const profiles = buildSleepProfiles(intervals);
    const selection = this.policy.select(profiles);
    return selection.guardId * selection.minute;
  }

  trace(entries: readonly GuardLogEntry[], options?: TraceOptions): readonly GuardTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return traceGuardSchedule(entries, this.policy.select, limit);
  }
}
