export {
  DEFAULT_MAX_TRACE_STEPS,
  EXAMPLE_LICENSE_INPUT,
  EXAMPLE_PART1_ANSWER,
  EXAMPLE_PART2_ANSWER,
  LicenseNode,
  LicenseTree,
  type LicenseMode,
  type LicenseNodeInit,
  type LicenseTraceFrame,
} from './types';
export { parseLicenseTokens, parseLicenseTree } from './parser';
export {
  collectPostOrderNodes,
  computeMetadataSum,
  computeNodeValues,
  traceLicenseEvaluation,
  type MetadataSumResult,
  type NodeValueResult,
} from './evaluator';
export { METADATA_SUM_POLICY, ROOT_VALUE_POLICY, type LicensePolicy } from './policy';
export { MemoryManeuverSolver } from './solver';
