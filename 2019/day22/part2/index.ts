import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { OFFICIAL_EXAMPLE_4 } from '../shared';
import { solver } from './domain';
import { Visualizer } from './viz/Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2019,
    day: 22,
    part: 2,
    title: 'Slam Shuffle',
    puzzleUrl: 'https://adventofcode.com/2019/day/22#part2',
    summary:
      'Shuffle a 119,315,717,514,047-card space deck 101,741,582,076,661 times in a row and determine which card ends up in position 2020.',
    algorithmSummary:
      'Compose the shuffle script into an invertible BigInt affine map modulo 119,315,717,514,047, raise it to the 101,741,582,076,661-th power in O(log K) squarings, invert via extGcdBigInt, and evaluate at slot 2020.',
    complexity: 'O(L + log K + log M) time, O(L) space',
  },
  exampleInput: OFFICIAL_EXAMPLE_4,
  exampleAnswer: '117607927195067',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer,
};
