import type { PuzzleSolver, TraceOptions } from '../../../shared/core';
import { clusterConstellations, traceConstellations } from './constellations';
import { parsePoints } from './parser';
import { DEFAULT_MAX_TRACE_STEPS, type ConstellationTraceFrame, type Point4D } from './types';

/** Shared solver for 4D Manhattan constellation clustering (AoC 2018 Day 25). */
export class ConstellationSolver
  implements Required<PuzzleSolver<readonly Point4D[], string, ConstellationTraceFrame>>
{
  parse(raw: string): readonly Point4D[] {
    return parsePoints(raw);
  }

  solve(parsed: readonly Point4D[]): string {
    return String(clusterConstellations(parsed).count);
  }

  trace(parsed: readonly Point4D[], options?: TraceOptions): readonly ConstellationTraceFrame[] {
    const maxSteps = options?.maxSteps === undefined ? DEFAULT_MAX_TRACE_STEPS : options.maxSteps;
    return traceConstellations(parsed, maxSteps);
  }
}
