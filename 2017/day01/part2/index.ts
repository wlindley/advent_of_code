import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 1,
    part: 2,
    title: 'Inverse Captcha',
    puzzleUrl: 'https://adventofcode.com/2017/day/1#part2',
    summary:
      'Treat the even-length digit string as a circular ring and sum every digit that matches the digit halfway around the ring.',
    algorithmSummary:
      'Parse ASCII digits into an immutable circular ring and scan indices 0..N-1 comparing index i against (i + N / 2) mod N.',
    complexity: 'O(N) time and O(N) space for N digits',
  },
  exampleInput: '123123',
  exampleAnswer: '12',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
