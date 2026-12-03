export {
  DEFAULT_MAX_TRACE_STEPS,
  MAX_PREVIEW_GRID_SIZE,
  PART1_ITERATIONS,
  PART2_ITERATIONS,
  START_PATTERN,
  type FractalMode,
  type FractalTraceFrame,
  type PixelGrid,
  type RuleBook,
} from './types';
export { d4Orientations, parsePatternMask, parseRuleBook } from './parser';
export {
  countLitAfterIterations,
  createInitialGrid,
  enhanceGrid,
  expand3x3ThreeSteps,
  FractalArtSolver,
  ITER_18_POLICY,
  ITER_5_POLICY,
  type FractalPolicy,
} from './fractal';
