/** Policy parameterizing the compartment count and display labels for sleigh balancing. */
export interface PartitionPolicy {
  readonly id: 'three-groups' | 'four-groups' | string;
  readonly label: string;
  readonly groupCount: number;
  readonly compartmentLabels: readonly string[];
}

/** Part 1 policy: three equal-weight compartments. */
export const THREE_GROUP_POLICY: PartitionPolicy = Object.freeze({
  id: 'three-groups',
  label: '3 Groups (Passenger + 2 Side Containers)',
  groupCount: 3,
  compartmentLabels: Object.freeze(['Passenger', 'Left Container', 'Right Container']),
});

/** Part 2 policy: four equal-weight compartments. */
export const FOUR_GROUP_POLICY: PartitionPolicy = Object.freeze({
  id: 'four-groups',
  label: '4 Groups (Passenger + 2 Sides + Trunk)',
  groupCount: 4,
  compartmentLabels: Object.freeze(['Passenger', 'Left Container', 'Right Container', 'Trunk']),
});

/** Optimal equal-weight partition with Group 1 as `groups[0]`. */
export interface BalanceSolution {
  readonly targetWeight: number;
  readonly quantumEntanglement: bigint;
  readonly groups: readonly (readonly number[])[];
}

/** Discrete search lifecycle event categories emitted in trace frames. */
export type BalanceEventKind =
  | 'start'
  | 'size-start'
  | 'candidate-infeasible'
  | 'candidate-accepted'
  | 'complete';

/** Single immutable trace frame capturing sleigh balance search progress. */
export interface BalanceTraceFrame {
  readonly step: number;
  readonly kind: BalanceEventKind;
  readonly targetWeight: number;
  readonly candidateSize: number;
  readonly candidateGroup: readonly number[];
  readonly candidateQe: bigint | null;
  readonly bestQe: bigint | null;
  readonly witnessGroups: readonly (readonly number[])[];
  readonly candidatesChecked: number;
  readonly prunedByQe: number;
  readonly note: string;
}

/** Default maximum number of trace frames retained for visualization playback. */
export const DEFAULT_MAX_TRACE_STEPS = 200;

/** Validates that a partition policy specifies at least 2 compartments with matching labels. */
export function validatePartitionPolicy(policy: PartitionPolicy): void {
  if (!Number.isInteger(policy.groupCount) || policy.groupCount < 2) {
    throw new RangeError(`PartitionPolicy.groupCount must be an integer >= 2, got ${policy.groupCount}`);
  }
  if (policy.compartmentLabels.length !== policy.groupCount) {
    throw new RangeError(
      `PartitionPolicy.compartmentLabels length (${policy.compartmentLabels.length}) must equal groupCount (${policy.groupCount})`,
    );
  }
}
