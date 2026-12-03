import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 10,
    part: 1,
    title: 'Knot Hash',
    puzzleUrl: 'https://adventofcode.com/2017/day/10',
    summary:
      'Execute one round of circular span reversals across a 256-mark ring and multiply the first two resulting marks.',
    algorithmSummary:
      'In-place modular circular span reversal with advancing cursor and incrementing skip size over a 256-element ring.',
    complexity: 'O(N * L) time for N twist lengths of average size L, O(256) space',
  },
  exampleInput: '3,4,1,5',
  exampleAnswer: '2',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
