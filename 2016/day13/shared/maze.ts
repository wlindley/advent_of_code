import {
  DIRS_4, popcount32, sampleTraceIndices, validateMaxSteps,
  type PuzzleSolver, type TraceOptions,
} from '../../../shared/core';
import { parseFavoriteNumber } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS, START_POINT,
  type CubicleMazePolicy, type MazeBounds, type MazeExploration,
  type MazePolicyMode, type MazeTraceFrame, type Point, type VisitedCell,
} from './types';

interface BfsNode { readonly x: number; readonly y: number; readonly dist: number; readonly parent: number; }

interface BfsState {
  readonly favoriteNumber: number;
  readonly nodes: BfsNode[];
  readonly visited: Set<string>;
  readonly waves: (readonly VisitedCell[])[];
  maxX: number;
  maxY: number;
}

function assertNonNegSafeInt(value: number, label: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${label} must be a non-negative safe integer, got ${value}`);
  }
}

/** Evaluates the procedural wall formula: odd 1-bit popcount -> wall (`true`), even -> open (`false`). */
export function isWall(x: number, y: number, favoriteNumber: number): boolean {
  assertNonNegSafeInt(x, 'x');
  assertNonNegSafeInt(y, 'y');
  assertNonNegSafeInt(favoriteNumber, 'favoriteNumber');
  const sum = x * x + 3 * x + 2 * x * y + y + y * y + favoriteNumber;
  return (popcount32(sum >>> 0) & 1) === 1;
}

function initBfsState(favoriteNumber: number, target: Point | null): BfsState {
  assertNonNegSafeInt(favoriteNumber, 'favoriteNumber');
  if (isWall(START_POINT.x, START_POINT.y, favoriteNumber)) {
    throw new Error(`Start coordinate (1, 1) is a wall for favoriteNumber=${favoriteNumber}`);
  }
  if (target !== null && isWall(target.x, target.y, favoriteNumber)) {
    throw new Error(`Target (${target.x}, ${target.y}) is a wall for favoriteNumber=${favoriteNumber}`);
  }
  const root: BfsNode = { x: START_POINT.x, y: START_POINT.y, dist: 0, parent: -1 };
  const rootCell = Object.freeze({ x: START_POINT.x, y: START_POINT.y, dist: 0 });
  return {
    favoriteNumber, nodes: [root], visited: new Set(['1,1']), waves: [Object.freeze([rootCell])],
    maxX: target !== null ? Math.max(1, target.x) : 1, maxY: target !== null ? Math.max(1, target.y) : 1,
  };
}

function stepWave(
  state: BfsState, frontier: readonly number[], nextDist: number, maxVisited: number, target: Point | null,
): { readonly nextFrontier: number[]; readonly foundIdx: number } {
  const nextFrontier: number[] = [];
  for (const nodeIdx of frontier) {
    const node = state.nodes[nodeIdx]!;
    for (const [dx, dy] of DIRS_4) {
      const nx = node.x + dx; const ny = node.y + dy;
      if (nx < 0 || ny < 0) continue;
      const key = `${nx},${ny}`;
      if (state.visited.has(key) || isWall(nx, ny, state.favoriteNumber)) continue;
      if (state.nodes.length >= maxVisited) throw new Error(`Search exceeded maxVisited=${maxVisited} before reaching target`);
      state.visited.add(key);
      const nextIdx = state.nodes.length;
      state.nodes.push({ x: nx, y: ny, dist: nextDist, parent: nodeIdx });
      if (nx > state.maxX) state.maxX = nx;
      if (ny > state.maxY) state.maxY = ny;
      nextFrontier.push(nextIdx);
      if (target !== null && nx === target.x && ny === target.y) return { nextFrontier, foundIdx: nextIdx };
    }
  }
  return { nextFrontier, foundIdx: -1 };
}

function pushWaveCells(state: BfsState, frontier: readonly number[]): void {
  state.waves.push(Object.freeze(frontier.map((i) => Object.freeze({ x: state.nodes[i]!.x, y: state.nodes[i]!.y, dist: state.nodes[i]!.dist }))));
}

function reconstructPath(nodes: readonly BfsNode[], endIdx: number): readonly Point[] {
  const reversed: Point[] = [];
  for (let idx = endIdx; idx >= 0; idx = nodes[idx]!.parent) {
    reversed.push(Object.freeze({ x: nodes[idx]!.x, y: nodes[idx]!.y }));
  }
  return Object.freeze(reversed.reverse());
}

function toExploration(answer: number, target: Point | null, path: readonly Point[], state: BfsState): MazeExploration {
  return Object.freeze({ answer, target, path, waves: Object.freeze(state.waves), maxX: state.maxX, maxY: state.maxY });
}

function exploreShortestPath(favoriteNumber: number, target: Point, maxVisited: number): MazeExploration {
  const state = initBfsState(favoriteNumber, target);
  if (target.x === START_POINT.x && target.y === START_POINT.y) {
    return toExploration(0, target, Object.freeze([START_POINT]), state);
  }
  let frontier = [0];
  for (let depth = 1; frontier.length > 0; depth += 1) {
    const { nextFrontier, foundIdx } = stepWave(state, frontier, depth, maxVisited, target);
    if (nextFrontier.length > 0) pushWaveCells(state, nextFrontier);
    if (foundIdx >= 0) return toExploration(depth, target, reconstructPath(state.nodes, foundIdx), state);
    frontier = nextFrontier;
  }
  throw new Error(`Target (${target.x}, ${target.y}) is unreachable from (1, 1)`);
}

function exploreReachable(favoriteNumber: number, maxSteps: number): MazeExploration {
  const state = initBfsState(favoriteNumber, null);
  let frontier = [0];
  for (let depth = 1; depth <= maxSteps && frontier.length > 0; depth += 1) {
    const { nextFrontier } = stepWave(state, frontier, depth, Number.POSITIVE_INFINITY, null);
    if (nextFrontier.length > 0) pushWaveCells(state, nextFrontier);
    frontier = nextFrontier;
  }
  return toExploration(state.nodes.length, null, Object.freeze([]), state);
}

/** Creates a shortest-path BFS policy from `(1, 1)` to `(targetX, targetY)` bounded by `maxVisited`. */
export function createShortestPathPolicy(targetX: number, targetY: number, maxVisited: number): CubicleMazePolicy {
  assertNonNegSafeInt(targetX, 'targetX');
  assertNonNegSafeInt(targetY, 'targetY');
  if (!Number.isSafeInteger(maxVisited) || maxVisited < 1) {
    throw new RangeError(`maxVisited must be a positive safe integer, got ${maxVisited}`);
  }
  const target: Point = Object.freeze({ x: targetX, y: targetY });
  return Object.freeze({
    mode: 'shortest-path' as const,
    label: `Shortest path to (${targetX}, ${targetY})`,
    explore: (favoriteNumber: number) => exploreShortestPath(favoriteNumber, target, maxVisited),
  });
}

/** Creates a bounded flood-fill policy counting all locations reachable within `maxSteps` steps. */
export function createReachableWithinPolicy(maxSteps: number): CubicleMazePolicy {
  assertNonNegSafeInt(maxSteps, 'maxSteps');
  return Object.freeze({
    mode: 'reachable-within' as const,
    label: `Reachable within ${maxSteps} steps`,
    explore: (favoriteNumber: number) => exploreReachable(favoriteNumber, maxSteps),
  });
}

function buildTraceFrames(favoriteNumber: number, exploration: MazeExploration, maxSteps: number): readonly MazeTraceFrame[] {
  const { waves } = exploration;
  const sampled = sampleTraceIndices(waves.length, maxSteps);
  const bounds: MazeBounds = Object.freeze({ maxX: exploration.maxX, maxY: exploration.maxY });
  const frames: MazeTraceFrame[] = [];
  const accumulated: VisitedCell[] = [];
  let cursor = 0;
  for (let depth = 0; depth < waves.length; depth += 1) {
    const wave = waves[depth]!;
    for (const cell of wave) accumulated.push(cell);
    if (depth !== sampled[cursor]) continue;
    frames.push(Object.freeze({
      step: cursor, totalWaves: waves.length, depth, frontierCount: wave.length,
      visitedCount: accumulated.length, bounds, favoriteNumber, target: exploration.target,
      path: exploration.path, visitedAtOrBeforeDepth: Object.freeze(accumulated.slice()),
    }));
    cursor += 1;
  }
  return Object.freeze(frames);
}

/** Policy-driven BFS solver and wave tracer for AoC 2016 Day 13 cubicle mazes. */
export class CubicleMazeSolver implements PuzzleSolver<number, number, MazeTraceFrame> {
  private readonly policy: CubicleMazePolicy;

  constructor(policy: CubicleMazePolicy) {
    this.policy = policy;
  }

  get mode(): MazePolicyMode { return this.policy.mode; }
  parse(rawInput: string): number { return parseFavoriteNumber(rawInput); }
  solve(favoriteNumber: number): number { return this.policy.explore(favoriteNumber).answer; }

  trace(favoriteNumber: number, options?: TraceOptions): readonly MazeTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    return buildTraceFrames(favoriteNumber, this.policy.explore(favoriteNumber), limit);
  }
}
