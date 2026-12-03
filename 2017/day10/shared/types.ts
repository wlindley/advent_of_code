export const DEFAULT_MAX_TRACE_STEPS = 48;

export type KnotMode = 'single-round-product' | 'dense-knot-hash';

export interface KnotTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: KnotMode;
  readonly round: number;
  readonly totalRounds: number;
  readonly position: number;
  readonly skip: number;
  readonly activeLength: number | null;
  readonly ring: readonly number[];
  readonly denseHex: string | null;
  readonly answerPreview: string;
  readonly summary: string;
}
