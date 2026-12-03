export { HexFloorAutomaton } from './automaton';
export { simulateLobbyFloor, traceInitialFlips, traceLivingExhibit } from './engine';
export {
  assertValidHexBounds,
  HEX_DIRECTION_VECTORS,
  HEX_NEIGHBOR_DELTAS,
  HexPath,
  LobbyPlan,
  parseHexDirections,
  parseLobbyPlan,
  type HexBounds,
  type HexCoord,
  type HexDirection,
} from './hex';
export {
  INITIAL_FLOOR_POLICY,
  LIVING_EXHIBIT_DAYS,
  LIVING_EXHIBIT_POLICY,
  type LobbyPolicy,
  type LobbyPolicyId,
} from './policies';
export { LobbyLayoutSolver } from './solver';
export {
  DEFAULT_MAX_TRACE_STEPS,
  HexFloorSnapshot,
  LobbyTraceFrame,
  type LobbyTraceFrameInit,
  type LobbyTracePhase,
  type TileVisualState,
} from './trace';
