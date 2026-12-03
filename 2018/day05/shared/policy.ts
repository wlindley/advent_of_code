import {
  findShortestPolymerAfterRemoval,
  reactPolymer,
  tracePolymerOptimization,
  tracePolymerReaction,
} from './polymer';
import type { PolymerChain, PolymerTraceFrame } from './types';

export interface PolymerPolicy {
  readonly id: 'react' | 'optimize';
  readonly label: string;
  solve(chain: PolymerChain): number;
  trace(chain: PolymerChain, maxSteps: number): readonly PolymerTraceFrame[];
}

function solveReactPolymer(chain: PolymerChain): number {
  return reactPolymer(chain).length;
}

function solveOptimizePolymer(chain: PolymerChain): number {
  return findShortestPolymerAfterRemoval(chain).bestLength;
}

/** Part 1 policy: react the polymer completely and return its final length. */
export const REACT_POLYMER_POLICY: PolymerPolicy = Object.freeze({
  id: 'react',
  label: 'Alchemical Reduction',
  solve: solveReactPolymer,
  trace: tracePolymerReaction,
});

/** Part 2 policy: remove one unit type to minimize the reacted polymer length. */
export const OPTIMIZE_POLYMER_POLICY: PolymerPolicy = Object.freeze({
  id: 'optimize',
  label: 'Optimal Unit Removal',
  solve: solveOptimizePolymer,
  trace: tracePolymerOptimization,
});
