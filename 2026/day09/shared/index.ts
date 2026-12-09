export { computeBoardPrintTime, MainboardGrid, parseMainboard } from './board';
export { BoardConstraints, propagateLocalDegrees } from './constraints';
export {
  buildDeductionTrace,
  DEFAULT_MAX_TRACE_STEPS,
  LOCAL_DEGREE_POLICY,
  MainboardSolver,
  type MainboardDeductionPolicy,
} from './solver';
export {
  BASE_PRINT_TIME,
  EDGE_BLOCKED,
  EDGE_CONNECT,
  EDGE_UNKNOWN,
  isPipeChar,
  MASK_TO_PIPE,
  PIPE_MASK,
  tilePrintTime,
  type DeducedCell,
  type DeductionResult,
  type DeductionWave,
  type EdgeState,
  type MainboardTraceStep,
  type PipeChar,
  type TileChar,
} from './types';
