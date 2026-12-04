import {
  modPowBigInt,
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { assertPositiveSafeInt, parseGridCoordinate } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  INITIAL_CODE,
  MODULUS,
  MULTIPLIER,
  type CodeComputation,
  type GridCoordinate,
  type WeatherCodeTraceFrame,
} from './types';

export { INITIAL_CODE, MODULUS, MULTIPLIER };

/** Computes 1-based Cantor diagonal index for `(row, col)`. */
export function cantorSequenceIndex(row: number, col: number): bigint {
  assertPositiveSafeInt(row, 'Row');
  assertPositiveSafeInt(col, 'Column');
  const diag = BigInt(row) + BigInt(col) - 1n;
  return ((diag - 1n) * diag) / 2n + BigInt(col);
}

/** Computes the weather machine code at `coord` in O(log(row + col)) via modular exponentiation. */
export function computeWeatherCode(coord: GridCoordinate): CodeComputation {
  const sequenceIndex = cantorSequenceIndex(coord.row, coord.col);
  const diagonal = BigInt(coord.row) + BigInt(coord.col) - 1n;
  const exponent = sequenceIndex - 1n;
  const code = (INITIAL_CODE * modPowBigInt(MULTIPLIER, exponent, MODULUS)) % MODULUS;
  return Object.freeze({ row: coord.row, col: coord.col, diagonal, sequenceIndex, exponent, code });
}

function makeInitialFrame(
  comp: CodeComputation,
  bitIndex: number,
  exponentBinary: string,
  note: string,
): WeatherCodeTraceFrame {
  return Object.freeze({
    step: 0, bitIndex, totalBits: exponentBinary.length, bitValue: 0, exponentBinary,
    accumulator: 1n, factor: MULTIPLIER, currentCode: INITIAL_CODE,
    row: comp.row, col: comp.col, diagonal: comp.diagonal, sequenceIndex: comp.sequenceIndex, note,
  });
}

function buildBitFrame(
  comp: CodeComputation,
  exponentBinary: string,
  bitIndex: number,
  bitValue: 0 | 1,
  acc: bigint,
  nextFactor: bigint,
): WeatherCodeTraceFrame {
  const currentCode = (INITIAL_CODE * acc) % MODULUS;
  const note = bitValue === 1
    ? `Bit ${bitIndex} = 1: multiply acc -> ${acc}, square factor -> ${nextFactor}`
    : `Bit ${bitIndex} = 0: keep acc = ${acc}, square factor -> ${nextFactor}`;
  return Object.freeze({
    step: bitIndex + 1, bitIndex, totalBits: exponentBinary.length, bitValue, exponentBinary,
    accumulator: acc, factor: nextFactor, currentCode,
    row: comp.row, col: comp.col, diagonal: comp.diagonal, sequenceIndex: comp.sequenceIndex, note,
  });
}

function buildExponentiationFrames(coord: GridCoordinate): readonly WeatherCodeTraceFrame[] {
  const comp = computeWeatherCode(coord);
  if (comp.exponent === 0n) {
    return Object.freeze([
      makeInitialFrame(comp, 0, '0', `Base case (1, 1): exponent = 0 -> initial code ${INITIAL_CODE}`),
    ]);
  }
  const exponentBinary = comp.exponent.toString(2);
  const initNote = `Initialize acc = 1, factor = ${MULTIPLIER} for exponent ${comp.exponent} (0b${exponentBinary})`;
  const frames: WeatherCodeTraceFrame[] = [makeInitialFrame(comp, -1, exponentBinary, initNote)];
  let acc = 1n;
  let factor = MULTIPLIER;
  let exp = comp.exponent;
  for (let bitIndex = 0; bitIndex < exponentBinary.length; bitIndex += 1) {
    const bitValue: 0 | 1 = (exp & 1n) === 1n ? 1 : 0;
    if (bitValue === 1) acc = (acc * factor) % MODULUS;
    const nextFactor = (factor * factor) % MODULUS;
    frames.push(buildBitFrame(comp, exponentBinary, bitIndex, bitValue, acc, nextFactor));
    factor = nextFactor;
    exp >>= 1n;
  }
  return Object.freeze(frames);
}

/** Emits binary-exponentiation trace frames for `coord`, bounded by `maxSteps`. */
export function traceWeatherCode(coord: GridCoordinate, maxSteps: number): readonly WeatherCodeTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, DEFAULT_MAX_TRACE_STEPS);
  const allFrames = buildExponentiationFrames(coord);
  return Object.freeze(sampleTraceIndices(allFrames.length, limit).map((idx) => allFrames[idx]!));
}

/** Shared AoC 2015 Day 25 weather machine code solver. */
export class WeatherMachineSolver
  implements Required<PuzzleSolver<GridCoordinate, string, WeatherCodeTraceFrame>>
{
  constructor() {
    Object.freeze(this);
  }

  /** Parses target `(row, col)` grid coordinates from manual prose. */
  parse(raw: string): GridCoordinate {
    return parseGridCoordinate(raw);
  }

  /** Formats the computed BigInt weather code as a decimal string. */
  formatAnswer(computation: CodeComputation): string {
    return computation.code.toString();
  }

  /** Solves for the weather machine code at `input`. */
  solve(input: GridCoordinate): string {
    return this.formatAnswer(computeWeatherCode(input));
  }

  /** Emits binary-exponentiation trace frames sampled up to `options.maxSteps`. */
  trace(input: GridCoordinate, options?: TraceOptions): readonly WeatherCodeTraceFrame[] {
    return traceWeatherCode(input, validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS));
  }
}
