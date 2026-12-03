import type { PuzzleSolver } from '../../../shared/core';
import type { PuzzlePartManifest } from '../../../shared/viz';
import { solver } from './domain';
import { Part2Visualizer } from './viz/Part2Visualizer';

const EXAMPLE_INPUT = [
  '     |          ',
  '     |  +--+    ',
  '     A  |  C    ',
  ' F---|----E|--+ ',
  '     |  |  |  D ',
  '     +B-+  +--+ ',
].join('\n');

export const manifest: PuzzlePartManifest = {
  meta: {
    year: 2017,
    day: 19,
    part: 2,
    title: 'A Series of Tubes',
    puzzleUrl: 'https://adventofcode.com/2017/day/19#part2',
    summary:
      'Count the total number of steps the routing packet takes from entering the top pipe until stopping at the end of the diagram.',
    algorithmSummary:
      'Reuse the whitespace-preserving ASCII grid parser and deterministic tube path follower in 2017/day19/shared/ with STEP_COUNT_POLICY to return total visited cells.',
    complexity: 'O(R * C) time and space for an R x C routing diagram',
  },
  exampleInput: EXAMPLE_INPUT,
  exampleAnswer: '38',
  solver: solver as PuzzleSolver<unknown, unknown>,
  Visualizer: Part2Visualizer,
};
