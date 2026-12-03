export const NODE_CLEAN = 0;
export const NODE_WEAKENED = 1;
export const NODE_INFECTED = 2;
export const NODE_FLAGGED = 3;

export const PART1_BURSTS = 10_000;
export const PART2_BURSTS = 10_000_000;
export const DEFAULT_INITIAL_SIDE = 512;
export const DEFAULT_MAX_TRACE_STEPS = 48;
export const MAX_TRACE_VIEWPORT = 81;

export type VirusMode = 'classic' | 'evolved';

export interface InfectedOffset {
  readonly dr: number;
  readonly dc: number;
}

export interface VirusGridInput {
  readonly rows: number;
  readonly cols: number;
  readonly infectedOffsets: readonly InfectedOffset[];
}

export interface VirusTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: VirusMode;
  readonly burst: number;
  readonly totalBursts: number;
  readonly infectionsSoFar: number;
  readonly carrierDr: number;
  readonly carrierDc: number;
  readonly carrierDir: number;
  readonly viewHalfSpan: number;
  readonly viewSide: number;
  readonly viewCells: Uint8Array;
  readonly summary: string;
}
