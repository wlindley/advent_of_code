import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 16,
    part: 2,
    title: 'Dragon Checksum',
    puzzleUrl: 'https://adventofcode.com/2016/day/16',
    summary:
      'Expand a binary seed using modified dragon curves to fill a 35,651,584-bit disk and compute its final odd-length checksum.',
    algorithmSummary:
      'Factors 35,651,584 = 17 * 2^21 and sweeps alternating seed/reverse-invert chunks with O(1) paperfolding separator bits to compute each 2^21-bit block parity in O(N / L) time and O(L) memory.',
    complexity: 'O(N / L) time and O(L) memory for disk length N = 35,651,584 and seed length L',
  },
  exampleInput: '10000',
  exampleAnswer: '10111110011110111',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
