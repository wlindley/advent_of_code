import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 1,
    part: 1,
    title: 'Inverse Captcha',
    puzzleUrl: 'https://adventofcode.com/2017/day/1',
    summary:
      'Treat the digit string as a circular ring and sum every digit that matches the immediately following digit.',
    algorithmSummary:
      'Parse ASCII digits into an immutable circular ring and scan indices 0..N-1 comparing index i against (i + 1) mod N.',
    complexity: 'O(N) time and O(N) space for N digits',
  },
  exampleInput: '91212129',
  exampleAnswer: '9',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
