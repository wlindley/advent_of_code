import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_LICENSE_INPUT, EXAMPLE_PART2_ANSWER } from '../shared';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 8,
    part: 2,
    title: 'Memory Maneuver',
    puzzleUrl: 'https://adventofcode.com/2018/day/8#part2',
    summary:
      'Evaluate the navigation license tree where leaf values equal their metadata sum and parent values sum the 1-indexed child nodes referenced by their metadata, returning the root node value.',
    algorithmSummary:
      'Zero-churn reuse of 2018/day08/shared binding ROOT_VALUE_POLICY: iterative stack tree parser plus O(N) iterative post-order value evaluation caching every node value once.',
    complexity: 'O(T) time and O(T) space for T license tokens',
  },
  exampleInput: EXAMPLE_LICENSE_INPUT,
  exampleAnswer: EXAMPLE_PART2_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
