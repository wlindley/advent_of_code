import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { computePairwisePaths } from './bfs';
import { parseDuctMap } from './parser';
import { solveHeldKarpTour } from './tsp';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type DuctMap,
  type DuctTourPolicy,
  type DuctTraceFrame,
  type PairwiseDistances,
} from './types';

export const OPEN_TOUR_POLICY: DuctTourPolicy = Object.freeze({
  mode: 'open-tour',
  label: 'Open Tour',
  returnToOrigin: false,
});

export const RETURN_TO_ORIGIN_POLICY: DuctTourPolicy = Object.freeze({
  mode: 'return-origin',
  label: 'Return to Origin',
  returnToOrigin: true,
});

interface StitchedPath {
  readonly fullPath: readonly number[];
  readonly legFrom: readonly number[];
  readonly legTo: readonly number[];
}

function stitchFullPath(
  map: DuctMap,
  pairwise: PairwiseDistances,
  order: readonly number[],
): StitchedPath {
  const startCell = map.pois[0]!.row * map.cols + map.pois[0]!.col;
  const fullPath: number[] = [startCell];
  const firstTarget = order.length > 1 ? order[1]! : 0;
  const legFrom: number[] = [0];
  const legTo: number[] = [firstTarget];

  for (let leg = 1; leg < order.length; leg += 1) {
    const fromId = order[leg - 1]!;
    const toId = order[leg]!;
    const segment = pairwise.paths[fromId]![toId]!;
    for (let i = 1; i < segment.length; i += 1) {
      fullPath.push(segment[i]!);
      legFrom.push(fromId);
      legTo.push(toId);
    }
  }
  return { fullPath: Object.freeze(fullPath), legFrom, legTo };
}

function buildCellToPoiMap(map: DuctMap): Map<number, number> {
  const lookup = new Map<number, number>();
  for (const poi of map.pois) {
    lookup.set(poi.row * map.cols + poi.col, poi.id);
  }
  return lookup;
}

function buildTraceFrames(
  map: DuctMap,
  totalSteps: number,
  order: readonly number[],
  stitched: StitchedPath,
  maxSteps: number,
): readonly DuctTraceFrame[] {
  const cellToPoi = buildCellToPoiMap(map);
  const sampled = sampleTraceIndices(stitched.fullPath.length, maxSteps);
  const visited = new Set<number>();
  const frames: DuctTraceFrame[] = [];
  let sampleCursor = 0;

  for (let step = 0; step < stitched.fullPath.length; step += 1) {
    const cell = stitched.fullPath[step]!;
    const poiId = cellToPoi.get(cell);
    if (poiId !== undefined) visited.add(poiId);
    if (sampleCursor < sampled.length && sampled[sampleCursor] === step) {
      frames.push(
        Object.freeze({
          stepIndex: step,
          totalSteps,
          robotCell: cell,
          visitedPoiIds: Object.freeze(Array.from(visited)),
          activeLegFrom: stitched.legFrom[step]!,
          activeLegTo: stitched.legTo[step]!,
          trailCells: Object.freeze(stitched.fullPath.slice(0, step + 1)),
          tourOrder: order,
        }),
      );
      sampleCursor += 1;
    }
  }
  return Object.freeze(frames);
}

/** Shared exact solver for AoC 2016 Day 24 parameterized by tour completion policy. */
export class DuctSpelunkingSolver implements PuzzleSolver<DuctMap, string, DuctTraceFrame> {
  readonly policy: DuctTourPolicy;

  constructor(policy: DuctTourPolicy) {
    this.policy = policy;
  }

  parse(raw: string): DuctMap {
    return parseDuctMap(raw);
  }

  solve(map: DuctMap): string {
    const pairwise = computePairwisePaths(map);
    const { totalSteps } = solveHeldKarpTour(pairwise.distances, this.policy.returnToOrigin);
    return String(totalSteps);
  }

  trace(map: DuctMap, options?: TraceOptions): readonly DuctTraceFrame[] {
    const maxSteps = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const pairwise = computePairwisePaths(map);
    const { totalSteps, order } = solveHeldKarpTour(
      pairwise.distances,
      this.policy.returnToOrigin,
    );
    const stitched = stitchFullPath(map, pairwise, order);
    return buildTraceFrames(map, totalSteps, order, stitched, maxSteps);
  }
}
