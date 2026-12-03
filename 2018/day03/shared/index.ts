export { buildCoverageGrid, countOverlappingInches, findIntactClaimId, traceFabric } from './fabric';
export { parseFabricPlan } from './parser';
export { INTACT_CLAIM_POLICY, OVERLAP_AREA_POLICY, type FabricPolicy } from './policy';
export { FabricSolver } from './solver';
export {
  DEFAULT_MAX_TRACE_STEPS,
  EXAMPLE_CLAIMS_INPUT,
  EXAMPLE_PART1_ANSWER,
  EXAMPLE_PART2_ANSWER,
  FabricClaim,
  FabricCoverageMap,
  FabricPlan,
  type FabricMode,
  type FabricTraceFrame,
} from './types';
