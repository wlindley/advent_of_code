import { sampleTraceIndices, validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parsePassphrases } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type PassphraseAuditResult,
  type PassphraseCheck,
  type PassphraseMode,
  type PassphraseTraceFrame,
} from './types';

const RECENT_WINDOW = 12;

export interface PassphraseWordPolicy {
  readonly mode: PassphraseMode;
  readonly label: string;
  canonicalKey(word: string): string;
}

export const EXACT_WORD_POLICY: PassphraseWordPolicy = Object.freeze({
  mode: 'exact-word',
  label: 'Exact Word Uniqueness',
  canonicalKey: (word: string) => word,
});

export const ANAGRAM_CANONICAL_POLICY: PassphraseWordPolicy = Object.freeze({
  mode: 'anagram-canonical',
  label: 'Anagram Canonical Uniqueness',
  canonicalKey: (word: string) => word.split('').sort().join(''),
});

/** Evaluates a single passphrase against a word canonicalization policy. */
export function evaluatePassphrase(
  words: readonly string[],
  lineIndex: number,
  policy: PassphraseWordPolicy,
): PassphraseCheck {
  const groups = new Map<string, number[]>();
  for (let i = 0; i < words.length; i += 1) {
    const key = policy.canonicalKey(words[i]!);
    const list = groups.get(key);
    if (list === undefined) groups.set(key, [i]);
    else list.push(i);
  }
  for (const [key, indices] of groups) {
    if (indices.length > 1) {
      return Object.freeze({
        lineIndex, words: Object.freeze([...words]), valid: false,
        collisionKey: key, collisionIndices: Object.freeze(indices),
      });
    }
  }
  return Object.freeze({
    lineIndex, words: Object.freeze([...words]), valid: true,
    collisionKey: null, collisionIndices: Object.freeze([]),
  });
}

/** Audits every passphrase in a non-empty list and aggregates valid/invalid counts. */
export function auditPassphrases(
  phrases: readonly (readonly string[])[],
  policy: PassphraseWordPolicy,
): PassphraseAuditResult {
  if (phrases.length === 0) throw new Error('Passphrase list must not be empty');
  let validCount = 0;
  const checks = phrases.map((words, i) => {
    const check = evaluatePassphrase(words, i, policy);
    if (check.valid) validCount += 1;
    return check;
  });
  return Object.freeze({ validCount, invalidCount: phrases.length - validCount, checks: Object.freeze(checks) });
}

function buildFrameSummary(
  inspectedCount: number,
  totalPhrases: number,
  validCount: number,
  activeCheck: PassphraseCheck | null,
  policy: PassphraseWordPolicy,
): string {
  if (activeCheck === null) return `Ready to audit ${totalPhrases} passphrases (${policy.label}).`;
  if (inspectedCount === totalPhrases) {
    return `Audit complete: ${validCount} valid, ${totalPhrases - validCount} rejected out of ${totalPhrases}.`;
  }
  return activeCheck.valid
    ? `Phrase #${inspectedCount}: valid (${activeCheck.words.length} words).`
    : `Phrase #${inspectedCount}: rejected (collision on "${activeCheck.collisionKey}").`;
}

/** Generates bounded audit trace frames sampled uniformly across passphrase checks. */
export function tracePassphrases(
  phrases: readonly (readonly string[])[],
  policy: PassphraseWordPolicy,
  maxSteps: number,
): readonly PassphraseTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const audit = auditPassphrases(phrases, policy);
  const totalPhrases = audit.checks.length;
  const totalSteps = totalPhrases + 1;
  const prefixValid: number[] = [0];
  for (const check of audit.checks) prefixValid.push(prefixValid[prefixValid.length - 1]! + (check.valid ? 1 : 0));
  const frames = sampleTraceIndices(totalSteps, limit).map((inspectedCount, step) => {
    const validCount = prefixValid[inspectedCount]!;
    const activeCheck = inspectedCount === 0 ? null : audit.checks[inspectedCount - 1]!;
    const recentChecks = Object.freeze(audit.checks.slice(Math.max(0, inspectedCount - RECENT_WINDOW), inspectedCount));
    return Object.freeze({
      step, totalSteps, mode: policy.mode, inspectedCount, totalPhrases,
      validCount, invalidCount: inspectedCount - validCount, activeCheck, recentChecks,
      summary: buildFrameSummary(inspectedCount, totalPhrases, validCount, activeCheck, policy),
    });
  });
  return Object.freeze(frames);
}

/** Policy-parameterized solver for AoC 2017 Day 4 ("High-Entropy Passphrases"). */
export class PassphraseSolver implements PuzzleSolver<readonly (readonly string[])[], number, PassphraseTraceFrame> {
  private readonly policy: PassphraseWordPolicy;
  constructor(policy: PassphraseWordPolicy) {
    this.policy = policy;
    Object.freeze(this);
  }
  get mode(): PassphraseMode { return this.policy.mode; }
  get policyLabel(): string { return this.policy.label; }
  parse(raw: string): readonly (readonly string[])[] { return parsePassphrases(raw); }
  solve(phrases: readonly (readonly string[])[]): number { return auditPassphrases(phrases, this.policy).validCount; }
  trace(phrases: readonly (readonly string[])[], options?: TraceOptions): readonly PassphraseTraceFrame[] {
    return tracePassphrases(
      phrases,
      this.policy,
      options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps,
    );
  }
}
