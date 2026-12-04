import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 8,
    part: 2,
    title: 'Matchsticks',
    puzzleUrl: 'https://adventofcode.com/2015/day/8#part2',
    summary:
      'Re-encode each string literal as a new double-quoted representation and compute total encoded length minus original code length.',
    algorithmSummary:
      'Reuse immutable StringLiteral tokenization to re-escape quotes and backslashes, accumulating encoded minus original code length in linear time.',
    complexity: 'O(N) time and space in total input characters, O(min(L, 200)) trace frames',
  },
  exampleInput: ['""', '"abc"', '"aaa\\"aaa"', '"\\x27"'].join('\n'),
  exampleAnswer: '19',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
