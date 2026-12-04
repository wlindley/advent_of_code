import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 11,
    part: 2,
    title: 'Corporate Policy',
    puzzleUrl: 'https://adventofcode.com/2015/day/11#part2',
    summary:
      'Find Santa’s next valid 8-letter password after the Part 1 password expires again (two policy-compliant rotations).',
    algorithmSummary:
      'Reuse PasswordExpirationSolver(2) with eager forbidden-letter subtree skipping to find the second valid password.',
    complexity: 'O(C) checked candidates (skipping forbidden subtrees exponentially), O(1) space',
  },
  exampleInput: 'abcdefgh',
  exampleAnswer: 'abcdffbb',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
