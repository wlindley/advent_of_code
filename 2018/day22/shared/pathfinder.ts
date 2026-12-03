import { MinHeap } from '../../../shared/core';
import { buildCaveRegionGrid, CaveRegionGrid } from './geology';
import { CaveSpec, REGION_WET, TOOL_TORCH, type RescueStep, type ToolType } from './types';

const INF = 0x3fffffff;
const DIRS: readonly (readonly [number, number])[] = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];

interface SearchNode {
  readonly f: number;
  readonly g: number;
  readonly state: number;
}

export interface RescuePathResult {
  readonly minutes: number;
  readonly steps: readonly RescueStep[];
  readonly gridWidth: number;
  readonly gridHeight: number;
  readonly expandedStates: number;
  readonly grid: CaveRegionGrid;
}

/** Computes a generous grid margin beyond `(targetX, targetY)` for optimal A* detours. */
export function computeSearchMargin(spec: CaveSpec): number {
  return Math.max(40, Math.min(120, Math.ceil((spec.targetX + spec.targetY) / 4) + 20));
}

function rescueHeuristic(
  x: number,
  y: number,
  tool: number,
  spec: CaveSpec,
  weight: number,
): number {
  const dist = Math.abs(x - spec.targetX) + Math.abs(y - spec.targetY);
  return weight * (dist + (tool === TOOL_TORCH ? 0 : 7));
}

function relaxState(
  nextState: number,
  nextCost: number,
  prevState: number,
  h: number,
  bestCost: Int32Array,
  parentState: Int32Array,
  heap: MinHeap<SearchNode>,
): void {
  if (nextCost < bestCost[nextState]!) {
    bestCost[nextState] = nextCost;
    parentState[nextState] = prevState;
    heap.push({ f: nextCost + h, g: nextCost, state: nextState });
  }
}

function expandSearchNode(
  node: SearchNode,
  grid: CaveRegionGrid,
  weight: number,
  types: Uint8Array,
  bestCost: Int32Array,
  parentState: Int32Array,
  heap: MinHeap<SearchNode>,
): void {
  const width = grid.width;
  const height = grid.height;
  const tool = node.state % 3;
  const cell = (node.state - tool) / 3;
  const x = cell % width;
  const y = (cell - x) / width;

  const otherTool = 3 - types[cell]! - tool;
  relaxState(
    cell * 3 + otherTool,
    node.g + 7,
    node.state,
    rescueHeuristic(x, y, otherTool, grid.spec, weight),
    bestCost,
    parentState,
    heap,
  );

  for (let d = 0; d < 4; d += 1) {
    const nx = x + DIRS[d]![0];
    const ny = y + DIRS[d]![1];
    if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
    const nCell = ny * width + nx;
    if (types[nCell]! === tool) continue;
    relaxState(
      nCell * 3 + tool,
      node.g + 1,
      node.state,
      rescueHeuristic(nx, ny, tool, grid.spec, weight),
      bestCost,
      parentState,
      heap,
    );
  }
}

function reconstructRescueSteps(
  parentState: Int32Array,
  bestCost: Int32Array,
  goalState: number,
  width: number,
): readonly RescueStep[] {
  const states: number[] = [];
  for (let s = goalState; s !== -1; s = parentState[s]!) {
    states.push(s);
  }
  states.reverse();
  const steps: RescueStep[] = [];
  for (let i = 0; i < states.length; i += 1) {
    const s = states[i]!;
    const tool = (s % 3) as ToolType;
    const cell = (s - tool) / 3;
    const x = cell % width;
    const y = (cell - x) / width;
    const switched = i > 0 && tool !== (states[i - 1]! % 3);
    steps.push(Object.freeze({ x, y, tool, minutes: bestCost[s]!, switched }));
  }
  return Object.freeze(steps);
}

/** Runs 3-tool A* shortest-path search over a prebuilt `CaveRegionGrid`. */
export function findRescueOnGrid(
  grid: CaveRegionGrid,
  heuristicWeight: number,
): RescuePathResult {
  const types = grid.extractTypesCopy();
  if (types[0] === REGION_WET) {
    throw new RangeError('Mouth and target regions are wet; torch cannot be equipped');
  }
  const totalStates = grid.width * grid.height * 3;
  const bestCost = new Int32Array(totalStates).fill(INF);
  const parentState = new Int32Array(totalStates).fill(-1);
  const goalState = (grid.spec.targetY * grid.width + grid.spec.targetX) * 3 + TOOL_TORCH;

  bestCost[TOOL_TORCH] = 0;
  const heap = new MinHeap<SearchNode>((a, b) => a.f - b.f || a.g - b.g);
  heap.push({
    f: rescueHeuristic(0, 0, TOOL_TORCH, grid.spec, heuristicWeight),
    g: 0,
    state: TOOL_TORCH,
  });

  let expanded = 0;
  while (true) {
    const node = heap.pop()!;
    if (node.g !== bestCost[node.state]!) continue;
    expanded += 1;
    if (node.state === goalState) {
      return Object.freeze({
        minutes: node.g,
        steps: reconstructRescueSteps(parentState, bestCost, goalState, grid.width),
        gridWidth: grid.width,
        gridHeight: grid.height,
        expandedStates: expanded,
        grid,
      });
    }
    expandSearchNode(node, grid, heuristicWeight, types, bestCost, parentState, heap);
  }
}

/** Finds shortest rescue path using weighted A* (`heuristicWeight = 0` gives Dijkstra). */
export function findRescueWithHeuristicWeight(
  spec: CaveSpec,
  heuristicWeight: number,
): RescuePathResult {
  const margin = computeSearchMargin(spec);
  const grid = buildCaveRegionGrid(spec, spec.targetX + margin, spec.targetY + margin);
  return findRescueOnGrid(grid, heuristicWeight);
}

/** Finds the optimal 3-tool rescue path from `(0, 0, TORCH)` to `(targetX, targetY, TORCH)`. */
export function findFastestRescue(spec: CaveSpec): RescuePathResult {
  return findRescueWithHeuristicWeight(spec, 1);
}
