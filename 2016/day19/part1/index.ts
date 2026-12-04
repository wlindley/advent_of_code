import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 19,
    part: 1,
    title: 'An Elephant Named Joseph',
    puzzleUrl: 'https://adventofcode.com/2016/day/19',
    summary:
      'Given N Elves numbered 1..N seated in a circle, each remaining Elf takes all presents from the next remaining Elf clockwise until one Elf holds every present.',
    algorithmSummary:
      'Reduces the classic k=2 Josephus recurrence in O(log N) time via the highest power of two p <= N, computing the survivor directly as 2 * (N - p) + 1.',
    complexity: 'O(log N) time and O(1) space',
  },
  exampleInput: '5',
  exampleAnswer: '3',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
