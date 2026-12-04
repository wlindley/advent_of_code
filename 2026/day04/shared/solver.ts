import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseBarcodes } from './barcode';
import { DEFAULT_MAX_TRACE_STEPS, type BarcodeTraceStep } from './types';

/** Solves AoC 2026 Day 4 Part 1 by summing minimum valid barcode periods. */
export class BarcodePeriodSolver
  implements Required<PuzzleSolver<string, string, BarcodeTraceStep>>
{
  parse(raw: string): string {
    return raw;
  }

  solve(input: string): string {
    const barcodes = parseBarcodes(input);
    let total = 0;
    for (const barcode of barcodes) {
      total += barcode.shortestProgram().minPeriod;
    }
    return String(total);
  }

  trace(input: string, options?: TraceOptions): readonly BarcodeTraceStep[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const barcodes = parseBarcodes(input);
    const sampled = sampleTraceIndices(barcodes.length, maxSteps);
    const steps: BarcodeTraceStep[] = [];
    let cumulativeInstructions = 0;
    let sampleCursor = 0;

    for (let i = 0; i < barcodes.length; i += 1) {
      const result = barcodes[i]!.shortestProgram();
      cumulativeInstructions += result.minPeriod;
      if (sampled[sampleCursor] === i) {
        steps.push(
          Object.freeze({
            stepIndex: steps.length,
            barcodeIndex: i,
            totalBarcodes: barcodes.length,
            result,
            cumulativeInstructions,
          }),
        );
        sampleCursor += 1;
      }
    }
    return Object.freeze(steps);
  }
}
