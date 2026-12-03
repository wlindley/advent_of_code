import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_PART1_ANSWER, EXAMPLE_PART1_INPUT } from '../shared';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 2,
    part: 1,
    title: 'Inventory Management System',
    puzzleUrl: 'https://adventofcode.com/2018/day/2',
    summary:
      'Scan all box IDs, count how many contain at least one letter appearing exactly twice and how many contain at least one appearing exactly three times, and multiply both counts.',
    algorithmSummary:
      'Parse box IDs into an immutable BoxInventory, tally per-character frequencies via shared/core countFrequencies, and multiply exact 2x and 3x totals.',
    complexity: 'O(N * L) time and O(N * L + Sigma) space for N boxes of length L',
  },
  exampleInput: EXAMPLE_PART1_INPUT,
  exampleAnswer: EXAMPLE_PART1_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
