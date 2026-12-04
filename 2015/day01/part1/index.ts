import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 1,
    part: 1,
    title: 'Not Quite Lisp',
    puzzleUrl: 'https://adventofcode.com/2015/day/1',
    summary:
      'Follow opening and closing parenthesis instructions from floor 0 to determine the final floor.',
    algorithmSummary:
      'Validate "(" (+1) and ")" (-1) instructions, then accumulate the signed floor offset in a single linear pass.',
    complexity: 'O(N) time, O(1) solve space, O(min(N, 240)) sampled trace frames',
  },
  exampleInput: ')())())',
  exampleAnswer: '-3',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
