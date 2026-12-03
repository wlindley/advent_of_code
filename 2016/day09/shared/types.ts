/** Supported decompression versions for AoC 2016 Day 9. */
export type DecompressionMode = 'v1' | 'v2';

/** Strategy governing whether marker payloads are measured flat (v1) or recursively (v2). */
export interface DecompressionPolicy {
  readonly mode: DecompressionMode;
  readonly recursive: boolean;
}

/** Parsed `(AxB)` marker bounds within a compressed stream slice. */
export interface ParsedMarker {
  readonly spanLength: number;
  readonly repeatCount: number;
  readonly tokenEnd: number;
  readonly payloadEnd: number;
}

/** Classification of a top-level segment in the compressed stream. */
export type DecompressionSegmentKind = 'literal' | 'marker';

/** Sampled trace snapshot emitted by `DecompressionSolver.trace`. */
export interface DecompressionTraceFrame {
  readonly step: number;
  readonly totalEvents: number;
  readonly kind: DecompressionSegmentKind;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly token: string;
  readonly payloadPreview: string;
  readonly spanLength: number;
  readonly repeatCount: number;
  readonly innerLength: bigint;
  readonly contribution: bigint;
  readonly lengthSoFar: bigint;
}

/** Upper bound on sampled visualization trace frames to keep browser rendering responsive. */
export const DEFAULT_MAX_TRACE_STEPS = 500;
