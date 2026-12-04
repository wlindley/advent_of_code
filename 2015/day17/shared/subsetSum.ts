import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type ContainerCountingPolicy,
  type EggnogTraceStep,
  type SubsetSumSnapshot,
} from './types';

const POSITIVE_INT_PATTERN = /^[1-9]\d*$/;

function parsePositiveInt(line: string, index: number): number {
  if (!POSITIVE_INT_PATTERN.test(line)) {
    throw new Error(`Invalid container capacity on line ${index + 1}: "${line}" (expected positive integer)`);
  }
  const value = Number(line);
  if (!Number.isSafeInteger(value)) {
    throw new Error(`Invalid container capacity on line ${index + 1}: "${line}" (expected positive integer)`);
  }
  return value;
}

/** Parses newline-delimited strictly positive integer container capacities, preserving duplicates. */
export function parseContainerCapacities(input: string): readonly number[] {
  const lines = input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    throw new Error('Input must contain at least one container capacity');
  }
  return Object.freeze(lines.map(parsePositiveInt));
}

/** Part 1 policy: count every distinct subset of containers summing to the target volume. */
export const ALL_COMBINATIONS_POLICY: ContainerCountingPolicy = Object.freeze({
  mode: 'part1',
  label: 'All Combinations',
  extractAnswer: (snapshot: SubsetSumSnapshot) => snapshot.totalWays,
});

/** Part 2 policy: count combinations achieving the target volume with the fewest containers. */
export const MIN_CONTAINERS_POLICY: ContainerCountingPolicy = Object.freeze({
  mode: 'part2',
  label: 'Minimum-Container Combinations',
  extractAnswer: (snapshot: SubsetSumSnapshot) => snapshot.minContainerWays,
});

function validateDpInputs(capacities: readonly number[], targetLiters: number, maxSteps: number): number {
  if (capacities.length === 0) {
    throw new Error('At least one container capacity is required');
  }
  if (!Number.isInteger(targetLiters) || targetLiters < 0) {
    throw new RangeError(`targetLiters must be a non-negative integer, got ${targetLiters}`);
  }
  return validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
}

function applyContainer(
  dp: Float64Array,
  containerIndex: number,
  capacity: number,
  targetLiters: number,
): void {
  if (capacity > targetLiters) return;
  const cols = targetLiters + 1;
  // Traverse k and v descending so each container is used at most once (0/1 subset sum).
  for (let k = containerIndex + 1; k >= 1; k -= 1) {
    const rowOffset = k * cols;
    const prevOffset = (k - 1) * cols;
    for (let v = targetLiters; v >= capacity; v -= 1) {
      dp[rowOffset + v] = dp[rowOffset + v]! + dp[prevOffset + (v - capacity)]!;
    }
  }
}

function buildSnapshot(dp: Float64Array, totalContainers: number, targetLiters: number): SubsetSumSnapshot {
  const cols = targetLiters + 1;
  const waysByCount: number[] = [];
  let totalWays = 0;
  let minContainerCount: number | null = null;
  let minContainerWays = 0;
  for (let k = 0; k <= totalContainers; k += 1) {
    const ways = dp[k * cols + targetLiters]!;
    waysByCount.push(ways);
    totalWays += ways;
    if (ways > 0 && minContainerCount === null) {
      minContainerCount = k;
      minContainerWays = ways;
    }
  }
  const waysByVolume = new Array<number>(cols).fill(0);
  for (let v = 0; v <= targetLiters; v += 1) {
    let sum = 0;
    for (let k = 0; k <= totalContainers; k += 1) {
      sum += dp[k * cols + v]!;
    }
    waysByVolume[v] = sum;
  }
  return Object.freeze({
    totalWays,
    minContainerCount,
    minContainerWays,
    waysByCount: Object.freeze(waysByCount),
    waysByVolume: Object.freeze(waysByVolume),
  });
}

function makeTraceStep(
  stepIndex: number,
  containersProcessed: number,
  totalContainers: number,
  addedCapacity: number | null,
  targetLiters: number,
  dp: Float64Array,
): EggnogTraceStep {
  return Object.freeze({
    stepIndex,
    containersProcessed,
    totalContainers,
    addedCapacity,
    targetLiters,
    snapshot: buildSnapshot(dp, totalContainers, targetLiters),
  });
}

/** Runs exact 2D subset-sum DP over containers and returns sampled progression frames. */
export function runEggnogDp(
  capacities: readonly number[],
  targetLiters: number,
  maxSteps: number,
): readonly EggnogTraceStep[] {
  const stepLimit = validateDpInputs(capacities, targetLiters, maxSteps);
  const totalContainers = capacities.length;
  // Unfrozen Float64Array keeps DP counts exact up to Number.MAX_SAFE_INTEGER (2^53 - 1).
  const dp = new Float64Array((totalContainers + 1) * (targetLiters + 1));
  dp[0] = 1;
  const sampled = sampleTraceIndices(totalContainers + 1, stepLimit);
  const steps: EggnogTraceStep[] = [];
  let cursor = 0;
  if (sampled[cursor] === 0) {
    steps.push(makeTraceStep(0, 0, totalContainers, null, targetLiters, dp));
    cursor += 1;
  }
  for (let i = 0; i < totalContainers; i += 1) {
    const addedCapacity = capacities[i]!;
    applyContainer(dp, i, addedCapacity, targetLiters);
    if (sampled[cursor] === i + 1) {
      steps.push(makeTraceStep(steps.length, i + 1, totalContainers, addedCapacity, targetLiters, dp));
      cursor += 1;
    }
  }
  return Object.freeze(steps);
}
