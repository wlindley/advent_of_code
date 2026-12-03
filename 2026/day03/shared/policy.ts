import { sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import {
  collectAnyRotationSquares,
  collectAxisAlignedSquares,
  countAnyRotationSquares,
  countAxisAlignedSquares,
} from './squares';
import type { ForestGrid, TreeSquare } from './types';

export const DEFAULT_MAX_TRACE_STEPS = 500;

/** Polymorphic shape-detection strategy so Part 2 can plug in rotated or alternate shapes cleanly. */
export interface ForestShapePolicy {
  readonly id: string;
  readonly label: string;
  count(grid: ForestGrid): number;
  findSampleSquares(grid: ForestGrid, maxSquares: number): readonly TreeSquare[];
}

/** Part 1 policy: axis-aligned four-tree squares. */
export class AxisAlignedSquarePolicy implements ForestShapePolicy {
  readonly id = 'axis-aligned-square';
  readonly label = 'Axis-Aligned Squares';

  count(grid: ForestGrid): number {
    return countAxisAlignedSquares(grid);
  }

  findSampleSquares(grid: ForestGrid, maxSquares: number): readonly TreeSquare[] {
    return collectAxisAlignedSquares(grid, maxSquares);
  }
}

export const AXIS_ALIGNED_SQUARE_POLICY: ForestShapePolicy = Object.freeze(
  new AxisAlignedSquarePolicy(),
);

/** Part 2 policy: four-tree lattice squares at any rotation. */
export class AnyRotationSquarePolicy implements ForestShapePolicy {
  readonly id = 'any-rotation-square';
  readonly label = 'All Rotated Squares';

  count(grid: ForestGrid): number {
    return countAnyRotationSquares(grid);
  }

  findSampleSquares(grid: ForestGrid, maxSquares: number): readonly TreeSquare[] {
    return collectAnyRotationSquares(grid, maxSquares);
  }
}

export const ANY_ROTATION_SQUARE_POLICY: ForestShapePolicy = Object.freeze(
  new AnyRotationSquarePolicy(),
);

export interface ForestTraceFrame {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly discoveredCount: number;
  readonly totalSquares: number;
  readonly activeSquare: TreeSquare | null;
  readonly recentSquares: readonly TreeSquare[];
}

function buildEmptyFrame(): ForestTraceFrame {
  return Object.freeze({
    stepIndex: 0,
    totalSteps: 1,
    discoveredCount: 0,
    totalSquares: 0,
    activeSquare: null,
    recentSquares: Object.freeze([]),
  });
}

function buildStepFrame(
  stepIndex: number,
  totalSteps: number,
  sqIdx: number,
  sampleCount: number,
  totalSquares: number,
  squares: readonly TreeSquare[],
): ForestTraceFrame {
  const discoveredCount =
    sampleCount === totalSquares
      ? sqIdx + 1
      : Math.round(((sqIdx + 1) * totalSquares) / sampleCount);
  return Object.freeze({
    stepIndex,
    totalSteps,
    discoveredCount,
    totalSquares,
    activeSquare: squares[sqIdx]!,
    recentSquares: Object.freeze(squares.slice(0, sqIdx + 1)),
  });
}

/** Produces a bounded sequence of detection frames for smooth Canvas playback. */
export function traceForestDetection(
  grid: ForestGrid,
  policy: ForestShapePolicy,
  maxSteps: number,
): readonly ForestTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, maxSteps);
  const totalSquares = policy.count(grid);
  if (totalSquares === 0) {
    return Object.freeze([buildEmptyFrame()]);
  }
  const squares = policy.findSampleSquares(grid, limit);
  const indices = sampleTraceIndices(squares.length, limit);
  const frames: ForestTraceFrame[] = [];
  for (let i = 0; i < indices.length; i += 1) {
    frames.push(
      buildStepFrame(i, indices.length, indices[i]!, squares.length, totalSquares, squares),
    );
  }
  return Object.freeze(frames);
}
