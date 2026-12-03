export { parseVirusGrid } from './parser';
export {
  DEFAULT_INITIAL_SIDE,
  DEFAULT_MAX_TRACE_STEPS,
  MAX_TRACE_VIEWPORT,
  NODE_CLEAN,
  NODE_FLAGGED,
  NODE_INFECTED,
  NODE_WEAKENED,
  PART1_BURSTS,
  PART2_BURSTS,
  type InfectedOffset,
  type VirusGridInput,
  type VirusMode,
  type VirusTraceFrame,
} from './types';
export {
  CLASSIC_VIRUS_POLICY,
  EVOLVED_VIRUS_POLICY,
  SporificaSolver,
  simulateVirus,
  type VirusPolicy,
} from './virus';
