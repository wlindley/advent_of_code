import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 17,
    part: 1,
    title: 'No Such Thing as Too Much',
    puzzleUrl: 'https://adventofcode.com/2015/day/17',
    summary:
      'Count every distinct subset of eggnog containers whose capacities sum to exactly 150 liters.',
    algorithmSummary:
      '2D 0/1 subset-sum dynamic programming tracking exact counts by container cardinality k and volume v.',
    complexity: 'O(N^2 * T) time, O(N * T) space, O(min(N + 1, 100)) trace',
  },
  exampleInput: ['120', '90', '60', '30', '30'].join('\n'),
  exampleAnswer: '4',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
