import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 11,
    part: 2,
    title: 'Chronal Charge',
    puzzleUrl: 'https://adventofcode.com/2018/day/11#part2',
    summary:
      'Locate the variable-size square of fuel cells (from 1x1 to 300x300) with the highest total power level.',
    algorithmSummary:
      'Reuses the 2D Int32 summed-area table with ANY_SIZE_POLICY to evaluate every valid square across sizes 1..300 in O(1) per candidate.',
    complexity: 'O(N^3) time with O(1) SAT queries and O(N^2) space',
  },
  exampleInput: '18',
  exampleAnswer: '90,269,16',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
