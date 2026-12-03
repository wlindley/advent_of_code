import { sampleTraceIndices } from '../../../shared/core';
import {
  TrackMap,
  type CartPoint,
  type CartSimulationMode,
  type CartSimulationResult,
  type CartSnapshot,
  type CartTraceFrame,
  type Direction,
  type TurnChoice,
} from './types';

const DELTAS: readonly (readonly [number, number])[] = [[0, -1], [1, 0], [0, 1], [-1, 0]];

type MutableCart = { -readonly [K in keyof CartSnapshot]: CartSnapshot[K] };

interface SimulationWorkspace {
  readonly track: TrackMap;
  readonly mode: CartSimulationMode;
  readonly carts: MutableCart[];
  readonly occupancy: Map<number, number>;
  readonly crashes: CartPoint[];
}

/** Computes the next cart heading and intersection turn choice on a track cell. */
export function advanceCartDirection(
  cell: string,
  dir: Direction,
  nextTurn: TurnChoice,
): { readonly dir: Direction; readonly nextTurn: TurnChoice } {
  if (cell === ' ') throw new RangeError('Cart moved off track onto empty space');
  if (cell === '|' && (dir === 1 || dir === 3)) {
    throw new RangeError('Cart moving horizontally entered vertical rail');
  }
  if (cell === '-' && (dir === 0 || dir === 2)) {
    throw new RangeError('Cart moving vertically entered horizontal rail');
  }
  if (cell === '/') return { dir: (dir ^ 1) as Direction, nextTurn };
  if (cell === '\\') return { dir: (3 - dir) as Direction, nextTurn };
  if (cell === '+') {
    const offset = nextTurn === 0 ? 3 : nextTurn === 1 ? 0 : 1;
    return { dir: ((dir + offset) & 3) as Direction, nextTurn: ((nextTurn + 1) % 3) as TurnChoice };
  }
  return { dir, nextTurn };
}

function createWorkspace(track: TrackMap, mode: CartSimulationMode): SimulationWorkspace {
  const carts: MutableCart[] = track.initialCarts.map((c) => ({ ...c }));
  const occupancy = new Map<number, number>();
  for (let i = 0; i < carts.length; i += 1) {
    occupancy.set(carts[i]!.y * track.width + carts[i]!.x, i);
  }
  return { track, mode, carts, occupancy, crashes: [] };
}

function recordCrash(ws: SimulationWorkspace, cart: MutableCart, occupantIdx: number, nx: number, ny: number): CartPoint | null {
  const crash = Object.freeze({ x: nx, y: ny });
  ws.crashes.push(crash);
  cart.x = nx;
  cart.y = ny;
  cart.alive = false;
  ws.carts[occupantIdx]!.alive = false;
  ws.occupancy.delete(ny * ws.track.width + nx);
  return ws.mode === 'first-crash' ? crash : null;
}

function stepSingleCart(ws: SimulationWorkspace, idx: number): CartPoint | null {
  const cart = ws.carts[idx]!;
  if (!cart.alive) return null;
  ws.occupancy.delete(cart.y * ws.track.width + cart.x);
  const [dx, dy] = DELTAS[cart.dir]!;
  const nx = cart.x + dx;
  const ny = cart.y + dy;
  if (nx < 0 || nx >= ws.track.width || ny < 0 || ny >= ws.track.height) {
    throw new RangeError(`Cart ${cart.id} stepped out of bounds to (${nx}, ${ny})`);
  }
  const nextKey = ny * ws.track.width + nx;
  const occupantIdx = ws.occupancy.get(nextKey);
  if (occupantIdx !== undefined) return recordCrash(ws, cart, occupantIdx, nx, ny);
  const turned = advanceCartDirection(ws.track.rows[ny]![nx]!, cart.dir, cart.nextTurn);
  cart.x = nx;
  cart.y = ny;
  cart.dir = turned.dir;
  cart.nextTurn = turned.nextTurn;
  ws.occupancy.set(nextKey, idx);
  return null;
}

function stepTick(ws: SimulationWorkspace): CartPoint | null {
  const order: number[] = [];
  for (let i = 0; i < ws.carts.length; i += 1) {
    if (ws.carts[i]!.alive) order.push(i);
  }
  order.sort((a, b) => ws.carts[a]!.y - ws.carts[b]!.y || ws.carts[a]!.x - ws.carts[b]!.x);
  for (const idx of order) {
    const immediateCrash = stepSingleCart(ws, idx);
    if (immediateCrash !== null) return immediateCrash;
  }
  return null;
}

function findSingleSurvivor(ws: SimulationWorkspace): CartPoint {
  const survivorIdx = ws.occupancy.values().next().value as number;
  const survivor = ws.carts[survivorIdx]!;
  return Object.freeze({ x: survivor.x, y: survivor.y });
}

function snapshotCarts(carts: readonly MutableCart[]): readonly CartSnapshot[] {
  return Object.freeze(carts.map((c) => Object.freeze({ ...c })));
}

function buildResult(ws: SimulationWorkspace, ticksElapsed: number, target: CartPoint): CartSimulationResult {
  const survivors = Object.freeze(ws.carts.filter((c) => c.alive).map((c) => Object.freeze({ ...c })));
  return Object.freeze({
    mode: ws.mode,
    ticksElapsed,
    target,
    crashes: Object.freeze([...ws.crashes]),
    survivors,
  });
}

/** Runs mine cart simulation under the given termination mode up to `maxTicks`. */
export function simulateMineCarts(
  track: TrackMap,
  mode: CartSimulationMode,
  maxTicks: number,
): CartSimulationResult {
  const ws = createWorkspace(track, mode);
  for (let tick = 1; tick <= maxTicks; tick += 1) {
    const firstCrash = stepTick(ws);
    if (firstCrash !== null) return buildResult(ws, tick, firstCrash);
    if (mode === 'last-survivor') {
      if (ws.occupancy.size === 1) return buildResult(ws, tick, findSingleSurvivor(ws));
      if (ws.occupancy.size === 0) throw new RangeError('All carts collided with no survivor remaining');
    }
  }
  throw new RangeError(`Simulation did not terminate within ${maxTicks} ticks`);
}

/** Captures at most `maxSteps` uniformly sampled trace frames with endpoint preservation. */
export function traceMineCarts(
  track: TrackMap,
  mode: CartSimulationMode,
  maxTicks: number,
  maxSteps: number,
): readonly CartTraceFrame[] {
  const summary = simulateMineCarts(track, mode, maxTicks);
  const indices = sampleTraceIndices(summary.ticksElapsed + 1, maxSteps);
  const ws = createWorkspace(track, mode);
  const frames: CartTraceFrame[] = [];
  let cursor = 0;
  for (let tick = 0; tick <= summary.ticksElapsed; tick += 1) {
    if (tick > 0) stepTick(ws);
    if (tick === indices[cursor]) {
      frames.push(Object.freeze({
        stepIndex: cursor,
        totalSteps: indices.length,
        tick,
        mode: ws.mode,
        carts: snapshotCarts(ws.carts),
        crashes: Object.freeze([...ws.crashes]),
        target: tick === summary.ticksElapsed ? summary.target : null,
      }));
      cursor += 1;
    }
  }
  return Object.freeze(frames);
}
