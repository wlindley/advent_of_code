export const DEFAULT_DANCER_COUNT = 16;
export const DEFAULT_MAX_TRACE_STEPS = 32;
export const BILLION_DANCES = 1_000_000_000;

export type DanceMode = 'single-dance' | 'billion-dances';

export type DanceMove =
  | { readonly kind: 'spin'; readonly size: number }
  | { readonly kind: 'exchange'; readonly posA: number; readonly posB: number }
  | { readonly kind: 'partner'; readonly nameA: number; readonly nameB: number };

export interface CompiledDance {
  readonly count: number;
  readonly posPerm: Uint8Array;
  readonly namePerm: Uint8Array;
}

export interface DanceTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: DanceMode;
  readonly lineup: string;
  readonly highlightIndices: readonly number[];
  readonly actionLabel: string;
  readonly summary: string;
}
