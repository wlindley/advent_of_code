import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  '101 301 501',
  '102 302 502',
  '103 303 503',
  '201 401 601',
  '202 402 602',
  '203 403 603',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 3,
    part: 2,
    title: 'Squares With Three Sides',
    puzzleUrl: 'https://adventofcode.com/2016/day/3',
    summary:
      'Count valid non-degenerate triangles when specifications are read vertically in 3-row blocks within each column.',
    algorithmSummary:
      'Parse whitespace-separated 3-integer rows, regroup each 3-row vertical block per column via COLUMN_GROUPING_POLICY, and verify a + b > c.',
    complexity: 'O(N) time and O(N) parsed storage for N input rows',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '6',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
