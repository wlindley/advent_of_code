import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 11,
    part: 1,
    title: 'Hex Ed',
    puzzleUrl: 'https://adventofcode.com/2017/day/11',
    summary:
      'Follow a sequence of six-way flat-top hexagonal grid moves from the origin and compute the fewest steps needed to reach the ending tile.',
    algorithmSummary:
      'Accumulate axial coordinates (q, r) along the walk and evaluate the cube-coordinate norm max(|q|, |r|, |q + r|) at the final tile.',
    complexity: 'O(N) time for N hex steps, O(N) parsed input / O(1) walk state',
  },
  exampleInput: 'se,sw,se,sw,sw',
  exampleAnswer: '3',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
