export const GEN_A_FACTOR = 16807;
export const GEN_B_FACTOR = 48271;
export const GEN_MODULUS = 2147483647;
export const LOW_16_MASK = 0xffff;
export const DEFAULT_MAX_TRACE_STEPS = 32;

export type DuelMode = 'all-pairs' | 'filtered-pairs';

export interface GeneratorSeeds {
  readonly startA: number;
  readonly startB: number;
}

export interface DuelTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: DuelMode;
  readonly pairIndex: number;
  readonly totalPairs: number;
  readonly valueA: number;
  readonly valueB: number;
  readonly matched: boolean;
  readonly matchesSoFar: number;
  readonly summary: string;
}
