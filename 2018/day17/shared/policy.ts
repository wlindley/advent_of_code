import type { ReservoirMode, ReservoirResult } from './types';

/** Polymorphic puzzle-part scoring policy over a simulated reservoir cross-section. */
export interface ReservoirPolicy {
  readonly mode: ReservoirMode;
  readonly label: string;
  extractAnswer(result: ReservoirResult): number;
}

/** Part 1 policy: count all tiles reachable by water (`|` flowing + `~` settled) within `minY..maxY`. */
export const REACHABLE_WATER_POLICY: ReservoirPolicy = {
  mode: 'all-reachable',
  label: 'All Reachable Water (| + ~)',
  extractAnswer(result: ReservoirResult): number {
    return result.reachableCount;
  },
};

/** Part 2 policy: count only settled (`~`) water tiles retained after the spring drains. */
export const SETTLED_WATER_POLICY: ReservoirPolicy = {
  mode: 'settled-only',
  label: 'Settled Water Only (~)',
  extractAnswer(result: ReservoirResult): number {
    return result.settledCount;
  },
};
