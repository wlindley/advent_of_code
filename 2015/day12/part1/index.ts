import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 12,
    part: 1,
    title: 'JSAbacusFramework.io',
    puzzleUrl: 'https://adventofcode.com/2015/day/12',
    summary: 'Parse a JSON accounting document and sum every numeric value across all nested arrays and objects.',
    algorithmSummary:
      'Parse with JSON.parse, then traverse the JSON AST iteratively with an explicit stack in left-to-right document order while summing numbers under an injectable ObjectFilterPolicy.',
    complexity: 'O(N) time over N JSON nodes, O(D) stack space for nesting depth D',
  },
  exampleInput: '[1,{"c":"red","b":2},3,{"a":4,"d":-1}]',
  exampleAnswer: '9',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
