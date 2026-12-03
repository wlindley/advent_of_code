import { PART2_DISTANCE_LIMIT, assertPositiveInt, type ChronalMode, type ChronalTraceFrame, type CoordinateField } from './types';
import { computeVoronoiAnalysis, countSafeRegionSize, traceSafeRegion, traceVoronoi } from './voronoi';

export interface ChronalPolicy {
  readonly id: ChronalMode;
  readonly label: string;
  solve(field: CoordinateField): number;
  trace(field: CoordinateField, maxSteps: number): readonly ChronalTraceFrame[];
}

function solveLargestFiniteArea(field: CoordinateField): number {
  return computeVoronoiAnalysis(field).largestFiniteArea;
}

/** Part 1 policy: find the largest non-infinite Manhattan Voronoi territory area. */
export const LARGEST_FINITE_AREA_POLICY: ChronalPolicy = Object.freeze({
  id: 'voronoi',
  label: 'Largest Finite Area',
  solve: solveLargestFiniteArea,
  trace: traceVoronoi,
});

class SafeRegionPolicy implements ChronalPolicy {
  readonly id = 'safe-region' as const;
  readonly label: string;
  private readonly limit: number;

  constructor(limit: number) {
    this.limit = assertPositiveInt(limit, 'limit');
    this.label = `Safe Region (< ${this.limit.toLocaleString()})`;
    Object.freeze(this);
  }

  solve(field: CoordinateField): number {
    return countSafeRegionSize(field, this.limit);
  }

  trace(field: CoordinateField, maxSteps: number): readonly ChronalTraceFrame[] {
    return traceSafeRegion(field, this.limit, maxSteps);
  }
}

/** Creates a safe-region policy counting cells with total Manhattan distance < limit. */
export function createSafeRegionPolicy(limit: number): ChronalPolicy {
  return new SafeRegionPolicy(limit);
}

/** Part 2 policy: count all coordinates with total Manhattan distance < 10,000. */
export const SAFE_REGION_10000_POLICY: ChronalPolicy = createSafeRegionPolicy(PART2_DISTANCE_LIMIT);
