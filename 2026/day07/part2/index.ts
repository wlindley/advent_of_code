import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  'P is at 10,10',
  'Q is at 24,22',
  'R is at 20,14',
  'P is between A and X',
  'Q is between B and X',
  'R is between A and B',
  'C is +3,-5 from X',
  'G is +0,-0 from H',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 7,
    part: 2,
    title: 'Lava Flows',
    puzzleUrl: 'https://adventofcode.com/2026/day/7#part2',
    summary:
      'Solve the coupled system of absolute, offset, and midpoint instructions across the entire manual to pinpoint the exact coordinates of X.',
    algorithmSummary:
      'Zero-churn Part 2 policy (X_LOCATION_POLICY in 2026/day07/part2/domain/) reusing LocationSolver and LocationVisualizer with zero edits to shared/ or part1/: extracts X connected component and applies exact sparse Rational Gauss-Jordan RREF.',
    complexity: 'O(V + E * nnz) time for sparse linear RREF, O(V + E) space',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '14,18',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
