/** Default eggnog volume target in liters for Advent of Code 2015 Day 17. */
export const TARGET_EGGNOG_LITERS = 150;

/** Default cap on sampled DP progression frames returned by trace(). */
export const DEFAULT_MAX_TRACE_STEPS = 100;

/** Aggregated 2D subset-sum DP state at a specific container-count checkpoint. */
export interface SubsetSumSnapshot {
  readonly totalWays: number;
  readonly minContainerCount: number | null;
  readonly minContainerWays: number;
  readonly waysByCount: readonly number[];
  readonly waysByVolume: readonly number[];
}

/** Strategy extracting either Part 1 (all combinations) or Part 2 (minimum-container combinations). */
export interface ContainerCountingPolicy {
  readonly mode: 'part1' | 'part2';
  readonly label: string;
  extractAnswer(snapshot: SubsetSumSnapshot): number;
}

/** One sampled snapshot along the container-by-container 2D DP pass. */
export interface EggnogTraceStep {
  readonly stepIndex: number;
  readonly containersProcessed: number;
  readonly totalContainers: number;
  readonly addedCapacity: number | null;
  readonly targetLiters: number;
  readonly snapshot: SubsetSumSnapshot;
}
