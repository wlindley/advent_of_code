export const DEFAULT_MAX_TRACE_STEPS = 500;

export type SignalMode = 'most-common' | 'least-common';

export interface FrequencyEntry {
  readonly char: string;
  readonly count: number;
}

export interface ColumnSelectionPolicy {
  readonly mode: SignalMode;
  compareEntries(a: FrequencyEntry, b: FrequencyEntry): number;
}

export interface SignalTraceFrame {
  readonly step: number;
  readonly totalColumns: number;
  readonly columnIndex: number;
  readonly selectedChar: string;
  readonly selectedCount: number;
  readonly totalSamples: number;
  readonly rankedEntries: readonly FrequencyEntry[];
  readonly decodedSoFar: string;
}
