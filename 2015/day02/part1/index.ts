import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 2,
    part: 1,
    title: 'I Was Told There Would Be No Math',
    puzzleUrl: 'https://adventofcode.com/2015/day/2',
    summary:
      'Compute total wrapping paper required for rectangular presents: surface area plus the area of each box\'s smallest side.',
    algorithmSummary:
      'Parse each LxWxH line into an immutable GiftBox and accumulate 2*(lw + wh + hl) + min(lw, wh, hl) in a single linear pass.',
    complexity: 'O(N) time, O(N) parsed boxes, O(min(N, 240)) sampled trace frames',
  },
  exampleInput: '2x3x4\n1x1x10',
  exampleAnswer: '101',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
