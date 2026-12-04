import type { PuzzleSolver, TraceOptions } from '../../../shared/core/solver';
import { validateMaxSteps } from '../../../shared/core/trace';
import { solveGoalTransfer, traceGoalTransfer } from './goalTransfer';
import { parseStorageCluster } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type ClusterPolicyMode,
  type GridClusterFrame,
  type GridClusterPolicy,
  type StorageCluster,
} from './types';
import { countViablePairs, traceViablePairs } from './viablePairs';

/** Part 1 policy: counts ordered viable pairs (A, B) with A.used > 0 and A.used <= B.avail. */
export const VIABLE_PAIRS_POLICY: GridClusterPolicy = Object.freeze({
  mode: 'viable-pairs' as const,
  solve: (cluster: StorageCluster) => String(countViablePairs(cluster)),
  trace: (cluster: StorageCluster, maxSteps: number) => traceViablePairs(cluster, maxSteps),
});

/** Part 2 policy: computes minimum steps to transfer goal data from (width - 1, 0) to (0, 0). */
export const GOAL_TRANSFER_STEPS_POLICY: GridClusterPolicy = Object.freeze({
  mode: 'goal-transfer' as const,
  solve: (cluster: StorageCluster) => String(solveGoalTransfer(cluster).steps),
  trace: (cluster: StorageCluster, maxSteps: number) => traceGoalTransfer(cluster, maxSteps),
});

/** Policy-driven solver and tracer for AoC 2016 Day 22 storage cluster puzzles. */
export class GridClusterSolver implements PuzzleSolver<StorageCluster, string, GridClusterFrame> {
  private readonly policy: GridClusterPolicy;

  constructor(policy: GridClusterPolicy) {
    this.policy = policy;
  }

  get mode(): ClusterPolicyMode {
    return this.policy.mode;
  }

  parse(rawInput: string): StorageCluster {
    return parseStorageCluster(rawInput);
  }

  solve(cluster: StorageCluster): string {
    return this.policy.solve(cluster);
  }

  trace(cluster: StorageCluster, options?: TraceOptions): readonly GridClusterFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return this.policy.trace(cluster, limit);
  }
}
