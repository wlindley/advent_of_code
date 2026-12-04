import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2015,
    day: 11,
    part: 1,
    title: 'Corporate Policy',
    puzzleUrl: 'https://adventofcode.com/2015/day/11',
    summary:
      'Increment an 8-letter base-26 password until it passes the straight, forbidden-letter, and two-distinct-pair rules.',
    algorithmSummary:
      'Represent characters as Uint8Array(8) base-26 byte codes, jump over leftmost i/o/l prefixes in O(1), and audit straight/pairs in a single linear pass.',
    complexity: 'O(C) checked candidates (skipping forbidden subtrees exponentially), O(1) space',
  },
  exampleInput: 'abcdefgh',
  exampleAnswer: 'abcdffaa',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
