import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 19,
    part: 2,
    title: 'An Elephant Named Joseph',
    puzzleUrl: 'https://adventofcode.com/2016/day/19#part2',
    summary:
      'Given N Elves numbered 1..N seated in a circle, each remaining Elf steals all presents from the Elf directly across the circle (breaking ties to the left) until one Elf holds all presents.',
    algorithmSummary:
      'Zero-churn reuse of JosephusSolver with STEAL_ACROSS_POLICY, solving in O(log N) time via the highest power of three p < N (N - p when N <= 2p, else 2N - 3p).',
    complexity: 'O(log N) time and O(1) space',
  },
  exampleInput: '5',
  exampleAnswer: '2',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
