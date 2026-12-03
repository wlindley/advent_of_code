export {
  isWaypointColor,
  parseWaypointColor,
  WAYPOINT_COLOR_META,
  WAYPOINT_COLORS,
  type WaypointColor,
  type WaypointColorMeta,
} from './colors';
export { WaypointProgram } from './program';
export {
  DEFAULT_MAX_TRACE_STEPS,
  FORWARD_NEXT_COLOR_RULE,
  ForwardNextColorRule,
  simulateRobot,
  traceRobot,
  type MotionRule,
  type RobotTraceFrame,
  type StepTransition,
} from './simulation';
export { CANONICAL_RAINBOW_TRACK, WaypointTrack } from './track';
