import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 1,
    part: 2,
    title: 'No Time for a Taxicab',
    puzzleUrl: 'https://adventofcode.com/2016/day/1#part2',
    summary:
      'Step block by block along the street-grid instructions and report the Manhattan distance to the first intersection visited twice.',
    algorithmSummary:
      'Walk unit steps in 2016/day01/shared/ under FIRST_REVISIT_POLICY, recording visited (x, y) coordinates in a Set starting with (0, 0) and halting on the first duplicate.',
    complexity: 'O(B) time and space for B total blocks walked until the first revisit',
  },
  exampleInput: 'R8, R4, R4, R8',
  exampleAnswer: '4',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
