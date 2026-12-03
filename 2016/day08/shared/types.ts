/** Supported readout modes for the 2016 Day 8 tiny LCD screen solver. */
export type DisplayMode = 'lit-count' | 'decode-code';

/** Parsed instruction targeting a tiny LCD display grid. */
export type ScreenInstruction =
  | { readonly kind: 'rect'; readonly width: number; readonly height: number }
  | { readonly kind: 'rotate-row'; readonly row: number; readonly amount: number }
  | { readonly kind: 'rotate-column'; readonly column: number; readonly amount: number };

/** Snapshot of an executed screen buffer passed to a readout policy. */
export interface DisplayScreen {
  readonly width: number;
  readonly height: number;
  readonly pixels: Uint8Array;
}

/** Policy converting a final LCD pixel buffer into a Part 1 or Part 2 answer. */
export interface DisplayReadoutPolicy<TAnswer> {
  readonly mode: DisplayMode;
  read(screen: DisplayScreen): TAnswer;
}

/** Sampled execution frame emitted by `TwoFactorDisplaySolver.trace`. */
export interface DisplayTraceFrame {
  readonly step: number;
  readonly totalInstructions: number;
  readonly instruction: ScreenInstruction | null;
  readonly rows: readonly string[];
  readonly litCount: number;
  readonly decodedPreview: string | null;
}

/** Production AoC 2016 Day 8 LCD width in pixels. */
export const DEFAULT_DISPLAY_WIDTH = 50;

/** Production AoC 2016 Day 8 LCD height in pixels. */
export const DEFAULT_DISPLAY_HEIGHT = 6;

/** Upper bound on sampled visualization trace frames to keep browser rendering responsive. */
export const DEFAULT_MAX_TRACE_STEPS = 500;
