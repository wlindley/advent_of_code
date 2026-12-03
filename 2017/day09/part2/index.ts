import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 9,
    part: 2,
    title: 'Stream Processing',
    puzzleUrl: 'https://adventofcode.com/2017/day/9#part2',
    summary:
      'Count all non-canceled characters inside garbage blocks, excluding delimiters <, >, !, and escaped characters.',
    algorithmSummary:
      'Single-pass finite-state lexer counting every unescaped payload character while inGarbage is active.',
    complexity: 'O(N) time and O(1) auxiliary space for stream length N',
  },
  exampleInput: '<{o"i!a,<{i<a>',
  exampleAnswer: '10',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
