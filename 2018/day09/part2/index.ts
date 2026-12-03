import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { EXAMPLE_MARBLE_INPUT } from '../shared';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2018,
    day: 9,
    part: 2,
    title: 'Marble Mania',
    puzzleUrl: 'https://adventofcode.com/2018/day/9#part2',
    summary:
      'Play the circular Elf marble game with the last marble worth 100 times more points and determine the new winning Elf score.',
    algorithmSummary:
      'Zero-churn reuse of 2018/day09/shared binding HUNDRED_X_MARBLE_POLICY: allocation-free Int32Array circular doubly-linked list and Float64Array scores executing 7M+ turns in O(M) time.',
    complexity: 'O(M) time and O(M + P) space for M = 100 * lastMarble and P players',
  },
  exampleInput: EXAMPLE_MARBLE_INPUT,
  exampleAnswer: '22563',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
