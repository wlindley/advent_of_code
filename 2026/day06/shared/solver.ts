import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseWiringManual } from './parser';
import type { GridCoord, LightGraph, PlacementPhase, UnfoldTraceStep } from './types';
import { unfoldSquareGrid, type UnfoldedLightGrid } from './unfold';

export const DEFAULT_MAX_TRACE_STEPS = 140;

/** Polymorphic policy evaluating a geometric query and visual highlight set on the unfolded grid. */
export interface AirfieldGridPolicy {
  readonly metricLabel: string;
  evaluate(grid: UnfoldedLightGrid): string;
  highlightCoords(grid: UnfoldedLightGrid): readonly GridCoord[];
}

/** Part 1 policy: identify and highlight the exact middle light of an odd square grid. */
export const CENTER_LIGHT_POLICY: AirfieldGridPolicy = Object.freeze({
  metricLabel: 'Center Light ID',
  evaluate: (grid: UnfoldedLightGrid): string => grid.centerId,
  highlightCoords: (grid: UnfoldedLightGrid): readonly GridCoord[] => {
    const mid = (grid.side - 1) >> 1;
    return Object.freeze([Object.freeze({ row: mid, col: mid })]);
  },
});

function classifyPhase(row: number, col: number): PlacementPhase {
  if (row === 0 && col === 0) return 'corner';
  if (row === 0) return 'top-edge';
  if (col === 0) return 'left-edge';
  return 'interior';
}

/** Policy-driven solver that unfolds an airfield wiring manual into a square grid. */
export class AirfieldGridSolver
  implements Required<PuzzleSolver<LightGraph, string, UnfoldTraceStep>>
{
  private readonly policy: AirfieldGridPolicy;

  constructor(policy: AirfieldGridPolicy) {
    this.policy = policy;
    Object.freeze(this);
  }

  parse(raw: string): LightGraph {
    return parseWiringManual(raw);
  }

  unfold(graph: LightGraph): UnfoldedLightGrid {
    return unfoldSquareGrid(graph);
  }

  solve(graph: LightGraph): string {
    return this.policy.evaluate(unfoldSquareGrid(graph));
  }

  trace(graph: LightGraph, options?: TraceOptions): readonly UnfoldTraceStep[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const grid = unfoldSquareGrid(graph);
    const answer = this.policy.evaluate(grid);
    const sampled = sampleTraceIndices(grid.size, maxSteps);
    const steps: UnfoldTraceStep[] = [];

    for (let i = 0; i < sampled.length; i += 1) {
      const idx = sampled[i]!;
      const row = Math.floor(idx / grid.side);
      const col = idx % grid.side;
      steps.push(
        Object.freeze({
          stepIndex: i,
          totalSteps: sampled.length,
          side: grid.side,
          placedCount: idx + 1,
          totalLights: grid.size,
          activeLightId: grid.at(row, col),
          activeRow: row,
          activeCol: col,
          phase: classifyPhase(row, col),
          answerSoFar: idx + 1 === grid.size ? answer : '...',
        }),
      );
    }

    return Object.freeze(steps);
  }
}
