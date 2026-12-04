import {
  md5Hex, sampleTraceIndices, validateMaxSteps,
  type PuzzleSolver, type TraceOptions,
} from '../../../shared/core';
import { parsePasscode } from './parser';
import {
  DEFAULT_MAX_TRACE_STEPS, GRID_SIZE, VAULT_X, VAULT_Y,
  type Direction, type DoorStates, type VaultSearchMode,
  type VaultSearchPolicy, type VaultSearchResult, type VaultTraceFrame,
} from './types';

interface VaultNode {
  readonly x: number;
  readonly y: number;
  readonly path: string;
}

const DIRECTIONS: readonly { readonly dir: Direction; readonly dx: number; readonly dy: number }[] = [
  { dir: 'U', dx: 0, dy: -1 },
  { dir: 'D', dx: 0, dy: 1 },
  { dir: 'L', dx: -1, dy: 0 },
  { dir: 'R', dx: 1, dy: 0 },
];

const DIR_DELTAS: Record<Direction, readonly [number, number]> = {
  U: [0, -1],
  D: [0, 1],
  L: [-1, 0],
  R: [1, 0],
};

function isDoorHexOpen(hash: string, index: number): boolean {
  return hash.charCodeAt(index) >= 98;
}

function computeDoors(x: number, y: number, hashPrefix: string): DoorStates {
  return Object.freeze({
    up: y > 0 && isDoorHexOpen(hashPrefix, 0),
    down: y < VAULT_Y && isDoorHexOpen(hashPrefix, 1),
    left: x > 0 && isDoorHexOpen(hashPrefix, 2),
    right: x < VAULT_X && isDoorHexOpen(hashPrefix, 3),
  });
}

function pushOpenNeighbors(node: VaultNode, passcode: string, frontier: VaultNode[]): void {
  const hash = md5Hex(passcode + node.path);
  for (let i = 0; i < 4; i += 1) {
    if (!isDoorHexOpen(hash, i)) continue;
    const { dir, dx, dy } = DIRECTIONS[i]!;
    const nx = node.x + dx;
    const ny = node.y + dy;
    if (nx >= 0 && nx < GRID_SIZE && ny >= 0 && ny < GRID_SIZE) {
      frontier.push({ x: nx, y: ny, path: node.path + dir });
    }
  }
}

function solveShortestPath(passcode: string): VaultSearchResult<string> {
  const queue: VaultNode[] = [{ x: 0, y: 0, path: '' }];
  let head = 0;
  let exploredStates = 0;
  while (head < queue.length) {
    const node = queue[head]!;
    head += 1;
    exploredStates += 1;
    if (node.x === VAULT_X && node.y === VAULT_Y) {
      return Object.freeze({ answer: node.path, winningPath: node.path, exploredStates, reachedCount: 1 });
    }
    pushOpenNeighbors(node, passcode, queue);
  }
  throw new Error('No open path reaches the vault');
}

function solveLongestPathLength(passcode: string): VaultSearchResult<number> {
  const stack: VaultNode[] = [{ x: 0, y: 0, path: '' }];
  let exploredStates = 0;
  let reachedCount = 0;
  let winningPath = '';
  while (stack.length > 0) {
    const node = stack.pop()!;
    exploredStates += 1;
    if (node.x === VAULT_X && node.y === VAULT_Y) {
      reachedCount += 1;
      if (node.path.length > winningPath.length) winningPath = node.path;
      continue;
    }
    pushOpenNeighbors(node, passcode, stack);
  }
  if (reachedCount === 0) throw new Error('No open path reaches the vault');
  return Object.freeze({ answer: winningPath.length, winningPath, exploredStates, reachedCount });
}

/** Part 1 search policy: breadth-first search for the shortest path to `(3, 3)`. */
export const SHORTEST_PATH_POLICY: VaultSearchPolicy<string> = Object.freeze({
  mode: 'shortest',
  solve: solveShortestPath,
});

/** Part 2 search policy: exhaustive DFS for the longest path length reaching `(3, 3)`. */
export const LONGEST_PATH_LENGTH_POLICY: VaultSearchPolicy<number> = Object.freeze({
  mode: 'longest',
  solve: solveLongestPathLength,
});

function buildPathPositions(winningPath: string): readonly (readonly [number, number])[] {
  const positions: (readonly [number, number])[] = [[0, 0]];
  let x = 0;
  let y = 0;
  for (let i = 0; i < winningPath.length; i += 1) {
    const [dx, dy] = DIR_DELTAS[winningPath[i]! as Direction];
    x += dx;
    y += dy;
    positions.push([x, y]);
  }
  return positions;
}

function buildTraceFrame(
  passcode: string,
  step: number,
  pos: readonly [number, number],
  result: VaultSearchResult<unknown>,
): VaultTraceFrame {
  const [x, y] = pos;
  const direction = step === 0 ? null : (result.winningPath[step - 1]! as Direction);
  const pathSoFar = result.winningPath.slice(0, step);
  const hashPrefix = md5Hex(passcode + pathSoFar).slice(0, 4);
  return Object.freeze({
    step,
    totalSteps: result.winningPath.length,
    x,
    y,
    direction,
    pathSoFar,
    hashPrefix,
    doors: computeDoors(x, y, hashPrefix),
    atVault: x === VAULT_X && y === VAULT_Y,
    exploredStates: result.exploredStates,
    reachedCount: result.reachedCount,
  });
}

/** Policy-driven MD5 vault navigator solver and tracer for AoC 2016 Day 17. */
export class VaultNavigatorSolver<TAnswer> implements PuzzleSolver<string, TAnswer, VaultTraceFrame> {
  private readonly policy: VaultSearchPolicy<TAnswer>;

  constructor(policy: VaultSearchPolicy<TAnswer>) {
    this.policy = policy;
  }

  get mode(): VaultSearchMode { return this.policy.mode; }
  parse(rawInput: string): string { return parsePasscode(rawInput); }
  solve(passcode: string): TAnswer { return this.policy.solve(passcode).answer; }

  trace(passcode: string, options?: TraceOptions): readonly VaultTraceFrame[] {
    const limit = validateMaxSteps(options?.maxSteps, DEFAULT_MAX_TRACE_STEPS);
    const result = this.policy.solve(passcode);
    const positions = buildPathPositions(result.winningPath);
    const sampled = sampleTraceIndices(positions.length, limit);
    return Object.freeze(sampled.map((step) => buildTraceFrame(passcode, step, positions[step]!, result)));
  }
}
