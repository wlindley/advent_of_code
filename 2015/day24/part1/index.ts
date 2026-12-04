import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

const EXAMPLE_INPUT = ['1', '2', '3', '4', '5', '7', '8', '9', '10', '11'].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 24,
    part: 1,
    title: 'It Hangs in the Balance',
    puzzleUrl: 'https://adventofcode.com/2015/day/24',
    summary:
      'Partition package weights into three equal-weight groups minimizing Group 1 package count first and Group 1 BigInt quantum entanglement second.',
    algorithmSummary:
      'Cardinality-first descending branch-and-bound over Group 1 with prefix-sum bounds, BigInt QE pruning, and exact witness-constructing 2-way subset-sum DP.',
    complexity:
      'Pruned k-combination search over Group 1 plus O(|R| * target) Int32Array witness DP; O(min(steps, 200)) trace frames.',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '99',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
