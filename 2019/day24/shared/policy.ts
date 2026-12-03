import { sampleTraceIndices } from '../../../shared/core';
import {
  findFirstRepeatedMask,
  popcount25,
  runRecursiveSimulation,
  type RecursiveSimulationSnapshot,
} from './automaton';
import { PART2_MINUTES, type ErisGrid, type ErisTraceFrame } from './types';

export interface ErisPolicy {
  readonly id: 'flat-repeat' | 'recursive-200';
  readonly label: string;
  solve(grid: ErisGrid): number;
  trace(grid: ErisGrid, maxSteps: number): readonly ErisTraceFrame[];
}

function buildFlatTraceFrame(mask: number, minute: number, isRepeated: boolean): ErisTraceFrame {
  return Object.freeze({
    minute,
    mode: 'flat',
    focusMask: mask,
    levels: Object.freeze([Object.freeze({ depth: 0, mask })]),
    totalBugs: popcount25(mask),
    biodiversity: mask,
    isRepeated,
    minDepth: 0,
    maxDepth: 0,
  });
}

function buildRecursiveTraceFrame(snap: RecursiveSimulationSnapshot): ErisTraceFrame {
  const minDepth = snap.levels[0]!.depth;
  const maxDepth = snap.levels[snap.levels.length - 1]!.depth;
  const focusMask = snap.levels[-minDepth]!.mask;
  return Object.freeze({
    minute: snap.minute,
    mode: 'recursive',
    focusMask,
    levels: snap.levels,
    totalBugs: snap.totalBugs,
    biodiversity: focusMask,
    isRepeated: false,
    minDepth,
    maxDepth,
  });
}

/** Part 1 policy: step flat 5x5 Eris grid until first repeated layout. */
export const FLAT_REPEAT_POLICY: ErisPolicy = {
  id: 'flat-repeat',
  label: 'Flat Repeat (Part 1)',
  solve(grid: ErisGrid): number {
    return findFirstRepeatedMask(grid.mask).biodiversity;
  },
  trace(grid: ErisGrid, maxSteps: number): readonly ErisTraceFrame[] {
    const { history } = findFirstRepeatedMask(grid.mask);
    const indices = sampleTraceIndices(history.length, maxSteps);
    const frames: ErisTraceFrame[] = [];
    for (const idx of indices) {
      frames.push(buildFlatTraceFrame(history[idx]!, idx, idx === history.length - 1));
    }
    return Object.freeze(frames);
  },
};

/** Creates a Part 2 recursive Eris policy for a given minute horizon. */
export function createRecursivePolicy(minutes: number): ErisPolicy {
  if (!Number.isInteger(minutes) || minutes < 0) {
    throw new RangeError(`minutes must be a non-negative integer, got ${minutes}`);
  }
  return {
    id: 'recursive-200',
    label: `Recursive ${minutes}m (Part 2)`,
    solve(grid: ErisGrid): number {
      return runRecursiveSimulation(grid.mask, minutes, null).totalBugs;
    },
    trace(grid: ErisGrid, maxSteps: number): readonly ErisTraceFrame[] {
      const indices = sampleTraceIndices(minutes + 1, maxSteps);
      const result = runRecursiveSimulation(grid.mask, minutes, new Set(indices));
      const frames: ErisTraceFrame[] = [];
      for (const snap of result.snapshots) {
        frames.push(buildRecursiveTraceFrame(snap));
      }
      return Object.freeze(frames);
    },
  };
}

export const RECURSIVE_200_POLICY: ErisPolicy = createRecursivePolicy(PART2_MINUTES);
