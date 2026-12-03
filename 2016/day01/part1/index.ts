import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 1,
    part: 1,
    title: 'No Time for a Taxicab',
    puzzleUrl: 'https://adventofcode.com/2016/day/1',
    summary:
      'Follow turn-and-walk block instructions starting North from the origin and compute the final Manhattan distance.',
    algorithmSummary:
      'Parse L/R step instructions, track heading mod 4 and (x, y) grid coordinates, and return |x| + |y| at the end.',
    complexity: 'O(N) time and O(N) trace space for N instructions',
  },
  exampleInput: 'R5, L5, R5, R3',
  exampleAnswer: '12',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
