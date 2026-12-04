import type { ClosedInterval, IntervalUnion } from '../../../shared/core';

/** Maximum 32-bit unsigned IPv4 address (`2^32 - 1`). */
export const MAX_IPV4 = 4_294_967_295n;

/** Default maximum number of trace snapshots emitted for visualization. */
export const DEFAULT_MAX_TRACE_STEPS = 200;

/** Parsed list of inclusive blocked IPv4 firewall ranges. */
export interface FirewallInput {
  readonly rules: readonly ClosedInterval[];
}

/** Evaluation policy applied to a normalized blocked-range `IntervalUnion`. */
export interface FirewallPolicy {
  readonly id: 'lowest' | 'count';
  readonly label: string;
  evaluate(union: IntervalUnion, maxIp: bigint): bigint;
}

/** Single sweep-line coalescing snapshot for interactive firewall visualization. */
export interface FirewallFrame {
  readonly stepIndex: number;
  readonly processedRules: number;
  readonly totalRules: number;
  readonly currentRule: ClosedInterval | null;
  readonly mergedCount: number;
  readonly blockedCount: bigint;
  readonly allowedCount: bigint;
  readonly lowestAllowed: bigint | null;
  readonly allowedGaps: readonly ClosedInterval[];
  readonly recentMerged: readonly ClosedInterval[];
  readonly note: string;
}
