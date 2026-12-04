import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 3,
    part: 2,
    title: 'Perfectly Spherical Houses in a Vacuum',
    puzzleUrl: 'https://adventofcode.com/2015/day/3#part2',
    summary:
      'Count how many distinct houses receive at least one present when Santa and Robo-Santa start at (0, 0) and alternate following the directional moves.',
    algorithmSummary:
      'Zero-churn reuse of DeliverySolver(2), alternating move indices across Santa and Robo-Santa while tracking unique visited coordinates.',
    complexity: 'O(N) time, O(N) visited houses, O(min(N, 240)) sampled trace frames',
  },
  exampleInput: '^v^v^v^v^v',
  exampleAnswer: '11',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
