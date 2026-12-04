import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 4,
    part: 1,
    title: 'The Ideal Stocking Stuffer',
    puzzleUrl: 'https://adventofcode.com/2015/day/4',
    summary:
      'Find the lowest positive integer nonce whose MD5(secretKey + nonce) hex digest begins with at least 5 zeros.',
    algorithmSummary:
      'Scan nonces 1..N with an in-place ASCII decimal odometer over a reusable 55-byte single-block MD5 buffer and test little-endian word0 bitmasks.',
    complexity: 'O(N) hashes (expected ~16^5), O(1) memory, O(min(milestones, 120)) trace frames',
  },
  exampleInput: 'abcdef',
  exampleAnswer: '609043',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
