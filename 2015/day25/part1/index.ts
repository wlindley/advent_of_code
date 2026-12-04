import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 25,
    part: 1,
    title: 'Let It Snow',
    puzzleUrl: 'https://adventofcode.com/2015/day/25',
    summary:
      'Compute the weather machine copy-protection code at a 1-based (row, column) coordinate in a Cantor diagonal sequence modulo 33554393.',
    algorithmSummary:
      'Maps (row, col) to its 1-based Cantor diagonal index N = (d-1)*d/2 + col (where d = row + col - 1) and evaluates (20151125 * 252533^(N-1)) mod 33554393 in O(log N) time via shared/core modPowBigInt.',
    complexity: 'O(log(row + col)) modular exponentiation; O(log N) binary-exponentiation trace frames',
  },
  exampleInput: 'To continue, please consult the code grid in the manual. Enter the code at row 6, column 6.',
  exampleAnswer: '27995004',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
