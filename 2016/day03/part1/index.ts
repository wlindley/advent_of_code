import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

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
    part: 1,
    title: 'Squares With Three Sides',
    puzzleUrl: 'https://adventofcode.com/2016/day/3',
    summary:
      'Count how many rows of three positive side lengths can form a valid non-degenerate triangle under the strict triangle inequality.',
    algorithmSummary:
      'Parse whitespace-separated 3-integer rows, keep row grouping via ROW_GROUPING_POLICY, and verify a + b > c across all three permutations.',
    complexity: 'O(N) time and O(N) parsed storage for N input rows',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '3',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
