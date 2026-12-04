import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = ['1', '2', '3', '4', '5', '7', '8', '9', '10', '11'].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 24,
    part: 2,
    title: 'It Hangs in the Balance',
    puzzleUrl: 'https://adventofcode.com/2015/day/24#part2',
    summary:
      'Partition package weights into four equal-weight groups (including the trunk) minimizing Group 1 package count first and BigInt quantum entanglement second.',
    algorithmSummary:
      'Zero-churn reuse of 2015/day24/shared/ binding FOUR_GROUP_POLICY into SleighBalanceSolver and SleighBalanceVisualizer with exact 3-way witness backtracking over 2-way DP.',
    complexity:
      'Pruned k-combination search over Group 1 plus exact witness-constructing 3-way partitioner; O(min(steps, 200)) trace frames.',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '44',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
