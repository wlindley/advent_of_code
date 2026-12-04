/** Initial weather machine code at grid position (1, 1). */
export const INITIAL_CODE = 20151125n;

/** Linear congruential multiplier applied between consecutive diagonal entries. */
export const MULTIPLIER = 252533n;

/** Prime modulus for the weather machine code generator. */
export const MODULUS = 33554393n;

/** Default maximum number of frames emitted by `traceWeatherCode`. */
export const DEFAULT_MAX_TRACE_STEPS = 200;

/** 1-based `(row, col)` target coordinate in the Cantor diagonal code table. */
export interface GridCoordinate {
  readonly row: number;
  readonly col: number;
}

/** Complete analytical computation result for a weather machine coordinate. */
export interface CodeComputation {
  readonly row: number;
  readonly col: number;
  readonly diagonal: bigint;
  readonly sequenceIndex: bigint;
  readonly exponent: bigint;
  readonly code: bigint;
}

/** Single binary-exponentiation trace frame for `WeatherMachineVisualizer`. */
export interface WeatherCodeTraceFrame {
  readonly step: number;
  readonly bitIndex: number;
  readonly totalBits: number;
  readonly bitValue: 0 | 1;
  readonly exponentBinary: string;
  readonly accumulator: bigint;
  readonly factor: bigint;
  readonly currentCode: bigint;
  readonly row: number;
  readonly col: number;
  readonly diagonal: bigint;
  readonly sequenceIndex: bigint;
  readonly note: string;
}
