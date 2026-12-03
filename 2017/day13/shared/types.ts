export const DEFAULT_MAX_TRACE_STEPS = 48;

export type FirewallMode = 'immediate-severity' | 'safe-delay';

export interface ScannerLayer {
  readonly depth: number;
  readonly range: number;
  readonly period: number;
}

export interface LayerSnapshot {
  readonly depth: number;
  readonly range: number;
  readonly scannerPos: number;
  readonly caughtHere: boolean;
}

export interface TripEvaluation {
  readonly delay: number;
  readonly caughtDepths: readonly number[];
  readonly severity: number;
  readonly isCaught: boolean;
}

export interface FirewallTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: FirewallMode;
  readonly delay: number;
  readonly picosecond: number;
  readonly packetDepth: number;
  readonly maxDepth: number;
  readonly layers: readonly LayerSnapshot[];
  readonly caughtSoFar: readonly number[];
  readonly severitySoFar: number;
  readonly summary: string;
}
