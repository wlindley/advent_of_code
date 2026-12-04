import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 16,
    part: 1,
    title: 'Dragon Checksum',
    puzzleUrl: 'https://adventofcode.com/2016/day/16',
    summary:
      'Expand a binary seed using modified dragon curves to fill a 272-bit disk, then repeatedly pair-XNOR reduce until an odd-length checksum remains.',
    algorithmSummary:
      'Factors 272 = 17 * 2^4 and sweeps alternating seed/reverse-invert chunks with O(1) paperfolding separator bits to compute each 16-bit block parity in O(N / L) time and O(L) memory.',
    complexity: 'O(N / L) time and O(L) memory for disk length N and seed length L',
  },
  exampleInput: '10000',
  exampleAnswer: '11010011110011010',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
