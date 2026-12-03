import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 3,
    part: 1,
    title: 'Spiral Memory',
    puzzleUrl: 'https://adventofcode.com/2017/day/3',
    summary:
      'Find the Manhattan distance from a numbered spiral memory square back to the central access port.',
    algorithmSummary:
      'Compute the square ring via exact BigInt integer square root, project offset onto the four ring legs in O(1), and sum |x| + |y|.',
    complexity: 'O(1) time and O(1) space',
  },
  exampleInput: '1024',
  exampleAnswer: '31',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
