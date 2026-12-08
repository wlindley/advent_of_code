import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  'Seed: abcde',
  'Password start: 60',
  'Password length: 8',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2026,
    day: 8,
    part: 2,
    title: 'Word Pass',
    puzzleUrl: 'https://adventofcode.com/2026/day/8#part2',
    summary:
      'Add 100000000000000 to Password start and determine the resulting password without materializing the 10^14-character extended string.',
    algorithmSummary:
      'Zero-churn Part 2 policy (PART2_PASSWORD_POLICY in 2026/day08/part2/domain/) reusing O(log log p) BigInt ReverseSliceRule and WordPassVisualizer with zero edits to shared/ or part1/.',
    complexity: 'O(K * log log(10^14 + start + K)) time and space for password length K',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: 'edebcaac',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
