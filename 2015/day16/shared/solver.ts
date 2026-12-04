import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { auditSue, parseAuntSues } from './mfcsam';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type AuntSueProfile,
  type CompoundCheck,
  type CompoundName,
  type MfcsamPolicy,
  type SueAuditStep,
} from './types';

interface UniqueMatchAudit {
  readonly profiles: readonly AuntSueProfile[];
  readonly audits: readonly { readonly checks: readonly CompoundCheck[]; readonly matched: boolean }[];
  readonly matchIndex: number;
}

function auditToUniqueMatch(
  input: string,
  policy: MfcsamPolicy,
  target: Readonly<Record<CompoundName, number>>,
): UniqueMatchAudit {
  const profiles = parseAuntSues(input);
  const audits = profiles.map((profile) => auditSue(profile, policy, target));
  const matchIndices: number[] = [];
  for (let i = 0; i < audits.length; i += 1) {
    if (audits[i]!.matched) matchIndices.push(i);
  }
  if (matchIndices.length === 0) throw new Error('No Aunt Sue matched the MFCSAM reading');
  if (matchIndices.length > 1) {
    const ids = matchIndices.map((idx) => profiles[idx]!.id).join(', ');
    throw new Error(`Multiple Aunt Sues matched: ${ids}`);
  }
  return { profiles, audits, matchIndex: matchIndices[0]! };
}

function buildStep(
  audit: UniqueMatchAudit,
  sueIndex: number,
  stepIndex: number,
): SueAuditStep {
  const profile = audit.profiles[sueIndex]!;
  const { checks, matched } = audit.audits[sueIndex]!;
  return Object.freeze({
    stepIndex,
    sueIndex,
    totalSues: audit.profiles.length,
    profile,
    checks,
    matched,
    eliminatedCount: matched ? sueIndex : sueIndex + 1,
    matchedSueId: matched ? profile.id : null,
  });
}

/** Shared AoC 2015 Day 16 solver parameterized by an MFCSAM comparison policy and target reading. */
export class AuntSueSolver implements Required<PuzzleSolver<string, string, SueAuditStep>> {
  constructor(
    readonly policy: MfcsamPolicy,
    readonly target: Readonly<Record<CompoundName, number>>,
  ) {
    Object.freeze(this);
  }

  parse(raw: string): string {
    return raw;
  }

  solve(input: string): string {
    const audit = auditToUniqueMatch(input, this.policy, this.target);
    return String(audit.profiles[audit.matchIndex]!.id);
  }

  trace(input: string, options?: TraceOptions): readonly SueAuditStep[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const audit = auditToUniqueMatch(input, this.policy, this.target);
    const sampled = sampleTraceIndices(audit.matchIndex + 1, limit);
    return Object.freeze(sampled.map((sueIndex, stepIndex) => buildStep(audit, sueIndex, stepIndex)));
  }
}
