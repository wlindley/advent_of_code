import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 1,
    part: 2,
    title: 'Not Quite Lisp',
    puzzleUrl: 'https://adventofcode.com/2015/day/1#part2',
    summary:
      'Find the 1-indexed position of the first parenthesis instruction that causes Santa to enter the basement (floor -1).',
    algorithmSummary:
      'Zero-churn reuse of ElevatorSolver with FIRST_BASEMENT_POLICY, scanning linearly from floor 0 until floor === -1.',
    complexity: 'O(N) worst-case time, O(1) solve space, O(min(K, 240)) sampled trace frames',
  },
  exampleInput: '()())',
  exampleAnswer: '5',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
