import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 3,
    part: 1,
    title: 'Perfectly Spherical Houses in a Vacuum',
    puzzleUrl: 'https://adventofcode.com/2015/day/3',
    summary:
      'Count how many distinct houses receive at least one present as Santa follows directional moves on an infinite 2D grid.',
    algorithmSummary:
      'Step through ^v<> deltas from (0, 0) using a coordinate Set to track unique visited houses in a single linear pass.',
    complexity: 'O(N) time, O(N) visited houses, O(min(N, 240)) sampled trace frames',
  },
  exampleInput: '^>v<',
  exampleAnswer: '4',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
