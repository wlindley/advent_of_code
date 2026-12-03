import { countOverlappingInches, findIntactClaimId, traceFabric } from './fabric';
import type { FabricMode, FabricPlan, FabricTraceFrame } from './types';

export interface FabricPolicy {
  readonly id: FabricMode;
  readonly label: string;
  solve(plan: FabricPlan): number;
  trace(plan: FabricPlan, maxSteps: number): readonly FabricTraceFrame[];
}

function traceOverlapArea(plan: FabricPlan, maxSteps: number): readonly FabricTraceFrame[] {
  return traceFabric(plan, 'overlap-area', maxSteps);
}

function traceIntactClaim(plan: FabricPlan, maxSteps: number): readonly FabricTraceFrame[] {
  return traceFabric(plan, 'intact-claim', maxSteps);
}

/** Part 1 policy: count total square inches covered by two or more claims. */
export const OVERLAP_AREA_POLICY: FabricPolicy = Object.freeze({
  id: 'overlap-area',
  label: 'Overlap Area',
  solve: countOverlappingInches,
  trace: traceOverlapArea,
});

/** Part 2 policy: locate the unique claim ID with zero overlapping square inches. */
export const INTACT_CLAIM_POLICY: FabricPolicy = Object.freeze({
  id: 'intact-claim',
  label: 'Intact Claim',
  solve: findIntactClaimId,
  trace: traceIntactClaim,
});
