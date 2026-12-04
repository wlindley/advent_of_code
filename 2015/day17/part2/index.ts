import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 17,
    part: 2,
    title: 'No Such Thing as Too Much',
    puzzleUrl: 'https://adventofcode.com/2015/day/17#part2',
    summary:
      'Find the minimum number of containers needed to hold exactly 150 liters and count how many combinations achieve that minimum.',
    algorithmSummary:
      'Reuse the 2D subset-sum DP table bound to MIN_CONTAINERS_POLICY, reading the count at the smallest cardinality k with dp[k][150] > 0.',
    complexity: 'O(N^2 * T) time, O(N * T) space, O(min(N + 1, 100)) trace',
  },
  exampleInput: ['120', '90', '60', '30', '30'].join('\n'),
  exampleAnswer: '3',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
