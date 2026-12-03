export {
  DEFAULT_MAX_TRACE_STEPS,
  type TriangleCheck,
  type TriangleGroupingMode,
  type TriangleTraceFrame,
  type Triple,
} from './types';
export { parseSideRows } from './parser';
export {
  COLUMN_GROUPING_POLICY,
  ROW_GROUPING_POLICY,
  TrianglesSolver,
  evaluateTriangle,
  isValidTriangle,
  type TriangleGroupingPolicy,
} from './triangles';
