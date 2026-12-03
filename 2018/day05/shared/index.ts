export { parsePolymerChain } from './parser';
export { OPTIMIZE_POLYMER_POLICY, REACT_POLYMER_POLICY, type PolymerPolicy } from './policy';
export {
  findShortestPolymerAfterRemoval,
  reactPolymer,
  reactPolymerBytes,
  tracePolymerOptimization,
  tracePolymerReaction,
} from './polymer';
export { PolymerSolver } from './solver';
export {
  ALPHABET_SIZE,
  DEFAULT_MAX_TRACE_STEPS,
  EXAMPLE_PART1_ANSWER,
  EXAMPLE_PART2_ANSWER,
  EXAMPLE_POLYMER_INPUT,
  LOWER_A_CODE,
  POLARITY_XOR,
  PolymerChain,
  TAIL_PREVIEW_LIMIT,
  type PolymerOptimizationResult,
  type PolymerTraceFrame,
  type UnitRemovalTrial,
} from './types';
