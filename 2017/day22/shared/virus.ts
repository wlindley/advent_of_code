import { validateMaxSteps, type PuzzleSolver, type TraceOptions } from '../../../shared/core';
import { parseVirusGrid } from './parser';
import {
  DEFAULT_INITIAL_SIDE,
  DEFAULT_MAX_TRACE_STEPS,
  MAX_TRACE_VIEWPORT,
  NODE_INFECTED,
  PART1_BURSTS,
  PART2_BURSTS,
  type VirusGridInput,
  type VirusMode,
  type VirusTraceFrame,
} from './types';

export interface VirusPolicy {
  readonly mode: VirusMode;
  readonly bursts: number;
  readonly stateStep: 1 | 2;
}

export const CLASSIC_VIRUS_POLICY: VirusPolicy = Object.freeze({ mode: 'classic', bursts: PART1_BURSTS, stateStep: 2 });
export const EVOLVED_VIRUS_POLICY: VirusPolicy = Object.freeze({ mode: 'evolved', bursts: PART2_BURSTS, stateStep: 1 });

const DR = [-1, 0, 1, 0] as const;
const DC = [0, 1, 0, -1] as const;
const TURN_DELTA = [3, 0, 1, 2] as const;
const DIR_NAMES = ['up', 'right', 'down', 'left'] as const;
const MAX_HALF_SPAN = (MAX_TRACE_VIEWPORT - 1) / 2;

interface GridState {
  side: number;
  half: number;
  cells: Uint8Array;
  row: number;
  col: number;
  dir: number;
  infections: number;
}

function createGridState(input: VirusGridInput, initialSide: number): GridState {
  let side = initialSide;
  while (side < input.rows || side < input.cols) {
    side *= 2;
  }
  const half = side >>> 1;
  const cells = new Uint8Array(side * side);
  for (let i = 0; i < input.infectedOffsets.length; i += 1) {
    const off = input.infectedOffsets[i]!;
    cells[(half + off.dr) * side + (half + off.dc)] = NODE_INFECTED;
  }
  return { side, half, cells, row: half, col: half, dir: 0, infections: 0 };
}

function growGrid(state: GridState): void {
  const oldSide = state.side;
  const newSide = oldSide * 2;
  const shift = oldSide >>> 1;
  const nextCells = new Uint8Array(newSide * newSide);
  for (let r = 0; r < oldSide; r += 1) {
    const rowStart = r * oldSide;
    nextCells.set(state.cells.subarray(rowStart, rowStart + oldSide), (r + shift) * newSide + shift);
  }
  state.side = newSide;
  state.half = newSide >>> 1;
  state.cells = nextCells;
  state.row += shift;
  state.col += shift;
}

function advanceBursts(state: GridState, count: number, stateStep: 1 | 2): void {
  let { side, cells, row, col, dir, infections } = state;
  for (let i = 0; i < count; i += 1) {
    const idx = row * side + col;
    const s = cells[idx]!;
    dir = (dir + TURN_DELTA[s]!) & 3;
    const next = (s + stateStep) & 3;
    cells[idx] = next;
    if (next === NODE_INFECTED) infections += 1;
    row += DR[dir]!;
    col += DC[dir]!;
    if (row < 0 || row >= side || col < 0 || col >= side) {
      state.row = row;
      state.col = col;
      growGrid(state);
      side = state.side;
      cells = state.cells;
      row = state.row;
      col = state.col;
    }
  }
  state.row = row;
  state.col = col;
  state.dir = dir;
  state.infections = infections;
}

/** Runs `bursts` Sporifica virus steps on a dynamically doubling flat grid and returns new infections. */
export function simulateVirus(input: VirusGridInput, bursts: number, stateStep: 1 | 2, initialSide: number): number {
  if (!Number.isInteger(bursts) || bursts < 0) {
    throw new RangeError(`bursts must be a non-negative integer, got ${bursts}`);
  }
  if (!Number.isInteger(initialSide) || initialSide < 4 || initialSide % 2 !== 0) {
    throw new RangeError(`initialSide must be an even integer >= 4, got ${initialSide}`);
  }
  const state = createGridState(input, initialSide);
  advanceBursts(state, bursts, stateStep);
  return state.infections;
}

function buildBurstTargets(totalBursts: number, maxSteps: number): readonly number[] {
  if (maxSteps === 1) return [totalBursts];
  const targets: number[] = [];
  for (let k = 0; k < maxSteps; k += 1) {
    targets.push(Math.round((k * totalBursts) / (maxSteps - 1)));
  }
  return targets;
}

function snapshotViewport(state: GridState, viewHalfSpan: number): Uint8Array {
  const viewSide = viewHalfSpan * 2 + 1;
  const viewCells = new Uint8Array(viewSide * viewSide);
  for (let dr = -viewHalfSpan; dr <= viewHalfSpan; dr += 1) {
    const srcStart = (state.half + dr) * state.side + (state.half - viewHalfSpan);
    viewCells.set(state.cells.subarray(srcStart, srcStart + viewSide), (dr + viewHalfSpan) * viewSide);
  }
  return viewCells;
}

function createTraceFrame(
  step: number,
  totalSteps: number,
  burst: number,
  policy: VirusPolicy,
  state: GridState,
  viewHalfSpan: number,
): VirusTraceFrame {
  const carrierDr = state.row - state.half;
  const carrierDc = state.col - state.half;
  const viewSide = viewHalfSpan * 2 + 1;
  const summary = `Burst ${burst.toLocaleString()} / ${policy.bursts.toLocaleString()} · ${state.infections.toLocaleString()} infections · carrier (${carrierDr}, ${carrierDc}) ${DIR_NAMES[state.dir]!}`;
  return {
    step, totalSteps, mode: policy.mode, burst, totalBursts: policy.bursts,
    infectionsSoFar: state.infections, carrierDr, carrierDc, carrierDir: state.dir,
    viewHalfSpan, viewSide, viewCells: snapshotViewport(state, viewHalfSpan), summary,
  };
}

/** Shared Sporifica Virus solver supporting classic (Part 1) and evolved (Part 2) policies. */
export class SporificaSolver implements PuzzleSolver<VirusGridInput, number, VirusTraceFrame> {
  readonly #policy: VirusPolicy;

  constructor(policy: VirusPolicy) { this.#policy = policy; }
  get mode(): VirusMode { return this.#policy.mode; }
  parse(raw: string): VirusGridInput { return parseVirusGrid(raw); }
  solve(input: VirusGridInput): number {
    return simulateVirus(input, this.#policy.bursts, this.#policy.stateStep, DEFAULT_INITIAL_SIDE);
  }

  trace(input: VirusGridInput, options?: TraceOptions): readonly VirusTraceFrame[] {
    const maxSteps = validateMaxSteps(options === undefined ? undefined : options.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const targets = buildBurstTargets(this.#policy.bursts, maxSteps);
    const state = createGridState(input, DEFAULT_INITIAL_SIDE);
    let viewHalfSpan = Math.min(MAX_HALF_SPAN, Math.max(6, Math.floor(Math.max(input.rows, input.cols) / 2) + 2));
    let prevBurst = 0;
    const frames: VirusTraceFrame[] = [];
    for (let i = 0; i < targets.length; i += 1) {
      const target = targets[i]!;
      advanceBursts(state, target - prevBurst, this.#policy.stateStep);
      prevBurst = target;
      const extent = Math.max(Math.abs(state.row - state.half) + 2, Math.abs(state.col - state.half) + 2);
      viewHalfSpan = Math.min(MAX_HALF_SPAN, Math.max(viewHalfSpan, extent));
      frames.push(createTraceFrame(i, targets.length, target, this.#policy, state, viewHalfSpan));
    }
    return frames;
  }
}
