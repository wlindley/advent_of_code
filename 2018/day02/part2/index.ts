import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_PART2_ANSWER, EXAMPLE_PART2_INPUT } from '../shared';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 2,
    part: 2,
    title: 'Inventory Management System',
    puzzleUrl: 'https://adventofcode.com/2018/day/2#part2',
    summary:
      'Find the two warehouse box IDs that differ by exactly one character at the same position and return the common letters shared between them.',
    algorithmSummary:
      'Zero-churn reuse of 2018/day02/shared binding PROTOTYPE_PAIR_POLICY: O(N * L) column-wildcard hash scan ignoring Hamming-distance-0 duplicates.',
    complexity: 'O(N * L) time and O(N * L) space for N box IDs of length L',
  },
  exampleInput: EXAMPLE_PART2_INPUT,
  exampleAnswer: EXAMPLE_PART2_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
