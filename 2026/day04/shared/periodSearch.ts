import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { DamagedBarcode } from './barcode';
import {
  extractKnownPositions,
  findMinimumPeriod,
  findPeriodConflict,
  type KnownPositions,
} from './periodScan';
import {
  DEFAULT_MAX_TRACE_STEPS,
  PATTERN_PREVIEW_LIMIT,
  type PeriodConflict,
  type PeriodProbeStep,
} from './types';

export {
  extractKnownPositions,
  findMinimumPeriod,
  findPeriodConflict,
  type KnownPositions,
};

/** Strips all whitespace from raw puzzle input and parses one giant `DamagedBarcode`. */
export function parseConcatenatedBarcode(input: string): DamagedBarcode {
  return DamagedBarcode.parse(input.replace(/\s+/g, ''));
}

function buildProbeStep(
  stepIndex: number,
  period: number,
  barcode: DamagedBarcode,
  knownCount: number,
  conflict: PeriodConflict | null,
): PeriodProbeStep {
  let patternPreview: string | null = null;
  if (conflict === null) {
    const pattern = barcode.buildPattern(period);
    patternPreview =
      pattern.length > PATTERN_PREVIEW_LIMIT
        ? `${pattern.slice(0, PATTERN_PREVIEW_LIMIT)}…`
        : pattern;
  }
  return Object.freeze({
    stepIndex,
    period,
    barcodeLength: barcode.length,
    knownCount,
    valid: conflict === null,
    conflict,
    patternPreview,
  });
}

/** Solves AoC 2026 Day 4 Part 2 by finding the minimum period of the concatenated barcode. */
export class GiantBarcodeSolver
  implements Required<PuzzleSolver<string, string, PeriodProbeStep>>
{
  parse(raw: string): string {
    return raw;
  }

  solve(input: string): string {
    const barcode = parseConcatenatedBarcode(input);
    return String(findMinimumPeriod(barcode.raw));
  }

  trace(input: string, options?: TraceOptions): readonly PeriodProbeStep[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const barcode = parseConcatenatedBarcode(input);
    const known = extractKnownPositions(barcode.raw);
    const minPeriod = findMinimumPeriod(barcode.raw);
    const sampled = sampleTraceIndices(minPeriod, maxSteps);
    const stamp = new Int32Array(barcode.length);
    const seenColor = new Uint8Array(barcode.length);
    const seenIndex = new Int32Array(barcode.length);

    const steps: PeriodProbeStep[] = [];
    for (let i = 0; i < sampled.length; i += 1) {
      const period = sampled[i]! + 1;
      const conflict = findPeriodConflict(known, period, stamp, seenColor, seenIndex);
      steps.push(buildProbeStep(i, period, barcode, known.indices.length, conflict));
    }
    return Object.freeze(steps);
  }
}
