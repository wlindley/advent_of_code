import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { OFFICIAL_EXAMPLE_4 } from '../shared';
import { solver } from './domain';
import { Visualizer } from './viz/Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2019,
    day: 22,
    part: 1,
    title: 'Slam Shuffle',
    puzzleUrl: 'https://adventofcode.com/2019/day/22',
    summary:
      'Compose a sequence of space-card deck shuffles on 10,007 cards and locate the final position of card 2019.',
    algorithmSummary:
      'Model each shuffle instruction as an invertible affine map f(x) = (ax + b) mod 10007, compose the full script in O(L) time, and evaluate f(2019).',
    complexity: 'O(L) time, O(1) space for L shuffle instructions',
  },
  exampleInput: OFFICIAL_EXAMPLE_4,
  exampleAnswer: '1219',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer,
};
