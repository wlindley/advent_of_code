import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_ERIS_INPUT } from '../shared';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2019,
    day: 24,
    part: 2,
    title: 'Planet of Discord',
    puzzleUrl: 'https://adventofcode.com/2019/day/24#part2',
    summary:
      'Simulate 200 minutes of bugs spreading across an infinite stack of recursively folded 5×5 Eris grids and return the total number of bugs across all depths.',
    algorithmSummary:
      'Zero-churn reuse of 2019/day24/shared binding RECURSIVE_200_POLICY: double-buffered Int32Array of 25-bit depth masks stepped via precomputed same/outer/inner neighbor masks and SWAR popcount.',
    complexity: 'O(M^2) time and O(M) space for M = 200 minutes across up to 2M + 1 depths',
  },
  exampleInput: EXAMPLE_ERIS_INPUT,
  exampleAnswer: '1922',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
