import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 9,
    part: 1,
    title: 'Stream Processing',
    puzzleUrl: 'https://adventofcode.com/2017/day/9',
    summary:
      'Scan a nested brace stream containing escaped garbage blocks and sum the 1-indexed nesting score of every group.',
    algorithmSummary:
      'Single-pass finite-state lexer tracking group nesting depth, garbage mode, and ! escape cancellation in O(1) auxiliary space.',
    complexity: 'O(N) time and O(1) auxiliary space for stream length N',
  },
  exampleInput: '{{{},{},{{}}}}',
  exampleAnswer: '16',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
