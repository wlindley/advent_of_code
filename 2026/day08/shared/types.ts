/** Immutable input specification for 2026 Day 8 ("Word Pass"). */
export interface WordPassSpec {
  readonly seed: string;
  readonly passwordStart: bigint;
  readonly passwordLength: bigint;
}

/** Single backward step mapping a 1-based target position onto its earlier source position. */
export interface BackstepHop {
  readonly pos: bigint;
  readonly step: bigint;
  readonly bandStart: bigint;
  readonly bandEnd: bigint;
  readonly sourceStart: bigint;
  readonly sourceEnd: bigint;
  readonly parentPos: bigint;
}

/** Complete backward trace resolving one 1-based position back to a seed index. */
export interface PositionLineage {
  readonly targetPos: bigint;
  readonly seedIndex: number;
  readonly char: string;
  readonly hops: readonly BackstepHop[];
}

/** Sampled character resolution snapshot for interactive UI playback. */
export interface WordPassTraceStep {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly charIndex: number;
  readonly totalChars: number;
  readonly seed: string;
  readonly lineage: PositionLineage;
  readonly passwordSoFar: string;
}
