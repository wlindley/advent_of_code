import type { IntcodeProgram } from '../../shared/intcode';
import type { DroidSession } from './droidSession';
import type {
  CardinalDirection,
  CryostasisTraceFrame,
  ShipRoomNode,
  WeightFeedback,
} from './types';

export interface MutableRoom {
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly doors: readonly CardinalDirection[];
  readonly safeItems: string[];
  readonly hazardItems: string[];
  readonly neighbors: Array<readonly [CardinalDirection, string]>;
  isCheckpoint: boolean;
}

export interface ExplorerContext {
  readonly program: IntcodeProgram;
  readonly session: DroidSession;
  readonly rooms: Map<string, MutableRoom>;
  readonly occupiedCoords: Set<string>;
  readonly inventory: string[];
  readonly hazards: string[];
  readonly pathFromStart: CardinalDirection[];
  readonly frames: CryostasisTraceFrame[];
  readonly recordTrace: boolean;
  currentRoom: string;
  checkpointRoom: string | null;
  sensorDirection: CardinalDirection | null;
  unlockedPassword: string | null;
}

export function createExplorerContext(
  program: IntcodeProgram,
  session: DroidSession,
  bootRoom: string,
  recordTrace: boolean,
): ExplorerContext {
  return {
    program,
    session,
    rooms: new Map(),
    occupiedCoords: new Set(),
    inventory: [],
    hazards: [],
    pathFromStart: [],
    frames: [],
    recordTrace,
    currentRoom: bootRoom,
    checkpointRoom: null,
    sensorDirection: null,
    unlockedPassword: null,
  };
}

export function registerRoom(
  ctx: ExplorerContext,
  name: string,
  x: number,
  y: number,
  doors: readonly CardinalDirection[],
): MutableRoom {
  const room: MutableRoom = {
    name,
    x,
    y,
    doors,
    safeItems: [],
    hazardItems: [],
    neighbors: [],
    isCheckpoint: false,
  };
  ctx.rooms.set(name, room);
  ctx.occupiedCoords.add(`${x},${y}`);
  return room;
}

function snapshotRooms(rooms: ReadonlyMap<string, MutableRoom>): readonly ShipRoomNode[] {
  const list: ShipRoomNode[] = [];
  for (const room of rooms.values()) {
    list.push(
      Object.freeze({
        name: room.name,
        x: room.x,
        y: room.y,
        doors: room.doors,
        safeItems: Object.freeze([...room.safeItems]),
        hazardItems: Object.freeze([...room.hazardItems]),
        neighbors: Object.freeze(room.neighbors.map((edge) => Object.freeze([...edge] as const))),
        isCheckpoint: room.isCheckpoint,
      }),
    );
  }
  return Object.freeze(list);
}

/** Appends a frozen trace frame when trace recording is active. */
export function recordFrame(
  ctx: ExplorerContext,
  phase: CryostasisTraceFrame['phase'],
  command: string,
  weightFeedback: WeightFeedback | null,
  password: string | null,
): void {
  if (!ctx.recordTrace) return;
  ctx.frames.push(
    Object.freeze({
      stepIndex: ctx.frames.length,
      phase,
      command,
      currentRoom: ctx.currentRoom,
      inventory: Object.freeze([...ctx.inventory]),
      hazards: Object.freeze([...ctx.hazards]),
      rooms: snapshotRooms(ctx.rooms),
      checkpointRoom: ctx.checkpointRoom,
      sensorDirection: ctx.sensorDirection,
      weightFeedback,
      password,
    }),
  );
}

/** Finds a shortest directional path between two discovered ship rooms via BFS. */
export function findShortestPath(
  rooms: ReadonlyMap<string, MutableRoom>,
  fromRoom: string,
  toRoom: string,
): readonly CardinalDirection[] {
  if (fromRoom === toRoom) return Object.freeze([]);
  const queue: string[] = [fromRoom];
  const paths = new Map<string, readonly CardinalDirection[]>([[fromRoom, []]]);
  while (queue.length > 0) {
    const current = queue.shift()!;
    const room = rooms.get(current)!;
    for (const [dir, next] of room.neighbors) {
      if (paths.has(next)) continue;
      const nextPath = [...paths.get(current)!, dir];
      if (next === toRoom) return Object.freeze(nextPath);
      paths.set(next, nextPath);
      queue.push(next);
    }
  }
  throw new Error(`No path from ${fromRoom} to ${toRoom}`);
}
