import {
  sampleTraceIndices,
  validateMaxSteps,
  type PuzzleSolver,
  type TraceOptions,
} from '../../../shared/core';
import { parseDeliveryMoves } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS,
  type DeliveryBounds,
  type DeliveryFrame,
  type DeliveryInput,
  type HouseCell,
  type MoveChar,
  type Point2D,
} from './types';

export { DEFAULT_MAX_TRACE_STEPS };

const MOVE_DELTAS: Record<MoveChar, readonly [number, number]> = {
  '^': [0, -1],
  v: [0, 1],
  '<': [-1, 0],
  '>': [1, 0],
};

interface MutableHouse { readonly x: number; readonly y: number; presents: number; visitedByMask: number; }
interface MutableBounds { minX: number; maxX: number; minY: number; maxY: number; }

interface FrameDraft {
  readonly stepIndex: number;
  readonly moveIndex: number;
  readonly activeCourier: number | null;
  readonly lastMove: MoveChar | null;
  readonly courierPositions: readonly Point2D[];
  readonly totalPresents: number;
  readonly houses: readonly HouseCell[];
}

function recordDelivery(houses: Map<string, MutableHouse>, x: number, y: number, bit: number): void {
  const key = `${x},${y}`;
  const existing = houses.get(key);
  if (existing !== undefined) {
    existing.presents += 1;
    existing.visitedByMask |= bit;
    return;
  }
  houses.set(key, { x, y, presents: 1, visitedByMask: bit });
}

function initHouses(courierCount: number): Map<string, MutableHouse> {
  const houses = new Map<string, MutableHouse>();
  let initialMask = 0;
  for (let c = 0; c < courierCount; c += 1) initialMask |= 1 << c;
  houses.set('0,0', { x: 0, y: 0, presents: courierCount, visitedByMask: initialMask });
  return houses;
}

function expandBounds(b: MutableBounds, x: number, y: number): void {
  if (x < b.minX) b.minX = x;
  if (x > b.maxX) b.maxX = x;
  if (y < b.minY) b.minY = y;
  if (y > b.maxY) b.maxY = y;
}

function buildDraft(
  stepIndex: number,
  moveIndex: number,
  activeCourier: number | null,
  lastMove: MoveChar | null,
  xs: readonly number[],
  ys: readonly number[],
  totalPresents: number,
  houses: Map<string, MutableHouse>,
): FrameDraft {
  return {
    stepIndex, moveIndex, activeCourier, lastMove, totalPresents,
    courierPositions: Object.freeze(xs.map((x, c) => Object.freeze({ x, y: ys[c]! }))),
    houses: Object.freeze(Array.from(houses.values(), (h) => Object.freeze({ ...h }))),
  };
}

function collectWalk(
  moves: string,
  courierCount: number,
  sampled: readonly number[],
): { readonly drafts: readonly FrameDraft[]; readonly bounds: DeliveryBounds } {
  const xs = new Array<number>(courierCount).fill(0);
  const ys = new Array<number>(courierCount).fill(0);
  const houses = initHouses(courierCount);
  const bounds: MutableBounds = { minX: 0, maxX: 0, minY: 0, maxY: 0 };
  const drafts: FrameDraft[] = [];
  let sampleIdx = 0;
  if (sampled[sampleIdx] === 0) {
    drafts.push(buildDraft(sampleIdx, 0, null, null, xs, ys, courierCount, houses));
    sampleIdx += 1;
  }
  for (let i = 0; i < moves.length; i += 1) {
    const move = moves[i] as MoveChar;
    const [dx, dy] = MOVE_DELTAS[move];
    const courier = i % courierCount;
    const nx = xs[courier]! + dx;
    const ny = ys[courier]! + dy;
    xs[courier] = nx;
    ys[courier] = ny;
    expandBounds(bounds, nx, ny);
    recordDelivery(houses, nx, ny, 1 << courier);
    if (sampled[sampleIdx] === i + 1) {
      drafts.push(buildDraft(sampleIdx, i + 1, courier, move, xs, ys, courierCount + i + 1, houses));
      sampleIdx += 1;
    }
  }
  return { drafts, bounds: Object.freeze(bounds) };
}

/** Reusable Advent of Code 2015 Day 3 solver parameterized by courier count. */
export class DeliverySolver implements Required<PuzzleSolver<DeliveryInput, string, DeliveryFrame>> {
  readonly courierCount: number;

  constructor(courierCount: number) {
    this.courierCount = validateMaxSteps(courierCount, courierCount);
  }

  parse(raw: string): DeliveryInput {
    return parseDeliveryMoves(raw);
  }

  solve(input: DeliveryInput): string {
    const xs = new Array<number>(this.courierCount).fill(0);
    const ys = new Array<number>(this.courierCount).fill(0);
    const visited = new Set<string>(['0,0']);
    for (let i = 0; i < input.moves.length; i += 1) {
      const [dx, dy] = MOVE_DELTAS[input.moves[i] as MoveChar];
      const c = i % this.courierCount;
      xs[c] = xs[c]! + dx;
      ys[c] = ys[c]! + dy;
      visited.add(`${xs[c]},${ys[c]}`);
    }
    return String(visited.size);
  }

  trace(input: DeliveryInput, options?: TraceOptions): readonly DeliveryFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const sampled = sampleTraceIndices(input.moves.length + 1, limit);
    const { drafts, bounds } = collectWalk(input.moves, this.courierCount, sampled);
    const totalMoves = input.moves.length;
    return Object.freeze(drafts.map((d) => Object.freeze({
      stepIndex: d.stepIndex,
      moveIndex: d.moveIndex,
      totalMoves,
      activeCourier: d.activeCourier,
      lastMove: d.lastMove,
      courierPositions: d.courierPositions,
      uniqueHouseCount: d.houses.length,
      totalPresents: d.totalPresents,
      houses: d.houses,
      bounds,
    })));
  }
}
