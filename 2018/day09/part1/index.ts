import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_MARBLE_INPUT, EXAMPLE_PART1_ANSWER } from '../shared';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 9,
    part: 1,
    title: 'Marble Mania',
    puzzleUrl: 'https://adventofcode.com/2018/day/9',
    summary:
      'Simulate elves placing numbered marbles in a circle and scoring every 23rd marble to find the winning high score.',
    algorithmSummary:
      'Zero-allocation O(N) circular doubly-linked list stored in flat Int32Array next/prev tables with Float64Array player scores.',
    complexity: 'O(M) time and O(M + P) space for M marbles and P players',
  },
  exampleInput: EXAMPLE_MARBLE_INPUT,
  exampleAnswer: EXAMPLE_PART1_ANSWER,
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
