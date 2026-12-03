export {
  ElectromagneticMoatSolver,
  LONGEST_STRONGEST_POLICY,
  STRONGEST_BRIDGE_POLICY,
  searchOptimalBridge,
  type BridgeObjectivePolicy,
} from './bridge';
export { parseBridgeComponents } from './parser';
export {
  DEFAULT_MAX_TRACE_STEPS,
  type BridgeComponent,
  type BridgeImprovement,
  type BridgeMode,
  type BridgeSearchResult,
  type BridgeTraceFrame,
  type OrientedSegment,
} from './types';
