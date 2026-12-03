import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part1Visualizer } from './viz/Part1Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 4,
    part: 1,
    title: 'High-Entropy Passphrases',
    puzzleUrl: 'https://adventofcode.com/2017/day/4',
    summary:
      'Count how many candidate passphrases contain zero repeated words.',
    algorithmSummary:
      'Group token indices per line using an identity canonical key map and accept lines where every word appears once.',
    complexity: 'O(N) time and O(W) auxiliary space per passphrase',
  },
  exampleInput: 'aa bb cc dd ee\naa bb cc dd aa\naa bb cc dd aaa',
  exampleAnswer: '2',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part1Visualizer,
};
