/** Cardinal movement directions accepted by the starship droid. */
export type CardinalDirection = 'north' | 'south' | 'east' | 'west';

/** Opposite direction lookup used for DFS backtracking. */
export const OPPOSITE_DIR: Record<CardinalDirection, CardinalDirection> = {
  north: 'south',
  south: 'north',
  east: 'west',
  west: 'east',
};

/** 2D layout offset `(dx, dy)` per cardinal step. */
export const DIR_DELTA: Record<CardinalDirection, readonly [number, number]> = {
  north: [0, -1],
  south: [0, 1],
  east: [1, 0],
  west: [-1, 0],
};

/** Pressure-sensitive floor weight comparison outcome. */
export type WeightFeedback = 'too-heavy' | 'too-light' | 'exact';

/** Structured data parsed from one ASCII console response. */
export interface ParsedRoomScreen {
  readonly roomName: string;
  readonly doors: readonly CardinalDirection[];
  readonly items: readonly string[];
  readonly alert: 'too-heavy' | 'too-light' | null;
  readonly password: string | null;
  readonly waitingForCommand: boolean;
  readonly rawText: string;
}

/** Discovered starship room node with layout coordinates and graph metadata. */
export interface ShipRoomNode {
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly doors: readonly CardinalDirection[];
  readonly safeItems: readonly string[];
  readonly hazardItems: readonly string[];
  readonly neighbors: readonly (readonly [CardinalDirection, string])[];
  readonly isCheckpoint: boolean;
}

/** Snapshot emitted during automated Cryostasis exploration and weight search. */
export interface CryostasisTraceFrame {
  readonly stepIndex: number;
  readonly phase: 'explore' | 'probe' | 'travel' | 'weigh' | 'unlocked';
  readonly command: string;
  readonly currentRoom: string;
  readonly inventory: readonly string[];
  readonly hazards: readonly string[];
  readonly rooms: readonly ShipRoomNode[];
  readonly checkpointRoom: string | null;
  readonly sensorDirection: CardinalDirection | null;
  readonly weightFeedback: WeightFeedback | null;
  readonly password: string | null;
}

export const PROBE_STEP_LIMIT = 80_000;
export const COMMAND_STEP_LIMIT = 500_000;
export const DEFAULT_MAX_TRACE_STEPS = 120;
