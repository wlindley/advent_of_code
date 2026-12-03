import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  'Disc #1 has 5 positions; at time=0, it is at position 4.',
  'Disc #2 has 2 positions; at time=0, it is at position 1.',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2016,
    day: 15,
    part: 2,
    title: 'Timing is Everything',
    puzzleUrl: 'https://adventofcode.com/2016/day/15',
    summary:
      'Append a new 11-position disc starting at position 0 below the bottom disc and compute the earliest press time for a clean capsule drop.',
    algorithmSummary:
      'Appends the 11-position disc via EXTRA_11_SLOT_DISC_POLICY and solves the expanded system via generalized Chinese Remainder Theorem (solveCongruences).',
    complexity: 'O(N log M) BigInt generalized CRT across N + 1 discs with combined modulus M',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '85',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
