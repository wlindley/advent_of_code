import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 10,
    part: 2,
    title: 'Elves Look, Elves Say',
    puzzleUrl: 'https://adventofcode.com/2015/day/10#part2',
    summary:
      'Iteratively run-length-encode a decimal digit seed 50 times and report the resulting sequence length.',
    algorithmSummary:
      'Reuse the zero-string-churn Uint8Array LookAndSaySolver parameterized for 50 rounds with Conway growth-ratio tracking.',
    complexity: 'O(N_total) time across rounds (~O(λ^50 * L0)), O(L_final) space',
  },
  exampleInput: '1',
  exampleAnswer: '1166642',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
