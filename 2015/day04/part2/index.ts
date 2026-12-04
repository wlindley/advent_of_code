import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 4,
    part: 2,
    title: 'The Ideal Stocking Stuffer',
    puzzleUrl: 'https://adventofcode.com/2015/day/4#part2',
    summary:
      'Find the lowest positive integer nonce whose MD5(secretKey + nonce) hex digest begins with at least 6 zeros.',
    algorithmSummary:
      'Zero-churn reuse of AdventCoinSolver(6) powered by shared/core md5AsciiSingleBlock, in-place ASCII decimal odometer, and little-endian word0 bitmask checks.',
    complexity: 'O(N) hashes (expected ~16^6), O(1) memory, O(min(milestones, 120)) trace frames',
  },
  exampleInput: 'am',
  exampleAnswer: '39605',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
