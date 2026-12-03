export const DEFAULT_MAX_TRACE_STEPS = 120;
export const EXAMPLE_CALIBRATION_INPUT = '+1\n-2\n+3\n+1';
export const EXAMPLE_PART1_ANSWER = '3';
export const EXAMPLE_PART2_ANSWER = '2';

/** Immutable sequence of integer frequency adjustments with dynamic net drift. */
export class FrequencyDrift {
  readonly deltas: readonly number[];

  constructor(deltas: readonly number[]) {
    if (deltas.length === 0) {
      throw new RangeError('FrequencyDrift requires at least one delta');
    }
    for (let i = 0; i < deltas.length; i += 1) {
      const value = deltas[i]!;
      if (!Number.isSafeInteger(value)) {
        throw new RangeError(`Frequency delta at index ${i} must be a safe integer`);
      }
    }
    this.deltas = Object.freeze([...deltas]);
    Object.freeze(this);
  }

  /** Number of adjustments in a single calibration cycle. */
  get length(): number {
    return this.deltas.length;
  }

  /** Net frequency change across one complete cycle (computed on demand). */
  get netDrift(): number {
    let total = 0;
    for (let i = 0; i < this.deltas.length; i += 1) {
      total += this.deltas[i]!;
    }
    return total;
  }
}

export interface CalibrationTraceFrame {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly cycle: number;
  readonly deltaIndex: number;
  readonly delta: number;
  readonly frequency: number;
  readonly repeated: boolean;
  readonly history: readonly number[];
}

export interface CalibrationFrameInput {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly cycle: number;
  readonly deltaIndex: number;
  readonly delta: number;
  readonly frequency: number;
  readonly repeated: boolean;
  readonly history: readonly number[];
}

/** Creates an immutable trace frame snapshot with a frozen history window. */
export function createCalibrationTraceFrame(input: CalibrationFrameInput): CalibrationTraceFrame {
  return Object.freeze({
    stepIndex: input.stepIndex,
    totalSteps: input.totalSteps,
    cycle: input.cycle,
    deltaIndex: input.deltaIndex,
    delta: input.delta,
    frequency: input.frequency,
    repeated: input.repeated,
    history: Object.freeze([...input.history]),
  });
}
