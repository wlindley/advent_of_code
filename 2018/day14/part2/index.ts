import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 14,
    part: 2,
    title: 'Chocolate Charts',
    puzzleUrl: 'https://adventofcode.com/2018/day/14#part2',
    summary:
      'Count how many hot chocolate recipes appear on the scoreboard to the left of the first occurrence of the target digit sequence.',
    algorithmSummary:
      'Reuses ChocolateChartsSolver with FIRST_MATCH_POLICY over a growable Uint8Array scoreboard checking backwards after every appended digit (including split two-digit sums).',
    complexity: 'O(M) time and O(M) space where M is the first match offset',
  },
  exampleInput: '51589',
  exampleAnswer: '9',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
