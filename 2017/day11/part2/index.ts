import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 11,
    part: 2,
    title: 'Hex Ed',
    puzzleUrl: 'https://adventofcode.com/2017/day/11#part2',
    summary:
      'Track the maximum hexagonal grid distance from the origin reached at any step along the child process path.',
    algorithmSummary:
      'Walk axial coordinates (q, r) step-by-step and maintain the high-water mark of max(|q|, |r|, |q + r|) across every visited tile.',
    complexity: 'O(N) time for N hex steps, O(N) parsed input / O(1) walk state',
  },
  exampleInput: 'ne,ne,sw,sw',
  exampleAnswer: '2',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
