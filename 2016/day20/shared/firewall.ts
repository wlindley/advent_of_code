import {
  ClosedInterval,
  IntervalUnion,
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseFirewallRules } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  MAX_IPV4,
  type FirewallFrame,
  type FirewallInput,
  type FirewallPolicy,
} from './types';

const MAX_DISPLAY_GAPS = 16;
const MAX_DISPLAY_MERGED = 12;

function validateMaxIp(maxIp: bigint): void {
  if (maxIp < 0n) {
    throw new RangeError(`maxIp must be non-negative, got ${maxIp}`);
  }
}

function validateRulesAgainstMaxIp(rules: readonly ClosedInterval[], maxIp: bigint): void {
  for (const rule of rules) {
    if (rule.end > maxIp) {
      throw new RangeError(`Rule ${rule.start}-${rule.end} exceeds maxIp ${maxIp}`);
    }
  }
}

/** Formats a 32-bit unsigned IPv4 integer (`0..MAX_IPV4`) in dotted-quad notation. */
export function formatIpv4Dotted(ip: bigint): string {
  if (ip < 0n || ip > MAX_IPV4) {
    throw new RangeError(`IPv4 address out of range [0, ${MAX_IPV4}]: ${ip}`);
  }
  const a = (ip >> 24n) & 255n;
  const b = (ip >> 16n) & 255n;
  const c = (ip >> 8n) & 255n;
  const d = ip & 255n;
  return `${a}.${b}.${c}.${d}`;
}

/** Computes sorted disjoint allowed intervals in `[0, maxIp]` outside `union`. */
export function findAllowedGaps(union: IntervalUnion, maxIp: bigint): readonly ClosedInterval[] {
  validateMaxIp(maxIp);
  const gaps: ClosedInterval[] = [];
  let cursor = 0n;

  for (const blocked of union.intervals) {
    if (blocked.start > maxIp) break;
    if (blocked.start > cursor) {
      gaps.push(new ClosedInterval(cursor, blocked.start - 1n));
    }
    cursor = blocked.end + 1n;
  }
  if (cursor <= maxIp) {
    gaps.push(new ClosedInterval(cursor, maxIp));
  }
  return Object.freeze(gaps);
}

/** Part 1 policy: finds the lowest unblocked IP in `[0, maxIp]`. */
export const LOWEST_ALLOWED_IP_POLICY: FirewallPolicy = {
  id: 'lowest',
  label: 'Lowest Allowed IP',
  evaluate(union, maxIp) {
    const first = union.intervals[0];
    if (first === undefined || first.start > 0n) return 0n;
    if (first.end < maxIp) return first.end + 1n;
    throw new RangeError(`All IP addresses in [0, ${maxIp}] are blocked`);
  },
};

/** Part 2 policy: counts all unblocked IPs in `[0, maxIp]`. */
export const ALLOWED_IP_COUNT_POLICY: FirewallPolicy = {
  id: 'count',
  label: 'Allowed IP Count',
  evaluate(union, maxIp) {
    return maxIp + 1n - union.totalLength;
  },
};

function compareByStart(a: ClosedInterval, b: ClosedInterval): number {
  if (a.start < b.start) return -1;
  if (a.start > b.start) return 1;
  return 0;
}

function formatFrameNote(
  processedRules: number,
  totalRules: number,
  currentRule: ClosedInterval | null,
  mergedCount: number,
  maxIp: bigint,
): string {
  if (currentRule === null) {
    return `Initial unblocked IPv4 space [0, ${maxIp}] before ${totalRules} rules.`;
  }
  if (processedRules === totalRules) {
    return `Applied all ${totalRules} rules into ${mergedCount} merged band(s).`;
  }
  return `Rule ${processedRules}/${totalRules} (${currentRule.start}-${currentRule.end}); ${mergedCount} merged band(s).`;
}

function buildFirewallFrame(
  stepIndex: number,
  processedRules: number,
  sorted: readonly ClosedInterval[],
  maxIp: bigint,
): FirewallFrame {
  const union = new IntervalUnion(sorted.slice(0, processedRules));
  const gaps = findAllowedGaps(union, maxIp);
  const currentRule = processedRules > 0 ? sorted[processedRules - 1]! : null;
  const blockedCount = union.totalLength;

  return Object.freeze({
    stepIndex,
    processedRules,
    totalRules: sorted.length,
    currentRule,
    mergedCount: union.intervals.length,
    blockedCount,
    allowedCount: maxIp + 1n - blockedCount,
    lowestAllowed: gaps.length > 0 ? gaps[0]!.start : null,
    allowedGaps: Object.freeze(gaps.slice(0, MAX_DISPLAY_GAPS)),
    recentMerged: Object.freeze(union.intervals.slice(-MAX_DISPLAY_MERGED)),
    note: formatFrameNote(processedRules, sorted.length, currentRule, union.intervals.length, maxIp),
  });
}

/** Policy-driven AoC 2016 Day 20 firewall solver backed by `IntervalUnion`. */
export class FirewallSolver implements PuzzleSolver<FirewallInput, string, FirewallFrame> {
  readonly policy: FirewallPolicy;
  readonly maxIp: bigint;

  constructor(policy: FirewallPolicy, maxIp: bigint) {
    validateMaxIp(maxIp);
    this.policy = policy;
    this.maxIp = maxIp;
  }

  parse(raw: string): FirewallInput {
    const parsed = parseFirewallRules(raw);
    validateRulesAgainstMaxIp(parsed.rules, this.maxIp);
    return parsed;
  }

  solve(input: FirewallInput): string {
    validateRulesAgainstMaxIp(input.rules, this.maxIp);
    const union = new IntervalUnion(input.rules);
    return String(this.policy.evaluate(union, this.maxIp));
  }

  trace(input: FirewallInput, options?: TraceOptions): readonly FirewallFrame[] {
    validateRulesAgainstMaxIp(input.rules, this.maxIp);
    const rawMaxSteps = options === undefined ? undefined : options.maxSteps;
    const maxSteps = validateMaxSteps(rawMaxSteps, DEFAULT_MAX_TRACE_STEPS);
    const sorted = [...input.rules].sort(compareByStart);
    const indices = sampleTraceIndices(sorted.length + 1, maxSteps);
    const frames = indices.map((processed, stepIndex) =>
      buildFirewallFrame(stepIndex, processed, sorted, this.maxIp),
    );
    return Object.freeze(frames);
  }
}
