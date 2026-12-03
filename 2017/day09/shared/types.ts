export const DEFAULT_MAX_TRACE_STEPS = 48;
export const STREAM_WINDOW_CHARS = 48;

export type StreamMode = 'group-score' | 'garbage-chars';

export type CharKind =
  | 'group-open'
  | 'group-close'
  | 'separator'
  | 'garbage-delim'
  | 'garbage-char'
  | 'escape'
  | 'canceled';

export interface StreamToken {
  readonly index: number;
  readonly char: string;
  readonly kind: CharKind;
}

export interface StreamAnalysis {
  readonly totalScore: number;
  readonly groupCount: number;
  readonly garbageCount: number;
  readonly canceledCount: number;
  readonly maxDepth: number;
}

export interface StreamTraceFrame {
  readonly step: number;
  readonly totalSteps: number;
  readonly mode: StreamMode;
  readonly cursor: number;
  readonly streamLength: number;
  readonly depth: number;
  readonly inGarbage: boolean;
  readonly totalScore: number;
  readonly groupCount: number;
  readonly garbageCount: number;
  readonly canceledCount: number;
  readonly windowTokens: readonly StreamToken[];
  readonly summary: string;
}
