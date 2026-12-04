import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 8,
    part: 1,
    title: 'Matchsticks',
    puzzleUrl: 'https://adventofcode.com/2015/day/8',
    summary:
      'Tokenize quoted string literals and compute total code-length minus in-memory character length across all lines.',
    algorithmSummary:
      'Parse each quoted literal into immutable tokens (quotes, plain characters, and \\\\, \\", \\xHH escapes) and accumulate code minus memory length in linear time.',
    complexity: 'O(N) time and space in total input characters, O(min(L, 200)) trace frames',
  },
  exampleInput: ['""', '"abc"', '"aaa\\"aaa"', '"\\x27"'].join('\n'),
  exampleAnswer: '12',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
