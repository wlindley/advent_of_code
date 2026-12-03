export {
  CELL_CHAR_BY_CODE,
  CELL_EAST,
  CELL_EMPTY,
  CELL_SOUTH,
  SeafloorMap,
  type SeafloorCell,
  type SeafloorStepResult,
  type SeafloorTraceFrame,
  type SimulationOptions,
  type SimulationResult,
  type StepMoveCounts,
} from './types';
export { EXAMPLE_PART1_ANSWER, EXAMPLE_SEAFLOOR_INPUT, parseSeafloorMap } from './parser';
export {
  DEFAULT_MAX_SIMULATION_STEPS,
  DEFAULT_MAX_TRACE_STEPS,
  simulateUntilDeadlock,
  stepSeafloor,
  traceSeafloorSimulation,
} from './simulator';
