import { sampleTraceIndices } from '../../../shared/core';
import { buildCaveRegionGrid, CaveRegionGrid } from './geology';
import { findFastestRescue } from './pathfinder';
import { CaveSpec, type MazeMode, type RescueStep } from './types';

export interface MazeTraceFrame {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly mode: MazeMode;
  readonly scanRow: number;
  readonly runningRisk: number;
  readonly activeStep: RescueStep | null;
  readonly pathSteps: readonly RescueStep[];
  readonly grid: CaveRegionGrid;
}

/** Polymorphic puzzle policy shared across Part 1 (risk) and Part 2 (fastest rescue). */
export interface MazePolicy {
  readonly mode: MazeMode;
  readonly label: string;
  solve(spec: CaveSpec): number;
  trace(spec: CaveSpec, maxSteps: number): readonly MazeTraceFrame[];
}

function buildRowRiskPrefix(grid: CaveRegionGrid): readonly number[] {
  const types = grid.extractTypesCopy();
  const rowTotals: number[] = [];
  let sum = 0;
  for (let y = 0; y <= grid.spec.targetY; y += 1) {
    const rowOffset = y * grid.width;
    for (let x = 0; x <= grid.spec.targetX; x += 1) {
      sum += types[rowOffset + x]!;
    }
    rowTotals.push(sum);
  }
  return rowTotals;
}

function traceRiskLevel(spec: CaveSpec, maxSteps: number): readonly MazeTraceFrame[] {
  const grid = buildCaveRegionGrid(spec, spec.targetX + 1, spec.targetY + 1);
  const rowTotals = buildRowRiskPrefix(grid);
  const sampled = sampleTraceIndices(rowTotals.length, maxSteps);
  const frames: MazeTraceFrame[] = [];
  const emptySteps: readonly RescueStep[] = Object.freeze([]);
  for (let i = 0; i < sampled.length; i += 1) {
    const row = sampled[i]!;
    frames.push(
      Object.freeze({
        stepIndex: i,
        totalSteps: sampled.length,
        mode: 'risk-level',
        scanRow: row,
        runningRisk: rowTotals[row]!,
        activeStep: null,
        pathSteps: emptySteps,
        grid,
      }),
    );
  }
  return Object.freeze(frames);
}

function traceFastestRescue(spec: CaveSpec, maxSteps: number): readonly MazeTraceFrame[] {
  const result = findFastestRescue(spec);
  const targetRisk = result.grid.computeTargetRiskLevel();
  const sampled = sampleTraceIndices(result.steps.length, maxSteps);
  const frames: MazeTraceFrame[] = [];
  for (let i = 0; i < sampled.length; i += 1) {
    const idx = sampled[i]!;
    const activeStep = result.steps[idx]!;
    frames.push(
      Object.freeze({
        stepIndex: i,
        totalSteps: sampled.length,
        mode: 'fastest-rescue',
        scanRow: spec.targetY,
        runningRisk: targetRisk,
        activeStep,
        pathSteps: Object.freeze(result.steps.slice(0, idx + 1)),
        grid: result.grid,
      }),
    );
  }
  return Object.freeze(frames);
}

/** Part 1 policy: sum geological risk levels in `[0, targetX] x [0, targetY]`. */
export const RISK_LEVEL_POLICY: MazePolicy = Object.freeze<MazePolicy>({
  mode: 'risk-level',
  label: 'Target Risk Level',
  solve: (spec) => buildCaveRegionGrid(spec, spec.targetX + 1, spec.targetY + 1).computeTargetRiskLevel(),
  trace: traceRiskLevel,
});

/** Part 2 policy: shortest rescue time in minutes from `(0,0,Torch)` to `(target,Torch)`. */
export const FASTEST_RESCUE_POLICY: MazePolicy = Object.freeze<MazePolicy>({
  mode: 'fastest-rescue',
  label: 'Fastest Rescue (A*)',
  solve: (spec) => findFastestRescue(spec).minutes,
  trace: traceFastestRescue,
});
