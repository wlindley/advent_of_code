import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 17,
    part: 2,
    title: 'Spinlock',
    puzzleUrl: 'https://adventofcode.com/2017/day/17#part2',
    summary:
      'Identify the value standing immediately after 0 in the circular spinlock buffer the moment value 50,000,000 is inserted.',
    algorithmSummary:
      'Exploit the invariant that 0 never leaves index 0 and skip non-wrapping runs in batches of floor((len - pos - 1) / stepSize), recording each insertion that lands at index 1.',
    complexity: 'O(stepSize * log N) time for N=50,000,000 insertions, O(1) space',
  },
  exampleInput: '3',
  exampleAnswer: '1222153',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
