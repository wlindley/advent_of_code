export {
  FLAT_NEIGHBOR_MASKS,
  REC_INNER_MASKS,
  REC_OUTER_MASKS,
  REC_SAME_MASKS,
  findFirstRepeatedMask,
  popcount25,
  runRecursiveSimulation,
  stepFlatMask,
  stepRecursiveLevel,
  type RecursiveSimulationResult,
  type RecursiveSimulationSnapshot,
} from './automaton';
export { parseErisGrid } from './parser';
export {
  FLAT_REPEAT_POLICY,
  RECURSIVE_200_POLICY,
  createRecursivePolicy,
  type ErisPolicy,
} from './policy';
export { PlanetOfDiscordSolver } from './solver';
export {
  ALL_CELLS_MASK,
  CELL_COUNT,
  CENTER_CELL,
  CENTER_MASK,
  DEFAULT_MAX_TRACE_STEPS,
  EXAMPLE_ERIS_INPUT,
  EXAMPLE_PART1_ANSWER,
  EXAMPLE_PART2_10MIN_BUGS,
  ErisGrid,
  GRID_SIZE,
  PART2_MINUTES,
  type ErisLevelSlice,
  type ErisTraceFrame,
} from './types';
