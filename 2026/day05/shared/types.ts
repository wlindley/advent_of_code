export type MicrowaveButtonKind =
  | 'append'
  | 'multiply'
  | 'divide'
  | 'replace'
  | 'octal'
  | 'backspace';

/** Polymorphic microwave button transforming a non-negative displayed BigInt value. */
export interface MicrowaveButton {
  readonly kind: MicrowaveButtonKind;
  readonly label: string;
  apply(value: bigint): bigint;
}

/** One button transition along a shortest press sequence from the initial display. */
export interface PathStep {
  readonly buttonLabel: string;
  readonly before: bigint;
  readonly after: bigint;
}

/** First-discovery BFS record for a reachable microwave display value. */
export interface ReachableEntry {
  readonly value: bigint;
  readonly depth: number;
  readonly parent: bigint | null;
  readonly buttonLabel: string | null;
}

/** Read-only snapshot of a sampled discovery step for UI playback. */
export interface MicrowaveTraceStep {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly depth: number;
  readonly maxPresses: number;
  readonly buttonLabels: readonly string[];
  readonly activeButtonLabel: string | null;
  readonly sourceValue: bigint | null;
  readonly discoveredValue: bigint;
  readonly discoveredCount: number;
  readonly runningSum: bigint;
  readonly levelCounts: readonly number[];
  readonly path: readonly PathStep[];
}
