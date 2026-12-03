import { MinHeap, sampleTraceIndices, validateMaxSteps } from '../../../shared/core';
import { botIntersectsBox, boxMinOriginDist, createInitialCube, manhattanDist, subdivideBox } from './geometry';
import type { Box3D, Nanobot, OptimalPointResult, StrongestRangeResult, TeleportationTraceFrame } from './types';

export interface SearchNode {
  readonly box: Box3D;
  readonly activeBots: readonly Nanobot[];
  readonly minOriginDist: number;
}

function assertNonEmpty(bots: readonly Nanobot[]): void {
  if (bots.length === 0) throw new RangeError('Nanobot list must not be empty');
}

/** Returns the nanobot with the largest signal radius (first on ties). */
export function findStrongestNanobot(bots: readonly Nanobot[]): Nanobot {
  assertNonEmpty(bots);
  let strongest = bots[0]!;
  for (let i = 1; i < bots.length; i += 1) {
    if (bots[i]!.r > strongest.r) strongest = bots[i]!;
  }
  return strongest;
}

/** Solves Part 1: finds the strongest nanobot and all bots within its L1 radius. */
export function findStrongestRange(bots: readonly Nanobot[]): StrongestRangeResult {
  const strongest = findStrongestNanobot(bots);
  const inRangeIndices: number[] = [];
  for (const bot of bots) {
    if (manhattanDist(bot, strongest) <= strongest.r) inRangeIndices.push(bot.index);
  }
  return Object.freeze({ strongest, inRangeCount: inRangeIndices.length, inRangeIndices: Object.freeze(inRangeIndices) });
}

function createSearchNode(box: Box3D, activeBots: readonly Nanobot[]): SearchNode {
  return Object.freeze({ box, activeBots, minOriginDist: boxMinOriginDist(box) });
}

/** Priority comparator: max bots desc, then min origin distance asc, then box size asc. */
export function compareSearchNodes(a: SearchNode, b: SearchNode): number {
  return b.activeBots.length - a.activeBots.length || a.minOriginDist - b.minOriginDist || a.box.size - b.box.size;
}

function filterIntersectingBots(box: Box3D, bots: readonly Nanobot[]): readonly Nanobot[] {
  const result: Nanobot[] = [];
  for (const bot of bots) {
    if (botIntersectsBox(bot, box)) result.push(bot);
  }
  return Object.freeze(result);
}

function enqueueChildren(heap: MinHeap<SearchNode>, parent: SearchNode): void {
  for (const child of subdivideBox(parent.box)) {
    const activeBots = filterIntersectingBots(child, parent.activeBots);
    if (activeBots.length > 0) heap.push(createSearchNode(child, activeBots));
  }
}

function runOctreeSearch(
  bots: readonly Nanobot[],
  recordVisited: boolean,
): { result: OptimalPointResult; visited: readonly SearchNode[] } {
  assertNonEmpty(bots);
  const heap = new MinHeap<SearchNode>(compareSearchNodes);
  const visited: SearchNode[] = [];
  let current = createSearchNode(createInitialCube(bots), bots);
  let boxesPopped = 1;
  while (current.box.size > 1) {
    if (recordVisited) visited.push(current);
    enqueueChildren(heap, current);
    current = heap.pop()!;
    boxesPopped += 1;
  }
  if (recordVisited) visited.push(current);
  const result = Object.freeze({
    point: Object.freeze({ x: current.box.minX, y: current.box.minY, z: current.box.minZ }),
    inRangeCount: current.activeBots.length,
    originDist: current.minOriginDist,
    boxesPopped,
  });
  return { result, visited: Object.freeze(visited) };
}

/** Solves Part 2: finds the point in range of the most bots, closest to the origin. */
export function findOptimalTeleportPoint(bots: readonly Nanobot[]): OptimalPointResult {
  return runOctreeSearch(bots, false).result;
}

/** Traces Part 1 as a monotonically expanding L1 signal wave from the strongest nanobot. */
export function traceStrongestRange(bots: readonly Nanobot[], maxSteps: number): readonly TeleportationTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, maxSteps);
  const { strongest } = findStrongestRange(bots);
  const inRange = bots
    .map((bot) => ({ bot, dist: manhattanDist(bot, strongest) }))
    .filter((entry) => entry.dist <= strongest.r)
    .sort((a, b) => a.dist - b.dist || a.bot.index - b.bot.index);
  const sampled = sampleTraceIndices(inRange.length, limit);
  return Object.freeze(
    sampled.map((idx, step) => {
      const currentRadius = step === sampled.length - 1 ? strongest.r : inRange[idx]!.dist;
      const activeIndices = Object.freeze(inRange.filter((e) => e.dist <= currentRadius).map((e) => e.bot.index));
      return Object.freeze({
        step, totalSteps: sampled.length, mode: 'strongest-range', bots, strongest, activeIndices,
        currentRadius, focusBox: null, optimalPoint: null, inRangeCount: activeIndices.length,
        originDist: null, summary: `Radius ${currentRadius} / ${strongest.r} · ${activeIndices.length} in range`,
      });
    }),
  );
}

/** Traces Part 2 octree branch-and-bound convergence down to the optimal integer point. */
export function traceOptimalPoint(bots: readonly Nanobot[], maxSteps: number): readonly TeleportationTraceFrame[] {
  const limit = validateMaxSteps(maxSteps, maxSteps);
  const { visited } = runOctreeSearch(bots, true);
  const sampled = sampleTraceIndices(visited.length, limit);
  return Object.freeze(
    sampled.map((idx, step) => {
      const node = visited[idx]!;
      const optimalPoint = node.box.size === 1
        ? Object.freeze({ x: node.box.minX, y: node.box.minY, z: node.box.minZ })
        : null;
      const summary = optimalPoint !== null
        ? `Point (${optimalPoint.x}, ${optimalPoint.y}, ${optimalPoint.z}) · ${node.activeBots.length} bots · dist ${node.minOriginDist}`
        : `Box size ${node.box.size} · ${node.activeBots.length} bots · min dist ${node.minOriginDist}`;
      return Object.freeze({
        step, totalSteps: sampled.length, mode: 'optimal-point', bots, strongest: null,
        activeIndices: Object.freeze(node.activeBots.map((b) => b.index)),
        currentRadius: null, focusBox: node.box, optimalPoint,
        inRangeCount: node.activeBots.length, originDist: node.minOriginDist, summary,
      });
    }),
  );
}
