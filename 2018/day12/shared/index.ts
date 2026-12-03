export { evolveGenerations, stepGeneration, traceEvolution } from './automaton';
export { parseTunnelConfig } from './parser';
export {
  FIFTY_BILLION_GENERATIONS_POLICY,
  TWENTY_GENERATIONS_POLICY,
  type SustainabilityPolicy,
} from './policy';
export { SubterraneanSolver } from './solver';
export {
  DEFAULT_MAX_TRACE_STEPS,
  HISTORY_WINDOW_ROWS,
  PotGeneration,
  TunnelConfig,
  type CycleDetection,
  type EvolutionResult,
  type GardenTraceFrame,
  type SustainabilityMode,
} from './types';
